import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, PerspectiveCamera, Vector3 } from 'three/webgpu';
import { Game } from '../src/game/Game';
import { PhysicsWorld } from '../src/physics/PhysicsWorld';
import { CameraController } from '../src/player/CameraController';
import { TerrainDestruction } from '../src/world/destruction/TerrainDestruction';
import { UniverseRuntime } from '../src/world/runtime/UniverseRuntime';
import { createRenderOrigin } from '../src/world/spatial/RenderOrigin';
import { MANAUS_FRAME_ID } from '../src/world/spatial/ManausFrameAdapter';
import { GalaxyMaterializer } from '../src/world/galaxy/GalaxyMaterializer';
import { ProceduralSystemMaterializer, safeSystemArrivalM } from '../src/world/runtime/ProceduralSystemMaterializer';
import { HypercruisePresentation } from '../src/rendering/HypercruisePresentation';
import { TravelDomain } from '../src/world/travel/TravelDomain';
import { SOLAR_TARGET_ADDRESS, UniversalTargetCatalog } from '../src/world/travel/UniversalTargetCatalog';
import { UniversalTravelController } from '../src/world/travel/UniversalTravelController';
import { manausBathymetry } from '../src/world/water/ManausBathymetry';
import { sampleUniversalLiquid, universalLiquidOrigin, updateUniversalLiquidOrigin } from '../src/world/water/UniversalLiquidSystem';
import { foundationLab } from './helpers/foundation-lab';
import type { Vec3 } from '../src/world/spatial/units';

function presentation(t: test.TestContext, lab: ReturnType<typeof foundationLab>) {
  const universe = new UniverseRuntime();
  const renderOriginVec = new Vector3();
  const surface = new Group();
  const manausAnchor = new Group();
  manausAnchor.position.set(20, 30, 40);
  const game = Object.assign(Object.create(Game.prototype), {
    universe,
    renderOriginVec,
    actorRoot: lab.player.sceneRoot,
    activeProceduralSurfaceRoot: surface,
    manausAuthoredRoot: manausAnchor,
  }) as { syncLocalRenderOrigin(): void };
  const camera = new CameraController(new PerspectiveCamera(), lab.player.input);
  const baseline = new CameraController(new PerspectiveCamera(), lab.player.input);
  camera.skipIntro();
  baseline.skipIntro();
  t.after(() => {
    universe.dispose();
    lab.player.character.dispose();
    updateUniversalLiquidOrigin(new Vector3());
  });
  return {
    universe, camera, baseline,
    publish(dt: number, time: number) {
      const { player } = lab;
      const position = player.position.clone(), velocity = player.velocity.clone();
      universe.update(position.toArray(), velocity.toArray(), dt);
      game.syncLocalRenderOrigin();
      camera.update(player, renderOriginVec, dt, []);
      baseline.update(player, new Vector3(), dt, []);

      assert.deepEqual(universe.player.position, position.toArray());
      assert.deepEqual(universe.localVelocityMps, velocity.toArray());
      assert.ok(player.position.equals(position) && player.velocity.equals(velocity));
      const rendered = player.model.getWorldPosition(new Vector3());
      assert.ok(rendered.distanceTo(new Vector3(...universe.renderSpace.logicalToRender(universe.player.frame, position.toArray()))) < 1e-8);
      const cameraRelative = camera.camera.position.clone().sub(rendered);
      assert.ok(cameraRelative.distanceTo(baseline.camera.position.clone().sub(position)) < 1e-8);
      assert.ok(camera.camera.getWorldDirection(new Vector3()).distanceTo(baseline.camera.getWorldDirection(new Vector3())) < 1e-8);

      const probe = new Vector3(80.5, 0, 2700.75);
      const shaderInput = surface.localToWorld(probe.clone()).add(universalLiquidOrigin.value);
      const before = sampleUniversalLiquid(probe.x, probe.z, time, 0, 'terrestrial-ocean');
      const after = sampleUniversalLiquid(shaderInput.x, shaderInput.z, time, 0, 'terrestrial-ocean');
      assert.equal(after.height, before.height);
      assert.ok(manausAnchor.position.equals(new Vector3(20, 30, 40)));
    },
  };
}

test('several live flight rebases across X, Y and Z preserve camera, waves and logical motion', t => {
  const lab = foundationLab(new Vector3(0, 900, 0));
  lab.player.waterVolumeActive = false;
  const view = presentation(t, lab);
  const yaw = -.7;
  view.camera.yaw = yaw;
  view.baseline.yaw = yaw;
  lab.held.add('KeyW');
  lab.held.add('Space');
  lab.held.add('ShiftLeft');
  lab.held.add('KeyB');
  const axes = [false, false, false];
  let rebaseEvents = 0;
  const unsubscribe = view.universe.floatingOrigin.subscribe({ onRebase(event) {
    rebaseEvents++;
    for (let i = 0; i < 3; i++) axes[i] ||= event.localDeltaM[i] !== 0;
  } });
  t.after(unsubscribe);
  for (let i = 1; i <= 300; i++) {
    const time = lab.step(1 / 60, yaw);
    if (i % 10 === 0) view.publish(1 / 6, time);
  }
  assert.ok(rebaseEvents >= 3);
  assert.deepEqual(axes, [true, true, true]);
  assert.equal(lab.player.state, 'Flight');
  t.diagnostic(`${rebaseEvents} rebases crossed all axes`);
});

test('walks into the Rio Negro, swims across a rebase and returns through the same shore', t => {
  const terrain = new TerrainDestruction(new Group());
  PhysicsWorld.setTerrain(terrain);
  t.after(() => {
    PhysicsWorld.setTerrain(null);
    terrain.dispose();
  });
  const bank = manausBathymetry.findShorelineZ(0, 1200, 2500, .5);
  const lab = foundationLab(new Vector3(0, 0, bank - 6));
  const view = presentation(t, lab);
  lab.held.add('KeyS');
  const dt = 1 / 60;
  let swam = false, waded = false;
  for (let i = 0; i < 540; i++) {
    const time = lab.step(dt);
    const atShore = lab.player.swimmingVisualState === 'Wading';
    waded ||= atShore;
    if (!swam && lab.player.state === 'Swimming') {
      // Start from a real, snapped prior origin at the travel threshold.
      const [x, y, z] = view.universe.renderSpace.currentOrigin.position;
      const prior: Vec3 = [x - 3072, y + 3072, z - 3072];
      view.universe.floatingOrigin.reset({ ...view.universe.player, position: prior });
      view.universe.renderSpace.setOrigin(createRenderOrigin(view.universe.player.frame, prior));
      const count = view.universe.floatingOrigin.rebaseCount;
      view.publish(dt, time);
      assert.equal(view.universe.floatingOrigin.rebaseCount, count + 1);
      assert.equal(lab.player.state, 'Swimming');
      swam = true;
    } else if (i % 15 === 0) {
      view.publish(15 * dt, time);
    }
  }
  assert.ok(waded && swam);
  lab.held.delete('KeyS');
  lab.held.add('KeyW');
  for (let i = 0; i < 720 && lab.player.position.z > bank - 3; i++) {
    const lastY = lab.player.position.y;
    const time = lab.step(dt);
    assert.ok(lab.player.position.y - lastY < .12, 'the bank must lift the player progressively');
    if (i % 15 === 0) view.publish(15 * dt, time);
  }
  assert.ok(lab.player.position.z < bank - 2);
  assert.equal(lab.player.state, 'Grounded');
});

test('ground course climbs a ramp and steps onto a platform with the production collision solver', t => {
  PhysicsWorld.setTerrain({ heightAt: (_x, z) => Math.min(1.2, Math.max(0, (-z - 3) * .12)) });
  const lab = foundationLab(new Vector3(), [
    { x: 0, y: 1.3, z: -15, width: 4, height: .2, depth: 1 },
    { x: 0, y: 1.4, z: -16, width: 4, height: .4, depth: 1 },
    { x: 0, y: 1.5, z: -17, width: 4, height: .6, depth: 1 },
    { x: 0, y: 1.6, z: -20.5, width: 4, height: .8, depth: 6 },
  ]);
  t.after(() => { PhysicsWorld.setTerrain(null); lab.player.character.dispose(); });
  lab.player.waterVolumeActive = false;
  lab.held.add('KeyW');
  for (let i = 0; i < 195; i++) lab.step(1 / 60);
  assert.ok(lab.player.position.z < -18 && lab.player.position.z > -23);
  assert.ok(Math.abs(lab.player.position.y - 2) < .03);
  assert.equal(lab.player.state, 'Grounded');
});

test('suspending the frame clock advances the liquid phase by at most one simulation frame', () => {
  const clock = Object.assign(Object.create(Game.prototype), { lastTime: 1000, liquidTimeSec: 0 }) as {
    advanceFrameClock(time: number): number;
    liquidTimeSec: number;
  };
  assert.equal(clock.advanceFrameClock(1016), .016);
  assert.equal(clock.advanceFrameClock(NaN), 0);
  assert.equal(clock.advanceFrameClock(1005), 0);
  assert.equal(clock.advanceFrameClock(11016), 10);
  assert.ok(Math.abs(clock.liquidTimeSec - .076) < 1e-12);
  assert.equal(clock.advanceFrameClock(11032), .016);
  assert.ok(Math.abs(clock.liquidTimeSec - .092) < 1e-12);
});

test('universal transit bounds tab suspension to one simulation frame and preserves round-trip continuity', t => {
  const universe = new UniverseRuntime({ streaming: false, epochS: 100 });
  const catalog = new UniversalTargetCatalog(universe.solarSystem);
  const galaxyRoot = new Group();
  const hyperRoot = new Group();
  const camera = new PerspectiveCamera();
  const galaxyMaterializer = new GalaxyMaterializer(universe, galaxyRoot);
  const initialGalaxy = galaxyMaterializer.prepare('milky_way');
  initialGalaxy.install();
  initialGalaxy.activate();
  initialGalaxy.complete?.();
  const noop = { install() {}, activate() {}, dispose() {} };
  const systemMaterializer = new ProceduralSystemMaterializer(universe, catalog, noop, () => noop, undefined, galaxyMaterializer);
  const hyperPresentation = new HypercruisePresentation(hyperRoot);
  const travelDomain = new TravelDomain();
  const startPos = safeSystemArrivalM(universe.solarSystem);
  universe.installSystem(universe.solarSystem, SOLAR_TARGET_ADDRESS, startPos);
  travelDomain.enterSystem({ systemId: 'sol', positionM: startPos, velocityMps: [0, 0, 0] });

  const controller = new UniversalTravelController(universe, catalog, {
    prepare: plan => systemMaterializer.prepareTravel(plan.resolvedDestination),
  });
  const game = Object.assign(Object.create(Game.prototype), {
    lastTime: 1000,
    liquidTimeSec: 0,
    universalTravelController: controller,
  }) as {
    advanceFrameClock(time: number): number;
    stepUniversalTransit(rawDt: number): number;
    lastTime: number;
    liquidTimeSec: number;
  };
  t.after(() => {
    controller.dispose();
    hyperPresentation.dispose();
    systemMaterializer.current?.dispose();
    galaxyMaterializer.current?.dispose();
    universe.dispose();
  });

  const framesBefore = universe.frames.size;
  const providersBefore = universe.providers.size;
  const safety = { grounded: false, localPhysics: false, landing: false, collision: false };

  // Depart Sol for Andromeda via production UniversalTravelController.
  assert.equal(controller.start(catalog.target('andromeda')!, safety), 'started');
  assert.equal(universe.locationMode, 'transit');

  // Advance 0.5 s at 60 Hz — still spooling.
  let clockMs = 1000;
  for (let i = 0; i < 30; i++) {
    clockMs += 1000 / 60;
    const rawDt = game.advanceFrameClock(clockMs);
    const transitDt = game.stepUniversalTransit(rawDt);
    hyperPresentation.update(controller.state, camera, transitDt);
  }
  assert.equal(controller.state!.phase, 'spool');
  const epochBeforeSuspend = universe.time;
  const progressBeforeSuspend = controller.state!.progress;

  // Simulate a 30-second tab suspension: transit and epoch must advance by at most 60 ms (no phase skip, no premature arrival).
  clockMs += 30_000;
  const suspendedRawDt = game.advanceFrameClock(clockMs);
  assert.equal(suspendedRawDt, 30);
  const suspendedTransitDt = game.stepUniversalTransit(suspendedRawDt);
  assert.equal(suspendedTransitDt, .06);
  assert.ok(Math.abs((universe.time - epochBeforeSuspend) - .06) < 1e-12);
  assert.equal(controller.active, true);
  assert.equal(controller.state!.phase, 'spool');
  assert.equal(controller.state!.progress, progressBeforeSuspend);
  assert.equal(universe.activeGalaxy.id, 'milky_way');
  hyperPresentation.update(controller.state, camera, suspendedTransitDt);

  // Resume normal cadence until atomic arrival in Andromeda; verify bounded presentation coordinates and monotonic progress.
  let lastProgress = controller.state!.progress;
  const seenPhases: string[] = [controller.state!.phase];
  for (let i = 0; i < 3000 && controller.active; i++) {
    clockMs += 1000 / 60;
    const rawDt = game.advanceFrameClock(clockMs);
    const transitDt = game.stepUniversalTransit(rawDt);
    const state = controller.state;
    if (state) {
      assert.ok(state.progress >= lastProgress);
      lastProgress = state.progress;
      if (seenPhases.at(-1) !== state.phase) seenPhases.push(state.phase);
      hyperPresentation.update(state, camera, transitDt);
      hyperRoot.traverse(node => assert.ok(node.position.length() < 50_000));
    }
  }
  assert.equal(controller.active, false);
  assert.equal(universe.locationMode, 'anchored');
  assert.equal(universe.activeGalaxy.id, 'andromeda');
  assert.deepEqual(seenPhases, ['spool', 'acceleration', 'cruise', 'deceleration', 'arrival']);

  // Return trip to Sol, also surviving a tab suspension mid-cruise, then restore local Manaus pose cleanly.
  assert.equal(controller.start(catalog.target('sol')!, safety), 'started');
  for (let i = 0; i < 3000 && controller.active; i++) {
    clockMs += i === 240 ? 25_000 : 1000 / 60;
    const rawDt = game.advanceFrameClock(clockMs);
    const transitDt = game.stepUniversalTransit(rawDt);
    assert.ok(transitDt <= .06);
    hyperPresentation.update(controller.state, camera, transitDt);
  }
  assert.equal(controller.active, false);
  assert.equal(universe.activeGalaxy.id, 'milky_way');
  assert.equal(universe.activeSystem, universe.solarSystem);
  assert.equal(universe.frames.size, framesBefore);
  assert.equal(universe.providers.size, providersBefore);
  universe.setPlayerPose(MANAUS_FRAME_ID, [38, 2.2, 12]);
  travelDomain.reset();
  assert.equal(universe.player.frame, MANAUS_FRAME_ID);
  assert.equal(travelDomain.localPhysicsActive, true);
});

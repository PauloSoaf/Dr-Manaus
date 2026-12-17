import type { PerspectiveCamera } from 'three/webgpu';
import type { UniverseRuntime } from '../../world/runtime/UniverseRuntime';
import type { EarthProvider } from '../../world/providers/EarthProvider';
import type { RockyPlanetProvider } from '../../world/providers/RockyPlanetProvider';
import { bodyProfile } from '../../world/celestial/CelestialBodyProfile';
import { normalizeVec3, quatFromAxisAngle, multiplyQuat, type Vec3 } from '../../world/spatial/units';
import { CelestialBodyVisualLayer } from './CelestialBodyVisualLayer';
import type { CelestialRenderSample } from './types';
import { angularRadiusRad, boundedCelestialProxy, projectedDiameterPx } from './math';
import { bodyPresentation } from './presentation';
import { occludingBodyId, type OcclusionBody } from './occlusion';

export interface CelestialPresentationContext {
  universe: UniverseRuntime;
  earth?: EarthProvider;
  planetProviders?: ReadonlyMap<string, RockyPlanetProvider>;
  fovRad: number;
  viewportHeightPx: number;
  cameraFarM?: number;
  /** Seconds the distant disc takes to dissolve over a physical globe that became ready. */
  handoffFadeS?: number;
  /** A monotonic clock for that dissolve, seconds. */
  nowS?: number;
}

export interface CelestialRenderContext { camera: PerspectiveCamera; }

/** Shared observer-relative mathematics for every body; Earth retains its local handoff. */
export class CelestialPresentationController {
  private samples: CelestialRenderSample[] = [];
  private activePhysicalBody?: string;
  private activePhysicalMode: 'off' | 'coarse' | 'surface' = 'off';
  /** Active enter/exit dissolve between the nearer distant disc and the physical globe. */
  private handoff?: { bodyId: string; direction: 'enter' | 'exit'; startedS: number; fromOpacity: number; lastOpacity: number };
  /** Last body whose physical globe actually drew, with the disc opacity it ended on. */
  private drawnPhysical?: { bodyId: string; discOpacity: number };

  constructor(private readonly visualLayer: CelestialBodyVisualLayer) {}

  /**
   * Opacity of the distant disc while the physical globe takes over (`enter`: 1 -> 0) or hands
   * back to the disc (`exit`: 0 -> 1). The disc sits nearer than the globe, so fading it out reads
   * as sharpening and fading it in hides the globe before it turns off. A disc taller than the
   * view, as when arriving on a surface, hands over at once.
   */
  private advanceHandoff(
    bodyId: string,
    direction: 'enter' | 'exit',
    ctx: CelestialPresentationContext,
    diameterPx: number,
  ): number {
    const duration = ctx.handoffFadeS ?? 0;
    const target = direction === 'enter' ? 0 : 1;
    if (!(duration > 0) || ctx.nowS === undefined) return target;
    if (diameterPx >= ctx.viewportHeightPx) {
      this.handoff = { bodyId, direction, startedS: Number.NEGATIVE_INFINITY, fromOpacity: target, lastOpacity: target };
      return target;
    }
    if (this.handoff?.bodyId !== bodyId || this.handoff.direction !== direction) {
      const fromOpacity = this.handoff?.bodyId === bodyId
        ? this.handoff.lastOpacity
        : direction === 'exit' && this.drawnPhysical?.bodyId === bodyId
          ? this.drawnPhysical.discOpacity
          : direction === 'enter' ? 1 : 0;
      this.handoff = { bodyId, direction, startedS: ctx.nowS, fromOpacity, lastOpacity: fromOpacity };
    }
    const progress = Math.min(1, Math.max(0, (ctx.nowS - this.handoff.startedS) / duration));
    const opacity = Math.min(1, Math.max(0, this.handoff.fromOpacity + (target - this.handoff.fromOpacity) * progress));
    this.handoff.lastOpacity = opacity;
    return opacity;
  }

  /**
   * Near the outer edge of render-safe distance (90% to 100% of `maxRenderMagnitudeM`), the nearer
   * distant disc fades in over the physical globe so leaving a large body never cuts in one frame
   * when `isRenderSafe` turns false.
   */
  private rangeEdgeDiscOpacity(centre: Vec3 | undefined, ctx: CelestialPresentationContext, diameterPx: number): number {
    const duration = ctx.handoffFadeS ?? 0;
    if (!centre || !(duration > 0) || ctx.nowS === undefined || diameterPx >= ctx.viewportHeightPx) return 0;
    const maxMag = ctx.universe.renderSpace.maxRenderMagnitudeM;
    const fadeStart = maxMag * 0.9;
    if (!(maxMag > fadeStart)) return 0;
    const extent = Math.max(Math.abs(centre[0]), Math.abs(centre[1]), Math.abs(centre[2]));
    return Math.min(1, Math.max(0, (extent - fadeStart) / (maxMag - fadeStart)));
  }

  get renderSamples(): readonly CelestialRenderSample[] { return this.samples; }
  get physicalBodyId(): string | undefined { return this.activePhysicalBody; }
  get physicalMode(): 'off' | 'coarse' | 'surface' { return this.activePhysicalMode; }

  prepare(ctx: CelestialPresentationContext): void {
    const { universe, earth } = ctx;
    const system = universe.activeSystem;
    const observer = universe.playerSystemPositionM();
    const renderFrame = universe.renderSpace.currentOrigin.frame;
    const sun = system.bodies.find(body => bodyProfile(body).bodyClass === 'star');
    const sunPosition = sun && system.positionOf(sun.id);
    const providers = ctx.planetProviders;
    const candidates = system.bodies.flatMap(body => {
      const position = system.positionOf(body.id);
      if (!position) return [];
      const delta: Vec3 = [position[0] - observer[0], position[1] - observer[1], position[2] - observer[2]];
      const distance = Math.hypot(...delta);
      const handoff = system.handoff(body.id, observer);
      const angle = handoff?.apparentAngularRadiusRad ?? angularRadiusRad(body.equatorialRadiusM, distance);
      const provider = providers?.get(body.id);
      const profile = bodyProfile(body);
      const hasProvider = profile.hasSolidSurface && (profile.surfaceKind === 'earth' ? !!earth : !!provider);
      const centre = hasProvider ? universe.renderSpace.logicalToRender(body.frameId, [0, 0, 0]) : undefined;
      const renderSafe = !!centre && universe.renderSpace.isRenderSafe(centre);
      const eligible = hasProvider && renderSafe
        && projectedDiameterPx(angle, ctx.fovRad, ctx.viewportHeightPx) >= 16
        && handoff?.mode !== 'celestial';
      return [{ body, position, delta, distance, handoff, angle, provider, profile, hasProvider, centre, renderSafe, eligible }];
    });

    // Only the largest nearby solid body streams terrain. Distant registered providers stay off.
    const physical = candidates.filter(candidate => candidate.eligible)
      .sort((a, b) => b.angle - a.angle)[0];

    // If a body just left the physical threshold while its globe is still render-safe (for instance
    // crossing the 16 px or celestial angle limit), keep its coarse globe visible while the nearer
    // distant disc fades back in over `handoffFadeS`.
    let exiting: { candidate: typeof candidates[number]; discOpacity: number } | undefined;
    if (!physical && (ctx.handoffFadeS ?? 0) > 0 && ctx.nowS !== undefined) {
      const departId = this.handoff?.direction === 'exit' ? this.handoff.bodyId : this.drawnPhysical?.bodyId;
      const cand = departId ? candidates.find(c => c.body.id === departId) : undefined;
      if (cand && cand.hasProvider && cand.renderSafe) {
        const globeReady = cand.profile.surfaceKind === 'earth'
          ? !!(earth && (earth.readiness().coarseFallbackReady || earth.readiness().viewCoverageReady))
          : !!(cand.provider && (cand.provider.readiness().coarseCoverageReady || cand.provider.readiness().surfaceCoverageReady));
        const pres = bodyPresentation(cand.angle, cand.profile.visual, ctx.fovRad, ctx.viewportHeightPx);
        if (globeReady && pres.presentationDiameterPx < ctx.viewportHeightPx) {
          const exitOpacity = Math.max(
            this.advanceHandoff(cand.body.id, 'exit', ctx, pres.presentationDiameterPx),
            this.rangeEdgeDiscOpacity(cand.centre, ctx, pres.presentationDiameterPx),
          );
          if (exitOpacity < 1) exiting = { candidate: cand, discOpacity: exitOpacity };
          else { this.handoff = undefined; this.drawnPhysical = undefined; }
        } else {
          this.handoff = undefined; this.drawnPhysical = undefined;
        }
      } else {
        this.handoff = undefined; this.drawnPhysical = undefined;
      }
    }

    const keptGlobeId = physical?.body.id ?? exiting?.candidate.body.id;
    this.activePhysicalBody = physical?.body.id;
    this.activePhysicalMode = physical ? physical.handoff?.mode === 'surface' ? 'surface' : 'coarse' : 'off';
    earth?.setStreamingMode(
      physical?.profile.surfaceKind === 'earth' ? this.activePhysicalMode
        : exiting?.candidate.profile.surfaceKind === 'earth' ? 'coarse' : 'off',
    );
    for (const [id, provider] of providers ?? []) {
      if (id === physical?.body.id) {
        provider.setStreamingMode(this.activePhysicalMode);
      } else if (id === exiting?.candidate.body.id) {
        provider.setStreamingMode('coarse');
      } else {
        provider.setStreamingMode('off');
        provider.setVisible(false);
      }
    }

    if (this.handoff && this.handoff.bodyId !== keptGlobeId) this.handoff = undefined;
    if (this.drawnPhysical && this.drawnPhysical.bodyId !== keptGlobeId) this.drawnPhysical = undefined;
    // Geometric occlusion in logical coordinates: nearer and larger discs hide what lies fully behind them.
    const occlusionBodies: OcclusionBody[] = candidates.map(c => ({ id: c.body.id, delta: c.delta, distanceM: c.distance,
      angularRadiusRad: angularRadiusRad(c.body.equatorialRadiusM, c.distance) }));
    this.samples = candidates.map((candidate, index) => {
      const occludedBy = occludingBodyId(occlusionBodies[index], occlusionBodies);
      const { body, position, delta, distance, handoff, angle, provider, profile, centre } = candidate;
      const direction = normalizeVec3(universe.frames.convertDirection(
        system.systemFrameId, renderFrame, delta));
      const phaseLightDirection = sunPosition ? normalizeVec3(universe.frames.convertDirection(
        system.systemFrameId, renderFrame,
        [sunPosition[0] - position[0], sunPosition[1] - position[1], sunPosition[2] - position[2]])) : undefined;
      // Fixed frames currently omit axial obliquity. Apply the catalog tilt to the visual pole
      // only, preserving the existing Earth/Manaus frame contract.
      const bodyOrientationRender = universe.frames.convertOrientation(body.frameId, renderFrame,
        multiplyQuat(quatFromAxisAngle([1, 0, 0], body.axialTiltRad ?? 0),
          profile.bodyClass === 'star' && body.rotationPeriodS
            ? quatFromAxisAngle([0, 1, 0], (system.time % body.rotationPeriodS) * 2 * Math.PI / body.rotationPeriodS)
            : [0, 0, 0, 1]));
      const bodyFixedOrientationRender = universe.frames.convertOrientation(body.frameId, renderFrame, [0, 0, 0, 1]);
      const presentation = bodyPresentation(angle, profile.visual, ctx.fovRad, ctx.viewportHeightPx);
      const proxy = boundedCelestialProxy(presentation.physicalTangent, presentation.extentTangent, ctx.cameraFarM ?? 100_000);
      const physicalProxyRadiusM = presentation.physicalTangent * proxy.distanceM;
      const presentationProxyRadiusM = presentation.presentationTangent * proxy.distanceM;
      const glowProxyRadiusM = presentation.glowTangent * proxy.distanceM;
      let visible = proxy.safe && distance > 0 && !occludedBy;
      let opacity = 1;
      if (body.id === physical?.body.id) {
        let globeDraws = false;
        if (profile.surfaceKind === 'earth' && earth) {
          const ready = earth.readiness();
          globeDraws = ready.coarseFallbackReady || ready.viewCoverageReady;
        } else if (provider) {
          provider.setCentre(position, system.systemFrameId, renderFrame, observer);
          if (phaseLightDirection) provider.setSunDirection(phaseLightDirection, renderFrame, renderFrame);
          const ready = provider.readiness();
          globeDraws = ready.coarseCoverageReady || ready.surfaceCoverageReady;
          provider.setVisible(globeDraws);
          provider.setOpacity(globeDraws ? 1 : 0);
        }
        if (globeDraws) {
          opacity = Math.max(
            this.advanceHandoff(body.id, 'enter', ctx, presentation.presentationDiameterPx),
            this.rangeEdgeDiscOpacity(centre, ctx, presentation.presentationDiameterPx),
          );
          visible &&= opacity > 0;
          this.drawnPhysical = { bodyId: body.id, discOpacity: opacity };
        } else {
          if (this.handoff?.bodyId === body.id) this.handoff = undefined;
          if (this.drawnPhysical?.bodyId === body.id) this.drawnPhysical = undefined;
        }
      } else if (exiting && body.id === exiting.candidate.body.id) {
        if (provider) {
          provider.setCentre(position, system.systemFrameId, renderFrame, observer);
          if (phaseLightDirection) provider.setSunDirection(phaseLightDirection, renderFrame, renderFrame);
          provider.setVisible(true);
          provider.setOpacity(1);
        }
        opacity = exiting.discOpacity;
        visible &&= opacity > 0;
        this.drawnPhysical = { bodyId: body.id, discOpacity: opacity };
      }
      if (profile.surfaceKind === 'earth' && earth && phaseLightDirection) {
        earth.setSunDirection(phaseLightDirection, renderFrame, renderFrame);
      }
      return { solarTimeS: system.time, bodyId: body.id, displayName: body.name, stellar: body.stellar, parentId: body.parentId, profile, logicalDistanceM: distance, physicalRadiusM: body.equatorialRadiusM,
        angularRadiusRad: angle, directionRender: direction, proxyDistanceM: proxy.distanceM,
        proxyRadiusM: physicalProxyRadiusM, presentationProxyRadiusM, glowProxyRadiusM,
        physicalProjectedDiameterPx: presentation.physicalProjectedDiameterPx,
        presentationDiameterPx: presentation.presentationDiameterPx,
        pointMix: presentation.pointMix, ringsOpacity: presentation.ringsOpacity,
        visible, opacity, phaseLightDirection, bodyOrientationRender, bodyFixedOrientationRender, occludedBy };
    });
  }

  render(ctx: CelestialRenderContext): void { this.visualLayer.update(this.samples, ctx.camera); }
}

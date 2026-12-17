import { UniversalTravelController } from '../world/travel/UniversalTravelController';
import { BlackHoleRuntime, nearestBlackHole, withAbsolutePosition } from '../world/travel/BlackHoleRuntime';
import { BlackHoleTransitController } from '../world/travel/BlackHoleTransitNetwork';
import type { BlackHoleDescriptor } from '../world/celestial/BlackHoleDescriptor';
import { UniversalTeleportService } from '../world/travel/UniversalTeleportService';
import { HypercruisePresentation } from '../rendering/HypercruisePresentation';
import { WormholeTunnelPresentation } from '../rendering/WormholeTunnelPresentation';
import { orientGalaxyVector } from '../world/galaxy/GalaxyCoordinates';
import { GalaxyMaterializer } from '../world/galaxy/GalaxyMaterializer';
import { findAndromedaU2Fixture } from '../world/galaxy/AndromedaU2Fixture';
import { u2TestControlsEnabled } from '../world/runtime/U1TestControls';
import { ProceduralSystemMaterializer, systemDomainLimitM, type SystemResources } from '../world/runtime/ProceduralSystemMaterializer';
import { u1TestControlsEnabled } from '../world/runtime/U1TestControls';
import { generateStarSector } from '../world/celestial/StarSector';
import { sectorIndex, SECTOR_SIZE_M } from '../world/spatial/UniverseAddress';
import { knownGalaxyRuntime } from '../world/galaxy/GalaxyRuntime';
import { Group as SystemResourceGroup } from 'three/webgpu';
import { universalTargetDiagnostics } from '../ui/UniversalTargetDiagnostics';
import { ForestBackdrop } from '../world/ForestBackdrop';
import { CameraHelper, Color, Euler, Frustum, Group, Matrix4, Mesh, Vector3 } from 'three/webgpu';
import { WORLD, QUALITY, FEATURES } from '../core/config';
import type { Collider, Target } from '../core/types';
import { SaveManager, type Settings } from '../core/SaveManager';
import { AssetManager } from '../core/AssetManager';
import { RendererManager } from '../rendering/RendererManager';
import { Atmosphere } from '../rendering/Atmosphere';
import { SpaceLayer } from '../rendering/SpaceLayer';
import { SpeedVFX, type SpeedState } from '../rendering/SpeedVFX';
import { WeatherSystem } from '../rendering/WeatherSystem';
import { WaterSystem } from '../rendering/WaterSystem';
import {
  WaterDiagnosticIsolationController,
  type VisualIsolationMode,
  type VisualIsolationTargets,
} from '../rendering/WaterDiagnosticIsolation';
import { manausBathymetry } from '../world/water/ManausBathymetry';
import { FluvialVesselSystem } from '../world/traffic/FluvialVesselSystem';
import { VehicleController, type VehicleType } from '../player/vehicles/VehicleController';
import { RuntimeMotionTrace } from './RuntimeMotionTrace';
import { powerExcavation, type ExcavationFootprint } from '../world/destruction/ExcavationFootprint';
import { PortalSystem } from '../world/spatial/PortalSystem';
import { CosmicNebulaeSystem } from '../world/sky/CosmicNebulaeSystem';
import { HLODSystem, DynamicHLODNode } from '../world/spatial/HLODSystem';
import { ManausAerialPresentation } from '../rendering/ManausAerialPresentation';
import { EarthRiverLayer } from '../world/planet/EarthRiverLayer';
import { MANAUS_ANCHOR_ECEF } from '../world/spatial/ManausFrameAdapter';
import { SOLAR_BODY_PROFILES } from '../world/celestial/CelestialBodyProfile';
import { QualityManager } from '../rendering/QualityManager';
import { WorldStreamer } from '../world/streaming/WorldStreamer';
import { ChunkMeshes } from '../world/chunks/ChunkMeshes';
import { BuildingGeneratorContext } from '../world/chunks/BuildingGenerator';
import { createRegionId } from '../world/chunks/Chunk';
import { HLODManager } from '../world/lod/HLODManager';
import { RealCityLayer } from '../world/realcity/RealCityLayer';
import { LandmarkManager } from '../world/landmarks/LandmarkManager';
import { createTerrain, setTerrainOpacity } from '../world/geodata/terrain';
import { updateUniversalLiquidTime, updateUniversalLiquidOrigin, updateUniversalLiquidSky, updateUniversalLiquidSun } from '../world/water/UniversalLiquidSystem';
import { OceanHorizonPresentation } from '../world/water/OceanHorizonPresentation';
import { GeoDebug } from '../world/geodata/GeoDebug';
import { LargoDistrict } from '../world/landmarks/largo';
import { createAirport } from '../world/realcity/airport';
import { LANDMARKS, isLand } from '../world/geodata/geodata';
import { InputController } from '../player/InputController';
import { PlayerController } from '../player/PlayerController';
import { FLIGHT } from '../player/flightConfig';
import { CameraController, cameraFlightAxes } from '../player/CameraController';
import { PowerSystem } from '../player/powers/PowerSystem';
import type { CosmicLevel } from '../player/CharacterModel';
import { TerrainDestruction } from '../world/destruction/TerrainDestruction';
import { AuthoredDestruction } from '../world/destruction/AuthoredDestruction';
import { PhysicsWorld } from '../physics/PhysicsWorld';
import { DestructionSystem } from '../world/destruction/DestructionSystem';
import { TrafficSystem } from '../world/traffic/TrafficSystem';
import { PopulationManager } from '../entities/PopulationManager';
import { MissionManager } from '../missions/MissionManager';
import { AudioManager, earthAtmosphericDensity01 } from '../audio/AudioManager';
import { HUD, type HUDPresentationDomain } from '../ui/HUD';
import { UniverseRuntime } from '../world/runtime/UniverseRuntime';
import { BlackHoleProvider } from '../world/providers/BlackHoleProvider';
import { EarthProvider } from '../world/providers/EarthProvider';
import {
  EarthTransitionController,
} from '../world/providers/EarthTransitionController';
import { GalaxyProvider } from '../world/providers/GalaxyProvider';
import { LargeScaleStructureProvider } from '../world/providers/LargeScaleStructureProvider';
import { LOCAL_GROUP_CATALOG } from '../world/celestial/GalaxyDefinition';

import { StarSectorProvider } from '../world/providers/StarSectorProvider';
import { TravelDomain } from '../world/travel/TravelDomain';
import { CelestialImpactService } from '../world/travel/CelestialImpactService';
import { RockyImpactDestructionService } from '../world/destruction/RockyImpactDestructionService';
import { PlanetExcavationService } from '../world/destruction/PlanetExcavationService';
import { GeomechanicalFractureService } from '../world/destruction/GeomechanicalFractureService';
import { MacroBodyFractureService } from '../world/destruction/MacroBodyFractureService';
import { MinorBodyDisruptionService } from '../world/destruction/MinorBodyDisruptionService';
import { AlienFloraRenderer } from '../world/life/AlienFloraRenderer';
import { AlienFaunaManager } from '../world/life/AlienFaunaManager';
import { AlienSettlementManager } from '../world/life/AlienSettlementManager';
import { CosmicSpeciesScanner } from '../world/life/CosmicSpeciesScanner';
import { CosmicAnomaliesAndRuinsManager } from '../world/life/CosmicAnomaliesAndRuinsManager';
import { PlanetaryHazardService, type PlanetaryHazardState } from '../world/life/PlanetaryHazardService';
import { PlanetaryHazardRenderer } from '../world/life/PlanetaryHazardRenderer';
import { PlanetaryRupturePresentation } from '../rendering/celestial/PlanetaryRupturePresentation';
import { JWSTCosmicPresentation } from '../rendering/JWSTCosmicPresentation';
import { CosmicPlanetTitanManager } from '../world/life/CosmicPlanetTitan';
import type { AtmosphericMedium } from '../audio/AudioManager';
import { PlanetVolumeSurfaceRenderer } from '../rendering/PlanetVolumeSurfaceRenderer';
import { bodySolarDirection } from '../rendering/PlanetVolumeLighting';
import { IMPACT_VOLUME_LIMITS } from '../world/planet/volume/PlanetVolumeImpactDemand';
import { PlanetVolumeTerrainProvider } from '../world/planet/volume/PlanetVolumeTerrainProvider';
import { PlanetVolumeCollisionProvider } from '../world/planet/volume/PlanetVolumeCollisionProvider';
import { MANAUS_COVERAGE } from '../world/providers/EarthProvider';
import { bodyFixedToGeodetic } from '../world/planet/PlanetBody';
import { planetBodyFromCelestial } from '../world/planet/PlanetBodyAdapter';
import type { CelestialImpactEvent } from '../world/travel/CelestialImpactEvent';
import type { ImpactResult } from '../player/combat/MeteorImpact';
import { impactCategory, impactKind } from '../world/destruction/ImpactCategories';
import { ManausSubsystem } from '../world/providers/ManausSubsystem';
import { PLANET_LOADING, RockyPlanetProvider } from '../world/providers/RockyPlanetProvider';
import { followSurface } from '../world/spatial/SurfaceFollow';
import { createPlanetProviders } from '../world/providers/PlanetProviderRegistry';
import { bodyProfile, bodyArrivalPolicy, supportsLanding, PHOTOSPHERE_GAMEPLAY_GRAVITY_MPS2 } from '../world/celestial/CelestialBodyProfile';
import { NavigationTargetState, celestialLockCandidates, cycleNavigationTarget, type NavigationLock } from '../world/travel/NavigationLock';
import { UniversalTargetCatalog, SOLAR_TARGET_ADDRESS } from '../world/travel/UniversalTargetCatalog';
import { UniversalTargetResolver, activeSystemTargetBodyId, intraSystemNavigationTarget, travelCapabilityLabel } from '../world/travel/UniversalTargetResolver';
import { createUniversalTarget, type UniversalNavigationTarget, type TargetSource, universalTargetKey } from '../world/travel/UniversalNavigationTarget';
import { CosmicAtlasModel } from '../world/exploration/CosmicAtlasModel';
import { CELESTIAL_LABEL_NAMES } from '../rendering/celestial/CelestialLabelLayer';
import { PhotosphereGroundVisual } from '../rendering/celestial/PhotosphereGroundVisual';
import { bodyExclusionEnvelopes, selectBodyDestination, resolveBodyDestination } from '../world/travel/BodyNavigation';
import { EARTH, surfaceGravityMps2 } from '../world/planet/PlanetBody';
import { PlanetTerrainProvider } from '../world/planet/PlanetTerrainProvider';
import { planetSurfaceRadius } from '../world/planet/PlanetSurface';
import { surfaceForBody } from '../world/planet/BodySurfaceFactory';
import { localGroundSurface } from '../world/planet/EarthSurface';
import { earthSurfaceChart, localGeodetic, localSeaLevelY, type LocalSurfaceChart } from '../world/planet/LocalSurface';
import { earthSolidGroundAt, EARTH_WET_TOLERANCE_M } from '../world/planet/EarthElevation';
import { EarthHorizonPresentation } from '../world/lod/EarthHorizonPresentation';
import { EarthCanopyLayer } from '../world/lod/EarthCanopyLayer';
import { relativeSurfaceMotion, surfaceOutwardNormal } from '../world/travel/LandingCapture';
import {
  type LandingBody, LANDING_POLICY, PlanetaryLandingIntent, landingCaptureRangeM, landingEtaS,
  predictTouchdownDirection, resolveLandingCandidate,
} from '../world/travel/PlanetaryLanding';
import { WGS84 } from '../world/spatial/WGS84';
import { SurfaceFrameService } from '../world/spatial/SurfaceFrameService';
import {
  BASE_BRAKE_ACCEL, CosmicCruiseController, type FlightTelemetry, type NavigationTarget,
  WARP_STEPS_C, COSMIC_WARP_STEPS_C, type CosmicFlightTier, cosmicTierForStep, warpLabel,
  warpSpeedMps, LIGHT_SPEED_MPS,
} from '../world/travel/CosmicFlight';

/** Below this forward speed, S stops braking and starts reversing. */
const COSMIC_REVERSE_EPSILON_MPS = 25;
const _vacuumSkyColor = new Color('#010206');
const _scratchLiquidSky1 = new Color();
const _scratchLiquidSky2 = new Color();
import { MANAUS_FRAME_ID } from '../world/spatial/ManausFrameAdapter';
import { CelestialBodyVisualLayer } from '../rendering/celestial/CelestialBodyVisualLayer';
import { CelestialPresentationController } from '../rendering/celestial/CelestialPresentationController';
import { CelestialLabelLayer } from '../rendering/celestial/CelestialLabelLayer';
import { solarDiagnostics } from '../rendering/celestial/solarPresentation';
import { gravitySourceFromBody } from '../world/celestial/GravitySource';
export interface FrameSample { fps: number; cpu: number; drawCalls: number; triangles: number; geometries: number; textures: number; active: number; cached: number; queued: number; loadedMB: number; streamMs: number; x: number; z: number }
export class Game {
  surfaceReturnTrace?: {
    bodyId: string; transition: 'returned'; frameBefore: string; frameAfter: string;
    physicsDomain: string; surfaceReady: boolean; relativeSpeedMps: number; radialSpeedMps: number;
    firstLocalStep?: { position: number[]; velocity: number[]; state: string; terrainHeightM: number };
  };
  readonly save = new SaveManager(); readonly assets = new AssetManager(); readonly rendering: RendererManager;
  readonly celestialRoot = new Group();
  readonly planetaryRoot = new Group();
  readonly manausAuthoredRoot = new Group();
  readonly activeProceduralSurfaceRoot = new Group();
  readonly localWorldRoot = this.manausAuthoredRoot;
  readonly actorRoot = new Group();
  readonly activePlanetaryLifeRoot = new Group();
  private lastActiveEcosystemBodyId: string | null = null;
  /** Backward-compatible aliases */
  readonly localRoot = this.manausAuthoredRoot;
  readonly worldRoot = this.manausAuthoredRoot;
  readonly planetRoot = this.planetaryRoot;
  readonly oceanHorizon: OceanHorizonPresentation;
  /** Distant terrain and sea around the player on the Earth outside Manaus. */
  readonly earthHorizon: EarthHorizonPresentation;
  /** Distant forest on the same ground. */
  readonly earthCanopy: EarthCanopyLayer;
  private classificationChart?: LocalSurfaceChart;
  readonly airportGroup: Group;
  private readonly renderOriginVec = new Vector3(); readonly player: PlayerController; readonly input: InputController; readonly camera: CameraController;
  readonly streamer: WorldStreamer; readonly hlod: HLODManager; readonly realCity: RealCityLayer; readonly landmarks: LandmarkManager; readonly geoDebug: GeoDebug; readonly largo: LargoDistrict; readonly atmosphere: Atmosphere; readonly space: SpaceLayer; readonly speedVfx: SpeedVFX; readonly weather: WeatherSystem; readonly water: WaterSystem; readonly vessels: FluvialVesselSystem; readonly vehicle: VehicleController; readonly portals: PortalSystem; readonly cosmicNebulae: CosmicNebulaeSystem; readonly hlodSystem: HLODSystem;
  private readonly _projScreenMatrix = new Matrix4();
  private readonly _frustum = new Frustum();
  private readonly _cameraLookDir = new Vector3();
  private cullingStats = { chunksVisible: 0, chunksCulled: 0, tilesVisible: 0, tilesCulled: 0 };
  private readonly playerStepStart = new Vector3();
  private readonly vehicleStepStart = new Vector3();
  private readonly traceVisualPosition = new Vector3();
  readonly motionTrace = typeof location !== 'undefined' && new URLSearchParams(location.search).get('motionTrace') === '1'
    ? new RuntimeMotionTrace()
    : undefined;
  private hijackedTraffic = false;
  private readonly activeThrownObjects: Array<{ pos: Vector3; vel: Vector3; slot?: number; life: number }> = [];
  readonly population: PopulationManager; readonly missions: MissionManager; readonly powers: PowerSystem; readonly destruction: DestructionSystem; traffic?: TrafficSystem; readonly audio = new AudioManager(); readonly hud: HUD; readonly quality: QualityManager;
  readonly forest: ForestBackdrop; readonly terrain: TerrainDestruction; readonly airport = new AuthoredDestruction();
  /**
   * The planetary and cosmic model. It owns the reference frames, the provider registry, the
   * streaming scheduler and the solar system; `Game` keeps the loop, the input and gameplay.
   * With `FEATURES.planetStreaming` off it observes and reports without touching the scene.
   */
  readonly universe: UniverseRuntime;
  readonly rockyImpactDestruction: RockyImpactDestructionService;
  readonly planetExcavation: PlanetExcavationService;
  readonly geomechanicalFracture: GeomechanicalFractureService;
  readonly macroBodyFracture: MacroBodyFractureService;
  readonly minorBodyDisruption: MinorBodyDisruptionService;
  readonly volumeRenderer: PlanetVolumeSurfaceRenderer;
  readonly alienFlora: AlienFloraRenderer;
  readonly alienFauna: AlienFaunaManager;
  readonly alienSettlements: AlienSettlementManager;
  readonly speciesScanner: CosmicSpeciesScanner;
  readonly cosmicRuins: CosmicAnomaliesAndRuinsManager;
  readonly planetaryHazardRenderer: PlanetaryHazardRenderer;
  readonly planetaryRupturePresentation: PlanetaryRupturePresentation;
  readonly jwstPresentation: JWSTCosmicPresentation;
  readonly planetTitans: CosmicPlanetTitanManager;
  private activeHazardState: PlanetaryHazardState = {
    type: 'none',
    alertLevel: 'nominal',
    intensity: 0,
    label: 'Ambiente Benigno',
    description: 'Condições nominais.',
    damagePerSecond: 0,
    mitigationHint: 'Operação padrão.',
  };
  private lastAudioMedium: AtmosphericMedium = 'earth-atmosphere';
  private wasUnderwater = false;
  private wasManaus = true;
  private waterRippleTimer = 0;
  private readonly underwaterBgColor = new Color('#06202c');
  readonly diagnosticIsolation = new WaterDiagnosticIsolationController();
  private hazardAlertTimer = 0;
  galaxyMaterializer?: GalaxyMaterializer;
  get galaxy(): StarSectorProvider | undefined { return this.galaxyMaterializer?.current?.starSectorProvider; }
  get sgra(): BlackHoleProvider | undefined { return this.galaxyMaterializer?.current?.centralBlackHole; }
  get localGroup(): readonly GalaxyProvider[] { return this.galaxyMaterializer?.current?.externalGalaxies ?? []; }
  readonly cosmicWeb?: LargeScaleStructureProvider;
  /** Which simulation the player is in. Urban physics runs in one of them and not the other. */
  readonly travelDomain = new TravelDomain();
  readonly interplanetary = new CosmicCruiseController();
  private universalTravelController?: UniversalTravelController;
  private hyperPresentation?: HypercruisePresentation;
  private wormholePresentation?: WormholeTunnelPresentation;
  private teleportService?: UniversalTeleportService;
  get universalTeleport(): UniversalTeleportService {
    return this.teleportService ??= new UniversalTeleportService({
      universe: this.universe,
      travelDomain: this.travelDomain,
      player: this.player,
      getColliders: () => this.activePhysicsColliders,
      prepareManaus: destination => this.manausSimulationActive ? this.streamer.prepare(new Vector3(destination.x, destination.y, destination.z)) : Promise.resolve(),
      prepareSystem: target => this.systemMaterializer.prepareTravel(target),
      notify: message => this.hud.notify(message),
      sound: name => this.audio?.play(name),
      burstVfx: pos => (this.powers as any)?.effects?.burst(pos as any, 0x91ffe1, this.player.size, 48),
      targetCatalog: this.universalTargetCatalog,
      targetResolver: this.universalTargetResolver,
      onRegionChange: region => {
        this.streamer.setRegion(region);
        this.hlod.clear();
      },
      bindDestinationPhysics: () => this.bindSurfacePhysics(),
      onTeleported: () => {
        this.releaseVehicleControl();
        this.motionTrace?.mark('universal-teleport');
      },
    });
  }
  get universalTravel(): UniversalTravelController {
    return this.universalTravelController ??= new UniversalTravelController(this.universe, this.universalTargetCatalog, {
      prepare: plan => this.systemMaterializer.prepareTravel(plan.resolvedDestination),
      arrived: plan => {
        if (plan.finalBodyTarget) { this.selectNavigationTarget(plan.finalBodyTarget); this.interplanetary.autopilot.engage(); }
        const destination = plan.resolvedDestination;
        if (destination) {
          this.cosmicAtlas.markVisited(destination.key);
        }
        this.cosmicAtlas.recordArrival(this.universe.location);
        this.hud.notify('Hypercruise concluído · chegada segura ao sistema');
      },
    });
  }
  startUniversalTravel(): boolean {
    const target = this.universalNavigationTarget; if (!target) return false;
    if (!['star', 'system', 'body', 'galaxy'].includes(target.kind)) {
      this.hud.notify(travelCapabilityLabel(this.universalTargetResolver.resolve(target).travelCapability)); return false;
    }
    try {
      const result = this.universalTravel.start(target, {
        grounded: this.player.state === 'Grounded',
        localPhysics: this.travelDomain.localPhysicsActive, landing: this.landingIntent.active,
        collision: !!this.interplanetary.lastCelestialContact || this.clearanceOrSphereM(this.universe.telemetry.dominantBody) <= 0
      });
      if (result === 'same-system') return false;
      if (result === 'started') {
        this.interplanetary.autopilot.cancel(); this.landingIntent.cancel(); this.warpStep = 0; this.player.velocity.set(0, 0, 0);
        const position = this.universe.playerSystemPositionM();
        this.travelDomain.enterSystem({ systemId: this.universe.address.systemId!, positionM: position, velocityMps: [0, 0, 0] });
        this.universe.updateSystemPose(position, [0, 0, 0], 0);
        this.hyperPresentation ??= new HypercruisePresentation(this.celestialRoot);
        const plan = this.universalTravel.state!.plan, a = plan.origin.globalPositionM, b = plan.destination.globalPositionM;
        if (a && b) {
          const local = orientGalaxyVector(this.universe.activeGalaxy.definition, b.map((v, i) => v - a[i]) as [number, number, number], true);
          const direction = this.universe.frames.convertDirection(this.universe.activeSystem.systemFrameId, this.universe.renderSpace.currentOrigin.frame, local);
          this.hyperPresentation.setDirection(direction); this.camera.setLocalView(direction);
        }
      }
      this.hud.notify(result === 'started' ? 'Hypercruise · iniciando viagem' : result === 'resumed' ? 'Hypercruise · retomando viagem' : 'Hypercruise · viagem em andamento'); return true;
    } catch (e) { this.hud.notify(e instanceof Error ? e.message : String(e)); return false; }
  }

  private impactService?: CelestialImpactService;
  get celestialImpacts(): CelestialImpactService { return this.impactService ??= new CelestialImpactService(); }
  lastCelestialImpact?: CelestialImpactEvent;
  navigation = new NavigationTargetState();
  private targetCatalog?: UniversalTargetCatalog;
  get universalTargetCatalog(): UniversalTargetCatalog { return this.targetCatalog ??= new UniversalTargetCatalog(this.universe.solarSystem); }
  get universalTargetResolver(): UniversalTargetResolver { return new UniversalTargetResolver(this.universalTargetCatalog, this.universe); }
  private atlasInstance?: CosmicAtlasModel;
  get cosmicAtlas(): CosmicAtlasModel {
    return this.atlasInstance ??= new CosmicAtlasModel(this.universalTargetCatalog, this.save, this.universalTargetCatalog.discovery, this.universalTargetResolver);
  }
  get universalNavigationTarget(): UniversalNavigationTarget | undefined { return this.navigation?.current; }
  /** Read-only active-system compatibility projection. It is never a second target store. */
  get navigationLock(): NavigationLock | undefined {
    const target = this.universalNavigationTarget, bodyId = activeSystemTargetBodyId(target, this.universe);
    return target && bodyId ? { bodyId, source: target.source, lockedAtS: target.selectedAtS, mode: target.mode } : undefined;
  }
  get navigationTarget(): NavigationTarget | undefined {
    return intraSystemNavigationTarget(this.universalNavigationTarget, this.universe);
  }
  set navigationTarget(target: NavigationTarget | undefined) {
    this.navigation ??= new NavigationTargetState();
    if (target) {
      const universal = this.activeBodyTarget(target.bodyId, 'hud');
      if (universal && intraSystemNavigationTarget(universal, this.universe)) this.navigation.select(universal);
      else this.navigation.clear();
    }
    else this.navigation.clear();
    this.interplanetary?.autopilot.cancel();
  }
  selectNavigationTarget(id: string | UniversalNavigationTarget, source: TargetSource = 'hud'): string | undefined {
    const target = typeof id === 'string' ? this.activeBodyTarget(id, source) ?? this.universalTargetCatalog.target(id, source, this.universe.activeSystem.time) : id;
    if (!target || !this.universalTargetResolver.resolve(target).valid) return;
    const descriptor = this.universalTargetCatalog.resolve(target)!.descriptor;
    this.navigation.select(createUniversalTarget(descriptor, target.source, target.selectedAtS, target.mode));
    this.interplanetary.autopilot.cancel();
    this.hud.notify('Alvo travado: ' + descriptor.displayName);
    return this.navigationLock?.bodyId ?? target.key;
  }
  private activeBodyTarget(id: string, source: TargetSource): UniversalNavigationTarget | undefined {
    if (!this.universe.activeSystem.bodies.some(b => b.id === id)) return;
    const a = this.universe.address ?? SOLAR_TARGET_ADDRESS;
    if (a.systemId === 'sol') return this.universalTargetCatalog.target(id, source, this.universe.time);
    const body = this.universe.activeSystem.bodies.find(b => b.id === id)!;
    return this.universalTargetCatalog.proceduralTarget(a.galaxyId, a.sector, a.systemId!, body.parentId ? 'body' : 'star', id, source, this.universe.time);
  }
  private materializer?: ProceduralSystemMaterializer;
  get systemMaterializer(): ProceduralSystemMaterializer {
    if (this.materializer) return this.materializer;
    const solarProviders = this.planetProviders, solarVisuals = this.celestialVisuals;
    const activate = (providers: ReadonlyMap<string, RockyPlanetProvider>, visuals: CelestialBodyVisualLayer) => {
      this.interplanetary.autopilot.cancel(); this.landingIntent.cancel(); this.warpStep = 0; this.flightTelemetry = undefined;
      for (const p of this.planetProviders.values()) { p.setLandingPrefetch(undefined); p.setStreamingMode('off'); p.setVisible(false); }
      this.earth?.setStreamingMode('off'); if (this.earth) this.earth.globe.visible = false;
      visuals.setQuality(this.rendering.preset); this.celestialVisuals.root.removeFromParent(); this.celestialRoot.add(visuals.root);
      this.planetProviders = providers; this.celestialVisuals = visuals; this.celestialController = new CelestialPresentationController(visuals);
      this.surfaceTerrains.clear(); this.physicsDomain = ''; this.volumePhysicsGeneration = -1;
      this.renderOriginVec.set(0, 0, 0); this.actorRoot.position.set(0, 0, 0); this.player.velocity.set(0, 0, 0);
      const position = this.universe.player.position;
      if (this.universe.player.frame === this.universe.activeSystem.systemFrameId) {
        this.travelDomain.enterSystem({ systemId: this.universe.address.systemId!, positionM: [...position], velocityMps: [0, 0, 0] });
        this.player.position.set(0, 0, 0); this.camera.inSpace = true;
      } else { this.travelDomain.reset(); this.player.teleport(new Vector3(...position)); this.camera.inSpace = false; }
      this.camera.skipIntro?.(); this.bindSurfacePhysics();
    };
    const solarResources: SystemResources = { install: () => { }, activate: () => activate(solarProviders, solarVisuals), dispose: () => { } };
    this.materializer = new ProceduralSystemMaterializer(this.universe, this.universalTargetCatalog, solarResources, runtime => {
      const root = new SystemResourceGroup(); let visuals: CelestialBodyVisualLayer | undefined;
      let providers: Map<string, RockyPlanetProvider> = new Map();
      try {
        const providerStart = performance.now();
        providers = createPlanetProviders(root, this.universe, runtime.bodies, false, { slices: PLANET_LOADING.slices });
        this.materializer!.timings.providers = performance.now() - providerStart;
        const visualStart = performance.now();
        visuals = new CelestialBodyVisualLayer(undefined, runtime.bodies); visuals.setQuality(this.rendering.preset); this.materializer!.timings.visuals = performance.now() - visualStart;
      } catch (error) { for (const p of providers.values()) p.dispose(); visuals?.dispose(); throw error; }
      const v = visuals; const installed: RockyPlanetProvider[] = [];
      return {
        install: () => {
          try { for (const p of providers.values()) { this.universe.providers.register(p); installed.push(p); } this.planetRoot.add(root); }
          catch (error) { for (const p of installed) this.universe.providers.unregister(p.id); throw error; }
        }, activate: () => activate(providers, v), dispose: () => {
          for (const p of providers.values()) {
            if (this.universe.providers.get(p.id) === p) { this.universe.scheduler.retireProvider(p.id, p.bodyDef.id); this.universe.providers.unregister(p.id); }
            p.dispose();
          }
          v.dispose(); root.removeFromParent();
        }
      };
    }, undefined, this.galaxyMaterializer); return this.materializer;
  }
  set systemMaterializer(materializer: ProceduralSystemMaterializer) {
    this.materializer = materializer;
  }
  /** QA only: selecting a canonical fixture does not move the observer. */
  selectU1TestSystem(): UniversalNavigationTarget | undefined {
    if (!u1TestControlsEnabled()) return;
    const sector = sectorIndex(17n, -2n, 4n), star = generateStarSector('milky_way', sector).stars.find(s => s.planetCount > 0);
    if (!star) return;
    const target = this.universalTargetCatalog.proceduralTarget('milky_way', sector, star.id, 'star', '', 'map', this.universe.time);
    if (target) this.selectNavigationTarget(target); return target;
  }
  debugMaterializeSystem(target = this.universalNavigationTarget): boolean {
    if (!u1TestControlsEnabled() || !target) return false;
    if (target.galaxyId !== this.universe.address.galaxyId) { this.hud.notify('Use U2 TEST para mudar de galáxia'); return false; }
    try {
      this.systemMaterializer.testArrival(target);
      this.cosmicAtlas.recordArrival(this.universe.location);
      this.hud.notify('U1 TEST ARRIVAL · sistema materializado');
      return true;
    }
    catch (error) { this.hud.notify('U1 TEST · ' + String(error)); return false; }
  }
  debugReturnToSolar(): void {
    if (!u1TestControlsEnabled()) return;
    this.systemMaterializer.returnToSolar();
    this.cosmicAtlas.recordArrival(this.universe.location);
    this.hud.notify('U1 TEST RETURN · Solar restaurado');
  }

  debugEnterAndromeda(): boolean {
    if (!u2TestControlsEnabled()) return false;
    try {
      const d = findAndromedaU2Fixture(this.universalTargetCatalog);
      const selected = this.universalNavigationTarget;
      const target = selected?.galaxyId === d.address.galaxyId && selected.systemId === d.star.id && this.universalTargetCatalog.resolve(selected)
        ? selected : this.universalTargetCatalog.proceduralTarget(d.address.galaxyId, d.address.sector, d.star.id, 'star', undefined, 'map', this.universe.time)!;
      this.systemMaterializer.testArrival(target); this.selectNavigationTarget(target);
      this.cosmicAtlas.recordArrival(this.universe.location);
      this.hud.notify('U2 TEST ARRIVAL · Andromeda'); return true;
    } catch (error) { this.hud.notify('U2 TEST · ' + String(error)); return false; }
  }
  debugReturnFromAndromeda(): void {
    if (!u2TestControlsEnabled()) return;
    this.systemMaterializer.returnToSolar();
    this.cosmicAtlas.recordArrival(this.universe.location);
    this.hud.notify('U2 TEST RETURN · Milky Way / Sol');
  }

  clearNavigationTarget(): void {
    this.navigation.clear(); this.interplanetary.autopilot.cancel();
    this.hud.notify('Nenhum alvo');
  }
  /** The last frame's cruise telemetry, so the HUD can show it rather than guess. */
  private flightTelemetry?: FlightTelemetry;
  /**
   * The engaged warp step, counting from 1. Zero is off.
   *
   * Lives on `Game` rather than on the player because it belongs to the travel domain, and the
   * travel domain is not something `PlayerController` knows about -- which is the point: this
   * number must never reach the local physics.
   */
  private warpStep = 0;
  /**
   * "I want to stop flying and land here." Lives with the travel layer, not the player: F is only
   * consumed by PlayerController while local physics runs, so in space nothing else could hear it.
   */
  readonly landingIntent = new PlanetaryLandingIntent();
  /** Present only while `FEATURES.earthGlobe` is on. The runtime itself never touches the scene. */
  readonly earth?: EarthProvider;
  planetProviders: ReadonlyMap<string, RockyPlanetProvider>;
  /** Compatibility for existing browser diagnostics; the registry owns provider identity. */
  get moon(): RockyPlanetProvider | undefined { return this.planetProviders.get('moon'); }
  get mars(): RockyPlanetProvider | undefined { return this.planetProviders.get('mars'); }
  readonly earthTransition = new EarthTransitionController();
  readonly manausAerial?: ManausAerialPresentation;
  private presentationDomain: HUDPresentationDomain = 'local';
  private cosmicTier: CosmicFlightTier = 'conventional';
  celestialVisuals = new CelestialBodyVisualLayer();
  celestialController = new CelestialPresentationController(this.celestialVisuals);
  readonly celestialLabels: CelestialLabelLayer;
  readonly photosphereGround = new PhotosphereGroundVisual();
  private readonly surfaceTerrains = new Map<string, PlanetTerrainProvider>();
  private physicsDomain = 'manaus';
  private physicsFrame = '';
  private volumePhysicsGeneration = -1;
  /** The generalized flat backdrop. It stands down once the globe becomes the ground. */
  private readonly flatTerrain: import('three/webgpu').Group;
  ready = false; frame: FrameSample = { fps: 0, cpu: 0, drawCalls: 0, triangles: 0, geometries: 0, textures: 0, active: 0, cached: 0, queued: 0, loadedMB: 0, streamMs: 0, x: 0, z: 0 };
  stressReport: FrameSample[] = []; private stressRoute: Vector3[] = []; private stressIndex = 0; private stressSampleTime = 0;
  private lastTime = 0;
  private liquidTimeSec = 0;
  private discoveryTime = 0; private telemetryTime = 0; private cpu = 0; private colliders: Collider[] = []; private curvedColliders: Collider[] = []; private playerLocal = new Vector3(); private direction = new Vector3(); private viewForward = new Vector3();
  private get activePhysicsColliders(): readonly Collider[] {
    return (FEATURES.curvedManaus && this.manausSimulationActive) ? this.curvedColliders : this.colliders;
  }
  private stompTimer = 0; private readonly foot = new Vector3(); private readonly surfaceService = new SurfaceFrameService('earth');
  private bounds = false; private lod = false; private culling?: CameraHelper; private spaceFactor = 0;
  /** Exponentially smoothed per-system frame cost, in milliseconds. Drives the F3 panel. */
  readonly profile: Record<string, number> = { realCity: 0, colliders: 0, player: 0, universe: 0, streamer: 0, hlod: 0, horizon: 0, canopy: 0, landmarks: 0, population: 0, destruction: 0, traffic: 0, render: 0 };
  private mark = 0; private lastSpeed = 0; private district = 'AMAZONAS';
  constructor(container: HTMLElement) {
    this.rendering = new RendererManager(container);
    this.celestialLabels = new CelestialLabelLayer(container);
    this.celestialRoot.name = 'Celestial · stars & deep space visuals';
    this.planetaryRoot.name = 'Planetary · camera-relative celestial bodies';
    this.manausAuthoredRoot.name = 'Manaus · authored city & terrain';
    this.activeProceduralSurfaceRoot.name = 'Active Procedural Surface · chunks & ocean horizon';
    this.actorRoot.name = 'Actors · player & dynamic entities';
    this.activePlanetaryLifeRoot.name = 'Planetary Life · Fauna, Flora, Settlements, Ruins & Hazards';
    this.rendering.scene.add(this.celestialRoot);
    this.rendering.scene.add(this.planetaryRoot);
    this.rendering.scene.add(this.activeProceduralSurfaceRoot);
    this.rendering.scene.add(this.actorRoot);
    this.actorRoot.add(this.activePlanetaryLifeRoot);
    this.oceanHorizon = new OceanHorizonPresentation();
    this.activeProceduralSurfaceRoot.add(this.oceanHorizon.group);
    this.earthHorizon = new EarthHorizonPresentation();
    this.activeProceduralSurfaceRoot.add(this.earthHorizon.group);
    this.earthCanopy = new EarthCanopyLayer();
    this.activeProceduralSurfaceRoot.add(this.earthCanopy.group);
    this.atmosphere = new Atmosphere(this.rendering.scene);
    // Celestial visuals belong to celestialRoot so stars and deep space visuals stay in background
    this.space = new SpaceLayer(this.celestialRoot, this.rendering.camera); this.speedVfx = new SpeedVFX(this.rendering.scene); this.water = new WaterSystem(this.worldRoot); this.weather = new WeatherSystem(this.worldRoot); this.vessels = new FluvialVesselSystem(this.worldRoot);
    this.vehicle = new VehicleController();
    this.worldRoot.add(this.vehicle.group);
    this.vehicle.spawnAt(new Vector3(WORLD.spawn.x + 5, WORLD.spawn.y + 0.5, WORLD.spawn.z - 8), 0, 'car');
    this.vehicle.onFireWeapon = (origin, direction) => {
      this.audio?.play('laser');
      this.camera.shake(0.14);

      // Real ballistic raycast targeting against colliders, buildings, and terrain
      const maxDistance = 350.0;
      const hit = PhysicsWorld.raycast(origin, direction, this.colliders, maxDistance);
      const impactPoint = new Vector3();

      if (hit && hit.point) {
        impactPoint.copy(hit.point);
      } else {
        // Raymarch against terrain elevation
        const steps = 35;
        const stepDist = maxDistance / steps;
        let foundTerrain = false;
        const checkPos = origin.clone();
        for (let i = 0; i < steps; i++) {
          checkPos.addScaledVector(direction, stepDist);
          const th = PhysicsWorld.terrainHeight(checkPos.x, checkPos.z);
          if (checkPos.y <= th) {
            checkPos.y = th;
            impactPoint.copy(checkPos);
            foundTerrain = true;
            break;
          }
        }
        if (!foundTerrain) {
          impactPoint.copy(origin).addScaledVector(direction, maxDistance);
        }
      }

      // Apply explosive impact damage at actual target hit point
      this.destruction.damageAt(impactPoint, 6.0, 250);
      this.powers?.effects.burst(impactPoint, 0x00f0ff, 1.4, 32);
      this.powers?.effects.wave(impactPoint, 8.0);
    };
    this.vehicle.onCrash = (speed) => {
      this.audio?.play('crash');
      this.camera.shake(Math.min(0.85, speed * 0.022));
      if (speed > 25.0) {
        const crashDamage = Math.round((speed - 20.0) * 12.0);
        this.player.takeDamage(crashDamage, 'Colisão Veicular Violenta');
      }
    };
    this.vehicle.onTractorCapture = (searchPos) => {
      const nearTraffic = this.traffic?.findNearestCar(searchPos, 24.0);
      if (nearTraffic) {
        const taken = this.traffic?.takeOverCar(nearTraffic.slot);
        if (taken) {
          this.audio?.play('warp-engage');
          return {
            slot: nearTraffic.slot,
            type: 'traffic',
            position: new Vector3(taken.x, taken.y, taken.z),
            velocity: new Vector3(),
            rotation: new Euler(0, taken.yaw, 0),
            mass: 1400,
          };
        }
      }
      return null;
    };
    this.vehicle.onTractorRelease = (target, releaseVel) => {
      this.audio?.play('shockwave');
      this.activeThrownObjects.push({
        pos: target.position.clone(),
        vel: releaseVel.clone(),
        slot: target.slot,
        life: 5.0,
      });
    };
    this.portals = new PortalSystem(this.worldRoot);
    this.portals.registerPortal({
      id: 'portal_sao_sebastiao',
      name: 'Portal São Sebastião',
      position: new Vector3(WORLD.spawn.x + 12, WORLD.spawn.y + 0.1, WORLD.spawn.z - 15),
      width: 4.0,
      height: 6.0,
      frameColor: 0x00f0ff
    });
    this.portals.registerPortal({
      id: 'portal_ponta_negra',
      name: 'Portal Ponta Negra',
      position: new Vector3(WORLD.spawn.x + 160, WORLD.spawn.y + 12.0, WORLD.spawn.z - 380),
      width: 4.0,
      height: 6.0,
      frameColor: 0xff8800
    });
    this.portals.linkPortals('portal_sao_sebastiao', 'portal_ponta_negra');
    this.cosmicNebulae = new CosmicNebulaeSystem(this.celestialRoot);
    this.celestialRoot.add(this.celestialVisuals.root);
    this.universe = new UniverseRuntime({ streaming: FEATURES.planetStreaming || FEATURES.earthGlobe, volume: IMPACT_VOLUME_LIMITS });
    if (FEATURES.earthGlobe) {
      this.earth = new EarthProvider(this.planetRoot, this.universe.frames, { cityOwnsGround: !FEATURES.curvedManaus, renderSpace: this.universe.renderSpace });
      this.universe.providers.register(this.earth);
      this.earth.manausSurfaceAnchor.add(this.localWorldRoot);
      this.localWorldRoot.position.set(0, 0, 0);
      this.localWorldRoot.quaternion.identity();
      this.manausAerial = new ManausAerialPresentation(this.planetRoot, this.universe.frames, this.universe.renderSpace);
    } else {
      this.rendering.scene.add(this.localWorldRoot);
    }
    this.planetRoot.add(this.photosphereGround.group);
    this.planetProviders = FEATURES.solarSystem
      ? createPlanetProviders(this.planetRoot, this.universe, undefined, true, { slices: PLANET_LOADING.slices }) : new Map();
    this.volumeRenderer = new PlanetVolumeSurfaceRenderer(this.planetRoot, this.universe.frames, this.universe.renderSpace,
      id => bodyProfile(this.universe.activeSystem.bodies.find(b => b.id === id)!), entries => {
        this.earth?.globe.volumeMask.update(entries);
        for (const provider of this.planetProviders.values()) provider.globe.volumeMask.update(entries);
      }, {
        solarDirection: id => bodySolarDirection(this.universe.activeSystem, this.universe.frames, id, this.universe.renderSpace.currentOrigin.frame),
      surface: id => { const body = this.universe.activeSystem.bodies.find(b => b.id === id); return body ? surfaceForBody(body) : undefined; },
      prepareMasks: entries => {
        const masks = [...(this.earth ? [this.earth.globe.volumeMask] : []),
        ...[...this.planetProviders.values()].map(p => p.globe.volumeMask)], commits = masks.map(m => m.prepareUpdate(entries));
        return () => { for (const commit of commits) commit(); };
      },
      maskStats: () => {
        const stats = [...(this.earth ? [this.earth.globe.volumeMask.stats] : []),
        ...[...this.planetProviders.values()].map(p => p.globe.volumeMask.stats)], tiles = stats.reduce((s, m) => s + m.tiles, 0);
        return {
          averageBounds: tiles ? stats.reduce((s, m) => s + m.averageBounds * m.tiles, 0) / tiles : 0,
          maxBounds: Math.max(0, ...stats.map(m => m.maxBounds)), zeroTiles: stats.reduce((s, m) => s + m.zeroTiles, 0), maskedTiles: stats.reduce((s, m) => s + m.maskedTiles, 0)
        };
      }
    });
    this.universe.volume.setImpactPublication(this.volumeRenderer);
    this.rockyImpactDestruction = new RockyImpactDestructionService({
      edits: this.universe.volume.edits,
      body: id => this.universe.activeSystem.bodies.find(b => b.id === id),
      requestRegion: (id, plan) => this.universe.volume.requestImpactRegion(id, plan),
      defer: plan => {
        if (FEATURES.curvedManaus || plan.bodyId !== MANAUS_COVERAGE.bodyId) return;
        const geo = bodyFixedToGeodetic(EARTH, { xM: plan.surfaceContactBodyFixedM[0], yM: plan.surfaceContactBodyFixedM[1], zM: plan.surfaceContactBodyFixedM[2] }),
          lat = geo.latRad * 180 / Math.PI, lon = geo.lonRad * 180 / Math.PI, margin = (plan.craterRadiusM + 512) / 110000;
        return lat >= MANAUS_COVERAGE.minLatDeg - margin && lat <= MANAUS_COVERAGE.maxLatDeg + margin
          && lon >= MANAUS_COVERAGE.minLonDeg - margin && lon <= MANAUS_COVERAGE.maxLonDeg + margin ? 'authored-manaus-authority' : undefined;
      }
    });
    this.planetExcavation = new PlanetExcavationService({
      edits: this.universe.volume.edits,
      surfaceForBody: id => {
        const body = this.universe.activeSystem.bodies.find(b => b.id === id);
        return body ? surfaceForBody(body) : undefined;
      },
      onTunnelCreated: plan => {
        this.universe.volume.requestEditRegion(plan.tunnelId);
      },
    });
    this.geomechanicalFracture = new GeomechanicalFractureService({
      edits: this.universe.volume.edits,
      surfaceForBody: id => {
        const body = this.universe.activeSystem.bodies.find(b => b.id === id);
        return body ? surfaceForBody(body) : undefined;
      },
      onFractureCreated: plan => {
        for (const seg of plan.faultSegments.slice(0, 8)) {
          this.universe.volume.requestEditRegion(seg.id);
        }
      },
    });
    this.macroBodyFracture = new MacroBodyFractureService({
      edits: this.universe.volume.edits,
      geomechanics: this.geomechanicalFracture,
      surfaceForBody: id => {
        const body = this.universe.activeSystem.bodies.find(b => b.id === id);
        return body ? surfaceForBody(body) : undefined;
      },
      bodyById: id => this.universe.activeSystem.bodies.find(b => b.id === id),
      onFractureCreated: plan => {
        this.universe.volume.requestEditRegion(`${plan.planId}:cap_cavity`);
      },
    });
    this.minorBodyDisruption = new MinorBodyDisruptionService({
      edits: this.universe.volume.edits,
      bodyById: id => this.universe.activeSystem.bodies.find(b => b.id === id),
    });
    this.alienFlora = new AlienFloraRenderer();
    this.activePlanetaryLifeRoot.add(this.alienFlora.root);
    this.alienFauna = new AlienFaunaManager();
    this.activePlanetaryLifeRoot.add(this.alienFauna.root);
    this.alienSettlements = new AlienSettlementManager(this.save);
    this.activePlanetaryLifeRoot.add(this.alienSettlements.root);
    this.speciesScanner = new CosmicSpeciesScanner(this.save);
    this.cosmicRuins = new CosmicAnomaliesAndRuinsManager(this.save, msg => this.hud.notify(msg), name => this.audio?.play(name));
    this.activePlanetaryLifeRoot.add(this.cosmicRuins.root);
    this.planetaryHazardRenderer = new PlanetaryHazardRenderer(this.activePlanetaryLifeRoot);
    this.planetaryRupturePresentation = new PlanetaryRupturePresentation(this.planetRoot);
    this.jwstPresentation = new JWSTCosmicPresentation();
    this.celestialRoot.add(this.jwstPresentation.root);
    this.planetTitans = new CosmicPlanetTitanManager(this.save, msg => this.hud.notify(msg), name => this.audio?.play(name));
    this.celestialRoot.add(this.planetTitans.root);
    // The far domain costs a longer depth range, so it is only opened when something needs it.
    this.rendering.domains.active = FEATURES.earthGlobe;
    this.terrain = new TerrainDestruction(this.worldRoot); PhysicsWorld.setTerrain(this.terrain);
    this.flatTerrain = createTerrain(this.manausAuthoredRoot);
    this.airportGroup = createAirport(this.airport);
    this.manausAuthoredRoot.add(this.airportGroup);
    this.geoDebug = new GeoDebug(this.manausAuthoredRoot);
    this.largo = new LargoDistrict(this.manausAuthoredRoot);
    this.landmarks = new LandmarkManager(this.manausAuthoredRoot);
    this.streamer = new WorldStreamer(this.activeProceduralSurfaceRoot);
    this.hlod = new HLODManager(this.manausAuthoredRoot);
    this.realCity = new RealCityLayer(this.manausAuthoredRoot);
    this.hlod.setDestructionSource(this.streamer);
    this.hlodSystem = new HLODSystem();
    for (const landmark of LANDMARKS) {
      this.hlodSystem.registerNode(new DynamicHLODNode(landmark.id, 'landmark', new Vector3(landmark.x, landmark.spawnHeight, landmark.z), landmark.radius));
    }
    // The city spends the global budget rather than a private one, so Manaus and the planet stop
    // each calling themselves within a 4 ms limit while together taking eight. See ManausSubsystem.
    if (FEATURES.spatialCore) this.universe.scheduler.registerSubsystem(new ManausSubsystem(this.realCity));
    this.streamer.setReplacesChunk((cx, cz) => this.realCity.coversChunk(cx, cz));
    // Behind its flag, and a provider rather than a renderer: the scheduler decides when a
    // sector loads, the budget applies, and a sector nobody wants is disposed.
    if (FEATURES.galaxyTravel) {
      this.galaxyMaterializer = new GalaxyMaterializer(this.universe, this.celestialRoot, undefined, this.rendering.preset);
      const session = this.galaxyMaterializer.prepare(this.universe.activeGalaxy.id);
      session.install(); session.activate(); session.complete?.();

      this.cosmicWeb = new LargeScaleStructureProvider(this.celestialRoot);
    }
    this.watchGround(this.worldRoot); this.forest = new ForestBackdrop(this.worldRoot);
    this.input = new InputController(this.rendering.renderer.domElement);
    this.player = new PlayerController(this.actorRoot, this.input);
    if (this.motionTrace) this.player.onPhysicsStep = step => this.motionTrace?.recordPhysicsStep(step);
    this.player.setDivineVitals();
    if (FEATURES.curvedManaus) {
      const flat = this.player.position;
      const curved = this.surfaceService.legacyPointToRenderLocal(flat.x, flat.y, flat.z);
      this.player.teleport(curved);
    }
    this.camera = new CameraController(this.rendering.camera, this.input);
    this.population = new PopulationManager(this.worldRoot, () => this.audio?.play('crowd-gasp'));
    this.missions = new MissionManager(this.worldRoot, this.save, message => this.hud?.notify(message));
    this.destruction = new DestructionSystem(this.worldRoot, this.destructible);
    this.player.beforeMove = (position, velocity, dt) => {
      const local = !this.universalTravelController?.active && this.travelDomain.localPhysicsActive;
      if (!this.manausSimulationActive && !local) return [];
      if (this.manausSimulationActive) this.destruction.plough(position, velocity, dt, true);
      this.gatherColliders();
      if (FEATURES.curvedManaus && this.manausSimulationActive) this.curveColliders();
      return this.activePhysicsColliders;
    };
    this.powers = new PowerSystem(this.actorRoot, this.player, this.rendering.camera, this.input, {
      canDeformSurface: () => this.manausSimulationActive || (this.travelDomain.localPhysicsActive && !!this.universe.telemetry.dominantBody),
      targets: () => this.getAllTargets(),
      hit: (id, force) => {
        if (this.manausSimulationActive && (this.missions.hit(id, force) || this.population.hit(id, force))) return;
        if (this.planetTitans.hit(id, force, 1000, this.player.position)) return;
        if (this.alienSettlements.hit(id, force)) return;
        if (this.cosmicRuins.hit(id, force)) return;
        this.alienFauna.hit(id, force);
      },
      reconstruct: (position, radius) => {
        const faunaRestored = this.alienFauna.reconstruct(position, radius);
        const floraRestored = this.alienFlora.reconstruct(position, radius);
        const settlementRestored = this.alienSettlements.reconstruct(position, radius);
        const ruinsRestored = this.cosmicRuins.reconstruct(position, radius);
        if (!this.manausSimulationActive) return faunaRestored + floraRestored + settlementRestored + ruinsRestored;
        this.destruction.restoreAt(position, radius);
        let flat = position;
        if (FEATURES.curvedManaus && this.travelDomain.localPhysicsActive) {
          flat = this.surfaceService.renderLocalToLegacyPoint(position.x, position.y, position.z);
        }
        return faunaRestored + floraRestored + settlementRestored + ruinsRestored + this.population.reconstruct(flat, radius) + this.realCity.restore(flat, radius) + this.streamer.restore(flat, radius) + this.landmarks.restore(flat, radius) + this.largo.restore(flat, radius) + this.airport.restore(flat, radius) + this.terrain.restoreAt(flat, radius);
      },
      impulse: (position, radius, force) => {
        if (!this.manausSimulationActive) return;
        let flat = position;
        if (FEATURES.curvedManaus && this.travelDomain.localPhysicsActive) {
          flat = this.surfaceService.renderLocalToLegacyPoint(position.x, position.y, position.z);
        }
        this.population.impulse(flat, radius, force); this.traffic?.impulse(flat, radius, force); this.camera.shake(.45);
      },
      impact: (point, footprint) => this.applyLocalImpact(point, footprint),
      damage: (point, radius, amount, excavation) => this.applyPowerDamage(point, radius, amount, excavation),
      prepare: destination => { if (!this.manausSimulationActive) return Promise.resolve(); const flat = FEATURES.curvedManaus && this.travelDomain.localPhysicsActive ? this.surfaceService.renderLocalToLegacyPoint(destination.x, destination.y, destination.z) : destination; return this.streamer.prepare(flat); }, notify: message => this.hud.notify(message), sound: name => this.audio?.play(name), getOrigin: () => this.renderOriginVec, getColliders: () => this.activePhysicsColliders, getAttackColliders: (point, radius) => this.attackColliders(point, radius),
      universalTeleport: async (rayOrigin, rayDirection) => {
        const res = this.universalTeleport.resolveFromAim(rayOrigin, rayDirection);
        if (!res) {
          this.hud.notify('Aponte para uma superfície ou alvo cósmico.');
          return false;
        }
        if (res.kind === 'local-collider' && res.localDestination) {
          // A city point seen from another frame needs the full frame change, not a local blink.
          if (res.frameId && res.frameId !== this.universe.player.frame) {
            return (await this.universalTeleport.teleport(res.localDestination)).success;
          }
          await this.powers.teleportTo(res.localDestination);
          return true;
        }
        if (res.target) {
          const result = await this.universalTeleport.teleport(res.target);
          return result.success;
        }
        return false;
      },
      excavate: (origin, direction, radius, maxDepth) => {
        const bodyId = this.universe.telemetry.dominantBody;
        const currentFrame = this.universe.player.frame;
        const body = this.universe.activeSystem.bodies.find(b => b.id === bodyId);
        if (!body || !body.frameId) return;
        const originBF = this.universe.frames.convertPosition(currentFrame, body.frameId, [origin.x, origin.y, origin.z]);
        const dirBF = this.universe.frames.convertDirection(currentFrame, body.frameId, [direction.x, direction.y, direction.z]);
        this.planetExcavation.carveDirectionalTunnel({
          bodyId,
          rayOriginBodyFixedM: originBF,
          rayDirectionBodyFixed: dirBF,
          radiusM: radius,
          maxDepthM: maxDepth,
        });
      },
      fractureCrust: (origin, energyJoules) => {
        const bodyId = this.universe.telemetry.dominantBody;
        const currentFrame = this.universe.player.frame;
        const body = this.universe.activeSystem.bodies.find(b => b.id === bodyId);
        if (!body || !body.frameId) return;
        const originBF = this.universe.frames.convertPosition(currentFrame, body.frameId, [origin.x, origin.y, origin.z]);
        this.geomechanicalFracture.propagateStressAndFracture(bodyId, originBF, energyJoules);
      },
      macroFracture: (epicenter, capRadiusM, capDepthM, ejectionSpeedMps) => {
        const bodyId = this.universe.telemetry.dominantBody;
        const currentFrame = this.universe.player.frame;
        const body = this.universe.activeSystem.bodies.find(b => b.id === bodyId);
        if (!body || !body.frameId) return;
        const originBF = this.universe.frames.convertPosition(currentFrame, body.frameId, [epicenter.x, epicenter.y, epicenter.z]);
        this.macroBodyFracture.detachPlate(bodyId, originBF, capRadiusM, capDepthM, ejectionSpeedMps ?? 5000);
      },
      disruptMinorBody: (bodyId, energyJoules) => {
        const plan = this.minorBodyDisruption.disruptMinorBody(bodyId, energyJoules);
        return plan !== undefined;
      },
      planetRupture: (bodyId, energyJoules) => {
        const minor = this.minorBodyDisruption.isBodyDisrupted(bodyId) || this.minorBodyDisruption.disruptMinorBody(bodyId, energyJoules);
        if (minor) {
          this.save.recordBodyRupture(bodyId);
          void this.save.saveToSlot('autosave');
          return true;
        }
        const plan = this.macroBodyFracture.rupturePlanet(bodyId, energyJoules);
        if (plan) {
          this.save.recordBodyRupture(bodyId);
          void this.save.saveToSlot('autosave');
          const body = this.universe.activeSystem?.bodies.find(b => b.id === bodyId);
          const radiusM = body?.equatorialRadiusM ?? 6371000;
          this.planetaryRupturePresentation.startRupture(bodyId, plan, radiusM);

          if (bodyId === 'earth') {
            this.player.state = 'Flight';
            this.player.position.y += 2500;
            this.bindSurfacePhysics();
            this.hud.notify('ALERTA CATASTRÓFICO: Terra fragmentada · Propulsão orbital de emergência ativada!');
          }
          return true;
        }
        return false;
      },
      restoreBody: (bodyId) => {
        const pRestored = this.macroBodyFracture.restorePlanet(bodyId);
        const mRestored = this.minorBodyDisruption.restoreBody(bodyId);
        if (pRestored || mRestored) {
          this.save.recordBodyRestoration(bodyId);
          void this.save.saveToSlot('autosave');
          const reconstructing = this.planetaryRupturePresentation.startReverseReconstruction(bodyId, 3.5);
          if (!reconstructing) {
            this.planetaryRupturePresentation.restore(bodyId);
          }
          return true;
        }
        return false;
      },
      getTargetBodyId: () => this.navigationLock?.bodyId ?? this.universe.telemetry.dominantBody ?? null,
      getActiveBodyId: () => this.universe.telemetry.dominantBody ?? null,
      isVehicleOccupied: () => !!this.vehicle?.isOccupied,
      onTeleport: () => this.motionTrace?.mark('power-teleport'),
    });
    this.quality = new QualityManager(this.rendering, level => this.applyDensity(level));
    this.hud = new HUD(this.save, { power: name => { void this.audio.unlock(); this.powers.use(name); }, travel: (id, debug) => { void this.travel(id, debug); }, setTarget: (id, source) => this.selectNavigationTarget(id, source), settings: settings => this.applySettings(settings), pause: open => { this.input.enabled = !open; if (open && document.pointerLockElement) void document.exitPointerLock(); }, debug: (option, value) => this.setDebug(option, value), reset: () => { this.save.reset(); location.reload(); }, stress: () => this.startStress(), atlas: this.cosmicAtlas });
    this.save.onSave = (slotId) => {
      if (slotId === 'autosave') {
        this.hud?.notify('JOGO SALVO · Salvamento automático');
      }
    };
    this.save.startAutosave(60_000);
    this.localWorldRoot.add(this.hud.diegetic.root);
    this.applySettings(this.save.data.settings);
    this.rendering.renderer.domElement.addEventListener('pointerdown', () => { void this.audio.unlock(); });
    window.addEventListener('keydown', () => { void this.audio.unlock(); }, { once: true });
    window.addEventListener('drmanaus-shake', event => this.camera.shake((event as CustomEvent<number>).detail));
    window.addEventListener('keydown', event => { if (event.code === 'F3') { event.preventDefault(); this.hud.toggleDebug(); } if (event.code === 'KeyM') { event.preventDefault(); this.hud.togglePanel('map'); } if (event.code === 'KeyH' && !this.vehicle?.isOccupied) { event.preventDefault(); this.hud.openPause('controls'); } if (event.code === 'Escape') { event.preventDefault(); this.hud.togglePause(); } });
  }
  async initialize() {
    this.cosmicAtlas.recordArrival(this.universe.location);
    await this.rendering.initialize();
    await Promise.all([this.player.character.initializeAnimations(), this.powers.initializeCharacters()]);
    await this.streamer.initialize();
    await this.realCity.initialize();
    if (this.realCity.active) {
      this.streamer.setReplacesChunk((cx, cz) => this.realCity.coversChunk(cx, cz));
      this.realCity.syncProceduralVisibility();
    }
    // Awaited during the loading screen: triangulating the real river costs about a second, and
    // that hitch belongs before the first frame rather than in the middle of play.
    await this.water.initialize();
    await this.manausAerial?.initialize(this.water.source);
    // Traffic only exists where the compiled network does, so it is built after the city loads.
    if (this.realCity.roads_graph.size > 0) {
      this.traffic = new TrafficSystem(this.worldRoot, this.realCity.roads_graph, () => this.audio?.play('car-horn'));
      this.traffic.setCount(QUALITY[this.save.data.settings.quality].vehicles * 2);
      // The old free-roaming vehicles drove through buildings and across the plaza; the road
      // graph replaces them entirely rather than running both.
      this.population.vehicleCount = 0;
    }
    this.realCity.update(this.player.position, this.player.velocity, 1);
    // Only once the compiled block masses can cover the horizon does the procedural city stand down.
    if (this.realCity.hasSkyline) this.hlod.setRealCoverage(this.realCity.coveredTiles, this.realCity.tileSize);
    this.realCity.setNight(this.save.data.settings.time === 'Night');
    this.hlod.update(this.player.position, this.streamer.activeKeys);
    // The compact offline geographic payload is optional metadata; gameplay makes no map-service calls.
    void this.assets.json('/geodata/manaus.json').catch(() => undefined);
    if (this.save.data.rupturedBodies?.length) {
      for (const bodyId of this.save.data.rupturedBodies) {
        const plan = this.macroBodyFracture.rupturePlanet(bodyId, 1e28);
        if (plan) {
          const body = this.universe.activeSystem?.bodies.find(b => b.id === bodyId);
          const radiusM = body?.equatorialRadiusM ?? 6371000;
          this.planetaryRupturePresentation.loadPersistedRupture(bodyId, plan, radiusM);
        } else {
          this.minorBodyDisruption.disruptMinorBody(bodyId, 1e25);
        }
      }
    }
    this.ready = true; this.hud.ready(); this.lastTime = performance.now();
    this.rendering.renderer.setAnimationLoop(this.tick);
  }
  private applyDensity(level: number) {
    const config = QUALITY[this.save.data.settings.quality]; const factor = 1 - level * .15;
    this.population.npcCount = Math.round(config.npcs * factor); this.population.vehicleCount = Math.round(config.vehicles * factor);
    this.streamer.setDetailRadius(config.detailRadius * factor); this.hlod.setDetailRadius(config.detailRadius * factor);
    // Window panes and balconies are the first thing to go when the frame budget slips.
    this.realCity.setDetail(config.shadows && level < 2);
    const distance = 145 * (1 - level * .14); Object.assign(this.atmosphere.sun.shadow.camera, { left: -distance, right: distance, top: distance, bottom: -distance }); this.atmosphere.sun.shadow.camera.updateProjectionMatrix();
  }
  applySettings(settings: Settings) {
    this.save.data.settings = settings; this.save.save(); this.rendering.setQuality(settings.quality);
    this.celestialVisuals.setQuality(settings.quality);
    this.galaxyMaterializer?.setQuality(settings.quality);
    this.rendering.setShadows(settings.shadows); this.camera.baseFov = settings.fov; this.camera.sensitivity = settings.sensitivity; this.camera.invertY = settings.invertY;
    this.audio.setVolumes(settings.masterVolume, settings.ambienceVolume, settings.effectsVolume); this.atmosphere.time = settings.time; this.atmosphere.weather = settings.weather; this.atmosphere.dayCycle = settings.dayCycle; this.quality.enabled = settings.dynamicResolution; this.quality.reset(); this.audio.setEnabled(settings.sound); this.destruction.setQuality(QUALITY[settings.quality].particles); this.streamer.setNight(settings.time === 'Night'); this.water.setNight(settings.time === 'Night'); this.realCity.setNight(settings.time === 'Night'); this.realCity.setDetail(settings.quality !== 'Low');
  }
  async travel(id: string, debug = false) {
    if (this.universalTravelController?.active) { this.hud.notify('Em trânsito · X desacelera / P retoma'); return; }

    if (id.startsWith('drm:v1://') || id.includes('/') || id.includes(',') || id.startsWith('coord:')) {
      void this.universalTeleport.teleport(id);
      return;
    }

    if (id === 'u2-test-arrival') { this.debugEnterAndromeda(); return; }
    if (id === 'u2-test-solar') { this.debugReturnFromAndromeda(); return; }
    if (id === 'u1-test-select') { this.selectU1TestSystem(); return; }
    if (id === 'u1-test-arrival') { this.debugMaterializeSystem(); return; }
    if (id === 'u1-test-solar') { this.debugReturnToSolar(); return; }
    if (this.universe.activeSystem !== this.universe.solarSystem) { this.hud.notify('Use U1 TEST RETURN antes de visitar Manaus'); return; }
    const landmark = LANDMARKS.find(l => l.id === id); if (!landmark) return;
    if (!debug && !this.save.data.discovered.includes(id)) { this.hud.notify('Descubra esse lugar pelo voo.'); return; }
    this.stressRoute = []; this.camera.skipIntro();
    this.releaseVehicleControl();
    this.motionTrace?.mark('landmark-travel');
    const destination = new Vector3(landmark.x, landmark.spawnHeight + 4, landmark.z);
    this.travelDomain.reset();
    this.celestialImpacts.clear(); this.lastCelestialImpact = undefined;
    this.universe.setPlayerPose(MANAUS_FRAME_ID, [destination.x, destination.y, destination.z]);
    this.bindSurfacePhysics();
    this.player.teleport(destination);
    this.gatherColliders();
    await this.powers.teleportTo(destination);
    this.hud.notify(landmark.name);
  }
  private setDebug(option: string, value: boolean | number) {
    if (option === 'speed') { this.player.speedMultiplier = Number(value); return; }
    if (option === 'bounds') this.bounds = Boolean(value); if (option === 'lod') this.lod = Boolean(value);
    this.streamer.setDebug(this.bounds, this.lod);
    if (option === 'hlod') this.hlod.setDebug(Boolean(value));
    if (option === 'geo') this.geoDebug.setEnabled(Boolean(value));
    if (option === 'roads') this.traffic?.setDebugColours(Boolean(value));
    if (option === 'wireframe') this.worldRoot.traverse(object => { if (object instanceof Mesh) { const materials = Array.isArray(object.material) ? object.material : [object.material]; for (const material of materials) if ('wireframe' in material) material.wireframe = Boolean(value); } });
    if (option === 'culling') { if (this.culling) { this.rendering.scene.remove(this.culling); this.culling.dispose(); this.culling = undefined; } if (value) { const snapshot = this.rendering.camera.clone(); snapshot.far = 500; snapshot.updateProjectionMatrix(); this.culling = new CameraHelper(snapshot); this.rendering.scene.add(this.culling); } }
  }
  startStress() {
    this.camera.skipIntro(); this.player.teleport(new Vector3(0, 160, 0)); this.stressIndex = 0; this.stressReport = [];
    this.stressRoute = ['arena', 'ponta', 'ponte', 'teatro'].map(id => { const l = LANDMARKS.find(l => l.id === id)!; return new Vector3(l.x, 160, l.z); });
    this.hud.notify('Rota de stress · Arena → Ponta Negra → Ponte → Centro');
  }
  private updateStress(dt: number) {
    const target = this.stressRoute[this.stressIndex]; if (!target) return;
    this.direction.copy(target).sub(this.player.position); const distance = this.direction.length(); this.direction.normalize(); this.player.velocity.copy(this.direction).multiplyScalar(720);
    if (distance < Math.max(30, 720 * dt)) { this.player.position.copy(target); this.stressIndex++; if (this.stressIndex >= this.stressRoute.length) { this.stressRoute = []; this.player.velocity.set(0, 0, 0); this.hud.notify(`Stress concluído · ${this.stressReport.length} amostras registradas`); } }
    else this.player.position.addScaledVector(this.direction, 720 * dt);
    this.player.state = 'Flight'; this.player.model.position.copy(this.player.position); this.player.character.animate(dt, 720, true, true, ''); this.camera.yaw = Math.atan2(-this.direction.x, -this.direction.z);
    this.stressSampleTime += dt; if (this.stressSampleTime > 1) { this.stressSampleTime = 0; this.stressReport.push({ ...this.frame }); }
  }
  /** Smoothed so one slow frame does not dominate the readout, and cheap enough to always run. */
  private lap(key: string) { const now = performance.now(); this.profile[key] += (now - this.mark - this.profile[key]) * .1; this.mark = now; }
  private advanceFrameClock(time: number): number {
    if (!Number.isFinite(time) || time <= this.lastTime) return 0;
    const elapsed = Math.max(.001, (time - this.lastTime) / 1000);
    this.lastTime = time;
    this.liquidTimeSec += Math.min(.06, elapsed);
    return elapsed;
  }

  /**
   * Advances universal transit under the same 60 ms tab-suspension cap used by local physics and
   * liquid phase, without applying temporal-power slowdown (`worldDt`).
   */
  private stepUniversalTransit(rawDt: number): number {
    if (!this.universalTravelController?.active) return 0;
    const transitDt = Math.min(.06, Math.max(0, Number.isFinite(rawDt) ? rawDt : 0));
    this.universalTravelController.update(transitDt);
    return transitDt;
  }

  private tick = (time: number) => {
    const start = performance.now(), rawDt = this.advanceFrameClock(time);
    if (!rawDt) return;
    const dt = Math.min(.06, rawDt), worldDt = dt * (this.powers.temporal ? .14 : 1);
    this.motionTrace?.begin(this.player.position, this.player.velocity);
    this.mark = performance.now();
    this.navigation.validate(this.universalTargetResolver);
    if (!this.navigationLock && this.interplanetary.autopilot.active) this.interplanetary.autopilot.cancel();
    if ((this.universalTravelController?.active || this.universalNavigationTarget && !this.navigationTarget) && this.input.consume('KeyP')) this.startUniversalTravel();
    if (this.universalTravelController?.active && this.input.consume('KeyX')) this.universalTravelController.cancel();
    this.updateTravelDomain(dt);
    const transition = this.travelDomain.transition;
    if (transition.kind === 'departed') {
      this.motionTrace?.mark('surface-departure');
      // Initialize interplanetary barycentric state from the actual current pose.
      const barycentricPos = this.universe.frames.convertPosition(
        this.universe.player.frame,
        this.universe.activeSystem.systemFrameId,
        this.universe.player.position
      );

      const velocityMps = this.universe.systemVelocityMps();

      this.travelDomain.setState({
        systemId: this.universe.address.systemId!,
        positionM: [barycentricPos[0], barycentricPos[1], barycentricPos[2]],
        velocityMps,
        referenceBodyId: this.universe.telemetry.dominantBody,
      });
      this.player.position.set(0, 0, 0);
      this.player.velocity.set(0, 0, 0);
      this.player.model.position.set(0, 0, 0);
      this.renderOriginVec.set(0, 0, 0);
      this.actorRoot.position.set(0, 0, 0);
      this.camera.inSpace = true;
      this.hud.notify(`Comando de voo · Interplanetário`);
    } else if (transition.kind === 'returned') {
      this.motionTrace?.mark('surface-return');
      this.finishSurfaceReturn(this.universe.telemetry.dominantBody);
    }
    this.followEarthSurface();
    this.bindSurfacePhysics();
    const local = !this.universalTravelController?.active && this.travelDomain.localPhysicsActive;
    this.camera.inSpace = !local;
    this.camera.prepareLook();
    const manaus = this.manausSimulationActive;
    if (!manaus && this.vehicle.isOccupied) this.releaseVehicleControl();
    const activeDominantBodyId = this.universe.telemetry.dominantBody;
    const isEarthDominant = activeDominantBodyId === 'earth';
    const isThalassaDominant = activeDominantBodyId === 'thalassa';
    const isLocalEarth = isEarthDominant && local;
    const isLocalThalassa = isThalassaDominant && local;
    const isPlanetarySurface = isLocalEarth || isLocalThalassa;
    // Authoritative region determination
    let currentLatDeg = -3.1303;
    let currentLonDeg = -60.0234;
    let currentSurfaceType: 'terrestrial' | 'ocean' | 'megawave-ocean' | 'barren' = 'terrestrial';

    if (manaus) {
      currentLatDeg = -3.1303;
      currentLonDeg = -60.0234;
      currentSurfaceType = 'terrestrial';
    } else if (isLocalThalassa) {
      const anchor = this.surfaceAnchorDeg('thalassa');
      currentLatDeg = anchor?.latDeg ?? 0;
      currentLonDeg = anchor?.lonDeg ?? 0;
      currentSurfaceType = 'megawave-ocean';
    } else if (isLocalEarth) {
      // The anchor of the collision frame, never the moving player position: streamed terrain
      // must be generated in exactly the frame physics uses.
      const anchor = this.surfaceAnchorDeg('earth');
      currentLatDeg = anchor?.latDeg ?? BuildingGeneratorContext.activeOrigin.latDeg;
      currentLonDeg = anchor?.lonDeg ?? BuildingGeneratorContext.activeOrigin.lonDeg;
      // Land or sea is decided where the player is, not where the frame is anchored.
      currentSurfaceType = this.earthWaterUnder(currentLatDeg, currentLonDeg, this.player.position) ? 'ocean' : 'terrestrial';
    } else {
      currentLatDeg = 0;
      currentLonDeg = 0;
      currentSurfaceType = activeDominantBodyId === 'thalassa' ? 'megawave-ocean' : 'barren';
    }

    const regionChanged = this.streamer.setRegion({
      bodyId: activeDominantBodyId,
      latDeg: currentLatDeg,
      lonDeg: currentLonDeg,
      isManaus: manaus,
      surfaceType: currentSurfaceType,
    });
    if (regionChanged) {
      this.hlod.clear();
      this.wasManaus = manaus;
    }
    if (manaus || isPlanetarySurface) this.destruction.beginFrame();
    const timeSecNow = this.liquidTimeSec;
    updateUniversalLiquidTime(timeSecNow);
    this.player.waterVolumeActive = Boolean(manaus || isPlanetarySurface || (local && currentSurfaceType === 'ocean'));
    if (this.water && (manaus || isPlanetarySurface || local)) {
      this.water.update(dt, timeSecNow);
    }
    if (this.atmosphere) {
      const sunInt = (this.atmosphere.time === 'Night' || this.spaceFactor > 0.85) ? 0.05 : 1.0;
      updateUniversalLiquidSun(this.atmosphere.sunDirection, sunInt);
      let zen = this.atmosphere.zenithColor;
      let hor = this.atmosphere.horizonColor;
      if (this.spaceFactor > 0.05) {
        zen = _scratchLiquidSky1.copy(zen).lerp(_vacuumSkyColor, this.spaceFactor);
        hor = _scratchLiquidSky2.copy(hor).lerp(_vacuumSkyColor, this.spaceFactor);
      }
      updateUniversalLiquidSky(zen, hor);
    }
    // Non-Earth local ENU frames are planetary presentation domains too. Earth refines this
    // below with its coverage-aware visual handoff.
    this.presentationDomain = manaus ? 'local' : local ? 'planetary' : 'orbital';
    if (this.manausAuthoredRoot) this.manausAuthoredRoot.visible = manaus;
    if (this.airportGroup) this.airportGroup.visible = manaus;
    if (this.activeProceduralSurfaceRoot) this.activeProceduralSurfaceRoot.visible = manaus || isPlanetarySurface;
    else if (this.localRoot) this.localRoot.visible = manaus || isPlanetarySurface;
    this.flatTerrain.visible = manaus;
    this.realCity.group.visible = manaus;
    this.largo.group.visible = manaus;
    this.landmarks.setVisible(manaus);
    this.water.mesh.visible = manaus;
    this.water.vfx.group.visible = Boolean(manaus || isPlanetarySurface || local);
    this.forest.mesh.visible = manaus;
    this.hlod.setVisible(manaus);

    // Uncurve position for RealCity legacy logic
    let legacyPos = this.player.position;
    if (FEATURES.curvedManaus && manaus) {
      legacyPos = this.surfaceService.renderLocalToLegacyPoint(this.player.position.x, this.player.position.y, this.player.position.z);
    }
    if (manaus) {
      this.realCity.update(legacyPos, this.player.velocity, dt);
    }
    this.lap('realCity');
    // Out here a frame covers thirteen kilometres, so a collider is not something to hit, it is
    // something to pass through before it has been tested. See TravelDomain.
    if (manaus) {
      this.gatherColliders();
      if (FEATURES.curvedManaus) this.curveColliders();
    } else if (isPlanetarySurface) {
      this.gatherColliders();
    } else {
      this.colliders.length = 0;
      this.curvedColliders.length = 0;
    }
    this.lap('colliders');
    if (local) this.stepLocalMotion(dt, worldDt, timeSecNow, manaus);
    else {
      const simSpeed = this.currentGameplaySpeedMps();
      this.player.updateTravelVisual(
        dt,
        simSpeed,
        this.viewForward,
        this.camera.yaw,
        this.camera.pitch,
        this.cosmicBoostHeld
      );
    }
    this.lap('player');

    if (FEATURES.spatialCore) {
      this.rendering.camera.getWorldDirection(this.viewForward);
      if (this.universalTravelController?.active) { this.stepUniversalTransit(rawDt); }
      else if (local) {
        this.universe.update([this.player.position.x, this.player.position.y, this.player.position.z], [this.player.velocity.x, this.player.velocity.y, this.player.velocity.z], dt, [this.viewForward.x, this.viewForward.y, this.viewForward.z]);
      } else if (this.travelDomain.state) {
        this.updateInterplanetaryFlight(dt);
      }

      if (FEATURES.galaxyTravel) {
        const address = this.universe.navigationState;
        const altitude = this.universe.telemetry.altitudeM;
        const cpos: [number, number, number] = [this.rendering.camera.position.x, this.rendering.camera.position.y, this.rendering.camera.position.z];
        this.cosmicWeb?.update(address, cpos, altitude);
      }

    } this.lap('universe');

    // Landing prefetch is gameplay-driven and separate from the angular presentation rule.
    if (!this.universalTravelController?.active) this.updateLandingPrefetch();
    this.advancePlanetLoading();
    // Prepare celestial presentation state before streaming
    if (!this.universalTravelController?.active) this.celestialController.prepare({
      universe: this.universe,
      earth: this.earth,
      planetProviders: this.planetProviders,
      fovRad: (this.rendering.camera.fov * Math.PI) / 180,
      viewportHeightPx: this.rendering.renderer.domElement.clientHeight,
      cameraFarM: this.rendering.camera.far,
      handoffFadeS: .6,
      nowS: performance.now() / 1000,
    });

    // Process streaming based on updated presentation state
    this.universe.updateStreaming(dt);

    // Suppress intact globes for ruptured bodies & drive rupture presentation
    for (const [id, provider] of this.planetProviders) {
      if ((this.save?.isBodyRuptured(id) && !this.planetaryRupturePresentation?.isRuptured(id))
        || this.planetaryRupturePresentation?.isGlobeSuppressed(id)) {
        provider.setVisible(false);
      }
    }
    if (this.earth && ((this.save?.isBodyRuptured('earth') && !this.planetaryRupturePresentation?.isRuptured('earth'))
      || this.planetaryRupturePresentation?.isGlobeSuppressed('earth'))) {
      this.earth.globe.visible = false;
    }
    for (const bodyId of this.planetaryRupturePresentation?.bodyIds() ?? []) {
      const body = this.universe.activeSystem.bodies.find(candidate => candidate.id === bodyId);
      if (!body) continue;
      const renderPosition = this.universe.renderSpace.logicalToRender(body.frameId, [0, 0, 0]);
      if (this.universe.renderSpace.isRenderSafe(renderPosition)) {
        this.planetaryRupturePresentation.setBodyPosition(bodyId, new Vector3(...renderPosition));
      }
    }
    this.planetaryRupturePresentation?.update(dt, this.rendering.camera);

    // One ground at a time. The flat backdrop and the curved planet cannot both be the surface,
    // and above the handover altitude the curvature is what the player is looking at.
    let localGroundWeight = 1;
    if (this.earth) {
      // One ground and one sky at a time. The atmosphere's 44 km sky sphere is a dome drawn
      // around the player in the local pass, so from orbit it paints straight over the planet the
      // far pass just drew. A planet-aware shell replaces it; until then it stands down with the
      // flat ground it belongs to.
      const isEarth = this.universe.telemetry.dominantBody === 'earth';
      const altitudeM = isEarth ? this.universe.telemetry.altitudeM : Number.POSITIVE_INFINITY;
      const state = this.earthTransition.update(altitudeM, this.earth, !manaus || !!this.manausAerial?.ready);
      if (isEarth) { this.presentationDomain = state.presentationDomain; localGroundWeight = state.effectiveLocalWeight; }
      // The flat backdrop handles its own crossfade based on localWeight, while the rest of
      // the local root (city, trees) remains visible as long as the ground is not fully overridden.
      setTerrainOpacity(this.flatTerrain, manaus ? state.effectiveLocalWeight : 0);
      const cityVisible = manaus ? (state.effectiveLocalWeight > 0 || state.localGroundVisible) : false;
      this.manausAuthoredRoot.visible = cityVisible;
      this.airportGroup.visible = cityVisible;

      // Told, not overwritten. Both layers set their own visibility inside an update that runs
      // later in the frame, so a `visible` flag written here is gone by the time anything is
      // drawn -- which is why the far pass drew the planet and the shell painted over it.
      this.atmosphere.planetaryView = !state.localGroundVisible;
      this.atmosphere.atmosphereWeight = state.atmosphereWeight;
      this.space.planetaryView = !state.localGroundVisible;
      // The far domain has to reach whatever the planet's distance is, or leaving orbit clips the
      // very thing the domain exists to show.
      const dominantBodyId = this.universe.telemetry.dominantBody;
      const dominantBodyDef = this.universe.activeSystem.bodies.find(b => b.id === dominantBodyId);
      const dominantBodyRadius = dominantBodyDef ? dominantBodyDef.equatorialRadiusM : 6_378_137;
      this.rendering.domains.setRange(this.universe.telemetry.altitudeM + dominantBodyRadius);
    }
    // Dynamic decoupling: In Manaus with Earth globe, manausAuthoredRoot lives on earth.manausSurfaceAnchor.
    // Outside Manaus (e.g. oceanic surfaces, Thalassa, Moon, Mars), manausAuthoredRoot remains anchored
    // and completely hidden. Active procedural surface (chunks and continuous ocean horizon) lives on
    // rendering.scene and receives inverse origin shifts.
    if (manaus && this.earth) {
      if (this.manausAuthoredRoot.parent !== this.earth.manausSurfaceAnchor) {
        this.earth.manausSurfaceAnchor.add(this.manausAuthoredRoot);
        this.manausAuthoredRoot.position.set(0, 0, 0);
        this.manausAuthoredRoot.quaternion.identity();
      }
    } else if (!manaus) {
      this.manausAuthoredRoot.visible = false;
      this.airportGroup.visible = false;
    }

    if (local) this.syncLocalRenderOrigin();
    if (manaus) {
      const updatedLegacyPos = FEATURES.curvedManaus
        ? this.surfaceService.renderLocalToLegacyPoint(this.player.position.x, this.player.position.y, this.player.position.z)
        : this.player.position;
      this.rendering.camera.getWorldDirection(this._cameraLookDir);
      const lookDir2D = { x: this._cameraLookDir.x, z: this._cameraLookDir.z };
      this.streamer.update(updatedLegacyPos, this.player.velocity, dt, lookDir2D);
      this.lap('streamer');
      this.hlod.update(updatedLegacyPos, this.streamer.activeKeys);
      this.lap('hlod');
    } else if (isPlanetarySurface) {
      this.rendering.camera.getWorldDirection(this._cameraLookDir);
      const lookDir2D = { x: this._cameraLookDir.x, z: this._cameraLookDir.z };
      this.streamer.update(this.player.position, this.player.velocity, dt, lookDir2D);
      this.cutReplacedGround(activeDominantBodyId);
      this.lap('streamer');
    }
    // Outside Manaus the Earth's nested terrain horizon draws both land and sea; the ocean-only
    // horizon keeps the other water worlds.
    const earthRemote = !manaus && isLocalEarth;
    if (this.earthHorizon) {
      if (earthRemote && localGroundWeight > .01) {
        this.earthHorizon.update(this.player.position, { latDeg: currentLatDeg, lonDeg: currentLonDeg },
          (x, z, radius) => this.streamer.coversSurfaceDisk(x, z, radius));
        this.earthHorizon.setOpacity(localGroundWeight);
      } else this.earthHorizon.hide();
      this.lap('horizon');
    }
    if (this.earthCanopy) {
      if (earthRemote && localGroundWeight > .99) {
        const ground = PhysicsWorld.terrainHeight(this.player.position.x, this.player.position.z);
        this.earthCanopy.setFelled(this.streamer.destructionRevision, this.streamer.destroyedBounds.values());
        this.earthCanopy.update(this.player.position, { latDeg: currentLatDeg, lonDeg: currentLonDeg }, {
          altitudeAboveGroundM: this.player.position.y - (Number.isFinite(ground) ? ground : 0),
          // Clumps give way only where resident chunks already draw their own trees.
          hideRadiusM: this.streamer.coveredSurfaceRadiusM(this.player.position.x, this.player.position.z, this.streamer.detailRadiusM),
        });
      } else this.earthCanopy.hide();
      this.lap('canopy');
    }
    if (this.oceanHorizon) {
      const isOceanDomain = !earthRemote && (currentSurfaceType === 'ocean' || currentSurfaceType === 'megawave-ocean' || activeDominantBodyId === 'thalassa');
      const isMegawave = (currentSurfaceType === 'megawave-ocean' || activeDominantBodyId === 'thalassa');
      const planetRadiusM = activeDominantBodyId === 'thalassa' ? 5_800_000.0 : 6_371_000.0;
      this.oceanHorizon.setSolvent(
        isMegawave ? 'megawave-ocean' : 'terrestrial-ocean',
        0,
        planetRadiusM
      );
      this.oceanHorizon.update(this.player.position, isOceanDomain && local, isPlanetarySurface && this.streamer,
        (x, z) => manausBathymetry.seaLevelAt(x, z));
    }
    // Real dt, never worldDt: the high-speed ram must match the distance actually flown.
    if (manaus || isPlanetarySurface) {
      const characterVelocity = this.vehicle.isOccupied ? null : this.player.velocity;
      this.destruction.update(dt, this.player.position, characterVelocity, this.player.state === 'Grounded');
      this.lap('destruction');
    }
    if (manaus) {
      const updatedLegacyPos = FEATURES.curvedManaus
        ? this.surfaceService.renderLocalToLegacyPoint(this.player.position.x, this.player.position.y, this.player.position.z)
        : this.player.position;
      this.traffic?.update(worldDt, updatedLegacyPos); this.lap('traffic');
      this.vessels.update(worldDt, timeSecNow, updatedLegacyPos.x, updatedLegacyPos.z);
      if (!this.vehicle.isOccupied) this.vehicle.update(worldDt, this.input, updatedLegacyPos, this.colliders);
      // Ballistic simulation of tractor beam thrown physical objects
      for (let i = this.activeThrownObjects.length - 1; i >= 0; i--) {
        const obj = this.activeThrownObjects[i];
        obj.life -= worldDt;
        obj.vel.y -= 9.81 * worldDt;
        obj.pos.addScaledVector(obj.vel, worldDt);

        const groundY = PhysicsWorld.terrainHeight(obj.pos.x, obj.pos.z);
        const hit = PhysicsWorld.raycast(obj.pos, obj.vel.clone().normalize(), this.colliders, obj.vel.length() * worldDt + 0.5);

        if (hit || obj.pos.y <= groundY + 0.6 || obj.life <= 0) {
          const impactPoint = hit?.point ?? obj.pos;
          const impactSpeed = obj.vel.length();
          if (impactSpeed > 10.0) {
            this.audio?.play('crash');
            this.camera.shake(Math.min(0.75, impactSpeed * 0.022));
            this.destruction.damageAt(impactPoint, 6.0, 300);
            this.powers?.effects.burst(impactPoint, 0xffa500, 1.8, 48);
            this.powers?.effects.wave(impactPoint, 10.0);
          } else if (obj.slot !== undefined) {
            this.traffic?.returnCar(impactPoint, 0);
          }
          this.activeThrownObjects.splice(i, 1);
        }
      }
    }
    // Actors are suppressed as the world starts to blur past: simulating NPCs kilometres behind
    // the player costs the same as simulating them in front, and none of it can be seen.
    this.suppressActors();
    const speedNow = this.currentGameplaySpeedMps();
    this.speedVfx.update(dt, this.speedState(), speedNow);
    // The field of view opens with the effect, and the shake follows ACCELERATION rather than
    // speed, so holding a steady 8 000 m/s is smooth while entering it is not.
    this.camera.speedFov = this.speedVfx.fovBoost;
    const shake = this.speedVfx.shakeFor((speedNow - this.lastSpeed) / Math.max(dt, .001));
    if (shake > .004) this.camera.shake(shake);
    this.lastSpeed = speedNow;
    if (manaus) {
      const updatedLegacyPos = FEATURES.curvedManaus
        ? this.surfaceService.renderLocalToLegacyPoint(this.player.position.x, this.player.position.y, this.player.position.z)
        : this.player.position;
      this.largo.update(updatedLegacyPos, worldDt);
      this.landmarks.update(updatedLegacyPos, worldDt); this.lap('landmarks');
      this.population.update(worldDt, updatedLegacyPos, this.player.size, this.player.velocity); this.lap('population');
      this.missions.update(worldDt, updatedLegacyPos);
    }
    this.camera.inSpace = !local;
    this.camera.update(
      this.player,
      this.renderOriginVec,
      dt,
      local ? this.activePhysicsColliders : [],
      this.vehicle?.isOccupied,
      this.vehicle?.activeType
    );
    this.rendering.camera.updateMatrixWorld();

    // Render celestial presentation
    if (!this.universalTravelController?.active) this.celestialController.render({
      camera: this.rendering.camera
    });
    this.manausAerial?.update(this.universe.telemetry.altitudeM, !this.universalTravelController?.active && this.universe.telemetry.dominantBody === 'earth',
      this.rendering.camera.position.toArray() as [number, number, number], this.rendering.camera.fov * Math.PI / 180,
      this.rendering.renderer.domElement.clientHeight,
      bodySolarDirection(this.universe.activeSystem, this.universe.frames, 'earth', this.universe.renderSpace.currentOrigin.frame));
    this.space.setSolarPresentation(this.universalTravelController?.active ? undefined : this.celestialController.renderSamples.find(sample => sample.profile?.bodyClass === 'star'));
    this.celestialLabels.update(this.universalTravelController?.active ? [] : this.celestialController.renderSamples, this.rendering.camera, {
      selectedBodyId: this.navigationLock?.bodyId,
      inTravel: this.travelDomain.kind === 'interplanetary',
      referenceBodyId: this.universe.resolveBodyContext().dominantBody,
    });
    // After the camera settles: the portal skin samples in screen space, so a stale matrix would
    // stretch the galaxy by the viewport and leave it static as the player looks around.
    this.player.character.updateCosmicView(this.rendering.camera);
    this.player.character.setCosmicLevel(this.cosmicLevel(), speedNow, this.direction); if (!this.universalTravelController?.active) this.powers.update(dt, worldDt);
    this.playerLocal.copy(this.player.position).sub(this.renderOriginVec);
    const altitudeNow = manaus ? this.player.position.y : this.universe.telemetry.altitudeM;
    const dominantBodyId = this.universe.telemetry.dominantBody;
    const dominantBodyDef = dominantBodyId ? this.universe.activeSystem?.bodies?.find(b => b.id === dominantBodyId) : undefined;
    const dominantBodyProf = dominantBodyDef ? bodyProfile(dominantBodyDef) : (dominantBodyId === 'earth' ? SOLAR_BODY_PROFILES.earth : undefined);
    const dominantBiosphere = dominantBodyProf?.environment?.biosphere;
    const isEarth = dominantBodyId === 'earth';
    const bodyHasAtmosphere = dominantBodyProf?.hasAtmosphere ?? isEarth;

    if (!isEarth && bodyHasAtmosphere && local) {
      const palette = PlanetaryHazardService.getAtmospherePalette({
        bodyId: dominantBodyId ?? 'unknown',
        classification: dominantBodyProf?.environment?.classification,
        biosphere: dominantBiosphere,
      });
      this.atmosphere.setPlanetaryAtmosphere(palette);
    } else if (isEarth) {
      this.atmosphere.setPlanetaryAtmosphere(null);
    }

    const skyAltitude = !this.universalTravelController?.active && bodyHasAtmosphere && (isEarth || local) ? altitudeNow : 1_000_000;
    this.atmosphere.setAltitude(skyAltitude);
    this.atmosphere.update(worldDt, this.playerLocal);
    this.space.update(skyAltitude, this.atmosphere.sunDirection, this.atmosphere.time === 'Night', worldDt, this.atmosphere.weather === 'clear' ? 0 : 1);
    this.spaceFactor = this.space.spaceFactor;
    this.jwstPresentation.update(this.rendering.camera.position, this.spaceFactor);
    this.planetTitans.update(
      worldDt,
      this.universe.renderSpace,
      this.universe.activeSystem.systemFrameId,
      this.universe.activeSystem.time,
      this.universe.solarSystem,
      this.player.position,
      (dmg, reason) => {
        this.camera.shake(0.65);
        this.audio?.play('energy');
        const res = this.player.takeDamage(dmg, reason);
        if (res.fatal) {
          this.hud.notify(`⚡ O Leviatã Astral causou colapso quântico (${reason})!`);
        } else if (res.damageDealt > 0) {
          this.hud.notify(`⚠ Alerta de Dano Cósmico: -${Math.round(res.damageDealt)} HP (${reason})`);
        }
      },
    );
    const flash = manaus ? this.weather.update(
      worldDt,
      this.player.position,
      this.atmosphere.weather,
      14.0,
      (_intensity) => {
        this.camera.shake(0.35);
        this.audio?.play('thunder');
      }
    ) : 0;
    if (flash) this.atmosphere.sun.intensity += flash;
    if (manaus) {
      this.realCity.setWetness(this.weather.wetnessFactor);
    }

    if (this.district === 'FOTOSFERA' || this.physicsDomain === 'sun') {
      this.atmosphere.sky.visible = false;
      this.atmosphere.clouds.visible = false;
      this.atmosphere.planetaryView = true;
      this.space.planetaryView = true;
      const fog = this.rendering.scene.fog as any;
      if (fog) { fog.near = 1e8; fog.far = 1e9; }
    } else if (!isEarth && (!bodyHasAtmosphere || !local)) {
      this.atmosphere.sky.visible = false;
      this.atmosphere.clouds.visible = false;
      this.atmosphere.planetaryView = true;
      this.space.planetaryView = true;
    } else if (!isEarth && bodyHasAtmosphere && local) {
      this.atmosphere.clouds.visible = false;
      this.atmosphere.planetaryView = false;
      this.space.planetaryView = false;
    }

    const hazardState = PlanetaryHazardService.evaluateHazard({
      bodyId: dominantBodyId ?? 'earth',
      classification: dominantBodyProf?.environment?.classification,
      biosphere: dominantBiosphere,
      altitudeM: altitudeNow,
      temperatureK: dominantBiosphere?.averageTemperatureK,
      timeSeconds: this.universe.time,
    });
    this.activeHazardState = hazardState;
    this.planetaryHazardRenderer.update(dt, this.player.position, hazardState);

    if (hazardState.alertLevel === 'critical' || hazardState.alertLevel === 'caution') {
      this.hazardAlertTimer += dt;
      if (this.hazardAlertTimer > 15) {
        this.hazardAlertTimer = 0;
        this.hud.notify(`ALERTA AMBIENTAL: ${hazardState.label.toUpperCase()}`);
        this.audio?.play('hazard-alarm');
      }
    } else {
      this.hazardAlertTimer = 0;
    }

    const viewportHeight = this.rendering.renderer.domElement.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 1080);
    this.galaxyMaterializer?.update(
      [this.rendering.camera.position.x, this.rendering.camera.position.y, this.rendering.camera.position.z],
      altitudeNow,
      { fov: this.rendering.camera.fov, aspect: this.rendering.camera.aspect, viewportHeightPx: viewportHeight },
    );

    let audioMedium: AtmosphericMedium = 'vacuum';
    if (!this.universalTravelController?.active) {
      if (dominantBodyId === 'earth') {
        audioMedium = 'earth-atmosphere';
      } else if (local && bodyHasAtmosphere) {
        if (dominantBiosphere?.atmosphereBreathability === 'corrosive-hazard' || dominantBodyId === 'venus') {
          audioMedium = 'alien-toxic';
        } else if (dominantBodyProf?.environment?.classification === 'dense-atmosphere-rocky' || dominantBodyProf?.bodyClass === 'gas-giant') {
          audioMedium = 'alien-dense';
        } else if (dominantBiosphere?.averageTemperatureK && dominantBiosphere.averageTemperatureK < 165) {
          audioMedium = 'cryogenic-winds';
        } else {
          audioMedium = 'alien-thin';
        }
      } else if (local) {
        audioMedium = 'airless-surface';
      }
    }
    this.lastAudioMedium = audioMedium;

    const currentDensity = this.universalTravelController?.active ? 0 : (dominantBodyId === 'earth' ? earthAtmosphericDensity01(altitudeNow) : bodyHasAtmosphere && local ? 0.85 : 0);
    const warpEngaged = Boolean(this.universalTravelController?.active || this.warpStep > 0);
    const warpFactorNow = this.warpStep > 0 ? warpSpeedMps(this.warpStep, true) / LIGHT_SPEED_MPS : (this.universalTravelController?.active ? 1000 : 1);
    const isBlackHoleNearby = dominantBodyId === 'sgra' || dominantBodyId === 'sagittarius-a-star';
    const blackHoleProx = isBlackHoleNearby ? Math.min(1, Math.max(0, 1 - (altitudeNow / 1e11))) : 0;

    if ((manaus || isPlanetarySurface) && this.water && this.input.consume('KeyU')) {
      const nextDebug = !this.water.clearDebugMode;
      this.water.setClearDebugMode(nextDebug);
      this.hud.notify(
        nextDebug
          ? 'Diagnóstico Óptico (U): ÁGUA CRISTALINA + CONTORNOS 2m — leito 3D totalmente visível'
          : 'Diagnóstico Óptico (U): Visual final do Rio Negro restaurado'
      );
    }
    if (manaus && this.input.consume('KeyI')) {
      const nextMode = this.diagnosticIsolation.cycleNext(this.getIsolationTargets());
      this.hud.notify(`Isolamento Visual (I): ${this.diagnosticIsolation.label} [${nextMode}]`);
    }
    if (manaus && this.input.consume('KeyO')) {
      const nextLock = !this.quality.diagnosticNativeLock;
      this.quality.setDiagnosticNativeLock(nextLock);
      const diag = this.rendering.resolutionDiagnostics;
      this.hud.notify(
        nextLock
          ? `Diagnóstico de Resolução (O): TRAVADO EM 100% NATIVO (${diag.internalWidthPx}x${diag.internalHeightPx})`
          : `Diagnóstico de Resolução (O): Escala dinâmica restaurada (${Math.round(diag.renderScale * 100)}%)`
      );
    }
    if (this.diagnosticIsolation.isActive) {
      this.diagnosticIsolation.apply(this.getIsolationTargets());
    }

    const sub = this.player.submersion;
    const isPlayerInWater = Boolean((manaus || isPlanetarySurface || local) && sub.inWater && sub.feetSubmerged);
    if (!this.wasUnderwater && isPlayerInWater) {
      const impactSpeed = Math.abs(this.player.velocity.y);
      const intensity = Math.min(3.5, Math.max(1.0, impactSpeed / 5.0));
      this.water?.createSplash(this.player.position.x, this.player.position.z, intensity, Math.min(14, 5 + impactSpeed * 0.4), sub.surfaceY);
      this.audio?.play('water-splash');
    } else if (isPlayerInWater && speedNow > 0.4 && sub.submergeDepthM < 1.5 * this.player.size) {
      this.waterRippleTimer += dt;
      if (this.waterRippleTimer > 0.42) {
        this.waterRippleTimer = 0;
        this.water?.createRipple(this.player.position.x, this.player.position.z, 0.3, 1.5, 1.3, sub.surfaceY);
        if (speedNow > 1.8) {
          this.water?.createWake(this.player.position.x, this.player.position.z, this.player.velocity.x, this.player.velocity.z, speedNow, 1.4, sub.surfaceY);
        }
      }
    }
    this.wasUnderwater = isPlayerInWater;

    // Evaluate camera underwater volumetric medium transition
    const camWorldX = this.camera.globalPosition.x;
    const camWorldY = this.camera.globalPosition.y;
    const camWorldZ = this.camera.globalPosition.z;
    const camWaterY = manausBathymetry.sampleWaterSurface(camWorldX, camWorldZ, timeSecNow);
    const camOverWater = manausBathymetry.isWater(camWorldX, camWorldZ) || sub.inWater;
    const isCameraUnderwater = Boolean((manaus || isLocalEarth) && camOverWater && camWorldY < camWaterY + 0.04);
    this.water?.setCameraUnderwater(
      isCameraUnderwater,
      camWorldX,
      camWorldY,
      camWorldZ,
    );

    const riverName = sub.riverType === 'solimoes' ? 'solimoes' : 'negro';
    if (isCameraUnderwater) {
      // Atmosphere.sky has `fog: false`; hiding it underwater prevents the bright sky dome
      // from shining through below the top water layer and making the water volume look empty
      this.atmosphere.sky.visible = false;
      this.atmosphere.clouds.visible = false;
      const fog = this.rendering.scene.fog as any;
      if (!manaus && isLocalEarth) {
        // Deep oceanic blue underwater medium
        this.underwaterBgColor.set('#041a30');
        this.rendering.scene.background = this.underwaterBgColor;
        if (fog) {
          fog.color?.set?.('#041a30');
          fog.near = 1.0;
          fog.far = 140;
        }
      } else if (this.water?.clearDebugMode) {
        this.underwaterBgColor.set('#123a4d');
        this.rendering.scene.background = this.underwaterBgColor;
        if (fog) {
          fog.color?.set?.('#123a4d');
          fog.near = 18;
          fog.far = 320;
        }
      } else if (riverName === 'solimoes') {
        this.underwaterBgColor.set('#3a2c1a');
        this.rendering.scene.background = this.underwaterBgColor;
        if (fog) {
          fog.color?.set?.('#3a2c1a');
          fog.near = 0.2;
          fog.far = 26;
        }
      } else {
        // Authentic Rio Negro deep aquatic teal-black underwater medium
        this.underwaterBgColor.set('#06202c');
        this.rendering.scene.background = this.underwaterBgColor;
        if (fog) {
          fog.color?.set?.('#06202c');
          fog.near = 0.3;
          fog.far = 34;
        }
      }
    } else if (this.rendering.scene.background === this.underwaterBgColor) {
      this.rendering.scene.background = null;
    }

    const teatro = LANDMARKS.find(l => l.id === 'teatro');
    const isTheaterIndoor = Boolean(manaus && teatro && Math.hypot(this.player.position.x - teatro.x, this.player.position.z - teatro.z) < 48 && this.player.position.y < 35);
    const titanDist = this.planetTitans?.titans?.[0] ? this.planetTitans.root.position.length() : 999_999_999;
    const titanProximity = this.travelDomain.localPhysicsActive ? 0 : Math.min(1, Math.max(0, 1 - (titanDist / 2_500_000)));

    this.audio?.update({
      medium: audioMedium,
      atmosphericDensity01: currentDensity,
      speedMps: speedNow,
      altitudeM: altitudeNow,
      rain: manaus && ['rain', 'storm'].includes(this.atmosphere.weather),
      river: manaus && sub.inWater,
      underwater: Boolean(isCameraUnderwater || sub.headSubmerged),
      riverName,
      theaterIndoor: isTheaterIndoor,
      titanProximity,
      hazardIntensity: hazardState.intensity,
      hypersonicActive: speedNow > 340 && currentDensity > 0.01,
      warpActive: warpEngaged,
      warpFactor: warpFactorNow,
      blackHoleProximity: blackHoleProx,
    });
    if (this.vehicle?.isOccupied) {
      const telem = this.vehicle.getTelemetry();
      this.audio?.updateVehicleEngine(
        true,
        telem.type,
        telem.rpm,
        telem.throttle,
        this.vehicle.isBoosting,
        telem.speedMps
      );
    } else {
      this.audio?.updateVehicleEngine(false);
    }
    if (manaus) {
      this.discoveryTime += dt; if (this.discoveryTime > .5) { this.discoveryTime = 0; for (const landmark of LANDMARKS) if (Math.hypot(landmark.x - this.player.position.x, landmark.z - this.player.position.z) < Math.max(240, landmark.radius) && this.save.discover(landmark.id)) { this.hud.notify(`LUGAR DESCOBERTO · ${landmark.shortName}`); this.audio?.play('discovery'); } this.streamer.setNight(this.atmosphere.time === 'Night'); this.realCity.setNight(this.atmosphere.time === 'Night'); this.realCity.syncProceduralVisibility(); this.updateDistrict(); }
    }
    if (manaus) { this.terrain.update(this.localTerrainPosition(this.player.position), this.renderOriginVec); this.forest.update(this.player.position); }
    if (!this.universalTravelController?.active) {
      this.bindSurfacePhysics();
      this.volumeRenderer.update();
      this.photosphereGround.update(dt, this.player.position, this.district === 'FOTOSFERA' || this.physicsDomain === 'sun');
      const activeBodyId = this.universe.navigationState.bodyId ?? (this.manausSimulationActive ? 'earth' : undefined);
      if (activeBodyId !== this.lastActiveEcosystemBodyId) {
        this.clearEcosystemEntities();
        this.lastActiveEcosystemBodyId = activeBodyId ?? null;
      }
      if (activeBodyId && this.save?.isBodyRuptured(activeBodyId)) {
        this.clearEcosystemEntities();
      } else {
        const activeBody = activeBodyId ? this.universe.activeSystem.bodies.find(b => b.id === activeBodyId) : undefined;
        const activeSurface = activeBody ? surfaceForBody(activeBody) : undefined;
        const activeBiosphere = activeBody ? bodyProfile(activeBody).environment?.biosphere : undefined;
        if (activeBodyId === 'earth' || this.manausSimulationActive) {
          this.alienFlora.clear();
          this.alienFauna.clear();
          this.alienSettlements.clear();
          this.cosmicRuins.clear();
        } else {
          this.alienFlora.update(this.player.position, activeSurface, activeBiosphere);
          this.alienFauna.update(dt, this.player.position, activeSurface, activeBiosphere);
          this.alienSettlements.update(dt, this.player.position, activeSurface, activeBiosphere);
          this.cosmicRuins.update(dt, this.player.position, activeSurface, activeBiosphere);
        }
      }
    }
    const transit = this.universalTravelController?.state;
    const bhTransit = this.blackHoleRuntime?.transit.active
      ? { phase: this.blackHoleRuntime.transit.phase, progress01: this.blackHoleRuntime.transit.progress01 }
      : undefined;
    const inTransit = Boolean(transit || bhTransit);
    this.planetRoot.visible = !inTransit; this.celestialVisuals.root.visible = !inTransit;
    if (this.galaxyMaterializer?.current) this.galaxyMaterializer.current.root.visible = !inTransit;
    this.actorRoot.visible = !inTransit;
    if (bhTransit) {
      this.wormholePresentation ??= new WormholeTunnelPresentation(this.celestialRoot);
      this.wormholePresentation.update(bhTransit, this.rendering.camera, dt);
      this.hyperPresentation?.update(undefined, this.rendering.camera, dt);
    } else {
      this.wormholePresentation?.update(undefined, this.rendering.camera, dt);
      if (this.universalTravelController?.active) {
        this.hyperPresentation?.update(transit, this.rendering.camera, dt);
      } else if (this.flightTelemetry && this.flightTelemetry.speedMps > 10 * 299_792_458) {
        this.hyperPresentation ??= new HypercruisePresentation(this.celestialRoot);
        const { forward: camFwd } = cameraFlightAxes(this.rendering.camera);
        this.hyperPresentation.setDirection([camFwd.x, camFwd.y, camFwd.z]);
        this.hyperPresentation.update(
          {
            kind: 'local-superluminal',
            effectiveSpeedMps: this.flightTelemetry.speedMps,
            phase: 'cruise',
          },
          this.rendering.camera,
          dt,
        );
      } else {
        this.hyperPresentation?.update(undefined, this.rendering.camera, dt);
      }
    }
    if (this.cosmicNebulae) {
      this.cosmicNebulae.update(this.rendering.camera.position, dt);
    }
    if (this.portals) {
      this.portals.update(this.rendering.camera, dt);
      this.portals.renderPortals(this.rendering.renderer, this.rendering.scene, this.rendering.camera);
    }
    this.hud.diegetic.update(this.rendering.camera, dt, this.getAllTargets(), this.powers.softTargetInfo.id ?? undefined);
    this.hlodSystem.evaluate(this.rendering.camera);
    // GTA / RAGE-style hierarchical frustum culling:
    // Update camera frustum planes and cull non-visible chunks and real city tiles
    this._projScreenMatrix.multiplyMatrices(this.rendering.camera.projectionMatrix, this.rendering.camera.matrixWorldInverse);
    this._frustum.setFromProjectionMatrix(this._projScreenMatrix);
    const streamerCull = this.streamer.cullFrustum(this._frustum, this.rendering.camera.position, 72);
    const realCityCull = this.realCity.cullFrustum(this._frustum, this.rendering.camera.position, 120);
    this.cullingStats.chunksVisible = streamerCull.visible;
    this.cullingStats.chunksCulled = streamerCull.culled;
    this.cullingStats.tilesVisible = realCityCull.visible;
    this.cullingStats.tilesCulled = realCityCull.culled;

    this.rendering.renderer.render(this.rendering.scene, this.rendering.camera);
    this.cpu += (performance.now() - start - this.cpu) * .08; this.quality.update(rawDt); this.telemetryTime += dt;
    if (this.telemetryTime > .2) { this.telemetryTime = 0; this.sample(); }
    const frame = this.frame;
    const animDebug = this.player.character.animationController.debugState;
    const activeClipName = this.player.character.animationDebug?.clip ?? animDebug.currentAnimation;
    const resDiag = this.rendering.resolutionDiagnostics;
    const softTarget = this.powers.softTargetInfo;
    const hitStopMs = this.powers.hitStop.remainingMs;
    const navFlight = this.hudFlight();
    // The F3 panel is built only while open. Its volume metrics also pruned stale meshes, so that
    // happens here every frame.
    this.universe.volume?.pruneStaleMeshes();
    this.hud.update(dt, { position: this.player.position, origin: this.renderOriginVec, velocity: this.player.velocity, speedMps: speedNow, altitudeM: altitudeNow, yaw: this.camera.yaw, state: this.player.state, size: this.player.size, selected: this.powers.selected, temporal: this.powers.temporal, title: this.missions.title, objective: this.missions.objective, hint: this.missions.hint, destination: this.missions.destination, remaining: this.missions.remaining, stage: this.missions.stage, time: this.atmosphere.clock, weather: this.atmosphere.weather, fps: frame.fps, backend: this.rendering.backend, speedMode: this.player.speedMode, megaMode: this.player.megaMode, interplanetaryMode: this.travelDomain.localPhysicsActive ? this.player.interplanetaryMode : this.travelDomain.isTravelling, flightLabel: this.flightLabel(), spaceFactor: this.spaceFactor, district: this.district, location: this.universe.location, missionMarkerActive: this.manausSimulationActive, presentationDomain: this.presentationDomain, targetCatalog: this.universalTargetCatalog.descriptors, systemBodies: this.hudBodies(), flight: navFlight, nearbyBody: this.nearestNamedBody(), bossStatus: this.planetTitans?.bossTelemetry ?? null, interactionPrompt: this.getInteractionPrompt(), vehicleTelemetry: this.vehicle?.isOccupied ? this.vehicle.getTelemetry() : null, playerVitals: { health: this.player.health, maxHealth: this.player.maxHealth, shield: this.player.shield, maxShield: this.player.maxShield, isInvulnerable: this.player.isInvulnerable, damageFlash: this.player.damageFlash }, debug: !this.hud.debugOpen ? {} : { 'Renderer': this.rendering.backend, 'FPS': frame.fps, 'Frame (ms)': this.quality.averageMs.toFixed(1), 'CPU (ms)': this.cpu.toFixed(1), 'GPU (ms)': 'indisponível', 'Draw calls': frame.drawCalls, 'Triângulos': frame.triangles.toLocaleString(), 'Geometrias / texturas': `${frame.geometries} / ${frame.textures}`, 'Chunks ativos / cache': `${frame.active} / ${frame.cached}`, 'Fila de streaming': frame.queued, 'Streaming (ms)': frame.streamMs.toFixed(2), 'Memória estimada (MB)': frame.loadedMB.toFixed(1), 'HLOD instâncias': this.hlod.nodeCount, 'Cidade real · tiles': `${this.realCity.stats.tiles} (${this.realCity.stats.near} células)`, 'Culling (GTA)': `${this.cullingStats.chunksVisible} chunks (${this.cullingStats.chunksCulled} ocultos) · ${this.cullingStats.tilesVisible} tiles (${this.cullingStats.tilesCulled} ocultos)`, 'Cidade real · triângulos': `${Math.round(this.realCity.stats.detailTriangles / 1000)}k perto / ${Math.round(this.realCity.stats.shellTriangles / 1000)}k casca`, 'Cidade real · skyline': this.realCity.stats.skyline, 'Cidade real · colisores': this.realCity.stats.colliders, 'Destruição': `${this.destruction.stats.destroyed} prédios · ${this.destruction.stats.debris} escombros · ${this.destruction.stats.scars} marcas`, 'Perfil (ms)': Object.entries(this.profile).filter(([, v]) => v > .05).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(' · ') || '—', 'Animação · Base / Voo': `${animDebug.baseLayer} / ${animDebug.flightLayer}`, 'Natação · Estado / Clip': `${this.player.state} [${this.player.swimmingVisualState}] · clip=${activeClipName}`, 'Água · Ondas / Batimetria': `${this.water.waveProfile} · prof=${sub.totalWaterDepthM.toFixed(1)}m · leito=${sub.riverbedY.toFixed(1)}m · U=${this.water.clearDebugMode ? 'CRISTALINO' : 'NATURAL'}`, 'Resolução Interna (O)': `${resDiag.internalWidthPx}x${resDiag.internalHeightPx} (scale=${Math.round(resDiag.renderScale * 100)}% · dpr=${resDiag.effectivePixelRatio.toFixed(2)} · ${this.quality.diagnosticNativeLock ? 'FIXO 100%' : 'DINÂMICO'})`, 'Isolamento Visual (I)': this.diagnosticIsolation.label, 'Animação · Combate': `${animDebug.combatMove} [${animDebug.movePhase}] (${animDebug.boneMask})`, 'Animação · Pulo / Flip': `jumps: ${this.player.jumpCount} · flip: ${(animDebug.doubleJumpProgress * 100).toFixed(0)}%`, 'Voo · Alinhamento / Vel': `${animDebug.flightAlignment.toFixed(3)} · XYZ(${animDebug.velocityDir.x.toFixed(2)}, ${animDebug.velocityDir.y.toFixed(2)}, ${animDebug.velocityDir.z.toFixed(2)})`, 'Voo · Pitch / Bank': `${animDebug.rootPitch.toFixed(2)} / ${animDebug.rootBank.toFixed(2)}`, 'Voo · Modo / Vertical': `${animDebug.flightMode} · ${(animDebug.upright * 100).toFixed(0)}% em pé`, 'Movimento · Esquiva / Mortal': `${animDebug.dodge ?? 'nenhuma'} · ${animDebug.flipPhase}${this.player.isSlamming ? ' · SLAM' : ''}`, 'Combate · Soft Target': `${softTarget.id ?? 'nenhum'} (${softTarget.angleDeg.toFixed(1)}°)`, 'Combate · Hit Stop': `${hitStopMs} ms`, 'Largo': `${this.largo.stats.detail} · ${this.largo.stats.draws} draws · ${this.largo.stats.colliders} colisores`, 'Skin cósmica': Object.entries(this.player.character.cosmicDiagnostics).filter(([, v]) => v !== undefined && v !== null).slice(0, 5).map(([k, v]) => `${k} ${v}`).join(' · '), 'Trânsito': this.traffic ? `${this.traffic.stats.active} carros · ${this.traffic.stats.segments} vias · ${this.traffic.stats.nodes} cruzamentos` : 'sem malha viária', 'Ruas reais (tri)': this.realCity.stats.roadTriangles, 'Voo': this.player.speedMode + (this.player.armed === 'none' ? '' : ` · ${this.player.armed.toUpperCase()} armado`), 'NPCs / veículos': `${this.population.npcCount} / ${this.population.vehicleCount}`, 'Global XYZ': `${this.player.position.x.toFixed(0)} ${this.player.position.y.toFixed(0)} ${this.player.position.z.toFixed(0)}`, 'Local XYZ': `${this.playerLocal.x.toFixed(0)} ${this.playerLocal.y.toFixed(0)} ${this.playerLocal.z.toFixed(0)}`, 'Qualidade / resolução': `${this.rendering.preset} / ${Math.round(this.rendering.renderScale * 100)}%`, ...this.universeDebug(navFlight), ...this.streamingDebug() } }, this.rendering.camera);
    this.motionTrace?.end({
      timeMs: time,
      dt,
      domain: this.physicsDomain,
      bodyId: this.universe.telemetry.dominantBody,
      referenceFrame: this.universe.player.frame,
      state: this.player.state,
      positionAfter: this.player.position.toArray(),
      velocityAfter: this.player.velocity.toArray(),
      terrainContact: local && !this.vehicle.isOccupied ? this.player.lastTerrainContact?.position.toArray() ?? null : null,
      origin: this.renderOriginVec.toArray(),
      visualPosition: this.player.model.getWorldPosition(this.traceVisualPosition).toArray(),
      cameraPosition: this.rendering.camera.position.toArray(),
    });
    this.input.endFrame();
  };

  public setVisualIsolationMode(mode: VisualIsolationMode): VisualIsolationMode {
    return this.diagnosticIsolation.setMode(mode, this.getIsolationTargets());
  }

  private getIsolationTargets(): VisualIsolationTargets {
    return {
      waterMesh: this.water?.mesh,
      waterVfxGroup: this.water?.vfx?.group,
      flatTerrainGroup: this.flatTerrain,
      realCityRoot: (this.realCity as any)?.root,
      streamerRoot: (this.streamer as any)?.root,
      hlodRoot: (this.hlod as any)?.root,
      landmarksRoot: (this.landmarks as any)?.root,
      largoRoot: (this.largo as any)?.root,
      forestRoot: (this.forest as any)?.group,
    };
  }
  /** Rebuilt in place every frame: spreads and filters would allocate three arrays per tick. */
  private gatherColliders() {
    const list = this.colliders; list.length = 0;
    if (!this.manausSimulationActive) {
      const activeDominantBodyId = this.universe.telemetry.dominantBody;
      const local = !this.universalTravelController?.active && this.travelDomain.localPhysicsActive;
      const isPlanetarySurface = (activeDominantBodyId === 'earth' || activeDominantBodyId === 'thalassa') && local;
      if (isPlanetarySurface) {
        for (const collider of this.streamer.colliders) list.push(collider);
      }
      return;
    }
    for (const collider of this.streamer.colliders) if (!this.realCity.replacesCollider(collider)) list.push(collider);
    for (const collider of this.realCity.colliders) list.push(collider);
    for (const collider of this.hlod.colliders) if (!this.realCity.replacesCollider(collider)) list.push(collider);
    for (const collider of this.landmarks.colliders) list.push(collider);
    for (const collider of this.largo.colliders) list.push(collider);
    const legacyPlayer = FEATURES.curvedManaus
      ? this.surfaceService.renderLocalToLegacyPoint(this.player.position.x, this.player.position.y, this.player.position.z)
      : this.player.position;
    this.airport.appendColliders(list, legacyPlayer, 1600);
    if (this.traffic) for (const collider of this.traffic.colliders) list.push(collider);
    for (const collider of this.population.colliders) list.push(collider);
  }
  private curveColliders() {
    const curvedList = this.curvedColliders;
    curvedList.length = 0;
    for (let i = 0; i < this.colliders.length; i++) {
      if (curvedList.length <= i) curvedList.push({ id: '', x: 0, y: 0, z: 0, width: 0, height: 0, depth: 0 });
      this.surfaceService.legacyColliderToRenderLocal(this.colliders[i], curvedList[i]);
    }
  }
  private updateStomps(dt: number): void {
    this.stompTimer -= dt; if (this.player.size < 5 || this.stompTimer > 0) return;
    this.stompTimer = .12;
    const size = this.player.size, angle = this.player.facingYaw;
    const activeColliders = this.activePhysicsColliders;
    for (const side of [-1, 1]) {
      this.foot.copy(this.player.position); this.foot.x += Math.cos(angle) * side * .112 * size; this.foot.z -= Math.sin(angle) * side * .112 * size;
      const floor = PhysicsWorld.terrainHeight(this.foot.x, this.foot.z);
      const supported = this.foot.y <= floor + Math.max(2, size * .08) || activeColliders.some(c => Math.abs(c.x - this.foot.x) < c.width / 2 + size * .1 && Math.abs(c.z - this.foot.z) < c.depth / 2 + size * .1 && Math.abs(c.y + c.height / 2 - this.foot.y) < Math.max(2, size * .08));
      if (supported) {
        this.destruction.damageAt(this.foot, Math.max(2, size * .18), 100000);
        this.excavatePowerContact(this.foot, powerExcavation('stomp', size));
      }
    }
  }
  getAllTargets(): readonly Target[] {
    const rawLocalTargets = this.manausSimulationActive ? [...this.population.targets, ...this.missions.targets] : [];
    const localTargets = (FEATURES.curvedManaus && this.manausSimulationActive)
      ? rawLocalTargets.map(t => ({ ...t, position: this.surfaceService.legacyPointToRenderLocal(t.position.x, t.position.y, t.position.z) }))
      : rawLocalTargets;
    return [...localTargets, ...this.alienFauna.targets, ...this.alienSettlements.targets, ...this.cosmicRuins.targets, ...this.planetTitans.targets];
  }
  private attackTime = -Infinity; private attackRadius = 0; private readonly attackPosition = new Vector3(); private attackBoxes: Collider[] = [];
  private attackColliders(point: Vector3, radius: number): readonly Collider[] {
    if (!this.manausSimulationActive) return [];
    if (this.player.size < 7) return this.activePhysicsColliders;
    const now = performance.now();
    if (now - this.attackTime > 120 || radius !== this.attackRadius || point.distanceToSquared(this.attackPosition) > 65536) {
      this.attackBoxes = Array.from(this.destructible.blastColliders(point, radius)); this.attackTime = now; this.attackRadius = radius; this.attackPosition.copy(point);
    }
    return this.attackBoxes;
  }
  private readonly blastBoxes: Collider[] = [];
  readonly destructible = {
    blastColliders: (point: Vector3, radius: number): readonly Collider[] => {
      if (!this.manausSimulationActive) return [];
      let flat = point;
      if (FEATURES.curvedManaus && this.travelDomain.localPhysicsActive) {
        flat = this.surfaceService.renderLocalToLegacyPoint(point.x, point.y, point.z);
      }
      const out = this.blastBoxes; out.length = 0;
      const srcBoxes = this.activePhysicsColliders;
      for (const box of srcBoxes) if (!box.id?.startsWith("real:") && !box.id?.startsWith("landmark:") && !box.id?.startsWith("largo:") && !box.id?.startsWith("airport:")) out.push(box);

      const legacyOut: Collider[] = [];
      this.realCity.appendBlastColliders(legacyOut, flat, radius);
      this.landmarks.appendBlastColliders(legacyOut, flat, radius);
      this.largo.appendBlastColliders(legacyOut, flat, radius);
      this.airport.appendColliders(legacyOut, flat, radius);
      this.streamer.appendBlastColliders(legacyOut, flat, radius);
      this.population.appendBlastColliders(legacyOut, flat, radius);

      if (FEATURES.curvedManaus && this.travelDomain.localPhysicsActive) {
        for (const box of legacyOut) {
          out.push(this.surfaceService.legacyColliderToRenderLocal(box, { id: box.id, x: 0, y: 0, z: 0, width: 0, height: 0, depth: 0 }));
        }
      } else {
        for (const box of legacyOut) out.push(box);
      }

      for (const box of out) { box.category ??= impactCategory(box.id); box.impactKind ??= impactKind(box.id); }
      return out;
    },
    colliders: (): readonly Collider[] => this.activePhysicsColliders,
    destroy: (id: string): boolean => { if (!this.manausSimulationActive) return false; id = id.replace(/^hlod:/, ''); return !!this.traffic?.destroy(id) || this.population.destroy(id) || this.realCity.destroy(id) || this.streamer.destroy(id) || this.landmarks.destroy(id) || this.largo.destroy(id) || this.airport.destroy(id); },
    deform: (point: Vector3, radius: number, damage: number, depth?: number) => {
      if (!this.manausSimulationActive) return false;
      let flat = point;
      if (FEATURES.curvedManaus && this.travelDomain.localPhysicsActive) {
        flat = this.surfaceService.renderLocalToLegacyPoint(point.x, point.y, point.z);
      }
      return this.terrain.damageAt(flat, radius, damage, depth);
    },
  };
  private applyPowerDamage(point: Vector3, radius: number, amount: number, excavation?: ExcavationFootprint | 0): number {
    let count = this.manausSimulationActive ? this.destruction.damageAt(point, radius, amount) : 0;
    count += this.alienFlora.destroyInRadius(point, radius);
    count += this.alienFauna.damageInRadius(point, radius, amount, 25);
    count += this.alienSettlements.damageInRadius(point, radius, amount);
    count += this.cosmicRuins.damageInRadius(point, radius, amount);
    if (excavation) this.excavatePowerContact(point, excavation);
    return count;
  }

  private excavatePowerContact(point: Vector3, cut: ExcavationFootprint): void {
    if (!this.travelDomain.localPhysicsActive ||
        !Number.isFinite(point.x + point.y + point.z + cut.radiusM + cut.depthM) ||
        cut.radiusM <= 0 || cut.depthM <= 0) return;
    const floor = PhysicsWorld.terrainHeight(point.x, point.z);
    const tolerance = Math.max(.65, Math.min(8, cut.radiusM * .18));
    if (!Number.isFinite(floor) || Math.abs(point.y - floor) > tolerance) return;
    if (this.manausSimulationActive) {
      const local = this.localTerrainPosition(point);
      this.terrain.excavateAt(local, cut);
      return;
    }
    const bodyId = this.physicsDomain;
    const pristine = this.surfaceTerrains.get(bodyId);
    if (!pristine || bodyId !== this.universe.navigationState.bodyId) return;
    const base = pristine.heightAt(point.x, point.z);
    if (!Number.isFinite(base)) return;
    const frame = this.universe.player.frame, fixedFrame = `${bodyId}/fixed`;
    const depth = Math.min(cut.depthM, 200);
    const radius = Math.min(250, Math.max(depth, (cut.radiusM ** 2 + depth ** 2) / (2 * depth)));
    // Place the cap against unmodified ground so repeated hits cannot deepen it indefinitely.
    const depthProbe = this.universe.frames.convertPosition(frame, fixedFrame, [point.x, base - depth * .995, point.z]);
    const edits = this.universe.volume.edits;
    if (edits.queryPoint(bodyId, depthProbe).some(edit =>
      edit.type === 'subtract-sphere' && Math.hypot(...depthProbe.map((v, i) => v - edit.centerBodyFixedM[i])) <= edit.radiusM)) return;
    const center = this.universe.frames.convertPosition(frame, fixedFrame, [point.x, base + radius - depth, point.z]);
    edits.subtractSphere({ bodyId, centerBodyFixedM: center, radiusM: radius, impact: {
      surfaceContactBodyFixedM: this.universe.frames.convertPosition(frame, fixedFrame, [point.x, base, point.z]),
      surfaceNormalBodyFixed: this.universe.frames.convertDirection(frame, fixedFrame, [0, 1, 0]),
      craterRadiusM: Math.sqrt(2 * radius * depth - depth ** 2),
      craterDepthM: depth,
    } });
  }

  private localTerrainPosition(position: Vector3): Vector3 {
    return FEATURES.curvedManaus && this.travelDomain.localPhysicsActive
      ? this.surfaceService.renderLocalToLegacyPoint(position.x, position.y, position.z) : position;
  }

  /** Local Manaus authority and planetary celestial surface impact handling. */
  applyLocalImpact(point: Vector3, footprint: ImpactResult): number {
    if (this.manausSimulationActive) {
      const collapsed = this.destruction.impactAt(point, footprint);
      const flat = FEATURES.curvedManaus && this.travelDomain.localPhysicsActive
        ? this.surfaceService.renderLocalToLegacyPoint(point.x, point.y, point.z) : point;
      const response = this.population.applyImpact(flat, footprint);
      this.population.impulse(flat, footprint.impulseRadiusM, footprint.impulse);
      this.traffic?.impulse(flat, footprint.impulseRadiusM, footprint.impulse);
      const stats = this.destruction.lastImpact;
      if (stats) {
        stats.vehicles += this.traffic?.lastImpulseWrecks ?? 0;
        stats.npcAffected = response.affected; stats.npcDisabled = response.disabled;
        stats.npcKnocked = response.knocked; stats.npcFleeing = response.fleeing;
      }
      return collapsed;
    }

    const bodyId = this.universe.telemetry.dominantBody;
    const body = this.universe.activeSystem?.bodies.find(b => b.id === bodyId);
    let affected = 0;
    if (body && body.frameId) {
      const currentFrame = this.universe.player.frame;
      const centerBF = this.universe.frames.convertPosition(currentFrame, body.frameId, [point.x, point.y, point.z]);
      this.planetExcavation.carveSphere(bodyId, centerBF, Math.min(footprint.craterRadiusM, 500));
      affected += 1;
    }
    affected += this.alienFlora.destroyInRadius(point, footprint.craterRadiusM * 1.5);
    affected += this.alienFauna.damageInRadius(point, footprint.impulseRadiusM, footprint.damage, footprint.impulse);
    affected += this.alienSettlements.damageInRadius(point, footprint.impulseRadiusM, footprint.damage);
    affected += this.cosmicRuins.damageInRadius(point, footprint.impulseRadiusM, footprint.damage);
    return affected;
  }

  private clearEcosystemEntities(): void {
    this.alienFlora.clear();
    this.alienFauna.clear();
    this.alienSettlements.clear();
    this.cosmicRuins.clear();
  }
  /** Register newly built surfaces once, including streamed roads and plaza LOD changes. */
  private readonly watchedGround = new WeakSet<import('three/webgpu').Object3D>();
  private watchGround(object: import('three/webgpu').Object3D, ground = false): void {
    if (this.watchedGround.has(object)) return; this.watchedGround.add(object);
    ground ||= /Generalized Manaus|airport-pavement|sidewalks|destruction-scars|real-city-road-network|largo-sao-sebastiao/.test(object.name) || object.userData?.terrainSurface !== undefined;
    if (ground && object instanceof Mesh) this.terrain.registerSurface(object);
    for (const child of object.children) this.watchGround(child, ground);
    object.addEventListener('childadded', event => this.watchGround(event.child, ground));
  }
  /** Named from the real compiled bairro boundaries; throttled with the discovery sweep. */
  private updateDistrict() {
    const bairro = this.realCity.districts.nearest(this.player.position.x, this.player.position.z, 2500);
    this.district = (bairro?.name ?? 'AMAZONAS').toUpperCase();
  }
  /** The flight tier the player is actually in, which is what the effect keys off. */
  /** The flight tier and the powers both feed the skin; a power reads over the flight state. */
  private cosmicLevel(): CosmicLevel {
    if (this.powers.temporal || this.powers.cooldowns[this.powers.selected] > 0) return 'power';
    const mode = this.player.speedMode;
    return mode === 'interplanetary' || mode === 'mega' ? 'mega' : mode === 'super' ? 'boost' : mode === 'fast' ? 'flight'
      : this.player.state === 'Grounded' ? 'idle' : 'flight';
  }
  private speedState(): SpeedState {
    if (!this.travelDomain.localPhysicsActive) return 'interplanetary';
    const mode = this.player.speedMode;
    return mode === 'interplanetary' ? 'interplanetary' : mode === 'mega' ? 'mega' : mode === 'super' ? 'super' : mode === 'fast' ? 'fast' : 'normal';
  }
  private suppressActors() {
    if (!this.manausSimulationActive) {
      this.population.npcCount = 0;
      this.traffic?.setCount(0);
      this.vessels.setFleetSize(0);
      return;
    }
    const speed = this.player.velocity.length();
    const config = QUALITY[this.save.data.settings.quality];
    const fade = speed <= WORLD.actorSpeedLimit ? 1 : Math.max(0, 1 - (speed - WORLD.actorSpeedLimit) / (WORLD.actorCutoffSpeed - WORLD.actorSpeedLimit));
    this.population.npcCount = Math.round(config.npcs * fade);
    this.traffic?.setCount(Math.round(config.vehicles * 2 * fade));
    this.vessels.setFleetSize(Math.round(28 * fade));
  }
  private currentGameplaySpeedMps(): number {
    if (this.travelDomain.state) {
      const t = this.universe.telemetry;
      const bodyVelocity = this.universe.activeSystem.stateOf(t.dominantBody)?.velocityMps ?? [0, 0, 0];
      const vel = this.travelDomain.state.velocityMps;
      return Math.hypot(vel[0] - bodyVelocity[0], vel[1] - bodyVelocity[1], vel[2] - bodyVelocity[2]);
    }
    return this.player.velocity.length();
  }
  /** Space Shift owns boost, animation and reverse target cycling. Local B stays local. */
  private get cosmicBoostHeld(): boolean {
    return this.input.held('ShiftLeft') || this.input.held('ShiftRight');
  }

  /** The production space input/controller step, independent of rendering and city simulation. */
  private updateInterplanetaryFlight(dt: number): void {
    if (!this.travelDomain.state) return;
    // We are interplanetary! Zero out local velocity so the player stays put relative to the camera.
    this.player.velocity.set(0, 0, 0);
    if (this.blackHoleRuntime?.transit.active) { this.updateBlackHoleTransit(dt); return; }

    // Read input for thrust and brake aligned with camera
    const { forward: camFwd, right: camRight, up: camUp } = cameraFlightAxes(this.rendering.camera);

    const boostHeld = this.cosmicBoostHeld;
    const inputEmergencyBrake = this.input.held('KeyX');
    const inputProgressiveBrake = this.input.held('KeyQ');
    const inputBrake = inputEmergencyBrake || inputProgressiveBrake;

    if (inputEmergencyBrake && this.warpStep > 0) this.warpStep = 0;

    const forwardHeld = this.input.held('KeyW');
    const backHeld = this.input.held('KeyS');
    const rightInput = (this.input.held('KeyD') ? 1 : 0) - (this.input.held('KeyA') ? 1 : 0);
    const upInput = (this.input.held('Space') ? 1 : 0) - (this.input.held('ControlLeft') || this.input.held('ControlRight') ? 1 : 0);

    /**
     * S brakes the forward component before it reverses anything.
     *
     * Encoding S as negative W looks equivalent and is not: at cosmic speed a plain reverse
     * thrust spends the whole burn cancelling a velocity the player can no longer see, and
     * then keeps going. So while there is forward motion left, S removes it; only once that
     * component is spent does S push backward.
     */
    const relForward = this.relativeForwardSpeed(camFwd);
    let fwdInput = 0;
    if (forwardHeld && !backHeld) fwdInput = 1;
    else if (backHeld && !forwardHeld) {
      fwdInput = relForward > COSMIC_REVERSE_EPSILON_MPS ? 0 : -1;
      // Shed the forward component rather than fighting it with reverse thrust.
      if (relForward > COSMIC_REVERSE_EPSILON_MPS) this.brakeForwardComponent(camFwd, dt);
    }

    const thrust = new Vector3();
    if (fwdInput !== 0 || rightInput !== 0 || upInput !== 0) {
      thrust.addScaledVector(camFwd, fwdInput);
      thrust.addScaledVector(camRight, rightInput);
      thrust.addScaledVector(camUp, upInput);
      thrust.normalize();
    }
    // Shift alone is a modifier, never a direction. It used to copy the camera forward here,
    // so holding it with no movement key flew the player forwards and could enter cosmic
    // cruise without any forward intent at all.
    const forwardIntent = fwdInput > 0;

    /**
     * Both of these cross into `solar-system/barycentric` before anything compares them.
     *
     * The camera forward used to be passed through in render space while the thrust was
     * converted, so the cruise controller's alignment test was a dot product between two
     * different frames -- it could decide the player was not looking at the Moon when they
     * were, and the other way round.
     */
    const renderFrame = this.universe.renderSpace.currentOrigin.frame;
    const toBary = (v: Vector3): void => {
      const out: [number, number, number] = [0, 0, 0];
      this.universe.frames.convertDirection(renderFrame, this.universe.activeSystem.systemFrameId, [v.x, v.y, v.z], out);
      v.set(out[0], out[1], out[2]);
    };
    if (thrust.lengthSq() > 1e-4) toBary(thrust);
    const camFwdBary = camFwd.clone();
    toBary(camFwdBary);
    if (camFwdBary.lengthSq() > 1e-12) camFwdBary.normalize();

    if (this.input.consume('Backspace')) this.clearNavigationTarget();
    if (this.input.consume('Tab')) {
      const candidates = celestialLockCandidates(this.universe.activeSystem,
        this.universe.playerSystemPositionM(), [camFwdBary.x, camFwdBary.y, camFwdBary.z],
        this.celestialController.renderSamples);
      const id = cycleNavigationTarget(candidates, this.navigationLock?.bodyId, boostHeld);
      if (id) this.selectNavigationTarget(id, 'reticle'); else this.clearNavigationTarget();
    }
    if (this.input.consume('KeyP')) {
      if (this.interplanetary.autopilot.active) this.interplanetary.autopilot.cancel();
      else if (this.navigationTarget) this.interplanetary.autopilot.engage();
      const universal = this.universalNavigationTarget;
      this.hud.notify(universal && !this.navigationTarget
        ? travelCapabilityLabel(this.universalTargetResolver.resolve(universal).travelCapability)
        : this.interplanetary.autopilot.active ? 'Piloto automático ativo' : 'Piloto automático desligado');
    }
    const target = this.resolveNavigationTarget();
    const targetBody = target && this.universe.activeSystem.bodies.find(b => b.id === target.bodyId);
    const t = this.universe.telemetry;
    const bodyDef = this.universe.activeSystem.bodies.find(b => b.id === t.dominantBody);
    const bodyVel = this.universe.activeSystem.stateOf(t.dominantBody)?.velocityMps ?? [0, 0, 0];
    const bodyPos = this.universe.activeSystem.positionOf(t.dominantBody) ?? [0, 0, 0];
    const gravitySources = this.universe.activeSystem.bodies
      .filter(body => (body.massKg ?? 0) > 0)
      .map(body => gravitySourceFromBody(body, this.universe.activeSystem.positionOf(body.id) ?? [0, 0, 0]));

    const ctx = {
      altitudeM: t.altitudeM,
      speedMps: this.currentGameplaySpeedMps(),
      requested: (this.player.state !== 'Grounded') && boostHeld,
      nearestColliderM: Number.POSITIVE_INFINITY,
      bodyRadiusM: bodyDef?.equatorialRadiusM ?? 6378137,
      bodyPositionM: bodyPos,
      bodyVelocityMps: bodyVel,
      gravitySources,
      bodyId: t.dominantBody,
      systemId: this.universe.address.systemId!,
      envelopeMarginM: bodyDef ? bodyArrivalPolicy(bodyDef).exclusionMarginM : 1000,
      exclusionEnvelopes: bodyExclusionEnvelopes(this.universe.activeSystem, {
        bodyId: t.dominantBody, observerM: this.universe.playerSystemPositionM(),
        clearanceM: this.surfaceClearanceM(t.dominantBody),
      }),
      maxLocalTerrainSweepMps: this.travelDomain.landingGate.maxLocalTerrainSweepMps,
      cameraForwardBary: camFwdBary,
      // Cosmic cruise assistance needs real forward intent, not merely the modifier.
      inputBoost: boostHeld && forwardIntent,
      warpStep: this.warpStep,
      cosmicTier: this.cosmicTier ?? 'conventional',
      cosmicMode: this.cosmicTier === 'interstellar' || this.cosmicTier === 'intergalactic',
      inputBrake,
      target,
      targetCanLand: targetBody ? (supportsLanding(bodyProfile(targetBody)) !== 'none') : false,
      targetLandingMode: targetBody ? supportsLanding(bodyProfile(targetBody)) : 'none',
      targetSurfaceClearanceM: target ? this.surfaceClearanceM(target.bodyId) : undefined,
      targetSurfaceReady: target ? this.surfaceReadyForLanding(target.bodyId) : false,
      returnAltitudeM: this.travelDomain.landingGate.returnAltitudeM,
      landingIntent: this.landingIntentContext(),
    };
    this.celestialImpacts.updateSeparation(this.travelDomain.state.positionM, ctx.exclusionEnvelopes);
    // Snapshot command ownership before update can mark arrival/cancel. X disengages safety now.
    const impactContext = {
      lockedBodyId: this.navigationLock?.bodyId,
      autopilotActive: this.interplanetary.autopilot.active && !inputBrake,
      landingIntentBodyId: ctx.landingIntent?.bodyId, warpStep: this.warpStep, simulationTimeS: this.universe.time
    };
    const newState = this.interplanetary.update(this.travelDomain.state, dt, thrust, ctx);
    const contact = this.interplanetary.lastCelestialContact;
    const contactedBody = contact && this.universe.activeSystem.bodies.find(body => body.id === contact.bodyId);
    if (contact && contactedBody) {
      const elapsed = Math.max(0, Math.min(.25, dt)) * contact.fraction;
      // The sweep linearly advances the body's centre from this frame snapshot. Undo that
      // translation before the graph converts to its fixed frame; never use a render proxy.
      const atFrameStart: [number, number, number] = [contact.contactPositionM[0] - contact.bodyVelocityMps[0] * elapsed,
      contact.contactPositionM[1] - contact.bodyVelocityMps[1] * elapsed,
      contact.contactPositionM[2] - contact.bodyVelocityMps[2] * elapsed];
      const fixed = bodyProfile(contactedBody).hasSolidSurface && this.universe.frames.has(contactedBody.frameId)
        ? this.universe.frames.convertPosition(this.universe.activeSystem.systemFrameId, contactedBody.frameId, atFrameStart) : undefined;
      this.celestialImpacts.emit(contact, bodyProfile(contactedBody),
        { ...impactContext, simulationTimeS: impactContext.simulationTimeS + elapsed }, fixed);
    }
    for (const event of this.celestialImpacts.drain()) {
      this.lastCelestialImpact = event; this.rockyImpactDestruction.consume(event);
    }
    this.flightTelemetry = this.interplanetary.getTelemetry();
    let finalState = newState;
    // Live black hole gravity / capture (cosmic space only; never in local ENU physics).
    const bhDescriptor = this.universe.address.systemId === undefined ? this.activeBlackHoleNear(newState.positionM) : undefined;
    // Cheap far-field gate: never build the runtime (or touch the catalog) away from a singularity.
    const nearBlackHole = !!bhDescriptor && (this.blackHoleRuntime?.transit.active
      || Math.hypot(newState.positionM[0] - bhDescriptor.positionM[0], newState.positionM[1] - bhDescriptor.positionM[1],
        newState.positionM[2] - bhDescriptor.positionM[2]) <= 100 * bhDescriptor.schwarzschildRadiusM);
    const bhStep = nearBlackHole ? this.blackHoles.step({
      localPhysicsActive: this.travelDomain.localPhysicsActive,
      galaxyId: this.universe.activeGalaxy.id,
      sector: sectorIndex(0n, 0n, 0n), // free-flight positions are already galaxy-relative
      systemPositionM: [newState.positionM[0], newState.positionM[1], newState.positionM[2]],
      systemVelocityMps: [newState.velocityMps[0], newState.velocityMps[1], newState.velocityMps[2]],
      dt,
      blackHole: bhDescriptor,
    }) : {};
    if (!nearBlackHole && this.blackHoleRuntime) this.blackHoleRuntime.proximity = undefined;
    if (bhStep.nextVelocityMps) finalState = { ...newState, velocityMps: bhStep.nextVelocityMps };
    if (bhStep.transitStarted) {
      this.warpStep = 0;
      this.hud.notify(`Horizonte de eventos cruzado · ${bhStep.transitStarted.description}`);
    }
    this.travelDomain.setState(finalState);

    this.universe.updateSystemPose(finalState.positionM, finalState.velocityMps, dt, [this.viewForward.x, this.viewForward.y, this.viewForward.z]);
    this.checkFreeFlightGalaxyHandoff();
  }

  private blackHoleRuntime?: BlackHoleRuntime;
  /** Lazily built; the transit counter persists through SaveManager only on committed emergence. */
  get blackHoles(): BlackHoleRuntime {
    return this.blackHoleRuntime ??= new BlackHoleRuntime(
      new BlackHoleTransitController(this.universalTargetCatalog, this.save),
      this.universalTargetCatalog.discovery.universeSeed);
  }

  /** Nearest black hole (central or stellar) in galaxy-relative metres for free flight. */
  private activeBlackHoleNear(positionM: readonly number[]): BlackHoleDescriptor | undefined {
    return nearestBlackHole(this.universe.activeGalaxy.id, [positionM[0], positionM[1], positionM[2]]);
  }

  /** Advances an active wormhole transit and performs the transactional emergence handoff. */
  private updateBlackHoleTransit(dt: number): void {
    const transit = this.blackHoles.transit;
    if (!transit.active) return;
    this.player.velocity.set(0, 0, 0);
    const r = transit.update(dt);
    if (!r.completed || !r.destination) return;
    const dest = r.destination;
    const previous = this.travelDomain.state ? { ...this.travelDomain.state } : undefined;
    try {
      const galaxyId = dest.exitTarget.galaxyId ?? this.universe.activeGalaxy.id;
      if (galaxyId !== this.universe.activeGalaxy.id && !this.performFreeFlightGalaxyHandoff(galaxyId)) {
        throw new Error('destination galaxy preparation failed');
      }
      const exitBh = dest.exitBlackHole;
      // Free-flight coordinates are galaxy-relative: central holes sit at the origin; stellar
      // holes carry sector-local offsets, so they are anchored to their sector first.
      let pos: [number, number, number];
      if (exitBh && exitBh.isCanonical) {
        pos = [0, 0, dest.safeClearanceDistanceM];
      } else if (exitBh && dest.exitTarget.address && 'sector' in dest.exitTarget.address) {
        const abs = withAbsolutePosition(exitBh, dest.exitTarget.address.sector).positionM;
        pos = [abs[0], abs[1], abs[2] + dest.safeClearanceDistanceM];
      } else {
        pos = [...dest.emergencePositionM];
      }
      this.travelDomain.setState({
        systemId: this.universe.address.systemId ?? galaxyId, positionM: pos,
        velocityMps: [...dest.emergenceVelocityMps], referenceBodyId: undefined
      });
      this.universe.updateSystemPose(pos, dest.emergenceVelocityMps, 0);
      const n = this.blackHoles.confirmEmergence();
      this.hud.notify(`Emersão confirmada · travessia #${n ?? '?'} · ${dest.exitTarget.displayName}`);
    } catch (err) {
      console.warn('Black hole transit failed; rolling back:', err);
      if (previous) { this.travelDomain.setState(previous); this.universe.updateSystemPose(previous.positionM, previous.velocityMps, 0); }
      this.blackHoles.failTransit();
      this.hud.notify('Travessia abortada · controle restaurado');
    }
  }

  performFreeFlightGalaxyHandoff(targetGalaxyId: string): boolean {
    if (this.universe.activeGalaxy.id === targetGalaxyId) return false;
    const pos = this.travelDomain.state?.positionM;
    const vel = this.travelDomain.state?.velocityMps ?? [0, 0, 0];
    if (!pos) return false;

    const previousGalaxy = this.universe.activeGalaxy;
    const previousAddress = this.universe.address;
    const previousTravelState = this.travelDomain.state ? { ...this.travelDomain.state } : undefined;
    const previousPose = {
      frame: this.universe.player.frame,
      position: [...this.universe.player.position] as [number, number, number],
    };

    let preparedResources: SystemResources | undefined;
    const ANDROMEDA_Y_M = 2.365e22;

    try {
      const isAndromeda = targetGalaxyId === 'andromeda';
      const targetRuntime = knownGalaxyRuntime(targetGalaxyId, this.universalTargetCatalog.discovery.universeSeed);
      if (!targetRuntime) return false;

      const newPos: [number, number, number] = isAndromeda
        ? [pos[0], pos[1] - ANDROMEDA_Y_M, pos[2]]
        : [pos[0], pos[1] + ANDROMEDA_Y_M, pos[2]];
      const newVel: [number, number, number] = [...vel];

      const halfSector = 0.5 * SECTOR_SIZE_M;
      const sx = BigInt(Math.floor((newPos[0] + halfSector) / SECTOR_SIZE_M));
      const sy = BigInt(Math.floor((newPos[1] + halfSector) / SECTOR_SIZE_M));
      const sz = BigInt(Math.floor((newPos[2] + halfSector) / SECTOR_SIZE_M));

      const newAddress = {
        galaxyId: targetGalaxyId,
        sector: sectorIndex(sx, sy, sz),
        systemId: undefined,
      };

      // 1. Prepare visual resources first BEFORE mutating any logical universe authority
      if (this.galaxyMaterializer) {
        preparedResources = this.galaxyMaterializer.prepare(targetGalaxyId);
        preparedResources.install();
      }

      // 2. Commit logical address and runtime state
      this.universe.activeGalaxy = targetRuntime;
      this.universe.address = newAddress;

      // 3. Commit coordinates and domain spatial state
      this.travelDomain.setState({
        systemId: this.universe.address.systemId ?? targetGalaxyId,
        positionM: newPos,
        velocityMps: newVel,
        referenceBodyId: undefined,
      });
      this.universe.updateSystemPose(newPos, newVel, 0);

      // 4. Activate visual resources
      if (preparedResources) {
        preparedResources.activate();
      }

      // 5. Complete transition and discard previous visual resources only after all state commits succeed
      if (preparedResources) {
        preparedResources.complete?.();
      }

      this.hud.notify(isAndromeda
        ? 'Travessia Intergaláctica · Envelope de Andrômeda'
        : 'Travessia Intergaláctica · Envelope da Via Láctea');
      return true;
    } catch (err) {
      console.warn('Free flight galaxy handoff failed, rolling back to previous state:', err);
      try { preparedResources?.dispose(); } catch { /* ignore disposal errors */ }

      this.universe.activeGalaxy = previousGalaxy;
      this.universe.address = previousAddress;
      if (previousTravelState) {
        this.travelDomain.setState(previousTravelState);
        this.universe.updateSystemPose(previousTravelState.positionM, previousTravelState.velocityMps, 0);
      }
      this.universe.setPlayerPose(previousPose.frame, previousPose.position);
      return false;
    }
  }

  private checkFreeFlightGalaxyHandoff(): void {
    if (this.universalTravelController?.active) return;
    const pos = this.travelDomain.state?.positionM;
    if (!pos) return;

    const ANDROMEDA_Y_M = 2.365e22;
    if (this.universe.activeGalaxy.id === 'milky_way') {
      const distToMilkyWay = Math.hypot(pos[0], pos[1], pos[2]);
      const distToAndromeda = Math.hypot(pos[0], pos[1] - ANDROMEDA_Y_M, pos[2]);
      if (distToAndromeda < distToMilkyWay && pos[1] > 0.5 * ANDROMEDA_Y_M) {
        this.performFreeFlightGalaxyHandoff('andromeda');
      }
    } else if (this.universe.activeGalaxy.id === 'andromeda') {
      // In Andromeda, if player flies back towards the Milky Way along -Y
      const distToAndromeda = Math.hypot(pos[0], pos[1], pos[2]);
      const distToMilkyWay = Math.hypot(pos[0], pos[1] + ANDROMEDA_Y_M, pos[2]);
      if (distToMilkyWay < distToAndromeda && pos[1] < -0.5 * ANDROMEDA_Y_M) {
        this.performFreeFlightGalaxyHandoff('milky_way');
      }
    }

    // Stellar system approach (< 1e16 m from a star) and local system materialization:
    if (this.universe.activeGalaxy.id === 'andromeda' && this.universe.address.systemId === undefined) {
      const target = this.universalNavigationTarget;
      if (target && target.galaxyId === 'andromeda' && target.kind === 'star') {
        const targetResolved = this.universalTargetCatalog.resolve(target);
        if (targetResolved?.descriptor) {
          const distToStar = Math.hypot(pos[0], pos[1], pos[2]);
          if (distToStar < 1e16) {
            try {
              const destination = this.systemMaterializer.prepareTravel(target);
              destination.commit();
              this.travelDomain.enterSystem({
                systemId: this.universe.address.systemId!,
                positionM: this.universe.playerSystemPositionM(),
                velocityMps: this.universe.localVelocityMps,
              });
              this.hud.notify(`Aproximação Estelar · ${targetResolved.descriptor.displayName} materializado`);
            } catch (e) {
              console.warn('System materialization deferred:', e);
            }
          }
        }
      }
    }
  }

  private stepLocalMotion(dt: number, worldDt: number, liquidTimeSec: number, manaus: boolean): void {
    const vehicle = this.vehicle;
    if (manaus && vehicle.isOccupied) {
      this.motionTrace?.mark('vehicle');
      this.vehicleStepStart.copy(vehicle.position);
      vehicle.update(worldDt, this.input, this.player.position, this.colliders);
      const crossing = this.portals?.checkCrossing(
        this.vehicleStepStart, vehicle.position, vehicle.velocity, vehicle.quaternion, 1.8,
      );
      if (crossing) {
        vehicle.applyPortalPose(crossing.newPosition, crossing.newVelocity, crossing.newQuaternion);
        this.motionTrace?.mark('vehicle-portal');
        this.audio?.play('teleport');
        this.hud.notify(`Veículo atravessou o portal dimensional: ${crossing.targetPortalId}`);
      }
      this.player.followVehicle(dt, vehicle.position, vehicle.velocity, liquidTimeSec);
      if (vehicle.activeType === 'saucer' && vehicle.isTractorActive) this.camera.shake(0.04);
      return;
    }
    if (manaus) this.updateStomps(dt);
    if (manaus && this.stressRoute.length) {
      this.motionTrace?.mark('stress');
      this.updateStress(dt);
      return;
    }
    this.motionTrace?.mark('character');
    // Test only this movement segment, excluding teleports between steps.
    this.playerStepStart.copy(this.player.position);
    this.player.updateLocalFrame(dt, this.activePhysicsColliders, this.camera.yaw, this.camera.pitch, liquidTimeSec);
    this.recordSurfaceReturnStep();
    const crossing = this.portals?.checkCrossing(
      this.playerStepStart, this.player.position, this.player.velocity, this.player.model.quaternion, this.player.size * 0.35,
    );
    if (!crossing) return;
    this.player.position.copy(crossing.newPosition);
    this.player.velocity.copy(crossing.newVelocity);
    this.player.model.position.copy(crossing.newPosition);
    this.player.model.quaternion.copy(crossing.newQuaternion);
    this.motionTrace?.mark('character-portal');
    this.audio?.play('teleport');
    this.hud.notify(`Travessia dimensional concluída: ${crossing.targetPortalId}`);
  }

  private releaseVehicleControl(): void {
    const vehicle = this.vehicle;
    if (!vehicle?.isOccupied) return;
    vehicle.isOccupied = false;
    this.player.model.visible = true;
    if (this.hijackedTraffic) {
      this.traffic?.returnCar(vehicle.position, vehicle.yaw);
      this.hijackedTraffic = false;
    }
    this.motionTrace?.mark('vehicle-release');
  }

  private dismountVehicle(): void {
    const vehicle = this.vehicle;
    const side = new Vector3(Math.cos(vehicle.yaw), 0, -Math.sin(vehicle.yaw));
    const radius = 0.32 * this.player.size, height = 2.1 * this.player.size;
    const offset = (vehicle.activeType === 'boat' ? 4 : 2.8) + Math.max(0, radius - 0.32);
    // Keep the current altitude. Prefer the side that needs the least upward correction.
    const exitOnSide = (sign: number) => PhysicsWorld.safeLanding(
      vehicle.position.clone().addScaledVector(side, sign * offset), this.activePhysicsColliders, radius, height,
    );
    const right = exitOnSide(1), left = exitOnSide(-1);
    const landing = right.y <= left.y ? right : left;
    if (landing.y - vehicle.position.y > Math.max(1, this.player.size)) {
      this.hud.notify('Sem espaço ao lado do veículo para sair.');
      return;
    }
    this.releaseVehicleControl();
    this.player.dismountVehicle(landing, vehicle.velocity);
    this.motionTrace?.mark('vehicle-dismount');
    this.hud.notify(`Saiu do veículo (${vehicle.activeType.toUpperCase()})`);
  }

  private updateVehicleControls(): void {
    const vehicle = this.vehicle;
    if (!vehicle || !this.manausSimulationActive) return;
    if (vehicle.isOccupied) {
      if (this.input.consume('KeyF') || this.input.consume('KeyE')) {
        this.input.consume('KeyE');
        this.dismountVehicle();
        return;
      }
      if (this.input.consume('KeyH')) this.audio?.play(vehicle.activeType === 'boat' ? 'foghorn' : 'car-horn');
    } else if (this.input.pressed('KeyE')) {
      const nearbyCar = this.traffic?.findNearestCar(this.player.position, 6.0);
      const nearbyBoat = this.vessels?.findNearestBoat(this.player.position, 18.0);
      const car = nearbyCar && this.traffic?.takeOverCar(nearbyCar.slot);
      const boat = !car && nearbyBoat && this.vessels?.takeOverBoat(nearbyBoat.index);
      if (car) {
        this.hijackedTraffic = true;
        vehicle.spawnAt(new Vector3(car.x, car.y, car.z), car.yaw, 'car');
      } else if (boat) {
        vehicle.spawnAt(new Vector3(boat.x, boat.y, boat.z), boat.yaw, 'boat');
      }
      if (car || boat || this.player.position.distanceTo(vehicle.position) < 8) {
        this.input.consume('KeyE');
        vehicle.isOccupied = true;
        this.player.model.visible = false;
        this.motionTrace?.mark('vehicle-mount');
        this.hud.notify(`Pilotando ${vehicle.activeType.toUpperCase()} · WASD mover · Espaço freio/VTOL · E sair`);
        this.audio?.play(car ? 'car-horn' : boat ? 'foghorn' : 'warp-engage');
      }
    }
    if ((vehicle.isOccupied || !this.player.isFlying) && this.input.consume('KeyV')) {
      const types: VehicleType[] = ['car', 'boat', 'airplane', 'spaceship', 'rocket', 'saucer', 'hovercraft'];
      const nextType = types[(types.indexOf(vehicle.activeType) + 1) % types.length];
      if (vehicle.isOccupied) {
        if (this.hijackedTraffic) {
          this.traffic?.returnCar(vehicle.position, vehicle.yaw);
          this.hijackedTraffic = false;
        }
        vehicle.selectVehicleType(nextType);
      }
      else vehicle.spawnAt(this.player.position.clone().addScaledVector(this.player.forward, 5), this.camera.yaw, nextType);
      this.hud.notify(`Veículo: ${nextType.toUpperCase()} (E para pilotar)`);
    }
  }

  private updateTravelDomain(dt: number) {
    if (this.universalTravelController?.active) { this.input.consume('KeyB'); this.input.consume('KeyF'); return; }
    this.updateVehicleControls();

    let nearest = Number.POSITIVE_INFINITY;
    for (const collider of this.activePhysicsColliders) {
      const dx = collider.x - this.player.position.x, dy = (collider.y ?? 0) - this.player.position.y, dz = collider.z - this.player.position.z;
      nearest = Math.min(nearest, Math.hypot(dx, dy, dz));
    }
    const t = this.universe.telemetry;
    const bodyVelocity = this.universe.activeSystem.stateOf(t.dominantBody)?.velocityMps ?? [0, 0, 0];
    const bodyPos = this.universe.activeSystem.positionOf(t.dominantBody) ?? [0, 0, 0];
    const measuredClearance = this.surfaceClearanceM(t.dominantBody);
    const altitude = (this.travelDomain.localPhysicsActive && Number.isFinite(this.player.position.y))
      ? Math.max(this.player.position.y, measuredClearance ?? t.altitudeM)
      : (measuredClearance ?? t.altitudeM);
    const piloting = !!this.vehicle?.isOccupied;
    const isFlying = !piloting && (this.player.isFlying || this.player.state === 'Hover' || this.player.state === 'Flight');
    const shiftHeld = this.input.held('ShiftLeft') || this.input.held('ShiftRight');
    const spaceHeld = this.input.held('Space');
    const bHeld = this.input.held('KeyB');

    // Legacy departure: player explicitly armed interplanetary tier (via double-V) and holds B
    const legacyDeparture = !piloting && this.player.interplanetaryMode && bHeld;

    // Intuitive departure state machine:
    // Requires flight state, safe altitude above atmosphere (>= 9000m), and active climb/departure intent (Space or Space+Shift)
    const intuitiveDeparture = isFlying && altitude >= 9000 && (spaceHeld || (shiftHeld && this.player.velocity.y > 0));

    // Space vehicle departure: climbing rocket, spaceship, or saucer above atmosphere
    const isVehicleClimbing = !!this.vehicle?.isOccupied
      && (this.vehicle.activeType === 'spaceship' || this.vehicle.activeType === 'rocket' || this.vehicle.activeType === 'saucer')
      && altitude >= 9000
      && (this.vehicle.velocity.y > 0 || this.vehicle.throttle > 0);

    const requested = legacyDeparture || intuitiveDeparture || isVehicleClimbing;
    const motion = this.landingMotion(t.dominantBody);

    /**
     * The warp key is read once a frame, outside the domain branches.
     *
     * Reading it inside the interplanetary branch dropped presses: edges are cleared at the end of
     * every frame, so a press that landed on a frame spent in the local branch was discarded
     * without being seen. Four taps reached warp 2.
     */
    if (!this.travelDomain.localPhysicsActive && this.input.consume('KeyF')) {
      if (this.navigationLock?.bodyId === 'titan-astral-leviathan-01') {
        this.triggerCosmicScanner();
      } else {
        this.requestLanding();
      }
    }

    if (this.input.consume('KeyN')) {
      this.triggerCosmicScanner();
    }
    if (this.input.consume('KeyY')) {
      this.triggerDiplomaticInteraction();
    }
    if (!this.travelDomain.localPhysicsActive && this.input.consume('KeyC')) {
      if (this.cosmicTier === 'conventional') {
        this.cosmicTier = 'interstellar';
        this.warpStep = 13; // 1,000,000c
        this.hud.notify(`Modo Cósmico · INTERESTELAR (${warpLabel(this.warpStep, true)})`);
      } else if (this.cosmicTier === 'interstellar') {
        this.cosmicTier = 'intergalactic';
        this.warpStep = 18; // 100,000,000,000c
        this.hud.notify(`Modo Cósmico · INTERGALÁCTICO (${warpLabel(this.warpStep, true)})`);
      } else {
        this.cosmicTier = 'conventional';
        this.warpStep = 9; // 256c
        this.hud.notify(`Modo Cósmico · CONVENCIONAL (${warpLabel(this.warpStep)} máx)`);
      }
    }
    if (!this.travelDomain.localPhysicsActive && !this.hud?.panelOpen && this.input.enabled !== false) {
      const wheelDelta = (this.input as any).consumeWheelDelta ? (this.input as any).consumeWheelDelta() : 0;
      let warpDelta = 0;
      if (wheelDelta < -20) {
        warpDelta = 1;
      } else if (wheelDelta > 20) {
        warpDelta = -1;
      }

      if (this.input.consume('KeyB')) {
        const shiftHeld = this.input.held('ShiftLeft') || this.input.held('ShiftRight');
        warpDelta = shiftHeld ? -1 : 1;
      }

      if (warpDelta !== 0) {
        // Warp belongs to free flight. During a landing capture the controller owns the velocity.
        if (this.landingIntent.active) this.hud.notify('Pouso em andamento · F cancela');
        else {
          const prevStep = this.warpStep;
          if (warpDelta < 0) {
            this.warpStep = Math.max(0, this.warpStep - 1);
          } else {
            const maxStep = this.cosmicTier === 'intergalactic'
              ? COSMIC_WARP_STEPS_C.length
              : this.cosmicTier === 'interstellar'
                ? 14
                : WARP_STEPS_C.length;
            this.warpStep = Math.min(maxStep, this.warpStep + 1);
          }
          if (prevStep === 0 && this.warpStep > 0) this.audio?.play('warp-engage');
          else if (prevStep > 0 && this.warpStep === 0) this.audio?.play('warp-disengage');
          const isCosmic = this.cosmicTier !== 'conventional' || this.warpStep > WARP_STEPS_C.length;
          if (this.warpStep === 9 && this.cosmicTier === 'conventional') {
            this.hud.notify(`Warp ${warpLabel(this.warpStep)} · [C] para Modo Cósmico Livre`);
          } else {
            this.hud.notify(`Warp ${warpLabel(this.warpStep, isCosmic)}`);
          }
        }
      }
    }
    if (this.travelDomain.localPhysicsActive) { this.warpStep = 0; this.landingIntent.cancel(); }
    else this.maintainLandingIntent();
    this.travelDomain.update({
      altitudeM: altitude,
      speedMps: this.currentGameplaySpeedMps(),
      requested,
      nearestColliderM: nearest,
      bodyRadiusM: this.universe.activeSystem.bodies.find(b => b.id === t.dominantBody)?.equatorialRadiusM ?? WGS84.semiMajorAxisM,
      bodyPositionM: bodyPos,
      bodyVelocityMps: bodyVelocity,
      bodyId: t.dominantBody,
      systemId: this.universe.address.systemId!,
      envelopeMarginM: 1000,
      surfaceReady: this.surfaceReadyForLanding(t.dominantBody),
      radialSpeedMps: motion.radialSpeedMps,
      tangentialSpeedMps: motion.tangentialSpeedMps,
      isAssistedTarget: this.navigationLock?.bodyId === t.dominantBody,
      // The real barycentric pose, so departure does not relocate the player across the system.
      entryPositionM: this.universe.playerSystemPositionM(),
      entryVelocityMps: bodyVelocity,
    }, dt);
  }

  /** A local ENU belongs to its body; only Manaus coordinates may drive the city. */
  get manausSimulationActive(): boolean {
    return !this.universalTravelController?.active && this.travelDomain.localPhysicsActive && this.universe.player.frame === MANAUS_FRAME_ID;
  }

  private surfaceProvider(bodyId: string): RockyPlanetProvider | undefined {
    return this.planetProviders.get(bodyId);
  }

  /** Airless landing/departure gates use the same measured relief as local collision. */
  private surfaceClearanceM(bodyId: string): number | undefined {
    const provider = this.surfaceProvider(bodyId);
    const body = this.universe.activeSystem.bodies.find(candidate => candidate.id === bodyId);
    if (!body) return undefined;
    const profile = bodyProfile(body);
    if (profile.landingMode === 'photosphere' || bodyId === 'sun') {
      const centre = this.universe.activeSystem.positionOf(bodyId);
      if (!centre) return undefined;
      const position = this.universe.playerSystemPositionM();
      return Math.hypot(position[0] - centre[0], position[1] - centre[1], position[2] - centre[2]) - body.equatorialRadiusM;
    }
    const surface = provider?.surface ?? surfaceForBody(body);
    if (!surface) return undefined;
    const fixed = this.universe.frames.convertPosition(this.universe.activeSystem.systemFrameId, body.frameId, this.universe.playerSystemPositionM());
    const radius = Math.hypot(...fixed);
    if (!(radius > 0)) return -planetSurfaceRadius(surface, [1, 0, 0]);
    return radius - planetSurfaceRadius(surface, [fixed[0] / radius, fixed[1] / radius, fixed[2] / radius]);
  }

  private landingMotion(bodyId: string) {
    const body = this.universe.activeSystem.bodies.find(candidate => candidate.id === bodyId);
    const position = this.universe.playerSystemPositionM();
    const centre = this.universe.activeSystem.positionOf(bodyId) ?? [0, 0, 0];
    const surface = this.surfaceProvider(bodyId)?.surface ?? (body ? surfaceForBody(body) : undefined);
    const fixed = body ? this.universe.frames.convertPosition(this.universe.activeSystem.systemFrameId, body.frameId, position) : [1, 0, 0] as [number, number, number];
    const offset = position.map((v, i) => v - centre[i]); const radius = Math.hypot(...offset) || 1;
    const normal = surface && body ? this.universe.frames.convertDirection(body.frameId, this.universe.activeSystem.systemFrameId, surfaceOutwardNormal(surface, fixed)) :
      offset.map(v => v / radius) as [number, number, number];
    return relativeSurfaceMotion(this.travelDomain.state?.velocityMps ?? this.universe.systemVelocityMps(),
      this.universe.activeSystem.stateOf(bodyId)?.velocityMps ?? [0, 0, 0], normal);
  }

  private surfaceReadyForLanding(bodyId: string): boolean {
    if (this.save?.isBodyRuptured(bodyId) || this.planetaryRupturePresentation?.isRuptured(bodyId)) return false;
    const body = this.universe.activeSystem.bodies.find(candidate => candidate.id === bodyId);
    if (!body || !bodyProfile(body).canLand) return false;
    if (bodyId === 'earth') return true;
    const profile = bodyProfile(body);
    if (profile.landingMode === 'photosphere' || bodyId === 'sun') return true;
    const readiness = this.surfaceProvider(bodyId)?.readiness();
    // The minimum safe landing, not the whole visible cut: the landing patch plus the fallback.
    return readiness?.surfaceCoverageReady === true || readiness?.landingCoverageReady === true;
  }

  /** Height above the measured surface, or above the mean sphere for a body with no ground. */
  private clearanceOrSphereM(bodyId: string): number {
    const measured = this.surfaceClearanceM(bodyId);
    if (measured !== undefined) return measured;
    const body = this.universe.activeSystem.bodies.find(candidate => candidate.id === bodyId);
    const centre = this.universe.activeSystem.positionOf(bodyId);
    if (!body || !centre) return Number.POSITIVE_INFINITY;
    const position = this.universe.playerSystemPositionM();
    return Math.hypot(position[0] - centre[0], position[1] - centre[1], position[2] - centre[2]) - body.equatorialRadiusM;
  }

  private landingBodies(): LandingBody[] {
    return this.universe.activeSystem.bodies.map(body => ({
      id: body.id, canLand: supportsLanding(bodyProfile(body)) !== 'none',
      clearanceM: this.clearanceOrSphereM(body.id), radiusM: body.equatorialRadiusM
    }));
  }

  /** F in space: ask to land on the dominant or locked body, if it can be landed on. */
  private requestLanding(): void {
    if (this.landingIntent.active) {
      this.landingIntent.cancel();
      this.hud.notify('Pouso cancelado');
      return;
    }
    const result = resolveLandingCandidate(this.landingBodies(), this.universe.telemetry.dominantBody, this.navigationLock?.bodyId);
    if (result.ok) {
      this.landingIntent.request(result.bodyId);
      this.warpStep = 0;
      this.interplanetary.autopilot.cancel();
      const bodyName = CELESTIAL_LABEL_NAMES[result.bodyId] ?? result.bodyId;
      this.hud.notify(result.bodyId === 'sun' ? 'Pouso · descida para fotosfera do SOL' : 'Pouso · capturando ' + bodyName);
    } else if (result.reason === 'not-landable') {
      this.hud.notify('Pouso indisponível · corpo sem superfície');
    } else {
      const candidateName = result.bodyId ? (CELESTIAL_LABEL_NAMES[result.bodyId] ?? result.bodyId) : 'um corpo';
      this.hud.notify('Pouso indisponível · aproxime-se mais de ' + candidateName);
    }
  }

  /**
   * Scans creatures, alien settlements and cosmic titans in player's forward reticle.
   * Records discoveries in SaveManager, triggers procedural sound effects and displays rich taxonomy HUD.
   */
  triggerCosmicScanner(): boolean {
    if (!this.speciesScanner || !this.player || !this.rendering?.camera) return false;
    const rayOrigin = this.player.position;
    const rayDir = new Vector3();
    this.rendering.camera.getWorldDirection(rayDir);

    const dominantId = this.universe.telemetry.dominantBody ?? 'earth';
    const activeBody = this.universe.activeSystem.bodies.find(b => b.id === dominantId);
    const biosphere = activeBody ? bodyProfile(activeBody).environment?.biosphere : undefined;
    const creatures = this.alienFauna?.creatures ?? [];
    const titans = this.planetTitans?.titans ?? [];
    const flora = this.alienFlora?.getActiveFloraInstances?.() ?? [];
    const activeFrameId = this.universe?.activeSystem?.systemFrameId;

    const result = this.speciesScanner.scanAim(
      rayOrigin,
      rayDir,
      creatures,
      titans,
      biosphere,
      120,
      flora,
      activeFrameId,
    );

    if (result) {
      const p = result.profile;
      this.hud.diegetic.showTaxonomicProfile(p, result.distanceM, result.isNewDiscovery);
      this.audio?.play(result.isNewDiscovery ? 'discovery' : 'ui-click');
      if (result.isNewDiscovery) {
        this.hud.notify(`NOVA DESCOBERTA CÓSMICA! · [${p.commonName}] (${p.scientificName}) | Dieta: ${p.diet} | Ameaça: ${p.threatLevel}/5`);
      } else {
        const distStr = result.distanceM < 1000 ? `${result.distanceM.toFixed(0)}m` : `${(result.distanceM / 1000).toFixed(1)}km`;
        this.hud.notify(`Espécime catalogado: [${p.commonName}] (${distStr}) | Comportamento: ${p.temperament}`);
      }
      return true;
    } else {
      this.hud.notify('Scanner Cósmico · Nenhum espécime ou titã detectado no retículo.');
      this.audio?.play('ui-click');
      return false;
    }
  }

  getInteractionPrompt(): string | null {
    if (this.manausSimulationActive && this.vehicle) {
      if (this.vehicle.isOccupied) {
        const t = this.vehicle.getTelemetry();
        if (t.type === 'saucer') {
          return `[F] Sair · [T] Raio Trator · [V] Trocar (${t.type.toUpperCase()} · ${t.speedKmh.toFixed(0)} km/h · Nitro ${t.nitro}%)`;
        }
        return `[F] Sair do Veículo · [H] Buzina · [V] Trocar (${t.type.toUpperCase()} · ${t.speedKmh.toFixed(0)} km/h · Marcha ${t.gear})`;
      }
      const nearTraffic = this.traffic?.findNearestCar(this.player.position, 6.0);
      if (nearTraffic) {
        return `[E] Assumir Carro de Trânsito · [V] Trocar Veículo`;
      }
      const nearBoat = this.vessels?.findNearestBoat(this.player.position, 18.0);
      if (nearBoat) {
        return `[E] Embarcar no Barco (${nearBoat.vClass.toUpperCase()}) · [V] Trocar Veículo`;
      }
      const dist = this.player.position.distanceTo(this.vehicle.position);
      if (dist < 8) {
        return `[E] Pilotar ${this.vehicle.activeType.toUpperCase()} · [V] Trocar Veículo`;
      }
    }
    if (!this.travelDomain.localPhysicsActive || !this.alienSettlements) return null;
    const s = this.alienSettlements.getNearbyInteractiveSettlement(this.player.position);
    if (!s) return null;
    return `Falar com ${s.factionName} (${s.disposition.toUpperCase()})`;
  }

  triggerDiplomaticInteraction(): boolean {
    if (!this.travelDomain.localPhysicsActive || !this.alienSettlements) return false;
    const res = this.alienSettlements.interact(this.player.position);
    if (res.success) {
      if (res.message) this.hud.notify(res.message);
      this.audio?.play('alien-comm');
      if (res.energyBonus) {
        this.player.powerPose('energy', 0.8);
      }
      return true;
    } else if (res.message) {
      this.hud.notify(res.message);
      this.audio?.play('alarm');
      return false;
    }
    return false;
  }

  /** Drops an intent that no longer has a body in range, so it cannot fly the player forever. */
  private maintainLandingIntent(): void {
    const id = this.landingIntent.bodyId;
    if (!id) return;
    const body = this.universe.activeSystem.bodies.find(candidate => candidate.id === id);
    if (!body || this.clearanceOrSphereM(id) > landingCaptureRangeM(body.equatorialRadiusM) * LANDING_POLICY.releaseRangeFactor)
      this.landingIntent.cancel();
  }

  private landingIntentContext() {
    const id = this.landingIntent.bodyId;
    const body = id ? this.universe.activeSystem.bodies.find(candidate => candidate.id === id) : undefined;
    const centre = id ? this.universe.activeSystem.positionOf(id) : undefined;
    if (!id || !body || !centre) return undefined;
    return {
      bodyId: id, centreM: centre, velocityMps: this.universe.activeSystem.stateOf(id)?.velocityMps ?? [0, 0, 0] as [number, number, number],
      radiusM: body.equatorialRadiusM, clearanceM: this.clearanceOrSphereM(id), surfaceReady: this.surfaceReadyForLanding(id),
      returnAltitudeM: this.travelDomain.landingGate.returnAltitudeM
    };
  }

  /**
   * Starts the small landing-critical patch before contact. Candidate bodies are the landing
   * intent and the navigation target; the patch is derived in the body-fixed frame.
   */
  private updateLandingPrefetch(): void {
    let active: string | undefined;
    const state = this.travelDomain.state;
    if (!this.travelDomain.localPhysicsActive && state) {
      for (const id of [this.landingIntent.bodyId, this.navigationLock?.bodyId]) {
        const body = id ? this.universe.activeSystem.bodies.find(candidate => candidate.id === id) : undefined;
        const provider = id ? this.surfaceProvider(id) : undefined;
        const centre = id ? this.universe.activeSystem.positionOf(id) : undefined;
        if (!id || !body || !provider || !centre || !bodyProfile(body).canLand) continue;
        const orbital = this.universe.activeSystem.stateOf(id)?.velocityMps ?? [0, 0, 0];
        const offset: [number, number, number] = [state.positionM[0] - centre[0], state.positionM[1] - centre[1], state.positionM[2] - centre[2]];
        const relative: [number, number, number] = [state.velocityMps[0] - orbital[0], state.velocityMps[1] - orbital[1], state.velocityMps[2] - orbital[2]];
        const distance = Math.hypot(...offset) || 1;
        const closing = -(offset[0] * relative[0] + offset[1] * relative[1] + offset[2] * relative[2]) / distance;
        const clearance = this.clearanceOrSphereM(id);
        const intent = this.landingIntent.bodyId === id;
        let eta = landingEtaS(clearance, closing);
        // A held player is waiting for the patch right now: zero, not Infinity.
        if (intent && !Number.isFinite(eta)) eta = 0;
        if (!intent && !(eta <= LANDING_POLICY.prefetchHorizonS)) continue;
        const fixed = this.universe.frames.convertPosition(this.universe.activeSystem.systemFrameId, body.frameId, state.positionM);
        const fixedVelocity = this.universe.frames.convertDirection(this.universe.activeSystem.systemFrameId, body.frameId, relative);
        provider.setLandingPrefetch({
          directionFixed: predictTouchdownDirection(fixed, fixedVelocity as [number, number, number],
            planetSurfaceRadius(provider.surface, [fixed[0] / (Math.hypot(...fixed) || 1), fixed[1] / (Math.hypot(...fixed) || 1), fixed[2] / (Math.hypot(...fixed) || 1)])),
          timeToContactS: eta
        });
        active = id;
        break;
      }
    }
    for (const [id, provider] of this.planetProviders) if (id !== active) provider.setLandingPrefetch(undefined);
  }

  /** Completes the TravelDomain return using the actual gameplay physics and view. */
  private finishSurfaceReturn(targetBody: string): void {
    this.landingIntent.cancel();
    if (this.interplanetary?.autopilot.active && this.navigationLock?.bodyId === targetBody)
      this.interplanetary.autopilot.arrive();
    const frameBefore = this.universe.player.frame, motion = this.landingMotion(targetBody);
    const previousViewFrame = this.universe.renderSpace.currentOrigin.frame;
    this.rendering.camera.getWorldDirection(this.viewForward);
    const newLocalPos = this.universe.handoffTo(targetBody);
    const landingView = this.universe.frames.convertDirection(previousViewFrame, this.universe.player.frame, [this.viewForward.x, this.viewForward.y, this.viewForward.z]);
    this.camera.setLocalView(landingView);
    this.bindSurfacePhysics();
    if (targetBody === 'sun') {
      // Firm touchdown on flat photosphere tangent plane (y = 0.1)
      this.player.teleport(new Vector3(newLocalPos[0], 0.1, newLocalPos[2]));
      this.player.velocity.set(0, 0, 0);
      this.player.state = 'Grounded';
    } else {
      if (targetBody === 'earth' && this.universe.player.frame !== MANAUS_FRAME_ID) {
        const geodetic = this.universe.playerGeodetic();
        if (geodetic) {
          const lat = geodetic.latRad * (180 / Math.PI);
          const lon = geodetic.lonRad * (180 / Math.PI);
          BuildingGeneratorContext.activeOrigin = {
            latDeg: lat,
            lonDeg: lon,
            isManaus: false,
            bodyId: 'earth',
          };
          this.streamer.setRegion({
            bodyId: 'earth',
            latDeg: lat,
            lonDeg: lon,
            isManaus: false,
            surfaceType: 'terrestrial',
          });
          this.hlod.clear();
        }
        ChunkMeshes.isLocalManausActive = false;
      } else if (targetBody === 'thalassa') {
        BuildingGeneratorContext.activeOrigin = {
          latDeg: 0,
          lonDeg: 0,
          isManaus: false,
          bodyId: 'thalassa',
        };
        this.streamer.setRegion({
          bodyId: 'thalassa',
          latDeg: 0,
          lonDeg: 0,
          isManaus: false,
          surfaceType: 'megawave-ocean',
        });
        this.hlod.clear();
        ChunkMeshes.isLocalManausActive = false;
        ChunkMeshes.activeSolvent = 'megawave-ocean';
      }
      this.player.teleport(new Vector3(...newLocalPos));
      this.player.velocity.set(...this.universe.localVelocityMps);
      this.player.beginSurfaceApproach();
    }
    this.surfaceReturnTrace = {
      bodyId: targetBody, transition: 'returned', frameBefore,
      frameAfter: this.universe.player.frame, physicsDomain: this.physicsDomain,
      surfaceReady: this.surfaceReadyForLanding(targetBody),
      relativeSpeedMps: motion.relativeSpeedMps, radialSpeedMps: motion.radialSpeedMps
    };
    this.syncLocalRenderOrigin();
    this.camera.inSpace = false;
    this.hud.notify(`Aproximação · ${this.universe.activeSystem.bodies.find(body => body.id === targetBody)?.name ?? targetBody}`);
  }

  /**
   * Moves the local Earth frame under a player who flew or walked far, keeping place, height above
   * the ground, velocity and view. Vehicles stay in the frame they started in.
   */
  private followEarthSurface(): void {
    if (FEATURES.curvedManaus || this.universalTravelController?.active || !this.travelDomain.localPhysicsActive) return;
    if (this.universe.navigationState.bodyId !== 'earth' || this.vehicle?.isOccupied) return;
    this.bindSurfacePhysics();
    const move = followSurface({ universe: this.universe, player: this.player, camera: this.camera,
      bindPhysics: () => this.bindSurfacePhysics() });
    if (move) this.motionTrace?.mark('surface-follow');
  }

  private syncLocalRenderOrigin(): void {
    const [x, y, z] = this.universe.renderSpace.currentOrigin.position;
    const origin = this.renderOriginVec;
    if (origin.x !== x || origin.y !== y || origin.z !== z) this.motionTrace?.mark('render-rebase');
    origin.set(x, y, z);
    const surface = this.activeProceduralSurfaceRoot ?? this.localRoot;
    surface?.position.set(-x, -y, -z);
    this.actorRoot.position.set(-x, -y, -z);
    updateUniversalLiquidOrigin(origin);
  }

  private recordSurfaceReturnStep(): void {
    const trace = this.surfaceReturnTrace;
    if (trace && !trace.firstLocalStep) trace.firstLocalStep = {
      position: this.player.position.toArray(),
      velocity: this.player.velocity.toArray(), state: this.player.state,
      terrainHeightM: PhysicsWorld.terrainHeight(this.player.position.x, this.player.position.z, .32 * this.player.size)
    };
  }

  /** Streamed relief opens wherever a published volume replacement owns the ground. */
  private cutReplacedGround(bodyId: string): void {
    const replacement = this.universe.volume.replacement;
    const frameId = this.universe.player.frame;
    if (replacement.bodyId !== bodyId) { this.streamer.setGroundCutout('', null); return; }
    this.streamer.setGroundCutout(`${replacement.generation}@${frameId}`, (x, y, z) =>
      replacement.contains(bodyId, this.universe.frames.convertPosition(frameId, `${bodyId}/fixed`, [x, y, z])));
  }

  /** Sea under the player's position in the Earth surface frame anchored at the coordinate. */
  private earthWaterUnder(latDeg: number, lonDeg: number, position: Vector3): boolean {
    let chart = this.classificationChart;
    if (!chart || chart.latDeg !== latDeg || chart.lonDeg !== lonDeg) chart = this.classificationChart = earthSurfaceChart(latDeg, lonDeg);
    const sea = localSeaLevelY(chart, EARTH, position.x, position.z);
    if (!Number.isFinite(sea)) return false;
    const ground = localGeodetic(chart, position.x, sea, position.z);
    return earthSolidGroundAt(ground.latRad, ground.lonRad) < -EARTH_WET_TOLERANCE_M;
  }

  /** The player's surface frame on a body: its landing ENU or a teleport site. */
  private surfaceFrameOf(bodyId: string): string | undefined {
    const id = this.universe.player.frame;
    if (!this.universe.frames.has(id)) return undefined;
    const frame = this.universe.frames.get(id);
    return frame.kind === 'surface-enu' && frame.parentId === `${bodyId}/fixed` ? id : undefined;
  }

  /** Geodetic anchor of the surface frame in use, so streamed terrain matches the collision frame. */
  private surfaceAnchorDeg(bodyId: string): { latDeg: number; lonDeg: number } | undefined {
    const frameId = this.surfaceFrameOf(bodyId);
    const celestial = this.universe.activeSystem.bodies.find(candidate => candidate.id === bodyId);
    const model = bodyId === 'earth' ? EARTH : celestial && planetBodyFromCelestial(celestial);
    if (!frameId || !model) return undefined;
    const [xM, yM, zM] = this.universe.frames.get(frameId).originInParent;
    const anchor = bodyFixedToGeodetic(model, { xM, yM, zM });
    return { latDeg: anchor.latRad * (180 / Math.PI), lonDeg: anchor.lonRad * (180 / Math.PI) };
  }

  private bindSurfacePhysics(): void {
    const bodyId = this.universe.navigationState.bodyId;
    if (bodyId && (this.save?.isBodyRuptured(bodyId) || this.planetaryRupturePresentation?.isRuptured(bodyId))) {
      PhysicsWorld.setVolumeCollision(null);
      PhysicsWorld.setTerrain(null);
      this.player.setSurfaceGravity(0);
      this.district = 'DESTROÇOS';
      this.physicsDomain = 'debris';
      return;
    }
    const provider = bodyId ? this.surfaceProvider(bodyId) : undefined;
    const body = this.universe.activeSystem.bodies.find(b => b.id === bodyId), surface = provider?.surface ?? (body && surfaceForBody(body));
    const isPhotosphere = bodyId === 'sun' || (body && bodyProfile(body).landingMode === 'photosphere');
    // Landing frames and teleport sites are both surface frames of the body.
    const surfaceFrame = bodyId ? this.surfaceFrameOf(bodyId) : undefined;
    const domain = this.manausSimulationActive ? 'manaus' :
      this.travelDomain.localPhysicsActive && (surface || isPhotosphere) && surfaceFrame ? bodyId! : 'space';
    const frameKey = domain === 'manaus' || domain === 'space' ? '' : surfaceFrame!;
    const replacementGeneration = this.universe.volume.replacement.generation;
    if (domain === this.physicsDomain && frameKey === (this.physicsFrame ?? '') && replacementGeneration === this.volumePhysicsGeneration) return;
    this.volumePhysicsGeneration = replacementGeneration;
    this.physicsDomain = domain;
    this.physicsFrame = frameKey;
    this.colliders.length = 0;
    this.curvedColliders.length = 0;
    this.attackBoxes.length = 0;
    this.blastBoxes.length = 0;
    this.attackTime = -Infinity;
    if (domain === 'manaus') {
      PhysicsWorld.setVolumeCollision(null);
      PhysicsWorld.setTerrain(this.terrain);
      this.player.setSurfaceGravity(surfaceGravityMps2(EARTH));
    } else if (isPhotosphere && domain !== 'space') {
      PhysicsWorld.setVolumeCollision(null);
      PhysicsWorld.setTerrain({ heightfieldOnly: true, heightAt: () => 0 });
      this.player.setSurfaceGravity(PHOTOSPHERE_GAMEPLAY_GRAVITY_MPS2);
      this.district = 'FOTOSFERA';
    } else if (surface && domain !== 'space') {
      let terrain = this.surfaceTerrains.get(domain);
      if (!terrain || terrain.frameId !== frameKey) {
        // The Earth collides with its seabed under the water, not with the sea surface.
        terrain = new PlanetTerrainProvider(this.universe.frames, surface.body, localGroundSurface(surface), frameKey);
        this.surfaceTerrains.set(domain, terrain);
      }
      PhysicsWorld.setTerrain(new PlanetVolumeTerrainProvider(terrain, this.universe.volume.replacement,
        this.universe.frames, domain, `${domain}/fixed`, frameKey));
      const volume = new PlanetVolumeCollisionProvider(this.universe.volume.collisionCache, this.universe.frames,
        domain, `${domain}/fixed`, frameKey);
      PhysicsWorld.setVolumeCollision(this.universe.volume.replacement.bodyId === domain ? volume : null);
      this.universe.volume.setCollisionDiagnostics(volume.metrics);
      this.player.setSurfaceGravity(surfaceGravityMps2(surface.body));
      this.district = surface.body.id.toUpperCase();
    } else {
      PhysicsWorld.setVolumeCollision(null);
      PhysicsWorld.setTerrain(null);
      this.player.setSurfaceGravity(0);
      this.district = 'ESPAÇO';
    }
  }

  /** Browser diagnostics use the same binding that the movement controller consumes. */
  get surfacePhysicsState() {
    return {
      domain: this.physicsDomain,
      frame: this.universe.player.frame,
      bodyId: this.universe.navigationState.bodyId,
      terrainHeightM: this.physicsDomain === 'space' ? null : PhysicsWorld.terrainHeight(this.player.position.x, this.player.position.z),
      gravityMps2: this.player.surfaceGravityMps2,
      colliderCount: this.colliders.length + this.curvedColliders.length,
      manausSimulationActive: this.manausSimulationActive,
      playerLocalYM: this.player.position.y,
      playerState: this.player.state,
      terrainContactFraction: this.player.lastTerrainContact?.fraction ?? null,
    };
  }

  /** Landing and representation gates are inspectable through F3 and browser diagnostics. */
  get moonLandingState() {
    const provider = this.surfaceProvider('moon');
    const readiness = provider?.readiness();
    const altitudeM = this.surfaceClearanceM('moon') ?? Infinity;
    const velocity = this.travelDomain.state?.velocityMps ?? this.universe.systemVelocityMps();
    const orbital = this.universe.activeSystem.stateOf('moon')?.velocityMps ?? [0, 0, 0];
    const relativeSpeedMps = Math.hypot(...velocity.map((v, i) => v - orbital[i]));
    const sample = this.celestialController.renderSamples.find(candidate => candidate.bodyId === 'moon');
    const gate = this.travelDomain.landingGate;
    return {
      altitudeM, relativeSpeedMps, surfaceReady: readiness?.surfaceCoverageReady ?? false,
      activeTiles: readiness?.activeTiles ?? 0, missingLandingTiles: readiness?.landingMissingKeys.length ?? 0,
      fallbackActive: provider?.globe.visible === true && readiness?.fallbackReady === true,
      representation: this.physicsDomain === 'moon' ? 'local-surface' : provider?.globe.visible
        ? provider.presentationMode === 'surface' ? 'surface-globe' : 'coarse-globe' : 'proxy',
      proxyOpacity: sample?.visible ? sample.opacity : 0, globeOpacity: provider?.globe.visible ? provider.globe.opacity : 0,
      domain: this.travelDomain.kind, frame: this.universe.player.frame, ...gate,
      blockedReason: this.physicsDomain === 'moon' ? 'local' : this.universe.telemetry.dominantBody !== 'moon' ? 'not-near-moon' : gate.blockedReason
    };
  }

  /**
   * The solar system's bodies as the destination list needs them, with live coordinates.
   *
   * Built from `activeSystem` every time it is asked for rather than cached: these are ephemeris
   * values and a cached copy is a copy of where the planets used to be.
   */
  private hudBodies() {
    const player = this.travelDomain.state?.positionM
      ?? this.universe.activeSystem.positionOf(this.universe.telemetry.dominantBody)
      ?? [0, 0, 0];
    const rows = [];
    for (const body of this.universe.activeSystem.bodies) {
      const position = this.universe.activeSystem.positionOf(body.id);
      if (!position) continue;
      rows.push({
        id: body.id,
        name: CELESTIAL_LABEL_NAMES[body.id] ?? body.name,
        parentId: body.parentId, profile: bodyProfile(body), orbit: body.orbit,
        systemPositionM: position as readonly [number, number, number],
        distanceFromPlayerM: Math.hypot(position[0] - player[0], position[1] - player[1], position[2] - player[2]),
        selected: this.navigationLock?.bodyId === body.id,
      });
    }
    return rows;
  }

  /**
   * The body the player is close enough to call a place, with how big it looks from here.
   *
   * Proximity is measured in apparent size rather than in metres: half a degree is the Moon seen
   * from Earth, which is about where something stops being a point of light and starts being
   * somewhere. One distance threshold cannot serve both the Sun and a moon. The address alone could
   * not answer this -- it names a body only once a surface provider owns the ground, so the readout
   * said deep space while a planet filled the view.
   */
  private nearestNamedBody() {
    const player = this.travelDomain.state?.positionM;
    if (!player) return undefined;
    let best: { id: string; name: string; distanceM: number; angularDeg: number } | undefined;
    for (const body of this.universe.activeSystem.bodies) {
      const position = this.universe.activeSystem.positionOf(body.id);
      if (!position) continue;
      const distanceM = Math.hypot(position[0] - player[0], position[1] - player[1], position[2] - player[2]);
      if (!(distanceM > 0)) continue;
      const angularDeg = 2 * Math.asin(Math.min(1, body.equatorialRadiusM / distanceM)) * 180 / Math.PI;
      if (angularDeg < .5) continue;
      // The biggest in the sky wins, not the closest: a moon a thousand kilometres away is where
      // you are, and the star behind it is not, however much of the system it owns.
      if (!best || angularDeg > best.angularDeg) best = { id: body.id, name: body.name, distanceM, angularDeg };
    }
    return best;
  }

  /** The cruise controller's own numbers, named for the target rather than its id. */
  private hudFlight() {
    const telemetry = this.flightTelemetry ?? this.interplanetary.getTelemetry();
    const target = this.resolveNavigationTarget();
    const local = this.travelDomain.localPhysicsActive;
    const position = this.universe.playerSystemPositionM();
    const velocity = this.travelDomain.state?.velocityMps ?? this.universe.systemVelocityMps();
    const dx = target ? target.positionM[0] - position[0] : 0, dy = target ? target.positionM[1] - position[1] : 0,
      dz = target ? target.positionM[2] - position[2] : 0;
    const distance = Math.hypot(dx, dy, dz);
    const relative = target ? velocity.map((v, i) => v - (target.velocityMps?.[i] ?? 0)) : [0, 0, 0];
    const closing = distance > 0 ? (dx * relative[0] + dy * relative[1] + dz * relative[2]) / distance : 0;
    const arrivalRadius = this.interplanetary.autopilot.active && this.interplanetary.autopilot.arrivalRadiusM > 0
      ? this.interplanetary.autopilot.arrivalRadiusM : target ? target.radiusM + target.arrivalMarginM : 0;
    const name = target?.bodyId
      ? CELESTIAL_LABEL_NAMES[target.bodyId] ?? this.universe.activeSystem.bodies.find(b => b.id === target.bodyId)?.name
      : undefined;
    const universal = this.universalNavigationTarget;
    const resolved = universal ? this.universalTargetResolver.resolve(universal) : undefined;
    return {
      universalTarget: resolved,
      phase: local ? (target?.bodyId === this.universe.telemetry.dominantBody ? 'arrived' : 'idle')
        : (this.interplanetary.autopilot.phase === 'arrived' ? 'arrived'
          : (telemetry.phase === 'emergency-stop' || telemetry.phase === 'braking' || telemetry.phase === 'cosmic-cruise' || telemetry.targetBodyId === target?.bodyId
            ? telemetry.phase : 'idle')),
      speedMps: telemetry.speedMps,
      accelerationMps2: telemetry.accelerationMps2,
      targetBodyId: target?.bodyId,
      lockSource: universal?.source,
      lockActive: !!universal,
      autopilotActive: this.interplanetary.autopilot.active,
      closingSpeedMps: closing,
      relativeSpeedMps: Math.hypot(...relative),
      targetName: name ?? resolved?.target.displayName,
      warpStep: telemetry.warpStep,
      warpLabel: warpLabel(telemetry.warpStep, this.cosmicTier !== 'conventional' || telemetry.warpStep > WARP_STEPS_C.length),
      cosmicTier: telemetry.cosmicTier,
      proximityGatingActive: telemetry.proximityGatingActive,
      gatedBodyId: telemetry.gatedBodyId,
      emergencyStopActive: telemetry.emergencyStopActive,
      emergencyStopReason: telemetry.emergencyStopReason,
      blackHole: this.blackHoleRuntime?.proximity ? {
        zone: this.blackHoleRuntime.proximity.zone,
        radiusRs: this.blackHoleRuntime.proximity.radiusRs, timeDilation: this.blackHoleRuntime.proximity.timeDilationFactor
      } : undefined,
      blackHoleTransit: this.blackHoleRuntime?.transit.active ? {
        phase: this.blackHoleRuntime.transit.phase,
        progress01: this.blackHoleRuntime.transit.progress01
      } : undefined,
      landingIntentActive: this.landingIntent?.active,
      landingBlockedReason: this.landingIntent?.active ? (this.travelDomain?.landingGate?.blockedReason === 'ready' ? 'CAPTURA' : this.travelDomain?.landingGate?.blockedReason) : undefined,
      distanceToTargetM: target ? distance : resolved?.distanceM,
      photosphereClearanceM: target?.bodyId === 'sun' ? distance - target.radiusM : undefined,
      angularDiameterDeg: target?.bodyId === 'sun' ? solarDiagnostics(target.radiusM, distance,
        this.rendering.camera.fov * Math.PI / 180, innerHeight).angularDiameterDeg : undefined,
      timeToTargetS: closing > 0 ? Math.max(0, distance - arrivalRadius) / closing : undefined,
    };
  }

  /**
   * The target, resolved against the ephemeris as it is now.
   *
   * Called every update. The body keeps orbiting after it was chosen, so anything that answers
   * "where is Mars" has to ask the system rather than remember.
   */
  private resolveNavigationTarget() {
    return resolveBodyDestination(this.universe.activeSystem, this.navigationTarget);
  }

  /** The player's speed along the camera's forward axis, relative to the reference body. */
  private relativeForwardSpeed(camFwd: Vector3): number {
    const state = this.travelDomain.state;
    if (!state) return 0;
    const body = this.universe.activeSystem.stateOf(this.universe.telemetry.dominantBody)?.velocityMps ?? [0, 0, 0];
    const rel = new Vector3(
      state.velocityMps[0] - body[0],
      state.velocityMps[1] - body[1],
      state.velocityMps[2] - body[2],
    );
    const fwdBary: [number, number, number] = [0, 0, 0];
    this.universe.frames.convertDirection(
      this.universe.renderSpace.currentOrigin.frame, this.universe.activeSystem.systemFrameId,
      [camFwd.x, camFwd.y, camFwd.z], fwdBary,
    );
    const length = Math.hypot(fwdBary[0], fwdBary[1], fwdBary[2]) || 1;
    return (rel.x * fwdBary[0] + rel.y * fwdBary[1] + rel.z * fwdBary[2]) / length;
  }

  /** Sheds the forward component of travel without touching the lateral one. */
  private brakeForwardComponent(camFwd: Vector3, dt: number): void {
    const state = this.travelDomain.state;
    if (!state) return;
    const fwdBary: [number, number, number] = [0, 0, 0];
    this.universe.frames.convertDirection(
      this.universe.renderSpace.currentOrigin.frame, this.universe.activeSystem.systemFrameId,
      [camFwd.x, camFwd.y, camFwd.z], fwdBary,
    );
    const length = Math.hypot(fwdBary[0], fwdBary[1], fwdBary[2]);
    if (!(length > 0)) return;
    const nx = fwdBary[0] / length, ny = fwdBary[1] / length, nz = fwdBary[2] / length;
    const body = this.universe.activeSystem.stateOf(this.universe.telemetry.dominantBody)?.velocityMps ?? [0, 0, 0];
    const rel: [number, number, number] = [
      state.velocityMps[0] - body[0], state.velocityMps[1] - body[1], state.velocityMps[2] - body[2],
    ];
    const along = rel[0] * nx + rel[1] * ny + rel[2] * nz;
    if (along <= 0) return;
    const shed = Math.min(along, Math.max(BASE_BRAKE_ACCEL, along * 2.5) * dt);
    rel[0] -= nx * shed; rel[1] -= ny * shed; rel[2] -= nz * shed;
    this.travelDomain.setState({
      systemId: state.systemId,
      positionM: state.positionM,
      velocityMps: [body[0] + rel[0], body[1] + rel[1], body[2] + rel[2]],
      referenceBodyId: state.referenceBodyId,
    });
  }

  /** Local tier or landing status, whichever domain the player is in. Never shows arm state as Warp. */
  private flightLabel(): string {
    if (this.universe.activeSystem !== this.universe.solarSystem && Math.hypot(...this.universe.playerSystemPositionM()) > systemDomainLimitM(this.universe.activeSystem))
      return 'INTERSTELLAR HYPERCRUISE REQUIRED';
    if (!this.travelDomain.localPhysicsActive) {
      const landing = this.landingState;
      if (!landing.intentBodyId) return '';
      const speed = `${landing.relativeSpeedMps.toFixed(0)} m/s`;
      const clearance = `${landing.clearanceM.toFixed(0)} m`;
      return landing.phase === 'hold' && !landing.surfaceReady
        ? `POUSO · PREPARANDO SUPERFÍCIE · ${landing.missingLandingTiles} tiles · ${clearance} · ${speed}`
        : landing.phase === 'hold' ? `POUSO · PRONTO · ${clearance} · ${speed}` : `POUSO · CAPTURANDO · ${clearance} · ${speed}`;
    }
    if (this.player.state === 'Grounded' || this.player.state === 'Falling') return '';
    const names: Record<string, string> = { normal: 'NORMAL', fast: 'RÁPIDO', super: 'SUPER', mega: 'MEGA', interplanetary: 'INTERPLANETÁRIO' };
    const armed = this.player.armed;
    if (armed !== 'none' && this.player.speedMode !== armed) return `VOO · ${names[armed]} ARMADO`;
    return `VOO · ${names[this.player.speedMode] ?? this.player.speedMode.toUpperCase()}`;
  }

  /** Landing diagnostics for F3 and the browser harness. */
  get landingState() {
    const id = this.landingIntent.bodyId ?? this.navigationLock?.bodyId ?? this.universe.telemetry.dominantBody;
    const provider = this.surfaceProvider(id);
    const readiness = provider?.readiness();
    const motion = this.landingMotion(id);
    const telemetry = this.interplanetary.getTelemetry();
    const gate = this.travelDomain.landingGate;
    const missing = readiness?.landingPrefetchKeys.length ? readiness.landingPrefetchMissingKeys.length : readiness?.landingMissingKeys.length ?? 0;
    return {
      intentBodyId: this.landingIntent.bodyId,
      phase: this.travelDomain.localPhysicsActive ? 'idle' as const
        : telemetry.phase === 'landing-hold' ? 'hold' as const : telemetry.phase === 'landing-capture' ? 'capture' as const : 'idle' as const,
      bodyId: id, clearanceM: this.clearanceOrSphereM(id), relativeSpeedMps: motion.relativeSpeedMps, radialSpeedMps: motion.radialSpeedMps,
      tangentialSpeedMps: motion.tangentialSpeedMps, surfaceMode: provider?.presentationMode ?? 'off', fallbackReady: readiness?.fallbackReady ?? false,
      requiredTiles: readiness?.landingPrefetchKeys.length || readiness?.landingRequiredKeys.length || 0, missingLandingTiles: missing,
      surfaceReady: this.surfaceReadyForLanding(id), landingCoverageReady: readiness?.landingCoverageReady ?? false,
      blockedReason: this.travelDomain.localPhysicsActive ? 'local' : gate.blockedReason
    };
  }

  get solarApproachState() {
    const sun = this.universe.activeSystem.bodies.find(body => bodyProfile(body).bodyClass === 'star');
    const centre = sun && this.universe.activeSystem.positionOf(sun.id);
    if (!sun || !centre) return undefined;
    const observer = this.universe.playerSystemPositionM();
    const distance = Math.hypot(...observer.map((v, i) => v - centre[i]));
    const policy = bodyArrivalPolicy(sun);
    return {
      ...solarDiagnostics(sun.equatorialRadiusM, distance, this.rendering.camera.fov * Math.PI / 180,
        typeof innerHeight === 'number' ? innerHeight : 900), ccdRadiusM: sun.equatorialRadiusM + policy.exclusionMarginM,
      ccdMarginM: policy.exclusionMarginM, autopilotStandoffM: policy.arrivalMarginM,
      coronaExtentR: bodyProfile(sun).visual.solarGlow?.outerScale ?? 1,
      contact: this.interplanetary.lastCelestialContact?.bodyId === sun.id,
      visual: this.celestialVisuals?.solarDiagnostics
    };
  }

  private solarDebug(): Record<string, string | number> {
    const s = this.solarApproachState; if (!s) return {};
    return {
      'SOL · Distância ao centro': s.distanceM, 'SOL · Distância à fotosfera': s.photosphereClearanceM,
      'SOL · Raio físico': s.radiusM, 'SOL · Diâmetro angular': s.angularDiameterDeg,
      'SOL · Diâmetro projetado px': s.projectedDiameterPx, 'SOL · CCD radius': s.ccdRadiusM,
      'SOL · CCD margin': s.ccdMarginM, 'SOL · Autopilot standoff': s.autopilotStandoffM,
      'SOL · Corona visual extent': `${s.coronaExtentR}R angular (óptico)`,
      'SOL · Contato CCD': s.contact ? 'SIM' : 'NÃO',
      'SOL · Visual / Draws / Triângulos': `${s.visual?.mode ?? '—'} / ${s.visual?.drawCalls ?? 0} / ${s.visual?.triangles ?? 0}`
    };
  }

  /**
   * Dense planet geometry is built a few rows per frame so no approach stalls, and the coarse
   * planets of distant bodies are prepared ahead, one at a time.
   */
  private advancePlanetLoading(): void {
    for (const provider of this.planetProviders.values()) provider.advanceLoading(PLANET_LOADING.tileMs);
    for (const provider of this.planetProviders.values()) if (!provider.prewarm(PLANET_LOADING.prewarmMs)) break;
    // Close-range detail: per-pixel craters everywhere, loose rocks only around the observer.
    const underfoot = this.celestialController.physicalBodyId;
    for (const [id, provider] of this.planetProviders) {
      provider.globe.detailStrength = this.rendering.preset === 'Low' ? 0 : 1;
      const body = id === underfoot ? this.universe.activeSystem.bodies.find(candidate => candidate.id === id) : undefined;
      provider.updateSurfaceDetail(body ? this.universe.frames.convertPosition(
        this.universe.activeSystem.systemFrameId, body.frameId, this.universe.playerSystemPositionM()) : null);
    }
  }

  /** Chunk streaming measurements; only computed while the F3 panel is open. */
  private streamingDebug(): Record<string, string | number> {
    const diagnostics = this.streamer.diagnostics, counts = diagnostics.counts;
    const covered = this.streamer.coveredSurfaceRadiusM(this.player.position.x, this.player.position.z, this.streamer.detailRadiusM);
    const timing = (name: 'latency' | 'queueWait' | 'generation' | 'build') => {
      const s = diagnostics.summary(name);
      return s.count ? `${s.p50.toFixed(0)}/${s.p95.toFixed(0)}/${s.p99.toFixed(0)}` : '—';
    };
    const ms = (value: number | null) => value === null ? 'pendente' : `${value.toFixed(0)} ms`;
    return {
      'Streaming · Raio planejado / relevo coberto': `${this.streamer.plannedRadiusM.toFixed(0)} / ${covered.toFixed(0)} m · ${this.streamer.workerCount} workers`,
      'Streaming · Latência / fila / geração / malha p50/p95/p99 ms': `${timing('latency')} · ${timing('queueWait')} · ${timing('generation')} · ${timing('build')}`,
      'Streaming · Pedidos / gerados / ativados / cancelados / descartados / falhas':
        `${counts.requested} / ${counts.generated} / ${counts.activated} / ${counts.cancelled} / ${counts.discarded} / ${counts.failed}`,
      'Streaming · Cache hit / cobertura física / detalhada': `${(diagnostics.cacheHitRate * 100).toFixed(0)}% · ${ms(diagnostics.physicalCoverageMs)} · ${ms(diagnostics.detailCoverageMs)}`,
    };
  }

  private universeDebug(nav = this.hudFlight(), animDebug = this.player.character.animationController.debugState): Record<string, string | number> {
    if (!FEATURES.spatialCore) return {};
    const t = this.universe.telemetry;
    const moon = this.moonLandingState;
    const landing = this.landingState;
    const landingEta = landingEtaS(landing.clearanceM, -landing.radialSpeedMps);
    const motion = this.landingMotion(t.dominantBody), gate = this.travelDomain.landingGate;
    const contact = this.interplanetary.lastCelestialContact;
    const impact = this.lastCelestialImpact;
    const localImpact = this.destruction.lastImpact, footprint = localImpact?.footprint;
    return {
      'ACTIVE GALAXY · ID': this.universe.activeGalaxy.id,
      'ACTIVE GALAXY · Name': this.universe.activeGalaxy.definition.name,
      'ACTIVE GALAXY · Address origin': this.universe.activeGalaxy.addressOrigin.originFromGalacticCentreM.map(v => (v / 9.4607304725808e15).toFixed(1)).join(',') + ' ly',
      'ACTIVE GALAXY · Density profile': this.universe.activeGalaxy.definition.densityProfile,
      'ACTIVE GALAXY · Current sector': Object.values(this.universe.address.sector).join(','),
      'ACTIVE GALAXY · Galactocentric XYZ': this.universe.activeGalaxy.galaxyLocalPosition(this.universe.address.sector, this.universe.location.sectorOffsetM).map(v => (v / 9.4607304725808e15).toFixed(1)).join(',') + ' ly',
      'ACTIVE GALAXY · Star sector provider': this.galaxy?.galaxyId ?? 'off',
      'ACTIVE GALAXY · Resident sectors': this.galaxy?.stats.sectors ?? 0,
      'ACTIVE GALAXY · External galaxies': this.localGroup.map(g => g.id).join(',') || 'off',
      'ACTIVE GALAXY · Central black hole': this.universe.activeGalaxy.centralBlackHole?.id ?? '—',
      'ACTIVE GALAXY · Session generation': this.galaxyMaterializer?.generation ?? 0,
      'HYPERCRUISE · Active': this.universalTravelController?.active ? 'yes' : 'no',
      'HYPERCRUISE · Location mode': this.universe.locationMode,
      'HYPERCRUISE · Plan / Domain': this.universalTravelController?.state ? this.universalTravelController.state.plan.id + ' / ' + this.universalTravelController.state.plan.domain : '—',
      'HYPERCRUISE · Phase / Progress': this.universalTravelController?.state ? this.universalTravelController.state.phase + ' / ' + (this.universalTravelController.state.progress * 100).toFixed(2) + '%' : '—',
      'HYPERCRUISE · Prepared / Effective c': this.universalTravelController?.state ? this.universalTravelController.state.prepared + ' / ' + this.universalTravelController.state.effectiveSpeedMps / 299792458 : '—',
      'HYPERCRUISE · Source / Destination': this.universalTravelController?.state ? this.universalTravelController.state.plan.origin.address.systemId + ' / ' + this.universalTravelController.state.plan.destination.address.systemId : '—',
      'HYPERCRUISE · Source galaxy / Destination galaxy': this.universalTravelController?.state ? this.universalTravelController.state.plan.origin.address.galaxyId + ' / ' + this.universalTravelController.state.plan.destination.address.galaxyId : '—',
      'HYPERCRUISE · Distance / Remaining': this.universalTravelController?.state ? this.universalTravelController.state.plan.logicalDistanceM + ' / ' + this.universalTravelController.state.distanceRemainingM : '—',
      'HYPERCRUISE · ETA / Cancelled coasting': this.universalTravelController?.state ? this.universalTravelController.state.etaS + ' / ' + (this.universalTravelController.state.phase === 'coasting') : '—',
      'ACTIVE GALAXY · QA transition mode': this.materializer?.qaArrivalMode ? (this.universe.activeGalaxy.id === 'andromeda' ? 'U2 TEST' : 'U1 TEST') : 'off',
      'ACTIVE SYSTEM · Galaxy': this.universe.address.galaxyId,
      'ACTIVE SYSTEM · Sector': Object.values(this.universe.address.sector).join(','),
      'ACTIVE SYSTEM · ID': this.universe.address.systemId ?? '—',
      'ACTIVE SYSTEM · Procedural': this.universe.activeSystem === this.universe.solarSystem ? 'não' : 'sim',
      'ACTIVE SYSTEM · Star': this.universe.activeSystem.bodies.find(b => !b.parentId)?.name ?? '—',
      'ACTIVE SYSTEM · Bodies': this.universe.activeSystem.bodies.length,
      'ACTIVE SYSTEM · Planets': this.universe.activeSystem.bodies.filter(b => b.parentId === this.universe.activeSystem.bodies.find(b => !b.parentId)?.id).length,
      'ACTIVE SYSTEM · Moons': this.universe.activeSystem.bodies.filter(b => b.parentId && b.parentId !== this.universe.address.systemId && b.parentId !== 'sun').length,
      'ACTIVE SYSTEM · Runtime generation': this.materializer?.generation ?? 0,
      'ACTIVE SYSTEM · System frame': this.universe.activeSystem.systemFrameId,
      'ACTIVE SYSTEM · Providers': this.planetProviders.size,
      'ACTIVE SYSTEM · Dynamic visuals': this.celestialVisuals.stats.total,
      'ACTIVE SYSTEM · Landable bodies': this.universe.activeSystem.bodies.filter(b => bodyProfile(b).canLand).length,
      'ACTIVE SYSTEM · Gas/ice giants': this.universe.activeSystem.bodies.filter(b => !bodyProfile(b).hasSolidSurface && !!b.parentId).length,
      'ACTIVE SYSTEM · Epoch': this.universe.time.toFixed(3),
      'ACTIVE SYSTEM · QA arrival mode': this.materializer?.qaArrivalMode ? 'U1 TEST ARRIVAL' : 'off',
      'ACTIVE SYSTEM · Boundary': Math.hypot(...this.universe.playerSystemPositionM()) > systemDomainLimitM(this.universe.activeSystem) ? 'INTERSTELLAR HYPERCRUISE REQUIRED' : 'intra-system',
      'UNIVERSO VIVO · Espécies': this.save.data.discoveredSpecies?.length ?? 0,
      'UNIVERSO VIVO · Fauna': this.alienFauna.targets.length,
      'UNIVERSO VIVO · Corpos Rupturados': this.save.data.rupturedBodies?.length ?? 0,
      'UNIVERSO VIVO · Assentamentos': this.alienSettlements.activeSettlements.length,
      'UNIVERSO VIVO · Ruínas': this.cosmicRuins.ruins.length,
      'UNIVERSO VIVO · Colossos': this.cosmicRuins.colossi.filter(c => c.health > 0).length,
      'UNIVERSO VIVO · Titãs Planetários': this.planetTitans.titans.filter(t => t.active).length,
      'UNIVERSO VIVO · Perigo': `${this.activeHazardState.type} [${(this.activeHazardState.intensity * 100).toFixed(0)}%] (${this.activeHazardState.alertLevel})`,
      'UNIVERSO VIVO · Atmosfera': `${this.atmosphere.activePaletteLabel} · ${this.lastAudioMedium}`,
      'HIDROLOGIA · Rio Negro': `${this.water?.real ? 'real (water.json)' : 'fallback plano'} · ${this.water?.triangles ?? 0} tri · modo ${this.water?.clearDebugMode ? 'CRISTALINO (U)' : 'natural'}`,
      'BATIMETRIA · Sup / Leito / Colisão': `sup ${this.player.submersion.surfaceY.toFixed(2)}m · leito ${this.player.submersion.riverbedY.toFixed(2)}m · col ${PhysicsWorld.terrainHeight(this.player.position.x, this.player.position.z).toFixed(2)}m · prof ${this.player.submersion.totalWaterDepthM.toFixed(2)}m`,
      'SUBMERSÃO · Jogador / Fundo / Margem': `${this.player.submersion.inWater ? this.player.submersion.riverType.toUpperCase() : 'TERRA'} · Y=${this.player.position.y.toFixed(2)}m · distFundo=${this.player.submersion.distanceToBedM.toFixed(2)}m · distMargem=${this.player.submersion.signedShoreDistanceM.toFixed(1)}m`,
      ...this.solarDebug(),
      'EARTH MAP · 3D Canvas / Visible / Dim': `${this.hud.isMapOpen ? 'aberto' : 'fechado'} / ${this.hud.universalMapLevel === 'planet' ? '3D ativo' : '2D universal'} / 800x600`,
      'EARTH MAP · Rotation yaw / pitch / zoom': `${(this.hud.mapRenderer3D?.yaw ?? 1.05).toFixed(2)} rad / ${(this.hud.mapRenderer3D?.pitch ?? 0.05).toFixed(2)} rad / ${(this.hud.mapRenderer3D?.zoomLevel ?? 1.0).toFixed(1)}x`,
      'EARTH MAP · Rivers / Amazon stem': `${EarthRiverLayer.allRivers.length} rios / ${EarthRiverLayer.getAmazonMainStem() ? 'Amazonas ativo' : '—'}`,
      'EARTH MAP · Player marker lat/lon': `${t.latDeg.toFixed(5)}, ${t.lonDeg.toFixed(5)}`,
      'MANAUS FAR · Tier / Visible / Opacity': `${this.manausAerial?.stats.tier ?? '—'} / ${this.manausAerial?.stats.visible ?? false} / ${(this.manausAerial?.stats.farOpacity ?? 0).toFixed(3)}`,
      'MANAUS FAR · Body fixed anchor': `ECEF [${MANAUS_ANCHOR_ECEF.xM.toFixed(0)}, ${MANAUS_ANCHOR_ECEF.yM.toFixed(0)}, ${MANAUS_ANCHOR_ECEF.zM.toFixed(0)}]`,
      'MANAUS FAR · Night glow factor': this.manausAerial?.stats.visible ? 'iluminação TSL + noite' : '—',
      'MANAUS FAR · Triangles / Bytes': `${this.manausAerial?.stats.triangles.far ?? 0} tri / ${this.manausAerial?.stats.cpuGeometryBytes ?? 0} B`,
      'MOON · Phase / Angle': `${this.solarApproachState?.angularDiameterDeg?.toFixed(2) ?? '—'}° / ${((SOLAR_BODY_PROFILES.moon.visual?.phaseFloor ?? 0.14) * 100).toFixed(0)}% piso`,
      'MOON · Phase floor': `${SOLAR_BODY_PROFILES.moon.visual?.phaseFloor ?? 0.14} (lunar earthshine)`,
      'MOON · Earthshine ambient': '0.14 base + 0.86 direto',
      'MOON · Surface illumination': t.dominantBody === 'moon' ? 'superfície lunar ativa' : 'proxy orbital',
      'SUN · Elevation / Local noon': `${(this.atmosphere.sunElevationRad * 180 / Math.PI).toFixed(1)}° (${this.atmosphere.sunAboveLocalHorizon ? 'dia' : 'noite'})`,
      'SUN · Landing mode / Surface': `${SOLAR_BODY_PROFILES.sun.landingMode ?? 'photosphere'} / plano tangente ENU (sem cratera)`,
      'SUN · Photosphere clearance / Capture': `${this.solarApproachState?.photosphereClearanceM.toFixed(0) ?? '—'} m / ${this.solarApproachState?.contact ? 'FOTOSFERA' : 'espaço'}`,
      'FLIGHT · Pose pitch / roll / tilt': `${((animDebug?.rootPitch ?? 0) * 180 / Math.PI).toFixed(1)}° / ${((animDebug?.rootBank ?? 0) * 180 / Math.PI).toFixed(1)}° / ${((animDebug?.flightAlignment ?? 0) * 100).toFixed(0)}% align`,
      'FLIGHT · Orientation 3D velocity': `${this.player.velocity.length().toFixed(1)} m/s (vetor 3D real)`,
      'FLIGHT · Singularity stability': 'base ortonormal contínua (sem flip 89°-91°)',
      'Manaus aerial · Ready / visible / opacity': `${this.manausAerial?.ready ?? false} / ${this.manausAerial?.stats.visible ?? false} / ${this.manausAerial?.stats.opacity.toFixed(3) ?? '0'}`,
      'Manaus aerial · River urban mass roads triangles': Object.values(this.manausAerial?.stats.triangles ?? {}).join(' / '),
      'Manaus aerial · Eligible meshes / bytes / projected px': `${this.manausAerial?.stats.drawCalls ?? 0} / ${this.manausAerial?.stats.cpuGeometryBytes ?? 0} / ${this.manausAerial?.stats.projectedPx.toFixed(1) ?? '0'}`,
      'Manaus aerial · Failure': this.manausAerial?.failure || '—',
      ...this.universe.volume?.debugMetrics(),
      'Planet Destruction · Tile masks avg max / zero masked': `${this.volumeRenderer.stats.masks?.averageBounds.toFixed(2) ?? '0'} ${this.volumeRenderer.stats.masks?.maxBounds ?? 0} / ${this.volumeRenderer.stats.masks?.zeroTiles ?? 0} ${this.volumeRenderer.stats.masks?.maskedTiles ?? 0}`,
      ...this.rockyImpactDestruction.debugMetrics(),
      ...this.planetExcavation.debugMetrics(),
      ...this.geomechanicalFracture.debugMetrics(),
      ...this.macroBodyFracture.debugMetrics(),
      ...this.minorBodyDisruption.debugMetrics(),
      'Horizonte terrestre': this.earthHorizon ? (this.earthHorizon.stats.visible
        ? this.earthHorizon.stats.levels.map(level => `${level.name} ${level.publishes}× ${level.lastBuildMs.toFixed(1)} ms${level.pending ? ' …' : ''}`).join(' · ')
        : 'inativo') : '—',
      'Copas distantes · tiles / instâncias / ms': this.earthCanopy?.stats.visible
        ? `${this.earthCanopy.stats.tiles} / ${this.earthCanopy.stats.instances} / ${this.earthCanopy.stats.lastTileMs.toFixed(1)}` : 'inativo',
      'Geo · Lat / Lon': `${t.latDeg.toFixed(5)}, ${t.lonDeg.toFixed(5)}`,
      'Geo · Altitude': `${t.altitudeM.toFixed(1)} m`,
      'Frame · Ativo': `${t.frame} · corpo ${t.dominantBody}`,
      'Frame · Local / Rebases': `${t.renderLocalM.toFixed(0)} m · ${t.rebases}`,
      'Planeta · Tiles / Stream': `${t.planetTiles} · ${t.streaming.active} ativos, ${t.streaming.fetching} em voo`,
      'Orçamento · Subsistemas': t.streaming.subsystems.map(x => `${x.id.split('/').pop()} ${x.grantedMs.toFixed(1)}ms (${x.pending})`).join(' · ') || '—',
      'Domínio': `${this.travelDomain.kind}${this.travelDomain.transition.kind === 'refused' ? ` · recusado (${this.travelDomain.transition.reason})` : ''}`,
      'Corpos · Proxies': this.celestialController.renderSamples.filter(sample => sample.visible).length,
      'Corpos · Provider físico': this.celestialController.physicalBodyId ?? '—',
      'Corpos · Apresentação': this.celestialController.physicalMode,
      'Corpos · Tiles residentes': Array.from(this.planetProviders, ([id, provider]) => `${id}: ${provider.stats.tiles}`).join(' · '),
      ...universalTargetDiagnostics(nav.universalTarget),
      'Destino': this.universalNavigationTarget?.displayName ?? '—',
      'Alvo · Origem': this.universalNavigationTarget?.source ?? '—',
      'Alvo · Distância / Relativa / Fechamento': `${nav.distanceToTargetM ?? 0} / ${nav.relativeSpeedMps} / ${nav.closingSpeedMps}`,
      'Alvo · Alinhamento': this.flightTelemetry?.alignment ?? 0,
      'Piloto · Ativo / Fase': `${this.interplanetary.autopilot.active} / ${this.interplanetary.autopilot.phase}`,
      'Piloto · Frenagem / Raio / Limite': `${this.interplanetary.autopilot.stoppingDistanceM} / ${this.interplanetary.autopilot.arrivalRadiusM} / ${this.interplanetary.autopilot.effectiveSpeedCapMps}`,
      'Contato · Domínio físico': this.physicsDomain,
      'Contato · Vel relativa / radial / tangente': `${motion.relativeSpeedMps.toFixed(1)} / ${motion.radialSpeedMps.toFixed(1)} / ${motion.tangentialSpeedMps.toFixed(1)} m/s`,
      'Contato · Folga / Gate': `${(this.surfaceClearanceM(t.dominantBody) ?? t.altitudeM).toFixed(1)} m / ${gate.blockedReason}`,
      'Contato · Aproximação / Handoff / Sweep': `${gate.approachCaptureSpeedMps} / ${gate.localHandoffSpeedMps} / ${gate.maxLocalTerrainSweepMps} m/s`,
      'Contato · Terreno / Y / Estado': `${this.physicsDomain} · ${PhysicsWorld.terrainHeight(this.player.position.x, this.player.position.z).toFixed(2)} / ${this.player.position.y.toFixed(2)} m · ${this.player.state}`,
      'Contato · Último corpo / Fração': contact ? `${contact.bodyId} / ${contact.fraction.toFixed(6)}` : '—',
      'VOO LOCAL · Tier armado / Modo': `${this.player.armed} / ${this.player.speedMode}${this.player.armWaitingForBoostRelease ? ' (solte e repita B)' : ''}`,
      'VOO LOCAL · Velocidade pedida / real': `${this.player.speedMode === 'ground' ? '—' : FLIGHT.speeds[this.player.speedMode] * this.player.speedMultiplier} / ${this.player.velocity.length().toFixed(1)} m/s`,
      'POUSO · Intenção / Fase': `${landing.intentBodyId ?? '—'} / ${landing.phase}`,
      'POUSO · Folga / Relativa': `${landing.clearanceM.toFixed(1)} m / ${landing.relativeSpeedMps.toFixed(1)} m/s`,
      'POUSO · Radial / Tangente': `${landing.radialSpeedMps.toFixed(1)} / ${landing.tangentialSpeedMps.toFixed(1)} m/s`,
      'POUSO · Superfície / Fallback': `${landing.surfaceMode} / ${landing.fallbackReady ? 'pronto' : 'aguardando'}`,
      'POUSO · Tiles críticos / Faltando': `${landing.requiredTiles} / ${landing.missingLandingTiles}`,
      'POUSO · ETA / Bloqueio': `${Number.isFinite(landingEta) ? landingEta.toFixed(1) + ' s' : '—'} / ${landing.blockedReason}`,
      'CONTATO CELESTE · Corpo / Modo': contact ? `${contact.bodyId} / ${contact.responseMode}` : '—',
      'IMPACTO CELESTE · Corpo / Tipo': impact ? `${impact.bodyId} / ${impact.bodyClass}` : '—',
      'IMPACTO CELESTE · Classe': impact?.classification ?? '—',
      'IMPACTO CELESTE · Relativa / c': impact ? `${impact.relativeSpeedMps.toFixed(1)} m/s / ${impact.effectiveC.toFixed(3)}c` : '—',
      'IMPACTO CELESTE · Radial / Tangente': impact ? `${impact.inwardRadialSpeedMps.toFixed(1)} / ${impact.tangentialSpeedMps.toFixed(1)} m/s` : '—',
      'IMPACTO CELESTE · Direto / Ângulo': impact ? `${impact.radialFraction.toFixed(3)} / ${impact.incidenceAngleRad.toFixed(3)} rad` : '—',
      'IMPACTO CELESTE · Warp / Lock / Piloto / Pouso': impact ? `${impact.warpStep} / ${impact.lockedTarget} / ${impact.autopilotActive} / ${impact.landingIntentActive}` : '—',
      'IMPACTO CELESTE · Evento': impact?.eventId ?? '—',
      'IMPACTO LOCAL · Velocidade / Normal / Tangente': footprint ? `${footprint.impactSpeed.toFixed(1)} / ${footprint.normalImpactSpeed.toFixed(1)} / ${footprint.tangentialSpeed.toFixed(1)} m/s` : '—',
      'IMPACTO LOCAL · Energia / Raio / Profundidade': footprint ? `${footprint.energy.toFixed(0)} / ${footprint.craterRadiusM.toFixed(1)} / ${footprint.craterDepthM.toFixed(1)} m` : '—',
      'IMPACTO LOCAL · Core / Blast / Impulso / Reação': footprint ? `${footprint.coreDestructionRadiusM.toFixed(0)} / ${footprint.blastDamageRadiusM.toFixed(0)} / ${footprint.impulseRadiusM.toFixed(0)} / ${footprint.reactionRadiusM.toFixed(0)} m` : '—',
      'IMPACTO LOCAL · Consultados / Prédios / Árvores / Props / Lâmpadas / Carros': localImpact ? `${localImpact.queried} / ${localImpact.buildings} / ${localImpact.trees} / ${localImpact.props} / ${localImpact.lamps} / ${localImpact.vehicles}` : '—',
      'IMPACTO LOCAL · NPCs / Pendentes': `${localImpact?.npcAffected ?? 0} / ${this.destruction.pendingCount}`,
      'CONTATO CELESTE · Vel / Radial': contact ? `${contact.relativeSpeedMps.toFixed(0)} / ${contact.radialSpeedMps.toFixed(0)} m/s → ${contact.responseRadialSpeedMps.toFixed(2)} / ${contact.responseTangentialSpeedMps.toFixed(2)}` : '—',
      'Lua · Pouso': `${moon.blockedReason} · ${moon.altitudeM.toFixed(0)} m sobre terreno · ${moon.relativeSpeedMps.toFixed(0)} m/s relativos`,
      'Lua · Gates': `retorno ≤ ${moon.returnAltitudeM} m sobre terreno / ${moon.maxRelativeSpeedMps} m/s · superfície ${moon.surfaceReady ? 'pronta' : 'aguardando'} (${moon.missingLandingTiles} tiles faltando)`,
      'Lua · Representação': `${moon.representation} · proxy ${moon.proxyOpacity.toFixed(2)} / globo ${moon.globeOpacity.toFixed(2)} · fallback ${moon.fallbackActive ? 'ativo' : 'off'} · ${moon.activeTiles} tiles`,
      ...(this.earth ? { 'Planeta · Globo': `${this.earth.stats.tiles} tiles · ${this.earth.stats.triangles.toLocaleString()} tri · ${this.earth.stats.visible ? 'visível' : 'oculto'}` } : {}),
    };
  }

  private sample() { const info = this.rendering.renderer.info, stats = this.streamer.stats; this.frame = { fps: Math.round(1000 / this.quality.averageMs), cpu: Number(this.cpu.toFixed(2)), drawCalls: info.render.drawCalls, triangles: info.render.triangles, geometries: info.memory.geometries, textures: info.memory.textures, active: stats.active, cached: stats.cached, queued: stats.queued, loadedMB: stats.loadedMB + info.memory.total / 1048576, streamMs: stats.streamMs, x: this.player.position.x, z: this.player.position.z }; }
}

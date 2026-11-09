/**
 * Core domain model for the synthetic radar training simulator.
 *
 * Canonical units (stored internally, formatted only in `units.ts`):
 *   - distance: metres (m)            - position: x = east, y = north, radar at origin
 *   - bearing: degrees, 0 = north, clockwise, [0, 360)
 *   - speed / radial velocity: m/s    (radial velocity > 0 means opening / receding)
 *   - time: simulation seconds since scenario start (T+), quantised to the tick
 *   - frequency: Hz unless the field name says otherwise (PDW fields use MHz / µs by schema)
 *   - power ratios: dB; absolute power: dBm
 */

export type Id = string;

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

export interface RadarConfig {
  scan: {
    scanPeriodS: number;
    beamwidthDeg: number;
    instrumentedRangeM: number;
  };
  waveform: {
    pulseWidthUs: number;
    prfHz: number;
  };
  detection: {
    referenceSnrDb: number;
    pfaExponent: number;
    measurementNoiseScale: number;
  };
  tracking: {
    confirmHits: number;
    confirmWindow: number;
    coastLimitScans: number;
    gateRadiusM: number;
    maxTargetSpeedMps: number;
    alpha: number;
    beta: number;
  };
  environment: {
    clutterEnabled: boolean;
    clutterAttenuationDb: number;
    atmosphericLossDbPerKm: number;
  };
  esm: {
    sensitivityDbm: number;
    aoaSigmaDeg: number;
  };
  /** Electronic protection (counter-countermeasures). Optional in older saved scenarios. */
  ep?: {
    frequencyAgility: boolean;
    agileBandMHz: number;
    sidelobeLevelDb: number;
  };
}

export type ConfigPath =
  | `scan.${keyof RadarConfig["scan"]}`
  | `waveform.${keyof RadarConfig["waveform"]}`
  | `detection.${keyof RadarConfig["detection"]}`
  | `tracking.${keyof RadarConfig["tracking"]}`
  | `environment.${keyof RadarConfig["environment"]}`
  | `esm.${keyof RadarConfig["esm"]}`
  | `ep.${keyof NonNullable<RadarConfig["ep"]>}`;

export type ConfigValue = number | boolean;

// ---------------------------------------------------------------------------
// Library: synthetic target and emitter profiles
// ---------------------------------------------------------------------------

export type TargetCategory = "fixed-wing" | "rotary-wing" | "small-uav" | "surface-vessel";

export interface TargetProfile {
  id: Id;
  name: string;
  category: TargetCategory;
  description: string;
  /** Mean radar cross-section in m² (Swerling-1 fluctuation is applied by the detection model). */
  rcsM2: number;
  speedRangeMps: [number, number];
  emitterId: Id | null;
  presets: Id[];
  schemaVersion: string;
  custom?: boolean;
}

export type IntrapulseModulation = "none" | "lfm" | "barker13";

export interface EmitterProfile {
  id: Id;
  name: string;
  description: string;
  /** RF centre frequencies the emitter can use, MHz. One value = fixed frequency. */
  rfSetMHz: number[];
  /** PRI sequence in µs; cycled pulse-to-pulse (one value = constant PRI). */
  priSequenceUs: number[];
  /** Fractional random PRI jitter (0 = none). */
  priJitter: number;
  pulseWidthUs: number;
  modulation: IntrapulseModulation;
  /** LFM sweep bandwidth in MHz (only for modulation "lfm"). */
  lfmBandwidthMHz: number;
  /** Effective radiated power, dBm (illustrative). */
  erpDbm: number;
  /** Circular-scan period of the emitter antenna, seconds. */
  scanPeriodS: number;
  beamwidthDeg: number;
  sidelobeDb: number;
  /** False if the ES identification library does not contain this emitter (it can only be "unknown"). */
  esCatalogued?: boolean;
  presets: Id[];
  schemaVersion: string;
  custom?: boolean;
}

// ---------------------------------------------------------------------------
// Scenario
// ---------------------------------------------------------------------------

export interface Waypoint {
  x: number;
  y: number;
}

export interface TargetSpec {
  id: Id;
  label: string;
  profileId: Id;
  startS: number;
  /** Optional time at which the target is removed even if its path continues. */
  endS: number | null;
  speedMps: number;
  /** Polyline path; the target moves along it at constant speed and exits at the last point. */
  waypoints: Waypoint[];
  rcsScale: number;
}

/** Noise jammer carried by a scenario platform (self-protection or stand-off). */
export interface JammerSpec {
  id: Id;
  label: string;
  /** Target whose position the jammer shares. */
  platformId: Id;
  technique: "noise";
  /** Jammer-to-noise ratio at the radar when the radar's main beam points at a jammer 30 km away, dB. */
  jnrRefDb: number;
  /** Noise bandwidth the jammer concentrates its power in, MHz (spot jamming when small). */
  bandwidthMHz: number;
  startS: number;
  endS: number | null;
}

export interface ClutterPatch {
  id: Id;
  label: string;
  rangeMinM: number;
  rangeMaxM: number;
  bearingMinDeg: number;
  bearingMaxDeg: number;
  /** Clutter-to-noise ratio before the clutter filter, dB. */
  cnrDb: number;
  activeAtStart: boolean;
}

export interface MaskSector {
  id: Id;
  label: string;
  rangeMinM: number;
  rangeMaxM: number;
  bearingMinDeg: number;
  bearingMaxDeg: number;
}

export type FaultSpec =
  | {
      id: Id;
      kind: "bearing-bias";
      startS: number;
      biasDeg: number;
      bearingMinDeg: number;
      bearingMaxDeg: number;
      description: string;
    }
  | {
      id: Id;
      kind: "range-offset";
      startS: number;
      offsetM: number;
      bearingMinDeg: number;
      bearingMaxDeg: number;
      description: string;
    };

export type ScenarioTimelineEntry =
  | { id: Id; atS: number; kind: "set-parameter"; path: ConfigPath; value: ConfigValue; note: string }
  | { id: Id; atS: number; kind: "clutter-patch"; patchId: Id; active: boolean; note: string }
  | { id: Id; atS: number; kind: "annotation"; note: string };

export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface ObjectiveSpec {
  id: Id;
  text: string;
  hint: string;
  optional?: boolean;
}

export interface ExpectedOutcome {
  id: Id;
  description: string;
  /** Metric key from DebriefMetrics used to compute the observed value. */
  metric: string;
  comparator: "<=" | ">=" | "==";
  value: number;
}

export interface Scenario {
  id: Id;
  name: string;
  purpose: string;
  briefing: string;
  difficulty: Difficulty;
  durationS: number;
  seed: number;
  concepts: string[];
  objectives: ObjectiveSpec[];
  completionCriteria: string;
  availableControls: string[];
  config: RadarConfig;
  targets: TargetSpec[];
  clutterPatches: ClutterPatch[];
  masks: MaskSector[];
  timeline: ScenarioTimelineEntry[];
  faults: FaultSpec[];
  /** Electronic attack. Optional: scenarios saved before jamming existed have none. */
  jammers?: JammerSpec[];
  expected: ExpectedOutcome[];
  custom?: boolean;
  schemaVersion: string;
}

// ---------------------------------------------------------------------------
// Runtime records
// ---------------------------------------------------------------------------

export type DetectionSource = "target" | "clutter" | "noise";

export interface Detection {
  id: Id;
  sessionId: Id;
  tick: number;
  t: number;
  scanId: Id;
  rangeM: number;
  bearingDeg: number;
  radialVelocityMps: number;
  snrDb: number;
  /** Model 1-σ measurement uncertainty (derived from SNR and waveform). */
  rangeSigmaM: number;
  bearingSigmaDeg: number;
  associatedTrackId: Id | null;
  association: "updated" | "initiated" | "unassociated";
  /** Simulation truth — not available to a real processing chain. */
  truth: {
    source: DetectionSource;
    targetIds: Id[];
    merged: boolean;
    rangeFolded: boolean;
    faultIds: Id[];
  };
}

export type TrackState = "tentative" | "confirmed" | "coasting" | "lost" | "dropped";
export type KinematicClass = "slow" | "medium" | "fast" | "unknown";

export interface TrackUpdate {
  tick: number;
  t: number;
  kind: "init" | "update" | "miss";
  detectionId: Id | null;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Distance between predicted position and associated measurement, m. */
  innovationM: number | null;
  state: TrackState;
}

export interface TrackSnapshot {
  id: Id;
  state: TrackState;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rangeM: number;
  bearingDeg: number;
  radialVelocityMps: number;
  speedMps: number;
  headingDeg: number;
  kinematicClass: KinematicClass;
  createdTick: number;
  lastUpdateTick: number;
  hits: number;
  misses: number;
  consecutiveMisses: number;
  detectionCount: number;
}

export interface TrackRecord {
  id: Id;
  sessionId: Id;
  createdTick: number;
  history: TrackUpdate[];
  detectionIds: Id[];
  /** Ticks at which state changed, for timeline display. */
  stateChanges: { tick: number; from: TrackState | null; to: TrackState }[];
}

export interface TargetSnapshot {
  id: Id;
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rangeM: number;
  bearingDeg: number;
  radialVelocityMps: number;
}

export type EventSeverity = "info" | "notice" | "warning" | "error";
export type EventCategory =
  | "session"
  | "scenario"
  | "truth"
  | "detection"
  | "tracker"
  | "config"
  | "training"
  | "fault"
  | "operator"
  | "jamming"
  | "es";

export type EventType =
  | "SCENARIO_STARTED"
  | "SCENARIO_COMPLETED"
  | "SCENARIO_NOTE"
  | "CLUTTER_PATCH_CHANGED"
  | "TARGET_ENTERED"
  | "TARGET_EXITED"
  | "TRACK_INITIATED"
  | "TRACK_CONFIRMED"
  | "TRACK_COASTING"
  | "TRACK_RECOVERED"
  | "TRACK_LOST"
  | "TRACK_DROPPED"
  | "ASSOCIATION_AMBIGUITY"
  | "UNRESOLVED_TARGETS"
  | "RANGE_FOLDED"
  | "DETECTION_CAP_REACHED"
  | "PARAMETER_CHANGED"
  | "FAULT_ACTIVE"
  | "SESSION_PAUSED"
  | "SESSION_RESUMED"
  | "OBJECTIVE_COMPLETED"
  | "ANOMALY_FLAGGED"
  | "JAMMING_STARTED"
  | "JAMMING_STOPPED"
  | "JAM_STROBE"
  | "BURN_THROUGH"
  | "EMITTER_DETECTED"
  | "EMITTER_IDENTIFIED"
  | "EMITTER_UNKNOWN"
  | "EMITTER_LOST";

export interface EventRefs {
  trackIds?: Id[];
  detectionIds?: Id[];
  targetIds?: Id[];
  recordIds?: Id[];
  faultIds?: Id[];
  emitterTrackIds?: Id[];
  jammerIds?: Id[];
}

export interface SimEvent {
  id: Id;
  sessionId: Id;
  tick: number;
  t: number;
  type: EventType;
  severity: EventSeverity;
  category: EventCategory;
  origin: "simulation" | "operator";
  /** Groups events of one logical activity (e.g. a scan or a track lifecycle). */
  correlationId: Id;
  /** Explicitly recorded causal parent, if any. */
  causedBy: Id | null;
  refs: EventRefs;
  message: string;
  payload: Record<string, unknown>;
  /** Hidden events (injected faults) are concealed until the session is revealed. */
  hidden?: boolean;
}

export interface PdwRecord {
  id: Id;
  sessionId: Id;
  schemaVersion: "pdw-syn/1.0";
  tick: number;
  /** Time of arrival, simulation seconds. */
  toaS: number;
  rfMHz: number;
  pwUs: number;
  paDbm: number;
  aoaDeg: number;
  modulation: IntrapulseModulation;
  pulseIndex: number;
  truth: {
    emitterId: Id;
    targetId: Id;
    offBoresightDeg: number;
  };
}

export interface ParameterChange {
  id: Id;
  sessionId: Id;
  tick: number;
  t: number;
  path: ConfigPath;
  oldValue: ConfigValue;
  newValue: ConfigValue;
  source: "operator" | "scenario";
}

export interface AnomalyFlag {
  id: Id;
  tick: number;
  t: number;
  objectId: Id | null;
  note: string;
}

export type SessionStatus = "ready" | "running" | "paused" | "completed";

export interface SavedSession {
  id: Id;
  name: string;
  scenarioId: Id;
  scenarioSnapshot: Scenario;
  seed: number;
  paramChanges: ParameterChange[];
  operatorEvents: SimEvent[];
  anomalyFlags: AnomalyFlag[];
  completedObjectives: Id[];
  headTick: number;
  viewTick: number;
  savedAt: string;
  notes: string;
  summary: { tracksConfirmed: number; detections: number; completed: boolean };
  /** Digest of generated data up to headTick; used to verify deterministic reproduction. */
  digest?: string;
}

export type SelectionKind = "track" | "detection" | "event" | "target" | "record" | "emitter";

export interface Selection {
  kind: SelectionKind;
  id: Id;
}

// ---------------------------------------------------------------------------
// Electronic warfare: jamming strobes and ES emitter tracks
// ---------------------------------------------------------------------------

/** What the radar sees of a noise jammer: a bearing with raised noise, but no range. */
export interface JamStrobe {
  jammerId: Id;
  bearingDeg: number;
  /** Jammer-to-noise ratio in the radar main beam at this bearing, dB. */
  jnrDb: number;
}

export type PriType = "stable" | "staggered" | "jittered" | "unknown";

export interface EmitterCandidate {
  emitterId: Id;
  score: number;
  rfMatch: number;
  pwMatch: number;
  priMatch: number;
}

/** ES emitter track: pulses sorted (deinterleaved) into one emitter and compared with the ES library. */
export interface EmitterTrackSnapshot {
  id: Id;
  state: "active" | "lost";
  aoaDeg: number;
  rfMeanMHz: number;
  rfMinMHz: number;
  rfMaxMHz: number;
  /** Number of distinct RF channels seen (> 1 = frequency agile). */
  rfChannels: number;
  pwUs: number;
  /** PRI values found, µs (one = stable or jittered, several = staggered). */
  priUs: number[];
  priType: PriType;
  pulses: number;
  firstTick: number;
  lastTick: number;
  /** Library emitter ID, "unknown" when nothing matches, null while too few pulses. */
  identity: Id | "unknown" | null;
  confidence: number;
  candidates: EmitterCandidate[];
  /** Training only: which simulated emitters contributed pulses, by count. */
  truth: { emitters: Record<Id, number>; targetIds: Id[] };
}

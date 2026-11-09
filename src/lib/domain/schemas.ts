/**
 * Runtime schemas (zod) for every record type exchanged between logical modules.
 * Used by import validation, the Developer Playground and the API & Schema Reference.
 */
import { z } from "zod";

const id = z.string().min(1);
const finite = z.number().finite();

export const DetectionSchema = z.object({
  id: z.string().regex(/^DET-\d{6}$/),
  sessionId: id,
  tick: z.number().int().nonnegative(),
  t: finite.nonnegative(),
  scanId: z.string().regex(/^SCAN-\d{4}$/),
  rangeM: finite.nonnegative(),
  bearingDeg: finite.min(0).lt(360),
  radialVelocityMps: finite,
  snrDb: finite,
  rangeSigmaM: finite.positive(),
  bearingSigmaDeg: finite.positive(),
  associatedTrackId: z.string().regex(/^TRK-\d{4}$/).nullable(),
  association: z.enum(["updated", "initiated", "unassociated"]),
  truth: z.object({
    source: z.enum(["target", "clutter", "noise"]),
    targetIds: z.array(id),
    merged: z.boolean(),
    rangeFolded: z.boolean(),
    faultIds: z.array(id),
  }),
});

const trackState = z.enum(["tentative", "confirmed", "coasting", "lost", "dropped"]);

export const TrackSnapshotSchema = z.object({
  id: z.string().regex(/^TRK-\d{4}$/),
  state: trackState,
  x: finite,
  y: finite,
  vx: finite,
  vy: finite,
  rangeM: finite.nonnegative(),
  bearingDeg: finite.min(0).lt(360),
  radialVelocityMps: finite,
  speedMps: finite.nonnegative(),
  headingDeg: finite.min(0).lt(360),
  kinematicClass: z.enum(["slow", "medium", "fast", "unknown"]),
  createdTick: z.number().int().nonnegative(),
  lastUpdateTick: z.number().int().nonnegative(),
  hits: z.number().int().nonnegative(),
  misses: z.number().int().nonnegative(),
  consecutiveMisses: z.number().int().nonnegative(),
  detectionCount: z.number().int().nonnegative(),
});

export const SimEventSchema = z.object({
  id: z.string().regex(/^(EVT-\d{6}|OPR-\d{4})$/),
  sessionId: id,
  tick: z.number().int().nonnegative(),
  t: finite.nonnegative(),
  type: z.string().regex(/^[A-Z_]+$/),
  severity: z.enum(["info", "notice", "warning", "error"]),
  category: z.enum(["session", "scenario", "truth", "detection", "tracker", "config", "training", "fault", "operator", "jamming", "es"]),
  origin: z.enum(["simulation", "operator"]),
  correlationId: id,
  causedBy: id.nullable(),
  refs: z.object({
    trackIds: z.array(id).optional(),
    detectionIds: z.array(id).optional(),
    targetIds: z.array(id).optional(),
    recordIds: z.array(id).optional(),
    faultIds: z.array(id).optional(),
    emitterTrackIds: z.array(id).optional(),
    jammerIds: z.array(id).optional(),
  }),
  message: z.string(),
  payload: z.record(z.unknown()),
  hidden: z.boolean().optional(),
});

export const PdwRecordSchema = z.object({
  id: z.string().regex(/^PDW-\d{7}$/),
  sessionId: id,
  schemaVersion: z.literal("pdw-syn/1.0"),
  tick: z.number().int().nonnegative(),
  toaS: finite.nonnegative(),
  rfMHz: finite.positive(),
  pwUs: finite.positive(),
  paDbm: finite,
  aoaDeg: finite.min(0).lt(360),
  modulation: z.enum(["none", "lfm", "barker13"]),
  pulseIndex: z.number().int().nonnegative(),
  truth: z.object({ emitterId: id, targetId: id, offBoresightDeg: finite }),
});

export const ParameterChangeSchema = z.object({
  id: id,
  sessionId: id,
  tick: z.number().int().nonnegative(),
  t: finite.nonnegative(),
  path: z.string().regex(/^(scan|waveform|detection|tracking|environment|esm)\.[a-zA-Z]+$/),
  oldValue: z.union([finite, z.boolean()]),
  newValue: z.union([finite, z.boolean()]),
  source: z.enum(["operator", "scenario"]),
});

export const TargetProfileSchema = z.object({
  id: z.string().regex(/^[A-Z0-9-]{3,24}$/, "ID: 3–24 chars, A–Z, 0–9 and '-'"),
  name: z.string().min(1).max(80),
  category: z.enum(["fixed-wing", "rotary-wing", "small-uav", "surface-vessel"]),
  description: z.string().max(500),
  rcsM2: finite.positive().max(10_000),
  speedRangeMps: z.tuple([finite.nonnegative(), finite.positive()]).refine(([a, b]) => a <= b, "min speed must be ≤ max speed"),
  emitterId: z.string().nullable(),
  presets: z.array(z.string()),
  schemaVersion: z.literal("lib-syn/1.0"),
  custom: z.boolean().optional(),
});

export const EmitterProfileSchema = z.object({
  id: z.string().regex(/^[A-Z0-9-]{3,24}$/, "ID: 3–24 chars, A–Z, 0–9 and '-'"),
  name: z.string().min(1).max(80),
  description: z.string().max(500),
  rfSetMHz: z.array(finite.min(500).max(40_000)).min(1).max(32),
  priSequenceUs: z.array(finite.min(10).max(100_000)).min(1).max(16),
  priJitter: finite.min(0).max(0.3),
  pulseWidthUs: finite.min(0.05).max(200),
  modulation: z.enum(["none", "lfm", "barker13"]),
  lfmBandwidthMHz: finite.min(0).max(15),
  erpDbm: finite.min(30).max(120),
  scanPeriodS: finite.min(0.5).max(60),
  beamwidthDeg: finite.min(0.5).max(90),
  sidelobeDb: finite.min(-60).max(-3),
  esCatalogued: z.boolean().optional(),
  presets: z.array(z.string()),
  schemaVersion: z.literal("lib-syn/1.0"),
  custom: z.boolean().optional(),
});

export const LibraryExportSchema = z.object({
  format: z.literal("radar-sim-library"),
  schemaVersion: z.literal("lib-syn/1.0"),
  targets: z.array(TargetProfileSchema),
  emitters: z.array(EmitterProfileSchema),
});

export const SCHEMAS = {
  Detection: DetectionSchema,
  TrackSnapshot: TrackSnapshotSchema,
  SimEvent: SimEventSchema,
  PdwRecord: PdwRecordSchema,
  ParameterChange: ParameterChangeSchema,
  TargetProfile: TargetProfileSchema,
  EmitterProfile: EmitterProfileSchema,
} as const;

export type SchemaName = keyof typeof SCHEMAS;

export function validateAgainst(name: SchemaName, value: unknown): { ok: true } | { ok: false; issues: { path: string; message: string }[] } {
  const res = SCHEMAS[name].safeParse(value);
  if (res.success) return { ok: true };
  return { ok: false, issues: res.error.issues.map((i) => ({ path: i.path.join(".") || "(root)", message: i.message })) };
}

export interface FieldDoc {
  name: string;
  type: string;
  unit?: string;
  description: string;
}

export interface SchemaDoc {
  name: SchemaName;
  version: string;
  producer: string;
  description: string;
  fields: FieldDoc[];
}

export const SCHEMA_DOCS: SchemaDoc[] = [
  {
    name: "Detection",
    version: "det-syn/1.0",
    producer: "Measurement Generator",
    description: "One measurement produced by the synthetic detection model when the beam swept a target, a clutter cell or a noise false alarm.",
    fields: [
      { name: "id", type: "string", description: "Stable ID DET-nnnnnn, assigned in beam order. Deterministic per seed." },
      { name: "sessionId", type: "string", description: "Owning session." },
      { name: "tick", type: "integer", description: "Simulation tick (100 ms) in which the beam produced the detection." },
      { name: "t", type: "number", unit: "s", description: "Simulation time T+ (tick × 0.1 s). Detection times are quantised to the tick." },
      { name: "scanId", type: "string", description: "Antenna revolution SCAN-nnnn; increments when the beam crosses north." },
      { name: "rangeM", type: "number", unit: "m", description: "Measured slant range, including noise, fault offsets and range folding." },
      { name: "bearingDeg", type: "number", unit: "°", description: "Measured bearing, 0° = north, clockwise." },
      { name: "radialVelocityMps", type: "number", unit: "m/s", description: "Measured radial velocity; positive = opening. Doppler ambiguity is not modelled." },
      { name: "snrDb", type: "number", unit: "dB", description: "Realised signal-to-noise ratio of the return (Swerling-1 fluctuation)." },
      { name: "rangeSigmaM", type: "number", unit: "m", description: "Model 1-σ range uncertainty: resolution / √(2·SNR) × noise scale." },
      { name: "bearingSigmaDeg", type: "number", unit: "°", description: "Model 1-σ bearing uncertainty: beamwidth / (1.6·√(2·SNR)) × noise scale." },
      { name: "associatedTrackId", type: "string | null", description: "Track updated or initiated by this detection." },
      { name: "association", type: "enum", description: "updated = extended an existing track; initiated = started a new tentative track." },
      { name: "truth.*", type: "object", description: "Simulation truth (source, target IDs, merged, rangeFolded, faultIds). Not available to a real processing chain; for training only." },
    ],
  },
  {
    name: "TrackSnapshot",
    version: "trk-syn/1.0",
    producer: "Track Manager",
    description: "State of a track estimate at one tick. Tracks are estimates and can differ from the targets they follow.",
    fields: [
      { name: "id", type: "string", description: "Stable ID TRK-nnnn. A new ID is issued for every initiation." },
      { name: "state", type: "enum", description: "tentative → confirmed ⇄ coasting → lost; tentative → dropped." },
      { name: "x, y", type: "number", unit: "m", description: "Estimated position, east/north of the radar." },
      { name: "vx, vy", type: "number", unit: "m/s", description: "Estimated velocity from the α-β filter." },
      { name: "rangeM, bearingDeg", type: "number", unit: "m, °", description: "Derived from x, y." },
      { name: "radialVelocityMps", type: "number", unit: "m/s", description: "Projection of the estimated velocity on the line of sight (derived, not measured)." },
      { name: "speedMps, headingDeg", type: "number", unit: "m/s, °", description: "Derived from vx, vy." },
      { name: "kinematicClass", type: "enum", description: "slow / medium / fast from estimated speed after 3 hits. A kinematic label, not an identification." },
      { name: "createdTick, lastUpdateTick", type: "integer", description: "Tick of initiation and of the latest associated detection." },
      { name: "hits, misses, consecutiveMisses", type: "integer", description: "Association statistics used by M-of-N confirmation and the coast limit." },
      { name: "detectionCount", type: "integer", description: "Number of detections associated with the track so far." },
    ],
  },
  {
    name: "SimEvent",
    version: "evt-syn/1.0",
    producer: "Event Recorder / operator actions",
    description: "A recorded state change or meaningful action. Simulation events (EVT-) are deterministic; operator events (OPR-) record user actions.",
    fields: [
      { name: "id", type: "string", description: "EVT-nnnnnn (simulation) or OPR-nnnn (operator)." },
      { name: "tick, t", type: "integer, s", description: "Simulation time at which the event was recorded." },
      { name: "type", type: "enum", description: "e.g. TRACK_CONFIRMED, ASSOCIATION_AMBIGUITY, PARAMETER_CHANGED." },
      { name: "severity", type: "enum", description: "info, notice, warning, error. Always shown as text, not only colour." },
      { name: "category", type: "enum", description: "session, scenario, truth, detection, tracker, config, training, fault, operator." },
      { name: "origin", type: "enum", description: "simulation or operator." },
      { name: "correlationId", type: "string", description: "Groups events: a track ID for lifecycle events, a SCAN ID for per-scan events, a PCH ID for parameter changes." },
      { name: "causedBy", type: "string | null", description: "Explicitly recorded causal parent. Other relationships shown in the UI are labelled as inferred." },
      { name: "refs", type: "object", description: "Explicit object references: trackIds, detectionIds, targetIds, recordIds, faultIds." },
      { name: "payload", type: "object", description: "Structured, type-specific data." },
      { name: "hidden", type: "boolean?", description: "True for injected-fault events, which stay hidden until the session is revealed." },
    ],
  },
  {
    name: "PdwRecord",
    version: "pdw-syn/1.0",
    producer: "Passive Receiver",
    description: "Synthetic pulse-descriptor-word-style record for one received pulse from an emitter-carrying target. Values are generated, not captured. The receiver records bursts of 2 pulses, 4 times per tick.",
    fields: [
      { name: "id", type: "string", description: "PDW-nnnnnnn, in generation order." },
      { name: "schemaVersion", type: "literal", description: "Always pdw-syn/1.0." },
      { name: "toaS", type: "number", unit: "s", description: "Time of arrival (simulation time, 0.1 µs resolution)." },
      { name: "rfMHz", type: "number", unit: "MHz", description: "Measured carrier frequency (σ ≈ 0.5 MHz)." },
      { name: "pwUs", type: "number", unit: "µs", description: "Measured pulse width (≈2 % noise)." },
      { name: "paDbm", type: "number", unit: "dBm", description: "Pulse amplitude: ERP + emitter antenna gain − free-space loss. Pulses below receiver sensitivity are not recorded." },
      { name: "aoaDeg", type: "number", unit: "°", description: "Angle of arrival with configurable 1-σ noise." },
      { name: "modulation", type: "enum", description: "Intrapulse modulation flag: none, lfm, barker13." },
      { name: "pulseIndex", type: "integer", description: "Emitter pulse counter, which sets the PRI stagger position." },
      { name: "truth.*", type: "object", description: "Emitter ID, carrying target and off-boresight angle. Simulation truth for training." },
    ],
  },
  {
    name: "ParameterChange",
    version: "pch-syn/1.0",
    producer: "Configuration / Scenario timeline",
    description: "A configuration change applied at a tick. Operator changes are replayed at the same tick when a saved session is reproduced.",
    fields: [
      { name: "id", type: "string", description: "PCH-nnnn (operator) or PCH-Snnn (scenario timeline)." },
      { name: "tick, t", type: "integer, s", description: "Head tick at which the change took effect (before the next step)." },
      { name: "path", type: "string", description: "Dot path into RadarConfig, e.g. waveform.pulseWidthUs." },
      { name: "oldValue, newValue", type: "number | boolean", description: "Values in the parameter's canonical unit." },
      { name: "source", type: "enum", description: "operator or scenario." },
    ],
  },
  {
    name: "TargetProfile",
    version: "lib-syn/1.0",
    producer: "Emitter & Target Library",
    description: "Synthetic target profile used to instantiate scenario targets.",
    fields: [
      { name: "id", type: "string", description: "Stable library ID (A–Z, 0–9, '-')." },
      { name: "category", type: "enum", description: "fixed-wing, rotary-wing, small-uav, surface-vessel." },
      { name: "rcsM2", type: "number", unit: "m²", description: "Mean radar cross-section. Swerling-1 fluctuation is applied." },
      { name: "speedRangeMps", type: "[number, number]", unit: "m/s", description: "Typical speed envelope, used by the Scenario Laboratory for validation." },
      { name: "emitterId", type: "string | null", description: "Emitter profile carried by the target, if any." },
    ],
  },
  {
    name: "EmitterProfile",
    version: "lib-syn/1.0",
    producer: "Emitter & Target Library",
    description: "Synthetic emitter profile driving PDW-style record generation. Values are invented and illustrative.",
    fields: [
      { name: "rfSetMHz", type: "number[]", unit: "MHz", description: "RF channels. More than one means pulse-to-pulse hopping." },
      { name: "priSequenceUs", type: "number[]", unit: "µs", description: "PRI stagger sequence." },
      { name: "priJitter", type: "number", description: "Fractional random PRI jitter (0–0.3)." },
      { name: "pulseWidthUs", type: "number", unit: "µs", description: "Pulse width." },
      { name: "modulation", type: "enum", description: "Intrapulse modulation: none, lfm, barker13." },
      { name: "lfmBandwidthMHz", type: "number", unit: "MHz", description: "Chirp bandwidth (LFM only)." },
      { name: "erpDbm", type: "number", unit: "dBm", description: "Effective radiated power." },
      { name: "scanPeriodS, beamwidthDeg, sidelobeDb", type: "number", unit: "s, °, dB", description: "Circular-scan antenna model of the emitter." },
    ],
  },
];

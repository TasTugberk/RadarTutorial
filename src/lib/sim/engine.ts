/**
 * Deterministic tick-based simulation engine.
 *
 * Logical modules (all run in-process, one tick at a time):
 *   1. Scenario Generator    — truth kinematics of targets, scenario timeline, faults
 *   2. Measurement Generator — beam sweep, detection model, clutter, noise, merging, folding
 *   3. Track Manager         — gating, greedy nearest-neighbour association, α-β filter, M-of-N, coasting
 *   4. Passive Receiver      — PDW-style records for emitter-carrying targets
 *   5. ES Processor          — sorts pulses into emitter tracks and identifies them (es.ts)
 *   6. Event Recorder        — structured events with stable IDs
 * Electronic attack (noise jammers on scenario platforms) acts inside the measurement generator:
 * jamming adds to the receiver noise, lowering the signal-to-interference ratio of echoes.
 * The engine mutates its own state for performance; callers snapshot frames after each tick.
 */
import type {
  ClutterPatch,
  Detection,
  EmitterProfile,
  EventCategory,
  EventRefs,
  EventSeverity,
  EventType,
  EmitterTrackSnapshot,
  FaultSpec,
  Id,
  JamStrobe,
  JammerSpec,
  KinematicClass,
  PdwRecord,
  RadarConfig,
  Scenario,
  SimEvent,
  TargetProfile,
  TargetSnapshot,
  TargetSpec,
  TrackRecord,
  TrackSnapshot,
  TrackState,
} from "@/lib/domain/types";
import {
  TICK_S,
  arcWidth,
  bearingOf,
  deltaDeg,
  inArc,
  inSector,
  normDeg,
  polarToXY,
} from "@/lib/domain/units";
import { cloneConfig, setParam } from "./config";
import { findEmitter, findTargetProfile } from "./library";
import {
  RADIAL_VELOCITY_SIGMA_MPS,
  bearingSigmaDeg,
  clutterCellPd,
  clutterCells,
  dbToLin,
  expectedNoiseFalseAlarmsPerScan,
  expectedSnrDb,
  linToDb,
  pdSwerling1,
  pfa,
  rangeResolutionM,
  rangeSigmaM,
  STROBE_JNR_DB,
  jammerJnrDb,
  sinrDb,
  sumJnrDb,
  unambiguousRangeM,
} from "./model";
import { ES_LOST_AFTER_S, type EsState, createEsState, esSnapshot, majorityEmitter, stepEs } from "./es";
import { type Rng, hashString, tickRng } from "./rng";

export const MAX_DETECTIONS_PER_TICK = 30;
export const MAX_CLUTTER_PER_PATCH_TICK = 8;
export const PDW_BURSTS_PER_TICK = 4;
export const PDW_PULSES_PER_BURST = 2;
const MISS_GUARD_DEG = 6;

export interface Libraries {
  targets: TargetProfile[];
  emitters: EmitterProfile[];
}

interface TargetRuntime {
  spec: TargetSpec;
  profile: TargetProfile | undefined;
  emitter: EmitterProfile | undefined;
  segLengths: number[];
  totalLength: number;
  status: "pending" | "active" | "exited";
  x: number;
  y: number;
  vx: number;
  vy: number;
  pulseIndex: number;
  emitterPhaseDeg: number;
  lastFoldEventScan: number;
  /** Tick at which this target was absorbed into another target's unresolved return. */
  mergedTick: number | null;
}

export interface TrackRuntime {
  id: Id;
  state: TrackState;
  x: number;
  y: number;
  vx: number;
  vy: number;
  lastUpdateT: number;
  lastUpdateTick: number;
  lastOpportunityT: number;
  createdTick: number;
  hits: number;
  misses: number;
  consecutiveMisses: number;
  hitWindow: boolean[];
  removeAtT: number | null;
  record: TrackRecord;
}

interface JammerRuntime {
  spec: JammerSpec;
  active: boolean;
  strobeVisible: boolean;
  lastBurnThroughScan: number;
}

export interface Frame {
  tick: number;
  t: number;
  sweepDeg: number;
  prevSweepDeg: number;
  scanIndex: number;
  tracks: TrackSnapshot[];
  targets: TargetSnapshot[];
  activePatches: Id[];
  /** Noise-jamming strobes visible on the radar display at this tick. */
  jamStrobes: JamStrobe[];
  /** ES emitter tracks at this tick. */
  esTracks: EmitterTrackSnapshot[];
}

export interface EngineState {
  scenario: Scenario;
  seed: number;
  sessionId: Id;
  tick: number;
  t: number;
  sweepDeg: number;
  prevSweepDeg: number;
  scanIndex: number;
  config: RadarConfig;
  targets: TargetRuntime[];
  tracks: TrackRuntime[];
  activePatches: Set<Id>;
  jammers: JammerRuntime[];
  es: EsState;
  emitterLibrary: EmitterProfile[];
  counters: { det: number; trk: number; evt: number; pdw: number };
  /** For throttling repeated events: key → last scan index emitted. */
  throttle: Map<string, number>;
  durationTicks: number;
  completed: boolean;
}

export interface StepOutput {
  detections: Detection[];
  events: SimEvent[];
  records: PdwRecord[];
  /** Scenario-driven parameter changes applied this tick. */
  paramChanges: { path: string; oldValue: unknown; newValue: unknown; note: string }[];
  newTracks: TrackRecord[];
}

const pad = (n: number, w: number) => String(n).padStart(w, "0");
export const scanIdOf = (i: number) => `SCAN-${pad(i, 4)}`;

// ---------------------------------------------------------------------------
// Construction
// ---------------------------------------------------------------------------

export function createEngine(scenario: Scenario, sessionId: Id, libs: Libraries): { state: EngineState; events: SimEvent[] } {
  const targets: TargetRuntime[] = scenario.targets.map((spec) => {
    const profile = findTargetProfile(spec.profileId, libs.targets);
    const emitter = findEmitter(profile?.emitterId ?? null, libs.emitters);
    const segLengths: number[] = [];
    for (let i = 1; i < spec.waypoints.length; i++) {
      const a = spec.waypoints[i - 1];
      const b = spec.waypoints[i];
      segLengths.push(Math.hypot(b.x - a.x, b.y - a.y));
    }
    return {
      spec,
      profile,
      emitter,
      segLengths,
      totalLength: segLengths.reduce((s, v) => s + v, 0),
      status: "pending",
      x: spec.waypoints[0]?.x ?? 0,
      y: spec.waypoints[0]?.y ?? 0,
      vx: 0,
      vy: 0,
      pulseIndex: 0,
      emitterPhaseDeg: hashString(`${scenario.seed}:${spec.id}`) % 360,
      lastFoldEventScan: -999,
      mergedTick: null,
    };
  });
  const state: EngineState = {
    scenario,
    seed: scenario.seed,
    sessionId,
    tick: 0,
    t: 0,
    sweepDeg: 0,
    prevSweepDeg: 0,
    scanIndex: 1,
    config: cloneConfig(scenario.config),
    targets,
    tracks: [],
    activePatches: new Set(scenario.clutterPatches.filter((p) => p.activeAtStart).map((p) => p.id)),
    jammers: (scenario.jammers ?? []).map((spec) => ({ spec, active: false, strobeVisible: false, lastBurnThroughScan: -999 })),
    es: createEsState(),
    emitterLibrary: libs.emitters,
    counters: { det: 0, trk: 0, evt: 0, pdw: 0 },
    throttle: new Map(),
    durationTicks: Math.round(scenario.durationS / TICK_S),
    completed: false,
  };
  const events: SimEvent[] = [];
  const emit = makeEmitter(state, events);
  emit("SCENARIO_STARTED", "info", "session", `Scenario ${scenario.id} "${scenario.name}" started with seed ${scenario.seed}.`, {}, {
    scenarioId: scenario.id,
    seed: scenario.seed,
    durationS: scenario.durationS,
    tickS: TICK_S,
    targetCount: scenario.targets.length,
  }, "SESSION");
  updateTargets(state, events);
  return { state, events };
}

function makeEmitter(state: EngineState, out: SimEvent[]) {
  return (
    type: EventType,
    severity: EventSeverity,
    category: EventCategory,
    message: string,
    refs: EventRefs,
    payload: Record<string, unknown>,
    correlationId?: Id,
    causedBy: Id | null = null,
    hidden = false,
  ): SimEvent => {
    state.counters.evt += 1;
    const ev: SimEvent = {
      id: `EVT-${pad(state.counters.evt, 6)}`,
      sessionId: state.sessionId,
      tick: state.tick,
      t: state.t,
      type,
      severity,
      category,
      origin: "simulation",
      correlationId: correlationId ?? scanIdOf(state.scanIndex),
      causedBy,
      refs,
      message,
      payload,
      ...(hidden ? { hidden: true } : {}),
    };
    out.push(ev);
    return ev;
  };
}

// ---------------------------------------------------------------------------
// Scenario generator: truth kinematics
// ---------------------------------------------------------------------------

function positionAlong(tr: TargetRuntime, s: number): { x: number; y: number; ux: number; uy: number } {
  const wps = tr.spec.waypoints;
  let rem = s;
  for (let i = 0; i < tr.segLengths.length; i++) {
    const len = tr.segLengths[i];
    if (rem <= len || i === tr.segLengths.length - 1) {
      const a = wps[i];
      const b = wps[i + 1];
      const f = len > 0 ? Math.min(rem / len, 1) : 0;
      return {
        x: a.x + (b.x - a.x) * f,
        y: a.y + (b.y - a.y) * f,
        ux: len > 0 ? (b.x - a.x) / len : 0,
        uy: len > 0 ? (b.y - a.y) / len : 0,
      };
    }
    rem -= len;
  }
  const last = wps[wps.length - 1] ?? { x: 0, y: 0 };
  return { x: last.x, y: last.y, ux: 0, uy: 0 };
}

function updateTargets(state: EngineState, events: SimEvent[]) {
  const emit = makeEmitter(state, events);
  for (const tr of state.targets) {
    const { spec } = tr;
    if (tr.status === "exited") continue;
    if (state.t < spec.startS) continue;
    const s = spec.speedMps * (state.t - spec.startS);
    const ended = s >= tr.totalLength || (spec.endS != null && state.t >= spec.endS) || spec.waypoints.length < 2;
    if (ended) {
      if (tr.status === "active") {
        tr.status = "exited";
        emit("TARGET_EXITED", "info", "truth", `${spec.id} (${spec.label}) left the scenario (truth).`, { targetIds: [spec.id] }, {
          rangeM: Math.round(Math.hypot(tr.x, tr.y)),
          bearingDeg: +bearingOf(tr.x, tr.y).toFixed(2),
        }, spec.id);
      } else {
        tr.status = "exited";
      }
      continue;
    }
    const p = positionAlong(tr, s);
    tr.x = p.x;
    tr.y = p.y;
    tr.vx = p.ux * spec.speedMps;
    tr.vy = p.uy * spec.speedMps;
    if (tr.status === "pending") {
      tr.status = "active";
      emit("TARGET_ENTERED", "info", "truth", `${spec.id} (${spec.label}) entered the scenario (truth).`, { targetIds: [spec.id] }, {
        profileId: spec.profileId,
        rangeM: Math.round(Math.hypot(tr.x, tr.y)),
        bearingDeg: +bearingOf(tr.x, tr.y).toFixed(2),
        speedMps: spec.speedMps,
      }, spec.id);
    }
  }
}

function targetSnapshot(tr: TargetRuntime): TargetSnapshot {
  const r = Math.hypot(tr.x, tr.y);
  return {
    id: tr.spec.id,
    active: tr.status === "active",
    x: tr.x,
    y: tr.y,
    vx: tr.vx,
    vy: tr.vy,
    rangeM: r,
    bearingDeg: bearingOf(tr.x, tr.y),
    radialVelocityMps: r > 0 ? (tr.x * tr.vx + tr.y * tr.vy) / r : 0,
  };
}

// ---------------------------------------------------------------------------
// Measurement generator
// ---------------------------------------------------------------------------

interface RawReturn {
  source: "target" | "clutter" | "noise";
  targetIds: Id[];
  rangeM: number;
  bearingDeg: number;
  radialVelocityMps: number;
  snrDb: number;
  merged: boolean;
  /** Jammer whose platform echo was detected despite its jamming (burn-through). */
  burnThroughJammerId?: Id;
  jnrDb?: number;
}

function sectorOverlapFraction(prev: number, cur: number, min: number, max: number): number {
  // Numerical overlap of the swept sector (prev, cur] with arc [min, max], as a fraction of the arc.
  const sw = normDeg(cur - prev);
  if (sw === 0) return 0;
  const steps = Math.max(8, Math.ceil(sw / 0.25));
  let inside = 0;
  for (let i = 0; i < steps; i++) {
    const b = prev + ((i + 0.5) / steps) * sw;
    if (inArc(b, min, max)) inside++;
  }
  const overlapDeg = (inside / steps) * sw;
  return overlapDeg / arcWidth(min, max);
}

function randomBearingInOverlap(rng: Rng, prev: number, cur: number, min: number, max: number): number | null {
  const sw = normDeg(cur - prev);
  for (let i = 0; i < 12; i++) {
    const b = normDeg(prev + rng.next() * sw);
    if (inArc(b, min, max)) return b;
  }
  return null;
}

function inMask(scn: Scenario, r: number, b: number): boolean {
  return scn.masks.some((m) => r >= m.rangeMinM && r <= m.rangeMaxM && inArc(b, m.bearingMinDeg, m.bearingMaxDeg));
}

function jammerPlatform(state: EngineState, jam: JammerRuntime): TargetRuntime | undefined {
  return state.targets.find((t) => t.spec.id === jam.spec.platformId);
}

/** Per-jammer J/N (dB) received while the radar beam points at `bearingDeg`. */
function jnrContributions(state: EngineState, bearingDeg: number): { jam: JammerRuntime; jnrDb: number }[] {
  const out: { jam: JammerRuntime; jnrDb: number }[] = [];
  for (const jam of state.jammers) {
    if (!jam.active) continue;
    const pl = jammerPlatform(state, jam);
    if (!pl) continue;
    const r = Math.hypot(pl.x, pl.y);
    const b = bearingOf(pl.x, pl.y);
    out.push({ jam, jnrDb: jammerJnrDb(state.config, jam.spec, r, deltaDeg(bearingDeg, b)) });
  }
  return out;
}

function generateReturns(state: EngineState, rng: Rng, emitEvent: ReturnType<typeof makeEmitter>): { returns: RawReturn[]; capped: boolean } {
  const cfg = state.config;
  const { prevSweepDeg: prev, sweepDeg: cur } = state;
  const sweptDeg = normDeg(cur - prev);
  const returns: RawReturn[] = [];

  // --- Targets in the swept sector, with resolution merging ---
  // A target within one beamwidth and one range cell of a swept target is unresolved from it,
  // even if it lies just beyond the tick's sector; it is absorbed and skipped for this beam pass.
  const halfScanTicks = cfg.scan.scanPeriodS / TICK_S / 2;
  const candidates = state.targets
    .filter((tr) => tr.status === "active")
    .map((tr) => ({ tr, snap: targetSnapshot(tr) }))
    .filter(({ snap }) => snap.rangeM <= cfg.scan.instrumentedRangeM && snap.rangeM > 200)
    .filter(({ snap }) => !inMask(state.scenario, snap.rangeM, snap.bearingDeg))
    .filter(({ tr }) => tr.mergedTick == null || state.tick - tr.mergedTick >= halfScanTicks);
  const inBeam = candidates.filter(({ snap }) => inSector(snap.bearingDeg, prev, cur)).sort((a, b) => a.snap.rangeM - b.snap.rangeM);

  const resolution = rangeResolutionM(cfg);
  const unresolved = (a: (typeof candidates)[number], b: (typeof candidates)[number]) =>
    Math.abs(a.snap.rangeM - b.snap.rangeM) < resolution && Math.abs(deltaDeg(a.snap.bearingDeg, b.snap.bearingDeg)) < cfg.scan.beamwidthDeg;
  const groups: (typeof inBeam)[] = [];
  for (const item of inBeam) {
    const g = groups.find((grp) => grp.some((o) => unresolved(o, item)));
    if (g) g.push(item);
    else groups.push([item]);
  }
  const ahead = candidates.filter((c) => !inBeam.includes(c) && inSector(c.snap.bearingDeg, cur, normDeg(cur + cfg.scan.beamwidthDeg)));
  for (const c of ahead) {
    const g = groups.find((grp) => grp.some((o) => unresolved(o, c)));
    if (g) {
      g.push(c);
      c.tr.mergedTick = state.tick;
    }
  }

  for (const grp of groups) {
    const powers = grp.map(({ tr, snap }) => {
      const rcs = (tr.profile?.rcsM2 ?? 1) * tr.spec.rcsScale;
      return { snr: expectedSnrDb(cfg, snap.rangeM, rcs), snap, tr };
    });
    const totalLin = powers.reduce((s, p) => s + dbToLin(p.snr), 0);
    // Jamming entering the beam while it points at this group raises the noise the echo must exceed.
    const jams = jnrContributions(state, powers[0].snap.bearingDeg);
    const jnr = sumJnrDb(jams.map((j) => j.jnrDb));
    const snr = sinrDb(linToDb(totalLin), jnr);
    const pd = pdSwerling1(snr, pfa(cfg));
    if (rng.next() >= pd) continue;
    const w = powers.map((p) => dbToLin(p.snr) / totalLin);
    const r = powers.reduce((s, p, i) => s + p.snap.rangeM * w[i], 0);
    const b = normDeg(
      powers[0].snap.bearingDeg + powers.reduce((s, p, i) => s + deltaDeg(p.snap.bearingDeg, powers[0].snap.bearingDeg) * w[i], 0),
    );
    const vr = powers.reduce((s, p, i) => s + p.snap.radialVelocityMps * w[i], 0);
    // Realised SNR of a Swerling-1 return given detection: draw an exponential fluctuation, floored at threshold-ish.
    const realised = Math.max(snr + linToDb(Math.max(-Math.log(1 - rng.next()), 0.05)), linToDb(-Math.log(pfa(cfg))) - 3);
    const merged = grp.length > 1;
    const ids = grp.map((g) => g.tr.spec.id);
    const selfJam = jams.find((j) => ids.includes(j.jam.spec.platformId) && j.jnrDb > STROBE_JNR_DB);
    returns.push({
      source: "target",
      targetIds: ids,
      rangeM: r,
      bearingDeg: b,
      radialVelocityMps: vr,
      snrDb: realised,
      merged,
      ...(selfJam ? { burnThroughJammerId: selfJam.jam.spec.id, jnrDb: selfJam.jnrDb } : {}),
    });
    if (merged) {
      const ids = grp.map((g) => g.tr.spec.id).sort();
      const key = `merge:${ids.join("+")}`;
      if (state.throttle.get(key) !== state.scanIndex) {
        state.throttle.set(key, state.scanIndex);
        emitEvent("UNRESOLVED_TARGETS", "notice", "detection", `Targets ${ids.join(", ")} are within one resolution cell (${resolution.toFixed(0)} m) and produced a single merged detection.`, { targetIds: ids }, {
          rangeResolutionM: +resolution.toFixed(1),
          beamwidthDeg: cfg.scan.beamwidthDeg,
          separationM: +Math.abs(powers[0].snap.rangeM - powers[powers.length - 1].snap.rangeM).toFixed(1),
        });
      }
    }
  }

  // --- Clutter patches ---
  let capped = false;
  if (cfg.environment.clutterEnabled) {
    for (const patch of state.scenario.clutterPatches) {
      if (!state.activePatches.has(patch.id)) continue;
      const frac = sectorOverlapFraction(prev, cur, patch.bearingMinDeg, patch.bearingMaxDeg);
      if (frac <= 0) continue;
      const centre = normDeg(patch.bearingMinDeg + arcWidth(patch.bearingMinDeg, patch.bearingMaxDeg) / 2);
      const patchJnr = sumJnrDb(jnrContributions(state, centre).map((j) => j.jnrDb));
      const jammedPatch = patchJnr == null ? patch : { ...patch, cnrDb: sinrDb(patch.cnrDb, patchJnr) };
      const lambda = clutterCells(cfg, patch) * clutterCellPd(cfg, jammedPatch) * frac;
      let n = rng.poisson(lambda);
      if (n > MAX_CLUTTER_PER_PATCH_TICK) {
        n = MAX_CLUTTER_PER_PATCH_TICK;
        capped = true;
      }
      for (let i = 0; i < n; i++) {
        const b = randomBearingInOverlap(rng, prev, cur, patch.bearingMinDeg, patch.bearingMaxDeg);
        if (b == null) continue;
        const rMax = Math.min(patch.rangeMaxM, cfg.scan.instrumentedRangeM);
        const r = patch.rangeMinM + rng.next() * Math.max(0, rMax - patch.rangeMinM);
        const cnr = jammedPatch.cnrDb - cfg.environment.clutterAttenuationDb;
        returns.push({
          source: "clutter",
          targetIds: [],
          rangeM: r,
          bearingDeg: b,
          radialVelocityMps: rng.normal() * 0.8,
          snrDb: Math.max(cnr + linToDb(Math.max(-Math.log(1 - rng.next()), 0.05)), linToDb(-Math.log(pfa(cfg))) - 3),
          merged: false,
        });
      }
    }
  }

  // --- Thermal-noise false alarms ---
  const lambdaNoise = (expectedNoiseFalseAlarmsPerScan(cfg) * sweptDeg) / 360;
  let nNoise = rng.poisson(lambdaNoise);
  if (nNoise > 10) {
    nNoise = 10;
    capped = true;
  }
  for (let i = 0; i < nNoise; i++) {
    returns.push({
      source: "noise",
      targetIds: [],
      rangeM: 500 + rng.next() * (cfg.scan.instrumentedRangeM - 500),
      bearingDeg: normDeg(prev + rng.next() * sweptDeg),
      radialVelocityMps: rng.normal() * 40,
      snrDb: linToDb(-Math.log(pfa(cfg))) + rng.next() * 2,
      merged: false,
    });
  }

  if (returns.length > MAX_DETECTIONS_PER_TICK) {
    returns.length = MAX_DETECTIONS_PER_TICK;
    capped = true;
  }
  return { returns, capped };
}

function activeFaults(state: EngineState): FaultSpec[] {
  return state.scenario.faults.filter((f) => state.t >= f.startS);
}

// ---------------------------------------------------------------------------
// Track manager
// ---------------------------------------------------------------------------

export function kinematicClass(speed: number, hits: number): KinematicClass {
  if (hits < 3) return "unknown";
  if (speed < 15) return "slow";
  if (speed < 90) return "medium";
  return "fast";
}

export function trackSnapshot(tk: TrackRuntime): TrackSnapshot {
  const r = Math.hypot(tk.x, tk.y);
  const speed = Math.hypot(tk.vx, tk.vy);
  return {
    id: tk.id,
    state: tk.state,
    x: tk.x,
    y: tk.y,
    vx: tk.vx,
    vy: tk.vy,
    rangeM: r,
    bearingDeg: bearingOf(tk.x, tk.y),
    radialVelocityMps: r > 0 ? (tk.x * tk.vx + tk.y * tk.vy) / r : 0,
    speedMps: speed,
    headingDeg: bearingOf(tk.vx, tk.vy),
    kinematicClass: kinematicClass(speed, tk.hits),
    createdTick: tk.createdTick,
    lastUpdateTick: tk.lastUpdateTick,
    hits: tk.hits,
    misses: tk.misses,
    consecutiveMisses: tk.consecutiveMisses,
    detectionCount: tk.record.detectionIds.length,
  };
}

function predict(tk: TrackRuntime, t: number) {
  const dt = t - tk.lastUpdateT;
  return { x: tk.x + tk.vx * dt, y: tk.y + tk.vy * dt, dt };
}

function gateFor(tk: TrackRuntime, cfg: RadarConfig, dt: number): number {
  if (tk.hits <= 1) return cfg.tracking.maxTargetSpeedMps * Math.max(dt, TICK_S) + 300;
  return cfg.tracking.gateRadiusM * (1 + 0.5 * tk.consecutiveMisses);
}

function setTrackState(tk: TrackRuntime, to: TrackState, tick: number) {
  if (tk.state === to) return;
  tk.record.stateChanges.push({ tick, from: tk.state, to });
  tk.state = to;
}

function pushOpportunity(tk: TrackRuntime, hit: boolean, t: number, cfg: RadarConfig): boolean {
  // Count at most one opportunity per beam pass.
  if (t - tk.lastOpportunityT < cfg.scan.scanPeriodS * 0.5) return false;
  tk.lastOpportunityT = t;
  tk.hitWindow.push(hit);
  if (tk.hitWindow.length > cfg.tracking.confirmWindow) tk.hitWindow.shift();
  return true;
}

function runTracker(state: EngineState, dets: Detection[], emit: ReturnType<typeof makeEmitter>, newTracks: TrackRecord[]) {
  const cfg = state.config;
  const { t, tick } = state;
  const live = state.tracks.filter((tk) => tk.state === "tentative" || tk.state === "confirmed" || tk.state === "coasting");

  // Gating
  type Pair = { det: Detection; tk: TrackRuntime; d: number; established: boolean; px: number; py: number };
  const pairs: Pair[] = [];
  const preds = new Map<TrackRuntime, { x: number; y: number; dt: number }>();
  for (const tk of live) preds.set(tk, predict(tk, t));
  for (const det of dets) {
    const z = polarToXY(det.rangeM, det.bearingDeg);
    const gated: Pair[] = [];
    for (const tk of live) {
      const p = preds.get(tk)!;
      const d = Math.hypot(z.x - p.x, z.y - p.y);
      if (d <= gateFor(tk, cfg, p.dt)) gated.push({ det, tk, d, established: tk.hits >= 2, px: p.x, py: p.y });
    }
    const est = gated.filter((g) => g.established && g.tk.state !== "tentative");
    if (est.length >= 2) {
      const ids = est.map((g) => g.tk.id).sort();
      const key = `amb:${ids.join("+")}`;
      if (state.throttle.get(key) !== state.scanIndex) {
        state.throttle.set(key, state.scanIndex);
        emit("ASSOCIATION_AMBIGUITY", "warning", "tracker", `Detection ${det.id} lies inside the gates of ${ids.join(" and ")}; nearest-neighbour assignment decides.`, {
          detectionIds: [det.id],
          trackIds: ids,
        }, {
          candidates: est.map((g) => ({ trackId: g.tk.id, distanceM: +g.d.toFixed(1), gateM: +gateFor(g.tk, cfg, preds.get(g.tk)!.dt).toFixed(1) })),
          rule: "greedy nearest neighbour, established tracks first",
        });
      }
    }
    pairs.push(...gated);
  }

  pairs.sort((a, b) => (a.established === b.established ? a.d - b.d : a.established ? -1 : 1));
  const usedDet = new Set<Id>();
  const usedTrk = new Set<Id>();

  for (const pr of pairs) {
    if (usedDet.has(pr.det.id) || usedTrk.has(pr.tk.id)) continue;
    usedDet.add(pr.det.id);
    usedTrk.add(pr.tk.id);
    const { tk, det } = pr;
    const z = polarToXY(det.rangeM, det.bearingDeg);
    const p = preds.get(tk)!;
    const dt = Math.max(p.dt, TICK_S);
    const velocityInit = tk.hits <= 1;
    if (velocityInit) {
      tk.vx = (z.x - tk.x) / dt;
      tk.vy = (z.y - tk.y) / dt;
      tk.x = z.x;
      tk.y = z.y;
    } else {
      const rx = z.x - p.x;
      const ry = z.y - p.y;
      tk.x = p.x + cfg.tracking.alpha * rx;
      tk.y = p.y + cfg.tracking.alpha * ry;
      tk.vx += (cfg.tracking.beta / dt) * rx;
      tk.vy += (cfg.tracking.beta / dt) * ry;
    }
    tk.lastUpdateT = t;
    tk.lastUpdateTick = tick;
    tk.hits += 1;
    tk.consecutiveMisses = 0;
    pushOpportunity(tk, true, t, cfg);
    det.associatedTrackId = tk.id;
    det.association = "updated";
    tk.record.detectionIds.push(det.id);

    if (tk.state === "coasting") {
      setTrackState(tk, "confirmed", tick);
      emit("TRACK_RECOVERED", "info", "tracker", `${tk.id} re-associated with ${det.id} after missed updates.`, { trackIds: [tk.id], detectionIds: [det.id] }, {
        innovationM: +pr.d.toFixed(1),
      }, tk.id);
    } else if (tk.state === "tentative") {
      const hitsInWindow = tk.hitWindow.filter(Boolean).length;
      if (hitsInWindow >= cfg.tracking.confirmHits) {
        setTrackState(tk, "confirmed", tick);
        emit("TRACK_CONFIRMED", "notice", "tracker", `${tk.id} confirmed after ${hitsInWindow} hits in ${tk.hitWindow.length} opportunities (M-of-N ${cfg.tracking.confirmHits}/${cfg.tracking.confirmWindow}).`, {
          trackIds: [tk.id],
          detectionIds: [det.id],
        }, { hits: hitsInWindow, window: tk.hitWindow.map((h) => (h ? 1 : 0)), rangeM: Math.round(Math.hypot(tk.x, tk.y)) }, tk.id);
      }
    }
    tk.record.history.push({
      tick,
      t,
      kind: "update",
      detectionId: det.id,
      x: tk.x,
      y: tk.y,
      vx: tk.vx,
      vy: tk.vy,
      innovationM: velocityInit ? null : pr.d,
      state: tk.state,
    });
  }

  // Unassociated detections start tentative tracks.
  for (const det of dets) {
    if (usedDet.has(det.id)) continue;
    state.counters.trk += 1;
    const id = `TRK-${pad(state.counters.trk, 4)}`;
    const z = polarToXY(det.rangeM, det.bearingDeg);
    const record: TrackRecord = { id, sessionId: state.sessionId, createdTick: tick, history: [], detectionIds: [det.id], stateChanges: [{ tick, from: null, to: "tentative" }] };
    const tk: TrackRuntime = {
      id,
      state: "tentative",
      x: z.x,
      y: z.y,
      vx: 0,
      vy: 0,
      lastUpdateT: t,
      lastUpdateTick: tick,
      lastOpportunityT: t,
      createdTick: tick,
      hits: 1,
      misses: 0,
      consecutiveMisses: 0,
      hitWindow: [true],
      removeAtT: null,
      record,
    };
    record.history.push({ tick, t, kind: "init", detectionId: det.id, x: z.x, y: z.y, vx: 0, vy: 0, innovationM: null, state: "tentative" });
    det.associatedTrackId = id;
    det.association = "initiated";
    state.tracks.push(tk);
    newTracks.push(record);
    emit("TRACK_INITIATED", "info", "tracker", `${id} initiated (tentative) from unassociated detection ${det.id}.`, { trackIds: [id], detectionIds: [det.id] }, {
      rangeM: Math.round(det.rangeM),
      bearingDeg: +det.bearingDeg.toFixed(2),
    }, id);
  }

  // Missed updates: the beam has passed the predicted bearing (plus a guard) without an update.
  const guardFrom = normDeg(state.prevSweepDeg - MISS_GUARD_DEG);
  const guardTo = normDeg(state.sweepDeg - MISS_GUARD_DEG);
  for (const tk of live) {
    if (usedTrk.has(tk.id)) continue;
    const p = preds.get(tk)!;
    const pb = bearingOf(p.x, p.y);
    if (!inSector(pb, guardFrom, guardTo)) continue;
    if (t - tk.lastUpdateT < cfg.scan.scanPeriodS * 0.5) continue;
    if (!pushOpportunity(tk, false, t, cfg)) continue;
    tk.misses += 1;
    tk.consecutiveMisses += 1;
    // Coast: propagate the estimate without a measurement (single-hit tracks have no velocity yet).
    if (tk.hits > 1) {
      tk.x = p.x;
      tk.y = p.y;
      tk.lastUpdateT = t;
    }
    if (tk.state === "tentative") {
      const hitsInWindow = tk.hitWindow.filter(Boolean).length;
      const remaining = cfg.tracking.confirmWindow - tk.hitWindow.length;
      if (hitsInWindow + remaining < cfg.tracking.confirmHits || tk.hitWindow.length >= cfg.tracking.confirmWindow) {
        setTrackState(tk, "dropped", tick);
        tk.removeAtT = t;
        emit("TRACK_DROPPED", "info", "tracker", `${tk.id} dropped: ${hitsInWindow} hit(s) cannot reach ${cfg.tracking.confirmHits} within ${cfg.tracking.confirmWindow} opportunities.`, {
          trackIds: [tk.id],
        }, { hits: hitsInWindow, window: tk.hitWindow.map((h) => (h ? 1 : 0)) }, tk.id);
      }
    } else if (tk.state === "confirmed") {
      setTrackState(tk, "coasting", tick);
      emit("TRACK_COASTING", "notice", "tracker", `${tk.id} missed an expected update and is coasting on its predicted position.`, { trackIds: [tk.id] }, {
        consecutiveMisses: tk.consecutiveMisses,
        coastLimitScans: cfg.tracking.coastLimitScans,
      }, tk.id);
    }
    if (tk.state === "coasting" && tk.consecutiveMisses >= cfg.tracking.coastLimitScans) {
      setTrackState(tk, "lost", tick);
      tk.removeAtT = t + cfg.scan.scanPeriodS;
      emit("TRACK_LOST", "warning", "tracker", `${tk.id} lost after ${tk.consecutiveMisses} consecutive missed updates (coast limit ${cfg.tracking.coastLimitScans}).`, {
        trackIds: [tk.id],
      }, { consecutiveMisses: tk.consecutiveMisses, lastUpdateTick: tk.lastUpdateTick }, tk.id);
    }
    tk.record.history.push({ tick, t, kind: "miss", detectionId: null, x: tk.x, y: tk.y, vx: tk.vx, vy: tk.vy, innovationM: null, state: tk.state });
  }

  state.tracks = state.tracks.filter((tk) => tk.removeAtT == null || t < tk.removeAtT);
}

// ---------------------------------------------------------------------------
// Passive receiver: PDW-style records
// ---------------------------------------------------------------------------

export function emitterGainDb(em: EmitterProfile, offBoresightDeg: number): number {
  const a = Math.abs(offBoresightDeg);
  const main = -12 * Math.pow(a / em.beamwidthDeg, 2);
  const side = em.sidelobeDb - 6 * Math.log10(1 + a / 10);
  return Math.max(main, side);
}

export function freeSpaceLossDb(rangeM: number, freqMHz: number): number {
  return 20 * Math.log10(Math.max(rangeM, 1)) + 20 * Math.log10(freqMHz * 1e6) - 147.55;
}

function generatePdw(state: EngineState, rng: Rng): PdwRecord[] {
  const out: PdwRecord[] = [];
  const cfg = state.config;
  const t0 = state.t - TICK_S;
  for (const tr of state.targets) {
    const em = tr.emitter;
    if (!em || tr.status !== "active") continue;
    const snap = targetSnapshot(tr);
    for (let b = 0; b < PDW_BURSTS_PER_TICK; b++) {
      let toa = t0 + (b * TICK_S) / PDW_BURSTS_PER_TICK + rng.next() * 0.002;
      for (let k = 0; k < PDW_PULSES_PER_BURST; k++) {
        const idx = tr.pulseIndex++;
        const pri = em.priSequenceUs[idx % em.priSequenceUs.length] * (1 + em.priJitter * rng.normal()) * 1e-6;
        if (k > 0) toa += pri;
        const pointing = normDeg(tr.emitterPhaseDeg + (360 * toa) / em.scanPeriodS);
        const off = deltaDeg(pointing, normDeg(snap.bearingDeg + 180));
        const rf = em.rfSetMHz.length > 1 ? em.rfSetMHz[rng.int(0, em.rfSetMHz.length - 1)] : em.rfSetMHz[0];
        const pa = em.erpDbm + emitterGainDb(em, off) - freeSpaceLossDb(snap.rangeM, rf) + rng.normal() * 0.7;
        if (pa < cfg.esm.sensitivityDbm) continue;
        state.counters.pdw += 1;
        out.push({
          id: `PDW-${pad(state.counters.pdw, 7)}`,
          sessionId: state.sessionId,
          schemaVersion: "pdw-syn/1.0",
          tick: state.tick,
          toaS: +toa.toFixed(7),
          rfMHz: +(rf + rng.normal() * 0.5).toFixed(2),
          pwUs: +(em.pulseWidthUs * (1 + rng.normal() * 0.02)).toFixed(3),
          paDbm: +pa.toFixed(1),
          aoaDeg: +normDeg(snap.bearingDeg + rng.normal() * cfg.esm.aoaSigmaDeg).toFixed(2),
          modulation: em.modulation,
          pulseIndex: idx,
          truth: { emitterId: em.id, targetId: tr.spec.id, offBoresightDeg: +off.toFixed(2) },
        });
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Step
// ---------------------------------------------------------------------------

export function stepEngine(state: EngineState): StepOutput {
  const out: StepOutput = { detections: [], events: [], records: [], paramChanges: [], newTracks: [] };
  if (state.completed) return out;

  state.tick += 1;
  state.t = Math.round(state.tick * TICK_S * 1000) / 1000;
  const rng = tickRng(state.seed, state.tick, 1);
  const pdwRng = tickRng(state.seed, state.tick, 2);
  const emit = makeEmitter(state, out.events);
  const cfg = state.config;

  // Sweep
  state.prevSweepDeg = state.sweepDeg;
  const raw = state.sweepDeg + (360 * TICK_S) / cfg.scan.scanPeriodS;
  if (raw >= 360) state.scanIndex += 1;
  state.sweepDeg = normDeg(raw);

  // Scenario timeline entries due in (t − tick, t]
  for (const entry of state.scenario.timeline) {
    if (entry.atS > state.t - TICK_S + 1e-9 && entry.atS <= state.t + 1e-9) {
      if (entry.kind === "annotation") {
        emit("SCENARIO_NOTE", "info", "scenario", entry.note, {}, { timelineEntryId: entry.id }, entry.id);
      } else if (entry.kind === "clutter-patch") {
        if (entry.active) state.activePatches.add(entry.patchId);
        else state.activePatches.delete(entry.patchId);
        emit("CLUTTER_PATCH_CHANGED", "notice", "scenario", entry.note || `Clutter patch ${entry.patchId} ${entry.active ? "activated" : "deactivated"}.`, {}, {
          patchId: entry.patchId,
          active: entry.active,
          timelineEntryId: entry.id,
        }, entry.id);
      } else if (entry.kind === "set-parameter") {
        const [g, k] = entry.path.split(".") as [keyof RadarConfig, string];
        const oldValue = (state.config[g] as Record<string, unknown>)[k];
        state.config = setParam(state.config, entry.path, entry.value);
        out.paramChanges.push({ path: entry.path, oldValue, newValue: entry.value, note: entry.note });
        emit("PARAMETER_CHANGED", "notice", "config", `Scenario timeline set ${entry.path} from ${String(oldValue)} to ${String(entry.value)}. ${entry.note}`, {}, {
          path: entry.path,
          oldValue,
          newValue: entry.value,
          source: "scenario",
          timelineEntryId: entry.id,
        }, entry.id);
      }
    }
  }

  // Faults becoming active (hidden until revealed)
  for (const f of state.scenario.faults) {
    if (f.startS > state.t - TICK_S + 1e-9 && f.startS <= state.t + 1e-9) {
      emit("FAULT_ACTIVE", "error", "fault", `Injected fault ${f.id} (${f.kind}) became active: ${f.description}`, { faultIds: [f.id] }, { ...f }, f.id, null, true);
    }
  }

  // 1. Scenario generator
  updateTargets(state, out.events);
  updateJammers(state, emit);

  // 2. Measurement generator
  const { returns, capped } = generateReturns(state, rng, emit);
  if (capped) {
    const key = "cap";
    if (state.throttle.get(key) !== state.scanIndex) {
      state.throttle.set(key, state.scanIndex);
      emit("DETECTION_CAP_REACHED", "warning", "detection", `Detection output was capped this tick (max ${MAX_DETECTIONS_PER_TICK} per tick, ${MAX_CLUTTER_PER_PATCH_TICK} per clutter patch); some false detections were discarded.`, {}, {
        maxPerTick: MAX_DETECTIONS_PER_TICK,
        maxClutterPerPatchTick: MAX_CLUTTER_PER_PATCH_TICK,
      });
    }
  }
  const rua = unambiguousRangeM(cfg);
  const faults = activeFaults(state);
  // Sort by bearing within the sweep so IDs follow the beam order deterministically.
  returns.sort((a, b) => normDeg(a.bearingDeg - state.prevSweepDeg) - normDeg(b.bearingDeg - state.prevSweepDeg) || a.rangeM - b.rangeM);
  for (const rt of returns) {
    const sr = rangeSigmaM(cfg, rt.snrDb);
    const sb = bearingSigmaDeg(cfg, rt.snrDb);
    let range = Math.max(50, rt.rangeM + rng.normal() * sr);
    let folded = false;
    if (rt.source === "target" && range > rua) {
      range = range % rua;
      folded = true;
    }
    let bearing = normDeg(rt.bearingDeg + rng.normal() * sb);
    const faultIds: Id[] = [];
    for (const f of faults) {
      if (!inArc(bearing, f.bearingMinDeg, f.bearingMaxDeg)) continue;
      if (f.kind === "bearing-bias") bearing = normDeg(bearing + f.biasDeg);
      if (f.kind === "range-offset") range = Math.max(50, range + f.offsetM);
      faultIds.push(f.id);
    }
    state.counters.det += 1;
    const det: Detection = {
      id: `DET-${pad(state.counters.det, 6)}`,
      sessionId: state.sessionId,
      tick: state.tick,
      t: state.t,
      scanId: scanIdOf(state.scanIndex),
      rangeM: +range.toFixed(1),
      bearingDeg: +bearing.toFixed(3),
      radialVelocityMps: +(rt.radialVelocityMps + rng.normal() * RADIAL_VELOCITY_SIGMA_MPS).toFixed(2),
      snrDb: +rt.snrDb.toFixed(1),
      rangeSigmaM: +sr.toFixed(1),
      bearingSigmaDeg: +sb.toFixed(3),
      associatedTrackId: null,
      association: "unassociated",
      truth: { source: rt.source, targetIds: rt.targetIds, merged: rt.merged, rangeFolded: folded, faultIds },
    };
    out.detections.push(det);
    if (rt.burnThroughJammerId) {
      const jam = state.jammers.find((j) => j.spec.id === rt.burnThroughJammerId);
      if (jam && state.scanIndex - jam.lastBurnThroughScan >= 10) {
        jam.lastBurnThroughScan = state.scanIndex;
        emit("BURN_THROUGH", "notice", "jamming", `Echo from ${rt.targetIds.join(", ")} detected at ${(rt.rangeM / 1000).toFixed(1)} km despite jamming from ${jam.spec.id} (burn-through).`, {
          detectionIds: [det.id],
          targetIds: rt.targetIds,
          jammerIds: [jam.spec.id],
        }, { rangeM: Math.round(rt.rangeM), jnrDb: +(rt.jnrDb ?? 0).toFixed(1), sinrDb: +rt.snrDb.toFixed(1) }, jam.spec.id);
      }
    }
    if (folded) {
      const tr = state.targets.find((x) => x.spec.id === rt.targetIds[0]);
      if (tr && state.scanIndex - tr.lastFoldEventScan >= 5) {
        tr.lastFoldEventScan = state.scanIndex;
        emit("RANGE_FOLDED", "warning", "detection", `Echo from ${rt.targetIds.join(", ")} at ${(rt.rangeM / 1000).toFixed(1)} km exceeds the unambiguous range ${(rua / 1000).toFixed(1)} km and appears at ${(range / 1000).toFixed(1)} km.`, {
          detectionIds: [det.id],
          targetIds: rt.targetIds,
        }, { trueRangeM: Math.round(rt.rangeM), apparentRangeM: Math.round(range), unambiguousRangeM: Math.round(rua) });
      }
    }
  }

  // 3. Track manager
  runTracker(state, out.detections, emit, out.newTracks);

  // 4. Passive receiver
  out.records = generatePdw(state, pdwRng);

  // 5. ES processor
  runEs(state, out.records, emit);

  if (state.tick >= state.durationTicks) {
    state.completed = true;
    emit("SCENARIO_COMPLETED", "notice", "session", `Scenario ${state.scenario.id} reached its configured duration (${state.scenario.durationS} s).`, {}, {
      detections: state.counters.det,
      tracksCreated: state.counters.trk,
      pdwRecords: state.counters.pdw,
    }, "SESSION");
  }
  return out;
}

// ---------------------------------------------------------------------------
// Electronic attack: jammer activity and strobes
// ---------------------------------------------------------------------------

function updateJammers(state: EngineState, emit: ReturnType<typeof makeEmitter>) {
  for (const jam of state.jammers) {
    const pl = jammerPlatform(state, jam);
    const { spec } = jam;
    const on = !!pl && pl.status === "active" && state.t >= spec.startS && (spec.endS == null || state.t < spec.endS);
    if (on !== jam.active) {
      jam.active = on;
      const refs = { targetIds: [spec.platformId], jammerIds: [spec.id] };
      if (on)
        emit("JAMMING_STARTED", "warning", "truth", `${spec.id} (${spec.label}) on ${spec.platformId} started noise jamming (truth).`, refs, {
          technique: spec.technique,
          jnrRefDb: spec.jnrRefDb,
          bandwidthMHz: spec.bandwidthMHz,
        }, spec.id);
      else emit("JAMMING_STOPPED", "info", "truth", `${spec.id} (${spec.label}) stopped jamming (truth).`, refs, {}, spec.id);
    }
    const strobe = jamStrobeOf(state, jam);
    const visible = strobe != null;
    if (visible && !jam.strobeVisible) {
      emit("JAM_STROBE", "warning", "jamming", `Noise jamming strobe at bearing ${strobe.bearingDeg.toFixed(1)}° (J/N ${strobe.jnrDb.toFixed(1)} dB in the main beam). The radar measures the jammer's bearing, not its range.`, {
        jammerIds: [spec.id],
      }, { bearingDeg: strobe.bearingDeg, jnrDb: strobe.jnrDb }, spec.id);
    }
    jam.strobeVisible = visible;
  }
}

function jamStrobeOf(state: EngineState, jam: JammerRuntime): JamStrobe | null {
  if (!jam.active) return null;
  const pl = jammerPlatform(state, jam);
  if (!pl) return null;
  const jnr = jammerJnrDb(state.config, jam.spec, Math.hypot(pl.x, pl.y), 0);
  if (jnr <= STROBE_JNR_DB) return null;
  return { jammerId: jam.spec.id, bearingDeg: +bearingOf(pl.x, pl.y).toFixed(1), jnrDb: +jnr.toFixed(1) };
}

// ---------------------------------------------------------------------------
// ES processor (see es.ts)
// ---------------------------------------------------------------------------

function runEs(state: EngineState, records: PdwRecord[], emit: ReturnType<typeof makeEmitter>) {
  const events = stepEs(state.es, records, state.tick, state.t, state.config.esm.aoaSigmaDeg, state.emitterLibrary);
  for (const ev of events) {
    const tk = ev.track;
    const refs = { emitterTrackIds: [tk.id] };
    const truthEmitter = majorityEmitter(esSnapshot(tk));
    if (ev.type === "EMITTER_DETECTED") {
      emit("EMITTER_DETECTED", "info", "es", `${tk.id} formed from ${tk.pulses} pulses at AOA ${tk.aoaDeg.toFixed(1)}°, PW ${tk.pwUs.toFixed(2)} µs.`, { ...refs, recordIds: [ev.recordId] }, {
        aoaDeg: +tk.aoaDeg.toFixed(2),
        pwUs: +tk.pwUs.toFixed(3),
        pulses: tk.pulses,
      }, tk.id);
    } else if (ev.type === "EMITTER_IDENTIFIED") {
      emit("EMITTER_IDENTIFIED", "notice", "es", `${tk.id} identified as ${tk.identity} (score ${tk.confidence.toFixed(2)})${ev.previous ? `; previously ${ev.previous}` : ""}.`, refs, {
        identity: tk.identity,
        score: tk.confidence,
        previous: ev.previous,
        candidates: tk.candidates,
        truth: { emitterId: truthEmitter },
      }, tk.id);
    } else if (ev.type === "EMITTER_UNKNOWN") {
      emit("EMITTER_UNKNOWN", "warning", "es", `${tk.id} matches no ES library entry well enough (best score ${(tk.candidates[0]?.score ?? 0).toFixed(2)}); reported as unknown.`, refs, {
        bestCandidate: tk.candidates[0] ?? null,
        previous: ev.previous,
        candidates: tk.candidates,
        truth: { emitterId: truthEmitter },
      }, tk.id);
    } else {
      emit("EMITTER_LOST", "info", "es", `${tk.id} lost: no pulses for ${ES_LOST_AFTER_S} s.`, refs, { lastTick: tk.lastTick }, tk.id);
    }
  }
}



export function snapshotFrame(state: EngineState): Frame {
  return {
    tick: state.tick,
    t: state.t,
    sweepDeg: state.sweepDeg,
    prevSweepDeg: state.prevSweepDeg,
    scanIndex: state.scanIndex,
    tracks: state.tracks.map(trackSnapshot),
    targets: state.targets.filter((t) => t.status !== "pending").map(targetSnapshot),
    activePatches: [...state.activePatches],
    jamStrobes: state.jammers.map((j) => jamStrobeOf(state, j)).filter((x): x is JamStrobe => x != null),
    esTracks: state.es.tracks.filter((t) => t.reported).map(esSnapshot),
  };
}

export function clutterPatchById(scn: Scenario, id: Id): ClutterPatch | undefined {
  return scn.clutterPatches.find((p) => p.id === id);
}

/** Reconstruct a track's last known snapshot at `tick` from its record (for ended tracks). */
export function trackSnapshotFromRecord(rec: TrackRecord, tick: number): TrackSnapshot | null {
  const hist = rec.history.filter((h) => h.tick <= tick);
  const last = hist[hist.length - 1];
  if (!last) return null;
  const updates = hist.filter((h) => h.kind !== "miss");
  let consecutiveMisses = 0;
  for (let i = hist.length - 1; i >= 0 && hist[i].kind === "miss"; i--) consecutiveMisses++;
  const r = Math.hypot(last.x, last.y);
  const speed = Math.hypot(last.vx, last.vy);
  return {
    id: rec.id,
    state: rec.stateChanges.filter((c) => c.tick <= tick).at(-1)?.to ?? "tentative",
    x: last.x,
    y: last.y,
    vx: last.vx,
    vy: last.vy,
    rangeM: r,
    bearingDeg: bearingOf(last.x, last.y),
    radialVelocityMps: r > 0 ? (last.x * last.vx + last.y * last.vy) / r : 0,
    speedMps: speed,
    headingDeg: bearingOf(last.vx, last.vy),
    kinematicClass: kinematicClass(speed, updates.length),
    createdTick: rec.createdTick,
    lastUpdateTick: updates.at(-1)?.tick ?? rec.createdTick,
    hits: updates.length,
    misses: hist.length - updates.length,
    consecutiveMisses,
    detectionCount: updates.length,
  };
}

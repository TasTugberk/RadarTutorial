/**
 * SessionRunner — the single source of truth for one active simulation session.
 *
 * It owns the engine state at the "head" tick and append-only logs of everything the
 * engine produced (frames, detections, events, PDW-style records, track records). Viewing
 * an earlier tick (replay) never recomputes: views filter logs by tick. Operator parameter
 * changes are recorded with the tick at which they were applied, so a session can be
 * reproduced exactly from (scenario, seed, parameter changes).
 */
import type {
  AnomalyFlag,
  ConfigPath,
  ConfigValue,
  Detection,
  EventCategory,
  EventRefs,
  EventSeverity,
  EventType,
  Id,
  ParameterChange,
  PdwRecord,
  RadarConfig,
  SavedSession,
  Scenario,
  SimEvent,
  TrackRecord,
} from "@/lib/domain/types";
import { tickToTime } from "@/lib/domain/units";
import { getParam, setParam, summarizeChange, validateConfig, validateParamValue } from "./config";
import { type EngineState, type Frame, type Libraries, createEngine, snapshotFrame, stepEngine } from "./engine";
import { EMITTER_PROFILES, TARGET_PROFILES } from "./library";

const pad = (n: number, w: number) => String(n).padStart(w, "0");

export function newSessionId(scenarioId: string, seed: number): Id {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  return `SES-${scenarioId}-${seed}-${stamp}`;
}

/** Index of the first element whose tick is > `tick` (array must be sorted by tick). */
export function upperBoundTick<T extends { tick: number }>(arr: T[], tick: number): number {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (arr[mid].tick <= tick) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Index of the first element whose tick is ≥ `tick`. */
export function lowerBoundTick<T extends { tick: number }>(arr: T[], tick: number): number {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (arr[mid].tick < tick) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export type ParamChangeResult = { ok: true; change: ParameterChange; event: SimEvent } | { ok: false; error: string };

export interface RunnerOptions {
  sessionId?: Id;
  libs?: Libraries;
  /** Recorded operator parameter changes to re-apply at their ticks (reproduction). */
  replayChanges?: ParameterChange[];
  operatorEvents?: SimEvent[];
  anomalyFlags?: AnomalyFlag[];
}

export class SessionRunner {
  readonly sessionId: Id;
  readonly scenario: Scenario;
  readonly seed: number;
  readonly libs: Libraries;
  engine: EngineState;
  frames: Frame[] = [];
  detections: Detection[] = [];
  detectionById = new Map<Id, Detection>();
  simEvents: SimEvent[] = [];
  operatorEvents: SimEvent[] = [];
  records: PdwRecord[] = [];
  recordById = new Map<Id, PdwRecord>();
  tracks = new Map<Id, TrackRecord>();
  paramChanges: ParameterChange[] = [];
  configHistory: { tick: number; config: RadarConfig }[] = [];
  anomalyFlags: AnomalyFlag[] = [];
  /** Incremented whenever any log changes. Used for memoisation. */
  version = 0;

  private pendingReplay: ParameterChange[];
  private opCounter = 0;
  private eventsCache: { version: number; events: SimEvent[] } | null = null;
  private eventById = new Map<Id, SimEvent>();

  constructor(scenario: Scenario, opts: RunnerOptions = {}) {
    this.scenario = scenario;
    this.seed = scenario.seed;
    this.sessionId = opts.sessionId ?? newSessionId(scenario.id, scenario.seed);
    this.libs = opts.libs ?? { targets: TARGET_PROFILES, emitters: EMITTER_PROFILES };
    const { state, events } = createEngine(scenario, this.sessionId, this.libs);
    this.engine = state;
    this.ingestEvents(events);
    this.frames.push(snapshotFrame(state));
    this.configHistory.push({ tick: 0, config: state.config });
    this.pendingReplay = [...(opts.replayChanges ?? [])].sort((a, b) => a.tick - b.tick);
    for (const ev of opts.operatorEvents ?? []) {
      this.operatorEvents.push(ev);
      this.eventById.set(ev.id, ev);
      const n = Number(ev.id.replace(/\D/g, ""));
      if (Number.isFinite(n)) this.opCounter = Math.max(this.opCounter, n);
    }
    this.anomalyFlags = [...(opts.anomalyFlags ?? [])];
    this.applyReplayChangesAt(0);
  }

  get headTick(): number {
    return this.engine.tick;
  }
  get durationTicks(): number {
    return this.engine.durationTicks;
  }
  get completed(): boolean {
    return this.engine.completed;
  }
  get config(): RadarConfig {
    return this.engine.config;
  }

  /** Advance the live head by up to `n` ticks. Returns the number of ticks processed. */
  advance(n = 1): number {
    let done = 0;
    for (let i = 0; i < n && !this.engine.completed; i++) {
      const out = stepEngine(this.engine);
      for (const d of out.detections) {
        this.detections.push(d);
        this.detectionById.set(d.id, d);
      }
      for (const r of out.records) {
        this.records.push(r);
        this.recordById.set(r.id, r);
      }
      for (const tr of out.newTracks) this.tracks.set(tr.id, tr);
      for (const pc of out.paramChanges) {
        this.paramChanges.push({
          id: `PCH-S${pad(this.paramChanges.length + 1, 3)}`,
          sessionId: this.sessionId,
          tick: this.engine.tick,
          t: this.engine.t,
          path: pc.path as ConfigPath,
          oldValue: pc.oldValue as ConfigValue,
          newValue: pc.newValue as ConfigValue,
          source: "scenario",
        });
      }
      if (out.paramChanges.length) this.configHistory.push({ tick: this.engine.tick, config: this.engine.config });
      this.ingestEvents(out.events);
      this.frames.push(snapshotFrame(this.engine));
      this.applyReplayChangesAt(this.engine.tick);
      done++;
    }
    if (done) this.version++;
    return done;
  }

  private ingestEvents(events: SimEvent[]) {
    for (const e of events) {
      this.simEvents.push(e);
      this.eventById.set(e.id, e);
    }
  }

  private applyReplayChangesAt(tick: number) {
    while (this.pendingReplay.length && this.pendingReplay[0].tick <= tick) {
      const ch = this.pendingReplay.shift()!;
      this.engine.config = setParam(this.engine.config, ch.path, ch.newValue);
      this.paramChanges.push({ ...ch, sessionId: this.sessionId });
      this.configHistory.push({ tick, config: this.engine.config });
    }
  }

  /** Apply an operator parameter change at the live head. */
  applyParamChange(path: ConfigPath, value: ConfigValue): ParamChangeResult {
    const err = validateParamValue(path, value);
    if (err) return { ok: false, error: err };
    if (this.engine.completed) return { ok: false, error: "The session has completed; reset or start a new session to change parameters." };
    const oldValue = getParam(this.engine.config, path);
    if (oldValue === value) return { ok: false, error: "Value is unchanged." };
    const next = setParam(this.engine.config, path, value);
    const blocking = validateConfig(next).filter((i) => i.severity === "error");
    if (blocking.length) return { ok: false, error: blocking[0].message };
    const summary = summarizeChange(this.engine.config, path, value, this.scenario.clutterPatches);
    this.engine.config = next;
    const tick = this.engine.tick;
    const operatorChanges = this.paramChanges.filter((p) => p.source === "operator").length;
    const change: ParameterChange = {
      id: `PCH-${pad(operatorChanges + 1, 4)}`,
      sessionId: this.sessionId,
      tick,
      t: tickToTime(tick),
      path,
      oldValue,
      newValue: value,
      source: "operator",
    };
    this.paramChanges.push(change);
    this.configHistory.push({ tick, config: next });
    const event = this.addOperatorEvent("PARAMETER_CHANGED", "notice", "config", `Operator changed ${summary.label} (${path}) from ${String(oldValue)} to ${String(value)}.`, {}, {
      parameterChangeId: change.id,
      path,
      oldValue,
      newValue: value,
      source: "operator",
      predictedEffects: summary.effects,
      qualitative: summary.qualitative,
    }, change.id);
    return { ok: true, change, event };
  }

  addOperatorEvent(
    type: EventType,
    severity: EventSeverity,
    category: EventCategory,
    message: string,
    refs: EventRefs,
    payload: Record<string, unknown>,
    correlationId: Id = "OPERATOR",
    tick = this.engine.tick,
  ): SimEvent {
    this.opCounter += 1;
    const ev: SimEvent = {
      id: `OPR-${pad(this.opCounter, 4)}`,
      sessionId: this.sessionId,
      tick,
      t: tickToTime(tick),
      type,
      severity,
      category,
      origin: "operator",
      correlationId,
      causedBy: null,
      refs,
      message,
      payload,
    };
    // Keep operator events sorted by tick (they may be added while viewing an earlier tick).
    const idx = upperBoundTick(this.operatorEvents, tick);
    this.operatorEvents.splice(idx, 0, ev);
    this.eventById.set(ev.id, ev);
    this.version++;
    return ev;
  }

  flagAnomaly(tick: number, objectId: Id | null, note: string): AnomalyFlag {
    const flag: AnomalyFlag = { id: `FLG-${pad(this.anomalyFlags.length + 1, 3)}`, tick, t: tickToTime(tick), objectId, note };
    this.anomalyFlags.push(flag);
    this.addOperatorEvent("ANOMALY_FLAGGED", "warning", "operator", `Operator flagged a suspected anomaly${objectId ? ` on ${objectId}` : ""} at ${flag.t.toFixed(1)} s: ${note || "(no note)"}`, objectId ? refsFor(objectId) : {}, {
      flagId: flag.id,
      objectId,
      note,
    }, flag.id, tick);
    return flag;
  }

  /** All events (simulation + operator) sorted by tick, simulation events first within a tick. */
  allEvents(): SimEvent[] {
    if (this.eventsCache && this.eventsCache.version === this.version) return this.eventsCache.events;
    const out: SimEvent[] = [];
    let i = 0;
    let j = 0;
    const a = this.simEvents;
    const b = this.operatorEvents;
    while (i < a.length || j < b.length) {
      if (j >= b.length || (i < a.length && a[i].tick <= b[j].tick)) out.push(a[i++]);
      else out.push(b[j++]);
    }
    this.eventsCache = { version: this.version, events: out };
    return out;
  }

  getEvent(id: Id): SimEvent | undefined {
    return this.eventById.get(id);
  }

  frameAt(tick: number): Frame {
    const t = Math.max(0, Math.min(tick, this.frames.length - 1));
    return this.frames[t];
  }

  configAt(tick: number): RadarConfig {
    let cfg = this.configHistory[0].config;
    for (const h of this.configHistory) {
      if (h.tick <= tick) cfg = h.config;
      else break;
    }
    return cfg;
  }

  detectionsUpTo(tick: number): Detection[] {
    return this.detections.slice(0, upperBoundTick(this.detections, tick));
  }

  detectionsBetween(fromTick: number, toTick: number): Detection[] {
    return this.detections.slice(lowerBoundTick(this.detections, fromTick), upperBoundTick(this.detections, toTick));
  }

  recordsBetween(fromTick: number, toTick: number): PdwRecord[] {
    return this.records.slice(lowerBoundTick(this.records, fromTick), upperBoundTick(this.records, toTick));
  }

  eventsUpTo(tick: number, includeHidden = false): SimEvent[] {
    const all = this.allEvents();
    const res = all.slice(0, upperBoundTick(all, tick));
    return includeHidden ? res : res.filter((e) => !e.hidden);
  }

  toSaved(name: string, viewTick: number, notes: string, completedObjectives: Id[]): SavedSession {
    const confirmed = [...this.tracks.values()].filter((t) => t.stateChanges.some((c) => c.to === "confirmed")).length;
    return {
      id: this.sessionId,
      name,
      scenarioId: this.scenario.id,
      scenarioSnapshot: this.scenario,
      seed: this.seed,
      paramChanges: this.paramChanges.filter((p) => p.source === "operator"),
      operatorEvents: this.operatorEvents,
      anomalyFlags: this.anomalyFlags,
      completedObjectives,
      headTick: this.headTick,
      viewTick,
      savedAt: new Date().toISOString(),
      notes,
      summary: { tracksConfirmed: confirmed, detections: this.detections.length, completed: this.completed },
      digest: sessionDigest(this),
    };
  }

  /** Rebuild a session deterministically from a saved record. */
  static fromSaved(saved: SavedSession, libs?: Libraries): SessionRunner {
    const runner = new SessionRunner(saved.scenarioSnapshot, {
      sessionId: saved.id,
      libs,
      replayChanges: saved.paramChanges,
      operatorEvents: saved.operatorEvents,
      anomalyFlags: saved.anomalyFlags,
    });
    runner.advance(saved.headTick);
    return runner;
  }
}

export function refsFor(objectId: Id): EventRefs {
  if (objectId.startsWith("TRK-")) return { trackIds: [objectId] };
  if (objectId.startsWith("DET-")) return { detectionIds: [objectId] };
  if (objectId.startsWith("TGT-")) return { targetIds: [objectId] };
  if (objectId.startsWith("PDW-")) return { recordIds: [objectId] };
  if (objectId.startsWith("EMT-")) return { emitterTrackIds: [objectId] };
  return {};
}

/** Simple digest for reproducibility checks: hash of detection/track/event IDs and values. */
export function sessionDigest(r: SessionRunner, uptoTick = r.headTick): string {
  let h = 0x811c9dc5;
  const mix = (s: string) => {
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
  };
  for (const d of r.detectionsUpTo(uptoTick)) mix(`${d.id}${d.rangeM}${d.bearingDeg}${d.associatedTrackId}`);
  for (const e of r.simEvents) if (e.tick <= uptoTick) mix(`${e.id}${e.type}`);
  for (const p of r.records) if (p.tick <= uptoTick) mix(`${p.id}${p.paDbm}`);
  return (h >>> 0).toString(16).padStart(8, "0");
}

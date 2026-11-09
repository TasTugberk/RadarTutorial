/**
 * Training objectives. Each objective is a predicate over operator actions recorded
 * in the UI and facts in the session logs. No objective is satisfied by time alone.
 */
import type { Id } from "@/lib/domain/types";
import { faultAffectedTracks } from "./metrics";
import type { SessionRunner } from "./session";

export type TrainingActionType =
  | "select-detection"
  | "select-track"
  | "select-record"
  | "select-emitter"
  | "open-event"
  | "layer-on"
  | "pause"
  | "view-page";

export interface TrainingAction {
  type: TrainingActionType;
  /** Free-form detail, e.g. track state, event type, layer name, detection truth source. */
  detail: string;
  objectId: Id | null;
  tick: number;
}

export interface ObjectiveContext {
  runner: SessionRunner;
  actions: TrainingAction[];
}

type Check = (ctx: ObjectiveContext) => boolean;

const has = (ctx: ObjectiveContext, type: TrainingActionType, pred: (a: TrainingAction) => boolean = () => true) =>
  ctx.actions.some((a) => a.type === type && pred(a));

const changedParam = (ctx: ObjectiveContext, ...paths: string[]) =>
  ctx.runner.paramChanges.some((p) => p.source === "operator" && paths.includes(p.path));

const countEvents = (ctx: ObjectiveContext, type: string) => ctx.runner.simEvents.filter((e) => e.type === type).length;

const firstJammingTick = (ctx: ObjectiveContext) => ctx.runner.simEvents.find((e) => e.type === "JAMMING_STARTED")?.tick ?? Infinity;

const eventTick = (ctx: ObjectiveContext, id: Id | null) => (id ? (ctx.runner.getEvent(id)?.tick ?? -1) : -1);

const confirmedTargets = (ctx: ObjectiveContext) => {
  const r = ctx.runner;
  const targets = new Set<string>();
  for (const tr of r.tracks.values()) {
    if (!tr.stateChanges.some((c) => c.to === "confirmed")) continue;
    const counts = new Map<string, number>();
    for (const id of tr.detectionIds) {
      const d = r.detectionById.get(id);
      if (d?.truth.source === "target") for (const t of d.truth.targetIds) counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    let best = "";
    let n = 0;
    for (const [k, v] of counts) if (v > n) [best, n] = [k, v];
    if (best && n >= tr.detectionIds.length / 2) targets.add(best);
  }
  return targets.size;
};

export const OBJECTIVE_CHECKS: Record<Id, Check> = {
  "SCN-01.o1": (c) => has(c, "select-detection"),
  "SCN-01.o2": (c) => has(c, "select-track", (a) => a.detail === "confirmed" || a.detail === "coasting"),
  "SCN-01.o3": (c) => has(c, "layer-on", (a) => a.detail === "truth"),
  "SCN-01.o4": (c) => has(c, "pause", (a) => a.detail === "with-confirmed"),

  "SCN-02.o1": (c) => confirmedTargets(c) >= 4,
  "SCN-02.o2": (c) => new Set(c.actions.filter((a) => a.type === "select-track").map((a) => a.objectId)).size >= 3,
  "SCN-02.o3": (c) => has(c, "select-record"),

  "SCN-03.o1": (c) => has(c, "open-event", (a) => a.detail === "ASSOCIATION_AMBIGUITY"),
  "SCN-03.o2": (c) => has(c, "select-track", (a) => a.tick >= 800),
  "SCN-03.o3": (c) => changedParam(c, "waveform.pulseWidthUs"),

  "SCN-04.o1": (c) => has(c, "select-detection", (a) => a.detail === "clutter"),
  "SCN-04.o2": (c) => countEvents(c, "TRACK_DROPPED") >= 5,
  "SCN-04.o3": (c) => changedParam(c, "environment.clutterAttenuationDb", "detection.pfaExponent"),

  "SCN-05.o1": (c) => has(c, "select-track", (a) => a.detail === "coasting"),
  "SCN-05.o2": (c) => has(c, "open-event", (a) => a.detail === "TRACK_LOST") || has(c, "select-track", (a) => a.detail === "lost"),
  "SCN-05.o3": (c) => changedParam(c, "tracking.coastLimitScans"),

  "SCN-06.o1": (c) => anomalyFlagCorrect(c.runner),
  "SCN-06.o2": (c) => has(c, "select-track", (a) => a.detail !== "tentative"),
  "SCN-06.o3": (c) => has(c, "layer-on", (a) => a.detail === "truth"),

  // The jamming layer is on by default, so opening a strobe event is the observable act.
  "SCN-07.o1": (c) => has(c, "open-event", (a) => a.detail === "JAM_STROBE"),
  "SCN-07.o2": (c) =>
    has(c, "open-event", (a) => a.detail === "TRACK_LOST" && eventTick(c, a.objectId) >= firstJammingTick(c)) ||
    has(c, "select-track", (a) => a.detail === "lost" && a.tick >= firstJammingTick(c)),
  "SCN-07.o3": (c) => has(c, "open-event", (a) => a.detail === "BURN_THROUGH"),
  "SCN-07.o4": (c) => changedParam(c, "ep.frequencyAgility", "ep.agileBandMHz", "ep.sidelobeLevelDb"),

  "SCN-08.o1": (c) => has(c, "select-emitter", (a) => a.detail !== "" && a.detail !== "unknown"),
  "SCN-08.o2": (c) => has(c, "select-emitter", (a) => a.detail === "unknown") || has(c, "open-event", (a) => a.detail === "EMITTER_UNKNOWN"),
  "SCN-08.o3": (c) => {
    const byIdentity = new Map<string, Set<string>>();
    for (const a of c.actions) {
      if (a.type !== "select-emitter" || !a.objectId || a.detail === "" || a.detail === "unknown") continue;
      byIdentity.set(a.detail, (byIdentity.get(a.detail) ?? new Set()).add(a.objectId));
    }
    return [...byIdentity.values()].some((ids) => ids.size >= 2);
  },
  "SCN-08.o4": (c) => has(c, "select-record", (a) => a.detail === "agile"),
};

/** Generic objective used by custom scenarios built in the Scenario Laboratory. */
export const CUSTOM_OBJECTIVE_ID = "custom.run";

export function checkObjective(id: Id, ctx: ObjectiveContext): boolean {
  if (id === CUSTOM_OBJECTIVE_ID) return ctx.runner.completed;
  const fn = OBJECTIVE_CHECKS[id];
  return fn ? fn(ctx) : false;
}

export const ANOMALY_TOLERANCE_S = 10;

export function anomalyFlagCorrect(r: SessionRunner): boolean {
  if (!r.scenario.faults.length) return false;
  const affected = faultAffectedTracks(r);
  const affectedDets = new Set(r.detections.filter((d) => d.truth.faultIds.length).map((d) => d.id));
  return r.anomalyFlags.some((f) => {
    const timeOk = r.scenario.faults.some((fl) => Math.abs(f.t - fl.startS) <= ANOMALY_TOLERANCE_S);
    const objOk = f.objectId != null && (affected.has(f.objectId) || affectedDets.has(f.objectId));
    return timeOk || objOk;
  });
}

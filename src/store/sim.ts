"use client";
/**
 * Session store. The SessionRunner (single source of truth for session data) lives in a
 * module-level variable; this store holds the view cursor, playback state, selection and
 * training actions, and a revision counter that components use to re-read runner data.
 */
import { create } from "zustand";
import type { ConfigPath, ConfigValue, Id, SavedSession, Scenario, Selection } from "@/lib/domain/types";
import { TICK_S, tickToTime } from "@/lib/domain/units";
import { type ChangeSummary, summarizeChange } from "@/lib/sim/config";
import { EMITTER_PROFILES, TARGET_PROFILES } from "@/lib/sim/library";
import { computeMetrics, evaluateExpected } from "@/lib/sim/metrics";
import { CUSTOM_OBJECTIVE_ID, type TrainingAction, checkObjective } from "@/lib/sim/objectives";
import { BUILTIN_SCENARIOS } from "@/lib/sim/scenarios";
import { SessionRunner } from "@/lib/sim/session";
import { getLocale, messages, msg } from "@/i18n";
import { localizeScenario } from "@/i18n/content/scenarios";
import { valueLabel } from "@/i18n/content/values";
import { usePrefs } from "./prefs";
import { toast } from "./toast";
import { useUi } from "./ui";

/** User-visible toast, error and recent-item text. Stored event messages stay English (record data). */
const M = messages({
  en: {
    rebuildFailed: (id: string, err: string) => `Could not rebuild session ${id}: ${err}`,
    complete: "Session complete. Seek back to replay, or reset to run again.",
    reset: (id: string, seed: number) => `Scenario ${id} reset (seed ${seed}). Dependent state, selection and objectives were cleared.`,
    track: (id: string, state: string) => `Track ${id} (${state})`,
    detection: (id: string) => `Detection ${id}`,
    event: (id: string, type: string) => `Event ${id} ${type}`,
    record: (id: string) => `PDW record ${id}`,
    emitter: (id: string, identity: string) => `Emitter track ${id} (${identity})`,
    unidentified: "unidentified",
    target: (id: string) => `Target ${id} (truth)`,
    noSession: "No active session.",
    notLive: "Parameters can only be changed at the live head. Jump to live first.",
    flagged: (t: string, objectId: string | null) => `Anomaly flagged at T+${t} s${objectId ? ` on ${objectId}` : ""}. Correctness is revealed in the debrief.`,
    saved: (name: string, id: string) => `Saved session "${name}" (${id}).`,
    objective: (text: string) => `Objective completed: ${text}`,
    runToEnd: "Run the scenario to completion.",
    debrief: (id: string) => `Scenario ${id} complete — the Mission Debrief is available.`,
  },
  tr: {
    rebuildFailed: (id: string, err: string) => `Oturum yeniden kurulamadı (${id}): ${err}`,
    complete: "Oturum tamamlandı. Kaydı yeniden oynatmak için geri sarın, baştan çalıştırmak için sıfırlayın.",
    reset: (id: string, seed: number) => `${id} senaryosu sıfırlandı (tohum: ${seed}). Oturuma bağlı durum, seçim ve görevler temizlendi.`,
    track: (id: string, state: string) => `İz ${id} (${state})`,
    detection: (id: string) => `Tespit ${id}`,
    event: (id: string, type: string) => `Olay ${id} ${type}`,
    record: (id: string) => `DTK kaydı ${id}`,
    emitter: (id: string, identity: string) => `Yayıcı izi ${id} (${identity})`,
    unidentified: "tanımlanmadı",
    target: (id: string) => `Hedef ${id} (gerçek durum)`,
    noSession: "Etkin oturum yok.",
    notLive: "Parametreler yalnızca canlı uçta değiştirilebilir. Önce canlıya geçin.",
    flagged: (t: string, objectId: string | null) => `Anomali işaretlendi: T+${t} s${objectId ? `, ${objectId}` : ""}. İşaretin doğru olup olmadığı görev değerlendirmesinde açıklanır.`,
    saved: (name: string, id: string) => `Oturum kaydedildi: "${name}" (${id}).`,
    objective: (text: string) => `Görev tamamlandı: ${text}`,
    runToEnd: "Senaryoyu sonuna kadar çalıştırın.",
    debrief: (id: string) => `${id} senaryosu tamamlandı — Görev Değerlendirmesi hazır.`,
  },
});

let runner: SessionRunner | null = null;
let autosaveSuspended = false;

export function getRunner(): SessionRunner | null {
  return runner;
}

/** Mutable, non-reactive runtime values read by the animation loop (sweep interpolation). */
export const runtime = { frac: 0 };

export const SPEEDS = [0.5, 1, 2, 4, 8, 16];

export type PlayMode = "live" | "replay";

interface SimState {
  sessionId: Id | null;
  rev: number;
  viewTick: number;
  playing: boolean;
  speed: number;
  selection: Selection | null;
  hover: Selection | null;
  /** Most recent track selected (directly or via a detection); used by views that follow a track. */
  focusTrackId: Id | null;
  revealed: boolean;
  actions: TrainingAction[];
  completedObjectives: Id[];
  lastChange: (ChangeSummary & { tick: number; changeId: Id }) | null;
  loadScenario: (scn: Scenario, opts?: { autoplay?: boolean }) => void;
  loadSaved: (saved: SavedSession) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  setSpeed: (s: number) => void;
  step: (ticks: number) => void;
  seek: (tick: number) => void;
  goLive: () => void;
  reset: () => void;
  select: (sel: Selection | null) => void;
  setHover: (sel: Selection | null) => void;
  applyParam: (path: ConfigPath, value: ConfigValue) => { ok: boolean; error?: string };
  recordAction: (a: Omit<TrainingAction, "tick">) => void;
  flagAnomaly: (objectId: Id | null, note: string) => void;
  reveal: () => void;
  saveCurrent: (name: string, notes: string) => SavedSession | null;
  evaluate: () => void;
  onTicksAdvanced: () => void;
}

function libs() {
  const p = usePrefs.getState();
  return { targets: [...TARGET_PROFILES, ...p.customTargets], emitters: [...EMITTER_PROFILES, ...p.customEmitters] };
}

export function allScenarios(): Scenario[] {
  return [...BUILTIN_SCENARIOS, ...usePrefs.getState().customScenarios];
}

function autosave(viewTick: number, completedObjectives: Id[]) {
  if (!runner || autosaveSuspended) return;
  usePrefs.getState().setLastSession(runner.toSaved(`Autosave — ${runner.scenario.name}`, viewTick, "", completedObjectives));
}

function objectiveIds(scn: Scenario): Id[] {
  return scn.objectives.length ? scn.objectives.map((o) => o.id) : [CUSTOM_OBJECTIVE_ID];
}

export const useSim = create<SimState>()((set, get) => ({
  sessionId: null,
  rev: 0,
  viewTick: 0,
  playing: false,
  speed: 1,
  selection: null,
  hover: null,
  focusTrackId: null,
  revealed: false,
  actions: [],
  completedObjectives: [],
  lastChange: null,

  loadScenario: (scn, opts) => {
    runner = new SessionRunner(scn, { libs: libs() });
    // Every run starts with the sensor's view: simulation truth is something the learner turns on.
    useUi.getState().setLayer("truth", false);
    set({
      sessionId: runner.sessionId,
      rev: runner.version,
      viewTick: 0,
      playing: !!opts?.autoplay,
      speed: useUi.getState().playSpeed,
      selection: null,
      hover: null,
      focusTrackId: null,
      revealed: false,
      actions: [],
      completedObjectives: [],
      lastChange: null,
    });
    autosave(0, []);
  },

  loadSaved: (saved) => {
    try {
      runner = SessionRunner.fromSaved(saved, libs());
    } catch (e) {
      toast("error", msg(M).rebuildFailed(saved.id, (e as Error).message));
      return;
    }
    set({
      sessionId: runner.sessionId,
      rev: runner.version,
      viewTick: Math.min(saved.viewTick, runner.headTick),
      playing: false,
      speed: useUi.getState().playSpeed,
      selection: null,
      hover: null,
      focusTrackId: null,
      revealed: runner.completed,
      actions: [],
      completedObjectives: saved.completedObjectives,
      lastChange: null,
    });
  },

  play: () => {
    if (!runner) return;
    if (runner.completed && get().viewTick >= runner.headTick) {
      toast("info", msg(M).complete);
      return;
    }
    if (!get().playing && get().viewTick > 0) {
      runner.addOperatorEvent("SESSION_RESUMED", "info", "operator", `Operator resumed playback at ${get().speed}× in ${get().viewTick < runner.headTick ? "replay" : "live"} mode.`, {}, { speed: get().speed }, "OPERATOR", get().viewTick);
    }
    set({ playing: true, rev: runner.version });
  },

  pause: () => {
    if (!runner || !get().playing) return;
    const { viewTick } = get();
    runner.addOperatorEvent("SESSION_PAUSED", "info", "operator", `Operator paused at T+${tickToTime(viewTick).toFixed(1)} s.`, {}, {}, "OPERATOR", viewTick);
    const hasConfirmed = runner.frameAt(viewTick).tracks.some((t) => t.state === "confirmed");
    set({ playing: false, rev: runner.version });
    get().recordAction({ type: "pause", detail: hasConfirmed ? "with-confirmed" : "plain", objectId: null });
    autosave(viewTick, get().completedObjectives);
  },

  togglePlay: () => (get().playing ? get().pause() : get().play()),

  setSpeed: (s) => {
    set({ speed: s });
    useUi.getState().set({ playSpeed: s });
  },

  step: (ticks) => {
    if (!runner) return;
    const { viewTick } = get();
    let target = viewTick + ticks;
    if (target < 0) target = 0;
    if (target > runner.headTick) {
      runner.advance(target - runner.headTick);
      target = Math.min(target, runner.headTick);
    }
    set({ viewTick: target, playing: false, rev: runner.version });
    get().onTicksAdvanced();
  },

  seek: (tick) => {
    if (!runner) return;
    const t = Math.max(0, Math.min(Math.round(tick), runner.headTick));
    set({ viewTick: t, rev: runner.version });
  },

  goLive: () => {
    if (!runner) return;
    set({ viewTick: runner.headTick, rev: runner.version });
  },

  reset: () => {
    if (!runner) return;
    const scn = runner.scenario;
    get().loadScenario(scn);
    toast("info", msg(M).reset(scn.id, scn.seed));
  },

  select: (sel) => {
    set({ selection: sel });
    if (!sel || !runner) return;
    const r = runner;
    const { viewTick } = get();
    const m = msg(M);
    let detail = "";
    let label = sel.id;
    if (sel.kind === "track") {
      const snap = r.frameAt(viewTick).tracks.find((t) => t.id === sel.id);
      const rec = r.tracks.get(sel.id);
      detail = snap?.state ?? rec?.stateChanges.filter((c) => c.tick <= viewTick).at(-1)?.to ?? "unknown";
      set({ focusTrackId: sel.id });
      get().recordAction({ type: "select-track", detail, objectId: sel.id });
      label = m.track(sel.id, valueLabel("trackState", detail, getLocale()));
    } else if (sel.kind === "detection") {
      const d = r.detectionById.get(sel.id);
      detail = d?.truth.source ?? "";
      if (d?.associatedTrackId) set({ focusTrackId: d.associatedTrackId });
      get().recordAction({ type: "select-detection", detail, objectId: sel.id });
      label = m.detection(sel.id);
    } else if (sel.kind === "event") {
      const e = r.getEvent(sel.id);
      detail = e?.type ?? "";
      get().recordAction({ type: "open-event", detail, objectId: sel.id });
      label = m.event(sel.id, detail);
    } else if (sel.kind === "record") {
      // Training detail: whether the record came from a frequency-agile emitter (truth).
      const rec = r.recordById.get(sel.id);
      const em = rec ? r.libs.emitters.find((e) => e.id === rec.truth.emitterId) : undefined;
      get().recordAction({ type: "select-record", detail: em && em.rfSetMHz.length > 1 ? "agile" : "", objectId: sel.id });
      label = m.record(sel.id);
    } else if (sel.kind === "emitter") {
      const em = r.frameAt(viewTick).esTracks.find((t) => t.id === sel.id);
      detail = em?.identity ?? "";
      get().recordAction({ type: "select-emitter", detail, objectId: sel.id });
      label = m.emitter(sel.id, detail || m.unidentified);
    } else if (sel.kind === "target") {
      label = m.target(sel.id);
    }
    usePrefs.getState().addRecent({
      kind: sel.kind,
      id: sel.id,
      sessionId: r.sessionId,
      scenarioId: r.scenario.id,
      label,
      tick: viewTick,
      at: new Date().toISOString(),
    });
  },

  setHover: (sel) => set({ hover: sel }),

  applyParam: (path, value) => {
    if (!runner) return { ok: false, error: msg(M).noSession };
    if (get().viewTick < runner.headTick) {
      return { ok: false, error: msg(M).notLive };
    }
    const before = runner.config;
    const res = runner.applyParamChange(path, value);
    if (!res.ok) return { ok: false, error: res.error };
    const summary = summarizeChange(before, path, value, runner.scenario.clutterPatches);
    set({ rev: runner.version, lastChange: { ...summary, tick: res.change.tick, changeId: res.change.id } });
    get().evaluate();
    return { ok: true };
  },

  recordAction: (a) => {
    set((s) => ({ actions: [...s.actions, { ...a, tick: s.viewTick }] }));
    get().evaluate();
  },

  flagAnomaly: (objectId, note) => {
    if (!runner) return;
    runner.flagAnomaly(get().viewTick, objectId, note);
    set({ rev: runner.version });
    toast("success", msg(M).flagged(tickToTime(get().viewTick).toFixed(1), objectId));
    get().evaluate();
  },

  reveal: () => {
    if (!runner) return;
    if (!get().revealed) {
      runner.addOperatorEvent("SCENARIO_NOTE", "notice", "training", "Operator revealed injected faults and hidden events.", {}, {}, "OPERATOR");
    }
    set({ revealed: true, rev: runner.version });
  },

  saveCurrent: (name, notes) => {
    if (!runner) return null;
    const saved = runner.toSaved(name, get().viewTick, notes, get().completedObjectives);
    usePrefs.getState().saveSession(saved);
    toast("success", msg(M).saved(name, saved.id));
    return saved;
  },

  evaluate: () => {
    if (!runner) return;
    const r = runner;
    const ids = objectiveIds(r.scenario);
    const done = new Set(get().completedObjectives);
    const ctx = { runner: r, actions: get().actions };
    const newly: Id[] = [];
    for (const id of ids) {
      if (!done.has(id) && checkObjective(id, ctx)) newly.push(id);
    }
    if (!newly.length) return;
    const shown = localizeScenario(r.scenario, getLocale());
    for (const id of newly) {
      const text = r.scenario.objectives.find((o) => o.id === id)?.text ?? "Run the scenario to completion.";
      r.addOperatorEvent("OBJECTIVE_COMPLETED", "notice", "training", `Objective completed: ${text}`, {}, { objectiveId: id }, "TRAINING", get().viewTick);
      usePrefs.getState().markObjective(id);
      toast("success", msg(M).objective(shown.objectives.find((o) => o.id === id)?.text ?? msg(M).runToEnd));
    }
    const completed = [...done, ...newly];
    set({ completedObjectives: completed, rev: r.version });
    // Keep resumable progress in step with what the learner has just achieved.
    autosave(get().viewTick, completed);
  },

  onTicksAdvanced: () => {
    if (!runner) return;
    const r = runner;
    if (r.completed && get().viewTick >= r.headTick) {
      const wasPlaying = get().playing;
      set({ playing: false, revealed: true });
      get().evaluate();
      if (wasPlaying || !usePrefs.getState().results.some((x) => x.sessionId === r.sessionId)) recordResult();
    }
  },
}));

function recordResult() {
  if (!runner) return;
  const r = runner;
  const st = useSim.getState();
  const m = computeMetrics(r);
  const required = r.scenario.objectives.filter((o) => !o.optional);
  const ids = required.length ? required.map((o) => o.id) : [CUSTOM_OBJECTIVE_ID];
  const met = ids.filter((id) => st.completedObjectives.includes(id)).length;
  const expected = r.scenario.expected.map((e) => evaluateExpected(e, m));
  usePrefs.getState().addResult({
    id: `RES-${r.sessionId}`,
    scenarioId: r.scenario.id,
    scenarioName: r.scenario.name,
    sessionId: r.sessionId,
    completedAt: new Date().toISOString(),
    durationS: r.headTick * TICK_S,
    objectivesMet: met,
    objectivesTotal: ids.length,
    expectedMet: expected.filter((e) => e.met).length,
    expectedTotal: expected.length,
    summary: {
      confirmedTrueTracks: m.confirmedTrueTracks,
      falseConfirmedTracks: m.falseConfirmedTracks,
      falseDetections: m.falseDetections,
      idSwaps: m.idSwaps,
    },
    conceptsPracticed: r.scenario.concepts,
  });
  autosave(st.viewTick, st.completedObjectives);
  toast("info", msg(M).debrief(r.scenario.id));
}

/** Stop autosaving (used while clearing all local data before a reload). */
export function suspendAutosave() {
  autosaveSuspended = true;
}

export function saveOnUnload() {
  if (autosaveSuspended) return;
  const st = useSim.getState();
  autosave(st.viewTick, st.completedObjectives);
}

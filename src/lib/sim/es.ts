/**
 * Electronic Support (ES) processing: turns the stream of PDW-style records into emitter
 * tracks and identifies them against the ES library.
 *
 *   1. Sorting (deinterleaving) — each pulse joins the emitter track whose angle of arrival
 *      and pulse width it matches; otherwise it starts a new one. RF is not used for sorting,
 *      so a frequency-hopping emitter stays one track. A new track is reported only when its
 *      pulses arrive densely (a real emitter), not from scattered outlier pulses.
 *   2. Characterisation — RF channels, pulse width and PRI pattern (stable, staggered, jittered)
 *      from the pulses of each track. PRI comes from the time between consecutive pulses.
 *   3. Identification — the measured parameters are scored against every catalogued library
 *      emitter. A good enough match gives an identity; otherwise the emitter is "unknown".
 *
 * This is a deliberately simple, illustrative chain. Real ES sorting uses TOA-difference
 * histograms, clustering over many parameters and much larger libraries.
 */
import type { EmitterCandidate, EmitterProfile, EmitterTrackSnapshot, Id, PdwRecord, PriType } from "@/lib/domain/types";
import { deltaDeg, normDeg } from "@/lib/domain/units";

export const ES_MIN_PULSES_REPORT = 6;
/** A candidate track must collect ES_MIN_PULSES_REPORT pulses within this window to be reported. */
const ES_REPORT_WINDOW_S = 1;
export const ES_MIN_PULSES_IDENTIFY = 12;
export const ES_LOST_AFTER_S = 15;
export const ES_IDENTIFY_SCORE = 0.75;
const ES_REMOVE_AFTER_LOST_S = 5;
const ES_PW_TOLERANCE = 0.15;
const ES_RF_TOLERANCE_MHZ = 10;
const ES_PRI_MAX_US = 5000;
const ES_HISTORY = 80;

export interface EsTrackRuntime {
  id: Id;
  state: "active" | "lost";
  reported: boolean;
  aoaDeg: number;
  pwUs: number;
  rfs: number[];
  diffsUs: number[];
  lastToaS: number;
  recentToaS: number[];
  pulses: number;
  firstTick: number;
  lastTick: number;
  lastT: number;
  lostAtT: number | null;
  identity: Id | "unknown" | null;
  confidence: number;
  candidates: EmitterCandidate[];
  lastEvalTick: number;
  truthEmitters: Record<Id, number>;
  truthTargets: Set<Id>;
}

export interface EsState {
  tracks: EsTrackRuntime[];
  counter: number;
}

export type EsEvent =
  | { type: "EMITTER_DETECTED"; track: EsTrackRuntime; recordId: Id }
  | { type: "EMITTER_IDENTIFIED"; track: EsTrackRuntime; previous: Id | "unknown" | null }
  | { type: "EMITTER_UNKNOWN"; track: EsTrackRuntime; previous: Id | "unknown" | null }
  | { type: "EMITTER_LOST"; track: EsTrackRuntime };

export function createEsState(): EsState {
  return { tracks: [], counter: 0 };
}

const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / Math.max(v.length, 1);

/** Group values that lie within `relTol` of the running group mean. Input need not be sorted. */
function groupValues(values: number[], relTol: number): number[][] {
  const groups: number[][] = [];
  for (const v of [...values].sort((a, b) => a - b)) {
    const g = groups.at(-1);
    if (g && Math.abs(v - mean(g)) <= relTol * mean(g)) g.push(v);
    else groups.push([v]);
  }
  return groups;
}

/** Distinct RF channels: frequencies more than 5 MHz apart. */
export function rfChannels(rfs: number[]): number[] {
  const out: number[][] = [];
  for (const f of [...rfs].sort((a, b) => a - b)) {
    const g = out.at(-1);
    if (g && f - mean(g) <= 5) g.push(f);
    else out.push([f]);
  }
  return out.map(mean);
}

export function analysePri(diffsUs: number[]): { priUs: number[]; priType: PriType } {
  if (diffsUs.length < 3) return { priUs: [], priType: "unknown" };
  const groups = groupValues(diffsUs, 0.03).filter((g) => g.length >= 2 || g.length / diffsUs.length >= 0.15);
  if (!groups.length) return { priUs: [], priType: "unknown" };
  const relStd = (g: number[]) => {
    const m = mean(g);
    return Math.sqrt(mean(g.map((x) => (x - m) ** 2))) / m;
  };
  if (groups.length >= 2 && groups.every((g) => relStd(g) < 0.005)) {
    return { priUs: groups.map((g) => +mean(g).toFixed(1)), priType: "staggered" };
  }
  const m = mean(diffsUs);
  const all = Math.sqrt(mean(diffsUs.map((x) => (x - m) ** 2))) / m;
  return { priUs: [+m.toFixed(1)], priType: all > 0.015 ? "jittered" : "stable" };
}

/** Score one library emitter against a track's measured parameters (0–1 per parameter). */
export function scoreCandidate(em: EmitterProfile, t: { rfs: number[]; pwUs: number; priUs: number[] }): EmitterCandidate {
  const rfMatch = t.rfs.length ? t.rfs.filter((f) => em.rfSetMHz.some((c) => Math.abs(f - c) <= ES_RF_TOLERANCE_MHZ)).length / t.rfs.length : 0;
  const pwRel = Math.abs(t.pwUs - em.pulseWidthUs) / em.pulseWidthUs;
  const pwMatch = pwRel <= 0.1 ? 1 : Math.max(0, 1 - (pwRel - 0.1) / 0.2);
  const priTol = Math.max(0.03, 3 * em.priJitter);
  const priMatch = t.priUs.length
    ? t.priUs.filter((p) => em.priSequenceUs.some((c) => Math.abs(p - c) / c <= priTol)).length / t.priUs.length
    : 0.5;
  const score = 0.4 * rfMatch + 0.3 * pwMatch + 0.3 * priMatch;
  return { emitterId: em.id, score: +score.toFixed(3), rfMatch: +rfMatch.toFixed(2), pwMatch: +pwMatch.toFixed(2), priMatch: +priMatch.toFixed(2) };
}

function identify(tk: EsTrackRuntime, library: EmitterProfile[]) {
  const pri = analysePri(tk.diffsUs);
  const cands = library
    .filter((e) => e.esCatalogued !== false)
    .map((e) => scoreCandidate(e, { rfs: tk.rfs, pwUs: tk.pwUs, priUs: pri.priUs }))
    .sort((a, b) => b.score - a.score);
  tk.candidates = cands.slice(0, 3);
  const best = cands[0];
  if (best && best.score >= ES_IDENTIFY_SCORE) {
    tk.identity = best.emitterId;
    tk.confidence = best.score;
  } else {
    tk.identity = "unknown";
    tk.confidence = best ? +(1 - best.score).toFixed(3) : 1;
  }
}

/** Process one tick of PDW-style records. Returns ES events in a deterministic order. */
export function stepEs(es: EsState, records: PdwRecord[], tick: number, t: number, aoaSigmaDeg: number, library: EmitterProfile[]): EsEvent[] {
  const events: EsEvent[] = [];
  const aoaGate = Math.max(4 * aoaSigmaDeg, 4);
  const sorted = [...records].sort((a, b) => a.toaS - b.toaS || a.id.localeCompare(b.id));
  for (const rec of sorted) {
    let best: EsTrackRuntime | null = null;
    let bestD = Infinity;
    // Established (reported) tracks get first claim on a pulse; candidates only take the rest.
    const reportedFirst = [...es.tracks].sort((a, b) => Number(b.reported) - Number(a.reported));
    for (const tk of reportedFirst) {
      if (best && best.reported && !tk.reported) break;
      if (tk.state !== "active") continue;
      const dA = Math.abs(deltaDeg(rec.aoaDeg, tk.aoaDeg));
      const dP = Math.abs(rec.pwUs - tk.pwUs) / tk.pwUs;
      if (dA > aoaGate || dP > ES_PW_TOLERANCE) continue;
      const d = dA / aoaGate + dP / ES_PW_TOLERANCE;
      if (d < bestD) [best, bestD] = [tk, d];
    }
    if (!best) {
      es.counter += 1;
      best = {
        id: `EMT-${String(es.counter).padStart(3, "0")}`,
        state: "active",
        reported: false,
        aoaDeg: rec.aoaDeg,
        pwUs: rec.pwUs,
        rfs: [],
        diffsUs: [],
        lastToaS: -1,
        recentToaS: [],
        pulses: 0,
        firstTick: tick,
        lastTick: tick,
        lastT: t,
        lostAtT: null,
        identity: null,
        confidence: 0,
        candidates: [],
        lastEvalTick: -999,
        truthEmitters: {},
        truthTargets: new Set(),
      };
      es.tracks.push(best);
    } else {
      // Exponential averages keep the estimate stable while following slow AOA drift.
      best.aoaDeg = normDeg(best.aoaDeg + 0.15 * deltaDeg(rec.aoaDeg, best.aoaDeg));
      best.pwUs += 0.15 * (rec.pwUs - best.pwUs);
    }
    const diffUs = (rec.toaS - best.lastToaS) * 1e6;
    if (best.lastToaS >= 0 && diffUs > 20 && diffUs < ES_PRI_MAX_US) {
      best.diffsUs.push(+diffUs.toFixed(1));
      if (best.diffsUs.length > 40) best.diffsUs.shift();
    }
    best.lastToaS = rec.toaS;
    best.recentToaS.push(rec.toaS);
    while (best.recentToaS.length && rec.toaS - best.recentToaS[0] > ES_REPORT_WINDOW_S) best.recentToaS.shift();
    best.rfs.push(rec.rfMHz);
    if (best.rfs.length > ES_HISTORY) best.rfs.shift();
    best.pulses += 1;
    best.lastTick = tick;
    best.lastT = t;
    best.truthEmitters[rec.truth.emitterId] = (best.truthEmitters[rec.truth.emitterId] ?? 0) + 1;
    best.truthTargets.add(rec.truth.targetId);
    if (!best.reported && best.recentToaS.length >= ES_MIN_PULSES_REPORT) {
      best.reported = true;
      events.push({ type: "EMITTER_DETECTED", track: best, recordId: rec.id });
    }
  }

  for (const tk of es.tracks) {
    if (tk.state === "active" && tk.reported && tk.pulses >= ES_MIN_PULSES_IDENTIFY && tick - tk.lastEvalTick >= 10) {
      tk.lastEvalTick = tick;
      const previous = tk.identity;
      identify(tk, library);
      if (tk.identity !== previous) {
        events.push(tk.identity === "unknown" ? { type: "EMITTER_UNKNOWN", track: tk, previous } : { type: "EMITTER_IDENTIFIED", track: tk, previous });
      }
    }
    if (tk.state === "active" && t - tk.lastT >= ES_LOST_AFTER_S) {
      tk.state = "lost";
      tk.lostAtT = t;
      if (tk.reported) events.push({ type: "EMITTER_LOST", track: tk });
    }
  }
  // Unreported tracks that never gathered enough pulses were sorting noise; forget them.
  es.tracks = es.tracks.filter(
    (tk) => !(tk.state === "lost" && (!tk.reported || t - (tk.lostAtT ?? t) >= ES_REMOVE_AFTER_LOST_S)) && !(!tk.reported && t - tk.lastT > 8),
  );
  return events;
}

export function esSnapshot(tk: EsTrackRuntime): EmitterTrackSnapshot {
  const channels = rfChannels(tk.rfs);
  const pri = analysePri(tk.diffsUs);
  return {
    id: tk.id,
    state: tk.state,
    aoaDeg: +tk.aoaDeg.toFixed(2),
    rfMeanMHz: +mean(tk.rfs).toFixed(1),
    rfMinMHz: +Math.min(...tk.rfs).toFixed(1),
    rfMaxMHz: +Math.max(...tk.rfs).toFixed(1),
    rfChannels: channels.length,
    pwUs: +tk.pwUs.toFixed(3),
    priUs: pri.priUs,
    priType: pri.priType,
    pulses: tk.pulses,
    firstTick: tk.firstTick,
    lastTick: tk.lastTick,
    identity: tk.identity,
    confidence: tk.confidence,
    candidates: tk.candidates,
    truth: { emitters: { ...tk.truthEmitters }, targetIds: [...tk.truthTargets].sort() },
  };
}

/** Majority truth emitter of an emitter track (training only). */
export function majorityEmitter(s: Pick<EmitterTrackSnapshot, "truth">): Id | null {
  let best: Id | null = null;
  let n = 0;
  for (const [k, v] of Object.entries(s.truth.emitters)) if (v > n) [best, n] = [k, v];
  return best;
}

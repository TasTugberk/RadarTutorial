/**
 * Debrief metrics. Every metric is computed from logged session data (frames,
 * detections, track records). Truth-based metrics use simulation truth that is not
 * available to the processing chain itself; they exist for training feedback only.
 */
import type { Detection, ExpectedOutcome, Id, RadarConfig, TrackRecord } from "@/lib/domain/types";
import { deltaDeg, inArc, inSector } from "@/lib/domain/units";
import type { Frame } from "./engine";
import { findTargetProfile } from "./library";
import { expectedSnrDb, jammerJnrDb, pdSwerling1, pfa, sinrDb, sumJnrDb } from "./model";
import type { SessionRunner } from "./session";

export interface TrackTruth {
  trackId: Id;
  /** Majority truth label: a target ID, "clutter" or "noise". */
  label: string;
  purity: number;
  detections: number;
  confirmed: boolean;
  confirmedTick: number | null;
  endState: string;
}

export interface TargetMetrics {
  targetId: Id;
  label: string;
  opportunities: number;
  detections: number;
  observedPd: number | null;
  modelPd: number | null;
  confirmedTracks: Id[];
  timeToConfirmS: number | null;
  coverage: number | null;
}

export interface DebriefMetrics {
  uptoTick: number;
  detections: number;
  targetDetections: number;
  clutterDetections: number;
  noiseDetections: number;
  falseDetections: number;
  initiatingDetections: number;
  tracksCreated: number;
  confirmedTracks: number;
  confirmedTrueTracks: number;
  falseConfirmedTracks: number;
  droppedTentativeTracks: number;
  lostTracks: number;
  coastingEvents: number;
  idSwaps: number;
  fragmentation: number;
  ambiguityEvents: number;
  mergedDetections: number;
  foldedDetections: number;
  faultAffectedDetections: number;
  pdwRecords: number;
  jamStrobes: number;
  burnThroughEvents: number;
  emitterTracks: number;
  emittersIdentified: number;
  unknownEmitters: number;
  wrongIdentifications: number;
  meanTimeToConfirmS: number | null;
  rmsPositionErrorM: number | null;
  perTarget: TargetMetrics[];
  trackTruth: TrackTruth[];
}

export const METRIC_DOCS: Record<string, { label: string; how: string }> = {
  detections: { label: "Detections", how: "Count of all detection records produced up to the debrief tick." },
  targetDetections: { label: "Target detections", how: "Detections whose simulation-truth source is a target (including merged returns)." },
  falseDetections: { label: "False detections", how: "Detections whose truth source is clutter or thermal noise." },
  initiatingDetections: { label: "Initiating detections", how: "Detections that no existing track gated, so they started a new tentative track." },
  confirmedTrueTracks: { label: "Targets with a confirmed track", how: "Distinct targets that are the majority truth label of at least one track that reached 'confirmed'." },
  falseConfirmedTracks: { label: "False confirmed tracks", how: "Confirmed tracks whose majority truth label is clutter or noise." },
  droppedTentativeTracks: { label: "Dropped tentative tracks", how: "Tracks that failed the M-of-N confirmation rule and were dropped." },
  lostTracks: { label: "Lost tracks", how: "Confirmed tracks that exceeded the coast limit without an update." },
  coastingEvents: { label: "Coasting transitions", how: "Number of confirmed → coasting state transitions (missed expected updates)." },
  idSwaps: { label: "Track ID swaps", how: "For each confirmed track, the number of times consecutive single-target detections change truth target after confirmation." },
  fragmentation: { label: "Track fragmentation", how: "Sum over targets of (confirmed tracks on the target − 1). A value of 0 means each target was held by one track." },
  faultAffectedDetections: { label: "Fault-affected detections", how: "Detections whose measurement was modified by an injected fault (truth only)." },
  meanTimeToConfirmS: { label: "Mean time to confirm", how: "Mean, over targets, of the time from the first beam opportunity on the target to the first confirmation of a track labelled with it." },
  rmsPositionErrorM: { label: "RMS position error", how: "Root-mean-square distance between confirmed-track estimates and the true target position, over all updates of tracks labelled with a target." },
  observedPd: { label: "Observed Pd", how: "Target detections ÷ beam opportunities (ticks where the beam swept a target that was in coverage and unmasked)." },
  modelPd: { label: "Model Pd", how: "Mean Swerling-1 Pd predicted by the detection model at each opportunity, for comparison with observed Pd." },
  jamStrobes: { label: "Jamming strobes", how: "JAM_STROBE events: times a jammer's noise became visible as a strobe on the radar display." },
  burnThroughEvents: { label: "Burn-through events", how: "BURN_THROUGH events: a jamming platform's echo was detected despite its jamming (throttled to one per 10 scans per jammer)." },
  emitterTracks: { label: "Emitter tracks", how: "EMITTER_DETECTED events: emitter tracks that the ES sorting formed from enough pulses." },
  emittersIdentified: { label: "Identified emitters", how: "Emitter tracks whose latest identification result is a library emitter." },
  unknownEmitters: { label: "Unknown emitters", how: "Emitter tracks whose latest identification result is 'unknown' (no library entry matched)." },
  wrongIdentifications: { label: "Wrong identifications", how: "Identified emitter tracks whose identity differs from the emitter that sent most of their pulses (truth)." },
  coverage: { label: "Track coverage", how: "Fraction of in-coverage time during which a confirmed or coasting track labelled with the target existed." },
};

function truthLabel(d: Detection): string[] {
  if (d.truth.source === "target") return d.truth.targetIds;
  return [d.truth.source];
}

export function trackTruthOf(tr: TrackRecord, detById: Map<Id, Detection>): TrackTruth {
  const counts = new Map<string, number>();
  for (const id of tr.detectionIds) {
    const d = detById.get(id);
    if (!d) continue;
    for (const l of truthLabel(d)) counts.set(l, (counts.get(l) ?? 0) + 1);
  }
  let label = "noise";
  let best = 0;
  for (const [k, v] of [...counts.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (v > best) {
      best = v;
      label = k;
    }
  }
  const confirmedChange = tr.stateChanges.find((c) => c.to === "confirmed");
  return {
    trackId: tr.id,
    label,
    purity: tr.detectionIds.length ? best / tr.detectionIds.length : 0,
    detections: tr.detectionIds.length,
    confirmed: !!confirmedChange,
    confirmedTick: confirmedChange?.tick ?? null,
    endState: tr.stateChanges[tr.stateChanges.length - 1]?.to ?? "tentative",
  };
}

/** Model Pd of a target at a frame, including noise jamming active at that time. */
function modelPdAt(r: SessionRunner, f: Frame, cfg: RadarConfig, rangeM: number, bearingDeg: number, rcs: number): number {
  const jnrs: number[] = [];
  for (const jam of r.scenario.jammers ?? []) {
    if (f.t < jam.startS || (jam.endS != null && f.t >= jam.endS)) continue;
    const pl = f.targets.find((x) => x.id === jam.platformId && x.active);
    if (!pl) continue;
    jnrs.push(jammerJnrDb(cfg, jam, pl.rangeM, deltaDeg(bearingDeg, pl.bearingDeg)));
  }
  return pdSwerling1(sinrDb(expectedSnrDb(cfg, rangeM, rcs), sumJnrDb(jnrs)), pfa(cfg));
}

export function computeMetrics(r: SessionRunner, uptoTick = r.headTick): DebriefMetrics {
  const dets = r.detectionsUpTo(uptoTick);
  const detById = r.detectionById;
  const tracks = [...r.tracks.values()]
    .filter((t) => t.createdTick <= uptoTick)
    .map((t) => ({
      ...t,
      detectionIds: t.detectionIds.filter((id) => (detById.get(id)?.tick ?? Infinity) <= uptoTick),
      stateChanges: t.stateChanges.filter((c) => c.tick <= uptoTick),
      history: t.history.filter((h) => h.tick <= uptoTick),
    }));
  const truths = tracks.map((t) => trackTruthOf(t, detById));
  const truthById = new Map(truths.map((t) => [t.trackId, t]));
  const events = r.eventsUpTo(uptoTick, true);

  const isTargetLabel = (l: string) => l !== "clutter" && l !== "noise";
  const confirmed = truths.filter((t) => t.confirmed);

  // ID swaps: post-confirmation changes in single-target truth.
  let idSwaps = 0;
  for (const t of tracks) {
    const tt = truthById.get(t.id)!;
    if (!tt.confirmed) continue;
    let prev: string | null = null;
    for (const id of t.detectionIds) {
      const d = detById.get(id);
      if (!d || d.tick < (tt.confirmedTick ?? 0)) continue;
      if (d.truth.source !== "target" || d.truth.targetIds.length !== 1) continue;
      const cur = d.truth.targetIds[0];
      if (prev && cur !== prev) idSwaps++;
      prev = cur;
    }
  }

  // Per-target metrics from frames.
  const perTarget: TargetMetrics[] = r.scenario.targets.map((spec) => {
    const profile = findTargetProfile(spec.profileId, r.libs.targets);
    const rcs = (profile?.rcsM2 ?? 1) * spec.rcsScale;
    let opportunities = 0;
    let pdSum = 0;
    let firstOpp: number | null = null;
    let coveredTicks = 0;
    let coverTicks = 0;
    const labelTracks = new Set(truths.filter((t) => t.label === spec.id).map((t) => t.trackId));
    const end = Math.min(uptoTick, r.frames.length - 1);
    for (let k = 1; k <= end; k++) {
      const f = r.frames[k];
      const tg = f.targets.find((x) => x.id === spec.id);
      if (!tg || !tg.active) continue;
      const cfg = r.configAt(k);
      const inCoverage =
        tg.rangeM <= cfg.scan.instrumentedRangeM &&
        tg.rangeM > 200 &&
        !r.scenario.masks.some((m) => tg.rangeM >= m.rangeMinM && tg.rangeM <= m.rangeMaxM && inArc(tg.bearingDeg, m.bearingMinDeg, m.bearingMaxDeg));
      if (!inCoverage) continue;
      coverTicks++;
      if (f.tracks.some((tk) => labelTracks.has(tk.id) && (tk.state === "confirmed" || tk.state === "coasting"))) coveredTicks++;
      if (inSector(tg.bearingDeg, f.prevSweepDeg, f.sweepDeg)) {
        opportunities++;
        pdSum += modelPdAt(r, f, cfg, tg.rangeM, tg.bearingDeg, rcs);
        if (firstOpp == null) firstOpp = k;
      }
    }
    const nDet = dets.filter((d) => d.truth.source === "target" && d.truth.targetIds.includes(spec.id)).length;
    const confirmedTracks = confirmed.filter((t) => t.label === spec.id);
    const firstConfirm = confirmedTracks.reduce<number | null>((m, t) => (t.confirmedTick != null && (m == null || t.confirmedTick < m) ? t.confirmedTick : m), null);
    return {
      targetId: spec.id,
      label: spec.label,
      opportunities,
      detections: nDet,
      observedPd: opportunities ? Math.min(1, nDet / opportunities) : null,
      modelPd: opportunities ? pdSum / opportunities : null,
      confirmedTracks: confirmedTracks.map((t) => t.trackId),
      timeToConfirmS: firstConfirm != null && firstOpp != null ? Math.max(0, (firstConfirm - firstOpp) * 0.1) : null,
      coverage: coverTicks ? coveredTicks / coverTicks : null,
    };
  });

  // RMS position error over updates of target-labelled confirmed tracks.
  let se = 0;
  let n = 0;
  for (const t of tracks) {
    const tt = truthById.get(t.id)!;
    if (!tt.confirmed || !isTargetLabel(tt.label)) continue;
    for (const h of t.history) {
      if (h.kind !== "update" || h.state !== "confirmed") continue;
      const tg = r.frames[h.tick]?.targets.find((x) => x.id === tt.label);
      if (!tg) continue;
      se += (h.x - tg.x) ** 2 + (h.y - tg.y) ** 2;
      n++;
    }
  }

  const ttc = perTarget.map((p) => p.timeToConfirmS).filter((v): v is number => v != null);
  const countType = (type: string) => events.filter((e) => e.type === type).length;

  // Latest identification result per emitter track.
  const lastId = new Map<Id, { identity: string; truth: string | null }>();
  for (const e of events) {
    if (e.type !== "EMITTER_IDENTIFIED" && e.type !== "EMITTER_UNKNOWN") continue;
    const id = e.refs.emitterTrackIds?.[0];
    if (!id) continue;
    const truth = ((e.payload.truth as { emitterId?: string } | undefined)?.emitterId ?? null) as string | null;
    lastId.set(id, { identity: e.type === "EMITTER_UNKNOWN" ? "unknown" : String(e.payload.identity), truth });
  }
  const idResults = [...lastId.values()];

  return {
    uptoTick,
    detections: dets.length,
    targetDetections: dets.filter((d) => d.truth.source === "target").length,
    clutterDetections: dets.filter((d) => d.truth.source === "clutter").length,
    noiseDetections: dets.filter((d) => d.truth.source === "noise").length,
    falseDetections: dets.filter((d) => d.truth.source !== "target").length,
    initiatingDetections: dets.filter((d) => d.association === "initiated").length,
    tracksCreated: tracks.length,
    confirmedTracks: confirmed.length,
    confirmedTrueTracks: new Set(confirmed.filter((t) => isTargetLabel(t.label)).map((t) => t.label)).size,
    falseConfirmedTracks: confirmed.filter((t) => !isTargetLabel(t.label)).length,
    droppedTentativeTracks: tracks.filter((t) => t.stateChanges.some((c) => c.to === "dropped")).length,
    lostTracks: tracks.filter((t) => t.stateChanges.some((c) => c.to === "lost")).length,
    coastingEvents: tracks.reduce((s, t) => s + t.stateChanges.filter((c) => c.to === "coasting").length, 0),
    idSwaps,
    fragmentation: perTarget.reduce((s, p) => s + Math.max(0, p.confirmedTracks.length - 1), 0),
    ambiguityEvents: countType("ASSOCIATION_AMBIGUITY"),
    mergedDetections: dets.filter((d) => d.truth.merged).length,
    foldedDetections: dets.filter((d) => d.truth.rangeFolded).length,
    faultAffectedDetections: dets.filter((d) => d.truth.faultIds.length > 0).length,
    pdwRecords: r.records.filter((p) => p.tick <= uptoTick).length,
    jamStrobes: countType("JAM_STROBE"),
    burnThroughEvents: countType("BURN_THROUGH"),
    emitterTracks: countType("EMITTER_DETECTED"),
    emittersIdentified: idResults.filter((x) => x.identity !== "unknown").length,
    unknownEmitters: idResults.filter((x) => x.identity === "unknown").length,
    wrongIdentifications: idResults.filter((x) => x.identity !== "unknown" && x.truth != null && x.identity !== x.truth).length,
    meanTimeToConfirmS: ttc.length ? ttc.reduce((a, b) => a + b, 0) / ttc.length : null,
    rmsPositionErrorM: n ? Math.sqrt(se / n) : null,
    perTarget,
    trackTruth: truths,
  };
}

export function evaluateExpected(exp: ExpectedOutcome, m: DebriefMetrics): { observed: number | null; met: boolean } {
  const observed = (m as unknown as Record<string, unknown>)[exp.metric];
  if (typeof observed !== "number") return { observed: null, met: false };
  const met = exp.comparator === ">=" ? observed >= exp.value : exp.comparator === "<=" ? observed <= exp.value : observed === exp.value;
  return { observed, met };
}

/** Track IDs that received at least one fault-affected detection (truth). */
export function faultAffectedTracks(r: SessionRunner): Set<Id> {
  const out = new Set<Id>();
  for (const d of r.detections) if (d.truth.faultIds.length && d.associatedTrackId) out.add(d.associatedTrackId);
  return out;
}

"use client";
import { CheckCircle2, Circle, Eye, Play, XCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { EventDetail } from "@/components/inspector/Inspector";
import { ObjLink } from "@/components/inspector/common";
import { NoSession } from "@/components/shell/NoSession";
import { DataTable } from "@/components/ui/DataTable";
import { Badge, Button, Callout, EmptyState, PageHeader, Panel, cx } from "@/components/ui/primitives";
import { QuizPanel } from "@/components/learn/QuizPanel";
import { messages, useMessages } from "@/i18n";
import { useEventMessage } from "@/i18n/content/events";
import { useGlossary } from "@/i18n/content/glossary";
import { useMetricDocs } from "@/i18n/content/metrics";
import { useLocalizedScenario } from "@/i18n/content/scenarios";
import type { SimEvent } from "@/lib/domain/types";
import { fmtPct, fmtSimTime, tickToTime } from "@/lib/domain/units";
import { type DebriefMetrics, type TargetMetrics, computeMetrics, evaluateExpected, faultAffectedTracks } from "@/lib/sim/metrics";
import { ANOMALY_TOLERANCE_S, CUSTOM_OBJECTIVE_ID } from "@/lib/sim/objectives";
import { useRunner } from "@/store/hooks";
import { useSim } from "@/store/sim";

const M = messages({
  en: {
    title: "Mission Debrief",
    description: (id: string) => `Review of ${id}. Every metric is calculated from this session's logged data; truth-based metrics use simulation truth that the processing chain never sees.`,
    what: "the debrief",
    reveal: "Reveal injected fault",
    replayStart: "Replay from start",
    inProgressTitle: "Session still in progress",
    inProgress: (at: string, of: string) => `Metrics are computed up to the recorded head (${at} of ${of}) and refresh as the simulation advances. Final results are recorded when the scenario completes.`,
    goal: "Scenario goal & completion",
    completedBadge: "scenario completed",
    inProgressBadge: "in progress",
    requiredBadge: (n: number, t: number) => `${n}/${t} required objectives`,
    seed: (s: number) => `seed ${s}`,
    customObjective: "Run the scenario to completion.",
    met: "met",
    notMet: "not met",
    optional: "(optional)",
    expectedTitle: "Expected vs observed",
    colExpected: "Expected behaviour (default parameters)",
    colMetric: "Metric",
    colExpectedVal: "Expected",
    colObserved: "Observed",
    colResult: "Result",
    matches: "matches",
    differs: "differs",
    noExpected: "No explicit expected results",
    noExpectedBody: "This scenario defines no expected outcomes. Use the metrics below.",
    operatorChanges: (n: number) => `Operator parameter changes were applied during this session (${n}). Expected results assume default parameters, so differences may be caused by your changes.`,
    understanding: "Check your understanding",
    timeline: "Timeline",
    timelineSub: "Key events and configuration changes. Select a marker to inspect it or replay from that point.",
    replayFrom: (t: string) => `Replay from ${t}`,
    replayNote: "Seeks to 3 s before the event, starts playback in replay mode, and opens the Live Radar.",
    detMetrics: "Detection metrics",
    clutterNoise: "Clutter / noise detections",
    clutterNoiseHow: "False detections split by truth source.",
    mergedFolded: "Merged / range-folded detections",
    mergedFoldedHow: "Detections flagged in truth as unresolved merges or range-folded echoes.",
    trkMetrics: "Tracking metrics",
    createdConfirmed: "Tracks created / confirmed",
    createdConfirmedHow: "Every initiation creates a new track ID; confirmed = reached the confirmed state at least once.",
    ewMetrics: "Electronic warfare metrics",
    perTarget: "Per-target results (truth comparison)",
    perTargetLabel: "Per-target metrics",
    colTarget: "Target",
    colOpp: "Beam opportunities",
    colDet: "Detections",
    colObsPd: "Observed Pd",
    colModelPd: "Model Pd",
    colConfirmed: "Confirmed tracks",
    none: "none",
    colTtc: "Time to confirm",
    colCoverage: "Track coverage",
    pdNote: (n: number) => `Observed Pd is a sample estimate from ${n} opportunities. Small differences from model Pd are expected from randomness and from beam-edge effects. Model Pd includes the effect of any active jamming.`,
    falseOutput: "False and unassociated output",
    falseTracks: (n: number) => `Confirmed tracks whose majority truth source is clutter or noise (${n}):`,
    noneDot: "None.",
    neverHeld: "Targets never held by a confirmed track:",
    initiatingNote: "Every detection in this model either updates a track or starts a new tentative one; “initiating detections” are those that matched no existing gate.",
    suggested: "Suggested concepts to revisit",
    noSuggestions: "No specific concepts flagged by the metrics of this session.",
    faultTitle: "Injected fault",
    revealed: "Revealed",
    hidden: "Hidden until revealed",
    faultHeading: (id: string, kind: string, from: string) => `${id} · ${kind} from ${from}`,
    affected: (n: number) => ` · affected detections: ${n}`,
    affectedTracks: "Affected tracks (truth):",
    yourFlags: "Your anomaly flags",
    timeOk: (s: number) => `time within ±${s} s`,
    timeOff: "time off",
    affectedObj: "affected object",
    unaffectedObj: "unaffected object",
    noObj: "no object",
    noFlags: "No anomaly flagged in this session.",
    faultHint: "This scenario contains an injected fault. Flag what you think is wrong from the inspector, then reveal it here to check your investigation.",
    colValue: "Value",
    colHow: "How it is calculated",
    laneTracker: "Tracker",
    laneDetection: "Detection",
    laneEw: "Jamming & ES",
    laneTruth: "Truth / scenario",
    laneOp: "Config & operator",
    markerAt: (type: string, t: string) => `${type} at ${t}`,
    timelineNote: (n: number) => `${n} key events. Shaded area = recorded portion. Markers show event type and time on hover; full opacity = notice or higher severity.`,
    rSwaps: (n: number) => `${n} track ID swap(s): review nearest-neighbour association.`,
    rAmb: (n: number) => `${n} association ambiguity event(s).`,
    rFalse: (n: number) => `${n} false track(s) were confirmed: review the M-of-N confirmation rule.`,
    rMoreFalse: "There were more false detections than target detections.",
    rLost: (n: number) => `${n} track(s) lost after coasting.`,
    rMerged: (n: number) => `${n} merged detection(s) from unresolved targets.`,
    rFolded: (n: number) => `${n} range-folded detection(s).`,
    rPd: "At least one target had an observed Pd below 60 %.",
    rFault: "Injected measurement faults show up as innovation jumps.",
    rJam: (n: number) => `${n} jamming strobe(s): jamming raised the noise the echoes had to exceed.`,
    rBurn: "A jamming platform was detected once it came close enough: burn-through.",
    rUnknown: (n: number) => `${n} emitter(s) matched no library entry.`,
    rUnmet: "Related to an objective you did not complete.",
  },
  tr: {
    title: "Görev Değerlendirmesi",
    description: (id: string) => `${id} oturumunun değerlendirmesi. Tüm metrikler bu oturumda kaydedilen veriden hesaplanır. Gerçek duruma dayanan metrikler, işleme zincirinin hiç görmediği simülasyon gerçeğini kullanır.`,
    what: "görev değerlendirmesi",
    reveal: "Enjekte edilen hatayı göster",
    replayStart: "Baştan yeniden oynat",
    inProgressTitle: "Oturum henüz bitmedi",
    inProgress: (at: string, of: string) => `Metrikler kaydın ulaştığı ana kadar hesaplanır (${at} / ${of}) ve simülasyon ilerledikçe güncellenir. Kesin sonuçlar senaryo tamamlanınca kaydedilir.`,
    goal: "Senaryo amacı ve tamamlanma durumu",
    completedBadge: "senaryo tamamlandı",
    inProgressBadge: "sürüyor",
    requiredBadge: (n: number, t: number) => `zorunlu görev ${n}/${t}`,
    seed: (s: number) => `tohum ${s}`,
    customObjective: "Senaryoyu sonuna kadar çalıştırın.",
    met: "tamamlandı",
    notMet: "tamamlanmadı",
    optional: "(isteğe bağlı)",
    expectedTitle: "Beklenen ve gözlenen",
    colExpected: "Beklenen davranış (varsayılan parametrelerle)",
    colMetric: "Metrik",
    colExpectedVal: "Beklenen",
    colObserved: "Gözlenen",
    colResult: "Sonuç",
    matches: "uyumlu",
    differs: "farklı",
    noExpected: "Tanımlı beklenen sonuç yok",
    noExpectedBody: "Senaryoda beklenen sonuç tanımlanmamış. Aşağıdaki metrikleri inceleyin.",
    operatorChanges: (n: number) => `Oturum sırasında operatör parametrelerde ${n} değişiklik yaptı. Beklenen sonuçlar varsayılan parametrelere göre verildiğinden farklar sizin değişikliklerinizden kaynaklanıyor olabilir.`,
    understanding: "Bilgi kontrolü",
    timeline: "Zaman çizelgesi",
    timelineSub: "Önemli olaylar ve yapılandırma değişiklikleri. İşaretçiyi seçerek olayı inceleyebilir ya da o andan itibaren yeniden oynatabilirsiniz.",
    replayFrom: (t: string) => `${t} anından yeniden oynat`,
    replayNote: "Olaydan 3 s öncesine gider, yeniden oynatma kipinde oynatmayı başlatır ve Canlı Radar sayfasını açar.",
    detMetrics: "Tespit metrikleri",
    clutterNoise: "Kargaşa / gürültü tespitleri",
    clutterNoiseHow: "Yanlış tespitlerin gerçek kaynağa göre dağılımı.",
    mergedFolded: "Birleşik / menzili katlanmış tespitler",
    mergedFoldedHow: "Gerçek durumda ayrıştırılamayan birleşik yankı ya da menzili katlanmış yankı olarak işaretlenen tespitler.",
    trkMetrics: "İz takibi metrikleri",
    createdConfirmed: "Oluşturulan / onaylanan izler",
    createdConfirmedHow: "Her iz başlatmada yeni bir iz kimliği üretilir. Onaylanan sayısı, en az bir kez onaylı duruma geçmiş izleri gösterir.",
    ewMetrics: "Elektronik harp metrikleri",
    perTarget: "Hedef bazında sonuçlar (gerçek durumla karşılaştırma)",
    perTargetLabel: "Hedef bazında metrikler",
    colTarget: "Hedef",
    colOpp: "Hüzme fırsatı",
    colDet: "Tespit",
    colObsPd: "Gözlenen Pd",
    colModelPd: "Model Pd",
    colConfirmed: "Onaylı izler",
    none: "yok",
    colTtc: "Onay süresi",
    colCoverage: "İz kapsaması",
    pdNote: (n: number) => `Gözlenen Pd, toplam ${n} fırsattan çıkarılmış bir örneklem kestirimidir. Rastlantısallık ve hüzme kenarı etkileri yüzünden model Pd ile arasında küçük farklar olması beklenir. Etkin karıştırma varsa model Pd onun etkisini de içerir.`,
    falseOutput: "Yanlış ve ilişkilendirilmemiş çıktılar",
    falseTracks: (n: number) => `Gerçek kaynağı çoğunlukla kargaşa ya da gürültü olan onaylı izler (${n}):`,
    noneDot: "Yok.",
    neverHeld: "Hiçbir onaylı izin izlemediği hedefler:",
    initiatingNote: "Modelde her tespit ya mevcut bir izi günceller ya da yeni bir geçici iz başlatır. “İz başlatan tespitler”, mevcut hiçbir izin ilişkilendirme kapısına girmeyen tespitlerdir.",
    suggested: "Tekrar çalışmanız önerilen kavramlar",
    noSuggestions: "Oturum metrikleri tekrar çalışılması gereken belirli bir kavrama işaret etmiyor.",
    faultTitle: "Enjekte edilen hata",
    revealed: "Açıklandı",
    hidden: "Açıklanana kadar gizli",
    faultHeading: (id: string, kind: string, from: string) => `${id} · ${kind} · başlangıç: ${from}`,
    affected: (n: number) => ` · etkilenen tespit sayısı: ${n}`,
    affectedTracks: "Etkilenen izler (gerçek durum):",
    yourFlags: "İşaretlediğiniz anomaliler",
    timeOk: (s: number) => `zaman uyumlu (±${s} s)`,
    timeOff: "zaman uyumsuz",
    affectedObj: "etkilenen nesne",
    unaffectedObj: "etkilenmeyen nesne",
    noObj: "nesne belirtilmemiş",
    noFlags: "Oturumda anomali işaretlenmedi.",
    faultHint: "Senaryoda enjekte edilmiş bir hata var. Hatalı olduğunu düşündüğünüz yeri denetçide işaretleyin, ardından hatayı burada açarak incelemenizin doğru olup olmadığını görün.",
    colValue: "Değer",
    colHow: "Hesaplama yöntemi",
    laneTracker: "İz takipçisi",
    laneDetection: "Tespit",
    laneEw: "Karıştırma ve ED",
    laneTruth: "Gerçek / senaryo",
    laneOp: "Yapılandırma / operatör",
    markerAt: (type: string, t: string) => `${t} anında ${type} olayı`,
    timelineNote: (n: number) => `Önemli olay sayısı: ${n}. Gölgeli alan kaydedilmiş bölümü gösterir. İşaretçinin üzerine geldiğinizde olay türü ve zamanı görünür; tam opak işaretçiler bildirim ve daha yüksek önem düzeyindeki olaylardır.`,
    rSwaps: (n: number) => `İz kimliği ${n} kez değişti: en yakın komşu ilişkilendirmesini gözden geçirin.`,
    rAmb: (n: number) => `${n} kez ilişkilendirme belirsizliği oluştu.`,
    rFalse: (n: number) => `${n} yanlış iz onaylandı: N taramada M onay kuralını gözden geçirin.`,
    rMoreFalse: "Yanlış tespitlerin sayısı hedef tespitlerini geçti.",
    rLost: (n: number) => `${n} iz, kör takipte kaldıktan sonra kaybedildi.`,
    rMerged: (n: number) => `Ayrıştırılamayan hedefler ${n} birleşik tespit üretti.`,
    rFolded: (n: number) => `${n} tespitte menzil katlanması oluştu.`,
    rPd: "En az bir hedefte gözlenen Pd %60'ın altında kaldı.",
    rFault: "Enjekte edilen ölçüm hataları, yenilikte (ölçüm artığında) ani sıçrama olarak görülür.",
    rJam: (n: number) => `${n} karıştırma strobu: karıştırma, yankıların aşması gereken gürültü düzeyini yükseltti.`,
    rBurn: "Karıştırma yapan platform yeterince yaklaşınca tespit edildi (burn-through).",
    rUnknown: (n: number) => `${n} yayıcı hiçbir kütüphane kaydıyla eşleşmedi.`,
    rUnmet: "Tamamlamadığınız bir görevle ilgili.",
  },
});

type Msg = (typeof M)["en"];

const KEY_TYPES = new Set([
  "TRACK_CONFIRMED",
  "TRACK_LOST",
  "ASSOCIATION_AMBIGUITY",
  "UNRESOLVED_TARGETS",
  "RANGE_FOLDED",
  "PARAMETER_CHANGED",
  "CLUTTER_PATCH_CHANGED",
  "FAULT_ACTIVE",
  "ANOMALY_FLAGGED",
  "OBJECTIVE_COMPLETED",
  "TARGET_ENTERED",
  "TARGET_EXITED",
  "DETECTION_CAP_REACHED",
  "JAMMING_STARTED",
  "JAM_STROBE",
  "BURN_THROUGH",
  "EMITTER_IDENTIFIED",
  "EMITTER_UNKNOWN",
]);

const CAT_COLOR: Record<string, string> = {
  tracker: "var(--chart-1)",
  detection: "var(--chart-5)",
  config: "var(--color-select)",
  fault: "var(--color-err)",
  operator: "var(--color-fg)",
  training: "var(--chart-4)",
  truth: "var(--chart-3)",
  scenario: "var(--color-muted)",
  session: "var(--color-muted)",
  jamming: "var(--color-err)",
  es: "var(--scope-es)",
};

function suggestConcepts(m: DebriefMetrics, unmetConcepts: string[], t: Msg, known: (id: string) => boolean): { id: string; reason: string }[] {
  const out: { id: string; reason: string }[] = [];
  if (m.idSwaps > 0) out.push({ id: "association", reason: t.rSwaps(m.idSwaps) });
  if (m.ambiguityEvents > 0) out.push({ id: "ambiguity", reason: t.rAmb(m.ambiguityEvents) });
  if (m.falseConfirmedTracks > 0) out.push({ id: "m-of-n", reason: t.rFalse(m.falseConfirmedTracks) });
  if (m.falseDetections > m.targetDetections) out.push({ id: "false-alarm", reason: t.rMoreFalse });
  if (m.lostTracks > 0) out.push({ id: "coasting", reason: t.rLost(m.lostTracks) });
  if (m.mergedDetections > 0) out.push({ id: "range-resolution", reason: t.rMerged(m.mergedDetections) });
  if (m.foldedDetections > 0) out.push({ id: "unambiguous-range", reason: t.rFolded(m.foldedDetections) });
  if (m.perTarget.some((p) => p.observedPd != null && p.observedPd < 0.6)) out.push({ id: "pd", reason: t.rPd });
  if (m.faultAffectedDetections > 0) out.push({ id: "innovation", reason: t.rFault });
  if (m.jamStrobes > 0) out.push({ id: "noise-jamming", reason: t.rJam(m.jamStrobes) });
  if (m.burnThroughEvents > 0) out.push({ id: "burn-through", reason: t.rBurn });
  if (m.unknownEmitters > 0) out.push({ id: "emitter-identification", reason: t.rUnknown(m.unknownEmitters) });
  for (const c of unmetConcepts) if (known(c) && !out.some((o) => o.id === c)) out.push({ id: c, reason: t.rUnmet });
  return out.slice(0, 8);
}

export default function DebriefPage() {
  const t = useMessages(M);
  const docs = useMetricDocs();
  const { byId: glossary } = useGlossary();
  const { runner, rev } = useRunner();
  const scenario = useLocalizedScenario(runner?.scenario ?? null);
  const message = useEventMessage(runner?.scenario);
  const router = useRouter();
  const revealed = useSim((s) => s.revealed);
  const done = useSim((s) => s.completedObjectives);
  const reveal = useSim((s) => s.reveal);
  const [selEvent, setSelEvent] = useState<SimEvent | null>(null);
  const head = runner?.headTick ?? 0;
  const bucket = runner?.completed ? -1 : Math.floor(head / 20);

  const metrics = useMemo(() => (runner ? computeMetrics(runner) : null), [runner, bucket, runner?.sessionId]); // eslint-disable-line react-hooks/exhaustive-deps
  const keyEvents = useMemo(() => (runner ? runner.eventsUpTo(head, revealed).filter((e) => KEY_TYPES.has(e.type)) : []), [runner, head, revealed, rev]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!runner || !metrics)
    return (
      <div>
        <PageHeader title={t.title} />
        <div className="p-6">
          <NoSession what={t.what} />
        </div>
      </div>
    );

  const s = scenario ?? runner.scenario;
  const objectives = s.objectives.length ? s.objectives : [{ id: CUSTOM_OBJECTIVE_ID, text: t.customObjective, hint: "", optional: false }];
  const required = objectives.filter((o) => !o.optional);
  const met = required.filter((o) => done.includes(o.id)).length;
  const unmetConcepts = required.filter((o) => !done.includes(o.id)).length ? runner.scenario.concepts.map((c) => c.replace(/ /g, "-")) : [];
  const suggestions = suggestConcepts(metrics, unmetConcepts, t, (id) => glossary.has(id));
  const affected = faultAffectedTracks(runner);

  const replayFrom = (tick: number) => {
    const st = useSim.getState();
    st.pause();
    st.seek(Math.max(0, tick - 30));
    st.play();
    router.push("/simulate/live");
  };

  return (
    <div>
      <PageHeader
        title={t.title}
        description={t.description(runner.sessionId)}
        actions={
          <>
            {s.faults.length > 0 && !revealed && (
              <Button icon={Eye} onClick={reveal}>
                {t.reveal}
              </Button>
            )}
            <Button icon={Play} onClick={() => replayFrom(0)}>
              {t.replayStart}
            </Button>
          </>
        }
      />
      <div className="space-y-4 p-5">
        {!runner.completed && (
          <Callout tone="warn" title={t.inProgressTitle}>
            {t.inProgress(fmtSimTime(tickToTime(head)), fmtSimTime(s.durationS))}
          </Callout>
        )}
        <div className="grid gap-4 xl:grid-cols-3">
          <Panel title={t.goal} className="xl:col-span-1">
            <p className="text-sm">
              <span className="font-mono text-faint">{s.id}</span> {s.name}
            </p>
            <p className="mt-1 text-xs text-muted">{s.purpose}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Badge tone={runner.completed ? "accent" : "warn"}>{runner.completed ? t.completedBadge : t.inProgressBadge}</Badge>
              <Badge tone={met === required.length ? "ok" : "warn"}>
                {t.requiredBadge(met, required.length)}
              </Badge>
              <Badge>{t.seed(s.seed)}</Badge>
            </div>
            <ul className="mt-3 space-y-1.5 text-xs">
              {objectives.map((o) => {
                const ok = done.includes(o.id);
                return (
                  <li key={o.id} className="flex gap-2">
                    {ok ? <CheckCircle2 size={14} className="mt-px shrink-0 text-ok" aria-label={t.met} /> : <Circle size={14} className="mt-px shrink-0 text-faint" aria-label={t.notMet} />}
                    <span className={ok ? "" : "text-muted"}>
                      {o.text} {o.optional && <span className="text-faint">{t.optional}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title={t.expectedTitle} className="xl:col-span-2" bodyClassName="p-0">
            {s.expected.length ? (
              <table className="w-full text-xs">
                <thead className="bg-raised text-left text-muted">
                  <tr>
                    <th className="px-3 py-1.5 font-medium">{t.colExpected}</th>
                    <th className="px-3 py-1.5 font-medium">{t.colMetric}</th>
                    <th className="px-3 py-1.5 text-right font-medium">{t.colExpectedVal}</th>
                    <th className="px-3 py-1.5 text-right font-medium">{t.colObserved}</th>
                    <th className="px-3 py-1.5 font-medium">{t.colResult}</th>
                  </tr>
                </thead>
                <tbody>
                  {s.expected.map((e) => {
                    const r = evaluateExpected(e, metrics);
                    return (
                      <tr key={e.id} className="border-t border-line/60">
                        <td className="px-3 py-1.5">{e.description}</td>
                        <td className="px-3 py-1.5 text-2xs text-muted" title={e.metric}>
                          {docs[e.metric]?.label ?? e.metric}
                        </td>
                        <td className="px-3 py-1.5 text-right font-mono">
                          {e.comparator} {e.value}
                        </td>
                        <td className="px-3 py-1.5 text-right font-mono">{r.observed ?? "—"}</td>
                        <td className="px-3 py-1.5">
                          {r.met ? (
                            <Badge tone="ok">
                              <CheckCircle2 size={11} aria-hidden /> {t.matches}
                            </Badge>
                          ) : (
                            <Badge tone="warn">
                              <XCircle size={11} aria-hidden /> {t.differs}
                            </Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <EmptyState title={t.noExpected}>{t.noExpectedBody}</EmptyState>
            )}
            {runner.paramChanges.some((p) => p.source === "operator") && (
              <p className="border-t border-line px-3 py-2 text-2xs text-warn">
                {t.operatorChanges(runner.paramChanges.filter((p) => p.source === "operator").length)}
              </p>
            )}
          </Panel>
        </div>

        {!runner.scenario.custom && (
          <Panel title={t.understanding}>
            <QuizPanel scenarioId={runner.scenario.id} />
          </Panel>
        )}

        <Panel title={t.timeline} subtitle={t.timelineSub} bodyClassName="p-3">
          <Timeline t={t} message={message} events={keyEvents} durationTicks={runner.durationTicks} headTick={head} selected={selEvent?.id ?? null} onSelect={setSelEvent} />
          {selEvent && (
            <div className="mt-3 grid gap-3 rounded border border-line lg:grid-cols-[1fr_auto]">
              <EventDetail id={selEvent.id} showSeek={false} />
              <div className="flex flex-col gap-2 p-3">
                <Button icon={Play} variant="primary" onClick={() => replayFrom(selEvent.tick)}>
                  {t.replayFrom(fmtSimTime(Math.max(0, selEvent.t - 3)))}
                </Button>
                <p className="max-w-56 text-2xs text-faint">{t.replayNote}</p>
              </div>
            </div>
          )}
        </Panel>

        <div className="grid gap-4 xl:grid-cols-2">
          <Panel title={t.detMetrics} bodyClassName="p-0">
            <MetricTable t={t} docs={docs} m={metrics} keys={["detections", "targetDetections", "falseDetections", "initiatingDetections", "faultAffectedDetections"]} extra={[{ label: t.clutterNoise, value: `${metrics.clutterDetections} / ${metrics.noiseDetections}`, how: t.clutterNoiseHow }, { label: t.mergedFolded, value: `${metrics.mergedDetections} / ${metrics.foldedDetections}`, how: t.mergedFoldedHow }]} />
          </Panel>
          <Panel title={t.trkMetrics} bodyClassName="p-0">
            <MetricTable
              t={t}
              docs={docs}
              m={metrics}
              keys={["confirmedTrueTracks", "falseConfirmedTracks", "droppedTentativeTracks", "lostTracks", "coastingEvents", "idSwaps", "fragmentation", "meanTimeToConfirmS", "rmsPositionErrorM"]}
              extra={[{ label: t.createdConfirmed, value: `${metrics.tracksCreated} / ${metrics.confirmedTracks}`, how: t.createdConfirmedHow }]}
            />
          </Panel>
        </div>
        {(metrics.jamStrobes > 0 || metrics.emitterTracks > 0) && (
          <Panel title={t.ewMetrics} bodyClassName="p-0">
            <MetricTable t={t} docs={docs} m={metrics} keys={["jamStrobes", "burnThroughEvents", "emitterTracks", "emittersIdentified", "unknownEmitters", "wrongIdentifications"]} />
          </Panel>
        )}

        <Panel title={t.perTarget} bodyClassName="p-0">
          <DataTable<TargetMetrics>
            label={t.perTargetLabel}
            rows={metrics.perTarget}
            rowKey={(p) => p.targetId}
            onSelect={(p) => useSim.getState().select({ kind: "target", id: p.targetId })}
            columns={[
              { key: "id", header: t.colTarget, render: (p) => <span><ObjLink id={p.targetId} /> <span className="text-muted">{s.targets.find((x) => x.id === p.targetId)?.label ?? p.label}</span></span> },
              { key: "o", header: t.colOpp, align: "right", mono: true, render: (p) => p.opportunities },
              { key: "d", header: t.colDet, align: "right", mono: true, render: (p) => p.detections },
              { key: "pd", header: t.colObsPd, align: "right", mono: true, render: (p) => fmtPct(p.observedPd, 0), title: docs.observedPd.how },
              { key: "mpd", header: t.colModelPd, align: "right", mono: true, render: (p) => fmtPct(p.modelPd, 0), title: docs.modelPd.how },
              { key: "tr", header: t.colConfirmed, render: (p) => (p.confirmedTracks.length ? <span className="flex gap-1">{p.confirmedTracks.map((id) => <ObjLink key={id} id={id} />)}</span> : <Badge tone="warn">{t.none}</Badge>) },
              { key: "ttc", header: t.colTtc, unit: "s", align: "right", mono: true, render: (p) => (p.timeToConfirmS == null ? "—" : p.timeToConfirmS.toFixed(1)) },
              { key: "cov", header: t.colCoverage, align: "right", mono: true, render: (p) => fmtPct(p.coverage, 0), title: docs.coverage.how },
            ]}
          />
          <p className="border-t border-line px-3 py-2 text-2xs text-faint">
            {t.pdNote(metrics.perTarget.reduce((a, p) => a + p.opportunities, 0))}
          </p>
        </Panel>

        <div className="grid gap-4 xl:grid-cols-2">
          <Panel title={t.falseOutput}>
            <div className="space-y-2 text-xs">
              <p className="text-muted">
                {t.falseTracks(metrics.falseConfirmedTracks)}
              </p>
              <div className="flex flex-wrap gap-2">
                {metrics.trackTruth.filter((x) => x.confirmed && (x.label === "clutter" || x.label === "noise")).map((x) => (
                  <span key={x.trackId} className="inline-flex items-center gap-1">
                    <ObjLink id={x.trackId} /> <Badge>{x.label}</Badge>
                  </span>
                ))}
                {metrics.falseConfirmedTracks === 0 && <span className="text-faint">{t.noneDot}</span>}
              </div>
              <p className="text-muted">
                {t.neverHeld}{" "}
                {metrics.perTarget.filter((p) => !p.confirmedTracks.length).map((p) => <ObjLink key={p.targetId} id={p.targetId} className="mr-1" />)}
                {metrics.perTarget.every((p) => p.confirmedTracks.length) && <span className="text-faint">{t.none}</span>}
              </p>
              <p className="text-2xs text-faint">{t.initiatingNote}</p>
            </div>
          </Panel>
          <Panel title={t.suggested}>
            {suggestions.length ? (
              <ul className="space-y-1.5 text-xs">
                {suggestions.map((c) => (
                  <li key={c.id}>
                    <Link href={`/glossary#${c.id}`} className="font-medium text-accent hover:underline">
                      {glossary.get(c.id)?.term ?? c.id}
                    </Link>{" "}
                    <span className="text-muted">— {c.reason}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-faint">{t.noSuggestions}</p>
            )}
          </Panel>
        </div>

        {s.faults.length > 0 && (
          <Panel title={t.faultTitle} subtitle={revealed ? t.revealed : t.hidden}>
            {revealed ? (
              <div className="space-y-2 text-xs">
                {s.faults.map((f) => (
                  <Callout key={f.id} tone="err" title={t.faultHeading(f.id, f.kind, fmtSimTime(f.startS))}>
                    {f.description}
                  </Callout>
                ))}
                <p className="text-muted">
                  {t.affectedTracks} {[...affected].map((id) => <ObjLink key={id} id={id} className="mr-1" />)}
                  {t.affected(metrics.faultAffectedDetections)}
                </p>
                <h3 className="pt-1 text-sm font-semibold text-fg">{t.yourFlags}</h3>
                {runner.anomalyFlags.length ? (
                  <ul className="space-y-1">
                    {runner.anomalyFlags.map((fl) => {
                      const timeOk = s.faults.some((f) => Math.abs(fl.t - f.startS) <= ANOMALY_TOLERANCE_S);
                      const objOk = !!fl.objectId && (affected.has(fl.objectId) || !!runner.detectionById.get(fl.objectId)?.truth.faultIds.length);
                      return (
                        <li key={fl.id} className="flex flex-wrap items-center gap-2">
                          <span className="font-mono">{fl.id}</span>
                          <span className="font-mono text-muted">{fmtSimTime(fl.t)}</span>
                          {fl.objectId && <ObjLink id={fl.objectId} />}
                          <Badge tone={timeOk ? "ok" : "neutral"}>{timeOk ? t.timeOk(ANOMALY_TOLERANCE_S) : t.timeOff}</Badge>
                          <Badge tone={objOk ? "ok" : "neutral"}>{objOk ? t.affectedObj : fl.objectId ? t.unaffectedObj : t.noObj}</Badge>
                          {fl.note && <span className="text-muted">“{fl.note}”</span>}
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="text-faint">{t.noFlags}</p>
                )}
              </div>
            ) : (
              <p className="text-xs text-muted">{t.faultHint}</p>
            )}
          </Panel>
        )}
      </div>
    </div>
  );
}

function MetricTable({ t, docs, m, keys, extra = [] }: { t: Msg; docs: Record<string, { label: string; how: string }>; m: DebriefMetrics; keys: (keyof DebriefMetrics)[]; extra?: { label: string; value: string; how: string }[] }) {
  const fmt = (k: keyof DebriefMetrics) => {
    const v = m[k];
    if (v == null) return "—";
    if (typeof v !== "number") return String(v);
    if (k === "meanTimeToConfirmS") return `${v.toFixed(1)} s`;
    if (k === "rmsPositionErrorM") return `${v.toFixed(0)} m`;
    return String(v);
  };
  return (
    <table className="w-full text-xs">
      <thead className="bg-raised text-left text-muted">
        <tr>
          <th className="px-3 py-1.5 font-medium">{t.colMetric}</th>
          <th className="px-3 py-1.5 text-right font-medium">{t.colValue}</th>
          <th className="px-3 py-1.5 font-medium">{t.colHow}</th>
        </tr>
      </thead>
      <tbody>
        {keys.map((k) => (
          <tr key={k} className="border-t border-line/60 align-top">
            <td className="px-3 py-1.5">{docs[k]?.label ?? k}</td>
            <td className="px-3 py-1.5 text-right font-mono text-fg">{fmt(k)}</td>
            <td className="px-3 py-1.5 text-2xs text-faint">{docs[k]?.how}</td>
          </tr>
        ))}
        {extra.map((e) => (
          <tr key={e.label} className="border-t border-line/60 align-top">
            <td className="px-3 py-1.5">{e.label}</td>
            <td className="px-3 py-1.5 text-right font-mono text-fg">{e.value}</td>
            <td className="px-3 py-1.5 text-2xs text-faint">{e.how}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Timeline({
  t,
  message,
  events,
  durationTicks,
  headTick,
  selected,
  onSelect,
}: {
  t: Msg;
  message: (e: SimEvent) => string;
  events: SimEvent[];
  durationTicks: number;
  headTick: number;
  selected: string | null;
  onSelect: (e: SimEvent) => void;
}) {
  const lanes: { id: string; label: string; cats: string[] }[] = [
    { id: "trk", label: t.laneTracker, cats: ["tracker"] },
    { id: "det", label: t.laneDetection, cats: ["detection"] },
    { id: "ew", label: t.laneEw, cats: ["jamming", "es"] },
    { id: "truth", label: t.laneTruth, cats: ["truth", "scenario", "session"] },
    { id: "op", label: t.laneOp, cats: ["config", "operator", "training", "fault"] },
  ];
  const pct = (t: number) => `${(t / durationTicks) * 100}%`;
  const ticks = Array.from({ length: 7 }, (_, i) => Math.round((durationTicks / 6) * i));
  return (
    <div className="text-2xs">
      <div className="relative ml-28 h-4">
        {ticks.map((t) => (
          <span key={t} className="absolute -translate-x-1/2 font-mono text-faint" style={{ left: pct(t) }}>
            {fmtSimTime(tickToTime(t)).slice(5, 13)}
          </span>
        ))}
      </div>
      {lanes.map((lane) => (
        <div key={lane.id} className="flex items-center gap-2 py-0.5">
          <span className="w-26 shrink-0 text-right text-muted">{lane.label}</span>
          <div className="relative h-5 flex-1 rounded-sm border border-line bg-bg">
            <div className="absolute inset-y-0 left-0 bg-accent/10" style={{ width: pct(headTick) }} aria-hidden />
            {events
              .filter((e) => lane.cats.includes(e.category))
              .map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => onSelect(e)}
                  title={`${fmtSimTime(e.t)} ${e.type}: ${message(e)}`}
                  aria-label={t.markerAt(e.type, fmtSimTime(e.t))}
                  aria-pressed={selected === e.id}
                  className={cx("absolute top-0.5 h-3.5 w-1.5 -translate-x-1/2 rounded-[1px] hover:scale-y-125", selected === e.id && "ring-2 ring-fg")}
                  style={{ left: pct(e.tick), background: CAT_COLOR[e.category] ?? "var(--color-muted)", opacity: e.severity === "info" ? 0.65 : 1 }}
                />
              ))}
          </div>
        </div>
      ))}
      <p className="mt-1 ml-28 text-faint">
        {t.timelineNote(events.length)}
      </p>
    </div>
  );
}

"use client";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { JsonView, ObjLink } from "@/components/inspector/common";
import { NoSession } from "@/components/shell/NoSession";
import { Badge, Callout, EmptyState, KV, PageHeader, Panel, cx } from "@/components/ui/primitives";
import type { Detection, SimEvent } from "@/lib/domain/types";
import { TICK_S, fmtSimTime } from "@/lib/domain/units";
import type { SessionRunner } from "@/lib/sim/session";
import { useRunner, useViewTick } from "@/store/hooks";
import { useQueryParam } from "@/store/useQueryParam";
import { type Locale, messages, useLocale, useMessages } from "@/i18n";
import { useEventMessage } from "@/i18n/content/events";

interface Stage {
  id: string;
  name: string;
  module: string;
  responsibility: string;
  input: string;
  output: string;
  warnTypes: string[];
  count: (r: SessionRunner, from: number, to: number) => number;
  countLabel: string;
}

const STAGES: Stage[] = [
  {
    id: "scenario-generator",
    name: "Scenario Generator",
    module: "engine.ts → updateTargets, timeline, faults",
    responsibility: "Advances truth kinematics along waypoint paths, applies scenario timeline entries (clutter patches, parameter sets, notes) and activates injected faults.",
    input: "Scenario, tick",
    output: "TargetSnapshot (truth), scenario/truth SimEvents",
    warnTypes: ["FAULT_ACTIVE"],
    count: (r, a, b) => r.frames.slice(a, b + 1).reduce((s, f) => s + f.targets.filter((t) => t.active).length, 0),
    countLabel: "target state updates",
  },
  {
    id: "measurement-generator",
    name: "Measurement Generator",
    module: "engine.ts → generateReturns + measurement noise",
    responsibility: "Sweeps the beam, applies the Swerling-1 detection model, noise jamming (S/(J+N)), resolution merging, range folding, masking, clutter patches, noise false alarms and measurement faults.",
    input: "TargetSnapshot, RadarConfig, ClutterPatch[], JammerSpec[]",
    output: "Detection, JamStrobe",
    warnTypes: ["DETECTION_CAP_REACHED", "RANGE_FOLDED", "UNRESOLVED_TARGETS", "JAM_STROBE"],
    count: (r, a, b) => r.detectionsBetween(a, b).length,
    countLabel: "detections produced",
  },
  {
    id: "detection-store",
    name: "Detection Store",
    module: "session.ts → SessionRunner.detections",
    responsibility: "Append-only, tick-ordered log of detections with ID index and binary-search range queries. Replay views read from it without recomputation.",
    input: "Detection",
    output: "Detection[] (range queries)",
    warnTypes: [],
    count: (r, _a, b) => r.detectionsUpTo(b).length,
    countLabel: "detections stored (total)",
  },
  {
    id: "track-manager",
    name: "Track Manager",
    module: "engine.ts → runTracker",
    responsibility: "Gates detections against predicted tracks, assigns them by greedy nearest neighbour, runs the α-β filter, M-of-N confirmation, coasting and loss.",
    input: "Detection[], TrackRuntime[]",
    output: "TrackUpdate, TrackSnapshot, tracker SimEvents",
    warnTypes: ["ASSOCIATION_AMBIGUITY", "TRACK_LOST"],
    count: (r, a, b) => {
      let n = 0;
      for (const t of r.tracks.values()) for (const h of t.history) if (h.tick >= a && h.tick <= b) n++;
      return n;
    },
    countLabel: "track updates / misses",
  },
  {
    id: "passive-receiver",
    name: "Passive Receiver",
    module: "engine.ts → generatePdw",
    responsibility: "Generates PDW-style records for emitter-carrying targets: emitter scan gain, free-space loss, sensitivity threshold and measurement noise.",
    input: "TargetSnapshot, EmitterProfile, RadarConfig.esm",
    output: "PdwRecord (pdw-syn/1.0)",
    warnTypes: [],
    count: (r, a, b) => r.recordsBetween(a, b).length,
    countLabel: "records produced",
  },
  {
    id: "es-processor",
    name: "ES Processor",
    module: "es.ts → stepEs",
    responsibility: "Sorts PDW-style records into emitter tracks by angle of arrival and pulse width, measures RF channels and the PRI pattern, and scores each track against the catalogued ES library (identity or unknown).",
    input: "PdwRecord[], EmitterProfile[] (ES library)",
    output: "EmitterTrackSnapshot, es SimEvents",
    warnTypes: ["EMITTER_UNKNOWN"],
    count: (r, _a, b) => r.frameAt(b).esTracks.length,
    countLabel: "emitter tracks at view time",
  },
  {
    id: "event-recorder",
    name: "Event Recorder",
    module: "engine.ts → makeEmitter, session.ts → addOperatorEvent",
    responsibility: "Assigns stable event IDs and records structured state changes from every module, plus operator actions.",
    input: "State changes from all modules, operator actions",
    output: "SimEvent",
    warnTypes: [],
    count: (r, a, b) => r.allEvents().filter((e) => e.tick >= a && e.tick <= b && !e.hidden).length,
    countLabel: "events recorded",
  },
  {
    id: "ui",
    name: "UI selectors",
    module: "store/sim.ts, store/hooks.ts",
    responsibility: "Single store: view cursor, playback, selection and training actions. Views read runner logs filtered to the view tick, so all views agree.",
    input: "Frame, logs, Selection",
    output: "Rendered views",
    warnTypes: [],
    count: (_r, a, b) => b - a + 1,
    countLabel: "frames in window",
  },
];

/** Turkish display text for the stages. IDs, module paths and record type names stay unchanged. */
const STAGE_TR: Record<string, { name: string; responsibility: string; countLabel: string; input?: string; output?: string }> = {
  "scenario-generator": {
    name: "Senaryo Üreteci",
    responsibility: "Hedeflerin gerçek kinematiğini yol noktalarından geçen rotalar boyunca ilerletir; senaryo zaman çizelgesi girdilerini (kargaşa bölgeleri, parametre ayarları, notlar) uygular ve enjekte edilen hataları devreye alır.",
    countLabel: "hedef durum güncellemesi",
    output: "TargetSnapshot (gerçek durum), scenario/truth SimEvent'leri",
  },
  "measurement-generator": {
    name: "Ölçüm Üreteci",
    responsibility: "Hüzmeyi döndürür; Swerling-1 tespit modelini, gürültü karıştırmasını (S/(J+N)), çözünürlük birleşmesini, menzil katlanmasını, maskelemeyi, kargaşa bölgelerini, gürültü kaynaklı yanlış alarmları ve ölçüm hatalarını uygular.",
    countLabel: "üretilen tespit",
  },
  "detection-store": {
    name: "Tespit Deposu",
    responsibility: "Tespitlerin adım sırasıyla tutulduğu, yalnızca ekleme yapılan günlük. Kimlik dizini ve ikili aramayla aralık sorgusu sunar. Yeniden oynatma görünümleri veriyi yeniden hesaplamadan buradan okur.",
    countLabel: "saklanan tespit (toplam)",
    output: "Detection[] (aralık sorguları)",
  },
  "track-manager": {
    name: "İz Yöneticisi",
    responsibility: "Tespitleri kestirilen izlerin ilişkilendirme kapılarıyla karşılaştırır ve açgözlü en yakın komşu yöntemiyle izlere atar. α-β filtresini, N taramada M onayını, kör takibi ve iz kaybını yürütür.",
    countLabel: "iz güncellemesi / kaçırma",
    output: "TrackUpdate, TrackSnapshot, tracker SimEvent'leri",
  },
  "passive-receiver": {
    name: "Pasif Alıcı",
    responsibility: "Yayıcı taşıyan hedefler için PDW benzeri kayıt üretir. Hesaba yayıcının tarama kazancı, serbest uzay kaybı, alıcı duyarlılık eşiği ve ölçüm gürültüsü girer.",
    countLabel: "üretilen kayıt",
  },
  "es-processor": {
    name: "ED İşlemcisi",
    responsibility: "PDW benzeri kayıtları geliş açısına ve darbe genişliğine göre yayıcı izlerine ayırır, RF kanallarını ve PRI desenini ölçer. Ardından her izi kataloglanmış ED kütüphanesiyle karşılaştırıp puanlar; sonuç bir kimlik ya da “bilinmiyor” olur.",
    countLabel: "görünüm anındaki yayıcı izi",
    input: "PdwRecord[], EmitterProfile[] (ED kütüphanesi)",
    output: "EmitterTrackSnapshot, es SimEvent'leri",
  },
  "event-recorder": {
    name: "Olay Kaydedici",
    responsibility: "Olaylara kalıcı kimlik verir; tüm modüllerden gelen yapılandırılmış durum değişikliklerini ve operatör eylemlerini kaydeder.",
    countLabel: "kaydedilen olay",
    input: "Tüm modüllerden gelen durum değişiklikleri, operatör eylemleri",
  },
  ui: {
    name: "Arayüz seçicileri",
    responsibility: "Görünüm imlecini, oynatmayı, seçimi ve eğitim eylemlerini tek bir depo tutar. Görünümler runner günlüklerini görünüm adımına kadar filtreleyerek okur; bu sayede tüm görünümler aynı durumu gösterir.",
    countLabel: "penceredeki kare",
    output: "Çizilen görünümler",
  },
};

function localizeStage(s: Stage, locale: Locale): Stage {
  const tr = locale === "tr" ? STAGE_TR[s.id] : undefined;
  return tr ? { ...s, ...tr, input: tr.input ?? s.input, output: tr.output ?? s.output } : s;
}

const M = messages({
  en: {
    title: "Processing Pipeline",
    noSessionWhat: "the processing pipeline view",
    description: "The synthetic software pipeline implemented in this application. It is a simplified teaching sequence, not a universal EW architecture.",
    callout: (window: number, view: string) =>
      `All stages run as logical modules inside one browser process, synchronously, once per 100 ms tick. They are not separate distributed services. Counts cover the last ${window} s of simulation time up to the view time ${view}.`,
    stagesLabel: "Pipeline stages",
    nominal: "nominal",
    inputTypes: "Input types",
    outputTypes: "Output types",
    recent: (window: number) => `Recent (${window} s)`,
    status: "Status",
    warningsPresent: "warnings present",
    latestWarning: "Latest warning",
    at: "at",
    noWarning: "None up to the view time.",
    recordSchemas: "Record schemas:",
    apiRef: "API & Schema Reference",
    queryOutputs: "Query outputs through the",
    localApi: "local API",
    exampleTitle: "Example flowing through the pipeline",
    exampleSubtitle: (t: string) => `Latest target detection up to ${t}`,
    noExample: "No example yet",
    noExampleBody: "Run the simulation until a target detection has updated a track.",
    exTruth: "Scenario Generator → TargetSnapshot (truth)",
    exTruthNote: "True state of the target in the same tick.",
    exDet: "Measurement Generator → Detection",
    exDetNote: "Noisy measurement produced when the beam swept the target.",
    exStore: "Detection Store",
    exStoreNote: "Stored append-only; queried by tick range.",
    exTrack: "Track Manager → TrackUpdate / TrackSnapshot",
    exTrackNote: "Filter update triggered by this detection.",
    exPdw: "Passive Receiver → PdwRecord (same tick)",
    exPdwNote: "Independent of the radar chain. Shown for the same tick.",
    exEs: "ES Processor → EmitterTrackSnapshot",
    exEsNote: "Emitter tracks that the sorted pulses formed by this tick.",
    exEsNone: "No emitter tracks at this tick (no emitter-carrying platforms heard).",
    exPdwNone: "No emitter records in this tick.",
    exEvt: "Event Recorder → SimEvent[]",
    exEvtNote: "Events recorded in the same tick for this detection or track.",
    exEvtNone: "No events referenced this detection or track in this tick (most updates are silent).",
    expand: "Select this stage above to expand its sample.",
  },
  tr: {
    title: "İşleme Hattı",
    noSessionWhat: "işleme hattı görünümü",
    description: "Bu uygulamada gerçeklenen sentetik yazılım hattı. Her EH sistemine uyan genel bir mimari değil, öğretim için basitleştirilmiş bir akıştır.",
    callout: (window: number, view: string) =>
      `Tüm aşamalar tek bir tarayıcı sürecinde mantıksal modüller olarak, her 100 ms'lik adımda bir kez ve senkron çalışır; ayrı dağıtık servisler değildir. Sayılar, görünüm zamanına (${view}) kadarki son ${window} s simülasyon zamanını kapsar.`,
    stagesLabel: "Hat aşamaları",
    nominal: "normal",
    inputTypes: "Girdi türleri",
    outputTypes: "Çıktı türleri",
    recent: (window: number) => `Son ${window} s`,
    status: "Durum",
    warningsPresent: "uyarı var",
    latestWarning: "Son uyarı",
    at: "·",
    noWarning: "Görünüm zamanına kadar uyarı yok.",
    recordSchemas: "Kayıt şemaları:",
    apiRef: "API ve Şema Referansı",
    queryOutputs: "Çıktıları sorgulamak için",
    localApi: "yerel API'yi kullanın",
    exampleTitle: "Hattan geçen bir örnek",
    exampleSubtitle: (t: string) => `${t} anına kadarki son hedef tespiti`,
    noExample: "Henüz örnek yok",
    noExampleBody: "Bir hedef tespiti bir izi güncelleyene kadar simülasyonu çalıştırın.",
    exTruth: "Senaryo Üreteci → TargetSnapshot (gerçek durum)",
    exTruthNote: "Hedefin aynı adımdaki gerçek durumu.",
    exDet: "Ölçüm Üreteci → Detection",
    exDetNote: "Hüzme hedefin üzerinden geçtiğinde üretilen gürültülü ölçüm.",
    exStore: "Tespit Deposu",
    exStoreNote: "Yalnızca ekleme yapılarak saklanır; adım aralığına göre sorgulanır.",
    exTrack: "İz Yöneticisi → TrackUpdate / TrackSnapshot",
    exTrackNote: "Bu tespitin tetiklediği filtre güncellemesi.",
    exPdw: "Pasif Alıcı → PdwRecord (aynı adım)",
    exPdwNote: "Radar zincirinden bağımsızdır; aynı adımdaki kayıt gösterilir.",
    exEs: "ED İşlemcisi → EmitterTrackSnapshot",
    exEsNote: "Bu adıma kadar ayrıştırılan darbelerden oluşan yayıcı izleri.",
    exEsNone: "Bu adımda yayıcı izi yok (alıcı, yayıcı taşıyan hiçbir platformu duymadı).",
    exPdwNone: "Bu adımda yayıcı kaydı yok.",
    exEvt: "Olay Kaydedici → SimEvent[]",
    exEvtNote: "Aynı adımda bu tespit ya da iz için kaydedilen olaylar.",
    exEvtNone: "Bu adımda bu tespite ya da ize başvuran olay yok (güncellemelerin çoğu olay üretmez).",
    expand: "Örneği görmek için bu aşamayı yukarıdan seçin.",
  },
});

const WINDOW_TICKS = 100;

export default function PipelinePage() {
  const { runner, rev } = useRunner();
  const tick = useViewTick();
  const stageParam = useQueryParam("stage");
  const m = useMessages(M);
  const locale = useLocale();
  const evMsg = useEventMessage(runner?.scenario);
  const [sel, setSel] = useState("track-manager");
  useEffect(() => {
    if (stageParam && STAGES.some((s) => s.id === stageParam)) setSel(stageParam);
  }, [stageParam]);

  const stats = useMemo(() => {
    if (!runner) return [];
    const from = Math.max(0, tick - WINDOW_TICKS);
    const events = runner.eventsUpTo(tick, false);
    return STAGES.map((s) => {
      const warn = [...events].reverse().find((e) => s.warnTypes.includes(e.type));
      return { stage: localizeStage(s, locale), count: s.count(runner, from, tick), warn };
    });
  }, [runner, tick, rev, locale]); // eslint-disable-line react-hooks/exhaustive-deps

  const example = useMemo(() => (runner ? findExample(runner, tick) : null), [runner, tick, rev]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!runner)
    return (
      <div>
        <PageHeader title={m.title} />
        <div className="p-6">
          <NoSession what={m.noSessionWhat} />
        </div>
      </div>
    );

  const active = stats.find((s) => s.stage.id === sel)!;

  return (
    <div>
      <PageHeader
        title={m.title}
        description={m.description}
      />
      <div className="space-y-4 p-5">
        <Callout tone="neutral" icon={Info}>
          {m.callout(WINDOW_TICKS * TICK_S, fmtSimTime(tick * TICK_S))}
        </Callout>
        <div className="flex flex-wrap items-stretch gap-1" role="list" aria-label={m.stagesLabel}>
          {stats.map((s, i) => (
            <div key={s.stage.id} className="flex items-center gap-1" role="listitem">
              <button
                type="button"
                onClick={() => setSel(s.stage.id)}
                aria-pressed={sel === s.stage.id}
                className={cx("w-44 rounded border px-2.5 py-2 text-left transition-colors", sel === s.stage.id ? "border-accent bg-accent-dim" : "border-line bg-surface hover:border-line-strong")}
              >
                <p className="text-xs font-semibold">{s.stage.name}</p>
                <p className="mt-0.5 font-mono text-lg leading-tight tabular">{s.count}</p>
                <p className="text-2xs text-faint">{s.stage.countLabel}</p>
                <p className="mt-1">
                  {s.warn ? (
                    <Badge tone="warn" title={evMsg(s.warn)}>
                      {s.warn.type}
                    </Badge>
                  ) : (
                    <Badge tone="ok">
                      <CheckCircle2 size={11} aria-hidden /> {m.nominal}
                    </Badge>
                  )}
                </p>
              </button>
              {i < stats.length - 1 && <ArrowRight size={14} className="shrink-0 text-faint" aria-hidden />}
            </div>
          ))}
        </div>

        <div className="grid gap-4 xl:grid-cols-[1fr_1.3fr]">
          <Panel title={active.stage.name} subtitle={active.stage.module}>
            <div className="space-y-3 text-xs">
              <p className="text-muted">{active.stage.responsibility}</p>
              <KV
                cols={1}
                items={[
                  { k: m.inputTypes, v: active.stage.input },
                  { k: m.outputTypes, v: active.stage.output },
                  { k: m.recent(WINDOW_TICKS * TICK_S), v: `${active.count} ${active.stage.countLabel}` },
                  { k: m.status, v: active.warn ? m.warningsPresent : m.nominal },
                ]}
              />
              <div>
                <p className="text-2xs text-faint">{m.latestWarning}</p>
                {active.warn ? (
                  <p className="mt-0.5">
                    <ObjLink id={active.warn.id} /> <span className="font-mono text-2xs">{active.warn.type}</span> {m.at} {fmtSimTime(active.warn.t)} — <span className="text-muted">{evMsg(active.warn)}</span>
                  </p>
                ) : (
                  <p className="mt-0.5 text-faint">{m.noWarning}</p>
                )}
              </div>
              <p className="text-2xs text-faint">
                {m.recordSchemas} <Link href="/develop/api" className="text-accent hover:underline">{m.apiRef}</Link>. {m.queryOutputs} <Link href="/develop/playground" className="text-accent hover:underline">{m.localApi}</Link>.
              </p>
            </div>
          </Panel>
          <Panel title={m.exampleTitle} subtitle={example ? m.exampleSubtitle(fmtSimTime(tick * TICK_S)) : undefined}>
            {example ? <ExampleView ex={example} stage={sel} /> : <EmptyState title={m.noExample}>{m.noExampleBody}</EmptyState>}
          </Panel>
        </div>
      </div>
    </div>
  );
}

interface Example {
  truth: unknown;
  detection: Detection;
  update: unknown;
  snapshot: unknown;
  events: SimEvent[];
  record: unknown;
  emitters: unknown[];
}

function findExample(r: SessionRunner, tick: number): Example | null {
  const dets = r.detectionsUpTo(tick);
  for (let i = dets.length - 1; i >= 0 && i > dets.length - 400; i--) {
    const d = dets[i];
    if (d.truth.source !== "target" || !d.associatedTrackId) continue;
    const rec = r.tracks.get(d.associatedTrackId)!;
    const update = rec.history.find((h) => h.detectionId === d.id);
    const truth = r.frames[d.tick]?.targets.find((t) => t.id === d.truth.targetIds[0]);
    const snapshot = r.frames[d.tick]?.tracks.find((t) => t.id === d.associatedTrackId) ?? null;
    const events = r.eventsUpTo(tick, false).filter((e) => e.tick === d.tick && (e.refs.detectionIds?.includes(d.id) || e.refs.trackIds?.includes(d.associatedTrackId!)));
    const record = r.recordsBetween(d.tick, d.tick)[0] ?? null;
    const emitters = r.frames[d.tick]?.esTracks.slice(0, 2) ?? [];
    return { truth, detection: d, update, snapshot, events, record, emitters };
  }
  return null;
}

function ExampleView({ ex, stage }: { ex: Example; stage: string }) {
  const m = useMessages(M);
  const blocks: { id: string; title: string; value: unknown; note: string }[] = [
    { id: "scenario-generator", title: m.exTruth, value: ex.truth, note: m.exTruthNote },
    { id: "measurement-generator", title: m.exDet, value: ex.detection, note: m.exDetNote },
    { id: "detection-store", title: m.exStore, value: { id: ex.detection.id, tick: ex.detection.tick, indexedBy: ["id", "tick"] }, note: m.exStoreNote },
    { id: "track-manager", title: m.exTrack, value: { update: ex.update, snapshotAfterTick: ex.snapshot }, note: m.exTrackNote },
    { id: "passive-receiver", title: m.exPdw, value: ex.record ?? m.exPdwNone, note: m.exPdwNote },
    { id: "es-processor", title: m.exEs, value: ex.emitters.length ? ex.emitters : m.exEsNone, note: m.exEsNote },
    { id: "event-recorder", title: m.exEvt, value: ex.events.length ? ex.events : m.exEvtNone, note: m.exEvtNote },
  ];
  return (
    <ol className="space-y-3 text-xs">
      {blocks.map((b) => (
        <li key={b.id} className={cx("rounded border p-2", b.id === stage ? "border-accent/60 bg-accent-dim/40" : "border-line")}>
          <p className="font-semibold">{b.title}</p>
          <p className="mb-1 text-2xs text-faint">{b.note}</p>
          {b.id === stage || b.id === "measurement-generator" ? <JsonView value={b.value} maxHeight={220} /> : <p className="font-mono text-2xs text-muted">{m.expand}</p>}
        </li>
      ))}
    </ol>
  );
}

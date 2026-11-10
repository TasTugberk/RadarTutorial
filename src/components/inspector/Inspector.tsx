"use client";
import { Crosshair, ExternalLink, MousePointerClick, Waves } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { DataTable } from "@/components/ui/DataTable";
import { SeverityBadge, SourceBadge, SyntheticTag, TrackStateBadge } from "@/components/ui/Status";
import { Term } from "@/components/ui/Term";
import { Badge, Button, Callout, Collapsible, EmptyState, KV } from "@/components/ui/primitives";
import { type Locale, messages, useLocale, useMessages } from "@/i18n";
import { useEventMessage } from "@/i18n/content/events";
import { useLocalizedScenario } from "@/i18n/content/scenarios";
import { useSchemaDocs } from "@/i18n/content/schemas";
import { useValueLabel } from "@/i18n/content/values";
import type { Id, SimEvent, TrackState } from "@/lib/domain/types";
import { TICK_S, deltaDeg, fmtSimTime, tickToTime } from "@/lib/domain/units";
import { trackSnapshotFromRecord } from "@/lib/sim/engine";
import { findEmitter, findTargetProfile } from "@/lib/sim/library";
import { ES_IDENTIFY_SCORE, majorityEmitter } from "@/lib/sim/es";
import { trackTruthOf } from "@/lib/sim/metrics";
import type { SessionRunner } from "@/lib/sim/session";
import { eventObjects } from "@/components/tables/SessionTables";
import { useFormat, useRunner, useViewTick } from "@/store/hooks";
import { usePrefs } from "@/store/prefs";
import { useSim } from "@/store/sim";
import { LessonCoach } from "@/components/radar/LessonRail";
import { Explain, FlagAnomalyButton, JsonView, ObjLink } from "./common";

const M = messages({
  en: {
    noSession: "No active session",
    // shared
    range: "Range",
    bearing: "Bearing",
    radialVelocity: "Radial velocity",
    positionXY: "Position x / y",
    category: "Category",
    emitter: "Emitter",
    none: "none",
    recorded: "recorded",
    inferred: "inferred",
    truthTitle: "Simulation truth (training only)",
    relatedEvents: (n: number) => `Related events (${n})`,
    selectId: (id: string) => `Select ${id}`,
    openSignal: "Open in Signal Analysis",
    // track
    notPresent: "Not present at this time",
    initiatedAfter: (id: string, at: string, now: string) => `${id} is initiated at ${at}, after the current view time ${now}.`,
    seekInit: "Seek to initiation",
    trackMissing: "This track ID does not exist in the current session (it may belong to a reset or different session).",
    notInActive: "not in active list",
    trackSubtitle: "Track estimate from the Track Manager",
    whatTrack: "what is a track?",
    events: "Events",
    measurementHistory: "Measurement history",
    identityState: "Identity & state",
    kinClass: "Kinematic class (derived)",
    kinClassTitle: "From estimated speed, not an identification",
    created: "Created",
    lastUpdate: "Last update",
    ago: (time: string, s: string) => `${time} (${s} s ago)`,
    hitsMisses: "Hits / misses",
    consecMisses: "Consecutive misses",
    ofAllowed: (n: number, max: number) => `${n} of ${max} allowed`,
    assocDets: "Associated detections",
    stateTransitions: "State transitions",
    seekPause: "Seek and pause here",
    currentEstimate: "Current estimate",
    radialVelDerived: "Radial velocity (derived)",
    noVelocity: "— (no velocity yet)",
    speedHeading: "Speed / heading",
    filter: "Filter",
    historyTitle: (n: number) => `History (${n} latest)`,
    historyOf: (id: string) => `History of ${id}`,
    colKind: "Kind",
    colDetection: "Detection",
    innovShort: "Innov.",
    colState: "State",
    assocDetsCount: (n: number) => `Associated detections (${n})`,
    earlier: (n: number) => `… ${n} earlier`,
    eventTimeline: (n: number) => `Event timeline (${n})`,
    emitterCorr: "Emitter correlation (inferred)",
    inferredNotRecorded: "Inferred, not recorded",
    emitterCorrBody: (n: number, off: string, rf: string) =>
      `${n} PDW-style records in the last scan have an AOA within 3σ of this track's bearing (mean offset ${off}°, mean RF ${rf} MHz). The simulator does not associate emitters with tracks. This correlation is computed for display only.`,
    majoritySource: "Majority source",
    purity: "Purity",
    truthDerived: "Derived from the truth fields of the associated detections. The tracker never sees these values.",
    procRefs: "Processing references",
    procBefore: "Produced by ",
    trackManager: "Track Manager",
    procMid: " (logical module in ",
    procAfter: ").",
    associationRule: (gate: number) => `Association: greedy nearest neighbour, gate ${gate} m (+50 % per consecutive miss).`,
    confirmationRule: (m: number, n: number, c: number) => `Confirmation: M-of-N ${m}/${n}; coast limit ${c} scans.`,
    schema: "Schema:",
    // detection
    unknownDetection: "Unknown detection",
    notInSession: (id: string) => `${id} is not part of the current session.`,
    notYetProduced: "Not yet produced at this time",
    producedAt: (id: string, t: string) => `${id} is produced at ${t}.`,
    seekDetection: "Seek to detection",
    detSubtitle: "Measurement from the synthetic detection model",
    whatDetection: "what is a detection?",
    detExplain:
      "A detection is one noisy measurement from a single beam dwell. It is not a target and not a track. The track manager decides whether it extends an existing track (inside a gate) or starts a new tentative track.",
    identity: "Identity",
    timestamp: "Timestamp",
    quantised: "quantised to the 100 ms tick",
    scan: "Scan",
    sourceSensor: "Source sensor",
    simRadar: "Simulated surveillance radar",
    scenarioSeed: "Scenario / seed",
    measuredProps: "Measured properties",
    model: "model",
    realised: "realised, Swerling-1",
    assocDownstream: "Association & downstream output",
    initiatedNew: "Initiated new tentative track ",
    updatedExisting: "Updated existing track ",
    trackUpdateKind: "Track update kind",
    innovation: "Innovation",
    innovNone: "— (initiation / velocity init)",
    stateAfter: "Track state after",
    estimateAfter: "Estimate after",
    notAssociated: "Not associated with any track.",
    sameTickTitle: "Same tick and same track; not explicitly referenced",
    noEventsDet: "No events reference this detection.",
    merged: "merged (unresolved)",
    rangeFolded: "range folded",
    faultBadge: (ids: string) => `fault ${ids}`,
    targets: "Target(s):",
    faultHidden: "Fault flags are hidden until the session is revealed (debrief).",
    // event
    eventUnavailable: "Event unavailable",
    eventNotAvail: (id: string, hidden: boolean) => `${id} is not available in this session${hidden ? " (hidden until revealed)" : ""}.`,
    seekTitle: "Pause and move the view cursor to this event's simulation time",
    seekTo: (t: string) => `Seek to ${t}`,
    time: "Time",
    tick: "Tick",
    origin: "Origin",
    correlationId: "Correlation ID",
    causedBy: "Caused by",
    injectedFaultEvent: "Injected fault event",
    hiddenShown: "This event was hidden during the session and is shown because the session has been revealed.",
    refObjects: "Referenced objects (recorded)",
    noObjRefs: "No object references.",
    payload: "Payload",
    sharesCorr: "Shares the recorded correlation ID or causal link",
    sameObjs: "Same objects within ±1 tick; relationship not recorded",
    noRelated: "No related events.",
    // target
    unknownTarget: (id: string) => `Unknown target ${id}.`,
    truthBadge: "truth",
    whatTarget: "what is a target?",
    targetCallout:
      "Targets are simulation truth. The radar processing chain only sees detections. Use this view to compare what really happened with what the tracker estimated.",
    profile: "Profile",
    meanRcs: "Mean RCS",
    scenarioSpeed: "Scenario speed",
    jammer: "Jammer",
    jammerFrom: (id: string, t: string) => `${id} (from ${t})`,
    activeFrom: "Active from",
    trueState: "True state at view time",
    notActive: "Not active at this time.",
    labelledTracks: "Tracks labelled with this target (truth-derived)",
    noLabelled: "No track has this target as its majority source yet.",
    // record
    unknownRecord: (id: string) => `Unknown record ${id}.`,
    syntheticPdw: "synthetic · pdw-syn/1.0",
    recordSubtitle: "PDW-style record from the passive receiver model",
    modulation: "Modulation",
    carrierTarget: "Carrier target",
    offBoresight: "Off-boresight",
    // emitter
    emitterMissing: (id: string) => `Emitter track ${id} does not exist at this time.`,
    identifying: "identifying…",
    unknown: "unknown",
    emSubtitle: "ES emitter track · built from intercepted pulses",
    whatEs: "what is ES?",
    tooFew: "Too few pulses have been sorted into this track to compare it with the library yet.",
    unknownExplain:
      "The measured parameters match no entry in the ES library. The emitter is real and measurable, but ES cannot name its type. In practice this is a new or unexpected emitter worth reporting.",
    identifiedExplain: (id: string) =>
      `The measured parameters match library emitter ${id}. Identification gives the emitter type, not which platform carries it: several platforms can carry the same type.`,
    measuredParams: "Measured parameters",
    aoa: "Angle of arrival",
    passiveNote: "Passive: bearing only, no range",
    pulsesSorted: "Pulses sorted",
    freqAgile: (n: number) => `Frequency agile: ${n} channels`,
    fixedFreq: "Fixed frequency",
    pulseWidth: "Pulse width",
    firstLast: "First / last pulse",
    libComparison: "Library comparison",
    libEmitter: "Library emitter",
    score: "Score",
    scoreExplain: (thr: string) =>
      `Each parameter scores 0–1 against the library entry; the weighted score must reach ${thr} for an identification. Only catalogued emitters take part.`,
    notCompared: "Not compared yet.",
    radarOnBearing: "Radar tracks on this bearing (inferred)",
    noRadarTrack: (g: string) => `No radar track beyond tentative within ±${g}° of the AOA.`,
    bearingMatch: "A bearing match suggests the emitter is on that track's platform. It is an inference, not a measurement: other objects can share the bearing.",
    pulsesByEmitter: "Pulses by emitter",
    carrierTargets: "Carrier targets",
    identityCorrect: "Identity correct",
    yesNotInLib: "yes (not in library)",
    noShouldId: "no (should be identified)",
    yes: "yes",
    noTruth: (t: string) => `no (truth ${t})`,
  },
  tr: {
    noSession: "Etkin oturum yok",
    range: "Menzil",
    bearing: "Kerteriz",
    radialVelocity: "Radyal hız",
    positionXY: "Konum x / y",
    category: "Kategori",
    emitter: "Yayıcı",
    none: "yok",
    recorded: "kayıtlı",
    inferred: "çıkarsanmış",
    truthTitle: "Simülasyon gerçeği (yalnızca eğitim için)",
    relatedEvents: (n: number) => `İlgili olaylar (${n})`,
    selectId: (id: string) => `${id} izini seç`,
    openSignal: "Sinyal Analizi'nde aç",
    notPresent: "Görüntülenen anda bulunmuyor",
    initiatedAfter: (id: string, at: string, now: string) => `${id} izi ${at} anında başlatılıyor. Görüntülenen an (${now}) bundan önce.`,
    seekInit: "Başlatma anına git",
    trackMissing: "Bu iz kimliği geçerli oturumda bulunmuyor; sıfırlanmış ya da başka bir oturuma ait olabilir.",
    notInActive: "etkin listede yok",
    trackSubtitle: "İz Yöneticisi'nin ürettiği iz kestirimi",
    whatTrack: "iz nedir?",
    events: "Olaylar",
    measurementHistory: "Ölçüm geçmişi",
    identityState: "Kimlik ve durum",
    kinClass: "Kinematik sınıf (türetilmiş)",
    kinClassTitle: "Kestirilen hızdan türetilir; tanımlama değildir",
    created: "Oluşturulma",
    lastUpdate: "Son güncelleme",
    ago: (time: string, s: string) => `${time} (${s} s önce)`,
    hitsMisses: "İsabet / kaçırma",
    consecMisses: "Art arda kaçırma",
    ofAllowed: (n: number, max: number) => `${n} (sınır ${max})`,
    assocDets: "İlişkilendirilen tespitler",
    stateTransitions: "Durum geçişleri",
    seekPause: "Bu ana git ve duraklat",
    currentEstimate: "Güncel kestirim",
    radialVelDerived: "Radyal hız (türetilmiş)",
    noVelocity: "— (hız henüz yok)",
    speedHeading: "Hız / rota",
    filter: "Filtre",
    historyTitle: (n: number) => `Geçmiş (son ${n} kayıt)`,
    historyOf: (id: string) => `${id} geçmişi`,
    colKind: "Tür",
    colDetection: "Tespit",
    innovShort: "Yenilik",
    colState: "Durum",
    assocDetsCount: (n: number) => `İlişkilendirilen tespitler (${n})`,
    earlier: (n: number) => `… ${n} önceki tespit daha`,
    eventTimeline: (n: number) => `Olay zaman çizelgesi (${n})`,
    emitterCorr: "Yayıcı korelasyonu (çıkarsanmış)",
    inferredNotRecorded: "Kayıt değil, çıkarsama",
    emitterCorrBody: (n: number, off: string, rf: string) =>
      `Son taramada ${n} PDW benzeri kaydın AOA değeri, izin kerterizinden en fazla 3σ uzakta (ortalama sapma ${off}°, ortalama RF ${rf} MHz). Simülatör yayıcıları izlerle ilişkilendirmez; bu korelasyon yalnızca gösterim amacıyla hesaplanır.`,
    majoritySource: "Baskın kaynak",
    purity: "Saflık",
    truthDerived: "Bu değerler, ilişkilendirilen tespitlerin gerçek durum alanlarından türetilir. İz takipçisi bunları hiçbir zaman görmez.",
    procRefs: "İşleme referansları",
    procBefore: "Bu izi ",
    trackManager: "İz Yöneticisi",
    procMid: " üretir (mantıksal modül; kodu: ",
    procAfter: ").",
    associationRule: (gate: number) => `İlişkilendirme: açgözlü en yakın komşu; ilişkilendirme kapısı ${gate} m, art arda her kaçırmada +%50.`,
    confirmationRule: (m: number, n: number, c: number) => `Onay: N taramada M (${m}/${n}); kör takip sınırı ${c} tarama.`,
    schema: "Şema:",
    unknownDetection: "Bilinmeyen tespit",
    notInSession: (id: string) => `${id} bu oturuma ait değil.`,
    notYetProduced: "Bu anda henüz üretilmedi",
    producedAt: (id: string, t: string) => `${id} tespiti ${t} anında üretiliyor.`,
    seekDetection: "Tespit anına git",
    detSubtitle: "Sentetik tespit modelinin ürettiği ölçüm",
    whatDetection: "tespit nedir?",
    detExplain:
      "Tespit, tek bir hüzme kalış süresinde alınan gürültülü tek bir ölçümdür; ne hedeftir ne de iz. Tespit mevcut bir izin ilişkilendirme kapısına düşüyorsa İz Yöneticisi o izi onunla sürdürür, düşmüyorsa yeni bir geçici iz başlatır.",
    identity: "Kimlik",
    timestamp: "Zaman damgası",
    quantised: "100 ms'lik adıma yuvarlanır",
    scan: "Tarama",
    sourceSensor: "Kaynak sensör",
    simRadar: "Simüle edilen gözetleme radarı",
    scenarioSeed: "Senaryo / tohum",
    measuredProps: "Ölçülen büyüklükler",
    model: "model",
    realised: "gerçekleşen, Swerling-1",
    assocDownstream: "İlişkilendirme ve sonrası",
    initiatedNew: "Başlatılan yeni geçici iz: ",
    updatedExisting: "Güncellenen mevcut iz: ",
    trackUpdateKind: "İz güncelleme türü",
    innovation: "Yenilik (ölçüm artığı)",
    innovNone: "— (iz başlatma / ilk hız hesabı)",
    stateAfter: "Güncelleme sonrası iz durumu",
    estimateAfter: "Güncelleme sonrası kestirim",
    notAssociated: "Hiçbir izle ilişkilendirilmedi.",
    sameTickTitle: "Aynı adımda aynı ize ait; olay bu tespiti doğrudan anmıyor",
    noEventsDet: "Bu tespiti anan olay yok.",
    merged: "birleşik (ayrıştırılamadı)",
    rangeFolded: "menzil katlanması",
    faultBadge: (ids: string) => `hata ${ids}`,
    targets: "Hedef(ler):",
    faultHidden: "Hata işaretleri, görev değerlendirmesinde gizli bilgiler açılana kadar gösterilmez.",
    eventUnavailable: "Olay görüntülenemiyor",
    eventNotAvail: (id: string, hidden: boolean) => `${id} bu oturumda yok${hidden ? " (gizli bilgiler açılana kadar gösterilmez)" : ""}.`,
    seekTitle: "Oynatmayı duraklat ve olayın simülasyon zamanına git",
    seekTo: (t: string) => `${t} anına git`,
    time: "Zaman",
    tick: "Adım",
    origin: "Oluşturan",
    correlationId: "Korelasyon kimliği",
    causedBy: "Tetikleyen",
    injectedFaultEvent: "Hata enjeksiyonu olayı",
    hiddenShown: "Olay oturum boyunca gizli tutuldu; gizli bilgiler açıldığı için şimdi gösteriliyor.",
    refObjects: "İlgili nesneler (kayıtlı)",
    noObjRefs: "Kayıtlı nesne referansı yok.",
    payload: "Payload",
    sharesCorr: "Kayıtlı korelasyon kimliği ya da nedensellik bağı ortak",
    sameObjs: "±1 adım içinde aynı nesneler; ilişki kayıtlı değil",
    noRelated: "İlgili olay yok.",
    unknownTarget: (id: string) => `Bilinmeyen hedef: ${id}.`,
    truthBadge: "gerçek durum",
    whatTarget: "hedef nedir?",
    targetCallout:
      "Hedefler simülasyon gerçeğidir; radar işleme zinciri yalnızca tespitleri görür. Gerçekte olanla iz takipçisinin kestirdiğini bu görünümde karşılaştırabilirsiniz.",
    profile: "Profil",
    meanRcs: "Ortalama RCS",
    scenarioSpeed: "Senaryodaki hız",
    jammer: "Karıştırıcı",
    jammerFrom: (id: string, t: string) => `${id} (başlangıç ${t})`,
    activeFrom: "Etkinleşme anı",
    trueState: "Görüntülenen andaki gerçek durum",
    notActive: "Bu anda etkin değil.",
    labelledTracks: "Bu hedefe atanan izler (gerçek durumdan türetilmiş)",
    noLabelled: "Baskın kaynağı bu hedef olan iz henüz yok.",
    unknownRecord: (id: string) => `Bilinmeyen kayıt: ${id}.`,
    syntheticPdw: "sentetik · pdw-syn/1.0",
    recordSubtitle: "Pasif alıcı modelinin ürettiği PDW benzeri kayıt",
    modulation: "Modülasyon",
    carrierTarget: "Taşıyıcı hedef",
    offBoresight: "Bakış ekseninden sapma",
    emitterMissing: (id: string) => `${id} yayıcı izi bu anda yok.`,
    identifying: "tanımlanıyor…",
    unknown: "bilinmiyor",
    emSubtitle: "ED yayıcı izi · yakalanan darbelerden oluşturulur",
    whatEs: "ED nedir?",
    tooFew: "Bu ize ayrıştırılan darbe sayısı, kütüphaneyle karşılaştırma için henüz yetersiz.",
    unknownExplain:
      "Ölçülen parametreler ED kütüphanesindeki hiçbir kayda uymuyor. Yayıcı gerçektir ve ölçülebilir, ama ED türünü adlandıramaz. Sahada bu durum, raporlanmaya değer yeni ya da beklenmedik bir yayıcı anlamına gelir.",
    identifiedExplain: (id: string) =>
      `Ölçülen parametreler kütüphanedeki ${id} yayıcısıyla eşleşiyor. Tanımlama yayıcının türünü söyler, hangi platformda olduğunu söylemez; aynı tür yayıcı birden fazla platformda bulunabilir.`,
    measuredParams: "Ölçülen parametreler",
    aoa: "Geliş açısı",
    passiveNote: "Pasif: yalnızca kerteriz, menzil yok",
    pulsesSorted: "Ayrıştırılan darbe",
    freqAgile: (n: number) => `Frekans çevik: ${n} kanal`,
    fixedFreq: "Sabit frekans",
    pulseWidth: "Darbe genişliği",
    firstLast: "İlk / son darbe",
    libComparison: "Kütüphane karşılaştırması",
    libEmitter: "Kütüphane yayıcısı",
    score: "Puan",
    scoreExplain: (thr: string) =>
      `Her parametre kütüphane kaydına göre 0–1 arasında puanlanır; tanımlama için ağırlıklı puanın en az ${thr} olması gerekir. Karşılaştırmaya yalnızca katalogdaki yayıcılar girer.`,
    notCompared: "Henüz karşılaştırılmadı.",
    radarOnBearing: "Bu kerterizdeki radar izleri (çıkarsanmış)",
    noRadarTrack: (g: string) => `AOA'nın ±${g}° yakınında geçici olmayan radar izi yok.`,
    bearingMatch: "Kerterizlerin örtüşmesi, yayıcının o izin platformunda bulunduğunu düşündürür. Bu bir ölçüm değil, çıkarımdır; aynı kerterizde başka nesneler de olabilir.",
    pulsesByEmitter: "Yayıcıya göre darbeler",
    carrierTargets: "Taşıyıcı hedefler",
    identityCorrect: "Tanımlama doğru mu",
    yesNotInLib: "evet (kütüphanede yok)",
    noShouldId: "hayır (tanımlanmalıydı)",
    yes: "evet",
    noTruth: (t: string) => `hayır (gerçek: ${t})`,
  },
});

const STATE_EXPLAIN: Record<Locale, Record<TrackState, string>> = {
  en: {
    tentative: "Tentative: a single unassociated detection (or a few) started this track. It is confirmed only after M hits within N beam opportunities. Many tentative tracks come from clutter or noise and are dropped.",
    confirmed: "Confirmed: the track passed M-of-N and is being updated by associated detections. Its position and velocity are α-β filter estimates, not measurements.",
    coasting: "Coasting: the beam passed the predicted position without an associated detection. The estimate is propagated with its last velocity. The track becomes lost after the coast limit.",
    lost: "Lost: too many consecutive missed updates. If the target is still present, a new track ID will be initiated when detections resume. This is a continuity break.",
    dropped: "Dropped: the tentative track could not reach M hits within N opportunities.",
  },
  tr: {
    tentative: "Geçici: İz, hiçbir ize ilişkilendirilmemiş bir (ya da birkaç) tespitten başladı. N hüzme fırsatında M isabet almadan onaylanmaz. Geçici izlerin çoğu kargaşadan ya da gürültüden doğar ve düşürülür.",
    confirmed: "Onaylı: İz N taramada M kuralını geçti ve ilişkilendirilen tespitlerle güncelleniyor. Gösterilen konum ve hız ölçüm değil, α-β filtresinin kestirimidir.",
    coasting: "Kör takip: Hüzme kestirilen konumu taradı ama ilişkilendirilecek tespit çıkmadı. Kestirim son hızla ileri taşınıyor. Kör takip sınırı aşılırsa iz kayıp durumuna düşer.",
    lost: "Kayıp: Art arda çok fazla güncelleme kaçırıldı. Hedef hâlâ oradaysa, tespitler yeniden geldiğinde yeni kimlikli bir iz başlatılır. Bu, iz sürekliliğinde bir kopukluktur.",
    dropped: "Düşürüldü: Geçici iz, N fırsatta M isabete ulaşamadı.",
  },
};

export function Inspector() {
  const m = useMessages(M);
  const selection = useSim((s) => s.selection);
  const { runner } = useRunner();
  if (!runner) return <EmptyState icon={MousePointerClick} title={m.noSession} />;
  if (!selection) return <LessonCoach />;
  switch (selection.kind) {
    case "track":
      return <TrackDetail id={selection.id} />;
    case "detection":
      return <DetectionDetail id={selection.id} />;
    case "event":
      return <EventDetail id={selection.id} />;
    case "target":
      return <TargetDetail id={selection.id} />;
    case "record":
      return <RecordDetail id={selection.id} />;
    case "emitter":
      return <EmitterDetail id={selection.id} />;
  }
}

function Header({ title, badge, actions, subtitle }: { title: React.ReactNode; badge?: React.ReactNode; actions?: React.ReactNode; subtitle?: React.ReactNode }) {
  return (
    <div className="border-b border-line px-3 py-2">
      <div className="flex items-center gap-2">
        <h3 className="font-mono text-sm font-semibold">{title}</h3>
        {badge}
      </div>
      {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      {actions && <div className="mt-2 flex flex-wrap gap-1.5">{actions}</div>}
    </div>
  );
}

function useSeek() {
  const seek = useSim((s) => s.seek);
  const pause = useSim((s) => s.pause);
  return (tick: number) => {
    pause();
    seek(tick);
  };
}

export function relatedEvents(r: SessionRunner, id: Id, uptoTick: number, revealed: boolean): SimEvent[] {
  return r.eventsUpTo(uptoTick, revealed).filter((e) => eventObjects(e).includes(id));
}

// ---------------------------------------------------------------------------

function TrackDetail({ id }: { id: Id }) {
  const m = useMessages(M);
  const locale = useLocale();
  const vl = useValueLabel();
  const { runner, rev } = useRunner();
  const tick = useViewTick();
  const f = useFormat();
  const hints = usePrefs((s) => s.settings.beginnerHints);
  const revealed = useSim((s) => s.revealed);
  const seek = useSeek();
  const r = runner!;
  const rec = r.tracks.get(id);
  const live = r.frameAt(tick).tracks.find((t) => t.id === id);
  const snap = useMemo(() => live ?? (rec ? trackSnapshotFromRecord(rec, tick) : null), [live, rec, tick, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  const history = useMemo(() => (rec ? rec.history.filter((h) => h.tick <= tick).slice(-40).reverse() : []), [rec, tick, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  const events = useMemo(() => relatedEvents(r, id, tick, revealed), [r, id, tick, revealed, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  const truth = useMemo(() => (rec ? trackTruthOf({ ...rec, detectionIds: rec.detectionIds.filter((d) => (r.detectionById.get(d)?.tick ?? 0) <= tick) }, r.detectionById) : null), [rec, tick, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  const cfg = r.configAt(tick);

  const emitterCorrelation = useMemo(() => {
    if (!snap) return null;
    const scanTicks = Math.round(cfg.scan.scanPeriodS / TICK_S);
    const recs = r.recordsBetween(Math.max(0, tick - scanTicks), tick);
    if (!recs.length) return null;
    const groups = new Map<string, { n: number; sum: number; rf: number }>();
    for (const p of recs) {
      const key = String(Math.round(p.pwUs * 10)); // group by pulse width as a simple emitter proxy
      const d = deltaDeg(p.aoaDeg, snap.bearingDeg);
      if (Math.abs(d) > 3 * cfg.esm.aoaSigmaDeg) continue;
      const g = groups.get(key) ?? { n: 0, sum: 0, rf: 0 };
      g.n++;
      g.sum += d;
      g.rf += p.rfMHz;
      groups.set(key, g);
    }
    const best = [...groups.values()].sort((a, b) => b.n - a.n)[0];
    if (!best || best.n < 5) return null;
    return { n: best.n, meanOffset: best.sum / best.n, rf: best.rf / best.n };
  }, [snap, tick, rev]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!rec || rec.createdTick > tick) {
    return (
      <div>
        <Header title={id} />
        <div className="p-3">
          <Callout tone="warn" title={m.notPresent}>
            {rec ? (
              <>
                {m.initiatedAfter(id, fmtSimTime(tickToTime(rec.createdTick)), fmtSimTime(tickToTime(tick)))}
                <div className="mt-2">
                  <Button size="sm" onClick={() => seek(rec.createdTick)}>
                    {m.seekInit}
                  </Button>
                </div>
              </>
            ) : (
              <>{m.trackMissing}</>
            )}
          </Callout>
        </div>
      </div>
    );
  }
  if (!snap) return null;
  const ended = !live;
  const dets = rec.detectionIds.filter((d) => (r.detectionById.get(d)?.tick ?? Infinity) <= tick);

  return (
    <div className="text-xs">
      <Header
        title={id}
        badge={
          <>
            <TrackStateBadge state={snap.state} />
            {ended && <Badge tone="neutral">{m.notInActive}</Badge>}
          </>
        }
        subtitle={<>{m.trackSubtitle} · <Term id="track">{m.whatTrack}</Term></>}
        actions={
          <>
            <Link href={`/analyze/events?object=${id}`} className="inline-flex h-7 items-center gap-1 text-xs font-medium text-accent-strong hover:underline">
              <ExternalLink size={13} aria-hidden /> {m.events}
            </Link>
            <Link href="/analyze/signal" className="inline-flex h-7 items-center gap-1 text-xs font-medium text-accent-strong hover:underline">
              <Waves size={13} aria-hidden /> {m.measurementHistory}
            </Link>
            {/* Flagging is an investigation tool, not a step every scenario expects. */}
            <FlagAnomalyButton objectId={id} />
          </>
        }
      />
      {hints && (
        <div className="px-3 pt-2">
          <Explain>{STATE_EXPLAIN[locale][snap.state]}</Explain>
        </div>
      )}
      <Collapsible title={m.identityState}>
        <KV
          items={[
            { k: m.kinClass, v: vl("kinematicClass", snap.kinematicClass), title: m.kinClassTitle },
            { k: m.created, v: fmtSimTime(tickToTime(snap.createdTick)) },
            { k: m.lastUpdate, v: m.ago(fmtSimTime(tickToTime(snap.lastUpdateTick)), ((tick - snap.lastUpdateTick) * TICK_S).toFixed(1)) },
            { k: m.hitsMisses, v: `${snap.hits} / ${snap.misses}` },
            { k: m.consecMisses, v: m.ofAllowed(snap.consecutiveMisses, cfg.tracking.coastLimitScans) },
            { k: m.assocDets, v: dets.length },
          ]}
        />
        <div className="mt-2">
          <p className="mb-1 text-2xs text-faint">{m.stateTransitions}</p>
          <ol className="space-y-0.5">
            {rec.stateChanges
              .filter((c) => c.tick <= tick)
              .map((c, i) => (
                <li key={i} className="flex items-center gap-2 font-mono text-2xs">
                  <button type="button" className="text-accent hover:underline" onClick={() => seek(c.tick)} title={m.seekPause}>
                    {fmtSimTime(tickToTime(c.tick))}
                  </button>
                  <span className="text-faint">{c.from ? vl("trackState", c.from) : "∅"} →</span>
                  <span>{vl("trackState", c.to)}</span>
                </li>
              ))}
          </ol>
        </div>
      </Collapsible>
      <Collapsible title={m.currentEstimate}>
        <KV
          items={[
            { k: m.range, v: f.range(snap.rangeM) },
            { k: m.bearing, v: f.bearing(snap.bearingDeg) },
            { k: <Term id="radial-velocity">{m.radialVelDerived}</Term>, v: snap.hits < 2 ? m.noVelocity : f.speed(snap.radialVelocityMps, 1, true) },
            { k: m.speedHeading, v: snap.hits < 2 ? "—" : `${f.speed(snap.speedMps)} / ${f.bearing(snap.headingDeg)}` },
            { k: m.positionXY, v: `${(snap.x / 1000).toFixed(2)} / ${(snap.y / 1000).toFixed(2)} km` },
            { k: m.filter, v: `α ${cfg.tracking.alpha} · β ${cfg.tracking.beta}` },
          ]}
        />
      </Collapsible>
      <Collapsible title={m.historyTitle(history.length)}>
        <DataTable
          label={m.historyOf(id)}
          className="max-h-56 rounded border border-line"
          rows={history}
          rowKey={(h) => `${h.tick}-${h.kind}`}
          columns={[
            { key: "t", header: "T+", mono: true, render: (h) => fmtSimTime(h.t).slice(5) },
            { key: "k", header: m.colKind, render: (h) => <span className={h.kind === "miss" ? "text-warn" : undefined}>{vl("historyKind", h.kind)}</span> },
            { key: "d", header: m.colDetection, render: (h) => (h.detectionId ? <ObjLink id={h.detectionId} /> : <span className="text-faint">—</span>) },
            { key: "i", header: <Term id="innovation">{m.innovShort}</Term>, unit: "m", align: "right", mono: true, render: (h) => (h.innovationM == null ? "—" : <span className={h.innovationM > cfg.tracking.gateRadiusM * 0.6 ? "text-warn" : undefined}>{h.innovationM.toFixed(0)}</span>) },
            { key: "s", header: m.colState, render: (h) => vl("trackState", h.state) },
          ]}
        />
      </Collapsible>
      <Collapsible title={m.assocDetsCount(dets.length)} defaultOpen={false}>
        <div className="flex flex-wrap gap-x-2 gap-y-1">
          {dets.slice(-30).map((d) => (
            <ObjLink key={d} id={d} className="text-2xs" />
          ))}
          {dets.length > 30 && <span className="text-2xs text-faint">{m.earlier(dets.length - 30)}</span>}
        </div>
      </Collapsible>
      <Collapsible title={m.eventTimeline(events.length)}>
        <ul className="max-h-48 space-y-1 overflow-auto">
          {events.map((e) => (
            <li key={e.id} className="flex items-start gap-2">
              <button type="button" className="shrink-0 font-mono text-2xs text-accent hover:underline" onClick={() => useSim.getState().select({ kind: "event", id: e.id })}>
                {fmtSimTime(e.t).slice(5)}
              </button>
              <span className="font-mono text-2xs">{e.type}</span>
            </li>
          ))}
        </ul>
      </Collapsible>
      {emitterCorrelation && (
        <Collapsible title={m.emitterCorr} defaultOpen={false}>
          <Callout tone="accent" title={m.inferredNotRecorded}>
            {m.emitterCorrBody(emitterCorrelation.n, emitterCorrelation.meanOffset.toFixed(1), emitterCorrelation.rf.toFixed(0))}
          </Callout>
        </Collapsible>
      )}
      <Collapsible title={m.truthTitle} defaultOpen={false}>
        {truth && (
          <KV
            items={[
              { k: m.majoritySource, v: vl("source", truth.label) },
              { k: m.purity, v: `${(truth.purity * 100).toFixed(0)} %` },
            ]}
          />
        )}
        <p className="mt-1 text-xs text-muted">{m.truthDerived}</p>
      </Collapsible>
      <Collapsible title={m.procRefs} defaultOpen={false}>
        <ul className="space-y-1 text-2xs text-muted">
          <li>
            {m.procBefore}
            <Link className="text-accent hover:underline" href="/develop/pipeline?stage=track-manager">
              {m.trackManager}
            </Link>
            {m.procMid}
            <span className="font-mono">src/lib/sim/engine.ts → runTracker</span>
            {m.procAfter}
          </li>
          <li>{m.associationRule(cfg.tracking.gateRadiusM)}</li>
          <li>{m.confirmationRule(cfg.tracking.confirmHits, cfg.tracking.confirmWindow, cfg.tracking.coastLimitScans)}</li>
          <li>{m.schema} <Link className="text-accent hover:underline" href="/develop/api#TrackSnapshot">TrackSnapshot trk-syn/1.0</Link></li>
        </ul>
      </Collapsible>
    </div>
  );
}

// ---------------------------------------------------------------------------

function DetectionDetail({ id }: { id: Id }) {
  const m = useMessages(M);
  const vl = useValueLabel();
  const { runner, rev } = useRunner();
  const tick = useViewTick();
  const f = useFormat();
  const hints = usePrefs((s) => s.settings.beginnerHints);
  const revealed = useSim((s) => s.revealed);
  const seek = useSeek();
  const r = runner!;
  const d = r.detectionById.get(id);
  const events = useMemo(() => (d ? relatedEvents(r, id, r.headTick, revealed) : []), [d, id, revealed, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d)
    return (
      <div className="p-3">
        <Callout tone="warn" title={m.unknownDetection}>
          {m.notInSession(id)}
        </Callout>
      </div>
    );
  if (d.tick > tick)
    return (
      <div className="p-3">
        <Callout tone="warn" title={m.notYetProduced}>
          {m.producedAt(id, fmtSimTime(d.t))}
          <div className="mt-2">
            <Button size="sm" onClick={() => seek(d.tick)}>
              {m.seekDetection}
            </Button>
          </div>
        </Callout>
      </div>
    );
  const rec = d.associatedTrackId ? r.tracks.get(d.associatedTrackId) : undefined;
  const downstream = rec?.history.find((h) => h.detectionId === d.id);
  const sameTickTrackEvents = d.associatedTrackId ? r.eventsUpTo(r.headTick, revealed).filter((e) => e.tick === d.tick && e.refs.trackIds?.includes(d.associatedTrackId!) && !e.refs.detectionIds?.includes(d.id)) : [];
  const scn = r.scenario;

  return (
    <div className="text-xs">
      <Header
        title={id}
        badge={<SyntheticTag />}
        subtitle={<>{m.detSubtitle} · <Term id="detection">{m.whatDetection}</Term></>}
        actions={
          <>
            {d.associatedTrackId && (
              <Button size="sm" icon={Crosshair} onClick={() => useSim.getState().select({ kind: "track", id: d.associatedTrackId! })}>
                {m.selectId(d.associatedTrackId)}
              </Button>
            )}
            <FlagAnomalyButton objectId={id} />
          </>
        }
      />
      {hints && (
        <div className="px-3 pt-2">
          <Explain>
            {m.detExplain}
          </Explain>
        </div>
      )}
      <Collapsible title={m.identity}>
        <KV
          items={[
            { k: m.timestamp, v: fmtSimTime(d.t), note: m.quantised },
            { k: m.scan, v: d.scanId },
            { k: m.sourceSensor, v: m.simRadar },
            { k: m.scenarioSeed, v: `${scn.id} / ${scn.seed}` },
          ]}
        />
      </Collapsible>
      <Collapsible title={m.measuredProps}>
        <KV
          items={[
            { k: m.range, v: f.range(d.rangeM, 3), note: `σ ${d.rangeSigmaM.toFixed(1)} m (${m.model})` },
            { k: m.bearing, v: f.bearing(d.bearingDeg, 2), note: `σ ${d.bearingSigmaDeg.toFixed(2)}° (${m.model})` },
            { k: m.radialVelocity, v: f.speed(d.radialVelocityMps, 1, true), note: `σ 1.5 m/s (${m.model})` },
            { k: <Term id="snr">SNR</Term>, v: `${d.snrDb.toFixed(1)} dB`, note: m.realised },
          ]}
        />
      </Collapsible>
      <Collapsible title={m.assocDownstream}>
        {d.associatedTrackId ? (
          <div className="space-y-1.5">
            <p>
              {d.association === "initiated" ? m.initiatedNew : m.updatedExisting}
              <ObjLink id={d.associatedTrackId} />.
            </p>
            {downstream && (
              <KV
                items={[
                  { k: m.trackUpdateKind, v: vl("historyKind", downstream.kind) },
                  { k: m.innovation, v: downstream.innovationM == null ? m.innovNone : `${downstream.innovationM.toFixed(1)} m` },
                  { k: m.stateAfter, v: vl("trackState", downstream.state) },
                  { k: m.estimateAfter, v: `${f.range(Math.hypot(downstream.x, downstream.y))} ${f.bearing((Math.atan2(downstream.x, downstream.y) * 180) / Math.PI)}` },
                ]}
              />
            )}
          </div>
        ) : (
          <p className="text-muted">{m.notAssociated}</p>
        )}
      </Collapsible>
      <Collapsible title={m.relatedEvents(events.length + sameTickTrackEvents.length)}>
        <ul className="space-y-1">
          {events.map((e) => (
            <li key={e.id} className="flex gap-2">
              <ObjLink id={e.id} className="text-2xs" /> <span className="font-mono text-2xs">{e.type}</span> <Badge>{m.recorded}</Badge>
            </li>
          ))}
          {sameTickTrackEvents.map((e) => (
            <li key={e.id} className="flex gap-2">
              <ObjLink id={e.id} className="text-2xs" /> <span className="font-mono text-2xs">{e.type}</span> <Badge tone="warn" title={m.sameTickTitle}>{m.inferred}</Badge>
            </li>
          ))}
          {!events.length && !sameTickTrackEvents.length && <li className="text-faint">{m.noEventsDet}</li>}
        </ul>
      </Collapsible>
      <Collapsible title={m.truthTitle}>
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-1.5">
            <SourceBadge source={d.truth.source} />
            {d.truth.merged && <Badge tone="warn">{m.merged}</Badge>}
            {d.truth.rangeFolded && <Badge tone="warn">{m.rangeFolded}</Badge>}
            {revealed && d.truth.faultIds.length > 0 && <Badge tone="err">{m.faultBadge(d.truth.faultIds.join(", "))}</Badge>}
          </div>
          {d.truth.targetIds.length > 0 && (
            <p>
              {m.targets}{" "}
              {d.truth.targetIds.map((t) => (
                <ObjLink key={t} id={t} className="mr-1" />
              ))}
            </p>
          )}
          {!revealed && scn.faults.length > 0 && <p className="text-xs text-muted">{m.faultHidden}</p>}
        </div>
      </Collapsible>
    </div>
  );
}

// ---------------------------------------------------------------------------

export function EventDetail({ id, showSeek = true }: { id: Id; showSeek?: boolean }) {
  const m = useMessages(M);
  const vl = useValueLabel();
  const { runner, rev } = useRunner();
  const revealed = useSim((s) => s.revealed);
  const seek = useSeek();
  const r = runner!;
  const e = r.getEvent(id);
  const eventText = useEventMessage(r.scenario);
  const related = useMemo(() => {
    if (!e) return { explicit: [] as SimEvent[], inferred: [] as SimEvent[] };
    const all = r.eventsUpTo(r.headTick, revealed);
    const explicit = all.filter((x) => x.id !== e.id && (x.correlationId === e.correlationId || x.causedBy === e.id || e.causedBy === x.id) && e.correlationId !== "OPERATOR" && !e.correlationId.startsWith("SCAN"));
    const objs = new Set(eventObjects(e));
    const inferred = all.filter((x) => x.id !== e.id && !explicit.includes(x) && Math.abs(x.tick - e.tick) <= 1 && eventObjects(x).some((o) => objs.has(o)));
    return { explicit: explicit.slice(0, 20), inferred: inferred.slice(0, 20) };
  }, [e, revealed, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!e || (e.hidden && !revealed))
    return (
      <div className="p-3">
        <Callout tone="warn" title={m.eventUnavailable}>
          {m.eventNotAvail(id, !!e?.hidden)}
        </Callout>
      </div>
    );
  return (
    <div className="text-xs">
      <Header
        title={e.id}
        badge={<SeverityBadge severity={e.severity} />}
        subtitle={<span className="font-mono">{e.type}</span>}
        actions={
          showSeek ? (
            <Button size="sm" onClick={() => seek(e.tick)} title={m.seekTitle}>
              {m.seekTo(fmtSimTime(e.t))}
            </Button>
          ) : undefined
        }
      />
      <div className="space-y-2 px-3 py-2">
        <p className="text-fg">{eventText(e)}</p>
        <KV
          items={[
            { k: m.time, v: fmtSimTime(e.t) },
            { k: m.tick, v: e.tick },
            { k: m.category, v: vl("category", e.category) },
            { k: m.origin, v: vl("origin", e.origin) },
            { k: <Term id="correlation-id">{m.correlationId}</Term>, v: e.correlationId },
            { k: m.causedBy, v: e.causedBy ?? "—" },
          ]}
        />
        {e.hidden && <Callout tone="err" title={m.injectedFaultEvent}>{m.hiddenShown}</Callout>}
      </div>
      <Collapsible title={m.refObjects}>
        {eventObjects(e).length ? (
          <div className="flex flex-wrap gap-2">
            {eventObjects(e).map((o) => (
              <ObjLink key={o} id={o} />
            ))}
          </div>
        ) : (
          <p className="text-faint">{m.noObjRefs}</p>
        )}
      </Collapsible>
      <Collapsible title={m.payload}>
        <JsonView value={e.payload} />
      </Collapsible>
      <Collapsible title={m.relatedEvents(related.explicit.length + related.inferred.length)}>
        <ul className="space-y-1">
          {related.explicit.map((x) => (
            <li key={x.id} className="flex items-center gap-2">
              <ObjLink id={x.id} className="text-2xs" />
              <span className="font-mono text-2xs">{x.type}</span>
              <Badge title={m.sharesCorr}>{m.recorded}</Badge>
            </li>
          ))}
          {related.inferred.map((x) => (
            <li key={x.id} className="flex items-center gap-2">
              <ObjLink id={x.id} className="text-2xs" />
              <span className="font-mono text-2xs">{x.type}</span>
              <Badge tone="warn" title={m.sameObjs}>{m.inferred}</Badge>
            </li>
          ))}
          {!related.explicit.length && !related.inferred.length && <li className="text-faint">{m.noRelated}</li>}
        </ul>
      </Collapsible>
    </div>
  );
}

// ---------------------------------------------------------------------------

function TargetDetail({ id }: { id: Id }) {
  const m = useMessages(M);
  const vl = useValueLabel();
  const { runner, rev } = useRunner();
  const tick = useViewTick();
  const f = useFormat();
  const r = runner!;
  const scenario = useLocalizedScenario(r.scenario);
  const spec = scenario.targets.find((t) => t.id === id);
  const snap = r.frameAt(tick).targets.find((t) => t.id === id);
  const profile = spec ? findTargetProfile(spec.profileId, r.libs.targets) : undefined;
  const emitter = findEmitter(profile?.emitterId ?? null, r.libs.emitters);
  const tracks = useMemo(() => {
    const out: string[] = [];
    for (const rec of r.tracks.values()) {
      if (rec.createdTick > tick) continue;
      const t = trackTruthOf({ ...rec, detectionIds: rec.detectionIds.filter((d) => (r.detectionById.get(d)?.tick ?? 0) <= tick) }, r.detectionById);
      if (t.label === id && t.detections >= 2) out.push(rec.id);
    }
    return out;
  }, [id, tick, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!spec) return <div className="p-3 text-faint">{m.unknownTarget(id)}</div>;
  return (
    <div className="text-xs">
      <Header title={id} badge={<Badge tone="truth">{m.truthBadge}</Badge>} subtitle={<>{spec.label} · <Term id="target">{m.whatTarget}</Term></>} />
      <div className="px-3 pt-2">
        <Callout tone="truth">{m.targetCallout}</Callout>
      </div>
      <Collapsible title={m.profile}>
        <KV
          items={[
            { k: m.profile, v: profile ? `${profile.id}` : spec.profileId },
            { k: m.category, v: profile ? vl("targetCategory", profile.category) : "—" },
            { k: m.meanRcs, v: profile ? `${(profile.rcsM2 * spec.rcsScale).toFixed(2)} m²` : "—" },
            { k: m.scenarioSpeed, v: f.speed(spec.speedMps) },
            { k: m.emitter, v: emitter ? emitter.id : m.none },
            { k: m.jammer, v: (r.scenario.jammers ?? []).filter((j) => j.platformId === id).map((j) => m.jammerFrom(j.id, fmtSimTime(j.startS))).join(", ") || m.none },
            { k: m.activeFrom, v: fmtSimTime(spec.startS) },
          ]}
        />
      </Collapsible>
      <Collapsible title={m.trueState}>
        {snap?.active ? (
          <KV
            items={[
              { k: m.range, v: f.range(snap.rangeM) },
              { k: m.bearing, v: f.bearing(snap.bearingDeg) },
              { k: m.radialVelocity, v: f.speed(snap.radialVelocityMps, 1, true) },
              { k: m.positionXY, v: `${(snap.x / 1000).toFixed(2)} / ${(snap.y / 1000).toFixed(2)} km` },
            ]}
          />
        ) : (
          <p className="text-faint">{m.notActive}</p>
        )}
      </Collapsible>
      <Collapsible title={m.labelledTracks}>
        {tracks.length ? (
          <div className="flex flex-wrap gap-2">
            {tracks.map((t) => (
              <ObjLink key={t} id={t} />
            ))}
          </div>
        ) : (
          <p className="text-faint">{m.noLabelled}</p>
        )}
      </Collapsible>
    </div>
  );
}

// ---------------------------------------------------------------------------

function RecordDetail({ id }: { id: Id }) {
  const m = useMessages(M);
  const vl = useValueLabel();
  const schemaDocs = useSchemaDocs();
  const { runner } = useRunner();
  const r = runner!;
  const rec = r.recordById.get(id);
  const doc = schemaDocs.find((s) => s.name === "PdwRecord")!;
  if (!rec) return <div className="p-3 text-faint">{m.unknownRecord(id)}</div>;
  return (
    <div className="text-xs">
      <Header
        title={id}
        badge={<SyntheticTag text={m.syntheticPdw} />}
        subtitle={m.recordSubtitle}
        actions={
          <Link href="/analyze/signal" className="inline-flex h-7 items-center gap-1 text-xs font-medium text-accent-strong hover:underline">
            <Waves size={13} aria-hidden /> {m.openSignal}
          </Link>
        }
      />
      <div className="space-y-2 px-3 py-2">
        <KV
          items={[
            { k: "TOA", v: `${rec.toaS.toFixed(7)} s` },
            { k: "RF", v: `${rec.rfMHz.toFixed(2)} MHz` },
            { k: "PW", v: `${rec.pwUs.toFixed(3)} µs` },
            { k: "PA", v: `${rec.paDbm.toFixed(1)} dBm` },
            { k: "AOA", v: `${rec.aoaDeg.toFixed(2)}°` },
            { k: m.modulation, v: vl("modulation", rec.modulation) },
          ]}
        />
        <p className="text-xs text-muted">{doc.description}</p>
      </div>
      <Collapsible title={m.truthTitle} defaultOpen={false}>
        <KV
          items={[
            { k: m.emitter, v: rec.truth.emitterId },
            { k: m.carrierTarget, v: <ObjLink id={rec.truth.targetId} /> },
            { k: m.offBoresight, v: `${rec.truth.offBoresightDeg.toFixed(1)}°` },
          ]}
        />
      </Collapsible>
    </div>
  );
}

// ---------------------------------------------------------------------------
function EmitterDetail({ id }: { id: Id }) {
  const m = useMessages(M);
  const vl = useValueLabel();
  const { runner, rev } = useRunner();
  const tick = useViewTick();
  const f = useFormat();
  const revealed = useSim((st) => st.revealed);
  const r = runner!;
  const frame = r.frameAt(tick);
  const em = frame.esTracks.find((t) => t.id === id);
  const events = useMemo(() => relatedEvents(r, id, tick, revealed), [id, tick, rev, revealed]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!em) return <div className="p-3 text-faint">{m.emitterMissing(id)}</div>;
  const gate = Math.max(3 * r.configAt(tick).esm.aoaSigmaDeg, 4);
  const nearTracks = frame.tracks.filter((t) => t.state !== "tentative" && Math.abs(deltaDeg(t.bearingDeg, em.aoaDeg)) <= gate);
  const truthEmitter = majorityEmitter(em);
  const idBadge =
    em.identity == null ? <Badge tone="neutral">{m.identifying}</Badge> : em.identity === "unknown" ? <Badge tone="warn">{m.unknown}</Badge> : <Badge tone="ok">{em.identity}</Badge>;
  return (
    <div className="text-xs">
      <Header
        title={id}
        badge={idBadge}
        subtitle={<>{m.emSubtitle} · <Term id="es">{m.whatEs}</Term></>}
        actions={
          <Link href="/analyze/signal" className="inline-flex h-7 items-center gap-1 text-xs font-medium text-accent-strong hover:underline">
            <Waves size={13} aria-hidden /> {m.openSignal}
          </Link>
        }
      />
      <div className="px-3 pt-2">
        <Explain>
          {em.identity == null
            ? m.tooFew
            : em.identity === "unknown"
              ? m.unknownExplain
              : m.identifiedExplain(em.identity)}
        </Explain>
      </div>
      <Collapsible title={m.measuredParams}>
        <KV
          items={[
            { k: m.aoa, v: f.bearing(em.aoaDeg), note: m.passiveNote },
            { k: m.pulsesSorted, v: em.pulses },
            { k: "RF", v: em.rfChannels > 1 ? `${em.rfMinMHz.toFixed(0)}–${em.rfMaxMHz.toFixed(0)} MHz` : `${em.rfMeanMHz.toFixed(1)} MHz`, note: em.rfChannels > 1 ? m.freqAgile(em.rfChannels) : m.fixedFreq },
            { k: m.pulseWidth, v: `${em.pwUs.toFixed(2)} µs` },
            { k: "PRI", v: em.priUs.length ? `${em.priUs.map((p) => p.toFixed(0)).join(" / ")} µs` : "—", note: vl("priType", em.priType) },
            { k: m.firstLast, v: `${fmtSimTime(tickToTime(em.firstTick))} / ${fmtSimTime(tickToTime(em.lastTick))}` },
          ]}
        />
      </Collapsible>
      <Collapsible title={m.libComparison}>
        {em.candidates.length ? (
          <>
            <table className="w-full text-2xs">
              <thead className="text-left text-faint">
                <tr>
                  <th className="py-0.5 font-medium">{m.libEmitter}</th>
                  <th className="py-0.5 text-right font-medium">RF</th>
                  <th className="py-0.5 text-right font-medium">PW</th>
                  <th className="py-0.5 text-right font-medium">PRI</th>
                  <th className="py-0.5 text-right font-medium">{m.score}</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {em.candidates.map((c) => (
                  <tr key={c.emitterId} className={c.emitterId === em.identity ? "text-ok" : undefined}>
                    <td className="py-0.5">{c.emitterId}</td>
                    <td className="py-0.5 text-right">{c.rfMatch.toFixed(2)}</td>
                    <td className="py-0.5 text-right">{c.pwMatch.toFixed(2)}</td>
                    <td className="py-0.5 text-right">{c.priMatch.toFixed(2)}</td>
                    <td className="py-0.5 text-right">{c.score.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-1 text-xs text-muted">
              {m.scoreExplain(ES_IDENTIFY_SCORE.toFixed(2))}
            </p>
          </>
        ) : (
          <p className="text-faint">{m.notCompared}</p>
        )}
      </Collapsible>
      <Collapsible title={m.radarOnBearing}>
        {nearTracks.length ? (
          <div className="flex flex-wrap gap-2">
            {nearTracks.map((t) => (
              <ObjLink key={t.id} id={t.id} />
            ))}
          </div>
        ) : (
          <p className="text-faint">{m.noRadarTrack(gate.toFixed(0))}</p>
        )}
        <p className="mt-1 text-xs text-muted">{m.bearingMatch}</p>
      </Collapsible>
      <Collapsible title={m.relatedEvents(events.length)} defaultOpen={false}>
        <ul className="space-y-1">
          {events.slice(-12).map((e) => (
            <li key={e.id} className="flex gap-2">
              <span className="font-mono text-faint">{fmtSimTime(e.t)}</span>
              <ObjLink id={e.id} />
              <span className="truncate text-muted">{e.type}</span>
            </li>
          ))}
        </ul>
      </Collapsible>
      <Collapsible title={m.truthTitle} defaultOpen={false}>
        <KV
          items={[
            { k: m.pulsesByEmitter, v: Object.entries(em.truth.emitters).map(([k, v]) => `${k}: ${v}`).join(", ") },
            { k: m.carrierTargets, v: em.truth.targetIds.map((t) => <ObjLink key={t} id={t} className="mr-1" />) },
            { k: m.identityCorrect, v: em.identity == null ? "—" : em.identity === "unknown" ? (r.libs.emitters.find((e) => e.id === truthEmitter)?.esCatalogued === false ? m.yesNotInLib : m.noShouldId) : em.identity === truthEmitter ? m.yes : m.noTruth(String(truthEmitter)) },
          ]}
        />
      </Collapsible>
    </div>
  );
}

"use client";
import type { ReactNode } from "react";
import { Badge, PageHeader, Panel } from "@/components/ui/primitives";
import type { EventType } from "@/lib/domain/types";
import { PARAM_DEFS } from "@/lib/sim/config";
import { MAX_CLUTTER_PER_PATCH_TICK, MAX_DETECTIONS_PER_TICK, PDW_BURSTS_PER_TICK, PDW_PULSES_PER_BURST } from "@/lib/sim/engine";
import { type Locale, messages, useLocale, useMessages } from "@/i18n";
import { useApiEndpoints } from "@/i18n/content/api";
import { useParamText } from "@/i18n/content/config";
import { useSchemaDocs } from "@/i18n/content/schemas";

const EVENT_DOCS: Record<Locale, Record<EventType, string>> = {
  en: {
    SCENARIO_STARTED: "Session created at tick 0; payload has scenario ID, seed, duration and tick length.",
    SCENARIO_COMPLETED: "Head reached the scenario duration; payload has final counts.",
    SCENARIO_NOTE: "Annotation from the scenario timeline, or an operator reveal.",
    CLUTTER_PATCH_CHANGED: "Timeline activated or deactivated a clutter patch.",
    TARGET_ENTERED: "Truth: target became active (simulation-only knowledge).",
    TARGET_EXITED: "Truth: target reached the end of its path or end time.",
    TRACK_INITIATED: "Unassociated detection started a tentative track.",
    TRACK_CONFIRMED: "Tentative track met M-of-N; payload has the hit window.",
    TRACK_COASTING: "Confirmed track missed an expected update.",
    TRACK_RECOVERED: "Coasting track re-associated with a detection.",
    TRACK_LOST: "Coasting track exceeded the coast limit.",
    TRACK_DROPPED: "Tentative track can no longer reach M hits in N opportunities.",
    ASSOCIATION_AMBIGUITY: "A detection fell inside ≥2 established track gates; payload lists candidates and distances.",
    UNRESOLVED_TARGETS: "Targets within one resolution cell and beamwidth produced one merged detection.",
    RANGE_FOLDED: "Echo beyond the unambiguous range appeared at a folded range (throttled per target).",
    DETECTION_CAP_REACHED: "Detection output was capped in a tick (false detections discarded).",
    PARAMETER_CHANGED: "Configuration change by operator (OPR-) or scenario timeline (EVT-); payload includes predicted effects.",
    FAULT_ACTIVE: "Injected fault became active. Hidden until the session is revealed.",
    SESSION_PAUSED: "Operator paused playback.",
    SESSION_RESUMED: "Operator resumed playback.",
    OBJECTIVE_COMPLETED: "Training objective satisfied.",
    ANOMALY_FLAGGED: "Operator flagged a suspected anomaly.",
    JAMMING_STARTED: "Truth: a scenario jammer started transmitting noise.",
    JAMMING_STOPPED: "Truth: a scenario jammer stopped transmitting.",
    JAM_STROBE: "The radar sees raised noise at a bearing: a jamming strobe (bearing known, range unknown).",
    BURN_THROUGH: "A jamming platform's echo was detected despite its jamming; payload has range, J/N and S/(J+N).",
    EMITTER_DETECTED: "ES sorting formed a new emitter track from enough pulses at one AOA and pulse width.",
    EMITTER_IDENTIFIED: "An emitter track matched an ES library entry; payload lists scored candidates.",
    EMITTER_UNKNOWN: "An emitter track matched no ES library entry well enough.",
    EMITTER_LOST: "No pulses were received for an emitter track for the lost timeout.",
  },
  tr: {
    SCENARIO_STARTED: "Oturum 0. adımda oluşturuldu. Payload'da senaryo kimliği, tohum, süre ve adım uzunluğu bulunur.",
    SCENARIO_COMPLETED: "Canlı uç senaryo süresinin sonuna ulaştı. Payload'da son sayımlar bulunur.",
    SCENARIO_NOTE: "Senaryo zaman çizelgesinden gelen not ya da operatörün açığa çıkarma işlemi.",
    CLUTTER_PATCH_CHANGED: "Zaman çizelgesi bir kargaşa bölgesini etkinleştirdi ya da devre dışı bıraktı.",
    TARGET_ENTERED: "Gerçek durum: hedef etkinleşti (bu bilgiyi yalnızca simülasyon bilir).",
    TARGET_EXITED: "Gerçek durum: hedef rotasının sonuna ya da bitiş zamanına ulaştı.",
    TRACK_INITIATED: "Hiçbir izle ilişkilendirilmeyen bir tespit, geçici iz başlattı.",
    TRACK_CONFIRMED: "Geçici iz N taramada M koşulunu sağladı. Payload'da isabet penceresi bulunur.",
    TRACK_COASTING: "Onaylı iz beklenen güncellemeyi alamadı.",
    TRACK_RECOVERED: "Kör takipteki iz yeniden bir tespitle ilişkilendirildi.",
    TRACK_LOST: "Kör takipteki iz, kör takip sınırını aştı.",
    TRACK_DROPPED: "Geçici iz artık N fırsatta M isabete ulaşamıyor.",
    ASSOCIATION_AMBIGUITY: "Bir tespit, kurulu en az iki izin ilişkilendirme kapısına birden düştü. Payload'da adaylar ve uzaklıkları listelenir.",
    UNRESOLVED_TARGETS: "Aynı çözünürlük hücresinde ve hüzme genişliği içinde kalan hedefler tek bir birleşik tespit üretti.",
    RANGE_FOLDED: "Belirsizliksiz menzilin ötesindeki bir yankı, katlanmış menzilde göründü (her hedef için seyrek kaydedilir).",
    DETECTION_CAP_REACHED: "Bir adımda tespit çıktısı üst sınıra takıldı (yanlış tespitler atıldı).",
    PARAMETER_CHANGED: "Operatörün (OPR-) ya da senaryo zaman çizelgesinin (EVT-) yaptığı yapılandırma değişikliği. Payload'da öngörülen etkiler de bulunur.",
    FAULT_ACTIVE: "Enjekte edilen hata devreye girdi. Oturum açığa çıkarılana kadar gizli kalır.",
    SESSION_PAUSED: "Operatör oynatmayı duraklattı.",
    SESSION_RESUMED: "Operatör oynatmayı sürdürdü.",
    OBJECTIVE_COMPLETED: "Eğitim görevi tamamlandı.",
    ANOMALY_FLAGGED: "Operatör, şüphelendiği bir anomaliyi işaretledi.",
    JAMMING_STARTED: "Gerçek durum: senaryodaki bir karıştırıcı gürültü yayınına başladı.",
    JAMMING_STOPPED: "Gerçek durum: senaryodaki bir karıştırıcı yayını kesti.",
    JAM_STROBE: "Radar belirli bir kerterizde gürültü artışı görüyor: karıştırma strobu (kerteriz bilinir, menzil bilinmez).",
    BURN_THROUGH: "Karıştırma yapan platformun yankısı, karıştırmaya rağmen tespit edildi. Payload'da menzil, J/N ve S/(J+N) bulunur.",
    EMITTER_DETECTED: "Aynı AOA ve darbe genişliğinde yeterli sayıda darbe toplandı; ED darbe ayrıştırması bunlardan yeni bir yayıcı izi oluşturdu.",
    EMITTER_IDENTIFIED: "Yayıcı izi, ED kütüphanesindeki bir kayıtla eşleşti. Payload'da puanlanan adaylar listelenir.",
    EMITTER_UNKNOWN: "Yayıcı izi, ED kütüphanesindeki hiçbir kayıtla yeterince eşleşmedi.",
    EMITTER_LOST: "Kayıp zaman aşımı süresince yayıcı izine ait darbe alınmadı.",
  },
};

const code = (s: string) => <code className="font-mono">{s}</code>;
const c = (s: string) => <code>{s}</code>;

/** Rich documentation blocks (JSX with inline code), per locale. */
const DOCS: Record<Locale, { conventions: ReactNode[]; apiIntro: ReactNode; faultsIntro: string; faultBearing: ReactNode; faultRange: ReactNode; model: (n: { maxDet: number; maxClutter: number; bursts: number; pulses: number }) => ReactNode[] }> = {
  en: {
    conventions: [
      <><b className="text-fg">Time basis:</b> simulation seconds since scenario start (T+). The engine steps in ticks of 0.1 s, and every record carries both {code("tick")} and {code("t")}.</>,
      <><b className="text-fg">Canonical units:</b> metres, m/s, degrees (bearing 0° = north, clockwise), dB/dBm. PDW-style fields use MHz and µs, as named. Display conversion (km/NM, kn) happens only in the UI formatting layer.</>,
      <><b className="text-fg">Coordinates:</b> radar at origin, x = east, y = north. Radial velocity is positive when opening.</>,
      <><b className="text-fg">Stable IDs:</b> TGT-nn, DET-nnnnnn, TRK-nnnn, EVT-nnnnnn, OPR-nnnn, PDW-nnnnnnn, SCAN-nnnn, PCH-nnnn. Simulation IDs are deterministic for a given scenario, seed and operator parameter history.</>,
      <><b className="text-fg">Truth fields</b> ({code("truth.*")}) are simulation-only. A real processing chain would not have them.</>,
      <><b className="text-fg">Persistence:</b> client-only. Saved sessions store the scenario snapshot, seed, operator parameter changes, operator events and flags in localStorage. Logs are regenerated deterministically on load.</>,
    ],
    apiIntro: (
      <>
        There is no network server. {code("handleApiRequest(ctx, { method, path, body })")} returns {code("{ status, body }")}. Errors use {code("{ error: { code, message, details? } }")} with status 400 BAD_REQUEST, 404 NOT_FOUND, 405 METHOD_NOT_ALLOWED, 409 CONFLICT/READ_ONLY or 503 NO_SESSION. Try it in the Developer Playground.
      </>
    ),
    faultsIntro: "Faults are documented, deterministic measurement inconsistencies used for debugging exercises. They are defined in the scenario and emit a hidden FAULT_ACTIVE event when they start.",
    faultBearing: <>From {c("startS")}, adds {c("biasDeg")} to the measured bearing of detections whose bearing lies in [{c("bearingMinDeg")}, {c("bearingMaxDeg")}]. Simulates a mis-applied calibration table.</>,
    faultRange: <>From {c("startS")}, adds {c("offsetM")} to the measured range of detections in the bearing sector. Simulates a timing or offset error.</>,
    model: (n) => [
      "2-D scenario (no altitude, elevation, earth curvature, multipath or propagation anomalies). Targets move at constant speed along polylines.",
      "Detection: Swerling-1 single-look Pd = Pfa^(1/(1+SNR)). SNR comes from a lumped illustrative radar equation relative to 1 m² at 30 km, with integration and pulse-energy gains relative to the default configuration.",
      "Detections are quantised to the 100 ms tick. Measurement noise is Gaussian, with σ derived from SNR. Doppler ambiguity and blind speeds are not modelled.",
      "Clutter is homogeneous within rectangular range/bearing patches and is not spatially persistent between scans. The clutter filter attenuates CNR uniformly.",
      `Output caps: at most ${n.maxDet} detections per tick and ${n.maxClutter} clutter detections per patch per tick. Capping is reported with DETECTION_CAP_REACHED.`,
      "Tracker: greedy nearest neighbour (not JPDA/MHT), fixed-gain α-β filter, M-of-N confirmation, coast limit. It does no classification. “Kinematic class” is a speed bucket.",
      `Passive receiver: co-located with the radar; it records pulses and does not sort them itself (deinterleaving happens in the ES Processor stage). It records ${n.bursts} bursts × ${n.pulses} pulses per tick per emitter. Emitter-to-track correlation in the inspector is inferred from AOA and is never recorded.`,
      "All target and emitter profiles are invented, with round illustrative values. Nothing in this tool represents a real system.",
    ],
  },
  tr: {
    conventions: [
      <><b className="text-fg">Zaman tabanı:</b> senaryo başlangıcından bu yana geçen simülasyon saniyesi (T+). Motor 0,1 s&apos;lik adımlarla ilerler; her kayıtta hem {code("tick")} hem {code("t")} bulunur.</>,
      <><b className="text-fg">Kanonik birimler:</b> metre, m/s, derece (kerteriz 0° = kuzey, saat yönünde), dB/dBm. PDW benzeri alanlar, adlarında belirtildiği gibi MHz ve µs kullanır. Gösterim için birim dönüşümü (km/NM, kn) yalnızca arayüzün biçimlendirme katmanında yapılır.</>,
      <><b className="text-fg">Koordinatlar:</b> radar orijindedir; x doğuyu, y kuzeyi gösterir. Radyal hız, hedef uzaklaşırken pozitiftir.</>,
      <><b className="text-fg">Kalıcı kimlikler:</b> TGT-nn, DET-nnnnnn, TRK-nnnn, EVT-nnnnnn, OPR-nnnn, PDW-nnnnnnn, SCAN-nnnn, PCH-nnnn. Senaryo, tohum ve operatörün parametre değişiklikleri aynı kaldıkça simülasyon kimlikleri de aynı üretilir.</>,
      <><b className="text-fg">Gerçek durum alanları</b> ({code("truth.*")}) yalnızca simülasyonda vardır. Sahadaki bir işleme zincirinde bu alanlar bulunmaz.</>,
      <><b className="text-fg">Kalıcılık:</b> yalnızca istemci tarafında. Kayıtlı oturumlar senaryonun anlık görüntüsünü, tohumu, operatörün parametre değişikliklerini, operatör olaylarını ve işaretleri localStorage&apos;da saklar. Günlükler, oturum yüklenirken deterministik olarak yeniden üretilir.</>,
    ],
    apiIntro: (
      <>
        Ağ sunucusu yoktur. {code("handleApiRequest(ctx, { method, path, body })")} çağrısı {code("{ status, body }")} döndürür. Hata yanıtları {code("{ error: { code, message, details? } }")} biçimindedir; durum kodu 400 BAD_REQUEST, 404 NOT_FOUND, 405 METHOD_NOT_ALLOWED, 409 CONFLICT/READ_ONLY ya da 503 NO_SESSION olur. İstekleri Geliştirici Deneme Alanı&apos;nda deneyebilirsiniz.
      </>
    ),
    faultsIntro: "Hatalar, hata ayıklama alıştırmaları için hazırlanmış, belgelenmiş ve deterministik ölçüm tutarsızlıklarıdır. Senaryoda tanımlanırlar ve başladıkları anda gizli bir FAULT_ACTIVE olayı üretirler.",
    faultBearing: <>{c("startS")} anından itibaren, kerterizi [{c("bearingMinDeg")}, {c("bearingMaxDeg")}] aralığında kalan tespitlerin ölçülen kerterizine {c("biasDeg")} ekler. Yanlış uygulanmış bir kalibrasyon tablosunu temsil eder.</>,
    faultRange: <>{c("startS")} anından itibaren, kerteriz sektöründeki tespitlerin ölçülen menziline {c("offsetM")} ekler. Zamanlama ya da ofset hatasını temsil eder.</>,
    model: (n) => [
      "Senaryo iki boyutludur: irtifa, yükseliş açısı, dünyanın eğriliği, çok yollu yayılım ve yayılım anomalileri modellenmez. Hedefler kırık çizgi rotalar boyunca sabit hızla ilerler.",
      "Tespit: Swerling-1, tek bakışta Pd = Pfa^(1/(1+SNR)). SNR, 30 km'deki 1 m²'lik hedefe göre ölçeklenmiş, sabitleri toplu ele alınan örnek amaçlı bir radar denkleminden hesaplanır. Entegrasyon ve darbe enerjisi kazançları varsayılan yapılandırmaya görelidir.",
      "Tespitler 100 ms'lik adıma yuvarlanır. Ölçüm gürültüsü Gauss dağılımlıdır; σ değeri SNR'den türetilir. Doppler belirsizliği ve kör hızlar modellenmez.",
      "Kargaşa, dikdörtgen menzil/kerteriz bölgeleri içinde homojendir ve taramadan taramaya uzamsal olarak kalıcı değildir. Kargaşa filtresi CNR'yi her yerde aynı oranda zayıflatır.",
      `Çıktı sınırları: her adımda en çok ${n.maxDet} tespit, her kargaşa bölgesinde adım başına en çok ${n.maxClutter} kargaşa tespiti. Sınıra takılınca DETECTION_CAP_REACHED olayı kaydedilir.`,
      "İz takipçisi: açgözlü en yakın komşu (JPDA/MHT değil), sabit kazançlı α-β filtresi, N taramada M onayı ve kör takip sınırı. Sınıflandırma yapmaz; “kinematik sınıf” yalnızca bir hız aralığıdır.",
      `Pasif alıcı: radarla aynı yerdedir; darbeleri kaydeder ama kendisi ayrıştırmaz (darbe ayrıştırma ED İşlemcisi aşamasında yapılır). Her yayıcı için adım başına ${n.bursts} demet × ${n.pulses} darbe kaydeder. Denetçide gösterilen yayıcı-iz eşleştirmesi AOA'dan çıkarılır, hiçbir zaman kayda geçmez.`,
      "Tüm hedef ve yayıcı profilleri uydurmadır; değerler yuvarlak ve örnek amaçlıdır. Bu araçtaki hiçbir şey gerçek bir sistemi temsil etmez.",
    ],
  },
};

const M = messages({
  en: {
    title: "API & Schema Reference",
    description: "Data contracts between the logical modules of the simulator, the in-process local API, and the assumptions of the synthetic model.",
    onThisPage: "On this page",
    tocConventions: "Conventions",
    tocSchemas: "Record schemas",
    tocApi: "Local API",
    tocEvents: "Event types",
    tocConfig: "Configuration paths",
    tocFaults: "Fault kinds",
    tocModel: "Model & limitations",
    producedBy: (version: string, producer: string) => `${version} · produced by ${producer}`,
    field: "Field",
    type: "Type",
    unit: "Unit",
    descriptionCol: "Description",
    apiSubtitle: "In-process request handler (src/lib/sim/api.ts) with HTTP-like semantics",
    method: "Method",
    path: "Path",
    queryBody: "Query / body",
    response: "Response",
    range: "Range",
  },
  tr: {
    title: "API ve Şema Referansı",
    description: "Simülatörün mantıksal modülleri arasındaki veri sözleşmeleri, uygulamanın içinde çalışan yerel API ve sentetik modelin varsayımları.",
    onThisPage: "Bu sayfada",
    tocConventions: "Genel kurallar",
    tocSchemas: "Kayıt şemaları",
    tocApi: "Yerel API",
    tocEvents: "Olay türleri",
    tocConfig: "Yapılandırma yolları",
    tocFaults: "Hata türleri",
    tocModel: "Model ve sınırlamalar",
    producedBy: (version: string, producer: string) => `${version} · kaynak: ${producer}`,
    field: "Alan",
    type: "Tür",
    unit: "Birim",
    descriptionCol: "Açıklama",
    apiSubtitle: "HTTP benzeri çalışan, uygulama içi istek işleyici (src/lib/sim/api.ts)",
    method: "Metot",
    path: "Yol",
    queryBody: "Sorgu / gövde",
    response: "Yanıt",
    range: "Aralık",
  },
});

export default function ApiReferencePage() {
  const m = useMessages(M);
  const locale = useLocale();
  const schemaDocs = useSchemaDocs();
  const endpoints = useApiEndpoints();
  const paramText = useParamText();
  const docs = DOCS[locale];
  const eventDocs = EVENT_DOCS[locale];
  const toc: [string, string][] = [
    ["conventions", m.tocConventions],
    ["schemas", m.tocSchemas],
    ["api", m.tocApi],
    ["events", m.tocEvents],
    ["config", m.tocConfig],
    ["faults", m.tocFaults],
    ["model", m.tocModel],
  ];
  return (
    <div>
      <PageHeader title={m.title} description={m.description} />
      <div className="grid gap-6 p-5 xl:grid-cols-[200px_1fr]">
        <nav aria-label={m.onThisPage} className="xl:sticky xl:top-4 xl:self-start">
          <ul className="space-y-1 text-xs">
            {toc.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="text-muted hover:text-accent">
                  {label}
                </a>
              </li>
            ))}
            {schemaDocs.map((s) => (
              <li key={s.name} className="pl-3">
                <a href={`#${s.name}`} className="font-mono text-2xs text-faint hover:text-accent">
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0 space-y-6">
          <Panel title={m.tocConventions} id="conventions">
            <ul className="list-disc space-y-1 pl-5 text-xs text-muted">
              {docs.conventions.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </Panel>

          <section id="schemas" className="space-y-4">
            <h2 className="text-sm font-semibold">{m.tocSchemas}</h2>
            {schemaDocs.map((s) => (
              <Panel key={s.name} id={s.name} title={s.name} subtitle={m.producedBy(s.version, s.producer)} bodyClassName="p-0">
                <p className="px-3 pt-2 text-xs text-muted">{s.description}</p>
                <table className="mt-2 w-full text-xs">
                  <thead className="bg-raised text-left text-muted">
                    <tr>
                      <th className="px-3 py-1 font-medium">{m.field}</th>
                      <th className="px-3 py-1 font-medium">{m.type}</th>
                      <th className="px-3 py-1 font-medium">{m.unit}</th>
                      <th className="px-3 py-1 font-medium">{m.descriptionCol}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.fields.map((f) => (
                      <tr key={f.name} className="border-t border-line/60 align-top">
                        <td className="px-3 py-1 font-mono">{f.name}</td>
                        <td className="px-3 py-1 font-mono text-muted">{f.type}</td>
                        <td className="px-3 py-1 font-mono text-muted">{f.unit ?? "—"}</td>
                        <td className="px-3 py-1 text-muted">{f.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Panel>
            ))}
          </section>

          <Panel title={m.tocApi} id="api" subtitle={m.apiSubtitle} bodyClassName="p-0">
            <p className="px-3 pt-2 text-xs text-muted">{docs.apiIntro}</p>
            <table className="mt-2 w-full text-xs">
              <thead className="bg-raised text-left text-muted">
                <tr>
                  <th className="px-3 py-1 font-medium">{m.method}</th>
                  <th className="px-3 py-1 font-medium">{m.path}</th>
                  <th className="px-3 py-1 font-medium">{m.descriptionCol}</th>
                  <th className="px-3 py-1 font-medium">{m.queryBody}</th>
                  <th className="px-3 py-1 font-medium">{m.response}</th>
                </tr>
              </thead>
              <tbody>
                {endpoints.map((e) => (
                  <tr key={e.method + e.path} className="border-t border-line/60 align-top">
                    <td className="px-3 py-1">
                      <Badge tone={e.method === "GET" ? "accent" : "warn"}>{e.method}</Badge>
                    </td>
                    <td className="px-3 py-1 font-mono">{e.path}</td>
                    <td className="px-3 py-1 text-muted">{e.summary}</td>
                    <td className="px-3 py-1 font-mono text-2xs text-muted">
                      {e.query?.map((q) => (
                        <div key={q.name}>
                          {q.name}: {q.type}
                        </div>
                      ))}
                      {e.body && <div>body: {e.body}</div>}
                    </td>
                    <td className="px-3 py-1 font-mono text-muted">{e.response}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>

          <Panel title={m.tocEvents} id="events" bodyClassName="p-0">
            <table className="w-full text-xs">
              <tbody>
                {(Object.keys(eventDocs) as EventType[]).map((t) => (
                  <tr key={t} className="border-t border-line/60 first:border-t-0">
                    <td className="w-64 px-3 py-1 font-mono">{t}</td>
                    <td className="px-3 py-1 text-muted">{eventDocs[t]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>

          <Panel title={m.tocConfig} id="config" bodyClassName="p-0">
            <table className="w-full text-xs">
              <thead className="bg-raised text-left text-muted">
                <tr>
                  <th className="px-3 py-1 font-medium">{m.path}</th>
                  <th className="px-3 py-1 font-medium">{m.type}</th>
                  <th className="px-3 py-1 font-medium">{m.unit}</th>
                  <th className="px-3 py-1 font-medium">{m.range}</th>
                  <th className="px-3 py-1 font-medium">{m.descriptionCol}</th>
                </tr>
              </thead>
              <tbody>
                {PARAM_DEFS.map((d) => {
                  const pt = paramText(d.path);
                  return (
                    <tr key={d.path} className="border-t border-line/60">
                      <td className="px-3 py-1 font-mono">{d.path}</td>
                      <td className="px-3 py-1 text-muted">{d.kind}</td>
                      <td className="px-3 py-1 font-mono text-muted">{pt.unit || "—"}</td>
                      <td className="px-3 py-1 font-mono text-muted">{d.kind === "boolean" ? "true/false" : `${d.min} – ${d.max}`}</td>
                      <td className="px-3 py-1 text-muted">{pt.description}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>

          <Panel title={m.tocFaults} id="faults">
            <p className="mb-2 text-xs text-muted">{docs.faultsIntro}</p>
            <table className="w-full text-xs">
              <tbody>
                <tr className="align-top">
                  <td className="w-40 py-1 font-mono">bearing-bias</td>
                  <td className="py-1 text-muted">{docs.faultBearing}</td>
                </tr>
                <tr className="border-t border-line/60 align-top">
                  <td className="py-1 font-mono">range-offset</td>
                  <td className="py-1 text-muted">{docs.faultRange}</td>
                </tr>
              </tbody>
            </table>
          </Panel>

          <Panel title={m.tocModel} id="model">
            <ul className="list-disc space-y-1 pl-5 text-xs text-muted">
              {docs.model({ maxDet: MAX_DETECTIONS_PER_TICK, maxClutter: MAX_CLUTTER_PER_PATCH_TICK, bursts: PDW_BURSTS_PER_TICK, pulses: PDW_PULSES_PER_BURST }).map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}

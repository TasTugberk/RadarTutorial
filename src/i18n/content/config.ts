/**
 * Localized text for the radar configuration model (lib/sim/config.ts).
 * The English definitions stay the source of truth; this file overlays Turkish text by
 * parameter path, group ID and effect key. Paths, values and stored payloads are not translated.
 */
import { type Locale, getLocale, useLocale } from "@/i18n";
import type { ConfigPath, RadarConfig } from "@/lib/domain/types";
import {
  type ChangeSummary,
  EFFECT_LABELS,
  EFFECT_WORDS,
  PARAM_BY_PATH,
  PARAM_GROUPS,
  type ParamGroup,
  type ParamValueProblem,
  QUALITATIVE_TEXTS,
  type ValidationIssue,
  checkParamValue,
  paramProblemMessage,
  validateConfig,
} from "@/lib/sim/config";

export interface ParamText {
  label: string;
  description: string;
  effect: string;
  /** Display unit (only word units such as "hits" or "scans" differ by language). */
  unit: string;
}

export interface GroupText {
  title: string;
  description: string;
}

const GROUPS_TR: Record<ParamGroup, GroupText> = {
  scan: {
    title: "Ekran ve tarama davranışı",
    description: "Simüle edilen gözetleme radarının anten dönüşü ve kapsama alanı.",
  },
  waveform: {
    title: "Temsili dalga biçimi",
    description: "Basitleştirilmiş darbe parametreleri. Menzil çözünürlüğünü, menzil belirsizliğini ve entegrasyon kazancını bunlar belirler.",
  },
  detection: {
    title: "Tespit modeli",
    description: "Swerling-1 eşik tespiti: Pd = Pfa^(1/(1+SNR)). Ölçüm gürültüsü SNR'dan türetilir.",
  },
  tracking: {
    title: "İz yönetimi",
    description: "Açgözlü en yakın komşu ilişkilendirmesi, α-β filtresi ve N taramada M onay kuralı.",
  },
  environment: {
    title: "Ortam ve kargaşa",
    description: "Senaryodaki kargaşa bölgeleri, kargaşa filtresi ve basit bir atmosferik kayıp terimi.",
  },
  esm: {
    title: "Pasif alıcı (PDW benzeri kayıtlar)",
    description: "Radarla aynı yerde bulunan sentetik alıcı. Yayıcı taşıyan hedeflerin darbelerini kaydeder.",
  },
  ep: {
    title: "Elektronik koruma",
    description: "Gürültü karıştırmasının radara etkisini azaltan karşı tedbirler.",
  },
};

const PARAMS_TR: Record<ConfigPath, Omit<ParamText, "unit"> & { unit?: string }> = {
  "scan.scanPeriodS": {
    label: "Tarama periyodu",
    description: "Antenin 360° tam tur atma süresi. Radar her yöne bu aralıkla yeniden bakar (yeniden ziyaret aralığı).",
    effect: "Uzun periyot, hüzme kalışı başına daha çok darbe (daha yüksek SNR) sağlar; buna karşılık izler daha seyrek güncellenir.",
  },
  "scan.beamwidthDeg": {
    label: "Semt hüzme genişliği",
    description: "3 dB hüzme genişliği. Kerteriz doğruluğunu ve semt hücresi sayısını belirler.",
    effect: "Geniş hüzme daha çok darbeyi entegre eder, ama kerterizi daha kaba ölçer.",
  },
  "scan.instrumentedRangeM": {
    label: "İşlenen menzil",
    description: "Tespit modelinin işlediği en uzak menzil.",
    effect: "Bu menzilin ötesindeki hedefler tespit üretmez. Menzil hücresi sayısı arttıkça gürültü kaynaklı yanlış alarmlar da artar.",
  },
  "waveform.pulseWidthUs": {
    label: "Darbe genişliği",
    description: "Sıkıştırılmamış darbe genişliği. Menzil çözünürlüğü = c·τ/2.",
    effect: "Uzun darbe daha çok enerji (SNR) taşır; ama aralarındaki mesafe c·τ/2'den az olan hedefler tek tespitte birleşir.",
  },
  "waveform.prfHz": {
    label: "Darbe tekrarlama frekansı",
    description: "Saniyedeki darbe sayısı. Belirsizliksiz menzil = c/(2·PRF).",
    effect: "Yüksek PRF hüzme kalışı başına daha çok darbe verir; ama belirsizliksiz menzilin ötesinden gelen yankılar katlanır ve olduklarından daha yakında görünür.",
  },
  "detection.referenceSnrDb": {
    label: "Referans SNR (30 km'de 1 m²)",
    description: "Temsili radar denklemindeki toplu duyarlılık terimi (güç, kazanç, kayıplar).",
    effect: "Tüm hedeflerin SNR'ını aynı miktarda artırır ya da azaltır.",
  },
  "detection.pfaExponent": {
    label: "Pfa üssü (log₁₀)",
    description: "Çözünürlük hücresi başına yanlış alarm olasılığı = 10^x. Tespit eşiğini bu değer belirler.",
    effect: "Pfa yükseldikçe eşik düşer: zayıf hedefler daha sık tespit edilir, ama gürültü ve kargaşa tespitleri de artar.",
  },
  "detection.measurementNoiseScale": {
    label: "Ölçüm gürültüsü katsayısı",
    description: "SNR'dan türetilen menzil ve kerteriz ölçüm gürültüsünün çarpanı.",
    effect: "Tespitlerin gerçek hedef konumu çevresindeki saçılımını büyütür ya da küçültür.",
  },
  "tracking.confirmHits": {
    label: "Onay isabet sayısı (M)",
    unit: "isabet",
    description: "Geçici iz, N fırsat içinde M ilişkilendirilmiş tespit aldığında onaylanır.",
    effect: "M büyüdükçe yanlış izler bastırılır, ama gerçek izlerin onayı da gecikir.",
  },
  "tracking.confirmWindow": {
    label: "Onay penceresi (N)",
    unit: "tarama",
    description: "M isabetin sığması gereken tarama fırsatı sayısı.",
    effect: "N büyüdükçe iz başlatma sırasında kaçırılan tespitler daha kolay tolere edilir, ama yanlış geçici izler de daha uzun yaşar.",
  },
  "tracking.coastLimitScans": {
    label: "Kör takip sınırı",
    unit: "tarama",
    description: "Onaylı iz kayıp sayılmadan önce art arda kaçırılabilecek güncelleme sayısı.",
    effect: "Sınır yüksekse izler tespit boşluklarını atlatır, ama hedefi kalmamış izler de daha uzun yaşar.",
  },
  "tracking.gateRadiusM": {
    label: "İlişkilendirme kapısı yarıçapı",
    description: "İlişkilendirme için kestirilen iz konumu ile tespit arasında izin verilen en büyük mesafe (kör takipte büyür).",
    effect: "Dar kapı manevra yapan hedefleri kaçırır. Geniş kapı birbirine yakın nesneler arasında yanlış ilişkilendirmeyi artırır.",
  },
  "tracking.maxTargetSpeedMps": {
    label: "En yüksek hedef hızı (başlatma)",
    description: "Yeni geçici izin ikinci tespit kapısında kullanılan hız sınırı.",
    effect: "Değer büyüdükçe hızlı hedefler de iz başlatabilir, ama iz başlatan kargaşa çiftleri de çoğalır.",
  },
  "tracking.alpha": {
    label: "Filtre α (konum kazancı)",
    description: "Ölçüm artığının konum kestirimine uygulanan ağırlığı.",
    effect: "α yüksekse kestirim ölçümlere sıkı bağlı kalır: tepki hızlanır, kestirim gürültülenir.",
  },
  "tracking.beta": {
    label: "Filtre β (hız kazancı)",
    description: "Ölçüm artığının hız kestirimine uygulanan ağırlığı (Δt'ye bölünür).",
    effect: "β yüksekse hız kestirimi manevradan sonra daha çabuk uyum sağlar, ama gürültüyü de büyütür.",
  },
  "environment.clutterEnabled": {
    label: "Kargaşa modeli etkin",
    description: "Senaryodaki kargaşa bölgelerinden tespit üretilmesini açar.",
    effect: "Kapatıldığında kargaşa kaynaklı tüm tespitler ortadan kalkar.",
  },
  "environment.clutterAttenuationDb": {
    label: "Kargaşa filtresi zayıflatması",
    description: "Kargaşa-gürültü oranına uygulanan temsili kargaşa bastırma (MTI benzeri).",
    effect: "Zayıflatma arttıkça kargaşa tespitleri azalır. Model, yavaş hareket eden gerçek hedefleri zayıflatmaz.",
  },
  "environment.atmosphericLossDbPerKm": {
    label: "Atmosferik kayıp (tek yön)",
    description: "Kilometre başına tek yönlü kayıp; gidiş-dönüş yolun tamamına uygulanır, menzille artar.",
    effect: "Uzak hedeflerin SNR'ını yakın hedeflerinkinden daha çok düşürür.",
  },
  "esm.sensitivityDbm": {
    label: "Alıcı duyarlılığı",
    description: "Bu güç seviyesinin altında gelen darbeler için PDW benzeri kayıt oluşturulmaz.",
    effect: "Değer düştükçe daha zayıf darbeler de kaydedilir (ör. yayıcı yan lobları).",
  },
  "esm.aoaSigmaDeg": {
    label: "AOA ölçümü σ",
    description: "PDW benzeri kayıtlardaki geliş açısı (AOA) alanının 1-σ gürültüsü.",
    effect: "Değer büyüdükçe AOA saçılım grafiği yayılır ve birbirine yakın kerterizdeki yayıcıları ayırmak zorlaşır.",
  },
  "ep.frequencyAgility": {
    label: "Frekans çevikliği",
    description: "Radar, çevik bant içinde frekansını darbeden darbeye değiştirir.",
    effect: "Nokta gürültü karıştırıcısı bu atlamaları izleyemez; gücünü bandın tamamına yaymak zorunda kalır. Böylece her darbeye düşen karıştırma azalır ve burn-through daha uzak menzilde gerçekleşir.",
  },
  "ep.agileBandMHz": {
    label: "Çevik bant genişliği",
    description: "Frekans çevikliği açıkken radarın içinde atladığı bandın genişliği.",
    effect: "Bant genişledikçe nokta karıştırıcının gücü daha da seyrelir (yalnızca çeviklik açıkken).",
  },
  "ep.sidelobeLevelDb": {
    label: "Anten yan lob seviyesi",
    description: "Radar anteninin ana hüzme dışındaki kazancı (tepe kazanca göre).",
    effect: "Yan lob seviyesi düştükçe başka yönlerden giren karıştırma azalır; böylece uzak mesafe karıştırıcısı daha az kerterizi etkiler.",
  },
};

const UNITS_TR: Record<string, string> = { hits: "isabet", scans: "tarama" };

/** Localized label, description, effect and unit of a configuration parameter. */
export function paramText(path: ConfigPath, locale: Locale): ParamText {
  const def = PARAM_BY_PATH.get(path);
  const en: ParamText = def
    ? { label: def.label, description: def.description, effect: def.effect, unit: def.unit }
    : { label: path, description: "", effect: "", unit: "" };
  if (locale !== "tr") return en;
  const tr = PARAMS_TR[path];
  if (!tr) return en;
  return { ...tr, unit: tr.unit ?? UNITS_TR[en.unit] ?? en.unit };
}

/** Localized title and description of a parameter group. */
export function groupText(id: ParamGroup, locale: Locale): GroupText {
  if (locale === "tr") return GROUPS_TR[id];
  const g = PARAM_GROUPS.find((x) => x.id === id);
  return g ? { title: g.title, description: g.description } : { title: id, description: "" };
}

export function useParamText(): (path: ConfigPath) => ParamText {
  const locale = useLocale();
  return (path) => paramText(path, locale);
}

export function useGroupText(): (id: ParamGroup) => GroupText {
  const locale = useLocale();
  return (id) => groupText(id, locale);
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function problemTr(path: ConfigPath, p: ParamValueProblem): string {
  const unit = (u: string) => (u ? " " + (UNITS_TR[u] ?? u) : "");
  switch (p.code) {
    case "unknown":
      return `Bilinmeyen parametre: "${path}".`;
    case "boolean":
      return "Değer true ya da false olmalıdır.";
    case "number":
      return "Bir sayı girin.";
    case "integer":
      return "Tam sayı girin.";
    case "min":
      return `En küçük değer: ${p.limit}${unit(p.unit)}.`;
    case "max":
      return `En büyük değer: ${p.limit}${unit(p.unit)}.`;
  }
}

/** Localized text of a parameter value problem. */
export function paramProblemText(path: ConfigPath, p: ParamValueProblem, locale: Locale): string {
  return locale === "tr" ? problemTr(path, p) : paramProblemMessage(path, p);
}

/** Like `validateParamValue`, with the message in the given locale. */
export function paramValueError(path: ConfigPath, value: unknown, locale: Locale = getLocale()): string | null {
  const p = checkParamValue(path, value);
  return p ? paramProblemText(path, p, locale) : null;
}

/** Issue with its message in the given locale. Issues without a structured detail keep their message. */
export function localizeIssue<T extends ValidationIssue>(issue: T, locale: Locale = getLocale()): T {
  if (locale !== "tr" || !issue.detail) return issue;
  const d = issue.detail;
  let message: string;
  switch (d.code) {
    case "param":
      if (issue.path === "config") return issue;
      message = `${paramText(issue.path, "tr").label}: ${problemTr(issue.path, d.problem)}`;
      break;
    case "confirmExceedsWindow":
      message = "Onay isabet sayısı (M), onay penceresinden (N) büyük olamaz.";
      break;
    case "filterUnstable":
      message = "α-β filtresi kararsız: 0 < α < 2 ve 0 < β < 4 − 2α koşulları sağlanmalıdır.";
      break;
    case "rangeFolds":
      message = `Belirsizliksiz menzil (${d.unambiguousKm} km) işlenen menzilden kısa; daha uzaktan gelen yankılar katlanır.`;
      break;
    case "falseAlarmCap":
      message = "Beklenen gürültü kaynaklı yanlış alarm sayısı taramada 25'i aşıyor; tespit deposu her adımdaki çıktıyı sınırlayacak.";
      break;
  }
  return { ...issue, message };
}

/** `validateConfig` with messages in the given locale. */
export function validateConfigText(cfg: RadarConfig, locale: Locale = getLocale()): ValidationIssue[] {
  return validateConfig(cfg).map((i) => localizeIssue(i, locale));
}

// ---------------------------------------------------------------------------
// Change summaries (display only; stored PARAMETER_CHANGED payloads stay English)
// ---------------------------------------------------------------------------

const EFFECT_LABELS_TR: Record<keyof typeof EFFECT_LABELS, string> = {
  pdRef: "Pd, 30 km'de 1 m² hedef",
  r50: "Pd = %50 menzili (1 m²)",
  noiseFa: "Gürültü kaynaklı yanlış alarm / tarama",
  clutterDet: "Kargaşa tespiti / tarama (senaryo bölgeleri)",
  rangeRes: "Menzil çözünürlüğü",
  unambRange: "Belirsizliksiz menzil",
  pulses: "Hüzme kalışı başına darbe",
  gain: "Entegrasyon + darbe enerjisi kazancı",
  revisit: "Yeniden ziyaret aralığı",
  confirmTime: "En kısa onay süresi",
  coastTime: "Kayıp öncesi kör takip süresi",
  stability: "Filtre kararlılığı",
  initGate: "Başlatma kapısı (1 tarama)",
  burnThrough: "Burn-through menzili (5 m² hedefte referans nokta karıştırıcı)",
  agilityReduction: "Çeviklikle sağlanan karıştırma azalması",
  sidelobeJamming: "Yan loblardan giren karıştırma",
};

const EFFECT_WORDS_TR: Record<keyof typeof EFFECT_WORDS, string> = { never: "ulaşılmaz", stable: "kararlı", unstable: "kararsız" };

const QUALITATIVE_TR: Record<keyof typeof QUALITATIVE_TEXTS, string> = {
  unpredictable:
    "Model bu etkiyi sayısal olarak öngöremez. Değişiklikten sonra ilişkilendirme olaylarını, yenilikleri (ölçüm artıklarını) ve iz sürekliliğini gözleyin.",
  esm: "Bu parametre yalnızca PDW benzeri kayıt üretimini etkiler (kayıt sayısı ve AOA saçılımı). Model sayısal bir özet öngörmez.",
  none: "Bu parametre için hesaplanmış etki yok. Davranışını görmek için oturumu izleyin.",
};

function reverse<K extends string>(en: Record<K, string>, tr: Record<K, string>): Map<string, string> {
  return new Map((Object.keys(en) as K[]).map((k) => [en[k], tr[k]]));
}

const LABEL_MAP = reverse(EFFECT_LABELS, EFFECT_LABELS_TR);
const WORD_MAP = reverse(EFFECT_WORDS, EFFECT_WORDS_TR);
const QUALITATIVE_MAP = reverse(QUALITATIVE_TEXTS, QUALITATIVE_TR);

/** Localized label of a model-derived effect (input is the English label from `summarizeChange`). */
export function effectLabel(label: string, locale: Locale): string {
  return locale === "tr" ? (LABEL_MAP.get(label) ?? label) : label;
}

/** Localized before/after value; only fixed words ("never", "stable", "unstable") change. */
export function effectValue(value: string, locale: Locale): string {
  return locale === "tr" ? (WORD_MAP.get(value) ?? value) : value;
}

/** Localized qualitative note of a change summary. */
export function qualitativeText(text: string | null, locale: Locale): string | null {
  if (text == null || locale !== "tr") return text;
  return QUALITATIVE_MAP.get(text) ?? text;
}

/** Change summary with label, effect labels/values and qualitative note in the given locale. */
export function localizeSummary<T extends ChangeSummary>(summary: T, locale: Locale = getLocale()): T {
  if (locale !== "tr") return summary;
  return {
    ...summary,
    label: paramText(summary.path, locale).label,
    effects: summary.effects.map((e) => ({ label: effectLabel(e.label, locale), before: effectValue(e.before, locale), after: effectValue(e.after, locale) })),
    qualitative: qualitativeText(summary.qualitative, locale),
  };
}

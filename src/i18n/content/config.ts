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
    title: "Görüntü ve tarama davranışı",
    description: "Simüle edilen gözetleme radarının anten dönüşü ve kapsama alanı.",
  },
  waveform: {
    title: "Örnek dalga biçimi",
    description: "Basitleştirilmiş darbe parametreleri. Menzil çözünürlüğünü, belirsizliği ve entegrasyon kazancını belirler.",
  },
  detection: {
    title: "Tespit modeli",
    description: "Swerling-1 eşik tespiti: Pd = Pfa^(1/(1+SNR)). Ölçüm gürültüsü SNR'den türetilir.",
  },
  tracking: {
    title: "İz yönetimi",
    description: "Açgözlü en yakın komşu ilişkilendirmesi, α-β filtresi ve N'de M onayı.",
  },
  environment: {
    title: "Ortam ve kargaşa",
    description: "Senaryonun kargaşa bölgeleri, kargaşa filtresi ve basit bir atmosferik kayıp terimi.",
  },
  esm: {
    title: "Pasif alıcı (PDW tarzı kayıtlar)",
    description: "Yayıcı taşıyan hedeflerin darbelerini kaydeden, radarla aynı konumdaki sentetik alıcı.",
  },
  ep: {
    title: "Elektronik koruma",
    description: "Gürültü karıştırmasının radar üzerindeki etkisini azaltan karşı tedbirler.",
  },
};

const PARAMS_TR: Record<ConfigPath, Omit<ParamText, "unit"> & { unit?: string }> = {
  "scan.scanPeriodS": {
    label: "Tarama periyodu",
    description: "Antenin tam bir 360° dönüşü için geçen süre (yeniden ziyaret aralığı).",
    effect: "Uzun periyot hüzme başına daha çok darbe (daha yüksek SNR) sağlar ama iz güncellemeleri yavaşlar.",
  },
  "scan.beamwidthDeg": {
    label: "Azimut hüzme genişliği",
    description: "3 dB hüzme genişliği. Kerteriz doğruluğunu ve azimut hücresi sayısını belirler.",
    effect: "Geniş hüzmeler daha çok darbe entegre eder ama kerterizi daha az hassas ölçer.",
  },
  "scan.instrumentedRangeM": {
    label: "İşlenen menzil",
    description: "Tespit modelinin işlediği en büyük menzil.",
    effect: "Bu menzilin ötesindeki hedefler tespit üretmez. Daha çok menzil hücresi, daha çok gürültü kaynaklı yanlış alarm demektir.",
  },
  "waveform.pulseWidthUs": {
    label: "Darbe genişliği",
    description: "Sıkıştırılmamış darbe genişliği. Menzil çözünürlüğü = c·τ/2.",
    effect: "Uzun darbeler enerji (SNR) ekler, ama birbirine c·τ/2'den yakın hedefler tek bir tespitte birleşir.",
  },
  "waveform.prfHz": {
    label: "Darbe tekrarlama frekansı",
    description: "Saniyedeki darbe sayısı. Belirsiz olmayan menzil = c/(2·PRF).",
    effect: "Yüksek PRF hüzme başına daha çok darbe verir, ama belirsiz olmayan menzilin ötesindeki yankılar daha kısa görünür menzillere katlanır.",
  },
  "detection.referenceSnrDb": {
    label: "Referans SNR (30 km'de 1 m²)",
    description: "Örnek radar denkleminin toplu hassasiyet terimi (güç, kazanç, kayıplar).",
    effect: "Her hedefin SNR'sini aynı miktarda yükseltir veya düşürür.",
  },
  "detection.pfaExponent": {
    label: "Pfa üssü (log₁₀)",
    description: "Çözünürlük hücresi başına yanlış alarm olasılığı = 10^x. Tespit eşiğini bu belirler.",
    effect: "Yüksek Pfa daha düşük eşik demektir: zayıf hedeflerde daha çok tespit, ama daha çok gürültü ve kargaşa tespiti.",
  },
  "detection.measurementNoiseScale": {
    label: "Ölçüm gürültüsü ölçeği",
    description: "SNR'den türetilen menzil ve kerteriz ölçüm gürültüsünün çarpanı.",
    effect: "Tespitlerin gerçek hedef konumu etrafındaki saçılımını ölçekler.",
  },
  "tracking.confirmHits": {
    label: "Onay isabeti (M)",
    unit: "isabet",
    description: "Geçici bir iz, N fırsat içinde M ilişkilendirilmiş tespitten sonra onaylanır.",
    effect: "Büyük M yanlış izleri bastırır ama gerçek izlerin onayını geciktirir.",
  },
  "tracking.confirmWindow": {
    label: "Onay penceresi (N)",
    unit: "tarama",
    description: "M isabetin gerçekleşmesi gereken tarama fırsatı sayısı.",
    effect: "Büyük N, başlatma sırasında kaçırılan tespitlere tolerans gösterir, ama yanlış geçici izleri daha uzun yaşatır.",
  },
  "tracking.coastLimitScans": {
    label: "Kör takip sınırı",
    unit: "tarama",
    description: "Onaylı bir iz kayıp ilan edilmeden önce art arda kaçırılabilecek güncelleme sayısı.",
    effect: "Yüksek sınır izleri tespit boşluklarında korur ama ölü izleri de daha uzun yaşatır.",
  },
  "tracking.gateRadiusM": {
    label: "İlişkilendirme kapısı yarıçapı",
    description: "İlişkilendirme için tahmini iz konumu ile tespit arasındaki en büyük mesafe (kör takipte genişler).",
    effect: "Küçük kapılar manevra yapan hedefleri kaçırır. Büyük kapılar yakın nesneler arasında yanlış ilişkilendirmeyi artırır.",
  },
  "tracking.maxTargetSpeedMps": {
    label: "En yüksek hedef hızı (başlatma)",
    description: "Yeni bir geçici izin ikinci tespit kapısı için hız sınırı.",
    effect: "Büyük değerler hızlı hedeflerin iz başlatmasına izin verir, ama daha çok kargaşa çifti de iz başlatır.",
  },
  "tracking.alpha": {
    label: "Filtre α (konum kazancı)",
    description: "Ölçüm artığının konum tahminine uygulanan ağırlığı.",
    effect: "Yüksek α ölçümleri yakından izler (daha gürültülü tahmin, daha hızlı tepki).",
  },
  "tracking.beta": {
    label: "Filtre β (hız kazancı)",
    description: "Artığın hız tahminine uygulanan ağırlığı (Δt'ye bölünür).",
    effect: "Yüksek β manevralardan sonra hıza daha hızlı uyum sağlar ama gürültüyü büyütür.",
  },
  "environment.clutterEnabled": {
    label: "Kargaşa modeli etkin",
    description: "Senaryonun kargaşa bölgelerinden üretilen tespitleri etkinleştir.",
    effect: "Kapatmak, kargaşa kaynaklı tüm tespitleri kaldırır.",
  },
  "environment.clutterAttenuationDb": {
    label: "Kargaşa filtresi zayıflatması",
    description: "Kargaşa-gürültü oranına uygulanan örnek kargaşa bastırma (MTI benzeri).",
    effect: "Daha çok zayıflatma, daha az kargaşa tespiti demektir. Model yavaş gerçek hedefleri zayıflatmaz.",
  },
  "environment.atmosphericLossDbPerKm": {
    label: "Atmosferik kayıp (tek yön)",
    description: "Menzille orantılı basit iki yönlü yayılım kaybı.",
    effect: "Uzak hedeflerin SNR'sini yakın olanlarınkinden daha çok düşürür.",
  },
  "esm.sensitivityDbm": {
    label: "Alıcı hassasiyeti",
    description: "Bu gücün altında gelen darbeler PDW tarzı kayıt olarak kaydedilmez.",
    effect: "Düşük değerler daha zayıf darbeleri de kaydeder (ör. yayıcı yan lobları).",
  },
  "esm.aoaSigmaDeg": {
    label: "AOA ölçümü σ",
    description: "PDW tarzı kayıtlardaki geliş açısı alanının 1-σ gürültüsü.",
    effect: "Büyük değerler AOA saçılım grafiğini yayar ve yakın kerterizlerdeki yayıcıları ayırmayı zorlaştırır.",
  },
  "ep.frequencyAgility": {
    label: "Frekans çevikliği",
    description: "Radar, çevik bant boyunca frekansını darbeden darbeye değiştirir.",
    effect: "Nokta gürültü karıştırıcısı bunu izleyemez, bu yüzden gücünü tüm banda yaymak zorunda kalır. Her darbeye daha az karıştırma düşer ve burn-through daha uzak menzilde gerçekleşir.",
  },
  "ep.agileBandMHz": {
    label: "Çevik bant genişliği",
    description: "Frekans çevikliği açıkken radarın atladığı bandın genişliği.",
    effect: "Daha geniş bant, nokta karıştırıcıyı daha da seyreltir (yalnızca çeviklik açıkken).",
  },
  "ep.sidelobeLevelDb": {
    label: "Anten yan lob seviyesi",
    description: "Radar anteninin ana hüzme dışındaki, tepe değere göre kazancı.",
    effect: "Düşük yan loblar diğer yönlerden daha az karıştırma girmesine izin verir; böylece uzaktan karıştırıcı daha az kerterizi etkiler.",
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
      return `Bilinmeyen parametre "${path}".`;
    case "boolean":
      return "true veya false bekleniyor.";
    case "number":
      return "Bir sayı gir.";
    case "integer":
      return "Bir tam sayı gir.";
    case "min":
      return `En küçük değer ${p.limit}${unit(p.unit)}.`;
    case "max":
      return `En büyük değer ${p.limit}${unit(p.unit)}.`;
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
      message = "Onay isabeti (M), onay penceresini (N) aşamaz.";
      break;
    case "filterUnstable":
      message = "α-β filtresi kararsız: 0 < α < 2 ve 0 < β < 4 − 2α olmalı.";
      break;
    case "rangeFolds":
      message = `Belirsiz olmayan menzil (${d.unambiguousKm} km) işlenen menzilden kısa; bunun ötesindeki yankılar katlanır.`;
      break;
    case "falseAlarmCap":
      message = "Beklenen gürültü kaynaklı yanlış alarm sayısı tarama başına 25'i aşıyor; tespit deposu adım başına çıktıyı sınırlayacak.";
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
  r50: "Pd = %50 olduğu menzil (1 m²)",
  noiseFa: "Gürültü kaynaklı yanlış alarm / tarama",
  clutterDet: "Kargaşa tespiti / tarama (senaryo bölgeleri)",
  rangeRes: "Menzil çözünürlüğü",
  unambRange: "Belirsiz olmayan menzil",
  pulses: "Hüzme başına darbe",
  gain: "Entegrasyon + darbe enerjisi kazancı",
  revisit: "Yeniden ziyaret aralığı",
  confirmTime: "Onay için en kısa süre",
  coastTime: "Kayıptan önceki kör takip süresi",
  stability: "Filtre kararlılığı",
  initGate: "Başlatma kapısı (1 tarama)",
  burnThrough: "Burn-through menzili (5 m² hedefte referans nokta karıştırıcı)",
  agilityReduction: "Çeviklik sayesinde karıştırma azalması",
  sidelobeJamming: "Yan loblardan giren karıştırma",
};

const EFFECT_WORDS_TR: Record<keyof typeof EFFECT_WORDS, string> = { never: "hiçbir zaman", stable: "kararlı", unstable: "kararsız" };

const QUALITATIVE_TR: Record<keyof typeof QUALITATIVE_TEXTS, string> = {
  unpredictable:
    "Model bu etkiyi sayısal olarak öngöremez. Değişiklikten sonra ilişkilendirme olaylarını, inovasyonları ve iz sürekliliğini gözlemle.",
  esm: "Bu yalnızca PDW tarzı kayıt üretimini değiştirir (kayıt sayısı ve AOA saçılımı). Model sayısal bir özet öngörmez.",
  none: "Bu parametre için hesaplanmış bir etki yok. Davranışını görmek için oturumu gözlemle.",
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

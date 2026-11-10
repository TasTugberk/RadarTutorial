/**
 * Turkish overlays for the debrief metric documentation (`METRIC_DOCS` in
 * `src/lib/sim/metrics.ts`). Metric keys stay the same; only `label` and `how` are localized.
 */
import { useMemo } from "react";
import { type Locale, useLocale } from "@/i18n";
import { METRIC_DOCS } from "@/lib/sim/metrics";

export type MetricDoc = { label: string; how: string };

export const METRIC_DOCS_TR: Record<string, MetricDoc> = {
  detections: { label: "Tespitler", how: "Görev değerlendirmesinin yapıldığı adıma kadar üretilen tüm tespit kayıtlarının sayısı." },
  targetDetections: { label: "Hedef tespitleri", how: "Simülasyon gerçeğine göre kaynağı hedef olan tespitler (birleşik yankılar dahil)." },
  falseDetections: { label: "Yanlış tespitler", how: "Gerçek kaynağı kargaşa ya da ısıl gürültü olan tespitler." },
  initiatingDetections: { label: "İz başlatan tespitler", how: "Mevcut hiçbir izin ilişkilendirme kapısına girmediği için yeni bir geçici iz başlatan tespitler." },
  confirmedTrueTracks: { label: "Onaylı izi olan hedefler", how: "'confirmed' durumuna ulaşmış en az bir izin çoğunluk gerçek etiketi olan hedefler; her hedef bir kez sayılır." },
  falseConfirmedTracks: { label: "Yanlış onaylı izler", how: "Çoğunluk gerçek etiketi kargaşa ya da gürültü olan onaylı izler." },
  droppedTentativeTracks: { label: "Düşürülen geçici izler", how: "N taramada M onay kuralını geçemediği için düşürülen izler." },
  lostTracks: { label: "Kayıp izler", how: "Güncelleme almadan kör takip sınırını aşan onaylı izler." },
  coastingEvents: { label: "Kör takibe geçişler", how: "Onaylı → kör takip durum geçişlerinin sayısı (beklenen güncellemenin gelmediği durumlar)." },
  idSwaps: { label: "İz kimliği karışmaları", how: "Her onaylı iz için sayılır: onaydan sonra art arda gelen tek hedefli tespitlerde gerçek hedefin kaç kez değiştiği." },
  fragmentation: { label: "İz parçalanması", how: "Her hedef için (hedefi izleyen onaylı iz sayısı − 1) değerlerinin toplamı. 0 ise her hedefi tek bir iz izlemiştir." },
  faultAffectedDetections: { label: "Hatadan etkilenen tespitler", how: "Ölçümü enjekte edilen hatayla değişmiş tespitler (yalnızca simülasyon gerçeğinden bilinir)." },
  meanTimeToConfirmS: { label: "Ortalama onay süresi", how: "Her hedef için, hedefe ilk hüzme fırsatından o hedefle etiketli bir izin ilk onayına kadar geçen süre; hedefler üzerinden ortalaması alınır." },
  rmsPositionErrorM: { label: "RMS konum hatası", how: "Onaylı iz kestirimleri ile hedefin gerçek konumu arasındaki uzaklığın karesel ortalama karekökü (RMS). Hedefle etiketli izlerin tüm güncellemeleri üzerinden hesaplanır." },
  observedPd: { label: "Gözlenen Pd", how: "Hedef tespitleri ÷ hüzme fırsatları. Hüzme fırsatı, hüzmenin kapsama içindeki ve maskelenmemiş bir hedefi taradığı adımdır." },
  modelPd: { label: "Model Pd", how: "Tespit modelinin her fırsatta öngördüğü Swerling-1 Pd değerlerinin ortalaması; gözlenen Pd ile karşılaştırmak için verilir." },
  jamStrobes: { label: "Karıştırma strobları", how: "JAM_STROBE olayları: karıştırıcı gürültüsünün radar ekranında strob olarak görünür hale geldiği anlar." },
  burnThroughEvents: { label: "Burn-through olayları", how: "BURN_THROUGH olayları: karıştırma platformunun yankısının kendi karıştırmasına rağmen tespit edildiği anlar (her karıştırıcı için 10 taramada en fazla bir olay)." },
  emitterTracks: { label: "Yayıcı izleri", how: "EMITTER_DETECTED olayları: ED darbe ayrıştırmasının yeterli sayıda darbeden oluşturduğu yayıcı izleri." },
  emittersIdentified: { label: "Tanımlanan yayıcılar", how: "Son tanımlama sonucu kütüphanedeki bir yayıcı olan yayıcı izleri." },
  unknownEmitters: { label: "Bilinmeyen yayıcılar", how: "Son tanımlama sonucu 'unknown' olan yayıcı izleri (hiçbir kütüphane kaydıyla eşleşmemiş)." },
  wrongIdentifications: { label: "Yanlış tanımlamalar", how: "Tanımlanan kimliği, darbelerinin çoğunu gerçekte gönderen yayıcıdan farklı olan yayıcı izleri." },
  coverage: { label: "İz kapsaması", how: "Hedef kapsama içindeyken, o hedefle etiketli onaylı ya da kör takipteki bir izin bulunduğu sürenin oranı." },
};

/** Localized documentation of one metric (falls back to English, then undefined). */
export function metricDoc(key: string, locale: Locale): MetricDoc | undefined {
  const en = METRIC_DOCS[key];
  if (!en) return undefined;
  return locale === "tr" ? (METRIC_DOCS_TR[key] ?? en) : en;
}

/** All metric docs in the current locale, same shape as `METRIC_DOCS`. */
export function useMetricDocs(): Record<string, MetricDoc> {
  const locale = useLocale();
  return useMemo(
    () => (locale === "tr" ? Object.fromEntries(Object.keys(METRIC_DOCS).map((k) => [k, METRIC_DOCS_TR[k] ?? METRIC_DOCS[k]])) : METRIC_DOCS),
    [locale],
  );
}

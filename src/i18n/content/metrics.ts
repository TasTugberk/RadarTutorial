/**
 * Turkish overlays for the debrief metric documentation (`METRIC_DOCS` in
 * `src/lib/sim/metrics.ts`). Metric keys stay the same; only `label` and `how` are localized.
 */
import { useMemo } from "react";
import { type Locale, useLocale } from "@/i18n";
import { METRIC_DOCS } from "@/lib/sim/metrics";

export type MetricDoc = { label: string; how: string };

export const METRIC_DOCS_TR: Record<string, MetricDoc> = {
  detections: { label: "Tespitler", how: "Görev değerlendirmesi adımına kadar üretilen tüm tespit kayıtlarının sayısı." },
  targetDetections: { label: "Hedef tespitleri", how: "Simülasyon gerçeğindeki kaynağı bir hedef olan tespitler (birleşik yankılar dahil)." },
  falseDetections: { label: "Yanlış tespitler", how: "Gerçek kaynağı kargaşa ya da ısıl gürültü olan tespitler." },
  initiatingDetections: { label: "İz başlatan tespitler", how: "Hiçbir mevcut izin kapısına girmediği için yeni bir geçici iz başlatan tespitler." },
  confirmedTrueTracks: { label: "Onaylı izi olan hedefler", how: "'confirmed' durumuna ulaşmış en az bir izin çoğunluk gerçek etiketi olan farklı hedeflerin sayısı." },
  falseConfirmedTracks: { label: "Yanlış onaylı izler", how: "Çoğunluk gerçek etiketi kargaşa ya da gürültü olan onaylı izler." },
  droppedTentativeTracks: { label: "Düşürülen geçici izler", how: "N'de M onay kuralını geçemeyip düşürülen izler." },
  lostTracks: { label: "Kayıp izler", how: "Güncelleme almadan kör takip sınırını aşan onaylı izler." },
  coastingEvents: { label: "Kör takibe geçişler", how: "Onaylı → kör takip durum geçişlerinin sayısı (kaçırılan beklenen güncellemeler)." },
  idSwaps: { label: "İz kimliği değişimleri", how: "Her onaylı iz için, onaydan sonra art arda gelen tek hedefli tespitlerin gerçek hedefinin kaç kez değiştiği." },
  fragmentation: { label: "İz parçalanması", how: "Hedefler üzerinden (hedefteki onaylı iz sayısı − 1) toplamı. 0 değeri her hedefin tek bir izle tutulduğu anlamına gelir." },
  faultAffectedDetections: { label: "Hatadan etkilenen tespitler", how: "Ölçümü enjekte edilen bir hata tarafından değiştirilen tespitler (yalnızca gerçek)." },
  meanTimeToConfirmS: { label: "Ortalama onay süresi", how: "Hedefler üzerinden ortalama: hedefe ilk hüzme fırsatından, o hedefle etiketlenmiş bir izin ilk onayına kadar geçen süre." },
  rmsPositionErrorM: { label: "RMS konum hatası", how: "Bir hedefle etiketlenmiş izlerin tüm güncellemeleri boyunca onaylı iz kestirimleri ile gerçek hedef konumu arasındaki uzaklığın karesel ortalamasının karekökü." },
  observedPd: { label: "Gözlenen Pd", how: "Hedef tespitleri ÷ hüzme fırsatları (hüzmenin kapsama içinde ve maskelenmemiş bir hedefi taradığı adımlar)." },
  modelPd: { label: "Model Pd", how: "Gözlenen Pd ile karşılaştırma için, tespit modelinin her fırsatta öngördüğü ortalama Swerling-1 Pd." },
  jamStrobes: { label: "Karıştırma strobları", how: "JAM_STROBE olayları: bir karıştırıcının gürültüsünün radar ekranında strob olarak görünür hale geldiği anlar." },
  burnThroughEvents: { label: "Burn-through olayları", how: "BURN_THROUGH olayları: bir karıştırma platformunun yankısı karıştırmasına rağmen tespit edildi (karıştırıcı başına 10 taramada bire sınırlandırılır)." },
  emitterTracks: { label: "Yayıcı izleri", how: "EMITTER_DETECTED olayları: ED ayrıştırmasının yeterli sayıda darbeden oluşturduğu yayıcı izleri." },
  emittersIdentified: { label: "Tanımlanan yayıcılar", how: "Son tanımlama sonucu bir kütüphane yayıcısı olan yayıcı izleri." },
  unknownEmitters: { label: "Bilinmeyen yayıcılar", how: "Son tanımlama sonucu 'unknown' olan yayıcı izleri (hiçbir kütüphane kaydı eşleşmedi)." },
  wrongIdentifications: { label: "Yanlış tanımlamalar", how: "Kimliği, darbelerinin çoğunu gönderen yayıcıdan (gerçek) farklı olan tanımlanmış yayıcı izleri." },
  coverage: { label: "İz kapsaması", how: "Kapsama içindeki sürenin, hedefle etiketlenmiş onaylı ya da kör takipteki bir izin bulunduğu kesri." },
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

/**
 * Turkish overlay for the local API documentation (API_ENDPOINTS). Methods, paths, parameter
 * names, types, body/response shapes and examples are data contracts and stay unchanged;
 * only the summary and the query parameter descriptions are translated. The request handler
 * and its error messages stay English.
 */
import { useMemo } from "react";
import { type Locale, useLocale } from "@/i18n";
import { API_ENDPOINTS, type EndpointDoc } from "@/lib/sim/api";

interface EndpointDocTr {
  summary: string;
  /** Query parameter name → description. */
  query?: Record<string, string>;
}

const TICK_TO_READ = "Okunacak adım (≤ canlı uç).";
const MAX_ITEMS = "Döndürülecek en fazla öğe (varsayılan 100, üst sınır 1000).";

/** Keyed by `${method} ${path}`. */
const API_TR: Record<string, EndpointDocTr> = {
  "GET /session": { summary: "Oturum bilgileri, canlı uç adımı, tohum ve geçerli yapılandırma." },
  "GET /tracks": {
    summary: "Verilen adımda etkin izlerin anlık görüntüleri (varsayılan: canlı uç).",
    query: { atTick: TICK_TO_READ, state: "İz durumuna göre filtreler." },
  },
  "GET /tracks/{id}": {
    summary: "Tek bir izin verilen adımdaki anlık görüntüsü, geçmişi, durum değişiklikleri ve tespit kimlikleri.",
    query: { atTick: TICK_TO_READ },
  },
  "GET /detections": {
    summary: "Verilen adım aralığındaki tespitler.",
    query: {
      fromTick: "Başlangıç adımı, aralığa dahil (varsayılan 0).",
      toTick: "Bitiş adımı, aralığa dahil (varsayılan: canlı uç).",
      trackId: "Yalnızca bu izle ilişkilendirilen tespitleri döndürür.",
      limit: MAX_ITEMS,
    },
  },
  "GET /events": {
    summary: "Simülasyon ve operatör olayları; gizli hata olayları döndürülmez.",
    query: {
      type: "Olay türüne göre filtreler.",
      category: "Kategoriye göre filtreler.",
      objectId: "Yalnızca bu nesneye başvuran olayları döndürür.",
      "fromTick / toTick": "Adım aralığı.",
      limit: MAX_ITEMS,
    },
  },
  "GET /records": {
    summary: "Verilen adım aralığındaki PDW benzeri kayıtlar.",
    query: { "fromTick / toTick / limit": "Adım aralığı ve öğe sınırı." },
  },
  "GET /config": {
    summary: "Verilen adımda yürürlükte olan yapılandırma.",
    query: { atTick: "Adım (varsayılan: canlı uç)." },
  },
  "POST /config/changes": { summary: "Canlı uçta operatör parametre değişikliği uygular ve PARAMETER_CHANGED olayı kaydeder." },
  "GET /metrics": {
    summary: "Verilen adıma kadarki verilerle hesaplanan görev değerlendirmesi metrikleri.",
    query: { uptoTick: "Varsayılan: canlı uç." },
  },
  "POST /validate/{schema}": { summary: "JSON gövdesini seçilen kayıt şemasına göre doğrular." },
};

/** API_ENDPOINTS with documentation text in the given locale (same shape and order). */
export function apiEndpoints(locale: Locale): EndpointDoc[] {
  if (locale === "en") return API_ENDPOINTS;
  return API_ENDPOINTS.map((e) => {
    const tr = API_TR[`${e.method} ${e.path}`];
    if (!tr) return e;
    return {
      ...e,
      summary: tr.summary,
      query: e.query?.map((q) => ({ ...q, description: tr.query?.[q.name] ?? q.description })),
    };
  });
}

export function useApiEndpoints(): EndpointDoc[] {
  const locale = useLocale();
  return useMemo(() => apiEndpoints(locale), [locale]);
}

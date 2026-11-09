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

const TICK_TO_READ = "Okunacak adım (≤ uç).";
const MAX_ITEMS = "En fazla öğe (varsayılan 100, en çok 1000).";

/** Keyed by `${method} ${path}`. */
const API_TR: Record<string, EndpointDocTr> = {
  "GET /session": { summary: "Oturum üst verisi, uç adım, tohum ve geçerli yapılandırma." },
  "GET /tracks": {
    summary: "Bir adımda etkin iz anlık görüntüleri (varsayılan: uç).",
    query: { atTick: TICK_TO_READ, state: "Duruma göre filtrele." },
  },
  "GET /tracks/{id}": {
    summary: "Tek bir iz: adımdaki anlık görüntü, geçmiş, durum değişiklikleri ve tespit kimlikleri.",
    query: { atTick: TICK_TO_READ },
  },
  "GET /detections": {
    summary: "Bir adım aralığındaki tespitler.",
    query: {
      fromTick: "Dahil başlangıç (varsayılan 0).",
      toTick: "Dahil bitiş (varsayılan uç).",
      trackId: "Yalnızca bu izle ilişkilendirilmiş tespitler.",
      limit: MAX_ITEMS,
    },
  },
  "GET /events": {
    summary: "Olaylar (simülasyon + operatör); gizli hata olayları hariç tutulur.",
    query: {
      type: "Türe göre filtrele.",
      category: "Kategoriye göre filtrele.",
      objectId: "Bu nesneye referans veren olaylar.",
      "fromTick / toTick": "Adım aralığı.",
      limit: MAX_ITEMS,
    },
  },
  "GET /records": {
    summary: "Bir adım aralığındaki PDW tarzı kayıtlar.",
    query: { "fromTick / toTick / limit": "Aralık ve sınır." },
  },
  "GET /config": {
    summary: "Bir adımda geçerli olan yapılandırma.",
    query: { atTick: "Adım (varsayılan uç)." },
  },
  "POST /config/changes": { summary: "Uçta bir operatör parametre değişikliği uygula (PARAMETER_CHANGED kaydeder)." },
  "GET /metrics": {
    summary: "Bir adıma kadar hesaplanan görev değerlendirmesi metrikleri.",
    query: { uptoTick: "Varsayılan uç." },
  },
  "POST /validate/{schema}": { summary: "Bir JSON gövdesini bir kayıt şemasına göre doğrula." },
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

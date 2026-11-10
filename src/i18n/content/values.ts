/**
 * Display labels for enum values stored in records (track state, detection source,
 * modulation, PRI type, ...). The stored and filtered values stay in English; these
 * labels are only for what the user reads. Unknown values are shown unchanged.
 */
import { useMemo } from "react";
import { type Locale, useLocale } from "@/i18n";

type Table = Record<string, string>;

const TR = {
  trackState: { tentative: "geçici", confirmed: "onaylı", coasting: "kör takip", lost: "kayıp", dropped: "düşürüldü" },
  kinematicClass: { slow: "yavaş", medium: "orta", fast: "hızlı", unknown: "bilinmiyor" },
  historyKind: { init: "başlatma", update: "güncelleme", miss: "kaçırma" },
  source: { target: "hedef", clutter: "kargaşa", noise: "gürültü" },
  modulation: { none: "yok", lfm: "LFM", barker13: "Barker-13" },
  priType: { stable: "sabit", staggered: "kademeli", jittered: "titreşimli", unknown: "bilinmiyor" },
  identity: { unknown: "bilinmiyor" },
  severity: { info: "bilgi", notice: "bildirim", warning: "uyarı", error: "hata" },
  category: {
    session: "oturum",
    scenario: "senaryo",
    truth: "gerçek durum",
    detection: "tespit",
    tracker: "iz takipçisi",
    config: "yapılandırma",
    training: "eğitim",
    fault: "hata",
    operator: "operatör",
    jamming: "karıştırma",
    es: "ED",
  },
  origin: { simulation: "simülasyon", operator: "operatör" },
  emitterState: { active: "etkin", lost: "kayıp" },
  targetCategory: { "fixed-wing": "sabit kanat", "rotary-wing": "döner kanat", "small-uav": "küçük İHA", "surface-vessel": "su üstü gemisi" },
} satisfies Record<string, Table>;

export type ValueKind = keyof typeof TR;

/** Display label of a stored enum value in the given locale. */
export function valueLabel(kind: ValueKind, value: string, locale: Locale): string {
  return locale === "tr" ? ((TR[kind] as Table)[value] ?? value) : value;
}

/** Hook form: `(kind, value) => label` for the current locale. */
export function useValueLabel(): (kind: ValueKind, value: string) => string {
  const locale = useLocale();
  return useMemo(() => (kind: ValueKind, value: string) => valueLabel(kind, value, locale), [locale]);
}

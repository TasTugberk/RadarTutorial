/**
 * Turkish display text for the synthetic target and emitter library
 * (`src/lib/sim/library.ts`). Only `name` and `description` are overlaid; IDs, categories,
 * modulation values and numbers stay as stored. Custom (user) profiles keep their own text.
 */
import { useMemo } from "react";
import { type Locale, useLocale } from "@/i18n";

export interface ProfileText {
  name: string;
  description: string;
}

export const PROFILES_TR: Record<string, ProfileText> = {
  "TP-FW-A": {
    name: "Sentetik sabit kanat A",
    description: "Orta büyüklükte sabit kanatlı uçak profili. Radar kesit alanı orta düzeyde, seyir hızı sabittir.",
  },
  "TP-FW-B": {
    name: "Sentetik sabit kanat B (yayıcılı)",
    description: "Sentetik EM-A yayıcısını taşıyan sabit kanat profili. PDW benzeri kayıtların gösteriminde kullanılır.",
  },
  "TP-RW-A": {
    name: "Sentetik döner kanat A",
    description: "Alçak irtifada yavaş uçan döner kanat profili. Kesit alanı küçük ile orta arasındadır.",
  },
  "TP-UAV-A": {
    name: "Sentetik küçük İHA A",
    description: "Küçük, yavaş ve kesit alanı düşük profil. Uzak menzilde tespit kaçırmaları sık görülür.",
  },
  "TP-SV-A": {
    name: "Sentetik su üstü gemisi A (yayıcılı)",
    description: "Sentetik EM-C yayıcısını taşıyan, büyük ve yavaş su üstü profili.",
  },
  "TP-FW-C": {
    name: "Sentetik sabit kanat C (çevik yayıcılı)",
    description: "Sentetik EM-B yayıcısını taşıyan sabit kanat profili. EM-B frekans atlamalı çalışır ve LFM darbe kullanır.",
  },
  "TP-FW-D": {
    name: "Sentetik sabit kanat D (kataloglanmamış yayıcılı)",
    description: "Sentetik EM-D yayıcısını taşıyan sabit kanat profili. EM-D, ED tanımlama kütüphanesine bilerek konmamıştır.",
  },
  "TP-FW-E": {
    name: "Sentetik sabit kanat E (taarruz, öz koruma karıştırıcılı)",
    description: "Elektronik taarruz senaryolarında karıştırma platformu olarak kullanılan sabit kanat profili. Karıştırıcının özelliklerini senaryo belirler.",
  },
  "EM-A": {
    name: "Sentetik yayıcı A — sabit RF, modülasyonsuz",
    description: "Basit darbeli yayıcı: RF ve PRI sabit, darbeler kısa ve modülasyonsuz, tarama dairesel.",
  },
  "EM-B": {
    name: "Sentetik yayıcı B — çevik RF, LFM",
    description: "RF beş kanal arasında darbeden darbeye atlar. PRI kademelidir, darbeler doğrusal frekans modülasyonludur (LFM).",
  },
  "EM-C": {
    name: "Sentetik yayıcı C — faz kodlu",
    description: "RF sabit, PRI titreşimli; darbeler Barker-13 ile faz kodludur. Tarama yavaş ve daireseldir.",
  },
  "EM-D": {
    name: "Sentetik yayıcı D — ED kütüphanesinde yok",
    description:
      "RF'si sabit ve EM-A'nınkine yakındır, ancak darbeleri daha uzun, PRI'ı farklıdır. ED tanımlama kütüphanesine alınmamıştır; ED bu yayıcıyı ölçebilir ama tanımlayamaz.",
  },
};

/** Display name and description of a library profile in the given locale. */
export function profileText(id: string, locale: Locale, fallback: ProfileText): ProfileText {
  return locale === "tr" ? (PROFILES_TR[id] ?? fallback) : fallback;
}

/** Hook form: returns `(profile) => { name, description }` for the current locale. */
export function useLibraryText(): (p: { id: string; name: string; description: string }) => ProfileText {
  const locale = useLocale();
  return useMemo(() => (p: { id: string; name: string; description: string }) => profileText(p.id, locale, p), [locale]);
}

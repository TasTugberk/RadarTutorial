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
    description: "Orta büyüklükte, orta düzey radar kesit alanına ve sabit seyir hızına sahip sabit kanatlı uçak profili.",
  },
  "TP-FW-B": {
    name: "Sentetik sabit kanat B (yayıcılı)",
    description: "Sentetik EM-A yayıcısını taşıyan sabit kanat profili; PDW tarzı kayıtları göstermek için kullanılır.",
  },
  "TP-RW-A": {
    name: "Sentetik döner kanat A",
    description: "Yavaş, alçak irtifada uçan, küçük-orta kesit alanlı döner kanat profili.",
  },
  "TP-UAV-A": {
    name: "Sentetik küçük İHA A",
    description: "Küçük, yavaş ve düşük kesit alanlı profil. Uzak menzilde tespit kaçırmaya yatkındır.",
  },
  "TP-SV-A": {
    name: "Sentetik su üstü gemisi A (yayıcılı)",
    description: "Sentetik EM-C yayıcısını taşıyan büyük ve yavaş su üstü profili.",
  },
  "TP-FW-C": {
    name: "Sentetik sabit kanat C (çevik yayıcılı)",
    description: "Frekans atlamalı ve LFM darbeler kullanan sentetik EM-B yayıcısını taşıyan sabit kanat profili.",
  },
  "TP-FW-D": {
    name: "Sentetik sabit kanat D (kataloglanmamış yayıcılı)",
    description: "ED tanımlama kütüphanesinde bilerek yer almayan sentetik EM-D yayıcısını taşıyan sabit kanat profili.",
  },
  "TP-FW-E": {
    name: "Sentetik sabit kanat E (taarruz, öz koruma karıştırıcısı)",
    description: "Elektronik taarruz senaryolarında karıştırma platformu olarak kullanılan sabit kanat profili. Karıştırıcıyı senaryo tanımlar.",
  },
  "EM-A": {
    name: "Sentetik yayıcı A — sabit RF, modülasyonsuz",
    description: "Basit darbeli yayıcı: sabit RF ve PRI, kısa modülasyonsuz darbeler, dairesel tarama.",
  },
  "EM-B": {
    name: "Sentetik yayıcı B — çevik RF, LFM",
    description: "Beş kanal üzerinde darbeden darbeye RF atlama, kademeli PRI, doğrusal FM cıvıltılı darbeler.",
  },
  "EM-C": {
    name: "Sentetik yayıcı C — faz kodlu",
    description: "Sabit RF, titreşimli PRI ve Barker-13 faz kodlu darbeler, yavaş dairesel tarama.",
  },
  "EM-D": {
    name: "Sentetik yayıcı D — ED kütüphanesinde yok",
    description:
      "EM-A'ya yakın sabit RF, ancak daha uzun darbeler ve farklı bir PRI. ED tanımlama kütüphanesinin dışında bırakılmıştır; bu yüzden ED onu ölçebilir ama tanımlayamaz.",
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

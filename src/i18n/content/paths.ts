/** Turkish overlay for learning paths (lib/sim/paths.ts), by path and step ID. */
import { useMemo } from "react";
import { type Locale, useLocale } from "@/i18n";
import { LEARNING_PATHS, type LearningPath } from "@/lib/sim/paths";

const PATHS_TR: Record<string, { title: string; audience: string; summary: string; steps: Record<string, { title: string; why: string }> }> = {
  "LP-1": {
    title: "Radar temelleri",
    audience: "Radar verisine yeni başlayan herkes",
    summary: "Üç temel kavramı (hedef, tespit, iz) birbirinden ayır ve bir tespit eşiğinin kaçırılan hedeflerle yanlış alarmlar arasında nasıl ödünleşim yaptığını gör.",
    steps: {
      "LP-1.1": { title: "Hedef, tespit, iz", why: "En sık yapılan yanlış anlama, bunları aynı şey sanmaktır." },
      "LP-1.2": { title: "İlk Tespit", why: "Tespitlerin geçici bir iz oluşturduğunu ve izin sonra onaylandığını izle." },
      "LP-1.3": { title: "Radar Yapılandırması", why: "Tespit eşiğinin ve duyarlılığın tespit menzilini ve yanlış alarmları nasıl değiştirdiğini gör." },
      "LP-1.4": { title: "Kargaşa ve Yanlış Tespitler", why: "Kargaşalı bir bölgede tespitlerin çoğu hedeflerden gelmez." },
    },
  },
  "LP-2": {
    title: "İz takibi ve ilişkilendirme",
    audience: "İz verisiyle çalışan herkes",
    summary: "Birkaç nesne üzerinde izlerin nasıl tutulduğu, nesneler yaklaştığında neyin ters gittiği ve verideki boşlukların sürekliliği nasıl etkilediği.",
    steps: {
      "LP-2.1": { title: "Kapılar, ilişkilendirme ve N'de M", why: "Bir izin yaşamındaki her değişikliği bu kurallar belirler." },
      "LP-2.2": { title: "Çoklu Hedef İz Takibi", why: "Farklı hız ve büyüklükte birkaç nesne." },
      "LP-2.3": { title: "Kesişen Hedefler", why: "Kontrollü bir kesişmede belirsizlik ve menzil çözünürlüğü." },
      "LP-2.4": { title: "Kesintili Tespitler", why: "Kaçırılan güncellemeler, kör takip ve iz kaybı." },
    },
  },
  "LP-3": {
    title: "Elektronik destek: yayıcılar ve sinyaller",
    audience: "Yakalanan sinyaller ya da ED verisiyle çalışan herkes",
    summary: "Pasif bir alıcının diğer radarları nasıl duyduğu, karışık darbelerin yayıcılara nasıl ayrıldığı ve yayıcıların bir kütüphaneyle nasıl tanımlandığı.",
    steps: {
      "LP-3.1": { title: "EH, ED ve darbe tanımları", why: "Yakalanan sinyallerin dili." },
      "LP-3.2": { title: "Yayıcı ve Hedef Kütüphanesi", why: "ED sisteminin bildiği yayıcı türleri ve bilmediği bir tanesi." },
      "LP-3.3": { title: "Yayıcı Tanımlama", why: "Ayrıştırma, tanımlama, aynı türü taşıyan platformlar ve bilinmeyen bir yayıcı." },
      "LP-3.4": { title: "Sinyal Analizi Tezgâhı", why: "Her yayıcı izinin arkasındaki kayıtlara, darbe desenlerine ve spektrumlara bak." },
    },
  },
  "LP-4": {
    title: "Elektronik taarruz ve koruma",
    audience: "Verisi karıştırılan bir algılayıcıdan gelebilecek herkes",
    summary: "Gürültü karıştırmasının radar verisine ne yaptığı, karıştırılan hedeflerin kısa menzilde neden yeniden belirdiği ve koruma önlemlerinin nasıl yardımcı olduğu.",
    steps: {
      "LP-4.1": { title: "Karıştırma ve burn-through", why: "Karıştırma altında tespitlerin neden kaybolup geri geldiği." },
      "LP-4.2": { title: "Gürültü Karıştırması ve Burn-Through", why: "Bir öz koruma karıştırıcısı, bir uzak mesafe karıştırıcısı ve bir karşı önlem." },
      "LP-4.3": { title: "Elektronik koruma", why: "Mücadelenin radar tarafı." },
      "LP-4.4": { title: "Radar Yapılandırması", why: "Öngörülen burn-through menzilini korumalı ve korumasız karşılaştır." },
    },
  },
  "LP-5": {
    title: "Anomalileri incelemek",
    audience: "Verinin neden yanlış göründüğünü açıklaması gereken herkes",
    summary: "Gerçek dünya etkilerini (kargaşa, maskeleme, karıştırma) algılayıcı hatalarından ayırmak için olayları, iz davranışını ve gerçeği kullan.",
    steps: {
      "LP-5.1": { title: "İnovasyon ve gerçek", why: "İzleyeceğin ipuçları." },
      "LP-5.2": { title: "Olay Denetçisi", why: "Ne olduğunu ve ne zaman olduğunu filtrele ve ilişkilendir." },
      "LP-5.3": { title: "Bozuk Bir Oturumda Hata Ayıklama", why: "Olağan davranışın arasında enjekte edilmiş bir kalibrasyon hatasını bul." },
      "LP-5.4": { title: "Görev Değerlendirmesi", why: "Beklediğinle ölçüleni karşılaştır." },
    },
  },
};

export function localizedPaths(locale: Locale): LearningPath[] {
  if (locale === "en") return LEARNING_PATHS;
  return LEARNING_PATHS.map((p) => {
    const tr = PATHS_TR[p.id];
    if (!tr) return p;
    return {
      ...p,
      title: tr.title,
      audience: tr.audience,
      summary: tr.summary,
      steps: p.steps.map((s) => ({ ...s, ...tr.steps[s.id] })),
    };
  });
}

export function useLearningPaths(): LearningPath[] {
  const locale = useLocale();
  return useMemo(() => localizedPaths(locale), [locale]);
}

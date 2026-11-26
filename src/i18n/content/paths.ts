/** Turkish overlay for learning paths (lib/sim/paths.ts), by path and step ID. */
import { useMemo } from "react";
import { type Locale, useLocale } from "@/i18n";
import { LEARNING_PATHS, type LearningPath } from "@/lib/sim/paths";

const PATHS_TR: Record<string, { title: string; audience: string; summary: string; steps: Record<string, { title: string; why: string }> }> = {
  "LP-1": {
    title: "Radar temelleri",
    audience: "Radar verisiyle yeni tanışan herkes",
    summary: "Üç temel kavramı (hedef, tespit, iz) birbirinden ayırın ve tespit eşiğinin kaçırılan hedeflerle yanlış alarmlar arasındaki dengeyi nasıl belirlediğini görün.",
    steps: {
      "LP-1.0": { title: "Darbe: genişlik, aralık ve görev çevrimi", why: "Darbeli bir radarın yapabildiklerini ve yapamadıklarını belirleyen iki sayı." },
      "LP-1.1": { title: "Hedef, tespit, iz", why: "En yaygın yanılgı, bu üçünü aynı şey sanmaktır." },
      "LP-1.2": { title: "İlk Tespit", why: "Tespitlerin önce geçici bir iz oluşturduğunu, izin ardından onaylandığını izleyin." },
      "LP-1.3": { title: "Radar Yapılandırması", why: "Tespit eşiği ve hassasiyetin tespit menzilini ve yanlış alarmları nasıl değiştirdiğini görün." },
      "LP-1.4": { title: "Kargaşa ve Yanlış Tespitler", why: "Kargaşalı bölgede tespitlerin çoğu hedeflerden gelmez." },
    },
  },
  "LP-2": {
    title: "İz takibi ve ilişkilendirme",
    audience: "İz verisiyle çalışan herkes",
    summary: "Birden fazla nesnede izlerin nasıl sürdürüldüğü, nesneler birbirine yaklaşınca neyin bozulduğu ve verideki boşlukların sürekliliği nasıl etkilediği.",
    steps: {
      "LP-2.1": { title: "Kapılar, ilişkilendirme ve N taramada M", why: "Bir izin ömrü boyunca geçirdiği her değişikliğe bu kurallar karar verir." },
      "LP-2.2": { title: "Çoklu Hedef Takibi", why: "Hızları ve büyüklükleri farklı birkaç nesne." },
      "LP-2.3": { title: "Kesişen Hedefler", why: "Kontrollü bir kesişmede ilişkilendirme belirsizliği ve menzil çözünürlüğü." },
      "LP-2.4": { title: "Kesintili Tespitler", why: "Kaçırılan güncellemeler, kör takip ve iz kaybı." },
    },
  },
  "LP-3": {
    title: "Elektronik destek: yayıcılar ve sinyaller",
    audience: "Yakalanan sinyallerle ya da ED verisiyle çalışan herkes",
    summary: "Pasif alıcının diğer radarları nasıl aldığı, karışık darbelerin yayıcılara nasıl ayrıldığı ve yayıcıların kütüphaneyle karşılaştırılarak nasıl tanımlandığı.",
    steps: {
      "LP-3.0": { title: "DTK kaydı nedir?", why: "Bütün ED işlevlerinin başladığı kayıt." },
      "LP-3.1": { title: "EH, ED ve darbe tanımları", why: "Yakalanan sinyallerin terimleri." },
      "LP-3.2": { title: "Yayıcı ve Hedef Kütüphanesi", why: "ED sisteminin tanıdığı yayıcı türleri ve tanımadığı bir tür." },
      "LP-3.25": { title: "Ayrıştırma: darbeleri yayıcılara ayırmak", why: "Simülatörün yaptığını izlemeden önce toleransları kendi elinizle deneyin." },
      "LP-3.3": { title: "Yayıcı Tanımlama", why: "Darbe ayrıştırma, tanımlama, aynı türü taşıyan platformlar ve bilinmeyen bir yayıcı." },
      "LP-3.4": { title: "Sinyal Analizi Tezgâhı", why: "Her yayıcı izinin arkasındaki kayıtları, darbe desenlerini ve spektrumları inceleyin." },
    },
  },
  "LP-4": {
    title: "Elektronik taarruz ve koruma",
    audience: "Karıştırılmış bir algılayıcının verisiyle karşılaşabilecek herkes",
    summary: "Gürültü karıştırmasının radar verisini nasıl etkilediği, karıştırılan hedeflerin kısa menzilde neden yeniden göründüğü ve koruma önlemlerinin ne kazandırdığı.",
    steps: {
      "LP-4.0": { title: "Gürültü karıştırması ve burn-through menzili", why: "Hedefi ve karıştırıcı gücünü değiştirin, yankının nerede üstün geldiğini izleyin." },
      "LP-4.1": { title: "Karıştırma ve burn-through", why: "Karıştırma altında tespitler neden kaybolur, neden geri gelir." },
      "LP-4.2": { title: "Gürültü Karıştırması ve Burn-Through", why: "Öz koruma karıştırıcısı, uzak mesafe karıştırıcısı ve bir karşı tedbir." },
      "LP-4.3": { title: "Elektronik koruma", why: "Mücadelenin radar tarafı." },
      "LP-4.4": { title: "Radar Yapılandırması", why: "Öngörülen burn-through menzilini korumalı ve korumasız durumda karşılaştırın." },
    },
  },
  "LP-5": {
    title: "Anomali incelemesi",
    audience: "Verinin neden yanlış göründüğünü açıklamak zorunda kalan herkes",
    summary: "Gerçek dünya etkilerini (kargaşa, maskeleme, karıştırma) algılayıcı hatalarından ayırmak için olayları, iz davranışını ve gerçek durumu kullanın.",
    steps: {
      "LP-5.1": { title: "Yenilik ve gerçek durum", why: "Takip edeceğiniz ipuçları." },
      "LP-5.2": { title: "Olay Denetçisi", why: "Neyin ne zaman olduğunu filtreleyin ve olayları ilişkilendirin." },
      "LP-5.3": { title: "Bozuk Oturumda Hata Ayıklama", why: "Olağan davranışın içinden, enjekte edilmiş kalibrasyon hatasını bulun." },
      "LP-5.4": { title: "Görev Değerlendirmesi", why: "Beklediğinizi ölçülenle karşılaştırın." },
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

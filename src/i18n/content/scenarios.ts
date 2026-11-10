/**
 * Localized scenario text and the learning intent of each built-in scenario.
 * Scenario definitions (lib/sim/scenarios.ts) stay the English source of truth; this file
 * overlays Turkish text by ID. Custom scenarios from the Laboratory are shown as authored.
 */
import { useMemo } from "react";
import type { Scenario } from "@/lib/domain/types";
import { type Locale, useLocale } from "@/i18n";

interface ScenarioTr {
  name: string;
  purpose: string;
  briefing: string;
  completionCriteria: string;
  objectives: Record<string, { text: string; hint: string }>;
  expected: Record<string, string>;
  timeline: Record<string, string>;
  targets: Record<string, string>;
  clutter?: Record<string, string>;
  masks?: Record<string, string>;
  faults?: Record<string, string>;
}

const CONTROLS_TR: Record<string, string> = {
  "Start / pause / resume / step": "Başlat / duraklat / sürdür / adım ilerlet",
  "Playback speed": "Oynatma hızı",
  "Seek recorded timeline": "Kayıtlı zaman çizelgesinde gezinme",
  "Layer toggles (tracks, detections, clutter, truth)": "Katman açma/kapama (izler, tespitler, kargaşa, gerçek durum)",
  "Radar configuration (live head only)": "Radar yapılandırması (yalnızca canlı akışta)",
  "Flag anomaly (inspector)": "Denetçide anomali işaretleme",
  "Electronic protection settings": "Elektronik koruma ayarları",
};

export const CONCEPTS_TR: Record<string, string> = {
  detection: "tespit",
  track: "iz",
  target: "hedef",
  "track confirmation": "iz onayı",
  "scan period": "tarama periyodu",
  "multi-target tracking": "çoklu hedef takibi",
  "radial velocity": "radyal hız",
  "kinematic class": "kinematik sınıf",
  "PDW-style records": "PDW benzeri kayıtlar",
  "data association": "veri ilişkilendirme",
  "association gate": "ilişkilendirme kapısı",
  "range resolution": "menzil çözünürlüğü",
  "track ID swap": "iz kimliği karışması",
  clutter: "kargaşa",
  "false alarm": "yanlış alarm",
  Pfa: "Pfa",
  "M-of-N confirmation": "N taramada M onayı",
  "tentative track": "geçici iz",
  "missed detection": "kaçırılan tespit",
  coasting: "kör takip",
  "track loss": "iz kaybı",
  "probability of detection": "tespit olasılığı (Pd)",
  masking: "maskeleme",
  debugging: "hata ayıklama",
  "electronic attack": "elektronik taarruz (ET)",
  "noise jamming": "gürültü karıştırması",
  "jamming strobe": "karıştırma strobu",
  "burn-through": "burn-through",
  "electronic protection": "elektronik koruma (EK)",
  "electronic support": "elektronik destek (ED)",
  deinterleaving: "darbe ayrıştırma",
  "emitter identification": "yayıcı tanımlama",
  PRI: "PRI",
  "frequency agility": "frekans çevikliği",
  innovation: "yenilik (ölçüm artığı)",
  "calibration error": "kalibrasyon hatası",
  "event correlation": "olay korelasyonu",
};

export function conceptLabel(c: string, locale: Locale): string {
  return locale === "tr" ? (CONCEPTS_TR[c] ?? c) : c;
}

const SCENARIOS_TR: Record<string, ScenarioTr> = {
  "SCN-01": {
    name: "İlk Tespit",
    purpose: "Hedef, tespit ve iz kavramlarını birbirinden ayırın.",
    briefing:
      "Kuzeydoğudan tek bir sentetik sabit kanatlı hedef yaklaşıyor. Radar hedefi doğrudan görmez. Hüzme hedefin üzerinden her geçtiğinde tespit modeli bir tespit üretebilir; tespit, gürültülü bir menzil/kerteriz ölçümüdür. İz yöneticisi art arda gelen tespitleri ilişkilendirerek iz oluşturur. İz geçici olarak başlar, N taramada M isabet sağlanınca onaylanır. İşleme zincirinin kestirimini simüle edilen hedefle (gerçek durum) karşılaştırmak için Gerçek durum katmanını açın.",
    completionCriteria: "Zorunlu görevlerin hepsini tamamlayın. Senaryo T+00:02:00'da kendiliğinden sona erer.",
    objectives: {
      "SCN-01.o1": { text: "Ham bir tespit seçin; ölçülen menzilini ve kerterizini okuyun.", hint: "Tespitler katmanını açıp küçük artılardan birine tıklayın ya da Tespitler sekmesini kullanın." },
      "SCN-01.o2": { text: "Tespitlerden oluşan onaylı izi seçin.", hint: "TRACK_CONFIRMED olayını bekleyin, ardından iz simgesine ya da tablodaki satırına tıklayın." },
      "SCN-01.o3": { text: "Gerçek durum katmanını açın ve hedefi iziyle karşılaştırın.", hint: "Katman denetimleri ekranın üstünde yer alır. Gerçek durum bilgisi yalnızca simülasyonda bulunur." },
      "SCN-01.o4": { text: "Onaylı iz varken simülasyonu duraklatın ve donmuş görüntüyü inceleyin.", hint: "Boşluk tuşuna ya da duraklat düğmesine basın." },
    },
    expected: {
      "EXP-01": "Hedefi en az bir onaylı iz izler",
      "EXP-02": "Gürültüden onaylı iz oluşmaz",
    },
    timeline: {
      "TL-01": "İlk taramalara dikkat edin: henüz hiç iz yokken tespitler görünmeye başlar.",
      "TL-02": "İz bu noktada onaylanmış olmalı. İzin konumunu Gerçek durum katmanıyla karşılaştırın.",
    },
    targets: { "TGT-01": "Yaklaşan sabit kanatlı" },
  },
  "SCN-02": {
    name: "Çoklu Hedef Takibi",
    purpose: "Farklı sınıflardaki birkaç hedefi inceleyin, iz geçmişlerini karşılaştırın.",
    briefing:
      "Kapsama alanında beş sentetik nesne hareket ediyor; bunlardan biri sonradan ortaya çıkar. İkisinde sentetik yayıcı bulunduğu için pasif alıcı bu ikisi için PDW benzeri kayıtlar da üretir. Birkaç izi inceleyin; kinematik sınıflarını, radyal hızlarını ve güncelleme geçmişlerini karşılaştırın. Yayıcı kayıtlarını görmek için Sinyal Analizi Tezgâhı'nı açın.",
    completionCriteria: "Senaryo T+00:03:00'da sona ermeden tüm görevleri tamamlayın.",
    objectives: {
      "SCN-02.o1": { text: "En az dört farklı hedef için onaylı iz elde edin.", hint: "Simülasyonu çalışır durumda bırakın. Hızlı ve yavaş hedefler farklı zamanlarda onaylanır." },
      "SCN-02.o2": { text: "En az üç farklı izin geçmişini inceleyin.", hint: "İzler sekmesinden izleri seçin ve denetçideki Geçmiş bölümünü okuyun." },
      "SCN-02.o3": { text: "Sinyal Analizi Tezgâhı'nı açın ve PDW benzeri kayıtlardan birini seçin.", hint: "Analiz → Sinyal Analizi sayfasını açın, ardından kayıt tablosunda bir satıra tıklayın." },
    },
    expected: {
      "EXP-01": "En az dört hedef onaylı izle takip edilir",
      "EXP-02": "En fazla bir onaylı yanlış iz (gürültü/kargaşa) oluşur",
    },
    timeline: { "TL-01": "Doğudan kapsama alanına yeni bir hedef giriyor." },
    targets: {
      "TGT-01": "Batıdaki sabit kanatlı",
      "TGT-02": "Yayıcılı platform A",
      "TGT-03": "Güneydoğudaki döner kanatlı",
      "TGT-04": "Su üstü gemisi",
      "TGT-05": "Sonradan gelen sabit kanatlı",
    },
    clutter: { "CP-01": "Yakın menzil yer kargaşası" },
  },
  "SCN-03": {
    name: "Kesişen Hedefler",
    purpose: "Birbirine yakın geçen iki hedefte iz ilişkilendirmesinin nasıl işlediğini inceleyin.",
    briefing:
      "İki sentetik sabit kanatlı hedefin kerterizleri T+00:01:15 civarında 30°'lik kesişme açısıyla çakışıyor; bu sırada hedefler arasında menzilde yaklaşık 400 m fark vardır. Kesişme noktasının yakınında bir tespit, iki izin ilişkilendirme kapısına birden düşebilir. ASSOCIATION_AMBIGUITY olaylarını takip edin ve iz kimliklerinin doğru hedeflerde kalıp kalmadığını kontrol edin. Ardından darbe genişliğini artırın (örneğin 10 µs). Menzil çözünürlüğü (c·τ/2 = 1,5 km) 400 m'lik aralıktan daha kaba hale gelir ve iki hedef birleşik tespitler üretir (UNRESOLVED_TARGETS).",
    completionCriteria: "Senaryo T+00:02:30'da sona ermeden tüm görevleri tamamlayın.",
    objectives: {
      "SCN-03.o1": { text: "Bir ASSOCIATION_AMBIGUITY olayını açın ve olaya karışan izleri belirleyin.", hint: "Olaylar sekmesinde ASSOCIATION_AMBIGUITY diye arayın ya da Olay Denetçisi'ni kullanın." },
      "SCN-03.o2": { text: "T+00:01:20'den sonra kesişen izlerden birini inceleyin.", hint: "İzi seçin; geçmişine ve ilişkilendirilen tespitlerine bakın." },
      "SCN-03.o3": { text: "Darbe genişliğini değiştirin ve çözünürlüğe etkisini gözlemleyin.", hint: "Radar Yapılandırması → Temsili dalga biçimi → Darbe genişliği." },
    },
    expected: {
      "EXP-01": "İki hedef de onaylı izle takip edilir",
      "EXP-02": "Varsayılan ayarlarda iz kimlikleri yer değiştirmez",
    },
    timeline: {
      "TL-01": "Hedefler arasındaki uzaklık artık yaklaşık iki kapı yarıçapına indi.",
      "TL-02": "En yakın geçiş: kerterizler aynı, menzil farkı yaklaşık 400 m.",
    },
    targets: { "TGT-01": "Kesişen, kuzeydoğu yönlü", "TGT-02": "Kesişen, güneydoğu yönlü" },
  },
  "SCN-04": {
    name: "Kargaşa ve Yanlış Tespitler",
    purpose: "Gerçek hedeflerden gelen tespitleri, simüle edilen kargaşa ve gürültü tespitlerinden ayırın.",
    briefing:
      "İki kargaşa bölgesi, hiçbir hedeften kaynaklanmayan çok sayıda tespit üretiyor. İkinci bölge T+00:00:40'ta devreye girer. Hiçbir ize ilişkilendirilemeyen her kargaşa tespiti yeni bir geçici iz başlatır; bu izlerin çoğu N taramada M kuralını sağlayamadan düşürülür. Yavaş bir döner kanatlı hedef, yakın menzildeki bölgenin içinden geçiyor. Kargaşanın nerede üretildiğini görmek için Kargaşa ve Gerçek durum katmanlarını kullanın. Ardından kargaşa filtresi zayıflatmasını ya da Pfa üssünü değiştirip yanlış tespit oranını karşılaştırın.",
    completionCriteria: "Senaryo T+00:02:30'da sona ermeden tüm görevleri tamamlayın.",
    objectives: {
      "SCN-04.o1": { text: "Kargaşa katmanını açın ve gerçek kaynağı kargaşa olan bir tespit seçin.", hint: "Tespit denetçisi, tespitin simülasyon gerçeğindeki kaynağını gösterir." },
      "SCN-04.o2": { text: "En az beş geçici izin düşürüldüğünü gözlemleyin.", hint: "TRACK_DROPPED olayları Olaylar sekmesinde listelenir." },
      "SCN-04.o3": { text: "Kargaşa zayıflatmasını ya da Pfa üssünü değiştirin.", hint: "Radar Yapılandırması → Ortam ve kargaşa ya da Tespit modeli." },
    },
    expected: {
      "EXP-01": "Kargaşa, sonradan düşürülen geçici izler üretir",
      "EXP-02": "Varsayılan ayarlarda bazı kargaşa tespiti dizileri N taramada M kuralını geçerek onaylı yanlış ize dönüşür (bunları azaltmak için M'yi ya da kargaşa zayıflatmasını artırın)",
    },
    timeline: {
      "TL-01": "Güneydeki kargaşa kuşağı devreye giriyor.",
      "TL-02": "Güneydeki kargaşa kuşağı sönümleniyor.",
    },
    targets: { "TGT-01": "Kargaşa üzerindeki döner kanatlı", "TGT-02": "Güneye giden sabit kanatlı", "TGT-03": "Su üstü gemisi" },
    clutter: { "CP-01": "Yakın menzil yer kargaşası", "CP-02": "Güney kargaşa kuşağı" },
  },
  "SCN-05": {
    name: "Kesintili Tespitler",
    purpose: "Kaçırılan güncellemeleri, kör takibi ve iz sürekliliğini inceleyin.",
    briefing:
      "Küçük bir İHA, arazi gölgesinde kalan bir sektörden geçiyor (temsili maskeleme: bu sektörde tespit mümkün değildir). İkinci küçük İHA, tespit olasılığının yalnızca %50 civarında kaldığı bir menzilde uçuyor. Beklenen güncellemeler alınamayınca izler kör takibe geçer, kör takip sınırı aşılınca da kayıp ilan edilir. İz durumunun nasıl değiştiğini inceleyin; ardından kör takip sınırını değiştirip sürekliliğe etkisini görün.",
    completionCriteria: "Senaryo T+00:03:00'da sona ermeden tüm görevleri tamamlayın.",
    objectives: {
      "SCN-05.o1": { text: "Kör takipteki bir izi seçin.", hint: "Kör takipteki izler noktalı simgeyle çizilir; tabloda durumları 'kör takip' olarak görünür." },
      "SCN-05.o2": { text: "Bir TRACK_LOST olayı bulun ve kaybolan izin geçmişini inceleyin.", hint: "Olaylar sekmesinde TRACK_LOST diye arayın." },
      "SCN-05.o3": { text: "Kör takip sınırı parametresini değiştirin.", hint: "Radar Yapılandırması → İz yönetimi → Kör takip sınırı." },
    },
    expected: {
      "EXP-01": "En az bir iz, kaçırılan güncellemeler boyunca kör takipte kalır",
      "EXP-02": "En az bir iz kaybolur (süreklilik kopar)",
    },
    timeline: { "TL-01": "İlk İHA arazi gölgesindeki sektöre yaklaşıyor." },
    targets: { "TGT-01": "Arazi gölgesinden geçen İHA", "TGT-02": "Sınır menzildeki İHA", "TGT-03": "Referans sabit kanatlı" },
    masks: { "MS-01": "Arazi gölgesi (temsili)" },
  },
  "SCN-06": {
    name: "Bozuk Oturumda Hata Ayıklama",
    purpose: "Olayları, izleri ve gerçek durumu kullanarak oturuma enjekte edilmiş, belgelenmiş bir simülasyon tutarsızlığını bulun.",
    briefing:
      "Oturumda, belgelenmiş türlerden birine ait enjekte edilmiş tek bir hata var. Açıklanmayan bir anda ölçüm kalibrasyon hatası başlar ve kapsama alanının bir kısmındaki tespitleri etkiler. Desteklenen hata türleri: bearing-bias ve range-offset (bkz. API ve Şema Referansı → Hata türleri). Davranışın tutarsızlaştığı anı ve hatadan etkilenen nesneleri bulun. Sonra denetçideki 'Anomali işaretle' düğmesiyle işaretleyin. Hatanın ne olduğu görev değerlendirmesinde açıklanır.",
    completionCriteria: "Anomaliyi doğru işaretleyin. Senaryo T+00:03:00'da sona erer.",
    objectives: {
      "SCN-06.o1": { text: "Anomaliyi doğru zamanda (hatanın başlangıcından en çok ±10 s sapmayla) ya da etkilenen bir nesne üzerinde işaretleyin.", hint: "Kaybolup yeniden başlatılan izleri ya da yeniliği (ölçüm artığı) aniden büyüyen güncellemeleri arayın." },
      "SCN-06.o2": { text: "Bir izin yenilik geçmişini inceleyin.", hint: "Bir iz seçin; Geçmiş tablosunda her güncellemenin yeniliği listelenir." },
      "SCN-06.o3": { text: "Gerçek durum katmanını kullanarak tespitleri simülasyon gerçeğiyle karşılaştırın.", hint: "Gerçek durum katmanı, tespitlerin nerede olması gerektiğini gösterir." },
    },
    expected: {
      "EXP-01": "Hata en az bir tespiti bozar",
      "EXP-02": "Hata en az bir izin sürekliliğini koparır",
    },
    timeline: {},
    targets: { "TGT-01": "Güneye giden sabit kanatlı", "TGT-02": "Frekans çevik yayıcılı platform", "TGT-03": "Havada bekleyen döner kanatlı" },
    faults: { "FLT-01": "100° ile 160° arasında ölçülen tespitlere +5°'lik kerteriz kalibrasyon kayması uygulanır." },
  },
  "SCN-07": {
    name: "Gürültü Karıştırması ve Burn-Through",
    purpose: "Gürültü karıştırmasının radar verisini nasıl etkilediğini, karıştırıcının kerterizi bilinirken menzilinin neden bilinemediğini ve bir karşı tedbirin ne kazandırdığını görün.",
    briefing:
      "Yaklaşan taarruz uçağında, T+00:00:40'ta devreye giren bir öz koruma gürültü karıştırıcısı var. Karıştırma radar alıcısına gürültü ekler; uçağın yankısı bu gürültünün altında kalır, tespitleri kesilir ve izi kaybolur. Radar ise karıştırmanın kendisini görmeye devam eder: karıştırıcının kerterizinde, menzil bilgisi taşımayan bir çizgi, yani strob. Uçak yaklaştıkça yankısı karıştırma sinyalinden daha hızlı güçlenir ve belli bir menzilde yankı yeniden baskın gelir. Bu menzile burn-through menzili denir. Daha sonra radar menzilinin çok ötesindeki bir uzak mesafe karıştırıcısı kuzeybatıdan karıştırmaya başlar. O sektörü kör eder; anten yan lobları üzerinden de tüm kerterizlere bir miktar gürültü sızar. Frekans çevikliğini deneyin (Radar Yapılandırması → Elektronik koruma) ve burn-through menzilini karşılaştırın.",
    completionCriteria: "Senaryo T+00:03:20'de sona ermeden tüm görevleri tamamlayın.",
    objectives: {
      "SCN-07.o1": { text: "Ekranda bir karıştırma strobu bulun ve ona ait JAM_STROBE olayını açın.", hint: "T+00:40'tan sonra ekrandaki soluk kamaya tıklayın ya da Olaylar sekmesinde bir JAM_STROBE satırı seçin. Olayda karıştırıcının kerterizi ve J/N değeri yer alır." },
      "SCN-07.o2": { text: "Karıştırma başladıktan sonra kaybolan bir iz bulun.", hint: "Olaylar sekmesinde TRACK_LOST diye arayın ya da İzler sekmesinde 'Bitenleri göster' kutusunu işaretleyip kaybolan izi seçin." },
      "SCN-07.o3": { text: "Bir BURN_THROUGH olayını açın ve yankının karıştırmayı yendiği menzili okuyun.", hint: "Bu olay koşumun sonlarına doğru, taarruz uçağı yaklaşmışken oluşur." },
      "SCN-07.o4": { text: "Bir elektronik koruma ayarını değiştirin ve öngörülen burn-through menzilini karşılaştırın.", hint: "Radar Yapılandırması → Elektronik koruma → Frekans çevikliği." },
    },
    expected: {
      "EXP-01": "İki karıştırıcının karıştırması da strob olarak görünür",
      "EXP-02": "Karıştırma iz sürekliliğini bozar (en az bir iz kaybolur)",
      "EXP-03": "Senaryo bitmeden taarruz uçağının yankısı karıştırmayı yener (burn-through)",
    },
    timeline: {
      "TL-01": "Taarruz uçağı şu an normal şekilde takip ediliyor. Karıştırıcısı 10 saniye sonra devreye girecek.",
      "TL-02": "Kuzeybatıda, radar menzilinin ötesindeki bir uzak mesafe karıştırıcısı devreye girmek üzere.",
    },
    targets: {
      "TGT-01": "Taarruz uçağı (öz koruma karıştırıcısı)",
      "TGT-02": "Nakliye uçağı (referans)",
      "TGT-03": "Uzak mesafe karıştırma uçağı",
      "TGT-04": "Karıştırıcıyla aynı kerterizdeki refakat uçağı",
    },
  },
  "SCN-08": {
    name: "Yayıcı Tanımlama",
    purpose: "ED sisteminin iç içe geçmiş darbeleri yayıcılara nasıl ayırdığını ve bunları kütüphaneyle karşılaştırarak nasıl tanımladığını adım adım izleyin.",
    briefing:
      "Beş platformun her birinde kendi radarı bulunuyor. Pasif alıcı bu radarların darbelerini zamanda iç içe geçmiş halde alır. ED işleme, darbeleri geliş açısına (AOA) ve darbe genişliğine göre yayıcı izlerine ayırır; her izin RF değerini, darbe genişliğini ve PRI desenini ölçer, ardından bunları ED kütüphanesiyle karşılaştırır. İki uçakta aynı türde yayıcı var: tanımlama platformu değil, yayıcı türünü verir. Yayıcılardan biri frekansını darbeden darbeye değiştiriyor. Bir başkası ise kütüphanede hiç yok ve bilinen bir yayıcıyla neredeyse aynı kerterizde bulunuyor. Yayıcı izlerini Sinyal Analizi Tezgâhı'nda ve ekranda (ED kerterizleri katmanı) açın; kimlikleri kayıtların gösterdiğiyle karşılaştırın.",
    completionCriteria: "Senaryo T+00:03:00'da sona ermeden zorunlu görevlerin hepsini tamamlayın.",
    objectives: {
      "SCN-08.o1": { text: "Tanımlanmış bir yayıcı izi seçin; kimliğini ve eşleşme puanını okuyun.", hint: "Ekrandaki kesikli kerteriz çizgilerinden birine tıklayın ya da alttaki ED yayıcıları sekmesinden bir satır seçin." },
      "SCN-08.o2": { text: "ED kütüphanesinin tanımlayamadığı yayıcıyı bulun.", hint: "EMITTER_UNKNOWN olayına ya da 'bilinmiyor' olarak işaretlenmiş yayıcı izine bakın." },
      "SCN-08.o3": { text: "Aynı kimliği taşıyan iki farklı yayıcı izi seçin.", hint: "Tür aynı; platformlar ve kerterizler farklı." },
      "SCN-08.o4": { text: "Frekans çevik yayıcıya ait PDW benzeri kayıtlardan birini seçin.", hint: "Sinyal Analizi → kayıt tablosu. Bu yayıcının RF değeri darbeden darbeye değişir." },
    },
    expected: {
      "EXP-01": "En az dört yayıcı izi kütüphaneden tanımlanır",
      "EXP-02": "Kütüphanede olmayan yayıcı 'bilinmiyor' olarak raporlanır",
      "EXP-03": "Hiçbir yayıcı izine yanlış kimlik atanmaz",
    },
    timeline: { "TL-01": "Kuzeydoğudaki iki yayıcı arasında yalnızca birkaç derece fark var. ED'nin bunları nasıl ayrı tuttuğuna dikkat edin." },
    targets: {
      "TGT-01": "Devriye uçağı 1",
      "TGT-02": "Devriye uçağı 2",
      "TGT-03": "Frekans çevik yayıcılı uçak",
      "TGT-04": "Su üstü gemisi",
      "TGT-05": "Kütüphane dışı yayıcılı uçak",
    },
  },
};

/** Scenario with display text in the given locale. IDs, numbers and config are unchanged. */
export function localizeScenario(s: Scenario, locale: Locale): Scenario {
  const tr = locale === "tr" && !s.custom ? SCENARIOS_TR[s.id] : undefined;
  if (!tr) return s;
  return {
    ...s,
    name: tr.name,
    purpose: tr.purpose,
    briefing: tr.briefing,
    completionCriteria: tr.completionCriteria,
    concepts: s.concepts.map((c) => CONCEPTS_TR[c] ?? c),
    availableControls: s.availableControls.map((c) => CONTROLS_TR[c] ?? c),
    objectives: s.objectives.map((o) => ({ ...o, ...tr.objectives[o.id] })),
    expected: s.expected.map((e) => ({ ...e, description: tr.expected[e.id] ?? e.description })),
    timeline: s.timeline.map((e) => ({ ...e, note: tr.timeline[e.id] ?? e.note })),
    targets: s.targets.map((t) => ({ ...t, label: tr.targets[t.id] ?? t.label })),
    clutterPatches: s.clutterPatches.map((p) => ({ ...p, label: tr.clutter?.[p.id] ?? p.label })),
    masks: s.masks.map((m) => ({ ...m, label: tr.masks?.[m.id] ?? m.label })),
    faults: s.faults.map((f) => ({ ...f, description: tr.faults?.[f.id] ?? f.description })),
  };
}

export function useLocalizedScenario<S extends Scenario | null | undefined>(s: S): S {
  const locale = useLocale();
  return useMemo(() => (s ? localizeScenario(s, locale) : s) as S, [s, locale]);
}

export function useLocalizedScenarios(list: Scenario[]): Scenario[] {
  const locale = useLocale();
  return useMemo(() => list.map((s) => localizeScenario(s, locale)), [list, locale]);
}

/** Scenario name by ID in the given locale (for stored results that only keep the ID). */
export function scenarioName(id: string, fallback: string, locale: Locale): string {
  return locale === "tr" ? (SCENARIOS_TR[id]?.name ?? fallback) : fallback;
}

// ---------------------------------------------------------------------------
// Learning intent: what the learner understands after each scenario
// ---------------------------------------------------------------------------

export interface ScenarioIntent {
  /** What the learner understands and can explain after the scenario. */
  gains: string[];
  /** How the same effect shows up with real sensors and real data. */
  inPractice: string[];
}

const SCENARIO_INTENTS: Record<string, Record<Locale, ScenarioIntent>> = {
  "SCN-01": {
    en: {
      gains: [
        "Tell a target (what is really there), a detection (one measurement) and a track (an estimate) apart.",
        "Explain why a new track starts tentative and is confirmed only after several detections agree.",
        "Read measurement error as the gap between a detection and the truth.",
      ],
      inPractice: [
        "Operators and downstream systems only ever see detections and tracks. Truth is never available, so judging a track means judging its consistency.",
        "Confirmation delay is a deliberate design choice: a few seconds of delay in exchange for far fewer false objects.",
      ],
    },
    tr: {
      gains: [
        "Hedefi (gerçekte var olan nesne), tespiti (tek bir ölçüm) ve izi (kestirim) birbirinden ayırt edebilmek.",
        "Yeni bir izin neden önce geçici olarak başladığını ve ancak birkaç tespit birbirini doğruladığında onaylandığını açıklayabilmek.",
        "Tespit ile gerçek durum arasındaki farkı ölçüm hatası olarak yorumlayabilmek.",
      ],
      inPractice: [
        "Operatörlerin ve izleri kullanan sistemlerin elinde yalnızca tespitler ve izler vardır. Gerçek durum hiçbir zaman bilinmez; bu nedenle bir izi değerlendirmek, onun tutarlılığını değerlendirmek demektir.",
        "Onay gecikmesi bilinçli bir tasarım tercihidir: birkaç saniyelik gecikmeye karşılık çok daha az yanlış nesne.",
      ],
    },
  },
  "SCN-02": {
    en: {
      gains: [
        "Explain why fast and slow objects behave differently in a tracker that updates once per scan.",
        "Relate radial velocity to the direction of motion, not to speed.",
        "See that an active sensor (radar) and a passive one (ES receiver) describe the same object with different kinds of data.",
      ],
      inPractice: [
        "A surveillance picture combines objects with very different dynamics, from ships to jets, all updated at the same slow rate.",
        "Linking an emitter to a radar track is an inference from bearing and behaviour; real systems label such links with a confidence, not as fact.",
      ],
    },
    tr: {
      gains: [
        "Her taramada yalnızca bir kez güncellenen iz takipçisinde hızlı ve yavaş nesnelerin neden farklı davrandığını açıklayabilmek.",
        "Radyal hızı süratle değil, hareketin yönüyle ilişkilendirebilmek.",
        "Aktif algılayıcının (radar) ve pasif algılayıcının (ED alıcısı) aynı nesneyi farklı türde verilerle tarif ettiğini görmek.",
      ],
      inPractice: [
        "Gözetleme resmi, gemiden jet uçağına kadar dinamikleri çok farklı nesneleri bir araya getirir ve hepsini aynı yavaş hızla günceller.",
        "Yayıcıyı radar izine bağlamak kerteriz ve davranıştan yapılan bir çıkarımdır; gerçek sistemler bu bağı kesin bilgi olarak değil, güven düzeyiyle birlikte verir.",
      ],
    },
  },
  "SCN-03": {
    en: {
      gains: [
        "Recognise from the events when the tracker had to guess which detection belonged to which object.",
        "Predict when two nearby objects merge into one detection, from pulse width and beamwidth.",
        "Judge whether track identities survived a crossing.",
      ],
      inPractice: [
        "Formations, crossings and refuelling pairs are where track identities are most often wrong.",
        "A sensor setting (the waveform) changes what the tracker can possibly resolve; no tracker can separate objects the sensor merged.",
      ],
    },
    tr: {
      gains: [
        "Hangi tespitin hangi nesneye ait olduğunu iz takipçisinin tahmin etmek zorunda kaldığı anları olaylardan fark edebilmek.",
        "İki yakın nesnenin ne zaman tek tespitte birleşeceğini darbe genişliği ve hüzme genişliğinden öngörebilmek.",
        "İz kimliklerinin kesişmeden doğru çıkıp çıkmadığını değerlendirebilmek.",
      ],
      inPractice: [
        "İz kimlikleri en sık kol uçuşlarında, kesişmelerde ve yakıt ikmali yapan çiftlerde karışır.",
        "Algılayıcı ayarı (dalga biçimi), iz takipçisinin neleri ayırabileceğinin sınırını çizer; algılayıcının birleştirdiği nesneleri hiçbir iz takipçisi ayıramaz.",
      ],
    },
  },
  "SCN-04": {
    en: {
      gains: [
        "Explain why false detections are constant and how many to expect.",
        "Explain how requiring several consistent detections filters clutter, and what it costs.",
        "Change a threshold or filter setting and judge the trade-off from the results.",
      ],
      inPractice: [
        "Near coasts, cities and in rain, clutter produces a steady stream of false detections and short-lived tracks.",
        "Every setting that removes false tracks also delays or loses some real ones; the balance depends on the mission.",
      ],
    },
    tr: {
      gains: [
        "Yanlış tespitlerin neden her zaman var olduğunu ve kaç tane bekleneceğini açıklayabilmek.",
        "Birkaç tutarlı tespit şartı koymanın kargaşayı nasıl elediğini ve bunun bedelini açıklayabilmek.",
        "Eşik ya da filtre ayarını değiştirip getirdiği dengeyi sonuçlara bakarak değerlendirebilmek.",
      ],
      inPractice: [
        "Kıyılara ve şehirlere yakın bölgelerde ve yağmurda kargaşa, sürekli olarak yanlış tespit ve kısa ömürlü iz üretir.",
        "Yanlış izleri azaltan her ayar bazı gerçek izleri de geciktirir ya da kaybettirir; doğru denge operasyonel ihtiyaca göre değişir.",
      ],
    },
  },
  "SCN-05": {
    en: {
      gains: [
        "Tell a missed detection, a blind (masked) area and a lost track apart.",
        "Explain the coasting → lost sequence and what the coast limit trades off.",
        "Read a track's history to find where and why continuity broke.",
      ],
      inPractice: [
        "Small drones, low flyers and objects behind terrain are detected intermittently; broken tracks and new IDs for the same object are normal.",
        "'No data' is not the same as 'nothing there'. Systems must show how old and how certain a track is.",
      ],
    },
    tr: {
      gains: [
        "Kaçırılan tespiti, kör (maskelenmiş) bölgeyi ve kaybolan izi birbirinden ayırt edebilmek.",
        "Kör takip → kayıp geçişini ve kör takip sınırının neyi neye karşı dengelediğini açıklayabilmek.",
        "İz geçmişini okuyarak sürekliliğin nerede ve neden koptuğunu bulabilmek.",
      ],
      inPractice: [
        "Küçük İHA'lar, alçaktan uçan nesneler ve arazinin arkasında kalanlar kesintili tespit edilir; izlerin kopması ve aynı nesneye yeni kimlik verilmesi olağandır.",
        "'Veri yok', 'orada bir şey yok' anlamına gelmez. Sistemler bir izin ne kadar eski ve ne kadar kesin olduğunu göstermelidir.",
      ],
    },
  },
  "SCN-06": {
    en: {
      gains: [
        "Localise a problem in time and space using events, track behaviour and truth.",
        "Tell a sensor fault (affecting everything in a region) from a target behaviour (affecting one object).",
        "Describe an anomaly with evidence that someone else can check.",
      ],
      inPractice: [
        "Calibration errors look like tracking problems. Checking the raw measurements first often finds the real cause quickly.",
        "Reproducible data (same inputs, same results) turns a one-off oddity into something that can be investigated and confirmed.",
      ],
    },
    tr: {
      gains: [
        "Olaylardan, iz davranışından ve gerçek durumdan yararlanarak bir sorunun zamanını ve yerini daraltabilmek.",
        "Algılayıcı hatasını (bir bölgedeki her şeyi etkiler) hedef davranışından (tek bir nesneyi etkiler) ayırt edebilmek.",
        "Bir anomaliyi, başkalarının da doğrulayabileceği kanıtlarla tarif edebilmek.",
      ],
      inPractice: [
        "Kalibrasyon hataları iz takibi sorunu gibi görünür. İşe ham ölçümleri kontrol ederek başlamak, asıl nedeni çoğu zaman hızla ortaya çıkarır.",
        "Yeniden üretilebilir veri (aynı girdi, aynı sonuç), bir kerelik bir tuhaflığı incelenip doğrulanabilir bir bulguya dönüştürür.",
      ],
    },
  },
  "SCN-07": {
    en: {
      gains: [
        "Explain what noise jamming does to radar data: lost detections in the jammed direction, not everywhere.",
        "Explain why a jammer gives away its bearing but not its range.",
        "Explain burn-through, and how protection measures move it to longer range.",
      ],
      inPractice: [
        "Under jamming, missing detections and lost tracks are expected behaviour, and strobes are useful information, not display noise.",
        "Data from a jammed radar must be read together with its protection settings; the same scene looks very different with and without them.",
      ],
    },
    tr: {
      gains: [
        "Gürültü karıştırmasının radar verisine etkisini açıklayabilmek: tespitler her yerde değil, karıştırılan yönde kaybolur.",
        "Karıştırıcının kerterizini ele verip menzilini neden vermediğini açıklayabilmek.",
        "Burn-through menzilini ve koruma önlemlerinin bu menzili nasıl uzattığını açıklayabilmek.",
      ],
      inPractice: [
        "Karıştırma altında tespitlerin eksilmesi ve izlerin kaybolması beklenen davranıştır; strob çizgileri ise ekran gürültüsü değil, işe yarar bilgidir.",
        "Karıştırılan radarın verisi koruma ayarlarıyla birlikte okunmalıdır; aynı sahne bu ayarlar açıkken ve kapalıyken çok farklı görünür.",
      ],
    },
  },
  "SCN-08": {
    en: {
      gains: [
        "Explain how a passive receiver separates many emitters heard at once.",
        "Read an emitter's fingerprint: frequency behaviour, pulse width and PRI pattern.",
        "Interpret an identification correctly: it names a type, not a platform, and 'unknown' is a valid result.",
      ],
      inPractice: [
        "ES gives early warning and direction, often long before radar contact, but no range.",
        "Libraries are never complete. An unknown emitter is a finding to report, and sorting errors propagate into wrong identities.",
      ],
    },
    tr: {
      gains: [
        "Pasif alıcının aynı anda aldığı çok sayıda yayıcıyı nasıl birbirinden ayırdığını açıklayabilmek.",
        "Bir yayıcının parmak izini okuyabilmek: frekans davranışı, darbe genişliği ve PRI deseni.",
        "Tanımlama sonucunu doğru yorumlayabilmek: sonuç platformu değil yayıcı türünü verir ve 'bilinmiyor' da geçerli bir sonuçtur.",
      ],
      inPractice: [
        "ED, çoğu zaman radar temasından çok önce erken uyarı ve yön bilgisi verir, ama menzil vermez.",
        "Kütüphaneler hiçbir zaman eksiksiz değildir. Bilinmeyen yayıcı raporlanması gereken bir bulgudur; darbe ayrıştırmadaki hatalar da yanlış kimliklere taşınır.",
      ],
    },
  },
};

const CUSTOM_INTENT: Record<Locale, ScenarioIntent> = {
  en: {
    gains: ["Test your own expectation about the model with a scenario you designed, then check it in the debrief."],
    inPractice: ["Building a minimal situation that shows one effect is how engineers separate causes in real investigations."],
  },
  tr: {
    gains: ["Model hakkındaki kendi beklentinizi tasarladığınız bir senaryoyla sınayın, ardından görev değerlendirmesinde kontrol edin."],
    inPractice: ["Mühendisler gerçek incelemelerde nedenleri, tek bir etkiyi gösteren en sade durumu kurarak birbirinden ayırır."],
  },
};

export function scenarioIntent(s: Pick<Scenario, "id" | "custom">, locale: Locale): ScenarioIntent {
  return (s.custom ? undefined : SCENARIO_INTENTS[s.id]?.[locale]) ?? CUSTOM_INTENT[locale];
}

export function useScenarioIntent(s: Pick<Scenario, "id" | "custom"> | null | undefined): ScenarioIntent | null {
  const locale = useLocale();
  return s ? scenarioIntent(s, locale) : null;
}

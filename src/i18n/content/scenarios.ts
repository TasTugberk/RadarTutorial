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
  "Start / pause / resume / step": "Başlat / duraklat / sürdür / adım",
  "Playback speed": "Oynatma hızı",
  "Seek recorded timeline": "Kayıtlı zaman çizelgesinde konumlan",
  "Layer toggles (tracks, detections, clutter, truth)": "Katman anahtarları (izler, tespitler, kargaşa, gerçek)",
  "Radar configuration (live head only)": "Radar yapılandırması (yalnızca canlı uçta)",
  "Flag anomaly (inspector)": "Anomali işaretle (denetçi)",
  "Electronic protection settings": "Elektronik koruma ayarları",
};

export const CONCEPTS_TR: Record<string, string> = {
  detection: "tespit",
  track: "iz",
  target: "hedef",
  "track confirmation": "iz onayı",
  "scan period": "tarama periyodu",
  "multi-target tracking": "çoklu hedef iz takibi",
  "radial velocity": "radyal hız",
  "kinematic class": "kinematik sınıf",
  "PDW-style records": "PDW tarzı kayıtlar",
  "data association": "veri ilişkilendirme",
  "association gate": "ilişkilendirme kapısı",
  "range resolution": "menzil çözünürlüğü",
  "track ID swap": "iz kimliği takası",
  clutter: "kargaşa",
  "false alarm": "yanlış alarm",
  Pfa: "Pfa",
  "M-of-N confirmation": "N'de M onayı",
  "tentative track": "geçici iz",
  "missed detection": "kaçırılan tespit",
  coasting: "kör takip",
  "track loss": "iz kaybı",
  "probability of detection": "tespit olasılığı",
  masking: "maskeleme",
  debugging: "hata ayıklama",
  "electronic attack": "elektronik taarruz",
  "noise jamming": "gürültü karıştırması",
  "jamming strobe": "karıştırma strobu",
  "burn-through": "burn-through (karıştırmayı aşma)",
  "electronic protection": "elektronik koruma",
  "electronic support": "elektronik destek",
  deinterleaving: "darbe ayrıştırma",
  "emitter identification": "yayıcı tanımlama",
  PRI: "PRI",
  "frequency agility": "frekans çevikliği",
  innovation: "inovasyon",
  "calibration error": "kalibrasyon hatası",
  "event correlation": "olay korelasyonu",
};

export function conceptLabel(c: string, locale: Locale): string {
  return locale === "tr" ? (CONCEPTS_TR[c] ?? c) : c;
}

const SCENARIOS_TR: Record<string, ScenarioTr> = {
  "SCN-01": {
    name: "İlk Tespit",
    purpose: "Hedef, tespit ve iz arasındaki farkı kavra.",
    briefing:
      "Tek bir sentetik sabit kanatlı hedef kuzeydoğudan yaklaşıyor. Radar hedefi doğrudan görmez. Hüzme hedefin üzerinden her geçtiğinde tespit modeli bir tespit üretebilir: gürültülü bir menzil/kerteriz ölçümü. İz yöneticisi ardışık tespitleri ilişkilendirerek bir iz oluşturur. İz geçici olarak başlar ve N taramada M isabetten sonra onaylanır. Simüle edilen hedefi (simülasyon gerçeği) işleme zincirinin kestirimiyle karşılaştırmak için Gerçek katmanını aç.",
    completionCriteria: "Zorunlu tüm görevleri tamamla. Senaryo T+00:02:00'da kendiliğinden biter.",
    objectives: {
      "SCN-01.o1": { text: "Ham bir tespit seç ve ölçülen menzilini ve kerterizini oku.", hint: "Tespitler katmanını aç ve küçük bir artıya tıkla ya da Tespitler sekmesini kullan." },
      "SCN-01.o2": { text: "Tespitlerin oluşturduğu onaylı izi seç.", hint: "TRACK_CONFIRMED olayını bekle, ardından iz simgesine ya da satırına tıkla." },
      "SCN-01.o3": { text: "Gerçek katmanını aç ve hedefi iziyle karşılaştır.", hint: "Katman denetimleri ekranın üstündedir. Gerçek bilgisi yalnızca simülasyonda vardır." },
      "SCN-01.o4": { text: "Onaylı bir iz varken simülasyonu duraklat ve sabit kareyi incele.", hint: "Boşluk tuşuna ya da duraklat düğmesine bas." },
    },
    expected: {
      "EXP-01": "Hedef en az bir onaylı iz tarafından tutulur",
      "EXP-02": "Gürültüden onaylı iz oluşmaz",
    },
    timeline: {
      "TL-01": "İlk taramaları izle: henüz hiçbir iz yokken tespitler görünür.",
      "TL-02": "İz şimdiye kadar onaylanmış olmalı. İz konumunu Gerçek katmanıyla karşılaştır.",
    },
    targets: { "TGT-01": "Yaklaşan sabit kanat" },
  },
  "SCN-02": {
    name: "Çoklu Hedef İz Takibi",
    purpose: "Farklı sınıflardan birkaç hedefi incele ve iz geçmişlerini karşılaştır.",
    briefing:
      "Beş sentetik nesne kapsama alanında hareket ediyor; biri daha sonra beliriyor. İkisi sentetik yayıcı taşıdığından pasif alıcı bunlar için PDW tarzı kayıtlar da üretir. Birkaç izi incele. Kinematik sınıflarını, radyal hızlarını ve güncelleme geçmişlerini karşılaştır; yayıcı kayıtlarını görmek için Sinyal Analizi Tezgâhı'nı aç.",
    completionCriteria: "Senaryo T+00:03:00'da bitmeden tüm görevleri tamamla.",
    objectives: {
      "SCN-02.o1": { text: "En az dört farklı hedefte onaylı iz elde et.", hint: "Simülasyonu çalıştır. Hızlı ve yavaş hedefler farklı zamanlarda onaylanır." },
      "SCN-02.o2": { text: "En az üç farklı izin geçmişini incele.", hint: "İzler sekmesinden iz seç ve denetçinin Geçmiş bölümünü oku." },
      "SCN-02.o3": { text: "Sinyal Analizi Tezgâhı'nı aç ve bir PDW tarzı kayıt seç.", hint: "Analiz → Sinyal Analizi Tezgâhı, ardından kayıt tablosunda bir satıra tıkla." },
    },
    expected: {
      "EXP-01": "En az dört hedef onaylı izlerle tutulur",
      "EXP-02": "En fazla bir onaylı yanlış iz (gürültü/kargaşa)",
    },
    timeline: { "TL-01": "Doğudan kapsama alanına yeni bir hedef giriyor." },
    targets: {
      "TGT-01": "Batıdaki sabit kanat",
      "TGT-02": "Yayıcı taşıyıcı A",
      "TGT-03": "Güneydoğudaki döner kanat",
      "TGT-04": "Su üstü gemisi",
      "TGT-05": "Geç gelen sabit kanat",
    },
    clutter: { "CP-01": "Yakın menzil yer kargaşası" },
  },
  "SCN-03": {
    name: "Kesişen Hedefler",
    purpose: "Birbirine yakın geçen iki hedefte iz ilişkilendirmesini keşfet.",
    briefing:
      "İki sentetik sabit kanatlı hedef T+00:01:15 civarında 30° kesişme açısıyla, menzilde yaklaşık 400 m arayla kerterizde kesişiyor. Kesişme yakınında bir tespit her iki izin ilişkilendirme kapısına da düşebilir. ASSOCIATION_AMBIGUITY olaylarını izle ve iz kimliklerinin doğru hedeflerde kalıp kalmadığını kontrol et. Ardından darbe genişliğini artır (örneğin 10 µs). Menzil çözünürlüğü (c·τ/2 = 1,5 km) 400 m'lik ayrımdan kabalaşır ve iki hedef birleşik tespitler üretir (UNRESOLVED_TARGETS).",
    completionCriteria: "Senaryo T+00:02:30'da bitmeden tüm görevleri tamamla.",
    objectives: {
      "SCN-03.o1": { text: "Bir ASSOCIATION_AMBIGUITY olayını aç ve ilgili izleri belirle.", hint: "Olaylar sekmesinde ASSOCIATION_AMBIGUITY ara (olay türleri İngilizce adlarıyla görünür) ya da Olay Denetçisi'ni kullan." },
      "SCN-03.o2": { text: "T+00:01:20'den sonra kesişen izlerden birini incele.", hint: "İzi seç; geçmişini ve ilişkili tespitlerini oku." },
      "SCN-03.o3": { text: "Darbe genişliğini değiştir ve çözünürlüğe etkisini gözle.", hint: "Radar Yapılandırması → Açıklayıcı dalga biçimi → Darbe genişliği." },
    },
    expected: {
      "EXP-01": "Her iki hedef de onaylı izlerle tutulur",
      "EXP-02": "Varsayılan ayarlarda iz kimliği takası olmaz",
    },
    timeline: {
      "TL-01": "Hedefler artık birbirlerine yaklaşık iki kapı yarıçapı uzaklıkta.",
      "TL-02": "En yakın geçiş: aynı kerteriz, menzilde yaklaşık 400 m ara.",
    },
    targets: { "TGT-01": "Kuzeydoğuya kesişen", "TGT-02": "Güneydoğuya kesişen" },
  },
  "SCN-04": {
    name: "Kargaşa ve Yanlış Tespitler",
    purpose: "Gerçek hedeflerin tespitlerini simüle edilmiş kargaşa ve gürültü tespitlerinden ayırt et.",
    briefing:
      "İki kargaşa bölgesi hiçbir hedeften gelmeyen çok sayıda tespit üretiyor. İkinci bölge T+00:00:40'ta etkinleşir. İlişkilendirilmemiş her kargaşa tespiti geçici bir iz başlatır; bunların çoğu N'de M kuralıyla onaylanmadan düşürülür. Yavaş bir döner kanatlı hedef yakın bölgenin içinden uçuyor. Kargaşanın nerede üretildiğini görmek için Kargaşa ve Gerçek katmanlarını kullan. Ardından kargaşa süzgeci zayıflatmasını ya da Pfa üssünü değiştir ve yanlış tespit oranını karşılaştır.",
    completionCriteria: "Senaryo T+00:02:30'da bitmeden tüm görevleri tamamla.",
    objectives: {
      "SCN-04.o1": { text: "Kargaşa katmanını aç ve gerçek kaynağı kargaşa olan bir tespit seç.", hint: "Tespit denetçisi tespitin simülasyon-gerçeği kaynağını gösterir." },
      "SCN-04.o2": { text: "En az beş geçici izin düşürüldüğünü gözle.", hint: "TRACK_DROPPED olayları Olaylar sekmesinde görünür." },
      "SCN-04.o3": { text: "Kargaşa zayıflatmasını ya da Pfa üssünü değiştir.", hint: "Radar Yapılandırması → Ortam ve kargaşa ya da Tespit modeli." },
    },
    expected: {
      "EXP-01": "Kargaşa, düşürülen geçici izler üretir",
      "EXP-02": "Varsayılan ayarlarda bazı kargaşa tespit dizileri N'de M kuralını geçip onaylı yanlış ize dönüşür (azaltmak için M'yi ya da kargaşa zayıflatmasını artır)",
    },
    timeline: {
      "TL-01": "Güney kargaşa kuşağı etkinleşiyor.",
      "TL-02": "Güney kargaşa kuşağı sönümleniyor.",
    },
    targets: { "TGT-01": "Kargaşa üzerindeki döner kanat", "TGT-02": "Güneye giden sabit kanat", "TGT-03": "Su üstü gemisi" },
    clutter: { "CP-01": "Yakın menzil yer kargaşası", "CP-02": "Güney kargaşa kuşağı" },
  },
  "SCN-05": {
    name: "Kesintili Tespitler",
    purpose: "Kaçırılan güncellemeleri, kör takibi ve iz sürekliliğini incele.",
    briefing:
      "Küçük bir İHA bir arazi gölgesi sektöründen geçiyor (açıklayıcı maskeleme: bu sektörde tespit mümkün değil). İkinci küçük İHA, tespit olasılığının yalnızca yaklaşık %50 olduğu bir menzilde uçuyor. Beklenen güncellemeler kaçırıldığında izler kör takibe geçer ve kör takip sınırından sonra kayıp ilan edilir. İz durumunun nasıl değiştiğini incele ve süreklilik üzerindeki etkisini görmek için kör takip sınırını değiştir.",
    completionCriteria: "Senaryo T+00:03:00'da bitmeden tüm görevleri tamamla.",
    objectives: {
      "SCN-05.o1": { text: "Kör takip durumundayken bir iz seç.", hint: "Kör takipteki izler noktalı simgeyle çizilir ve tabloda 'coasting' olarak görünür." },
      "SCN-05.o2": { text: "Bir TRACK_LOST olayı bul ve kaybolan izin geçmişini incele.", hint: "Olaylar sekmesinde TRACK_LOST ara; olay türleri İngilizce adlarıyla görünür." },
      "SCN-05.o3": { text: "Kör takip sınırı parametresini değiştir.", hint: "Radar Yapılandırması → İz yönetimi → Kör takip sınırı." },
    },
    expected: {
      "EXP-01": "En az bir iz kaçırılan güncellemeler boyunca kör takipte sürer",
      "EXP-02": "En az bir iz kaybolur (süreklilik kopması)",
    },
    timeline: { "TL-01": "İlk İHA arazi gölgesi sektörüne yaklaşıyor." },
    targets: { "TGT-01": "Arazi gölgesinden geçen İHA", "TGT-02": "Sınır menzildeki İHA", "TGT-03": "Referans sabit kanat" },
    masks: { "MS-01": "Arazi gölgesi (açıklayıcı)" },
  },
  "SCN-06": {
    name: "Bozuk Bir Oturumda Hata Ayıklama",
    purpose: "Olayları, izleri ve gerçeği kullanarak enjekte edilmiş, belgelenmiş bir simülasyon tutarsızlığını bul.",
    briefing:
      "Bu oturum, belgelenmiş türden enjekte edilmiş bir hata içeriyor. Bir ölçüm kalibrasyon hatası açıklanmayan bir zamanda başlıyor ve kapsama alanının bir bölümündeki tespitleri etkiliyor. Desteklenen hata türleri: bearing-bias ve range-offset (bkz. API ve Şema Başvurusu → Hatalar). Davranışın tutarsızlaştığı zamanı ve etkilediği nesneleri bul. Ardından denetçideki 'Anomali işaretle' ile işaretle. Hata, değerlendirmede açığa çıkarılır.",
    completionCriteria: "Anomaliyi doğru işaretle. Senaryo T+00:03:00'da biter.",
    objectives: {
      "SCN-06.o1": { text: "Bir anomaliyi doğru zamanda (başlangıçtan ±10 s içinde) ya da etkilenen bir nesnede işaretle.", hint: "Kaybolup yeniden başlatılan izlere ya da aniden büyüyen inovasyonlara bak." },
      "SCN-06.o2": { text: "Bir izin inovasyon geçmişini incele.", hint: "Bir iz seç; Geçmiş tablosu her güncellemenin inovasyonunu listeler." },
      "SCN-06.o3": { text: "Gerçek katmanıyla tespitleri simülasyon gerçeğiyle karşılaştır.", hint: "Gerçek katmanı, tespitlerin nerede olması gerektiğini gösterir." },
    },
    expected: {
      "EXP-01": "Hata en az bir tespiti bozar",
      "EXP-02": "Hata en az bir iz sürekliliği kopmasına yol açar",
    },
    timeline: {},
    targets: { "TGT-01": "Güneye giden sabit kanat", "TGT-02": "Çevik yayıcı taşıyıcı", "TGT-03": "Havada bekleyen döner kanat" },
    faults: { "FLT-01": "100° ile 160° arasında ölçülen tespitlere +5° kerteriz kalibrasyon kayması uygulanır." },
  },
  "SCN-07": {
    name: "Gürültü Karıştırması ve Karıştırmayı Aşma (Burn-Through)",
    purpose: "Gürültü karıştırmasının radar verisine ne yaptığını, karıştırıcının kerterizinin neden bilinip menzilinin bilinmediğini ve bir karşı önlemin nasıl yardımcı olduğunu gör.",
    briefing:
      "Yaklaşan bir taarruz uçağı, T+00:00:40'ta devreye giren bir öz koruma gürültü karıştırıcısı taşıyor. Karıştırma radar alıcısına gürültü ekler; bu yüzden uçağın yankısı gömülür: tespitleri kesilir ve izi kaybolur. Radar karıştırmanın kendisini yine de bir strob olarak görür: karıştırıcının kerterizinde, menzili olmayan bir çizgi. Uçak yaklaştıkça yankısı karıştırmasından daha hızlı güçlenir ve bir menzilde yankı yeniden baskın çıkar: buna karıştırmayı aşma (burn-through) denir. Daha sonra radar menzilinin çok ötesindeki bir uzak mesafe karıştırıcısı kuzeybatıdan karıştırmaya başlar. O sektörü kör eder ve anten yan loblarından her kerterize bir miktar gürültü sızdırır. Frekans çevikliğini dene (Radar Yapılandırması → Elektronik koruma) ve karıştırmayı aşma menzilini karşılaştır.",
    completionCriteria: "Senaryo T+00:03:20'de bitmeden tüm görevleri tamamla.",
    objectives: {
      "SCN-07.o1": { text: "Ekranda bir karıştırma strobu bul ve onun JAM_STROBE olayını aç.", hint: "T+00:40'tan sonra ekrandaki soluk kamaya tıkla ya da Olaylar sekmesinde bir JAM_STROBE satırı seç. Olay, karıştırıcının kerterizini ve J/N değerini gösterir." },
      "SCN-07.o2": { text: "Karıştırma başladıktan sonra kaybolan bir iz bul.", hint: "Olaylar sekmesinde TRACK_LOST ara (olay türleri İngilizce adlarıyla görünür) ya da İzler sekmesinde 'Bitenleri dahil et'i işaretleyip kaybolan izi seç." },
      "SCN-07.o3": { text: "Bir BURN_THROUGH olayını aç ve yankının karıştırmayı aştığı menzili oku.", hint: "Koşunun sonlarına doğru, taarruz uçağı yakınken belirir." },
      "SCN-07.o4": { text: "Bir elektronik koruma ayarını değiştir ve öngörülen karıştırmayı aşma (burn-through) menzilini karşılaştır.", hint: "Radar Yapılandırması → Elektronik koruma → Frekans çevikliği." },
    },
    expected: {
      "EXP-01": "Karıştırma, her iki karıştırıcıdan gelen strob çizgileri olarak görünür",
      "EXP-02": "Karıştırma iz sürekliliğini bozar (en az bir iz kaybolur)",
      "EXP-03": "Taarruz uçağı senaryo bitmeden karıştırmayı aşar (burn-through)",
    },
    timeline: {
      "TL-01": "Taarruz uçağı normal olarak izleniyor. Karıştırıcısı 10 saniye içinde devreye girecek.",
      "TL-02": "Radar menzilinin ötesindeki bir uzak mesafe karıştırıcısı kuzeybatıda devreye girmek üzere.",
    },
    targets: {
      "TGT-01": "Taarruz uçağı (öz koruma karıştırıcısı)",
      "TGT-02": "Nakliye uçağı (referans)",
      "TGT-03": "Uzak mesafe karıştırma uçağı",
      "TGT-04": "Uzak mesafe kerterizindeki refakat uçağı",
    },
  },
  "SCN-08": {
    name: "Yayıcı Tanımlama",
    purpose: "Bir ED sisteminin karışık darbeleri nasıl yayıcılara ayırdığını ve onları bir kütüphaneyle nasıl tanımladığını izle.",
    briefing:
      "Beş platform kendi radarını taşıyor. Pasif alıcı tüm darbelerini zamanda iç içe geçmiş olarak duyar. ED işleme, darbeleri geliş açısı ve darbe genişliğine göre yayıcı izlerine ayırır; her izin RF, darbe genişliği ve PRI desenini ölçer ve bunları ED kütüphanesiyle karşılaştırır. İki uçak aynı yayıcı türünü taşıyor: tanımlama platformu değil türü verir. Bir yayıcı darbeden darbeye frekans değiştiriyor. Bir yayıcı kütüphanede hiç yok ve bilinen bir yayıcıyla neredeyse aynı kerterizde duruyor. Yayıcı izlerini Sinyal Analizi Tezgâhı'nda ve ekranda (ED katmanı) aç; kimlikleri kayıtların gösterdikleriyle karşılaştır.",
    completionCriteria: "Senaryo T+00:03:00'da bitmeden zorunlu tüm görevleri tamamla.",
    objectives: {
      "SCN-08.o1": { text: "Tanımlanmış bir yayıcı izi seç ve kimliğini ve eşleşme puanını oku.", hint: "Ekranda kesikli bir kerteriz çizgisine tıkla ya da alttaki ED yayıcıları sekmesinden bir satır seç." },
      "SCN-08.o2": { text: "ED kütüphanesinin tanımlayamadığı yayıcıyı bul.", hint: "Bir EMITTER_UNKNOWN olayı ya da 'bilinmiyor' olarak işaretlenmiş bir yayıcı izi ara." },
      "SCN-08.o3": { text: "Aynı kimliğe sahip iki farklı yayıcı izi seç.", hint: "Aynı tür, farklı platformlar ve kerterizler." },
      "SCN-08.o4": { text: "Frekans çevik yayıcıdan bir PDW tarzı kayıt seç.", hint: "Sinyal Analizi → kayıt tablosu. RF değeri darbeden darbeye değişir." },
    },
    expected: {
      "EXP-01": "En az dört yayıcı izi kütüphaneden tanımlanır",
      "EXP-02": "Kütüphanede olmayan yayıcı 'bilinmiyor' olarak raporlanır",
      "EXP-03": "Hiçbir yayıcı izine yanlış kimlik verilmez",
    },
    timeline: { "TL-01": "Kuzeydoğuda iki yayıcı yalnızca birkaç derece arayla duruyor. ED'nin onları nasıl ayrı tuttuğunu izle." },
    targets: {
      "TGT-01": "Devriye uçağı 1",
      "TGT-02": "Devriye uçağı 2",
      "TGT-03": "Çevik yayıcılı uçak",
      "TGT-04": "Su üstü gemisi",
      "TGT-05": "Kütüphanede olmayan yayıcılı uçak",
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
        "Hedefi (gerçekte orada olan), tespiti (tek bir ölçüm) ve izi (bir kestirim) birbirinden ayırt etmek.",
        "Yeni bir izin neden geçici başladığını ve ancak birkaç tespit uyuştuğunda onaylandığını açıklamak.",
        "Ölçüm hatasını tespit ile gerçek arasındaki fark olarak okumak.",
      ],
      inPractice: [
        "Operatörler ve sonraki sistemler yalnızca tespitleri ve izleri görür. Gerçek hiçbir zaman bilinmez; bu yüzden bir izi değerlendirmek tutarlılığını değerlendirmek demektir.",
        "Onay gecikmesi bilinçli bir tasarım tercihidir: çok daha az yanlış nesne karşılığında birkaç saniyelik gecikme.",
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
        "Taramada bir kez güncellenen bir iz takipçisinde hızlı ve yavaş nesnelerin neden farklı davrandığını açıklamak.",
        "Radyal hızı hızla değil, hareketin yönüyle ilişkilendirmek.",
        "Aktif bir algılayıcının (radar) ve pasif bir algılayıcının (ED alıcısı) aynı nesneyi farklı türde verilerle tanımladığını görmek.",
      ],
      inPractice: [
        "Bir gözetleme tablosu, gemiden jete kadar çok farklı dinamiklere sahip nesneleri aynı yavaş hızda günceller.",
        "Bir yayıcıyı bir radar izine bağlamak kerteriz ve davranıştan yapılan bir çıkarımdır; gerçek sistemler bu bağları olgu olarak değil, bir güven düzeyiyle etiketler.",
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
        "İz takipçisinin hangi tespitin hangi nesneye ait olduğunu tahmin etmek zorunda kaldığı anları olaylardan tanımak.",
        "Darbe genişliği ve hüzme genişliğinden iki yakın nesnenin ne zaman tek bir tespitte birleşeceğini öngörmek.",
        "İz kimliklerinin bir kesişmeden sağlam çıkıp çıkmadığını değerlendirmek.",
      ],
      inPractice: [
        "Kol uçuşları, kesişmeler ve yakıt ikmali yapan çiftler, iz kimliklerinin en sık yanlış olduğu durumlardır.",
        "Bir algılayıcı ayarı (dalga biçimi) iz takipçisinin neyi ayırabileceğini belirler; hiçbir iz takipçisi algılayıcının birleştirdiği nesneleri ayıramaz.",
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
        "Yanlış tespitlerin neden sürekli olduğunu ve ne kadar beklenmesi gerektiğini açıklamak.",
        "Birkaç tutarlı tespit istemenin kargaşayı nasıl süzdüğünü ve bedelini açıklamak.",
        "Bir eşik ya da süzgeç ayarını değiştirip ödünleşimi sonuçlardan değerlendirmek.",
      ],
      inPractice: [
        "Kıyılar ve şehirler yakınında ve yağmurda kargaşa sürekli bir yanlış tespit ve kısa ömürlü iz akışı üretir.",
        "Yanlış izleri azaltan her ayar bazı gerçek izleri de geciktirir ya da kaybettirir; denge göreve bağlıdır.",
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
        "Kaçırılan tespiti, kör (maskelenmiş) bölgeyi ve kaybolan izi birbirinden ayırt etmek.",
        "Kör takip → kayıp sırasını ve kör takip sınırının neyi ödünleştirdiğini açıklamak.",
        "Bir izin geçmişini okuyarak sürekliliğin nerede ve neden koptuğunu bulmak.",
      ],
      inPractice: [
        "Küçük İHA'lar, alçak uçanlar ve arazi arkasındaki nesneler aralıklı tespit edilir; kopan izler ve aynı nesne için yeni kimlikler olağandır.",
        "'Veri yok', 'orada bir şey yok' demek değildir. Sistemler bir izin ne kadar eski ve ne kadar kesin olduğunu göstermelidir.",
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
        "Olayları, iz davranışını ve gerçeği kullanarak bir sorunu zamanda ve uzayda konumlandırmak.",
        "Bir algılayıcı hatasını (bir bölgedeki her şeyi etkiler) bir hedef davranışından (tek bir nesneyi etkiler) ayırmak.",
        "Bir anomaliyi başkasının denetleyebileceği kanıtlarla tanımlamak.",
      ],
      inPractice: [
        "Kalibrasyon hataları iz takibi sorunlarına benzer. Önce ham ölçümleri kontrol etmek çoğu zaman gerçek nedeni hızla bulur.",
        "Yeniden üretilebilir veri (aynı girdiler, aynı sonuçlar), tek seferlik bir tuhaflığı incelenip doğrulanabilir bir şeye dönüştürür.",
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
        "Gürültü karıştırmasının radar verisine ne yaptığını açıklamak: her yerde değil, karıştırılan yönde kaybolan tespitler.",
        "Bir karıştırıcının kerterizini neden ele verdiğini ama menzilini vermediğini açıklamak.",
        "Burn-through'u ve koruma önlemlerinin onu nasıl daha uzun menzile taşıdığını açıklamak.",
      ],
      inPractice: [
        "Karıştırma altında kaybolan tespitler ve izler beklenen davranıştır; strob çizgileri ekran gürültüsü değil, yararlı bilgidir.",
        "Karıştırılan bir radarın verisi koruma ayarlarıyla birlikte okunmalıdır; aynı sahne bu ayarlarla ve ayarlar olmadan çok farklı görünür.",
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
        "Pasif bir alıcının aynı anda duyulan çok sayıda yayıcıyı nasıl ayırdığını açıklamak.",
        "Bir yayıcının parmak izini okumak: frekans davranışı, darbe genişliği ve PRI deseni.",
        "Bir tanımlamayı doğru yorumlamak: platformu değil türü adlandırır ve 'bilinmiyor' geçerli bir sonuçtur.",
      ],
      inPractice: [
        "ED, çoğu zaman radar temasından çok önce erken uyarı ve yön verir, ama menzil vermez.",
        "Kütüphaneler hiçbir zaman eksiksiz değildir. Bilinmeyen bir yayıcı raporlanacak bir bulgudur ve ayrıştırma hataları yanlış kimliklere yol açar.",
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
    gains: ["Model hakkındaki kendi beklentini tasarladığın bir senaryoyla sına, sonra değerlendirmede denetle."],
    inPractice: ["Tek bir etkiyi gösteren en küçük durumu kurmak, mühendislerin gerçek incelemelerde nedenleri ayırma yoludur."],
  },
};

export function scenarioIntent(s: Pick<Scenario, "id" | "custom">, locale: Locale): ScenarioIntent {
  return (s.custom ? undefined : SCENARIO_INTENTS[s.id]?.[locale]) ?? CUSTOM_INTENT[locale];
}

export function useScenarioIntent(s: Pick<Scenario, "id" | "custom"> | null | undefined): ScenarioIntent | null {
  const locale = useLocale();
  return s ? scenarioIntent(s, locale) : null;
}

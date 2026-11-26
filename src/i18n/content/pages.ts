/**
 * Learning intent of every page: why it exists and what a developer gains from using it.
 * Shown under each page header (see components/ui/PageIntent.tsx).
 */
import type { Locale } from "@/i18n";

export interface PageIntent {
  intent: string;
  gains: string[];
}

export const PAGE_INTENTS: Record<string, Record<Locale, PageIntent>> = {
  "/": {
    en: {
      intent: "A starting point that shows where you left off and what to practise next.",
      gains: ["Resume an investigation without losing context.", "See which concepts you have not practised yet."],
    },
    tr: {
      intent: "Kaldığınız yeri ve sırada neyi çalışmanız gerektiğini gösteren başlangıç sayfası.",
      gains: ["Bir incelemeye bağlamı kaybetmeden kaldığınız yerden devam etmek.", "Henüz çalışmadığınız kavramları görmek."],
    },
  },
  "/learn/lessons": {
    en: {
      intent: "The domain from the ground up: what a pulse record is, what its fields mean, and how records become emitters, directions and positions.",
      gains: ["Know what each quantity in the data stands for and where it is used.", "Build intuition by changing a value and watching what follows, before meeting any formula."],
    },
    tr: {
      intent: "Alanı temelden anlatır: DTK kaydı nedir, alanları ne anlama gelir, kayıtlardan yayıcılara, yönlere ve konumlara nasıl ulaşılır.",
      gains: ["Verideki her büyüklüğün neyi ifade ettiğini ve nerede kullanıldığını bilmek.", "Formüllerle karşılaşmadan önce, bir değeri değiştirip sonucunu izleyerek sezgi kazanmak."],
    },
  },
  "/learn/paths": {
    en: {
      intent: "Ordered routes through scenarios, pages and concepts, grouped by the kind of code you work on.",
      gains: ["Learn the domain in a sequence where each step builds on the previous one.", "Pick the path that matches your role: tracking, integration or signal data."],
    },
    tr: {
      intent: "Senaryoları, sayfaları ve kavramları sıraya koyan, üzerinde çalıştığınız kodun türüne göre gruplanmış öğrenme rotaları.",
      gains: ["Alanı, her adımın bir öncekine dayandığı bir sırayla öğrenmek.", "Rolünüze uyan yolu seçmek: iz takibi, entegrasyon ya da sinyal verisi."],
    },
  },
  "/learn/scenarios": {
    en: {
      intent: "Deterministic training scenarios, each built to isolate one behaviour of a radar processing chain.",
      gains: ["Know before you start what each scenario teaches and how success is measured.", "Reproduce any run exactly from its seed."],
    },
    tr: {
      intent: "Her biri radar işleme zincirinin tek bir davranışını ayrı tutup göstermek üzere kurulmuş deterministik eğitim senaryoları.",
      gains: ["Başlamadan önce her senaryonun ne öğrettiğini ve başarının nasıl ölçüldüğünü bilmek.", "Her koşumu tohum değerinden birebir yeniden üretebilmek."],
    },
  },
  "/glossary": {
    en: {
      intent: "Shared definitions for the domain terms used in code, records and conversations with domain experts.",
      gains: ["Use the same words as radar and EW engineers.", "Map each term to the formula or record field behind it."],
    },
    tr: {
      intent: "Kodda, kayıtlarda ve alan uzmanlarıyla yapılan görüşmelerde geçen terimlerin ortak tanımları.",
      gains: ["Radar ve EH mühendisleriyle aynı terimleri kullanmak.", "Her terimi dayandığı formülle ya da kayıt alanıyla eşleştirmek."],
    },
  },
  "/simulate/live": {
    en: {
      intent: "The live picture: one session seen through the scope, tables, inspector and event stream at once, including jamming and ES bearings.",
      gains: ["Follow one object across every way it is represented.", "See cause and effect as the chain runs, then replay any moment."],
    },
    tr: {
      intent: "Oturumun canlı resmi: ekran, tablolar, denetçi ve olay akışı aynı anı birlikte gösterir; karıştırma ve ED kerterizleri de dahildir.",
      gains: ["Bir nesneyi temsil edildiği her biçimde takip etmek.", "Zincir çalışırken neden-sonuç ilişkisini görmek, ardından istediğiniz anı yeniden oynatmak."],
    },
  },

  "/simulate/lab": {
    en: {
      intent: "Build your own scenario from synthetic targets, clutter, masks and faults to test a specific hypothesis.",
      gains: ["Create a minimal reproduction for a behaviour you want to study.", "Produce deterministic test data with known truth."],
    },
    tr: {
      intent: "Belirli bir hipotezi sınamak için sentetik hedefler, kargaşa, maskeler ve hatalarla kendi senaryonuzu kurun.",
      gains: ["İncelemek istediğiniz davranışı yeniden üreten en sade örneği oluşturmak.", "Gerçek durumu bilinen deterministik test verisi üretmek."],
    },
  },
  "/simulate/config": {
    en: {
      intent: "Change radar and protection settings and see the predicted effect before you observe it.",
      gains: ["Connect each setting to what it changes: detection range, false alarms, resolution, confirmation delay, burn-through.", "See which settings trade against each other."],
    },
    tr: {
      intent: "Radar ve koruma ayarlarını değiştirin; etkisini gözlemlemeden önce öngörülen sonucu görün.",
      gains: ["Her ayarı neyi değiştirdiğiyle ilişkilendirmek: tespit menzili, yanlış alarmlar, çözünürlük, onay gecikmesi, burn-through.", "Hangi ayarların birbirinin aleyhine çalıştığını görmek."],
    },
  },

  "/analyze/signal": {
    en: {
      intent: "Look at what an ES receiver hears: emitter tracks, the individual pulses behind them, and the signal shape of one pulse.",
      gains: ["Recognise an emitter by its frequency behaviour, pulse width and PRI pattern.", "See how a pulse's modulation shows up in its spectrum."],
    },
    tr: {
      intent: "ED alıcısının ne aldığını inceleyin: yayıcı izleri, bu izleri oluşturan tek tek darbeler ve tek bir darbenin sinyal biçimi.",
      gains: ["Bir yayıcıyı frekans davranışından, darbe genişliğinden ve PRI deseninden tanımak.", "Darbe modülasyonunun spektrumda nasıl göründüğünü görmek."],
    },
  },

  "/analyze/library": {
    en: {
      intent: "The synthetic target and emitter types that scenarios are built from, including the ES identification library.",
      gains: ["See how target size (RCS) and emitter parameters shape what sensors produce.", "Understand why an emitter missing from the library can only be 'unknown'."],
    },
    tr: {
      intent: "Senaryoların yapı taşı olan sentetik hedef ve yayıcı türleri; ED tanımlama kütüphanesi de burada.",
      gains: ["Hedef büyüklüğünün (radar kesit alanı, RKA) ve yayıcı parametrelerinin algılayıcı çıktısını nasıl şekillendirdiğini görmek.", "Kütüphanede bulunmayan bir yayıcının neden yalnızca 'bilinmiyor' olarak tanımlanabileceğini anlamak."],
    },
  },

  "/analyze/events": {
    en: {
      intent: "Trace what happened and why, using structured events with explicit references and correlation IDs.",
      gains: ["Filter and correlate events the way you would query production logs.", "Export a sanitized event set to share or attach to a bug report."],
    },
    tr: {
      intent: "Neyin neden olduğunu, açık referanslar ve korelasyon kimlikleri taşıyan yapılandırılmış olaylar üzerinden izleyin.",
      gains: ["Olayları, üretim ortamının günlüklerini sorgular gibi filtrelemek ve ilişkilendirmek.", "Paylaşmak ya da hata kaydına eklemek için arındırılmış bir olay kümesini dışa aktarmak."],
    },
  },
  "/analyze/debrief": {
    en: {
      intent: "Measured results of a run, compared with the scenario's expected outcomes, with every metric's formula shown.",
      gains: ["Judge tracker quality with numbers rather than impressions.", "Jump from any metric or timeline entry to the moment it happened."],
    },
    tr: {
      intent: "Koşumun ölçülen sonuçları, senaryonun beklenen sonuçlarıyla yan yana; her metriğin formülü de gösterilir.",
      gains: ["İz takipçisinin kalitesini izlenimle değil, sayılarla değerlendirmek.", "Herhangi bir metrikten ya da zaman çizelgesi girdisinden ilgili ana atlamak."],
    },
  },
  "/develop/pipeline": {
    en: {
      intent: "The processing chain as a sequence of stages, from echoes and pulses to tracks, emitter identities and events.",
      gains: ["Know which stage produces each kind of data, and what it takes as input.", "Locate at which stage an effect (clutter, jamming, a fault) enters the picture."],
    },
    tr: {
      intent: "İşleme zincirinin aşama aşama görünümü: yankılardan ve darbelerden izlere, yayıcı kimliklerine ve olaylara.",
      gains: ["Her veri türünü hangi aşamanın ürettiğini ve o aşamanın girdi olarak ne aldığını bilmek.", "Bir etkinin (kargaşa, karıştırma, hata) resme hangi aşamada girdiğini bulmak."],
    },
  },

  "/develop/playground": {
    en: {
      intent: "Look at the raw records behind every view, exactly as each stage of the chain produced them.",
      gains: ["See one object as a detection, a track and an event, side by side.", "Tell which fields are measurements, which are estimates and which are training-only truth."],
    },
    tr: {
      intent: "Her görünümün arkasındaki ham kayıtları, zincirin her aşamasının ürettiği haliyle inceleyin.",
      gains: ["Aynı nesneyi tespit, iz ve olay olarak yan yana görmek.", "Hangi alanların ölçüm, hangilerinin kestirim, hangilerinin yalnızca eğitimde bulunan gerçek durum bilgisi olduğunu ayırt etmek."],
    },
  },

  "/develop/data": {
    en: {
      intent: "Filter and compare the session's detections, tracks, events and pulses to answer your own questions about the data.",
      gains: ["Check a hunch with numbers, for example how many detections came from clutter.", "Export data to look at it in your own tools."],
    },
    tr: {
      intent: "Veriyle ilgili kendi sorularınızı yanıtlamak için oturumun tespitlerini, izlerini, olaylarını ve darbelerini filtreleyin ve karşılaştırın.",
      gains: ["Bir sezgiyi sayılarla sınamak; örneğin kaç tespitin kargaşadan geldiğine bakmak.", "Veriyi kendi araçlarınızda incelemek için dışa aktarmak."],
    },
  },

  "/develop/api": {
    en: {
      intent: "What every field of every record means, in which unit, and whether it is a measurement, an estimate or training-only truth.",
      gains: ["Read radar and ES records correctly, unit by unit.", "Know which values a real system would have and which only the simulator knows."],
    },
    tr: {
      intent: "Her kayıttaki her alanın anlamı, birimi ve ölçüm mü, kestirim mi, yoksa yalnızca eğitimde bulunan gerçek durum bilgisi mi olduğu.",
      gains: ["Radar ve ED kayıtlarını birimleriyle birlikte doğru okumak.", "Gerçek bir sistemde hangi değerlerin bulunacağını, hangilerini yalnızca simülatörün bildiğini ayırt etmek."],
    },
  },

  "/personal/progress": {
    en: {
      intent: "Your completed objectives and scenario results, kept locally in this browser.",
      gains: ["See which concepts you have practised and which remain.", "Compare runs of the same scenario over time."],
    },
    tr: {
      intent: "Tamamladığınız görevler ve senaryo sonuçlarınız; yalnızca bu tarayıcıda, yerel olarak saklanır.",
      gains: ["Hangi kavramları çalıştığınızı, hangilerinin kaldığını görmek.", "Aynı senaryonun koşularını zaman içinde karşılaştırmak."],
    },
  },
  "/personal/sessions": {
    en: {
      intent: "Saved sessions that can be reopened, verified and shared as reproducible evidence.",
      gains: ["Return to an investigation exactly where you left it.", "Prove a result is reproducible with the digest check."],
    },
    tr: {
      intent: "Yeniden açılabilen, doğrulanabilen ve yeniden üretilebilir kanıt olarak paylaşılabilen kayıtlı oturumlar.",
      gains: ["Bir incelemeye tam bıraktığınız yerden dönmek.", "Özet değeri (digest) denetimiyle bir sonucun yeniden üretilebilir olduğunu kanıtlamak."],
    },
  },
  "/personal/settings": {
    en: {
      intent: "Language, display units, motion and hint preferences. Stored data is always in canonical units.",
      gains: ["Work in the language and units you are most comfortable with.", "Reduce motion or hints when you no longer need them."],
    },
    tr: {
      intent: "Dil, görüntüleme birimleri, hareket ve ipucu tercihleri. Saklanan veriler her zaman standart birimlerdedir.",
      gains: ["En rahat ettiğiniz dil ve birimlerle çalışmak.", "Artık ihtiyaç duymadığınızda hareketi ya da ipuçlarını azaltmak."],
    },
  },
};

export function pageIntent(pathname: string, locale: Locale): PageIntent | null {
  return PAGE_INTENTS[pathname]?.[locale] ?? null;
}

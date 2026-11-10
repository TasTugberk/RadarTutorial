/**
 * "Check your understanding" questions. Each tests the idea behind a scenario, not a UI action.
 * A correct answer is stored as progress key `quiz:<id>`.
 */
import type { Locale } from "@/i18n";

interface QuizText {
  question: string;
  options: string[];
  explanation: string;
}

export interface QuizQuestion {
  id: string;
  scenarioId: string;
  correct: number;
  text: Record<Locale, QuizText>;
}

export const QUIZ: QuizQuestion[] = [
  // SCN-01 First Detection
  {
    id: "SCN-01.q1",
    scenarioId: "SCN-01",
    correct: 1,
    text: {
      en: {
        question: "With the Truth layer on, the target is a few hundred metres from its confirmed track. What is the most likely reason?",
        options: [
          "The radar software has a bug.",
          "The track is an estimate built from noisy detections, so a small offset is normal.",
          "The target and the track are two different objects.",
          "Truth is always shown one scan late.",
        ],
        explanation: "Every detection has measurement error, and the tracking filter smooths and lags. A small, steady offset is expected. A sudden or growing offset would be worth investigating.",
      },
      tr: {
        question: "Gerçek durum katmanı açıkken hedefin, onaylı izinden birkaç yüz metre uzakta olduğunu görüyorsunuz. Bunun en olası nedeni nedir?",
        options: [
          "Radar yazılımında hata var.",
          "İz, gürültülü tespitlerden kurulan bir kestirimdir; küçük bir sapma olağandır.",
          "Hedef ile iz iki ayrı nesnedir.",
          "Gerçek durum her zaman bir tarama gecikmeyle gösterilir.",
        ],
        explanation: "Her tespitte ölçüm hatası vardır; iz filtresi de ölçümleri yumuşatır ve hedefin biraz gerisinden gelir. Küçük ve kararlı bir sapma beklenir. Sapma aniden ortaya çıkıyor ya da giderek büyüyorsa incelemeye değer.",
      },
    },
  },
  {
    id: "SCN-01.q2",
    scenarioId: "SCN-01",
    correct: 0,
    text: {
      en: {
        question: "Why did the first detection not create a confirmed track straight away?",
        options: [
          "A single detection could be noise; the tracker waits until several looks agree (M of N).",
          "The target was outside the radar's range.",
          "Tracks can only be created once per minute.",
          "The radar needs truth data to confirm a track.",
        ],
        explanation: "One detection is weak evidence. Confirming only after M hits in N looks filters out random false alarms, at the cost of a short delay for real objects.",
      },
      tr: {
        question: "İlk tespit neden hemen onaylı bir iz oluşturmadı?",
        options: [
          "Tek bir tespit gürültü olabilir; iz takipçisi birkaç taramanın birbirini doğrulamasını bekler (N taramada M).",
          "Hedef radarın menzili dışındaydı.",
          "Dakikada en fazla bir iz oluşturulabilir.",
          "Radarın izi onaylaması için gerçek durum verisi gerekir.",
        ],
        explanation: "Tek bir tespit zayıf bir kanıttır. İzi ancak N taramada M isabetten sonra onaylamak rastgele yanlış alarmları eler; bunun bedeli, gerçek nesnelerde kısa bir gecikmedir.",
      },
    },
  },
  {
    id: "SCN-01.q3",
    scenarioId: "SCN-01",
    correct: 2,
    text: {
      en: {
        question: "Which of these does a real radar system never have?",
        options: ["Detections", "Tracks", "Targets (ground truth)", "Events"],
        explanation: "Real systems only have measurements (detections) and the estimates built from them (tracks). Ground truth exists only in a simulator or a test range.",
      },
      tr: {
        question: "Gerçek bir radar sisteminde aşağıdakilerden hangisi hiçbir zaman bulunmaz?",
        options: ["Tespitler", "İzler", "Hedefler (gerçek durum)", "Olaylar"],
        explanation: "Gerçek sistemlerde yalnızca ölçümler (tespitler) ve bu ölçümlerden kurulan kestirimler (izler) bulunur. Gerçek durum yalnızca simülatörde ya da test sahasında bilinir.",
      },
    },
  },
  // SCN-02 Multi-Target Tracking
  {
    id: "SCN-02.q1",
    scenarioId: "SCN-02",
    correct: 3,
    text: {
      en: {
        question: "A ship at 10 m/s and a jet at 200 m/s are both tracked by a radar with a 4 s scan. Which statement is right?",
        options: [
          "The jet is updated more often because it is faster.",
          "The ship cannot be tracked because it barely moves.",
          "Both are updated continuously.",
          "Both get one update per scan, so the jet moves about 800 m between updates and the ship about 40 m.",
        ],
        explanation: "A rotating radar looks at every direction once per scan, whatever is there. Fast objects therefore move far between looks, which makes their prediction and association harder.",
      },
      tr: {
        question: "Tarama periyodu 4 s olan bir radar, 10 m/s süratle seyreden bir gemiyi ve 200 m/s süratle uçan bir jeti izliyor. Hangi ifade doğrudur?",
        options: [
          "Jet daha hızlı olduğu için daha sık güncellenir.",
          "Gemi neredeyse hiç hareket etmediği için izlenemez.",
          "İkisi de sürekli güncellenir.",
          "İkisi de her taramada bir güncelleme alır; iki güncelleme arasında jet yaklaşık 800 m, gemi yaklaşık 40 m yol alır.",
        ],
        explanation: "Dönen radar, orada ne olursa olsun her yöne taramada bir kez bakar. Hızlı nesneler iki bakış arasında uzun yol kat eder; bu da kestirimi ve ilişkilendirmeyi zorlaştırır.",
      },
    },
  },
  {
    id: "SCN-02.q2",
    scenarioId: "SCN-02",
    correct: 0,
    text: {
      en: {
        question: "Why is the link between an emitter's records and a radar track labelled 'inferred'?",
        options: [
          "The passive receiver measures only direction; matching it to a track's bearing is a judgement, not a measurement.",
          "PDW-style records are less accurate than detections.",
          "The emitters are synthetic.",
          "The records arrive later than the detections.",
        ],
        explanation: "Two different sensors see the same object in different ways. Linking them needs reasoning (same bearing, consistent behaviour), and that link can be wrong when objects share a bearing.",
      },
      tr: {
        question: "Yayıcı kayıtları ile radar izi arasındaki bağlantı neden 'çıkarım' olarak etiketlenir?",
        options: [
          "Pasif alıcı yalnızca yönü ölçer; bu yönü izin kerterizine eşlemek ölçüm değil, yorumdur.",
          "PDW benzeri kayıtlar tespitlerden daha az doğrudur.",
          "Yayıcılar sentetiktir.",
          "Kayıtlar tespitlerden daha geç gelir.",
        ],
        explanation: "İki farklı algılayıcı aynı nesneyi farklı biçimde görür. Bu iki görüntüyü birbirine bağlamak akıl yürütme ister (aynı kerteriz, tutarlı davranış). Birden çok nesne aynı kerterizdeyse bu bağlantı yanlış kurulabilir.",
      },
    },
  },
  {
    id: "SCN-02.q3",
    scenarioId: "SCN-02",
    correct: 1,
    text: {
      en: {
        question: "What radial velocity does the radar measure for a fast aircraft flying straight across its line of sight?",
        options: ["Equal to the aircraft's speed", "Close to zero", "Always negative", "Unknown until the track is confirmed"],
        explanation: "Radial velocity is only the part of the motion towards or away from the radar. Crossing motion does not change the range, so it hardly shows in Doppler.",
      },
      tr: {
        question: "Radarın görüş hattını dik kesen hızlı bir uçak için radar hangi radyal hızı ölçer?",
        options: ["Uçağın süratine eşit", "Sıfıra yakın", "Her zaman negatif", "İz onaylanana kadar bilinmez"],
        explanation: "Radyal hız, hareketin yalnızca radara yaklaşan ya da radardan uzaklaşan bileşenidir. Görüş hattını dik kesen hareket menzili değiştirmez; bu yüzden Doppler'de neredeyse hiç görünmez.",
      },
    },
  },
  // SCN-03 Crossing Targets
  {
    id: "SCN-03.q1",
    scenarioId: "SCN-03",
    correct: 2,
    text: {
      en: {
        question: "Two aircraft are 400 m apart in range on the same bearing. You raise the pulse width from 1 µs to 10 µs. What happens?",
        options: [
          "They are seen more clearly as two objects.",
          "Nothing; pulse width only changes the signal strength.",
          "The pulse becomes about 1.5 km long in range, so their echoes overlap and merge into one detection.",
          "Both appear at twice their real range.",
        ],
        explanation: "A longer pulse gives more energy but a coarser range resolution (about 150 m per µs). Objects closer than that blur together. This is why formations can look like a single target.",
      },
      tr: {
        question: "Aynı kerterizdeki iki uçak arasında menzilde 400 m fark var. Darbe genişliğini 1 µs'den 10 µs'ye çıkarıyorsunuz. Ne olur?",
        options: [
          "İki ayrı nesne olarak daha net görünürler.",
          "Hiçbir şey değişmez; darbe genişliği yalnızca sinyal gücünü etkiler.",
          "Darbenin menzildeki uzunluğu yaklaşık 1,5 km olur; yankılar üst üste biner ve tek bir tespitte birleşir.",
          "İkisi de gerçek menzilinin iki katında görünür.",
        ],
        explanation: "Uzun darbe daha çok enerji verir, ama menzil çözünürlüğü kabalaşır (µs başına yaklaşık 150 m). Bundan daha yakın nesneler birbirine karışır. Kol uçuşlarının tek hedef gibi görünebilmesinin nedeni budur.",
      },
    },
  },
  {
    id: "SCN-03.q2",
    scenarioId: "SCN-03",
    correct: 0,
    text: {
      en: {
        question: "What does an ASSOCIATION_AMBIGUITY event tell you?",
        options: [
          "One detection fitted the expected positions of two tracks, and the tracker had to pick one.",
          "One target produced two detections.",
          "A tentative track was dropped.",
          "The radar lost both targets.",
        ],
        explanation: "Ambiguity marks the moments where track identity is least reliable. A wrong choice there can move a track onto the other object.",
      },
      tr: {
        question: "ASSOCIATION_AMBIGUITY olayı size ne söyler?",
        options: [
          "Tek bir tespit iki izin beklenen konumuna da uydu ve iz takipçisi bunlardan birini seçmek zorunda kaldı.",
          "Bir hedef iki tespit üretti.",
          "Geçici bir iz düşürüldü.",
          "Radar iki hedefi de kaybetti.",
        ],
        explanation: "Belirsizlik olayları, iz kimliğine en az güvenilebilecek anları işaretler. Bu anlarda yapılan yanlış bir seçim, izi diğer nesnenin üzerine taşıyabilir.",
      },
    },
  },
  {
    id: "SCN-03.q3",
    scenarioId: "SCN-03",
    correct: 3,
    text: {
      en: {
        question: "Why are crossing targets a classic cause of track ID swaps?",
        options: [
          "Targets exchange identities when they cross.",
          "The radar stops transmitting near the crossing point.",
          "Crossing targets always merge into one track permanently.",
          "Near the crossing, detections fit both tracks; one wrong choice moves each track onto the other target.",
        ],
        explanation: "The tracker only sees positions. When two objects are close, it cannot tell from one detection which is which, so it relies on prediction. A wrong guess is invisible until the objects separate.",
      },
      tr: {
        question: "Kesişen hedefler, iz kimliklerinin yer değiştirmesine neden bu kadar sık yol açar?",
        options: [
          "Hedefler kesişirken kimliklerini birbirleriyle değiştirir.",
          "Radar kesişme noktası yakınında yayını keser.",
          "Kesişen hedefler her zaman kalıcı olarak tek bir izde birleşir.",
          "Kesişme noktası yakınında tespitler iki ize de uyar; tek bir yanlış seçim izlerin her birini diğer hedefin üzerine taşır.",
        ],
        explanation: "İz takipçisi yalnızca konumları görür. İki nesne birbirine yakınken tek bir tespitten hangisinin hangisi olduğunu ayırt edemez ve kestirime dayanır. Yanlış tahmin, nesneler birbirinden ayrılana kadar fark edilmez.",
      },
    },
  },
  // SCN-04 Clutter
  {
    id: "SCN-04.q1",
    scenarioId: "SCN-04",
    correct: 1,
    text: {
      en: {
        question: "Why are most tentative tracks in the clutter area dropped?",
        options: [
          "Clutter moves too fast to be tracked.",
          "Clutter detections appear at random positions each scan, so they rarely line up M times in N looks.",
          "Tentative tracks are always dropped after one scan.",
          "The clutter filter deletes them.",
        ],
        explanation: "A real object produces detections along a consistent path. Clutter and noise produce scattered detections that seldom form a consistent sequence, which is exactly what M-of-N checks.",
      },
      tr: {
        question: "Kargaşa bölgesindeki geçici izlerin çoğu neden düşürülür?",
        options: [
          "Kargaşa izlenemeyecek kadar hızlı hareket eder.",
          "Kargaşa tespitleri her taramada rastgele konumlarda çıkar; N taramada M kez tutarlı bir yol çizmeleri nadirdir.",
          "Geçici izler her zaman bir taramadan sonra düşürülür.",
          "Kargaşa filtresi bu izleri siler.",
        ],
        explanation: "Gerçek nesne tutarlı bir yol boyunca tespit üretir. Kargaşa ve gürültü tespitleri ise dağınıktır; tutarlı bir dizi oluşturmaları nadirdir. N taramada M kuralı tam olarak bunu sınar.",
      },
    },
  },
  {
    id: "SCN-04.q2",
    scenarioId: "SCN-04",
    correct: 2,
    text: {
      en: {
        question: "You lower the detection threshold (higher Pfa). What do you expect?",
        options: [
          "Fewer false detections and fewer target detections.",
          "Only the false detections change.",
          "Weak targets are detected more often, and more noise and clutter detections appear too.",
          "No visible change.",
        ],
        explanation: "The threshold cannot tell weak echoes from noise; lowering it lets both through. Choosing it is always a trade-off between missing targets and accepting false alarms.",
      },
      tr: {
        question: "Tespit eşiğini düşürüyorsunuz (Pfa yükseliyor). Ne beklersiniz?",
        options: [
          "Hem yanlış tespitler hem hedef tespitleri azalır.",
          "Yalnızca yanlış tespitler değişir.",
          "Zayıf hedefler daha sık tespit edilir; gürültü ve kargaşa kaynaklı tespitler de artar.",
          "Gözle görülür bir değişiklik olmaz.",
        ],
        explanation: "Eşik, zayıf yankıyı gürültüden ayırt edemez; düşürüldüğünde ikisini birden geçirir. Eşik seçimi her zaman bir dengedir: ya hedef kaçırmayı ya da yanlış alarmı göze alırsınız.",
      },
    },
  },
  {
    id: "SCN-04.q3",
    scenarioId: "SCN-04",
    correct: 0,
    text: {
      en: {
        question: "A false track was confirmed in the clutter. Which change reduces this most directly, and at what cost?",
        options: [
          "Require more hits to confirm (higher M): fewer false tracks, but real targets are confirmed later.",
          "Increase the scan period: no cost.",
          "Turn on the Truth layer.",
          "Lower the clutter filter attenuation: fewer false tracks, no cost.",
        ],
        explanation: "Stricter confirmation demands more consistent evidence, which random clutter rarely provides. Real objects need that evidence too, so they are confirmed later.",
      },
      tr: {
        question: "Kargaşa bölgesinde yanlış bir iz onaylandı. Bunu en doğrudan hangi değişiklik azaltır ve bedeli nedir?",
        options: [
          "Onay için daha çok isabet istemek (M'yi artırmak): yanlış iz azalır, ama gerçek hedefler daha geç onaylanır.",
          "Tarama periyodunu uzatmak: bedeli yoktur.",
          "Gerçek durum katmanını açmak.",
          "Kargaşa filtresinin zayıflatmasını azaltmak: yanlış iz azalır, bedeli yoktur.",
        ],
        explanation: "Daha sıkı onay kuralı daha tutarlı kanıt ister; rastgele kargaşa bu kanıtı nadiren sağlar. Gerçek nesneler de aynı kanıtı vermek zorunda olduğundan onlar da daha geç onaylanır.",
      },
    },
  },
  // SCN-05 Intermittent Detections
  {
    id: "SCN-05.q1",
    scenarioId: "SCN-05",
    correct: 3,
    text: {
      en: {
        question: "A UAV flies into a terrain shadow. Its track coasts and is then lost. Is this a tracker fault?",
        options: [
          "Yes, the tracker should keep the track confirmed.",
          "Yes, the gate is too small.",
          "It depends on the UAV's speed only.",
          "No. No detections are possible there, so the track can only coast on prediction and is eventually lost.",
        ],
        explanation: "A tracker cannot update without measurements. Coasting bridges short gaps; a long gap must end in a loss, and a new track usually starts when the object reappears.",
      },
      tr: {
        question: "Bir İHA arazi gölgesine giriyor. İzi önce kör takibe geçiyor, ardından kayboluyor. Bu bir iz takipçisi hatası mıdır?",
        options: [
          "Evet, iz takipçisi izi onaylı durumda tutmalıydı.",
          "Evet, ilişkilendirme kapısı çok küçük.",
          "Yalnızca İHA'nın süratine bağlıdır.",
          "Hayır. O bölgede tespit alınamaz; iz yalnızca kestirimle sürdürülebilir ve sonunda kaybolur.",
        ],
        explanation: "İz takipçisi ölçüm olmadan izi güncelleyemez. Kör takip kısa boşlukları kapatır; uzun bir boşluk ise kayıpla sonuçlanır. Nesne yeniden göründüğünde genellikle yeni bir iz başlar.",
      },
    },
  },
  {
    id: "SCN-05.q2",
    scenarioId: "SCN-05",
    correct: 1,
    text: {
      en: {
        question: "What happens if you raise the coast limit from 3 to 6 scans?",
        options: [
          "Tracks are confirmed faster.",
          "Tracks survive longer gaps, but tracks of objects that really left also stay alive longer.",
          "Missed detections stop happening.",
          "Nothing, coasting is cosmetic.",
        ],
        explanation: "The coast limit decides how long 'no update' is treated as 'probably still there'. There is no free setting: continuity and fast clean-up pull in opposite directions.",
      },
      tr: {
        question: "Kör takip sınırını 3 taramadan 6 taramaya çıkarırsanız ne olur?",
        options: [
          "İzler daha çabuk onaylanır.",
          "İzler daha uzun boşluklara dayanır; ama bölgeden gerçekten çıkmış nesnelerin izleri de daha uzun süre yaşar.",
          "Tespit kaçırma diye bir şey kalmaz.",
          "Hiçbir şey olmaz; kör takip yalnızca görsel bir ayrıntıdır.",
        ],
        explanation: "Kör takip sınırı, güncelleme gelmeyen bir izin ne kadar süre 'büyük olasılıkla hâlâ orada' sayılacağını belirler. Bedelsiz bir ayar yoktur: izin sürekliliği ile ölü izlerin hızla temizlenmesi birbirine ters yönde çeker.",
      },
    },
  },
  {
    id: "SCN-05.q3",
    scenarioId: "SCN-05",
    correct: 0,
    text: {
      en: {
        question: "A small UAV at long range is detected only about half the time. What does its track history typically look like?",
        options: [
          "Alternating confirmed and coasting, with occasional losses and new track IDs.",
          "A smooth confirmed track with no gaps.",
          "No track at all.",
          "Two parallel tracks.",
        ],
        explanation: "With Pd around 50 %, runs of misses are common. Each run makes the track coast; a long run makes it lost, and the next detections start a new track ID for the same object.",
      },
      tr: {
        question: "Uzak menzildeki küçük bir İHA, zamanın yalnızca yaklaşık yarısında tespit ediliyor. İz geçmişi genellikle nasıl görünür?",
        options: [
          "Onaylı ve kör takip durumları arasında gidip gelir; ara sıra iz kaybolur ve yeni iz kimlikleri ortaya çıkar.",
          "Boşluksuz, düzgün bir onaylı iz.",
          "Hiç iz oluşmaz.",
          "Paralel iki iz.",
        ],
        explanation: "Pd %50 civarındayken art arda kaçırmalar sık görülür. Her kaçırma serisi izi kör takibe sokar, uzun bir seri de izi kaybettirir. Ardından gelen tespitler aynı nesne için yeni iz kimliğiyle yeni bir iz başlatır.",
      },
    },
  },
  // SCN-06 Debug a Broken Session
  {
    id: "SCN-06.q1",
    scenarioId: "SCN-06",
    correct: 2,
    text: {
      en: {
        question: "From one moment on, detections in one sector sit a few degrees away from truth, while other sectors are fine. What kind of problem is this most likely?",
        options: [
          "A tracker association error",
          "Clutter",
          "A measurement calibration error (bias) in that sector",
          "A manoeuvring target",
        ],
        explanation: "A tracker error would not move the detections themselves. When raw measurements are offset consistently in one region from a specific time, look at sensor calibration first.",
      },
      tr: {
        question: "Belli bir andan itibaren bir sektördeki tespitler gerçek durumdan birkaç derece sapıyor; diğer sektörlerde sorun yok. Bu büyük olasılıkla ne tür bir sorundur?",
        options: [
          "İz takipçisinde ilişkilendirme hatası",
          "Kargaşa",
          "O sektörde ölçüm kalibrasyonu hatası (sistematik sapma)",
          "Manevra yapan bir hedef",
        ],
        explanation: "İz takipçisindeki bir hata tespitlerin kendisini kaydırmaz. Ham ölçümler belli bir andan itibaren tek bir bölgede tutarlı biçimde kaymışsa önce algılayıcı kalibrasyonuna bakın.",
      },
    },
  },
  {
    id: "SCN-06.q2",
    scenarioId: "SCN-06",
    correct: 1,
    text: {
      en: {
        question: "Which clue best separates a bearing bias from a single manoeuvring target?",
        options: [
          "One track's innovation grows once.",
          "Several unrelated tracks in the same sector show innovation jumps at the same time.",
          "The scenario has many targets.",
          "A track is confirmed late.",
        ],
        explanation: "A manoeuvre affects one object. A sensor problem affects everything it measures in the affected region at once, so simultaneous symptoms on unrelated tracks point to the sensor.",
      },
      tr: {
        question: "Kerteriz sapmasını tek bir hedefin manevrasından en iyi hangi ipucu ayırır?",
        options: [
          "Tek bir izin yeniliği (ölçüm artığı) bir kez büyür.",
          "Aynı sektördeki, birbiriyle ilgisiz birkaç izde aynı anda yenilik sıçraması görülür.",
          "Senaryoda çok sayıda hedef var.",
          "Bir iz geç onaylanıyor.",
        ],
        explanation: "Manevra yalnızca bir nesneyi etkiler. Algılayıcı sorunu ise etkilenen bölgede ölçülen her şeyi aynı anda etkiler. Bu yüzden birbiriyle ilgisiz izlerde aynı anda görülen belirtiler algılayıcıyı işaret eder.",
      },
    },
  },
  {
    id: "SCN-06.q3",
    scenarioId: "SCN-06",
    correct: 3,
    text: {
      en: {
        question: "Why does deterministic replay (same seed, same inputs) help when investigating this kind of problem?",
        options: [
          "It hides the fault.",
          "It makes the simulation run faster.",
          "It removes measurement noise.",
          "The exact same data is reproduced, so a suspected cause can be checked against the same evidence again.",
        ],
        explanation: "Intermittent problems are hard to investigate on live data. Reproducible data lets you return to the same moment, compare runs and confirm a fix.",
      },
      tr: {
        question: "Bu tür bir sorunu incelerken deterministik yeniden oynatma (aynı tohum, aynı girdiler) neden işe yarar?",
        options: [
          "Hatayı gizler.",
          "Simülasyonu hızlandırır.",
          "Ölçüm gürültüsünü ortadan kaldırır.",
          "Aynı veri birebir yeniden üretilir; şüphelendiğiniz nedeni aynı kanıtla yeniden sınayabilirsiniz.",
        ],
        explanation: "Aralıklı ortaya çıkan sorunları canlı veride incelemek zordur. Veri yeniden üretilebildiğinde aynı ana dönebilir, koşuları karşılaştırabilir ve düzeltmenin işe yaradığını doğrulayabilirsiniz.",
      },
    },
  },
  // SCN-07 Noise Jamming and Burn-Through
  {
    id: "SCN-07.q1",
    scenarioId: "SCN-07",
    correct: 0,
    text: {
      en: {
        question: "Why does the radar know the jammer's bearing but not its range?",
        options: [
          "Noise carries no echo timing; the radar only knows from which direction the noise arrives.",
          "The jammer is outside the radar's instrumented range.",
          "Jamming aircraft have no radar cross-section.",
          "Range is hidden on purpose by the display.",
        ],
        explanation: "Range comes from measuring how long an echo takes to return. Jamming is not an echo of the radar's pulse, so there is nothing to time; only the antenna direction is known.",
      },
      tr: {
        question: "Radar karıştırıcının kerterizini biliyor ama menzilini bilmiyor. Neden?",
        options: [
          "Gürültü yankı zamanlaması taşımaz; radar yalnızca gürültünün hangi yönden geldiğini bilir.",
          "Karıştırıcı, radarın işlediği menzilin dışındadır.",
          "Karıştırma yapan uçakların radar kesit alanı yoktur.",
          "Menzil ekranda bilerek gizlenir.",
        ],
        explanation: "Menzil, yankının geri dönme süresi ölçülerek bulunur. Karıştırma, radar darbesinin yankısı değildir; ölçülecek bir gidiş-dönüş süresi yoktur. Bilinen tek şey antenin baktığı yöndür.",
      },
    },
  },
  {
    id: "SCN-07.q2",
    scenarioId: "SCN-07",
    correct: 2,
    text: {
      en: {
        question: "Why does the jamming strike aircraft become detectable again as it gets closer?",
        options: [
          "Its jammer runs out of power.",
          "The radar automatically increases its power.",
          "Its echo grows faster than its jamming as range falls, so eventually the echo wins (burn-through).",
          "Lost tracks are re-confirmed after a fixed time.",
        ],
        explanation: "The echo travels out and back (falls with R⁴); the jamming travels one way (falls with R²). Closing in helps the echo more than the jamming, so there is always a range where the target burns through.",
      },
      tr: {
        question: "Karıştırma yapan taarruz uçağı yaklaştıkça neden yeniden tespit edilebilir hale gelir?",
        options: [
          "Karıştırıcısının gücü tükenir.",
          "Radar gücünü kendiliğinden artırır.",
          "Menzil kısaldıkça yankısı karıştırmasından daha hızlı güçlenir; sonunda yankı karıştırmayı yener (burn-through).",
          "Kaybolan izler belli bir süre sonra yeniden onaylanır.",
        ],
        explanation: "Yankı gidip geri döner (R⁴ ile zayıflar); karıştırma tek yönlü yol alır (R² ile zayıflar). Yaklaşmak yankıyı karıştırmadan daha çok güçlendirir; bu yüzden hedefin karıştırmayı yendiği bir menzil her zaman vardır.",
      },
    },
  },
  {
    id: "SCN-07.q3",
    scenarioId: "SCN-07",
    correct: 1,
    text: {
      en: {
        question: "The stand-off jammer is far to the north-west, yet the transport in the south-west also becomes harder to detect. Why?",
        options: [
          "The jammer moved to the south-west.",
          "Some jamming enters through the antenna sidelobes from every direction, raising the noise a little everywhere.",
          "The transport carries its own jammer.",
          "Clutter increased in the south-west.",
        ],
        explanation: "An antenna mainly listens along its beam but also hears weakly from all other directions. A strong jammer can push noise in through these sidelobes, which is why low sidelobes are an important protection.",
      },
      tr: {
        question: "Uzak mesafe karıştırıcısı çok uzakta, kuzeybatıda. Buna rağmen güneybatıdaki nakliye uçağı da daha zor tespit ediliyor. Neden?",
        options: [
          "Karıştırıcı güneybatıya geçti.",
          "Karıştırmanın bir kısmı her yönde anten yan loblarından içeri girer ve gürültüyü her yerde biraz yükseltir.",
          "Nakliye uçağı kendi karıştırıcısını taşıyor.",
          "Güneybatıda kargaşa arttı.",
        ],
        explanation: "Anten ağırlıklı olarak hüzmesi doğrultusunda dinler, ama diğer bütün yönlerden de zayıf da olsa sinyal alır. Güçlü bir karıştırıcı bu yan loblardan içeri gürültü sokabilir. Düşük yan lobların önemli bir koruma sayılmasının nedeni budur.",
      },
    },
  },
  // SCN-08 Emitter Identification
  {
    id: "SCN-08.q1",
    scenarioId: "SCN-08",
    correct: 3,
    text: {
      en: {
        question: "Two emitter tracks are both identified as EM-A. What can you conclude?",
        options: [
          "It is the same platform heard twice.",
          "One of the identifications must be wrong.",
          "EM-A is a jammer.",
          "Two platforms carry the same emitter type; identification names the type, not the platform.",
        ],
        explanation: "A library describes emitter types. Many platforms can carry the same type, so ES identity alone cannot tell them apart; their different bearings can.",
      },
      tr: {
        question: "İki ayrı yayıcı izi de EM-A olarak tanımlandı. Buradan ne sonuç çıkarırsınız?",
        options: [
          "Aynı platform iki kez duyuluyor.",
          "Tanımlamalardan biri kesinlikle yanlıştır.",
          "EM-A bir karıştırıcıdır.",
          "İki platform aynı yayıcı türünü taşıyor; tanımlama platformu değil, yayıcı türünü belirler.",
        ],
        explanation: "Kütüphane yayıcı türlerini tanımlar. Aynı türü birçok platform taşıyabilir; bu yüzden ED tanımlaması tek başına bu platformları birbirinden ayıramaz. Onları farklı kerterizleri ayırır.",
      },
    },
  },
  {
    id: "SCN-08.q2",
    scenarioId: "SCN-08",
    correct: 0,
    text: {
      en: {
        question: "Why does ES sort pulses mainly by direction and pulse width rather than by frequency?",
        options: [
          "Some emitters change frequency from pulse to pulse, and different emitters can use nearby frequencies.",
          "Frequency cannot be measured by a passive receiver.",
          "Pulse width is always unique to one emitter.",
          "Sorting by frequency is too slow.",
        ],
        explanation: "Sorting by frequency would split a frequency-agile emitter into many and could merge two emitters on nearby frequencies. Combining several parameters keeps each emitter together.",
      },
      tr: {
        question: "ED darbeleri neden frekansa göre değil de ağırlıklı olarak yön ve darbe genişliğine göre ayrıştırır?",
        options: [
          "Bazı yayıcılar frekansı darbeden darbeye değiştirir; farklı yayıcılar da birbirine yakın frekanslar kullanabilir.",
          "Pasif alıcı frekans ölçemez.",
          "Darbe genişliği her zaman tek bir yayıcıya özgüdür.",
          "Frekansa göre ayrıştırma çok yavaştır.",
        ],
        explanation: "Frekansa göre ayrıştırma, frekans çevik bir yayıcıyı birçok yayıcıya böler; yakın frekanslardaki iki yayıcıyı da tek yayıcıda birleştirebilir. Birden çok parametreyi birlikte kullanmak, her yayıcının darbelerini bir arada tutar.",
      },
    },
  },
  {
    id: "SCN-08.q3",
    scenarioId: "SCN-08",
    correct: 2,
    text: {
      en: {
        question: "An emitter track is reported as 'unknown'. What does that mean?",
        options: [
          "The receiver could not measure its pulses.",
          "It is only noise.",
          "Its pulses were received and characterised, but no library entry matches its parameters well enough.",
          "It is a jammer.",
        ],
        explanation: "'Unknown' is a result, not a failure: the emitter is real and measured. In practice it is exactly the kind of finding that should be reported and added to the library.",
      },
      tr: {
        question: "Bir yayıcı izi 'bilinmiyor' olarak raporlanıyor. Bu ne anlama gelir?",
        options: [
          "Alıcı darbelerini ölçemedi.",
          "Yalnızca gürültüdür.",
          "Darbeleri alındı ve parametreleri çıkarıldı, ama hiçbir kütüphane kaydı bu parametrelerle yeterince eşleşmiyor.",
          "Bir karıştırıcıdır.",
        ],
        explanation: "'Bilinmiyor' bir başarısızlık değil, bir sonuçtur: yayıcı gerçektir ve ölçülmüştür. Sahada tam da raporlanması ve kütüphaneye eklenmesi gereken türden bir bulgudur.",
      },
    },
  },
];

export function quizFor(scenarioId: string): QuizQuestion[] {
  return QUIZ.filter((q) => q.scenarioId === scenarioId);
}

export const quizKey = (id: string) => `quiz:${id}`;

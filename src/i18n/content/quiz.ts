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
        question: "Gerçek katmanı açıkken hedef, onaylı izinden birkaç yüz metre uzakta görünüyor. En olası neden nedir?",
        options: [
          "Radar yazılımında bir hata var.",
          "İz, gürültülü tespitlerden oluşturulan bir kestirimdir; küçük bir sapma normaldir.",
          "Hedef ve iz iki farklı nesnedir.",
          "Gerçek her zaman bir tarama gecikmeli gösterilir.",
        ],
        explanation: "Her tespitin bir ölçüm hatası vardır ve iz süzgeci yumuşatır, biraz da geriden gelir. Küçük ve sabit bir sapma beklenen durumdur. Ani ya da büyüyen bir sapma ise incelenmeye değer.",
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
          "Tek bir tespit gürültü olabilir; iz takipçisi birkaç bakışın uyuşmasını bekler (N'de M).",
          "Hedef radarın menzili dışındaydı.",
          "İzler dakikada yalnızca bir kez oluşturulabilir.",
          "Radar bir izi onaylamak için gerçek veriye ihtiyaç duyar.",
        ],
        explanation: "Tek bir tespit zayıf bir kanıttır. Yalnızca N bakışta M isabetten sonra onaylamak rastgele yanlış alarmları eler; bedeli, gerçek nesneler için kısa bir gecikmedir.",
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
        question: "Gerçek bir radar sisteminde bunlardan hangisi asla bulunmaz?",
        options: ["Tespitler", "İzler", "Hedefler (gerçek değer)", "Olaylar"],
        explanation: "Gerçek sistemlerde yalnızca ölçümler (tespitler) ve bunlardan kurulan kestirimler (izler) vardır. Gerçek değer yalnızca simülatörde ya da test sahasında bulunur.",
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
        question: "10 m/s hızla giden bir gemi ve 200 m/s hızla giden bir jet, tarama periyodu 4 s olan bir radarla izleniyor. Hangi ifade doğrudur?",
        options: [
          "Jet daha hızlı olduğu için daha sık güncellenir.",
          "Gemi neredeyse hiç hareket etmediği için izlenemez.",
          "İkisi de sürekli güncellenir.",
          "İkisi de taramada bir kez güncellenir; bu yüzden jet güncellemeler arasında yaklaşık 800 m, gemi yaklaşık 40 m yol alır.",
        ],
        explanation: "Dönen bir radar, orada ne olursa olsun her yöne taramada bir kez bakar. Bu yüzden hızlı nesneler bakışlar arasında çok yol alır; bu da kestirimi ve ilişkilendirmeyi zorlaştırır.",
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
        question: "Bir yayıcının kayıtları ile bir radar izi arasındaki bağlantı neden 'çıkarım' olarak etiketlenir?",
        options: [
          "Pasif alıcı yalnızca yönü ölçer; bunu bir izin kerterizine eşlemek bir ölçüm değil, bir yorumdur.",
          "PDW tarzı kayıtlar tespitlerden daha az doğrudur.",
          "Yayıcılar sentetiktir.",
          "Kayıtlar tespitlerden daha geç gelir.",
        ],
        explanation: "İki farklı algılayıcı aynı nesneyi farklı biçimlerde görür. Bunları bağlamak akıl yürütme gerektirir (aynı kerteriz, tutarlı davranış) ve nesneler aynı kerterizi paylaştığında bu bağ yanlış olabilir.",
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
        options: ["Uçağın hızına eşit", "Sıfıra yakın", "Her zaman negatif", "İz onaylanana kadar bilinmez"],
        explanation: "Radyal hız, hareketin yalnızca radara doğru ya da radardan uzaklaşan bileşenidir. Yanal hareket menzili değiştirmediğinden Doppler'de neredeyse görünmez.",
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
        question: "İki uçak aynı kerterizde, menzilde 400 m arayla uçuyor. Darbe genişliğini 1 µs'den 10 µs'ye çıkarıyorsun. Ne olur?",
        options: [
          "İki nesne olarak daha net görünürler.",
          "Hiçbir şey; darbe genişliği yalnızca sinyal gücünü değiştirir.",
          "Darbe menzilde yaklaşık 1,5 km uzunluğa çıkar; yankıları örtüşür ve tek bir tespitte birleşir.",
          "İkisi de gerçek menzillerinin iki katında görünür.",
        ],
        explanation: "Daha uzun darbe daha fazla enerji ama daha kaba menzil çözünürlüğü verir (µs başına yaklaşık 150 m). Bundan yakın nesneler birbirine karışır. Bu yüzden kol uçuşları tek bir hedef gibi görünebilir.",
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
        question: "Bir ASSOCIATION_AMBIGUITY olayı sana ne anlatır?",
        options: [
          "Tek bir tespit iki izin beklenen konumuna da uydu ve iz takipçisi birini seçmek zorunda kaldı.",
          "Bir hedef iki tespit üretti.",
          "Geçici bir iz düşürüldü.",
          "Radar iki hedefi de kaybetti.",
        ],
        explanation: "Belirsizlik, iz kimliğinin en az güvenilir olduğu anları işaretler. Orada yapılan yanlış bir seçim, bir izi öteki nesnenin üzerine taşıyabilir.",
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
        question: "Kesişen hedefler neden iz kimliği takasının klasik bir nedenidir?",
        options: [
          "Hedefler kesişirken kimliklerini değiş tokuş eder.",
          "Radar kesişme noktasının yakınında yayın yapmayı keser.",
          "Kesişen hedefler her zaman kalıcı olarak tek bir izde birleşir.",
          "Kesişme yakınında tespitler iki ize de uyar; tek bir yanlış seçim her izi öteki hedefin üzerine taşır.",
        ],
        explanation: "İz takipçisi yalnızca konumları görür. İki nesne yakınken tek bir tespitten hangisinin hangisi olduğunu ayırt edemez, kestirime güvenir. Yanlış bir tahmin, nesneler ayrılana kadar fark edilmez.",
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
          "Kargaşa tespitleri her taramada rastgele konumlarda belirir; bu yüzden N bakışta M kez nadiren sıraya girer.",
          "Geçici izler bir taramadan sonra her zaman düşürülür.",
          "Kargaşa süzgeci onları siler.",
        ],
        explanation: "Gerçek bir nesne tutarlı bir yol boyunca tespit üretir. Kargaşa ve gürültü dağınık tespitler üretir ve bunlar nadiren tutarlı bir dizi oluşturur; N'de M kuralı tam da bunu denetler.",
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
        question: "Tespit eşiğini düşürüyorsun (daha yüksek Pfa). Ne beklersin?",
        options: [
          "Daha az yanlış tespit ve daha az hedef tespiti.",
          "Yalnızca yanlış tespitler değişir.",
          "Zayıf hedefler daha sık tespit edilir; ama daha çok gürültü ve kargaşa tespiti de belirir.",
          "Görünür bir değişiklik olmaz.",
        ],
        explanation: "Eşik, zayıf yankıyı gürültüden ayıramaz; düşürmek ikisini de geçirir. Eşik seçimi her zaman hedef kaçırmak ile yanlış alarm kabul etmek arasında bir ödünleşimdir.",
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
        question: "Kargaşada yanlış bir iz onaylandı. Hangi değişiklik bunu en doğrudan azaltır ve bedeli nedir?",
        options: [
          "Onay için daha fazla isabet istemek (daha yüksek M): daha az yanlış iz, ama gerçek hedefler daha geç onaylanır.",
          "Tarama periyodunu artırmak: bedeli yoktur.",
          "Gerçek katmanını açmak.",
          "Kargaşa süzgeci zayıflatmasını düşürmek: daha az yanlış iz, bedeli yoktur.",
        ],
        explanation: "Daha sıkı onay daha tutarlı kanıt ister ve rastgele kargaşa bunu nadiren sağlar. Gerçek nesneler de bu kanıta ihtiyaç duyduğundan daha geç onaylanır.",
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
        question: "Bir İHA arazi gölgesine giriyor. İzi önce kör takibe geçiyor, sonra kayboluyor. Bu bir iz takipçisi hatası mı?",
        options: [
          "Evet, iz takipçisi izi onaylı tutmalıydı.",
          "Evet, kapı çok küçük.",
          "Yalnızca İHA'nın hızına bağlıdır.",
          "Hayır. Orada tespit mümkün değil; iz yalnızca kestirimle sürdürülebilir ve sonunda kaybolur.",
        ],
        explanation: "İz takipçisi ölçüm olmadan güncelleme yapamaz. Kör takip kısa boşlukları kapatır; uzun bir boşluk kayıpla biter ve nesne yeniden göründüğünde genellikle yeni bir iz başlar.",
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
        question: "Kör takip sınırını 3 taramadan 6 taramaya çıkarırsan ne olur?",
        options: [
          "İzler daha hızlı onaylanır.",
          "İzler daha uzun boşluklara dayanır; ama gerçekten ayrılmış nesnelerin izleri de daha uzun yaşar.",
          "Kaçırılan tespitler artık olmaz.",
          "Hiçbir şey; kör takip yalnızca görseldir.",
        ],
        explanation: "Kör takip sınırı, 'güncelleme yok' durumunun ne kadar süre 'muhtemelen hâlâ orada' sayılacağını belirler. Bedelsiz bir ayar yoktur: süreklilik ile hızlı temizlik ters yönlere çeker.",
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
        question: "Uzak menzildeki küçük bir İHA zamanın yalnızca yarısında tespit ediliyor. İz geçmişi tipik olarak nasıl görünür?",
        options: [
          "Onaylı ve kör takip arasında gidip gelir; ara sıra kaybolur ve yeni iz kimlikleri oluşur.",
          "Boşluksuz, düzgün bir onaylı iz.",
          "Hiç iz olmaz.",
          "İki paralel iz.",
        ],
        explanation: "Pd %50 civarındayken art arda kaçırmalar sık görülür. Her biri izi kör takibe sokar; uzun bir seri izi kaybettirir ve sonraki tespitler aynı nesne için yeni bir iz kimliği başlatır.",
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
        question: "Belli bir andan itibaren bir sektördeki tespitler gerçekten birkaç derece sapıyor, diğer sektörler ise normal. Bu en olası hangi tür bir sorundur?",
        options: [
          "Bir iz takipçisi ilişkilendirme hatası",
          "Kargaşa",
          "O sektörde bir ölçüm kalibrasyon hatası (sapma)",
          "Manevra yapan bir hedef",
        ],
        explanation: "İz takipçisi hatası tespitlerin kendisini kaydırmaz. Ham ölçümler belirli bir zamandan itibaren bir bölgede tutarlı biçimde kaymışsa önce algılayıcı kalibrasyonuna bak.",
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
        question: "Hangi ipucu bir kerteriz sapmasını tek bir manevra yapan hedeften en iyi ayırır?",
        options: [
          "Bir izin inovasyonu bir kez büyür.",
          "Aynı sektördeki birbirinden bağımsız birkaç iz aynı anda inovasyon sıçraması gösterir.",
          "Senaryoda çok sayıda hedef vardır.",
          "Bir iz geç onaylanır.",
        ],
        explanation: "Manevra tek bir nesneyi etkiler. Algılayıcı sorunu ise etkilenen bölgede ölçtüğü her şeyi aynı anda etkiler; bu yüzden bağımsız izlerde eş zamanlı belirtiler algılayıcıyı işaret eder.",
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
        question: "Bu tür bir sorunu incelerken deterministik yeniden oynatma (aynı tohum, aynı girdiler) neden yardımcı olur?",
        options: [
          "Hatayı gizler.",
          "Simülasyonu hızlandırır.",
          "Ölçüm gürültüsünü kaldırır.",
          "Aynı veri birebir yeniden üretilir; böylece şüphelenilen bir neden aynı kanıta karşı yeniden sınanabilir.",
        ],
        explanation: "Aralıklı sorunları canlı veride incelemek zordur. Yeniden üretilebilir veri aynı ana dönmeni, koşuları karşılaştırmanı ve bir düzeltmeyi doğrulamanı sağlar.",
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
        question: "Radar karıştırıcının kerterizini biliyor da menzilini neden bilmiyor?",
        options: [
          "Gürültü yankı zamanlaması taşımaz; radar yalnızca gürültünün hangi yönden geldiğini bilir.",
          "Karıştırıcı radarın işlenen menzilinin dışındadır.",
          "Karıştırma yapan uçakların radar kesit alanı yoktur.",
          "Menzil ekranda bilerek gizlenir.",
        ],
        explanation: "Menzil, yankının geri dönme süresi ölçülerek bulunur. Karıştırma, radar darbesinin yankısı değildir; zamanlanacak bir şey yoktur, yalnızca anten yönü bilinir.",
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
          "Menzil azaldıkça yankısı karıştırmasından daha hızlı güçlenir; sonunda yankı baskın çıkar (burn-through).",
          "Kaybolan izler belli bir süre sonra yeniden onaylanır.",
        ],
        explanation: "Yankı gidip gelir (R⁴ ile zayıflar); karıştırma tek yönlüdür (R² ile zayıflar). Yaklaşmak yankıya karıştırmadan daha çok yarar; bu yüzden hedefin karıştırmayı aştığı bir menzil her zaman vardır.",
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
        question: "Uzak mesafe karıştırıcısı kuzeybatıda ve çok uzakta, yine de güneybatıdaki nakliye uçağı da daha zor tespit ediliyor. Neden?",
        options: [
          "Karıştırıcı güneybatıya geçti.",
          "Karıştırmanın bir kısmı her yönden anten yan loblarından girer ve gürültüyü her yerde biraz artırır.",
          "Nakliye uçağı kendi karıştırıcısını taşıyor.",
          "Güneybatıda kargaşa arttı.",
        ],
        explanation: "Anten ağırlıklı olarak hüzmesi boyunca dinler ama diğer tüm yönlerden de zayıfça duyar. Güçlü bir karıştırıcı bu yan loblardan gürültü sokabilir; düşük yan loblar bu yüzden önemli bir korumadır.",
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
        question: "İki yayıcı izinin ikisi de EM-A olarak tanımlandı. Ne sonuç çıkarabilirsin?",
        options: [
          "Aynı platform iki kez duyuluyor.",
          "Tanımlamalardan biri mutlaka yanlış.",
          "EM-A bir karıştırıcıdır.",
          "İki platform aynı yayıcı türünü taşıyor; tanımlama platformu değil, türü adlandırır.",
        ],
        explanation: "Kütüphane yayıcı türlerini tanımlar. Aynı türü birçok platform taşıyabilir; bu yüzden ES kimliği tek başına onları ayıramaz, farklı kerterizleri ayırabilir.",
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
        question: "ES darbeleri neden frekansa göre değil de ağırlıklı olarak yön ve darbe genişliğine göre ayırır?",
        options: [
          "Bazı yayıcılar darbeden darbeye frekans değiştirir ve farklı yayıcılar birbirine yakın frekanslar kullanabilir.",
          "Pasif alıcı frekansı ölçemez.",
          "Darbe genişliği her zaman tek bir yayıcıya özgüdür.",
          "Frekansa göre ayırmak çok yavaştır.",
        ],
        explanation: "Frekansa göre ayırmak frekans çevik bir yayıcıyı birçok parçaya böler, yakın frekanslardaki iki yayıcıyı da birleştirebilir. Birkaç parametreyi birlikte kullanmak her yayıcıyı bir arada tutar.",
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
          "Darbeleri alındı ve nitelendirildi, ama hiçbir kütüphane kaydı parametreleriyle yeterince eşleşmiyor.",
          "Bir karıştırıcıdır.",
        ],
        explanation: "'Bilinmiyor' bir başarısızlık değil, bir sonuçtur: yayıcı gerçektir ve ölçülmüştür. Uygulamada tam da raporlanması ve kütüphaneye eklenmesi gereken türden bir bulgudur.",
      },
    },
  },
];

export function quizFor(scenarioId: string): QuizQuestion[] {
  return QUIZ.filter((q) => q.scenarioId === scenarioId);
}

export const quizKey = (id: string) => `quiz:${id}`;

/**
 * Turkish glossary overlay. English entries in lib/domain/glossary.ts are the source;
 * entries here replace term, short, long, why and formula by ID.
 */
import { useMemo } from "react";
import { GLOSSARY, type GlossaryEntry } from "@/lib/domain/glossary";
import { type Locale, useLocale } from "@/i18n";

type Tr = Pick<GlossaryEntry, "term" | "short" | "long"> & Partial<Pick<GlossaryEntry, "why" | "formula">>;

const GLOSSARY_TR: Record<string, Tr> = {
  target: {
    term: "Hedef",
    short: "Senaryodaki gerçek bir nesne: gerçek değer.",
    long: "Hedefler yalnızca simülatörde vardır. Radar bir hedefi doğrudan görmez; yalnızca hüzmesi üzerinden geçtiğinde tespitler alır. Gerçek katmanı hedeflerin gerçekte nerede olduğunu gösterir; böylece radarın neye inandığıyla karşılaştırabilirsin.",
    why: "'Orada ne var' ile 'ne ölçüldü' arasındaki farkı karıştıran her sistem ince biçimlerde yanılır. İkisini hem zihninde hem verinde ayrı tut.",
  },
  detection: {
    term: "Tespit",
    short: "Tek bir ölçüm: 'bu zamanda aşağı yukarı buradan bir şey yansıdı'.",
    long: "Hüzme her geçtiğinde radar tespitler bildirebilir: her biri biraz hatalı bir menzil, kerteriz ve radyal hız. Bir tespit bir hedeften, kargaşadan ya da rastgele gürültüden gelebilir. Tek başına bir tespit, hangi nesneye ait olduğu hakkında hiçbir şey söylemez.",
    why: "Tespitler gürültülü, eksik ve bazen yanlıştır. Her birini bir nesne olarak değil, bir kanıt olarak gör.",
  },
  track: {
    term: "İz",
    short: "Radarın bir nesne hakkında, zaman içinde birçok tespitten kurduğu sürekli kestirim.",
    long: "İz takipçisi birbirine ait görünen tespitleri bir izde birleştirir ve nesnenin konumunu ve hızını kestirmeyi sürdürür. İz geçici başlar, yeterince tespit uyuştuğunda onaylanır, güncellemeler kaçırılınca kestirimle sürdürülür (kör takip) ve başka veri gelmezse sonunda kaybolur. Bir iz geride kalabilir, kayabilir, yanlış nesneye atlayabilir ya da kargaşayı izleyebilir.",
    why: "İz bir olgu değil, bir inançtır. Durumu (geçici, onaylı, kör takip, kayıp) ona ne kadar güvenebileceğini söyler.",
  },
  truth: {
    term: "Simülasyon gerçeği",
    short: "Simülatörün bildiği ama gerçek bir radarın asla bilemeyeceği bilgiler.",
    long: "Gerçek alanları (hedeflerin gerçek konumları, her tespitin gerçek kaynağı, enjekte edilen hatalar) yalnızca eğitim ve değerlendirme metrikleri için gösterilir.",
    why: "Gerçek sistemlerde gerçek değer hiçbir zaman bilinmez; kaliteyi tutarlılıktan değerlendirirsin. Buradaki gerçek, yargını denetlemeni sağlar.",
  },
  snr: {
    term: "SNR",
    short: "Sinyal-gürültü oranı: bir yankının arka plan gürültüsünden ne kadar sıyrıldığı.",
    long: "Büyük ve yakın bir nesneden gelen güçlü yankı alıcı gürültüsünün çok üstündedir; küçük ya da uzak bir nesneninki ise zar zor. SNR menzille çok hızlı düşer, çünkü radar darbesi gidip yankı geri dönmek zorundadır. Hedefe daha fazla enerji koymak (daha uzun darbeler, bakış başına daha çok darbe) onu yükseltir.",
    why: "Radarın neredeyse tüm davranışları (tespit, doğruluk, yanlış alarmlar) SNR'ye bağlanır.",
    formula: "Burada: SNR = referans SNR + 10·log₁₀(RKA) − 40·log₁₀(R / 30 km) + tümleştirme kazancı + darbe enerjisi kazancı − atmosferik kayıp. 40·log₁₀ terimi, gidiş-dönüş yankısının R⁴ ile zayıflamasıdır.",
  },
  pd: {
    term: "Tespit olasılığı (Pd)",
    short: "Bir hedefe tek bir bakışın tespit üretme olasılığı.",
    long: "Güçlü yankılarda Pd yüksektir ve SNR düştükçe azalır. Radarın 'görmesi gereken' bir hedef bile ara sıra kaçırılır, çünkü yankılar bakıştan bakışa dalgalanır. Küçük ya da uzak hedefler sık kaçırılır.",
    why: "Kaçırılan tespitler olağandır. İz takibi mantığı her birini kaybolan bir nesne saymak yerine boşluklar beklemelidir.",
    formula: "Swerling-1 dalgalanan hedef: Pd = Pfa^(1/(1+SNR)). Değerlendirmedeki gözlenen Pd = tespitler ÷ hüzme fırsatları.",
  },
  pfa: {
    term: "Pfa",
    short: "Yanlış alarm olasılığı: saf gürültünün tespit eşiğini ne sıklıkla aştığı.",
    long: "Radar, alınan güç bir eşiği aştığında tespit bildirir. Düşük eşik zayıf hedefleri yakalar ama daha çok gürültüyü geçirir; yüksek eşik tersini yapar. Pfa, çözünürlük hücresi başına bu ödünleşimin ayarıdır.",
    why: "Pfa çok küçük görünür (milyonda bir), ama radar taramada yüz binlerce hücreye bakar; bu yüzden yanlış tespitler sürekli bir akıştır.",
    formula: "Tarama başına beklenen gürültü yanlış alarmı = Pfa × menzil-kerteriz hücre sayısı.",
  },
  "false-alarm": {
    term: "Yanlış alarm",
    short: "Bir hedeften kaynaklanmayan tespit: gürültü ya da kargaşa.",
    long: "Gürültü yanlış alarmları her taramada rastgele yerlerde belirir. Kargaşa tespitleri ortamdan gelir ve kargaşanın olduğu yerde kümelenir.",
    why: "Sonraki aşamalar her zaman bir miktar yanlış tespit alır; tek tespitlerden nesne oluşturulmamalıdır.",
  },
  clutter: {
    term: "Kargaşa",
    short: "Hedefleri gizleyen ya da taklit eden ortam yankıları (yer, deniz, yağmur).",
    long: "Kargaşa gerçek yansıyan enerjidir, yalnızca ilgilenilen bir şeyden gelmez. Kargaşa süzgeci hareket etmeyen yankıları bastırır; geri kalanlar yanlış tespitlere dönüşebilir.",
    why: "Kargaşalı bölgeler çok sayıda kısa ömürlü geçici iz ve ara sıra onaylı yanlış iz üretir.",
    formula: "Kargaşa-gürültü oranına (CNR) sahip bölgeler olarak modellenir; eşiklemeden önce kargaşa süzgeci zayıflatmasıyla azaltılır.",
  },
  rcs: {
    term: "RKA (RCS)",
    short: "Radar kesit alanı: bir nesnenin radara ne kadar 'büyük' göründüğü, m².",
    long: "Boyuta, biçime ve malzemeye bağlıdır ve nesne döndükçe dalgalanır. Büyük bir gemi küçük bir İHA'dan binlerce kat daha parlak olabilir.",
    why: "Düşük RKA'lı bir nesne yalnızca kısa menzilde tespit edilir ve daha sık kaçırılır.",
  },
  "range-resolution": {
    term: "Menzil çözünürlüğü",
    short: "İki nesnenin menzilde ne kadar yakın olup hâlâ iki ayrı nesne olarak görülebileceği.",
    long: "Bir darbenin uzayda fiziksel bir uzunluğu vardır. Bu uzunluğun yaklaşık yarısından daha yakın iki nesne örtüşen yankılar döndürür ve radar tek bir birleşik tespit bildirir.",
    why: "Uzun darbeler daha fazla enerji verir ama yakın nesneleri tek bir nesnede birleştirir; kol uçuşlarının tek hedef gibi görünmesinin nedeni budur.",
    formula: "Menzil çözünürlüğü = c·τ/2 (1 µs ≈ 150 m).",
  },
  "pulse-width": {
    term: "Darbe genişliği",
    short: "Gönderilen her darbenin ne kadar sürdüğü (τ).",
    long: "Daha uzun darbeler hedefe daha fazla enerji koyar (daha iyi SNR) ama menzil çözünürlüğünü kabalaştırır.",
    why: "Klasik bir radar ödünleşimi: duyarlılığa karşı nesneleri ayırabilme yeteneği.",
  },
  prf: {
    term: "PRF",
    short: "Darbe tekrarlama frekansı: radarın saniyede kaç darbe gönderdiği.",
    long: "Bakış başına daha çok darbe daha güçlü bir birleşik yankı verir, ama radar bir sonraki darbeden önce her yankıyı beklemek zorundadır. Bu dinleme süresinin ötesinden gelen yankılar sonraki darbeden sonra ulaşır ve yanlış, daha kısa bir menzilde görünür.",
    why: "Bir hedef hiçbir yazılım hatası olmadan yanlış bir menzilde görünebilir ('menzil katlanması').",
    formula: "Belirsizliksiz menzil = c/(2·PRF).",
  },
  "unambiguous-range": {
    term: "Belirsizliksiz menzil",
    short: "Radarın karışıklık olmadan ölçebileceği en uzak menzil.",
    long: "Daha uzaktan gelen yankılar sonraki darbe gönderildikten sonra döner; yanlış darbeye göre ölçülür ve olduğundan yakın görünür.",
    why: "Burada RANGE_FOLDED olayları olarak, gerçek ve görünen menzillerle kaydedilir.",
    formula: "c/(2·PRF).",
  },
  "radial-velocity": {
    term: "Radyal hız",
    short: "Bir nesnenin hızının radara doğru ya da radardan uzaklaşan bileşeni.",
    long: "Radar bunu Doppler kaymasından ölçer. Hüzmeyi dik kesen bir nesnenin radyal hızı, hızlı olsa bile neredeyse sıfırdır. Burada pozitif değer uzaklaşma anlamına gelir.",
    why: "Radyal hız tek başına yönü ya da hızı vermez; iz takipçisi bunları konum değişimlerinden türetir.",
  },
  scan: {
    term: "Tarama ve hüzme",
    short: "Anten sürekli döner; her yöne bir turda bir kez bakılır.",
    long: "Dar hüzme her an tek bir kerterizi aydınlatır. Bir nesne yalnızca hüzme üzerinden geçtiğinde görülür; bu yüzden güncellemeler tarama periyodunda bir kez (burada birkaç saniyede bir) gelir.",
    why: "Herhangi bir nesne hakkındaki veri, saniyeler arayla kesik kesik gelir. Aradaki her şey kestirimdir.",
  },
  gate: {
    term: "İlişkilendirme kapısı",
    short: "Bir izin kestirilen konumu çevresinde, sonraki tespitinin beklendiği alan.",
    long: "O iz için yalnızca kapı içindeki tespitler dikkate alınır. Kör takipte belirsizlik büyüdüğü için kapı da büyür.",
    why: "Çok küçükse iz, dönen kendi nesnesini kaçırır; çok büyükse komşuların tespitlerini kapar.",
  },
  association: {
    term: "Veri ilişkilendirme",
    short: "Hangi tespitin hangi ize ait olduğuna karar vermek.",
    long: "Nesneler birbirinden uzaksa bu kolaydır. Yakın olduklarında bir tespit birkaç ize uyabilir ve yanlış bir seçim bir izi yanlış nesneye taşır. Bu simülatör basit bir kural kullanır: en yakın eşleşme kazanır, önce yerleşik izler.",
    why: "Görünür iz takibi hatalarının çoğu (kimlik takası, sıçrayan izler) ilişkilendirme hatasıdır.",
  },
  ambiguity: {
    term: "İlişkilendirme belirsizliği",
    short: "Birden fazla yerleşik ize uyan bir tespit.",
    long: "ASSOCIATION_AMBIGUITY olarak kaydedilir. İz takipçisi yine de birini seçmek zorundadır; kesişen nesnelerde yanlış bir seçim iz kimliklerini takas eder.",
    why: "Belirsizlik olayları, iz kimliğinin en az güvenilir olduğu anlara işaret eder.",
  },
  "m-of-n": {
    term: "N'de M onayı",
    short: "Yeni bir iz ancak N bakışta M tespitten sonra onaylanır.",
    long: "Tek bir tespit gürültü olabilir; art arda birkaç tutarlı tespit büyük olasılıkla gerçek bir nesnedir. N bakışta M'ye ulaşamayan geçici iz düşürülür.",
    why: "Yanlış izlere karşı ana savunma budur; bedeli, gerçek nesnelerin onaylanmasından önceki gecikmedir.",
    formula: "Buradaki varsayılan: 4 fırsatta 3 isabet.",
  },
  coasting: {
    term: "Kör takip",
    short: "Beklenen bir güncelleme kaçırıldıktan sonra kestirimle sürdürülen iz.",
    long: "İz takipçisi nesnenin önceki gibi hareket ettiğini varsayar. Yeniden bir tespit gelirse iz toparlanır; çok fazla kaçırmadan (kör takip sınırı) sonra kayıp ilan edilir.",
    why: "Kör takipteki bir izin konumu bir tahmindir. Onu ölçülmüş gibi göstermek bu belirsizliği gizler.",
  },
  "alpha-beta": {
    term: "α-β süzgeci",
    short: "Kestirimi her yeni ölçümle harmanlayan basit bir iz takibi süzgeci.",
    long: "Her tespitten sonra iz, nesneyi kestirdiği yerden tespitin gösterdiği yere doğru yolun bir kısmı kadar ilerler (α) ve hızını biraz ayarlar (β). Yüksek kazançlar hızlı tepki verir ama titrektir; düşük kazançlar yumuşaktır ama manevraların gerisinde kalır. Kalman süzgecinin basitleştirilmiş bir akrabasıdır.",
    why: "Dönüş sonrası gecikme ve düz yolda titreme, ölçüm hatası değil süzgeç ayarı etkileridir.",
    formula: "x ← x̂ + α·r, v ← v + (β/Δt)·r; r inovasyondur. 0 < α < 2 ve 0 < β < 4 − 2α için kararlıdır.",
  },
  innovation: {
    term: "İnovasyon",
    short: "Sürpriz: bir tespitin, izin onu beklediği yerden ne kadar uzak olduğu.",
    long: "Küçük inovasyonlar izin iyi kestirdiği anlamına gelir. Ani bir sıçrama; nesnenin manevra yaptığını, yanlış tespitin ilişkilendirildiğini ya da ölçümlerin sapmalı olduğunu gösterir.",
    why: "İnovasyon geçmişi, bir iz tuhaf davrandığında en iyi ipuçlarından biridir.",
  },
  "correlation-id": {
    term: "Korelasyon kimliği",
    short: "İlişkili olayları gruplayan bir etiket.",
    long: "Bir izin tüm yaşam döngüsü olayları onun kimliğini paylaşır; bir taramanın olayları tarama kimliğini; bir parametre değişikliği ve etkileri değişiklik kimliğini paylaşır.",
  },
  event: {
    term: "Olay",
    short: "Kaydedilmiş bir durum değişikliği; örneğin bir izin onaylanması ya da bir karıştırıcının devreye girmesi.",
    long: "Olayların kalıcı kimlikleri, bir zamanı, türü, önem derecesi ve ilgili nesnelere referansları vardır. Simülasyon olayları EVT-, operatör eylemleri OPR- ile başlar.",
  },
  tick: {
    term: "Adım (tick)",
    short: "100 ms'lik simülasyon adımı. Tüm zamanlar senaryo başlangıcından itibaren saniyedir (T+).",
    long: "Her adımda simülatör hüzmeyi döndürür, hedefleri hareket ettirir, ölçüm yapar, izleri günceller, darbeleri alır ve olayları kaydeder.",
  },
  ew: {
    term: "Elektronik harp (EH)",
    short: "Elektromanyetik spektrumu algılamak, engellemek ya da korunmak için kullanmak ve karşı tarafın aynısını yapmasını önlemek.",
    long: "EH'nin üç bölümü vardır. Elektronik Destek (ED), başkalarının yayınlarını dinleyerek onları bulur ve tanımlar. Elektronik Taarruz (ET), onların algılayıcılarına müdahale eder; örneğin bir radarı karıştırarak. Elektronik Koruma (EK), saldırıya rağmen kendi algılayıcılarının çalışmasını sağlar.",
    why: "Radar ve EH aynı sorunun iki yüzüdür: her radar aynı zamanda başkasının tespit edebileceği bir sinyaldir ve her karıştırıcı birinin radarının atlatması gereken bir sorundur.",
  },
  es: {
    term: "Elektronik Destek (ED)",
    short: "Yayıcıları tespit etmek, yerini belirlemek ve tanımlamak için pasif olarak dinlemek.",
    long: "Bir ED alıcısı yayın yapmaz. Diğer radarların darbelerini yakalar, her darbeyi ölçer (frekans, genişlik, zamanlama, yön), karışık darbe akışını tek tek yayıcılara ayırır ve bunları bir kütüphaneyle karşılaştırır.",
    why: "ED erken uyarı verir (bir yayıcı çoğu zaman görülmeden çok önce duyulur) ama menzil değil, kerteriz verir.",
  },
  ea: {
    term: "Elektronik Taarruz (ET)",
    short: "Karşı tarafın algılayıcılarına müdahale etmek; örneğin karıştırma.",
    long: "Radara karşı en yaygın biçim gürültü karıştırmasıdır: yankıların gömülmesi için radarın frekansında gürültü yaymak. Aldatıcı karıştırma ise sahte hedefler ya da sahte konumlar oluşturmak için sahte yankılar gönderir.",
    why: "Karıştırma altında kaybolan tespitler ve izler yazılım hatası değil, beklenen davranıştır.",
  },
  ep: {
    term: "Elektronik Koruma (EK)",
    short: "Karıştırmanın etkisini azaltan radar özellikleri.",
    long: "Örnekler: karıştırıcının izleyemeyeceği şekilde hızla frekans değiştirmek (frekans çevikliği), diğer yönlerden gelen karıştırmanın daha az girmesi için düşük anten yan lobları, sinyali geri kazanmak için daha fazla güç ya da daha uzun bakışlar. Her birinin karmaşıklık, güç ya da zaman olarak bir bedeli vardır.",
    why: "EK ayarları radarın karıştırma altında ne bildirdiğini değiştirir; farklı koşulardan verileri karşılaştırırken önce EK yapılandırmasına bak.",
  },
  "noise-jamming": {
    term: "Gürültü karıştırması",
    short: "Gerçek yankıların gömülmesi için radarın frekansında gürültü yaymak.",
    long: "Radar alıcısı karıştırmayı ek gürültü olarak duyar. Gürültünün açıkça üstünde olan yankılar artık onun altında kalır ve tespit edilmez. Öz koruma karıştırıcısını hedefin kendisi taşır; uzak mesafe karıştırıcısı uzakta durur ve başkalarını perdeler.",
    why: "Gürültü karıştırması altında radar her yerde değil, karıştırılan yönde tespit kaybeder ve karıştırıcının kerterizini yine de görebilir.",
    formula: "Tespit artık S/N yerine S/(J+N)'ye bağlıdır. Karıştırma-gürültü oranı J/N, 1/R² ile (tek yön), yankı ise 1/R⁴ ile (gidiş-dönüş) düşer.",
  },
  "burn-through": {
    term: "Burn-through (karıştırmayı aşma)",
    short: "Bir hedefin yankısının kendi karıştırmasına rağmen görülebilecek kadar güçlendiği menzil.",
    long: "Karıştırma yapan bir uçak yaklaştıkça hem yankısı hem de karıştırması radarda güçlenir, ama yankı çok daha hızlı büyür. Bir menzilde yankı baskın çıkar ve radar uçağı yeniden tespit eder. Bu menzil burn-through menzilidir.",
    why: "Karıştırılan bir hedef sonsuza kadar görünmez değildir; daha kısa menzilde yeniden belirir. EK önlemleri burn-through menzilini dışarı doğru iter.",
    formula: "Yankı ∝ 1/R⁴, karıştırma ∝ 1/R², dolayısıyla S/J ∝ 1/R²: menzili yarıya indirmek S/J'yi yaklaşık 6 dB iyileştirir.",
  },
  "jamming-strobe": {
    term: "Karıştırma strobu",
    short: "Radar ekranında bir gürültü karıştırıcısının kerterizi boyunca uzanan çizgi.",
    long: "Hüzme karıştırıcıya her baktığında alıcı gürültüyle dolar; bu yüzden tüm kerteriz aydınlanır. Radar karıştırıcının yönünü öğrenir ama uzaklığını öğrenemez, çünkü gürültü yankı zamanlaması taşımaz.",
    why: "Stroblar bilgidir: bir karıştırıcıya giden kerteriz. Farklı yerlerdeki iki radar stroblarını kesiştirerek karıştırıcının yerini bulabilir.",
  },
  sidelobe: {
    term: "Yan loblar",
    short: "Anten hüzmesinin dışındaki zayıf duyarlılık.",
    long: "Bir anten ağırlıklı olarak tek bir yönü dinler ama diğer tüm yönlerden de biraz duyar. Güçlü bir karıştırıcı bu yan loblardan, yalnızca kendi kerterizinde değil her yerde tespiti azaltacak kadar gürültü sokabilir.",
    why: "Düşük yan loblu antenler uzak mesafe karıştırmasına karşı temel bir korumadır.",
    formula: "Burada yan lob seviyesi, hüzme tepesine göre düz bir kazançtır; örneğin −30 dB.",
  },
  "frequency-agility": {
    term: "Frekans çevikliği",
    short: "Darbeden darbeye frekans değiştirmek.",
    long: "Geniş bir bant boyunca atlayan bir radar, gürültü karıştırıcısını ya izlemeye (zor) ya da gücünü tüm banda yaymaya zorlar; böylece her darbeye daha azı düşer. Bir ED alıcısı çevik bir yayıcıyı birkaç frekansa yayılmış darbeler olarak görür.",
    why: "Aynı teknik, radarı karıştırmaya karşı korur ve yayıcının ED tarafından nitelendirilmesini zorlaştırır.",
    formula: "Nokta karıştırıcının seyrelmesi ≈ 10·log₁₀(çevik bant ÷ karıştırıcı bant genişliği) dB.",
  },
  pdw: {
    term: "PDW tarzı kayıt",
    short: "Birkaç ölçülmüş sayıyla tanımlanan, yakalanmış tek bir darbe.",
    long: "Darbe Tanımlayıcı Sözcük (PDW), alıcının bir darbe için ölçtüklerini listeler: geliş zamanı, frekans, darbe genişliği, genlik ve geliş açısı. Burada basitleştirilmiş bir alıcı modelinden ve sentetik yayıcılardan üretilirler.",
    why: "ED işleme bu kayıtların akışları üzerinde çalışır; gerçek sistemlerde saniyede milyonlarca.",
  },
  deinterleaving: {
    term: "Darbe ayrıştırma (deinterleaving)",
    short: "Karışık bir darbe akışını, onları gönderen yayıcılara ayırmak.",
    long: "Alıcı tüm yayıcıları aynı anda, zamanda iç içe geçmiş darbeler halinde duyar. Ayrıştırma, yönü ve darbe özelliklerini paylaşan darbeleri gruplar. Frekans tek başına yetmez; çünkü bazı yayıcılar frekans atlar, bazıları da yakın frekansları paylaşır.",
    why: "Buradaki hatalar (bir yayıcıyı ikiye bölmek, ikisini bire birleştirmek) yanlış tanımlamalara yol açar.",
    formula: "Burada: bir darbe, geliş açısında ±max(4σ_AOA, 4°) ve darbe genişliğinde ±%15 içindeki yayıcı izine katılır.",
  },
  "emitter-identification": {
    term: "Yayıcı tanımlama",
    short: "Ayrıştırılmış bir yayıcının parametrelerini bilinen yayıcı türlerinden oluşan bir kütüphaneyle eşleştirmek.",
    long: "Ölçülen frekans, darbe genişliği ve PRI deseni her kütüphane kaydına göre puanlanır. Yeterince yakın bir eşleşme yayıcı türünü adlandırır. Hiçbir şey eşleşmezse yayıcı 'bilinmiyor' olarak raporlanır: gerçek ve ölçülmüş, ama kütüphanede yok.",
    why: "Tanımlama platformu değil türü verir. Aynı radarı taşıyan iki uçak ED'ye aynı görünür.",
    formula: "Burada: puan = 0,4·RF eşleşmesi + 0,3·PW eşleşmesi + 0,3·PRI eşleşmesi; ≥ 0,75 ise tanımlanır.",
  },
  pri: {
    term: "PRI",
    short: "Darbe tekrarlama aralığı: bir darbe ile sonraki arasındaki süre (1/PRF).",
    long: "Kararlı PRI aynen tekrarlanır; kademeli (stagger) PRI birkaç sabit değer arasında döner; titreşimli (jitter) PRI bir ortalama çevresinde rastgele değişir. Desen, bir yayıcının kimliği için en güçlü ipuçlarından biridir.",
    why: "PRI zamanlamadan gelir; bu yüzden frekans atlasa bile korunur.",
  },
  toa: {
    term: "TOA",
    short: "Bir darbenin geliş zamanı.",
    long: "Aynı yayıcıdan gelen ardışık geliş zamanları arasındaki farklar onun PRI'ını verir.",
  },
  aoa: {
    term: "AOA",
    short: "Geliş açısı: bir darbenin geldiği yön.",
    long: "Radar kerterizinin pasif karşılığıdır. Bir ED sistemi yayıcının yönünü bilir ama uzaklığını bilmez. Bir AOA'yı bir radar izinin kerterizine eşlemek ölçüm değil, çıkarımdır.",
  },
  iq: {
    term: "I/Q verisi",
    short: "Sayı çiftleri (eş fazlı ve dik fazlı) olarak örneklenmiş ham sinyal.",
    long: "I/Q örnekleri hem genliği hem fazı korur; böylece bir darbenin biçimi ve frekans değişimleri görülebilir. Burada seçilen bir kayıt için yayıcı profilinden sentezlenir.",
  },
  spectrum: {
    term: "Spektrum",
    short: "Bir sinyalin gücünün frekans üzerinde nasıl dağıldığı.",
    long: "Düz bir darbe kendi frekansında bir tepe gösterir. Cıvıltılı (LFM) bir darbe bir bant boyunca yayılır. Faz kodlu bir darbe farklı bir desenle yayılır.",
  },
  spectrogram: {
    term: "Spektrogram",
    short: "Zaman içinde spektrum: darbe boyunca frekansın nasıl değiştiği.",
    long: "Bir cıvıltı çapraz bir çizgi, sabit bir ton düz bir çizgi olarak görünür.",
  },
};

export function localizedGlossary(locale: Locale): GlossaryEntry[] {
  if (locale === "en") return GLOSSARY;
  return GLOSSARY.map((g) => ({ ...g, ...GLOSSARY_TR[g.id] }));
}

export function useGlossary(): { list: GlossaryEntry[]; byId: Map<string, GlossaryEntry> } {
  const locale = useLocale();
  return useMemo(() => {
    const list = localizedGlossary(locale);
    return { list, byId: new Map(list.map((g) => [g.id, g])) };
  }, [locale]);
}

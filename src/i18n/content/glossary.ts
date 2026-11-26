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
    short: "Senaryoda gerçekten var olan nesne; yani gerçek durumun kendisi.",
    long: "Hedefler yalnızca simülatörde bulunur. Radar hedefi hiçbir zaman doğrudan görmez; hüzmesi hedefin üzerinden geçtiğinde yalnızca tespit elde eder. Gerçek durum katmanı hedeflerin gerçek konumunu gösterir; böylece radarın hedefi nerede sandığıyla karşılaştırabilirsiniz.",
    why: "'Orada ne var' ile 'ne ölçüldü' sorularını birbirine karıştıran her sistem, fark edilmesi zor biçimlerde yanılır. Bu ikisini hem kafanızda hem verinizde ayrı tutun.",
  },
  detection: {
    term: "Tespit",
    short: "Tek bir ölçüm: 'şu anda, aşağı yukarı şuradan bir yankı geldi'.",
    long: "Hüzmenin her geçişinde radar tespit bildirebilir. Her tespit bir menzil, bir kerteriz ve bir radyal hız içerir; üçünde de bir miktar hata vardır. Tespitin kaynağı bir hedef, kargaşa ya da rastgele gürültü olabilir. Tek başına bir tespit, hangi nesneye ait olduğu konusunda hiçbir bilgi vermez.",
    why: "Tespitler gürültülü ve eksiktir, zaman zaman da yanlıştır. Her tespiti bir nesne olarak değil, bir kanıt olarak değerlendirin.",
  },
  track: {
    term: "İz",
    short: "Radarın tek bir nesne için, zaman içinde gelen çok sayıda tespitten kurduğu ve sürekli güncellediği kestirim.",
    long: "İz takipçisi aynı nesneye ait görünen tespitleri bir izde toplar ve nesnenin konumunu ve hızını kestirmeye devam eder. İz geçici olarak başlar; yeterli sayıda tespit birbirini doğruladığında onaylanır. Güncelleme gelmediğinde kestirimle sürdürülür (kör takip); yeni veri hiç gelmezse sonunda kayıp ilan edilir. İz nesnenin gerisinde kalabilir, kayabilir, başka bir nesneye atlayabilir ya da kargaşayı izleyebilir.",
    why: "İz bir olgu değil, bir kanaattir. İzin durumu (geçici, onaylı, kör takip, kayıp) ona ne kadar güvenebileceğinizi gösterir.",
  },
  truth: {
    term: "Simülasyon gerçeği",
    short: "Simülatörün bildiği, gerçek bir radarın ise hiçbir zaman bilemeyeceği bilgiler.",
    long: "Simülasyon gerçeğine ait alanlar (hedeflerin gerçek konumları, her tespitin gerçek kaynağı, enjekte edilen hatalar) yalnızca eğitim amacıyla ve görev değerlendirmesi metrikleri için gösterilir.",
    why: "Sahadaki sistemlerde gerçek durum hiçbir zaman elinizde olmaz; kaliteyi verinin tutarlılığından değerlendirirsiniz. Buradaki simülasyon gerçeği, bu değerlendirmenizi doğrulamanızı sağlar.",
  },
  snr: {
    term: "Sinyal-gürültü oranı (SNR)",
    short: "Yankının arka plandaki gürültünün ne kadar üzerinde kaldığı.",
    long: "Büyük ve yakın bir nesnenin güçlü yankısı alıcı gürültüsünün çok üzerinde kalır; küçük ya da uzak bir nesnenin yankısı ise gürültüden ancak sıyrılır. Darbe hedefe gidip yankı geri döndüğü için SNR menzille çok hızlı düşer. Hedefe daha çok enerji göndermek (daha uzun darbe, hüzme geçişi başına daha çok darbe) SNR'ı yükseltir.",
    why: "Radarın neredeyse bütün davranışları (tespit, doğruluk, yanlış alarm) sonunda SNR'a bağlanır.",
    formula: "Bu simülatörde: SNR = referans SNR + 10·log₁₀(RKA) − 40·log₁₀(R / 30 km) + entegrasyon kazancı + darbe enerjisi kazancı − atmosferik kayıp. 40·log₁₀ terimi, gidiş-dönüş yankısının R⁴ ile zayıflamasından gelir.",
  },
  pd: {
    term: "Tespit olasılığı (Pd)",
    short: "Hüzmenin hedef üzerinden tek bir geçişinde tespit oluşma olasılığı.",
    long: "Yankı güçlüyse Pd yüksektir; SNR düştükçe Pd de düşer. Yankının genliği bir geçişten diğerine dalgalandığı için radarın 'görmesi gereken' bir hedef bile zaman zaman kaçırılır. Küçük ya da uzak hedefler sık kaçırılır.",
    why: "Tespit kaçırmak olağandır. İz takibi mantığı bu boşlukları beklemeli, her kaçırmayı nesnenin kaybolduğu biçiminde yorumlamamalıdır.",
    formula: "Swerling-1 dalgalanan hedef: Pd = Pfa^(1/(1+SNR)). Görev değerlendirmesinde gözlenen Pd = tespit sayısı ÷ hüzme fırsatı sayısı.",
  },
  pfa: {
    term: "Yanlış alarm olasılığı (Pfa)",
    short: "Yalnızca gürültünün tespit eşiğini ne sıklıkla aştığı.",
    long: "Alınan güç eşiği aştığında radar tespit bildirir. Eşik düşükse zayıf hedefler yakalanır ama daha çok gürültü de geçer; eşik yüksekse tersi olur. Pfa, bu dengenin çözünürlük hücresi başına ayarıdır.",
    why: "Pfa çok küçük görünür (milyonda bir), ama radar bir taramada yüz binlerce hücreye bakar. Bu yüzden yanlış tespitler hiç kesilmeyen bir akış halinde gelir.",
    formula: "Taramada beklenen gürültü kaynaklı yanlış alarm sayısı = Pfa × menzil-kerteriz hücresi sayısı.",
  },
  "false-alarm": {
    term: "Yanlış alarm",
    short: "Hedeften kaynaklanmayan tespit; kaynağı gürültü ya da kargaşadır.",
    long: "Gürültü kaynaklı yanlış alarmlar her taramada rastgele yerlerde çıkar. Kargaşa tespitleri ise ortamdan gelir ve kargaşanın bulunduğu bölgede toplanır.",
    why: "Sonraki işleme adımlarına her zaman bir miktar yanlış tespit ulaşır. Bu yüzden tek bir tespitten nesne oluşturulmamalıdır.",
  },
  clutter: {
    term: "Kargaşa",
    short: "Hedefleri gizleyen ya da hedef gibi görünen ortam yankıları (yer, deniz, yağmur).",
    long: "Kargaşa gerçekten yansıyan enerjidir; yalnızca ilgilendiğimiz bir şeyden gelmez. Kargaşa filtresi hareket etmeyen yankıları bastırır; filtreden geçenler yanlış tespite dönüşebilir.",
    why: "Kargaşalı bölgeler çok sayıda kısa ömürlü geçici iz, ara sıra da onaylı yanlış iz üretir.",
    formula: "Kargaşa-gürültü oranı (CNR) tanımlı bölgeler olarak modellenir; eşiklemeden önce kargaşa filtresinin zayıflatması kadar azaltılır.",
  },
  rcs: {
    term: "Radar kesit alanı (RKA, RCS)",
    short: "Nesnenin radara ne kadar 'büyük' göründüğü; birimi m².",
    long: "Nesnenin boyutuna, biçimine ve malzemesine bağlıdır; nesne döndükçe dalgalanır. Büyük bir gemi, küçük bir İHA'dan binlerce kat daha güçlü yankı verebilir.",
    why: "RKA'sı düşük bir nesne ancak kısa menzilde tespit edilir ve daha sık kaçırılır.",
  },
  "range-resolution": {
    term: "Menzil çözünürlüğü",
    short: "Menzilde iki nesnenin hâlâ ayrı ayrı görülebileceği en küçük aralık.",
    long: "Darbenin uzayda fiziksel bir uzunluğu vardır. Aralarındaki mesafe bu uzunluğun yaklaşık yarısından az olan iki nesnenin yankıları üst üste biner ve radar tek, birleşik bir tespit bildirir.",
    why: "Uzun darbe daha çok enerji verir ama yakın nesneleri tek nesnede birleştirir. Kol uçuşunun tek hedef gibi görünmesinin nedeni budur.",
    formula: "Menzil çözünürlüğü = c·τ/2 (1 µs ≈ 150 m).",
  },
  "pulse-width": {
    term: "Darbe genişliği (PW)",
    short: "Gönderilen her darbenin süresi (τ).",
    long: "Darbe uzadıkça hedefe daha çok enerji gider (SNR iyileşir), ama menzil çözünürlüğü kabalaşır.",
    why: "Radar tasarımının klasik dengesi: bir yanda duyarlılık, öbür yanda nesneleri birbirinden ayırabilmek.",
  },
  prf: {
    term: "Darbe tekrarlama frekansı (PRF)",
    short: "Radarın saniyede gönderdiği darbe sayısı.",
    long: "Hüzme geçişi başına daha çok darbe, birleşik yankıyı güçlendirir. Ancak radar bir sonraki darbeyi göndermeden önce her yankıyı beklemek zorundadır. Bu dinleme süresinin ötesinden gelen yankılar bir sonraki darbeden sonra ulaşır ve olduğundan kısa, yanlış bir menzilde görünür.",
    why: "Hiçbir yazılım hatası olmadan da hedef yanlış menzilde görünebilir; buna menzil katlanması denir.",
    formula: "Belirsizliksiz menzil = c/(2·PRF).",
  },
  "unambiguous-range": {
    term: "Belirsizliksiz menzil",
    short: "Radarın karışıklığa düşmeden ölçebildiği en uzak menzil.",
    long: "Daha uzaktan gelen yankılar, bir sonraki darbe gönderildikten sonra döner. Radar bu yankıları yanlış darbeye göre ölçer ve hedefleri olduklarından yakın gösterir.",
    why: "Bu simülatörde RANGE_FOLDED olayı olarak, gerçek ve görünen menzil değerleriyle birlikte kaydedilir.",
    formula: "c/(2·PRF).",
  },
  "radial-velocity": {
    term: "Radyal hız",
    short: "Nesne hızının radara yaklaşma ya da radardan uzaklaşma doğrultusundaki bileşeni.",
    long: "Radar radyal hızı Doppler kaymasından ölçer. Hüzmeyi enine kesen bir nesnenin radyal hızı, nesne ne kadar hızlı olursa olsun sıfıra yakındır. Bu simülatörde pozitif değer uzaklaşma anlamına gelir.",
    why: "Radyal hız tek başına rotayı ya da sürati vermez; iz takipçisi bunları konum değişimlerinden çıkarır.",
  },
  scan: {
    term: "Tarama ve hüzme",
    short: "Anten sürekli döner; her yöne turda bir kez bakar.",
    long: "Dar hüzme her an yalnızca tek bir kerterizi aydınlatır. Nesne ancak hüzme üzerinden geçtiğinde görülür; bu yüzden güncellemeler tarama periyodunda bir kez gelir (bu simülatörde birkaç saniyede bir).",
    why: "Bir nesneye ait veri saniyeler arayla, kesik kesik gelir. Arada kalan her şey kestirimdir.",
  },
  gate: {
    term: "İlişkilendirme kapısı",
    short: "İzin kestirilen konumu çevresinde, bir sonraki tespitin beklendiği bölge.",
    long: "Bir iz için yalnızca kapının içine düşen tespitler değerlendirilir. İz kör takipteyken belirsizlik arttığı için kapı da büyür.",
    why: "Kapı çok küçükse iz, dönüş yapan kendi nesnesini kaçırır; çok büyükse komşu nesnelerin tespitlerini kapar.",
  },
  association: {
    term: "Veri ilişkilendirme",
    short: "Hangi tespitin hangi ize ait olduğuna karar verme işi.",
    long: "Nesneler birbirinden uzaksa iş kolaydır. Birbirlerine yakınsa bir tespit birden çok ize uyabilir ve yanlış seçim izi başka bir nesnenin üzerine taşır. Bu simülatör basit bir kural uygular: yerleşik izler önce seçer, en yakın eşleşme kazanır.",
    why: "Gözle görülen iz takibi hatalarının çoğu (iz kimliklerinin yer değiştirmesi, sıçrayan izler) aslında ilişkilendirme hatasıdır.",
  },
  ambiguity: {
    term: "İlişkilendirme belirsizliği",
    short: "Birden fazla yerleşik ize uyan tespit.",
    long: "ASSOCIATION_AMBIGUITY olayı olarak kaydedilir. İz takipçisi yine de izlerden birini seçmek zorundadır; kesişen nesnelerde yanlış seçim iz kimliklerinin yer değiştirmesine yol açar.",
    why: "Belirsizlik olayları, iz kimliğine en az güvenilebilecek anları gösterir.",
  },
  "m-of-n": {
    term: "N taramada M onayı (M-of-N)",
    short: "Yeni iz ancak N taramada M tespit aldıktan sonra onaylanır.",
    long: "Tek bir tespit gürültü olabilir; art arda gelen birkaç tutarlı tespit ise büyük olasılıkla gerçek bir nesneye aittir. N taramada M tespite ulaşamayan geçici iz düşürülür.",
    why: "Yanlış izlere karşı temel savunma budur. Bedeli, gerçek nesnelerin onaylanmasındaki gecikmedir.",
    formula: "Bu simülatördeki varsayılan: 4 fırsatta 3 isabet.",
  },
  coasting: {
    term: "Kör takip",
    short: "Beklenen güncelleme gelmediğinde izin kestirimle sürdürülmesi.",
    long: "İz takipçisi, nesnenin önceki gibi hareket etmeyi sürdürdüğünü varsayar. Yeniden tespit gelirse iz toparlanır; kaçırılan güncellemeler kör takip sınırını aşarsa iz kayıp ilan edilir.",
    why: "Kör takipteki izin konumu bir tahminden ibarettir. Bu konumu ölçülmüş gibi göstermek, belirsizliği gizler.",
  },
  "alpha-beta": {
    term: "α-β filtresi",
    short: "Kestirimi her yeni ölçümle harmanlayan basit bir iz takibi filtresi.",
    long: "Her tespitten sonra iz, nesneyi kestirdiği konumdan tespitin gösterdiği konuma doğru yolun bir kısmı kadar ilerler (α) ve hızını biraz düzeltir (β). Kazançlar yüksekse filtre hızlı tepki verir ama iz titrer; düşükse iz düzgün olur ama manevraların gerisinde kalır. Kalman filtresinin basitleştirilmiş bir biçimidir.",
    why: "Dönüşten sonraki gecikme de düz yoldaki titreme de ölçüm hatası değil, filtre ayarının sonucudur.",
    formula: "x ← x̂ + α·r, v ← v + (β/Δt)·r; burada r yeniliktir (ölçüm artığı). 0 < α < 2 ve 0 < β < 4 − 2α aralığında kararlıdır.",
  },
  innovation: {
    term: "Yenilik (ölçüm artığı)",
    short: "Sürpriz miktarı: tespitin, izin onu beklediği konumdan ne kadar uzakta çıktığı.",
    long: "Yenilik küçükse iz iyi kestiriyor demektir. Ani bir sıçrama; nesnenin manevra yaptığını, ize yanlış tespitin ilişkilendirildiğini ya da ölçümlerde sistematik sapma olduğunu gösterir.",
    why: "Bir iz tuhaf davrandığında yenilik geçmişi en iyi ipuçlarından biridir.",
  },
  "correlation-id": {
    term: "Korelasyon kimliği",
    short: "Birbiriyle ilişkili olayları gruplayan etiket.",
    long: "Bir izin yaşam döngüsündeki bütün olaylar o izin kimliğini taşır. Bir taramanın olayları tarama kimliğini, bir parametre değişikliği ve sonuçları da değişiklik kimliğini paylaşır.",
  },
  event: {
    term: "Olay",
    short: "Kaydedilen bir durum değişikliği; örneğin izin onaylanması ya da karıştırıcının çalışmaya başlaması.",
    long: "Her olayın kalıcı bir kimliği, zamanı, türü, önem derecesi ve ilgili nesnelere referansları vardır. Simülasyon olaylarının kimliği EVT- ile, operatör eylemlerininki OPR- ile başlar.",
  },
  tick: {
    term: "Adım (tick)",
    short: "100 ms'lik simülasyon adımı. Bütün zamanlar, senaryo başlangıcından itibaren geçen saniyedir (T+).",
    long: "Simülatör her adımda hüzmeyi döndürür, hedefleri hareket ettirir, ölçüm yapar, izleri günceller, darbeleri yakalar ve olayları kaydeder.",
  },
  ew: {
    term: "Elektronik harp (EH)",
    short: "Elektromanyetik spektrumu algılama, engelleme ya da korunma amacıyla kullanmak ve karşı tarafın aynısını yapmasını önlemek.",
    long: "EH üç bölümden oluşur. Elektronik destek (ED), başkalarının yayınlarını dinleyerek yayıcıları bulur ve tanımlar. Elektronik taarruz (ET), karşı tarafın algılayıcılarını bozar; örneğin bir radarı karıştırır. Elektronik koruma (EK), taarruza rağmen kendi algılayıcılarınızın çalışmayı sürdürmesini sağlar.",
    why: "Radar ve EH aynı sorunun iki yüzüdür: her radar aynı zamanda başkasının tespit edebileceği bir sinyaldir; her karıştırıcı da bir radarın başa çıkması gereken bir sorundur.",
  },
  es: {
    term: "Elektronik destek (ED)",
    short: "Yayıcıları tespit etmek, yerlerini bulmak ve tanımlamak için pasif dinleme.",
    long: "ED alıcısı yayın yapmaz. Diğer radarların darbelerini yakalar, her darbeyi ölçer (frekans, darbe genişliği, zamanlama, yön), karışık darbe akışını tek tek yayıcılara ayırır ve sonuçları bir kütüphaneyle karşılaştırır.",
    why: "ED erken uyarı sağlar (bir yayıcı çoğu zaman görülmeden çok önce duyulur), ama menzil değil yalnızca kerteriz verir.",
  },
  ea: {
    term: "Elektronik taarruz (ET)",
    short: "Karşı tarafın algılayıcılarını bozmak; örneğin karıştırma yapmak.",
    long: "Radara karşı en yaygın yöntem gürültü karıştırmasıdır: yankıları gömmek için radarın frekansında gürültü yaymak. Aldatma karıştırması ise sahte yankılar göndererek sahte hedef ya da yanlış konum oluşturur.",
    why: "Karıştırma altında tespitlerin eksilmesi ve izlerin kaybolması yazılım hatası değil, beklenen davranıştır.",
  },
  ep: {
    term: "Elektronik koruma (EK)",
    short: "Radarın, karıştırmanın etkisini azaltan özellikleri.",
    long: "Örnekler: frekansı hızla değiştirerek karıştırıcının takip edememesini sağlamak (frekans çevikliği), başka yönlerden gelen karıştırma daha az girsin diye anten yan loblarını düşük tutmak, sinyali geri kazanmak için gücü artırmak ya da hüzme kalış süresini uzatmak. Her birinin karmaşıklık, güç ya da zaman cinsinden bir bedeli vardır.",
    why: "EK ayarları radarın karıştırma altında ne raporladığını değiştirir. Farklı koşuların verilerini karşılaştırmadan önce EK yapılandırmasını kontrol edin.",
  },
  "noise-jamming": {
    term: "Gürültü karıştırması",
    short: "Gerçek yankıları gömmek için radarın frekansında gürültü yaymak.",
    long: "Radar alıcısı karıştırmayı ek gürültü olarak algılar. Önceden gürültünün açıkça üzerinde kalan yankılar artık gürültünün altında kalır ve tespit edilemez. Öz koruma karıştırıcısı hedefin kendi üzerindedir; uzak mesafe karıştırıcısı ise uzakta durur ve başka platformları perdeler.",
    why: "Gürültü karıştırması altında radar tespitleri her yerde değil, karıştırılan yönde kaybeder; karıştırıcının kerterizini de görmeye devam eder.",
    formula: "Tespit artık S/N'ye değil, S/(J+N)'ye bağlıdır. Karıştırma-gürültü oranı (J/N) 1/R² ile (tek yön), yankı ise 1/R⁴ ile (gidiş-dönüş) düşer.",
  },
  "burn-through": {
    term: "Burn-through menzili",
    short: "Hedefin yankısının, kendi karıştırmasına rağmen görülebilecek kadar güçlendiği menzil.",
    long: "Karıştırma yapan uçak yaklaştıkça radara ulaşan yankısı da karıştırması da güçlenir, ama yankı çok daha hızlı büyür. Belli bir menzilde yankı karıştırmayı yener ve radar uçağı yeniden tespit eder. Bu menzile burn-through menzili denir.",
    why: "Karıştırılan hedef sonsuza dek görünmez kalmaz; daha kısa menzilde yeniden ortaya çıkar. EK önlemleri burn-through menzilini dışarı, yani radardan uzağa iter.",
    formula: "Yankı ∝ 1/R⁴, karıştırma ∝ 1/R²; dolayısıyla S/J ∝ 1/R². Menzil yarıya indiğinde S/J yaklaşık 6 dB iyileşir.",
  },
  "jamming-strobe": {
    term: "Karıştırma strobu",
    short: "Radar ekranında, gürültü karıştırıcısının kerterizi boyunca uzanan çizgi.",
    long: "Hüzme karıştırıcıya her döndüğünde alıcı gürültüyle dolar ve o kerterizin tamamı aydınlanır. Gürültü yankı zamanlaması taşımadığı için radar karıştırıcının yönünü öğrenir, uzaklığını öğrenemez.",
    why: "Strob da bir bilgidir: karıştırıcının kerterizini verir. Farklı mevzilerdeki iki radar, stroblarını kesiştirerek karıştırıcının yerini bulabilir.",
  },
  sidelobe: {
    term: "Yan lob",
    short: "Antenin ana hüzme dışındaki zayıf duyarlılığı.",
    long: "Anten ağırlıklı olarak tek bir yönü dinler, ama diğer bütün yönlerden de bir miktar sinyal alır. Güçlü bir karıştırıcı yan loblardan içeri o kadar gürültü sokabilir ki tespit yalnızca karıştırıcının kerterizinde değil, her yönde zayıflar.",
    why: "Düşük yan loblu anten, uzak mesafe karıştırmasına karşı temel korumalardan biridir.",
    formula: "Bu simülatörde yan lob seviyesi, hüzme tepesine göre sabit bir kazanç olarak alınır; örneğin −30 dB.",
  },
  "frequency-agility": {
    term: "Frekans çevikliği",
    short: "Frekansı darbeden darbeye değiştirmek.",
    long: "Geniş bir bantta frekans atlayan radar, gürültü karıştırıcısını iki seçenekle baş başa bırakır: ya radarı takip edecek (zor) ya da gücünü bütün banda yayacak; bu durumda her darbeye düşen karıştırma gücü azalır. ED alıcısı frekans çevik yayıcıyı birkaç frekansa dağılmış darbeler olarak görür.",
    why: "Aynı teknik hem radarı karıştırmaya karşı korur hem de ED'nin yayıcının parametrelerini çıkarmasını zorlaştırır.",
    formula: "Nokta karıştırıcının güç seyrelmesi ≈ 10·log₁₀(çevik bant ÷ karıştırıcı bant genişliği) dB.",
  },
  pdw: {
    term: "DTK kaydı (PDW)",
    short: "Yakalanan tek bir darbe; birkaç ölçülmüş değerle tanımlanır.",
    long: "Darbe tanımlama kelimesi (DTK), alıcının bir darbe için ölçtüğü değerleri sıralar: varış zamanı, frekans, darbe genişliği, genlik ve geliş açısı. İngilizce kaynaklarda pulse descriptor word (PDW) olarak geçer. Bu simülatörde DTK'lar, basitleştirilmiş bir alıcı modeliyle sentetik yayıcılardan üretilir.",
    why: "ED işleme bu kayıtların akışı üzerinde çalışır; gerçek sistemlerde saniyede milyonlarca kayıt gelir.",
  },
  deinterleaving: {
    term: "Darbe ayrıştırma (deinterleaving)",
    short: "Karışık darbe akışını, darbeleri gönderen yayıcılara göre ayırmak.",
    long: "Alıcı bütün yayıcıları aynı anda duyar; darbeler zamanda iç içe geçmiştir. Ayrıştırma, yönü ve darbe özellikleri ortak olan darbeleri gruplar. Yalnızca frekansa bakmak yetmez; bazı yayıcılar frekans atlar, bazıları da birbirine yakın frekanslar kullanır.",
    why: "Bu aşamadaki hatalar (bir yayıcıyı ikiye bölmek ya da iki yayıcıyı birleştirmek) yanlış tanımlamalara yol açar.",
    formula: "Bu simülatörde darbe, geliş açısında ±max(4σ_AOA, 4°), darbe genişliğinde ±%15 içinde kalıyorsa yayıcı izine katılır.",
  },
  "emitter-identification": {
    term: "Yayıcı tanımlama",
    short: "Ayrıştırılmış yayıcının parametrelerini, bilinen yayıcı türlerinin kütüphanesiyle eşleştirmek.",
    long: "Ölçülen frekans, darbe genişliği ve PRI deseni her kütüphane kaydıyla karşılaştırılıp puanlanır. Eşleşme yeterince yakınsa yayıcı türü belirlenir. Hiçbir kayıt eşleşmezse yayıcı 'bilinmiyor' olarak raporlanır: gerçektir, ölçülmüştür, ama kütüphanede yoktur.",
    why: "Tanımlama platformu değil, yayıcı türünü verir. Aynı radarı taşıyan iki uçak ED'ye birebir aynı görünür.",
    formula: "Bu simülatörde: puan = 0,4·RF eşleşmesi + 0,3·PW eşleşmesi + 0,3·PRI eşleşmesi; puan ≥ 0,75 ise yayıcı tanımlanmış sayılır.",
  },
  pri: {
    term: "Darbe tekrarlama aralığı (PRI)",
    short: "Bir darbe ile sonraki darbe arasındaki süre (1/PRF).",
    long: "Sabit PRI aynen tekrar eder; kademeli PRI birkaç sabit değer arasında döner; titreşimli PRI bir ortalama değer çevresinde rastgele değişir. PRI deseni, yayıcının kimliğine dair en güçlü ipuçlarından biridir.",
    why: "PRI zamanlamadan elde edilir; bu yüzden frekans atlasa bile bozulmaz.",
  },
  toa: {
    term: "Varış zamanı (TOA)",
    short: "Darbenin alıcıya ulaştığı an.",
    long: "Aynı yayıcıdan gelen ardışık darbelerin varış zamanları arasındaki fark, o yayıcının PRI'ını verir.",
  },
  aoa: {
    term: "Geliş açısı (AOA)",
    short: "Darbenin geldiği yön.",
    long: "Radar kerterizinin pasif karşılığıdır. ED sistemi yayıcının yönünü bilir, uzaklığını bilmez. Bir AOA ölçümünü radar izinin kerterizine eşlemek ölçüm değil, çıkarımdır.",
  },
  iq: {
    term: "I/Q verisi",
    short: "Sayı çiftleri (eş fazlı ve dik fazlı bileşen) olarak örneklenmiş ham sinyal.",
    long: "I/Q örnekleri hem genliği hem fazı korur; bu sayede darbenin biçimi ve frekans değişimleri görülebilir. Bu simülatörde I/Q verisi, seçilen kayıt için yayıcı profilinden sentezlenir.",
  },
  spectrum: {
    term: "Spektrum",
    short: "Sinyal gücünün frekansa göre dağılımı.",
    long: "Modülasyonsuz darbe kendi frekansında tek bir tepe verir. Doğrusal frekans modülasyonlu (LFM, chirp) darbe bir bant boyunca yayılır. Faz kodlu darbe de yayılır, ama farklı bir desenle.",
  },
  spectrogram: {
    term: "Spektrogram",
    short: "Zamana göre spektrum: darbe boyunca frekansın nasıl değiştiği.",
    long: "LFM (chirp) darbe eğik bir çizgi, sabit frekanslı ton ise düz bir çizgi olarak görünür.",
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

"use client";
import { useId, useState } from "react";
import { Defs, Formula, INK, KeyPoints, P, Readouts, Section, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "rf";

const M = messages({
  en: {
    s1: "The first number you will see",
    s1p0: "Electronic warfare (EW) is the contest for the radio spectrum. Radars send pulses; in this course you sit on the **listening side**: a receiver on a ship or aircraft picks up pulses it did not send, measures them, and works out who is out there and whether they are dangerous. That listening job is **electronic support (ES)**. A **radar warning receiver (RWR)** is the ES unit that warns a crew, and **ELINT** is ES done slowly, to study radars in detail. Later lessons meet the other halves: **electronic attack (EA)**, which interferes with radars, and **electronic protection (EP)**, how radars fight back.",
    s1p1:"Open any electronic warfare (EW) data file and one column is almost certainly called RF, with values such as 3050 or 9400. It is the **carrier frequency** of the signal in MHz: how many million times per second the radio wave swings back and forth. A radar picks this frequency when it is designed, so the number says a lot about what kind of radar sent the signal.",
    s1p2: "Frequency has a twin, the **wavelength**: the distance the wave travels during one swing. The two are tied together, so knowing one gives the other. The higher the frequency, the shorter the wave. At 3 GHz a wave is about 10 cm long, at 10 GHz about 3 cm.",
    s2: "The band letters",
    s2p1: "Engineers rarely say the number. They say a letter: an S-band search radar, an X-band seeker. The letters below are the IEEE names, the ones you will hear most often.",
    bL: "L band",
    bLD: "Long-range air surveillance. Large antennas, often on the ground or on big ships.",
    bS: "S band",
    bSD: "Medium and long-range search, naval and airport surveillance radars.",
    bC: "C band",
    bCD: "Medium-range tracking, weather radars, some fire-control radars.",
    bX: "X band",
    bXD: "Fire control, fighter radars, ship navigation radars. The busiest band in most EW data.",
    bKu: "Ku, K and Ka bands",
    bKuD: "Short-range tracking and missile seekers, where a small antenna has to give a narrow beam.",
    s2p2: "There is a second letter scheme, used in NATO and EW circles, that runs from A to M. The same X band is roughly I and J band there. When a document says only a letter, check which scheme it means; this is a classic source of confusion.",
    s3: "Why radars sit where they do",
    s3p0: "**Why a narrow beam matters.** An antenna does not radiate equally in all directions. Like a torch, it pours its power into a cone, the **beam**, and the opening angle of that cone is the **beamwidth**. A narrow beam is worth having for three reasons. First, the same power fills a smaller cone, so it carries farther. Second, it tells the radar *where* the target is: a 2° beam is about 3.5 km wide at 100 km, so the target is somewhere inside those 3.5 km; a 20° beam only narrows it to 35 km. Third, for us as listeners: a narrow beam lights up only a thin slice of sky, so we hear the radar strongly only when the beam sweeps across us. The price is that a narrow beam must be moved to cover the sky, and it needs a big antenna or a short wave.",
    s3p1: "The choice of band is a trade. How narrow a beam an antenna makes depends on how many wavelengths fit across it. A long wave needs a very large antenna for a narrow beam; a short wave gets the same beam from a dish you can fit into the nose of a missile.",
    s3p2: "Against that, the atmosphere and rain absorb high frequencies more, so they tend not to reach as far. That is why long-range search radars tend to sit in the low bands with large antennas, while tracking and fire-control radars and seekers, which need to point precisely, sit higher.",
    tryTitle: "frequency, wave and beam",
    tryIntro: "The ruler shows where the chosen frequency falls among the bands. Under it the wave is drawn at its true relative length on a 30 cm strip. At the bottom is the beam that an antenna of the chosen size makes at this frequency.",
    figure: "A band ruler from 1 to 40 GHz with the chosen frequency marked, the wave drawn on a 30 cm strip, and the beam of an antenna as a fan",
    cF: "Frequency",
    cD: "Antenna size",
    wave: "Wave on a 30 cm strip",
    beam: "Beam of the antenna",
    antenna: (d: string) => `antenna ${d} m`,
    bw: (v: string) => `beamwidth ${v}°`,
    rBand: "Band (IEEE)",
    rNato: "NATO letter",
    rLambda: "Wavelength",
    rBw: "Beamwidth",
    rSpot: "Beam width at 100 km",
    rUse: "Typical use",
    uses: [
      "long-range air surveillance",
      "medium and long-range search",
      "medium-range tracking, weather",
      "fire control, airborne radar",
      "short-range tracking, seekers",
      "little used: water vapour absorbs it",
      "seekers, very short range",
    ],
    t1: "Find the frequency whose wavelength is about 3 cm. See which band you have landed in: this is the middle of **X band**.",
    t2: "A fire-control radar wants a beam under 2°, so that at 100 km it knows where the target is to within about 3.5 km. Keep the antenna at 1 m or smaller and make the beam narrower than 2°. With the antenna fixed, the only way to narrow the beam is to **raise the frequency**.",
    t3: "Go down to L band, where long-range search radars work. Watch the wave stretch and the same antenna's beam spread wide.",
    t4: "A search radar also needs a fairly narrow beam to place what it finds and to reach far. Stay in L band and bring the beam under 3°. Look at how large the antenna has become: this is why long-range search radars are **big**.",
    where: [
      "**Long-range search radars** tend to work in L and S band: the signal carries far, and the site or ship has room for a large antenna.",
      "**Fire-control radars and fighter radars** tend to work in X band, where an antenna of about a metre already gives a beam of a degree or two.",
      "**Missile seekers** go up to Ku and Ka band, because the antenna must fit into a nose a hand span or two across.",
    ],
    inSoftware: [
      "RF is a field of every pulse record you will meet in the next module. It is usually stored in MHz; check whether a given interface uses MHz, GHz or Hz before you compare anything.",
      "Threat libraries and filters are organised by frequency range, so RF is usually the first key used to narrow down what an emitter could be.",
      "A receiver covers only part of the spectrum at any moment. A record with RF at the very edge of the covered band deserves suspicion.",
      "Band letters appear in display labels and reports. Keep the scheme (IEEE or NATO) explicit in the code, never a bare letter.",
    ],
    keys: [
      "RF is the **carrier frequency** of the signal. Higher frequency means shorter wavelength: 3 GHz is about 10 cm, 10 GHz about 3 cm.",
      "A narrow beam carries farther and tells the radar where the target is. For a listener it means the radar is heard only when the beam passes over: the scan lesson shows what that looks like.",
      "Low bands reach far but need large antennas; high bands give narrow beams from small antennas but are absorbed more.",
      "So the frequency alone already hints at the radar's job: search low, tracking and seekers high.",
    ],
    f1: "wavelength:  λ = c / f      (c ≈ 300 000 km/s;  λ[cm] ≈ 30 / f[GHz])",
    f2: "beamwidth:   θ ≈ 70 · λ / D  degrees   (D: antenna size, same unit as λ)",
    f3: "The factor 70 is a rule of thumb; it varies between about 60 and 75 with the antenna design.",
  },
  tr: {
    s1: "Karşınıza çıkacak ilk sayı",
    s1p0: "Elektronik harp (EH), radyo spektrumu üzerindeki mücadeledir. Radarlar darbe gönderir; bu eğitimde siz **dinleyen taraftasınız**: bir gemideki ya da uçaktaki alıcı, kendi göndermediği darbeleri yakalar, ölçer ve ortamda kimlerin bulunduğunu, bunların tehlikeli olup olmadığını çıkarır. Bu dinleme işine **elektronik destek (ED)** denir. **Radar ikaz alıcısı (RWR)**, mürettebatı uyaran ED cihazıdır; **ELINT** ise radarları ayrıntılı incelemek için yapılan, daha yavaş tempolu ED'dir. İlerideki derslerde öteki yarılarla da tanışacaksınız: radarların işini bozan **elektronik taarruz (ET)** ve radarların buna karşı kendini korumasını sağlayan **elektronik koruma (EK)**.",
    s1p1:"Herhangi bir elektronik harp (EH) veri dosyasını açtığınızda sütunlardan biri büyük olasılıkla RF adını taşır ve içinde 3050 ya da 9400 gibi değerler bulunur. Bu sayı, sinyalin MHz cinsinden **taşıyıcı frekansıdır**: radyo dalgasının saniyede kaç milyon kez salındığını söyler. Radarın frekansı tasarım aşamasında seçilir; bu yüzden tek başına bu sayı bile sinyali gönderen radarın türü hakkında çok şey anlatır.",
    s1p2: "Frekansın bir de ikizi vardır: **dalga boyu**, yani dalganın tek bir salınım süresince kat ettiği yol. İkisi birbirine bağlıdır; birini bilen ötekini de bilir. Frekans yükseldikçe dalga kısalır. 3 GHz'te dalga yaklaşık 10 cm, 10 GHz'te yaklaşık 3 cm uzunluğundadır.",
    s2: "Bant harfleri",
    s2p1: "Mühendisler çoğu zaman sayıyı söylemez, harf söyler: S bant arama radarı, X bant arayıcı başlık. Aşağıdakiler en sık duyacağınız IEEE adlarıdır.",
    bL: "L bandı",
    bLD: "Uzun menzilli hava gözetleme. Büyük antenler; çoğunlukla karada ya da büyük gemilerde.",
    bS: "S bandı",
    bSD: "Orta ve uzun menzilli arama; gemi ve havalimanı gözetleme radarları.",
    bC: "C bandı",
    bCD: "Orta menzilli takip, hava durumu radarları, bazı atış kontrol radarları.",
    bX: "X bandı",
    bXD: "Atış kontrol, savaş uçağı radarları, gemi seyir radarları. EH verilerinin çoğunda en kalabalık bant.",
    bKu: "Ku, K ve Ka bantları",
    bKuD: "Kısa menzilli takip ve füze arayıcı başlıkları: küçük bir antenden dar hüzme gereken yerler.",
    s2p2: "NATO ve EH çevrelerinde A'dan M'ye uzanan ikinci bir harf düzeni daha kullanılır. Aynı X bandı bu düzende kabaca I ve J bandına denk gelir. Bir belgede yalnızca harf yazıyorsa hangi düzenin kastedildiğine bakın; bu, bilinen bir karışıklık kaynağıdır.",
    s3: "Radarlar neden bulundukları bantta çalışır",
    s3p0: "**Dar hüzme neden önemlidir?** Anten her yöne eşit yayın yapmaz. Bir el feneri gibi gücünü bir koniye, yani **hüzmeye** toplar; bu koninin açılma açısı **hüzme genişliğidir**. Dar hüzmenin üç yararı vardır. Birincisi, aynı güç daha küçük bir koniye dolduğu için daha uzağa ulaşır. İkincisi, radara hedefin *nerede* olduğunu söyler: 2°'lik bir hüzme 100 km'de yaklaşık 3,5 km genişliğindedir, yani hedef bu 3,5 km'nin içindedir; 20°'lik bir hüzme ise yeri ancak 35 km'ye kadar daraltabilir. Üçüncüsü dinleyen taraf olarak bizi ilgilendirir: dar hüzme gökyüzünün yalnızca ince bir dilimini aydınlatır, bu yüzden radarı ancak hüzme üzerimizden geçerken güçlü duyarız. Bedeli ise şudur: gökyüzünün tamamını taramak için dar hüzmenin döndürülmesi gerekir; dar hüzme için de ya büyük anten ya da kısa dalga gerekir.",
    s3p1:"Bant seçimi bir ödünleşimdir. Antenin hüzmesinin ne kadar dar olacağı, anten boyunca kaç dalga boyu sığdığına bağlıdır. Uzun dalgayla dar hüzme elde etmek için çok büyük bir anten gerekir; kısa dalgada aynı hüzmeyi füzenin burnuna sığan bir anten verir.",
    s3p2: "Öte yandan atmosfer ve yağmur yüksek frekansları daha çok soğurur, bu yüzden yüksek frekanslar genellikle o kadar uzağa ulaşmaz. Uzun menzilli arama radarlarının büyük antenlerle alt bantlarda, hassas yönlenmesi gereken takip ve atış kontrol radarlarıyla arayıcı başlıkların ise üst bantlarda toplanması bundandır.",
    tryTitle: "frekans, dalga ve hüzme",
    tryIntro: "Cetvel, seçtiğiniz frekansın hangi banda düştüğünü gösterir. Altındaki 30 cm'lik şeritte dalga gerçek göreli boyuyla çizilir. En altta, seçtiğiniz boydaki antenin bu frekansta oluşturduğu hüzme yer alır.",
    figure: "1 ile 40 GHz arasındaki bant cetveli ve üzerinde seçili frekans, 30 cm'lik şeritte çizilmiş dalga ve antenin yelpaze biçimindeki hüzmesi",
    cF: "Frekans",
    cD: "Anten boyu",
    wave: "30 cm'lik şeritte dalga",
    beam: "Antenin hüzmesi",
    antenna: (d: string) => `anten ${d} m`,
    bw: (v: string) => `hüzme genişliği ${v}°`,
    rBand: "Bant (IEEE)",
    rNato: "NATO harfi",
    rLambda: "Dalga boyu",
    rBw: "Hüzme genişliği",
    rSpot: "100 km'de hüzme genişliği",
    rUse: "Tipik kullanım",
    uses: [
      "uzun menzilli hava gözetleme",
      "orta ve uzun menzilli arama",
      "orta menzilli takip, hava durumu",
      "atış kontrol, uçak radarı",
      "kısa menzilli takip, arayıcı başlık",
      "az kullanılır: su buharı soğurur",
      "arayıcı başlık, çok kısa menzil",
    ],
    t1: "Dalga boyu yaklaşık 3 cm olan frekansı bulun. Hangi banda geldiğinize bakın: burası **X bandının** ortasıdır.",
    t2: "Atış kontrol radarı, 100 km'de hedefin yerini yaklaşık 3,5 km içinde bilebilmek için 2°'nin altında hüzme ister. Anteni 1 m'de ya da daha küçük tutarak hüzmeyi 2°'den dar yapın. Anten sabitken hüzmeyi daraltmanın tek yolu **frekansı yükseltmektir**.",
    t3: "Uzun menzilli arama radarlarının çalıştığı L bandına inin. Dalganın nasıl uzadığını, aynı antenin hüzmesinin nasıl yayıldığını izleyin.",
    t4: "Arama radarı da bulduğunu yerleştirebilmek ve uzağa ulaşabilmek için oldukça dar bir hüzmeye ihtiyaç duyar. L bandında kalın ve hüzmeyi 3°'nin altına indirin. Antenin ne kadar büyüdüğüne bakın: uzun menzilli arama radarları bu yüzden **büyüktür**.",
    where: [
      "**Uzun menzilli arama radarları** genellikle L ve S bandında çalışır: sinyal uzağa ulaşır, mevzide ya da gemide büyük antene yer vardır.",
      "**Atış kontrol radarları ve savaş uçağı radarları** genellikle X bandındadır; bu bantta bir metre dolayındaki anten bir iki derecelik hüzme verir.",
      "**Füze arayıcı başlıkları** Ku ve Ka bandına çıkar, çünkü antenin bir iki karış çapındaki buruna sığması gerekir.",
    ],
    inSoftware: [
      "RF, bir sonraki bölümde tanışacağınız darbe kayıtlarının her birinde bulunan bir alandır. Çoğunlukla MHz olarak tutulur; bir karşılaştırma yapmadan önce o arayüzün MHz mi, GHz mi, Hz mi kullandığına bakın.",
      "Tehdit kütüphaneleri ve filtreler frekans aralıklarına göre düzenlenir. Bir yayıcının ne olabileceğini daraltırken ilk bakılan anahtar çoğunlukla RF'dir.",
      "Alıcı her an spektrumun yalnızca bir bölümünü dinler. RF değeri dinlenen bandın tam kenarına düşen bir kayda şüpheyle bakmak gerekir.",
      "Bant harfleri ekran etiketlerinde ve raporlarda geçer. Kodda hangi düzenin (IEEE ya da NATO) kullanıldığını açıkça tutun; harfi tek başına bırakmayın.",
    ],
    keys: [
      "RF, sinyalin **taşıyıcı frekansıdır**. Frekans yükseldikçe dalga boyu kısalır: 3 GHz yaklaşık 10 cm, 10 GHz yaklaşık 3 cm.",
      "Dar hüzme daha uzağa ulaşır ve radara hedefin yerini söyler. Dinleyen taraf için ise radarın yalnızca hüzme üzerimizden geçerken duyulması demektir; bunun nasıl göründüğünü tarama dersi gösterir.",
      "Alt bantlar uzağa ulaşır ama büyük anten ister; üst bantlar küçük antenle dar hüzme verir ama daha çok soğurulur.",
      "Bu yüzden frekans tek başına radarın işi hakkında ipucu verir: arama altta, takip ve arayıcı başlık üstte.",
    ],
    f1: "dalga boyu:       λ = c / f      (c ≈ 300 000 km/s;  λ[cm] ≈ 30 / f[GHz])",
    f2: "hüzme genişliği:  θ ≈ 70 · λ / D  derece   (D: anten boyu, λ ile aynı birimde)",
    f3: "70 katsayısı pratik bir kuraldır; anten tasarımına göre yaklaşık 60 ile 75 arasında değişir.",
  },
});

/** IEEE radar bands with the matching NATO letters. */
const BANDS = [
  { name: "L", lo: 1, hi: 2, nato: "D" },
  { name: "S", lo: 2, hi: 4, nato: "E/F" },
  { name: "C", lo: 4, hi: 8, nato: "G/H" },
  { name: "X", lo: 8, hi: 12, nato: "I/J" },
  { name: "Ku", lo: 12, hi: 18, nato: "J" },
  { name: "K", lo: 18, hi: 27, nato: "J/K" },
  { name: "Ka", lo: 27, hi: 40, nato: "K" },
] as const;

const F_STEPS = 160;
const START = { s: 78, d: 1 };
const STRIP_CM = 30;

/** Slider position to frequency in GHz on a log scale from 1 to 40. */
const freqOf = (s: number) => Math.round(40 ** (s / F_STEPS) * 10) / 10;

function Body() {
  const m = useMessages(M);
  const clip = useId();
  const [s, setS] = useState(START.s);
  const [d, setD] = useState(START.d);

  const f = freqOf(s);
  const lambdaCm = 30 / f;
  const bw = (70 * lambdaCm) / (d * 100);
  const bandIdx = Math.max(
    0,
    BANDS.findIndex((b) => f < b.hi || b.name === "Ka"),
  );
  const band = BANDS[bandIdx];
  const bwText = bw >= 10 ? bw.toFixed(0) : bw.toFixed(1);
  // Width of the beam at 100 km, so the angle becomes a distance on the ground.
  const spotKm = 2 * 100 * Math.tan((Math.min(bw, 170) / 2) * (Math.PI / 180));
  const spotText = spotKm >= 10 ? spotKm.toFixed(0) : spotKm.toFixed(1);

  const controls = (
    <>
      <SliderField label={m.cF} value={s} onChange={setS} min={0} max={F_STEPS} display={`${f.toFixed(1)} GHz`} />
      <SliderField label={m.cD} value={d} onChange={setD} min={0.2} max={8} step={0.1} display={`${d.toFixed(1)} m`} />
    </>
  );

  return (
    <>
      <Section title={m.s1}>
        <P>{m.s1p0}</P>
        <P>{m.s1p1}</P>
        <P>{m.s1p2}</P>
      </Section>

      <Section title={m.s2}>
        <P>{m.s2p1}</P>
        <Defs
          items={[
            { term: m.bL, unit: "1-2 GHz", desc: m.bLD },
            { term: m.bS, unit: "2-4 GHz", desc: m.bSD },
            { term: m.bC, unit: "4-8 GHz", desc: m.bCD },
            { term: m.bX, unit: "8-12 GHz", desc: m.bXD },
            { term: m.bKu, unit: "12-40 GHz", desc: m.bKuD },
          ]}
        />
        <P>{m.s2p2}</P>
      </Section>

      <Section title={m.s3}>
        <P>{m.s3p0}</P>
        <P>{m.s3p1}</P>
        <P>{m.s3p2}</P>
      </Section>

      <Try
        lessonId={ID}
        title={m.tryTitle}
        intro={m.tryIntro}
        controls={controls}
        tasks={[
          { id: "wave3", text: m.t1, met: lambdaCm >= 2.8 && lambdaCm <= 3.2 },
          { id: "narrow", text: m.t2, met: d <= 1 && bw < 2 },
          { id: "lband", text: m.t3, met: f < 2 },
          { id: "bigdish", text: m.t4, met: f < 2 && bw < 3 },
        ]}
      >
        <Stage height={330} label={m.figure}>
          {(w) => {
            const padX = 20;
            const x0 = padX;
            const x1 = w - padX;
            const fx = (g: number) => x0 + (Math.log(g) / Math.log(40)) * (x1 - x0);
            const rulerY = 34;
            // Wave strip: 30 cm of space, so 1 GHz shows one cycle and 40 GHz forty.
            const waveY = 112;
            const waveA = 20;
            const cmPx = (x1 - x0) / STRIP_CM;
            const pts: string[] = [];
            for (let x = 0; x <= x1 - x0; x += 0.5) pts.push(`${(x0 + x).toFixed(1)},${(waveY - waveA * Math.sin((2 * Math.PI * x) / (lambdaCm * cmPx))).toFixed(1)}`);
            const lamPx = lambdaCm * cmPx;
            // Beam fan from the antenna, drawn at its true angle and clipped to its own band of the stage.
            const fanTop = 196;
            const fanBot = 322;
            const fanY = (fanTop + fanBot) / 2;
            const ax = padX + 16;
            const antH = Math.max(6, Math.min(110, d * 13.5));
            const len = x1 - ax;
            const half = Math.tan((Math.min(bw, 120) / 2) * (Math.PI / 180)) * len;
            return (
              <>
                {BANDS.map((b, i) => {
                  const on = i === bandIdx;
                  return (
                    <g key={b.name}>
                      <rect x={fx(b.lo)} y={rulerY - 18} width={fx(b.hi) - fx(b.lo)} height={18} fill={on ? INK.accent : "none"} fillOpacity={0.16} stroke={INK.frame} />
                      <text x={(fx(b.lo) + fx(b.hi)) / 2} y={rulerY - 5} textAnchor="middle" fill={on ? INK.accent : INK.ink} fontWeight={on ? 700 : 400}>
                        {b.name}
                      </text>
                      <line x1={fx(b.lo)} x2={fx(b.lo)} y1={rulerY} y2={rulerY + 4} stroke={INK.frame} />
                      <text x={fx(b.lo)} y={rulerY + 16} textAnchor={i === 0 ? "start" : "middle"} fill={INK.tick}>
                        {i === 0 ? "1 GHz" : b.lo}
                      </text>
                    </g>
                  );
                })}
                <text x={x1} y={rulerY + 16} textAnchor="end" fill={INK.tick}>
                  40
                </text>
                <path d={`M${fx(f) - 5} ${rulerY - 26} h10 l-5 7 z`} fill={INK.accent} />

                <text x={padX} y={78} fill={INK.muted}>
                  {m.wave}
                </text>
                <line x1={x0} x2={x1} y1={waveY} y2={waveY} stroke={INK.grid} />
                <polyline points={pts.join(" ")} fill="none" stroke={INK.ink} strokeWidth={1.5} />
                <path d={`M${x0} ${waveY + waveA + 6} v5 h${lamPx} v-5`} fill="none" stroke={INK.accent} strokeWidth={1.5} />
                <text x={x1} y={78} textAnchor="end" fill={INK.accent} fontWeight={600}>
                  λ = {lambdaCm.toFixed(1)} cm
                </text>
                <line x1={x0} x2={x1} y1={waveY + waveA + 24} y2={waveY + waveA + 24} stroke={INK.frame} />
                {[0, 10, 20, 30].map((c) => (
                  <g key={c}>
                    <line x1={x0 + c * cmPx} x2={x0 + c * cmPx} y1={waveY + waveA + 24} y2={waveY + waveA + 28} stroke={INK.frame} />
                    <text x={x0 + c * cmPx} y={waveY + waveA + 40} textAnchor={c === 0 ? "start" : c === 30 ? "end" : "middle"} fill={INK.tick}>
                      {c === 30 ? "30 cm" : c}
                    </text>
                  </g>
                ))}

                <line x1={padX} x2={x1} y1={180} y2={180} stroke={INK.grid} />
                <clipPath id={clip}>
                  <rect x={0} y={fanTop} width={w} height={fanBot - fanTop} />
                </clipPath>
                <g clipPath={`url(#${clip})`}>
                  <path d={`M${ax} ${fanY} L${x1} ${fanY - half} L${x1} ${fanY + half} Z`} fill={INK.accent} fillOpacity={0.16} stroke={INK.accent} strokeWidth={1.5} />
                  <line x1={ax} x2={x1} y1={fanY} y2={fanY} stroke={INK.frame} strokeDasharray="4 4" />
                  <rect x={ax - 4} y={fanY - antH / 2} width={4} height={antH} fill={INK.ink} />
                </g>
                <text x={x1} y={194} textAnchor="end" fill={INK.accent} fontWeight={600}>
                  {m.bw(bwText)}
                </text>
                <text x={padX} y={194} fill={INK.muted}>
                  {m.beam}, {m.antenna(d.toFixed(1))}
                </text>
              </>
            );
          }}
        </Stage>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rBand, v: band.name },
              { k: m.rNato, v: band.nato },
              { k: m.rLambda, v: `${lambdaCm.toFixed(1)} cm` },
              { k: m.rBw, v: `${bwText}°` },
              { k: m.rSpot, v: `${spotText} km` },
              { k: m.rUse, v: m.uses[bandIdx] },
            ]}
          />
        </div>
      </Try>

      <Usage where={m.where} inSoftware={m.inSoftware} />
      <KeyPoints points={m.keys} />
      <Formula>
        <p className="whitespace-pre-wrap">{m.f1}</p>
        <p className="whitespace-pre-wrap">{m.f2}</p>
        <p>{m.f3}</p>
      </Formula>
    </>
  );
}

export const lesson: LessonDef = {
  id: ID,
  module: "signal",
  minutes: 7,
  title: { en: "Frequency, wavelength and bands", tr: "Frekans, dalga boyu ve bantlar" },
  summary: {
    en: "What RF means, how frequency and wavelength are tied, and why radars sit in particular bands.",
    tr: "RF ne demek, frekans ile dalga boyu nasıl bağlıdır, radarlar neden belirli bantlarda çalışır.",
  },
  taskIds: ["wave3", "narrow", "lband", "bigdish"],
  quiz: [
    {
      id: "rf.q1",
      correct: 1,
      text: {
        en: {
          question: "Two radars need the same narrow beam. One works at 3 GHz, the other at 10 GHz. What can you say about their antennas?",
          options: [
            "They can be the same size; beamwidth does not depend on frequency",
            "The 3 GHz radar needs an antenna roughly three times larger",
            "The 10 GHz radar needs an antenna roughly three times larger",
            "The 3 GHz radar needs a smaller antenna because its wave is longer",
          ],
          explanation: "Beamwidth depends on how many wavelengths fit across the antenna. At 3 GHz the wave is about 10 cm, at 10 GHz about 3 cm, so the lower frequency needs about three times the antenna for the same beam.",
        },
        tr: {
          question: "İki radarın aynı dar hüzmeye ihtiyacı var. Biri 3 GHz'te, öteki 10 GHz'te çalışıyor. Antenleri için ne söylenebilir?",
          options: [
            "Aynı boyda olabilirler; hüzme genişliği frekansa bağlı değildir",
            "3 GHz'te çalışan radarın anteni kabaca üç kat büyük olmalıdır",
            "10 GHz'te çalışan radarın anteni kabaca üç kat büyük olmalıdır",
            "3 GHz'te çalışan radara, dalgası uzun olduğu için daha küçük anten yeter",
          ],
          explanation: "Hüzme genişliği, anten boyunca kaç dalga boyu sığdığına bağlıdır. Dalga 3 GHz'te yaklaşık 10 cm, 10 GHz'te yaklaşık 3 cm uzunluğundadır; aynı hüzme için düşük frekansta yaklaşık üç kat büyük anten gerekir.",
        },
      },
    },
    {
      id: "rf.q2",
      correct: 3,
      text: {
        en: {
          question: "A record shows a signal at 1300 MHz. With nothing else known, which guess is the most reasonable?",
          options: ["A missile seeker", "A fighter's fire-control radar", "A ship's navigation radar", "A long-range search radar"],
          explanation: "1300 MHz is L band. Its long wave needs a large antenna, which seekers and fighters cannot carry, and it is absorbed little, which suits long range. Frequency alone is only a hint, but it points to long-range search.",
        },
        tr: {
          question: "Bir kayıtta 1300 MHz'te bir sinyal görünüyor. Başka hiçbir bilgi yokken en makul tahmin hangisidir?",
          options: ["Füze arayıcı başlığı", "Savaş uçağının atış kontrol radarı", "Geminin seyir radarı", "Uzun menzilli arama radarı"],
          explanation: "1300 MHz L bandındadır. Bu banttaki uzun dalga, arayıcı başlığın ya da savaş uçağının taşıyamayacağı büyüklükte anten ister; az soğurulduğu için de uzun menzile uygundur. Frekans tek başına yalnızca ipucudur, ama burada uzun menzilli aramayı gösterir.",
        },
      },
    },
  ],
  glossary: ["es", "frequency-agility"],
  pages: ["/analyze/signal"],
  Body,
};

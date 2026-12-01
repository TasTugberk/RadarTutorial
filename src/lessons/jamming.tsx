"use client";
import { useId, useState } from "react";
import { Defs, Formula, INK, KeyPoints, P, Plot, Readouts, Section, Segmented, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "jamming";

const M = messages({
  en: {
    s1: "Burying the echo in noise",
    s1p0: "So far we have listened. Electronic warfare has another half: **electronic attack (EA)**, which interferes with a radar so that it cannot do its job. This lesson and the next show two ways to do it. Both depend on the listening you have learned: a jammer can only aim at a radar whose frequency, PRI and mode it has heard first.",
    s1p1: "A radar tries to pick a very weak echo out of its own receiver noise. **Noise jamming** is electronic attack (EA) in its plainest form: the jammer radiates noise on the radar's frequency, the noise level in the receiver rises, and the echo ends up underneath it. The radar is not damaged; it simply cannot see.",
    s1p2: "One number decides the outcome: the **jamming-to-signal ratio (J/S)**, the jamming power reaching the receiver compared with the echo power. Above 0 dB the jamming is stronger than the echo and the target is hidden; below it the echo is ahead. In a real radar the limit is not exactly 0 dB, but the logic is the same.",
    s2: "Distance decides the contest",
    s2p1: "Recall the decibel lesson: a signal that travels one way drops 6 dB when the distance doubles, and an echo that goes out and back drops 12 dB. The jammer's signal reaches the radar one way, while the echo covers the path twice. So far away the jammer wins easily: a few watts of jamming can cover the echo of a radar that transmits hundreds of kilowatts.",
    s2p2: "As the target closes in, both grow, but the echo grows twice as fast. At some range the echo overtakes the jamming and the radar sees the target again. That range is the **burn-through range**. A jammed target does not stay hidden for ever; the question is how late the radar sees it.",
    s2p3: "This also explains a surprise you will meet in the figure. Each time the target halves its range, the echo gains 12 dB but the jamming only 6 dB, so the echo catches up by 6 dB per halving. If the jammer adds 10 dB, the target has to come in until the echo has caught up those extra 10 dB. That takes a range only about **three times shorter** (the square root of 10), not ten times.",
    s3: "Where the jammer is and what it radiates",
    dSpj: "Self-protection jammer",
    dSpjD: "The jammer is on the target itself. The radar is looking at the target, so the jamming enters through the **main beam** and little power is enough. It grows as the target closes in.",
    dSoj: "Stand-off jammer",
    dSojD: "A separate platform screens others from outside the threat's reach. When the radar is not looking at it, the jamming enters through the **side lobes**, so far more power is needed. Recall the scan lesson: side lobes are 20 to 40 dB weaker than the main beam, so the jammer must make up that whole gap. Its level does not depend on the target's range.",
    dSpot: "Spot jamming",
    dSpotD: "All the power is put into the radar's narrow band. Effective, but the jammer must know the radar's frequency.",
    dBarrage: "Barrage jamming",
    dBarrageD: "The power is spread over a wide band, so only a small share falls in the radar's band. A frequency-agile radar forces the jammer into this.",
    s3p1: "On the radar side this shows as a **jamming strobe** along the jammer's bearing on the display, a rising noise floor and missing detections. The jammer also gives itself away: it is a strong, continuous transmission, so ES receivers and the radar itself can measure its bearing easily. They cannot measure its range.",
    tryTitle: "the contest between echo and jamming",
    tryIntro: "The plot shows the power arriving at the radar receiver against the target's range. Both axes are logarithmic, so the curves look like straight lines and the echo's slope is twice that of the jamming. The numbers are illustrative. In the figure the target counts as visible when the echo exceeds jamming and receiver noise together. Two names on the sliders: **ERP** (effective radiated power) is the jammer's power including the boost from its antenna, counted only inside the radar's frequency band. **RCS** (radar cross section) is how large the target looks to a radar: a bigger value returns a stronger echo.",
    sketch: "Sketch of the geometry: radar on the left, target at its range, jammer either on the target or standing off",
    figure: "Power at the radar receiver against target range: echo line, jamming line, receiver noise and the burn-through range",
    radar: "radar",
    target: "target",
    jamOn: "jammer on the target",
    jamOff: "jammer, 150 km, via side lobe",
    xLabel: "Target range (km)",
    yLabel: "Power at receiver (dBm)",
    echo: "echo",
    jam: "jamming",
    noise: "receiver noise",
    bt: "burn-through",
    seen: "visible",
    hidden: "hidden",
    cGeom: "Jammer geometry",
    gSpj: "Self-protection",
    gSoj: "Stand-off",
    cRange: "Target range",
    cErp: "Jammer power (ERP in the radar's band)",
    cRcs: "Target size (RCS)",
    rJs: "J/S at the target's range",
    rBt: "Burn-through range",
    rState: "State",
    stSeen: "target visible",
    stHidden: "target hidden",
    none: "none (jamming below noise)",
    t1: "Bring the target in until the radar sees it through the jamming. Notice where the echo line crosses the jamming line: that is the **burn-through range**.",
    t2: "With the self-protection jammer, raise the jammer power by 10 dB (from 20 dBm to 30 dBm). The power went up ten times, yet the burn-through range fell to **about a third**, not a tenth.",
    t3: "Switch to the stand-off jammer and change the target's range. The jamming line is now flat: its level depends on the jammer's distance, not the target's.",
    t4: "Raise the stand-off jammer's power until the burn-through range is back under 50 km. See the price of entering through the side lobes: about **40 dB** more power than self-protection needed.",
    where: [
      "**Self-protection jammers** on combat aircraft and ships delay the moment a threat radar can lock on.",
      "**Stand-off and escort jammers**, usually dedicated EA aircraft, screen a whole strike package from search radars.",
      "On the radar side, **electronic protection (EP)** such as low side lobes, frequency agility and side-lobe cancellation exists to push the burn-through range outwards.",
    ],
    inSoftware: [
      "Under jamming, missing detections and tracks falling into coasting are expected behaviour, not a software fault. Judge them together with the bearing and the time.",
      "In radar data a jamming strobe is a report with a bearing and no range. Leave room in your data model for \"no range\".",
      "On the ES side a noise jammer is not a pulse train but a continuous, wideband transmission. It may produce no PDWs at all, and it tends to raise the receiver's threshold so that pulses of other emitters are missed.",
      "In power budgets keep one-way and two-way loss apart: when the range grows tenfold, jamming falls 20 dB and the echo 40 dB.",
    ],
    keys: [
      "Noise jamming does not break the radar; it buries the echo in noise. The number that decides is **J/S**.",
      "Jamming travels one way, the echo two ways. So the jammer wins far out and loses close in; the boundary is the **burn-through range**.",
      "A noise jammer cannot hide itself: its bearing shows on the display as a strobe.",
    ],
    formula: [
      "Echo: S = Pt·G²·λ²·σ / ((4π)³·R⁴)",
      "Self-protection: J = ERPj·G·λ² / ((4π)²·R²), so J/S = 4π·ERPj·R² / (Pt·G·σ)",
      "Burn-through (J/S = 1): R = √(Pt·G·σ / (4π·ERPj)). Ten times the jammer power divides R by √10 ≈ 3.2",
      "Stand-off: J = ERPj·Gsidelobe·λ² / ((4π)²·Rj²), independent of R, so burn-through R ∝ (1/J)^(1/4)",
      "ERPj is the jammer power that falls inside the radar's bandwidth. Processing gain and the detection margin are left out.",
    ],
  },
  tr: {
    s1: "Yankıyı gürültüye gömmek",
    s1p0: "Buraya kadar hep dinleyen taraftaydık. Elektronik harbin öbür yarısı **elektronik taarruzdur (ET)**: radarın işini yapamaması için ona müdahale etmek. Bu ders ve sonraki ders bunun iki yolunu gösterir. İkisi de öğrendiğiniz dinlemeye dayanır: karıştırıcı ancak frekansını, PRI'ını ve modunu önceden duyduğu radarı hedef alabilir.",
    s1p1: "Radar, hedeften dönen çok zayıf bir yankıyı kendi alıcı gürültüsünün içinden seçmeye çalışır. **Gürültü karıştırması**, elektronik taarruzun (ET) en yalın biçimidir: karıştırıcı radarın frekansında gürültü yayar, alıcıdaki gürültü seviyesi yükselir ve yankı bunun altında kalır. Radar bozulmaz, yalnızca göremez olur.",
    s1p2: "Sonucu tek bir sayı belirler: **karıştırma/sinyal oranı (J/S)**, yani alıcıya ulaşan karıştırma gücünün yankı gücüne oranı. J/S 0 dB'nin üzerindeyse karıştırma yankıdan güçlüdür ve hedef gizlenir; altındaysa yankı öndedir. Gerçek radarlarda sınır tam 0 dB değildir, ama mantık aynıdır.",
    s2: "Yarışı uzaklık belirler",
    s2p1: "Desibel dersinden hatırlayın: tek yön giden sinyal, uzaklık iki katına çıktığında 6 dB düşer; gidip dönen yankı ise 12 dB düşer. Karıştırıcının sinyali radara tek yönde ulaşır, yankı aynı yolu iki kez aşar. Bu yüzden uzakta karıştırıcı kolayca kazanır: birkaç watt'lık karıştırma, yüzlerce kilowatt güçle yayın yapan radarın yankısını örtebilir.",
    s2p2: "Hedef yaklaştıkça ikisi de güçlenir, ama yankı iki kat hızlı büyür. Belli bir menzilde yankı karıştırmayı geçer ve radar hedefi yeniden görür. Bu menzile **burn-through menzili** denir. Karıştırılan hedef sonsuza dek gizli kalmaz; asıl soru radarın onu ne kadar geç göreceğidir.",
    s2p3: "Şekilde karşılaşacağınız şaşırtıcı sonucun nedeni de budur. Hedef menzilini her yarıya indirdiğinde yankı 12 dB, karıştırma ise yalnızca 6 dB kazanır; yani yankı her yarılanmada 6 dB açık kapatır. Karıştırıcı gücüne 10 dB eklerse, hedefin yankı bu 10 dB'yi de kapatana kadar yaklaşması gerekir. Bunun için menzilin on kat değil, yalnızca **yaklaşık üç kat** (10'un karekökü) kısalması yeter.",
    s3: "Karıştırıcı nerede durur, ne yayar",
    dSpj: "Öz koruma karıştırıcısı",
    dSpjD: "Karıştırıcı hedefin kendi üzerindedir. Radar hedefe baktığı için karıştırma **ana hüzmeden** girer, az güç yeter. Hedef yaklaştıkça karıştırma da güçlenir.",
    dSoj: "Uzak mesafe karıştırıcısı",
    dSojD: "Ayrı bir platform, tehdidin erişemeyeceği uzaklıktan başkalarını perdeler. Radar ona bakmadığı sırada karıştırma **yan loblardan** girer; bu yüzden çok daha fazla güç gerekir. Tarama dersini hatırlayın: yan loblar ana hüzmeden 20 ila 40 dB zayıftır, karıştırıcının bu farkın tamamını güçle kapatması gerekir. Seviyesi hedefin menziline bağlı değildir.",
    dSpot: "Nokta karıştırması",
    dSpotD: "Bütün güç radarın dar bandına toplanır. Etkilidir, ama radarın frekansını bilmek gerekir.",
    dBarrage: "Baraj karıştırması",
    dBarrageD: "Güç geniş bir banda yayılır; radarın bandına bunun küçük bir payı düşer. Frekans çevik radar karıştırıcıyı buna zorlar.",
    s3p1: "Radar tarafında görünen şudur: ekranda karıştırıcının kerterizi boyunca uzanan bir **karıştırma strobu**, yükselen gürültü tabanı ve eksilen tespitler. Karıştırıcı kendini de ele verir: güçlü ve sürekli bir yayın olduğundan hem ED alıcıları hem radarın kendisi kerterizini kolayca ölçer. Menzilini ise ölçemez.",
    tryTitle: "yankı ile karıştırmanın yarışı",
    tryIntro: "Grafik, radar alıcısına ulaşan gücü hedefin menziline göre gösterir. İki eksen de logaritmiktir; bu yüzden eğriler doğru gibi görünür ve yankının eğimi karıştırmanınkinin iki katıdır. Rakamlar temsilidir. Şekilde yankı, karıştırma ile alıcı gürültüsünün toplamını geçtiğinde hedef görünür sayılır. Kaydırıcılardaki iki kısaltma: **ERP** (etkin yayılan güç), karıştırıcının anteninin kazancı da katılmış gücüdür ve yalnızca radarın frekans bandına düşen kısmı sayılır. **RKA** (radar kesit alanı), hedefin radara ne kadar büyük göründüğüdür: değer büyüdükçe yankı güçlenir.",
    sketch: "Geometri çizimi: solda radar, menzilinde hedef, karıştırıcı ya hedefin üzerinde ya da uzakta",
    figure: "Hedef menziline göre radar alıcısındaki güç: yankı doğrusu, karıştırma doğrusu, alıcı gürültüsü ve burn-through menzili",
    radar: "radar",
    target: "hedef",
    jamOn: "karıştırıcı hedefin üzerinde",
    jamOff: "karıştırıcı, 150 km, yan lobdan",
    xLabel: "Hedef menzili (km)",
    yLabel: "Alıcıdaki güç (dBm)",
    echo: "yankı",
    jam: "karıştırma",
    noise: "alıcı gürültüsü",
    bt: "burn-through",
    seen: "görünür",
    hidden: "gizli",
    cGeom: "Karıştırıcı geometrisi",
    gSpj: "Öz koruma",
    gSoj: "Uzak mesafe",
    cRange: "Hedef menzili",
    cErp: "Karıştırıcı gücü (radar bandındaki ERP)",
    cRcs: "Hedefin büyüklüğü (RKA)",
    rJs: "Hedef menzilinde J/S",
    rBt: "Burn-through menzili",
    rState: "Durum",
    stSeen: "hedef görünüyor",
    stHidden: "hedef gizli",
    none: "yok (karıştırma gürültünün altında)",
    t1: "Hedefi, radar onu karıştırmanın içinden görene kadar yaklaştırın. Yankı doğrusunun karıştırma doğrusunu kestiği yere dikkat edin: **burn-through menzili** orasıdır.",
    t2: "Öz koruma karıştırıcısında gücü 10 dB artırın (20 dBm'den 30 dBm'ye). Güç on katına çıktı, ama burn-through menzili onda birine değil, **yaklaşık üçte birine** indi.",
    t3: "Uzak mesafe karıştırıcısına geçin ve hedefin menzilini değiştirin. Karıştırma çizgisi artık yataydır: seviyesi hedefin değil, karıştırıcının uzaklığına bağlıdır.",
    t4: "Uzak mesafe karıştırıcısının gücünü, burn-through menzili yeniden 50 km'nin altına inene kadar artırın. Yan loblardan girmenin bedelini görün: öz korumada yeten güce göre yaklaşık **40 dB** fazlası gerekir.",
    where: [
      "Savaş uçaklarındaki ve gemilerdeki **öz koruma karıştırıcıları**, tehdit radarının kilitlenebileceği anı geciktirir.",
      "**Uzak mesafe ve refakat karıştırıcıları**, çoğunlukla bu iş için ayrılmış ET uçakları, bütün bir taarruz grubunu arama radarlarından perdeler.",
      "Radar tarafındaki **elektronik koruma (EK)** önlemleri, yani düşük yan lob, frekans çevikliği ve yan lob bastırma, burn-through menzilini dışarı itmek için vardır.",
    ],
    inSoftware: [
      "Karıştırma altında tespitlerin eksilmesi ve izlerin kör takibe düşmesi yazılım hatası değil, beklenen davranıştır. Bu olayları kerteriz ve zamanla birlikte değerlendirin.",
      "Radar verisinde karıştırma strobu, kerterizi olan ama menzili olmayan bir bildirimdir. Veri modelinizde \"menzil yok\" durumuna yer açın.",
      "ED tarafında gürültü karıştırıcısı bir darbe katarı değil, sürekli ve geniş bantlı bir yayındır. Hiç DTK üretmeyebilir; üstelik çoğu zaman alıcının eşiğini yükseltir ve başka yayıcıların darbeleri kaçar.",
      "Güç bütçesi hesaplarında tek yön kaybı ile gidiş-dönüş kaybını ayrı tutun: menzil on katına çıktığında karıştırma 20 dB, yankı 40 dB düşer.",
    ],
    keys: [
      "Gürültü karıştırması radarı bozmaz; yankıyı gürültüye gömer. Sonucu belirleyen sayı **J/S**'dir.",
      "Karıştırma tek yön, yankı gidiş-dönüş yol alır. Bu yüzden karıştırıcı uzakta kazanır, yakında kaybeder; sınır **burn-through menzili**dir.",
      "Gürültü karıştırıcısı kendini gizleyemez: kerterizi ekranda strob olarak görünür.",
    ],
    formula: [
      "Yankı: S = Pt·G²·λ²·σ / ((4π)³·R⁴)",
      "Öz koruma: J = ERPj·G·λ² / ((4π)²·R²), buradan J/S = 4π·ERPj·R² / (Pt·G·σ)",
      "Burn-through (J/S = 1): R = √(Pt·G·σ / (4π·ERPj)). Karıştırıcı gücü 10 katına çıkınca R, √10 ≈ 3,2'ye bölünür",
      "Uzak mesafe: J = ERPj·Gyanlob·λ² / ((4π)²·Rj²), R'den bağımsız; burn-through R ∝ (1/J)^(1/4)",
      "ERPj, karıştırıcı gücünün radar bant genişliğine düşen kısmıdır. İşleme kazancı ve tespit payı hesaba katılmamıştır.",
    ],
  },
});

type Geom = "spj" | "soj";

// Illustrative radar: 100 kW peak, 35 dB antenna gain, 3 GHz, 1 MHz receiver.
const PT_DBM = 80;
const G_DB = 35;
const LAMBDA_DB = -20; // 20·log10(0.1 m)
const NOISE_DBM = -110;
const SIDELOBE_DB = -30;
const SOJ_KM = 150;
const R_MIN = 3;
const R_MAX = 300;
const START = { u: 218, erp: 20, rcs: 10 };

const log10 = Math.log10;
const fromDb = (db: number) => 10 ** (db / 10);
const toDb = (x: number) => 10 * log10(x);

/** Echo power at the receiver: two-way path, falls 40 dB per decade of range. */
function echoDbm(rKm: number, rcsDbsm: number): number {
  return PT_DBM + 2 * G_DB + LAMBDA_DB + rcsDbsm - 30 * log10(4 * Math.PI) - 40 * log10(rKm * 1000);
}

/** Jamming power at the receiver: one-way path through the main beam or a side lobe. */
function jamDbm(geom: Geom, rKm: number, erpDbm: number): number {
  const oneWay = (km: number) => LAMBDA_DB - 20 * log10(4 * Math.PI) - 20 * log10(km * 1000);
  return geom === "spj" ? erpDbm + G_DB + oneWay(rKm) : erpDbm + G_DB + SIDELOBE_DB + oneWay(SOJ_KM);
}

/** Echo minus jamming and noise together, in dB. Falls steadily with range. */
function margin(geom: Geom, rKm: number, erp: number, rcs: number): number {
  return echoDbm(rKm, rcs) - toDb(fromDb(jamDbm(geom, rKm, erp)) + fromDb(NOISE_DBM));
}

function burnThroughKm(geom: Geom, erp: number, rcs: number): number {
  let lo = 0.01;
  let hi = 2000;
  for (let i = 0; i < 50; i++) {
    const mid = Math.sqrt(lo * hi);
    if (margin(geom, mid, erp, rcs) > 0) lo = mid;
    else hi = mid;
  }
  return lo;
}

const km = (r: number) => (r < 10 ? r.toFixed(1) : r.toFixed(0));

function Body() {
  const m = useMessages(M);
  const clip = useId();
  const [geom, setGeom] = useState<Geom>("spj");
  const [u, setU] = useState(START.u);
  const [erp, setErp] = useState(START.erp);
  const [rcs, setRcs] = useState(START.rcs);
  const [uAtSoj, setUAtSoj] = useState<number | null>(null);

  const range = 10 ** (u / 100);
  const s = echoDbm(range, rcs);
  const j = jamDbm(geom, range, erp);
  const js = j - s;
  const visible = margin(geom, range, erp, rcs) > 0;
  const bt = burnThroughKm(geom, erp, rcs);
  const jamMatters = jamDbm(geom, bt, erp) > NOISE_DBM;

  const controls = (
    <>
      <Segmented<Geom>
        label={m.cGeom}
        value={geom}
        onChange={(v) => {
          setGeom(v);
          setUAtSoj(v === "soj" ? u : null);
        }}
        options={[
          { value: "spj", label: m.gSpj },
          { value: "soj", label: m.gSoj },
        ]}
      />
      <SliderField label={m.cRange} value={u} onChange={setU} min={70} max={245} display={`${km(range)} km`} />
      <SliderField label={m.cErp} value={erp} onChange={setErp} min={10} max={70} display={`${erp} dBm`} />
      <SliderField label={m.cRcs} value={rcs} onChange={setRcs} min={0} max={20} display={`${fromDb(rcs).toFixed(rcs < 10 ? 1 : 0)} m²`} />
    </>
  );

  const xDomain: [number, number] = [log10(R_MIN), log10(R_MAX)];

  return (
    <>
      <Section title={m.s1}>
        <P>{m.s1p0}</P>
        <P>{m.s1p1}</P>
        <P>{m.s1p2}</P>
      </Section>

      <Section title={m.s2}>
        <P>{m.s2p1}</P>
        <P>{m.s2p2}</P>
        <P>{m.s2p3}</P>
      </Section>

      <Section title={m.s3}>
        <Defs
          items={[
            { term: m.dSpj, unit: "SPJ", desc: m.dSpjD },
            { term: m.dSoj, unit: "SOJ", desc: m.dSojD },
            { term: m.dSpot, desc: m.dSpotD },
            { term: m.dBarrage, desc: m.dBarrageD },
          ]}
        />
        <P>{m.s3p1}</P>
      </Section>

      <Try
        lessonId={ID}
        title={m.tryTitle}
        intro={m.tryIntro}
        controls={controls}
        tasks={[
          { id: "burn", text: m.t1, met: geom === "spj" && visible },
          { id: "power", text: m.t2, met: geom === "spj" && erp >= 30 },
          { id: "standoff", text: m.t3, met: geom === "soj" && uAtSoj !== null && u !== uAtSoj },
          { id: "sidelobe", text: m.t4, met: geom === "soj" && jamMatters && bt < 50 },
        ]}
      >
        <Stage height={62} label={m.sketch} className="mb-1">
          {(w) => {
            // Same horizontal scale as the plot below, so the target sits above its marker.
            const left = 58;
            const iw = w - left - 14;
            const sx = (r: number) => left + ((log10(r) - xDomain[0]) / (xDomain[1] - xDomain[0])) * iw;
            const tx = sx(range);
            const y = 42;
            const jx = sx(SOJ_KM);
            const flip = tx > left + iw * 0.55;
            return (
              <>
                <path d={`M14 ${y + 7} l8 -14 l8 14 z`} fill="none" stroke={INK.ink} strokeWidth={1.5} />
                <text x={34} y={y - 10} fill={INK.muted}>
                  {m.radar}
                </text>
                <line x1={30} x2={tx - 8} y1={y} y2={y} stroke={INK.frame} strokeDasharray="2 3" />
                <path d={`M${tx} ${y - 7} l7 7 l-7 7 l-7 -7 z`} fill={INK.paper} stroke={INK.ink} strokeWidth={1.5} />
                {geom === "spj" ? (
                  <>
                    <rect x={tx - 3} y={y - 3} width={6} height={6} fill={INK.accent} />
                    <text x={flip ? tx - 12 : tx + 12} y={y - 12} textAnchor={flip ? "end" : "start"} fill={INK.accent} fontWeight={600}>
                      {m.jamOn}
                    </text>
                  </>
                ) : (
                  <>
                    <text x={flip ? tx - 12 : tx + 12} y={y + 4} textAnchor={flip ? "end" : "start"} fill={INK.ink}>
                      {m.target}
                    </text>
                    <line x1={28} y1={y - 5} x2={jx - 6} y2={15} stroke={INK.accent} strokeDasharray="6 3" />
                    <rect x={jx - 5} y={8} width={10} height={10} fill={INK.accent} />
                    <text x={jx - 12} y={12} textAnchor="end" fill={INK.accent} fontWeight={600}>
                      {m.jamOff}
                    </text>
                  </>
                )}
              </>
            );
          }}
        </Stage>
        <Plot
          height={280}
          label={m.figure}
          x={xDomain}
          y={[-130, -20]}
          xLabel={m.xLabel}
          yLabel={m.yLabel}
          xTicks={[3, 10, 30, 100, 300].map(log10)}
          yTicks={[-120, -100, -80, -60, -40, -20]}
          formatX={(v) => String(Math.round(10 ** v))}
        >
          {({ sx, sy, left, top, iw, ih }) => {
            const X = (r: number) => sx(log10(r));
            const line = (f: (r: number) => number) => `M${X(R_MIN)} ${sy(f(R_MIN))} L${X(R_MAX)} ${sy(f(R_MAX))}`;
            const tx = X(range);
            const btIn = bt > R_MIN && bt < R_MAX;
            const bx = X(bt);
            const btFlip = bx > left + iw - 130;
            const nearLeft = tx < left + 84;
            return (
              <>
                <clipPath id={clip}>
                  <rect x={left} y={top} width={iw} height={ih} />
                </clipPath>
                <g clipPath={`url(#${clip})`}>
                  <line x1={left} x2={left + iw} y1={sy(NOISE_DBM)} y2={sy(NOISE_DBM)} stroke={INK.muted} strokeDasharray="1 4" strokeWidth={1.5} />
                  <path d={line((r) => echoDbm(r, rcs))} stroke={INK.ink} strokeWidth={2} fill="none" />
                  <path d={line((r) => jamDbm(geom, r, erp))} stroke={INK.accent} strokeWidth={2} strokeDasharray="7 4" fill="none" />
                  {btIn && <line x1={bx} x2={bx} y1={top} y2={top + ih} stroke={INK.ink} strokeDasharray="2 3" />}
                  <line x1={tx} x2={tx} y1={sy(s)} y2={sy(j)} stroke={INK.tick} />
                </g>
                <text x={left + iw - 6} y={sy(NOISE_DBM) + 14} textAnchor="end" fill={INK.muted}>
                  {m.noise}
                </text>
                <text x={X(4.2) + 8} y={Math.max(top + 12, sy(echoDbm(4.2, rcs)) + 4)} fill={INK.ink} fontWeight={600}>
                  {m.echo}
                </text>
                <text x={left + 6} y={Math.min(top + ih - 6, Math.max(top + 12, sy(jamDbm(geom, R_MIN, erp)) + 16))} fill={INK.accent} fontWeight={600}>
                  {m.jam}
                </text>
                {btIn && (
                  <>
                    <text x={bx - 6} y={top + 14} textAnchor="end" fill={INK.ink}>
                      ← {m.seen}
                    </text>
                    <text x={bx + 6} y={top + 14} fill={INK.ink}>
                      {m.hidden} →
                    </text>
                    {jamMatters && (
                      <text x={btFlip ? bx - 6 : bx + 6} y={top + 30} textAnchor={btFlip ? "end" : "start"} fill={INK.ink} fontWeight={600}>
                        {m.bt} {km(bt)} km
                      </text>
                    )}
                  </>
                )}
                <circle cx={tx} cy={Math.max(top, sy(s))} r={5} fill={INK.paper} stroke={INK.ink} strokeWidth={2} />
                <rect x={tx - 4.5} y={Math.min(top + ih, Math.max(top, sy(j))) - 4.5} width={9} height={9} fill={INK.accent} />
                <text x={nearLeft ? tx + 10 : tx - 9} y={nearLeft ? Math.max(top + 12, Math.min(sy(s), sy(j)) - 9) : Math.min(top + ih - 5, Math.max(sy(s), sy(j)) + 17)} textAnchor={nearLeft ? "start" : "end"} fill={INK.ink}>
                  J/S {js > 0 ? "+" : ""}
                  {js.toFixed(0)} dB
                </text>
              </>
            );
          }}
        </Plot>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rJs, v: `${js > 0 ? "+" : ""}${js.toFixed(1)} dB` },
              { k: m.rBt, v: jamMatters ? `${km(bt)} km` : m.none },
              { k: m.rState, v: visible ? m.stSeen : m.stHidden, tone: visible ? "ok" : "warn" },
            ]}
          />
        </div>
      </Try>

      <Usage where={m.where} inSoftware={m.inSoftware} />
      <KeyPoints points={m.keys} />
      <Formula>
        {m.formula.map((f) => (
          <p key={f}>{f}</p>
        ))}
      </Formula>
    </>
  );
}

export const lesson: LessonDef = {
  id: ID,
  module: "attack",
  minutes: 8,
  title: { en: "Noise jamming and burn-through", tr: "Gürültü karıştırması ve burn-through menzili" },
  summary: {
    en: "The contest between jamming and echo, and the range at which the radar sees through.",
    tr: "Karıştırma ile yankının yarışı ve radarın karıştırmanın içinden görmeye başladığı menzil.",
  },
  taskIds: ["burn", "power", "standoff", "sidelobe"],
  quiz: [
    {
      id: "jamming.q1",
      correct: 0,
      text: {
        en: {
          question: "An aircraft carrying a self-protection noise jammer closes on a radar. What happens to J/S when the range halves?",
          options: ["It falls by about 6 dB", "It falls by about 12 dB", "It stays the same", "It rises by about 6 dB"],
          explanation: "When the range halves the jamming grows 6 dB (one way) and the echo 12 dB (two ways). The difference, 6 dB, is in the echo's favour. That is why a jammed target eventually reappears at the burn-through range.",
        },
        tr: {
          question: "Öz koruma gürültü karıştırıcısı taşıyan bir uçak radara yaklaşıyor. Menzil yarıya indiğinde J/S nasıl değişir?",
          options: ["Yaklaşık 6 dB düşer", "Yaklaşık 12 dB düşer", "Değişmez", "Yaklaşık 6 dB artar"],
          explanation: "Menzil yarıya indiğinde karıştırma 6 dB (tek yön), yankı 12 dB (gidiş-dönüş) güçlenir. Aradaki 6 dB'lik fark yankının lehinedir. Karıştırılan hedefin burn-through menzilinde yeniden ortaya çıkmasının nedeni budur.",
        },
      },
    },
    {
      id: "jamming.q2",
      correct: 2,
      text: {
        en: {
          question: "In a radar recording, detections disappear in a narrow sector of bearings for several minutes while the noise level there rises; other directions look normal. What is the most likely explanation?",
          options: [
            "The tracker lost its track numbers",
            "The radar's transmitter power dropped",
            "A noise jammer on that bearing",
            "The targets in that sector moved out of range",
          ],
          explanation: "A fault in the transmitter or the tracker would affect every direction. Raised noise together with lost detections on one bearing is the signature of noise jamming entering through the main beam: the jamming strobe.",
        },
        tr: {
          question: "Bir radar kaydında dar bir kerteriz diliminde tespitler birkaç dakika boyunca kayboluyor, aynı yönde gürültü seviyesi yükseliyor; öteki yönler olağan görünüyor. En olası açıklama hangisidir?",
          options: [
            "İz takipçisi iz numaralarını yitirmiştir",
            "Radarın verici gücü düşmüştür",
            "O kerterizde bir gürültü karıştırıcısı vardır",
            "O dilimdeki hedefler menzil dışına çıkmıştır",
          ],
          explanation: "Vericideki ya da iz takipçisindeki bir arıza bütün yönleri etkilerdi. Tek bir kerterizde gürültünün yükselmesi ve tespitlerin kaybolması, ana hüzmeden giren gürültü karıştırmasının izidir: karıştırma strobu.",
        },
      },
    },
  ],
  glossary: ["noise-jamming", "burn-through", "jamming-strobe", "ea"],
  scenarios: ["SCN-07"],
  pages: ["/simulate/live"],
  Body,
};

"use client";
import { useState } from "react";
import { Defs, Formula, INK, KeyPoints, P, Plot, Readouts, Section, Segmented, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "data-pitfalls";

const M = messages({
  en: {
    s1: "Bugs the compiler cannot catch",
    s1p1: "ES data is made of numbers: angles, times, power levels. They look like ordinary numbers, but some live on a circle, some come from a counter that overflows, and some are logarithmic. Code that applies ordinary arithmetic to them compiles, passes most tests and gives a wrong result only under particular conditions: on a bearing near north, in a recording longer than forty-three seconds, in a scan where a strong pulse sits next to a weak one.",
    s1p2: "This lesson has five classic pitfalls that domain knowledge explains at once: four you can try below, and a fifth, units and references, that needs no demonstration. Each has a short fix; the hard part is recognising the bug when you see it.",
    s2: "Four pitfalls",
    dAngle: "Averaging angles",
    dAngleD: "The mean of 359° and 1° is 0°, not 180°. Average bearings by adding their unit vectors: think of each bearing as an arrow of length 1 pointing that way; add the arrows and the sum points at the average direction, so for 359° and 1° it points north. Bring the difference of two bearings into the range ±180°.",
    dCounter: "Counter rollover",
    dCounterD: "TOA is often a fixed-width count of clock ticks that starts again from zero when it is full: a 32-bit counter of 10 ns ticks wraps about every 43 seconds. Take differences on unsigned integers, with modular arithmetic.",
    dDb: "Averaging decibels",
    dDbD: "Averaging dBm values directly understates the power. Convert to a linear unit (mW) first, average, then go back to dB.",
    dFloat: "Floating-point time",
    dFloatD: "If you keep seconds since some epoch as a float64, the resolution coarsens as the time grows; at today's Unix time one step is about 240 ns. A float64 holds about 16 significant digits; the 1.7 billion whole seconds already use ten of them, so only about six are left for the fraction (the exact step is 2⁻²² s). Keep time as an integer count of ticks.",
    s3: "Units and references",
    s3p1: "The fifth pitfall needs no demonstration, because the mistake is in an assumption, not in a calculation. The same quantity is in µs on one interface and in ns on another; frequency is in MHz here and in Hz there; an angle may be in degrees or radians; a distance may arrive in metres, nautical miles or feet. A bearing is either **true**, measured from north, or **relative**, measured from the platform's nose; the two differ by the platform's heading, which changes whenever the platform turns.",
    s3p2: "Put the unit into the name and the type: toa_ns, rf_hz, bearing_true_deg. The interface control document should state the unit, reference, resolution and overflow behaviour of every field; if it does not, ask.",
    tryTitle: "four pitfalls, four small experiments",
    tryIntro: "Switch between the pitfalls with the selector. In each one two results are computed from the same data: one with ordinary arithmetic and one with the right method. Move the sliders until the two part company.",
    cDemo: "Pitfall",
    mAngle: "Angle",
    mCounter: "Counter",
    mDb: "dB",
    mFloat: "Time",
    figAngle: "Compass with two bearings, their arithmetic mean and their circular mean",
    figCounter: "A counter that rises, wraps to zero and rises again, with two pulses 1000 µs apart placed on it",
    figDb: "A decibel scale with two levels, the mean of the decibel values and the mean of the powers, and the same values as bars on a linear scale",
    figFloat: "Step size of a float64 holding seconds, plotted against the size of the time value on logarithmic axes",
    north: "N",
    cA: "Bearing A",
    cB: "Bearing B",
    naiveMean: "arithmetic mean",
    circMean: "circular mean",
    undefinedMean: "undefined",
    rNaiveMean: "Arithmetic mean",
    rCircMean: "Circular mean",
    rNaiveDiff: "B − A, plain",
    rWrapDiff: "B − A, within ±180°",
    cPos: "First pulse relative to the wrap",
    counterValue: "counter value (not to scale)",
    wrap: "wrap",
    timeMs: "time (ms)",
    rToa1: "TOA 1 (ticks)",
    rToa2: "TOA 2 (ticks)",
    rNaivePri: "Plain difference",
    rModPri: "Modular difference",
    cLa: "Level A",
    cLb: "Level B",
    dbScale: "dBm",
    dbMean: "mean of dB",
    powMean: "mean of power",
    linear: "The same on a linear scale",
    meanBar: "mean",
    rDbMean: "Mean of the dB values",
    rPowMean: "Mean of the powers",
    rGap: "Error",
    cElapsed: "Seconds since the epoch",
    xFloat: "Size of the time value",
    yFloat: "float64 step",
    unixNow: "Unix time today",
    rElapsed: "Time value",
    rStep: "Smallest step float64 can hold",
    rTick: "A 10 ns clock tick",
    tickOk: "can be told apart",
    tickLost: "cannot be told apart",
    durUnits: ["s", "min", "h", "days", "years"],
    t1: "**Angle**: set the two bearings so that the arithmetic mean points the opposite way from the circular mean (for example 350° and 10°). Both bearings look north, and the plain mean points south.",
    t2: "**Counter**: slide the pulse pair until the wrap falls between the two pulses. The plain difference comes out at minus 43 seconds; the modular difference stays at 1000 µs.",
    t3: "**dB**: find two levels for which the mean of the dB values is more than 5 dB away from the true mean power. The further apart the levels, the more the strong one decides: the mean power never falls more than 3 dB below it.",
    t4: "**Time**: increase the time value until the float64 step passes 100 ns. Today's Unix time is in this region; 10 ns clock ticks have long since become indistinguishable.",
    where: [
      "**Track smoothing**: bearing measurements are averaged when an emitter track is filtered, so the wrap bug shows on every platform that crosses the north line.",
      "**PRI measurement in long recordings**: over minutes of data the TOA counter wraps many times, and each wrap produces one false PRI unless it is handled.",
      "**Amplitude statistics for scan analysis**: mixing dB and linear power when averaging the main-beam and side-lobe levels gives the wrong beamwidth and scan type.",
      "**Interface control documents**: units and references are defined again wherever two subsystems meet, and integration tests find most of their mismatches there.",
    ],
    inSoftware: [
      "Write small helpers for angles and use them everywhere: one that brings a difference into ±180°, one that wraps into 0 to 360°, one that takes a circular mean. Do not apply plain subtraction and division to angles.",
      "Take TOA differences in unsigned types (a uint32 subtraction is modular by itself), then, if needed, count the wraps to extend the value to continuous 64-bit time.",
      "Comparing dB values and taking their difference is fine; to sum or average them, convert to linear first. The median is the same on either scale.",
      "Put the edge cases into your tests: the step from 359° to 1°, the moment the counter wraps, two levels 40 dB apart, a time stamp many years large.",
    ],
    keys: [
      "Angles are circular, counters are modular, decibels are logarithmic. Ordinary means and differences give wrong results on them.",
      "These bugs appear under particular conditions, not always; that is why they escape tests and show up in the field.",
      "Write the unit and the reference into names, types and the interface document.",
    ],
    formula: [
      "Circular mean: θ = atan2(Σ sin θi, Σ cos θi)",
      "Angle difference: d = ((b − a + 540) mod 360) − 180",
      "Counter difference (N bits): Δ = (t2 − t1) mod 2^N. For 32 bits of 10 ns: 2^32 × 10 ns ≈ 42.95 s",
      "Mean power: P = 10·log10(mean(10^(Pi/10)))",
      "float64 step at size t: about t × 2^−52. For t = 1.7×10⁹ s that is about 2.4×10⁻⁷ s",
    ],
  },
  tr: {
    s1: "Derleyicinin yakalayamadığı hatalar",
    s1p1: "ED verisi sayılardan oluşur: açılar, zamanlar, güç seviyeleri. Sıradan sayılara benzerler, ama bir kısmı daire üzerindedir, bir kısmı taşan bir sayaçtan gelir, bir kısmı logaritmiktir. Bunlara sıradan aritmetik uygulayan kod derlenir, testlerin çoğundan geçer ve yalnızca belirli koşullarda yanlış sonuç verir: kuzeye yakın bir kerterizde, kırk üç saniyeden uzun bir kayıtta, güçlü bir darbenin zayıf bir darbeyle yan yana geldiği bir taramada.",
    s1p2: "Bu derste alan bilgisinin hemen açıkladığı beş klasik tuzak var: dördünü aşağıda deneyebilirsiniz, beşincisi olan birimler ve referanslar ise gösterim gerektirmez. Hepsinin çözümü kısadır; zor olan, hatayı gördüğünüzde tanımaktır.",
    s2: "Dört tuzak",
    dAngle: "Açı ortalaması",
    dAngleD: "359° ile 1°'nin ortalaması 180° değil, 0°'dir. Kerterizlerin ortalamasını birim vektörlerini toplayarak alın: her kerterizi o yöne bakan 1 birim uzunluğunda bir ok gibi düşünün; okları topladığınızda toplam ok ortalama yönü gösterir, 359° ile 1° için de kuzeyi. İki kerterizin farkını ±180° aralığına indirin.",
    dCounter: "Sayaç taşması",
    dCounterD: "TOA çoğu zaman saat vuruşlarını sayan sabit genişlikli bir sayaçtır ve dolunca sıfırdan başlar: 10 ns'lik vuruşları sayan 32 bitlik bir sayaç yaklaşık 43 saniyede bir başa sarar. Farkı işaretsiz tamsayılarla, modüler aritmetikle alın.",
    dDb: "dB ortalaması",
    dDbD: "dBm değerlerinin doğrudan ortalaması gücü olduğundan düşük gösterir. Önce doğrusal birime (mW) çevirin, ortalamayı alın, sonra dB'ye dönün.",
    dFloat: "Kayan noktalı zaman",
    dFloatD: "Bir başlangıç anından beri geçen saniyeyi float64 olarak tutarsanız süre büyüdükçe çözünürlük kabalaşır; bugünkü Unix zamanında bir adım yaklaşık 240 ns'dir. float64 yaklaşık 16 anlamlı basamak tutar; 1,7 milyar tam saniye bunların onunu kullanır, kesir için yalnızca altı kadar basamak kalır (adım tam olarak 2⁻²² s'dir). Zamanı tamsayı saat vuruşu olarak tutun.",
    s3: "Birimler ve referanslar",
    s3p1: "Beşinci tuzak için deney gerekmez, çünkü hata hesapta değil, varsayımdadır. Aynı büyüklük bir arayüzde µs, ötekinde ns'dir; frekans bir yerde MHz, başka yerde Hz'dir; açı derece de olabilir radyan da; uzaklık metre, deniz mili ya da fit olarak gelebilir. Kerteriz ise ya kuzeye göre ölçülen **gerçek** kerterizdir ya da platformun burnuna göre ölçülen **nispi** kerterizdir; ikisinin farkı platformun rotasıdır ve platform her döndüğünde değişir.",
    s3p2: "Birimi adın ve türün içine yazın: toa_ns, rf_hz, bearing_true_deg. Arayüz kontrol dokümanında her alanın birimi, referansı, çözünürlüğü ve taşma davranışı yazılı olmalıdır; yazılı değilse sorun.",
    tryTitle: "dört tuzak, dört küçük deney",
    tryIntro: "Seçiciyle tuzaklar arasında geçin. Her birinde aynı veriden iki sonuç hesaplanır: biri sıradan aritmetikle, öteki doğru yöntemle. Kaydırıcıları, iki sonuç birbirinden ayrılana kadar oynatın.",
    cDemo: "Tuzak",
    mAngle: "Açı",
    mCounter: "Sayaç",
    mDb: "dB",
    mFloat: "Zaman",
    figAngle: "İki kerterizi, aritmetik ortalamalarını ve dairesel ortalamalarını gösteren pusula",
    figCounter: "Yükselen, sıfıra saran ve yeniden yükselen bir sayaç; üzerinde aralarında 1000 µs bulunan iki darbe",
    figDb: "İki seviyeyi, dB değerlerinin ortalamasını ve güçlerin ortalamasını gösteren desibel ölçeği; altında aynı değerler doğrusal ölçekte çubuk olarak",
    figFloat: "Saniye tutan bir float64 değerinin adım büyüklüğü; logaritmik eksenlerde zaman değerinin büyüklüğüne göre",
    north: "K",
    cA: "A kerterizi",
    cB: "B kerterizi",
    naiveMean: "aritmetik ortalama",
    circMean: "dairesel ortalama",
    undefinedMean: "tanımsız",
    rNaiveMean: "Aritmetik ortalama",
    rCircMean: "Dairesel ortalama",
    rNaiveDiff: "B − A, düz",
    rWrapDiff: "B − A, ±180° içinde",
    cPos: "İlk darbenin sarma noktasına göre yeri",
    counterValue: "sayaç değeri (ölçeksiz)",
    wrap: "sarma",
    timeMs: "zaman (ms)",
    rToa1: "TOA 1 (vuruş)",
    rToa2: "TOA 2 (vuruş)",
    rNaivePri: "Düz fark",
    rModPri: "Modüler fark",
    cLa: "A seviyesi",
    cLb: "B seviyesi",
    dbScale: "dBm",
    dbMean: "dB ortalaması",
    powMean: "güç ortalaması",
    linear: "Aynı değerler doğrusal ölçekte",
    meanBar: "ort.",
    rDbMean: "dB değerlerinin ortalaması",
    rPowMean: "Güçlerin ortalaması",
    rGap: "Hata",
    cElapsed: "Başlangıç anından beri geçen saniye",
    xFloat: "Zaman değerinin büyüklüğü",
    yFloat: "float64 adımı",
    unixNow: "bugünkü Unix zamanı",
    rElapsed: "Zaman değeri",
    rStep: "float64'ün tutabildiği en küçük adım",
    rTick: "10 ns'lik saat vuruşu",
    tickOk: "ayırt edilir",
    tickLost: "ayırt edilemez",
    durUnits: ["s", "dk", "saat", "gün", "yıl"],
    t1: "**Açı**: iki kerterizi, aritmetik ortalama dairesel ortalamanın tam tersini gösterecek biçimde ayarlayın (örneğin 350° ve 10°). İki kerteriz de kuzeye bakar, düz ortalama ise güneyi gösterir.",
    t2: "**Sayaç**: darbe çiftini, sarma noktası iki darbenin arasında kalana kadar kaydırın. Düz fark eksi 43 saniye çıkar; modüler fark 1000 µs olarak kalır.",
    t3: "**dB**: dB değerlerinin ortalaması gerçek güç ortalamasından 5 dB'den fazla sapacak iki seviye bulun. Seviyeler birbirinden uzaklaştıkça sonucu güçlü olan belirler: güç ortalaması, güçlü seviyenin en çok 3 dB altına iner.",
    t4: "**Zaman**: zaman değerini, float64 adımı 100 ns'yi geçene kadar büyütün. Bugünkü Unix zamanı bu bölgededir; 10 ns'lik saat vuruşları çoktan ayırt edilemez olmuştur.",
    where: [
      "**İz yumuşatma**: yayıcı izinin kerterizi süzülürken ölçümler ortalanır; kuzey çizgisinden geçen her platformda sarma hatası kendini gösterir.",
      "**Uzun kayıtlarda PRI ölçümü**: dakikalarca süren bir kayıtta TOA sayacı defalarca başa sarar; her sarma, ele alınmazsa bir sahte PRI üretir.",
      "**Tarama analizinde genlik istatistikleri**: ana hüzme ve yan lob seviyeleri ortalanırken dB ile doğrusal güç karıştırılırsa hüzme genişliği ve tarama türü yanlış çıkar.",
      "**Arayüz kontrol dokümanları**: iki alt sistemin buluştuğu her yerde birimler ve referanslar yeniden tanımlanır; entegrasyon testlerinde uyumsuzlukların çoğu burada çıkar.",
    ],
    inSoftware: [
      "Açılar için küçük yardımcı işlevler yazın ve her yerde onları kullanın: farkı ±180°'ye indiren, değeri 0–360°'ye saran, dairesel ortalama alan. Açılara düz çıkarma ve bölme uygulamayın.",
      "TOA farkını işaretsiz türlerde alın (uint32 çıkarması kendiliğinden modülerdir); gerekiyorsa sarmaları sayarak değeri kesintisiz 64 bitlik zamana genişletin.",
      "dB değerlerini karşılaştırmak ve farklarını almak serbesttir; toplamak ve ortalamak için önce doğrusala çevirin. Medyan iki ölçekte de aynıdır.",
      "Testlerinize sınır durumlarını koyun: 359°'den 1°'ye geçiş, sayacın sardığı an, aralarında 40 dB bulunan iki seviye, yıllar büyüklüğünde bir zaman damgası.",
    ],
    keys: [
      "Açılar dairesel, sayaçlar modüler, desibeller logaritmiktir. Sıradan ortalama ve fark bunlarda yanlış sonuç verir.",
      "Bu hatalar her zaman değil, belirli koşullarda ortaya çıkar; bu yüzden testlerden kaçar ve sahada görülür.",
      "Birimi ve referansı adlara, türlere ve arayüz dokümanına yazın.",
    ],
    formula: [
      "Dairesel ortalama: θ = atan2(Σ sin θi, Σ cos θi)",
      "Açı farkı: d = ((b − a + 540) mod 360) − 180",
      "Sayaç farkı (N bit): Δ = (t2 − t1) mod 2^N. 32 bit ve 10 ns için: 2^32 × 10 ns ≈ 42,95 s",
      "Güç ortalaması: P = 10·log10(ortalama(10^(Pi/10)))",
      "t büyüklüğünde float64 adımı: yaklaşık t × 2^−52. t = 1,7×10⁹ s için yaklaşık 2,4×10⁻⁷ s",
    ],
  },
});

type Demo = "angle" | "counter" | "db" | "float";

const START = { a: 40, b: 80, pos: -2500, la: -50, lb: -46, e10: 30 };
const WRAP_TICKS = 2 ** 32;
const TICKS_PER_US = 100; // 10 ns ticks
const PRI_US = 1000;
const UNIX_NOW_LOG = Math.log10(1.7e9);

const rad = (d: number) => (d * Math.PI) / 180;
const deg3 = (d: number) => `${String(Math.round(d) % 360).padStart(3, "0")}°`;
const group = (v: number) => {
  const s = Math.abs(Math.round(v))
    .toString()
    .replace(/\B(?=(\d{3})+$)/g, " ");
  return v < 0 ? `−${s}` : s;
};

function power(dbm: number): string {
  const w = 10 ** (dbm / 10) * 1e-3;
  const [k, unit] = w >= 1e-6 ? [1e-6, "µW"] : w >= 1e-9 ? [1e-9, "nW"] : [1e-12, "pW"];
  const v = w / k;
  return `${v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)} ${unit}`;
}

function smallTime(s: number): string {
  const [k, unit] = s >= 1e-6 ? [1e-6, "µs"] : s >= 1e-9 ? [1e-9, "ns"] : s >= 1e-12 ? [1e-12, "ps"] : [1e-15, "fs"];
  const v = s / k;
  return `${v >= 10 ? v.toFixed(0) : v.toFixed(1)} ${unit}`;
}

/** Spacing between neighbouring float64 values near `t`. */
const ulp = (t: number) => 2 ** (Math.floor(Math.log2(t)) - 52);

function Body() {
  const m = useMessages(M);
  const [demo, setDemo] = useState<Demo>("angle");
  const [a, setA] = useState(START.a);
  const [b, setB] = useState(START.b);
  const [pos, setPos] = useState(START.pos);
  const [la, setLa] = useState(START.la);
  const [lb, setLb] = useState(START.lb);
  const [e10, setE10] = useState(START.e10);

  // Angle
  const naive = (a + b) / 2;
  const sx = Math.sin(rad(a)) + Math.sin(rad(b));
  const cx = Math.cos(rad(a)) + Math.cos(rad(b));
  const circOk = Math.hypot(sx, cx) > 1e-6;
  const circ = ((Math.atan2(sx, cx) * 180) / Math.PI + 360) % 360;
  const apart = Math.abs(((naive - circ + 540) % 360) - 180);
  const wrapDiff = ((b - a + 540) % 360) - 180;

  // Counter
  const toa1 = (((pos * TICKS_PER_US) % WRAP_TICKS) + WRAP_TICKS) % WRAP_TICKS;
  const toa2 = ((((pos + PRI_US) * TICKS_PER_US) % WRAP_TICKS) + WRAP_TICKS) % WRAP_TICKS;
  const naiveTicks = toa2 - toa1;
  const modTicks = (((toa2 - toa1) % WRAP_TICKS) + WRAP_TICKS) % WRAP_TICKS;
  const straddles = pos < 0 && pos + PRI_US >= 0;

  // dB
  const dbMean = (la + lb) / 2;
  const powMean = 10 * Math.log10((10 ** (la / 10) + 10 ** (lb / 10)) / 2);
  const gap = powMean - dbMean;

  // Float time
  const t = 10 ** (e10 / 10);
  const step = ulp(t);
  const duration = (s: number) => {
    const u = m.durUnits;
    const [v, unit] = s < 120 ? [s, u[0]] : s < 7200 ? [s / 60, u[1]] : s < 172800 ? [s / 3600, u[2]] : s < 63072000 ? [s / 86400, u[3]] : [s / 31557600, u[4]];
    return `${v >= 100 ? v.toFixed(0) : v.toFixed(1)} ${unit}`;
  };

  const controls = (
    <>
      <Segmented<Demo>
        label={m.cDemo}
        value={demo}
        onChange={setDemo}
        options={[
          { value: "angle", label: m.mAngle },
          { value: "counter", label: m.mCounter },
          { value: "db", label: m.mDb },
          { value: "float", label: m.mFloat },
        ]}
      />
      {demo === "angle" && (
        <>
          <SliderField label={m.cA} value={a} onChange={setA} min={0} max={359} display={deg3(a)} />
          <SliderField label={m.cB} value={b} onChange={setB} min={0} max={359} display={deg3(b)} />
        </>
      )}
      {demo === "counter" && <SliderField label={m.cPos} value={pos} onChange={setPos} min={-3000} max={1500} step={50} display={`${pos > 0 ? "+" : ""}${pos} µs`} />}
      {demo === "db" && (
        <>
          <SliderField label={m.cLa} value={la} onChange={setLa} min={-90} max={-20} display={`${la} dBm`} />
          <SliderField label={m.cLb} value={lb} onChange={setLb} min={-90} max={-20} display={`${lb} dBm`} />
        </>
      )}
      {demo === "float" && <SliderField label={m.cElapsed} value={e10} onChange={setE10} min={0} max={100} display={duration(t)} />}
    </>
  );

  return (
    <>
      <Section title={m.s1}>
        <P>{m.s1p1}</P>
        <P>{m.s1p2}</P>
      </Section>

      <Section title={m.s2}>
        <Defs
          items={[
            { term: m.dAngle, desc: m.dAngleD },
            { term: m.dCounter, desc: m.dCounterD },
            { term: m.dDb, desc: m.dDbD },
            { term: m.dFloat, desc: m.dFloatD },
          ]}
        />
      </Section>

      <Section title={m.s3}>
        <P>{m.s3p1}</P>
        <P>{m.s3p2}</P>
      </Section>

      <Try
        lessonId={ID}
        title={m.tryTitle}
        intro={m.tryIntro}
        controls={controls}
        tasks={[
          { id: "angle", text: m.t1, met: demo === "angle" && circOk && apart >= 170 },
          { id: "wrap", text: m.t2, met: demo === "counter" && straddles },
          { id: "db", text: m.t3, met: demo === "db" && gap > 5 },
          { id: "float", text: m.t4, met: demo === "float" && step > 100e-9 },
        ]}
      >
        {demo === "angle" && (
          <>
            <Stage height={250} label={m.figAngle}>
              {(w) => {
                const c = { x: w / 2, y: 104, r: 74 };
                const tip = (d: number, r: number) => ({ x: c.x + Math.sin(rad(d)) * r, y: c.y - Math.cos(rad(d)) * r });
                const needle = (d: number, r: number) => {
                  const p = tip(d, r);
                  return { x1: c.x, y1: c.y, x2: p.x, y2: p.y };
                };
                const la1 = tip(a, c.r + 11);
                const lb1 = tip(b, c.r + (Math.abs(((a - b + 540) % 360) - 180) < 14 ? 24 : 11));
                const nm = tip(naive, c.r - 8);
                const legendX = Math.max(12, w / 2 - 110);
                return (
                  <>
                    <circle cx={c.x} cy={c.y} r={c.r} fill="none" stroke={INK.frame} />
                    {[0, 90, 180, 270].map((d) => {
                      const p = tip(d, c.r);
                      const q = tip(d, c.r - 6);
                      return <line key={d} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={INK.ink} />;
                    })}
                    <text x={c.x - c.r - 8} y={c.y - c.r + 4} textAnchor="end" fill={INK.tick}>
                      {m.north} ↑
                    </text>
                    <line {...needle(a, c.r)} stroke={INK.ink} />
                    <line {...needle(b, c.r)} stroke={INK.ink} />
                    <text x={la1.x} y={la1.y + 4} textAnchor="middle" fill={INK.ink} fontWeight={600}>
                      A
                    </text>
                    <text x={lb1.x} y={lb1.y + 4} textAnchor="middle" fill={INK.ink} fontWeight={600}>
                      B
                    </text>
                    <line {...needle(naive, c.r - 8)} stroke={INK.ink} strokeWidth={2} strokeDasharray="5 4" />
                    <rect x={nm.x - 4} y={nm.y - 4} width={8} height={8} fill={INK.ink} />
                    {circOk && (
                      <>
                        <line {...needle(circ, c.r - 24)} stroke={INK.accent} strokeWidth={3} />
                        <circle cx={tip(circ, c.r - 24).x} cy={tip(circ, c.r - 24).y} r={5} fill={INK.accent} />
                      </>
                    )}
                    <rect x={c.x - 2.5} y={c.y - 2.5} width={5} height={5} fill={INK.ink} />

                    <line x1={legendX} x2={legendX + 26} y1={212} y2={212} stroke={INK.ink} strokeWidth={2} strokeDasharray="5 4" />
                    <rect x={legendX + 26} y={208} width={8} height={8} fill={INK.ink} />
                    <text x={legendX + 42} y={216} fill={INK.ink}>
                      {m.naiveMean} {deg3(naive)}
                    </text>
                    <line x1={legendX} x2={legendX + 28} y1={234} y2={234} stroke={INK.accent} strokeWidth={3} />
                    <circle cx={legendX + 30} cy={234} r={5} fill={INK.accent} />
                    <text x={legendX + 42} y={238} fill={INK.accent} fontWeight={600}>
                      {m.circMean} {circOk ? deg3(circ) : m.undefinedMean}
                    </text>
                  </>
                );
              }}
            </Stage>
            <div className="mt-3">
              <Readouts
                items={[
                  { k: m.rNaiveMean, v: deg3(naive), tone: apart > 1 ? "err" : undefined },
                  { k: m.rCircMean, v: circOk ? deg3(circ) : m.undefinedMean },
                  { k: m.rNaiveDiff, v: `${b - a}°`, tone: b - a !== wrapDiff ? "err" : undefined },
                  { k: m.rWrapDiff, v: `${wrapDiff}°` },
                ]}
              />
            </div>
          </>
        )}

        {demo === "counter" && (
          <>
            <Stage height={250} label={m.figCounter}>
              {(w) => {
                const padX = 18;
                const T0 = -3500;
                const T1 = 3000;
                const x = (us: number) => padX + ((us - T0) / (T1 - T0)) * (w - 2 * padX);
                const top = 46;
                const bottom = 170;
                // Schematic sawtooth: the real ramp takes 43 s, far longer than this window.
                const yv = (us: number) => (us < 0 ? top - (us / 3500) * 34 : bottom - (us / 3500) * 34);
                const axis = 206;
                const mark = (us: number, n: number) => {
                  const px = x(us);
                  const py = yv(us);
                  return (
                    <g key={n}>
                      <line x1={px} x2={px} y1={py} y2={axis} stroke={INK.accent} strokeDasharray="2 3" />
                      {n === 1 ? <circle cx={px} cy={py} r={5} fill={INK.accent} /> : <rect x={px - 4.5} y={py - 4.5} width={9} height={9} fill={INK.accent} />}
                      <text x={px} y={py - 10} textAnchor="middle" fill={INK.accent} fontWeight={600}>
                        TOA {n}
                      </text>
                    </g>
                  );
                };
                return (
                  <>
                    <text x={padX} y={18} fill={INK.muted}>
                      {m.counterValue}
                    </text>
                    <path d={`M${x(T0)} ${yv(T0)} L${x(0)} ${top} V${bottom} L${x(T1)} ${yv(T1)}`} fill="none" stroke={INK.ink} strokeWidth={1.5} />
                    <text x={x(0) + 7} y={top + 4} fill={INK.ink}>
                      2³² − 1
                    </text>
                    <text x={x(0) - 7} y={bottom + 4} textAnchor="end" fill={INK.ink}>
                      0
                    </text>
                    <line x1={padX} x2={w - padX} y1={axis} y2={axis} stroke={INK.frame} />
                    {[-3, -2, -1, 0, 1, 2].map((ms) => (
                      <g key={ms}>
                        <line x1={x(ms * 1000)} x2={x(ms * 1000)} y1={axis} y2={axis + 4} stroke={INK.frame} />
                        <text x={x(ms * 1000)} y={axis + 17} textAnchor="middle" fill={ms === 0 ? INK.ink : INK.tick} fontWeight={ms === 0 ? 600 : 400}>
                          {ms === 0 ? m.wrap : ms > 0 ? `+${ms}` : `−${-ms}`}
                        </text>
                      </g>
                    ))}
                    <text x={w - padX} y={axis + 36} textAnchor="end" fill={INK.muted}>
                      {m.timeMs} →
                    </text>
                    {mark(pos, 1)}
                    {mark(pos + PRI_US, 2)}
                  </>
                );
              }}
            </Stage>
            <div className="mt-3">
              <Readouts
                items={[
                  { k: m.rToa1, v: group(toa1) },
                  { k: m.rToa2, v: group(toa2) },
                  { k: m.rNaivePri, v: straddles ? `${(naiveTicks / TICKS_PER_US / 1e6).toFixed(3).replace("-", "−")} s` : `${naiveTicks / TICKS_PER_US} µs`, tone: straddles ? "err" : undefined },
                  { k: m.rModPri, v: `${modTicks / TICKS_PER_US} µs`, tone: "ok" },
                ]}
              />
            </div>
          </>
        )}

        {demo === "db" && (
          <>
            <Stage height={250} label={m.figDb}>
              {(w) => {
                const padX = 30;
                const x = (dbm: number) => padX + ((dbm + 90) / 70) * (w - 2 * padX);
                const y = 54;
                const close = Math.abs(la - lb) < 6;
                const strong = Math.max(la, lb);
                const barX0 = padX + 34;
                const barMax = w - padX - barX0 - 62;
                const len = (dbm: number) => Math.max(1.5, 10 ** ((dbm - strong) / 10) * barMax);
                const rows = [
                  { k: "A", dbm: la, ink: INK.ink },
                  { k: "B", dbm: lb, ink: INK.ink },
                  { k: m.meanBar, dbm: powMean, ink: INK.accent },
                ];
                return (
                  <>
                    <line x1={padX} x2={w - padX} y1={y} y2={y} stroke={INK.frame} />
                    {[-90, -80, -70, -60, -50, -40, -30, -20].map((d) => (
                      <g key={d}>
                        <line x1={x(d)} x2={x(d)} y1={y - 4} y2={y + 4} stroke={INK.frame} />
                        {(w > 420 || d % 20 !== 0) && (
                          <text x={x(d)} y={y - 30} textAnchor="middle" fill={INK.tick}>
                            {d}
                          </text>
                        )}
                      </g>
                    ))}
                    <text x={w - padX} y={y - 44} textAnchor="end" fill={INK.muted}>
                      {m.dbScale}
                    </text>
                    <circle cx={x(la)} cy={y} r={5} fill={INK.paper} stroke={INK.ink} strokeWidth={2} />
                    <text x={x(la)} y={y - 10} textAnchor="middle" fill={INK.ink} fontWeight={600}>
                      A
                    </text>
                    <rect x={x(lb) - 4.5} y={y - 4.5} width={9} height={9} fill={INK.paper} stroke={INK.ink} strokeWidth={2} />
                    <text x={x(lb) + (close ? (lb >= la ? 10 : -10) : 0)} y={y - 10} textAnchor="middle" fill={INK.ink} fontWeight={600}>
                      B
                    </text>
                    <line x1={x(dbMean)} x2={x(dbMean)} y1={y + 6} y2={y + 22} stroke={INK.ink} strokeWidth={2} strokeDasharray="3 3" />
                    <text x={x(dbMean)} y={y + 35} textAnchor={dbMean > -35 ? "end" : dbMean < -75 ? "start" : "middle"} fill={INK.ink}>
                      {m.dbMean}
                    </text>
                    <line x1={x(powMean)} x2={x(powMean)} y1={y + 6} y2={y + 40} stroke={INK.accent} strokeWidth={3} />
                    <text x={x(powMean)} y={y + 53} textAnchor={powMean > -35 ? "end" : powMean < -75 ? "start" : "middle"} fill={INK.accent} fontWeight={600}>
                      {m.powMean}
                    </text>

                    <text x={padX} y={140} fill={INK.muted}>
                      {m.linear}
                    </text>
                    {rows.map((r, i) => {
                      const ry = 152 + i * 26;
                      return (
                        <g key={r.k}>
                          <text x={barX0 - 6} y={ry + 12} textAnchor="end" fill={r.ink} fontWeight={600}>
                            {r.k}
                          </text>
                          <rect x={barX0} y={ry + 2} width={len(r.dbm)} height={13} fill={r.ink} />
                          <text x={barX0 + len(r.dbm) + 6} y={ry + 13} fill={r.ink}>
                            {power(r.dbm)}
                          </text>
                        </g>
                      );
                    })}
                    {/* Where the mean of the dB values would sit on the linear scale. */}
                    <line x1={barX0 + len(dbMean)} x2={barX0 + len(dbMean)} y1={200} y2={223} stroke={INK.ink} strokeWidth={2} strokeDasharray="3 3" />
                  </>
                );
              }}
            </Stage>
            <div className="mt-3">
              <Readouts
                items={[
                  { k: m.rDbMean, v: `${dbMean.toFixed(1)} dBm (${power(dbMean)})`, tone: gap > 1 ? "err" : undefined },
                  { k: m.rPowMean, v: `${powMean.toFixed(1)} dBm (${power(powMean)})` },
                  { k: m.rGap, v: `${gap.toFixed(1)} dB`, tone: gap > 5 ? "err" : gap > 1 ? "warn" : undefined },
                ]}
              />
            </div>
          </>
        )}

        {demo === "float" && (
          <>
            <Plot
              height={250}
              label={m.figFloat}
              x={[0, 10]}
              y={[-16, -5.5]}
              xLabel={m.xFloat}
              yLabel={m.yFloat}
              xTicks={[0, Math.log10(3600), Math.log10(86400 * 30), Math.log10(31557600 * 30)]}
              yTicks={[-15, -12, -9, -6]}
              formatX={(v) => (v === 0 ? `1 ${m.durUnits[0]}` : v < 4 ? `1 ${m.durUnits[2]}` : v < 7 ? `30 ${m.durUnits[3]}` : `30 ${m.durUnits[4]}`)}
              formatY={(v) => smallTime(10 ** v)}
            >
              {({ sx: px, sy: py, left, top, iw, ih }) => {
                let d = "";
                for (let k = 0; 2 ** k < 1e10; k++) {
                  const x0 = px(Math.log10(2 ** k));
                  const x1 = px(Math.min(10, Math.log10(2 ** (k + 1))));
                  const yy = py(Math.log10(2 ** (k - 52)));
                  d += `${k ? "L" : "M"}${x0} ${yy} L${x1} ${yy} `;
                }
                const ux = px(UNIX_NOW_LOG);
                const cxp = px(e10 / 10);
                const cyp = py(Math.log10(step));
                return (
                  <>
                    <line x1={left} x2={left + iw} y1={py(-7)} y2={py(-7)} stroke={INK.ink} strokeDasharray="2 4" />
                    <text x={left + 6} y={py(-7) - 5} fill={INK.ink}>
                      100 ns
                    </text>
                    <line x1={left} x2={left + iw} y1={py(-8)} y2={py(-8)} stroke={INK.tick} strokeDasharray="2 4" />
                    <text x={left + 6} y={py(-8) + 14} fill={INK.tick}>
                      10 ns
                    </text>
                    <line x1={ux} x2={ux} y1={top} y2={top + ih} stroke={INK.ink} strokeDasharray="6 3" />
                    <text x={ux - 6} y={top + ih - 8} textAnchor="end" fill={INK.ink}>
                      {m.unixNow}
                    </text>
                    <path d={d} fill="none" stroke={INK.ink} strokeWidth={1.5} />
                    <circle cx={cxp} cy={cyp} r={5.5} fill={INK.accent} />
                    <text x={cxp + (cxp > left + iw - 80 ? -10 : 10)} y={cyp + (cxp > left + iw - 80 ? -8 : 16)} textAnchor={cxp > left + iw - 80 ? "end" : "start"} fill={INK.accent} fontWeight={600}>
                      {smallTime(step)}
                    </text>
                  </>
                );
              }}
            </Plot>
            <div className="mt-3">
              <Readouts
                items={[
                  { k: m.rElapsed, v: `${duration(t)} (${t >= 1e6 ? `${(t / 10 ** Math.floor(e10 / 10)).toFixed(1)}×10^${Math.floor(e10 / 10)}` : group(t)} s)` },
                  { k: m.rStep, v: smallTime(step), tone: step > 100e-9 ? "err" : step > 10e-9 ? "warn" : undefined },
                  { k: m.rTick, v: step <= 10e-9 ? m.tickOk : m.tickLost, tone: step <= 10e-9 ? "ok" : "err" },
                ]}
              />
            </div>
          </>
        )}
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
  module: "software",
  minutes: 9,
  title: { en: "Data pitfalls the domain explains", tr: "Alan bilgisinin açıkladığı veri tuzakları" },
  summary: {
    en: "Averaging angles, counter rollover, averaging decibels, floating-point time and unit mix-ups.",
    tr: "Açı ortalaması, sayaç taşması, desibel ortalaması, kayan noktalı zaman ve birim karışıklıkları.",
  },
  taskIds: ["angle", "wrap", "db", "float"],
  quiz: [
    {
      id: "data-pitfalls.q1",
      correct: 2,
      text: {
        en: {
          question: "An emitter lies almost due north of the platform. Its bearing measurements alternate between about 358° and 2°, and the filtered track on the display now and then jumps to the south. What is the most likely cause?",
          options: [
            "The direction-finding antenna is faulty",
            "The emitter is jamming the receiver",
            "The filter averages the bearings arithmetically, without handling the wrap at 360°",
            "The library entry for the emitter is out of date",
          ],
          explanation: "The arithmetic mean of 358° and 2° is 180°. The measurements are fine; the filter treats a circular quantity as a straight line. The fix is to work with the wrapped difference (±180°) or with unit vectors.",
        },
        tr: {
          question: "Bir yayıcı platformun neredeyse tam kuzeyindedir. Kerteriz ölçümleri 358° ile 2° arasında gidip geliyor ve süzülmüş iz ekranda arada bir güneye sıçrıyor. En olası neden hangisidir?",
          options: [
            "Yön bulma anteni arızalıdır",
            "Yayıcı alıcıyı karıştırıyordur",
            "Filtre kerterizleri, 360°'deki sarmayı hesaba katmadan aritmetik olarak ortalıyordur",
            "Yayıcının kütüphane kaydı güncel değildir",
          ],
          explanation: "358° ile 2°'nin aritmetik ortalaması 180°'dir. Ölçümlerde sorun yoktur; filtre dairesel bir büyüklüğe düz bir sayı doğrusu gibi davranmaktadır. Çözüm, ±180°'ye indirilmiş farkla ya da birim vektörlerle çalışmaktır.",
        },
      },
    },
    {
      id: "data-pitfalls.q2",
      correct: 0,
      text: {
        en: {
          question: "In the PRI histogram of a ten-minute recording there is, besides the expected peak, a single huge negative interval about every 43 seconds. Where do you look?",
          options: [
            "At how TOA differences are taken: the counter is wrapping and the subtraction is not modular",
            "At the emitter: it switches mode every 43 seconds",
            "At deinterleaving: the frequency tolerance is too tight",
            "At the display: the histogram bins are too wide",
          ],
          explanation: "A 32-bit counter of 10 ns ticks wraps every 2^32 × 10 ns ≈ 43 s. A difference taken across the wrap with plain signed arithmetic is hugely negative. Unsigned, modular subtraction gives the right interval.",
        },
        tr: {
          question: "On dakikalık bir kaydın PRI histogramında, beklenen tepenin yanında yaklaşık 43 saniyede bir tek bir çok büyük negatif aralık görülüyor. Nereye bakarsınız?",
          options: [
            "TOA farkının nasıl alındığına: sayaç başa sarıyor ve çıkarma modüler yapılmıyor",
            "Yayıcıya: 43 saniyede bir mod değiştiriyor",
            "Ayrıştırmaya: frekans toleransı fazla dar",
            "Gösterime: histogram aralıkları fazla geniş",
          ],
          explanation: "10 ns'lik vuruşları sayan 32 bitlik sayaç 2^32 × 10 ns ≈ 43 saniyede bir başa sarar. Sarmanın iki yanındaki darbelerin farkı düz, işaretli aritmetikle alınırsa çok büyük bir negatif sayı çıkar. İşaretsiz, modüler çıkarma doğru aralığı verir.",
        },
      },
    },
  ],
  glossary: ["toa", "aoa", "pri", "pdw"],
  pages: ["/analyze/signal"],
  Body,
};

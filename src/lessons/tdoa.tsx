"use client";
import { useState } from "react";
import { Formula, INK, KeyPoints, P, Readouts, Section, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { Checkbox } from "@/components/ui/Fields";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "tdoa";

const M = messages({
  en: {
    s1: "One pulse, two arrival times",
    s1p1: "The previous lesson needed a direction-finding antenna at every station. Here is a way to get a position from timing alone, with plain antennas, at the cost of several receivers that share a clock. Two receivers some distance apart record the same pulse. The nearer one gets it earlier. Neither knows when the pulse was sent, so neither knows its own distance to the emitter. But the **difference** between the two arrival times says exactly how much farther the emitter is from one receiver than from the other: every microsecond is about 300 m. This is the **time difference of arrival (TDOA)**.",
    s1p2: "One difference does not give a position. Try it on a map: stand on the line midway between A and B, and you are equally far from both, so the difference is zero. Walk along that line and it stays zero. Any other difference works the same way: all the points that are, say, 6 km farther from A than from B form a curve, a hyperbola; when the difference is zero, the curve is the straight line midway between the two. A second pair of receivers draws a second curve, and the emitter is where the curves cross. On a map, three receivers are the minimum. In some geometries the two curves cross twice, and a fourth receiver or a bearing is needed to pick the right crossing.",
    s2: "What it needs",
    s2p1: "First, receivers far apart, typically tens of kilometres. Second, a **common, precise clock**: 10 ns of timing error is 3 m of path difference, and the geometry multiplies that on the ground. Third, the certainty that both receivers measured **the same pulse**. A radar sends thousands of nearly identical pulses per second, so matching a pulse across receivers is a data association problem of its own.",
    s2p2: "The receivers must also exchange their measurements, so a data link is part of the system, and each receiver's own position has to be known to within metres.",
    s3: "Compared with bearings",
    s3p1: "TDOA needs no direction-finding antenna; a plain antenna and a good clock are enough. It can be very accurate, tens of metres where crossed bearings give kilometres, and it can work on a single pulse. The price is several synchronised platforms and the link between them. Its companion is FDOA: when the receivers move, the same signal arrives at slightly different frequencies, and that difference narrows the position further (this is the Doppler shift from the lesson on PRI patterns, the same effect that lets radars measure speed).",
    s3p2: "The two methods share one thing: geometry. An emitter surrounded by the receivers is located well; one far outside them is located poorly, in the same long, thin way as with nearly parallel bearings.",
    tryTitle: "curves of equal time difference",
    tryIntro: "A map with three receivers, A, B and C, and an emitter. The strip underneath shows when the same pulse reaches each receiver. The solid curve joins all points with the same A–B time difference as the emitter, the dashed curve does the same for A–C. A positive value means the pulse reached A later, so the emitter is nearer to the other receiver. The timing-error band is drawn **100 times wider** than true so that it can be seen at this scale; the numbers under the figure are the true values.",
    figure: "Map with three receivers and an emitter, the hyperbolas of equal time difference for the pairs A–B and A–C, and a strip showing when the pulse arrives at each receiver",
    emitter: "emitter",
    legAB: "equal A–B difference",
    legAC: "equal A–C difference",
    legBand: "timing error (×100)",
    arrive: "Arrival of the same pulse, time after the first receiver",
    cX: "Emitter east–west",
    cY: "Emitter north–south",
    cErr: "Timing error",
    cPair2: "Second pair (A–C)",
    rTdoa: (p: string) => `TDOA ${p}`,
    rPath: (p: string) => `Path difference ${p}`,
    rUnc: "Position uncertainty",
    rNone: "not determined: a whole curve",
    t1: "Move the emitter to where the A–B time difference is zero. It is then equally far from A and B, and the curve becomes a **straight line** midway between them.",
    t2: "Switch the second pair off. The single curve that remains passes through the emitter, and so through countless other points: **one pair does not give a position**.",
    t3: "Switch the second pair back on and raise the timing error to 100 ns or more. Each curve becomes a band, and the emitter may be anywhere in the area where the bands overlap.",
    t4: "Keep the error at 100 ns or more and move the emitter well outside the receivers, towards a corner of the map. The same timing error now costs **300 m or more** on the ground.",
    where: [
      "**Ground-based passive surveillance systems** place several stations tens of kilometres apart and track aircraft from the pulses of their radars and transponders, without transmitting anything themselves.",
      "Aircraft or satellites flying in formation combine TDOA with FDOA to locate emitters on the surface.",
      "The same principle is used in civil aviation: multilateration systems at airports locate aircraft from the arrival times of their transponder replies.",
    ],
    inSoftware: [
      "Timestamps from different receivers must be on one time base and fine enough. A float64 of seconds since the epoch resolves only about 240 ns today; carry time as **integer counts** (nanoseconds or receiver ticks).",
      "Before taking a difference, be sure the two records are the same pulse: compare PW and RF as well, and resolve trains with a short PRI, where several pulses fit the window.",
      "A useful sanity check: the time difference can never exceed the travel time between the two receivers (40 km is about 133 µs). A larger value means a wrong match or a clock fault.",
      "Records arrive over the data link late and out of order. Pair them by their measurement time, never by the time they reached your process.",
    ],
    keys: [
      "A time difference tells how much **farther** the emitter is from one receiver than from the other: 1 µs is about 300 m.",
      "One pair of receivers gives a curve; a position needs at least two pairs.",
      "Everything rests on a common clock and on matching the same pulse. Nanoseconds are metres.",
    ],
    f1: "path difference = c · time difference; c ≈ 300 m/µs = 0.3 m/ns",
    f2: "|time difference| ≤ receiver separation / c",
    f3: "Error across one curve ≈ c · timing error / (2 · sin(γ/2)), where γ is the angle between the two receivers as seen from the emitter. Far away γ is small, so the error grows.",
  },
  tr: {
    s1: "Tek darbe, iki varış zamanı",
    s1p1: "Önceki derste her istasyonda bir yön bulma anteni gerekiyordu. Burada konum yalnızca zamanlamadan, sıradan antenlerle bulunur; bedeli, ortak bir saati paylaşan birkaç alıcıdır. Birbirinden uzakta duran iki alıcı aynı darbeyi kaydeder. Yakın olan darbeyi daha erken alır. İkisi de darbenin ne zaman gönderildiğini bilmez; dolayısıyla hiçbiri yayıcıya olan uzaklığını bilemez. Ama iki varış zamanı arasındaki **fark**, yayıcının bir alıcıya ötekinden tam olarak ne kadar daha uzak olduğunu söyler: her mikrosaniye yaklaşık 300 m eder. Buna **varış zamanı farkı (TDOA)** denir.",
    s1p2: "Tek bir fark konum vermez. Haritada deneyin: A ile B'nin tam ortasından geçen çizginin üzerinde durursanız ikisine de eşit uzaklıktasınızdır, fark sıfırdır. Çizgi boyunca yürüyün, fark yine sıfır kalır. Başka her fark için de durum aynıdır: örneğin A'ya B'den 6 km daha uzak olan bütün noktalar bir eğri, bir hiperbol oluşturur; fark sıfırsa eğri, iki alıcının tam ortasından geçen düz çizgidir. İkinci bir alıcı çifti ikinci bir eğri çizer; yayıcı eğrilerin kesiştiği yerdedir. Harita üzerinde bunun için en az üç alıcı gerekir. Bazı geometrilerde iki eğri iki noktada kesişir; doğru kesişimi seçmek için dördüncü bir alıcı ya da bir kerteriz gerekir.",
    s2: "Neye ihtiyaç duyar",
    s2p1: "Birincisi, birbirinden uzak alıcılar; genellikle onlarca kilometre. İkincisi, **ortak ve hassas bir saat**: 10 ns'lik zamanlama hatası 3 m yol farkı demektir, geometri de bunu yerde katlar. Üçüncüsü, iki alıcının **aynı darbeyi** ölçtüğünden emin olmak. Bir radar saniyede binlerce, birbirinin neredeyse aynısı darbe gönderir; bir darbeyi alıcılar arasında eşleştirmek başlı başına bir ilişkilendirme sorunudur.",
    s2p2: "Alıcıların ölçümlerini birbirine iletmesi de gerekir; yani veri bağı sistemin bir parçasıdır. Her alıcının kendi konumu da metreler düzeyinde bilinmelidir.",
    s3: "Kerterizle karşılaştırma",
    s3p1: "TDOA yön bulma anteni gerektirmez; sıradan bir anten ile iyi bir saat yeter. Çok doğru olabilir: kesiştirilen kerterizlerin kilometreler verdiği yerde onlarca metre verir, üstelik tek bir darbeyle çalışabilir. Bedeli, eş zamanlanmış birkaç platform ve aralarındaki bağdır. Yöntemin eşlikçisi FDOA'dır: alıcılar hareket ediyorsa aynı sinyal onlara biraz farklı frekanslarda ulaşır ve bu fark konumu daha da daraltır (bu, PRI örüntüleri dersindeki Doppler kaymasıdır; radarların hız ölçmesini sağlayan etkinin aynısı).",
    s3p2: "İki yöntemin ortak bir yanı vardır: geometri. Alıcıların çevrelediği bir yayıcının yeri iyi bulunur; alıcıların çok dışında kalan bir yayıcının yeri ise, tıpkı neredeyse paralel kerterizlerde olduğu gibi, uzun ve ince bir alana yayılır.",
    tryTitle: "eşit zaman farkı eğrileri",
    tryIntro: "Üç alıcının (A, B, C) ve bir yayıcının bulunduğu bir harita. Alttaki şerit aynı darbenin her alıcıya ne zaman ulaştığını gösterir. Düz eğri, A–B zaman farkı yayıcınınkiyle aynı olan bütün noktaları birleştirir; kesikli eğri aynı şeyi A–C için yapar. Artı değer darbenin A'ya daha geç ulaştığını, yani yayıcının öteki alıcıya daha yakın olduğunu gösterir. Zamanlama hatası bandı bu ölçekte görülebilsin diye gerçeğinden **100 kat geniş** çizilmiştir; şeklin altındaki sayılar gerçek değerlerdir.",
    figure: "Üç alıcı ve bir yayıcı, A–B ve A–C çiftleri için eşit zaman farkı hiperbolleri ve darbenin her alıcıya varış anını gösteren şerit",
    emitter: "yayıcı",
    legAB: "eşit A–B farkı",
    legAC: "eşit A–C farkı",
    legBand: "zamanlama hatası (×100)",
    arrive: "Aynı darbenin varışı, ilk alıcıdan sonra geçen süre",
    cX: "Yayıcı doğu–batı",
    cY: "Yayıcı kuzey–güney",
    cErr: "Zamanlama hatası",
    cPair2: "İkinci çift (A–C)",
    rTdoa: (p: string) => `TDOA ${p}`,
    rPath: (p: string) => `Yol farkı ${p}`,
    rUnc: "Konum belirsizliği",
    rNone: "belirlenemiyor: bütün bir eğri",
    t1: "Yayıcıyı A–B zaman farkının sıfır olduğu yere götürün. Yayıcı o zaman A ile B'ye eşit uzaklıktadır ve eğri, ikisinin tam ortasından geçen **düz bir çizgiye** dönüşür.",
    t2: "İkinci çifti kapatın. Geriye kalan tek eğri yayıcıdan geçer, ama sayısız başka noktadan da geçer: **tek çift konum vermez**.",
    t3: "İkinci çifti yeniden açın ve zamanlama hatasını 100 ns ya da üzerine çıkarın. Her eğri bir banda dönüşür; yayıcı bantların örtüştüğü alanın herhangi bir yerinde olabilir.",
    t4: "Hata 100 ns ya da üzerindeyken yayıcıyı alıcıların epeyce dışına, haritanın bir köşesine doğru götürün. Aynı zamanlama hatası artık yerde **300 m ya da daha fazlasına** mal olur.",
    where: [
      "**Yer konuşlu pasif gözetleme sistemleri**, birbirinden onlarca kilometre uzağa birkaç istasyon yerleştirir ve uçakları, kendileri hiç yayın yapmadan, radar ve transponder darbelerinden izler.",
      "Kol hâlinde uçan uçaklar ya da uydular, yeryüzündeki yayıcıların yerini bulmak için TDOA'yı FDOA ile birlikte kullanır.",
      "Aynı ilke sivil havacılıkta da kullanılır: havalimanlarındaki multilaterasyon sistemleri, uçakların yerini transponder yanıtlarının varış zamanlarından bulur.",
    ],
    inSoftware: [
      "Farklı alıcıların zaman damgaları tek bir zaman tabanında ve yeterince ince olmalıdır. Başlangıç anından beri geçen saniyeyi tutan bir float64 bugün ancak 240 ns dolayında çözünürlük verir; zamanı **tam sayı sayaç** olarak taşıyın (nanosaniye ya da alıcı tiki).",
      "Fark almadan önce iki kaydın aynı darbe olduğundan emin olun: PW ve RF değerlerini de karşılaştırın; PRI'sı kısa olan, pencereye birkaç darbesi sığan katarlarda belirsizliği çözün.",
      "İşe yarar bir tutarlılık denetimi: zaman farkı, iki alıcı arasındaki yolun süresini hiçbir zaman aşamaz (40 km yaklaşık 133 µs eder). Daha büyük bir değer yanlış eşleşmeyi ya da saat arızasını gösterir.",
      "Kayıtlar veri bağından gecikmeli ve sırasız gelir. Kayıtları sürecinize ulaştıkları zamana göre değil, ölçüm zamanlarına göre eşleyin.",
    ],
    keys: [
      "Zaman farkı, yayıcının bir alıcıya ötekinden ne kadar **daha uzak** olduğunu söyler: 1 µs yaklaşık 300 m eder.",
      "Bir alıcı çifti bir eğri verir; konum için en az iki çift gerekir.",
      "Her şey ortak saate ve aynı darbenin eşleştirilmesine dayanır. Nanosaniyeler metre demektir.",
    ],
    f1: "yol farkı = c · zaman farkı; c ≈ 300 m/µs = 0,3 m/ns",
    f2: "|zaman farkı| ≤ alıcılar arası uzaklık / c",
    f3: "Bir eğriye dik yöndeki hata ≈ c · zamanlama hatası / (2 · sin(γ/2)); γ, yayıcıdan bakıldığında iki alıcı arasındaki açıdır. Uzakta γ küçülür, hata büyür.",
  },
});

type Pt = [number, number];

/** Speed of light in km per microsecond. */
const C_KM_US = 0.299792458;
const RX: Record<"A" | "B" | "C", Pt> = { A: [-20, -15], B: [20, -15], C: [0, 20] };
const START = { x: 14, y: 6, err: 0 };
/** The band is drawn this many times wider than true, so that it shows at map scale. */
const EXAGGERATE = 100;
const R_MAX = 420;

const dist = (p: Pt, q: Pt) => Math.max(1e-6, Math.hypot(p[0] - q[0], p[1] - q[1]));
/** How much farther `p` is from `f1` than from `f2`, in km. */
const pathDiff = (p: Pt, f1: Pt, f2: Pt) => dist(p, f1) - dist(p, f2);
const signed = (v: number, digits: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(digits)}`;

/** Points of the hyperbola branch on which the distance to `f1` exceeds the distance to `f2` by `d` km. */
function branch(f1: Pt, f2: Pt, d: number): Pt[] {
  const vx = f2[0] - f1[0];
  const vy = f2[1] - f1[1];
  const D = Math.hypot(vx, vy);
  const dd = Math.max(-0.995 * D, Math.min(0.995 * D, d));
  const base = Math.atan2(vy, vx);
  const t0 = Math.acos(dd / D);
  const n = 140;
  const pts: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((2 * Math.PI - 2 * t0) * i) / n;
    const den = 2 * (dd - D * Math.cos(t));
    const r = den > 1e-9 ? Math.min(R_MAX, (D * D - dd * dd) / den) : R_MAX;
    pts.push([f2[0] + r * Math.cos(base + t), f2[1] + r * Math.sin(base + t)]);
  }
  return pts;
}

/** Direction and rate at which the path difference changes around `p` (per km moved). */
function gradient(p: Pt, f1: Pt, f2: Pt): Pt {
  const r1 = dist(p, f1);
  const r2 = dist(p, f2);
  return [(p[0] - f1[0]) / r1 - (p[0] - f2[0]) / r2, (p[1] - f1[1]) / r1 - (p[1] - f2[1]) / r2];
}

/** The point where path difference A–B equals `d1` and A–C equals `d2`, searched from `start`. */
function solve(start: Pt, d1: number, d2: number): Pt | null {
  let p = start;
  for (let i = 0; i < 25; i++) {
    const g1 = gradient(p, RX.A, RX.B);
    const g2 = gradient(p, RX.A, RX.C);
    const det = g1[0] * g2[1] - g1[1] * g2[0];
    if (Math.abs(det) < 1e-9) return null;
    const e1 = d1 - pathDiff(p, RX.A, RX.B);
    const e2 = d2 - pathDiff(p, RX.A, RX.C);
    const sx = (e1 * g2[1] - e2 * g1[1]) / det;
    const sy = (g1[0] * e2 - g2[0] * e1) / det;
    const step = Math.hypot(sx, sy);
    const k = step > 15 ? 15 / step : 1;
    p = [p[0] + sx * k, p[1] + sy * k];
    if (!Number.isFinite(p[0]) || Math.hypot(p[0], p[1]) > R_MAX) return null;
    if (step < 1e-4) return p;
  }
  return null;
}

function Body() {
  const m = useMessages(M);
  const [x, setX] = useState(START.x);
  const [y, setY] = useState(START.y);
  const [err, setErr] = useState(START.err);
  const [pair2, setPair2] = useState(true);

  const E: Pt = [x, y];
  const dAB = pathDiff(E, RX.A, RX.B);
  const dAC = pathDiff(E, RX.A, RX.C);
  const tAB = dAB / C_KM_US;
  const tAC = dAC / C_KM_US;

  // True position uncertainty: how far the crossing moves when each difference is off by the timing error.
  const errKm = err * 1e-3 * C_KM_US;
  const g1 = gradient(E, RX.A, RX.B);
  const g2 = gradient(E, RX.A, RX.C);
  const det = g1[0] * g2[1] - g1[1] * g2[0];
  const shift = (s1: number, s2: number) => Math.hypot((s1 * g2[1] - s2 * g1[1]) / det, (g1[0] * s2 - g2[0] * s1) / det);
  const uncM = Math.abs(det) < 1e-9 ? Infinity : Math.max(shift(1, 1), shift(1, -1)) * errKm * 1000;

  const controls = (
    <>
      <SliderField label={m.cX} value={x} onChange={setX} min={-55} max={55} display={`${signed(x, 0)} km`} />
      <SliderField label={m.cY} value={y} onChange={setY} min={-40} max={55} display={`${signed(y, 0)} km`} />
      <SliderField label={m.cErr} value={err} onChange={setErr} min={0} max={200} step={10} display={`±${err} ns`} />
      <Checkbox checked={pair2} onChange={setPair2} label={m.cPair2} />
    </>
  );

  return (
    <>
      <Section title={m.s1}>
        <P>{m.s1p1}</P>
        <P>{m.s1p2}</P>
      </Section>

      <Section title={m.s2}>
        <P>{m.s2p1}</P>
        <P>{m.s2p2}</P>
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
          { id: "bisector", text: m.t1, met: Math.abs(dAB) < 0.15 },
          { id: "one-pair", text: m.t2, met: !pair2 },
          { id: "band", text: m.t3, met: pair2 && err >= 100 },
          { id: "far", text: m.t4, met: pair2 && err >= 100 && uncM >= 300 },
        ]}
      >
        <Stage height={452} label={m.figure}>
          {(w) => {
            const mapH = 356;
            const s = Math.min(w / 124, mapH / 110);
            const px = (v: number) => w / 2 + v * s;
            const py = (v: number) => mapH / 2 + (8 - v) * s;
            const line = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${px(p[0]).toFixed(1)} ${py(p[1]).toFixed(1)}`).join("");
            const drawKm = errKm * EXAGGERATE;
            const band = (f2: Pt, d: number) => line(branch(RX.A, f2, d + drawKm)) + line(branch(RX.A, f2, d - drawKm).reverse()).replace("M", "L") + "Z";
            const corners =
              pair2 && err > 0
                ? [
                    [1, 1],
                    [1, -1],
                    [-1, -1],
                    [-1, 1],
                  ].map(([a, b]) => solve(E, dAB + a * drawKm, dAC + b * drawKm))
                : [];
            const region = corners.length === 4 && corners.every((c) => c !== null) ? (corners as Pt[]) : null;
            const emLeft = px(x) > w - 64;
            // Arrival strip.
            const tA = dist(E, RX.A) / C_KM_US;
            const tB = dist(E, RX.B) / C_KM_US;
            const tC = dist(E, RX.C) / C_KM_US;
            const first = Math.min(tA, tB, tC);
            const sx0 = 30;
            const sx1 = w - 44;
            const tx = (t: number) => sx0 + (t / 150) * (sx1 - sx0);
            const rows: [string, number][] = [
              ["A", tA - first],
              ["B", tB - first],
              ["C", tC - first],
            ];
            return (
              <>
                <clipPath id="tdoa-map">
                  <rect x={0} y={0} width={w} height={mapH} />
                </clipPath>
                <g clipPath="url(#tdoa-map)">
                  {err > 0 && <path d={band(RX.B, dAB)} fill={INK.accent} fillOpacity={0.16} />}
                  {err > 0 && pair2 && <path d={band(RX.C, dAC)} fill={INK.accent} fillOpacity={0.16} />}
                  {(["A", "B", "C"] as const).map((k) => (
                    <line key={k} x1={px(x)} y1={py(y)} x2={px(RX[k][0])} y2={py(RX[k][1])} stroke={INK.frame} />
                  ))}
                  <path d={line(branch(RX.A, RX.B, dAB))} fill="none" stroke={INK.ink} strokeWidth={1.75} />
                  {pair2 && <path d={line(branch(RX.A, RX.C, dAC))} fill="none" stroke={INK.ink} strokeWidth={1.75} strokeDasharray="8 4" />}
                  {region && <path d={line(region) + "Z"} fill="none" stroke={INK.accent} strokeWidth={1.75} />}
                  {(["A", "B", "C"] as const).map((k) => (
                    <g key={k}>
                      <rect x={px(RX[k][0]) - 5} y={py(RX[k][1]) - 5} width={10} height={10} fill={INK.ink} stroke={INK.paper} />
                      <text x={px(RX[k][0])} y={py(RX[k][1]) + (k === "C" ? -10 : 20)} textAnchor="middle" fill={INK.ink} fontWeight={600} stroke={INK.paper} strokeWidth={4} paintOrder="stroke">
                        {k}
                      </text>
                    </g>
                  ))}
                  <path d={`M${px(x)} ${py(y) - 6} l6 6 l-6 6 l-6 -6 z`} fill={INK.accent} stroke={INK.paper} />
                  <text x={px(x) + (emLeft ? -11 : 11)} y={py(y) + 4} textAnchor={emLeft ? "end" : "start"} fill={INK.ink} fontWeight={600} stroke={INK.paper} strokeWidth={4} paintOrder="stroke">
                    {m.emitter}
                  </text>
                </g>
                <g stroke={INK.paper} strokeWidth={4} paintOrder="stroke">
                  <text x={44} y={18} fill={INK.muted}>
                    {m.legAB}
                  </text>
                  <text x={44} y={34} fill={INK.muted}>
                    {m.legAC}
                  </text>
                  <text x={44} y={50} fill={INK.muted}>
                    {m.legBand}
                  </text>
                </g>
                <line x1={10} x2={38} y1={14} y2={14} stroke={INK.ink} strokeWidth={1.75} />
                <line x1={10} x2={38} y1={30} y2={30} stroke={INK.ink} strokeWidth={1.75} strokeDasharray="8 4" />
                <rect x={10} y={40} width={28} height={12} fill={INK.accent} fillOpacity={0.16} stroke={INK.accent} />
                <path d={`M${w - 14 - 20 * s} ${mapH - 10} v-5 v5 h${20 * s} v-5`} fill="none" stroke={INK.ink} />
                <text x={w - 14 - 10 * s} y={mapH - 19} textAnchor="middle" fill={INK.tick} stroke={INK.paper} strokeWidth={4} paintOrder="stroke">
                  20 km
                </text>

                <line x1={0} x2={w} y1={mapH} y2={mapH} stroke={INK.grid} />
                <text x={10} y={mapH + 16} fill={INK.muted}>
                  {m.arrive}
                </text>
                {rows.map(([name, t], i) => {
                  const ry = mapH + 34 + i * 15;
                  return (
                    <g key={name}>
                      <text x={10} y={ry + 4} fill={INK.ink} fontWeight={600}>
                        {name}
                      </text>
                      <line x1={sx0} x2={sx1} y1={ry} y2={ry} stroke={INK.grid} />
                      <rect x={tx(t) - 1.5} y={ry - 6} width={3} height={12} fill={INK.accent} />
                    </g>
                  );
                })}
                {[0, 50, 100, 150].map((t) => (
                  <g key={t}>
                    <line x1={tx(t)} x2={tx(t)} y1={mapH + 72} y2={mapH + 76} stroke={INK.frame} />
                    <text x={tx(t)} y={mapH + 89} textAnchor="middle" fill={INK.tick}>
                      {t}
                    </text>
                  </g>
                ))}
                <line x1={sx0} x2={sx1} y1={mapH + 72} y2={mapH + 72} stroke={INK.frame} />
                <text x={sx1 + 16} y={mapH + 89} fill={INK.tick}>
                  µs
                </text>
              </>
            );
          }}
        </Stage>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rTdoa("A–B"), v: `${signed(tAB, 1)} µs` },
              { k: m.rPath("A–B"), v: `${signed(dAB, 2)} km` },
              ...(pair2
                ? [
                    { k: m.rTdoa("A–C"), v: `${signed(tAC, 1)} µs` },
                    { k: m.rPath("A–C"), v: `${signed(dAC, 2)} km` },
                  ]
                : []),
              pair2 ? { k: m.rUnc, v: Number.isFinite(uncM) ? `±${uncM.toFixed(0)} m` : "–", tone: uncM >= 300 ? ("warn" as const) : undefined } : { k: m.rUnc, v: m.rNone, tone: "warn" as const },
            ]}
          />
        </div>
      </Try>

      <Usage where={m.where} inSoftware={m.inSoftware} />
      <KeyPoints points={m.keys} />
      <Formula>
        <p>{m.f1}</p>
        <p>{m.f2}</p>
        <p>{m.f3}</p>
      </Formula>
    </>
  );
}

export const lesson: LessonDef = {
  id: ID,
  module: "location",
  minutes: 9,
  title: { en: "Location from time differences", tr: "Zaman farkıyla konumlandırma" },
  summary: {
    en: "Why a difference in arrival time draws a curve, and what timing error costs.",
    tr: "Varış zamanı farkı neden bir eğri çizer ve zamanlama hatası neye mal olur.",
  },
  taskIds: ["bisector", "one-pair", "band", "far"],
  quiz: [
    {
      id: "tdoa.q1",
      correct: 3,
      text: {
        en: {
          question: "Two receivers record the same pulse at exactly the same time. What does this tell you about the emitter?",
          options: ["It is at the midpoint between the two receivers", "It is very far away", "Nothing; a zero difference carries no information", "It is somewhere on the line of points equally far from both receivers"],
          explanation: "A zero time difference means equal distances, and all points equally far from two receivers form the straight line midway between them. That is a whole line, not a point: a second pair of receivers is needed to fix the position.",
        },
        tr: {
          question: "İki alıcı aynı darbeyi tam olarak aynı anda kaydediyor. Bu, yayıcı hakkında ne söyler?",
          options: ["Yayıcı iki alıcının tam orta noktasındadır", "Yayıcı çok uzaktadır", "Hiçbir şey; sıfır fark bilgi taşımaz", "Yayıcı, iki alıcıya eşit uzaklıktaki noktaların oluşturduğu doğru üzerinde bir yerdedir"],
          explanation: "Sıfır zaman farkı eşit uzaklık demektir; iki alıcıya eşit uzaklıktaki bütün noktalar da ikisinin ortasından geçen düz çizgiyi oluşturur. Bu bir nokta değil, bütün bir doğrudur: konumu belirlemek için ikinci bir alıcı çifti gerekir.",
        },
      },
    },
    {
      id: "tdoa.q2",
      correct: 0,
      text: {
        en: {
          question: "Two receivers are 30 km apart. Your software pairs two PDW records as the same pulse and computes a time difference of 250 µs. What do you conclude?",
          options: ["The match or the clocks are wrong: the difference cannot exceed about 100 µs", "The emitter is about 75 km away", "The emitter is 250 µs behind the nearer receiver", "The emitter lies on the line through the two receivers"],
          explanation: "The path difference can never be larger than the distance between the receivers. 30 km is about 100 µs of travel time, so 250 µs is physically impossible: either two different pulses were paired or the timestamps are not on a common time base.",
        },
        tr: {
          question: "İki alıcı arasında 30 km var. Yazılımınız iki DTK kaydını aynı darbe olarak eşleştiriyor ve 250 µs zaman farkı hesaplıyor. Ne sonuç çıkarırsınız?",
          options: ["Eşleştirme ya da saatler hatalı: fark yaklaşık 100 µs'yi aşamaz", "Yayıcı yaklaşık 75 km uzaktadır", "Yayıcı yakın alıcının 250 µs gerisindedir", "Yayıcı iki alıcıdan geçen doğrunun üzerindedir"],
          explanation: "Yol farkı hiçbir zaman alıcılar arasındaki uzaklıktan büyük olamaz. 30 km yaklaşık 100 µs'lik yol süresi eder; dolayısıyla 250 µs fiziksel olarak olanaksızdır: ya iki farklı darbe eşleştirilmiştir ya da zaman damgaları ortak bir zaman tabanında değildir.",
        },
      },
    },
  ],
  glossary: ["toa", "association"],
  pages: ["/analyze/signal"],
  Body,
};

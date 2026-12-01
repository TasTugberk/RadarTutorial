"use client";
import { useState } from "react";
import { INK, KeyPoints, P, Readouts, Section, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { Checkbox } from "@/components/ui/Fields";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "location";

const M = messages({
  en: {
    s1: "One bearing is a line",
    s1p1: "Knowing that a radar is out there is not enough. Where it is decides whether it can reach you, whether to turn away, and whether anyone can find it. A passive receiver gets a direction, not a distance. On a map, one bearing is therefore a line drawn from the receiver: the emitter is somewhere along it, 20 km away or 200. A second bearing taken from **a different place** draws a second line, and the two cross at one point. Finding a position this way is called **triangulation**.",
    s1p2: "The second place does not have to be a second platform. A single aircraft or ship can take bearings one after another as it moves along its track and cross them with each other. This works only if the emitter stays where it is and keeps transmitting in the meantime. In the figure below, station B can just as well be the same aircraft a few minutes later: the longer the leg it has flown, the wider the angle between its bearings.",
    s2: "The crossing is an area, not a point",
    s2p1: "Every bearing has an error, so each one is really a wedge that opens with distance: an error of 1° is about 1.7 km wide at 100 km. Two wedges overlap in an area, and the emitter can be anywhere inside it. Systems summarise this area as an **error ellipse**: a long axis, a short axis and an orientation.",
    s2p2: "More bearings shrink the area, whether they come from a third station or from many measurements averaged over time.",
    s3: "Geometry decides the shape",
    s3p1: "What matters most is the angle at which the bearings cross. Near 90° the area is small and roundish. When the bearings are **almost parallel**, the wedges overlap along a long, thin strip: the direction to the emitter is known well, but its range is not. This happens when the emitter is far away compared with the distance between the stations (the **baseline**), or when it lies nearly in line with them.",
    s3p2: "The remedy is geometric too: a longer baseline, a station off to one side, or flying on until the bearing has changed enough. Better bearing accuracy helps, but it cannot rescue a poor geometry.",
    tryTitle: "crossing bearings",
    tryIntro: "A map seen from above. Stations A and B each measure a bearing to the emitter; think of B as the same platform at a later time, if you like, and the baseline as the distance it has flown. Each bearing is drawn with its error as a wedge between two dashed lines; the shaded area is where the wedges overlap, that is, where the emitter may be. In this figure the wedges are centred on the true direction; in reality the measured bearings are off as well, so the crossing point itself wanders inside such an area.",
    figure: "Map with two or three stations, their bearing wedges to an emitter and the shaded area where the wedges overlap",
    north: "N",
    emitter: "emitter",
    area: "uncertainty area",
    cDist: "Emitter distance ahead",
    cSide: "Emitter position sideways",
    cBase: "Baseline A to B",
    cErr: "Bearing error",
    cThird: "Third station (C)",
    rBrg: (s: string) => `Bearing from ${s}`,
    rCross: "Crossing angle",
    rCrossBest: "Crossing angle (best pair)",
    rSize: "Uncertainty area (length × width)",
    rAreaKm: "Area",
    open: "open-ended: range not determined",
    t1: "Reduce the bearing error to ±1° or less. The area shrinks in step with the error.",
    t2: "With the third station off, move the emitter away until the crossing angle is below **20°**. The area stretches along the bearings: direction is still good, **range is not**.",
    t3: "Leave the emitter there and switch the third station on. A bearing from the side cuts the long strip short.",
    t4: "With the emitter at 100 km or beyond, lengthen the baseline until the crossing angle of A and B is above **35°** again.",
    where: [
      "**Maritime patrol and ES aircraft** locate a radar by taking bearings along their track for minutes; the longer the leg flown, the better the crossing angle.",
      "**Ground-based ES stations** are sited tens of kilometres apart on purpose, so that their bearings cross at a wide angle over the area of interest.",
      "Ships in a group share their bearings to the same emitter over a data link and cross them, since a single ship can hardly open the angle by itself.",
    ],
    inSoftware: [
      "A location result is not just latitude and longitude. It comes with an **error ellipse** (semi-major axis, semi-minor axis, orientation); display and compare it as an area.",
      "Bearings to be crossed must share one reference (true north) and each must be paired with the platform position **at the time it was measured**. A stale position shifts the whole line.",
      "An emitter that jumps about on the map is often poor geometry, not a bug: with nearly parallel bearings, a fraction of a degree moves the crossing by kilometres.",
      "Nearly parallel bearings can cross behind the stations or not at all. The solver has to detect this and report no position instead of a nonsense one.",
    ],
    keys: [
      "One bearing is a line. A position needs bearings from **different places** that cross.",
      "Each bearing is a wedge, so the result is an area, reported as an error ellipse.",
      "Geometry sets the shape of the area: a wide crossing angle gives a small one, nearly parallel bearings leave the range open.",
    ],
  },
  tr: {
    s1: "Tek kerteriz bir doğrudur",
    s1p1: "Dışarıda bir radarın bulunduğunu bilmek yetmez. Nerede olduğu; size erişip erişemeyeceğini, rotadan dönmeniz gerekip gerekmediğini ve başkalarının onu bulup bulamayacağını belirler. Pasif alıcı yön verir, uzaklık vermez. Bu yüzden haritada tek bir kerteriz, alıcıdan çıkan bir doğrudur: yayıcı bu doğrunun üzerinde bir yerdedir, 20 km ötede de olabilir, 200 km ötede de. **Başka bir yerden** alınan ikinci kerteriz ikinci bir doğru çizer ve iki doğru bir noktada kesişir. Konumun bu yolla bulunmasına **kerteriz kesiştirme** denir.",
    s1p2: "İkinci yerin ikinci bir platform olması gerekmez. Tek bir uçak ya da gemi, rotası boyunca ilerlerken art arda kerteriz alıp bunları birbiriyle kesiştirebilir. Bunun için yayıcının o sürede yerinde durması ve yayınını sürdürmesi gerekir. Aşağıdaki şekilde B istasyonu, aynı uçağın birkaç dakika sonraki konumu da olabilir: uçulan bacak ne kadar uzunsa kerterizler arasındaki açı o kadar geniş olur.",
    s2: "Kesişim bir nokta değil, bir alandır",
    s2p1: "Her kerterizin bir hatası vardır; dolayısıyla her kerteriz aslında uzaklıkla açılan bir kamadır: 1°'lik hata 100 km'de yaklaşık 1,7 km genişliğe karşılık gelir. İki kama bir alanda örtüşür ve yayıcı bu alanın içinde herhangi bir yerde olabilir. Sistemler bu alanı **hata elipsi** olarak özetler: bir uzun eksen, bir kısa eksen ve bir yönelim.",
    s2p2: "Kerteriz sayısı arttıkça alan küçülür; ek kerterizler üçüncü bir istasyondan da gelebilir, zaman içinde alınıp ortalanan çok sayıda ölçümden de.",
    s3: "Alanın biçimini geometri belirler",
    s3p1: "En önemli etken kerterizlerin kesişme açısıdır. Açı 90°'ye yakınken alan küçük ve yuvarlağa yakındır. Kerterizler **neredeyse paralel** olduğunda kamalar uzun, ince bir şerit boyunca örtüşür: yayıcının yönü iyi bilinir, menzili bilinmez. Yayıcı, istasyonlar arasındaki uzaklığa (**baz hattına**) göre çok uzaktaysa ya da istasyonlarla neredeyse aynı doğrultudaysa bu durum ortaya çıkar.",
    s3p2: "Çaresi de geometridedir: daha uzun bir baz hattı, yana yerleştirilmiş bir istasyon ya da kerteriz yeterince değişene kadar uçmayı sürdürmek. Kerteriz doğruluğunu artırmak işe yarar, ama kötü bir geometriyi kurtaramaz.",
    tryTitle: "kerterizleri kesiştirmek",
    tryIntro: "Yukarıdan bakılan bir harita. A ve B istasyonlarının her biri yayıcıya bir kerteriz ölçer; isterseniz B'yi aynı platformun daha sonraki konumu, baz hattını da o arada uçtuğu yol olarak düşünün. Her kerteriz, hatasıyla birlikte iki kesikli çizgi arasında bir kama olarak çizilmiştir; taralı alan kamaların örtüştüğü, yani yayıcının bulunabileceği yerdir. Bu şekilde kamalar gerçek yönü ortalar; gerçekte ölçülen kerterizler de saptığı için kesişim noktasının kendisi böyle bir alanın içinde gezinir.",
    figure: "İki ya da üç istasyon, bunlardan yayıcıya uzanan kerteriz kamaları ve kamaların örtüştüğü taralı alanı gösteren harita",
    north: "K",
    emitter: "yayıcı",
    area: "belirsizlik alanı",
    cDist: "Yayıcının ilerideki uzaklığı",
    cSide: "Yayıcının yana konumu",
    cBase: "A ile B arası baz hattı",
    cErr: "Kerteriz hatası",
    cThird: "Üçüncü istasyon (C)",
    rBrg: (s: string) => `${s} kerterizi`,
    rCross: "Kesişme açısı",
    rCrossBest: "Kesişme açısı (en iyi çift)",
    rSize: "Belirsizlik alanı (boy × en)",
    rAreaKm: "Alan",
    open: "ucu açık: menzil belirlenemiyor",
    t1: "Kerteriz hatasını ±1° ya da altına indirin. Alan, hatayla aynı oranda küçülür.",
    t2: "Üçüncü istasyon kapalıyken yayıcıyı, kesişme açısı **20°'nin** altına inene kadar uzaklaştırın. Alan kerterizler boyunca uzar: yön hâlâ iyidir, **menzil iyi değildir**.",
    t3: "Yayıcıyı orada bırakıp üçüncü istasyonu açın. Yandan gelen kerteriz uzun şeridi kısa keser.",
    t4: "Yayıcı 100 km ya da daha uzaktayken baz hattını, A ile B'nin kesişme açısı yeniden **35°'nin** üzerine çıkana kadar uzatın.",
    where: [
      "**Deniz karakol ve ED uçakları** bir radarın yerini, rotaları boyunca dakikalarca kerteriz alarak bulur; uçulan bacak uzadıkça kesişme açısı iyileşir.",
      "**Yer konuşlu ED istasyonları** bilerek birbirinden onlarca kilometre uzağa yerleştirilir; böylece kerterizleri ilgi bölgesinin üzerinde geniş açıyla kesişir.",
      "Aynı görev grubundaki gemiler aynı yayıcıya ait kerterizlerini veri bağı üzerinden paylaşıp kesiştirir; çünkü tek bir gemi açıyı kendi başına pek açamaz.",
    ],
    inSoftware: [
      "Konum sonucu yalnızca enlem ve boylam değildir. Yanında bir **hata elipsi** gelir (yarı büyük eksen, yarı küçük eksen, yönelim); sonucu bir alan olarak gösterin ve karşılaştırın.",
      "Kesiştirilecek kerterizler aynı referansta (gerçek kuzey) olmalı ve her biri platformun **ölçüm anındaki** konumuyla eşlenmelidir. Bayat bir konum bütün doğruyu kaydırır.",
      "Haritada oradan oraya sıçrayan bir yayıcı çoğu zaman yazılım hatası değil, kötü geometridir: neredeyse paralel kerterizlerde derecenin küçük bir kesri kesişimi kilometrelerce oynatır.",
      "Neredeyse paralel kerterizler istasyonların arkasında kesişebilir ya da hiç kesişmeyebilir. Çözücü bunu fark etmeli ve anlamsız bir konum yerine konum bildirmemelidir.",
    ],
    keys: [
      "Tek kerteriz bir doğrudur. Konum için **farklı yerlerden** alınmış, kesişen kerterizler gerekir.",
      "Her kerteriz bir kamadır; bu yüzden sonuç bir alandır ve hata elipsi olarak bildirilir.",
      "Alanın biçimini geometri belirler: geniş kesişme açısı küçük alan verir, neredeyse paralel kerterizler menzili açık bırakır.",
    ],
  },
});

type Pt = [number, number];

const START = { dist: 50, side: 10, base: 40, err: 3 };
const STATION_C: Pt = [65, 55];
const BIG = 600;
const RAD = Math.PI / 180;

/** Keep the part of a convex polygon on the left of the line through `s` along `u` (or the right, for sign −1). */
function clip(poly: Pt[], s: Pt, u: Pt, sign: 1 | -1): Pt[] {
  const side = (p: Pt) => sign * (u[0] * (p[1] - s[1]) - u[1] * (p[0] - s[0]));
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const da = side(a);
    const db = side(b);
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

/** The area consistent with every station's bearing to `e`, each taken with an error of ±errDeg. */
function overlap(stations: Pt[], e: Pt, errDeg: number): Pt[] {
  let poly: Pt[] = [
    [-BIG, -BIG],
    [BIG, -BIG],
    [BIG, BIG],
    [-BIG, BIG],
  ];
  for (const s of stations) {
    const th = Math.atan2(e[1] - s[1], e[0] - s[0]);
    const lo = th - errDeg * RAD;
    const hi = th + errDeg * RAD;
    poly = clip(poly, s, [Math.cos(lo), Math.sin(lo)], 1);
    poly = clip(poly, s, [Math.cos(hi), Math.sin(hi)], -1);
  }
  return poly;
}

/** Longest extent of a polygon and its extent at right angles to that, plus its area. */
function measure(poly: Pt[]) {
  let len = 0;
  let ux = 1;
  let uy = 0;
  for (const a of poly)
    for (const b of poly) {
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d > len) {
        len = d;
        ux = (b[0] - a[0]) / d;
        uy = (b[1] - a[1]) / d;
      }
    }
  const across = poly.map((p) => -uy * p[0] + ux * p[1]);
  let area = 0;
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    area += a[0] * b[1] - b[0] * a[1];
  });
  return { len, wid: poly.length ? Math.max(...across) - Math.min(...across) : 0, area: Math.abs(area) / 2, open: poly.some((p) => Math.abs(p[0]) > BIG - 1 || Math.abs(p[1]) > BIG - 1) };
}

/** Angle at which the bearings from two stations cross at `e`, folded into 0..90°. */
function crossing(a: Pt, b: Pt, e: Pt): number {
  const d = Math.abs(Math.atan2(e[1] - a[1], e[0] - a[0]) - Math.atan2(e[1] - b[1], e[0] - b[0])) / RAD;
  const f = d > 180 ? 360 - d : d;
  return f > 90 ? 180 - f : f;
}

const bearingOf = (s: Pt, e: Pt) => (Math.atan2(e[0] - s[0], e[1] - s[1]) / RAD + 360) % 360;
const deg31 = (d: number) => `${d.toFixed(1).padStart(5, "0")}°`;

function Body() {
  const m = useMessages(M);
  const [dist, setDist] = useState(START.dist);
  const [side, setSide] = useState(START.side);
  const [base, setBase] = useState(START.base);
  const [err, setErr] = useState(START.err);
  const [third, setThird] = useState(false);

  const A: Pt = [-base / 2, 0];
  const B: Pt = [base / 2, 0];
  const E: Pt = [side, dist];
  const stations = third ? [A, B, STATION_C] : [A, B];
  const names = ["A", "B", "C"];
  const poly = overlap(stations, E, err);
  const size = measure(poly);
  const crossAB = crossing(A, B, E);
  const cross = third ? Math.max(crossAB, crossing(A, STATION_C, E), crossing(B, STATION_C, E)) : crossAB;

  const controls = (
    <>
      <SliderField label={m.cDist} value={dist} onChange={setDist} min={15} max={120} step={5} display={`${dist} km`} />
      <SliderField label={m.cSide} value={side} onChange={setSide} min={-50} max={50} step={5} display={`${side > 0 ? "+" : side < 0 ? "−" : ""}${Math.abs(side)} km`} />
      <SliderField label={m.cBase} value={base} onChange={setBase} min={10} max={100} step={5} display={`${base} km`} />
      <SliderField label={m.cErr} value={err} onChange={setErr} min={0.5} max={10} step={0.5} display={`±${err.toFixed(1)}°`} />
      <Checkbox checked={third} onChange={setThird} label={m.cThird} />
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
          { id: "shrink", text: m.t1, met: err <= 1 },
          { id: "stretch", text: m.t2, met: !third && crossAB < 20 },
          { id: "third", text: m.t3, met: third && crossAB < 20 },
          { id: "baseline", text: m.t4, met: dist >= 100 && crossAB >= 35 },
        ]}
      >
        <Stage height={404} label={m.figure}>
          {(w) => {
            const h = 404;
            const s = Math.min(w / 150, (h - 72) / 122);
            const px = (x: number) => w / 2 + x * s;
            const py = (y: number) => h - 38 - y * s;
            const path = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${px(p[0]).toFixed(1)} ${py(p[1]).toFixed(1)}`).join("") + "Z";
            const ray = (from: Pt, ang: number, len: number): Pt => [from[0] + Math.cos(ang) * len, from[1] + Math.sin(ang) * len];
            const emLabelLeft = px(E[0]) > w - 70;
            return (
              <>
                <path d="M16 34 V12 M11 18 L16 11 L21 18" fill="none" stroke={INK.tick} />
                <text x={16} y={48} textAnchor="middle" fill={INK.tick}>
                  {m.north}
                </text>
                <path d={path(poly)} fill={INK.accent} fillOpacity={0.22} stroke={INK.accent} strokeWidth={1.5} />
                {stations.map((st, k) => {
                  const th = Math.atan2(E[1] - st[1], E[0] - st[0]);
                  const far = ray(st, th, BIG);
                  return (
                    <g key={names[k]}>
                      {[th - err * RAD, th + err * RAD].map((a, i) => {
                        const q = ray(st, a, BIG);
                        return <line key={i} x1={px(st[0])} y1={py(st[1])} x2={px(q[0])} y2={py(q[1])} stroke={INK.tick} strokeDasharray="4 3" />;
                      })}
                      <line x1={px(st[0])} y1={py(st[1])} x2={px(far[0])} y2={py(far[1])} stroke={INK.ink} />
                    </g>
                  );
                })}
                <line x1={px(A[0])} y1={py(0) + 22} x2={px(B[0])} y2={py(0) + 22} stroke={INK.frame} />
                <path d={`M${px(A[0])} ${py(0) + 18} v8 M${px(B[0])} ${py(0) + 18} v8`} stroke={INK.frame} />
                <text x={w / 2} y={py(0) + 35} textAnchor="middle" fill={INK.tick}>
                  {base} km
                </text>
                {stations.map((st, k) => (
                  <g key={names[k]}>
                    <rect x={px(st[0]) - 5} y={py(st[1]) - 5} width={10} height={10} fill={INK.ink} stroke={INK.paper} />
                    <text x={px(st[0]) + (k === 0 ? -10 : 10)} y={py(st[1]) + 4} textAnchor={k === 0 ? "end" : "start"} fill={INK.ink} fontWeight={600} stroke={INK.paper} strokeWidth={4} paintOrder="stroke">
                      {names[k]}
                    </text>
                  </g>
                ))}
                <path d={`M${px(E[0])} ${py(E[1]) - 6} l6 6 l-6 6 l-6 -6 z`} fill={INK.ink} stroke={INK.paper} />
                <text x={px(E[0]) + (emLabelLeft ? -11 : 11)} y={py(E[1]) + 4} textAnchor={emLabelLeft ? "end" : "start"} fill={INK.ink} fontWeight={600} stroke={INK.paper} strokeWidth={4} paintOrder="stroke">
                  {m.emitter}
                </text>
                <rect x={w - 122} y={10} width={12} height={12} fill={INK.accent} fillOpacity={0.22} stroke={INK.accent} />
                <text x={w - 104} y={20} fill={INK.muted}>
                  {m.area}
                </text>
                <path d={`M12 ${h - 12} v-5 v5 h${20 * s} v-5`} fill="none" stroke={INK.ink} />
                <text x={18 + 20 * s} y={h - 10} fill={INK.tick}>
                  20 km
                </text>
              </>
            );
          }}
        </Stage>
        <div className="mt-3">
          <Readouts
            items={[
              ...stations.map((st, k) => ({ k: m.rBrg(names[k]), v: deg31(bearingOf(st, E)) })),
              { k: third ? m.rCrossBest : m.rCross, v: `${cross.toFixed(0)}°`, tone: cross < 20 ? ("warn" as const) : undefined },
              { k: m.rSize, v: size.open ? m.open : `${size.len.toFixed(1)} × ${size.wid.toFixed(1)} km`, tone: size.open ? ("warn" as const) : undefined },
              { k: m.rAreaKm, v: size.open ? "–" : `${size.area.toFixed(0)} km²` },
            ]}
          />
        </div>
      </Try>

      <Usage where={m.where} inSoftware={m.inSoftware} />
      <KeyPoints points={m.keys} />
    </>
  );
}

export const lesson: LessonDef = {
  id: ID,
  module: "location",
  minutes: 9,
  title: { en: "Location from bearings", tr: "Kerterizlerle konumlandırma" },
  summary: {
    en: "Crossing bearings from several positions, and why geometry decides the error.",
    tr: "Farklı konumlardan alınan kerterizleri kesiştirmek; hatayı neden geometri belirler.",
  },
  taskIds: ["shrink", "stretch", "third", "baseline"],
  quiz: [
    {
      id: "location.q1",
      correct: 0,
      text: {
        en: {
          question: "Two stations 10 km apart each measure a bearing, accurate to ±1°, to an emitter about 200 km away. What do you know about the emitter?",
          options: ["Its direction well, its range poorly", "Its position to within a few hundred metres", "Its range well, its direction poorly", "Nothing, because two bearings never give a position"],
          explanation: "The baseline is tiny compared with the distance, so the two bearings are almost parallel and their wedges overlap along a strip tens of kilometres long. The direction is as good as the bearings; the range is hardly constrained.",
        },
        tr: {
          question: "Aralarında 10 km bulunan iki istasyon, yaklaşık 200 km uzaktaki bir yayıcıya ±1° doğrulukla birer kerteriz ölçüyor. Yayıcı hakkında ne bilirsiniz?",
          options: ["Yönünü iyi, menzilini kötü", "Konumunu birkaç yüz metre içinde", "Menzilini iyi, yönünü kötü", "Hiçbir şey; iki kerteriz hiçbir zaman konum vermez"],
          explanation: "Baz hattı uzaklığa göre çok kısa olduğundan iki kerteriz neredeyse paraleldir ve kamalar onlarca kilometre uzunluğunda bir şerit boyunca örtüşür. Yön, kerterizler kadar iyidir; menzil ise neredeyse hiç sınırlanmaz.",
        },
      },
    },
    {
      id: "location.q2",
      correct: 2,
      text: {
        en: {
          question: "A fixed emitter far from your two stations jumps by several kilometres on the map at every update. The bearings themselves look steady to within half a degree. What should you check first?",
          options: ["Whether the emitter has changed its frequency", "Whether the map projection is wrong", "The crossing angle: with nearly parallel bearings, small errors move the crossing a long way", "Whether the PDW records arrive out of order"],
          explanation: "When bearings cross at a shallow angle, a change of a fraction of a degree slides the crossing point far along the bearings. The jump is the error ellipse showing itself; the cure is better geometry or reporting the ellipse instead of a bare point.",
        },
        tr: {
          question: "İki istasyonunuzdan uzaktaki sabit bir yayıcı, haritada her güncellemede birkaç kilometre sıçrıyor. Kerterizlerin kendisi yarım derece içinde kararlı görünüyor. Önce neye bakmalısınız?",
          options: ["Yayıcının frekans değiştirip değiştirmediğine", "Harita izdüşümünün yanlış olup olmadığına", "Kesişme açısına: neredeyse paralel kerterizlerde küçük hatalar kesişimi çok uzağa taşır", "DTK kayıtlarının sırasız gelip gelmediğine"],
          explanation: "Kerterizler dar açıyla kesiştiğinde derecenin küçük bir kesri kadar değişim, kesişim noktasını kerterizler boyunca uzağa kaydırır. Sıçrama, hata elipsinin kendini göstermesidir; çaresi daha iyi geometri ya da çıplak nokta yerine elipsi bildirmektir.",
        },
      },
    },
  ],
  glossary: ["aoa"],
  pages: ["/simulate/live"],
  Body,
};

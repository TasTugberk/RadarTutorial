"use client";
import { useState } from "react";
import { Formula, INK, KeyPoints, P, Readouts, Section, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "df";

const M = messages({
  en: {
    s1: "Direction comes from a comparison",
    s1p1: "The angle of arrival (AOA) field of a PDW record looks like any other number, but a single antenna cannot produce it. One antenna only says that a pulse arrived and how strong it was. **Direction finding (DF)** always works by comparing: the same pulse is received by several antennas, and the difference between them gives the direction.",
    s1p2: "The simplest method is **amplitude comparison**. Typically four antennas look in four directions, 90° apart; this is the usual arrangement of a radar warning receiver (RWR) on an aircraft. Each antenna hears best along its own axis and progressively worse to the sides. The antenna facing the emitter receives the pulse strongest, its neighbour somewhat weaker. How much weaker tells where the emitter lies between the two. Picture cupping your hands behind your ears: a sound from the front right is loudest in the right hand and a little quieter in the left. The *ratio* of the two loudnesses says where between them the sound came from.",
    s2: "How accurate it is",
    s2p1: "Amplitude comparison is cheap, small and fast: it gives a direction for every single pulse, over the full 360°. But it is coarse. The beams are wide, so the amplitude changes slowly with angle, and a small amplitude error turns into a large angle error. Errors of the order of 10° are typical, and they change with frequency and direction, because the antenna patterns do and because the airframe reflects. To see why this matters: at 100 km a 1° error moves the bearing line sideways by about 1.7 km, a 10° error by about 17 km. The next lesson crosses bearings to find a position, and the quality of the bearings decides how big the uncertainty area is.",
    s2p2: "More accurate methods exist. A **phase interferometer** uses the wavelength from the first lesson. A wave arriving from the side reaches the nearer of two antennas slightly before the other; that tiny gap is a fraction of a wavelength, which the receiver reads as a phase difference. Because the wavelength is only centimetres, even a small change of angle gives a measurable change of phase, so the method reaches about 1° or better; it needs several antenna spacings (baselines) to rule out ambiguous angles. A **rotating narrow-beam antenna** is accurate too, but it looks in one direction at a time, so it is slow and can miss a short emission altogether.",
    s3: "Measured against what?",
    s3p1: "The antennas are fixed to the platform, so the angle they measure is relative to the platform's nose: the **relative bearing**. An emitter at relative 090° is off the right wing, wherever the aircraft is heading. To put it on a map you need the **true bearing**, measured from north: add the platform heading to the relative bearing. When the platform turns, the relative bearing changes although the emitter has not moved. This is why pulse sorters should compare **true** bearings: otherwise a turn makes every emitter look as if it had moved, and software must convert before it clusters.",
    s3p2: "So an AOA value means little without two things: its reference (nose or north) and its error. An AOA of 047° from an RWR and one from an interferometer are not the same kind of information.",
    tryTitle: "four antennas, one direction",
    tryIntro: "Seen from above: a platform with four antennas, numbered 1 to 4, each drawn with its own lobe. The further a lobe reaches in a direction, the stronger that antenna receives from there. The bars show the amplitude of the same pulse in the four channels. The receiver takes the two strongest and works out the direction from their difference.",
    figure: "Top-down view of a platform with four antenna lobes, the true direction of the emitter and the estimated direction",
    figureBars: "Amplitude of the pulse in the four antenna channels, in dB",
    north: "N",
    nose: "nose",
    legTrue: "true direction of the emitter",
    legEst: "estimated direction (AOA)",
    barsTitle: "Amplitude in each channel (dB)",
    used: "compared pair",
    diff: (d: string) => `difference ${d} dB`,
    ant: ["Front right", "Rear right", "Rear left", "Front left"],
    cBearing: "Direction of the emitter (from north)",
    cHeading: "Platform heading",
    cImb: "Gain error of channel 1",
    cImbHint: "Channel 1 (front right) reads this much too high or too low. In real hardware each antenna's receiver chain amplifies slightly differently because of cables, temperature and ageing.",
    rTrue: "True bearing of the emitter",
    rRel: "Relative bearing (from the nose)",
    rAoa: "Measured AOA (relative)",
    rAoaTrue: "Measured AOA as true bearing",
    rErr: "Error",
    t1: "Put the emitter exactly between two antennas, for example at 090°. The two bars become **equal**, and the estimate falls on the midpoint.",
    t2: "Bring the emitter back in front of antenna 1 (around 060°) and give channel 1 a gain error of 1 dB: the estimate moves by almost 4°. Raise the gain error until the angle error exceeds **5°**.",
    t3: "Leave the gain error on and move the emitter to the rear left (around 220°). Channel 1 is no longer one of the compared pair and the error disappears: **accuracy depends on direction**.",
    t4: "Turn the platform by at least 30°. The **relative bearing** changes, the true bearing of the emitter stays where it was.",
    where: [
      "**Radar warning receivers** on aircraft use amplitude comparison with four antennas: what matters is a quick answer on which side the threat is, not a precise angle.",
      "**ES systems** on ships and on dedicated aircraft use interferometers, because their bearings are later crossed to locate the emitter and every degree counts.",
      "In sorting pulses into emitters, AOA is the most trusted field: the emitter can change its frequency and PRI from pulse to pulse, but not the direction it is in.",
    ],
    inSoftware: [
      "Find out the reference of every AOA field: relative to the nose or to north. Converting needs the platform heading **at the time of the pulse**, not the latest one.",
      "Angles wrap at 360°. Differences and averages must go through the wrap: the mean of 359° and 1° is 0°, not 180°.",
      "Carry the error figure with the value. It differs between systems, and within one system by frequency and direction; a sorting tolerance of 2° suits an interferometer and breaks an RWR.",
      "Some receivers report only a coarse sector or flag the AOA as invalid when the pulse is too weak in the second channel. Handle that case explicitly.",
    ],
    keys: [
      "Direction comes from **comparing** the same pulse between antennas: its amplitude (simple, coarse) or its phase (accurate).",
      "In amplitude comparison a 1 dB error costs several degrees.",
      "An AOA needs its reference (nose or north) and its error to be usable.",
    ],
    f1: "true bearing = (heading + relative bearing) mod 360",
    f2: "Figure model: each antenna's gain falls as −12 · (off-axis angle / beamwidth)² dB, beamwidth 90°, antennas 90° apart.",
    f3: "With this pattern the dB difference of two neighbours is linear in angle: 12 dB across 45°, that is 3.75° per dB.",
  },
  tr: {
    s1: "Yön, karşılaştırmayla bulunur",
    s1p1: "DTK kaydındaki geliş açısı (AOA) alanı öteki sayılar gibi görünür, ama tek bir anten bu sayıyı üretemez. Tek anten yalnızca bir darbenin geldiğini ve ne kadar güçlü olduğunu söyler. **Yön bulma (DF)** her zaman bir karşılaştırmaya dayanır: aynı darbe birkaç antenle alınır, yönü antenler arasındaki fark verir.",
    s1p2: "En basit yöntem **genlik karşılaştırma**dır. Genellikle dört anten, aralarında 90° olacak biçimde dört ayrı yöne bakar; uçaklardaki radar ikaz alıcılarının (RWR) alışılmış düzeni budur. Her anten kendi ekseni doğrultusunda en iyi duyar, yanlara doğru duyuşu giderek zayıflar. Yayıcıya dönük anten darbeyi en güçlü alır, komşusu biraz daha zayıf. Aradaki farkın büyüklüğü, yayıcının iki anten arasında nerede durduğunu gösterir. İki elinizi kulaklarınızın arkasına siper ettiğinizi düşünün: sağ önden gelen bir ses sağ kulakta en yüksek, solda biraz daha alçak duyulur. İki ses düzeyinin *oranı*, sesin ikisinin arasında hangi yönden geldiğini söyler.",
    s2: "Ne kadar doğru",
    s2p1: "Genlik karşılaştırma ucuzdur, az yer tutar ve hızlıdır: 360°'nin tamamında, her darbe için ayrı ayrı yön verir. Buna karşılık kabadır. Hüzmeler geniş olduğundan genlik açıyla yavaş değişir; genlikteki küçük bir hata açıda büyük bir hataya dönüşür. 10° mertebesinde hatalar olağandır. Üstelik hata frekansa ve yöne göre değişir, çünkü anten örüntüleri değişir ve platformun gövdesi yansıma yapar. Bunun neden önemli olduğunu sayılar gösterir: 100 km'de 1°'lik hata kerteriz çizgisini yaklaşık 1,7 km, 10°'lik hata yaklaşık 17 km yana kaydırır. Bir sonraki derste kerterizler kesiştirilerek konum bulunur; belirsizlik alanının büyüklüğünü kerterizlerin kalitesi belirler.",
    s2p2: "Daha hassas yöntemler de vardır. **Faz karşılaştırma (interferometre)**, ilk dersteki dalga boyunu kullanır. Yandan gelen dalga, iki antenden yakın olana ötekinden biraz önce ulaşır; bu küçük gecikme dalga boyunun bir kesridir ve alıcı onu faz farkı olarak okur. Dalga boyu yalnızca birkaç santimetre olduğundan açıdaki küçük bir değişim bile ölçülebilir bir faz değişimi yaratır; bu yüzden yöntem 1° dolayında ya da daha iyi doğruluk verir; yanlış açıları elemek için birkaç farklı anten aralığına (baz hattına) gerek duyar. **Dönen dar hüzmeli anten** de doğrudur, ama her an tek bir yöne baktığı için yavaştır ve kısa süren bir yayını tümüyle kaçırabilir.",
    s3: "Açı neye göre ölçülür",
    s3p1: "Antenler platforma sabit olduğundan ölçtükleri açı platformun burnuna göredir: buna **bağıl kerteriz** denir. Bağıl 090°'deki bir yayıcı, uçak hangi yöne giderse gitsin sağ kanat tarafındadır. Yayıcıyı haritaya koymak için kuzeyden ölçülen **gerçek kerteriz** gerekir: platformun baş yönü ile bağıl kerteriz toplanır. Platform döndüğünde yayıcı yerinden kıpırdamasa da bağıl kerteriz değişir. Darbe ayrıştırıcıların **gerçek** kerterizleri karşılaştırması bu yüzden gerekir: yoksa her dönüşte bütün yayıcılar yer değiştirmiş gibi görünür. Yazılım kümelemeden önce dönüşümü yapmalıdır.",
    s3p2: "Demek ki bir AOA değeri iki şey bilinmeden pek anlam taşımaz: referansı (burun mu, kuzey mi) ve hatası. Bir RWR'den gelen 047° ile bir interferometreden gelen 047° aynı nitelikte bilgi değildir.",
    tryTitle: "dört anten, bir yön",
    tryIntro: "Yukarıdan bakış: 1'den 4'e numaralanmış dört antenli bir platform; her antenin kendi lobu çizili. Lob bir yönde ne kadar uzanıyorsa anten o yönden o kadar güçlü alır. Çubuklar aynı darbenin dört kanaldaki genliğini gösterir. Alıcı en güçlü iki kanalı seçer ve yönü aralarındaki farktan hesaplar.",
    figure: "Dört anten lobuyla bir platformun üstten görünümü, yayıcının gerçek yönü ve kestirilen yön",
    figureBars: "Darbenin dört anten kanalındaki genliği, dB cinsinden",
    north: "K",
    nose: "burun",
    legTrue: "yayıcının gerçek yönü",
    legEst: "kestirilen yön (AOA)",
    barsTitle: "Kanallardaki genlik (dB)",
    used: "karşılaştırılan çift",
    diff: (d: string) => `fark ${d} dB`,
    ant: ["Ön sağ", "Arka sağ", "Arka sol", "Ön sol"],
    cBearing: "Yayıcının yönü (kuzeyden)",
    cHeading: "Platformun baş yönü",
    cImb: "1. kanalın kazanç hatası",
    cImbHint: "1. kanal (ön sağ) bu kadar fazla ya da eksik okur. Gerçek donanımda her antenin alıcı zinciri kablo, sıcaklık ve yaşlanma yüzünden biraz farklı yükseltir.",
    rTrue: "Yayıcının gerçek kerterizi",
    rRel: "Bağıl kerteriz (burna göre)",
    rAoa: "Ölçülen AOA (bağıl)",
    rAoaTrue: "Ölçülen AOA, gerçek kerteriz olarak",
    rErr: "Hata",
    t1: "Yayıcıyı tam iki antenin ortasına getirin, örneğin 090°'ye. İki çubuk **eşitlenir**, kestirim de tam orta noktaya düşer.",
    t2: "Yayıcıyı yeniden 1. antenin önüne alın (060° dolayı) ve 1. kanala 1 dB kazanç hatası verin: kestirim 4°'ye yakın kayar. Kazanç hatasını, açı hatası **5°'yi** geçene kadar artırın.",
    t3: "Kazanç hatası açıkken yayıcıyı arka sola götürün (220° dolayı). 1. kanal artık karşılaştırılan çiftte değildir ve hata kaybolur: **doğruluk yöne bağlıdır**.",
    t4: "Platformu en az 30° döndürün. **Bağıl kerteriz** değişir, yayıcının gerçek kerterizi yerinde kalır.",
    where: [
      "Uçaklardaki **radar ikaz alıcıları** dört antenle genlik karşılaştırma kullanır: önemli olan hassas açı değil, tehdidin hangi yanda olduğunun hemen bilinmesidir.",
      "Gemilerdeki ve özel görev uçaklarındaki **ED sistemleri** interferometre kullanır; çünkü kerterizleri sonradan yayıcının yerini bulmak için kesiştirilir ve her derece önem taşır.",
      "Darbeler yayıcılara ayrıştırılırken en güvenilen alan AOA'dır: yayıcı frekansını ve PRI'sını darbeden darbeye değiştirebilir, bulunduğu yönü değiştiremez.",
    ],
    inSoftware: [
      "Her AOA alanının referansını öğrenin: buruna göre mi, kuzeye göre mi. Dönüşümde platformun son baş yönü değil, **darbenin alındığı andaki** baş yönü kullanılır.",
      "Açılar 360°'de başa döner. Fark ve ortalama hesapları bunu gözetmelidir: 359° ile 1°'nin ortalaması 180° değil, 0°'dir.",
      "Hata değerini açıyla birlikte taşıyın. Hata sistemden sisteme, aynı sistemde de frekansa ve yöne göre değişir; 2°'lik bir ayrıştırma toleransı interferometreye uyar, RWR verisinde işe yaramaz.",
      "Bazı alıcılar, darbe ikinci kanalda çok zayıf kaldığında yalnızca kaba bir sektör bildirir ya da AOA'yı geçersiz işaretler. Bu durumu kodda açıkça ele alın.",
    ],
    keys: [
      "Yön, aynı darbenin antenler arasında **karşılaştırılmasıyla** bulunur: genliği (basit, kaba) ya da fazı (hassas) karşılaştırılır.",
      "Genlik karşılaştırmada 1 dB'lik hata birkaç dereceye mal olur.",
      "Bir AOA, referansı (burun ya da kuzey) ve hatası bilinmeden kullanılamaz.",
    ],
    f1: "gerçek kerteriz = (baş yönü + bağıl kerteriz) mod 360",
    f2: "Şekildeki model: her antenin kazancı −12 · (eksenden açı / hüzme genişliği)² dB düşer; hüzme genişliği 90°, antenler arası 90°.",
    f3: "Bu örüntüde iki komşu kanalın dB farkı açıyla doğrusal değişir: 45°'de 12 dB, yani dB başına 3,75°.",
  },
});

/** Antenna axes relative to the nose, clockwise: front right, rear right, rear left, front left. */
const BORE = [45, 135, 225, 315];
const BEAMWIDTH = 90;
const SPACING = 90;
const FLOOR_DB = -30;
/** dB difference between neighbouring channels per degree, for the gaussian pattern. */
const DB_PER_DEG = (24 * SPACING) / (BEAMWIDTH * BEAMWIDTH);
const START = { bearing: 70, heading: 0, imb: 0 };

const wrap180 = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const wrap360 = (d: number) => ((d % 360) + 360) % 360;
const gainDb = (offAxis: number) => -12 * (offAxis / BEAMWIDTH) ** 2;
const deg3 = (d: number) => `${String(Math.round(wrap360(d)) % 360).padStart(3, "0")}°`;
const deg31 = (d: number) => `${wrap360(d).toFixed(1).padStart(5, "0")}°`;
const signed = (v: number, digits = 1) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(digits)}`;

/** Amplitude comparison: the strongest channel and its stronger neighbour give the angle. */
function estimate(levels: number[]) {
  let i = 0;
  for (let k = 1; k < 4; k++) if (levels[k] > levels[i]) i = k;
  const right = (i + 1) % 4;
  const left = (i + 3) % 4;
  const j = levels[right] >= levels[left] ? right : left;
  const dir = j === right ? 1 : -1;
  const delta = levels[i] - levels[j];
  return { i, j, delta, aoa: wrap360(BORE[i] + dir * (SPACING / 2 - delta / DB_PER_DEG)) };
}

function Body() {
  const m = useMessages(M);
  const [bearing, setBearing] = useState(START.bearing);
  const [heading, setHeading] = useState(START.heading);
  const [imb, setImb] = useState(START.imb);

  const rel = wrap360(bearing - heading);
  const levels = BORE.map((b, k) => Math.max(FLOOR_DB, gainDb(wrap180(rel - b))) + (k === 0 ? imb : 0));
  const est = estimate(levels);
  const err = wrap180(est.aoa - rel);

  const controls = (
    <>
      <SliderField label={m.cBearing} value={bearing} onChange={setBearing} min={0} max={359} display={deg3(bearing)} />
      <SliderField label={m.cImb} value={imb} onChange={setImb} min={-3} max={3} step={0.5} display={`${signed(imb)} dB`} hint={m.cImbHint} />
      <SliderField label={m.cHeading} value={heading} onChange={setHeading} min={0} max={359} display={deg3(heading)} />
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
          { id: "middle", text: m.t1, met: est.delta <= 0.3 },
          { id: "imbalance", text: m.t2, met: imb !== 0 && Math.abs(err) > 5 },
          { id: "sector", text: m.t3, met: Math.abs(imb) >= 1 && Math.abs(err) < 0.5 },
          { id: "turn", text: m.t4, met: Math.abs(wrap180(heading - START.heading)) >= 30 },
        ]}
      >
        <div className="grid gap-3 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Stage height={352} label={m.figure}>
            {(w) => {
              const cx = w / 2;
              const cy = 160;
              const R = Math.min(w / 2 - 34, 122);
              const dir = (deg: number, r: number): [number, number] => {
                const a = (deg * Math.PI) / 180;
                return [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
              };
              const lobe = (b: number) => {
                let d = "";
                for (let o = -180; o <= 180; o += 4) {
                  const [x, y] = dir(heading + b + o, R * 10 ** (gainDb(o) / 20));
                  d += `${o === -180 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
                }
                return d + "Z";
              };
              const [ex, ey] = dir(bearing, R + 16);
              const [ax, ay] = dir(heading + est.aoa, R + 4);
              const [nx0, ny0] = dir(heading, R);
              const [nx1, ny1] = dir(heading, R + 9);
              const [nlx, nly] = dir(heading, R + 22);
              const legY = 2 * cy + 2;
              return (
                <>
                  <path d="M16 34 V12 M11 18 L16 11 L21 18" fill="none" stroke={INK.tick} />
                  <text x={16} y={48} textAnchor="middle" fill={INK.tick}>
                    {m.north}
                  </text>
                  <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK.frame} />
                  {BORE.map((b, k) => {
                    const on = k === est.i || k === est.j;
                    const [lx, ly] = dir(heading + b, R * 0.64);
                    return (
                      <g key={b}>
                        <path d={lobe(b)} fill="none" stroke={on ? INK.ink : INK.tick} strokeWidth={on ? 1.75 : 1} strokeDasharray={on ? undefined : "3 3"} />
                        <text x={lx} y={ly + 4} textAnchor="middle" fill={INK.ink} fontWeight={600} stroke={INK.paper} strokeWidth={4} paintOrder="stroke">
                          {k + 1}
                        </text>
                      </g>
                    );
                  })}
                  <line x1={nx0} y1={ny0} x2={nx1} y2={ny1} stroke={INK.ink} strokeWidth={2} />
                  <text x={nlx} y={nly + 4} textAnchor="middle" fill={INK.muted}>
                    {m.nose}
                  </text>
                  <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={INK.ink} />
                  {/* Where the emitter's direction cuts each lobe: the amplitude that antenna receives. */}
                  {BORE.map((b, k) => {
                    const [px, py] = dir(bearing, R * 10 ** (gainDb(wrap180(rel - b)) / 20));
                    return (k === est.i || k === est.j) && <circle key={b} cx={px} cy={py} r={3.5} fill={INK.ink} stroke={INK.paper} />;
                  })}
                  <path d={`M${ex} ${ey - 6} l6 6 l-6 6 l-6 -6 z`} fill={INK.ink} />
                  <line x1={cx} y1={cy} x2={ax} y2={ay} stroke={INK.accent} strokeWidth={2.5} strokeDasharray="7 4" />
                  <g transform={`translate(${cx} ${cy}) rotate(${heading})`}>
                    <path d="M0 -15 L8 11 L0 6 L-8 11 Z" fill={INK.ink} stroke={INK.paper} />
                  </g>
                  <path d={`M16 ${legY - 6} l5 5 l-5 5 l-5 -5 z`} fill={INK.ink} />
                  <line x1={26} x2={44} y1={legY - 1} y2={legY - 1} stroke={INK.ink} />
                  <text x={50} y={legY + 3} fill={INK.muted}>
                    {m.legTrue}
                  </text>
                  <line x1={11} x2={44} y1={legY + 17} y2={legY + 17} stroke={INK.accent} strokeWidth={2.5} strokeDasharray="7 4" />
                  <text x={50} y={legY + 21} fill={INK.muted}>
                    {m.legEst}
                  </text>
                </>
              );
            }}
          </Stage>
          <Stage height={352} label={m.figureBars}>
            {(w) => {
              const top = 62;
              const base = 290;
              const left = 36;
              const col = (w - left - 8) / 4;
              const y = (db: number) => base - ((Math.max(FLOOR_DB, db) - FLOOR_DB) / (3 - FLOOR_DB)) * (base - top);
              return (
                <>
                  <text x={12} y={18} fill={INK.muted}>
                    {m.barsTitle}
                  </text>
                  <text x={12} y={36} fill={INK.accent} fontWeight={600}>
                    {est.i + 1} − {est.j + 1}: {m.diff(est.delta.toFixed(1))}
                  </text>
                  {[0, -10, -20].map((g) => (
                    <g key={g}>
                      <line x1={left} x2={w - 8} y1={y(g)} y2={y(g)} stroke={INK.grid} />
                      <text x={left - 6} y={y(g) + 4} textAnchor="end" fill={INK.tick}>
                        {g}
                      </text>
                    </g>
                  ))}
                  <line x1={left} x2={w - 8} y1={base} y2={base} stroke={INK.frame} />
                  {levels.map((db, k) => {
                    const on = k === est.i || k === est.j;
                    const x = left + col * k + col / 2;
                    const bw = Math.min(34, col - 14);
                    return (
                      <g key={k}>
                        <rect x={x - bw / 2} y={y(db)} width={bw} height={base - y(db)} fill={on ? INK.ink : "none"} stroke={on ? INK.ink : INK.tick} strokeDasharray={on ? undefined : "3 3"} />
                        <text x={x} y={y(db) - 5} textAnchor="middle" fill={on ? INK.ink : INK.tick} fontWeight={on ? 600 : 400}>
                          {db <= FLOOR_DB ? `<${FLOOR_DB}` : db.toFixed(1)}
                        </text>
                        <text x={x} y={base + 16} textAnchor="middle" fill={INK.ink} fontWeight={600}>
                          {k + 1}
                        </text>
                        <text x={x} y={base + 31} textAnchor="middle" fill={INK.muted}>
                          {m.ant[k]}
                        </text>
                        {on && <path d={`M${x - bw / 2} ${base + 38} v5 h${bw} v-5`} fill="none" stroke={INK.accent} strokeWidth={1.5} />}
                      </g>
                    );
                  })}
                  <path d={`M12 ${base + 52} v5 h14 v-5`} fill="none" stroke={INK.accent} strokeWidth={1.5} />
                  <text x={32} y={base + 58} fill={INK.muted}>
                    {m.used}
                  </text>
                </>
              );
            }}
          </Stage>
        </div>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rTrue, v: deg3(bearing) },
              { k: m.rRel, v: deg3(rel) },
              { k: m.rAoa, v: deg31(est.aoa) },
              { k: m.rErr, v: `${signed(err)}°`, tone: Math.abs(err) > 5 ? "warn" : undefined },
              { k: m.rAoaTrue, v: deg31(heading + est.aoa) },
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
  minutes: 8,
  title: { en: "Direction finding", tr: "Yön bulma" },
  summary: {
    en: "Where the AOA field comes from, how good it is, and what it is measured against.",
    tr: "AOA alanı nereden gelir, ne kadar doğrudur ve neye göre ölçülür.",
  },
  taskIds: ["middle", "imbalance", "sector", "turn"],
  quiz: [
    {
      id: "df.q1",
      correct: 1,
      text: {
        en: {
          question: "An aircraft flying on heading 300° measures a pulse at relative bearing 100°. On which true bearing does the emitter lie?",
          options: ["400°", "040°", "200°", "100°"],
          explanation: "True bearing is heading plus relative bearing, wrapped at 360°: 300 + 100 = 400, and 400 − 360 = 040°. A value such as 400° reaching a map display is a sign that the wrap was forgotten.",
        },
        tr: {
          question: "Baş yönü 300° olan bir uçak, bir darbeyi bağıl 100° kerterizinde ölçüyor. Yayıcı hangi gerçek kerterizdedir?",
          options: ["400°", "040°", "200°", "100°"],
          explanation: "Gerçek kerteriz, baş yönü ile bağıl kerterizin toplamıdır ve 360°'de başa döner: 300 + 100 = 400, 400 − 360 = 040°. Harita gösterimine 400° gibi bir değerin ulaşması, başa dönüşün unutulduğunu gösterir.",
        },
      },
    },
    {
      id: "df.q2",
      correct: 3,
      text: {
        en: {
          question: "The AOA values of one emitter, measured by an RWR with amplitude comparison, are spread over about ±8°. What is the most likely reason?",
          options: ["The emitter is moving very fast", "The emitter changes its frequency from pulse to pulse", "The PDW records are in the wrong order", "With wide beams, small amplitude errors become large angle errors"],
          explanation: "In amplitude comparison the amplitude changes slowly with angle, so a channel error of 1 dB already shifts the estimate by several degrees. A spread of this size is normal for the method and has to be allowed for in tolerances.",
        },
        tr: {
          question: "Genlik karşılaştırma yapan bir RWR'nin tek bir yayıcı için ölçtüğü AOA değerleri yaklaşık ±8° aralığına dağılıyor. En olası neden hangisidir?",
          options: ["Yayıcı çok hızlı hareket ediyor", "Yayıcı frekansını darbeden darbeye değiştiriyor", "DTK kayıtları yanlış sırada", "Hüzmeler geniş olduğundan küçük genlik hataları büyük açı hatasına dönüşüyor"],
          explanation: "Genlik karşılaştırmada genlik açıyla yavaş değişir; bu yüzden kanaldaki 1 dB'lik bir hata bile kestirimi birkaç derece kaydırır. Bu büyüklükte bir dağılım yöntem için olağandır ve toleranslarda hesaba katılmalıdır.",
        },
      },
    },
  ],
  glossary: ["aoa"],
  pages: ["/analyze/signal"],
  Body,
};

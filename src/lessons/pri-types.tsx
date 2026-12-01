"use client";
import { useState } from "react";
import { Defs, Formula, INK, KeyPoints, P, Plot, Readouts, Section, Segmented, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { Checkbox } from "@/components/ui/Fields";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "pri-types";

const M = messages({
  en: {
    s1: "The interval is chosen on purpose",
    s1p1: "Assume the pulses of one emitter have already been picked out of the mixed stream; the next lesson shows how. Take the records of that one emitter and subtract each arrival time from the next. What you get is its **pulse repetition interval (PRI)**, pulse by pulse. With the simplest radar every interval is the same. Many radars vary it deliberately, and the way they vary it is a design decision that follows from the radar's job.",
    s1p2: "So the PRI is not one number. It is a **pattern**, and the pattern says as much about the radar as the value does. Two radars with the same mean PRI but different patterns are different radars. A pattern is a fingerprint: it is set by the radar's design, so it is one of the best clues for naming a radar.",
    s2: "Four common patterns",
    s2p0: "Two ideas explain why a radar varies its interval. First, a moving target shifts the echo's frequency slightly: the **Doppler shift**, which is how a radar measures speed. Many radars hide ground clutter by throwing away echoes that do not seem to move. A target whose Doppler shift happens to equal a multiple of the pulse rate also looks as if it stands still, and is thrown away with the clutter: it flies at a **blind speed**. Second, you met **range ambiguity** in the pulse lesson: with a short interval, a distant echo arrives after the next pulse and shows at a wrong, closer range.",
    fFixed: "Fixed",
    fFixedD: "Every interval is the same. Simple search and navigation radars tend to work this way.",
    fStagger: "Stagger",
    fStaggerD: "A short list of different intervals **repeated in the same order**. Each interval has its own blind speeds, so by taking turns the radar makes sure no target is blind at all of them.",
    fJitter: "Jitter",
    fJitterD: "Each interval is varied **at random** around a mean, typically by a few percent. It makes the next pulse hard to predict, which hinders some jamming techniques.",
    fDwell: "Dwell and switch",
    fDwellD: "One interval is held for a **burst of pulses**, then the radar switches to another. Typical of pulse-Doppler radars. A distant echo lands at a different wrong range with each interval, and the true range is the one the bursts agree on.",
    s3: "How it looks in the data",
    s3p1: "Two plots answer the question. Plot the interval against the pulse number and you see the **order**: a flat line, repeating steps, a noisy band or plateaus. Count how often each interval occurs and you get the **histogram**: one spike, a few spikes or a hump.",
    s3p2: "Neither plot is enough alone. Stagger and dwell-and-switch can give the same histogram, and only the order tells them apart.",
    tryTitle: "one emitter, four ways to time its pulses",
    tryIntro: "All four patterns below have the same mean PRI of 1000 µs. The strip shows the first pulses, the upper plot the interval before each pulse, the lower plot how often each interval occurs. The values are illustrative.",
    figStrip: "The first pulses of the train on a time axis",
    figSeq: "Interval against pulse number",
    figHist: "Histogram of the intervals",
    strip: "Pulse train (first 20 ms)",
    cType: "PRI pattern",
    oFixed: "Fixed",
    oStagger: "Stagger",
    oJitter: "Jitter",
    oDwell: "Dwell-switch",
    cLevels: "Number of PRI values",
    cLevelsHint: "For stagger and dwell-switch",
    cJitter: "Amount of jitter",
    cJitterHint: "For jitter",
    cMissed: "Receiver misses some pulses",
    xSeq: "pulse number",
    ySeq: "interval (µs)",
    xHist: "interval (µs)",
    yHist: "count",
    mean: "mean",
    twice: "2 × PRI",
    rMean: "Mean of intervals",
    rMin: "Shortest",
    rMax: "Longest",
    rDistinct: "Distinct values",
    rSpread: "Spread around mean",
    many: "many",
    t1: "Choose **stagger** and set at least 3 PRI values. Count the spikes in the histogram: there is one for each value, all equally tall.",
    t2: "Choose **jitter** and raise it to ±10% or more. The spikes melt into one wide hump; there is no single PRI value to report any more, only a mean and a spread.",
    t3: "Look at stagger, then switch to **dwell-switch** with the same number of values. The histogram stays the same, the upper plot changes completely: **the order matters, not only the set of values**.",
    t4: "Go back to **fixed** and let the receiver miss some pulses. Intervals of twice the PRI appear and the mean is no longer 1000 µs, although the radar has not changed.",
    where: [
      "**Emitter libraries** store the PRI pattern together with its values. The pattern is often what separates two radar types working in the same band.",
      "**Radar warning receivers** read a change of pattern as a change of mode: a radar going from search to track usually changes its PRI behaviour too.",
      "**Jammers** that have to answer in step with the radar need to predict the next pulse, and jitter is used precisely to deny that.",
    ],
    inSoftware: [
      "PRI is not a field you read; it is a series you compute from the TOAs of one sorted emitter. Store it as type plus values, not as one float.",
      "The mean of the differences is right only for a clean fixed PRI. Missing pulses add intervals of 2 and 3 times the true value, so work from the histogram or the median.",
      "Matching against a library needs tolerance on each value and, for stagger, a match that does not depend on where in the sequence you started.",
      "Keep the order of the intervals. A histogram alone cannot tell stagger from dwell-and-switch.",
    ],
    keys: [
      "The PRI is the difference between successive TOAs of **one** emitter, and it is often varied on purpose.",
      "Fixed, stagger, jitter and dwell-and-switch are told apart by the sequence plot and the histogram **together**.",
      "Missing pulses produce multiples of the true PRI. A plain average is misleading.",
    ],
    formula: ["PRI[i] = TOA[i+1] - TOA[i]", "PRF = 1 / PRI   (1000 µs -> 1 kHz)", "stagger frame = sum of its PRI values, repeated", "k missed pulses in a row -> one interval of (k + 1) x PRI"],
  },
  tr: {
    s1: "Aralık bilerek seçilir",
    s1p1: "Tek bir yayıcının darbelerinin karışık akıştan önceden ayıklandığını varsayın; bunun nasıl yapıldığını bir sonraki ders gösterir. O yayıcının kayıtlarını alıp her varış zamanını bir sonrakinden çıkarın. Elde ettiğiniz şey, o yayıcının darbeden darbeye **darbe tekrarlama aralığıdır (PRI)**. En basit radarda bütün aralıklar aynıdır. Birçok radar ise aralığı bilerek değiştirir; nasıl değiştireceği, radarın görevinden doğan bir tasarım kararıdır.",
    s1p2: "Dolayısıyla PRI tek bir sayı değildir, bir **desendir**. Desen de radar hakkında en az değerin kendisi kadar bilgi verir. Ortalama PRI'ı aynı, deseni farklı iki radar, iki ayrı radardır. Desen bir parmak izidir: radarın tasarımıyla belirlenir, bu yüzden radarı adlandırmada en iyi ipuçlarından biridir.",
    s2: "Sık görülen dört desen",
    s2p0: "Radarın aralığı neden değiştirdiğini iki kavram açıklar. Birincisi: hareket eden hedef, yankının frekansını biraz kaydırır. Buna **Doppler kayması** denir; radar hızı bununla ölçer. Birçok radar yer kargaşasını, hareket etmiyor görünen yankıları atarak gizler. Doppler kayması darbe tekrarlama frekansının bir katına denk gelen hedef de duruyormuş gibi görünür ve kargaşayla birlikte atılır: bu hedef bir **kör hızda** uçmaktadır. İkincisi, darbe dersinde gördüğünüz **menzil belirsizliğidir**: aralık kısaysa uzaktaki yankı bir sonraki darbeden sonra gelir ve yanlış, daha yakın bir menzilde görünür.",
    fFixed: "Sabit",
    fFixedD: "Bütün aralıklar aynıdır. Basit arama ve seyir radarları genellikle böyle çalışır.",
    fStagger: "Kademeli (stagger)",
    fStaggerD: "Birbirinden farklı birkaç aralık **hep aynı sırayla tekrarlanır**. Her aralığın kör hızları farklıdır; radar aralıkları sırayla kullanarak hiçbir hedefin hepsinde birden kör kalmamasını sağlar.",
    fJitter: "Titreşimli (jitter)",
    fJitterD: "Her aralık bir ortalamanın çevresinde, çoğunlukla yüzde birkaç oranında **rastgele** değişir. Bir sonraki darbenin zamanı öngörülemez hale gelir; bu da bazı karıştırma tekniklerini zorlaştırır.",
    fDwell: "Bekleme-anahtarlamalı",
    fDwellD: "Radar bir aralığı **bir darbe grubu boyunca** korur, sonra başka bir aralığa geçer. Darbe-Doppler radarlarında yaygındır. Uzaktaki bir yankı her aralıkta farklı bir yanlış menzile düşer; gerçek menzil, grupların üzerinde birleştiği menzildir.",
    s3: "Veride nasıl görünür",
    s3p1: "Soruyu iki grafik yanıtlar. Aralığı darbe numarasına karşı çizdiğinizde **sırayı** görürsünüz: düz bir çizgi, tekrarlanan basamaklar, gürültülü bir bant ya da düzlükler. Her aralığın kaç kez geçtiğini saydığınızda **histogram** ortaya çıkar: tek bir çubuk, birkaç çubuk ya da bir tümsek.",
    s3p2: "İki grafikten hiçbiri tek başına yetmez. Kademeli ve bekleme-anahtarlamalı desenler aynı histogramı verebilir; ikisini yalnızca sıra ayırır.",
    tryTitle: "tek yayıcı, dört farklı zamanlama",
    tryIntro: "Aşağıdaki dört desenin ortalama PRI'ı aynıdır: 1000 µs. Şerit ilk darbeleri, üstteki grafik her darbeden önceki aralığı, alttaki grafik her aralığın kaç kez geçtiğini gösterir. Değerler örnek amaçlıdır.",
    figStrip: "Katarın ilk darbeleri zaman ekseninde",
    figSeq: "Darbe numarasına karşı aralık",
    figHist: "Aralıkların histogramı",
    strip: "Darbe katarı (ilk 20 ms)",
    cType: "PRI deseni",
    oFixed: "Sabit",
    oStagger: "Kademeli",
    oJitter: "Titreşimli",
    oDwell: "Bekleme-anahtarlamalı",
    cLevels: "PRI değeri sayısı",
    cLevelsHint: "Kademeli ve bekleme-anahtarlamalı için",
    cJitter: "Titreme miktarı",
    cJitterHint: "Titreşimli için",
    cMissed: "Alıcı bazı darbeleri kaçırıyor",
    xSeq: "darbe numarası",
    ySeq: "aralık (µs)",
    xHist: "aralık (µs)",
    yHist: "adet",
    mean: "ortalama",
    twice: "2 × PRI",
    rMean: "Aralıkların ortalaması",
    rMin: "En kısa",
    rMax: "En uzun",
    rDistinct: "Farklı değer sayısı",
    rSpread: "Ortalamaya göre yayılım",
    many: "çok",
    t1: "**Kademeli** deseni seçin ve PRI değeri sayısını en az 3 yapın. Histogramdaki çubukları sayın: her değer için bir çubuk vardır ve hepsi aynı boydadır.",
    t2: "**Titreşimli** deseni seçin ve titremeyi ±%10'a ya da daha yukarı çıkarın. Çubuklar tek ve geniş bir tümseğe dönüşür; artık bildirilecek tek bir PRI değeri yoktur, yalnızca ortalama ve yayılım vardır.",
    t3: "Kademeli desene bakın, ardından değer sayısını değiştirmeden **bekleme-anahtarlamalı** desene geçin. Histogram aynı kalır, üstteki grafik bütünüyle değişir: **yalnızca değerler değil, sıra da önemlidir**.",
    t4: "**Sabit** desene dönün ve alıcının bazı darbeleri kaçırmasına izin verin. PRI'ın iki katı uzunlukta aralıklar belirir; radar değişmediği halde ortalama artık 1000 µs değildir.",
    where: [
      "**Yayıcı kütüphaneleri** PRI desenini değerleriyle birlikte saklar. Aynı bantta çalışan iki radar tipini çoğu zaman desen ayırır.",
      "**Radar ikaz alıcıları** desen değişikliğini mod değişikliği olarak yorumlar: aramadan takibe geçen radar genellikle PRI davranışını da değiştirir.",
      "Radarla eş zamanlı yanıt vermesi gereken **karıştırıcılar** bir sonraki darbeyi öngörmek zorundadır; titreşimli PRI tam da bunu engellemek için kullanılır.",
    ],
    inSoftware: [
      "PRI okunan bir alan değildir; ayrıştırılmış tek bir yayıcının TOA değerlerinden hesaplanan bir seridir. Tek bir float olarak değil, tip ve değer listesi olarak saklayın.",
      "Farkların ortalaması yalnızca temiz bir sabit PRI için doğrudur. Kaçan darbeler gerçek değerin 2 ve 3 katı aralıklar ekler; bu yüzden histogramdan ya da ortancadan yola çıkın.",
      "Kütüphaneyle eşleştirirken her değere tolerans tanıyın. Kademeli desende eşleşme, dizinin neresinden başladığınıza bağlı olmamalıdır.",
      "Aralıkların sırasını saklayın. Histogram tek başına kademeli deseni bekleme-anahtarlamalıdan ayıramaz.",
    ],
    keys: [
      "PRI, **tek bir** yayıcının art arda gelen TOA değerleri arasındaki farktır ve çoğu zaman bilerek değiştirilir.",
      "Sabit, kademeli, titreşimli ve bekleme-anahtarlamalı desenler, sıra grafiği ile histogram **birlikte** incelenerek ayrılır.",
      "Kaçan darbeler gerçek PRI'ın katlarını üretir. Düz ortalama yanıltır.",
    ],
    formula: ["PRI[i] = TOA[i+1] - TOA[i]", "PRF = 1 / PRI   (1000 µs -> 1 kHz)", "kademeli çerçeve = PRI değerlerinin toplamı, tekrarlanır", "art arda k darbe kaçarsa -> (k + 1) x PRI uzunluğunda tek aralık"],
  },
});

type Kind = "fixed" | "stagger" | "jitter" | "dwell";

const MEAN_US = 1000;
const N_INTERVALS = 60;
const BIN_US = 25;
const START = { kind: "fixed" as Kind, levels: 2, jitter: 3 };

/** Repeatable pseudo-random value in [-1, 1]. */
function wobble(i: number, k: number): number {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}

/** The PRI values of a pattern with `n` positions, spread evenly around the mean. */
function levelValues(n: number): number[] {
  const step = Math.round(600 / n / 10) * 10;
  return Array.from({ length: n }, (_, k) => MEAN_US + (k - (n - 1) / 2) * step);
}

/** Transmitted intervals, in order. */
function intervals(kind: Kind, levels: number, jitterPct: number): number[] {
  const vals = levelValues(levels);
  // Stagger order: not simply rising, as real sequences are not.
  // Dwell length chosen so that every value occurs equally often, as in the stagger.
  const dwellLen = levels <= 3 ? 10 : N_INTERVALS / levels;
  const order = [...vals.keys()].filter((k) => k % 2 === 0).concat([...vals.keys()].filter((k) => k % 2 === 1));
  return Array.from({ length: N_INTERVALS }, (_, i) => {
    if (kind === "stagger") return vals[order[i % levels]];
    if (kind === "dwell") return vals[Math.floor(i / dwellLen) % levels];
    if (kind === "jitter") return MEAN_US * (1 + (jitterPct / 100) * wobble(i, 3));
    return MEAN_US;
  });
}

function Body() {
  const m = useMessages(M);
  const [kind, setKind] = useState<Kind>(START.kind);
  const [levels, setLevels] = useState(START.levels);
  const [jitter, setJitter] = useState(START.jitter);
  const [missed, setMissed] = useState(false);
  const [staggerSeen, setStaggerSeen] = useState<number | null>(null);

  const sent = intervals(kind, levels, jitter);
  // Arrival times of the pulses the receiver kept, then the intervals it would compute from them.
  const toas: number[] = [0];
  let t = 0;
  sent.forEach((d, i) => {
    t += d;
    const lost = missed && i > 1 && i < N_INTERVALS - 1 && wobble(i, 7) < -0.8;
    if (!lost) toas.push(t);
  });
  const seen = toas.slice(1).map((v, i) => v - toas[i]);

  const mean = seen.reduce((a, b) => a + b, 0) / seen.length;
  const min = Math.min(...seen);
  const max = Math.max(...seen);
  const distinct = new Set(seen.map((v) => Math.round(v))).size;
  const spreadPct = Math.max(max - mean, mean - min) / mean;
  const hi = missed ? 3400 : 1500;
  const lo = missed ? 0 : 500;
  const bins = new Map<number, number>();
  for (const v of seen) {
    const b = Math.round(v / BIN_US) * BIN_US;
    bins.set(b, (bins.get(b) ?? 0) + 1);
  }
  const top = Math.max(...bins.values());
  const yMax = top <= 10 ? 10 : top <= 20 ? 20 : top <= 30 ? 30 : 50;

  const pick = (k: Kind) => {
    setKind(k);
    if (k === "stagger") setStaggerSeen(levels);
  };

  const controls = (
    <>
      <Segmented
        label={m.cType}
        value={kind}
        onChange={pick}
        options={[
          { value: "fixed", label: m.oFixed },
          { value: "stagger", label: m.oStagger },
          { value: "jitter", label: m.oJitter },
          { value: "dwell", label: m.oDwell },
        ]}
      />
      <SliderField
        label={m.cLevels}
        value={levels}
        onChange={(v) => {
          setLevels(v);
          if (kind === "stagger") setStaggerSeen(v);
        }}
        min={2}
        max={5}
        display={String(levels)}
        hint={m.cLevelsHint}
      />
      <SliderField label={m.cJitter} value={jitter} onChange={setJitter} min={1} max={20} display={`±%${jitter}`} hint={m.cJitterHint} />
      <Checkbox checked={missed} onChange={setMissed} label={m.cMissed} />
    </>
  );

  return (
    <>
      <Section title={m.s1}>
        <P>{m.s1p1}</P>
        <P>{m.s1p2}</P>
      </Section>
      <Section title={m.s2}>
        <P>{m.s2p0}</P>
        <Defs
          items={[
            { term: m.fFixed, desc: m.fFixedD },
            { term: m.fStagger, desc: m.fStaggerD },
            { term: m.fJitter, desc: m.fJitterD },
            { term: m.fDwell, desc: m.fDwellD },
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
          { id: "stagger", text: m.t1, met: kind === "stagger" && levels >= 3 },
          { id: "jitter", text: m.t2, met: kind === "jitter" && jitter >= 10 },
          { id: "order", text: m.t3, met: kind === "dwell" && staggerSeen === levels },
          { id: "missed", text: m.t4, met: kind === "fixed" && missed },
        ]}
      >
        <Stage height={64} label={m.figStrip}>
          {(w) => {
            const left = 58;
            const tx = (v: number) => left + (v / 20000) * (w - left - 14);
            return (
              <>
                <text x={10} y={16} fill={INK.muted}>
                  {m.strip}
                </text>
                <line x1={left} x2={w - 14} y1={54} y2={54} stroke={INK.frame} />
                {toas
                  .filter((v) => v <= 20000)
                  .map((v, i) => (
                    <line key={i} x1={tx(v)} x2={tx(v)} y1={54} y2={26} stroke={INK.ink} strokeWidth={1.5} />
                  ))}
              </>
            );
          }}
        </Stage>
        <div className="mt-1">
          <Plot height={190} label={m.figSeq} x={[0, N_INTERVALS + 1]} y={[lo, hi]} xLabel={m.xSeq} yLabel={m.ySeq} xTicks={[1, 10, 20, 30, 40, 50, 60]}>
            {({ sx, sy, left, top, iw }) => (
              <>
                <line x1={left} x2={left + iw} y1={sy(mean)} y2={sy(mean)} stroke={INK.accent} strokeDasharray="5 4" />
                <text x={left + 6} y={top + 14} fill={INK.accent} fontWeight={600}>
                  - - {m.mean} {mean.toFixed(0)} µs
                </text>
                <path d={seen.map((v, i) => `${i ? "L" : "M"}${sx(i + 1)} ${sy(v)}`).join(" ")} fill="none" stroke={INK.muted} />
                {seen.map((v, i) => (
                  <circle key={i} cx={sx(i + 1)} cy={sy(v)} r={2.3} fill={INK.ink} />
                ))}
              </>
            )}
          </Plot>
        </div>
        <div className="mt-1">
          <Plot height={170} label={m.figHist} x={[lo, hi]} y={[0, yMax]} xLabel={m.xHist} yLabel={m.yHist}>
            {({ sx, sy, top: y0, ih }) => {
              const bw = Math.max(3, sx(BIN_US) - sx(0) - 1);
              return (
                <>
                  {missed && (
                    <g>
                      <line x1={sx(2 * MEAN_US)} x2={sx(2 * MEAN_US)} y1={y0} y2={y0 + ih} stroke={INK.accent} strokeDasharray="5 4" />
                      <text x={sx(2 * MEAN_US) + 5} y={y0 + 14} fill={INK.accent} fontWeight={600}>
                        {m.twice}
                      </text>
                    </g>
                  )}
                  {[...bins.entries()].map(([b, c]) => (
                    <rect key={b} x={sx(b) - bw / 2} y={sy(c)} width={bw} height={y0 + ih - sy(c)} fill={INK.ink} />
                  ))}
                </>
              );
            }}
          </Plot>
        </div>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rMean, v: `${mean.toFixed(0)} µs`, tone: Math.abs(mean - MEAN_US) > 30 ? "warn" : undefined },
              { k: m.rMin, v: `${min.toFixed(0)} µs` },
              { k: m.rMax, v: `${max.toFixed(0)} µs` },
              { k: m.rSpread, v: `±%${(spreadPct * 100).toFixed(0)}` },
              { k: m.rDistinct, v: distinct > 12 ? m.many : String(distinct) },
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
  module: "pdw",
  minutes: 8,
  title: { en: "PRI patterns: fixed, stagger, jitter", tr: "PRI desenleri: sabit, kademeli, titreşimli" },
  summary: {
    en: "How radars vary the timing between pulses on purpose, and how each pattern shows up in the data.",
    tr: "Radarlar darbeler arasındaki süreyi bilerek nasıl değiştirir, her desen veride nasıl görünür.",
  },
  taskIds: ["stagger", "jitter", "order", "missed"],
  quiz: [
    {
      id: "pri-types.q1",
      correct: 2,
      text: {
        en: {
          question: "The interval histograms of two emitters both show the same three spikes. How do you decide which one is staggered and which one dwells and switches?",
          options: [
            "By the height of the spikes",
            "By the mean of the intervals",
            "By the order in which the intervals occur",
            "It cannot be decided from TOA at all",
          ],
          explanation: "A histogram throws the order away. In a stagger the interval changes at every pulse and the short sequence repeats; in dwell and switch the same interval is held for a run of pulses. The sequence of intervals shows this at once.",
        },
        tr: {
          question: "İki yayıcının aralık histogramında aynı üç çubuk görülüyor. Hangisinin kademeli, hangisinin bekleme-anahtarlamalı olduğuna nasıl karar verirsiniz?",
          options: ["Çubukların yüksekliğine bakarak", "Aralıkların ortalamasına bakarak", "Aralıkların hangi sırayla geldiğine bakarak", "TOA verisinden buna hiç karar verilemez"],
          explanation: "Histogram sırayı atar. Kademeli desende aralık her darbede değişir ve kısa dizi tekrarlanır; bekleme-anahtarlamalı desende aynı aralık bir dizi darbe boyunca korunur. Aralıkların sırası bunu hemen gösterir.",
        },
      },
    },
    {
      id: "pri-types.q2",
      correct: 0,
      text: {
        en: {
          question: "Your code reports the PRI as the mean of the TOA differences. For a radar with a fixed PRI of 1000 µs it reports 1090 µs. What is the most likely cause?",
          options: [
            "Some pulses were missed, and each gap adds an interval of about 2000 µs",
            "The radar has switched to a jittered PRI",
            "The pulse width was added to every interval",
            "The receiver measures TOA about 9% too late",
          ],
          explanation: "A missed pulse joins two intervals into one of twice the length. A few of these are enough to pull the average up, while most intervals are still exactly 1000 µs. The histogram peak or the median gives the true value.",
        },
        tr: {
          question: "Kodunuz PRI'ı TOA farklarının ortalaması olarak bildiriyor. Sabit PRI'ı 1000 µs olan bir radar için 1090 µs bildirdi. En olası neden nedir?",
          options: [
            "Bazı darbeler kaçmıştır; her boşluk yaklaşık 2000 µs'lik bir aralık ekler",
            "Radar titreşimli PRI'a geçmiştir",
            "Her aralığa darbe genişliği eklenmiştir",
            "Alıcı TOA'yı yaklaşık %9 geç ölçmektedir",
          ],
          explanation: "Kaçan bir darbe, iki aralığı iki kat uzunlukta tek bir aralıkta birleştirir. Aralıkların çoğu hâlâ tam 1000 µs olsa da bunlardan birkaçı ortalamayı yukarı çekmeye yeter. Gerçek değeri histogramın tepe noktası ya da ortanca verir.",
        },
      },
    },
  ],
  glossary: ["pri", "prf", "toa", "pdw"],
  scenarios: ["SCN-08"],
  pages: ["/analyze/signal"],
  Body,
};

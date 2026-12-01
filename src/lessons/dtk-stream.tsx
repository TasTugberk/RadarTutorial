"use client";
import { useMemo, useState } from "react";
import { INK, KeyPoints, P, Plot, Readouts, Section, Segmented, Stage, Try, Usage } from "@/components/lessons/kit";
import { Checkbox } from "@/components/ui/Fields";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "dtk-stream";

const M = messages({
  en: {
    s1: "One queue for everyone",
    s1p1: "The previous lesson followed the pulses of a single emitter. A real receiver never gives you that. It writes one record for every pulse it catches, whoever sent it, and hands the records over in order of arrival. The result is the **PDW stream**: the pulses of all emitters in the area, **interleaved** in one queue.",
    s1p2: "Each radar keeps its own rhythm, but the rhythms do not line up. Put three or four of them on one time axis and the regularity is gone: the gap between one record and the next looks random. No row says which emitter it belongs to.",
    s2: "Order appears when you look by another field",
    s2p1: "The stream is only confusing along time. An emitter tends to keep its frequency and pulse width from pulse to pulse, and its direction changes slowly. Plot the same records as frequency against time, or angle of arrival against time, and each emitter becomes a **horizontal line of dots**. Counting the lines is a first guess at how many emitters are on the air. That count matters: every later step, measuring each radar's PRI, naming it and judging how dangerous it is, starts from it.",
    s2p2: "No single field is enough. Two radars of the same type may share a frequency, and two emitters may lie in the same direction. That is why sorting uses several fields together.",
    s2p3: "The horizontal line works for emitters that hold their frequency. Some radars change it from pulse to pulse on purpose, and their dots scatter up and down; later lessons show what that does. Sorting the stream into emitters, with exactly this kind of plot, is called **deinterleaving**, and it has its own lesson after the next one.",
    s3: "The stream is not clean",
    s3p1: "Some pulses never become records: when two pulses overlap in time the receiver usually measures only one of them, or measures a mixture, and weak pulses stay under the threshold. Some records have no real pulse behind them at all: noise, reflections and interference produce a few **spurious records**. In dense environments the rate can reach hundreds of thousands of records per second.",
    tryTitle: "one stream, four ways to look at it",
    tryIntro: "The strip at the top is what the receiver delivers in 12 ms: every pulse in one ink, in order of arrival. The plot below shows the same records with one field on the vertical axis. It starts with the gap to the previous record, which is what a naive look at the timing gives. The emitters and values are illustrative.",
    figStrip: "All received pulses on one time axis",
    figPlot: "The same records with the chosen field against arrival time",
    strip: "Received pulses (all emitters)",
    time: "arrival time (ms)",
    cView: "Vertical axis",
    vDt: "Gap to previous",
    yDt: "gap to previous record (µs)",
    yRf: "RF (MHz)",
    yAoa: "AOA (°)",
    yPw: "PW (µs)",
    cSame: "Put emitter B on A's frequency",
    cGuess: "How many emitters do you count?",
    cTruth: "Show the truth",
    spurious: "spurious",
    missed: "missed",
    rows: "First records of the stream, as the software receives them",
    colEmitter: "emitter",
    rRecords: "Records",
    rRate: "Rate",
    rRateV: (n: number) => `${n} per second`,
    rGuess: "Your count",
    rTrue: "True emitters",
    rMissed: "Missed pulses",
    rSpurious: "Spurious records",
    t1: "Put **RF** on the vertical axis. The scattered dots fall into horizontal lines: each line is one emitter keeping its frequency.",
    t2: "Count the lines and mark your answer under \"How many emitters do you count?\". The task ticks when your count is right.",
    t3: "Put emitter B on A's frequency. One line disappears in the RF view. Find a field that still separates them: **direction** is the one an emitter cannot choose.",
    t4: "Show the truth. Check your count, then look for the hollow marks (pulses that were never recorded) and the crosses (records with no emitter behind them).",
    where: [
      "**Radar warning receivers** work on this stream in real time: within a second or so they must decide which pulses belong to the radar that matters.",
      "**ES systems** on ships and aircraft face the densest streams, with tens of emitters in view at once near a coast or a task group.",
      "**ELINT** analysts look at recorded streams exactly as in the figure: RF against time and AOA against time are their standard first plots.",
    ],
    inSoftware: [
      "The stream is an array of rows sorted by TOA. There is no emitter id column; producing that column is the job of the deinterleaver.",
      "The difference between successive rows is not a PRI. A PRI exists only between pulses of the same emitter, after sorting.",
      "Code must tolerate missing rows and extra rows. An algorithm that needs every pulse of a train will fail on real data.",
      "The rate decides the design: fixed-size binary records, block processing and no per-record allocation.",
    ],
    keys: [
      "The receiver delivers the pulses of **all emitters interleaved**, in order of arrival, with no label on them.",
      "Along time the stream looks random; by RF, AOA or PW each emitter shows up as a line.",
      "The stream has missing pulses and spurious records. Expect both.",
    ],
  },
  tr: {
    s1: "Herkes aynı kuyrukta",
    s1p1: "Önceki derste tek bir yayıcının darbelerini izlediniz. Gerçek alıcı size bunu hiçbir zaman vermez. Yakaladığı her darbe için, kim göndermiş olursa olsun bir kayıt yazar ve kayıtları varış sırasıyla iletir. Ortaya **DTK akışı** çıkar: bölgedeki bütün yayıcıların darbeleri tek kuyrukta, **iç içe geçmiş** halde.",
    s1p2: "Her radarın kendi ritmi vardır, ama bu ritimler birbirine denk gelmez. Üç dört radarı aynı zaman eksenine koyduğunuzda düzen kaybolur: bir kayıtla sonraki arasındaki süre rastgele görünür. Hiçbir satırda da kaydın hangi yayıcıya ait olduğu yazmaz.",
    s2: "Başka bir alana göre bakınca düzen ortaya çıkar",
    s2p1: "Akış yalnızca zaman boyunca karışıktır. Yayıcı, frekansını ve darbe genişliğini genellikle darbeden darbeye korur; yönü de yavaş değişir. Aynı kayıtları zamana karşı frekans ya da zamana karşı geliş açısı olarak çizdiğinizde her yayıcı **yatay bir nokta dizisine** dönüşür. Dizileri saymak, ortamda kaç yayıcı bulunduğuna dair ilk tahmini verir. Bu sayı önemlidir: her radarın PRI'ını ölçmek, onu adlandırmak ve ne kadar tehlikeli olduğunu değerlendirmek gibi sonraki adımların hepsi bu sayıdan başlar.",
    s2p2: "Tek bir alan yetmez. Aynı tipten iki radar aynı frekansı kullanabilir, iki yayıcı aynı yönde bulunabilir. Ayrıştırmanın birkaç alanı birlikte kullanmasının nedeni budur.",
    s2p3: "Yatay dizi, frekansını koruyan yayıcılar için geçerlidir. Bazı radarlar frekansı darbeden darbeye bilerek değiştirir; onların noktaları aşağı yukarı dağılır. Bunun ne yaptığını sonraki dersler gösterecek. Akışı yayıcılara, tam da bu tür bir çizimle ayırmaya **darbe ayrıştırma** denir; bir sonrakinden sonraki derste ayrıca ele alınır.",
    s3: "Akış temiz değildir",
    s3p1: "Bazı darbeler hiç kayda dönüşmez: iki darbe zamanda üst üste geldiğinde alıcı çoğunlukla yalnızca birini ya da ikisinin karışımını ölçer, zayıf darbeler de eşiğin altında kalır. Bazı kayıtların arkasında ise gerçek bir darbe yoktur: gürültü, yansıma ve girişim az sayıda **sahte kayıt** üretir. Yoğun ortamlarda veri hızı saniyede yüz binlerce kayda ulaşabilir.",
    tryTitle: "tek akış, dört farklı bakış",
    tryIntro: "Üstteki şerit alıcının 12 ms içinde ilettiklerini gösterir: bütün darbeler tek renkte, varış sırasıyla. Alttaki grafik aynı kayıtları, düşey eksende seçtiğiniz alanla çizer. Başlangıçta önceki kayda olan süre seçilidir; zamanlamaya dümdüz bakıldığında görülen budur. Yayıcılar ve değerler örnek amaçlıdır.",
    figStrip: "Alınan bütün darbeler tek zaman ekseninde",
    figPlot: "Aynı kayıtlar: varış zamanına karşı seçilen alan",
    strip: "Alınan darbeler (bütün yayıcılar)",
    time: "varış zamanı (ms)",
    cView: "Düşey eksen",
    vDt: "Öncekine fark",
    yDt: "önceki kayda fark (µs)",
    yRf: "RF (MHz)",
    yAoa: "AOA (°)",
    yPw: "PW (µs)",
    cSame: "B yayıcısını A'nın frekansına taşı",
    cGuess: "Kaç yayıcı sayıyorsunuz?",
    cTruth: "Gerçeği göster",
    spurious: "sahte",
    missed: "kaçan",
    rows: "Akışın ilk kayıtları, yazılıma ulaştığı haliyle",
    colEmitter: "yayıcı",
    rRecords: "Kayıt sayısı",
    rRate: "Veri hızı",
    rRateV: (n: number) => `saniyede ${n}`,
    rGuess: "Sizin sayınız",
    rTrue: "Gerçek yayıcı sayısı",
    rMissed: "Kaçan darbe",
    rSpurious: "Sahte kayıt",
    t1: "Düşey eksene **RF** alanını koyun. Dağınık noktalar yatay dizilere oturur: her dizi, frekansını koruyan bir yayıcıdır.",
    t2: "Dizileri sayın ve yanıtınızı \"Kaç yayıcı sayıyorsunuz?\" altında işaretleyin. Doğru sayıyı bulduğunuzda görev tamamlanır.",
    t3: "B yayıcısını A'nın frekansına taşıyın. RF görünümünde bir dizi kaybolur. İkisini hâlâ ayıran bir alan bulun: yayıcının seçemediği tek şey **yönüdür**.",
    t4: "Gerçeği gösterin. Sayınızı denetleyin; ardından içi boş işaretleri (hiç kaydedilmemiş darbeler) ve çarpıları (arkasında yayıcı bulunmayan kayıtlar) bulun.",
    where: [
      "**Radar ikaz alıcıları** bu akışı gerçek zamanda işler: hangi darbelerin önemli radara ait olduğuna bir saniye kadar bir sürede karar vermek zorundadır.",
      "Gemilerdeki ve uçaklardaki **ED sistemleri** en yoğun akışlarla karşılaşır; kıyıya ya da bir görev grubuna yakınken aynı anda onlarca yayıcı görülür.",
      "**ELINT** analistleri kayıtlı akışlara tam da şekildeki gibi bakar: zamana karşı RF ve zamana karşı AOA, ilk çizdikleri grafiklerdir.",
    ],
    inSoftware: [
      "Akış, TOA'ya göre sıralı bir satır dizisidir. Yayıcı kimliği sütunu yoktur; o sütunu üretmek ayrıştırıcının işidir.",
      "Art arda gelen iki satırın farkı PRI değildir. PRI yalnızca aynı yayıcının darbeleri arasında, ayrıştırmadan sonra anlam taşır.",
      "Kod eksik satıra da fazla satıra da dayanmalıdır. Katardaki her darbeyi bekleyen bir algoritma gerçek veride çalışmaz.",
      "Tasarımı veri hızı belirler: sabit boyutlu ikili kayıtlar, blok halinde işleme, kayıt başına bellek ayırmama.",
    ],
    keys: [
      "Alıcı **bütün yayıcıların darbelerini iç içe**, varış sırasıyla ve etiketsiz iletir.",
      "Akış zaman boyunca rastgele görünür; RF, AOA ya da PW'ye göre bakıldığında her yayıcı bir dizi olarak belirir.",
      "Akışta kaçan darbeler de sahte kayıtlar da bulunur. İkisini de bekleyin.",
    ],
  },
});

type View = "dt" | "rf" | "aoa" | "pw";
type Shape = "circle" | "square" | "triangle" | "diamond" | "cross";

const SPAN_US = 12000;
const EMITTERS: { name: string; rf: number; aoa: number; pw: number; pa: number; pri: number; t0: number; ink: string; shape: Shape }[] = [
  { name: "A", rf: 9400, aoa: 40, pw: 1.0, pa: -52, pri: 1000, t0: 120, ink: INK.a, shape: "circle" },
  { name: "B", rf: 9050, aoa: 115, pw: 0.5, pa: -61, pri: 730, t0: 340, ink: INK.b, shape: "square" },
  { name: "C", rf: 8600, aoa: 250, pw: 2.5, pa: -47, pri: 1370, t0: 610, ink: INK.c, shape: "triangle" },
  { name: "D", rf: 9800, aoa: 310, pw: 1.7, pa: -66, pri: 530, t0: 50, ink: INK.d, shape: "diamond" },
];
/** Records with no emitter behind them. */
const SPURIOUS = [
  { toa: 3370, rf: 9230, aoa: 182, pw: 0.15, pa: -78 },
  { toa: 8910, rf: 8840, aoa: 76, pw: 0.2, pa: -80 },
];

interface Rec {
  toa: number;
  rf: number;
  aoa: number;
  pw: number;
  pa: number;
  /** Index into EMITTERS, or -1 for a spurious record. */
  e: number;
  missed: boolean;
}

/** Repeatable pseudo-random value in [-1, 1]. */
function wobble(i: number, k: number): number {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}

function buildStream(sameRf: boolean): Rec[] {
  const out: Rec[] = [];
  EMITTERS.forEach((em, e) => {
    const rf = sameRf && e === 1 ? EMITTERS[0].rf : em.rf;
    for (let i = 0; em.t0 + i * em.pri < SPAN_US; i++) {
      const s = e * 100 + i;
      out.push({
        toa: em.t0 + i * em.pri + 0.05 * wobble(s, 1),
        rf: rf + 5 * wobble(s, 2),
        pw: em.pw * (1 + 0.05 * wobble(s, 3)),
        pa: em.pa + 1.5 * wobble(s, 4),
        aoa: em.aoa + 4 * wobble(s, 5),
        e,
        missed: wobble(s, 9) < -0.86,
      });
    }
  });
  for (const s of SPURIOUS) out.push({ ...s, e: -1, missed: false });
  return out.sort((a, b) => a.toa - b.toa);
}

function Mark({ shape, x, y, ink, hollow }: { shape: Shape; x: number; y: number; ink: string; hollow?: boolean }) {
  const p = { fill: hollow ? "none" : ink, stroke: ink, strokeWidth: hollow ? 1.2 : 0 };
  if (shape === "circle") return <circle cx={x} cy={y} r={3.4} {...p} />;
  if (shape === "square") return <rect x={x - 3} y={y - 3} width={6} height={6} {...p} />;
  if (shape === "triangle") return <path d={`M${x} ${y - 4} L${x + 4} ${y + 3} H${x - 4} Z`} {...p} />;
  if (shape === "diamond") return <path d={`M${x} ${y - 4.2} L${x + 4.2} ${y} L${x} ${y + 4.2} L${x - 4.2} ${y} Z`} {...p} />;
  return <path d={`M${x - 3.5} ${y - 3.5} L${x + 3.5} ${y + 3.5} M${x + 3.5} ${y - 3.5} L${x - 3.5} ${y + 3.5}`} stroke={ink} strokeWidth={1.6} fill="none" />;
}

const RANGE: Record<View, [number, number]> = { dt: [0, 600], rf: [8400, 10000], aoa: [0, 360], pw: [0, 3] };

function Body() {
  const m = useMessages(M);
  const [view, setView] = useState<View>("dt");
  const [sameRf, setSameRf] = useState(false);
  const [guess, setGuess] = useState("");
  const [truth, setTruth] = useState(false);

  const all = useMemo(() => buildStream(sameRf), [sameRf]);
  const recs = useMemo(() => all.filter((r) => !r.missed), [all]);
  const missed = all.length - recs.length;

  const value = (r: Rec, i: number, list: Rec[]): number | null => {
    if (view === "rf") return r.rf;
    if (view === "aoa") return r.aoa;
    if (view === "pw") return r.pw;
    return i === 0 ? null : r.toa - list[i - 1].toa;
  };
  const yLabel = view === "rf" ? m.yRf : view === "aoa" ? m.yAoa : view === "pw" ? m.yPw : m.yDt;
  const inkOf = (r: Rec) => (!truth ? INK.ink : r.e < 0 ? INK.ink : EMITTERS[r.e].ink);
  const shapeOf = (r: Rec): Shape => (!truth ? "circle" : r.e < 0 ? "cross" : EMITTERS[r.e].shape);

  const controls = (
    <>
      <Segmented
        label={m.cView}
        value={view}
        onChange={setView}
        options={[
          { value: "dt", label: m.vDt },
          { value: "rf", label: "RF" },
          { value: "aoa", label: "AOA" },
          { value: "pw", label: "PW" },
        ]}
      />
      <Checkbox checked={sameRf} onChange={setSameRf} label={m.cSame} />
      <Segmented label={m.cGuess} value={guess} onChange={setGuess} options={["2", "3", "4", "5", "6"].map((v) => ({ value: v, label: v }))} />
      <Checkbox checked={truth} onChange={setTruth} label={m.cTruth} />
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
        <P>{m.s2p3}</P>
      </Section>
      <Section title={m.s3}>
        <P>{m.s3p1}</P>
      </Section>

      <Try
        lessonId={ID}
        title={m.tryTitle}
        intro={m.tryIntro}
        controls={controls}
        tasks={[
          { id: "by-rf", text: m.t1, met: view === "rf" },
          { id: "count", text: m.t2, met: guess === "4" },
          { id: "same-rf", text: m.t3, met: sameRf && (view === "aoa" || view === "pw") },
          { id: "truth", text: m.t4, met: truth },
        ]}
      >
        <Stage height={truth ? 92 : 70} label={m.figStrip}>
          {(w) => {
            const left = 58;
            const tx = (t: number) => left + (t / SPAN_US) * (w - left - 14);
            const base = truth ? 84 : 62;
            const step = Math.min(64, (w - 20) / 6);
            return (
              <>
                <text x={10} y={16} fill={INK.muted}>
                  {m.strip}
                </text>
                {truth && (
                  <g>
                    {EMITTERS.map((em, i) => (
                      <g key={em.name}>
                        <Mark shape={em.shape} x={16 + i * step * 0.62} y={32} ink={em.ink} />
                        <text x={24 + i * step * 0.62} y={36} fill={INK.ink} fontWeight={600}>
                          {em.name}
                        </text>
                      </g>
                    ))}
                    <Mark shape="cross" x={16 + 4 * step * 0.62} y={32} ink={INK.ink} />
                    <text x={24 + 4 * step * 0.62} y={36} fill={INK.ink}>
                      {m.spurious}
                    </text>
                    <Mark shape="circle" x={24 + 4 * step * 0.62 + 52} y={32} ink={INK.muted} hollow />
                    <text x={32 + 4 * step * 0.62 + 52} y={36} fill={INK.ink}>
                      {m.missed}
                    </text>
                  </g>
                )}
                <line x1={left} x2={w - 14} y1={base} y2={base} stroke={INK.frame} />
                {all.map((r, i) =>
                  r.missed ? (
                    truth && <line key={i} x1={tx(r.toa)} x2={tx(r.toa)} y1={base} y2={base - 30} stroke={EMITTERS[r.e].ink} strokeDasharray="2 3" />
                  ) : (
                    <line key={i} x1={tx(r.toa)} x2={tx(r.toa)} y1={base} y2={base - (r.e < 0 ? 12 : 30)} stroke={inkOf(r)} strokeWidth={1.5} />
                  ),
                )}
              </>
            );
          }}
        </Stage>
        <div className="mt-1">
          <Plot height={250} label={m.figPlot} x={[0, SPAN_US / 1000]} y={RANGE[view]} xLabel={m.time} yLabel={yLabel} xTicks={[0, 2, 4, 6, 8, 10, 12]}>
            {({ sx, sy, left, iw }) => (
              <>
                {recs.map((r, i) => {
                  const v = value(r, i, recs);
                  return v === null ? null : <Mark key={i} shape={shapeOf(r)} x={sx(r.toa / 1000)} y={sy(Math.min(v, RANGE[view][1]))} ink={inkOf(r)} />;
                })}
                {truth &&
                  view !== "dt" &&
                  all.filter((r) => r.missed).map((r, i) => <Mark key={`m${i}`} shape={EMITTERS[r.e].shape} x={sx(r.toa / 1000)} y={sy(value(r, 1, all) ?? 0)} ink={EMITTERS[r.e].ink} hollow />)}
                {truth &&
                  view !== "dt" &&
                  EMITTERS.map((em, e) => {
                    const v = view === "rf" ? (sameRf && e === 1 ? EMITTERS[0].rf : em.rf) : view === "aoa" ? em.aoa : em.pw;
                    // With B on A's frequency the two labels would sit on each other.
                    const dy = view === "rf" && sameRf && e === 1 ? 18 : -8;
                    return (
                      <text key={em.name} x={left + iw - 6} y={sy(v) + dy} textAnchor="end" fill={INK.ink} fontWeight={600}>
                        {em.name}
                      </text>
                    );
                  })}
              </>
            )}
          </Plot>
        </div>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rRecords, v: String(recs.length) },
              { k: m.rRate, v: m.rRateV(Math.round(recs.length / (SPAN_US / 1e6))) },
              { k: m.rGuess, v: guess || "?", tone: truth && guess ? (guess === "4" ? "ok" : "err") : undefined },
              { k: m.rTrue, v: truth ? String(EMITTERS.length) : "?" },
              { k: m.rMissed, v: truth ? String(missed) : "?" },
              { k: m.rSpurious, v: truth ? String(SPURIOUS.length) : "?" },
            ]}
          />
        </div>
        <p className="mt-3 text-xs font-medium text-muted">{m.rows}</p>
        <div className="mt-1 overflow-x-auto">
          <table className="w-full max-w-[560px] border-y border-line font-cond text-xs text-fg tabular">
            <thead>
              <tr className="border-b border-line text-left text-faint">
                {["#", "TOA µs", "RF MHz", "PW µs", "PA dBm", "AOA °", ...(truth ? [m.colEmitter] : [])].map((h) => (
                  <th key={h} className="py-1 pr-2 font-normal whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recs.slice(0, 8).map((r, i) => (
                <tr key={i}>
                  <td className="py-0.5 pr-2 text-faint">{i}</td>
                  <td className="pr-2">{r.toa.toFixed(1)}</td>
                  <td className="pr-2">{r.rf.toFixed(0)}</td>
                  <td className="pr-2">{r.pw.toFixed(2)}</td>
                  <td className="pr-2">{r.pa.toFixed(1)}</td>
                  <td className="pr-2">{r.aoa.toFixed(1)}</td>
                  {truth && <td className="pr-2 font-semibold">{r.e < 0 ? m.spurious : EMITTERS[r.e].name}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Try>

      <Usage where={m.where} inSoftware={m.inSoftware} />
      <KeyPoints points={m.keys} />
    </>
  );
}

export const lesson: LessonDef = {
  id: ID,
  module: "pdw",
  minutes: 8,
  title: { en: "The PDW stream: pulses from everyone at once", tr: "DTK akışı: herkesin darbeleri bir arada" },
  summary: {
    en: "What the receiver's output looks like when several emitters are on the air, and how order appears in it.",
    tr: "Birden çok yayıcı yayındayken alıcının çıktısı neye benzer, içindeki düzen nasıl görünür hale gelir.",
  },
  taskIds: ["by-rf", "count", "same-rf", "truth"],
  quiz: [
    {
      id: "dtk-stream.q1",
      correct: 1,
      text: {
        en: {
          question: "You sort a PDW stream by TOA and subtract each arrival time from the next. The differences look irregular. What is the most likely reason?",
          options: [
            "The receiver's clock is faulty",
            "The rows belong to several emitters whose pulses are interleaved",
            "Every radar in the area uses a random PRI",
            "The pulse widths were not subtracted first",
          ],
          explanation: "The stream holds everyone's pulses in arrival order. A difference between neighbouring rows usually spans two different emitters, so it is not a PRI of anything. Regular timing appears only after the rows are sorted by emitter.",
        },
        tr: {
          question: "DTK akışını TOA'ya göre sıralayıp her varış zamanını bir sonrakinden çıkarıyorsunuz. Farklar düzensiz görünüyor. En olası neden nedir?",
          options: [
            "Alıcının saati arızalıdır",
            "Satırlar, darbeleri iç içe geçmiş birkaç yayıcıya aittir",
            "Bölgedeki bütün radarlar rastgele PRI kullanıyordur",
            "Önce darbe genişlikleri çıkarılmamıştır",
          ],
          explanation: "Akışta herkesin darbeleri varış sırasıyla durur. Komşu iki satır çoğunlukla farklı yayıcılara aittir; aralarındaki fark hiçbir şeyin PRI değeri değildir. Düzenli zamanlama ancak satırlar yayıcılara ayrıldıktan sonra görünür.",
        },
      },
    },
    {
      id: "dtk-stream.q2",
      correct: 3,
      text: {
        en: {
          question: "Two radars of the same type work on the same frequency with the same pulse width. Which field is most likely to keep their records apart?",
          options: ["RF, measured more finely", "PW, measured more finely", "TOA, because it differs for every pulse", "AOA, because they are in different places"],
          explanation: "Frequency and pulse width are choices of the radar, and two radars can make the same choice. Direction follows from where the emitter is. TOA differs for every pulse of every emitter, so by itself it groups nothing.",
        },
        tr: {
          question: "Aynı tipten iki radar aynı frekansta, aynı darbe genişliğiyle çalışıyor. Kayıtlarını birbirinden ayırma olasılığı en yüksek alan hangisidir?",
          options: ["Daha ince ölçülmüş RF", "Daha ince ölçülmüş PW", "Her darbede farklı olduğu için TOA", "Farklı yerlerde bulundukları için AOA"],
          explanation: "Frekans ve darbe genişliği radarın seçimidir; iki radar aynı seçimi yapabilir. Yön ise yayıcının bulunduğu yerden kaynaklanır. TOA her yayıcının her darbesinde farklıdır, tek başına hiçbir şeyi gruplamaz.",
        },
      },
    },
  ],
  glossary: ["pdw", "toa", "aoa", "deinterleaving"],
  scenarios: ["SCN-08"],
  pages: ["/analyze/signal"],
  Body,
};

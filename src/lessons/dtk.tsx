"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Defs, INK, KeyPoints, P, Readouts, Section, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { Checkbox } from "@/components/ui/Fields";
import { Button } from "@/components/ui/primitives";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "dtk";

const M = messages({
  en: {
    s1: "What the receiver sees",
    s1p1: "An electronic support (ES) receiver does not transmit; it listens. Every radar in the area sends pulses, and some of each radar's energy reaches the receiver's antenna. A single radar sends hundreds or thousands of pulses per second, and many radars are on the air at once.",
    s1p2: "Keeping the raw signal of every pulse would be far too much data. So the receiver measures a handful of numbers for each pulse and writes them as one short record. That record is the **pulse descriptor word (PDW)**. Everything an ES system later reports, such as which emitters are present, what type they are and where they are, is worked out from streams of these records.",
    s2: "What is in the record",
    s2p1: "The exact layout differs from system to system, but five measurements are almost always there. Each answers one plain question about the pulse.",
    fToa: "Time of arrival (TOA)",
    fToaD: "**When** the pulse started. The only field that always differs from one pulse to the next of the same emitter.",
    fRf: "Frequency (RF)",
    fRfD: "**On which frequency** the pulse was sent. Tells radars apart and hints at what they are for.",
    fPw: "Pulse width (PW)",
    fPwD: "**How long** the pulse lasted. Search radars tend to use longer pulses, tracking radars shorter ones.",
    fPa: "Pulse amplitude (PA)",
    fPaD: "**How strong** the pulse was at the receiver. It falls with distance, and it rises and falls as the radar's beam sweeps towards and away from you (the scan lesson shows what that looks like).",
    fAoa: "Angle of arrival (AOA)",
    fAoaD: "**From which direction** the pulse came, measured from your own platform. It comes from comparing the pulse across several antennas (the direction-finding lesson shows how). It is fixed by where the emitter is, not by the radar's settings, so it is the most reliable field for sorting. It does shift when your own platform turns, though: a turn moves every angle at once.",
    s2p2: "Real records usually carry a few flags as well, for example whether the frequency changed inside the pulse or whether the measurement is valid.",
    s3: "What is not in the record",
    s3p1: "A PDW describes **one pulse**, not an emitter. There is no range in it: a passive receiver has nothing to time an echo against, so it knows the direction but not the distance. There is no emitter name either, and no pulse repetition interval (PRI). The PRI is a property of a train of pulses; it appears only when the arrival times of successive records are compared.",
    s3p2: "This is why the records are only the starting point. Sorting them into emitters, measuring the PRI and naming the emitter are the next steps, each covered in its own lesson.",
    tryTitle: "one pulse, one record",
    tryIntro: "The top strip shows pulses from one emitter arriving over time, at true scale: the pulses are so short against the gap between them that they look like lines. The lower part enlarges the selected pulse. Change the emitter and watch which field of the record follows.",
    figure: "Pulses from one emitter on a time axis, the selected pulse enlarged with its width and amplitude, a dial for its angle of arrival and a ruler for its frequency",
    train: "Arriving pulses (true scale)",
    zoom: "Selected pulse, enlarged",
    time: "time",
    north: "N",
    prev: "Previous pulse",
    next: "Next pulse",
    pulseN: (n: number, total: number) => `Pulse ${n} of ${total}`,
    cRf: "Emitter frequency",
    cPw: "Emitter pulse width",
    cBearing: "Direction to the emitter",
    cDist: "Distance to the emitter",
    cNoise: "Measurement noise",
    record: "PDW record of the selected pulse",
    t1: "Select another pulse on the time axis. Look at which field of the record changes: between pulses of the same emitter, only the **time of arrival** moves on.",
    t2: "Move the emitter to at least twice the distance (100 km or more). The amplitude drops by about 6 dB and no other field changes: **there is no range field in a PDW**.",
    t3: "Turn the direction past 180°. Only the **angle of arrival** follows.",
    t4: "Switch measurement noise on and step to another pulse. Even pulses of the same emitter are never measured exactly alike; later processing has to allow for that with tolerances.",
    where: [
      "**Radar warning receivers** on aircraft build PDWs to warn the crew within a second or two that a radar is looking at them.",
      "**ES systems** on ships, aircraft and ground stations use them to build the picture of who is transmitting in the area.",
      "**ELINT** collection records them over long periods to work out the parameters of radars that are not yet in any library.",
    ],
    inSoftware: [
      "The PDW stream is the input of almost every ES algorithm. If you work on sorting, identification or display, this is your raw data.",
      "Each field has a unit, a resolution and a width in bits that the receiver fixes. Mixing up µs and ns, or MHz and Hz, is the classic integration fault.",
      "The rate is high: a busy environment produces hundreds of thousands of records per second, so they are handled as packed binary, not as objects.",
      "Field values are measurements with error. Compare them with tolerances, never with equality.",
    ],
    keys: [
      "A PDW is the record of **one pulse**: when, on which frequency, how long, how strong, from where.",
      "It holds no range, no identity and no PRI. Those come from processing many records together.",
      "Every field is a measurement and carries error.",
    ],
  },
  tr: {
    s1: "Alıcı ne görür",
    s1p1: "Elektronik destek (ED) alıcısı yayın yapmaz, dinler. Bölgedeki her radar darbe gönderir ve bu enerjinin bir kısmı alıcının antenine ulaşır. Tek bir radar saniyede yüzlerce, binlerce darbe gönderir; üstelik aynı anda birçok radar yayındadır.",
    s1p2: "Her darbenin ham sinyalini saklamak çok büyük bir veri yükü olurdu. Alıcı bunun yerine her darbe için birkaç sayı ölçer ve bunları tek satırlık kısa bir kayıt olarak yazar. Bu kayda **darbe tanımlama kelimesi (DTK)** denir; İngilizce kaynaklarda PDW olarak geçer. ED sisteminin sonradan bildirdiği her şey, yani ortamda hangi yayıcıların bulunduğu, bunların türü ve yeri, DTK akışlarından çıkarılır.",
    s2: "Kayıtta ne var",
    s2p1: "Kaydın yapısı sistemden sisteme değişir, ama şu beş ölçüm hemen her zaman bulunur. Her biri darbe hakkında basit bir soruyu yanıtlar.",
    fToa: "Varış zamanı (TOA)",
    fToaD: "Darbe **ne zaman** başladı. Aynı yayıcının bir darbesinden ötekine her zaman değişen tek alan.",
    fRf: "Frekans (RF)",
    fRfD: "Darbe **hangi frekansta** gönderildi. Radarları birbirinden ayırır, ne amaçla kullanıldıklarına dair ipucu verir.",
    fPw: "Darbe genişliği (PW)",
    fPwD: "Darbe **ne kadar sürdü**. Arama radarları genellikle uzun, takip radarları kısa darbe kullanır.",
    fPa: "Darbe genliği (PA)",
    fPaD: "Darbe alıcıya **ne kadar güçlü** ulaştı. Uzaklıkla düşer; radarın hüzmesi size doğru dönüp uzaklaştıkça da yükselip alçalır (tarama dersi bunun nasıl göründüğünü gösterir).",
    fAoa: "Geliş açısı (AOA)",
    fAoaD: "Darbe **hangi yönden** geldi; kendi platformunuza göre ölçülür. Darbenin birkaç antende karşılaştırılmasıyla bulunur (yön bulma dersi nasıl yapıldığını gösterir). Radarın ayarlarıyla değil yayıcının bulunduğu yerle belirlenir; bu yüzden ayrıştırmada en güvenilir alandır. Ama kendi platformunuz döndüğünde kayar: dönüş bütün açıları birden kaydırır.",
    s2p2: "Gerçek kayıtlarda çoğu zaman birkaç bayrak da bulunur: örneğin frekansın darbe içinde değişip değişmediği ya da ölçümün geçerli olup olmadığı.",
    s3: "Kayıtta ne yok",
    s3p1: "DTK bir yayıcıyı değil, **tek bir darbeyi** anlatır. İçinde menzil yoktur: pasif alıcının yankı süresini ölçebileceği bir gönderim anı olmadığından yönü bilir, uzaklığı bilemez. Yayıcının adı da yoktur, darbe tekrarlama aralığı (PRI) da. PRI bir darbe katarının özelliğidir; ancak art arda gelen kayıtların varış zamanları karşılaştırıldığında ortaya çıkar.",
    s3p2: "Bu yüzden kayıtlar yalnızca başlangıç noktasıdır. Kayıtları yayıcılara ayırmak, PRI'ı ölçmek ve yayıcıyı adlandırmak sonraki adımlardır; her biri ayrı bir derste işlenir.",
    tryTitle: "bir darbe, bir kayıt",
    tryIntro: "Üstteki şerit, tek bir yayıcıdan gelen darbeleri gerçek ölçekte gösterir: darbeler, aralarındaki boşluğa göre o kadar kısadır ki çizgi gibi görünür. Alt bölüm seçili darbeyi büyütür. Yayıcıyı değiştirin ve kayıttaki hangi alanın buna uyduğunu izleyin.",
    figure: "Tek bir yayıcının zaman eksenindeki darbeleri, genişliği ve genliğiyle büyütülmüş seçili darbe, geliş açısını gösteren kadran ve frekansını gösteren cetvel",
    train: "Gelen darbeler (gerçek ölçek)",
    zoom: "Seçili darbe, büyütülmüş",
    time: "zaman",
    north: "K",
    prev: "Önceki darbe",
    next: "Sonraki darbe",
    pulseN: (n: number, total: number) => `Darbe ${n}/${total}`,
    cRf: "Yayıcının frekansı",
    cPw: "Yayıcının darbe genişliği",
    cBearing: "Yayıcının yönü",
    cDist: "Yayıcının uzaklığı",
    cNoise: "Ölçüm gürültüsü",
    record: "Seçili darbenin DTK kaydı",
    t1: "Zaman ekseninde başka bir darbe seçin. Kayıtta hangi alanın değiştiğine bakın: aynı yayıcının darbeleri arasında yalnızca **varış zamanı** ilerler.",
    t2: "Yayıcıyı en az iki katı uzağa götürün (100 km ya da ötesi). Genlik yaklaşık 6 dB düşer, başka hiçbir alan değişmez: **DTK'da menzil alanı yoktur**.",
    t3: "Yönü 180°'nin ötesine çevirin. Buna yalnızca **geliş açısı** uyar.",
    t4: "Ölçüm gürültüsünü açın ve başka bir darbeye geçin. Aynı yayıcının darbeleri bile birebir aynı ölçülmez; sonraki işleme adımları bunu toleranslarla karşılamak zorundadır.",
    where: [
      "Uçaklardaki **radar ikaz alıcıları**, mürettebatı bir radarın kendilerine baktığı konusunda bir iki saniye içinde uyarmak için DTK üretir.",
      "Gemilerdeki, uçaklardaki ve yer istasyonlarındaki **ED sistemleri**, bölgede kimin yayın yaptığının resmini DTK'lardan kurar.",
      "**ELINT** toplama sistemleri, henüz hiçbir kütüphanede bulunmayan radarların parametrelerini çıkarmak için DTK'ları uzun süre kaydeder.",
    ],
    inSoftware: [
      "DTK akışı hemen her ED algoritmasının girdisidir. Ayrıştırma, tanımlama ya da gösterim üzerinde çalışıyorsanız ham veriniz budur.",
      "Her alanın birimini, çözünürlüğünü ve bit genişliğini alıcı belirler. µs ile ns'yi ya da MHz ile Hz'i karıştırmak, entegrasyonda en sık görülen hatadır.",
      "Veri hızı yüksektir: yoğun bir ortamda saniyede yüz binlerce kayıt oluşur. Bu yüzden kayıtlar nesne olarak değil, paketlenmiş ikili veri olarak işlenir.",
      "Alan değerleri hata içeren ölçümlerdir. Eşitlikle değil, toleransla karşılaştırın.",
    ],
    keys: [
      "DTK **tek bir darbenin** kaydıdır: ne zaman, hangi frekansta, ne kadar süre, ne kadar güçlü, hangi yönden.",
      "İçinde menzil, kimlik ve PRI yoktur. Bunlar çok sayıda kaydın birlikte işlenmesiyle elde edilir.",
      "Her alan bir ölçümdür ve hata taşır.",
    ],
  },
});

const PRI_US = 1000;
const T0_US = 1250;
const N_PULSES = 7;
const EIRP_DBM = 100;
const START = { sel: 2, rf: 9400, pw: 1, bearing: 47, dist: 50 };

/** Repeatable pseudo-random value in [-1, 1] for pulse `i`, channel `k`. */
function wobble(i: number, k: number): number {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}

/** One-way received power: the emitter's radiated power less free-space loss. */
function receivedDbm(distKm: number, rfMHz: number): number {
  return EIRP_DBM - (32.45 + 20 * Math.log10(distKm) + 20 * Math.log10(rfMHz));
}

function Body() {
  const m = useMessages(M);
  const [sel, setSel] = useState(START.sel);
  const [rf, setRf] = useState(START.rf);
  const [pw, setPw] = useState(START.pw);
  const [bearing, setBearing] = useState(START.bearing);
  const [dist, setDist] = useState(START.dist);
  const [noise, setNoise] = useState(false);
  const [selAtNoise, setSelAtNoise] = useState<number | null>(null);

  const n = noise ? 1 : 0;
  const pulse = (i: number) => ({
    toa: T0_US + i * PRI_US + n * 0.05 * wobble(i, 1),
    rf: rf + n * 3 * wobble(i, 2),
    pw: Math.max(0.05, pw + n * 0.06 * wobble(i, 3)),
    pa: receivedDbm(dist, rf) + n * 1.5 * wobble(i, 4),
    aoa: (bearing + n * 2.5 * wobble(i, 5) + 360) % 360,
  });
  const cur = pulse(sel);

  const controls = (
    <>
      <div className="flex items-center justify-between gap-2">
        <Button size="sm" icon={ChevronLeft} aria-label={m.prev} title={m.prev} disabled={sel === 0} onClick={() => setSel(sel - 1)} />
        <span className="font-cond text-sm font-medium text-fg tabular">{m.pulseN(sel + 1, N_PULSES)}</span>
        <Button size="sm" icon={ChevronRight} aria-label={m.next} title={m.next} disabled={sel === N_PULSES - 1} onClick={() => setSel(sel + 1)} />
      </div>
      <SliderField label={m.cRf} value={rf} onChange={setRf} min={8000} max={12000} step={50} display={`${rf} MHz`} />
      <SliderField label={m.cPw} value={pw} onChange={setPw} min={0.2} max={10} step={0.2} display={`${pw.toFixed(1)} µs`} />
      <SliderField label={m.cBearing} value={bearing} onChange={setBearing} min={0} max={359} display={`${String(bearing).padStart(3, "0")}°`} />
      <SliderField label={m.cDist} value={dist} onChange={setDist} min={10} max={200} step={5} display={`${dist} km`} />
      <Checkbox
        checked={noise}
        onChange={(v) => {
          setNoise(v);
          setSelAtNoise(v ? sel : null);
        }}
        label={m.cNoise}
      />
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
        <Defs
          items={[
            { term: m.fToa, unit: "µs", desc: m.fToaD },
            { term: m.fRf, unit: "MHz", desc: m.fRfD },
            { term: m.fPw, unit: "µs", desc: m.fPwD },
            { term: m.fPa, unit: "dBm", desc: m.fPaD },
            { term: m.fAoa, unit: "°", desc: m.fAoaD },
          ]}
        />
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
          { id: "pick", text: m.t1, met: sel !== START.sel },
          { id: "far", text: m.t2, met: dist >= 100 },
          { id: "turn", text: m.t3, met: bearing > 180 },
          { id: "noise", text: m.t4, met: noise && selAtNoise !== null && sel !== selAtNoise },
        ]}
      >
        <Stage height={300} label={m.figure}>
          {(w) => {
            const padX = 20;
            const span = N_PULSES * PRI_US;
            const tx = (t: number) => padX + ((t - T0_US + PRI_US / 2) / span) * (w - 2 * padX);
            const baseY = 84;
            // Amplitude drawn on a dB scale between the weakest and strongest values the sliders can give.
            const amp = (dbm: number) => 12 + ((dbm - -90) / (-25 - -90)) * 44;
            const zoomW = Math.min(w - 250, 420);
            const zx0 = padX + 34;
            const zBase = 262;
            const usPx = (zoomW - 50) / 12;
            const zAmp = amp(cur.pa) * 1.6;
            const dial = { x: w - 76, y: 188, r: 44 };
            const a = (cur.aoa * Math.PI) / 180;
            const rulerX0 = w - 190;
            const rulerX1 = w - 20;
            const rfx = (f: number) => rulerX0 + ((f - 8000) / 4000) * (rulerX1 - rulerX0);
            return (
              <>
                <text x={padX} y={18} fill={INK.muted}>
                  {m.train}
                </text>
                <line x1={padX} x2={w - padX} y1={baseY} y2={baseY} stroke={INK.frame} />
                {Array.from({ length: N_PULSES }, (_, i) => {
                  const p = pulse(i);
                  const on = i === sel;
                  return (
                    <g key={i} onClick={() => setSel(i)} className="cursor-pointer">
                      <rect x={tx(p.toa) - 14} y={24} width={28} height={baseY - 20} fill="transparent" />
                      <line x1={tx(p.toa)} x2={tx(p.toa)} y1={baseY} y2={baseY - amp(p.pa)} stroke={on ? INK.accent : INK.ink} strokeWidth={on ? 3 : 1.5} />
                      {on && <path d={`M${tx(p.toa) - 5} ${baseY + 5} h10 l-5 6 z`} fill={INK.accent} />}
                    </g>
                  );
                })}
                <text x={tx(cur.toa)} y={baseY + 25} textAnchor="middle" fill={INK.accent} fontWeight={600}>
                  TOA {cur.toa.toFixed(1)} µs
                </text>
                <text x={w - padX} y={baseY + 25} textAnchor="end" fill={INK.tick}>
                  {m.time} →
                </text>

                <line x1={padX} x2={w - padX} y1={126} y2={126} stroke={INK.grid} />
                <text x={padX} y={146} fill={INK.muted}>
                  {m.zoom}
                </text>
                <line x1={zx0 - 14} x2={zx0 + 12 * usPx} y1={zBase} y2={zBase} stroke={INK.frame} />
                <path
                  d={`M${zx0 - 14} ${zBase} H${zx0} V${zBase - zAmp} H${zx0 + cur.pw * usPx} V${zBase} H${zx0 + 12 * usPx}`}
                  fill="none"
                  stroke={INK.accent}
                  strokeWidth={2}
                />
                {[0, 2, 4, 6, 8, 10, 12].map((t) => (
                  <g key={t}>
                    <line x1={zx0 + t * usPx} x2={zx0 + t * usPx} y1={zBase} y2={zBase + 4} stroke={INK.frame} />
                    <text x={zx0 + t * usPx} y={zBase + 16} textAnchor="middle" fill={INK.tick}>
                      {t}
                    </text>
                  </g>
                ))}
                <text x={zx0 + 12 * usPx + 8} y={zBase + 16} fill={INK.tick}>
                  µs
                </text>
                {/* Width bracket above the pulse, amplitude bracket to its left. */}
                <path d={`M${zx0} ${zBase - zAmp - 8} v-5 H${zx0 + cur.pw * usPx} v5`} fill="none" stroke={INK.ink} />
                <text x={zx0 + (cur.pw * usPx) / 2} y={zBase - zAmp - 18} textAnchor="middle" fill={INK.ink} fontWeight={600}>
                  PW {cur.pw.toFixed(2)} µs
                </text>
                <path d={`M${zx0 - 20} ${zBase} h-5 V${zBase - zAmp} h5`} fill="none" stroke={INK.ink} />
                <text x={zx0 - 28} y={zBase - zAmp - 6} fill={INK.ink} fontWeight={600}>
                  PA
                </text>

                <circle cx={dial.x} cy={dial.y} r={dial.r} fill="none" stroke={INK.frame} />
                {[0, 90, 180, 270].map((d) => {
                  const r = (d * Math.PI) / 180;
                  return <line key={d} x1={dial.x + Math.sin(r) * dial.r} y1={dial.y - Math.cos(r) * dial.r} x2={dial.x + Math.sin(r) * (dial.r + 5)} y2={dial.y - Math.cos(r) * (dial.r + 5)} stroke={INK.ink} />;
                })}
                <text x={dial.x} y={dial.y - dial.r - 9} textAnchor="middle" fill={INK.tick}>
                  {m.north}
                </text>
                <line x1={dial.x} y1={dial.y} x2={dial.x + Math.sin(a) * (dial.r - 4)} y2={dial.y - Math.cos(a) * (dial.r - 4)} stroke={INK.accent} strokeWidth={2} />
                <rect x={dial.x - 3} y={dial.y - 3} width={6} height={6} fill={INK.ink} />
                <text x={dial.x - dial.r - 12} y={dial.y + 4} textAnchor="end" fill={INK.ink} fontWeight={600}>
                  AOA {cur.aoa.toFixed(1)}°
                </text>

                <line x1={rulerX0} x2={rulerX1} y1={zBase} y2={zBase} stroke={INK.frame} />
                {[8, 9, 10, 11, 12].map((g) => (
                  <g key={g}>
                    <line x1={rfx(g * 1000)} x2={rfx(g * 1000)} y1={zBase} y2={zBase + 4} stroke={INK.frame} />
                    <text x={rfx(g * 1000)} y={zBase + 16} textAnchor="middle" fill={INK.tick}>
                      {g}
                    </text>
                  </g>
                ))}
                <text x={rulerX0 - 6} y={zBase + 16} textAnchor="end" fill={INK.tick}>
                  GHz
                </text>
                <line x1={rfx(cur.rf)} x2={rfx(cur.rf)} y1={zBase} y2={zBase - 12} stroke={INK.accent} strokeWidth={2} />
                <text x={rfx(cur.rf)} y={zBase - 17} textAnchor="middle" fill={INK.ink} fontWeight={600}>
                  RF
                </text>
              </>
            );
          }}
        </Stage>
        <p className="mt-3 text-xs font-medium text-muted">{m.record}</p>
        <div className="mt-1">
          <Readouts
            items={[
              { k: "TOA", v: `${cur.toa.toFixed(1)} µs` },
              { k: "RF", v: `${cur.rf.toFixed(0)} MHz` },
              { k: "PW", v: `${cur.pw.toFixed(2)} µs` },
              { k: "PA", v: `${cur.pa.toFixed(1)} dBm` },
              { k: "AOA", v: `${cur.aoa.toFixed(1)}°` },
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
  module: "pdw",
  minutes: 8,
  title: { en: "What is a PDW record?", tr: "DTK kaydı nedir?" },
  summary: {
    en: "The few numbers a receiver measures for every pulse, and what they do and do not tell you.",
    tr: "Alıcının her darbe için ölçtüğü birkaç sayı; bunların söyledikleri ve söylemedikleri.",
  },
  taskIds: ["pick", "far", "turn", "noise"],
  quiz: [
    {
      id: "dtk.q1",
      correct: 2,
      text: {
        en: {
          question: "Which of these is not found in a PDW record?",
          options: ["The time the pulse arrived", "The direction the pulse came from", "The range of the emitter", "The width of the pulse"],
          explanation: "A passive receiver does not know when the pulse was sent, so it cannot time the journey. It reports a direction, not a distance. Range has to be worked out in other ways, for example from bearings taken at several positions.",
        },
        tr: {
          question: "Aşağıdakilerden hangisi DTK kaydında bulunmaz?",
          options: ["Darbenin varış zamanı", "Darbenin geldiği yön", "Yayıcının menzili", "Darbenin genişliği"],
          explanation: "Pasif alıcı darbenin ne zaman gönderildiğini bilmediği için yolculuk süresini ölçemez. Yön bildirir, uzaklık bildirmez. Menzil başka yollarla, örneğin farklı konumlardan alınan kerterizlerle bulunur.",
        },
      },
    },
    {
      id: "dtk.q2",
      correct: 1,
      text: {
        en: {
          question: "You have the PDW records of two successive pulses from the same radar. Where does its PRI come from?",
          options: ["From the PRI field in each record", "From the difference between the two arrival times", "From the sum of the two pulse widths", "From the difference between the two amplitudes"],
          explanation: "A single record describes a single pulse, and one pulse has no repetition interval. The PRI is the gap between successive arrival times, so it only exists once the pulses have been grouped by emitter.",
        },
        tr: {
          question: "Elinizde aynı radardan art arda gelen iki darbenin DTK kayıtları var. Radarın PRI değeri nereden elde edilir?",
          options: ["Her kayıttaki PRI alanından", "İki varış zamanı arasındaki farktan", "İki darbe genişliğinin toplamından", "İki genlik arasındaki farktan"],
          explanation: "Tek bir kayıt tek bir darbeyi anlatır; tek darbenin de tekrarlama aralığı olmaz. PRI, art arda gelen varış zamanları arasındaki farktır. Bu yüzden ancak darbeler yayıcılara göre gruplandıktan sonra ortaya çıkar.",
        },
      },
    },
  ],
  glossary: ["pdw", "toa", "aoa", "es"],
  scenarios: ["SCN-08"],
  pages: ["/analyze/signal"],
  Body,
};

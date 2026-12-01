"use client";
import { useState } from "react";
import { Defs, Formula, INK, KeyPoints, P, Plot, Readouts, Section, SliderField, Try, Usage } from "@/components/lessons/kit";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "db";

const M = messages({
  en: {
    s1: "Why power is counted in dB",
    s1p1: "A radar sends out kilowatts. What comes back from a distant target, or what reaches a listening receiver, can be a billionth of a billionth of that. Numbers that span such a range are awkward to write and impossible to plot. So engineers count the zeros instead: the **decibel (dB)** is a way of writing a ratio by its power of ten. A factor of 10 is 10 dB, a factor of 1000 is 30 dB, a factor of a trillion is 120 dB.",
    s1p2: "The second benefit is arithmetic. A signal is amplified by the antenna, weakened by distance, weakened again by cables. In plain numbers these are multiplications; in dB they become additions and subtractions that can be done in the head.",
    dDb: "dB",
    dDbD: "A **ratio**: how many times stronger or weaker. +3 dB is twice, +10 dB is ten times, −3 dB is half.",
    dDbm: "dBm",
    dDbmD: "A **level**: power compared with 1 milliwatt. 0 dBm is 1 mW, 30 dBm is 1 W, −60 dBm is a billionth of a watt.",
    s2: "One way or there and back",
    s2p0: "Picture a ship carrying an electronic support (ES) receiver, one that only listens. A radar is searching for that ship. Who notices whom first?",
    s2p1: "A signal spreads as it travels, so it weakens with distance. Think of a light bulb: its light spreads over the surface of a growing sphere. Double the distance and the sphere has four times the area, so each patch gets a quarter of the light. A quarter is 6 dB less (a factor of 2 is 3 dB, so a factor of 4 is 6 dB). The signal that reaches the ES receiver has made the journey **once**: each doubling of distance costs 6 dB. The radar's own echo has to travel out to the target and back, and spreads on both legs: each doubling costs **12 dB**, because it suffers that quarter twice.",
    s2thr: "Every receiver has a weakest level it can still pick out of its own noise: its **threshold**, or sensitivity. Below it, the signal is lost. So each side detects the other only while the signal reaching it stays above its own threshold.",
    s2p2: "The consequence is one of the foundations of EW. The listening receiver gets a far stronger signal than the radar gets back as echo, so it tends to hear the radar from much farther away than the radar can see the platform carrying it. This **range advantage** is what makes radar warning possible.",
    tryTitle: "who detects whom first",
    tryIntro: "A radar looks at a platform that carries an ES receiver. The plot shows two levels against distance: the radar's signal at the receiver and the platform's echo back at the radar. Each side detects the other while its curve is above its own threshold. The figures are illustrative; in reality the horizon also sets a limit.",
    figure: "Received power in dBm against distance: the signal at the ES receiver falls slowly, the echo at the radar falls twice as fast, each with its detection threshold",
    xLabel: "distance (km), each step is a doubling",
    yLabel: "received power (dBm)",
    lgEs: "signal at the receiver (one way)",
    lgEcho: "echo at the radar (two way)",
    lgEsThr: "receiver threshold",
    lgRadarThr: "radar threshold",
    adv: "range advantage",
    cDist: "Distance",
    cSens: "Receiver threshold (sensitivity)",
    rEs: "Signal at the receiver",
    rEcho: "Echo at the radar",
    rDelta: "Change since 40 km",
    rRx: "ES receiver",
    rRadar: "Radar",
    hears: "hears the radar",
    deaf: "does not hear the radar",
    sees: "sees the platform",
    blind: "does not see the platform",
    t1: "Double the distance from 40 km to 80 km. Read the change in each level: the signal at the receiver drops by **6 dB**, the echo by **12 dB**.",
    t2: "Move away until the echo just touches the radar's threshold. That distance is the farthest the radar can see this platform.",
    t3: "Find a distance at which the receiver hears the radar but the radar does not see the platform. See how wide that band is: this is the **range advantage**.",
    t4: "Make the receiver less sensitive (raise its threshold) until the advantage is gone and the radar sees first. The advantage is not a law of nature; it needs a receiver that is sensitive enough.",
    where: [
      "**Radar warning receivers** rely on the range advantage: the crew learns that a radar is looking at them before the radar can use what it sees.",
      "**ELINT platforms** (ES done slowly and carefully, to study radars) and other **ES platforms** listen from far outside the range at which the radars they observe could detect them.",
      "**Jamming** uses the same asymmetry: the jammer's signal travels one way, the radar's echo two. The lesson on jamming builds on this.",
    ],
    inSoftware: [
      "The amplitude of each pulse is stored in dBm, thresholds and sensitivities too. Gains and losses between them are in dB. Add a dB to a dBm and you get a dBm; adding two dBm values means nothing.",
      "Never average dB values directly. Convert to milliwatts, average, convert back; otherwise weak values pull the result down. A later lesson on data pitfalls returns to this.",
      "A change of 6 dB in amplitude can simply mean the emitter is now half or twice as far. Amplitude is a clue to distance, never a measurement of it.",
      "Plots and colour scales of power are in dB for the same reason as here: in linear units everything but the strongest signal would be a flat line at zero.",
    ],
    keys: [
      "dB is a ratio, dBm is a level against 1 mW. **+3 dB is twice, +10 dB is ten times.**",
      "One way, the signal loses 6 dB per doubling of distance; the echo loses 12 dB.",
      "So a listening receiver tends to hear the radar long before the radar sees it.",
    ],
    f1: "dB  = 10 · log10(P1 / P2)            dBm = 10 · log10(P / 1 mW)",
    f2: "one way:  received power ∝ 1 / R²     (−6 dB per doubling)",
    f3: "two way:  echo power     ∝ 1 / R⁴     (−12 dB per doubling)",
    f4: "Figure: 100 kW radar at 10 GHz, 35 dB antenna gain, 10 m² target, radar threshold −105 dBm.",
    f5: "Antenna gain is how much an antenna's beam boosts power in the direction it points. Target area (radar cross section, RCS) is how big the target looks to a radar: a larger value gives a stronger echo.",
  },
  tr: {
    s1: "Güç neden dB ile sayılır",
    s1p1: "Radar kilovatlarca güç gönderir. Uzaktaki hedeften geri dönen ya da dinleyen bir alıcıya ulaşan güç ise bunun milyarda birinin milyarda biri kadar olabilir. Bu kadar geniş bir aralığa yayılan sayıları yazmak zor, çizmek olanaksızdır. Mühendisler bunun yerine sıfırları sayar: **desibel (dB)**, bir oranı onun kuvvetiyle yazmanın yoludur. 10 kat 10 dB, 1000 kat 30 dB, bir trilyon kat 120 dB eder.",
    s1p2: "İkinci kazanç hesap kolaylığıdır. Sinyali anten güçlendirir, uzaklık zayıflatır, kablolar biraz daha zayıflatır. Düz sayılarla bunların hepsi çarpmadır; dB'de akıldan yapılabilen toplama ve çıkarmaya dönüşür.",
    dDb: "dB",
    dDbD: "Bir **orandır**: kaç kat güçlü ya da zayıf. +3 dB iki kat, +10 dB on kat, −3 dB yarısı demektir.",
    dDbm: "dBm",
    dDbmD: "Bir **seviyedir**: gücün 1 miliwatt ile karşılaştırılması. 0 dBm 1 mW, 30 dBm 1 W, −60 dBm watt'ın milyarda biridir.",
    s2: "Tek yön mü, gidiş dönüş mü",
    s2p0: "Üzerinde yalnızca dinleyen bir elektronik destek (ED) alıcısı taşıyan bir gemi düşünün. Bir radar da bu gemiyi arıyor. Kim kimi önce fark eder?",
    s2p1: "Sinyal ilerlerken yayılır, bu yüzden uzaklıkla zayıflar. Bir ampul düşünün: ışığı giderek büyüyen bir kürenin yüzeyine yayılır. Uzaklık iki katına çıkınca kürenin alanı dört katına çıkar, her parçaya ışığın dörtte biri düşer. Dörtte bir, 6 dB eksik demektir (2 kat 3 dB, 4 kat 6 dB eder). ED alıcısına ulaşan sinyal yolu **bir kez** kat etmiştir: uzaklık her iki katına çıktığında 6 dB kaybeder. Radarın kendi yankısı ise hedefe gidip geri dönmek zorundadır ve iki yolda da yayılır: uzaklık her iki katına çıktığında **12 dB** kaybeder, çünkü o dörtte birlik kaybı iki kez yaşar.",
    s2thr: "Her alıcının kendi gürültüsünün içinden hâlâ seçebildiği en zayıf bir seviye vardır: **eşiği**, yani duyarlılığı. Bunun altında sinyal kaybolur. Bu yüzden her taraf, kendisine ulaşan sinyal kendi eşiğinin üzerinde kaldığı sürece ötekini tespit eder.",
    s2p2: "Bunun sonucu EH'nin temel taşlarından biridir. Dinleyen alıcıya ulaşan sinyal, radara yankı olarak dönenden çok daha güçlüdür; bu yüzden alıcı radarı genellikle, radarın alıcıyı taşıyan platformu görebildiği menzilden çok daha uzaktan duyar. Radar ikazını mümkün kılan bu **menzil avantajıdır**.",
    tryTitle: "kim kimi önce tespit eder",
    tryIntro: "Bir radar, üzerinde ED alıcısı bulunan bir platforma bakıyor. Grafik uzaklığa karşı iki seviyeyi gösterir: radar sinyalinin alıcıdaki seviyesi ve platformdan dönen yankının radardaki seviyesi. Eğrisi kendi eşiğinin üzerinde kaldığı sürece her taraf ötekini tespit eder. Sayılar örnek amaçlıdır; gerçekte ufuk da bir sınır koyar.",
    figure: "Uzaklığa karşı dBm cinsinden alınan güç: ED alıcısındaki sinyal yavaş düşer, radardaki yankı iki kat hızlı düşer; her birinin kendi tespit eşiği vardır",
    xLabel: "uzaklık (km), her adım iki katı",
    yLabel: "alınan güç (dBm)",
    lgEs: "alıcıdaki sinyal (tek yön)",
    lgEcho: "radardaki yankı (gidiş dönüş)",
    lgEsThr: "alıcı eşiği",
    lgRadarThr: "radar eşiği",
    adv: "menzil avantajı",
    cDist: "Uzaklık",
    cSens: "Alıcı eşiği (duyarlılık)",
    rEs: "Alıcıdaki sinyal",
    rEcho: "Radardaki yankı",
    rDelta: "40 km'ye göre değişim",
    rRx: "ED alıcısı",
    rRadar: "Radar",
    hears: "radarı duyuyor",
    deaf: "radarı duymuyor",
    sees: "platformu görüyor",
    blind: "platformu görmüyor",
    t1: "Uzaklığı 40 km'den iki katına, 80 km'ye çıkarın. İki seviyedeki değişimi okuyun: alıcıdaki sinyal **6 dB**, yankı **12 dB** düşer.",
    t2: "Yankı radarın eşiğine tam değene kadar uzaklaşın. Bu uzaklık, radarın bu platformu görebildiği en uzak menzildir.",
    t3: "Alıcının radarı duyduğu, radarın ise platformu görmediği bir uzaklık bulun. Bu kuşağın ne kadar geniş olduğuna bakın: **menzil avantajı** budur.",
    t4: "Alıcının duyarlılığını, avantaj kaybolup radar önce görene kadar kötüleştirin (eşiği yükseltin). Avantaj bir doğa yasası değildir; yeterince duyarlı bir alıcı ister.",
    where: [
      "**Radar ikaz alıcıları** menzil avantajına dayanır: mürettebat, radar gördüğünü kullanabilecek duruma gelmeden önce kendisine bakıldığını öğrenir.",
      "**ELINT platformları** (radarları incelemek için yavaş ve dikkatle yapılan ED) ve öteki **ED platformları**, gözledikleri radarların kendilerini tespit edebileceği menzilin çok dışından dinler.",
      "**Karıştırma** aynı asimetriden yararlanır: karıştırıcının sinyali tek yön, radarın yankısı gidiş dönüş yol alır. Karıştırma dersi bunun üzerine kurulur.",
    ],
    inSoftware: [
      "Her darbenin genliği dBm olarak saklanır; eşikler ve duyarlılıklar da öyle. Aradaki kazanç ve kayıplar dB'dir. dBm'e dB eklerseniz yine dBm elde edersiniz; iki dBm değerini toplamanın ise anlamı yoktur.",
      "dB değerlerinin ortalamasını doğrudan almayın. Önce miliwatt'a çevirin, ortalamayı alın, sonra geri çevirin; yoksa zayıf değerler sonucu aşağı çeker. Veri tuzakları dersi bu konuya geri döner.",
      "Genlikteki 6 dB'lik değişim yalnızca yayıcının yarı ya da iki kat uzaklığa geldiğini gösteriyor olabilir. Genlik uzaklık için ipucudur, ölçüm değildir.",
      "Güç grafikleri ve renk ölçekleri de buradaki nedenle dB'dir: doğrusal birimlerde en güçlü sinyal dışındaki her şey sıfırda düz bir çizgi olurdu.",
    ],
    keys: [
      "dB orandır, dBm ise 1 mW'a göre seviyedir. **+3 dB iki kat, +10 dB on kat.**",
      "Uzaklık iki katına çıktığında tek yönde sinyal 6 dB, yankı 12 dB kaybeder.",
      "Bu yüzden dinleyen alıcı radarı genellikle, radar onu görmeden çok önce duyar.",
    ],
    f1: "dB  = 10 · log10(P1 / P2)            dBm = 10 · log10(P / 1 mW)",
    f2: "tek yön:      alınan güç ∝ 1 / R²     (uzaklık iki katına çıkınca −6 dB)",
    f3: "gidiş dönüş:  yankı gücü ∝ 1 / R⁴     (uzaklık iki katına çıkınca −12 dB)",
    f4: "Şekil: 10 GHz'te 100 kW'lık radar, 35 dB anten kazancı, 10 m² hedef, radar eşiği −105 dBm.",
    f5: "Anten kazancı, antenin hüzmesinin baktığı yönde gücü ne kadar artırdığıdır. Hedef alanı (radar kesit alanı, RKA), hedefin radara ne kadar büyük göründüğüdür: değer büyüdükçe yankı güçlenir.",
  },
});

// Illustrative radar: 100 kW (80 dBm), 35 dB antenna gain, 10 GHz, 10 m² target.
const ES_AT_1KM = 80 + 35 - (32.45 + 80);
const ECHO_AT_1M = 80 + 70 + 10 * Math.log10(0.03 ** 2) + 10 - 10 * Math.log10((4 * Math.PI) ** 3);
const RADAR_THR = -105;
const D_STEPS = 120;
const START = { s: 40, sens: -50 };
const X_KM = [10, 20, 40, 80, 160, 320, 640];

const distOf = (s: number) => Math.round(10 * 64 ** (s / D_STEPS));
/** Signal level at the ES receiver (isotropic antenna), one way. */
const esDbm = (km: number) => ES_AT_1KM - 20 * Math.log10(km);
/** Echo level back at the radar, two way. */
const echoDbm = (km: number) => ECHO_AT_1M - 40 * Math.log10(km * 1000);
const signed = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)}`;

function Body() {
  const m = useMessages(M);
  const [s, setS] = useState(START.s);
  const [sens, setSens] = useState(START.sens);

  const km = distOf(s);
  const es = esDbm(km);
  const echo = echoDbm(km);
  const km0 = distOf(START.s);
  const hears = es >= sens;
  const sees = echo >= RADAR_THR;
  const radarRange = 10 ** ((ECHO_AT_1M - RADAR_THR) / 40) / 1000;
  const esRange = 10 ** ((ES_AT_1KM - sens) / 20);

  const controls = (
    <>
      <SliderField label={m.cDist} value={s} onChange={setS} min={0} max={D_STEPS} display={`${km} km`} />
      <SliderField label={m.cSens} value={sens} onChange={setSens} min={-60} max={-30} display={`${sens} dBm`} />
    </>
  );

  return (
    <>
      <Section title={m.s1}>
        <P>{m.s1p1}</P>
        <P>{m.s1p2}</P>
        <Defs
          items={[
            { term: m.dDb, desc: m.dDbD },
            { term: m.dDbm, desc: m.dDbmD },
          ]}
        />
      </Section>

      <Section title={m.s2}>
        <P>{m.s2p0}</P>
        <P>{m.s2p1}</P>
        <P>{m.s2thr}</P>
        <P>{m.s2p2}</P>
      </Section>

      <Try
        lessonId={ID}
        title={m.tryTitle}
        intro={m.tryIntro}
        controls={controls}
        tasks={[
          { id: "double", text: m.t1, met: km === 2 * km0 },
          { id: "edge", text: m.t2, met: Math.abs(echo - RADAR_THR) <= 1.5 },
          { id: "advantage", text: m.t3, met: hears && !sees },
          { id: "deaf", text: m.t4, met: esRange < radarRange },
        ]}
      >
        <Plot
          height={300}
          label={m.figure}
          x={[1, Math.log10(640)]}
          y={[-140, 0]}
          xLabel={m.xLabel}
          yLabel={m.yLabel}
          xTicks={X_KM.map((v) => Math.log10(v))}
          yTicks={[-140, -120, -100, -80, -60, -40, -20, 0]}
          formatX={(v) => String(Math.round(10 ** v))}
        >
          {({ sx, sy, left, top, iw, ih }) => {
            const xs = Array.from({ length: 61 }, (_, i) => 10 * 64 ** (i / 60));
            const line = (fn: (km: number) => number) => xs.map((v) => `${sx(Math.log10(v)).toFixed(1)},${sy(fn(v)).toFixed(1)}`).join(" ");
            const xk = (v: number) => sx(Math.log10(Math.min(640, Math.max(10, v))));
            const advA = xk(Math.min(radarRange, esRange));
            const advB = xk(Math.max(radarRange, esRange));
            const hasAdv = esRange > radarRange;
            const px = sx(Math.log10(km));
            return (
              <>
                {hasAdv && (
                  <>
                    <rect x={advA} y={top} width={advB - advA} height={ih} fill={INK.accent} fillOpacity={0.1} />
                    {advB - advA > 96 && (
                      <text x={(advA + advB) / 2} y={top + 15} textAnchor="middle" fill={INK.accent} fontWeight={600}>
                        {m.adv}
                      </text>
                    )}
                  </>
                )}
                <line x1={left} x2={left + iw} y1={sy(sens)} y2={sy(sens)} stroke={INK.a} strokeDasharray="2 3" />
                <line x1={left} x2={left + iw} y1={sy(RADAR_THR)} y2={sy(RADAR_THR)} stroke={INK.b} strokeDasharray="2 3" />
                <polyline points={line(esDbm)} fill="none" stroke={INK.a} strokeWidth={2} />
                <polyline points={line(echoDbm)} fill="none" stroke={INK.b} strokeWidth={2} strokeDasharray="7 4" />
                <line x1={px} x2={px} y1={top} y2={top + ih} stroke={INK.ink} />
                <circle cx={px} cy={sy(es)} r={4.5} fill={INK.a} stroke={INK.paper} />
                <rect x={px - 4} y={sy(echo) - 4} width={8} height={8} fill={INK.b} stroke={INK.paper} />
              </>
            );
          }}
        </Plot>
        <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 font-cond text-xs text-muted">
          {[
            { k: m.lgEs, ink: INK.a, dash: undefined, wide: 2, mark: "circle" },
            { k: m.lgEcho, ink: INK.b, dash: "7 4", wide: 2, mark: "square" },
            { k: `${m.lgEsThr} ${sens} dBm`, ink: INK.a, dash: "2 3", wide: 1, mark: "" },
            { k: `${m.lgRadarThr} ${RADAR_THR} dBm`, ink: INK.b, dash: "2 3", wide: 1, mark: "" },
          ].map((it) => (
            <li key={it.k} className="flex items-center gap-1.5">
              <svg width={30} height={10} aria-hidden>
                <line x1={0} x2={30} y1={5} y2={5} stroke={it.ink} strokeWidth={it.wide} strokeDasharray={it.dash} />
                {it.mark === "circle" && <circle cx={15} cy={5} r={3.5} fill={it.ink} />}
                {it.mark === "square" && <rect x={11.5} y={1.5} width={7} height={7} fill={it.ink} />}
              </svg>
              {it.k}
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rEs, v: `${es.toFixed(1)} dBm` },
              { k: m.rEcho, v: `${echo.toFixed(1)} dBm` },
              { k: m.rDelta, v: `${signed(es - esDbm(km0))} dB / ${signed(echo - echoDbm(km0))} dB` },
              { k: m.rRx, v: hears ? m.hears : m.deaf, tone: hears ? "ok" : undefined },
              { k: m.rRadar, v: sees ? m.sees : m.blind, tone: sees ? "warn" : undefined },
            ]}
          />
        </div>
      </Try>

      <Usage where={m.where} inSoftware={m.inSoftware} />
      <KeyPoints points={m.keys} />
      <Formula>
        <p className="whitespace-pre-wrap">{m.f1}</p>
        <p className="whitespace-pre-wrap">{m.f2}</p>
        <p className="whitespace-pre-wrap">{m.f3}</p>
        <p>{m.f4}</p>
        <p>{m.f5}</p>
      </Formula>
    </>
  );
}

export const lesson: LessonDef = {
  id: ID,
  module: "signal",
  minutes: 8,
  title: { en: "Power, decibels and who hears whom first", tr: "Güç, desibel ve kim kimi önce duyar" },
  summary: {
    en: "Why power is counted in dB and why a receiver hears a radar long before the radar sees it.",
    tr: "Güç neden dB ile sayılır ve alıcı, radar onu görmeden çok önce radarı neden duyar.",
  },
  taskIds: ["double", "edge", "advantage", "deaf"],
  quiz: [
    {
      id: "db.q1",
      correct: 2,
      text: {
        en: {
          question: "An ES receiver measures a radar's pulses at −40 dBm. Later the same radar, unchanged, is measured at −52 dBm. What is the most likely reason, if distance is the only thing that changed?",
          options: [
            "The radar is now twice as far away",
            "The radar is now twelve times as far away",
            "The radar is now about four times as far away",
            "The radar is now closer",
          ],
          explanation: "The signal at a listening receiver travels one way and loses 6 dB for each doubling of distance. A drop of 12 dB is two doublings, so about four times the distance. Had it been the radar's own echo, 12 dB would have been a single doubling.",
        },
        tr: {
          question: "ED alıcısı bir radarın darbelerini −40 dBm seviyesinde ölçüyor. Bir süre sonra aynı radar, kendisinde hiçbir şey değişmeden −52 dBm seviyesinde ölçülüyor. Değişen yalnızca uzaklıksa en olası açıklama nedir?",
          options: ["Radar artık iki kat uzakta", "Radar artık on iki kat uzakta", "Radar artık yaklaşık dört kat uzakta", "Radar yaklaştı"],
          explanation: "Dinleyen alıcıya ulaşan sinyal tek yön yol alır ve uzaklık her iki katına çıktığında 6 dB kaybeder. 12 dB'lik düşüş iki kez ikiye katlanma, yani yaklaşık dört kat uzaklık demektir. Söz konusu radarın kendi yankısı olsaydı 12 dB tek bir ikiye katlanmaya karşılık gelirdi.",
        },
      },
    },
    {
      id: "db.q2",
      correct: 0,
      text: {
        en: {
          question: "Why does a radar warning receiver usually detect a radar before that radar detects the aircraft?",
          options: [
            "The radar's signal reaches the receiver after one trip, while the echo the radar needs has made the trip twice and is far weaker",
            "Warning receivers always have larger antennas than radars",
            "Radar signals travel faster towards the aircraft than echoes travel back",
            "The aircraft transmits a stronger signal than the radar does",
          ],
          explanation: "Spreading weakens the signal on every leg. The receiver gets the radar's signal after one leg; the radar must work with an echo that spread on the way out and again on the way back. That difference, not antenna size or speed, gives the listener its range advantage.",
        },
        tr: {
          question: "Radar ikaz alıcısı bir radarı genellikle neden o radar uçağı tespit etmeden önce tespit eder?",
          options: [
            "Radarın sinyali alıcıya tek yolculukla ulaşır; radarın ihtiyaç duyduğu yankı ise yolu iki kez kat etmiştir ve çok daha zayıftır",
            "İkaz alıcılarının antenleri her zaman radar antenlerinden büyüktür",
            "Radar sinyali uçağa doğru, yankının geri dönüşünden daha hızlı ilerler",
            "Uçak radardan daha güçlü sinyal yayar",
          ],
          explanation: "Yayılma, sinyali her yolculukta zayıflatır. Alıcıya radar sinyali tek yolculuktan sonra ulaşır; radar ise giderken de dönerken de yayılmış bir yankıyla yetinmek zorundadır. Dinleyene menzil avantajını veren anten boyu ya da hız değil, bu farktır.",
        },
      },
    },
  ],
  glossary: ["es", "rcs", "detection"],
  Body,
};

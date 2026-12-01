"use client";
import { useState } from "react";
import { Defs, Formula, INK, KeyPoints, P, Plot, Readouts, Section, Segmented, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { Checkbox } from "@/components/ui/Fields";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "scan";

const M = messages({
  en: {
    s1: "Why the amplitude changes",
    s1p1: "A radar antenna gathers its energy into a narrow **beam** and looks around by moving that beam. The lesson on frequency showed why: a narrow beam carries farther and says where the target is, but it lights up only a thin slice of sky at a time, so it has to move. The ES receiver sits at one spot. While the beam passes over it the pulses arrive strong; while the beam looks elsewhere they are weak or not heard at all.",
    s1p2: "So when the pulse amplitude (PA) of one emitter is plotted against time, the picture that appears is the movement of the antenna. That movement is called the **scan**. Once the pulses have been sorted, the PA field of the PDW records gives the scan type and its period with no further measurement.",
    s2: "Four typical patterns",
    dCirc: "Circular scan",
    dCircD: "The antenna turns all the way round. The receiver sees **one short burst per rotation**, typically every few seconds. Usual for search radars.",
    dSect: "Sector scan",
    dSectD: "The beam goes back and forth across a limited sector. Unless the receiver is in the middle of the sector, the bursts come **in pairs**: a short gap, then a long one.",
    dCon: "Conical scan",
    dConD: "The beam circles tightly around the target tens of times per second. The radar does this on purpose, to feel which side of its axis the target is on: if the echo is stronger on the left, steer left. A listener inside the beam sees the amplitude never drop out; it carries a **continuous ripple** at the circling rate. Seen in older tracking radars.",
    dLock: "Locked (steady illumination)",
    dLockD: "The beam stays on the receiver. The amplitude is **high and constant**: the radar is tracking you.",
    s2p1: "Scan type and scan period are identification parameters, just like frequency and PRI. A change of pattern is a warning in itself: when regular bursts give way to a steady, high amplitude, the radar has stopped searching and has turned to you.",
    s3: "Side lobes",
    s3p1: "No antenna can put all of its energy into the main beam; a small part leaves in other directions through weak beams called **side lobes**. Pulses from a side lobe are typically 100 to 10 000 times weaker (20 to 40 dB) than those from the main beam. A sensitive enough receiver hears them too, and can follow the radar while the beam is not pointing at it.",
    s3p2: "A less sensitive receiver sees the radar only while the main beam passes: a burst of a few tens of milliseconds on every rotation, then silence. The receiver keeps an **emitter track** for each radar it hears: a running record of that radar's parameters, bearing and identity, updated with every new pulse. Software must not drop that track in the silence between two bursts.",
    tryTitle: "the antenna's movement in the amplitude",
    tryIntro: "The sketch shows the radar, its beam and the receiver from above. The plot shows the amplitude of the pulses the receiver records from this radar; where the trace is missing the pulses are below the receiver's threshold and no PDW is produced. The beams are drawn wider than those of a real search radar so that the bursts can be seen.",
    figTop: "Top view of a radar, its beam and an ES receiver",
    figPlot: "Pulse amplitude of one emitter against time",
    topView: "Top view",
    radar: "Radar",
    rx: "ES receiver",
    thr: "receiver threshold",
    now: "now",
    cType: "Scan type",
    oCirc: "Circular",
    oSect: "Sector",
    oCon: "Conical",
    oLock: "Locked",
    cPeriod: "Scan period",
    cBw: "Beamwidth",
    cTime: "Time",
    cSens: "Sensitive receiver (hears side lobes)",
    xS: "time (s)",
    xMs: "time (ms)",
    yL: "PA (dBm)",
    rPeriod: "Scan period",
    rGap: "Gap between bursts",
    rDwell: "Dwell time",
    rPulses: "Pulses per burst (PRF 1000 Hz)",
    rNow: "Amplitude now",
    below: "below threshold",
    continuous: "continuous",
    none: "none",
    t1: "Choose circular scan and set the period so that a burst arrives **every 6 s**. Read it off the plot: the gap between two bursts is the rotation period of the antenna.",
    t2: "In circular or sector scan, narrow the beam to 3° or less. The burst gets shorter and holds fewer pulses, yet the gap between bursts does not change.",
    t3: "Switch the sensitive receiver on in circular or sector scan. Weak pulses appear between the bursts: these are the **side lobes**, and through them the receiver follows a radar that is not pointing at it.",
    t4: "Choose locked. The rhythm is gone and the amplitude stays high: **someone is tracking you**.",
    where: [
      "**Radar warning receivers** watch for the change from periodic bursts to steady amplitude; it is one of the clearest signs that a radar has gone from searching to tracking.",
      "**ES and ELINT systems** measure scan type and scan period and use them, with frequency and PRI, to tell apart radar types that otherwise look alike.",
      "**Jammers** that answer through the radar's side lobes need to know where the main beam is; they take that timing from the scan.",
    ],
    inSoftware: [
      "Scan analysis runs after sorting, on the PA and TOA of one emitter's pulses. If sorting has mixed two emitters, the scan result is meaningless.",
      "An emitter in circular scan is silent for seconds between bursts. Track timeouts have to be longer than the longest expected scan period, or the track will be dropped and reopened on every rotation.",
      "Measuring a period needs several bursts, so the scan fields of a track fill in late, tens of seconds after frequency and PRI. Code must accept \"scan: not yet known\".",
      "Amplitude is compared in dB and relative to the peak of the same emitter. The absolute level depends on range and says little by itself.",
    ],
    keys: [
      "Amplitude against time for one emitter **draws the antenna's scan**.",
      "Regular bursts mean searching; a steady, high amplitude means the radar is pointing at you.",
      "Side lobes let a sensitive receiver hear a radar that is looking elsewhere.",
    ],
    f1: "dwell time ≈ scan period × beamwidth / 360° (circular scan)",
    f2: "pulses per burst ≈ dwell time × PRF",
    f3: "Example: period 6 s, beamwidth 3°, PRF 1000 Hz → dwell 50 ms, about 50 pulses per rotation.",
  },
  tr: {
    s1: "Genlik neden değişir",
    s1p1: "Radar anteni enerjisini dar bir **hüzme** içinde toplar ve çevresine bu hüzmeyi gezdirerek bakar. Frekans dersi nedenini gösterdi: dar hüzme daha uzağa ulaşır ve hedefin nerede olduğunu söyler, ama bir anda gökyüzünün yalnızca ince bir dilimini aydınlatır; bu yüzden hüzmenin hareket etmesi gerekir. ED alıcısı ise tek bir noktada durur. Hüzme alıcının üzerinden geçerken darbeler güçlü gelir; hüzme başka yöne bakarken zayıflar ya da hiç duyulmaz.",
    s1p2: "Bu yüzden tek bir yayıcının darbe genliği (PA) zamana karşı çizildiğinde ortaya antenin hareketi çıkar. Bu harekete **tarama** denir. Darbeler ayrıştırıldıktan sonra DTK kayıtlarındaki PA alanı, başka bir ölçüme gerek kalmadan taramanın türünü ve periyodunu verir.",
    s2: "Dört tipik desen",
    dCirc: "Dairesel tarama",
    dCircD: "Anten tam tur döner. Alıcı **her turda bir kısa patlama** görür; patlamalar tipik olarak birkaç saniyede bir gelir. Arama radarlarında yaygındır.",
    dSect: "Sektör tarama",
    dSectD: "Hüzme sınırlı bir sektörde gidip gelir. Alıcı sektörün tam ortasında değilse patlamalar **çiftler halinde** gelir: bir kısa aralık, ardından bir uzun aralık.",
    dCon: "Konik tarama",
    dConD: "Hüzme hedefin çevresinde saniyede onlarca kez küçük bir daire çizer. Radar bunu bilerek yapar; hedefin kendi ekseninin hangi yanında kaldığını böyle sezer: yankı solda daha güçlüyse sola döner. Hüzmenin içindeki dinleyici için genlik hiç kesilmez, üzerinde dönme hızında **sürekli bir dalgalanma** olur. Eski takip radarlarında görülür.",
    dLock: "Kilitli (sabit aydınlatma)",
    dLockD: "Hüzme alıcının üzerinde kalır. Genlik **yüksek ve sabittir**: radar sizi takip ediyordur.",
    s2p1: "Tarama türü ve tarama periyodu, frekans ve PRI gibi birer tanımlama parametresidir. Desenin değişmesi ise başlı başına bir uyarıdır: düzenli patlamaların yerini sabit ve yüksek bir genlik almışsa radar aramayı bırakmış, size dönmüştür.",
    s3: "Yan loblar",
    s3p1: "Hiçbir anten enerjisinin tamamını ana hüzmeye sığdıramaz; küçük bir bölümü **yan lob** denen zayıf hüzmelerle başka yönlere gider. Yan lobdan gelen darbeler ana hüzmeden gelenlere göre tipik olarak 100 ila 10 000 kat (20 ila 40 dB) zayıftır. Yeterince hassas bir alıcı bunları da duyar ve hüzme kendisine bakmazken bile radarı izleyebilir.",
    s3p2: "Daha az hassas bir alıcı radarı yalnızca ana hüzme üzerinden geçerken görür: her turda birkaç on milisaniyelik bir patlama, sonra sessizlik. Alıcı, duyduğu her radar için bir **yayıcı izi** tutar: o radarın parametrelerinin, kerterizinin ve kimliğinin her yeni darbeyle güncellenen sürekli kaydı. Yazılım, iki patlama arasındaki sessizlikte bu izi düşürmemelidir.",
    tryTitle: "antenin hareketi genlikte",
    tryIntro: "Çizim radarı, hüzmesini ve alıcıyı üstten gösterir. Grafik, alıcının bu radardan kaydettiği darbelerin genliğini verir; eğrinin olmadığı yerlerde darbeler alıcı eşiğinin altındadır ve DTK üretilmez. Patlamalar seçilebilsin diye hüzmeler gerçek bir arama radarındakinden geniş çizilmiştir.",
    figTop: "Radarın, hüzmesinin ve ED alıcısının üstten görünümü",
    figPlot: "Tek bir yayıcının darbe genliğinin zamana göre değişimi",
    topView: "Üstten görünüm",
    radar: "Radar",
    rx: "ED alıcısı",
    thr: "alıcı eşiği",
    now: "şimdi",
    cType: "Tarama türü",
    oCirc: "Dairesel",
    oSect: "Sektör",
    oCon: "Konik",
    oLock: "Kilitli",
    cPeriod: "Tarama periyodu",
    cBw: "Hüzme genişliği",
    cTime: "Zaman",
    cSens: "Hassas alıcı (yan lobları duyar)",
    xS: "zaman (s)",
    xMs: "zaman (ms)",
    yL: "PA (dBm)",
    rPeriod: "Tarama periyodu",
    rGap: "Patlamalar arası süre",
    rDwell: "Hüzme kalış süresi",
    rPulses: "Patlama başına darbe (PRF 1000 Hz)",
    rNow: "Şu anki genlik",
    below: "eşiğin altında",
    continuous: "sürekli",
    none: "yok",
    t1: "Dairesel taramayı seçin ve periyodu, patlamalar **6 saniyede bir** gelecek şekilde ayarlayın. Grafikten okuyun: iki patlama arasındaki süre antenin dönüş periyodudur.",
    t2: "Dairesel ya da sektör taramada hüzmeyi 3° ya da altına daraltın. Patlama kısalır ve içine daha az darbe sığar; patlamalar arasındaki süre ise değişmez.",
    t3: "Dairesel ya da sektör taramada hassas alıcıyı açın. Patlamaların arasında zayıf darbeler belirir: bunlar **yan loblardır** ve alıcı, kendisine bakmayan radarı bunlar sayesinde izler.",
    t4: "Kilitli seçeneğine geçin. Ritim kaybolur, genlik yüksekte kalır: **biri sizi takip ediyor**.",
    where: [
      "**Radar ikaz alıcıları**, periyodik patlamaların sabit genliğe dönüşmesini kollar; bu, radarın aramadan takibe geçtiğinin en açık işaretlerinden biridir.",
      "**ED ve ELINT sistemleri** tarama türünü ve periyodunu ölçer; frekans ve PRI ile birlikte, başka bakımlardan birbirine benzeyen radar türlerini ayırmak için kullanır.",
      "Radara yan loblarından karşılık veren **karıştırıcılar** ana hüzmenin o an nereye baktığını bilmek zorundadır; bu zamanlamayı taramadan çıkarır.",
    ],
    inSoftware: [
      "Tarama analizi ayrıştırmadan sonra, tek bir yayıcının darbelerinin PA ve TOA değerleri üzerinde çalışır. Ayrıştırma iki yayıcıyı karıştırdıysa tarama sonucu anlamsızdır.",
      "Dairesel tarama yapan bir yayıcı iki patlama arasında saniyelerce susar. İz zaman aşımı beklenen en uzun tarama periyodundan uzun olmalıdır; yoksa iz her turda düşer ve yeniden açılır.",
      "Periyodu ölçmek için birkaç patlama gerekir. Bu yüzden izin tarama alanları frekans ve PRI'dan onlarca saniye sonra dolar; kod \"tarama: henüz bilinmiyor\" durumunu kabul etmelidir.",
      "Genlik dB cinsinden ve aynı yayıcının tepe değerine göre karşılaştırılır. Mutlak seviye menzile bağlıdır, tek başına pek bir şey söylemez.",
    ],
    keys: [
      "Tek bir yayıcının zamana karşı genliği **antenin taramasını çizer**.",
      "Düzenli patlamalar arama demektir; sabit ve yüksek genlik, radarın size baktığını gösterir.",
      "Yan loblar sayesinde hassas bir alıcı, başka yöne bakan radarı da duyar.",
    ],
    f1: "hüzme kalış süresi ≈ tarama periyodu × hüzme genişliği / 360° (dairesel tarama)",
    f2: "patlama başına darbe ≈ hüzme kalış süresi × PRF",
    f3: "Örnek: periyot 6 s, hüzme genişliği 3°, PRF 1000 Hz → kalış süresi 50 ms, her turda yaklaşık 50 darbe.",
  },
});

type ScanType = "circular" | "sector" | "conical" | "lock";

/** Length of the plotted window in slider units: seconds, or tens of milliseconds for conical scan. */
const WINDOW = 16;
const PEAK_DBM = -40;
const THR_NORMAL = -58;
const THR_SENSITIVE = -82;
const PRF_HZ = 1000;
/** Sector scan: the beam sweeps ±45° about the sector centre; the receiver sits 20° off centre. */
const SECTOR_HALF = 45;
const RX_IN_SECTOR = 20;
/** Time of the first main-beam passage in circular scan. */
const T_FIRST = 1;
/** Conical scan: how far the target is from the axis the beam circles around, in degrees. */
const TRACK_ERR = 1.5;
const START = { type: "circular" as ScanType, period: 4, bw: 10, t: 2.5 };

/** Antenna gain relative to the beam peak, in dB, `off` degrees away from the beam axis. */
function pattern(off: number, bw: number): number {
  const main = -12 * (off / bw) ** 2;
  const side = -27 - off / 30 - 5 * Math.abs(Math.sin((off * Math.PI) / 14));
  return Math.max(main, side);
}

/** Beam direction relative to the direction of the receiver, in degrees. */
function beamAngle(type: ScanType, t: number, period: number, bw: number): number {
  if (type === "circular") return (360 * (t - T_FIRST)) / period;
  if (type === "sector") {
    const ph = (((t / period) % 1) + 1) % 1;
    const pos = ph < 0.5 ? -SECTOR_HALF + 4 * SECTOR_HALF * ph : SECTOR_HALF - 4 * SECTOR_HALF * (ph - 0.5);
    return pos - RX_IN_SECTOR;
  }
  if (type === "conical") return (bw / 2) * Math.cos((2 * Math.PI * t) / period);
  return 0;
}

function amplitude(type: ScanType, t: number, period: number, bw: number): number {
  if (type === "lock") return PEAK_DBM;
  if (type === "conical") {
    const sq = bw / 2;
    const off = Math.sqrt(sq * sq + TRACK_ERR * TRACK_ERR - 2 * sq * TRACK_ERR * Math.cos((2 * Math.PI * t) / period));
    return PEAK_DBM - 12 * (off / bw) ** 2;
  }
  const a = beamAngle(type, t, period, bw);
  const off = Math.abs(((((a % 360) + 540) % 360) + 360) % 360 - 180);
  return PEAK_DBM + pattern(off, bw);
}

function Body() {
  const m = useMessages(M);
  const [type, setType] = useState<ScanType>(START.type);
  const [period, setPeriod] = useState(START.period);
  const [bw, setBw] = useState(START.bw);
  const [t, setT] = useState(START.t);
  const [sensitive, setSensitive] = useState(false);

  const fast = type === "conical";
  const bursts = type === "circular" || type === "sector";
  const thr = sensitive ? THR_SENSITIVE : THR_NORMAL;
  const fmtT = (v: number, digits = 1) => (fast ? `${(v * 10).toFixed(0)} ms` : `${v.toFixed(digits)} s`);
  const now = amplitude(type, t, period, bw);
  const dwell = type === "circular" ? (period * bw) / 360 : type === "sector" ? (period * bw) / (4 * SECTOR_HALF) : null;
  const gapShort = (period * (SECTOR_HALF - RX_IN_SECTOR)) / (2 * SECTOR_HALF);

  const controls = (
    <>
      <Segmented
        label={m.cType}
        value={type}
        onChange={setType}
        options={[
          { value: "circular", label: m.oCirc },
          { value: "sector", label: m.oSect },
          { value: "conical", label: m.oCon },
          { value: "lock", label: m.oLock },
        ]}
      />
      <SliderField label={m.cPeriod} value={period} onChange={setPeriod} min={2} max={8} step={0.5} display={fmtT(period)} />
      <SliderField label={m.cBw} value={bw} onChange={setBw} min={2} max={20} step={1} display={`${bw}°`} />
      <SliderField label={m.cTime} value={t} onChange={setT} min={0} max={WINDOW} step={0.05} display={fmtT(t, 2)} />
      <Checkbox checked={sensitive} onChange={setSensitive} label={m.cSens} />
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
            { term: m.dCirc, desc: m.dCircD },
            { term: m.dSect, desc: m.dSectD },
            { term: m.dCon, desc: m.dConD },
            { term: m.dLock, desc: m.dLockD },
          ]}
        />
        <P>{m.s2p1}</P>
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
          { id: "period", text: m.t1, met: type === "circular" && period === 6 },
          { id: "narrow", text: m.t2, met: bursts && bw <= 3 },
          { id: "sidelobe", text: m.t3, met: bursts && sensitive },
          { id: "lock", text: m.t4, met: type === "lock" },
        ]}
      >
        <Stage height={196} label={m.figTop}>
          {(w) => {
            const cx = w / 2;
            const cy = 104;
            const R = 72;
            const L = R + 14;
            const pt = (deg: number, r: number) => `${(cx + r * Math.cos((deg * Math.PI) / 180)).toFixed(1)} ${(cy + r * Math.sin((deg * Math.PI) / 180)).toFixed(1)}`;
            const a = beamAngle(type, t, period, bw);
            const onRx = now >= PEAK_DBM - 3;
            return (
              <>
                <text x={10} y={18} fill={INK.muted}>
                  {m.topView}
                </text>
                {type === "circular" && <circle cx={cx} cy={cy} r={L} fill="none" stroke={INK.grid} strokeDasharray="3 4" />}
                {type === "sector" && (
                  <>
                    <path d={`M${cx} ${cy} L${pt(-SECTOR_HALF - RX_IN_SECTOR, L)} M${cx} ${cy} L${pt(SECTOR_HALF - RX_IN_SECTOR, L)}`} stroke={INK.tick} strokeDasharray="3 4" fill="none" />
                    <path d={`M${pt(-SECTOR_HALF - RX_IN_SECTOR, L)} A${L} ${L} 0 0 1 ${pt(SECTOR_HALF - RX_IN_SECTOR, L)}`} stroke={INK.grid} strokeDasharray="3 4" fill="none" />
                  </>
                )}
                {type === "conical" && <ellipse cx={cx + R} cy={cy} rx={4} ry={Math.max(4, R * Math.sin((bw * Math.PI) / 360))} fill="none" stroke={INK.tick} strokeDasharray="2 3" />}
                {/* The wedge spans one beamwidth to either side of the axis, roughly null to null. */}
                <path d={`M${cx} ${cy} L${pt(a - bw, L)} A${L} ${L} 0 0 1 ${pt(a + bw, L)} Z`} fill={INK.accent} fillOpacity={0.14} stroke={INK.accent} strokeWidth={1.5} />
                <path d={`M${cx} ${cy} L${pt(a, L)}`} stroke={INK.accent} strokeDasharray="4 3" />
                <rect x={cx - 5} y={cy - 5} width={10} height={10} fill={INK.ink} />
                <text x={cx - 10} y={cy + 4} textAnchor="end" fill={INK.ink}>
                  {m.radar}
                </text>
                <path d={`M${cx + R} ${cy - 7} l7 12 h-14 z`} fill={onRx ? INK.accent : INK.paper} stroke={onRx ? INK.accent : INK.ink} strokeWidth={1.5} />
                <text x={cx + L + 6} y={cy + 4} fill={INK.ink}>
                  {m.rx}
                </text>
              </>
            );
          }}
        </Stage>
        <div className="mt-2">
          <Plot
            height={230}
            label={m.figPlot}
            x={[0, WINDOW]}
            y={[-90, -30]}
            xTicks={[0, 2, 4, 6, 8, 10, 12, 14, 16]}
            yTicks={[-90, -75, -60, -45, -30]}
            formatX={(v) => String(fast ? v * 10 : v)}
            xLabel={fast ? m.xMs : m.xS}
            yLabel={m.yL}
          >
            {({ sx, sy, left, iw, top, ih }) => {
              const n = 3200;
              let d = "";
              let pen = false;
              for (let i = 0; i <= n; i++) {
                const ti = (i / n) * WINDOW;
                const v = amplitude(type, ti, period, bw);
                const x = sx(ti).toFixed(1);
                if (v >= thr) {
                  d += pen ? `L${x} ${sy(v).toFixed(1)}` : i === 0 ? `M${x} ${sy(v).toFixed(1)}` : `M${x} ${sy(thr).toFixed(1)}L${x} ${sy(v).toFixed(1)}`;
                  pen = true;
                } else if (pen) {
                  d += `L${x} ${sy(thr).toFixed(1)}`;
                  pen = false;
                }
              }
              const heard = now >= thr;
              return (
                <>
                  <line x1={left} x2={left + iw} y1={sy(thr)} y2={sy(thr)} stroke={INK.tick} strokeDasharray="5 4" />
                  <text x={left + iw - 5} y={sy(thr) + 14} textAnchor="end" fill={INK.muted}>
                    {m.thr}
                  </text>
                  <path d={d} fill="none" stroke={INK.ink} strokeWidth={1.5} strokeLinejoin="round" />
                  <line x1={sx(t)} x2={sx(t)} y1={top} y2={top + ih} stroke={INK.accent} strokeWidth={1.5} />
                  {heard && <circle cx={sx(t)} cy={sy(now)} r={4} fill={INK.accent} />}
                  <text x={sx(t) + (t > WINDOW * 0.85 ? -5 : 5)} y={top + 13} textAnchor={t > WINDOW * 0.85 ? "end" : "start"} fill={INK.accent} fontWeight={600}>
                    {m.now}
                  </text>
                </>
              );
            }}
          </Plot>
        </div>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rPeriod, v: type === "lock" ? m.none : fmtT(period) },
              { k: m.rGap, v: type === "circular" ? fmtT(period) : type === "sector" ? `${gapShort.toFixed(2)} s / ${(period - gapShort).toFixed(2)} s` : m.none },
              { k: m.rDwell, v: dwell === null ? m.continuous : `${(dwell * 1000).toFixed(0)} ms` },
              { k: m.rPulses, v: dwell === null ? m.continuous : `${Math.round(dwell * PRF_HZ)}` },
              { k: m.rNow, v: now >= thr ? `${now.toFixed(1)} dBm` : m.below },
            ]}
          />
        </div>
      </Try>

      <Usage where={m.where} inSoftware={m.inSoftware} />
      <KeyPoints points={m.keys} />
      <Formula>
        <div>{m.f1}</div>
        <div>{m.f2}</div>
        <div>{m.f3}</div>
      </Formula>
    </>
  );
}

export const lesson: LessonDef = {
  id: ID,
  module: "sorting",
  minutes: 8,
  title: { en: "Reading the scan from amplitude", tr: "Taramayı genlikten okumak" },
  summary: {
    en: "How a radar's antenna movement appears as a rhythm in pulse amplitude, and what a change in that rhythm means.",
    tr: "Radar anteninin hareketi darbe genliğinde nasıl bir ritim olarak görünür; bu ritmin değişmesi ne anlama gelir.",
  },
  taskIds: ["period", "narrow", "sidelobe", "lock"],
  quiz: [
    {
      id: "scan.q1",
      correct: 1,
      text: {
        en: {
          question: "For minutes an emitter's amplitude showed a short burst every 5 s. Now it is steady and high. What is the most reasonable reading?",
          options: ["The radar has switched off", "The radar has stopped scanning and is holding its beam on you", "The radar has moved further away", "The radar has changed its frequency"],
          explanation: "Bursts appear because a moving beam only passes over the receiver now and then. A steady, high amplitude means the beam no longer moves away: the radar is tracking the platform. That change is a warning by itself, before any identification.",
        },
        tr: {
          question: "Bir yayıcının genliği dakikalardır 5 saniyede bir kısa patlama gösteriyordu. Şimdi sabit ve yüksek. En akla yatkın yorum hangisidir?",
          options: ["Radar kapanmıştır", "Radar taramayı bırakmış, hüzmesini üzerinizde tutuyordur", "Radar uzaklaşmıştır", "Radar frekansını değiştirmiştir"],
          explanation: "Patlamalar, gezen hüzmenin alıcının üzerinden yalnızca ara sıra geçmesinden doğar. Sabit ve yüksek genlik, hüzmenin artık ayrılmadığını gösterir: radar platformu takip ediyordur. Bu değişim, herhangi bir tanımlamadan önce, kendi başına bir uyarıdır.",
        },
      },
    },
    {
      id: "scan.q2",
      correct: 3,
      text: {
        en: {
          question: "A radar in circular scan is fitted with an antenna whose beam is half as wide; the rotation rate stays the same. What changes at the receiver?",
          options: ["Bursts arrive twice as often", "Bursts arrive half as often", "Nothing changes, since the period is the same", "Each burst is shorter and holds fewer pulses; the gap between bursts is unchanged"],
          explanation: "The gap between bursts is set by the rotation period alone. The beamwidth sets how long the beam stays on the receiver in each rotation, so a narrower beam gives a shorter burst with fewer pulses for the receiver to work with.",
        },
        tr: {
          question: "Dairesel tarama yapan bir radara hüzmesi yarı genişlikte bir anten takılıyor; dönüş hızı aynı kalıyor. Alıcıda ne değişir?",
          options: ["Patlamalar iki kat sık gelir", "Patlamalar yarı sıklıkta gelir", "Periyot aynı kaldığı için hiçbir şey değişmez", "Her patlama kısalır ve daha az darbe içerir; patlamalar arasındaki süre değişmez"],
          explanation: "Patlamalar arasındaki süreyi yalnızca dönüş periyodu belirler. Hüzme genişliği ise hüzmenin her turda alıcının üzerinde ne kadar kalacağını belirler; daha dar hüzme, alıcının üzerinde çalışabileceği daha az darbe içeren daha kısa bir patlama demektir.",
        },
      },
    },
  ],
  glossary: ["scan", "sidelobe", "pdw"],
  scenarios: ["SCN-08"],
  pages: ["/analyze/signal"],
  Body,
};

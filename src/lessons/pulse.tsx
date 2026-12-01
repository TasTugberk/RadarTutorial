"use client";
import { useState } from "react";
import { Defs, Formula, INK, KeyPoints, P, Readouts, Section, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "pulse";

const M = messages({
  en: {
    s1: "A radar shouts, then listens",
    s1p1: "Most radars do not transmit continuously. They send a very short burst of radio energy, a **pulse**, then fall silent and listen for its echo. Then they do it again, thousands of times a second. The time an echo takes to come back gives the distance of the target.",
    s1p2: "Two numbers describe this rhythm, and both will sit in front of you in the data: how long each pulse lasts and how long the radar waits before the next one.",
    dPw: "Pulse width (PW)",
    dPwD: "How long one pulse lasts. Typically from a fraction of a microsecond to a few hundred microseconds.",
    dPri: "Pulse repetition interval (PRI)",
    dPriD: "The time from the start of one pulse to the start of the next. Typically from tens of microseconds to a few milliseconds.",
    dPrf: "Pulse repetition frequency (PRF)",
    dPrfD: "The same thing counted the other way: pulses per second. A PRI of 1 ms is a PRF of 1000 Hz.",
    dDuty: "Duty cycle",
    dDutyD: "The share of time the radar is actually transmitting: pulse width divided by PRI. Often well under one percent.",
    s2: "What the two numbers give away",
    s2p1: "The **PRI sets how far the radar can look**. It has to wait for the echo before sending the next pulse; otherwise it cannot tell which pulse an echo belongs to. A wait of 1 ms covers about 150 km out and back. The **pulse width sets how finely it separates targets in range**: two targets closer together than the length of the pulse return one merged echo. A 1 µs pulse separates targets about 150 m apart.",
    s2p1b: "Here is what goes wrong with too short a wait. Say the radar fires every 1 ms and a target is 200 km away. Radio waves cover 300 km in a millisecond, so the echo needs 1.33 ms for the round trip. By then the next pulse has already gone out, so the echo arrives 0.33 ms *after* that pulse, and the radar reads it as a target at 50 km. It cannot tell the two cases apart. The farthest range where this cannot happen, 150 km for a 1 ms wait, is the **unambiguous range**. (150, not 300, because the signal goes out *and back*.)",
    s2p2: "The pulse width also sets how much energy goes out. A distant echo is faint, and to be noticed it must carry enough energy. Energy is power times time, and the radar's peak power is limited, so a longer pulse is the simple way to put more energy on a distant target. The average power is the peak power times the duty cycle. Put together: a long PRI with a long pulse suggests long-range search, a short PRI with a short pulse suggests tracking or fire control.",
    s2p3: "From outside we cannot see the radar's range or its resolution. What a listener *can* measure is the pulse width and the interval. Because both were chosen for the radar's job, they give a first guess at that job: long pulses with a long interval suggest search, short ones suggest tracking.",
    tryTitle: "pulse width and PRI",
    tryIntro: "The top strip is 5 ms of the pulse train at true scale. The middle strip shows how far the radar sees before the next pulse goes out, with a target at 320 km. The bottom strip shows the echoes of two targets 75 m apart.",
    figure: "A pulse train at true scale, a range strip with the unambiguous range and a target at 320 km, and the echoes of two close targets",
    train: "Pulse train, 5 ms (true scale)",
    rangeTitle: "How far it sees before the next pulse",
    ru: (v: string) => `unambiguous to ${v} km`,
    target: "target 320 km",
    ghost: (v: string) => `appears at ${v} km`,
    resTitle: "Echoes of two targets 75 m apart",
    pulseLen: (v: string) => `pulse covers ${v} in range`,
    separate: "seen as two targets",
    merged: "merged into one",
    cPw: "Pulse width (PW)",
    cPri: "Repetition interval (PRI)",
    rPrf: "PRF",
    rDuty: "Duty cycle",
    rRu: "Unambiguous range",
    rRes: "Range resolution",
    t1: "At the start the target at 320 km shows up at a wrong, closer range, because its echo returns after the next pulse has left. Lengthen the PRI until the radar sees it where it really is.",
    t2: "Make the two targets 75 m apart show as two separate echoes. See how short the pulse has to be: **range resolution comes from the pulse width**.",
    t3: "Set a PRI of 200 µs or less and a pulse of 0.5 µs or less. The radar now measures often and finely, but only sees a few tens of kilometres: the look of a **tracking radar**.",
    t4: "See why radars stay far below 10%: bring the duty cycle above it. It takes a long pulse and a short PRI together, so the transmitter is almost always on. Most pulsed radars stay far below this, so their average power is a small fraction of their peak power.",
    where: [
      "**Long-range search radars** tend to use PRIs of a few milliseconds and long pulses, to see hundreds of kilometres with enough energy.",
      "**Tracking and fire-control radars** tend to use short PRIs and short pulses: the target is close, and they want fine, frequent measurements.",
      "**ES (electronic support) systems**, the receivers that listen to radars, and **radar warning receivers (RWR)**, which warn a crew, use PW and PRI as two of the main features for telling one radar from another and for judging how dangerous it is.",
    ],
    inSoftware: [
      "PW is measured on every pulse and stored with it. PRI is not: it is the difference between the arrival times of successive pulses from the same radar, so it exists only after pulses have been sorted.",
      "Time fields are usually in µs or ns, PRF in Hz. A PRI of 1000 µs and a PRF of 1 kHz are the same thing; decide which one your code holds and convert at the boundary.",
      "A change of PRI or PW in the same radar often means it has changed mode, for example from search to track. Software reports that as an event, not as noise.",
      "Measured widths are less reliable than measured times: reflections and weak signals stretch or shorten the pulse. Use a wider tolerance for PW than for PRI.",
    ],
    keys: [
      "**PRI** sets how far the radar can see without ambiguity: 1 ms is about 150 km.",
      "**Pulse width** sets range resolution (1 µs is about 150 m) and the energy in each pulse.",
      "Long PRI and long pulse suggest search; short PRI and short pulse suggest tracking.",
    ],
    f1: "PRF = 1 / PRI",
    f2: "duty cycle = PW / PRI          average power = peak power · duty cycle",
    f3: "unambiguous range  R = c · PRI / 2     (150 km per ms)",
    f4: "range resolution   ΔR = c · PW / 2     (150 m per µs)",
    f5: "The division by two is there because the signal travels out and back.",
  },
  tr: {
    s1: "Radar bağırır, sonra dinler",
    s1p1: "Radarların çoğu kesintisiz yayın yapmaz. Çok kısa bir radyo enerjisi paketi, yani bir **darbe** gönderir, ardından susup yankıyı dinler. Bunu saniyede binlerce kez yineler. Yankının geri dönmesi için geçen süre hedefin uzaklığını verir.",
    s1p2: "Bu ritmi iki sayı tanımlar ve ikisi de veride karşınıza çıkacaktır: her darbenin ne kadar sürdüğü ve radarın bir sonraki darbeden önce ne kadar beklediği.",
    dPw: "Darbe genişliği (PW)",
    dPwD: "Tek bir darbenin süresi. Genellikle mikrosaniyenin kesirleri ile birkaç yüz mikrosaniye arasındadır.",
    dPri: "Darbe tekrarlama aralığı (PRI)",
    dPriD: "Bir darbenin başlangıcından sonrakinin başlangıcına kadar geçen süre. Genellikle onlarca mikrosaniye ile birkaç milisaniye arasındadır.",
    dPrf: "Darbe tekrarlama frekansı (PRF)",
    dPrfD: "Aynı şeyin tersinden sayılması: saniyedeki darbe sayısı. 1 ms'lik PRI, 1000 Hz'lik PRF demektir.",
    dDuty: "Görev çevrimi (duty cycle)",
    dDutyD: "Radarın gerçekten yayın yaptığı sürenin oranı: darbe genişliğinin PRI'a bölümü. Çoğu zaman yüzde birin epey altındadır.",
    s2: "İki sayı neyi ele verir",
    s2p1: "**PRI, radarın ne kadar uzağa bakabildiğini belirler.** Radar bir sonraki darbeyi göndermeden önce yankıyı beklemek zorundadır; yoksa gelen yankının hangi darbeye ait olduğunu ayırt edemez. 1 ms'lik bekleme, gidiş dönüş yaklaşık 150 km'yi karşılar. **Darbe genişliği ise hedefleri menzilde ne kadar ince ayırabildiğini belirler:** aralarındaki uzaklık darbenin boyundan kısa olan iki hedefin yankıları birleşir. 1 µs'lik darbe, yaklaşık 150 m arayla duran hedefleri ayırır.",
    s2p1b: "Bekleme çok kısa olursa ne olduğuna bakalım. Radar her 1 ms'de bir darbe atsın, hedef de 200 km uzakta olsun. Radyo dalgası bir milisaniyede 300 km yol alır; yankının gidip dönmesi 1,33 ms sürer. O sırada bir sonraki darbe çoktan çıkmıştır; yankı o darbeden 0,33 ms *sonra* gelir ve radar onu 50 km'deki bir hedef sanar. İki durumu birbirinden ayıramaz. Bunun olamayacağı en uzak menzile, 1 ms'lik beklemede 150 km'ye, **belirsizliksiz menzil** denir. (300 değil 150, çünkü sinyal gider *ve döner*.)",
    s2p2: "Darbe genişliği gönderilen enerjiyi de belirler. Uzaktaki hedefin yankısı zayıftır; fark edilebilmesi için yeterli enerji taşıması gerekir. Enerji, güç çarpı süredir ve radarın tepe gücü sınırlıdır; uzaktaki hedefe daha çok enerji ulaştırmanın kolay yolu darbeyi uzatmaktır. Ortalama güç, tepe gücün görev çevrimiyle çarpımıdır. Hepsi bir araya geldiğinde: uzun PRI ve uzun darbe uzun menzilli aramayı, kısa PRI ve kısa darbe takip ya da atış kontrolü düşündürür.",
    s2p3: "Radarın menzilini ya da çözünürlüğünü dışarıdan göremeyiz. Dinleyenin *ölçebildiği* şey darbe genişliği ve darbe aralığıdır. İkisi de radarın işine göre seçildiği için o iş hakkında ilk tahmini verir: uzun darbe ve uzun aralık aramayı, kısa olanlar takibi düşündürür.",
    tryTitle: "darbe genişliği ve PRI",
    tryIntro: "Üstteki şerit darbe katarının 5 ms'lik bölümünü gerçek ölçekte gösterir. Ortadaki şerit, radarın bir sonraki darbe çıkmadan önce ne kadar uzağı gördüğünü ve 320 km'deki bir hedefi gösterir. Alttaki şeritte 75 m arayla duran iki hedefin yankıları yer alır.",
    figure: "Gerçek ölçekte darbe katarı, belirsizliksiz menzili ve 320 km'deki hedefi gösteren menzil şeridi ve birbirine yakın iki hedefin yankıları",
    train: "Darbe katarı, 5 ms (gerçek ölçek)",
    rangeTitle: "Sonraki darbeden önce ne kadar uzağı görür",
    ru: (v: string) => `belirsizliksiz menzil ${v} km`,
    target: "hedef 320 km",
    ghost: (v: string) => `göründüğü yer ${v} km`,
    resTitle: "75 m arayla iki hedefin yankısı",
    pulseLen: (v: string) => `darbenin menzildeki boyu ${v}`,
    separate: "iki ayrı hedef görünür",
    merged: "tek hedef gibi görünür",
    cPw: "Darbe genişliği (PW)",
    cPri: "Tekrarlama aralığı (PRI)",
    rPrf: "PRF",
    rDuty: "Görev çevrimi",
    rRu: "Belirsizliksiz menzil",
    rRes: "Menzil çözünürlüğü",
    t1: "Başlangıçta 320 km'deki hedef yanlış, daha yakın bir menzilde görünür; çünkü yankısı bir sonraki darbe çıktıktan sonra döner. PRI'ı, radar hedefi gerçek yerinde görene kadar uzatın.",
    t2: "75 m arayla duran iki hedefin yankılarını birbirinden ayırın. Darbenin ne kadar kısalması gerektiğine bakın: **menzil çözünürlüğünü darbe genişliği belirler**.",
    t3: "PRI'ı 200 µs ya da altına, darbeyi 0,5 µs ya da altına getirin. Radar artık sık ve ince ölçüm yapar, ama yalnızca birkaç on kilometreyi görür: **takip radarının** görünümü budur.",
    t4: "Radarların neden %10'un çok altında kaldığını görün: görev çevrimini bunun üzerine çıkarın. Uzun darbe ve kısa PRI bir arada gerekir; verici neredeyse hep açık kalır. Darbeli radarların çoğu bunun çok altında kalır; ortalama güçleri tepe güçlerinin küçük bir kesridir.",
    where: [
      "**Uzun menzilli arama radarları** genellikle birkaç milisaniyelik PRI ve uzun darbe kullanır; yüzlerce kilometreyi yeterli enerjiyle görmek için.",
      "**Takip ve atış kontrol radarları** genellikle kısa PRI ve kısa darbe kullanır: hedef yakındır, ince ve sık ölçüm gerekir.",
      "Radarları dinleyen **elektronik destek (ED) sistemleri** ve mürettebatı uyaran **radar ikaz alıcıları (RWR)**, bir radarı ötekinden ayırırken ve ne kadar tehlikeli olduğunu değerlendirirken PW ve PRI'ı temel özellikler arasında kullanır.",
    ],
    inSoftware: [
      "PW her darbede ölçülür ve darbeyle birlikte saklanır. PRI öyle değildir: aynı radarın art arda gelen darbelerinin varış zamanları arasındaki farktır, yani ancak darbeler ayrıştırıldıktan sonra ortaya çıkar.",
      "Zaman alanları çoğunlukla µs ya da ns, PRF ise Hz cinsindendir. 1000 µs'lik PRI ile 1 kHz'lik PRF aynı şeydir; kodunuzun hangisini tuttuğuna karar verin ve dönüşümü arayüz sınırında yapın.",
      "Aynı radarın PRI ya da PW değerinin değişmesi çoğu zaman mod değiştirdiğini, örneğin aramadan takibe geçtiğini gösterir. Yazılım bunu gürültü olarak değil, olay olarak bildirir.",
      "Ölçülen darbe genişliği, ölçülen zamandan daha az güvenilirdir: yansımalar ve zayıf sinyal darbeyi uzatır ya da kısaltır. PW için PRI'dan daha geniş tolerans kullanın.",
    ],
    keys: [
      "**PRI**, radarın belirsizlik olmadan ne kadar uzağı görebildiğini belirler: 1 ms yaklaşık 150 km eder.",
      "**Darbe genişliği**, menzil çözünürlüğünü (1 µs yaklaşık 150 m) ve her darbedeki enerjiyi belirler.",
      "Uzun PRI ve uzun darbe aramayı, kısa PRI ve kısa darbe takibi düşündürür.",
    ],
    f1: "PRF = 1 / PRI",
    f2: "görev çevrimi = PW / PRI          ortalama güç = tepe güç · görev çevrimi",
    f3: "belirsizliksiz menzil  R = c · PRI / 2     (ms başına 150 km)",
    f4: "menzil çözünürlüğü     ΔR = c · PW / 2     (µs başına 150 m)",
    f5: "İkiye bölme, sinyalin gidip geri dönmesinden gelir.",
  },
});

const PW_US = [0.1, 0.2, 0.3, 0.5, 0.7, 1, 1.5, 2, 3, 5, 7, 10, 15, 20, 30, 50, 70, 100, 150, 200];
const PRI_US = [100, 150, 200, 300, 400, 500, 700, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000];
const START = { pw: 7, pri: 8 };
const WINDOW_US = 5000;
const TARGET_KM = 320;
const MAX_KM = 750;
const GAP_M = 75;
const RES_WINDOW_M = 600;

const fmtLen = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(m >= 10000 ? 0 : 1)} km` : `${m.toFixed(0)} m`);

function Body() {
  const m = useMessages(M);
  const [pwI, setPwI] = useState(START.pw);
  const [priI, setPriI] = useState(START.pri);

  const pw = PW_US[pwI];
  const pri = PRI_US[priI];
  const prf = 1e6 / pri;
  const duty = (pw / pri) * 100;
  const ruKm = 0.15 * pri;
  const resM = 150 * pw;
  const seen = ruKm > TARGET_KM;
  const ghostKm = TARGET_KM % ruKm;
  const split = resM <= GAP_M;

  const controls = (
    <>
      <SliderField label={m.cPw} value={pwI} onChange={setPwI} min={0} max={PW_US.length - 1} display={`${pw} µs`} />
      <SliderField label={m.cPri} value={priI} onChange={setPriI} min={0} max={PRI_US.length - 1} display={`${pri} µs`} />
    </>
  );

  return (
    <>
      <Section title={m.s1}>
        <P>{m.s1p1}</P>
        <P>{m.s1p2}</P>
        <Defs
          items={[
            { term: m.dPw, unit: "µs", desc: m.dPwD },
            { term: m.dPri, unit: "µs", desc: m.dPriD },
            { term: m.dPrf, unit: "Hz", desc: m.dPrfD },
            { term: m.dDuty, unit: "%", desc: m.dDutyD },
          ]}
        />
      </Section>

      <Section title={m.s2}>
        <P>{m.s2p1}</P>
        <P>{m.s2p1b}</P>
        <P>{m.s2p2}</P>
        <P>{m.s2p3}</P>
      </Section>

      <Try
        lessonId={ID}
        title={m.tryTitle}
        intro={m.tryIntro}
        controls={controls}
        tasks={[
          { id: "far", text: m.t1, met: seen },
          { id: "split", text: m.t2, met: split },
          { id: "track", text: m.t3, met: pri <= 200 && pw <= 0.5 },
          { id: "duty", text: m.t4, met: duty > 10 },
        ]}
      >
        <Stage height={338} label={m.figure}>
          {(w) => {
            const padX = 20;
            const x0 = padX;
            const x1 = w - padX;
            const span = x1 - x0;
            // Pulse train at true scale.
            const baseY = 76;
            const tx = (t: number) => x0 + (t / WINDOW_US) * span;
            const count = Math.ceil(WINDOW_US / pri);
            const pwPx = Math.max(1.5, (pw / WINDOW_US) * span);
            // Range strip.
            const rAxis = 196;
            const kx = (km: number) => x0 + (km / MAX_KM) * span;
            const diamond = (x: number, y: number) => `M${x} ${y - 6} l6 6 l-6 6 l-6 -6 z`;
            // Resolution strip.
            const eBase = 312;
            const eH = 22;
            const mx = (v: number) => x0 + (v / RES_WINDOW_M) * span;
            const a0 = 150;
            const b0 = a0 + GAP_M;
            const a1 = Math.min(a0 + resM, RES_WINDOW_M);
            const b1 = Math.min(b0 + resM, RES_WINDOW_M);
            const echo = split
              ? `M${x0} ${eBase} H${mx(a0)} V${eBase - eH} H${mx(a1)} V${eBase} H${mx(b0)} V${eBase - eH} H${mx(b1)} V${eBase} H${x1}`
              : `M${x0} ${eBase} H${mx(a0)} V${eBase - eH} H${mx(b0)} V${eBase - 2 * eH} H${mx(a1)}` + (a0 + resM > RES_WINDOW_M ? "" : ` V${eBase - eH} H${mx(b1)}` + (b0 + resM > RES_WINDOW_M ? "" : ` V${eBase} H${x1}`));
            return (
              <>
                <text x={padX} y={18} fill={INK.muted}>
                  {m.train}
                </text>
                <line x1={x0} x2={x1} y1={baseY} y2={baseY} stroke={INK.frame} />
                {Array.from({ length: count }, (_, i) => (
                  <rect key={i} x={tx(i * pri)} y={baseY - 34} width={pwPx} height={34} fill={i === 0 ? INK.accent : INK.ink} />
                ))}
                <text x={x0} y={baseY - 40} fill={INK.accent} fontWeight={600}>
                  PW {pw} µs
                </text>
                <path d={`M${tx(0)} ${baseY + 5} v5 H${tx(pri)} v-5`} fill="none" stroke={INK.ink} />
                <text x={x0} y={baseY + 24} fill={INK.ink} fontWeight={600}>
                  PRI {pri} µs
                </text>
                <text x={x1} y={baseY + 24} textAnchor="end" fill={INK.tick}>
                  5 ms
                </text>

                <line x1={x0} x2={x1} y1={112} y2={112} stroke={INK.grid} />
                <text x={padX} y={130} fill={INK.muted}>
                  {m.rangeTitle}
                </text>
                <rect x={x0} y={rAxis - 22} width={kx(ruKm) - x0} height={22} fill={INK.accent} fillOpacity={0.16} />
                <line x1={kx(ruKm)} x2={kx(ruKm)} y1={rAxis - 30} y2={rAxis} stroke={INK.accent} strokeWidth={2} />
                <text x={x0} y={148} fill={INK.accent} fontWeight={600}>
                  {m.ru(ruKm.toFixed(ruKm < 100 ? 1 : 0))}
                </text>
                <line x1={x0} x2={x1} y1={rAxis} y2={rAxis} stroke={INK.frame} />
                {[0, 150, 300, 450, 600, 750].map((km) => (
                  <g key={km}>
                    <line x1={kx(km)} x2={kx(km)} y1={rAxis} y2={rAxis + 4} stroke={INK.frame} />
                    <text x={kx(km)} y={rAxis + 16} textAnchor={km === 0 ? "start" : km === 750 ? "end" : "middle"} fill={INK.tick}>
                      {km === 750 ? "750 km" : km}
                    </text>
                  </g>
                ))}
                <path d={diamond(kx(TARGET_KM), rAxis - 11)} fill={INK.ink} />
                <text x={kx(TARGET_KM) + (seen ? -10 : 10)} y={rAxis - 7} textAnchor={seen ? "end" : "start"} fill={INK.ink}>
                  {m.target}
                </text>
                {!seen && (
                  <>
                    <path d={diamond(kx(ghostKm), rAxis - 11)} fill={INK.paper} stroke={INK.ink} strokeDasharray="2 2" />
                    <text x={kx(TARGET_KM) + 10} y={rAxis - 22} fill={INK.ink} fontWeight={600}>
                      {m.ghost(ghostKm.toFixed(ghostKm % 1 ? 1 : 0))}
                    </text>
                  </>
                )}

                <line x1={x0} x2={x1} y1={226} y2={226} stroke={INK.grid} />
                <text x={padX} y={244} fill={INK.muted}>
                  {m.resTitle}
                </text>
                <text x={padX} y={260} fill={split ? INK.accent : INK.ink} fontWeight={600}>
                  {m.pulseLen(fmtLen(resM))}: {split ? m.separate : m.merged}
                </text>
                <path d={echo} fill="none" stroke={split ? INK.accent : INK.ink} strokeWidth={2} />
                {[a0, b0].map((v, i) => (
                  <g key={v}>
                    <line x1={mx(v)} x2={mx(v)} y1={eBase} y2={eBase + 5} stroke={INK.ink} />
                    <text x={mx(v)} y={eBase + 18} textAnchor="middle" fill={INK.ink}>
                      {i === 0 ? "A" : "B"}
                    </text>
                  </g>
                ))}
                <text x={x1} y={eBase + 18} textAnchor="end" fill={INK.tick}>
                  {RES_WINDOW_M} m
                </text>
              </>
            );
          }}
        </Stage>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rPrf, v: `${prf.toFixed(0)} Hz` },
              { k: m.rDuty, v: `${duty < 1 ? duty.toFixed(3) : duty.toFixed(1)} %` },
              { k: m.rRu, v: `${ruKm.toFixed(ruKm < 100 ? 1 : 0)} km` },
              { k: m.rRes, v: fmtLen(resM) },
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
        <p className="whitespace-pre-wrap">{m.f4}</p>
        <p>{m.f5}</p>
      </Formula>
    </>
  );
}

export const lesson: LessonDef = {
  id: ID,
  module: "signal",
  minutes: 8,
  title: { en: "The pulse: width, interval and duty cycle", tr: "Darbe: genişlik, aralık ve görev çevrimi" },
  summary: {
    en: "Pulse width, repetition interval and what they say about a radar's job.",
    tr: "Darbe genişliği, tekrarlama aralığı ve bunların radarın görevi hakkında söyledikleri.",
  },
  taskIds: ["far", "split", "track", "duty"],
  quiz: [
    {
      id: "pulse.q1",
      correct: 0,
      text: {
        en: {
          question: "A radar's PRI drops from 2 ms to 0.2 ms while you are watching it. What is the most reasonable reading?",
          options: [
            "It no longer needs to see far and wants more frequent measurements, as when going from search to tracking",
            "It has raised its power to see farther",
            "It has moved to a higher frequency band",
            "Its range resolution has become ten times finer",
          ],
          explanation: "A shorter PRI means the radar waits less for echoes, so it gives up long range in exchange for many more measurements per second. That is typical of a radar that has found its target and is now tracking it. Range resolution depends on pulse width, not on PRI.",
        },
        tr: {
          question: "İzlediğiniz bir radarın PRI değeri 2 ms'den 0,2 ms'ye düşüyor. En makul yorum hangisidir?",
          options: [
            "Artık uzağı görmesi gerekmiyor, daha sık ölçüm istiyor; aramadan takibe geçerken olduğu gibi",
            "Daha uzağı görmek için gücünü artırdı",
            "Daha yüksek bir frekans bandına geçti",
            "Menzil çözünürlüğü on kat inceldi",
          ],
          explanation: "PRI kısaldığında radar yankıyı daha az bekler; uzun menzilden vazgeçip saniyede çok daha fazla ölçüm alır. Hedefini bulmuş ve takibe geçmiş bir radarın tipik davranışıdır. Menzil çözünürlüğü PRI'a değil, darbe genişliğine bağlıdır.",
        },
      },
    },
    {
      id: "pulse.q2",
      correct: 2,
      text: {
        en: {
          question: "A designer makes the pulse ten times longer to put more energy on distant targets, and changes nothing else. What is the price?",
          options: [
            "The unambiguous range becomes ten times shorter",
            "The PRF becomes ten times higher",
            "Targets close together in range merge: range resolution becomes ten times coarser",
            "There is no price; a longer pulse is always better",
          ],
          explanation: "Two targets closer than the length of the pulse return one merged echo, so a pulse ten times longer separates targets ten times worse. This conflict between energy and resolution is what the lesson on modulation inside the pulse resolves.",
        },
        tr: {
          question: "Tasarımcı, uzaktaki hedeflere daha çok enerji ulaştırmak için darbeyi on kat uzatıyor, başka hiçbir şeyi değiştirmiyor. Bunun bedeli nedir?",
          options: [
            "Belirsizliksiz menzil on kat kısalır",
            "PRF on kat yükselir",
            "Menzilde birbirine yakın hedefler birleşir: menzil çözünürlüğü on kat kabalaşır",
            "Bedeli yoktur; uzun darbe her zaman daha iyidir",
          ],
          explanation: "Aralarındaki uzaklık darbenin boyundan kısa olan iki hedef tek bir yankı verir; on kat uzun darbe hedefleri on kat daha kötü ayırır. Enerji ile çözünürlük arasındaki bu çatışmayı darbe içi modülasyon dersi çözer.",
        },
      },
    },
  ],
  glossary: ["pulse-width", "pri", "prf", "unambiguous-range", "range-resolution"],
  pages: ["/analyze/signal"],
  Body,
};

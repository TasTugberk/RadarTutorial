"use client";
import { useState } from "react";
import { Defs, Formula, INK, KeyPoints, P, Readouts, Section, Segmented, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "mop";

const M = messages({
  en: {
    s1: "The radar wants two things at once",
    s1p1: "A plain pulse is a single frequency switched on for a moment and off again. The previous lesson showed its dilemma: a **long** pulse carries the energy needed to see far, but only a **short** pulse separates targets that are close together in range. With a plain pulse the designer has to choose.",
    s1p2: "The way out is to mark the inside of a long pulse so that every part of it is different from every other part. The receiver knows the marking and uses it to squeeze the long echo into a short, sharp one. This is **pulse compression**, and the marking is called **modulation on pulse**.",
    s1p3: "Why does marking help? Think of a long pulse as a long stretch of road. If the whole road is painted one colour, two echoes that overlap look like a single long smear: you cannot say where either one begins. If the road is painted in a changing sequence of colours, then even where two echoes overlap, each carries its own colour at each moment. The receiver lines up the known sequence against what came back and finds exactly where each echo starts. That lining-up is the compression.",
    s2: "Two common ways to mark a pulse",
    dLfm: "Linear frequency modulation (LFM)",
    dLfmD: "The frequency slides steadily from one value to another during the pulse. Also called a **chirp**. The wider the slide, the finer the range resolution.",
    dPhase: "Phase coding",
    dPhaseD: "The frequency stays put, but the wave is flipped upside down at chosen moments, following a code such as the 13-element Barker code. The shorter each element, the finer the resolution.",
    s2p1: "A plain pulse sits on one frequency. A chirp slides, say, from 9395 to 9405 MHz, so it covers a 10 MHz stretch of the radio spectrum. That stretch is the pulse's **bandwidth**. The wider the stretch, the more finely the pulse is marked in time, so in both cases what decides the resolution is no longer the length of the pulse but its bandwidth. A pulse 50 µs long with 10 MHz of sweep resolves targets as if it were only 0.1 µs long, 500 times shorter.",
    s3: "What the listener sees",
    s3p1: "For an ES receiver such a pulse looks different from a plain one. Its measured frequency is not a point but a span, and the record of the pulse usually carries a flag or a type for the modulation found inside it. So instead of one RF value we may get a range, or one value plus a \"chirp\" flag. That is a strong clue for identification: the kind of modulation and its bandwidth are chosen at design time and change far less often than the PRI.",
    s3p2: "It also makes the radar harder to hear. The same energy is spread over a longer time and a wider band, so the peak power can be lower and the pulse stands out less from the noise in a wideband receiver. Radars built around this idea are called low probability of intercept (LPI) radars: a receiver tuned to listen for strong, narrow pulses can easily miss them, and a radar that is not heard is not warned against.",
    tryTitle: "inside the pulse",
    tryIntro: "The top drawing shows the wave inside one pulse, with the carrier slowed down many thousand times so that the pattern is visible. The middle strip shows what changes during the pulse. The bottom strip shows the echo of one target in range, before and after compression.",
    figure: "The waveform inside one pulse, its frequency or phase against time, and the echo in range before and after pulse compression",
    cType: "Pulse type",
    oPlain: "Plain",
    oLfm: "LFM",
    oPhase: "Phase code",
    cPw: "Pulse width",
    cBw: "Sweep bandwidth",
    wave: "Wave inside the pulse (carrier slowed down)",
    freqTitle: "Frequency during the pulse",
    phaseTitle: "Phase during the pulse",
    rfPoint: (f: number) => `measured RF: ${f} MHz, a single value`,
    rfSpan: (a: string, b: string) => `measured RF: from ${a} to ${b} MHz, a span`,
    rfPhase: (f: number, n: number) => `measured RF: ${f} MHz, with ${n} phase flips`,
    echoTitle: "Echo of one target in range (height not to scale)",
    before: (v: string) => `before compression: ${v}`,
    after: (v: string) => `after compression: ${v}`,
    same: (v: string) => `nothing to compress: ${v}`,
    rRaw: "Resolution without compression",
    rBw: "Bandwidth",
    rRes: "Resolution after compression",
    rRatio: "Compression ratio",
    rEnergy: "Pulse energy (against 50 µs)",
    t1: "With the plain pulse, bring the range resolution under 2 km. The only way is to shorten the pulse; look at what happens to the **pulse energy**.",
    t2: "Choose LFM, keep the pulse at 50 µs or longer and widen the sweep until the resolution after compression is under 15 m. Long pulse and fine resolution, **both at once**.",
    t3: "Choose the phase code. Count the places where the wave flips: the frequency does not move, yet the resolution is 13 times finer than the plain pulse of the same length.",
    where: [
      "**Long-range search and surveillance radars** use long LFM pulses to get range without giving up resolution, and without needing very high peak power.",
      "**Modern fighter and fire-control radars** tend to use phase codes or chirps with wide bandwidth, also to make their signals harder to intercept.",
      "**ES and ELINT systems** measure the modulation inside the pulse as one more feature for telling emitters apart, especially when frequency and PRI alone are ambiguous.",
    ],
    inSoftware: [
      "The pulse record usually has a modulation field: a flag, or an enum such as none, lfm, phase. Sometimes a measured bandwidth or sweep rate comes with it.",
      "For a chirp, check what the RF field means in your interface: start, centre or end frequency. A fixed-frequency radar and a chirped one can otherwise look like different emitters.",
      "Weak pulses are often reported with the modulation as unknown, because measuring it needs more signal than detecting the pulse. Treat unknown as missing, not as plain.",
      "Library entries describe the expected modulation type and bandwidth; a match on these raises confidence more than a match on frequency alone.",
    ],
    keys: [
      "A radar marks the inside of a long pulse, by sweeping frequency or flipping phase, so that it can compress the echo on receive.",
      "After compression the resolution is set by **bandwidth**, not pulse length: about 150 m divided by the bandwidth in MHz.",
      "For ES the modulation is a flag in the record, an RF that is a span, and a strong clue for identification.",
    ],
    f1: "plain pulse:        ΔR = c · PW / 2          (150 m per µs)",
    f2: "compressed pulse:   ΔR = c / (2 · B)         (150 m / B[MHz])",
    f3: "compression ratio = PW · B   (time-bandwidth product);  phase code: number of elements",
    f4: "A plain pulse has a bandwidth of about 1 / PW, so its ratio is 1.",
  },
  tr: {
    s1: "Radar iki şeyi birden ister",
    s1p1: "Düz darbe, kısa bir süre açılıp kapanan tek bir frekanstır. Önceki derste ikilemini gördünüz: uzağı görmek için gereken enerjiyi **uzun** darbe taşır, menzilde birbirine yakın hedefleri ise ancak **kısa** darbe ayırır. Düz darbede tasarımcı ikisinden birini seçmek zorundadır.",
    s1p2: "Çıkış yolu, uzun darbenin içini işaretlemektir; öyle ki darbenin her parçası öteki parçalardan farklı olsun. Alıcı bu işareti bilir ve uzun yankıyı kısa, keskin bir yankıya sıkıştırmak için kullanır. Bu işleme **darbe sıkıştırma**, işaretin kendisine **darbe içi modülasyon** denir.",
    s1p3: "İşaretlemek neden işe yarar? Uzun darbeyi uzun bir yol gibi düşünün. Yolun tamamı tek renge boyanmışsa, üst üste binen iki yankı tek bir uzun leke gibi görünür: hangisinin nerede başladığını söyleyemezsiniz. Yol sırayla değişen renklere boyanmışsa, iki yankı üst üste binse bile her biri her anda kendi rengini taşır. Alıcı bildiği renk dizisini geri gelenle hizalar ve her yankının tam olarak nerede başladığını bulur. Sıkıştırma bu hizalamadır.",
    s2: "Darbeyi işaretlemenin iki yaygın yolu",
    dLfm: "Doğrusal frekans modülasyonu (LFM)",
    dLfmD: "Frekans darbe boyunca bir değerden ötekine düzgün biçimde kayar. İngilizce kaynaklarda **chirp** adıyla da geçer. Kayma ne kadar genişse menzil çözünürlüğü o kadar incedir.",
    dPhase: "Faz kodlama",
    dPhaseD: "Frekans yerinde kalır, ama dalga belirli anlarda ters çevrilir. Bu anları bir kod belirler; 13 elemanlı Barker kodu bunun bilinen örneğidir. Her eleman ne kadar kısaysa çözünürlük o kadar incedir.",
    s2p1: "Düz darbe tek bir frekansta durur. Kıvrık darbe (chirp) ise örneğin 9395 MHz'ten 9405 MHz'e kayar; radyo spektrumunda 10 MHz'lik bir aralığı kaplar. Bu aralık darbenin **bant genişliğidir**. Aralık ne kadar genişse darbe zamanda o kadar ince işaretlenir; bu yüzden iki yöntemde de çözünürlüğü artık darbenin uzunluğu değil bant genişliği belirler. 10 MHz'lik kayma taşıyan 50 µs'lik darbe, hedefleri sanki yalnızca 0,1 µs uzunluğundaymış gibi ayırır: 500 kat daha kısa bir darbe gibi.",
    s3: "Dinleyen ne görür",
    s3p1: "ED alıcısı için böyle bir darbe düz darbeden farklı görünür. Ölçülen frekans tek bir nokta değil bir aralıktır; darbenin kaydında da çoğunlukla içinde bulunan modülasyonu belirten bir bayrak ya da tür alanı yer alır. Yani tek bir RF değeri yerine bir aralık ya da bir değerle birlikte \"chirp\" bayrağı gelebilir. Tanımlama için güçlü bir ipucudur: modülasyonun türü ve bant genişliği tasarım aşamasında seçilir, PRI'a göre çok daha seyrek değişir.",
    s3p2: "Darbe içi modülasyon radarı duymayı da zorlaştırır. Aynı enerji daha uzun bir süreye ve daha geniş bir banda yayıldığından tepe güç düşük tutulabilir; darbe, geniş bantlı bir alıcının gürültüsü içinde daha az belirgin kalır. Bu düşünce üzerine kurulan radarlara düşük yakalanma olasılıklı (LPI) radar denir: güçlü ve dar darbeleri dinlemeye ayarlı bir alıcı onları kolayca kaçırabilir; duyulmayan radara karşı da ikaz verilmez.",
    tryTitle: "darbenin içi",
    tryIntro: "Üstteki çizim tek bir darbenin içindeki dalgayı gösterir; desen görülebilsin diye taşıyıcı binlerce kat yavaşlatılmıştır. Ortadaki şerit darbe boyunca neyin değiştiğini gösterir. Alttaki şeritte tek bir hedefin menzildeki yankısı, sıkıştırmadan önce ve sonra yer alır.",
    figure: "Tek bir darbenin içindeki dalga biçimi, zaman boyunca frekansı ya da fazı ve darbe sıkıştırmadan önce ve sonra menzildeki yankı",
    cType: "Darbe türü",
    oPlain: "Düz",
    oLfm: "LFM",
    oPhase: "Faz kodlu",
    cPw: "Darbe genişliği",
    cBw: "Kayma bant genişliği",
    wave: "Darbenin içindeki dalga (taşıyıcı yavaşlatılmış)",
    freqTitle: "Darbe boyunca frekans",
    phaseTitle: "Darbe boyunca faz",
    rfPoint: (f: number) => `ölçülen RF: ${f} MHz, tek değer`,
    rfSpan: (a: string, b: string) => `ölçülen RF: ${a} ile ${b} MHz arası, bir aralık`,
    rfPhase: (f: number, n: number) => `ölçülen RF: ${f} MHz, ${n} faz atlaması`,
    echoTitle: "Tek hedefin menzildeki yankısı (yükseklik ölçekli değil)",
    before: (v: string) => `sıkıştırmadan önce: ${v}`,
    after: (v: string) => `sıkıştırmadan sonra: ${v}`,
    same: (v: string) => `sıkıştırılacak bir şey yok: ${v}`,
    rRaw: "Sıkıştırmasız çözünürlük",
    rBw: "Bant genişliği",
    rRes: "Sıkıştırma sonrası çözünürlük",
    rRatio: "Sıkıştırma oranı",
    rEnergy: "Darbe enerjisi (50 µs'ye göre)",
    t1: "Düz darbeyle menzil çözünürlüğünü 2 km'nin altına indirin. Bunun tek yolu darbeyi kısaltmaktır; **darbe enerjisine** ne olduğuna bakın.",
    t2: "LFM'yi seçin, darbeyi 50 µs ya da daha uzun tutun ve sıkıştırma sonrası çözünürlük 15 m'nin altına inene kadar kaymayı genişletin. Uzun darbe ve ince çözünürlük, **ikisi bir arada**.",
    t3: "Faz kodlu darbeyi seçin. Dalganın ters döndüğü yerleri sayın: frekans yerinden oynamaz, ama çözünürlük aynı uzunluktaki düz darbeninkinden 13 kat incedir.",
    where: [
      "**Uzun menzilli arama ve gözetleme radarları**, çözünürlükten vazgeçmeden ve çok yüksek tepe güce gerek kalmadan menzil kazanmak için uzun LFM darbeleri kullanır.",
      "**Modern savaş uçağı ve atış kontrol radarları** genellikle geniş bantlı faz kodları ya da frekans kaymaları kullanır; bir amaç da sinyalin yakalanmasını zorlaştırmaktır.",
      "**ED ve ELINT sistemleri**, özellikle frekans ve PRI tek başına ayırt edici olmadığında, darbe içi modülasyonu yayıcıları ayırmak için ek bir özellik olarak ölçer.",
    ],
    inSoftware: [
      "Darbe kaydında çoğunlukla bir modülasyon alanı bulunur: bir bayrak ya da none, lfm, phase gibi bir enum. Bazen ölçülen bant genişliği ya da kayma hızı da eşlik eder.",
      "LFM darbesinde RF alanının arayüzünüzde ne anlama geldiğine bakın: başlangıç, merkez ya da bitiş frekansı olabilir. Yoksa sabit frekanslı bir radarla frekansı kayan bir radar farklı yayıcılar gibi görünebilir.",
      "Zayıf darbelerde modülasyon çoğu zaman bilinmiyor olarak bildirilir, çünkü modülasyonu ölçmek darbeyi tespit etmekten daha fazla sinyal ister. Bilinmiyor değerini düz darbe olarak değil, eksik veri olarak ele alın.",
      "Kütüphane kayıtları beklenen modülasyon türünü ve bant genişliğini içerir; bunlardaki eşleşme, yalnızca frekanstaki eşleşmeye göre güveni daha çok artırır.",
    ],
    keys: [
      "Radar, yankıyı alışta sıkıştırabilmek için uzun darbenin içini frekansı kaydırarak ya da fazı çevirerek işaretler.",
      "Sıkıştırmadan sonra çözünürlüğü darbe uzunluğu değil **bant genişliği** belirler: yaklaşık 150 m bölü MHz cinsinden bant genişliği.",
      "ED açısından modülasyon kayıtta bir bayrak, aralığa dönüşen bir RF ve tanımlama için güçlü bir ipucudur.",
    ],
    f1: "düz darbe:           ΔR = c · PW / 2          (µs başına 150 m)",
    f2: "sıkıştırılmış darbe: ΔR = c / (2 · B)         (150 m / B[MHz])",
    f3: "sıkıştırma oranı = PW · B   (zaman-bant genişliği çarpımı);  faz kodunda eleman sayısı",
    f4: "Düz darbenin bant genişliği yaklaşık 1 / PW'dir; bu yüzden oranı 1'dir.",
  },
});

type Kind = "plain" | "lfm" | "phase";

const BARKER13 = [1, 1, 1, 1, 1, -1, -1, 1, 1, -1, 1, -1, 1];
const FLIPS = BARKER13.filter((c, i) => i > 0 && c !== BARKER13[i - 1]).length;
const RF_MHZ = 9400;
const START = { kind: "plain" as Kind, pw: 50, bw: 2 };
const RANGE_WINDOW_M = 15000;

const fmtLen = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(m >= 10000 ? 1 : 2)} km` : `${m.toFixed(m < 100 ? 1 : 0)} m`);

function Body() {
  const m = useMessages(M);
  const [kind, setKind] = useState<Kind>(START.kind);
  const [pw, setPw] = useState(START.pw);
  const [bw, setBw] = useState(START.bw);

  const rawM = 150 * pw;
  const ratio = kind === "plain" ? 1 : kind === "lfm" ? pw * bw : BARKER13.length;
  const bandMHz = kind === "lfm" ? bw : ratio / pw;
  const resM = rawM / ratio;

  const controls = (
    <>
      <Segmented
        label={m.cType}
        value={kind}
        onChange={setKind}
        options={[
          { value: "plain", label: m.oPlain },
          { value: "lfm", label: m.oLfm },
          { value: "phase", label: m.oPhase },
        ]}
      />
      <SliderField label={m.cPw} value={pw} onChange={setPw} min={5} max={100} step={5} display={`${pw} µs`} />
      {kind === "lfm" && <SliderField label={m.cBw} value={bw} onChange={setBw} min={1} max={20} display={`${bw} MHz`} />}
    </>
  );

  return (
    <>
      <Section title={m.s1}>
        <P>{m.s1p1}</P>
        <P>{m.s1p2}</P>
        <P>{m.s1p3}</P>
      </Section>

      <Section title={m.s2}>
        <Defs
          items={[
            { term: m.dLfm, desc: m.dLfmD },
            { term: m.dPhase, desc: m.dPhaseD },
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
          { id: "plain", text: m.t1, met: kind === "plain" && rawM < 2000 },
          { id: "chirp", text: m.t2, met: kind === "lfm" && pw >= 50 && resM < 15 },
          { id: "phase", text: m.t3, met: kind === "phase" },
        ]}
      >
        <Stage height={356} label={m.figure}>
          {(w) => {
            const padX = 20;
            const x0 = padX;
            const x1 = w - padX;
            // Waveform: the pulse fills the strip, with a little silence on both sides.
            const p0 = x0 + 12;
            const p1 = x1 - 12;
            const pLen = p1 - p0;
            const wy = 70;
            const wa = 22;
            const sweep = bw / 20;
            const fa = 5;
            const fb = fa + 22 * sweep;
            const phaseAt = (u: number) => {
              if (kind === "plain") return 2 * Math.PI * 13 * u;
              if (kind === "lfm") return 2 * Math.PI * (fa * u + ((fb - fa) * u * u) / 2);
              return 2 * Math.PI * 26 * u;
            };
            const signAt = (u: number) => (kind === "phase" ? BARKER13[Math.min(12, Math.floor(u * 13))] : 1);
            const pts: string[] = [`${x0},${wy}`, `${p0},${wy}`];
            for (let px = 0; px <= pLen; px += 0.5) {
              const u = px / pLen;
              pts.push(`${(p0 + px).toFixed(1)},${(wy - wa * signAt(u) * Math.sin(phaseAt(u))).toFixed(1)}`);
            }
            pts.push(`${p1},${wy}`, `${x1},${wy}`);
            // Frequency or phase strip.
            const sTop = 172;
            const sBot = 208;
            const sMid = (sTop + sBot) / 2;
            const sx0 = p0 + 34;
            const sLen = p1 - sx0;
            let strip: string;
            if (kind === "lfm") {
              const h = Math.max(2, (sBot - sTop) * sweep);
              strip = `M${sx0} ${sMid + h / 2} L${p1} ${sMid - h / 2}`;
            } else if (kind === "phase") {
              strip = BARKER13.map((c, i) => {
                const y = c > 0 ? sBot : sTop;
                return `${i === 0 ? "M" : "L"}${sx0 + (i / 13) * sLen} ${y} L${sx0 + ((i + 1) / 13) * sLen} ${y}`;
              }).join(" ");
            } else {
              strip = `M${sx0} ${sMid} L${p1} ${sMid}`;
            }
            const rfText =
              kind === "lfm" ? m.rfSpan((RF_MHZ - bw / 2).toFixed(bw % 2 ? 1 : 0), (RF_MHZ + bw / 2).toFixed(bw % 2 ? 1 : 0)) : kind === "phase" ? m.rfPhase(RF_MHZ, FLIPS) : m.rfPoint(RF_MHZ);
            // Echo in range, before and after compression.
            const eBase = 330;
            const cx = (x0 + x1) / 2;
            const rawPx = (rawM / RANGE_WINDOW_M) * (x1 - x0);
            const compPx = Math.max(3, rawPx / ratio);
            const compH = 14 + 36 * (Math.log10(ratio) / Math.log10(2000));
            return (
              <>
                <text x={padX} y={18} fill={INK.muted}>
                  {m.wave}
                </text>
                <polyline points={pts.join(" ")} fill="none" stroke={INK.ink} strokeWidth={1.5} />
                {kind === "phase" &&
                  BARKER13.map((c, i) => {
                    const xa = p0 + (i / 13) * pLen;
                    const flip = i > 0 && c !== BARKER13[i - 1];
                    return (
                      <g key={i}>
                        {flip && <line x1={xa} x2={xa} y1={wy - wa - 6} y2={wy + wa + 6} stroke={INK.accent} strokeWidth={1.5} />}
                        <text x={xa + pLen / 26} y={wy - wa - 10} textAnchor="middle" fill={c > 0 ? INK.ink : INK.accent} fontWeight={600}>
                          {c > 0 ? "+" : "−"}
                        </text>
                      </g>
                    );
                  })}
                <line x1={p0} x2={p1} y1={104} y2={104} stroke={INK.frame} />
                <line x1={p0} x2={p0} y1={100} y2={108} stroke={INK.frame} />
                <line x1={p1} x2={p1} y1={100} y2={108} stroke={INK.frame} />
                <text x={p0} y={121} fill={INK.tick}>
                  0
                </text>
                <text x={p1} y={121} textAnchor="end" fill={INK.ink} fontWeight={600}>
                  PW {pw} µs
                </text>

                <line x1={x0} x2={x1} y1={130} y2={130} stroke={INK.grid} />
                <text x={padX} y={147} fill={INK.muted}>
                  {kind === "phase" ? m.phaseTitle : m.freqTitle}
                </text>
                <text x={padX} y={163} fill={INK.accent} fontWeight={600}>
                  {rfText}
                </text>
                <line x1={sx0} x2={p1} y1={sMid} y2={sMid} stroke={INK.frame} strokeDasharray="3 4" />
                <path d={strip} fill="none" stroke={INK.accent} strokeWidth={2} />
                {kind === "phase" ? (
                  <>
                    <text x={p0} y={sTop + 4} fill={INK.tick}>
                      180°
                    </text>
                    <text x={p0} y={sBot + 4} fill={INK.tick}>
                      0°
                    </text>
                  </>
                ) : (
                  <text x={p0} y={sMid + 4} fill={INK.tick}>
                    {RF_MHZ}
                  </text>
                )}

                <line x1={x0} x2={x1} y1={222} y2={222} stroke={INK.grid} />
                <text x={padX} y={239} fill={INK.muted}>
                  {m.echoTitle}
                </text>
                {kind === "plain" ? (
                  <text x={padX} y={255} fill={INK.accent} fontWeight={600}>
                    {m.same(fmtLen(rawM))}
                  </text>
                ) : (
                  <>
                    <text x={padX} y={255} fill={INK.ink}>
                      {m.before(fmtLen(rawM))}
                    </text>
                    <text x={padX} y={271} fill={INK.accent} fontWeight={600}>
                      {m.after(fmtLen(resM))}
                    </text>
                  </>
                )}
                <line x1={x0} x2={x1} y1={eBase} y2={eBase} stroke={INK.frame} />
                <rect x={cx - rawPx / 2} y={eBase - 14} width={rawPx} height={14} fill={kind === "plain" ? INK.accent : "none"} fillOpacity={0.3} stroke={kind === "plain" ? INK.accent : INK.ink} strokeDasharray={kind === "plain" ? undefined : "4 3"} />
                {kind !== "plain" && <path d={`M${cx - compPx / 2} ${eBase} L${cx} ${eBase - compH} L${cx + compPx / 2} ${eBase} Z`} fill={INK.accent} stroke={INK.accent} />}
                {[0, 5, 10, 15].map((k) => {
                  const x = x0 + (k / 15) * (x1 - x0);
                  return (
                    <g key={k}>
                      <line x1={x} x2={x} y1={eBase} y2={eBase + 4} stroke={INK.frame} />
                      <text x={x} y={eBase + 16} textAnchor={k === 0 ? "start" : k === 15 ? "end" : "middle"} fill={INK.tick}>
                        {k === 15 ? "15 km" : k}
                      </text>
                    </g>
                  );
                })}
              </>
            );
          }}
        </Stage>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rRaw, v: fmtLen(rawM) },
              { k: m.rBw, v: `${bandMHz >= 1 ? bandMHz.toFixed(bandMHz % 1 ? 1 : 0) : bandMHz.toFixed(2)} MHz` },
              { k: m.rRes, v: fmtLen(resM) },
              { k: m.rRatio, v: `${ratio}` },
              { k: m.rEnergy, v: `×${(pw / 50).toFixed(1)}` },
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
      </Formula>
    </>
  );
}

export const lesson: LessonDef = {
  id: ID,
  module: "signal",
  minutes: 7,
  title: { en: "Modulation inside the pulse", tr: "Darbe içi modülasyon" },
  summary: {
    en: "Plain, chirped and phase-coded pulses, and why radars shape them.",
    tr: "Düz, frekansı kaydırılan ve faz kodlu darbeler; radarlar darbeyi neden biçimlendirir.",
  },
  taskIds: ["plain", "chirp", "phase"],
  quiz: [
    {
      id: "mop.q1",
      correct: 3,
      text: {
        en: {
          question: "A radar sends 100 µs pulses and still separates targets 15 m apart. How is that possible?",
          options: [
            "It uses a very short PRI",
            "It transmits with very high peak power",
            "It works in a very high frequency band",
            "It modulates the inside of the pulse over a wide bandwidth and compresses the echo",
          ],
          explanation: "A plain 100 µs pulse would resolve only about 15 km. With modulation inside the pulse, resolution is set by bandwidth instead: about 10 MHz gives 15 m. PRI, power and band do not change range resolution.",
        },
        tr: {
          question: "Bir radar 100 µs'lik darbeler gönderiyor, yine de 15 m arayla duran hedefleri ayırabiliyor. Bu nasıl mümkün olur?",
          options: [
            "Çok kısa PRI kullanıyordur",
            "Çok yüksek tepe güçle yayın yapıyordur",
            "Çok yüksek bir frekans bandında çalışıyordur",
            "Darbenin içini geniş bir bantta modüle ediyor ve yankıyı sıkıştırıyordur",
          ],
          explanation: "100 µs'lik düz darbe ancak 15 km dolayında çözünürlük verirdi. Darbe içi modülasyonda çözünürlüğü bant genişliği belirler: yaklaşık 10 MHz, 15 m verir. PRI, güç ve bant menzil çözünürlüğünü değiştirmez.",
        },
      },
    },
    {
      id: "mop.q2",
      correct: 1,
      text: {
        en: {
          question: "Two emitters have nearly the same frequency and PRI. The pulses of one are flagged as LFM, the other's as unmodulated. What should the software conclude?",
          options: [
            "They are the same emitter; the flag is measurement noise",
            "They are probably different emitters; modulation is a design feature that rarely changes",
            "The LFM one must be a jammer",
            "Nothing; modulation says nothing about the emitter",
          ],
          explanation: "The type of modulation inside the pulse is fixed by the radar's design and changes far less than PRI or frequency, so it is a strong feature for telling emitters apart. The one caution is weak pulses, where the modulation may be reported as unknown.",
        },
        tr: {
          question: "İki yayıcının frekansı ve PRI değeri neredeyse aynı. Birinin darbeleri LFM olarak, ötekinin darbeleri modülasyonsuz olarak işaretlenmiş. Yazılım ne sonuç çıkarmalıdır?",
          options: [
            "Aynı yayıcıdır; bayrak ölçüm gürültüsüdür",
            "Büyük olasılıkla farklı yayıcılardır; modülasyon seyrek değişen bir tasarım özelliğidir",
            "LFM olan mutlaka bir karıştırıcıdır",
            "Hiçbir sonuç çıkmaz; modülasyon yayıcı hakkında bir şey söylemez",
          ],
          explanation: "Darbe içi modülasyonun türünü radarın tasarımı belirler; PRI ve frekansa göre çok daha seyrek değişir. Bu yüzden yayıcıları ayırmada güçlü bir özelliktir. Dikkat edilecek tek durum, modülasyonun bilinmiyor olarak bildirilebildiği zayıf darbelerdir.",
        },
      },
    },
  ],
  glossary: ["pulse-width", "range-resolution", "emitter-identification"],
  scenarios: ["SCN-08"],
  pages: ["/analyze/signal"],
  Body,
};

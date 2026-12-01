"use client";
import { useState } from "react";
import { Defs, INK, KeyPoints, P, Readouts, Section, Segmented, SliderField, Stage, Try, Usage, rich } from "@/components/lessons/kit";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "modes";

const M = messages({
  en: {
    s1: "One radar, several behaviours",
    s1p1: "A radar is not one fixed set of parameters. It changes how it transmits according to what it is doing at that moment; each of these behaviours is called a **mode**. To the receiver the same emitter, from the same direction, suddenly shows a different PRI, a different pulse width and a different scan. How do we know it is still the same radar? Its bearing and frequency band stay put, and the new parameters are ones that radar type is known to use in another mode.",
    s1p2: "For the platform being watched the mode matters more than anything else about the radar, because it tells **what the radar intends to do next**. The typical sequence of an air-defence radar leading up to a shot is below. It is a generic illustration: not every system shows all four steps, and modern multi-function radars can track a target while they go on searching, so the change is not always this plain.",
    s2: "The engagement sequence",
    dSearch: "Search",
    dSearchD: "Long PRI, wide scan. The radar looks at the whole volume and the platform is **one of many**. The receiver hears a burst every few seconds.",
    dAcq: "Acquisition",
    dAcqD: "The scan narrows to a sector around the platform and the bursts come more often. The radar has **chosen something to look at**.",
    dTrack: "Track",
    dTrackD: "Higher PRF, shorter pulses, and the beam stays on. The amplitude is steady: the radar is measuring **one target** continuously.",
    dGuide: "Guidance / illumination",
    dGuideD: "A further signal appears, often a continuous wave (CW) or a very high PRF, to guide a missile or light up the target for it. Some missiles carry no radar transmitter of their own: they fly towards the echo of a beam that the launcher's radar holds steady on the target. That steady beam is the **illumination**, so hearing it means **a weapon is assumed to be on its way.**",
    s3: "What the warning receiver does with it",
    s3p1: "Each step is a higher **threat** level. A radar warning receiver (RWR) is built to notice the change within a second or so, and to rank the emitters it hears: which one is the most dangerous right now. The ranking decides what the crew sees first and which countermeasure is suggested.",
    s3p2: "The ranking does not follow signal strength. A nearby search radar can be far stronger at the receiver than a distant radar that is already tracking, and it is still the lesser danger. The rule used here is simple: the higher mode goes first. Only when two emitters are in the same mode does the stronger signal go on top.",
    tryTitle: "follow the mode, rank the threat",
    tryIntro: "Radar 1 is an air-defence radar 40 km away; you step it through its modes. Radar 2 only searches, and you choose how near it is. The upper figure shows what the receiver records, the ring display ranks the two the way a warning receiver would: the higher the threat level, the closer the symbol is drawn to the centre. All values and the sequence itself are a generic illustration.",
    figSig: "Pulses of radar 1 over five milliseconds, and the amplitude of both radars over twelve seconds",
    figRing: "Ring display with own platform at the centre and the two radars placed by bearing and threat level",
    pulses: "Radar 1: pulses (a 5 ms slice)",
    cw: "extra signal: continuous-wave (CW) illumination",
    ampTitle: "Amplitude over time (12 s)",
    r1: "Radar 1",
    r2: "Radar 2",
    time: "time",
    cMode: "Mode of radar 1",
    cDist: "Distance of radar 2",
    modeNames: ["Search", "Acquisition", "Track", "Guidance"],
    scanNames: ["circular, 4 s", "sector, 1.6 s", "locked", "locked"],
    levelNames: ["low", "raised", "high", "critical"],
    assume: [
      "The radar is sweeping the area. It may have seen you, but it is not paying you special attention.",
      "The radar has narrowed its attention to your sector. It may be preparing to track.",
      "The radar is following you continuously and gathering what it needs for a shot.",
      "Assume a missile is in the air. Countermeasures and manoeuvre are needed now.",
    ],
    assumeTitle: "What the crew should assume (radar 1)",
    rank: "Priority order",
    rankRow: (n: number, name: string, mode: string, level: number, pa: string) => `${n}. ${name} · ${mode} · level ${level} · ${pa} dBm`,
    lvl: (n: number) => `L${n}`,
    top: "top priority",
    rMode: "Mode",
    rScan: "Scan",
    rLevel: "Threat level",
    t1: "Step radar 1 to **track**. Compare with search: the PRF rises, the pulses shorten, and the bursts in the amplitude become a steady line.",
    t2: "Step on to **guidance**. Find the signal that was not there before and read the threat level.",
    t3: "With radar 1 in track or guidance, bring radar 2 to 20 km or nearer. Radar 2 is now clearly the stronger signal, yet radar 1 stays first: **mode outranks signal strength**.",
    t4: "Leave radar 2 near and take radar 1 back to search. With both at the same level, the stronger one moves to the top: amplitude only decides between equals.",
    where: [
      "**Radar warning receivers** on aircraft are built around this idea: tell the crew, by symbol and by tone, which radar has moved to track or guidance, within about a second.",
      "**Self-protection suites** choose and trigger countermeasures, such as chaff or a jamming technique, according to the mode of the highest-priority threat.",
      "**ES operators** on ships and on the ground watch mode changes of known radars as an early sign of what the other side is about to do.",
    ],
    inSoftware: [
      "An emitter track keeps its identity while its mode changes. Mode is a field of the track with a history, not a reason to open a new track; yet the parameter jump looks to the sorter exactly like a new emitter.",
      "The library holds several parameter sets per emitter type, one for each mode, and the threat level belongs to the mode entry, not to the type.",
      "Threat priority orders the display and the alerts. It is computed from mode first; amplitude and bearing come after.",
      "The time budget is short. A mode change that reaches the screen after several seconds is of little use, so this path is measured end to end and tested for latency.",
    ],
    keys: [
      "The same radar shows different parameters in different **modes**; the mode tells what it intends.",
      "Search, acquisition, track, guidance: each step is a higher threat level.",
      "Priority follows the mode, not the strength of the signal.",
    ],
  },
  tr: {
    s1: "Tek radar, birden fazla davranış",
    s1p1: "Bir radar tek ve sabit bir parametre takımı değildir. O anda ne yaptığına göre yayınını değiştirir; bu davranışların her birine **mod** denir. Alıcı açısından aynı yayıcı, aynı yönden, bir anda farklı bir PRI, farklı bir darbe genişliği ve farklı bir tarama gösterir. Peki hâlâ aynı radar olduğunu nereden biliriz? Kerterizi ve frekans bandı yerinde kalır; yeni parametreler de o radar türünün başka bir modunda kullandığı bilinen değerlerdir.",
    s1p2: "İzlenen platform için radarın en önemli özelliği modudur, çünkü mod **radarın bundan sonra ne yapmak istediğini** söyler. Bir hava savunma radarının atışa giden tipik sırası aşağıdadır. Bu genel bir örnektir: her sistemde dört adımın hepsi görülmez; modern çok işlevli radarlar aramayı sürdürürken hedef takip edebilir, bu yüzden değişim her zaman bu kadar belirgin olmaz.",
    s2: "Angajman sırası",
    dSearch: "Arama",
    dSearchD: "Uzun PRI, geniş tarama. Radar bütün hacme bakar, platform **birçok hedeften biridir**. Alıcı birkaç saniyede bir patlama duyar.",
    dAcq: "Yakalama",
    dAcqD: "Tarama, platformun bulunduğu sektöre daralır ve patlamalar sıklaşır. Radar **bakacağı şeyi seçmiştir**.",
    dTrack: "Takip",
    dTrackD: "PRF yükselir, darbeler kısalır, hüzme üzerinizde kalır. Genlik sabittir: radar **tek bir hedefi** sürekli ölçmektedir.",
    dGuide: "Güdüm / aydınlatma",
    dGuideD: "Füzeyi güdmek ya da hedefi füze için aydınlatmak üzere ek bir sinyal belirir; bu çoğu zaman sürekli dalga (CW) ya da çok yüksek PRF'li bir yayındır. Bazı füzelerin kendi radar vericisi yoktur: atış yapan radarın hedef üzerinde sabit tuttuğu hüzmenin yankısına doğru uçarlar. Bu sabit hüzmeye **aydınlatma** denir; onu duymak, **bir silahın yolda olduğunu varsaymak** demektir.",
    s3: "İkaz alıcısı bununla ne yapar",
    s3p1: "Her adım daha yüksek bir **tehdit** seviyesidir. Radar ikaz alıcısı (RWR) bu değişimi bir saniye kadar bir sürede fark edecek ve duyduğu yayıcıları sıralayacak biçimde tasarlanır: şu anda en tehlikelisi hangisi? Mürettebatın önce neyi göreceğini ve hangi karşı tedbirin önerileceğini bu sıralama belirler.",
    s3p2: "Sıralama sinyal gücüne göre yapılmaz. Yakındaki bir arama radarı alıcıda, uzaktaki ama takibe geçmiş bir radardan çok daha güçlü görünebilir; yine de daha küçük tehlikedir. Buradaki kural basittir: modu yüksek olan öne geçer. İki yayıcı aynı moddaysa sinyali güçlü olan üste çıkar.",
    tryTitle: "modu izleyin, tehdidi sıralayın",
    tryIntro: "Radar 1, 40 km uzaktaki bir hava savunma radarıdır; modlarını siz ilerletirsiniz. Radar 2 yalnızca arama yapar; ne kadar yakında olduğunu siz seçersiniz. Üstteki çizim alıcının kaydettiğini gösterir. Halka gösterge ise iki radarı bir ikaz alıcısının yapacağı gibi sıralar: tehdit seviyesi yükseldikçe sembol merkeze yaklaşır. Bütün değerler ve sıranın kendisi genel bir örnektir.",
    figSig: "Radar 1'in beş milisaniyedeki darbeleri ve iki radarın on iki saniyedeki genliği",
    figRing: "Merkezinde kendi platformun bulunduğu, iki radarın kerteriz ve tehdit seviyesine göre yerleştirildiği halka gösterge",
    pulses: "Radar 1: darbeler (5 ms'lik kesit)",
    cw: "ek sinyal: sürekli dalga (CW) aydınlatma",
    ampTitle: "Zaman içinde genlik (12 s)",
    r1: "Radar 1",
    r2: "Radar 2",
    time: "zaman",
    cMode: "Radar 1'in modu",
    cDist: "Radar 2'nin uzaklığı",
    modeNames: ["Arama", "Yakalama", "Takip", "Güdüm"],
    scanNames: ["dairesel, 4 s", "sektör, 1,6 s", "kilitli", "kilitli"],
    levelNames: ["düşük", "artmış", "yüksek", "kritik"],
    assume: [
      "Radar bölgeyi tarıyor. Sizi görmüş olabilir, ama sizinle özel olarak ilgilenmiyor.",
      "Radar ilgisini bulunduğunuz sektöre daralttı. Takibe geçmeye hazırlanıyor olabilir.",
      "Radar sizi kesintisiz izliyor ve atış için gereken veriyi topluyor.",
      "Füzenin havada olduğunu varsayın. Karşı tedbir ve manevra şimdi gerekir.",
    ],
    assumeTitle: "Mürettebat ne varsaymalı (radar 1)",
    rank: "Öncelik sırası",
    rankRow: (n: number, name: string, mode: string, level: number, pa: string) => `${n}. ${name} · ${mode} · seviye ${level} · ${pa} dBm`,
    lvl: (n: number) => `S${n}`,
    top: "en yüksek öncelik",
    rMode: "Mod",
    rScan: "Tarama",
    rLevel: "Tehdit seviyesi",
    t1: "Radar 1'i **takip** moduna getirin. Aramayla karşılaştırın: PRF yükselir, darbeler kısalır, genlikteki patlamalar düz bir çizgiye dönüşür.",
    t2: "**Güdüm** moduna ilerleyin. Daha önce olmayan sinyali bulun ve tehdit seviyesini okuyun.",
    t3: "Radar 1 takipte ya da güdümdeyken radar 2'yi 20 km'ye ya da daha yakına getirin. Radar 2 artık açıkça daha güçlü sinyaldir, ama ilk sırada yine radar 1 durur: **mod, sinyal gücünden önce gelir**.",
    t4: "Radar 2 yakında kalsın, radar 1'i aramaya geri alın. İkisi aynı seviyedeyken güçlü olan üste çıkar: genlik yalnızca eşitler arasında söz sahibidir.",
    where: [
      "Uçaklardaki **radar ikaz alıcıları** bu fikrin üzerine kuruludur: hangi radarın takibe ya da güdüme geçtiğini mürettebata sembolle ve sesle, yaklaşık bir saniye içinde bildirmek.",
      "**Öz koruma sistemleri**, chaff atmak ya da bir karıştırma tekniği başlatmak gibi karşı tedbirleri en yüksek öncelikli tehdidin moduna göre seçer ve tetikler.",
      "Gemilerdeki ve karadaki **ED operatörleri**, bilinen radarların mod değişimlerini karşı tarafın ne yapmak üzere olduğunun erken işareti olarak izler.",
    ],
    inSoftware: [
      "Yayıcı izinin modu değişirken kimliği aynı kalır. Mod, izin geçmişi tutulan bir alanıdır; yeni iz açmak için gerekçe değildir. Oysa parametrelerdeki sıçrama ayrıştırıcıya tam da yeni bir yayıcı gibi görünür.",
      "Kütüphane her yayıcı türü için, her moda bir tane olmak üzere birden fazla parametre takımı tutar. Tehdit seviyesi türe değil, mod kaydına bağlıdır.",
      "Gösterimi ve uyarıları tehdit önceliği sıralar. Öncelik önce moddan hesaplanır; genlik ve kerteriz sonra gelir.",
      "Zaman bütçesi kısadır. Ekrana birkaç saniye sonra ulaşan bir mod değişimi pek işe yaramaz; bu yüzden bu yol uçtan uca ölçülür ve gecikme açısından test edilir.",
    ],
    keys: [
      "Aynı radar farklı **modlarda** farklı parametreler gösterir; mod, radarın niyetini söyler.",
      "Arama, yakalama, takip, güdüm: her adım daha yüksek bir tehdit seviyesidir.",
      "Öncelik sinyalin gücüne değil, moda göre belirlenir.",
    ],
  },
});

type Mode = "search" | "acq" | "track" | "guide";
const MODES: Mode[] = ["search", "acq", "track", "guide"];
/** Generic, illustrative parameter sets of radar 1, one per mode. */
const PARAMS = [
  { pri: 2500, pw: 3.0 },
  { pri: 1250, pw: 1.5 },
  { pri: 400, pw: 0.5 },
  { pri: 250, pw: 0.5 },
];
const R1_KM = 40;
const R2_START_KM = 60;
const AMP_WINDOW = 12;

/** Peak received level; each doubling of distance costs 6 dB. */
const paAt = (km: number) => -30 - 20 * Math.log10(km / 10);

/** Times within the 12 s window at which the main beam of radar 1 passes the receiver. */
function burstTimes(mode: number): number[] {
  if (mode === 0) return [1.5, 5.5, 9.5];
  const out: number[] = [];
  for (let k = 0; k * 1.6 < AMP_WINDOW; k++) out.push(k * 1.6 + 0.4, k * 1.6 + 0.85);
  return out.filter((t) => t < AMP_WINDOW);
}
const R2_BURSTS = [3, 8];

function Body() {
  const m = useMessages(M);
  const [mode, setMode] = useState<Mode>("search");
  const [dist2, setDist2] = useState(R2_START_KM);
  const [wasTracking, setWasTracking] = useState(false);
  const pickMode = (v: Mode) => {
    setMode(v);
    if (v === "track" || v === "guide") setWasTracking(true);
  };

  const mi = MODES.indexOf(mode);
  const p = PARAMS[mi];
  const level1 = mi + 1;
  const pa1 = paAt(R1_KM);
  const pa2 = paAt(dist2);
  const emitters = [
    { n: 1, name: m.r1, mode: m.modeNames[mi], level: level1, pa: pa1 },
    { n: 2, name: m.r2, mode: m.modeNames[0], level: 1, pa: pa2 },
  ].sort((a, b) => b.level - a.level || b.pa - a.pa);
  const topN = emitters[0].n;

  const controls = (
    <>
      <Segmented label={m.cMode} value={mode} onChange={pickMode} options={MODES.map((v, i) => ({ value: v, label: `${i + 1} ${m.modeNames[i]}` }))} />
      <SliderField label={m.cDist} value={dist2} onChange={setDist2} min={5} max={80} step={5} display={`${dist2} km`} />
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
            { term: `1 · ${m.dSearch}`, desc: m.dSearchD },
            { term: `2 · ${m.dAcq}`, desc: m.dAcqD },
            { term: `3 · ${m.dTrack}`, desc: m.dTrackD },
            { term: `4 · ${m.dGuide}`, desc: m.dGuideD },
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
          { id: "track", text: m.t1, met: mi === 2 },
          { id: "guide", text: m.t2, met: mi === 3 },
          { id: "rank", text: m.t3, met: mi >= 2 && dist2 <= 20 },
          { id: "equal", text: m.t4, met: wasTracking && mi === 0 && dist2 < R1_KM },
        ]}
      >
        <Stage height={262} label={m.figSig}>
          {(w) => {
            const padX = 14;
            const iw = w - 2 * padX;
            const base = 70;
            const px = (us: number) => padX + (us / 5000) * iw;
            const pulseTimes: number[] = [];
            for (let t = 200; t < 5000; t += p.pri) pulseTimes.push(t);
            const yb = 236;
            const ah = 84;
            const ax = (t: number) => padX + (t / AMP_WINDOW) * iw;
            const ay = (db: number) => yb - Math.max(0, Math.min(1, (db + 62) / 42)) * ah;
            const spikes = (times: number[], pa: number) => `M${padX} ${yb}` + times.map((t) => `L${ax(t - 0.09).toFixed(1)} ${yb}L${ax(t).toFixed(1)} ${ay(pa).toFixed(1)}L${ax(t + 0.09).toFixed(1)} ${yb}`).join("") + `L${padX + iw} ${yb}`;
            const d1 = mi >= 2 ? `M${padX} ${ay(pa1).toFixed(1)}H${padX + iw}` : spikes(burstTimes(mi), pa1);
            return (
              <>
                <text x={padX} y={18} fill={INK.muted}>
                  {m.pulses}
                </text>
                <line x1={padX} x2={padX + iw} y1={base} y2={base} stroke={INK.frame} />
                {pulseTimes.map((t) => (
                  <line key={t} x1={px(t)} x2={px(t)} y1={base} y2={base - 38} stroke={INK.a} strokeWidth={1 + p.pw * 0.8} />
                ))}
                {mi === 3 && (
                  <>
                    <line x1={padX} x2={padX + iw} y1={base - 12} y2={base - 12} stroke={INK.accent} strokeWidth={3} />
                    <text x={padX} y={base + 17} fill={INK.accent} fontWeight={600}>
                      {m.cw}
                    </text>
                  </>
                )}

                <line x1={padX} x2={padX + iw} y1={104} y2={104} stroke={INK.grid} />
                <text x={padX} y={124} fill={INK.muted}>
                  {m.ampTitle}
                </text>
                <line x1={padX} x2={padX + 22} y1={136} y2={136} stroke={INK.a} strokeWidth={2} />
                <text x={padX + 27} y={140} fill={INK.ink}>
                  {m.r1} ({pa1.toFixed(0)} dBm)
                </text>
                <line x1={padX + 150} x2={padX + 172} y1={136} y2={136} stroke={INK.b} strokeWidth={2} strokeDasharray="4 3" />
                <text x={padX + 177} y={140} fill={INK.ink}>
                  {m.r2} ({pa2.toFixed(0)} dBm)
                </text>
                <line x1={padX} x2={padX + iw} y1={yb} y2={yb} stroke={INK.frame} />
                <path d={spikes(R2_BURSTS, pa2)} fill="none" stroke={INK.b} strokeWidth={2} strokeDasharray="4 3" strokeLinejoin="round" />
                <path d={d1} fill="none" stroke={INK.a} strokeWidth={2} strokeLinejoin="round" />
                <text x={padX + iw} y={yb + 17} textAnchor="end" fill={INK.tick}>
                  {m.time} →
                </text>
              </>
            );
          }}
        </Stage>

        <div className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-[240px_minmax(0,1fr)]">
          <Stage height={216} label={m.figRing}>
            {(w) => {
              const cxr = w / 2;
              const cyr = 108;
              const R = 92;
              const bands = [1, 0.76, 0.52, 0.3];
              const rad = (level: number) => R * [0.88, 0.64, 0.41, 0.17][level - 1];
              const pos = (bearing: number, r: number) => ({ x: cxr + r * Math.sin((bearing * Math.PI) / 180), y: cyr - r * Math.cos((bearing * Math.PI) / 180) });
              const s1 = pos(305, rad(level1));
              const s2 = pos(65, rad(1));
              const topPos = topN === 1 ? s1 : s2;
              return (
                <>
                  {bands.map((b, i) => (
                    <g key={b}>
                      <circle cx={cxr} cy={cyr} r={R * b} fill="none" stroke={i === 0 ? INK.frame : INK.grid} />
                      <text x={cxr + 4} y={cyr + R * b - 4} fill={INK.tick}>
                        {i + 1}
                      </text>
                    </g>
                  ))}
                  <path d={`M${cxr - 5} ${cyr} h10 M${cxr} ${cyr - 5} v10`} stroke={INK.ink} />
                  <line x1={cxr} x2={cxr} y1={cyr - R} y2={cyr - R - 6} stroke={INK.ink} />
                  <path d={`M${topPos.x} ${topPos.y - 19} l19 19 l-19 19 l-19 -19 z`} fill="none" stroke={INK.accent} strokeWidth={2}>
                    <title>{m.top}</title>
                  </path>
                  <circle cx={s1.x} cy={s1.y} r={10} fill={INK.paper} stroke={INK.a} strokeWidth={2} />
                  <text x={s1.x} y={s1.y + 4} textAnchor="middle" fill={INK.ink} fontWeight={600}>
                    1
                  </text>
                  <text x={s1.x - 22} y={s1.y + 4} textAnchor="end" fill={INK.ink}>
                    {m.lvl(level1)}
                  </text>
                  <rect x={s2.x - 9} y={s2.y - 9} width={18} height={18} fill={INK.paper} stroke={INK.b} strokeWidth={2} strokeDasharray="4 3" />
                  <text x={s2.x} y={s2.y + 4} textAnchor="middle" fill={INK.ink} fontWeight={600}>
                    2
                  </text>
                  <text x={s2.x} y={s2.y + 34} textAnchor="middle" fill={INK.ink}>
                    {m.lvl(1)}
                  </text>
                </>
              );
            }}
          </Stage>
          <div className="min-w-0 space-y-3 text-sm">
            <div>
              <p className="text-xs font-medium text-muted">{m.rank}</p>
              <ol className="mt-1 space-y-0.5">
                {emitters.map((e, i) => (
                  <li key={e.n} className={i === 0 ? "font-cond font-semibold text-fg tabular" : "font-cond text-fg/90 tabular"}>
                    {m.rankRow(i + 1, e.name, e.mode, e.level, e.pa.toFixed(1))}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <p className="text-xs font-medium text-muted">{m.assumeTitle}</p>
              <p className="mt-1 max-w-[52ch] leading-relaxed text-fg/90">{rich(m.assume[mi])}</p>
            </div>
            <Readouts
              items={[
                { k: m.rMode, v: m.modeNames[mi] },
                { k: "PRF", v: `${Math.round(1e6 / p.pri)} Hz` },
                { k: "PRI", v: `${p.pri} µs` },
                { k: "PW", v: `${p.pw.toFixed(1)} µs` },
                { k: m.rScan, v: m.scanNames[mi] },
                { k: m.rLevel, v: `${level1} · ${m.levelNames[mi]}`, tone: level1 >= 4 ? "err" : level1 === 3 ? "warn" : undefined },
              ]}
            />
          </div>
        </div>
      </Try>

      <Usage where={m.where} inSoftware={m.inSoftware} />
      <KeyPoints points={m.keys} />
    </>
  );
}

export const lesson: LessonDef = {
  id: ID,
  module: "sorting",
  minutes: 8,
  title: { en: "Radar modes and threat level", tr: "Radar modları ve tehdit seviyesi" },
  summary: {
    en: "Search, acquisition, track and guidance: what a mode change means for the platform, and why mode outranks signal strength.",
    tr: "Arama, yakalama, takip ve güdüm: mod değişimi platform için ne anlama gelir, mod neden sinyal gücünden önce gelir.",
  },
  taskIds: ["track", "guide", "rank", "equal"],
  quiz: [
    {
      id: "modes.q1",
      correct: 1,
      text: {
        en: {
          question: "A warning receiver hears two radars. X is very strong and in search mode. Y is much weaker and in track mode. Which should be shown first, and why?",
          options: [
            "X, because the stronger signal is the nearer and so the more dangerous radar",
            "Y, because a radar that is tracking is closer to a shot than one that is searching",
            "X, because search radars see further",
            "Whichever was detected first",
          ],
          explanation: "Priority follows what the radar is doing, not how loud it is. A tracking radar is holding its beam on the platform and is a step away from guidance; a search radar is looking at everything. Amplitude only helps to order emitters at the same level.",
        },
        tr: {
          question: "İkaz alıcısı iki radar duyuyor. X çok güçlü ve arama modunda. Y çok daha zayıf ve takip modunda. Hangisi önce gösterilmelidir, neden?",
          options: [
            "X; güçlü sinyal daha yakın, dolayısıyla daha tehlikeli radardır",
            "Y; takip yapan radar atışa, arama yapan radardan daha yakındır",
            "X; arama radarları daha uzağı görür",
            "Hangisi önce tespit edildiyse o",
          ],
          explanation: "Öncelik radarın ne kadar güçlü duyulduğuna değil, ne yaptığına bakar. Takipteki radar hüzmesini platformun üzerinde tutuyordur ve güdüme bir adım uzaktadır; arama radarı ise her şeye bakıyordur. Genlik yalnızca aynı seviyedeki yayıcıları sıralamaya yarar.",
        },
      },
    },
    {
      id: "modes.q2",
      correct: 2,
      text: {
        en: {
          question: "An emitter that has been tracked for minutes suddenly shows a much shorter PRI and a steady amplitude, from the same bearing and on the same frequency band. What should the software do?",
          options: [
            "Drop the old track and open a new one for the new parameters",
            "Discard the new pulses as measurement errors",
            "Keep the same track, record the mode change with its time and raise the threat priority",
            "Wait until the old parameters come back",
          ],
          explanation: "The radar is the same; its behaviour has changed. Keeping the identity and recording the mode as a field with history is what lets the system say \"this radar has gone from search to track\", which is the message the crew needs.",
        },
        tr: {
          question: "Dakikalardır izlenen bir yayıcı, aynı kerterizden ve aynı frekans bandında, birdenbire çok daha kısa bir PRI ve sabit bir genlik göstermeye başlıyor. Yazılım ne yapmalıdır?",
          options: [
            "Eski izi düşürüp yeni parametreler için yeni bir iz açmalı",
            "Yeni darbeleri ölçüm hatası sayıp atmalı",
            "Aynı izi korumalı, mod değişimini zamanıyla kaydetmeli ve tehdit önceliğini yükseltmeli",
            "Eski parametreler geri gelene kadar beklemeli",
          ],
          explanation: "Radar aynıdır; değişen davranışıdır. Kimliği koruyup modu geçmişi tutulan bir alan olarak kaydetmek, sistemin \"bu radar aramadan takibe geçti\" diyebilmesini sağlar; mürettebatın ihtiyaç duyduğu bilgi de budur.",
        },
      },
    },
  ],
  glossary: ["scan", "prf", "pulse-width", "emitter-identification"],
  scenarios: ["SCN-08"],
  pages: ["/analyze/library"],
  Body,
};

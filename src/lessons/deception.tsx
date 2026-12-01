"use client";
import { Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Defs, INK, KeyPoints, P, Readouts, Section, Segmented, SliderField, Stage, Try, Usage } from "@/components/lessons/kit";
import { Checkbox } from "@/components/ui/Fields";
import { Button } from "@/components/ui/primitives";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "deception";

const M = messages({
  en: {
    s1: "Misleading instead of hiding",
    s1p1: "Noise jamming blinds a radar, but the radar knows it is being jammed. **Deception jamming** is quieter: it sends the radar signals that look like real echoes and carry wrong information. The radar keeps working; it just believes the wrong thing.",
    s1p2: "The basic tool is the **digital RF memory (DRFM)**: the jammer receives the radar's pulse, digitises and stores it, then sends it back with whatever delay and alteration it wants. Because the copy is made from the radar's own pulse, it passes through the receiver and pulse compression like a real echo. Far less power is needed than for noise, because the aim is not to drown the echo but to take its place.",
    s2: "The main techniques",
    dFalse: "False targets",
    dFalseD: "Copies of the pulse with extra delay appear as targets at other ranges. The operator's attention and the tracker's capacity are spent on targets that do not exist.",
    dRgpo: "Range gate pull-off",
    dRgpoD: "A tracking radar follows its target inside a narrow **range gate**, and inside that gate it simply follows the **strongest echo**. The jammer first lays a stronger copy exactly on top of the real echo, so the gate now holds on to the copy. It then slowly increases the copy's delay, walks the gate away from the target, and goes silent. The gate is left empty and the radar has to search for the target again.",
    dVgpo: "Velocity gate pull-off",
    dVgpoD: "The same trick applied to speed instead of range. A moving target shifts the echo's frequency slightly (the **Doppler shift** from the PRI patterns lesson), and a radar that measures speed tracks it inside a **velocity gate**. The copy's frequency is shifted little by little and the velocity gate is led away from the real target.",
    dAngle: "Angle deception",
    dAngleD: "Techniques that corrupt the radar's angle measurement, so that the tracking antenna turns away from the target.",
    dOff: "Off-board means",
    dOffD: "**Chaff** is a cloud of thin conducting strips released into the air that gives a large false echo. Towed or expendable **decoys** produce or repeat an echo of their own and draw the missile away from the platform.",
    s3: "To deceive, first listen",
    s3p1: "Deception cannot be done without ES. To give the right answer at the right moment, the jammer has to know the radar's frequency, its pulse repetition interval and the mode it is in: there is no point in range gate pull-off against a radar that is only searching, because there is no gate to steal. That is why the listening lessons matter: the jammer first has to hear that the radar has moved from search to track (the modes lesson). It is also why the quality of the library and of identification decides directly whether the attack works.",
    s3p2: "A developer on the radar or track side sees deception in the data like this: tracks that move with an acceleration no real target could manage, a track that slowly drifts away from its target and then breaks, or many tracks lined up one behind another on the same bearing.",
    tryTitle: "stealing the range gate",
    tryIntro: "The strip shows the amplitude a tracking radar sees against range in one direction, as on an A-scope. A **tracker** is the part of the radar that follows one target from pulse to pulse. To ignore everything else, it looks for echoes only inside a narrow window around where it expects the target: the **gate**, shown as the square bracket. 6 g (six times the pull of gravity) stands for the hardest a real aircraft can accelerate; a faster jump is rejected as impossible. Move time forward and watch which echo the gate follows. The values are illustrative.",
    figure: "Range strip with the real echo, the false echo sent by the jammer and the tracker's range gate, with the phases of the sequence above",
    figureFalse: "Range strip with the real echo and several false targets at other ranges",
    phCover: "cover",
    phPull: "pull-off",
    phDrop: "drop",
    real: "real",
    fake: "false",
    gate: "range gate",
    empty: "empty",
    smeared: "smeared",
    axis: "range relative to the real target",
    cMode: "Technique",
    mRgpo: "Gate pull-off",
    mFalse: "False targets",
    cTime: "Time",
    play: "Play",
    cJs: "False echo relative to the real one (J/S)",
    cAcc: "Pull-off acceleration",
    accHint: "Illustrative tracker limit: 6 g",
    cCount: "Number of false targets",
    cJitter: "Radar uses jittered PRI",
    rGate: "Gate position",
    rTrue: "True range",
    rErr: "Range error",
    rState: "Tracker",
    stReal: "on the real target",
    stCover: "captured by the false echo, no error yet",
    stPull: "following the false echo",
    stReject: "false echo rejected, on the real target",
    stLost: "gate empty: target lost, searching again",
    rShown: "Targets on the display",
    rStable: "Stable false targets",
    shown: (n: number) => `1 real + ${n} false`,
    t1: "With a strong false echo (J/S +6 dB) play the sequence to the end. The gate goes after the false echo; when the jammer falls silent the gate is **empty** and the real target is outside it.",
    t2: "Lower the false echo below the real one (J/S under 0 dB) and bring time into the pull-off phase. The gate stays on the real echo: to deceive, the copy must first win on power.",
    t3: "Make the false echo strong again and raise the pull-off acceleration above 6 g. The tracker does not expect so sudden a move from a real target, so the gate lets the false echo go.",
    t4: "Switch to false targets, make at least four, then turn on jittered PRI. The false targets in front of the real echo smear out: to place them there the jammer has to guess when the next pulse will arrive.",
    where: [
      "**Self-protection suites** on combat aircraft and ships use range and velocity gate pull-off to break the lock of a tracking radar or a missile seeker.",
      "**Chaff and decoys**, especially in ship defence, offer the missile a more attractive target than the ship.",
      "On the radar side, **electronic protection (EP)** such as tracking the leading edge of the echo, jittering the PRI, changing frequency from pulse to pulse and checking track kinematics makes deception harder.",
    ],
    inSoftware: [
      "The **acceleration and speed limits** in a tracker are not only filter tuning; they are the first defence against deception. Know what they protect before loosening them.",
      "A track that drifts off its target and breaks, followed by a new track starting at the old place, looks like track fragmentation in the data. The cause may not be the tracker.",
      "Many detections on one bearing at evenly spaced ranges are, more often than not, false targets. Grouping by bearing shows it at once.",
      "On the EA side the timing of the response rests on the PRI that ES measured. If identification is wrong or late, the wrong technique is chosen; look for the fault at the start of the chain.",
    ],
    keys: [
      "Deception jamming does not silence the radar; it makes it **believe wrong information**, which is harder to notice.",
      "Range gate pull-off has three steps: cover with a stronger copy, pull the gate away, drop. It works only if the copy is stronger than the echo and its motion is believable.",
      "Deception depends on ES: without the radar's parameters the right answer cannot be given.",
    ],
  },
  tr: {
    s1: "Gizlemek yerine yanıltmak",
    s1p1: "Gürültü karıştırması radarı kör eder, ama radar karıştırıldığını bilir. **Aldatma karıştırması** daha sessiz çalışır: radara, gerçek yankıya benzeyen ama yanlış bilgi taşıyan sinyaller gönderir. Radar çalışmayı sürdürür, yalnızca yanlış şeye inanır.",
    s1p2: "Temel araç **sayısal RF bellektir (DRFM)**: karıştırıcı radarın darbesini alır, sayısallaştırıp saklar, sonra dilediği gecikmeyle ve dilediği değişiklikle geri yollar. Kopya radarın kendi darbesinden üretildiği için alıcıdan ve darbe sıkıştırmadan gerçek yankı gibi geçer. Gürültüye göre çok daha az güç yeter, çünkü amaç yankıyı bastırmak değil, yankının yerini almaktır.",
    s2: "Başlıca teknikler",
    dFalse: "Sahte hedefler",
    dFalseD: "Darbenin ek gecikmeli kopyaları başka menzillerde hedef gibi görünür. Operatörün dikkati ve iz takipçisinin kapasitesi var olmayan hedeflere harcanır.",
    dRgpo: "Menzil kapısı çalma",
    dRgpoD: "Takip radarı hedefini dar bir **menzil kapısının** içinde izler ve kapının içinde her zaman **en güçlü yankıyı** takip eder. Karıştırıcı önce gerçek yankının tam üstüne daha güçlü bir kopya bindirir; kapı artık kopyaya tutunur. Ardından kopyanın gecikmesini yavaş yavaş artırarak kapıyı hedeften uzaklaştırır ve susar. Kapı boş kalır; radar hedefi yeniden aramak zorundadır.",
    dVgpo: "Hız kapısı çalma",
    dVgpoD: "Aynı hile, menzil yerine hıza uygulanır. Hareket eden hedef yankının frekansını biraz kaydırır (PRI örüntüleri dersindeki **Doppler kayması**); hız ölçen radar hedefi bir **hız kapısının** içinde izler. Kopyanın frekansı azar azar kaydırılır ve hız kapısı gerçek hedeften uzaklaştırılır.",
    dAngle: "Açı aldatması",
    dAngleD: "Radarın açı ölçümünü bozan tekniklerdir; takip anteni hedeften başka yöne döner.",
    dOff: "Platform dışı araçlar",
    dOffD: "**Chaff**, havaya saçılan ince iletken şeritlerin oluşturduğu ve büyük bir sahte yankı veren buluttur. Çekilen ya da atılan **dekoylar** ise kendi yankısını üretir ya da gelen darbeyi yineler; füzeyi platformdan uzağa çeker.",
    s3: "Aldatmak için önce dinlemek gerekir",
    s3p1: "Aldatma, ED olmadan yapılamaz. Karıştırıcının doğru anda doğru yanıtı verebilmesi için radarın frekansını, darbe tekrarlama aralığını ve çalışma modunu bilmesi gerekir: yalnızca arama yapan bir radara menzil kapısı çalma uygulamanın anlamı yoktur, çünkü ortada çalınacak kapı yoktur. Dinleme derslerinin önemi buradadır: karıştırıcı önce radarın aramadan takibe geçtiğini duymalıdır (modlar dersi). Aynı nedenle kütüphanenin ve tanımlamanın kalitesi bu yüzden taarruzun başarısını doğrudan belirler.",
    s3p2: "Radar ya da iz tarafında çalışan bir yazılımcı aldatmayı veride şöyle görür: gerçek bir hedefin yapamayacağı ivmeyle hareket eden izler, hedefinden yavaşça uzaklaşıp sonra kopan bir iz ya da aynı kerterizde art arda dizilmiş çok sayıda iz.",
    tryTitle: "menzil kapısını çalmak",
    tryIntro: "Şerit, takip radarının tek bir yönde menzile göre gördüğü genliği gösterir; A-skop ekranındaki görüntü budur. **İz takipçisi**, radarın tek bir hedefi darbeden darbeye izleyen kısmıdır. Geri kalan her şeyi yok saymak için yankıları yalnızca hedefi beklediği yerin çevresindeki dar bir pencerede arar: köşeli çerçeveyle gösterilen **kapı**. 6 g (yerçekiminin altı katı), gerçek bir uçağın yapabileceği en sert ivmeyi temsil eder; daha ani bir sıçrama olanaksız sayılıp reddedilir. Zamanı ilerletin ve kapının hangi yankıyı izlediğine bakın. Değerler temsilidir.",
    figure: "Gerçek yankıyı, karıştırıcının gönderdiği sahte yankıyı ve iz takipçisinin menzil kapısını gösteren menzil şeridi; üstte dizinin evreleri",
    figureFalse: "Gerçek yankıyı ve başka menzillerdeki sahte hedefleri gösteren menzil şeridi",
    phCover: "örtme",
    phPull: "çekme",
    phDrop: "bırakma",
    real: "gerçek",
    fake: "sahte",
    gate: "menzil kapısı",
    empty: "boş",
    smeared: "dağılır",
    axis: "gerçek hedefe göre menzil",
    cMode: "Teknik",
    mRgpo: "Kapı çalma",
    mFalse: "Sahte hedefler",
    cTime: "Zaman",
    play: "Oynat",
    cJs: "Sahte yankının gerçeğe göre gücü (J/S)",
    cAcc: "Çekme ivmesi",
    accHint: "Temsili iz takipçisi sınırı: 6 g",
    cCount: "Sahte hedef sayısı",
    cJitter: "Radar titreşimli PRI kullanıyor",
    rGate: "Kapının konumu",
    rTrue: "Gerçek menzil",
    rErr: "Menzil hatası",
    rState: "İz takipçisi",
    stReal: "gerçek hedefte",
    stCover: "sahte yankıya kilitli, henüz hata yok",
    stPull: "sahte yankıyı izliyor",
    stReject: "sahte yankı reddedildi, gerçek hedefte",
    stLost: "kapı boş: hedef kayıp, yeniden arama",
    rShown: "Ekrandaki hedefler",
    rStable: "Kararlı sahte hedef",
    shown: (n: number) => `1 gerçek + ${n} sahte`,
    t1: "Güçlü bir sahte yankıyla (J/S +6 dB) diziyi sonuna kadar oynatın. Kapı sahte yankının peşinden gider; karıştırıcı sustuğunda kapı **boş** kalır ve gerçek hedef kapının dışındadır.",
    t2: "Sahte yankıyı gerçek yankının altına indirin (J/S 0 dB'nin altı) ve zamanı çekme evresine getirin. Kapı gerçek yankıda kalır: aldatmak için kopyanın önce güçte üstün olması gerekir.",
    t3: "Sahte yankıyı yeniden güçlendirin ve çekme ivmesini 6 g'nin üzerine çıkarın. İz takipçisi gerçek bir hedeften bu kadar ani bir hareket beklemez; kapı sahte yankıyı bırakır.",
    t4: "Sahte hedeflere geçin, en az dört sahte hedef üretin, sonra titreşimli PRI'ı açın. Gerçek yankının önündeki sahte hedefler dağılır: karıştırıcının onları oraya koyabilmesi için bir sonraki darbenin ne zaman geleceğini tahmin etmesi gerekir.",
    where: [
      "Savaş uçaklarının ve gemilerin **öz koruma sistemleri**, kilitlenmiş bir takip radarını ya da füze arayıcı başlığını hedeften koparmak için menzil ve hız kapısı çalma uygular.",
      "**Chaff ve dekoylar**, özellikle gemi savunmasında, füzeye gemiden daha çekici bir hedef sunar.",
      "Radar tarafındaki **elektronik koruma (EK)** önlemleri aldatmayı zorlaştırır: yankının ön kenarını izlemek, PRI'ı titreştirmek, frekansı darbeden darbeye değiştirmek ve izlerin kinematiğini denetlemek.",
    ],
    inSoftware: [
      "İz takipçisindeki **ivme ve hız sınırları** yalnızca filtre ayarı değildir; aldatmaya karşı ilk savunmadır. Gevşetmeden önce neyi koruduklarını bilin.",
      "Hedefinden sürüklenip kopan bir iz ve ardından eski yerde başlayan yeni iz, veride iz parçalanması gibi görünür. Neden iz takipçisi olmayabilir.",
      "Aynı kerterizde eşit aralıklı menzillerde beliren çok sayıda tespit çoğu zaman sahte hedeftir. Tespitleri kerterize göre gruplamak bunu hemen gösterir.",
      "ET tarafında yanıtın zamanlaması ED'nin ölçtüğü PRI'a dayanır. Tanımlama yanlışsa ya da gecikmişse yanlış teknik seçilir; hatayı zincirin başında arayın.",
    ],
    keys: [
      "Aldatma karıştırması radarı susturmaz, **yanlış bilgiye inandırır**; bu yüzden fark edilmesi daha zordur.",
      "Menzil kapısı çalma üç adımdır: güçlü kopyayla örtme, kapıyı çekme, bırakma. İşlemesi için kopya yankıdan güçlü, hareketi de inandırıcı olmalıdır.",
      "Aldatma ED'ye bağımlıdır: radarın parametreleri bilinmeden doğru yanıt verilemez.",
    ],
  },
});

type Mode = "rgpo" | "false";

const T_COVER = 2;
const T_PULL = 8;
const T_END = 10;
const LIMIT_G = 6;
const GATE_HALF_M = 90;
const TRUE_KM = 20;
const X_MIN = -600;
const X_MAX = 2300;
const START = { t: 0, js: 6, acc: 3, count: 2 };
/** Range offsets of the false targets in metres, in the order they are added, with their level in dB. */
const GHOSTS = [
  { x: 650, db: 1 },
  { x: 1250, db: -2 },
  { x: -380, db: 0 },
  { x: 1850, db: 2 },
  { x: 950, db: -1 },
  { x: 1550, db: -3 },
];

function wobble(i: number): number {
  const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}

/** How far the false echo has been delayed beyond the real one, in metres of range. */
function pullOffM(t: number, accG: number): number {
  const dt = Math.min(Math.max(t - T_COVER, 0), T_PULL - T_COVER);
  return 0.5 * accG * 9.81 * dt * dt;
}

const signed = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(0)}`;

function Body() {
  const m = useMessages(M);
  const [mode, setMode] = useState<Mode>("rgpo");
  const [t, setT] = useState(START.t);
  const [js, setJs] = useState(START.js);
  const [acc, setAcc] = useState(START.acc);
  const [count, setCount] = useState(START.count);
  const [jitter, setJitter] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Optional playback of the sequence; it stops by itself at the end.
  useEffect(() => {
    if (!playing) return;
    const h = setInterval(() => {
      setT((v) => {
        const next = Math.min(T_END, Math.round((v + 0.1) * 10) / 10);
        if (next >= T_END) setPlaying(false);
        return next;
      });
    }, 60);
    return () => clearInterval(h);
  }, [playing]);

  const strong = js > 0;
  const plausible = acc <= LIMIT_G;
  const captured = strong && plausible;
  const fakeOn = t < T_PULL;
  const fakeX = pullOffM(t, acc);
  const gateX = captured ? fakeX : 0;
  const state =
    captured && t >= T_PULL ? m.stLost : captured && t >= T_COVER ? m.stPull : captured ? m.stCover : strong && fakeX > GATE_HALF_M ? m.stReject : m.stReal;
  const tone = captured && t >= T_PULL ? "err" : captured && t >= T_COVER ? "warn" : undefined;

  const controls = (
    <>
      <Segmented<Mode>
        label={m.cMode}
        value={mode}
        onChange={(v) => {
          setMode(v);
          setPlaying(false);
        }}
        options={[
          { value: "rgpo", label: m.mRgpo },
          { value: "false", label: m.mFalse },
        ]}
      />
      {mode === "rgpo" ? (
        <>
          <div className="flex items-end gap-2">
            <Button
              size="sm"
              icon={Play}
              disabled={playing}
              onClick={() => {
                if (t >= T_END) setT(0);
                setPlaying(true);
              }}
            >
              {m.play}
            </Button>
            <div className="min-w-0 flex-1">
              <SliderField
                label={m.cTime}
                value={t}
                onChange={(v) => {
                  setPlaying(false);
                  setT(v);
                }}
                min={0}
                max={T_END}
                step={0.1}
                display={`${t.toFixed(1)} s`}
              />
            </div>
          </div>
          <SliderField label={m.cJs} value={js} onChange={setJs} min={-6} max={12} display={`${signed(js)} dB`} />
          <SliderField label={m.cAcc} value={acc} onChange={setAcc} min={1} max={12} display={`${acc} g`} hint={m.accHint} />
        </>
      ) : (
        <>
          <SliderField label={m.cCount} value={count} onChange={setCount} min={0} max={GHOSTS.length} display={String(count)} />
          <Checkbox checked={jitter} onChange={setJitter} label={m.cJitter} />
        </>
      )}
    </>
  );

  const ghosts = GHOSTS.slice(0, count);
  const stable = ghosts.filter((g) => !(jitter && g.x < 0)).length;

  return (
    <>
      <Section title={m.s1}>
        <P>{m.s1p1}</P>
        <P>{m.s1p2}</P>
      </Section>

      <Section title={m.s2}>
        <Defs
          items={[
            { term: m.dFalse, desc: m.dFalseD },
            { term: m.dRgpo, unit: "RGPO", desc: m.dRgpoD },
            { term: m.dVgpo, unit: "VGPO", desc: m.dVgpoD },
            { term: m.dAngle, desc: m.dAngleD },
            { term: m.dOff, desc: m.dOffD },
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
          { id: "steal", text: m.t1, met: mode === "rgpo" && captured && t >= 9.5 },
          { id: "weak", text: m.t2, met: mode === "rgpo" && js < 0 && t >= 4 && t < T_PULL },
          { id: "fast", text: m.t3, met: mode === "rgpo" && strong && !plausible && t >= 4 && t < T_PULL },
          { id: "ghosts", text: m.t4, met: mode === "false" && count >= 4 && jitter },
        ]}
      >
        <Stage height={270} label={mode === "rgpo" ? m.figure : m.figureFalse}>
          {(w) => {
            const padX = 16;
            const base = 214;
            const x = (r: number) => padX + ((r - X_MIN) / (X_MAX - X_MIN)) * (w - 2 * padX);
            const h = (db: number) => 62 + db * 5;
            const bump = (cx: number, height: number, half = 13) => `M${cx - half} ${base} C${cx - half / 3} ${base} ${cx - half / 3} ${base - height} ${cx} ${base - height} C${cx + half / 3} ${base - height} ${cx + half / 3} ${base} ${cx + half} ${base}`;
            const n = Math.floor((w - 2 * padX) / 6);
            const floor = Array.from({ length: n + 1 }, (_, i) => `${i ? "L" : "M"}${padX + i * 6} ${base - 2 - 2 * wobble(i)}`).join(" ");
            const tx = (s: number) => padX + (s / T_END) * (w - 2 * padX);
            const phases = [
              { from: 0, to: T_COVER, label: m.phCover },
              { from: T_COVER, to: T_PULL, label: m.phPull },
              { from: T_PULL, to: T_END, label: m.phDrop },
            ];
            const gx = x(gateX);
            const gw = Math.max(15, x(GATE_HALF_M) - x(0));
            const gateTop = 62;
            const gateLabelEnd = gx > w - 60;
            return (
              <>
                {mode === "rgpo" &&
                  phases.map((p) => {
                    const on = t >= p.from && (t < p.to || p.to === T_END);
                    return (
                      <g key={p.label}>
                        <rect x={tx(p.from) + 1} y={8} width={tx(p.to) - tx(p.from) - 2} height={18} fill={on ? INK.accent : "none"} fillOpacity={on ? 0.14 : 0} stroke={on ? INK.accent : INK.frame} />
                        <text x={(tx(p.from) + tx(p.to)) / 2} y={21} textAnchor="middle" fill={on ? INK.ink : INK.muted} fontWeight={on ? 600 : 400}>
                          {p.label}
                        </text>
                      </g>
                    );
                  })}
                {mode === "rgpo" && <path d={`M${tx(t) - 5} 28 h10 l-5 7 z`} fill={INK.accent} transform={`rotate(180 ${tx(t)} 31.5)`} />}

                <path d={floor} fill="none" stroke={INK.tick} />
                {[0, 500, 1000, 1500, 2000].map((r) => (
                  <g key={r}>
                    <line x1={x(r)} x2={x(r)} y1={base + 3} y2={base + 8} stroke={INK.frame} />
                    <text x={x(r)} y={base + 21} textAnchor="middle" fill={r === 0 ? INK.ink : INK.tick} fontWeight={r === 0 ? 600 : 400}>
                      {r === 0 ? m.real : `+${r} m`}
                    </text>
                  </g>
                ))}
                <text x={w - padX} y={base + 42} textAnchor="end" fill={INK.muted}>
                  {m.axis} →
                </text>

                <path d={bump(x(0), h(0))} fill="none" stroke={INK.ink} strokeWidth={2} />

                {mode === "rgpo" ? (
                  <>
                    {fakeOn && (
                      <>
                        <path d={bump(x(fakeX), h(js), 16)} fill="none" stroke={INK.accent} strokeWidth={2} strokeDasharray="5 3" />
                        <text x={x(fakeX) + 19} y={base - Math.max(18, h(js) - 14)} fill={INK.accent} fontWeight={600}>
                          {m.fake} {signed(js)} dB
                        </text>
                      </>
                    )}
                    <path d={`M${gx - gw} ${base + 2} V${gateTop} H${gx + gw} V${base + 2}`} fill="none" stroke={INK.b} strokeWidth={1.5} />
                    <text x={gateLabelEnd ? gx + gw : gx - gw} y={gateTop - 7} textAnchor={gateLabelEnd ? "end" : "start"} fill={INK.b} fontWeight={600}>
                      {m.gate}
                    </text>
                    {captured && !fakeOn && (
                      <text x={gx} y={base - 30} textAnchor="middle" fill={INK.b}>
                        {m.empty}
                      </text>
                    )}
                  </>
                ) : (
                  ghosts.map((g, i) => {
                    const smear = jitter && g.x < 0;
                    return (
                      <g key={g.x}>
                        {smear ? (
                          <path d={bump(x(g.x), 12, 34)} fill="none" stroke={INK.accent} strokeWidth={1.5} strokeDasharray="1 3" />
                        ) : (
                          <path d={bump(x(g.x), h(g.db))} fill="none" stroke={INK.accent} strokeWidth={2} strokeDasharray="5 3" />
                        )}
                        <text x={x(g.x)} y={smear ? base - 22 : base - h(g.db) - 8} textAnchor="middle" fill={INK.accent} fontWeight={600}>
                          {smear ? m.smeared : i === 0 || w > 520 ? m.fake : ""}
                        </text>
                      </g>
                    );
                  })
                )}
              </>
            );
          }}
        </Stage>
        <div className="mt-3">
          {mode === "rgpo" ? (
            <Readouts
              items={[
                { k: m.rTrue, v: `${TRUE_KM.toFixed(2)} km` },
                { k: m.rGate, v: `${(TRUE_KM + gateX / 1000).toFixed(2)} km` },
                { k: m.rErr, v: `${gateX.toFixed(0)} m`, tone: gateX > GATE_HALF_M ? "warn" : undefined },
                { k: m.rState, v: state, tone },
              ]}
            />
          ) : (
            <Readouts
              items={[
                { k: m.rShown, v: m.shown(count) },
                { k: m.rStable, v: String(stable) },
              ]}
            />
          )}
        </div>
      </Try>

      <Usage where={m.where} inSoftware={m.inSoftware} />
      <KeyPoints points={m.keys} />
    </>
  );
}

export const lesson: LessonDef = {
  id: ID,
  module: "attack",
  minutes: 8,
  title: { en: "Deception: false targets and gate stealing", tr: "Aldatma: sahte hedefler ve kapı çalma" },
  summary: {
    en: "Jamming that misleads instead of drowning out, and what it looks like in track data.",
    tr: "Bastırmak yerine yanıltan karıştırma ve bunun iz verisindeki görünümü.",
  },
  taskIds: ["steal", "weak", "fast", "ghosts"],
  quiz: [
    {
      id: "deception.q1",
      correct: 1,
      text: {
        en: {
          question: "In a tracking radar's data, the track on an aircraft drifts steadily away from the aircraft in range and is then dropped. A few seconds later a new track starts at the aircraft's real position. What is the most likely cause?",
          options: ["Noise jamming raised the noise floor", "Range gate pull-off", "The library entry for the aircraft is out of date", "The aircraft flew out of the radar's range"],
          explanation: "A track that is led away smoothly and then left with nothing is the signature of range gate pull-off: the gate followed the stronger false echo, the jammer went silent, and the radar had to reacquire the real target. Noise jamming would hide the target instead of moving it.",
        },
        tr: {
          question: "Bir takip radarının verisinde, bir uçağa ait iz menzilde uçaktan düzgün biçimde uzaklaşıyor ve sonra düşürülüyor. Birkaç saniye sonra uçağın gerçek konumunda yeni bir iz başlıyor. En olası neden hangisidir?",
          options: ["Gürültü karıştırması gürültü tabanını yükseltmiştir", "Menzil kapısı çalma uygulanmıştır", "Uçağın kütüphane kaydı güncel değildir", "Uçak radarın menzilinden çıkmıştır"],
          explanation: "Düzgünce uzaklaştırılıp sonra boşta bırakılan iz, menzil kapısı çalmanın izidir: kapı daha güçlü olan sahte yankıyı izlemiş, karıştırıcı susmuş, radar gerçek hedefi yeniden yakalamak zorunda kalmıştır. Gürültü karıştırması hedefi yerinden oynatmaz, gizlerdi.",
        },
      },
    },
    {
      id: "deception.q2",
      correct: 3,
      text: {
        en: {
          question: "Why does a radar with jittered PRI make it hard for a jammer to place a false target closer than the real one?",
          options: [
            "Jitter raises the radar's transmitted power",
            "Jitter narrows the radar's beam",
            "The jammer's memory cannot store jittered pulses",
            "The false pulse must be sent before the radar's pulse arrives, so the jammer has to predict its timing",
          ],
          explanation: "A copy sent after receiving a pulse can only arrive later than the real echo, that is, farther away. To appear closer, the jammer must transmit ahead of the next pulse, which works only if it can predict when that pulse will come. Jitter removes that predictability.",
        },
        tr: {
          question: "Titreşimli PRI kullanan bir radar, karıştırıcının gerçek hedeften daha yakına sahte hedef koymasını neden zorlaştırır?",
          options: [
            "Titreme radarın yayın gücünü artırır",
            "Titreme radarın hüzmesini daraltır",
            "Karıştırıcının belleği titreşimli darbeleri saklayamaz",
            "Sahte darbe radarın darbesi gelmeden gönderilmelidir; karıştırıcı darbenin zamanını tahmin etmek zorundadır",
          ],
          explanation: "Darbe alındıktan sonra gönderilen kopya radara ancak gerçek yankıdan sonra, yani daha uzak bir menzilde ulaşır. Daha yakında görünmek için karıştırıcının bir sonraki darbeden önce yayın yapması gerekir; bu da ancak darbenin geliş zamanı tahmin edilebiliyorsa olur. Titreşimli PRI bu öngörülebilirliği ortadan kaldırır.",
        },
      },
    },
  ],
  glossary: ["ea", "ep", "gate", "pri"],
  scenarios: ["SCN-08"],
  pages: ["/analyze/library"],
  Body,
};

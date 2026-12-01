"use client";
import { useId, useMemo, useState } from "react";
import { Defs, INK, KeyPoints, P, Plot, Readouts, Section, SliderField, Try, Usage } from "@/components/lessons/kit";
import { Checkbox } from "@/components/ui/Fields";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "deinterleave";

const M = messages({
  en: {
    s1: "The job: which records belong together",
    s1p1: "The PDW stream carries the pulses of every emitter mixed together, with no label on any row. **Deinterleaving** is the step that puts the label on: it decides which records came from the same emitter. Everything after it, measuring the PRI, naming the emitter, judging the threat, works on its output. If the sorting is wrong, everything built on it is wrong too.",
    s2: "How it is usually done",
    s2p1: "The first step is to **cluster** on the fields an emitter keeps from pulse to pulse. Angle of arrival comes first, because the radar's settings cannot change it: it is fixed by where the emitter is. It is measured from your own platform, though, so a turn shifts every angle at once (the direction-finding lesson shows how to correct for it). Frequency and pulse width follow. Measurements are noisy, so two records never agree exactly. Each field gets a **tolerance window**: records that fall inside the same window are taken to be the same emitter. How wide the AOA window must be depends on the receiver: a simple radar warning receiver needs around 10°, a precise interferometer 1° or less (the direction-finding lesson covers why).",
    s2p2: "The second step looks at **timing** inside each cluster. Two emitters in the same direction on the same frequency end up in one cluster, and only their PRIs can pull them apart. A cluster that holds one emitter gives a clean PRI pattern, which is also the check that the first step went well. To pull two emitters apart by timing, look for gaps that repeat. If one train fires every 1000 µs and another every 1300 µs, the cluster holds two regular rhythms woven together. A sorter tries a candidate interval, checks whether pulses really arrive at that spacing, and sets those aside as one emitter. What is left is the other.",
    s3: "Two ways to get it wrong",
    s3p1: "The tolerance is a compromise, and it fails in both directions.",
    fSplit: "Splitting",
    fSplitD: "Tolerance too tight. Pulses of **one** real emitter fall into several clusters, and the system reports several emitters where there is one.",
    fMerge: "Merging",
    fMergeD: "Tolerance too loose. **Two** emitters land in one cluster. The system reports one emitter with a PRI that makes no sense.",
    s3p2: "Some radars make this harder on purpose. A **frequency-agile** emitter changes its frequency from pulse to pulse, so clustering on RF breaks it into pieces. Its direction still holds.",
    tryTitle: "set the tolerance window",
    tryIntro: "Each mark is one pulse record, placed by direction (across) and frequency (up). Three emitters, A, B and C, are transmitting; the plus signs show where they really are. The sorter takes the records one by one: a record joins a group if it falls inside that group's dashed box, otherwise it starts a new group. The sliders set the size of the boxes. The readout \"PRI of the largest cluster\" is the gap between successive records in that group: clean when one emitter is inside, irregular when two are mixed. The values are illustrative.",
    figure: "Records plotted by angle of arrival and frequency, marked by the cluster the sorter put them in",
    xLabel: "AOA (°)",
    yLabel: "RF (MHz)",
    cAoa: "AOA tolerance",
    cRf: "RF tolerance",
    cAgile: "Make emitter C frequency-agile",
    rTrue: "True emitters",
    rFound: "Emitters found",
    rStatus: "Result",
    rPri: "PRI of the largest cluster",
    stSplit: "split",
    stOk: "correct",
    stMerged: "merged",
    stMixed: "split and merged",
    irregular: "irregular",
    t1: "The sorter starts with windows so tight that every emitter is split into many. Widen both tolerances until exactly **3** emitters are found and the result reads correct. The largest cluster now has a clean PRI.",
    t2: "Keep widening until A and B **merge** and the count drops below 3. Look at the PRI of the merged cluster: two regular trains mixed together give an irregular one.",
    t3: "Return to a correct result, then make C frequency-agile. The RF window that worked a moment ago now **splits** C into several emitters.",
    t4: "With C still agile, get back to exactly 3. Hint: open the RF tolerance wide and let a narrow AOA tolerance do the separating. **Direction holds when frequency does not.**",
    where: [
      "**Radar warning receivers** deinterleave continuously; a split shows up as ghost threats on the display, a merge as a threat that is missing.",
      "**ES systems** in dense coastal or naval environments spend most of their processing on this step, with tens of emitters in view.",
      "**ELINT** analysts do the same sorting by hand on recorded data, drawing the windows on AOA and RF plots themselves.",
    ],
    inSoftware: [
      "Tolerances are configuration, usually per field and often per band. They follow from the receiver's measurement accuracy, not from taste.",
      "One emitter appearing as several tracks with nearly identical parameters is the signature of splitting; an emitter with an unmatchable PRI is the signature of merging. Both arrive as bug reports.",
      "Angles wrap: 359° and 1° are 2° apart. Compare AOA with a circular difference.",
      "Sorting runs on a moving window of a stream that never ends, so clusters must be created, updated and aged out as the data flows.",
    ],
    keys: [
      "Deinterleaving groups records by the fields an emitter keeps stable, **AOA first**, then uses timing to finish the job.",
      "Tolerance too tight splits one emitter into several; too loose merges several into one.",
      "A clean PRI inside a cluster is the sign that the cluster holds exactly one emitter.",
    ],
  },
  tr: {
    s1: "İş: hangi kayıtlar birbirine ait",
    s1p1: "DTK akışı bütün yayıcıların darbelerini karışık halde taşır ve hiçbir satırda etiket yoktur. Etiketi koyan adım **ayrıştırmadır** (deinterleaving): hangi kayıtların aynı yayıcıdan geldiğine karar verir. Sonraki her şey, yani PRI ölçümü, yayıcının tanımlanması ve tehdidin değerlendirilmesi, ayrıştırmanın çıktısıyla çalışır. Ayrıştırma yanlışsa üzerine kurulan her şey de yanlış olur.",
    s2: "Genellikle nasıl yapılır",
    s2p1: "İlk adım, yayıcının darbeden darbeye koruduğu alanlara göre **kümelemektir**. Önce geliş açısına bakılır, çünkü radarın ayarları onu değiştiremez: geliş açısını yayıcının bulunduğu yer belirler. Yine de açı kendi platformunuza göre ölçülür; platform döndüğünde bütün açılar birlikte kayar (yön bulma dersi bunun nasıl düzeltildiğini gösterir). Ardından frekans ve darbe genişliği gelir. Ölçümler gürültülü olduğundan iki kayıt hiçbir zaman birebir örtüşmez. Bu yüzden her alana bir **tolerans penceresi** tanınır: aynı pencereye düşen kayıtlar aynı yayıcıya ait sayılır. AOA penceresinin ne kadar geniş olacağı alıcıya bağlıdır: basit bir radar ikaz alıcısı yaklaşık 10°, hassas bir interferometre 1° ya da daha dar bir pencere ister (nedenini yön bulma dersi anlatır).",
    s2p2: "İkinci adım her kümenin içinde **zamanlamaya** bakar. Aynı yönde ve aynı frekansta çalışan iki yayıcı tek kümeye düşer; onları yalnızca PRI değerleri ayırabilir. Tek yayıcı içeren küme temiz bir PRI deseni verir; bu aynı zamanda ilk adımın doğru çalıştığının sağlamasıdır. İki yayıcıyı zamanlamayla ayırmak için tekrarlanan aralıklara bakılır. Bir katar 1000 µs'de bir, öteki 1300 µs'de bir darbe gönderiyorsa kümede iç içe geçmiş iki düzenli ritim vardır. Ayrıştırıcı aday bir aralık dener, darbelerin gerçekten bu aralıkla gelip gelmediğine bakar ve gelenleri tek yayıcı olarak ayırır. Geriye kalan, öteki yayıcıdır.",
    s3: "İki ayrı hata biçimi",
    s3p1: "Tolerans bir uzlaşmadır ve iki yönde de hataya yol açar.",
    fSplit: "Bölünme",
    fSplitD: "Tolerans fazla dar. **Tek** bir gerçek yayıcının darbeleri birkaç kümeye dağılır; sistem bir yayıcı yerine birkaç yayıcı bildirir.",
    fMerge: "Birleşme",
    fMergeD: "Tolerans fazla geniş. **İki** yayıcı tek kümeye düşer; sistem, PRI'ı anlamsız tek bir yayıcı bildirir.",
    s3p2: "Bazı radarlar bu işi bilerek zorlaştırır. **Frekans çevik** yayıcı frekansını darbeden darbeye değiştirir; RF'ye göre kümeleme onu parçalara ayırır. Yönü ise yine yerindedir.",
    tryTitle: "tolerans penceresini ayarlayın",
    tryIntro: "Her işaret bir darbe kaydıdır; yatayda yönüne, düşeyde frekansına göre yerleşir. Ortamda A, B ve C olmak üzere üç yayıcı vardır; artı işaretleri gerçek yerlerini gösterir. Ayrıştırıcı kayıtları tek tek ele alır: kayıt, bir kümenin kesikli kutusunun içine düşüyorsa o kümeye katılır, düşmüyorsa yeni bir küme başlatır. Kaydırıcılar kutuların boyunu ayarlar. \"En büyük kümenin PRI'ı\" göstergesi o kümedeki ardışık kayıtlar arasındaki aralıktır: içinde tek yayıcı varsa temiz, iki yayıcı karışmışsa düzensiz çıkar. Değerler örnek amaçlıdır.",
    figure: "Geliş açısına ve frekansa göre yerleştirilmiş kayıtlar; her biri ayrıştırıcının koyduğu kümenin işaretiyle",
    xLabel: "AOA (°)",
    yLabel: "RF (MHz)",
    cAoa: "AOA toleransı",
    cRf: "RF toleransı",
    cAgile: "C yayıcısını frekans çevik yap",
    rTrue: "Gerçek yayıcı sayısı",
    rFound: "Bulunan yayıcı sayısı",
    rStatus: "Sonuç",
    rPri: "En büyük kümenin PRI'ı",
    stSplit: "bölündü",
    stOk: "doğru",
    stMerged: "birleşti",
    stMixed: "hem bölündü hem birleşti",
    irregular: "düzensiz",
    t1: "Ayrıştırıcı o kadar dar pencerelerle başlar ki her yayıcı pek çok parçaya bölünmüştür. Tam **3** yayıcı bulunana ve sonuç doğru çıkana kadar iki toleransı da genişletin. En büyük kümenin PRI'ı artık temizdir.",
    t2: "A ile B **birleşip** sayı 3'ün altına düşene kadar genişletmeyi sürdürün. Birleşen kümenin PRI'ına bakın: düzenli iki katar karışınca ortaya düzensiz bir katar çıkar.",
    t3: "Doğru sonuca dönün, ardından C yayıcısını frekans çevik yapın. Az önce işe yarayan RF penceresi şimdi C'yi birkaç yayıcıya **böler**.",
    t4: "C çevikken yeniden tam 3 yayıcıya ulaşın. İpucu: RF toleransını iyice açın, ayırma işini dar bir AOA toleransına bırakın. **Frekans tutmadığında yön tutar.**",
    where: [
      "**Radar ikaz alıcıları** sürekli ayrıştırma yapar; bölünme ekranda hayalet tehditler, birleşme ise eksik bir tehdit olarak görünür.",
      "Yoğun kıyı ve deniz ortamlarındaki **ED sistemleri**, aynı anda onlarca yayıcı görürken işlem gücünün çoğunu bu adıma harcar.",
      "**ELINT** analistleri aynı ayrıştırmayı kayıtlı veri üzerinde elle yapar; AOA ve RF grafiklerinde pencereleri kendileri çizer.",
    ],
    inSoftware: [
      "Toleranslar yapılandırma parametreleridir; çoğunlukla alan başına, sıkça da bant başına tanımlanır. Değerleri zevke göre değil, alıcının ölçüm doğruluğuna göre belirlenir.",
      "Tek yayıcının neredeyse aynı parametrelerle birkaç iz olarak görünmesi bölünmenin, hiçbir şeyle eşleşmeyen PRI'a sahip bir yayıcı ise birleşmenin belirtisidir. İkisi de size hata kaydı olarak gelir.",
      "Açılar başa sarar: 359° ile 1° arasında 2° vardır. AOA'yı dairesel farkla karşılaştırın.",
      "Ayrıştırma, hiç bitmeyen bir akışın kayan penceresinde çalışır; kümeler veri aktıkça oluşturulmalı, güncellenmeli ve eskiyince silinmelidir.",
    ],
    keys: [
      "Ayrıştırma kayıtları yayıcının sabit tuttuğu alanlara göre gruplar, **önce AOA'ya** bakar; işi zamanlama analiziyle tamamlar.",
      "Fazla dar tolerans tek yayıcıyı birkaç parçaya böler, fazla geniş tolerans birkaç yayıcıyı birleştirir.",
      "Kümenin içinde temiz bir PRI görmek, o kümede tam bir yayıcı bulunduğunun işaretidir.",
    ],
  },
});

const N_PER = 30;
const EMITTERS = [
  { name: "A", aoa: 55, rf: 9200, pri: 1000, t0: 100 },
  { name: "B", aoa: 75, rf: 9245, pri: 1300, t0: 450 },
  { name: "C", aoa: 125, rf: 9400, pri: 700, t0: 280 },
];
/** Frequencies emitter C hops between when it is agile. */
const HOPS = [9320, 9360, 9400, 9440, 9480];
const START = { tolAoa: 2, tolRf: 4 };
const X: [number, number] = [40, 145];
const Y: [number, number] = [9150, 9550];
const SHAPES = ["circle", "square", "triangle", "diamond"] as const;
const INKS = [INK.a, INK.b, INK.c, INK.d, INK.e];

interface Rec {
  toa: number;
  aoa: number;
  rf: number;
  e: number;
}
interface Cluster {
  aoa: number;
  rf: number;
  members: Rec[];
}

/** Repeatable pseudo-random value in [-1, 1]. */
function wobble(i: number, k: number): number {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}

function buildRecords(agile: boolean): Rec[] {
  const out: Rec[] = [];
  EMITTERS.forEach((em, e) => {
    for (let i = 0; i < N_PER; i++) {
      const s = e * 100 + i;
      const rf = agile && e === 2 ? HOPS[Math.floor(((wobble(s, 6) + 1) / 2) * HOPS.length) % HOPS.length] : em.rf;
      out.push({
        toa: em.t0 + i * em.pri,
        // Two draws averaged: most measurements near the true value, a few further out.
        aoa: em.aoa + 3.5 * (wobble(s, 1) + wobble(s, 2)) * 0.5,
        rf: rf + 12 * (wobble(s, 3) + wobble(s, 4)) * 0.5,
        e,
      });
    }
  });
  return out.sort((a, b) => a.toa - b.toa);
}

/** Greedy sorter: join the first cluster whose centre is within both tolerances, else start one. */
function sortRecords(recs: Rec[], tolAoa: number, tolRf: number): Cluster[] {
  const clusters: Cluster[] = [];
  for (const r of recs) {
    const c = clusters.find((k) => Math.abs(r.aoa - k.aoa) <= tolAoa && Math.abs(r.rf - k.rf) <= tolRf);
    if (!c) {
      clusters.push({ aoa: r.aoa, rf: r.rf, members: [r] });
      continue;
    }
    c.members.push(r);
    const n = c.members.length;
    c.aoa += (r.aoa - c.aoa) / n;
    c.rf += (r.rf - c.rf) / n;
  }
  return clusters;
}

/** The PRI of a cluster if its intervals agree, otherwise null. */
function cleanPri(c: Cluster): number | null {
  if (c.members.length < 3) return null;
  const d = c.members.slice(1).map((r, i) => r.toa - c.members[i].toa);
  const lo = Math.min(...d);
  return Math.max(...d) - lo <= 0.02 * lo ? lo : null;
}

function Mark({ shape, x, y, ink }: { shape: (typeof SHAPES)[number]; x: number; y: number; ink: string }) {
  if (shape === "circle") return <circle cx={x} cy={y} r={3.4} fill={ink} />;
  if (shape === "square") return <rect x={x - 3} y={y - 3} width={6} height={6} fill={ink} />;
  if (shape === "triangle") return <path d={`M${x} ${y - 4} L${x + 4} ${y + 3} H${x - 4} Z`} fill={ink} />;
  return <path d={`M${x} ${y - 4.2} L${x + 4.2} ${y} L${x} ${y + 4.2} L${x - 4.2} ${y} Z`} fill={ink} />;
}

function Body() {
  const m = useMessages(M);
  const clipId = useId();
  const [tolAoa, setTolAoa] = useState(START.tolAoa);
  const [tolRf, setTolRf] = useState(START.tolRf);
  const [agile, setAgile] = useState(false);

  const recs = useMemo(() => buildRecords(agile), [agile]);
  const clusters = useMemo(() => sortRecords(recs, tolAoa, tolRf), [recs, tolAoa, tolRf]);
  const found = clusters.length;
  const pure = clusters.every((c) => c.members.every((r) => r.e === c.members[0].e));
  const correct = found === EMITTERS.length && pure;
  const status = correct ? m.stOk : found > EMITTERS.length ? (pure ? m.stSplit : m.stMixed) : found < EMITTERS.length ? m.stMerged : m.stMixed;
  const largest = clusters.reduce((a, b) => (b.members.length > a.members.length ? b : a));
  const pri = cleanPri(largest);

  const controls = (
    <>
      <SliderField label={m.cAoa} value={tolAoa} onChange={setTolAoa} min={1} max={40} display={`±${tolAoa}°`} />
      <SliderField label={m.cRf} value={tolRf} onChange={setTolRf} min={2} max={300} step={2} display={`±${tolRf} MHz`} />
      <Checkbox checked={agile} onChange={setAgile} label={m.cAgile} />
    </>
  );

  return (
    <>
      <Section title={m.s1}>
        <P>{m.s1p1}</P>
      </Section>
      <Section title={m.s2}>
        <P>{m.s2p1}</P>
        <P>{m.s2p2}</P>
      </Section>
      <Section title={m.s3}>
        <P>{m.s3p1}</P>
        <Defs
          items={[
            { term: m.fSplit, desc: m.fSplitD },
            { term: m.fMerge, desc: m.fMergeD },
          ]}
        />
        <P>{m.s3p2}</P>
      </Section>

      <Try
        lessonId={ID}
        title={m.tryTitle}
        intro={m.tryIntro}
        controls={controls}
        tasks={[
          { id: "three", text: m.t1, met: !agile && correct },
          { id: "merge", text: m.t2, met: found < EMITTERS.length },
          { id: "agile-split", text: m.t3, met: agile && found > EMITTERS.length && tolAoa >= 4 },
          { id: "agile-fix", text: m.t4, met: agile && correct },
        ]}
      >
        <Plot height={320} label={m.figure} x={X} y={Y} xLabel={m.xLabel} yLabel={m.yLabel} xTicks={[40, 60, 80, 100, 120, 140]}>
          {({ sx, sy, left, top, iw, ih }) => (
            <>
              <clipPath id={clipId}>
                <rect x={left} y={top} width={iw} height={ih} />
              </clipPath>
              <g clipPath={`url(#${clipId})`}>
                {clusters.map((c, i) => (
                  <rect
                    key={i}
                    x={sx(c.aoa - tolAoa)}
                    y={sy(c.rf + tolRf)}
                    width={sx(c.aoa + tolAoa) - sx(c.aoa - tolAoa)}
                    height={sy(c.rf - tolRf) - sy(c.rf + tolRf)}
                    fill="none"
                    stroke={INKS[i % INKS.length]}
                    strokeDasharray="4 3"
                  />
                ))}
              </g>
              {clusters.map((c, i) => c.members.map((r, j) => <Mark key={`${i}-${j}`} shape={SHAPES[i % SHAPES.length]} x={sx(r.aoa)} y={sy(r.rf)} ink={INKS[i % INKS.length]} />))}
              {EMITTERS.map((em) => {
                const x = sx(em.aoa);
                const y = sy(em.rf);
                return (
                  <g key={em.name}>
                    <path d={`M${x - 7} ${y} H${x + 7} M${x} ${y - 7} V${y + 7}`} stroke={INK.ink} strokeWidth={1.5} />
                    <text x={sx(em.aoa + 6)} y={y + 4} fill={INK.ink} fontWeight={600}>
                      {em.name}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </Plot>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rTrue, v: String(EMITTERS.length) },
              { k: m.rFound, v: String(found), tone: correct ? "ok" : "err" },
              { k: m.rStatus, v: status, tone: correct ? "ok" : "err" },
              { k: m.rPri, v: pri === null ? m.irregular : `${pri.toFixed(0)} µs`, tone: pri === null ? "warn" : undefined },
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
  module: "sorting",
  minutes: 9,
  title: { en: "Deinterleaving: sorting pulses into emitters", tr: "Ayrıştırma: darbeleri yayıcılara ayırmak" },
  summary: {
    en: "Grouping records that belong together, and what goes wrong when tolerances are off.",
    tr: "Birbirine ait kayıtları gruplamak; toleranslar yanlış seçilince neler ters gider.",
  },
  taskIds: ["three", "merge", "agile-split", "agile-fix"],
  quiz: [
    {
      id: "deinterleave.q1",
      correct: 3,
      text: {
        en: {
          question: "The display shows three emitters on almost the same bearing with nearly identical frequency and PRI, although only one radar is there. What is the most likely cause?",
          options: [
            "The radar is transmitting on three antennas",
            "The clustering tolerances are too loose",
            "The library holds three entries for this radar",
            "The clustering tolerances are too tight",
          ],
          explanation: "When the window is narrower than the measurement spread, pulses of one emitter fall outside it and start new clusters. Each piece is then reported as an emitter of its own. This is splitting; loose tolerances cause the opposite, fewer emitters than there are.",
        },
        tr: {
          question: "Ekranda neredeyse aynı kerterizde, frekansı ve PRI'ı birbirine çok yakın üç yayıcı görünüyor; oysa orada tek bir radar var. En olası neden nedir?",
          options: ["Radar üç ayrı antenden yayın yapıyordur", "Kümeleme toleransları fazla geniştir", "Kütüphanede bu radar için üç kayıt vardır", "Kümeleme toleransları fazla dardır"],
          explanation: "Pencere ölçüm yayılımından darsa aynı yayıcının darbeleri pencerenin dışına düşer ve yeni kümeler başlatır. Her parça ayrı bir yayıcı olarak bildirilir. Buna bölünme denir; geniş tolerans ise tersine, olandan az yayıcı bildirilmesine yol açar.",
        },
      },
    },
    {
      id: "deinterleave.q2",
      correct: 1,
      text: {
        en: {
          question: "After the tolerances were widened, one reported emitter has an irregular PRI that matches nothing in the library. What should you suspect first?",
          options: [
            "A new radar type with a random PRI",
            "Two emitters have been merged into one cluster",
            "The receiver's TOA clock is drifting",
            "The emitter has become frequency-agile",
          ],
          explanation: "Two regular pulse trains mixed in one cluster give intervals that follow neither. The timing looks irregular and no library entry fits. A clean PRI inside a cluster is the usual check that it holds a single emitter.",
        },
        tr: {
          question: "Toleranslar genişletildikten sonra bildirilen yayıcılardan birinin PRI'ı düzensiz çıkıyor ve kütüphanedeki hiçbir kayıtla eşleşmiyor. İlk olarak neden şüphelenirsiniz?",
          options: ["Rastgele PRI kullanan yeni bir radar tipinden", "İki yayıcının tek kümede birleşmiş olmasından", "Alıcının TOA saatinin kaymasından", "Yayıcının frekans çevik hale gelmesinden"],
          explanation: "Düzenli iki darbe katarı aynı kümede karışınca aralıklar ikisine de uymaz. Zamanlama düzensiz görünür ve kütüphanede karşılığı bulunmaz. Kümenin içinde temiz bir PRI görmek, o kümede tek yayıcı bulunduğunun alışılmış sağlamasıdır.",
        },
      },
    },
  ],
  glossary: ["deinterleaving", "pdw", "aoa", "pri", "frequency-agility"],
  scenarios: ["SCN-08"],
  pages: ["/analyze/signal", "/develop/pipeline"],
  Body,
};

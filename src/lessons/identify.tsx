"use client";
import { useState } from "react";
import { Defs, INK, KeyPoints, P, Plot, Readouts, Section, SliderField, Try, Usage } from "@/components/lessons/kit";
import { Checkbox } from "@/components/ui/Fields";
import { cx } from "@/components/ui/primitives";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "identify";

const M = messages({
  en: {
    s1: "From a set of numbers to a name",
    s1p1: "After sorting, each emitter is a short list of measured parameters: the frequency range it uses, its PRI value and pattern, its pulse width, its scan. None of these says what the emitter is. **Identification** answers that by comparing the list with a **library** of known emitter types. A name matters because it tells us what the radar can do and how dangerous it is, which is the topic of the next lesson.",
    s1p2: "The library does not hold single values. A radar type can work anywhere in a band and may have several PRIs, so each type is stored as **ranges** for each parameter. A measurement matches a type if it falls inside the ranges, with some allowance for measurement error. The result is not one truth but a ranked list of candidates, each with a score. In this lesson a score is simply how many of the compared parameters (frequency, PRI, pulse width) fall inside a type's ranges. Real systems weigh them, but the idea is the same.",
    s2: "Three outcomes",
    dMatch: "Match",
    dMatchD: "One type fits all the parameters compared. The emitter is reported under that type's name.",
    dAmb: "Ambiguity",
    dAmbD: "Several types fit, because their ranges overlap. The system reports **more than one candidate**, or brings in a further parameter such as pulse width, scan or PRI pattern to break the tie.",
    dUnk: "Unknown",
    dUnkD: "No type fits. The emitter is still reported and recorded as **unknown**. That is not a failure: a signal nobody has catalogued is exactly what ELINT analysts want to see.",
    s3: "The library is mission data",
    s3p1: "The library is not part of the program. Specialists build it from collected signals, keep it up to date and load it into the system before the mission; the same software flies with different libraries in different regions.",
    s3p2: "This matters to a developer because a library fault does not look like a software fault. A range entered too narrow or too wide crashes nothing; it shows up as wrong or missing identities in the field.",
    tryTitle: "match a measurement against the library",
    tryIntro: "The boxes are the frequency and PRI ranges of five invented emitter types; the values are illustrative and belong to no real system. The cross is the emitter you have intercepted, with a small box for its measurement tolerance (drawn larger than in a real receiver). Move the measurement and read the candidate list.",
    figure: "Library types as boxes in the frequency and PRI plane, with the measured emitter marked by a cross",
    xL: "RF (GHz)",
    yL: "PRI (µs)",
    meas: "measurement",
    cRf: "Measured frequency",
    cPri: "Measured PRI",
    cPw: "Measured pulse width",
    cUsePw: "Compare pulse width as well",
    names: ["Search radar A", "Track radar B", "Navigation radar C", "Search radar D", "Surveillance radar E"],
    colRank: "Rank",
    colType: "Library type",
    colScore: "Score",
    list: "Candidate list",
    yes: "in range",
    no: "out of range",
    unused: "not compared",
    rStatus: "Status",
    rReport: "Reported as",
    stMatch: "matched",
    stAmb: "ambiguous",
    stUnk: "unknown",
    repUnknown: "Unknown emitter (recorded)",
    or: " or ",
    t1: "Move the measurement to where the boxes of **C and E overlap** (about 9.4 GHz, 1200 µs). Two types now fit equally well and the status becomes ambiguous: frequency and PRI alone cannot decide.",
    t2: "Stay in the overlap, switch on the pulse width comparison. Try a pulse width of 0.3 µs, then 0.8 µs. Each time only one candidate is left, and **the extra parameter decides which**.",
    t3: "Move the measurement to where neither the frequency nor the PRI fits any type, for example 7 GHz and 550 µs. Every score in the list is zero and the status is **unknown**; the emitter is still reported and its parameters are kept.",
    where: [
      "**Radar warning receivers** carry a small library of the threats expected in the area and must name a radar within a second or so of first hearing it.",
      "**ES systems** on ships and aircraft use a larger library to label every emitter in the tactical picture, and show the operator the other candidates when the match is not clean.",
      "**ELINT** works the other way round: its analysts study the unknowns and the poor matches, and what they learn becomes the next version of the library.",
    ],
    inSoftware: [
      "The output of identification is a list, not a value: candidates with scores. Data models, messages and displays need room for more than one candidate and for \"unknown\".",
      "The library is a versioned data file with its own format, loaded at start-up. Log which version was loaded; when an identity is disputed that is the first question asked.",
      "Matching is done with tolerances and ranges, never with equality, and the tolerance of each parameter comes from the receiver's measurement accuracy.",
      "Wrong identities with no error in the log usually point to the library or to the measurements fed in, not to the matching code. Test with emitters at the edges of the ranges and in the overlaps.",
    ],
    keys: [
      "Identification compares measured parameters with **ranges** in a library and returns ranked candidates.",
      "Overlapping types give ambiguity; a further parameter breaks the tie.",
      "\"Unknown\" is a valid, useful result, and the library is data that others produce and update.",
    ],
  },
  tr: {
    s1: "Bir dizi sayıdan bir ada",
    s1p1: "Ayrıştırmadan sonra her yayıcı, ölçülmüş parametrelerden oluşan kısa bir listedir: kullandığı frekans aralığı, PRI değeri ve deseni, darbe genişliği, taraması. Bunların hiçbiri yayıcının ne olduğunu söylemez. Bu soruyu **tanımlama** yanıtlar: liste, bilinen yayıcı türlerini içeren bir **kütüphane** ile karşılaştırılır. Ad önemlidir, çünkü radarın neler yapabildiğini ve ne kadar tehlikeli olduğunu söyler; bu da bir sonraki dersin konusudur.",
    s1p2: "Kütüphanede tek tek değerler durmaz. Bir radar türü bandın herhangi bir yerinde çalışabilir, birden fazla PRI kullanabilir; bu yüzden her tür, her parametre için bir **aralık** olarak saklanır. Ölçüm, ölçüm hatası için bırakılan küçük bir payla birlikte bu aralıkların içine düşüyorsa türle eşleşir. Sonuç tek bir gerçek değil, her biri puanlanmış adayların sıralı listesidir. Bu derste puan, karşılaştırılan parametrelerden (frekans, PRI, darbe genişliği) kaçının bir türün aralıklarına düştüğünü sayar. Gerçek sistemler parametreleri ağırlıklandırır, ama fikir aynıdır.",
    s2: "Üç sonuç",
    dMatch: "Eşleşme",
    dMatchD: "Karşılaştırılan bütün parametrelere tek bir tür uyar. Yayıcı o türün adıyla bildirilir.",
    dAmb: "Belirsizlik",
    dAmbD: "Aralıkları örtüştüğü için birden fazla tür uyar. Sistem ya **birden fazla aday** bildirir ya da eşitliği bozmak için darbe genişliği, tarama ya da PRI deseni gibi ek bir parametreye başvurur.",
    dUnk: "Bilinmeyen",
    dUnkD: "Hiçbir tür uymaz. Yayıcı yine de **bilinmeyen** olarak bildirilir ve kaydedilir. Bu bir başarısızlık değildir: kimsenin kataloglamadığı bir sinyal, ELINT analistlerinin en çok görmek istediği şeydir.",
    s3: "Kütüphane görev verisidir",
    s3p1: "Kütüphane programın parçası değildir. Uzmanlar onu toplanan sinyallerden üretir, güncel tutar ve görevden önce sisteme yükler; aynı yazılım farklı bölgelerde farklı kütüphanelerle çalışır.",
    s3p2: "Bunun yazılımcı için önemi şudur: kütüphane hatası yazılım hatasına benzemez. Fazla dar ya da fazla geniş girilmiş bir aralık hiçbir şeyi çökertmez; sahada yanlış ya da eksik kimlik olarak ortaya çıkar.",
    tryTitle: "ölçümü kütüphaneyle eşleştirin",
    tryIntro: "Kutular, uydurma beş yayıcı türünün frekans ve PRI aralıklarıdır; değerler örnek amaçlıdır ve gerçek hiçbir sisteme ait değildir. Artı işareti yakaladığınız yayıcıdır; çevresindeki küçük kutu ölçüm toleransını gösterir (gerçek bir alıcıdakinden büyük çizilmiştir). Ölçümü gezdirin ve aday listesini okuyun.",
    figure: "Frekans ve PRI düzleminde kutular olarak kütüphane türleri ve artı işaretiyle gösterilen ölçülmüş yayıcı",
    xL: "RF (GHz)",
    yL: "PRI (µs)",
    meas: "ölçüm",
    cRf: "Ölçülen frekans",
    cPri: "Ölçülen PRI",
    cPw: "Ölçülen darbe genişliği",
    cUsePw: "Darbe genişliğini de karşılaştır",
    names: ["Arama radarı A", "Takip radarı B", "Seyir radarı C", "Arama radarı D", "Gözetleme radarı E"],
    colRank: "Sıra",
    colType: "Kütüphane türü",
    colScore: "Puan",
    list: "Aday listesi",
    yes: "aralıkta",
    no: "aralık dışında",
    unused: "karşılaştırılmadı",
    rStatus: "Durum",
    rReport: "Bildirilen",
    stMatch: "eşleşti",
    stAmb: "belirsiz",
    stUnk: "bilinmeyen",
    repUnknown: "Bilinmeyen yayıcı (kaydedildi)",
    or: " ya da ",
    t1: "Ölçümü **C ile E kutularının örtüştüğü** yere götürün (yaklaşık 9,4 GHz, 1200 µs). Artık iki tür de aynı ölçüde uyar ve durum belirsiz olur: frekans ile PRI karar vermeye yetmez.",
    t2: "Örtüşen bölgede kalın, darbe genişliği karşılaştırmasını açın. Darbe genişliğini önce 0,3 µs, sonra 0,8 µs yapın. Her seferinde geriye tek aday kalır; **hangisinin kalacağını ek parametre belirler**.",
    t3: "Ölçümü, ne frekansın ne de PRI'nın herhangi bir türe uyduğu bir yere götürün, örneğin 7 GHz ve 550 µs. Listedeki bütün puanlar sıfırdır ve durum **bilinmeyen** olur; yayıcı yine de bildirilir, parametreleri saklanır.",
    where: [
      "**Radar ikaz alıcıları**, bölgede beklenen tehditleri içeren küçük bir kütüphane taşır ve bir radarı ilk duyduktan sonra bir saniye kadar bir sürede adlandırmak zorundadır.",
      "Gemilerdeki ve uçaklardaki **ED sistemleri**, taktik resimdeki her yayıcıyı etiketlemek için daha geniş bir kütüphane kullanır; eşleşme temiz değilse operatöre öteki adayları da gösterir.",
      "**ELINT** işin öbür ucundadır: analistler bilinmeyenleri ve zayıf eşleşmeleri inceler, öğrendikleri kütüphanenin bir sonraki sürümüne girer.",
    ],
    inSoftware: [
      "Tanımlamanın çıktısı tek bir değer değil, bir listedir: puanlarıyla birlikte adaylar. Veri modellerinde, mesajlarda ve ekranlarda birden fazla adaya ve \"bilinmeyen\" durumuna yer olmalıdır.",
      "Kütüphane, kendi biçimi olan, sürümlenen ve açılışta yüklenen bir veri dosyasıdır. Hangi sürümün yüklendiğini günlüğe yazın; bir kimlik tartışıldığında ilk sorulan budur.",
      "Eşleştirme eşitlikle değil, tolerans ve aralıklarla yapılır; her parametrenin toleransı alıcının ölçüm doğruluğundan gelir.",
      "Günlükte hata yokken kimlikler yanlış çıkıyorsa sorun çoğunlukla eşleştirme kodunda değil, kütüphanede ya da gelen ölçümlerdedir. Aralıkların kenarındaki ve örtüşen bölgelerdeki yayıcılarla test edin.",
    ],
    keys: [
      "Tanımlama, ölçülen parametreleri kütüphanedeki **aralıklarla** karşılaştırır ve sıralı adaylar döndürür.",
      "Örtüşen türler belirsizlik doğurur; eşitliği ek bir parametre bozar.",
      "\"Bilinmeyen\" geçerli ve değerli bir sonuçtur; kütüphane ise başkalarının üretip güncellediği veridir.",
    ],
  },
});

interface LibType {
  key: string;
  rf: [number, number];
  pri: [number, number];
  pw: [number, number];
  ink: string;
  dash?: string;
}

/** Invented library, illustrative values only: RF in MHz, PRI and PW in µs. C and E overlap in RF and PRI. */
const LIBRARY: LibType[] = [
  { key: "A", rf: [2700, 3300], pri: [2200, 3200], pw: [1.5, 4.0], ink: INK.a },
  { key: "B", rf: [9300, 10500], pri: [150, 400], pw: [0.2, 0.6], ink: INK.b, dash: "6 3" },
  { key: "C", rf: [9100, 9700], pri: [700, 1400], pw: [0.1, 0.4], ink: INK.c, dash: "2 3" },
  { key: "D", rf: [5200, 6000], pri: [1300, 2100], pw: [1.0, 2.5], ink: INK.d, dash: "9 3 2 3" },
  { key: "E", rf: [8500, 10300], pri: [1000, 1900], pw: [0.6, 1.5], ink: INK.e, dash: "4 4" },
];
const TOL = { rf: 100, pri: 50, pw: 0.05 };
const START = { rf: 3000, pri: 2700, pw: 2.5 };

const within = (v: number, [lo, hi]: [number, number], tol: number) => v >= lo - tol - 1e-9 && v <= hi + tol + 1e-9;

function Body() {
  const m = useMessages(M);
  const [rf, setRf] = useState(START.rf);
  const [pri, setPri] = useState(START.pri);
  const [pw, setPw] = useState(START.pw);
  const [usePw, setUsePw] = useState(false);

  const total = usePw ? 3 : 2;
  const rows = LIBRARY.map((t, i) => {
    const okRf = within(rf, t.rf, TOL.rf);
    const okPri = within(pri, t.pri, TOL.pri);
    const okPw = within(pw, t.pw, TOL.pw);
    const score = Number(okRf) + Number(okPri) + (usePw ? Number(okPw) : 0);
    return { t, name: m.names[i], okRf, okPri, okPw, score };
  });
  const ranked = [...rows].sort((p, q) => q.score - p.score);
  const full = rows.filter((r) => r.score === total);
  const planeHits = rows.filter((r) => r.okRf && r.okPri).length;
  const status = full.length === 1 ? "match" : full.length > 1 ? "ambiguous" : "unknown";
  const reported = status === "unknown" ? m.repUnknown : full.map((r) => r.name).join(m.or);
  const mark = (ok: boolean) => (
    <span className={ok ? "text-fg" : "text-faint"} title={ok ? m.yes : m.no}>
      {ok ? "✓" : "×"}
      <span className="sr-only">{ok ? m.yes : m.no}</span>
    </span>
  );

  const controls = (
    <>
      <SliderField label={m.cRf} value={rf} onChange={setRf} min={2000} max={11000} step={50} display={`${rf} MHz`} />
      <SliderField label={m.cPri} value={pri} onChange={setPri} min={100} max={3400} step={50} display={`${pri} µs`} />
      <SliderField label={m.cPw} value={pw} onChange={setPw} min={0.1} max={4} step={0.1} display={`${pw.toFixed(1)} µs`} />
      <Checkbox checked={usePw} onChange={setUsePw} label={m.cUsePw} />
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
            { term: m.dMatch, desc: m.dMatchD },
            { term: m.dAmb, desc: m.dAmbD },
            { term: m.dUnk, desc: m.dUnkD },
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
          { id: "overlap", text: m.t1, met: status === "ambiguous" },
          { id: "tiebreak", text: m.t2, met: usePw && planeHits >= 2 && full.length === 1 },
          { id: "unknown", text: m.t3, met: rows.every((r) => !r.okRf && !r.okPri) },
        ]}
      >
        <Plot height={290} label={m.figure} x={[2000, 11000]} y={[0, 3500]} xTicks={[2000, 4000, 6000, 8000, 10000]} yTicks={[0, 500, 1000, 1500, 2000, 2500, 3000, 3500]} formatX={(v) => String(v / 1000)} xLabel={m.xL} yLabel={m.yL}>
          {({ sx, sy, left, iw }) => {
            const anchor = sx(rf) < left + 22 ? "start" : sx(rf) > left + iw - 22 ? "end" : "middle";
            return (
              <>
                {rows.map(({ t, score }) => {
                  const hit = score === total;
                  const x0 = sx(t.rf[0]);
                  const x1 = sx(t.rf[1]);
                  const y0 = sy(t.pri[1]);
                  const y1 = sy(t.pri[0]);
                  // Letters sit outside the boxes, each on a side where no other box is in the way.
                  const lab = t.key === "B" ? { x: x1 + 5, y: (y0 + y1) / 2 + 4, a: "start" as const } : t.key === "C" ? { x: x0 - 5, y: y1 - 2, a: "end" as const } : { x: x0, y: y0 - 5, a: "start" as const };
                  return (
                    <g key={t.key}>
                      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={t.ink} fillOpacity={hit ? 0.16 : 0} stroke={t.ink} strokeWidth={hit ? 2.5 : 1.5} strokeDasharray={t.dash} />
                      <text x={lab.x} y={lab.y} textAnchor={lab.a} fill={INK.ink} fontWeight={600}>
                        {t.key}
                      </text>
                    </g>
                  );
                })}
                <rect x={sx(rf - TOL.rf)} y={sy(pri + TOL.pri)} width={sx(rf + TOL.rf) - sx(rf - TOL.rf)} height={sy(pri - TOL.pri) - sy(pri + TOL.pri)} fill="none" stroke={INK.accent} />
                <path d={`M${sx(rf) - 9} ${sy(pri)} h18 M${sx(rf)} ${sy(pri) - 9} v18`} stroke={INK.accent} strokeWidth={2} />
                <text x={sx(rf)} y={sy(pri) + (pri > 3000 ? 24 : -14)} textAnchor={anchor} fill={INK.accent} fontWeight={600}>
                  {m.meas}
                </text>
              </>
            );
          }}
        </Plot>
        <div className="mt-3">
          <Readouts
            items={[
              { k: m.rStatus, v: status === "match" ? m.stMatch : status === "ambiguous" ? m.stAmb : m.stUnk, tone: status === "match" ? "ok" : status === "ambiguous" ? "warn" : "err" },
              { k: m.rReport, v: reported },
            ]}
          />
        </div>
        <p className="mt-3 text-xs font-medium text-muted">{m.list}</p>
        <table className="mt-1 w-full max-w-[520px] border-y border-line text-sm">
          <thead>
            <tr className="text-left text-2xs text-faint">
              <th className="py-1 pr-2 font-normal">{m.colRank}</th>
              <th className="py-1 pr-2 font-normal">{m.colType}</th>
              <th className="py-1 pr-2 text-center font-normal">RF</th>
              <th className="py-1 pr-2 text-center font-normal">PRI</th>
              <th className="py-1 pr-2 text-center font-normal">PW</th>
              <th className="py-1 text-right font-normal">{m.colScore}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ranked.map((r, i) => (
              <tr key={r.t.key} className={cx(r.score === total ? "font-semibold text-fg" : r.score === 0 ? "text-faint" : "text-fg/90")}>
                <td className="py-1 pr-2 font-cond tabular">{i + 1}</td>
                <td className="py-1 pr-2">{r.name}</td>
                <td className="py-1 pr-2 text-center">{mark(r.okRf)}</td>
                <td className="py-1 pr-2 text-center">{mark(r.okPri)}</td>
                <td className="py-1 pr-2 text-center">
                  {usePw ? (
                    mark(r.okPw)
                  ) : (
                    <span className="text-faint" title={m.unused}>
                      –<span className="sr-only">{m.unused}</span>
                    </span>
                  )}
                </td>
                <td className="py-1 text-right font-cond tabular">
                  {r.score}/{total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
  title: { en: "Identification against the library", tr: "Kütüphaneyle tanımlama" },
  summary: {
    en: "Matching measured parameters to known emitter types: a clean match, ambiguity and the unknown.",
    tr: "Ölçülen parametreleri bilinen yayıcı türleriyle eşleştirmek: temiz eşleşme, belirsizlik ve bilinmeyen.",
  },
  taskIds: ["overlap", "tiebreak", "unknown"],
  quiz: [
    {
      id: "identify.q1",
      correct: 2,
      text: {
        en: {
          question: "The system reports two candidate types for one emitter. What does that tell you?",
          options: [
            "Sorting has merged two emitters into one",
            "The library file is corrupt",
            "The measured parameters fall inside the ranges of both types, and a further parameter is needed to separate them",
            "The receiver measured the frequency wrongly",
          ],
          explanation: "Library types are stored as ranges and ranges can overlap. When a measurement falls in the overlap, both types fit equally well. Reporting both is the correct behaviour; pulse width, scan or PRI pattern may later break the tie.",
        },
        tr: {
          question: "Sistem tek bir yayıcı için iki aday tür bildiriyor. Bu size ne söyler?",
          options: [
            "Ayrıştırma iki yayıcıyı tek yayıcıda birleştirmiştir",
            "Kütüphane dosyası bozuktur",
            "Ölçülen parametreler iki türün aralıklarına da girmektedir; ayırmak için ek bir parametre gerekir",
            "Alıcı frekansı yanlış ölçmüştür",
          ],
          explanation: "Kütüphanedeki türler aralık olarak saklanır ve aralıklar örtüşebilir. Ölçüm örtüşen bölgeye düştüğünde iki tür de aynı ölçüde uyar. İkisini birden bildirmek doğru davranıştır; darbe genişliği, tarama ya da PRI deseni sonradan eşitliği bozabilir.",
        },
      },
    },
    {
      id: "identify.q2",
      correct: 0,
      text: {
        en: {
          question: "In the library loaded for a mission, the PRI range of one type was entered wrongly. How does this most likely show up?",
          options: [
            "The software runs normally but reports that emitter under a wrong identity or as unknown",
            "The software crashes while loading the library",
            "The receiver measures the PRI of that emitter wrongly",
            "Sorting can no longer separate that emitter's pulses",
          ],
          explanation: "A wrong range is still a valid range, so nothing fails. The matching simply gives a different answer. That is why identification problems are investigated with the library version and the measured parameters side by side.",
        },
        tr: {
          question: "Görev için yüklenen kütüphanede bir türün PRI aralığı yanlış girilmiş. Bu büyük olasılıkla nasıl ortaya çıkar?",
          options: [
            "Yazılım normal çalışır, ama o yayıcıyı yanlış kimlikle ya da bilinmeyen olarak bildirir",
            "Yazılım kütüphaneyi yüklerken çöker",
            "Alıcı o yayıcının PRI değerini yanlış ölçer",
            "Ayrıştırma o yayıcının darbelerini artık ayıramaz",
          ],
          explanation: "Yanlış bir aralık da geçerli bir aralıktır; bu yüzden hiçbir şey hata vermez. Eşleştirme yalnızca farklı bir yanıt üretir. Tanımlama sorunları bu nedenle kütüphane sürümü ile ölçülen parametreler yan yana konarak incelenir.",
        },
      },
    },
  ],
  glossary: ["emitter-identification", "pri", "pulse-width"],
  scenarios: ["SCN-08"],
  pages: ["/analyze/library"],
  Body,
};

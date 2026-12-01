"use client";
import { useState } from "react";
import { Defs, INK, KeyPoints, P, Section, Segmented, SliderField, Stage, Try, Usage, rich } from "@/components/lessons/kit";
import { messages, useMessages } from "@/i18n";
import type { LessonDef } from "@/lib/lessons/types";

const ID = "pipeline";

type StageId = "rx" | "measure" | "deint" | "track" | "identify" | "locate" | "display";
type Fault = "none" | "loss" | "tol" | "lib";

const M = messages({
  en: {
    s1: "The same chain, through a developer's eyes",
    s1p1: "Everything you have seen up to this lesson is a stage of one data pipeline: the signal at the antenna is sampled, pulses are measured and become PDW records, the records are sorted into emitters, the emitters are tracked, identified, located and shown to the operator. Each stage takes the output of the one before as its input.",
    s1p1b: "Two words you have met before need a definition here. A **track** is the receiver's running record of one emitter: the parameters measured so far, its bearing history, its mode and its identity. It is updated every time a new pulse from that emitter arrives, so one emitter becomes one track on the screen. **Fusion** means combining the bearings or tracks of several platforms into one picture.",
    s1p1c: "Follow one burst through the chain. Forty pulses on 9.4 GHz reach the antenna. The receiver measures them and writes forty PDW records. The sorter puts them into one group. The tracker finds a 1 ms PRI and a steady bearing and updates that emitter's track. The library says \"tracking radar B\", the mode says it is tracking, and the display shows its symbol with a high threat level.",
    s1p2: "Along the pipeline two things change in opposite directions. **Data volume** falls by orders of magnitude: from a billion samples per second to hundreds of thousands of PDWs, and from there to a few track updates per second. **Meaning** rises: a sample says nothing by itself, while a single line at the end says \"there is a tracking radar of this type on this bearing\".",
    s2: "Every stage has a budget",
    s2p1: "Each stage has a unit of data, a rate and a latency budget. The early stages sit close to the hardware: the rate is very high, the work is simple and takes a fixed time, and records are packed binary. In the late stages there is little data, but the decisions are complex and need memory of the past.",
    s2p2: "End-to-end latency matters as well. In a radar warning receiver a new threat should reach the display within a second or two; in a reconnaissance system the same chain can collect data for minutes and give a more accurate answer. This is why the same algorithm is tuned differently in the two systems.",
    s3: "The fault is in one place, the symptom in another",
    s3p1: "The most instructive property of this pipeline is that a fault upstream appears as a strange symptom downstream. The receiver drops a few PDWs in a dense environment; nothing stands out in the receiver's output, but two stages later the PRI is measured at twice its true value and identification picks the wrong emitter. When debugging, the first question should be \"which stage could have produced this symptom?\"",
    s3p2: "The **Processing Pipeline** page of this app shows a simplified version of the chain, and on the **Signal Analysis** page you can look at the data at the head of the pipeline.",
    tryTitle: "from antenna to display",
    tryIntro: "Each row is one stage; the bar beside it shows how many units of data leave that stage per second, on a logarithmic scale: each step along the scale is ten times more. Select a stage to see its details underneath. The rates and latencies are illustrative orders of magnitude.",
    figure: "The seven stages of the ES chain from top to bottom, each with a bar for its output rate on a logarithmic scale",
    legendSource: "source of the fault",
    legendSymptom: "where the symptom appears",
    cStage: "Stage",
    cDensity: "Emitters in the environment",
    emitters: (n: number) => `${n} emitters`,
    cFault: "Inject a fault",
    fNone: "None",
    fLoss: "PDW loss",
    fTol: "Wrong tolerance",
    fLib: "Stale library",
    dIn: "Input",
    dOut: "Output",
    dRate: "Rate",
    dLatency: "Latency",
    dFaults: "What goes wrong",
    dNow: "With this fault",
    rxRate: "≈ 10⁹ samples/s",
    rxRateNote: "About a billion samples per second, whatever the density",
    perSecond: (v: string, unit: string) => `${v} ${unit}/s`,
    stName: [
      "Antenna and receiver",
      "Pulse measurement",
      "Deinterleaving",
      "Tracking and parameter extraction",
      "Identification and threat assessment",
      "Location and fusion",
      "Display and recording",
    ],
    stShort: [
      "Receiver",
      "Measurement",
      "Sorting",
      "Tracking",
      "Identification",
      "Location",
      "Display",
    ],
    stUnit: [
      "samples",
      "PDW",
      "groups",
      "track updates",
      "decisions",
      "positions",
      "reports",
    ],
    stInput: [
      "The RF signal arriving at the antenna",
      "Samples",
      "The PDW stream",
      "Pulse groups",
      "An emitter track and the library",
      "Bearings over time or from several platforms, with navigation data",
      "Identified, located emitter tracks",
    ],
    stOutput: [
      "Digital samples (I/Q: two numbers per instant that together give the wave's strength and phase)",
      "One fixed-size binary PDW record per pulse",
      "Pulse groups: emitter candidates",
      "Emitter tracks with PRI, scan and bearing history",
      "A list of candidates, each with a confidence, plus the scan, the mode and the threat level worked out from the track",
      "A position with an error ellipse",
      "The operator display, threat warnings and a recording for later analysis",
    ],
    stLatency: [
      "Microseconds",
      "Under 1 ms",
      "0.1 to 0.5 s, waiting for enough pulses to form a group",
      "About 1 s",
      "1 to 2 s",
      "Seconds to minutes",
      "One or two seconds end to end for a threat warning",
    ],
    stFaults: [
      "With too little sensitivity weak pulses are never seen; a strong signal that saturates the receiver takes its neighbours with it.",
      "Records are dropped in a dense environment; overlapping pulses are measured as one pulse or with the wrong width.",
      "One emitter is split in two, or two emitters are merged into one.",
      "Track identities swap; duplicate tracks form for one emitter; the track of an emitter that went silent is dropped late.",
      "The library is out of date, or several entries fit the same measurement; the result is ambiguous or wrong.",
      "If navigation data and bearings are not aligned in time the position shifts; crossing bearings of different emitters gives a ghost position.",
      "Stale information stays on the display; if the recording lacks time stamps or units, later analysis is impossible.",
    ],
    faultLine: [
      "The receiver drops PDWs under load. Nothing looks odd in its own output; the symptom appears two stages later as a **wrong PRI**.",
      "The frequency tolerance in deinterleaving is too tight. The pulses of one frequency-agile emitter fall into two groups and the picture shows **an emitter that does not exist**.",
      "The library is out of date. Every measurement is right and every rate is unchanged, yet the display shows the **wrong name**.",
    ],
    symLossTrack: "With pulses missing, the gaps between successive arrival times come out at two or three times the true PRI. The track's PRI jumps or looks staggered.",
    symLossIdentify: "With the wrong PRI no library entry matches, or the wrong one is chosen.",
    symTolTrack: "One emitter is carried as two tracks on the same bearing. Had the tolerance been too wide, two emitters would have merged into one track instead.",
    symTolDisplay: "An extra emitter symbol appears on the same bearing.",
    symLibDisplay: "A correctly measured emitter is shown as \"unknown\" or under its old name; the warning comes late or not at all.",
    t1: "Select the pulse measurement and the identification stages and compare their inputs and outputs: one handles tens of thousands of records per second, the other a handful of decisions.",
    t2: "Raise the density until the PDW rate passes 100 000 per second. Compare it with the track update rate: the gap is **a thousand times**.",
    t3: "Inject PDW loss and select the stage where the symptom first appears. The fault is in measurement, but it does not stand out there.",
    t4: "Inject the stale library fault, then open the display stage. No rate has changed: the pipeline runs flawlessly and still produces the wrong name.",
    where: [
      "**Radar warning receivers** fit the whole chain into a budget of a second or two; speed comes before accuracy.",
      "**ES and ELINT systems** run the same chain with more patience and record the raw PDWs; libraries are updated from later analysis of those recordings.",
      "When the emitter tracks of **several platforms** are combined over a data link, the last stages of the chain are shared between platforms and time alignment becomes critical.",
    ],
    inSoftware: [
      "In the early stages you have a few hundred nanoseconds per record: fixed-size structures, preallocated memory, lock-free queues. In the late stages readability and correctness come first.",
      "Put counters at the input and output of every stage: records received, processed and dropped. A receiver that does not count its dropped PDWs hands the fault down to the stages below.",
      "At the interfaces between stages, units, the time reference and identities (track number, emitter number) must be defined explicitly. Most integration faults come from here.",
      "Being able to replay recorded PDW data into any stage of the pipeline is the most valuable debugging tool you can have.",
    ],
    keys: [
      "The ES chain is a data pipeline: volume falls by orders of magnitude from stage to stage while meaning rises.",
      "Each stage has its own unit of data, rate and latency budget, and the software design changes with them.",
      "A fault upstream shows as a symptom downstream. Fix it **at its source**, not where you see it.",
    ],
  },
  tr: {
    s1: "Aynı zincir, yazılımcı gözüyle",
    s1p1: "Bu derse kadar gördüğünüz her şey tek bir veri hattının aşamalarıdır: antene ulaşan sinyal örneklenir, darbeler ölçülüp DTK kaydına dönüşür, kayıtlar yayıcılara ayrılır, yayıcılar izlenir, tanımlanır, konumlandırılır ve operatöre gösterilir. Her aşama bir öncekinin çıktısını girdi olarak alır.",
    s1p1b: "Daha önce karşılaştığınız iki kavramı burada tanımlamak gerekir. **İz**, alıcının tek bir yayıcı için tuttuğu güncel kayıttır: o ana kadar ölçülen parametreler, kerteriz geçmişi, mod ve kimlik. O yayıcıdan her yeni darbe geldiğinde güncellenir; böylece bir yayıcı ekranda bir iz olarak görünür. **Füzyon** ise birden çok platformun kerterizlerini ya da izlerini tek bir resimde birleştirmektir.",
    s1p1c: "Zincirin içinden tek bir darbe katarını izleyin. 9,4 GHz'te kırk darbe antene ulaşır. Alıcı bunları ölçer ve kırk DTK kaydı yazar. Ayrıştırıcı hepsini tek bir gruba koyar. İz takipçisi 1 ms'lik PRI ve sabit bir kerteriz bulur, o yayıcının izini günceller. Kütüphane \"B takip radarı\" der, mod bilgisi radarın takipte olduğunu gösterir ve ekranda yüksek tehdit seviyesiyle sembolü belirir.",
    s1p2: "Hat boyunca iki şey ters yönde değişir. **Veri hacmi** kat kat düşer: saniyede bir milyar örnekten yüz binlerce DTK'ya, oradan saniyede birkaç iz güncellemesine iner. **Anlam** ise yükselir: tek bir örnek hiçbir şey söylemez, hattın sonundaki tek satır ise \"şu kerterizde, şu türde bir takip radarı var\" der.",
    s2: "Her aşamanın bir bütçesi var",
    s2p1: "Her aşamanın bir veri birimi, bir hızı ve bir gecikme bütçesi vardır. Baştaki aşamalar donanıma yakındır: veri hızı çok yüksektir, işlem basittir ve sabit süre alır, kayıtlar paketlenmiş ikili yapıdadır. Sondaki aşamalarda veri azdır, ama kararlar karmaşıktır ve geçmişi hatırlamak gerekir.",
    s2p2: "Uçtan uca gecikme de önemlidir. Radar ikaz alıcısında yeni bir tehdit bir iki saniye içinde ekrana düşmelidir; bir keşif sisteminde ise aynı zincir dakikalarca veri biriktirip daha doğru sonuç verebilir. Aynı algoritmanın iki sistemde farklı ayarlanmasının nedeni budur.",
    s3: "Hata bir yerde, belirti başka yerde",
    s3p1: "Bu hattın en öğretici özelliği, yukarıdaki bir hatanın aşağıda tuhaf bir belirti olarak ortaya çıkmasıdır. Alıcı yoğun ortamda birkaç DTK düşürür; alıcının çıktısında göze batan bir şey yoktur, ama iki aşama sonra PRI gerçek değerinin iki katı ölçülür ve tanımlama yanlış yayıcıyı seçer. Hata ayıklarken ilk soru şu olmalıdır: \"Bu belirtiyi hangi aşama üretmiş olabilir?\"",
    s3p2: "Bu uygulamanın **İşleme Hattı** sayfası zincirin sadeleştirilmiş bir biçimini gösterir; **Sinyal Analizi** sayfasında ise hattın başındaki verilere bakabilirsiniz.",
    tryTitle: "antenden ekrana",
    tryIntro: "Her satır bir aşamadır; yanındaki çubuk o aşamadan saniyede kaç veri birimi çıktığını logaritmik ölçekte gösterir: ölçekteki her adım on kat demektir. Ayrıntılarını aşağıda görmek için bir aşama seçin. Hızlar ve gecikmeler temsili büyüklük mertebeleridir.",
    figure: "ED zincirinin yukarıdan aşağıya yedi aşaması; her birinin yanında çıkış hızını logaritmik ölçekte gösteren çubuk",
    legendSource: "hatanın kaynağı",
    legendSymptom: "belirtinin görüldüğü yer",
    cStage: "Aşama",
    cDensity: "Ortamdaki yayıcı sayısı",
    emitters: (n: number) => `${n} yayıcı`,
    cFault: "Hata verin",
    fNone: "Yok",
    fLoss: "DTK kaybı",
    fTol: "Yanlış tolerans",
    fLib: "Eski kütüphane",
    dIn: "Girdi",
    dOut: "Çıktı",
    dRate: "Hız",
    dLatency: "Gecikme",
    dFaults: "Sık görülen sorun",
    dNow: "Bu hatada",
    rxRate: "≈ 10⁹ örnek/s",
    rxRateNote: "Yoğunluk ne olursa olsun saniyede yaklaşık bir milyar örnek",
    perSecond: (v: string, unit: string) => `${v} ${unit}/s`,
    stName: [
      "Anten ve alıcı",
      "Darbe ölçümü",
      "Ayrıştırma",
      "İzleme ve parametre çıkarma",
      "Tanımlama ve tehdit değerlendirmesi",
      "Konumlandırma ve füzyon",
      "Gösterim ve kayıt",
    ],
    stShort: [
      "Alıcı",
      "Ölçüm",
      "Ayrıştırma",
      "İzleme",
      "Tanımlama",
      "Konum",
      "Gösterim",
    ],
    stUnit: [
      "örnek",
      "DTK",
      "grup",
      "iz güncellemesi",
      "karar",
      "konum",
      "bildirim",
    ],
    stInput: [
      "Antene ulaşan RF sinyal",
      "Örnekler",
      "DTK akışı",
      "Darbe grupları",
      "Yayıcı izi ve kütüphane",
      "Zaman içinde ya da birkaç platformdan alınan kerterizler ve seyrüsefer verisi",
      "Tanımlanmış ve konumlandırılmış yayıcı izleri",
    ],
    stOutput: [
      "Sayısal örnekler (I/Q: her an için dalganın şiddetini ve fazını birlikte veren iki sayı)",
      "Her darbe için sabit boyutlu, ikili bir DTK kaydı",
      "Darbe grupları: yayıcı adayları",
      "Yayıcı izleri: PRI, tarama ve kerteriz geçmişi",
      "Her biri güven değeri taşıyan aday listesi; ayrıca izden çıkarılan tarama, mod ve tehdit seviyesi",
      "Konum ve hata elipsi",
      "Operatör ekranı, tehdit ikazı ve sonradan analiz için kayıt",
    ],
    stLatency: [
      "Mikrosaniyeler",
      "1 ms'nin altı",
      "0,1–0,5 s; grubun oluşması için yeterli darbe beklenir",
      "Yaklaşık 1 s",
      "1–2 s",
      "Saniyelerden dakikalara",
      "Tehdit ikazı için uçtan uca bir iki saniye",
    ],
    stFaults: [
      "Duyarlılık yetmezse zayıf darbeler hiç görülmez; alıcıyı doyuran güçlü bir sinyal yanındakileri de götürür.",
      "Yoğun ortamda kayıt düşer; üst üste binen darbeler tek darbe gibi ya da yanlış genişlikle ölçülür.",
      "Tek yayıcı ikiye bölünür ya da iki yayıcı tek grupta birleşir.",
      "İz kimlikleri karışır; aynı yayıcı için yinelenen izler oluşur; susan yayıcının izi geç düşürülür.",
      "Kütüphane eskidir ya da birden çok kayıt aynı ölçüme uyar; sonuç belirsiz ya da yanlış çıkar.",
      "Seyrüsefer verisi ile kerterizler zamanda hizalı değilse konum kayar; farklı yayıcıların kerterizleri kesiştirilirse hayalet konum çıkar.",
      "Ekranda bayat bilgi kalır; kayıtta zaman damgası ya da birim eksikse sonradan analiz yapılamaz.",
    ],
    faultLine: [
      "Alıcı yük altında DTK düşürüyor. Kendi çıktısında tuhaf bir şey görünmez; belirti iki aşama sonra **yanlış PRI** olarak ortaya çıkar.",
      "Ayrıştırmadaki frekans toleransı fazla dar. Frekans çevik tek bir yayıcının darbeleri iki gruba düşer ve resimde **var olmayan bir yayıcı** belirir.",
      "Kütüphane güncel değil. Bütün ölçümler doğru, bütün hızlar aynı; yine de ekranda **yanlış ad** görünür.",
    ],
    symLossTrack: "Aradaki darbeler eksik olduğundan ardışık varış zamanlarının farkı gerçek PRI'nın iki üç katı çıkar. İzin PRI değeri sıçrar ya da kademeliymiş gibi görünür.",
    symLossIdentify: "Yanlış PRI ile kütüphanede eşleşen kayıt bulunmaz ya da yanlış kayıt seçilir.",
    symTolTrack: "Tek yayıcı aynı kerterizde iki iz olarak taşınır. Tolerans fazla geniş olsaydı tersine iki yayıcı tek izde birleşirdi.",
    symTolDisplay: "Aynı kerterizde fazladan bir yayıcı simgesi belirir.",
    symLibDisplay: "Doğru ölçülmüş bir yayıcı \"bilinmeyen\" olarak ya da eski adıyla gösterilir; ikaz gecikir ya da hiç verilmez.",
    t1: "Darbe ölçümü ve tanımlama aşamalarını seçin, girdilerini ve çıktılarını karşılaştırın: birinde saniyede on binlerce kayıt, ötekinde bir avuç karar vardır.",
    t2: "Yoğunluğu, DTK hızı saniyede 100 000'i geçene kadar artırın. İz güncelleme hızıyla karşılaştırın: aradaki fark **bin kattır**.",
    t3: "DTK kaybı hatasını verin ve belirtinin ilk görüldüğü aşamayı seçin. Hata ölçümdedir, ama orada göze batmaz.",
    t4: "Eski kütüphane hatasını verin, sonra gösterim aşamasını açın. Hiçbir hız değişmedi: veri hattı kusursuz çalışıyor, yine de yanlış ad üretiyor.",
    where: [
      "**Radar ikaz alıcıları** bütün zinciri bir iki saniyelik bütçeye sığdırır; hız doğruluktan önce gelir.",
      "**ED ve ELINT sistemleri** aynı zinciri daha sabırlı çalıştırır ve ham DTK'ları kaydeder; kütüphaneler bu kayıtların sonradan analiziyle güncellenir.",
      "**Birkaç platformun** yayıcı izleri veri bağı üzerinden birleştirildiğinde zincirin son aşamaları platformlar arasında paylaşılır ve zaman hizalaması kritik hale gelir.",
    ],
    inSoftware: [
      "Baştaki aşamalarda kayıt başına birkaç yüz nanosaniyeniz vardır: sabit boyutlu yapılar, önceden ayrılmış bellek, kilitsiz kuyruklar. Sondaki aşamalarda okunabilirlik ve doğruluk öne geçer.",
      "Her aşamanın girişine ve çıkışına sayaç koyun: gelen, işlenen ve düşürülen kayıt sayısı. Düşürdüğü DTK'yı saymayan alıcı, hatayı aşağıdaki aşamalara devreder.",
      "Aşamalar arasındaki arayüzlerde birim, zaman referansı ve kimlikler (iz numarası, yayıcı numarası) açıkça tanımlanmalıdır. Entegrasyon hatalarının çoğu buradan çıkar.",
      "Kaydedilmiş DTK verisini hattın herhangi bir aşamasına yeniden oynatabilmek, elinizdeki en değerli hata ayıklama aracıdır.",
    ],
    keys: [
      "ED zinciri bir veri hattıdır: aşamadan aşamaya hacim kat kat düşer, anlam yükselir.",
      "Her aşamanın veri birimi, hızı ve gecikme bütçesi farklıdır; yazılım tasarımı da buna göre değişir.",
      "Yukarıdaki hata aşağıda belirti verir. Hatayı gördüğünüz yerde değil, **kaynağında** düzeltin.",
    ],
  },
});

const ORDER: StageId[] = ["rx", "measure", "deint", "track", "identify", "locate", "display"];
const FAULT_SOURCE: Record<Fault, StageId | null> = { none: null, loss: "measure", tol: "deint", lib: "identify" };
const FAULT_SYMPTOMS: Record<Fault, StageId[]> = { none: [], loss: ["track", "identify"], tol: ["track", "display"], lib: ["display"] };
const FAULTS: Fault[] = ["loss", "tol", "lib"];
const START_N = 20;

/** Units leaving each stage per second for `n` emitters; illustrative orders of magnitude. */
function rate(id: StageId, n: number, fault: Fault): number {
  const split = fault === "tol" ? 1.5 : 1;
  switch (id) {
    case "rx":
      return 1e9;
    case "measure":
      return n * 1000 * (fault === "loss" ? 0.8 : 1);
    case "deint":
      return n * 5 * split;
    case "track":
      return n * split;
    case "identify":
      return n * 0.2 * split;
    case "locate":
      return n * 0.1 * split;
    case "display":
      return n * 0.05 * split;
  }
}

function fmt(v: number): string {
  if (v < 10) return v.toFixed(1);
  return Math.round(v)
    .toString()
    .replace(/\B(?=(\d{3})+$)/g, " ");
}

function Body() {
  const m = useMessages(M);
  const [sel, setSel] = useState<StageId>("rx");
  const [seen, setSeen] = useState<StageId[]>([]);
  const [n, setN] = useState(START_N);
  const [fault, setFault] = useState<Fault>("none");

  const select = (id: StageId) => {
    setSel(id);
    setSeen((s) => (s.includes(id) ? s : [...s, id]));
  };
  const ix = (id: StageId) => ORDER.indexOf(id);
  const rateText = (id: StageId) => (id === "rx" ? m.rxRate : m.perSecond(fmt(rate(id, n, fault)), m.stUnit[ix(id)]));
  const si = ix(sel);
  const symptoms: Record<string, string> = {
    loss_track: m.symLossTrack,
    loss_identify: m.symLossIdentify,
    tol_track: m.symTolTrack,
    tol_display: m.symTolDisplay,
    lib_display: m.symLibDisplay,
  };
  const symptomText = symptoms[`${fault}_${sel}`] ?? null;

  const controls = (
    <>
      <Segmented<StageId> label={m.cStage} value={sel} onChange={select} options={ORDER.map((id) => ({ value: id, label: m.stShort[ix(id)] }))} />
      <SliderField label={m.cDensity} value={n} onChange={setN} min={5} max={500} step={5} display={m.emitters(n)} />
      <Segmented<Fault>
        label={m.cFault}
        value={fault}
        onChange={setFault}
        options={[
          { value: "none", label: m.fNone },
          { value: "loss", label: m.fLoss },
          { value: "tol", label: m.fTol },
          { value: "lib", label: m.fLib },
        ]}
      />
    </>
  );

  const ROW = 42;
  const TOP = 30;

  return (
    <>
      <Section title={m.s1}>
        <P>{m.s1p1}</P>
        <P>{m.s1p1b}</P>
        <P>{m.s1p1c}</P>
        <P>{m.s1p2}</P>
      </Section>

      <Section title={m.s2}>
        <P>{m.s2p1}</P>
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
          { id: "stages", text: m.t1, met: seen.includes("measure") && seen.includes("identify") },
          { id: "density", text: m.t2, met: rate("measure", n, "none") > 100000 },
          { id: "upstream", text: m.t3, met: fault === "loss" && sel === "track" },
          { id: "stale", text: m.t4, met: fault === "lib" && sel === "display" },
        ]}
      >
        <Stage height={TOP + ORDER.length * ROW + 4} label={m.figure}>
          {(w) => {
            const padX = 14;
            const bw = Math.min(232, Math.max(132, w * 0.42));
            const bx0 = padX + bw + 14;
            const barMax = w - padX - bx0;
            const barLen = (v: number) => Math.max(3, ((Math.log10(Math.max(v, 0.1)) + 1) / 10) * barMax);
            return (
              <>
                {fault !== "none" && (
                  <>
                    <rect x={padX} y={8} width={9} height={9} fill={INK.ink} />
                    <text x={padX + 14} y={17} fill={INK.ink}>
                      {m.legendSource}
                    </text>
                    <path d={`M${w / 2} 17 l5.5 -10 l5.5 10 z`} fill={INK.accent} />
                    <text x={w / 2 + 16} y={17} fill={INK.ink}>
                      {m.legendSymptom}
                    </text>
                  </>
                )}
                {ORDER.map((id, i) => {
                  const y = TOP + i * ROW;
                  const on = id === sel;
                  const isSource = FAULT_SOURCE[fault] === id;
                  const isSymptom = FAULT_SYMPTOMS[fault].includes(id);
                  const long = bw >= 200;
                  return (
                    <g key={id} onClick={() => select(id)} className="cursor-pointer">
                      <rect x={0} y={y - 5} width={w} height={ROW} fill="transparent" />
                      <rect x={padX} y={y} width={bw} height={28} fill={on ? INK.accent : "none"} fillOpacity={on ? 0.12 : 0} stroke={on ? INK.accent : INK.ink} strokeWidth={on ? 2 : 1} />
                      <text x={padX + 9} y={y + 18} fill={INK.ink} fontWeight={on ? 700 : 500}>
                        {long ? m.stName[i] : m.stShort[i]}
                      </text>
                      {isSource && <rect x={padX + bw - 17} y={y + 9.5} width={9} height={9} fill={INK.ink} />}
                      {isSymptom && <path d={`M${padX + bw - 18} ${y + 19} l5.5 -10 l5.5 10 z`} fill={INK.accent} />}
                      {i < ORDER.length - 1 && <path d={`M${padX + 20} ${y + 28} v${ROW - 28 - 1} m-4 -5 l4 5 l4 -5`} fill="none" stroke={INK.ink} />}
                      <text x={bx0} y={y + 11} fill={INK.ink} fontWeight={on ? 700 : 400}>
                        {rateText(id)}
                      </text>
                      <rect x={bx0} y={y + 17} width={barLen(rate(id, n, fault))} height={8} fill={on ? INK.accent : INK.tick} />
                    </g>
                  );
                })}
              </>
            );
          }}
        </Stage>
        {fault !== "none" && <p className="mt-3 max-w-[72ch] text-sm leading-relaxed text-fg/90">{rich(m.faultLine[FAULTS.indexOf(fault)])}</p>}
        <p className="mt-3 text-sm font-semibold text-fg">{m.stName[si]}</p>
        <div className="mt-1">
          <Defs
            items={[
              { term: m.dIn, desc: m.stInput[si] },
              { term: m.dOut, desc: m.stOutput[si] },
              { term: m.dRate, desc: sel === "rx" ? m.rxRateNote : rateText(sel) },
              { term: m.dLatency, desc: m.stLatency[si] },
              { term: m.dFaults, desc: m.stFaults[si] },
              ...(symptomText ? [{ term: m.dNow, desc: `**${symptomText}**` }] : []),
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
  module: "software",
  minutes: 8,
  title: { en: "The ES chain as a data pipeline", tr: "Veri hattı olarak ED zinciri" },
  summary: {
    en: "From antenna to display: the unit of data, the rate and the latency at each stage, and where faults surface.",
    tr: "Antenden ekrana: her aşamanın veri birimi, hızı ve gecikmesi; hataların nerede su yüzüne çıktığı.",
  },
  taskIds: ["stages", "density", "upstream", "stale"],
  quiz: [
    {
      id: "pipeline.q1",
      correct: 1,
      text: {
        en: {
          question: "An ES system reports a well-known radar with twice its library PRI, but only when the environment is dense. Which stage do you examine first?",
          options: ["Identification: the library entry must be wrong", "Pulse measurement: PDWs are probably being dropped under load", "Location: navigation data is out of step", "Display: the screen is refreshing too slowly"],
          explanation: "If every other pulse is missing, the gap between successive arrival times is twice the true PRI. That it happens only in a dense environment points to a stage whose load grows with the pulse rate: the receiver and pulse measurement. The library is the same at every density.",
        },
        tr: {
          question: "Bir ED sistemi, iyi bilinen bir radarı kütüphanedeki PRI değerinin iki katıyla bildiriyor; ama yalnızca ortam yoğunken. İlk olarak hangi aşamayı incelersiniz?",
          options: ["Tanımlama: kütüphane kaydı yanlış olmalı", "Darbe ölçümü: büyük olasılıkla yük altında DTK düşüyor", "Konumlandırma: seyrüsefer verisi zamanda kaymış", "Gösterim: ekran yavaş yenileniyor"],
          explanation: "Darbelerin yarısı eksikse ardışık varış zamanları arasındaki fark gerçek PRI'nın iki katı olur. Sorunun yalnızca yoğun ortamda görülmesi, yükü darbe hızıyla artan bir aşamayı gösterir: alıcı ve darbe ölçümü. Kütüphane ise her yoğunlukta aynıdır.",
        },
      },
    },
    {
      id: "pipeline.q2",
      correct: 3,
      text: {
        en: {
          question: "Why are PDW records usually handled as fixed-size packed binary, while emitter tracks can be rich objects with history?",
          options: [
            "Because PDWs are classified and tracks are not",
            "Because tracks are produced by hardware and PDWs by software",
            "Because a PDW holds more fields than a track",
            "Because PDWs arrive hundreds of thousands of times per second and tracks only a few times",
          ],
          explanation: "The rate decides the design. At hundreds of thousands of records per second there are only a few hundred nanoseconds for each, so the layout must be compact and predictable. Tracks are updated about once a second, which leaves room for richer structures.",
        },
        tr: {
          question: "DTK kayıtları neden çoğunlukla sabit boyutlu, paketlenmiş ikili yapılar olarak işlenir de yayıcı izleri geçmiş taşıyan zengin nesneler olabilir?",
          options: [
            "Çünkü DTK'lar gizlidir, izler değildir",
            "Çünkü izleri donanım, DTK'ları yazılım üretir",
            "Çünkü DTK'da izden daha çok alan bulunur",
            "Çünkü DTK'lar saniyede yüz binlerce kez, izler ise yalnızca birkaç kez gelir",
          ],
          explanation: "Tasarımı hız belirler. Saniyede yüz binlerce kayıt geldiğinde her kayda yalnızca birkaç yüz nanosaniye düşer; bu yüzden yapı sıkı ve öngörülebilir olmalıdır. İzler ise saniyede bir kez kadar güncellenir, daha zengin yapılara yer kalır.",
        },
      },
    },
  ],
  glossary: ["pdw", "deinterleaving", "emitter-identification", "es"],
  scenarios: ["SCN-08"],
  pages: ["/develop/pipeline", "/analyze/signal"],
  Body,
};

/**
 * Turkish overlay for the record schema documentation (SCHEMA_DOCS). Schema names, versions,
 * field names, types and units are data contracts and stay unchanged; only the producer label
 * and the descriptions are translated.
 */
import { useMemo } from "react";
import { type Locale, useLocale } from "@/i18n";
import { SCHEMA_DOCS, type SchemaDoc, type SchemaName } from "@/lib/domain/schemas";

interface SchemaDocTr {
  producer: string;
  description: string;
  /** Field name → description. */
  fields: Record<string, string>;
}

const SCHEMA_DOCS_TR: Record<SchemaName, SchemaDocTr> = {
  Detection: {
    producer: "Ölçüm Üreteci",
    description: "Sentetik tespit modelinin ürettiği tek ölçüm. Hüzme bir hedefin, bir kargaşa hücresinin ya da gürültü kaynaklı bir yanlış alarmın üzerinden geçtiğinde oluşur.",
    fields: {
      id: "Kalıcı kimlik (DET-nnnnnn); hüzme sırasına göre verilir. Aynı tohumla her çalıştırmada aynıdır.",
      sessionId: "Kaydın ait olduğu oturum.",
      tick: "Tespitin üretildiği simülasyon adımı (100 ms).",
      t: "Simülasyon zamanı, T+ (adım × 0,1 s). Tespit zamanları adım sınırına yuvarlanır.",
      scanId: "Anten turu numarası (SCAN-nnnn); hüzme kuzeyden her geçtiğinde bir artar.",
      rangeM: "Ölçülen eğik menzil. Gürültü, hata kaynaklı kaymalar ve menzil katlanması dahildir.",
      bearingDeg: "Ölçülen kerteriz; 0° kuzeydir, saat yönünde artar.",
      radialVelocityMps: "Ölçülen radyal hız; hedef uzaklaşırken pozitiftir. Doppler belirsizliği modellenmez.",
      snrDb: "Yankının o tespitte gerçekleşen sinyal-gürültü oranı (SNR); Swerling-1 dalgalanması uygulanmıştır.",
      rangeSigmaM: "Modelin öngördüğü 1-σ menzil belirsizliği: çözünürlük / √(2·SNR) × gürültü ölçeği.",
      bearingSigmaDeg: "Modelin öngördüğü 1-σ kerteriz belirsizliği: hüzme genişliği / (1,6·√(2·SNR)) × gürültü ölçeği.",
      associatedTrackId: "Tespitin güncellediği ya da başlattığı iz.",
      association: "updated: mevcut bir izi güncelledi; initiated: yeni bir geçici iz başlattı.",
      "truth.*": "Simülasyon gerçeği (source, hedef kimlikleri, merged, rangeFolded, faultIds). Gerçek bir işleme zincirinde bu bilgi yoktur; yalnızca eğitim amaçlıdır.",
    },
  },
  TrackSnapshot: {
    producer: "İz Yöneticisi",
    description: "Bir iz kestiriminin tek adımdaki durumu. İz bir kestirimdir; takip ettiği hedeften farklı olabilir.",
    fields: {
      id: "Kalıcı kimlik (TRK-nnnn). Her iz başlatmada yeni kimlik verilir.",
      state: "tentative → confirmed ⇄ coasting → lost; tentative → dropped.",
      "x, y": "Kestirilen konum: radara göre doğu (x) ve kuzey (y) uzaklığı.",
      "vx, vy": "α-β filtresinin kestirdiği hız.",
      "rangeM, bearingDeg": "x ve y değerlerinden hesaplanır.",
      radialVelocityMps: "Kestirilen hızın görüş hattı doğrultusundaki bileşeni (ölçülmez, hesaplanır).",
      "speedMps, headingDeg": "vx ve vy değerlerinden hesaplanır.",
      kinematicClass: "3 isabetten sonra kestirilen hıza göre slow / medium / fast. Yalnızca kinematik bir etikettir, tanımlama yerine geçmez.",
      "createdTick, lastUpdateTick": "İzin başlatıldığı adım ve son ilişkilendirilen tespitin adımı.",
      "hits, misses, consecutiveMisses": "N taramada M onay kuralı ve kör takip sınırı için tutulan ilişkilendirme istatistikleri.",
      detectionCount: "Şimdiye kadar izle ilişkilendirilen tespit sayısı.",
    },
  },
  SimEvent: {
    producer: "Olay Kaydedici / operatör eylemleri",
    description: "Kaydedilen bir durum değişikliği ya da anlamlı bir eylem. Simülasyon olayları (EVT-) deterministiktir; operatör olayları (OPR-) kullanıcının yaptığı işlemleri kaydeder.",
    fields: {
      id: "EVT-nnnnnn (simülasyon) ya da OPR-nnnn (operatör).",
      "tick, t": "Olayın kaydedildiği simülasyon zamanı.",
      type: "Örneğin TRACK_CONFIRMED, ASSOCIATION_AMBIGUITY, PARAMETER_CHANGED.",
      severity: "info, notice, warning, error. Arayüzde yalnızca renkle değil, her zaman metinle de belirtilir.",
      category: "session, scenario, truth, detection, tracker, config, training, fault, operator.",
      origin: "simulation ya da operator.",
      correlationId: "İlgili olayları gruplar: iz yaşam döngüsü olaylarında iz kimliği, tarama bazlı olaylarda SCAN kimliği, parametre değişikliklerinde PCH kimliği.",
      causedBy: "Olaya yol açan ve açıkça kaydedilmiş üst olay. Arayüzde gösterilen diğer ilişkiler çıkarım olarak işaretlenir.",
      refs: "Doğrudan nesne referansları: trackIds, detectionIds, targetIds, recordIds, faultIds.",
      payload: "Olay türüne özgü yapılandırılmış veri.",
      hidden: "Enjekte edilen hata olaylarında true; bu olaylar oturum açığa çıkarılana kadar gizli kalır.",
    },
  },
  PdwRecord: {
    producer: "Pasif Alıcı",
    description: "Yayıcı taşıyan bir hedeften alınan tek darbe için sentetik, darbe tanımlayıcı kelimesi (PDW) benzeri kayıt. Değerler bir alıcıdan yakalanmamış, üretilmiştir. Alıcı her adımda 4 kez, 2'şer darbelik demet kaydeder.",
    fields: {
      id: "PDW-nnnnnnn; üretim sırasına göre verilir.",
      schemaVersion: "Her zaman pdw-syn/1.0.",
      toaS: "Varış zamanı (TOA); simülasyon zamanı cinsinden, 0,1 µs çözünürlükle.",
      rfMHz: "Ölçülen taşıyıcı frekansı (σ ≈ 0,5 MHz).",
      pwUs: "Ölçülen darbe genişliği (yaklaşık %2 gürültü).",
      paDbm: "Darbe genliği: ERP + yayıcı anten kazancı − serbest uzay kaybı. Alıcı duyarlılığının altında kalan darbeler kaydedilmez.",
      aoaDeg: "Geliş açısı (AOA); 1-σ gürültüsü ayarlanabilir.",
      modulation: "Darbe içi modülasyon işareti: none, lfm, barker13.",
      pulseIndex: "Yayıcının darbe sayacı; kademeli PRI dizisinde hangi aralığın kullanılacağını belirler.",
      "truth.*": "Yayıcı kimliği, yayıcıyı taşıyan hedef ve bakış ekseninden sapma açısı. Eğitim için simülasyon gerçeği.",
    },
  },
  ParameterChange: {
    producer: "Yapılandırma / Senaryo zaman çizelgesi",
    description: "Belirli bir adımda uygulanan yapılandırma değişikliği. Kayıtlı bir oturum yeniden üretilirken operatör değişiklikleri aynı adımda tekrar uygulanır.",
    fields: {
      id: "PCH-nnnn (operatör) ya da PCH-Snnn (senaryo zaman çizelgesi).",
      "tick, t": "Değişikliğin canlı uçta yürürlüğe girdiği adım (bir sonraki adım hesaplanmadan önce).",
      path: "RadarConfig içindeki noktalı yol; örneğin waveform.pulseWidthUs.",
      "oldValue, newValue": "Parametrenin kanonik birimindeki değerler.",
      source: "operator ya da scenario.",
    },
  },
  TargetProfile: {
    producer: "Yayıcı ve Hedef Kütüphanesi",
    description: "Senaryo hedeflerinin oluşturulduğu sentetik hedef profili.",
    fields: {
      id: "Kalıcı kütüphane kimliği (A–Z, 0–9, '-').",
      category: "fixed-wing, rotary-wing, small-uav, surface-vessel.",
      rcsM2: "Ortalama radar kesit alanı (RKA); üzerine Swerling-1 dalgalanması uygulanır.",
      speedRangeMps: "Tipik hız aralığı; Senaryo Laboratuvarı doğrulamada bu aralığı kullanır.",
      emitterId: "Hedefin taşıdığı yayıcı profili (varsa).",
    },
  },
  EmitterProfile: {
    producer: "Yayıcı ve Hedef Kütüphanesi",
    description: "PDW benzeri kayıtların üretimini belirleyen sentetik yayıcı profili. Değerler uydurmadır, yalnızca örnek amaçlıdır.",
    fields: {
      rfSetMHz: "RF kanalları. Birden fazla kanal varsa yayıcı darbeden darbeye frekans atlar.",
      priSequenceUs: "Kademeli PRI dizisi.",
      priJitter: "Oransal, rastgele PRI titreşimi (0–0,3).",
      pulseWidthUs: "Darbe genişliği.",
      modulation: "Darbe içi modülasyon: none, lfm, barker13.",
      lfmBandwidthMHz: "Frekans süpürme (chirp) bant genişliği; yalnızca LFM'de.",
      erpDbm: "Etkin yayılan güç (ERP).",
      "scanPeriodS, beamwidthDeg, sidelobeDb": "Yayıcının dairesel taramalı anten modeli.",
    },
  },
};

/** SCHEMA_DOCS with display text in the given locale (same shape and order). */
export function schemaDocs(locale: Locale): SchemaDoc[] {
  if (locale === "en") return SCHEMA_DOCS;
  return SCHEMA_DOCS.map((s) => {
    const tr = SCHEMA_DOCS_TR[s.name];
    if (!tr) return s;
    return {
      ...s,
      producer: tr.producer,
      description: tr.description,
      fields: s.fields.map((f) => ({ ...f, description: tr.fields[f.name] ?? f.description })),
    };
  });
}

export function useSchemaDocs(): SchemaDoc[] {
  const locale = useLocale();
  return useMemo(() => schemaDocs(locale), [locale]);
}

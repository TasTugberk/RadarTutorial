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
    description: "Hüzme bir hedefi, bir kargaşa hücresini ya da bir gürültü yanlış alarmını taradığında sentetik tespit modelinin ürettiği tek bir ölçüm.",
    fields: {
      id: "Kararlı kimlik DET-nnnnnn; hüzme sırasıyla atanır. Her tohum için deterministiktir.",
      sessionId: "Kaydın ait olduğu oturum.",
      tick: "Hüzmenin tespiti ürettiği simülasyon adımı (100 ms).",
      t: "Simülasyon zamanı T+ (adım × 0.1 s). Tespit zamanları adıma yuvarlanır.",
      scanId: "Anten turu SCAN-nnnn; hüzme kuzeyi geçtiğinde artar.",
      rangeM: "Ölçülen eğik menzil; gürültü, hata kaymaları ve menzil katlanması dahil.",
      bearingDeg: "Ölçülen kerteriz; 0° = kuzey, saat yönünde.",
      radialVelocityMps: "Ölçülen radyal hız; pozitif = uzaklaşan. Doppler belirsizliği modellenmez.",
      snrDb: "Yankının gerçekleşen sinyal-gürültü oranı (Swerling-1 dalgalanması).",
      rangeSigmaM: "Modelin 1-σ menzil belirsizliği: çözünürlük / √(2·SNR) × gürültü ölçeği.",
      bearingSigmaDeg: "Modelin 1-σ kerteriz belirsizliği: hüzme genişliği / (1.6·√(2·SNR)) × gürültü ölçeği.",
      associatedTrackId: "Bu tespitin güncellediği ya da başlattığı iz.",
      association: "updated = mevcut bir izi sürdürdü; initiated = yeni bir geçici iz başlattı.",
      "truth.*": "Simülasyon gerçeği (source, target ID'leri, merged, rangeFolded, faultIds). Gerçek bir işleme zincirinde bulunmaz; yalnızca eğitim içindir.",
    },
  },
  TrackSnapshot: {
    producer: "İz Yöneticisi",
    description: "Bir iz kestiriminin tek bir adımdaki durumu. İzler kestirimdir ve takip ettikleri hedeflerden farklı olabilir.",
    fields: {
      id: "Kararlı kimlik TRK-nnnn. Her başlatmada yeni bir kimlik verilir.",
      state: "tentative → confirmed ⇄ coasting → lost; tentative → dropped.",
      "x, y": "Kestirilen konum; radarın doğusu/kuzeyi.",
      "vx, vy": "α-β filtresinden kestirilen hız.",
      "rangeM, bearingDeg": "x, y'den türetilir.",
      radialVelocityMps: "Kestirilen hızın görüş hattı üzerindeki izdüşümü (türetilir, ölçülmez).",
      "speedMps, headingDeg": "vx, vy'den türetilir.",
      kinematicClass: "3 isabetten sonra kestirilen hıza göre slow / medium / fast. Kinematik bir etikettir, tanımlama değildir.",
      "createdTick, lastUpdateTick": "Başlatma adımı ve son ilişkilendirilen tespitin adımı.",
      "hits, misses, consecutiveMisses": "N'de M onayı ve kör takip sınırı için kullanılan ilişkilendirme istatistikleri.",
      detectionCount: "Şu ana kadar izle ilişkilendirilen tespit sayısı.",
    },
  },
  SimEvent: {
    producer: "Olay Kaydedici / operatör eylemleri",
    description: "Kaydedilmiş bir durum değişikliği ya da anlamlı bir eylem. Simülasyon olayları (EVT-) deterministiktir; operatör olayları (OPR-) kullanıcı eylemlerini kaydeder.",
    fields: {
      id: "EVT-nnnnnn (simülasyon) ya da OPR-nnnn (operatör).",
      "tick, t": "Olayın kaydedildiği simülasyon zamanı.",
      type: "Örn. TRACK_CONFIRMED, ASSOCIATION_AMBIGUITY, PARAMETER_CHANGED.",
      severity: "info, notice, warning, error. Yalnızca renkle değil, her zaman metinle de gösterilir.",
      category: "session, scenario, truth, detection, tracker, config, training, fault, operator.",
      origin: "simulation ya da operator.",
      correlationId: "Olayları gruplar: yaşam döngüsü olayları için iz kimliği, tarama başına olaylar için SCAN kimliği, parametre değişiklikleri için PCH kimliği.",
      causedBy: "Açıkça kaydedilmiş nedensel üst olay. Arayüzde gösterilen diğer ilişkiler çıkarım olarak etiketlenir.",
      refs: "Açık nesne referansları: trackIds, detectionIds, targetIds, recordIds, faultIds.",
      payload: "Türe özgü yapılandırılmış veri.",
      hidden: "Enjekte edilen hata olayları için true; oturum açığa çıkarılana kadar gizli kalır.",
    },
  },
  PdwRecord: {
    producer: "Pasif Alıcı",
    description: "Yayıcı taşıyan bir hedeften alınan tek bir darbe için sentetik, darbe tanımlayıcı sözcük (PDW) tarzı kayıt. Değerler üretilmiştir, yakalanmamıştır. Alıcı her adımda 4 kez 2 darbelik demetler kaydeder.",
    fields: {
      id: "PDW-nnnnnnn, üretim sırasıyla.",
      schemaVersion: "Her zaman pdw-syn/1.0.",
      toaS: "Varış zamanı (simülasyon zamanı, 0.1 µs çözünürlük).",
      rfMHz: "Ölçülen taşıyıcı frekansı (σ ≈ 0.5 MHz).",
      pwUs: "Ölçülen darbe genişliği (≈%2 gürültü).",
      paDbm: "Darbe genliği: ERP + yayıcı anten kazancı − serbest uzay kaybı. Alıcı duyarlılığının altındaki darbeler kaydedilmez.",
      aoaDeg: "Ayarlanabilir 1-σ gürültülü varış açısı.",
      modulation: "Darbe içi modülasyon işareti: none, lfm, barker13.",
      pulseIndex: "Yayıcının darbe sayacı; PRI kaydırma konumunu belirler.",
      "truth.*": "Yayıcı kimliği, taşıyan hedef ve eksen dışı açı. Eğitim için simülasyon gerçeği.",
    },
  },
  ParameterChange: {
    producer: "Yapılandırma / Senaryo zaman çizelgesi",
    description: "Bir adımda uygulanan yapılandırma değişikliği. Kayıtlı bir oturum yeniden üretildiğinde operatör değişiklikleri aynı adımda yeniden uygulanır.",
    fields: {
      id: "PCH-nnnn (operatör) ya da PCH-Snnn (senaryo zaman çizelgesi).",
      "tick, t": "Değişikliğin etkinleştiği uç adım (sonraki adımdan önce).",
      path: "RadarConfig içinde noktalı yol, örn. waveform.pulseWidthUs.",
      "oldValue, newValue": "Parametrenin kanonik birimindeki değerler.",
      source: "operator ya da scenario.",
    },
  },
  TargetProfile: {
    producer: "Yayıcı ve Hedef Kütüphanesi",
    description: "Senaryo hedeflerini oluşturmak için kullanılan sentetik hedef profili.",
    fields: {
      id: "Kararlı kütüphane kimliği (A–Z, 0–9, '-').",
      category: "fixed-wing, rotary-wing, small-uav, surface-vessel.",
      rcsM2: "Ortalama radar kesit alanı (RKA). Swerling-1 dalgalanması uygulanır.",
      speedRangeMps: "Tipik hız zarfı; Senaryo Laboratuvarı doğrulamada kullanır.",
      emitterId: "Varsa hedefin taşıdığı yayıcı profili.",
    },
  },
  EmitterProfile: {
    producer: "Yayıcı ve Hedef Kütüphanesi",
    description: "PDW tarzı kayıt üretimini yönlendiren sentetik yayıcı profili. Değerler uydurmadır ve yalnızca örnek amaçlıdır.",
    fields: {
      rfSetMHz: "RF kanalları. Birden fazlası darbeden darbeye atlama demektir.",
      priSequenceUs: "PRI kaydırma dizisi.",
      priJitter: "Oransal rastgele PRI titreşimi (0–0.3).",
      pulseWidthUs: "Darbe genişliği.",
      modulation: "Darbe içi modülasyon: none, lfm, barker13.",
      lfmBandwidthMHz: "Cıvıltı bant genişliği (yalnızca LFM).",
      erpDbm: "Etkin yayılan güç.",
      "scanPeriodS, beamwidthDeg, sidelobeDb": "Yayıcının dairesel tarama anten modeli.",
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

/**
 * Display text for events. Stored events keep their English `message` (it is part of the
 * record and of exports); for Turkish the text is rebuilt from type, refs and payload.
 */
import type { Scenario, SimEvent } from "@/lib/domain/types";
import { type Locale, useLocale } from "@/i18n";
import { localizeScenario } from "./scenarios";

const n1 = (v: unknown) => (typeof v === "number" ? v.toFixed(1) : String(v ?? "?"));
const km = (m: unknown) => (typeof m === "number" ? (m / 1000).toFixed(1) : "?");
const list = (ids: string[] | undefined) => (ids ?? []).join(", ");

function trMessage(e: SimEvent, scenario?: Scenario): string {
  const p = e.payload as Record<string, unknown>;
  const trk = e.refs.trackIds?.[0] ?? "";
  const det = e.refs.detectionIds?.[0] ?? "";
  const emt = e.refs.emitterTrackIds?.[0] ?? "";
  const jam = e.refs.jammerIds?.[0] ?? "";
  const scn = scenario ? localizeScenario(scenario, "tr") : undefined;
  const timelineNote = (id: unknown) => scn?.timeline.find((t) => t.id === id)?.note;
  switch (e.type) {
    case "SCENARIO_STARTED":
      return `Senaryo ${p.scenarioId} ${p.seed} tohumuyla başladı.`;
    case "SCENARIO_COMPLETED":
      return `Senaryo yapılandırılmış süresine ulaştı: ${p.detections} tespit, ${p.tracksCreated} iz, ${p.pdwRecords} PDW kaydı.`;
    case "SCENARIO_NOTE":
      if (e.origin === "operator") return "Operatör enjekte edilen hataları ve gizli olayları açığa çıkardı.";
      return timelineNote(p.timelineEntryId) ?? e.message;
    case "CLUTTER_PATCH_CHANGED":
      return timelineNote(p.timelineEntryId) ?? `Kargaşa bölgesi ${p.patchId} ${p.active ? "etkinleşti" : "devre dışı kaldı"}.`;
    case "TARGET_ENTERED":
      return `${list(e.refs.targetIds)} senaryoya girdi (gerçek).`;
    case "TARGET_EXITED":
      return `${list(e.refs.targetIds)} senaryodan çıktı (gerçek).`;
    case "TRACK_INITIATED":
      return `${trk}, ilişkilendirilmemiş ${det} tespitinden geçici iz olarak başlatıldı.`;
    case "TRACK_CONFIRMED":
      return `${trk}, ${(p.window as unknown[] | undefined)?.length ?? "?"} fırsatta ${p.hits} isabetle onaylandı (N'de M kuralı).`;
    case "TRACK_COASTING":
      return `${trk} beklenen bir güncellemeyi kaçırdı ve kestirilen konumuyla kör takipte.`;
    case "TRACK_RECOVERED":
      return `${trk}, kaçırılan güncellemelerden sonra ${det} ile yeniden ilişkilendirildi.`;
    case "TRACK_LOST":
      return `${trk}, art arda ${p.consecutiveMisses} güncelleme kaçırıldıktan sonra kayboldu.`;
    case "TRACK_DROPPED":
      return `${trk} düşürüldü: ${p.hits} isabet, onay için gereken sayıya artık ulaşamaz.`;
    case "ASSOCIATION_AMBIGUITY":
      return `${det} tespiti ${(e.refs.trackIds ?? []).join(" ve ")} izlerinin kapıları içinde; en yakın komşu ataması karar veriyor.`;
    case "UNRESOLVED_TARGETS":
      return `${list(e.refs.targetIds)} hedefleri tek bir çözünürlük hücresi (${Math.round(Number(p.rangeResolutionM))} m) içinde ve tek bir birleşik tespit üretti.`;
    case "RANGE_FOLDED":
      return `${list(e.refs.targetIds)} yankısı ${km(p.trueRangeM)} km'de; belirsizliksiz menzil ${km(p.unambiguousRangeM)} km'yi aşıyor ve ${km(p.apparentRangeM)} km'de görünüyor.`;
    case "DETECTION_CAP_REACHED":
      return "Bu adımda tespit çıktısı sınırlandı; bazı yanlış tespitler atıldı.";
    case "PARAMETER_CHANGED":
      return p.source === "operator"
        ? `Operatör ${p.path} parametresini ${String(p.oldValue)} değerinden ${String(p.newValue)} değerine değiştirdi.`
        : `Senaryo zaman çizelgesi ${p.path} parametresini ${String(p.oldValue)} → ${String(p.newValue)} olarak ayarladı.`;
    case "FAULT_ACTIVE": {
      const desc = scn?.faults.find((f) => f.id === p.id)?.description ?? String(p.description ?? "");
      return `Enjekte edilen hata ${p.id} (${p.kind}) etkinleşti: ${desc}`;
    }
    case "SESSION_PAUSED":
      return `Operatör T+${n1(e.t)} s anında duraklattı.`;
    case "SESSION_RESUMED":
      return `Operatör oynatmayı ${p.speed}× hızında sürdürdü.`;
    case "OBJECTIVE_COMPLETED": {
      const text = scn?.objectives.find((o) => o.id === p.objectiveId)?.text ?? "Senaryoyu sonuna kadar çalıştır.";
      return `Görev tamamlandı: ${text}`;
    }
    case "ANOMALY_FLAGGED":
      return `Operatör şüpheli bir anomali işaretledi${p.objectId ? ` (${p.objectId})` : ""}, T+${n1(e.t)} s: ${p.note || "(not yok)"}`;
    case "JAMMING_STARTED":
      return `${jam}, ${list(e.refs.targetIds)} üzerinde gürültü karıştırmasına başladı (gerçek).`;
    case "JAMMING_STOPPED":
      return `${jam} karıştırmayı durdurdu (gerçek).`;
    case "JAM_STROBE":
      return `${n1(p.bearingDeg)}° kerterizinde gürültü karıştırma strobu (ana hüzmede J/N ${n1(p.jnrDb)} dB). Radar karıştırıcının kerterizini ölçer, menzilini ölçemez.`;
    case "BURN_THROUGH":
      return `${list(e.refs.targetIds)} yankısı ${km(p.rangeM)} km'de, ${jam} karıştırmasına rağmen tespit edildi (burn-through).`;
    case "EMITTER_DETECTED":
      return `${emt}, ${p.pulses} darbeden oluşturuldu: AOA ${n1(p.aoaDeg)}°, PW ${Number(p.pwUs).toFixed(2)} µs.`;
    case "EMITTER_IDENTIFIED":
      return `${emt}, ${p.identity} olarak tanımlandı (puan ${Number(p.score).toFixed(2)})${p.previous ? `; önceki sonuç: ${p.previous === "unknown" ? "bilinmiyor" : p.previous}` : ""}.`;
    case "EMITTER_UNKNOWN": {
      const best = (p.bestCandidate as { score?: number } | null)?.score ?? 0;
      return `${emt} hiçbir ED kütüphane kaydıyla yeterince eşleşmiyor (en iyi puan ${best.toFixed(2)}); bilinmiyor olarak raporlandı.`;
    }
    case "EMITTER_LOST":
      return `${emt} kayboldu: uzun süre darbe alınmadı.`;
    default:
      return e.message;
  }
}

/** Event message in the given locale. English returns the stored message unchanged. */
export function eventMessage(e: SimEvent, locale: Locale, scenario?: Scenario): string {
  return locale === "tr" ? trMessage(e, scenario) : e.message;
}

/** Hook form: binds the current locale. Pass the session scenario for timeline notes and objectives. */
export function useEventMessage(scenario?: Scenario): (e: SimEvent) => string {
  const locale = useLocale();
  return (e) => eventMessage(e, locale, scenario);
}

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
      return `${p.scenarioId}${scn ? ` (${scn.name})` : ""} senaryosu ${p.seed} tohumuyla başlatıldı.`;
    case "SCENARIO_COMPLETED":
      return `Senaryo tanımlı süresinin sonuna geldi. Toplam ${p.detections} tespit, ${p.tracksCreated} iz ve ${p.pdwRecords} DTK kaydı üretildi.`;
    case "SCENARIO_NOTE":
      if (e.origin === "operator") return "Operatör, enjekte edilen hataları ve gizli olayları görünür hâle getirdi.";
      return timelineNote(p.timelineEntryId) ?? e.message;
    case "CLUTTER_PATCH_CHANGED":
      return timelineNote(p.timelineEntryId) ?? `${p.patchId} kargaşa bölgesi ${p.active ? "etkinleşti" : "devreden çıktı"}.`;
    case "TARGET_ENTERED":
      return `${list(e.refs.targetIds)} senaryoya girdi (gerçek durum).`;
    case "TARGET_EXITED":
      return `${list(e.refs.targetIds)} senaryodan çıktı (gerçek durum).`;
    case "TRACK_INITIATED":
      return `İlişkilendirilmemiş ${det} tespitinden ${trk} geçici izi başlatıldı.`;
    case "TRACK_CONFIRMED":
      return `${trk} onaylandı: ${(p.window as unknown[] | undefined)?.length ?? "?"} taramada ${p.hits} isabet (N taramada M kuralı).`;
    case "TRACK_COASTING":
      return `${trk} beklenen güncellemeyi alamadı; kestirilen konumuyla kör takipte.`;
    case "TRACK_RECOVERED":
      return `${trk}, kaçırılan güncellemelerin ardından ${det} tespitiyle yeniden ilişkilendirildi.`;
    case "TRACK_LOST":
      return `${trk} art arda ${p.consecutiveMisses} güncelleme kaçırınca kayıp durumuna düştü.`;
    case "TRACK_DROPPED":
      return `${trk} düşürüldü: ${p.hits} isabetle, onay için gereken isabet sayısına pencere içinde artık ulaşamaz.`;
    case "ASSOCIATION_AMBIGUITY":
      return `${det} tespiti birden fazla ilişkilendirme kapısına düşüyor (${(e.refs.trackIds ?? []).join(" ve ")}); hangi ize atanacağına en yakın komşu kuralı karar veriyor.`;
    case "UNRESOLVED_TARGETS":
      return `${list(e.refs.targetIds)} hedefleri tek bir çözünürlük hücresine düştü (menzil çözünürlüğü ${Math.round(Number(p.rangeResolutionM))} m); ortaya tek bir birleşik tespit çıktı.`;
    case "RANGE_FOLDED":
      return `${list(e.refs.targetIds)} yankısı gerçekte ${km(p.trueRangeM)} km'de. Belirsizliksiz menzil ${km(p.unambiguousRangeM)} km olduğundan yankı ${km(p.apparentRangeM)} km'de görünüyor.`;
    case "DETECTION_CAP_REACHED":
      return `Bu adımda tespit çıktısı sınırlandı (adım başına en fazla ${p.maxPerTick}, kargaşa bölgesi başına en fazla ${p.maxClutterPerPatchTick}); bazı yanlış tespitler atıldı.`;
    case "PARAMETER_CHANGED": {
      if (p.source === "operator") return `Operatör ${p.path} parametresini değiştirdi: ${String(p.oldValue)} → ${String(p.newValue)}.`;
      const note = timelineNote(p.timelineEntryId);
      return `Senaryo zaman çizelgesi ${p.path} parametresini değiştirdi: ${String(p.oldValue)} → ${String(p.newValue)}.${note ? ` ${note}` : ""}`;
    }
    case "FAULT_ACTIVE": {
      const desc = scn?.faults.find((f) => f.id === p.id)?.description ?? String(p.description ?? "");
      return `Enjekte edilen ${p.id} hatası (${p.kind}) etkinleşti: ${desc}`;
    }
    case "SESSION_PAUSED":
      return `Operatör oynatmayı T+${n1(e.t)} s anında duraklattı.`;
    case "SESSION_RESUMED":
      return `Operatör oynatmayı ${p.speed}× hızla sürdürdü.`;
    case "OBJECTIVE_COMPLETED": {
      const text = scn?.objectives.find((o) => o.id === p.objectiveId)?.text ?? "Senaryoyu sonuna kadar çalıştırın.";
      return `Görev tamamlandı: ${text}`;
    }
    case "ANOMALY_FLAGGED":
      return `Operatör T+${n1(e.t)} s anında${p.objectId ? ` ${p.objectId} için` : ""} şüpheli anomali işaretledi: ${p.note || "(not yok)"}`;
    case "JAMMING_STARTED":
      return `${list(e.refs.targetIds)} platformundaki ${jam} gürültü karıştırmasına başladı (gerçek durum).`;
    case "JAMMING_STOPPED":
      return `${jam} karıştırmayı durdurdu (gerçek durum).`;
    case "JAM_STROBE":
      return `${n1(p.bearingDeg)}° kerterizinde gürültü karıştırma strobu (ana hüzmede J/N ${n1(p.jnrDb)} dB). Radar karıştırıcının yalnızca kerterizini ölçer, menzilini ölçemez.`;
    case "BURN_THROUGH":
      return `${jam} karıştırmasına rağmen ${list(e.refs.targetIds)} yankısı ${km(p.rangeM)} km'de tespit edildi (burn-through).`;
    case "EMITTER_DETECTED":
      return `${emt} yayıcı izi ${p.pulses} darbeden oluşturuldu: AOA ${n1(p.aoaDeg)}°, PW ${Number(p.pwUs).toFixed(2)} µs.`;
    case "EMITTER_IDENTIFIED":
      return `${emt} tanımlandı: ${p.identity} (puan ${Number(p.score).toFixed(2)})${p.previous ? `; önceki sonuç: ${p.previous === "unknown" ? "bilinmiyor" : p.previous}` : ""}.`;
    case "EMITTER_UNKNOWN": {
      const best = (p.bestCandidate as { score?: number } | null)?.score ?? 0;
      return `${emt}, ED kütüphanesindeki hiçbir kayıtla yeterince eşleşmiyor (en iyi puan ${best.toFixed(2)}); bilinmeyen yayıcı olarak raporlandı.`;
    }
    case "EMITTER_LOST":
      return `${emt} yayıcı izi kayboldu: uzun süredir darbe alınmıyor.`;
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

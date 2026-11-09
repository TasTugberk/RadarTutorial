import type { Scenario, TargetProfile } from "@/lib/domain/types";
import { arcWidth } from "@/lib/domain/units";
import { L } from "@/i18n";
import { paramValueError, validateConfigText } from "@/i18n/content/config";

export interface ScenarioIssue {
  severity: "error" | "warning";
  where: string;
  message: string;
}

/**
 * Validate a scenario definition before it can be saved or run.
 * Messages are built in the current UI language (they are shown, never stored).
 */
export function validateScenario(s: Scenario, profiles: TargetProfile[]): ScenarioIssue[] {
  const out: ScenarioIssue[] = [];
  const e = (where: string, message: string) => out.push({ severity: "error", where, message });
  const w = (where: string, message: string) => out.push({ severity: "warning", where, message });

  if (!s.name.trim()) e(L("Scenario", "Senaryo"), L("Name is required.", "Ad zorunludur."));
  if (!Number.isFinite(s.durationS) || s.durationS < 30 || s.durationS > 600) e(L("Scenario", "Senaryo"), L("Duration must be between 30 and 600 s.", "Süre 30 ile 600 s arasında olmalı."));
  if (!Number.isInteger(s.seed) || s.seed < 0 || s.seed > 2 ** 31 - 1) e(L("Scenario", "Senaryo"), L("Seed must be an integer between 0 and 2³¹−1.", "Tohum 0 ile 2³¹−1 arasında bir tam sayı olmalı."));
  if (!s.targets.length) e(L("Targets", "Hedefler"), L("Add at least one target.", "En az bir hedef ekle."));

  const ids = new Set<string>();
  for (const t of s.targets) {
    const where = L(`Target ${t.id}`, `Hedef ${t.id}`);
    if (ids.has(t.id)) e(where, L("Duplicate target ID.", "Yinelenen hedef kimliği."));
    ids.add(t.id);
    const p = profiles.find((x) => x.id === t.profileId);
    if (!p) e(where, L(`Unknown profile "${t.profileId}".`, `Bilinmeyen profil "${t.profileId}".`));
    if (t.waypoints.length < 2) e(where, L("A path needs at least two waypoints.", "Bir rota en az iki yol noktası gerektirir."));
    if (!(t.speedMps > 0)) e(where, L("Speed must be greater than 0 m/s.", "Hız 0 m/s'den büyük olmalı."));
    if (t.startS < 0 || t.startS >= s.durationS) e(where, L("Start time must be within the scenario duration.", "Başlangıç zamanı senaryo süresi içinde olmalı."));
    if (t.endS != null && t.endS <= t.startS) e(where, L("End time must be after the start time.", "Bitiş zamanı başlangıç zamanından sonra olmalı."));
    if (!(t.rcsScale > 0) || t.rcsScale > 100) e(where, L("RCS scale must be in (0, 100].", "RKA ölçeği (0, 100] aralığında olmalı."));
    if (p && (t.speedMps < p.speedRangeMps[0] || t.speedMps > p.speedRangeMps[1]))
      w(
        where,
        L(
          `Speed ${t.speedMps} m/s is outside the profile's typical envelope ${p.speedRangeMps[0]}–${p.speedRangeMps[1]} m/s.`,
          `${t.speedMps} m/s hız, profilin tipik aralığının (${p.speedRangeMps[0]}–${p.speedRangeMps[1]} m/s) dışında.`,
        ),
      );
    if (t.speedMps > s.config.tracking.maxTargetSpeedMps) w(where, L("Speed exceeds the tracker's max initiation speed; tentative tracks may fail to form.", "Hız, iz takipçisinin en yüksek başlatma hızını aşıyor; geçici izler oluşmayabilir."));
    if (t.waypoints.some((wp) => Math.hypot(wp.x, wp.y) > s.config.scan.instrumentedRangeM)) w(where, L("Part of the path is beyond the instrumented range (no detections there).", "Rotanın bir kısmı işlenen menzilin ötesinde (orada tespit olmaz)."));
    if (t.waypoints.some((wp) => !Number.isFinite(wp.x) || !Number.isFinite(wp.y))) e(where, L("Waypoints must be finite numbers.", "Yol noktaları sonlu sayılar olmalı."));
  }

  for (const c of s.clutterPatches) {
    const where = L(`Clutter ${c.id}`, `Kargaşa bölgesi ${c.id}`);
    if (c.rangeMinM < 0 || c.rangeMaxM <= c.rangeMinM) e(where, L("Range max must be greater than range min (≥ 0).", "En büyük menzil, en küçük menzilden (≥ 0) büyük olmalı."));
    if (arcWidth(c.bearingMinDeg, c.bearingMaxDeg) > 180) w(where, L("Bearing span exceeds 180°; check min/max order (the arc runs clockwise from min to max).", "Kerteriz aralığı 180°'yi aşıyor; en küçük/en büyük sırasını kontrol et (yay, en küçükten en büyüğe saat yönünde uzanır)."));
    if (c.cnrDb < 0 || c.cnrDb > 60) e(where, L("CNR must be within 0–60 dB.", "CNR 0–60 dB aralığında olmalı."));
  }
  for (const m of s.masks) {
    if (m.rangeMinM < 0 || m.rangeMaxM <= m.rangeMinM) e(L(`Mask ${m.id}`, `Maskeleme sektörü ${m.id}`), L("Range max must be greater than range min (≥ 0).", "En büyük menzil, en küçük menzilden (≥ 0) büyük olmalı."));
  }
  for (const tl of s.timeline) {
    const where = L(`Timeline ${tl.id}`, `Zaman çizelgesi ${tl.id}`);
    if (tl.atS < 0 || tl.atS > s.durationS) e(where, L("Time must be within the scenario duration.", "Zaman senaryo süresi içinde olmalı."));
    if (tl.kind === "set-parameter") {
      const err = paramValueError(tl.path, tl.value);
      if (err) e(where, `${tl.path}: ${err}`);
    }
    if (tl.kind === "clutter-patch" && !s.clutterPatches.some((c) => c.id === tl.patchId)) e(where, L(`Unknown clutter patch "${tl.patchId}".`, `Bilinmeyen kargaşa bölgesi "${tl.patchId}".`));
  }
  for (const f of s.faults) {
    if (f.startS < 0 || f.startS > s.durationS) e(L(`Fault ${f.id}`, `Hata ${f.id}`), L("Fault start must be within the scenario duration.", "Hata başlangıcı senaryo süresi içinde olmalı."));
  }
  const cfgWhere = L("Radar configuration", "Radar yapılandırması");
  for (const i of validateConfigText(s.config)) (i.severity === "error" ? e : w)(cfgWhere, i.message);
  return out;
}

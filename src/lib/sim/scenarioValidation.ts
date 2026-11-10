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

  if (!s.name.trim()) e(L("Scenario", "Senaryo"), L("Name is required.", "Ad boş bırakılamaz."));
  if (!Number.isFinite(s.durationS) || s.durationS < 30 || s.durationS > 600) e(L("Scenario", "Senaryo"), L("Duration must be between 30 and 600 s.", "Süre 30–600 s aralığında olmalıdır."));
  if (!Number.isInteger(s.seed) || s.seed < 0 || s.seed > 2 ** 31 - 1) e(L("Scenario", "Senaryo"), L("Seed must be an integer between 0 and 2³¹−1.", "Tohum, 0 ile 2³¹−1 arasında bir tam sayı olmalıdır."));
  if (!s.targets.length) e(L("Targets", "Hedefler"), L("Add at least one target.", "En az bir hedef ekleyin."));

  const ids = new Set<string>();
  for (const t of s.targets) {
    const where = L(`Target ${t.id}`, `Hedef ${t.id}`);
    if (ids.has(t.id)) e(where, L("Duplicate target ID.", "Bu hedef kimliği birden fazla hedefte kullanılmış."));
    ids.add(t.id);
    const p = profiles.find((x) => x.id === t.profileId);
    if (!p) e(where, L(`Unknown profile "${t.profileId}".`, `Profil bulunamadı: "${t.profileId}".`));
    if (t.waypoints.length < 2) e(where, L("A path needs at least two waypoints.", "Rota için en az iki yol noktası gerekir."));
    if (!(t.speedMps > 0)) e(where, L("Speed must be greater than 0 m/s.", "Hız 0 m/s'den büyük olmalıdır."));
    if (t.startS < 0 || t.startS >= s.durationS) e(where, L("Start time must be within the scenario duration.", "Başlangıç zamanı senaryo süresi içinde kalmalıdır."));
    if (t.endS != null && t.endS <= t.startS) e(where, L("End time must be after the start time.", "Bitiş zamanı başlangıç zamanından sonra olmalıdır."));
    if (!(t.rcsScale > 0) || t.rcsScale > 100) e(where, L("RCS scale must be in (0, 100].", "RKA ölçeği (0, 100] aralığında olmalıdır."));
    if (p && (t.speedMps < p.speedRangeMps[0] || t.speedMps > p.speedRangeMps[1]))
      w(
        where,
        L(
          `Speed ${t.speedMps} m/s is outside the profile's typical envelope ${p.speedRangeMps[0]}–${p.speedRangeMps[1]} m/s.`,
          `Hız (${t.speedMps} m/s) profilin tipik hız aralığı dışında: ${p.speedRangeMps[0]}–${p.speedRangeMps[1]} m/s.`,
        ),
      );
    if (t.speedMps > s.config.tracking.maxTargetSpeedMps) w(where, L("Speed exceeds the tracker's max initiation speed; tentative tracks may fail to form.", "Hız, iz takipçisinin iz başlatabildiği en yüksek hızı aşıyor; geçici iz oluşmayabilir."));
    if (t.waypoints.some((wp) => Math.hypot(wp.x, wp.y) > s.config.scan.instrumentedRangeM)) w(where, L("Part of the path is beyond the instrumented range (no detections there).", "Rotanın bir bölümü işlenen menzilin dışında kalıyor; bu bölümde tespit üretilmez."));
    if (t.waypoints.some((wp) => !Number.isFinite(wp.x) || !Number.isFinite(wp.y))) e(where, L("Waypoints must be finite numbers.", "Yol noktası koordinatları sonlu sayı olmalıdır."));
  }

  for (const c of s.clutterPatches) {
    const where = L(`Clutter ${c.id}`, `Kargaşa bölgesi ${c.id}`);
    if (c.rangeMinM < 0 || c.rangeMaxM <= c.rangeMinM) e(where, L("Range max must be greater than range min (≥ 0).", "Menzil maks değeri menzil min değerinden büyük olmalıdır (min ≥ 0)."));
    if (arcWidth(c.bearingMinDeg, c.bearingMaxDeg) > 180) w(where, L("Bearing span exceeds 180°; check min/max order (the arc runs clockwise from min to max).", "Kerteriz aralığı 180°'yi aşıyor; min/maks sırasını kontrol edin (yay, min değerden maks değere saat yönünde çizilir)."));
    if (c.cnrDb < 0 || c.cnrDb > 60) e(where, L("CNR must be within 0–60 dB.", "CNR 0–60 dB aralığında olmalıdır."));
  }
  for (const m of s.masks) {
    if (m.rangeMinM < 0 || m.rangeMaxM <= m.rangeMinM) e(L(`Mask ${m.id}`, `Maskeleme sektörü ${m.id}`), L("Range max must be greater than range min (≥ 0).", "Menzil maks değeri menzil min değerinden büyük olmalıdır (min ≥ 0)."));
  }
  for (const tl of s.timeline) {
    const where = L(`Timeline ${tl.id}`, `Zaman çizelgesi ${tl.id}`);
    if (tl.atS < 0 || tl.atS > s.durationS) e(where, L("Time must be within the scenario duration.", "Girdinin zamanı senaryo süresi içinde kalmalıdır."));
    if (tl.kind === "set-parameter") {
      const err = paramValueError(tl.path, tl.value);
      if (err) e(where, `${tl.path}: ${err}`);
    }
    if (tl.kind === "clutter-patch" && !s.clutterPatches.some((c) => c.id === tl.patchId)) e(where, L(`Unknown clutter patch "${tl.patchId}".`, `Kargaşa bölgesi bulunamadı: "${tl.patchId}".`));
  }
  for (const f of s.faults) {
    if (f.startS < 0 || f.startS > s.durationS) e(L(`Fault ${f.id}`, `Hata ${f.id}`), L("Fault start must be within the scenario duration.", "Hatanın başlangıç zamanı senaryo süresi içinde kalmalıdır."));
  }
  const cfgWhere = L("Radar configuration", "Radar yapılandırması");
  for (const i of validateConfigText(s.config)) (i.severity === "error" ? e : w)(cfgWhere, i.message);
  return out;
}

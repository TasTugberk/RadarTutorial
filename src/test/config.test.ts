import { beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_CONFIG, setParam, summarizeChange, validateConfig, validateParamValue } from "@/lib/sim/config";
import { expectedNoiseFalseAlarmsPerScan, pdSwerling1, rangeResolutionM, unambiguousRangeM } from "@/lib/sim/model";
import { findScenario } from "@/lib/sim/scenarios";
import { validateScenario } from "@/lib/sim/scenarioValidation";
import { SessionRunner } from "@/lib/sim/session";
import { TARGET_PROFILES } from "@/lib/sim/library";
import { usePrefs } from "@/store/prefs";

// Validation messages follow the UI language, which now defaults to Turkish; these assertions read the English text.
beforeAll(() => usePrefs.getState().updateSettings({ locale: "en" }));

describe("parameter validation", () => {
  it("accepts the default configuration without errors", () => {
    expect(validateConfig(DEFAULT_CONFIG).filter((i) => i.severity === "error")).toEqual([]);
  });

  it("rejects out-of-range, non-integer and wrongly typed values", () => {
    expect(validateParamValue("scan.scanPeriodS", 0.2)).toMatch(/Minimum/);
    expect(validateParamValue("scan.scanPeriodS", 99)).toMatch(/Maximum/);
    expect(validateParamValue("tracking.confirmHits", 2.5)).toMatch(/whole number/);
    expect(validateParamValue("environment.clutterEnabled", 1)).toMatch(/true or false/);
    expect(validateParamValue("detection.pfaExponent", Number.NaN)).toMatch(/number/);
    expect(validateParamValue("scan.scanPeriodS", 6)).toBeNull();
  });

  it("detects cross-field errors and warnings", () => {
    const mn = setParam(DEFAULT_CONFIG, "tracking.confirmHits", 6);
    expect(validateConfig(mn).some((i) => i.severity === "error" && i.path === "tracking.confirmHits")).toBe(true);
    const unstable = setParam(DEFAULT_CONFIG, "tracking.beta", 1.9);
    expect(validateConfig(setParam(unstable, "tracking.alpha", 1.2)).some((i) => i.path === "tracking.beta")).toBe(true);
    const fold = setParam(DEFAULT_CONFIG, "waveform.prfHz", 4000);
    expect(validateConfig(fold).some((i) => i.severity === "warning" && i.path === "waveform.prfHz")).toBe(true);
  });

  it("session rejects invalid changes and leaves configuration untouched", () => {
    const r = new SessionRunner(findScenario("SCN-01")!, { sessionId: "SES-V" });
    r.advance(10);
    expect(r.applyParamChange("tracking.confirmHits", 9)).toMatchObject({ ok: false });
    expect(r.applyParamChange("tracking.confirmHits", 3)).toMatchObject({ ok: false, error: "Value is unchanged." });
    expect(r.config.tracking.confirmHits).toBe(3);
    expect(r.paramChanges).toHaveLength(0);
  });

  it("computes model-derived effects for a change and says when it cannot", () => {
    const s = summarizeChange(DEFAULT_CONFIG, "detection.pfaExponent", -4);
    const fa = s.effects.find((e) => e.label.startsWith("Noise false alarms"))!;
    expect(Number(fa.after)).toBeCloseTo(expectedNoiseFalseAlarmsPerScan(setParam(DEFAULT_CONFIG, "detection.pfaExponent", -4)), 2);
    expect(Number(fa.after)).toBeGreaterThan(Number(fa.before) * 50);
    const g = summarizeChange(DEFAULT_CONFIG, "tracking.gateRadiusM", 2000);
    expect(g.effects).toHaveLength(0);
    expect(g.qualitative).toMatch(/cannot predict/);
  });
});

describe("illustrative model", () => {
  it("has textbook relationships", () => {
    expect(rangeResolutionM(DEFAULT_CONFIG)).toBeCloseTo(149.9, 1);
    expect(unambiguousRangeM(DEFAULT_CONFIG)).toBeCloseTo(149_896, 0);
    expect(pdSwerling1(20, 1e-6)).toBeGreaterThan(pdSwerling1(10, 1e-6));
    expect(pdSwerling1(10, 1e-4)).toBeGreaterThan(pdSwerling1(10, 1e-6));
    expect(expectedNoiseFalseAlarmsPerScan(DEFAULT_CONFIG)).toBeCloseTo(1e-6 * 400.3 * 180, 2);
  });
});

describe("scenario validation", () => {
  it("accepts built-in scenarios and reports errors for broken ones", () => {
    expect(validateScenario(findScenario("SCN-02")!, TARGET_PROFILES).filter((i) => i.severity === "error")).toEqual([]);
    const broken = { ...findScenario("SCN-01")!, name: "", durationS: 5, targets: [{ ...findScenario("SCN-01")!.targets[0], waypoints: [{ x: 0, y: 1 }], profileId: "NOPE" }] };
    const errs = validateScenario(broken, TARGET_PROFILES).filter((i) => i.severity === "error").map((i) => i.message);
    expect(errs.some((m) => /Name/.test(m))).toBe(true);
    expect(errs.some((m) => /Duration/.test(m))).toBe(true);
    expect(errs.some((m) => /two waypoints/.test(m))).toBe(true);
    expect(errs.some((m) => /Unknown profile/.test(m))).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import type { TrackState } from "@/lib/domain/types";
import { computeMetrics, evaluateExpected } from "@/lib/sim/metrics";
import { BUILTIN_SCENARIOS, findScenario } from "@/lib/sim/scenarios";
import { SessionRunner, sessionDigest } from "@/lib/sim/session";

const scn = (id: string) => findScenario(id)!;
const run = (id: string, ticks = 100_000, sessionId = "SES-TEST") => {
  const r = new SessionRunner(scn(id), { sessionId });
  r.advance(ticks);
  return r;
};

describe("determinism and reproducibility", () => {
  it("produces identical data for the same scenario and seed", () => {
    const a = run("SCN-02", 600);
    const b = run("SCN-02", 600);
    expect(sessionDigest(a)).toBe(sessionDigest(b));
    expect(a.detections.map((d) => d.id)).toEqual(b.detections.map((d) => d.id));
  });

  it("does not depend on how ticks are batched", () => {
    const a = run("SCN-03", 500);
    const b = new SessionRunner(scn("SCN-03"), { sessionId: "SES-TEST" });
    for (let i = 0; i < 500; i++) b.advance(1);
    expect(sessionDigest(b)).toBe(sessionDigest(a));
  });

  it("changes output when the seed changes", () => {
    const a = run("SCN-01", 400);
    const b = new SessionRunner({ ...scn("SCN-01"), seed: 9999 }, { sessionId: "SES-TEST" });
    b.advance(400);
    expect(sessionDigest(a)).not.toBe(sessionDigest(b));
  });

  it("reproduces a saved session including operator parameter changes", () => {
    const r = new SessionRunner(scn("SCN-04"), { sessionId: "SES-REPRO" });
    r.advance(300);
    const res = r.applyParamChange("environment.clutterAttenuationDb", 35);
    expect(res.ok).toBe(true);
    r.advance(400);
    const saved = r.toSaved("test", r.headTick, "", []);
    const rebuilt = SessionRunner.fromSaved(saved);
    expect(rebuilt.headTick).toBe(r.headTick);
    expect(sessionDigest(rebuilt)).toBe(saved.digest);
    expect(rebuilt.configAt(r.headTick).environment.clutterAttenuationDb).toBe(35);
    expect(rebuilt.configAt(200).environment.clutterAttenuationDb).toBe(25);
  });
});

describe("simulation transitions", () => {
  it("advances ticks up to the scenario duration and then completes", () => {
    const r = run("SCN-01");
    expect(r.headTick).toBe(1200);
    expect(r.completed).toBe(true);
    expect(r.advance(10)).toBe(0);
    expect(r.simEvents.at(-1)?.type).toBe("SCENARIO_COMPLETED");
  });

  it("forms a confirmed track from detections of the target", () => {
    const r = run("SCN-01");
    const confirmed = [...r.tracks.values()].filter((t) => t.stateChanges.some((c) => c.to === "confirmed"));
    expect(confirmed.length).toBeGreaterThanOrEqual(1);
    const dets = confirmed[0].detectionIds.map((id) => r.detectionById.get(id)!);
    expect(dets.every((d) => d.associatedTrackId === confirmed[0].id)).toBe(true);
    expect(dets.filter((d) => d.truth.targetIds.includes("TGT-01")).length).toBeGreaterThan(dets.length / 2);
  });

  it("only uses allowed track state transitions", () => {
    const allowed: Record<string, TrackState[]> = {
      tentative: ["confirmed", "dropped"],
      confirmed: ["coasting"],
      coasting: ["confirmed", "lost"],
    };
    for (const id of ["SCN-02", "SCN-04", "SCN-05"]) {
      const r = run(id);
      for (const t of r.tracks.values()) {
        expect(t.stateChanges[0]).toMatchObject({ from: null, to: "tentative" });
        for (const c of t.stateChanges.slice(1)) expect(allowed[c.from!]).toContain(c.to);
      }
    }
  });

  it("frames are consistent with the tick index and track records", () => {
    const r = run("SCN-02", 500);
    expect(r.frames.length).toBe(501);
    r.frames.forEach((f, i) => expect(f.tick).toBe(i));
    for (const t of r.frameAt(500).tracks) expect(r.tracks.get(t.id)).toBeDefined();
  });

  it("meets the documented expected outcomes for every built-in scenario at default settings", () => {
    for (const s of BUILTIN_SCENARIOS) {
      const r = run(s.id);
      const m = computeMetrics(r);
      for (const e of s.expected) expect({ scenario: s.id, exp: e.id, met: evaluateExpected(e, m).met }).toEqual({ scenario: s.id, exp: e.id, met: true });
    }
  });
});

describe("event creation", () => {
  it("assigns unique, tick-ordered event IDs", () => {
    const r = run("SCN-03");
    const ids = r.allEvents().map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const ticks = r.allEvents().map((e) => e.tick);
    expect([...ticks].sort((a, b) => a - b)).toEqual(ticks);
  });

  it("records association ambiguity with explicit references at the crossing", () => {
    const r = run("SCN-03");
    const amb = r.simEvents.filter((e) => e.type === "ASSOCIATION_AMBIGUITY");
    expect(amb.length).toBeGreaterThan(0);
    expect(amb[0].refs.trackIds!.length).toBeGreaterThanOrEqual(2);
    expect(amb[0].refs.detectionIds!.length).toBe(1);
  });

  it("merges unresolved targets when the pulse width is increased", () => {
    const r = new SessionRunner(scn("SCN-03"), { sessionId: "SES-PW" });
    r.advance(500);
    expect(r.applyParamChange("waveform.pulseWidthUs", 12).ok).toBe(true);
    r.advance(400);
    expect(r.simEvents.some((e) => e.type === "UNRESOLVED_TARGETS")).toBe(true);
    expect(r.detections.some((d) => d.truth.merged)).toBe(true);
  });

  it("keeps injected fault events hidden unless requested", () => {
    const r = run("SCN-06");
    expect(r.eventsUpTo(r.headTick).some((e) => e.type === "FAULT_ACTIVE")).toBe(false);
    const hidden = r.eventsUpTo(r.headTick, true).filter((e) => e.type === "FAULT_ACTIVE");
    expect(hidden).toHaveLength(1);
    expect(hidden[0].tick).toBe(720);
    expect(r.detections.some((d) => d.truth.faultIds.includes("FLT-01"))).toBe(true);
  });

  it("records a PARAMETER_CHANGED operator event with predicted effects", () => {
    const r = run("SCN-01", 100);
    const res = r.applyParamChange("detection.pfaExponent", -4);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.event.id).toMatch(/^OPR-\d{4}$/);
    expect(res.event.type).toBe("PARAMETER_CHANGED");
    expect(res.event.payload).toMatchObject({ path: "detection.pfaExponent", oldValue: -6, newValue: -4 });
    expect((res.event.payload.predictedEffects as unknown[]).length).toBeGreaterThan(0);
    expect(r.allEvents().at(-1)?.id).toBe(res.event.id);
  });
});

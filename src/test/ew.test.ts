import { describe, expect, it } from "vitest";
import { analysePri, scoreCandidate } from "@/lib/sim/es";
import { DEFAULT_CONFIG, setParam } from "@/lib/sim/config";
import { EMITTER_PROFILES } from "@/lib/sim/library";
import { computeMetrics } from "@/lib/sim/metrics";
import { burnThroughRangeM, jammerJnrDb, sinrDb } from "@/lib/sim/model";
import { findScenario } from "@/lib/sim/scenarios";
import { SessionRunner } from "@/lib/sim/session";
import type { JammerSpec } from "@/lib/domain/types";

const SPJ: JammerSpec = { id: "J", label: "", platformId: "TGT-01", technique: "noise", jnrRefDb: 16, bandwidthMHz: 20, startS: 0, endS: null };

function run(id: string, patch?: [string, unknown]) {
  let s = findScenario(id)!;
  if (patch) s = { ...s, config: setParam(s.config, patch[0] as never, patch[1] as never) };
  const r = new SessionRunner(s);
  r.advance(Math.round(s.durationS * 10));
  return r;
}

describe("electronic attack and protection model", () => {
  it("jamming falls with 1/R² (6 dB per halving of range) and is weaker off the main beam", () => {
    const cfg = { ...DEFAULT_CONFIG, environment: { ...DEFAULT_CONFIG.environment, atmosphericLossDbPerKm: 0 } };
    expect(jammerJnrDb(cfg, SPJ, 15_000, 0) - jammerJnrDb(cfg, SPJ, 30_000, 0)).toBeCloseTo(6.02, 1);
    expect(jammerJnrDb(cfg, SPJ, 30_000, 0)).toBeCloseTo(16, 5);
    expect(jammerJnrDb(cfg, SPJ, 30_000, 45)).toBeCloseTo(16 - 30, 5);
  });

  it("strong jamming lowers the signal-to-interference ratio by about J/N", () => {
    expect(sinrDb(30, 20)).toBeCloseTo(30 - 20.04, 1);
    expect(sinrDb(30, null)).toBe(30);
  });

  it("frequency agility and a wider agile band move burn-through outwards", () => {
    const base = burnThroughRangeM(DEFAULT_CONFIG, SPJ, 5)!;
    const agile = burnThroughRangeM(setParam(DEFAULT_CONFIG, "ep.frequencyAgility", true), SPJ, 5)!;
    const wider = burnThroughRangeM(setParam(setParam(DEFAULT_CONFIG, "ep.frequencyAgility", true), "ep.agileBandMHz", 800), SPJ, 5)!;
    expect(base).toBeGreaterThan(5_000);
    expect(agile).toBeGreaterThan(base * 2);
    expect(wider).toBeGreaterThan(agile);
  });

  it("older configurations without an ep group still work", () => {
    const { ep: _ep, ...legacy } = DEFAULT_CONFIG;
    void _ep;
    expect(burnThroughRangeM(legacy, SPJ, 5)).toBeCloseTo(burnThroughRangeM(DEFAULT_CONFIG, SPJ, 5)!, 3);
  });
});

describe("SCN-07 noise jamming scenario", () => {
  it("shows strobes for both jammers, breaks the jammed track and burns through", () => {
    const r = run("SCN-07");
    const types = r.simEvents.map((e) => e.type);
    expect(types.filter((t) => t === "JAM_STROBE").length).toBeGreaterThanOrEqual(2);
    const jamStart = r.simEvents.find((e) => e.type === "JAMMING_STARTED")!.tick;
    expect(r.simEvents.some((e) => e.type === "TRACK_LOST" && e.tick > jamStart)).toBe(true);
    const bt = r.simEvents.find((e) => e.type === "BURN_THROUGH")!;
    expect(bt.refs.targetIds).toEqual(["TGT-01"]);
    expect(bt.refs.jammerIds).toEqual(["JAM-01"]);
    expect(r.frameAt(bt.tick).jamStrobes.length).toBeGreaterThan(0);
  });

  it("frequency agility gives earlier (longer-range) burn-through", () => {
    const first = (r: SessionRunner) => r.simEvents.find((e) => e.type === "BURN_THROUGH")!.payload.rangeM as number;
    expect(first(run("SCN-07", ["ep.frequencyAgility", true]))).toBeGreaterThan(first(run("SCN-07")) * 1.5);
  });
});

describe("electronic support processing", () => {
  it("classifies PRI patterns", () => {
    expect(analysePri([1000, 1000.1, 999.9, 1000, 1000]).priType).toBe("stable");
    expect(analysePri([400, 450, 500, 400, 450, 500, 400]).priType).toBe("staggered");
    expect(analysePri([1250, 1190, 1310, 1220, 1290, 1180, 1260, 1330]).priType).toBe("jittered");
    expect(analysePri([1000]).priType).toBe("unknown");
  });

  it("scores the right library emitter highest", () => {
    const emA = EMITTER_PROFILES.find((e) => e.id === "EM-A")!;
    const emB = EMITTER_PROFILES.find((e) => e.id === "EM-B")!;
    const measured = { rfs: [9400.2, 9399.6, 9400.4], pwUs: 0.8, priUs: [1000] };
    expect(scoreCandidate(emA, measured).score).toBeGreaterThan(0.95);
    expect(scoreCandidate(emB, measured).score).toBeLessThan(0.2);
  });

  it("SCN-08 sorts each emitter into one track, identifies the catalogued ones and reports the uncatalogued one as unknown", () => {
    const r = run("SCN-08");
    const m = computeMetrics(r);
    expect(m.emittersIdentified).toBeGreaterThanOrEqual(4);
    expect(m.unknownEmitters).toBeGreaterThanOrEqual(1);
    expect(m.wrongIdentifications).toBe(0);
    const unknown = r.simEvents.find((e) => e.type === "EMITTER_UNKNOWN")!;
    expect((unknown.payload.truth as { emitterId: string }).emitterId).toBe("EM-D");
    // Two platforms carry EM-A: two separate tracks with the same identity.
    const emA = r.simEvents.filter((e) => e.type === "EMITTER_IDENTIFIED" && e.payload.identity === "EM-A");
    expect(new Set(emA.map((e) => e.refs.emitterTrackIds![0])).size).toBe(2);
    // Every emitter track is pure: all of its pulses come from one simulated emitter.
    for (const t of r.frameAt(r.headTick - 200).esTracks) expect(Object.keys(t.truth.emitters)).toHaveLength(1);
  });

  it("the frequency-agile emitter stays one track with several RF channels", () => {
    const r = run("SCN-08");
    const agile = r.frameAt(600).esTracks.find((t) => t.identity === "EM-B")!;
    expect(agile.rfChannels).toBeGreaterThanOrEqual(4);
    expect(agile.priType).toBe("staggered");
  });
});

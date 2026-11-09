import { describe, expect, it } from "vitest";
import { validateAgainst } from "@/lib/domain/schemas";
import { handleApiRequest } from "@/lib/sim/api";
import { generateDetections } from "@/lib/sim/generator";
import { EMITTER_PROFILES } from "@/lib/sim/library";
import { findScenario } from "@/lib/sim/scenarios";
import { SessionRunner } from "@/lib/sim/session";
import { fft, spectrum, synthesizeIq } from "@/lib/sim/signal";

const runner = () => {
  const r = new SessionRunner(findScenario("SCN-02")!, { sessionId: "SES-API" });
  r.advance(300);
  return r;
};

describe("local API", () => {
  it("serves records that conform to their schemas", () => {
    const r = runner();
    const dets = handleApiRequest({ runner: r, writable: true }, { method: "GET", path: "/detections?limit=50" });
    expect(dets.status).toBe(200);
    for (const d of dets.body as unknown[]) expect(validateAgainst("Detection", d)).toEqual({ ok: true });
    const tracks = handleApiRequest({ runner: r, writable: true }, { method: "GET", path: "/tracks" });
    for (const t of tracks.body as unknown[]) expect(validateAgainst("TrackSnapshot", t)).toEqual({ ok: true });
    const evs = handleApiRequest({ runner: r, writable: true }, { method: "GET", path: "/events?limit=1000" });
    for (const e of evs.body as unknown[]) expect(validateAgainst("SimEvent", e)).toEqual({ ok: true });
    for (const p of r.records.slice(0, 50)) expect(validateAgainst("PdwRecord", p)).toEqual({ ok: true });
  });

  it("returns structured errors", () => {
    const r = runner();
    expect(handleApiRequest({ runner: r, writable: true }, { method: "GET", path: "/tracks/TRK-9999" }).status).toBe(404);
    expect(handleApiRequest({ runner: r, writable: true }, { method: "GET", path: "/detections?limit=abc" }).status).toBe(400);
    expect(handleApiRequest({ runner: null, writable: true }, { method: "GET", path: "/session" }).status).toBe(503);
    expect(handleApiRequest({ runner: r, writable: false }, { method: "POST", path: "/config/changes", body: { path: "detection.pfaExponent", value: -5 } }).status).toBe(409);
    expect(handleApiRequest({ runner: r, writable: true }, { method: "GET", path: "/validate/Detection" }).status).toBe(405);
  });

  it("applies a parameter change through POST and records it", () => {
    const r = runner();
    const res = handleApiRequest({ runner: r, writable: true }, { method: "POST", path: "/config/changes", body: { path: "detection.pfaExponent", value: -5 } });
    expect(res.status).toBe(201);
    expect(r.config.detection.pfaExponent).toBe(-5);
    expect(r.operatorEvents.some((e) => e.type === "PARAMETER_CHANGED")).toBe(true);
  });

  it("generator injects defects that validation detects", () => {
    const items = generateDetections(7, 60, 0.5, ["bad-id", "bearing-out-of-range", "missing-field"]);
    for (const it of items) expect(validateAgainst("Detection", it.value).ok).toBe(it.defect === "none");
  });
});

describe("signal model", () => {
  it("FFT locates a pure tone", () => {
    const n = 256;
    const re = new Float64Array(n);
    const im = new Float64Array(n);
    for (let k = 0; k < n; k++) {
      re[k] = Math.cos((2 * Math.PI * 16 * k) / n);
      im[k] = Math.sin((2 * Math.PI * 16 * k) / n);
    }
    fft(re, im);
    const mags = Array.from(re, (v, k) => Math.hypot(v, im[k]));
    expect(mags.indexOf(Math.max(...mags))).toBe(16);
  });

  it("synthesised I/Q is reproducible and peaks at the record's channel offset", () => {
    const r = runner();
    const rec = r.records.find((p) => p.modulation === "none")!;
    const em = EMITTER_PROFILES.find((e) => e.id === rec.truth.emitterId);
    const a = synthesizeIq(rec, em);
    const b = synthesizeIq(rec, em);
    expect(Array.from(a.i.slice(0, 50))).toEqual(Array.from(b.i.slice(0, 50)));
    const s = spectrum(a);
    const peak = s.freqMHz[s.powerDb.indexOf(Math.max(...s.powerDb))];
    expect(Math.abs(peak - a.offsetMHz)).toBeLessThan(0.2);
  });
});

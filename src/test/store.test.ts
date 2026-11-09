import { beforeEach, describe, expect, it } from "vitest";
import { findScenario } from "@/lib/sim/scenarios";
import { getRunner, useSim } from "@/store/sim";

const st = () => useSim.getState();

describe("shared session store (cross-view state)", () => {
  beforeEach(() => {
    st().loadScenario(findScenario("SCN-01")!);
    st().step(400);
  });

  it("selecting a detection reveals its associated track for track-following views", () => {
    const r = getRunner()!;
    const det = r.detections.find((d) => d.associatedTrackId)!;
    st().select({ kind: "detection", id: det.id });
    expect(st().selection).toEqual({ kind: "detection", id: det.id });
    expect(st().focusTrackId).toBe(det.associatedTrackId);
  });

  it("records training actions and completes objectives from selections", () => {
    const r = getRunner()!;
    st().select({ kind: "detection", id: r.detections[0].id });
    expect(st().completedObjectives).toContain("SCN-01.o1");
    expect(r.operatorEvents.some((e) => e.type === "OBJECTIVE_COMPLETED")).toBe(true);
  });

  it("seeking enters replay, clamps to the recorded head, and blocks parameter changes", () => {
    st().seek(100);
    expect(st().viewTick).toBe(100);
    expect(st().applyParam("detection.pfaExponent", -5).ok).toBe(false);
    st().seek(99_999);
    expect(st().viewTick).toBe(getRunner()!.headTick);
    expect(st().applyParam("detection.pfaExponent", -5).ok).toBe(true);
    expect(st().lastChange?.path).toBe("detection.pfaExponent");
  });

  it("stepping backward and forward reuses recorded frames without recomputation", () => {
    const head = getRunner()!.headTick;
    st().step(-50);
    expect(st().viewTick).toBe(head - 50);
    expect(getRunner()!.headTick).toBe(head);
    st().step(60);
    expect(getRunner()!.headTick).toBe(head + 10);
  });

  it("reset clears dependent state consistently", () => {
    const before = getRunner()!.sessionId;
    st().select({ kind: "track", id: "TRK-0001" });
    st().reset();
    expect(getRunner()!.sessionId).not.toBe(before);
    expect(st().viewTick).toBe(0);
    expect(st().selection).toBeNull();
    expect(st().completedObjectives).toEqual([]);
    expect(st().focusTrackId).toBeNull();
    expect(getRunner()!.headTick).toBe(0);
  });

  it("saving and reloading restores the same session and view", () => {
    st().seek(250);
    const saved = st().saveCurrent("t", "")!;
    st().loadScenario(findScenario("SCN-02")!);
    st().loadSaved(saved);
    expect(getRunner()!.sessionId).toBe(saved.id);
    expect(st().viewTick).toBe(250);
    expect(getRunner()!.headTick).toBe(saved.headTick);
  });
});

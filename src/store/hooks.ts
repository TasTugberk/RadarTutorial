"use client";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  fmtBearing,
  fmtRange,
  fmtSpeed,
  rangeToDisplay,
  rangeUnitLabel,
  speedToDisplay,
  speedUnitLabel,
} from "@/lib/domain/units";
import { usePrefs } from "./prefs";
import { getRunner, useSim } from "./sim";

/** Runner plus a revision that changes whenever session data or the view cursor changes. */
export function useRunner() {
  const rev = useSim((s) => s.rev);
  const sessionId = useSim((s) => s.sessionId);
  const runner = getRunner();
  return { runner: sessionId ? runner : null, rev };
}

/** View tick deferred so heavy tables can skip intermediate renders during fast playback. */
export function useViewTick(deferred = true) {
  const tick = useSim((s) => s.viewTick);
  const d = useDeferredValue(tick);
  return deferred ? d : tick;
}

export function useViewFrame() {
  const { runner, rev } = useRunner();
  const tick = useViewTick();
  return useMemo(() => (runner ? runner.frameAt(tick) : null), [runner, tick, rev]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function useFormat() {
  const units = usePrefs((s) => s.settings.units);
  return useMemo(
    () => ({
      units,
      range: (m: number | null | undefined, d = 2) => fmtRange(m, units.range, d),
      speed: (v: number | null | undefined, d = 1, signed = false) => fmtSpeed(v, units.speed, d, signed),
      bearing: (b: number | null | undefined, d = 1) => fmtBearing(b, d),
      rangeValue: (m: number) => rangeToDisplay(m, units.range),
      speedValue: (v: number) => speedToDisplay(v, units.speed),
      rangeUnit: rangeUnitLabel(units.range),
      speedUnit: speedUnitLabel(units.speed),
    }),
    [units],
  );
}

/** Effective reduced-motion preference (setting overrides the OS preference). */
export function useReducedMotion() {
  const pref = usePrefs((s) => s.settings.reducedMotion);
  const [os, setOs] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setOs(mq.matches);
    const h = (e: MediaQueryListEvent) => setOs(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return pref === "reduce" ? true : pref === "full" ? false : os;
}

export function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

/** What the running scenario contains, so views can show only the controls and symbols that apply. */
export function useScenarioFeatures() {
  const { runner } = useRunner();
  return useMemo(() => {
    if (!runner) return { jammers: false, emitters: false, faults: false };
    return {
      jammers: (runner.scenario.jammers ?? []).length > 0,
      emitters: runner.scenario.targets.some((t) => !!runner.libs.targets.find((p) => p.id === t.profileId)?.emitterId),
      faults: runner.scenario.faults.length > 0,
    };
  }, [runner]);
}

/** Effective colour theme: the saved choice, or the operating system's when set to follow it. */
export function useTheme(): "light" | "dark" {
  const pref = usePrefs((s) => s.settings.theme ?? "system");
  const [osDark, setOsDark] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setOsDark(mq.matches);
    const h = (e: MediaQueryListEvent) => setOsDark(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return pref === "system" ? (osDark ? "dark" : "light") : pref;
}

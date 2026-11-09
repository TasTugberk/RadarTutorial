"use client";
import { useEffect } from "react";
import { TICK_S } from "@/lib/domain/units";
import { getRunner, runtime, saveOnUnload, useSim } from "@/store/sim";

/**
 * Wall-clock driver: converts real elapsed time × speed into simulation ticks.
 * In replay (view < head) it advances through recorded frames; at the head it
 * computes new ticks live. Mounted once in the app shell so the simulation keeps
 * running while the user navigates between pages.
 */
export function SimulationDriver() {
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let evalAcc = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const st = useSim.getState();
      const r = getRunner();
      if (st.playing && r) {
        acc += dt * st.speed;
        let n = Math.floor(acc / TICK_S);
        acc -= n * TICK_S;
        if (n > 0) {
          let v = st.viewTick;
          if (v < r.headTick) {
            const m = Math.min(n, r.headTick - v);
            v += m;
            n -= m;
          }
          if (n > 0 && v >= r.headTick) {
            r.advance(n);
            v = r.headTick;
          }
          useSim.setState({ viewTick: v, rev: r.version });
          evalAcc += dt;
          if (evalAcc > 0.5) {
            evalAcc = 0;
            st.evaluate();
          }
          if (r.completed && v >= r.headTick) st.onTicksAdvanced();
        }
        runtime.frac = acc / TICK_S;
      } else {
        acc = 0;
        runtime.frac = 0;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onHide = () => saveOnUnload();
    window.addEventListener("beforeunload", onHide);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("beforeunload", onHide);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);
  return null;
}

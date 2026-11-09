"use client";
import { useEffect, useRef, useState } from "react";
import { eventMessage } from "@/i18n/content/events";
import { useLocale } from "@/i18n";
import { useRunner } from "@/store/hooks";
import { useSim } from "@/store/sim";

/** Events that change the picture a learner is watching; everything else stays in the Events tab. */
const ANNOUNCED = new Set(["TRACK_CONFIRMED", "TRACK_LOST", "JAMMING_STARTED", "JAMMING_STOPPED", "BURN_THROUGH", "EMITTER_IDENTIFIED", "EMITTER_UNKNOWN"]);
const MIN_GAP_MS = 3000;

/**
 * Polite live region for screen-reader users. While the session plays at the live head it
 * announces the latest significant event, at most one message every few seconds.
 */
export function LiveAnnouncer() {
  const { runner, rev } = useRunner();
  const viewTick = useSim((s) => s.viewTick);
  const playing = useSim((s) => s.playing);
  const locale = useLocale();
  const [text, setText] = useState("");
  const lastTick = useRef(0);
  const lastAt = useRef(0);

  useEffect(() => {
    lastTick.current = viewTick;
  }, [runner]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!runner || !playing || viewTick < runner.headTick) {
      lastTick.current = viewTick;
      return;
    }
    if (Date.now() - lastAt.current < MIN_GAP_MS) return;
    const fresh = runner.simEvents.filter((e) => e.tick > lastTick.current && e.tick <= viewTick && ANNOUNCED.has(e.type) && !e.hidden);
    lastTick.current = viewTick;
    const latest = fresh.at(-1);
    if (!latest) return;
    lastAt.current = Date.now();
    setText(eventMessage(latest, locale, runner.scenario));
  }, [runner, rev, viewTick, playing, locale]);

  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true">
      {text}
    </div>
  );
}

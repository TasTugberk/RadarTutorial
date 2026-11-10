"use client";
import { ChevronFirst, ChevronLast, ClipboardCheck, Pause, Play, Radio, SkipBack, SkipForward } from "lucide-react";
import { useMemo } from "react";
import { Select } from "@/components/ui/Fields";
import { Badge, ButtonLink, IconButton, Kbd, cx } from "@/components/ui/primitives";
import { TICK_S, fmtSimTime, tickToTime } from "@/lib/domain/units";
import { useRunner } from "@/store/hooks";
import { SPEEDS, useSim } from "@/store/sim";
import { messages, useLocale, useMessages } from "@/i18n";

const M = messages({
  en: {
    controls: "Playback controls",
    backScan: (s: string) => `Step back one scan (${s} s) — Shift+←`,
    backTick: "Step back one tick (0.1 s) — ←",
    pauseTitle: "Pause (Space)",
    startTitle: "Start (Space)",
    resumeTitle: "Resume (Space)",
    pause: "Pause",
    start: "Start",
    resume: "Resume",
    fwdTick: "Step forward one tick (0.1 s) — →",
    fwdScan: (s: string) => `Step forward one scan (${s} s) — Shift+→`,
    speed: "Playback speed",
    recorded: "Recorded portion of the session",
    seek: "Seek within the recorded session",
    seekValue: (view: string, head: string) => `${view}, recorded up to ${head}`,
    headTitle: "Recorded head / scenario duration",
    head: "head",
    replay: (s: string) => `Replay −${s} s`,
    goLiveTitle: "Jump to the live head (L)",
    goLive: "Go live",
    openDebrief: "Open the debrief",
    spaceKey: "Space",
    play: "play",
    step: "step",
    liveKey: "live",
  },
  tr: {
    controls: "Oynatma denetimleri",
    backScan: (s: string) => `Bir tarama geri (${s} s) — Shift+←`,
    backTick: "Bir adım geri (0.1 s) — ←",
    pauseTitle: "Duraklat (Boşluk)",
    startTitle: "Başlat (Boşluk)",
    resumeTitle: "Sürdür (Boşluk)",
    pause: "Duraklat",
    start: "Başlat",
    resume: "Sürdür",
    fwdTick: "Bir adım ileri (0.1 s) — →",
    fwdScan: (s: string) => `Bir tarama ileri (${s} s) — Shift+→`,
    speed: "Oynatma hızı",
    recorded: "Oturumun kaydedilmiş kısmı",
    seek: "Kayıtlı oturumda zamana git",
    seekValue: (view: string, head: string) => `${view}; kayıt ${head} anına kadar`,
    headTitle: "Kaydın ulaştığı an / senaryo süresi",
    head: "kayıt",
    replay: (s: string) => `Yeniden oynatma −${s} s`,
    goLiveTitle: "Canlı görüntüye dön (L)",
    goLive: "Canlıya dön",
    openDebrief: "Değerlendirmeyi aç",
    spaceKey: "Boşluk",
    play: "oynat",
    step: "adım",
    liveKey: "canlı",
  },
});

const MARKER_TYPES = new Set(["TRACK_CONFIRMED", "TRACK_LOST", "ASSOCIATION_AMBIGUITY", "PARAMETER_CHANGED", "UNRESOLVED_TARGETS", "ANOMALY_FLAGGED", "CLUTTER_PATCH_CHANGED", "JAM_STROBE", "BURN_THROUGH", "EMITTER_IDENTIFIED", "EMITTER_UNKNOWN"]);

export function PlaybackBar() {
  const { runner, rev } = useRunner();
  const viewTick = useSim((s) => s.viewTick);
  const playing = useSim((s) => s.playing);
  const speed = useSim((s) => s.speed);
  const revealed = useSim((s) => s.revealed);
  const { togglePlay, step, setSpeed, seek, goLive } = useSim.getState();
  const m = useMessages(M);
  const locale = useLocale();

  const markers = useMemo(() => {
    if (!runner) return [];
    return runner.eventsUpTo(runner.headTick, revealed).filter((e) => MARKER_TYPES.has(e.type)).slice(-400);
  }, [runner, rev, revealed]); // eslint-disable-line react-hooks/exhaustive-deps

  // Jamming drawn as spans of its true duration, so "how long was it jammed" reads off the timeline.
  const jamSpans = useMemo(() => {
    if (!runner) return [];
    const open = new Map<string, number>();
    const spans: { id: string; from: number; to: number }[] = [];
    for (const e of runner.eventsUpTo(runner.headTick, revealed)) {
      const id = e.refs.jammerIds?.[0];
      if (!id) continue;
      if (e.type === "JAMMING_STARTED") open.set(id, e.tick);
      if (e.type === "JAMMING_STOPPED" && open.has(id)) {
        spans.push({ id: `${id}-${e.tick}`, from: open.get(id)!, to: e.tick });
        open.delete(id);
      }
    }
    for (const [id, from] of open) spans.push({ id: `${id}-open`, from, to: runner.headTick });
    return spans;
  }, [runner, rev, revealed]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!runner) return null;
  const head = runner.headTick;
  const total = runner.durationTicks;
  const replay = viewTick < head;
  const finished = runner.completed && !replay;
  const scanTicks = Math.round(runner.config.scan.scanPeriodS / TICK_S);
  const pct = (t: number) => `${(t / total) * 100}%`;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-line bg-surface px-3 py-1.5">
      <div className="flex items-center gap-0.5" role="group" aria-label={m.controls}>
        <IconButton icon={ChevronFirst} label={m.backScan((scanTicks * TICK_S).toFixed(1))} onClick={() => step(-scanTicks)} disabled={viewTick === 0} />
        <IconButton icon={SkipBack} label={m.backTick} onClick={() => step(-1)} disabled={viewTick === 0} />
        {finished ? (
          <ButtonLink href="/analyze/debrief" variant="primary" icon={ClipboardCheck} className="mx-1">
            {m.openDebrief}
          </ButtonLink>
        ) : (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? m.pauseTitle : viewTick === 0 ? m.startTitle : m.resumeTitle}
            title={playing ? m.pauseTitle : viewTick === 0 ? m.startTitle : m.resumeTitle}
            className="mx-1 inline-flex h-8 items-center gap-1.5 rounded border border-transparent bg-accent px-3 text-sm font-semibold text-on-accent hover:bg-accent-strong"
          >
            {playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
            <span className={cx("text-left", locale === "tr" ? "w-16" : "w-12")}>{playing ? m.pause : viewTick === 0 ? m.start : m.resume}</span>
          </button>
        )}
        <IconButton icon={SkipForward} label={m.fwdTick} onClick={() => step(1)} disabled={runner.completed && viewTick >= head} />
        <IconButton icon={ChevronLast} label={m.fwdScan((scanTicks * TICK_S).toFixed(1))} onClick={() => step(scanTicks)} disabled={runner.completed && viewTick >= head} />
      </div>
      <Select
        label={m.speed}
        value={String(speed)}
        onChange={(v) => setSpeed(Number(v))}
        options={SPEEDS.map((s) => ({ value: String(s), label: `${s}×` }))}
      />
      <div className="flex min-w-[240px] flex-1 items-center gap-2">
        <span className="font-cond text-sm font-medium text-fg tabular">{fmtSimTime(tickToTime(viewTick))}</span>
        <div className="relative h-7 flex-1">
          <div className="absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-sm bg-bg ring-1 ring-line" />
          <div className="absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-sm bg-accent/35" style={{ width: pct(head) }} title={m.recorded} />
          {jamSpans.map((j) => (
            <span key={j.id} aria-hidden className="pointer-events-none absolute bottom-0 h-1 rounded-[1px] opacity-70" style={{ left: pct(j.from), width: pct(j.to - j.from), background: "var(--scope-jam)" }} />
          ))}
          {markers.map((m) => (
            <span
              key={m.id}
              aria-hidden
              className={cx(
                "pointer-events-none absolute top-0.5 h-1.5 w-px",
                m.severity === "warning" || m.severity === "error" ? "bg-warn" : m.origin === "operator" ? "bg-select" : "bg-muted/70",
              )}
              style={{ left: pct(m.tick) }}
            />
          ))}
          <input
            type="range"
            min={0}
            max={total}
            step={1}
            value={viewTick}
            aria-label={m.seek}
            aria-valuetext={m.seekValue(fmtSimTime(tickToTime(viewTick)), fmtSimTime(tickToTime(head)))}
            onChange={(e) => seek(Math.min(Number(e.target.value), head))}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
          <div className="pointer-events-none absolute top-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-fg" style={{ left: pct(viewTick) }} />
        </div>
        <span className="font-cond text-xs text-muted tabular" title={m.headTitle}>
          {replay && `${m.head} ${fmtSimTime(tickToTime(head)).slice(5)} `}/ {fmtSimTime(runner.scenario.durationS).slice(5)}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {/* Session status lives in the top bar; here only the replay offset and the way back. */}
        {replay && (
          <>
            <Badge tone="warn">{m.replay(((head - viewTick) * TICK_S).toFixed(1))}</Badge>
            <button type="button" onClick={goLive} className="inline-flex h-7 items-center gap-1 rounded border border-line-strong bg-raised px-2 text-xs hover:bg-hover" title={m.goLiveTitle}>
              <Radio size={13} aria-hidden /> {m.goLive}
            </button>
          </>
        )}
        <span className="hidden text-xs text-muted 2xl:inline">
          <Kbd>{m.spaceKey}</Kbd> {m.play} · <Kbd>←</Kbd>/<Kbd>→</Kbd> {m.step} · <Kbd>L</Kbd> {m.liveKey}
        </span>
      </div>
    </div>
  );
}

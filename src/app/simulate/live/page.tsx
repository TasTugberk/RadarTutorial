"use client";
import { Inspector } from "@/components/inspector/Inspector";
import { PlaybackBar } from "@/components/playback/PlaybackBar";
import { LessonObjectives } from "@/components/radar/LessonRail";
import { LiveAnnouncer } from "@/components/radar/LiveAnnouncer";
import { LiveDock } from "@/components/radar/LiveDock";
import { RadarScope } from "@/components/radar/RadarScope";
import { ScopeLegend, ScopeToolbar } from "@/components/radar/ScopeToolbar";
import { NoSession } from "@/components/shell/NoSession";
import { Splitter } from "@/components/ui/Splitter";
import { useLocalizedScenario } from "@/i18n/content/scenarios";
import { useRunner } from "@/store/hooks";
import { useUi } from "@/store/ui";
import { messages, useMessages } from "@/i18n";

const M = messages({
  en: {
    noSessionWhat: "the Live Radar workspace",
    title: (name: string) => `Live Radar: ${name}`,
    scope: "Radar scope",
    rail: "Objectives and inspector",
    resizeRail: "Resize objectives and inspector",
    inspector: "Inspector",
    inspectorScroll: "Inspector details",
    resizeDock: "Resize lower panel",
    dock: "Lower panel: briefing, understanding check and session data",
  },
  tr: {
    noSessionWhat: "Canlı Radar çalışma alanı",
    title: (name: string) => `Canlı Radar: ${name}`,
    scope: "Radar ekranı",
    rail: "Görevler ve denetçi",
    resizeRail: "Görevler ve denetçi panelini yeniden boyutlandır",
    inspector: "Denetçi",
    inspectorScroll: "Denetçi ayrıntıları",
    resizeDock: "Alt paneli yeniden boyutlandır",
    dock: "Alt panel: brifing, anlama soruları ve oturum verisi",
  },
});

export default function LiveRadarPage() {
  const { runner } = useRunner();
  const ui = useUi();
  const m = useMessages(M);
  const scenario = useLocalizedScenario(runner?.scenario ?? null);
  if (!runner || !scenario) {
    return (
      <div className="p-6">
        <NoSession what={m.noSessionWhat} />
      </div>
    );
  }
  return (
    <div className="flex min-h-[620px] flex-col lg:h-full">
      <h1 className="sr-only">{m.title(`${scenario.id} ${scenario.name}`)}</h1>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* The scope is the lesson: it keeps the largest share at every width. */}
        <section aria-label={m.scope} className="flex min-h-[460px] min-w-0 flex-1 flex-col lg:min-h-0 lg:min-w-[420px]">
          <ScopeToolbar />
          <div className="relative min-h-0 flex-1 bg-bg">
            <RadarScope legend={<ScopeLegend />} />
          </div>
        </section>

        {ui.inspectorOpen && (
          <>
            <div className="hidden lg:flex">
              <Splitter orientation="vertical" label={m.resizeRail} value={ui.rightWidth} min={300} max={520} invert onChange={(v) => ui.set({ rightWidth: v })} />
            </div>
            <aside aria-label={m.rail} className="flex min-w-0 flex-col border-t border-line bg-surface lg:min-h-0 lg:w-[var(--rw)] lg:shrink-0 lg:border-t-0" style={{ ["--rw" as string]: `${ui.rightWidth}px` }}>
              <LessonObjectives />
              <h2 className="border-y border-line px-3 py-1.5 text-base font-semibold text-fg">{m.inspector}</h2>
              {/* Focusable so keyboard users can scroll long inspector content. */}
              <div tabIndex={0} aria-label={m.inspectorScroll} className="min-h-0 flex-1 overflow-auto focus-visible:outline-offset-[-2px]">
                <Inspector />
              </div>
            </aside>
          </>
        )}
      </div>

      <PlaybackBar />

      {ui.dockOpen && (
        <>
          <Splitter orientation="horizontal" label={m.resizeDock} value={ui.dockHeight} min={140} max={480} invert onChange={(v) => ui.set({ dockHeight: v })} />
          <section aria-label={m.dock} className="shrink-0 bg-surface" style={{ height: ui.dockHeight }}>
            <LiveDock />
          </section>
        </>
      )}
      <LiveAnnouncer />
    </div>
  );
}

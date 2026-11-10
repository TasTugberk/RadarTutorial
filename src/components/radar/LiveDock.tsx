"use client";
import Link from "next/link";
import { useMemo } from "react";
import { XYChart } from "@/components/charts/XYChart";
import { ObjLink } from "@/components/inspector/common";
import { QuizPanel } from "@/components/learn/QuizPanel";
import { DetectionsTable, EmittersTable, EventsTable, TracksTable } from "@/components/tables/SessionTables";
import { ScenarioIntentView } from "@/components/ui/PageIntent";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/primitives";
import { messages, useMessages } from "@/i18n";
import { useLocalizedScenario, useScenarioIntent } from "@/i18n/content/scenarios";
import { useRunner, useScenarioFeatures, useViewFrame, useViewTick } from "@/store/hooks";
import { useSim } from "@/store/sim";
import { type DockTab, useUi } from "@/store/ui";

const M = messages({
  en: {
    tabScenario: "Briefing",
    tabQuiz: "Check understanding",
    tabTracks: "Tracks",
    tabDetections: "Detections",
    tabEvents: "Events",
    tabEmitters: "ES emitters",
    tabSignal: "Signal preview",
    briefing: "Briefing",
    seedLine: (seed: number, dur: number) => `Seed ${seed} · duration ${dur} s`,
    paTitle: "Pulse amplitude, last 10 s",
    paPurpose: "PDW-style records from the passive receiver. Peaks are the emitter main beam sweeping past the receiver.",
    modulation: (k: string) => `modulation: ${k}`,
    noRecords: "No PDW-style records in the last 10 s. Run the scenario: records appear when an emitter's beam reaches the passive receiver.",
    signalNote: "Click a point to inspect its record. The full workbench adds emitter tracks, I/Q, spectrum, spectrogram and the record table, all driven by the same session data.",
    openSignal: "Open Signal Analysis Workbench →",
    selected: "Selected:",
  },
  tr: {
    tabScenario: "Brifing",
    tabQuiz: "Bilgi kontrolü",
    tabTracks: "İzler",
    tabDetections: "Tespitler",
    tabEvents: "Olaylar",
    tabEmitters: "ED yayıcıları",
    tabSignal: "Sinyal önizleme",
    briefing: "Brifing",
    seedLine: (seed: number, dur: number) => `Tohum ${seed} · süre ${dur} s`,
    paTitle: "Darbe genliği (son 10 s)",
    paPurpose: "Pasif alıcının ürettiği PDW benzeri kayıtlar. Tepeler, yayıcının ana hüzmesinin alıcıyı taradığı anlara karşılık gelir.",
    modulation: (k: string) => `modülasyon: ${k}`,
    noRecords: "Son 10 s içinde PDW benzeri kayıt yok. Senaryoyu çalıştırın; bir yayıcının hüzmesi pasif alıcıya ulaştığında kayıtlar görünür.",
    signalNote: "Bir noktaya tıklayarak o kaydı inceleyebilirsiniz. Tam tezgâhta bunlara ek olarak yayıcı izleri, I/Q, spektrum, spektrogram ve kayıt tablosu bulunur; hepsi aynı oturum verisini kullanır.",
    openSignal: "Sinyal Analizi Tezgâhı'nı aç →",
    selected: "Seçili:",
  },
});

export function LiveDock() {
  const m = useMessages(M);
  const tab = useUi((s) => s.dockTab);
  const set = useUi((s) => s.set);
  const { runner } = useRunner();
  const frame = useViewFrame();
  const features = useScenarioFeatures();
  const hasQuiz = !!runner && !runner.scenario.custom;
  const available: DockTab[] = ["scenario", ...(hasQuiz ? (["quiz"] as const) : []), "tracks", "detections", "events", ...(features.emitters ? (["emitters", "signal"] as const) : [])];
  const active = available.includes(tab) ? tab : "scenario";
  const lesson = active === "scenario" || active === "quiz" || active === "signal";
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="overflow-x-auto border-b border-line px-2">
        <Tabs<DockTab>
          idPrefix="dock"
          size="sm"
          value={active}
          onChange={(v) => set({ dockTab: v })}
          tabs={[
            { id: "scenario", label: m.tabScenario },
            ...(hasQuiz ? [{ id: "quiz" as const, label: m.tabQuiz }] : []),
            { id: "tracks", label: m.tabTracks, count: frame?.tracks.length ?? 0, separatorBefore: true },
            { id: "detections", label: m.tabDetections },
            { id: "events", label: m.tabEvents },
            ...(features.emitters
              ? [
                  { id: "emitters" as const, label: m.tabEmitters, count: frame?.esTracks.length ?? 0 },
                  { id: "signal" as const, label: m.tabSignal, separatorBefore: true },
                ]
              : []),
          ]}
        />
      </div>
      {/* Keyed by tab so each tab opens at its top; lesson tabs scroll and are focusable for keyboard scrolling. */}
      <TabPanel key={active} idPrefix="dock" id={active} className={lesson ? "min-h-0 flex-1 overflow-auto focus-visible:outline-offset-[-2px]" : "min-h-0 flex-1"} tabIndex={lesson ? 0 : undefined}>
        {active === "scenario" && <BriefingTab />}
        {active === "quiz" && runner && (
          <div className="max-w-4xl p-3">
            <QuizPanel scenarioId={runner.scenario.id} compact />
          </div>
        )}
        {active === "tracks" && <TracksTable />}
        {active === "detections" && <DetectionsTable />}
        {active === "events" && <EventsTable />}
        {active === "emitters" && <EmittersTable />}
        {active === "signal" && <SignalPreview />}
      </TabPanel>
    </div>
  );
}

function BriefingTab() {
  const m = useMessages(M);
  const { runner } = useRunner();
  const s = useLocalizedScenario(runner?.scenario ?? null);
  const intent = useScenarioIntent(s);
  if (!runner || !s) return null;
  return (
    <div className="grid gap-x-10 gap-y-4 px-4 py-3 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      {intent && (
        <div className="max-w-5xl">
          <ScenarioIntentView intent={intent} />
        </div>
      )}
      <div className="max-w-[75ch] space-y-2">
        <h3 className="text-sm font-semibold text-fg">{m.briefing}</h3>
        <p className="text-sm leading-relaxed text-fg/90">{s.briefing}</p>
        <div className="flex flex-wrap gap-1.5">
          {s.concepts.map((c) => (
            <Badge key={c}>{c}</Badge>
          ))}
        </div>
        <p className="text-xs text-muted">
          {m.seedLine(s.seed, s.durationS)} · {s.completionCriteria}
        </p>
      </div>
    </div>
  );
}

function SignalPreview() {
  const m = useMessages(M);
  const { runner, rev } = useRunner();
  const tick = useViewTick();
  const selection = useSim((s) => s.selection);
  const data = useMemo(() => {
    if (!runner) return null;
    const from = Math.max(0, tick - 100);
    const recs = runner.recordsBetween(from, tick);
    return recs.filter((_, i) => i % 2 === 0);
  }, [runner, tick, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!runner || !data) return null;
  const byMod = new Map<string, { x: number; y: number; id: string }[]>();
  for (const p of data) {
    const arr = byMod.get(p.modulation) ?? [];
    arr.push({ x: p.toaS, y: p.paDbm, id: p.id });
    byMod.set(p.modulation, arr);
  }
  const colors: Record<string, string> = { none: "var(--chart-1)", lfm: "var(--chart-5)", barker13: "var(--chart-3)" };
  const shapes: Record<string, "circle" | "square" | "triangle"> = { none: "circle", lfm: "square", barker13: "triangle" };
  return (
    <div className="grid gap-3 p-3 lg:grid-cols-[1fr_260px]">
      <XYChart
        title={m.paTitle}
        purpose={m.paPurpose}
        xLabel="TOA"
        xUnit="s"
        yLabel="PA"
        yUnit="dBm"
        height={150}
        cursorX={tick / 10}
        series={[...byMod.entries()].map(([k, pts]) => ({ id: k, name: m.modulation(k), kind: "scatter", color: colors[k] ?? "var(--color-muted)", shape: shapes[k], points: pts }))}
        onPointClick={(_, p) => p.id && useSim.getState().select({ kind: "record", id: p.id })}
        emptyText={m.noRecords}
      />
      <div className="text-xs text-muted">
        <p>{m.signalNote}</p>
        <Link href="/analyze/signal" className="mt-2 inline-block text-accent hover:underline">
          {m.openSignal}
        </Link>
        {selection?.kind === "record" && (
          <p className="mt-2">
            {m.selected} <ObjLink id={selection.id} />
          </p>
        )}
      </div>
    </div>
  );
}

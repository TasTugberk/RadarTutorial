"use client";
import { Play, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { XYChart } from "@/components/charts/XYChart";
import { CourseProgress } from "@/components/lessons/CourseProgress";
import { useStartScenario } from "@/components/shell/useStartScenario";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { DataTable } from "@/components/ui/DataTable";
import { Badge, Button, EmptyState, KV, PageHeader, Panel } from "@/components/ui/primitives";
import { fmtDateTime, messages, useLocale, useMessages } from "@/i18n";
import { quizFor, quizKey } from "@/i18n/content/quiz";
import { conceptLabel, scenarioName, useLocalizedScenario, useLocalizedScenarios } from "@/i18n/content/scenarios";
import { fmtDuration } from "@/lib/domain/units";
import { recommendedScenario, scenarioObjectiveIds } from "@/lib/sim/paths";
import { BUILTIN_SCENARIOS } from "@/lib/sim/scenarios";
import { type ScenarioResult, usePrefs } from "@/store/prefs";
import { toast } from "@/store/toast";

const M = messages({
  en: {
    title: "Training Progress",
    description: "Progress is based on completed lessons, objectives, understanding checks and recorded scenario results, stored locally in this browser.",
    reset: "Reset progress",
    scenarios: "Scenarios",
    colScenario: "Scenario",
    colObjectives: "Objectives",
    colChecks: "Understanding checks",
    colRuns: "Completed runs",
    colBest: "Best expected-outcome match",
    next: "Suggested next scenario",
    start: "Start",
    nextWhy: "The first built-in scenario whose objectives or understanding checks are incomplete.",
    chartTitle: "Results over time",
    chartPurpose: "Each completed run: fraction of required objectives met and of expected outcomes matched.",
    run: "Run",
    fraction: "Fraction",
    objMet: "Objectives met",
    expMatched: "Expected outcomes matched",
    noRuns: "No completed runs yet. Run a scenario to its end.",
    concepts: "Concepts practised",
    noneYet: "None yet",
    noneYetBody: "Concepts are recorded when you complete scenarios.",
    runsTitle: "Completed runs",
    colSession: "Session",
    colDuration: "Duration",
    colExpected: "Expected",
    colSummary: "Summary",
    summary: (t: number, f: number, s: number) => `${t} tracked · ${f} false tracks · ${s} swaps`,
    colCompleted: "Completed",
    noCompleted: "No completed runs.",
    investigations: "Saved investigations",
    saved: "Saved sessions",
    withFlags: "With anomaly flags",
    openSaved: "Open Saved Sessions →",
    confirmTitle: "Reset training progress?",
    confirmBody: "Lesson tasks and answers, completed objectives, understanding checks, glossary marks, page visits, scenario results and recently inspected items are cleared. Saved sessions and custom scenarios are kept.",
    cleared: "Training progress cleared. Saved sessions were kept.",
  },
  tr: {
    title: "Eğitim İlerlemesi",
    description: "İlerleme; tamamladığınız derslerden, görevlerden, anlama sorularından ve kaydedilen senaryo sonuçlarından hesaplanır. Tüm ilerleme bilgisi bu tarayıcıda yerel olarak tutulur.",
    reset: "İlerlemeyi sıfırla",
    scenarios: "Senaryolar",
    colScenario: "Senaryo",
    colObjectives: "Görevler",
    colChecks: "Anlama soruları",
    colRuns: "Tamamlanan koşum",
    colBest: "En iyi beklenen sonuç uyumu",
    next: "Sıradaki önerilen senaryo",
    start: "Başlat",
    nextWhy: "Görevleri ya da anlama soruları eksik kalan ilk yerleşik senaryo.",
    chartTitle: "Sonuçların gelişimi",
    chartPurpose: "Tamamlanan her koşumda karşılanan zorunlu görevlerin ve uyuşan beklenen sonuçların oranı.",
    run: "Koşum",
    fraction: "Oran",
    objMet: "Karşılanan görevler",
    expMatched: "Uyuşan beklenen sonuçlar",
    noRuns: "Henüz tamamlanan koşum yok. Bir senaryoyu sonuna kadar çalıştırın.",
    concepts: "Çalışılan kavramlar",
    noneYet: "Henüz yok",
    noneYetBody: "Senaryoları tamamladıkça çalıştığınız kavramlar burada kaydedilir.",
    runsTitle: "Tamamlanan koşumlar",
    colSession: "Oturum",
    colDuration: "Süre",
    colExpected: "Beklenen",
    colSummary: "Özet",
    summary: (t: number, f: number, s: number) => `${t} izlendi · ${f} yanlış iz · ${s} kimlik karışması`,
    colCompleted: "Tamamlanma",
    noCompleted: "Tamamlanan koşum yok.",
    investigations: "Kayıtlı incelemeler",
    saved: "Kayıtlı oturum",
    withFlags: "Anomali işaretli",
    openSaved: "Kayıtlı Oturumlar'ı aç →",
    confirmTitle: "Eğitim ilerlemesi sıfırlansın mı?",
    confirmBody: "Ders görevleri ve yanıtları, tamamlanan senaryo görevleri, anlama soruları, sözlük işaretleri, sayfa ziyaretleri, senaryo sonuçları ve son incelenen öğeler silinir. Kayıtlı oturumlara ve özel senaryolara dokunulmaz.",
    cleared: "Eğitim ilerlemesi silindi. Kayıtlı oturumlar korundu.",
  },
});

export default function ProgressPage() {
  const m = useMessages(M);
  const locale = useLocale();
  const results = usePrefs((s) => s.results);
  const done = usePrefs((s) => s.objectivesDone);
  const saved = usePrefs((s) => s.savedSessions);
  const clear = usePrefs((s) => s.clearProgress);
  const [confirm, setConfirm] = useState(false);
  const { start, dialog } = useStartScenario();
  const nextRaw = recommendedScenario(done);
  const next = useLocalizedScenario(nextRaw);
  const scenarios = useLocalizedScenarios(BUILTIN_SCENARIOS);

  const concepts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of results) for (const c of r.conceptsPracticed) counts.set(c, (counts.get(c) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [results]);
  const chrono = [...results].reverse();

  return (
    <div>
      <PageHeader
        title={m.title}
        description={m.description}
        actions={
          <Button size="sm" variant="ghost" icon={RotateCcw} onClick={() => setConfirm(true)} disabled={!results.length && !Object.keys(done).length}>
            {m.reset}
          </Button>
        }
      />
      <div className="grid gap-4 p-5 xl:grid-cols-3">
        <CourseProgress className="xl:col-span-3" />
        <Panel title={m.scenarios} className="xl:col-span-2" bodyClassName="p-0">
          <table className="w-full text-xs">
            <thead className="bg-raised text-left text-muted">
              <tr>
                <th className="px-3 py-1.5 font-medium">{m.colScenario}</th>
                <th className="px-3 py-1.5 font-medium">{m.colObjectives}</th>
                <th className="px-3 py-1.5 font-medium">{m.colChecks}</th>
                <th className="px-3 py-1.5 text-right font-medium">{m.colRuns}</th>
                <th className="px-3 py-1.5 font-medium">{m.colBest}</th>
              </tr>
            </thead>
            <tbody>
              {scenarios.map((s) => {
                const ids = scenarioObjectiveIds(s.id).filter((id) => !id.startsWith("quiz:"));
                const quiz = quizFor(s.id).map((q) => quizKey(q.id));
                const met = ids.filter((id) => done[id]).length;
                const answered = quiz.filter((id) => done[id]).length;
                const runs = results.filter((r) => r.scenarioId === s.id);
                const best = runs.reduce<ScenarioResult | null>((b, r) => (!b || r.expectedMet > b.expectedMet ? r : b), null);
                return (
                  <tr key={s.id} className="border-t border-line/60">
                    <td className="px-3 py-1.5">
                      <Link href={`/learn/scenarios?focus=${s.id}`} className="hover:text-accent">
                        <span className="font-mono text-faint">{s.id}</span> {s.name}
                      </Link>
                    </td>
                    <td className="px-3 py-1.5">
                      <Badge tone={met === ids.length ? "ok" : met ? "warn" : "neutral"}>
                        {met}/{ids.length}
                      </Badge>
                    </td>
                    <td className="px-3 py-1.5">
                      <Badge tone={answered === quiz.length ? "ok" : answered ? "warn" : "neutral"}>
                        {answered}/{quiz.length}
                      </Badge>
                    </td>
                    <td className="px-3 py-1.5 text-right font-mono">{runs.length}</td>
                    <td className="px-3 py-1.5 text-muted">{best ? `${best.expectedMet}/${best.expectedTotal}` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
        <Panel title={m.next}>
          <p className="text-sm">
            <span className="font-mono text-faint">{next.id}</span> {next.name}
          </p>
          <p className="mt-1 text-xs text-muted">{next.purpose}</p>
          <Button className="mt-3" variant="primary" icon={Play} onClick={() => start(nextRaw)}>
            {m.start}
          </Button>
          <p className="mt-2 text-2xs text-faint">{m.nextWhy}</p>
        </Panel>

        <div className="xl:col-span-2">
          <XYChart
            title={m.chartTitle}
            purpose={m.chartPurpose}
            xLabel={m.run}
            xUnit="#"
            yLabel={m.fraction}
            yUnit="0–1"
            yDomain={[0, 1.05]}
            xDomain={[0.5, Math.max(1, chrono.length) + 0.5]}
            formatX={(v) => (Number.isInteger(v) ? String(v) : "")}
            series={[
              { id: "obj", name: m.objMet, kind: "line", color: "var(--chart-1)", points: chrono.map((r, i) => ({ x: i + 1, y: r.objectivesTotal ? r.objectivesMet / r.objectivesTotal : 0, id: r.id })) },
              { id: "exp", name: m.expMatched, kind: "line", color: "var(--chart-5)", dashed: true, points: chrono.map((r, i) => ({ x: i + 1, y: r.expectedTotal ? r.expectedMet / r.expectedTotal : 0, id: r.id })) },
            ]}
            emptyText={m.noRuns}
            height={190}
          />
        </div>
        <Panel title={m.concepts}>
          {concepts.length ? (
            <ul className="space-y-1 text-xs">
              {concepts.map(([c, n]) => (
                <li key={c} className="flex justify-between">
                  <span>{conceptLabel(c, locale)}</span>
                  <span className="font-mono text-muted">{n}×</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title={m.noneYet}>{m.noneYetBody}</EmptyState>
          )}
        </Panel>

        <Panel title={m.runsTitle} className="xl:col-span-2" bodyClassName="p-0">
          <DataTable<ScenarioResult>
            label={m.runsTitle}
            rows={results}
            rowKey={(r) => r.id}
            columns={[
              { key: "s", header: m.colScenario, render: (r) => <span><span className="font-mono text-faint">{r.scenarioId}</span> {scenarioName(r.scenarioId, r.scenarioName, locale)}</span> },
              { key: "ses", header: m.colSession, mono: true, render: (r) => <span className="text-muted">{r.sessionId}</span> },
              { key: "d", header: m.colDuration, align: "right", mono: true, render: (r) => fmtDuration(r.durationS) },
              { key: "o", header: m.colObjectives, render: (r) => `${r.objectivesMet}/${r.objectivesTotal}` },
              { key: "e", header: m.colExpected, render: (r) => `${r.expectedMet}/${r.expectedTotal}` },
              { key: "sum", header: m.colSummary, render: (r) => <span className="text-muted">{m.summary(r.summary.confirmedTrueTracks, r.summary.falseConfirmedTracks, r.summary.idSwaps)}</span> },
              { key: "at", header: m.colCompleted, render: (r) => <span className="text-muted">{fmtDateTime(r.completedAt)}</span> },
            ]}
            empty={<p className="px-3 text-center text-xs text-faint">{m.noCompleted}</p>}
          />
        </Panel>
        <Panel title={m.investigations}>
          <KV cols={1} items={[{ k: m.saved, v: saved.length }, { k: m.withFlags, v: saved.filter((s) => s.anomalyFlags.length).length }]} />
          <Link href="/personal/sessions" className="mt-2 inline-block text-xs text-accent hover:underline">
            {m.openSaved}
          </Link>
        </Panel>
      </div>
      {dialog}
      <ConfirmDialog
        open={confirm}
        title={m.confirmTitle}
        danger
        confirmLabel={m.reset}
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          clear();
          setConfirm(false);
          toast("info", m.cleared);
        }}
      >
        {m.confirmBody}
      </ConfirmDialog>
    </div>
  );
}

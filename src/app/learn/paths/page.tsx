"use client";
import { BookText, CheckCircle2, Circle, FileText, Play, School } from "lucide-react";
import Link from "next/link";
import { useStartScenario } from "@/components/shell/useStartScenario";
import { Badge, Button, PageHeader, Panel } from "@/components/ui/primitives";
import { messages, useLocale, useMessages } from "@/i18n";
import { useGlossary } from "@/i18n/content/glossary";
import { useLearningPaths } from "@/i18n/content/paths";
import { scenarioObjectiveIds, stepDone } from "@/lib/sim/paths";
import { findScenario } from "@/lib/sim/scenarios";
import { usePrefs } from "@/store/prefs";

const M = messages({
  en: {
    title: "Learning Paths",
    description:
      "Ordered topics that link lessons, scenarios, pages and glossary concepts. A step is complete when its lesson's tasks and questions are done, its scenario's objectives and understanding checks are done, its page has been visited, or its concepts are marked as read.",
    steps: (n: number, total: number) => `${n}/${total} steps`,
    complete: "complete",
    notComplete: "not complete",
    progress: (n: number, total: number) => `Objectives and checks: ${n}/${total} completed`,
    start: "Start",
    open: "Open",
    read: "Read",
  },
  tr: {
    title: "Öğrenme Yolları",
    description:
      "Dersleri, senaryoları, sayfaları ve sözlük kavramlarını birbirine bağlayan sıralı konular. Dersinin görevleri ve soruları tamamlandığında, senaryosunun görevleri ve anlama soruları bitirildiğinde, sayfası ziyaret edildiğinde ya da kavramları okundu olarak işaretlendiğinde adım tamamlanmış sayılır.",
    steps: (n: number, total: number) => `${n}/${total} adım`,
    complete: "tamamlandı",
    notComplete: "tamamlanmadı",
    progress: (n: number, total: number) => `Görevler ve sorular: ${n}/${total} tamamlandı`,
    start: "Başlat",
    open: "Aç",
    read: "Oku",
  },
});

const KIND = {
  en: { lesson: "lesson", scenario: "scenario", page: "page", concept: "concept" },
  tr: { lesson: "ders", scenario: "senaryo", page: "sayfa", concept: "kavram" },
} as const;

export default function LearningPathsPage() {
  const m = useMessages(M);
  const kinds = KIND[useLocale()];
  const paths = useLearningPaths();
  const { byId } = useGlossary();
  const done = usePrefs((s) => s.objectivesDone);
  const { start, dialog } = useStartScenario();
  return (
    <div>
      <PageHeader title={m.title} description={m.description} />
      <div className="grid gap-4 p-5 xl:grid-cols-2">
        {paths.map((p) => {
          const n = p.steps.filter((s) => stepDone(s, done, scenarioObjectiveIds)).length;
          return (
            <Panel key={p.id} id={p.id} title={p.title} subtitle={`${p.audience} · ${m.steps(n, p.steps.length)}`}>
              <p className="mb-3 text-xs text-muted">{p.summary}</p>
              <ol className="space-y-2">
                {p.steps.map((s, i) => {
                  const ok = stepDone(s, done, scenarioObjectiveIds);
                  return (
                    <li key={s.id} className="flex gap-3 rounded border border-line bg-raised/40 p-2.5">
                      <span className="mt-0.5 shrink-0">{ok ? <CheckCircle2 size={16} className="text-ok" aria-label={m.complete} /> : <Circle size={16} className="text-faint" aria-label={m.notComplete} />}</span>
                      <div className="min-w-0 flex-1 text-xs">
                        <p className="font-medium">
                          {i + 1}. {s.title} <Badge>{kinds[s.kind]}</Badge>
                        </p>
                        <p className="mt-0.5 text-muted">{s.why}</p>
                        {s.kind === "concept" && (
                          <p className="mt-1 text-2xs text-faint">
                            {s.glossaryIds.map((g, k) => (
                              <span key={g}>
                                {k > 0 && " · "}
                                <Link href={`/glossary#${g}`} className={done[`glossary:${g}`] ? "text-ok hover:underline" : "text-accent hover:underline"}>
                                  {byId.get(g)?.term}
                                  {done[`glossary:${g}`] ? " ✓" : ""}
                                </Link>
                              </span>
                            ))}
                          </p>
                        )}
                        {s.kind === "scenario" && (
                          <p className="mt-1 text-2xs text-faint">{m.progress(scenarioObjectiveIds(s.scenarioId).filter((id) => done[id]).length, scenarioObjectiveIds(s.scenarioId).length)}</p>
                        )}
                      </div>
                      <div className="shrink-0">
                        {s.kind === "scenario" ? (
                          <Button
                            size="sm"
                            icon={Play}
                            onClick={() => {
                              const scn = findScenario(s.scenarioId);
                              if (scn) start(scn);
                            }}
                          >
                            {m.start}
                          </Button>
                        ) : s.kind === "lesson" ? (
                          <Link href={`/learn/lessons/${s.lessonId}`} className="inline-flex h-7 items-center gap-1 rounded border border-line-strong bg-raised px-2 text-xs hover:bg-hover">
                            <School size={13} aria-hidden /> {m.open}
                          </Link>
                        ) : s.kind === "page" ? (
                          <Link href={s.href} className="inline-flex h-7 items-center gap-1 rounded border border-line-strong bg-raised px-2 text-xs hover:bg-hover">
                            <FileText size={13} aria-hidden /> {m.open}
                          </Link>
                        ) : (
                          <Link href={`/glossary#${s.glossaryIds[0]}`} className="inline-flex h-7 items-center gap-1 rounded border border-line-strong bg-raised px-2 text-xs hover:bg-hover">
                            <BookText size={13} aria-hidden /> {m.read}
                          </Link>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Panel>
          );
        })}
      </div>
      {dialog}
    </div>
  );
}

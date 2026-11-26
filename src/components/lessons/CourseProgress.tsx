"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ButtonLink, Panel, cx } from "@/components/ui/primitives";
import { messages, useLocale, useMessages } from "@/i18n";
import { LESSONS, lessonsOf, nextLesson } from "@/lessons";
import { LESSON_MODULES, lessonDone, lessonKeys } from "@/lib/lessons/types";
import { usePrefs } from "@/store/prefs";

const M = messages({
  en: {
    title: "Foundations",
    subtitle: (n: number, total: number) => `${n} of ${total} lessons complete`,
    next: "Next lesson",
    start: "Start",
    resume: "Continue",
    allDone: "Every lesson is complete. The scenarios put the same ideas to work.",
    open: "All lessons",
    lessons: (n: number, total: number) => `${n}/${total} lessons`,
    minutes: (n: number) => `about ${n} min`,
  },
  tr: {
    title: "Temel Eğitim",
    subtitle: (n: number, total: number) => `${total} dersten ${n} tanesi tamamlandı`,
    next: "Sıradaki ders",
    start: "Başla",
    resume: "Devam et",
    allDone: "Bütün dersler tamamlandı. Senaryolar aynı kavramları uygulamaya döker.",
    open: "Tüm dersler",
    lessons: (n: number, total: number) => `${n}/${total} ders`,
    minutes: (n: number) => `yaklaşık ${n} dk`,
  },
});

/** Course progress by part, with the next lesson to open. Shared by the Command Center and Training Progress. */
export function CourseProgress({ className, primary }: { className?: string; primary?: boolean }) {
  const m = useMessages(M);
  const locale = useLocale();
  const done = usePrefs((s) => s.objectivesDone);
  const complete = LESSONS.filter((l) => lessonDone(l, done)).length;
  const next = nextLesson(done);
  const started = !!next && lessonKeys(next).some((k) => done[k]);
  return (
    <Panel title={m.title} subtitle={m.subtitle(complete, LESSONS.length)} className={className}>
      <div className="grid gap-x-8 gap-y-4 lg:grid-cols-[minmax(0,320px)_1fr]">
        <div className="text-sm">
          {next ? (
            <>
              <p className="text-xs text-muted">{m.next}</p>
              <p className="font-medium text-fg">
                <span className="font-cond text-faint tabular">{LESSONS.indexOf(next) + 1}.</span> {next.title[locale]}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {next.summary[locale]} <span className="font-cond whitespace-nowrap text-faint">{m.minutes(next.minutes)}</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <ButtonLink href={`/learn/lessons/${next.id}`} variant={primary ? "primary" : "secondary"} icon={ArrowRight}>
                  {started || complete > 0 ? m.resume : m.start}
                </ButtonLink>
                <ButtonLink href="/learn/lessons" variant="ghost">
                  {m.open}
                </ButtonLink>
              </div>
            </>
          ) : (
            <>
              <p className="text-fg/90">{m.allDone}</p>
              <ButtonLink href="/learn/lessons" className="mt-2.5">
                {m.open}
              </ButtonLink>
            </>
          )}
        </div>
        <ul className="grid content-start gap-x-6 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
          {LESSON_MODULES.map((mod) => {
            const ls = lessonsOf(mod.id);
            const n = ls.filter((l) => lessonDone(l, done)).length;
            return (
              <li key={mod.id}>
                <Link href={`/learn/lessons#module-${mod.id}`} className="group block">
                  <span className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="truncate text-fg group-hover:text-accent-strong">{mod.title[locale]}</span>
                    <span className="shrink-0 font-cond text-faint tabular">{m.lessons(n, ls.length)}</span>
                  </span>
                  <span className="mt-1 flex gap-0.5" aria-hidden>
                    {ls.map((l) => (
                      <span key={l.id} className={cx("h-1.5 flex-1", lessonDone(l, done) ? "bg-ok" : "bg-line-strong/60")} />
                    ))}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </Panel>
  );
}

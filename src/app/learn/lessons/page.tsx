"use client";
import { ArrowRight, CheckCircle2, Circle, CircleDot } from "lucide-react";
import Link from "next/link";
import { ButtonLink, PageHeader, Panel, cx } from "@/components/ui/primitives";
import { messages, useLocale, useMessages } from "@/i18n";
import { LESSONS, lessonsOf, nextLesson } from "@/lessons";
import { LESSON_MODULES, lessonDone, lessonKeys } from "@/lib/lessons/types";
import { usePrefs } from "@/store/prefs";

const M = messages({
  en: {
    title: "Foundations",
    description:
      "Short lessons on the ideas behind electronic warfare data, written for software developers. Each one explains what a quantity means and where it is used, gives you something to move and try, and ends with a quick check. No formulas are needed to follow them.",
    progress: (n: number, total: number) => `${n} of ${total} lessons complete`,
    start: "Start the first lesson",
    resume: "Continue",
    again: "All lessons complete. Open the first one again",
    minutes: (n: number) => `about ${n} min`,
    steps: (n: number, total: number) => `${n}/${total}`,
    stepsTitle: "Tasks and questions completed",
    done: "complete",
    started: "started",
    open: "not started",
    module: (n: number) => `Part ${n}`,
  },
  tr: {
    title: "Temel Eğitim",
    description:
      "Elektronik harp verisinin arkasındaki kavramları yazılım geliştiriciler için anlatan kısa dersler. Her ders bir büyüklüğün ne anlama geldiğini ve nerede kullanıldığını açıklar, elinizle değiştirip deneyebileceğiniz bir şekil sunar ve kısa bir bilgi kontrolüyle biter. Dersleri izlemek için formül bilmek gerekmez.",
    progress: (n: number, total: number) => `${total} dersten ${n} tanesi tamamlandı`,
    start: "İlk derse başla",
    resume: "Devam et",
    again: "Tüm dersler tamamlandı. İlk dersi yeniden aç",
    minutes: (n: number) => `yaklaşık ${n} dk`,
    steps: (n: number, total: number) => `${n}/${total}`,
    stepsTitle: "Tamamlanan görev ve soru sayısı",
    done: "tamamlandı",
    started: "başlandı",
    open: "başlanmadı",
    module: (n: number) => `${n}. bölüm`,
  },
});

export default function LessonsPage() {
  const m = useMessages(M);
  const locale = useLocale();
  const done = usePrefs((s) => s.objectivesDone);
  const complete = LESSONS.filter((l) => lessonDone(l, done)).length;
  const anyStarted = LESSONS.some((l) => lessonKeys(l).some((k) => done[k]));
  const next = nextLesson(done);
  const target = next ?? LESSONS[0];
  return (
    <div>
      <PageHeader
        title={m.title}
        description={m.description}
        actions={
          <ButtonLink href={`/learn/lessons/${target.id}`} variant="primary" icon={ArrowRight}>
            {!next ? m.again : anyStarted ? `${m.resume}: ${target.title[locale]}` : m.start}
          </ButtonLink>
        }
      />
      <div className="space-y-6 p-5">
        <div>
          <p className="text-sm text-muted">{m.progress(complete, LESSONS.length)}</p>
          <div className="mt-1.5 flex max-w-xl gap-0.5" aria-hidden>
            {LESSONS.map((l) => (
              <span key={l.id} className={cx("h-1.5 flex-1", lessonDone(l, done) ? "bg-ok" : "bg-line-strong/60")} />
            ))}
          </div>
        </div>
        <div className="grid gap-x-8 gap-y-6 xl:grid-cols-2">
          {LESSON_MODULES.map((mod, mi) => (
            <Panel key={mod.id} id={`module-${mod.id}`} title={mod.title[locale]} subtitle={`${m.module(mi + 1)} · ${mod.summary[locale]}`}>
              <ol className="divide-y divide-line border-y border-line">
                {lessonsOf(mod.id).map((l) => {
                  const keys = lessonKeys(l);
                  const n = keys.filter((k) => done[k]).length;
                  const ok = keys.length > 0 && n === keys.length;
                  return (
                    <li key={l.id}>
                      <Link href={`/learn/lessons/${l.id}`} className="group flex items-start gap-2.5 py-2 hover:bg-hover">
                        <span className="mt-0.5 shrink-0">
                          {ok ? (
                            <CheckCircle2 size={16} className="text-ok" aria-label={m.done} />
                          ) : n > 0 ? (
                            <CircleDot size={16} className="text-accent" aria-label={m.started} />
                          ) : (
                            <Circle size={16} className="text-faint" aria-label={m.open} />
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-fg group-hover:text-accent-strong">
                            <span className="font-cond text-faint tabular">{LESSONS.indexOf(l) + 1}.</span> {l.title[locale]}
                          </span>
                          <span className="block text-xs text-muted">{l.summary[locale]}</span>
                        </span>
                        <span className="shrink-0 pr-1 text-right font-cond text-xs text-faint tabular">
                          <span className="block">{m.minutes(l.minutes)}</span>
                          <span className="block" title={m.stepsTitle}>
                            {m.steps(n, keys.length)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </Panel>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, CircleDot } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { QuestionItem } from "@/components/learn/QuestionItem";
import { useNav } from "@/components/shell/nav";
import { ButtonLink, EmptyState, cx } from "@/components/ui/primitives";
import { messages, useLocale, useMessages } from "@/i18n";
import { useGlossary } from "@/i18n/content/glossary";
import { scenarioName } from "@/i18n/content/scenarios";
import { LESSONS, findLesson, lessonsOf, moduleOf } from "@/lessons";
import { LESSON_MODULES, lessonDone, lessonKeys, questionKey } from "@/lib/lessons/types";
import { findScenario } from "@/lib/sim/scenarios";
import { usePrefs } from "@/store/prefs";

const M = messages({
  en: {
    course: "Foundations",
    lessonN: (n: number, total: number) => `Lesson ${n} of ${total}`,
    minutes: (n: number) => `about ${n} min`,
    check: "Check your understanding",
    checkIntro: "A correct answer is recorded as progress. A wrong one can be tried again.",
    related: "Where to go next",
    glossary: "Glossary",
    scenarios: "Scenarios",
    pages: "Pages",
    prev: "Previous",
    next: "Next lesson",
    backToCourse: "All lessons",
    outline: "Course outline",
    done: "complete",
    started: "started",
    open: "not started",
    status: (n: number, total: number) => `${n} of ${total} tasks and questions done`,
    statusDone: "Lesson complete",
    notFound: "No such lesson",
    notFoundBody: "The address does not match any lesson in the course.",
  },
  tr: {
    course: "Temel Eğitim",
    lessonN: (n: number, total: number) => `Ders ${n}/${total}`,
    minutes: (n: number) => `yaklaşık ${n} dk`,
    check: "Bilgi kontrolü",
    checkIntro: "Doğru yanıt ilerlemenize işlenir. Yanlış yanıtı yeniden deneyebilirsiniz.",
    related: "Buradan nereye",
    glossary: "Sözlük",
    scenarios: "Senaryolar",
    pages: "Sayfalar",
    prev: "Önceki",
    next: "Sonraki ders",
    backToCourse: "Tüm dersler",
    outline: "Ders listesi",
    done: "tamamlandı",
    started: "başlandı",
    open: "başlanmadı",
    status: (n: number, total: number) => `${total} görev ve sorudan ${n} tanesi tamamlandı`,
    statusDone: "Ders tamamlandı",
    notFound: "Böyle bir ders yok",
    notFoundBody: "Adres, eğitimdeki derslerden hiçbiriyle eşleşmiyor.",
  },
});

const linkCls = "text-accent-strong underline decoration-accent/40 underline-offset-2 hover:decoration-accent";

export default function LessonPage() {
  const m = useMessages(M);
  const locale = useLocale();
  const { id } = useParams<{ id: string }>();
  const done = usePrefs((s) => s.objectivesDone);
  const { byId } = useGlossary();
  const navItems = useNav().flatMap((g) => g.items);
  const lesson = findLesson(id);

  if (!lesson) {
    return (
      <EmptyState title={m.notFound} action={<ButtonLink href="/learn/lessons">{m.backToCourse}</ButtonLink>}>
        {m.notFoundBody}
      </EmptyState>
    );
  }

  const index = LESSONS.indexOf(lesson);
  const prev = LESSONS[index - 1];
  const next = LESSONS[index + 1];
  const keys = lessonKeys(lesson);
  const nDone = keys.filter((k) => done[k]).length;
  const complete = keys.length > 0 && nDone === keys.length;
  const { Body } = lesson;
  const glossary = (lesson.glossary ?? []).map((g) => byId.get(g)).filter((g) => !!g);
  const scenarios = (lesson.scenarios ?? []).map((s) => findScenario(s)).filter((s) => !!s);
  const pages = (lesson.pages ?? []).map((p) => navItems.find((n) => n.href === p)).filter((p) => !!p);

  return (
    <div className="grid gap-x-10 xl:grid-cols-[minmax(0,1fr)_260px]">
      <article className="min-w-0 px-6 pt-5 pb-10">
        <header>
          <p className="text-xs text-muted">
            <Link href="/learn/lessons" className="hover:text-fg hover:underline">
              {m.course}
            </Link>
            {" · "}
            {moduleOf(lesson).title[locale]}
            {" · "}
            <span className="font-cond tabular">
              {m.lessonN(index + 1, LESSONS.length)} · {m.minutes(lesson.minutes)}
            </span>
          </p>
          <h1 className="mt-1 text-[26px] leading-tight font-semibold tracking-[-0.01em] text-fg">{lesson.title[locale]}</h1>
          <p className="mt-1 max-w-[70ch] text-base text-muted">{lesson.summary[locale]}</p>
        </header>

        <div className="mt-5 space-y-7">
          {/* Remount per lesson so figure state never carries over from the previous one. */}
          <Body key={lesson.id} />

          {lesson.quiz.length > 0 && (
            <section className="border-t border-line-strong/70 pt-3">
              <h2 className="text-lg leading-tight font-semibold text-fg">{m.check}</h2>
              <p className="mt-0.5 text-xs text-muted">{m.checkIntro}</p>
              <ol className="mt-3 max-w-[80ch] space-y-3 text-sm">
                {lesson.quiz.map((q, i) => (
                  <QuestionItem key={q.id} index={i + 1} progressKey={questionKey(q.id)} correct={q.correct} text={q.text[locale]} />
                ))}
              </ol>
            </section>
          )}

          {glossary.length + scenarios.length + pages.length > 0 && (
            <section className="border-t border-line-strong/70 pt-3 text-sm">
              <h2 className="text-base font-semibold text-fg">{m.related}</h2>
              <dl className="mt-1.5 grid gap-x-4 gap-y-1 sm:grid-cols-[90px_1fr]">
                {glossary.length > 0 && (
                  <>
                    <dt className="text-muted">{m.glossary}</dt>
                    <dd className="flex flex-wrap gap-x-3">
                      {glossary.map((g) => (
                        <Link key={g.id} href={`/glossary#${g.id}`} className={linkCls}>
                          {g.term}
                        </Link>
                      ))}
                    </dd>
                  </>
                )}
                {scenarios.length > 0 && (
                  <>
                    <dt className="text-muted">{m.scenarios}</dt>
                    <dd className="flex flex-wrap gap-x-3">
                      {scenarios.map((s) => (
                        <Link key={s.id} href={`/learn/scenarios?focus=${s.id}`} className={linkCls}>
                          {scenarioName(s.id, s.name, locale)}
                        </Link>
                      ))}
                    </dd>
                  </>
                )}
                {pages.length > 0 && (
                  <>
                    <dt className="text-muted">{m.pages}</dt>
                    <dd className="flex flex-wrap gap-x-3">
                      {pages.map((p) => (
                        <Link key={p.href} href={p.href} className={linkCls}>
                          {p.label}
                        </Link>
                      ))}
                    </dd>
                  </>
                )}
              </dl>
            </section>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line-strong/70 pt-3">
            <p role="status" className={cx("flex items-center gap-1.5 text-sm", complete ? "font-semibold text-ok" : "text-muted")}>
              {complete ? <CheckCircle2 size={15} aria-hidden /> : <CircleDot size={15} aria-hidden />}
              {complete ? m.statusDone : m.status(nDone, keys.length)}
            </p>
            <div className="flex flex-wrap gap-2">
              {prev && (
                <ButtonLink href={`/learn/lessons/${prev.id}`} icon={ArrowLeft}>
                  {m.prev}
                </ButtonLink>
              )}
              {next ? (
                <ButtonLink href={`/learn/lessons/${next.id}`} variant="primary" icon={ArrowRight}>
                  {`${m.next}: ${next.title[locale]}`}
                </ButtonLink>
              ) : (
                <ButtonLink href="/learn/lessons" variant="primary">
                  {m.backToCourse}
                </ButtonLink>
              )}
            </div>
          </footer>
        </div>
      </article>

      <nav aria-label={m.outline} className="hidden border-l border-line px-4 pt-5 pb-10 xl:block">
        <div className="sticky top-4">
          <p className="text-sm font-semibold text-fg">{m.outline}</p>
          {LESSON_MODULES.map((mod) => (
            <div key={mod.id} className="mt-3">
              <p className="text-xs font-medium text-muted">{mod.title[locale]}</p>
              <ol className="mt-1 space-y-px">
                {lessonsOf(mod.id).map((l) => {
                  const k = lessonKeys(l);
                  const n = k.filter((x) => done[x]).length;
                  const current = l.id === lesson.id;
                  return (
                    <li key={l.id}>
                      <Link
                        href={`/learn/lessons/${l.id}`}
                        aria-current={current ? "page" : undefined}
                        className={cx("flex items-start gap-1.5 rounded px-1.5 py-1 text-xs", current ? "bg-accent-dim font-semibold text-accent-strong" : "text-fg/85 hover:bg-hover")}
                      >
                        <span className="mt-px shrink-0">
                          {lessonDone(l, done) && k.length > 0 ? (
                            <CheckCircle2 size={13} className="text-ok" aria-label={m.done} />
                          ) : n > 0 ? (
                            <CircleDot size={13} className="text-accent" aria-label={m.started} />
                          ) : (
                            <Circle size={13} className="text-faint" aria-label={m.open} />
                          )}
                        </span>
                        {l.title[locale]}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}

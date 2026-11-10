"use client";
import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { useState } from "react";
import { Button, cx } from "@/components/ui/primitives";
import { messages, useLocale, useMessages } from "@/i18n";
import { quizFor, quizKey } from "@/i18n/content/quiz";
import { usePrefs } from "@/store/prefs";

const M = messages({
  en: {
    title: "Check your understanding",
    intro: "Short questions about the ideas behind this scenario. Correct answers count toward your progress; you can retry wrong ones.",
    check: "Check answer",
    retry: "Try again",
    correct: "Correct.",
    wrong: "Not quite.",
    answered: (n: number, total: number) => `${n} of ${total} answered correctly`,
    none: "No questions for this scenario.",
  },
  tr: {
    title: "Bilgi kontrolü",
    intro: "Bu senaryonun dayandığı kavramlar üzerine kısa sorular. Doğru yanıtlar ilerlemenize eklenir; yanlış yanıtladığınız soruları yeniden deneyebilirsiniz.",
    check: "Yanıtı kontrol et",
    retry: "Yeniden dene",
    correct: "Doğru.",
    wrong: "Doğru değil.",
    answered: (n: number, total: number) => `Doğru yanıt: ${n}/${total}`,
    none: "Bu senaryo için soru yok.",
  },
});

export function QuizPanel({ scenarioId, compact = false }: { scenarioId: string; compact?: boolean }) {
  const m = useMessages(M);
  const questions = quizFor(scenarioId);
  const done = usePrefs((s) => s.objectivesDone);
  if (!questions.length) return <p className="text-xs text-faint">{m.none}</p>;
  const n = questions.filter((q) => done[quizKey(q.id)]).length;
  return (
    <div className="space-y-3 text-sm">
      {!compact && <p className="text-muted">{m.intro}</p>}
      <p className={cx("text-xs font-medium", n === questions.length ? "text-ok" : "text-muted")}>{m.answered(n, questions.length)}</p>
      <ol className="space-y-3">
        {questions.map((q, i) => (
          <QuizItem key={q.id} index={i + 1} id={q.id} />
        ))}
      </ol>
    </div>
  );
}

function QuizItem({ id, index }: { id: string; index: number }) {
  const m = useMessages(M);
  const locale = useLocale();
  const q = quizFor(id.split(".")[0]).find((x) => x.id === id)!;
  const text = q.text[locale];
  const solved = usePrefs((s) => !!s.objectivesDone[quizKey(id)]);
  const mark = usePrefs((s) => s.markObjective);
  const [choice, setChoice] = useState<number | null>(solved ? q.correct : null);
  const [checked, setChecked] = useState(solved);
  const isRight = checked && choice === q.correct;
  const name = `quiz-${id}`;
  return (
    <li className="border-t border-line pt-3">
      <fieldset disabled={checked}>
        <legend className="flex gap-1.5 font-medium text-fg">
          {solved ? <CheckCircle2 size={14} className="mt-px shrink-0 text-ok" aria-hidden /> : <HelpCircle size={14} className="mt-px shrink-0 text-faint" aria-hidden />}
          <span>
            {index}. {text.question}
          </span>
        </legend>
        <div className="mt-2 space-y-1 pl-5">
          {text.options.map((opt, i) => {
            const showRight = checked && i === q.correct;
            const showWrong = checked && i === choice && i !== q.correct;
            return (
              <label
                key={i}
                className={cx(
                  "flex cursor-pointer items-start gap-2 rounded px-1.5 py-1",
                  !checked && "hover:bg-hover",
                  showRight && "bg-ok/10 text-ok",
                  showWrong && "bg-err/10 text-err",
                )}
              >
                <input type="radio" name={name} className="mt-0.5 accent-[var(--color-accent)]" checked={choice === i} onChange={() => setChoice(i)} />
                <span>{opt}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-2 pl-5">
        {!checked ? (
          <Button
            size="sm"
            disabled={choice == null}
            onClick={() => {
              setChecked(true);
              if (choice === q.correct) mark(quizKey(id));
            }}
          >
            {m.check}
          </Button>
        ) : (
          <div role="status" className="space-y-1.5">
            <p className={cx("flex items-center gap-1 font-semibold", isRight ? "text-ok" : "text-err")}>
              {isRight ? <CheckCircle2 size={13} aria-hidden /> : <XCircle size={13} aria-hidden />}
              {isRight ? m.correct : m.wrong}
            </p>
            <p className="max-w-[75ch] leading-relaxed text-fg/85">{text.explanation}</p>
            {!isRight && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setChecked(false);
                  setChoice(null);
                }}
              >
                {m.retry}
              </Button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

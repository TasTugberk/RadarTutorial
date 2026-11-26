"use client";
import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { useState } from "react";
import { Button, cx } from "@/components/ui/primitives";
import { messages, useMessages } from "@/i18n";
import { usePrefs } from "@/store/prefs";

const M = messages({
  en: { check: "Check answer", retry: "Try again", correct: "Correct.", wrong: "Not quite." },
  tr: { check: "Yanıtı kontrol et", retry: "Yeniden dene", correct: "Doğru.", wrong: "Doğru değil." },
});

export interface QuestionText {
  question: string;
  options: string[];
  explanation: string;
}

/** One multiple-choice question. A correct answer is stored under `progressKey`; wrong ones can be retried. */
export function QuestionItem({ index, progressKey, correct, text }: { index: number; progressKey: string; correct: number; text: QuestionText }) {
  const m = useMessages(M);
  const solved = usePrefs((s) => !!s.objectivesDone[progressKey]);
  const mark = usePrefs((s) => s.markObjective);
  const [choice, setChoice] = useState<number | null>(solved ? correct : null);
  const [checked, setChecked] = useState(solved);
  const isRight = checked && choice === correct;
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
            const showRight = checked && i === correct;
            const showWrong = checked && i === choice && i !== correct;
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
                <input type="radio" name={`q-${progressKey}`} className="mt-0.5 accent-[var(--color-accent)]" checked={choice === i} onChange={() => setChoice(i)} />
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
              if (choice === correct) mark(progressKey);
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

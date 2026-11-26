"use client";
import { cx } from "@/components/ui/primitives";
import { messages, useLocale, useMessages } from "@/i18n";
import { quizFor, quizKey } from "@/i18n/content/quiz";
import { usePrefs } from "@/store/prefs";
import { QuestionItem } from "./QuestionItem";

const M = messages({
  en: {
    title: "Check your understanding",
    intro: "Short questions about the ideas behind this scenario. Correct answers count toward your progress; you can retry wrong ones.",
    answered: (n: number, total: number) => `${n} of ${total} answered correctly`,
    none: "No questions for this scenario.",
  },
  tr: {
    title: "Bilgi kontrolü",
    intro: "Bu senaryonun dayandığı kavramlar üzerine kısa sorular. Doğru yanıtlar ilerlemenize eklenir; yanlış yanıtladığınız soruları yeniden deneyebilirsiniz.",
    answered: (n: number, total: number) => `Doğru yanıt: ${n}/${total}`,
    none: "Bu senaryo için soru yok.",
  },
});

export function QuizPanel({ scenarioId, compact = false }: { scenarioId: string; compact?: boolean }) {
  const m = useMessages(M);
  const locale = useLocale();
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
          <QuestionItem key={q.id} index={i + 1} progressKey={quizKey(q.id)} correct={q.correct} text={q.text[locale]} />
        ))}
      </ol>
    </div>
  );
}

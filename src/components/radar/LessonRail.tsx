"use client";
import { CheckCircle2, ChevronDown, ChevronRight, Circle, CircleDot, ClipboardCheck, Eye, MousePointerClick } from "lucide-react";
import { ButtonLink, Kbd, cx } from "@/components/ui/primitives";
import { messages, useLocale, useMessages } from "@/i18n";
import { quizFor, quizKey } from "@/i18n/content/quiz";
import { useLocalizedScenario } from "@/i18n/content/scenarios";
import { fmtSimTime, tickToTime } from "@/lib/domain/units";
import { CUSTOM_OBJECTIVE_ID } from "@/lib/sim/objectives";
import { useRunner } from "@/store/hooks";
import { usePrefs } from "@/store/prefs";
import { useSim } from "@/store/sim";
import { useUi } from "@/store/ui";

const M = messages({
  en: {
    objectives: "Objectives",
    progress: (done: number, total: number) => `${done} of ${total} done`,
    next: "Next",
    hint: "Hint:",
    optional: "optional",
    srDone: "completed",
    srNotDone: "not completed",
    customObjective: "Run the scenario to completion.",
    customHint: "Custom scenarios have one generic objective.",
    finished: "Scenario complete",
    summary: (obj: number, objTotal: number, quiz: number, quizTotal: number) => `${obj}/${objTotal} objectives · ${quiz}/${quizTotal} understanding questions`,
    openDebrief: "Open the debrief",
    debriefWhy: "The debrief compares what the radar reported with what really happened.",
    toQuiz: "Answer the understanding questions",
    watch: "What to watch",
    pressStart: "Press Space, or Start below the scope, to run the scenario.",
    upcoming: "Coming up",
    nothingUpcoming: "No more scripted changes in this scenario. Look back at what changed, or step through it again.",
    inspect: "How to inspect",
    inspectBody: "Click a symbol on the scope, or pick a row in the Tracks, Detections or Events tab below. Its details open here, and every view highlights the same object.",
    keys: "Keys",
    play: "play / pause",
    step: "step",
    clear: "clear selection",
    concepts: "Concepts in this scenario",
  },
  tr: {
    objectives: "Görevler",
    progress: (done: number, total: number) => `${done}/${total} tamamlandı`,
    next: "Sıradaki",
    hint: "İpucu:",
    optional: "isteğe bağlı",
    srDone: "tamamlandı",
    srNotDone: "tamamlanmadı",
    customObjective: "Senaryoyu sonuna kadar çalıştırın.",
    customHint: "Özel senaryolarda tek bir genel görev bulunur.",
    finished: "Senaryo tamamlandı",
    summary: (obj: number, objTotal: number, quiz: number, quizTotal: number) => `${obj}/${objTotal} görev · ${quiz}/${quizTotal} anlama sorusu`,
    openDebrief: "Görev değerlendirmesini aç",
    debriefWhy: "Görev değerlendirmesi, radarın bildirdiklerini gerçekte olanlarla karşılaştırır.",
    toQuiz: "Anlama sorularını yanıtla",
    watch: "Dikkat edilecekler",
    pressStart: "Senaryoyu çalıştırmak için Boşluk tuşuna basın ya da ekranın altındaki Başlat düğmesini kullanın.",
    upcoming: "Sırada",
    nothingUpcoming: "Senaryoda planlanmış başka değişiklik kalmadı. Değişenlere geri dönüp bakabilir ya da senaryoyu adım adım yeniden izleyebilirsiniz.",
    inspect: "Nasıl incelenir",
    inspectBody: "Ekrandaki bir simgeye tıklayın ya da alttaki İzler, Tespitler veya Olaylar sekmesinden bir satır seçin. Ayrıntılar burada açılır; diğer görünümler de aynı nesneyi vurgular.",
    keys: "Tuşlar",
    play: "oynat / duraklat",
    step: "adım",
    clear: "seçimi kaldır",
    concepts: "Senaryodaki kavramlar",
  },
});

/** Objectives for the running scenario, always visible beside the scope. */
export function LessonObjectives() {
  const m = useMessages(M);
  const { runner } = useRunner();
  const done = useSim((s) => s.completedObjectives);
  const viewTick = useSim((s) => s.viewTick);
  const open = useUi((s) => s.objectivesOpen);
  const setUi = useUi((s) => s.set);
  const answered = usePrefs((s) => s.objectivesDone);
  const s = useLocalizedScenario(runner?.scenario ?? null);
  if (!runner || !s) return null;

  const objectives = s.objectives.length ? s.objectives : [{ id: CUSTOM_OBJECTIVE_ID, text: m.customObjective, hint: m.customHint, optional: false }];
  const required = objectives.filter((o) => !o.optional);
  const requiredDone = required.filter((o) => done.includes(o.id)).length;
  const next = objectives.find((o) => !o.optional && !done.includes(o.id)) ?? objectives.find((o) => !done.includes(o.id));
  const quiz = s.custom ? [] : quizFor(s.id);
  const quizDone = quiz.filter((q) => answered[quizKey(q.id)]).length;
  const finished = runner.completed && viewTick >= runner.headTick;

  return (
    <section aria-labelledby="lesson-objectives" className="shrink-0 border-b border-line">
      {finished && (
        <div className="border-b border-line px-3 py-3">
          <p className="text-base font-semibold text-accent-strong">{m.finished}</p>
          <p className="mt-0.5 text-xs text-muted">{m.summary(requiredDone, required.length, quizDone, quiz.length)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <ButtonLink href="/analyze/debrief" icon={ClipboardCheck}>
              {m.openDebrief}
            </ButtonLink>
            {quiz.length > 0 && quizDone < quiz.length && (
              <button type="button" onClick={() => setUi({ dockOpen: true, dockTab: "quiz" })} className="text-xs text-accent underline-offset-2 hover:underline">
                {m.toQuiz}
              </button>
            )}
          </div>
          <p className="mt-1.5 text-xs text-muted">{m.debriefWhy}</p>
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setUi({ objectivesOpen: !open })}
        className="flex w-full items-center gap-1.5 px-3 py-1.5 text-left hover:bg-hover"
      >
        {open ? <ChevronDown size={14} className="shrink-0 text-faint" aria-hidden /> : <ChevronRight size={14} className="shrink-0 text-faint" aria-hidden />}
        <h2 id="lesson-objectives" className="text-base font-semibold text-fg">
          {m.objectives}
        </h2>
        <span className={cx("ml-auto font-cond text-sm tabular", requiredDone === required.length ? "text-ok" : "text-muted")}>{m.progress(requiredDone, required.length)}</span>
      </button>
      {!open && next && <p className="truncate px-3 pb-2 pl-8 text-xs text-fg">{next.text}</p>}
      {open && (
        <ol tabIndex={0} aria-label={m.objectives} className="max-h-[42vh] space-y-2 overflow-auto px-3 pb-3 focus-visible:outline-offset-[-2px]">
          {objectives.map((o) => {
            const ok = done.includes(o.id);
            const isNext = o.id === next?.id;
            const Icon = ok ? CheckCircle2 : isNext ? CircleDot : Circle;
            return (
              <li key={o.id} className={cx("flex gap-2", isNext && "py-0.5")}>
                <Icon size={15} className={cx("mt-px shrink-0", ok ? "text-ok" : isNext ? "text-accent" : "text-faint")} aria-hidden />
                <div className="min-w-0">
                  <p className={cx("text-sm leading-snug", ok ? "text-muted" : isNext ? "font-semibold text-fg" : "text-muted")}>
                    {isNext && <span className="sr-only">{m.next}: </span>}
                    {o.text}
                    {o.optional && <span className="ml-1 text-xs text-faint">({m.optional})</span>}
                    <span className="sr-only"> — {ok ? m.srDone : m.srNotDone}</span>
                  </p>
                  {isNext && o.hint && (
                    <p className="mt-0.5 text-xs leading-snug text-muted">
                      <span className="font-medium text-accent-strong">{m.hint}</span> {o.hint}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

/** Shown in the inspector while nothing is selected: what to watch for and how to look closer. */
export function LessonCoach() {
  const m = useMessages(M);
  const locale = useLocale();
  const { runner } = useRunner();
  const viewTick = useSim((s) => s.viewTick);
  const s = useLocalizedScenario(runner?.scenario ?? null);
  if (!runner || !s) return null;
  const now = tickToTime(viewTick);
  const upcoming = s.timeline.filter((e) => e.atS > now).slice(0, 2);
  return (
    <div className="space-y-4 p-3 text-sm">
      <div>
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-fg">
          <Eye size={14} aria-hidden /> {m.watch}
        </h3>
        {viewTick === 0 && <p className="mt-1 text-fg">{m.pressStart}</p>}
        {upcoming.length > 0 ? (
          <ul className="mt-1.5 space-y-1.5">
            {upcoming.map((e) => (
              <li key={e.id} className="leading-snug">
                <span className="mr-1.5 font-cond text-sm font-semibold text-accent-strong tabular">T+{fmtSimTime(e.atS).slice(5, 10)}</span>
                <span className="text-fg/90">{e.note}</span>
              </li>
            ))}
          </ul>
        ) : (
          viewTick > 0 && <p className="mt-1 text-muted">{m.nothingUpcoming}</p>
        )}
      </div>
      <div>
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-fg">
          <MousePointerClick size={14} aria-hidden /> {m.inspect}
        </h3>
        <p className="mt-1 leading-snug text-muted">{m.inspectBody}</p>
        <p className="mt-2 text-xs text-muted">
          <Kbd>{locale === "tr" ? "Boşluk" : "Space"}</Kbd> {m.play} · <Kbd>←</Kbd>/<Kbd>→</Kbd> {m.step} · <Kbd>Esc</Kbd> {m.clear}
        </p>
      </div>
      {s.concepts.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-fg">{m.concepts}</h3>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {s.concepts.map((c) => (
              <li key={c} className="rounded-sm border border-line-strong bg-raised px-1.5 py-0.5 text-xs text-muted">
                {c}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * Learning paths: ordered steps linking foundation lessons, scenarios, pages and glossary concepts.
 * Step completion is derived from recorded progress (objectives completed, pages visited).
 */
import { quizFor, quizKey } from "@/i18n/content/quiz";
import { findLesson } from "@/lessons";
import { lessonDone } from "@/lib/lessons/types";
import { BUILTIN_SCENARIOS } from "./scenarios";

export type PathStep =
  | { id: string; kind: "lesson"; title: string; lessonId: string; why: string }
  | { id: string; kind: "scenario"; title: string; scenarioId: string; why: string }
  | { id: string; kind: "page"; title: string; href: string; why: string }
  | { id: string; kind: "concept"; title: string; glossaryIds: string[]; why: string };

export interface LearningPath {
  id: string;
  title: string;
  audience: string;
  summary: string;
  steps: PathStep[];
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: "LP-1",
    title: "Radar fundamentals",
    audience: "Everyone new to radar data",
    summary: "Separate the three core ideas (target, detection, track) and see how a detection threshold trades missed targets against false alarms.",
    steps: [
      { id: "LP-1.0", kind: "lesson", title: "The pulse: width, interval and duty cycle", lessonId: "pulse", why: "The two numbers that shape everything a pulsed radar can and cannot do." },
      { id: "LP-1.1", kind: "concept", title: "Target, detection, track", glossaryIds: ["target", "detection", "track"], why: "The most common misunderstanding is treating these as the same thing." },
      { id: "LP-1.2", kind: "scenario", title: "First Detection", scenarioId: "SCN-01", why: "Watch detections form a tentative track that is then confirmed." },
      { id: "LP-1.3", kind: "page", title: "Radar Configuration", href: "/simulate/config", why: "See how the detection threshold and sensitivity change detection range and false alarms." },
      { id: "LP-1.4", kind: "scenario", title: "Clutter and False Detections", scenarioId: "SCN-04", why: "In a cluttered area, most detections do not come from targets." },
    ],
  },
  {
    id: "LP-2",
    title: "Tracking and association",
    audience: "Anyone working with track data",
    summary: "How tracks are kept on several objects, what goes wrong when objects come close, and how gaps in data affect continuity.",
    steps: [
      { id: "LP-2.1", kind: "concept", title: "Gates, association and M-of-N", glossaryIds: ["gate", "association", "m-of-n", "coasting"], why: "These rules decide every change in a track's life." },
      { id: "LP-2.2", kind: "scenario", title: "Multi-Target Tracking", scenarioId: "SCN-02", why: "Several objects with different speeds and sizes." },
      { id: "LP-2.3", kind: "scenario", title: "Crossing Targets", scenarioId: "SCN-03", why: "Ambiguity and range resolution at a controlled crossing." },
      { id: "LP-2.4", kind: "scenario", title: "Intermittent Detections", scenarioId: "SCN-05", why: "Missed updates, coasting and track loss." },
    ],
  },
  {
    id: "LP-3",
    title: "Electronic support: emitters and signals",
    audience: "Anyone working with intercepted signals or ES data",
    summary: "How a passive receiver hears other radars, how mixed pulses are sorted into emitters, and how emitters are identified against a library.",
    steps: [
      { id: "LP-3.0", kind: "lesson", title: "What is a PDW record?", lessonId: "dtk", why: "The record every ES function starts from." },
      { id: "LP-3.1", kind: "concept", title: "EW, ES and pulse descriptions", glossaryIds: ["ew", "es", "pdw", "pri", "aoa"], why: "The vocabulary of intercepted signals." },
      { id: "LP-3.2", kind: "page", title: "Emitter & Target Library", href: "/analyze/library", why: "The emitter types the ES system knows, and one it does not." },
      { id: "LP-3.25", kind: "lesson", title: "Deinterleaving: sorting pulses into emitters", lessonId: "deinterleave", why: "Try the tolerances by hand before watching the simulator do it." },
      { id: "LP-3.3", kind: "scenario", title: "Emitter Identification", scenarioId: "SCN-08", why: "Sorting, identification, same-type platforms and an unknown emitter." },
      { id: "LP-3.4", kind: "page", title: "Signal Analysis Workbench", href: "/analyze/signal", why: "Look at records, pulse patterns and spectra behind each emitter track." },
    ],
  },
  {
    id: "LP-4",
    title: "Electronic attack and protection",
    audience: "Anyone whose data may come from a jammed sensor",
    summary: "What noise jamming does to radar data, why jammed targets reappear at short range, and how protection measures help.",
    steps: [
      { id: "LP-4.0", kind: "lesson", title: "Noise jamming and burn-through", lessonId: "jamming", why: "Move the target and the jammer power, and watch where the echo wins." },
      { id: "LP-4.1", kind: "concept", title: "Jamming and burn-through", glossaryIds: ["ea", "noise-jamming", "jamming-strobe", "burn-through"], why: "Why detections vanish and come back under jamming." },
      { id: "LP-4.2", kind: "scenario", title: "Noise Jamming and Burn-Through", scenarioId: "SCN-07", why: "A self-protection jammer, a stand-off jammer and a counter-measure." },
      { id: "LP-4.3", kind: "concept", title: "Electronic protection", glossaryIds: ["ep", "frequency-agility", "sidelobe"], why: "The radar side of the contest." },
      { id: "LP-4.4", kind: "page", title: "Radar Configuration", href: "/simulate/config", why: "Compare the predicted burn-through range with and without protection." },
    ],
  },
  {
    id: "LP-5",
    title: "Investigating anomalies",
    audience: "Anyone who has to explain why the data looks wrong",
    summary: "Use events, track behaviour and truth to tell real-world effects (clutter, masking, jamming) from sensor faults.",
    steps: [
      { id: "LP-5.1", kind: "concept", title: "Innovation and truth", glossaryIds: ["innovation", "truth", "event"], why: "The clues you will follow." },
      { id: "LP-5.2", kind: "page", title: "Event Inspector", href: "/analyze/events", why: "Filter and correlate what happened, and when." },
      { id: "LP-5.3", kind: "scenario", title: "Debug a Broken Session", scenarioId: "SCN-06", why: "Find an injected calibration fault among normal behaviour." },
      { id: "LP-5.4", kind: "page", title: "Mission Debrief", href: "/analyze/debrief", why: "Compare what you expected with what was measured." },
    ],
  },
];

export function stepDone(step: PathStep, done: Record<string, string>, scenarioObjectives: (id: string) => string[]): boolean {
  if (step.kind === "lesson") {
    const l = findLesson(step.lessonId);
    return !!l && lessonDone(l, done);
  }
  if (step.kind === "scenario") {
    const ids = scenarioObjectives(step.scenarioId);
    return ids.length > 0 && ids.every((id) => done[id]);
  }
  if (step.kind === "page") return !!done[`visit:${step.href}`];
  return step.glossaryIds.every((g) => done[`glossary:${g}`]);
}

/** Progress keys that complete a scenario: required objectives plus its understanding questions. */
export function scenarioObjectiveIds(id: string): string[] {
  const s = BUILTIN_SCENARIOS.find((x) => x.id === id);
  if (!s) return [];
  return [...s.objectives.filter((o) => !o.optional).map((o) => o.id), ...quizFor(id).map((q) => quizKey(q.id))];
}

/** First built-in scenario whose required objectives are not all completed. */
export function recommendedScenario(done: Record<string, string>) {
  return BUILTIN_SCENARIOS.find((s) => !scenarioObjectiveIds(s.id).every((id) => done[id])) ?? BUILTIN_SCENARIOS[0];
}

/**
 * Foundation lessons: short, self-contained explanations of one domain idea each, with
 * something to manipulate and a question to check understanding. They come before the
 * scenarios and assume no radar or EW background.
 */
import type { ComponentType } from "react";
import type { Locale } from "@/i18n";

export type ModuleId = "signal" | "pdw" | "sorting" | "location" | "attack" | "software";

export interface LessonModule {
  id: ModuleId;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
}

export interface LessonQuestion {
  /** Unique across lessons, e.g. "pdw.q1". */
  id: string;
  correct: number;
  text: Record<Locale, { question: string; options: string[]; explanation: string }>;
}

export interface LessonDef {
  /** URL slug under /learn/lessons. */
  id: string;
  module: ModuleId;
  /** Rough reading and trying time, in minutes. */
  minutes: number;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  /** IDs of the hands-on tasks in the body, in order. Each is stored as progress when first met. */
  taskIds: string[];
  quiz: LessonQuestion[];
  /** Glossary entries, scenarios and pages worth opening next. */
  glossary?: string[];
  scenarios?: string[];
  pages?: string[];
  Body: ComponentType;
}

export const taskKey = (lessonId: string, taskId: string) => `lesson:${lessonId}:${taskId}`;
export const questionKey = (questionId: string) => `lessonquiz:${questionId}`;

/** Progress keys that complete a lesson: every hands-on task and every question. */
export function lessonKeys(l: LessonDef): string[] {
  return [...l.taskIds.map((t) => taskKey(l.id, t)), ...l.quiz.map((q) => questionKey(q.id))];
}

export function lessonDone(l: LessonDef, done: Record<string, string>): boolean {
  const keys = lessonKeys(l);
  return keys.length > 0 && keys.every((k) => done[k]);
}

export const LESSON_MODULES: LessonModule[] = [
  {
    id: "signal",
    title: { en: "The signal and its basic quantities", tr: "Sinyal ve temel büyüklükler" },
    summary: {
      en: "What RF, a pulse, power in dB and modulation inside a pulse mean, and why each one matters.",
      tr: "RF, darbe, dB cinsinden güç ve darbe içi modülasyon ne anlama gelir, her biri neden önemlidir.",
    },
  },
  {
    id: "pdw",
    title: { en: "The pulse descriptor word", tr: "DTK: darbe tanımlama kelimesi" },
    summary: {
      en: "The record an ES receiver writes for every pulse, and what a stream of them looks like.",
      tr: "ED alıcısının her darbe için yazdığı kayıt ve bu kayıtların oluşturduğu akış.",
    },
  },
  {
    id: "sorting",
    title: { en: "From pulses to emitters", tr: "Darbelerden yayıcılara" },
    summary: {
      en: "Sorting mixed pulses into emitters, reading the scan, matching against the library and judging the threat.",
      tr: "Karışık darbeleri yayıcılara ayırmak, taramayı okumak, kütüphaneyle eşleştirmek ve tehdidi değerlendirmek.",
    },
  },
  {
    id: "location",
    title: { en: "Direction finding and location", tr: "Yön bulma ve konumlandırma" },
    summary: {
      en: "How a passive system finds the direction of an emitter and turns directions or time differences into a position.",
      tr: "Pasif bir sistem yayıcının yönünü nasıl bulur; yönlerden ya da zaman farklarından konuma nasıl ulaşır.",
    },
  },
  {
    id: "attack",
    title: { en: "Electronic attack", tr: "Elektronik taarruz" },
    summary: {
      en: "What noise and deception jamming do to a radar, seen from both sides.",
      tr: "Gürültü ve aldatma karıştırmasının radara etkisi; iki tarafın gözünden.",
    },
  },
  {
    id: "software",
    title: { en: "Through a developer's eyes", tr: "Yazılımcı gözüyle" },
    summary: {
      en: "The ES chain as a data pipeline, and the data mistakes that domain knowledge prevents.",
      tr: "Bir veri hattı olarak ED zinciri ve alan bilgisinin önlediği veri hataları.",
    },
  },
];

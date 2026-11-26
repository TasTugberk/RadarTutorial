/**
 * The foundation course: every lesson in teaching order. Modules are listed in
 * `LESSON_MODULES`; a lesson names the module it belongs to.
 */
import { LESSON_MODULES, type LessonDef, type ModuleId, lessonDone } from "@/lib/lessons/types";
import { lesson as rf } from "./rf";
import { lesson as pulse } from "./pulse";
import { lesson as db } from "./db";
import { lesson as mop } from "./mop";
import { lesson as dtk } from "./dtk";
import { lesson as dtkStream } from "./dtk-stream";
import { lesson as priTypes } from "./pri-types";
import { lesson as deinterleave } from "./deinterleave";
import { lesson as scan } from "./scan";
import { lesson as identify } from "./identify";
import { lesson as modes } from "./modes";
import { lesson as df } from "./df";
import { lesson as location } from "./location";
import { lesson as tdoa } from "./tdoa";
import { lesson as jamming } from "./jamming";
import { lesson as deception } from "./deception";
import { lesson as pipeline } from "./pipeline";
import { lesson as dataPitfalls } from "./data-pitfalls";

export const LESSONS: LessonDef[] = [rf, pulse, db, mop, dtk, dtkStream, priTypes, deinterleave, scan, identify, modes, df, location, tdoa, jamming, deception, pipeline, dataPitfalls];

export const findLesson = (id: string) => LESSONS.find((l) => l.id === id);

export const lessonsOf = (module: ModuleId) => LESSONS.filter((l) => l.module === module);

export const moduleOf = (l: LessonDef) => LESSON_MODULES.find((m) => m.id === l.module)!;

/** First lesson that is not complete yet, or undefined when the course is finished. */
export const nextLesson = (done: Record<string, string>) => LESSONS.find((l) => !lessonDone(l, done));

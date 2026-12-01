/**
 * Lesson IDs as plain data, for code that runs at build time on the server
 * (static export of /learn/lessons/[id]). The lesson modules themselves are
 * client components, so their `id` cannot be read there. A test keeps this
 * list in step with `LESSONS`.
 */
export const LESSON_IDS = [
  "rf",
  "pulse",
  "db",
  "mop",
  "dtk",
  "dtk-stream",
  "pri-types",
  "deinterleave",
  "scan",
  "identify",
  "modes",
  "df",
  "location",
  "tdoa",
  "jamming",
  "deception",
  "pipeline",
  "data-pitfalls",
] as const;

import { LESSON_IDS } from "@/lessons/ids";

/** Lists every lesson page so the static export (npm run package) can pre-render them. */
export function generateStaticParams() {
  return LESSON_IDS.map((id) => ({ id }));
}

export const dynamicParams = false;

export default function LessonLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}

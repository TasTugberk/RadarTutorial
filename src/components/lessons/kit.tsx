"use client";
/**
 * Building blocks for foundation lessons. A lesson body is prose sections, one hands-on
 * figure (`Try`) and a "where it is used" block, all set on the sheet with rules, not boxes.
 */
import { CheckCircle2, Circle } from "lucide-react";
import { Fragment, type ReactNode, useEffect, useId } from "react";
import { niceTicks, useSize } from "@/components/charts/XYChart";
import { cx } from "@/components/ui/primitives";
import { messages, useMessages } from "@/i18n";
import { taskKey } from "@/lib/lessons/types";
import { usePrefs } from "@/store/prefs";

const M = messages({
  en: {
    tryIt: "Try it",
    tasks: "Tasks",
    taskDone: "done",
    taskOpen: "not done yet",
    where: "Where it is used",
    inSoftware: "How it shows up in software",
    keyPoints: "Keep in mind",
    formula: "Formula and detail",
  },
  tr: {
    tryIt: "Deneyin",
    tasks: "Görevler",
    taskDone: "tamamlandı",
    taskOpen: "henüz tamamlanmadı",
    where: "Nerede kullanılır",
    inSoftware: "Yazılımda karşınıza nasıl çıkar",
    keyPoints: "Akılda kalsın",
    formula: "Formül ve ayrıntı",
  },
});

/** Inks for figures, read from the chart tokens so both sheets stay in step. */
export const INK = {
  a: "var(--chart-1)",
  b: "var(--chart-2)",
  c: "var(--chart-3)",
  d: "var(--chart-4)",
  e: "var(--chart-5)",
  grid: "var(--chart-grid)",
  frame: "var(--chart-frame)",
  tick: "var(--chart-tick)",
  ink: "var(--color-fg)",
  muted: "var(--color-muted)",
  accent: "var(--color-accent)",
  paper: "var(--color-scope)",
} as const;

/** Running text with `**term**` set in semibold, for the first mention of a term. */
export function rich(text: string): ReactNode {
  return text.split("**").map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-semibold text-fg">
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export function P({ children }: { children: string }) {
  return <p className="max-w-[72ch] leading-relaxed text-fg/90">{rich(children)}</p>;
}

/** A prose section: a rule, a heading and paragraphs. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="border-t border-line-strong/70 pt-3">
      <h2 id={id} className="text-lg leading-tight font-semibold text-fg">
        {title}
      </h2>
      <div className="mt-2 space-y-2.5 text-sm">{children}</div>
    </section>
  );
}

export interface TryTask {
  id: string;
  text: string;
  /** True while the figure is in the state the task asks for. Must be false in the initial state. */
  met: boolean;
}

/**
 * The hands-on figure of a lesson: a stage, its controls and tasks that tick themselves
 * when the learner brings the figure into the asked state.
 */
export function Try({ lessonId, title, intro, controls, tasks, children }: { lessonId: string; title: string; intro?: string; controls?: ReactNode; tasks: TryTask[]; children: ReactNode }) {
  const m = useMessages(M);
  const id = useId();
  const done = usePrefs((s) => s.objectivesDone);
  const mark = usePrefs((s) => s.markObjective);
  const metIds = tasks
    .filter((t) => t.met)
    .map((t) => t.id)
    .join("|");
  useEffect(() => {
    if (!metIds) return;
    for (const t of metIds.split("|")) mark(taskKey(lessonId, t));
  }, [metIds, lessonId, mark]);
  return (
    <section aria-labelledby={id} className="border-t border-line-strong/70 pt-3">
      <h2 id={id} className="text-lg leading-tight font-semibold text-fg">
        <span className="text-accent-strong">{m.tryIt}:</span> {title}
      </h2>
      {intro && <p className="mt-1 max-w-[72ch] text-sm leading-relaxed text-fg/90">{rich(intro)}</p>}
      <div className={cx("mt-3 grid gap-x-6 gap-y-4", !!controls && "lg:grid-cols-[minmax(0,1fr)_248px]")}>
        <div className="min-w-0">{children}</div>
        {controls && <div className="space-y-3">{controls}</div>}
      </div>
      <h3 className="mt-4 text-sm font-semibold text-fg">{m.tasks}</h3>
      <ol className="mt-1.5 space-y-1.5 text-sm" aria-live="polite">
        {tasks.map((t) => {
          const ok = !!done[taskKey(lessonId, t.id)];
          return (
            <li key={t.id} className={cx("flex max-w-[72ch] gap-2", ok ? "text-ok" : "text-fg/90")}>
              {ok ? <CheckCircle2 size={15} className="mt-0.5 shrink-0" aria-label={m.taskDone} /> : <Circle size={15} className="mt-0.5 shrink-0 text-faint" aria-label={m.taskOpen} />}
              <span>{rich(t.text)}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Range input with its label and current value. `display` is the formatted value with its unit. */
export function SliderField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  display,
  hint,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  display: string;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-muted">
          {label}
        </label>
        <output htmlFor={id} className="font-cond text-sm font-medium whitespace-nowrap text-fg tabular">
          {display}
        </output>
      </div>
      <input id={id} type="range" className="mt-1 block h-5 w-full" min={min} max={max} step={step} value={value} aria-valuetext={display} onChange={(e) => onChange(Number(e.target.value))} />
      {hint && <p className="text-2xs text-faint">{hint}</p>}
    </div>
  );
}

/** A small set of mutually exclusive choices, such as a pulse type or a scan pattern. */
export function Segmented<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-muted">{label}</p>
      <div role="radiogroup" aria-label={label} className="mt-1 flex flex-wrap gap-1">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={cx(
                "h-7 rounded border px-2 text-xs whitespace-nowrap transition-colors",
                on ? "border-accent/50 bg-accent-dim font-semibold text-accent-strong" : "border-line-strong bg-surface text-fg hover:bg-hover",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * A measured drawing area on scope paper. The child receives the pixel width, so an SVG
 * can be drawn at true size and its lettering never shrinks below the caption size.
 */
export function Stage({ height, label, children, className }: { height: number; label: string; children: (width: number) => ReactNode; className?: string }) {
  const [ref, size] = useSize<HTMLDivElement>();
  const w = Math.max(240, Math.floor(size.w));
  return (
    <div ref={ref} className={cx("w-full overflow-hidden rounded bg-scope", className)} style={{ height }}>
      {size.w > 0 && (
        <svg width={w} height={height} role="img" aria-label={label} className="block font-cond text-2xs">
          {children(w)}
        </svg>
      )}
    </div>
  );
}

export interface PlotScales {
  sx: (x: number) => number;
  sy: (y: number) => number;
  /** Plot area in pixels: left, top, inner width and height. */
  left: number;
  top: number;
  iw: number;
  ih: number;
}

/** A framed plot with ticks and axis labels; draw the marks through the scales given to `children`. */
export function Plot({
  height = 220,
  label,
  x,
  y,
  xLabel,
  yLabel,
  xTicks,
  yTicks,
  formatX = String,
  formatY = String,
  children,
}: {
  height?: number;
  label: string;
  x: [number, number];
  y: [number, number];
  xLabel?: string;
  yLabel?: string;
  xTicks?: number[];
  yTicks?: number[];
  formatX?: (v: number) => string;
  formatY?: (v: number) => string;
  children: (s: PlotScales) => ReactNode;
}) {
  return (
    <Stage height={height} label={label}>
      {(w) => {
        const left = yLabel ? 58 : 44;
        const top = 10;
        const iw = w - left - 14;
        const ih = height - top - (xLabel ? 40 : 24);
        const sx = (v: number) => left + ((v - x[0]) / (x[1] - x[0])) * iw;
        const sy = (v: number) => top + ih - ((v - y[0]) / (y[1] - y[0])) * ih;
        const xt = (xTicks ?? niceTicks(x[0], x[1], 6)).filter((v) => v >= Math.min(...x) && v <= Math.max(...x));
        const yt = (yTicks ?? niceTicks(y[0], y[1], 5)).filter((v) => v >= Math.min(...y) && v <= Math.max(...y));
        return (
          <>
            {xt.map((v) => (
              <g key={`x${v}`}>
                <line x1={sx(v)} x2={sx(v)} y1={top} y2={top + ih} stroke={INK.grid} />
                <text x={sx(v)} y={top + ih + 14} textAnchor="middle" fill={INK.tick}>
                  {formatX(v)}
                </text>
              </g>
            ))}
            {yt.map((v) => (
              <g key={`y${v}`}>
                <line x1={left} x2={left + iw} y1={sy(v)} y2={sy(v)} stroke={INK.grid} />
                <text x={left - 6} y={sy(v) + 4} textAnchor="end" fill={INK.tick}>
                  {formatY(v)}
                </text>
              </g>
            ))}
            <rect x={left} y={top} width={iw} height={ih} fill="none" stroke={INK.frame} />
            {xLabel && (
              <text x={left + iw / 2} y={height - 8} textAnchor="middle" fill={INK.muted}>
                {xLabel}
              </text>
            )}
            {yLabel && (
              <text transform={`translate(13 ${top + ih / 2}) rotate(-90)`} textAnchor="middle" fill={INK.muted}>
                {yLabel}
              </text>
            )}
            {children({ sx, sy, left, top, iw, ih })}
          </>
        );
      }}
    </Stage>
  );
}

/** Where the idea is used in the field, and how it reaches a developer's code. */
export function Usage({ where, inSoftware }: { where: readonly string[]; inSoftware: readonly string[] }) {
  const m = useMessages(M);
  return (
    <section className="grid gap-x-8 gap-y-3 border-t border-line-strong/70 pt-3 text-sm md:grid-cols-2">
      <div>
        <h2 className="text-base font-semibold text-fg">{m.where}</h2>
        <ul className="mt-1 list-disc space-y-1 pl-4 leading-relaxed text-fg/90 marker:text-truth">
          {where.map((t) => (
            <li key={t}>{rich(t)}</li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="text-base font-semibold text-fg">{m.inSoftware}</h2>
        <ul className="mt-1 list-disc space-y-1 pl-4 leading-relaxed text-fg/90 marker:text-accent">
          {inSoftware.map((t) => (
            <li key={t}>{rich(t)}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The few sentences worth remembering, set between two hairlines. */
export function KeyPoints({ points }: { points: readonly string[] }) {
  const m = useMessages(M);
  return (
    <div className="border-y border-line py-2 text-sm">
      <p className="font-semibold text-fg">{m.keyPoints}</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-4 leading-relaxed text-fg/90 marker:text-accent">
        {points.map((t) => (
          <li key={t}>{rich(t)}</li>
        ))}
      </ul>
    </div>
  );
}

/** Optional detail for those who want the formula; closed by default. */
export function Formula({ children }: { children: ReactNode }) {
  const m = useMessages(M);
  return (
    <details className="max-w-[72ch] text-sm">
      <summary className="cursor-pointer text-xs font-medium text-muted hover:text-fg">{m.formula}</summary>
      <div className="mt-1.5 space-y-1 rounded border border-line bg-bg px-2.5 py-2 font-mono text-2xs leading-relaxed text-fg/90">{children}</div>
    </details>
  );
}

/** A readout row under or beside a figure: a few named values in the data lettering. */
export function Readouts({ items }: { items: { k: string; v: string; tone?: "ok" | "warn" | "err" }[] }) {
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-1.5">
      {items.map((it) => (
        <div key={it.k} className="min-w-0">
          <dt className="text-2xs text-faint">{it.k}</dt>
          <dd className={cx("font-cond text-sm font-medium tabular", it.tone === "ok" ? "text-ok" : it.tone === "warn" ? "text-warn" : it.tone === "err" ? "text-err" : "text-fg")}>{it.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A short list of named things with one line each, such as the fields of a record. */
export function Defs({ items }: { items: { term: string; unit?: string; desc: string }[] }) {
  return (
    <dl className="max-w-[80ch] divide-y divide-line border-y border-line text-sm">
      {items.map((it) => (
        <div key={it.term} className="grid gap-x-4 gap-y-0.5 py-1.5 sm:grid-cols-[190px_1fr]">
          <dt className="font-semibold text-fg">
            {it.term}
            {it.unit && <span className="ml-1.5 font-cond text-xs font-normal text-faint">{it.unit}</span>}
          </dt>
          <dd className="leading-relaxed text-fg/90">{rich(it.desc)}</dd>
        </div>
      ))}
    </dl>
  );
}

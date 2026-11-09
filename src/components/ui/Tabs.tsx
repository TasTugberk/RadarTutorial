"use client";
import { Fragment, type KeyboardEvent, type ReactNode, useRef } from "react";
import { cx } from "./primitives";

export interface TabDef<T extends string> {
  id: T;
  label: ReactNode;
  count?: number;
  disabled?: boolean;
  /** Draws a divider before this tab to separate groups (lesson tabs from data tabs). */
  separatorBefore?: boolean;
}

/** Accessible tab list (arrow keys / Home / End move between tabs). */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  idPrefix,
  className,
  size = "md",
}: {
  tabs: TabDef<T>[];
  value: T;
  onChange: (v: T) => void;
  idPrefix: string;
  className?: string;
  size?: "sm" | "md";
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = tabs.filter((t) => !t.disabled);
  const onKey = (e: KeyboardEvent) => {
    const i = enabled.findIndex((t) => t.id === value);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % enabled.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = enabled.length - 1;
    if (n < 0) return;
    e.preventDefault();
    onChange(enabled[n].id);
    const idx = tabs.findIndex((t) => t.id === enabled[n].id);
    refs.current[idx]?.focus();
  };
  return (
    <div role="tablist" aria-orientation="horizontal" className={cx("flex items-stretch gap-0.5", className)} onKeyDown={onKey}>
      {tabs.map((t, i) => {
        const sel = t.id === value;
        return (
          <Fragment key={t.id}>
            {t.separatorBefore && <span aria-hidden className="mx-1.5 my-2 w-px bg-line-strong" />}
            <button
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="tab"
              type="button"
              id={`${idPrefix}-tab-${t.id}`}
              aria-selected={sel}
              aria-controls={`${idPrefix}-panel-${t.id}`}
              tabIndex={sel ? 0 : -1}
              disabled={t.disabled}
              onClick={() => onChange(t.id)}
              className={cx(
                "relative inline-flex items-center gap-1.5 border-b-2 px-2.5 whitespace-nowrap transition-colors disabled:opacity-40",
                size === "sm" ? "h-8 text-xs" : "h-9 text-sm",
                sel ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg",
              )}
            >
              {t.label}
              {t.count != null && (
                <span className={cx("rounded-sm px-1 font-mono text-2xs tabular", sel ? "bg-accent-dim text-accent-strong" : "bg-raised text-faint")}>{t.count}</span>
              )}
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}

export function TabPanel({ idPrefix, id, children, className, tabIndex }: { idPrefix: string; id: string; children: ReactNode; className?: string; tabIndex?: number }) {
  return (
    <div role="tabpanel" id={`${idPrefix}-panel-${id}`} aria-labelledby={`${idPrefix}-tab-${id}`} className={className} tabIndex={tabIndex}>
      {children}
    </div>
  );
}

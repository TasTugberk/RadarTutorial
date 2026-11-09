"use client";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cx } from "./primitives";

/**
 * Disclosure button with a non-modal panel (layer and display settings on the scope).
 * Escape or a click outside closes it; focus returns to the button.
 */
export function Popover({
  label,
  icon: Icon,
  badge,
  children,
  align = "left",
  panelLabel,
  width = "w-80",
}: {
  label: string;
  icon?: LucideIcon;
  badge?: ReactNode;
  children: ReactNode;
  align?: "left" | "right";
  panelLabel: string;
  width?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      btnRef.current?.focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={btnRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className={cx(
          "inline-flex h-7 items-center gap-1.5 rounded-sm px-1.5 text-sm whitespace-nowrap transition-colors",
          open ? "font-semibold text-accent-strong" : "text-fg hover:text-accent-strong",
        )}
      >
        {Icon && <Icon size={14} strokeWidth={1.75} aria-hidden />}
        {label}
        {badge}
        <ChevronDown size={13} aria-hidden className={cx("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div
          id={id}
          role="group"
          aria-label={panelLabel}
          className={cx(
            "absolute top-full z-30 mt-1 max-h-[70vh] overflow-auto rounded border border-line-strong bg-overlay p-3 shadow-[var(--shadow-float)]",
            width,
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}

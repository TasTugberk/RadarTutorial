"use client";
import { useRef } from "react";
import { cx } from "./primitives";

/**
 * Drag / keyboard resizable separator. `value` is the size of the panel it controls;
 * `invert` means dragging towards negative coordinates grows the panel.
 */
export function Splitter({
  orientation,
  value,
  min,
  max,
  onChange,
  label,
  invert = false,
}: {
  orientation: "vertical" | "horizontal";
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  label: string;
  invert?: boolean;
}) {
  const start = useRef<{ pos: number; value: number } | null>(null);
  const clamp = (v: number) => Math.max(min, Math.min(max, v));
  const vertical = orientation === "vertical";
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      onPointerDown={(e) => {
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        start.current = { pos: vertical ? e.clientX : e.clientY, value };
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        const d = (vertical ? e.clientX : e.clientY) - start.current.pos;
        onChange(clamp(start.current.value + (invert ? -d : d)));
      }}
      onPointerUp={() => (start.current = null)}
      onKeyDown={(e) => {
        const grow = vertical ? (invert ? "ArrowLeft" : "ArrowRight") : invert ? "ArrowUp" : "ArrowDown";
        const shrink = vertical ? (invert ? "ArrowRight" : "ArrowLeft") : invert ? "ArrowDown" : "ArrowUp";
        if (e.key === grow) {
          e.preventDefault();
          onChange(clamp(value + 24));
        } else if (e.key === shrink) {
          e.preventDefault();
          onChange(clamp(value - 24));
        }
      }}
      className={cx(
        "group relative z-10 shrink-0 bg-line/70 transition-colors hover:bg-accent/60 focus-visible:bg-accent",
        vertical ? "w-1 cursor-col-resize" : "h-1 cursor-row-resize",
      )}
    />
  );
}

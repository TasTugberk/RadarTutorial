"use client";
import { type ReactNode, useEffect, useId, useState } from "react";
import { messages, useMessages } from "@/i18n";
import { cx } from "./primitives";

const M = messages({
  en: {
    required: "Required.",
    number: "Enter a number.",
    whole: "Enter a whole number.",
    min: (v: string) => `Minimum ${v}.`,
    max: (v: string) => `Maximum ${v}.`,
    on: "On",
    off: "Off",
  },
  tr: {
    required: "Zorunlu alan.",
    number: "Bir sayı girin.",
    whole: "Tam sayı girin.",
    min: (v: string) => `En az ${v}.`,
    max: (v: string) => `En çok ${v}.`,
    on: "Açık",
    off: "Kapalı",
  },
});

const inputCls =
  "h-8 w-full rounded border border-line-strong bg-bg px-2 text-sm text-fg placeholder:text-faint focus:border-accent disabled:opacity-50";

export function FieldShell({ label, hint, error, children, htmlFor, unit, right }: { label: ReactNode; hint?: ReactNode; error?: string | null; children: ReactNode; htmlFor: string; unit?: string; right?: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-xs font-medium text-muted">
          {label}
          {unit && <span className="ml-1 font-normal text-faint">({unit})</span>}
        </label>
        {right}
      </div>
      {children}
      {error ? (
        <p id={`${htmlFor}-err`} role="alert" className="mt-1 text-2xs text-err">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 text-2xs text-faint">{hint}</p>
      ) : null}
    </div>
  );
}

/**
 * Number input that keeps a text draft, validates on change and commits only valid values.
 */
export function NumberField({
  label,
  value,
  onCommit,
  validate,
  unit,
  hint,
  step,
  min,
  max,
  disabled,
  commitOnBlur = true,
  integer,
}: {
  label: ReactNode;
  value: number;
  onCommit: (v: number) => void;
  validate?: (v: number) => string | null;
  unit?: string;
  hint?: ReactNode;
  step?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  commitOnBlur?: boolean;
  integer?: boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState<string | null>(null);
  const m = useMessages(M);
  useEffect(() => {
    setDraft(String(value));
    setError(null);
  }, [value]);

  const check = (s: string): { v: number | null; err: string | null } => {
    if (s.trim() === "") return { v: null, err: m.required };
    const v = Number(s);
    if (!Number.isFinite(v)) return { v: null, err: m.number };
    if (integer && !Number.isInteger(v)) return { v: null, err: m.whole };
    if (min != null && v < min) return { v: null, err: m.min(`${min}${unit ? " " + unit : ""}`) };
    if (max != null && v > max) return { v: null, err: m.max(`${max}${unit ? " " + unit : ""}`) };
    const e = validate?.(v) ?? null;
    return { v: e ? null : v, err: e };
  };

  const commit = () => {
    const { v, err } = check(draft);
    setError(err);
    if (v != null && v !== value) onCommit(v);
  };

  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id} unit={unit}>
      <input
        id={id}
        inputMode="decimal"
        className={cx(inputCls, "font-mono tabular", error && "border-err")}
        value={draft}
        step={step}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
        onChange={(e) => {
          setDraft(e.target.value);
          setError(check(e.target.value).err);
        }}
        onBlur={() => commitOnBlur && commit()}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") {
            setDraft(String(value));
            setError(null);
          }
        }}
      />
    </FieldShell>
  );
}

export function TextField({ label, value, onChange, hint, error, placeholder, disabled, multiline }: { label: ReactNode; value: string; onChange: (v: string) => void; hint?: ReactNode; error?: string | null; placeholder?: string; disabled?: boolean; multiline?: boolean }) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id}>
      {multiline ? (
        <textarea id={id} className={cx(inputCls, "h-20 py-1.5", error && "border-err")} value={value} placeholder={placeholder} disabled={disabled} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />
      ) : (
        <input id={id} className={cx(inputCls, error && "border-err")} value={value} placeholder={placeholder} disabled={disabled} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />
      )}
    </FieldShell>
  );
}

export function SelectField<T extends string>({ label, value, onChange, options, hint, disabled }: { label: ReactNode; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; hint?: ReactNode; disabled?: boolean }) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} htmlFor={id}>
      <select id={id} className={inputCls} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function Select<T extends string>({ value, onChange, options, label, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string; className?: string }) {
  return (
    <select aria-label={label} title={label} className={cx("h-7 rounded border border-line-strong bg-bg px-1.5 text-xs text-fg focus:border-accent", className)} value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function SearchInput({ value, onChange, placeholder, label, className }: { value: string; onChange: (v: string) => void; placeholder?: string; label: string; className?: string }) {
  return (
    <input
      type="search"
      aria-label={label}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cx("h-7 rounded border border-line-strong bg-bg px-2 text-xs text-fg placeholder:text-faint focus:border-accent", className)}
    />
  );
}

export function Toggle({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; description?: ReactNode; disabled?: boolean }) {
  const id = useId();
  const m = useMessages(M);
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <label htmlFor={id} className="text-xs font-medium text-muted">
          {label}
        </label>
        {description && <p className="text-2xs text-faint">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx(
          "relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors disabled:opacity-40",
          checked ? "border-accent bg-accent/30" : "border-line-strong bg-bg",
        )}
      >
        <span className={cx("inline-block h-3.5 w-3.5 rounded-full transition-transform", checked ? "translate-x-4 bg-accent-strong" : "translate-x-0.5 bg-muted")} />
        <span className="sr-only">{checked ? m.on : m.off}</span>
      </button>
    </div>
  );
}

export function Checkbox({ checked, onChange, label, title }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; title?: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-muted select-none hover:text-fg" title={title}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-3.5 w-3.5" />
      {label}
    </label>
  );
}

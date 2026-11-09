"use client";
import { ChevronDown, ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ButtonHTMLAttributes, type ReactNode, forwardRef, useState } from "react";
import { PageIntentStrip } from "./PageIntent";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-strong border-transparent font-semibold",
  secondary: "bg-surface text-fg border-line-strong hover:bg-hover",
  ghost: "bg-transparent text-muted border-transparent hover:bg-hover hover:text-fg",
  danger: "bg-err-dim text-err border-err/40 hover:bg-err/20",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md";
  icon?: LucideIcon;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", size = "md", icon: Icon, className, children, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded border whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-45",
        size === "sm" ? "h-7 px-2 text-xs" : "h-8 px-3 text-sm",
        variants[variant],
        className,
      )}
      {...rest}
    >
      {Icon && <Icon size={size === "sm" ? 14 : 15} strokeWidth={1.75} aria-hidden />}
      {children}
    </button>
  );
});

export function ButtonLink({ href, children, variant = "secondary", icon: Icon, className }: { href: string; children: ReactNode; variant?: Variant; icon?: LucideIcon; className?: string }) {
  return (
    <Link
      href={href}
      className={cx("inline-flex h-8 items-center gap-1.5 rounded border px-3 text-sm whitespace-nowrap transition-colors", variants[variant], className)}
    >
      {Icon && <Icon size={15} strokeWidth={1.75} aria-hidden />}
      {children}
    </Link>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  size?: "sm" | "md";
}

export function IconButton({ icon: Icon, label, active, size = "md", className, type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cx(
        "inline-flex items-center justify-center rounded border transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        size === "sm" ? "h-7 w-7" : "h-8 w-8",
        active ? "border-transparent text-accent" : "border-transparent text-muted hover:bg-hover hover:text-fg",
        className,
      )}
      {...rest}
    >
      <Icon size={size === "sm" ? 14 : 16} strokeWidth={1.75} aria-hidden />
    </button>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded border border-line-strong bg-raised px-1 font-mono text-2xs text-muted">{children}</kbd>;
}

type Tone = "neutral" | "accent" | "ok" | "warn" | "err" | "truth";
const tones: Record<Tone, string> = {
  neutral: "border-line-strong text-muted bg-raised",
  accent: "border-accent/40 text-accent-strong bg-accent-dim",
  ok: "border-ok/40 text-ok bg-ok/10",
  warn: "border-warn/40 text-warn bg-warn-dim",
  err: "border-err/40 text-err bg-err-dim",
  truth: "border-truth/40 text-truth bg-truth/10",
};

export function Badge({ tone = "neutral", children, className, title }: { tone?: Tone; children: ReactNode; className?: string; title?: string }) {
  return (
    <span title={title} className={cx("inline-flex items-center gap-1 rounded-sm border px-1.5 text-2xs leading-[18px] font-medium whitespace-nowrap", tones[tone], className)}>
      {children}
    </span>
  );
}

/**
 * A section of a page. No box: a hairline above and the heading carry the structure, as a map
 * sheet's margin sections do, so panels never nest borders inside borders.
 */
export function Panel({
  title,
  actions,
  children,
  className,
  bodyClassName,
  subtitle,
  id,
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  id?: string;
}) {
  return (
    <section aria-labelledby={id} className={cx("flex min-h-0 min-w-0 flex-col border-t border-line-strong/70 pt-3", className)}>
      {(title || actions) && (
        <header className="flex items-start justify-between gap-3 pb-2">
          <div className="min-w-0">
            {title && (
              <h2 id={id} className="text-lg leading-tight font-semibold text-fg">
                {title}
              </h2>
            )}
            {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
        </header>
      )}
      <div className={cx("min-h-0 flex-1", bodyClassName)}>{children}</div>
    </section>
  );
}

export function Collapsible({ title, defaultOpen = true, children, right }: { title: ReactNode; defaultOpen?: boolean; children: ReactNode; right?: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line last:border-b-0">
      <div className="flex items-center justify-between pr-2">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex flex-1 items-center gap-1.5 px-3 py-2 text-left text-sm font-semibold text-fg hover:text-accent-strong">
          {open ? <ChevronDown size={15} aria-hidden /> : <ChevronRight size={15} aria-hidden />}
          {title}
        </button>
        {right}
      </div>
      {open && <div className="px-3 pb-3">{children}</div>}
    </div>
  );
}

export function KV({ items, cols = 2 }: { items: { k: ReactNode; v: ReactNode; title?: string; note?: ReactNode }[]; cols?: 1 | 2 | 3 }) {
  return (
    <dl className={cx("grid gap-x-4 gap-y-1.5", cols === 1 ? "grid-cols-1" : cols === 2 ? "grid-cols-2" : "grid-cols-3")}>
      {items.map((it, i) => (
        <div key={i} className="min-w-0" title={it.title}>
          <dt className="text-2xs text-faint">{it.k}</dt>
          <dd className="font-cond text-sm font-medium break-words text-fg tabular">{it.v}</dd>
          {it.note && <dd className="text-2xs text-faint">{it.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function EmptyState({ icon: Icon, title, children, action }: { icon?: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex h-full min-h-24 flex-col items-center justify-center gap-2 px-4 py-6 text-center">
      {Icon && <Icon size={22} strokeWidth={1.5} className="text-faint" aria-hidden />}
      <p className="text-sm font-medium text-muted">{title}</p>
      {children && <div className="max-w-md text-xs text-faint">{children}</div>}
      {action}
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line px-6 pt-5 pb-4">
      <div className="min-w-0">
        <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.01em] text-fg">{title}</h1>
        {description && <p className="mt-1 max-w-[70ch] text-sm text-muted">{description}</p>}
        <PageIntentStrip pathname={pathname} />
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Callout({ tone = "neutral", title, children, icon: Icon }: { tone?: "neutral" | "warn" | "err" | "accent" | "truth"; title?: string; children: ReactNode; icon?: LucideIcon }) {
  const t = {
    neutral: "border-line-strong bg-raised text-muted",
    warn: "border-warn/40 bg-warn-dim text-warn",
    err: "border-err/40 bg-err-dim text-err",
    accent: "border-accent/40 bg-accent-dim text-accent-strong",
    truth: "border-truth/40 bg-truth/10 text-truth",
  }[tone];
  return (
    <div role={tone === "err" ? "alert" : undefined} className={cx("flex gap-2 rounded border px-3 py-2 text-xs", t)}>
      {Icon && <Icon size={15} className="mt-px shrink-0" aria-hidden />}
      <div className="min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? "mt-0.5 text-fg/80" : "text-fg/85"}>{children}</div>
      </div>
    </div>
  );
}

export function Mono({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx("font-mono tabular", className)}>{children}</span>;
}

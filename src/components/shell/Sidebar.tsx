"use client";
import { PanelLeftClose, PanelLeftOpen, Radar } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cx } from "@/components/ui/primitives";
import { useUi } from "@/store/ui";
import { messages, useMessages } from "@/i18n";
import { useNav } from "./nav";

const M = messages({
  en: {
    primary: "Primary",
    training: "Training",
    expand: "Expand navigation",
    collapse: "Collapse navigation",
    disclaimer: "Synthetic training model. Data is generated, not captured; behaviour is illustrative, not operational.",
  },
  tr: {
    primary: "Ana gezinme",
    training: "Eğitim",
    expand: "Gezinmeyi genişlet",
    collapse: "Gezinmeyi daralt",
    disclaimer: "Sentetik eğitim modeli. Veriler toplanmamış, üretilmiştir; davranış operasyonel değil, açıklayıcıdır.",
  },
});

export function Sidebar() {
  const pathname = usePathname();
  const navCollapsed = useUi((s) => s.navCollapsed);
  const setUi = useUi((s) => s.set);
  // Below 1280 px the navigation folds to icons so the workspace keeps its width; the toggle
  // still expands it for the current visit.
  const narrow = useNarrow();
  const [expandedNarrow, setExpandedNarrow] = useState(false);
  const collapsed = narrow ? !expandedNarrow : navCollapsed;
  const toggle = () => (narrow ? setExpandedNarrow(!expandedNarrow) : setUi({ navCollapsed: !navCollapsed }));
  const m = useMessages(M);
  const nav = useNav();
  return (
    <nav aria-label={m.primary} className={cx("flex h-full shrink-0 flex-col border-r border-line bg-rail text-rail-ink", collapsed ? "w-12" : "w-56")}>
      <div className={cx("flex h-12 items-center", collapsed ? "justify-center" : "justify-between px-4")}>
        {!collapsed && (
          <Link href="/" className="flex items-center gap-2 text-base font-semibold text-rail-ink">
            <Radar size={18} className="text-accent" aria-hidden />
            <span>
              Radar Sim <span className="font-normal text-rail-muted">{m.training}</span>
            </span>
          </Link>
        )}
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? m.expand : m.collapse}
          title={collapsed ? m.expand : m.collapse}
          className="rounded p-1 text-rail-muted hover:bg-rail-active hover:text-rail-ink"
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {nav.map((g) => (
          <div key={g.title} className="mb-1.5">
            {!collapsed && <p className="px-4 pt-1 pb-0.5 font-cond text-xs font-semibold text-rail-muted">{g.title}</p>}
            {collapsed && <div className="mx-3 my-1 border-t border-rail-muted/30" />}
            <ul>
              {g.items.map((it) => {
                const active = it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
                const Icon = it.icon;
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? it.label : `${it.label} — ${it.description}`}
                      className={cx(
                        "mx-2 flex h-[30px] items-center gap-2 rounded-sm px-2 text-sm transition-colors",
                        active ? "bg-rail-active font-semibold text-accent-strong" : "text-rail-ink hover:bg-rail-active/70",
                        collapsed && "justify-center px-0",
                      )}
                    >
                      <Icon size={16} strokeWidth={1.75} className={active ? "text-accent" : "text-rail-muted"} aria-hidden />
                      {!collapsed && <span className="truncate">{it.label}</span>}
                      {collapsed && <span className="sr-only">{it.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {!collapsed && (
        <p className="border-t border-rail-muted/30 px-4 py-3 text-xs leading-snug text-rail-muted">
          {m.disclaimer}
        </p>
      )}
    </nav>
  );
}

function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1279px)");
    setNarrow(mq.matches);
    const h = (e: MediaQueryListEvent) => setNarrow(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return narrow;
}

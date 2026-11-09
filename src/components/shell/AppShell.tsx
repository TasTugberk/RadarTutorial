"use client";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { Toaster } from "@/components/ui/Toaster";
import { messages, useLocale, useMessages } from "@/i18n";
import { useMounted, useReducedMotion, useTheme } from "@/store/hooks";
import { usePrefs } from "@/store/prefs";
import { useToast } from "@/store/toast";
import { getRunner, useSim } from "@/store/sim";
import { isTyping } from "./GlobalSearch";
import { Sidebar } from "./Sidebar";
import { SimulationDriver } from "./SimulationDriver";
import { TopBar } from "./TopBar";

const M = messages({
  en: { loading: "Loading workstation…", skip: "Skip to content" },
  tr: { loading: "Çalışma istasyonu yükleniyor…", skip: "İçeriğe atla" },
});

function useGlobalShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      const st = useSim.getState();
      const r = getRunner();
      if (!r || !st.sessionId) return;
      const scanTicks = Math.round(r.config.scan.scanPeriodS * 10);
      if (e.key === " " && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        st.togglePlay();
      } else if (e.key === "ArrowRight" && !(e.target as HTMLElement)?.closest?.("[role=tablist],table")) {
        e.preventDefault();
        st.step(e.shiftKey ? scanTicks : 1);
      } else if (e.key === "ArrowLeft" && !(e.target as HTMLElement)?.closest?.("[role=tablist],table")) {
        e.preventDefault();
        st.step(e.shiftKey ? -scanTicks : -1);
      } else if (e.key === "l" || e.key === "L") {
        st.goLive();
      } else if (e.key === "Escape") {
        st.select(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

export function AppShell({ children }: { children: ReactNode }) {
  const mounted = useMounted();
  const reduce = useReducedMotion();
  const theme = useTheme();
  useGlobalShortcuts();
  const pathname = usePathname();
  const locale = useLocale();
  const m = useMessages(M);
  useEffect(() => {
    document.documentElement.lang = locale;
    // Toasts hold rendered text; drop them so none stays in the previous language.
    useToast.setState({ toasts: [] });
  }, [locale]);
  useEffect(() => {
    usePrefs.getState().markObjective(`visit:${pathname}`);
  }, [pathname]);
  useEffect(() => {
    document.documentElement.dataset.motion = reduce ? "reduce" : "full";
  }, [reduce]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center text-xs text-faint" aria-busy="true">
        {m.loading}
      </div>
    );
  }
  return (
    <div key={locale} className="flex h-screen overflow-hidden">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-accent focus:px-2 focus:py-1 focus:text-bg">
        {m.skip}
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main id="main" className="min-h-0 flex-1 overflow-auto">
          {children}
        </main>
      </div>
      <SimulationDriver />
      <Toaster />
    </div>
  );
}

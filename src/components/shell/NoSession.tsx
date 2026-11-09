"use client";
import { BookOpen, History, Play, Radar } from "lucide-react";
import Link from "next/link";
import { Button, EmptyState } from "@/components/ui/primitives";
import { messages, useLocale, useMessages } from "@/i18n";
import { scenarioName } from "@/i18n/content/scenarios";
import { fmtSimTime, tickToTime } from "@/lib/domain/units";
import { BUILTIN_SCENARIOS } from "@/lib/sim/scenarios";
import { usePrefs } from "@/store/prefs";
import { useSim } from "@/store/sim";

const M = messages({
  en: {
    title: "No active simulation session",
    body: (what: string) => `${what[0].toUpperCase() + what.slice(1)} needs session data. Resume your last session or start a scenario.`,
    thisView: "this view",
    resume: (name: string, t: string) => `Resume ${name} (${t})`,
    start: "Start “First Detection”",
    library: "Scenario Library",
  },
  tr: {
    title: "Etkin simülasyon oturumu yok",
    body: (what: string) => `${what[0].toLocaleUpperCase("tr") + what.slice(1)} için oturum verisi gerekiyor. Son oturumuna devam et ya da bir senaryo başlat.`,
    thisView: "bu görünüm",
    resume: (name: string, t: string) => `${name} oturumuna devam et (${t})`,
    start: "“İlk Tespit” senaryosunu başlat",
    library: "Senaryo Kütüphanesi",
  },
});

export function NoSession({ what }: { what?: string }) {
  const m = useMessages(M);
  const locale = useLocale();
  const last = usePrefs((s) => s.lastSession);
  const loadSaved = useSim((s) => s.loadSaved);
  const loadScenario = useSim((s) => s.loadScenario);
  return (
    <EmptyState icon={Radar} title={m.title}>
      <p>{m.body(what ?? m.thisView)}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {last && (
          <Button icon={History} onClick={() => loadSaved(last)}>
            {m.resume(scenarioName(last.scenarioId, last.scenarioSnapshot.name, locale), fmtSimTime(tickToTime(last.headTick)))}
          </Button>
        )}
        <Button variant="primary" icon={Play} onClick={() => loadScenario(BUILTIN_SCENARIOS[0])}>
          {m.start}
        </Button>
        <Link href="/learn/scenarios" className="inline-flex h-8 items-center gap-1.5 rounded border border-line-strong bg-raised px-3 text-sm hover:bg-hover">
          <BookOpen size={15} aria-hidden /> {m.library}
        </Link>
      </div>
    </EmptyState>
  );
}

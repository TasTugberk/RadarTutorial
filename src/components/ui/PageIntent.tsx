"use client";
import { ChevronDown, ChevronRight, Target } from "lucide-react";
import { messages, useLocale, useMessages } from "@/i18n";
import { pageIntent } from "@/i18n/content/pages";
import type { ScenarioIntent } from "@/i18n/content/scenarios";
import { useUi } from "@/store/ui";

const M = messages({
  en: { why: "Why this page", gain: "What you gain", scenarioGain: "What you gain", relevance: "In real systems", show: "Show", hide: "Hide" },
  tr: { why: "Bu sayfanın amacı", gain: "Kazanımlarınız", scenarioGain: "Kazanımlarınız", relevance: "Gerçek sistemlerde", show: "Göster", hide: "Gizle" },
});

/** Collapsible "why this page / what you gain" strip, keyed by route. */
export function PageIntentStrip({ pathname }: { pathname: string }) {
  const locale = useLocale();
  const m = useMessages(M);
  const collapsed = useUi((s) => s.collapsedIntents.includes(pathname));
  const toggle = useUi((s) => s.toggleIntent);
  const intent = pageIntent(pathname, locale);
  if (!intent) return null;
  return (
    <div className="mt-3 max-w-4xl text-sm">
      <button
        type="button"
        aria-expanded={!collapsed}
        onClick={() => toggle(pathname)}
        className="flex w-full items-center gap-1.5 py-0.5 text-left text-accent-strong hover:text-fg"
      >
        {collapsed ? <ChevronRight size={13} aria-hidden /> : <ChevronDown size={13} aria-hidden />}
        <Target size={13} aria-hidden />
        <span className="font-semibold">{m.why}</span>
        {collapsed && <span className="truncate font-normal text-muted">— {intent.intent}</span>}
      </button>
      {!collapsed && (
        <div className="grid gap-x-8 gap-y-2 pt-1.5 pb-1 pl-[22px] sm:grid-cols-[1fr_1fr]">
          <p className="text-fg/85">{intent.intent}</p>
          <div>
            <p className="text-sm font-semibold text-fg">{m.gain}</p>
            <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-fg/85 marker:text-accent">
              {intent.gains.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

/** What a scenario teaches and how it shows up in real systems, for briefings and the scenario library. */
export function ScenarioIntentView({ intent, compact = false }: { intent: ScenarioIntent; compact?: boolean }) {
  const m = useMessages(M);
  return (
    <div className={compact ? "space-y-2 text-sm" : "grid gap-3 text-sm sm:grid-cols-2"}>
      <div>
        <p className="text-sm font-semibold text-fg">{m.scenarioGain}</p>
        <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-fg/85 marker:text-accent">
          {intent.gains.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </div>
      {intent.inPractice.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-fg">{m.relevance}</p>
          <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-fg/85 marker:text-truth">
            {intent.inPractice.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

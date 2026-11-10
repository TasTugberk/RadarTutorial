"use client";
import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { SearchInput } from "@/components/ui/Fields";
import { Button, PageHeader, cx } from "@/components/ui/primitives";
import { messages, useLocale, useMessages } from "@/i18n";
import { useGlossary } from "@/i18n/content/glossary";
import type { GlossaryEntry } from "@/lib/domain/glossary";
import { usePrefs } from "@/store/prefs";

const M = messages({
  en: {
    title: "Glossary",
    description: "Each term starts with the idea in plain words, then what it means in practice. Formulas are optional detail. A target, a detection and a track are different things and are never used interchangeably.",
    search: "Search glossary",
    placeholder: "Search terms",
    why: "Why it matters",
    formula: "Formula",
    related: "Related:",
    read: "Read",
    markRead: "Mark as read",
    none: "No terms match.",
  },
  tr: {
    title: "Sözlük",
    description: "Her madde önce kavramı sade bir dille anlatır, ardından pratikteki karşılığını verir. Formüller isteğe bağlı ayrıntıdır. Hedef, tespit ve iz ayrı kavramlardır; hiçbir yerde birbirinin yerine kullanılmaz.",
    search: "Sözlükte ara",
    placeholder: "Terim ara",
    why: "Neden önemli",
    formula: "Formül",
    related: "İlgili terimler:",
    read: "Okundu",
    markRead: "Okundu olarak işaretle",
    none: "Eşleşen terim bulunamadı.",
  },
});

const TOPICS: Record<"en" | "tr", Record<GlossaryEntry["topic"], string>> = {
  en: { radar: "Radar basics", tracking: "Tracking", ew: "Electronic warfare", signals: "Signals and ES processing", simulator: "Simulator concepts" },
  tr: { radar: "Radar temelleri", tracking: "İz takibi", ew: "Elektronik harp", signals: "Sinyaller ve ED işleme", simulator: "Simülatör kavramları" },
};
const TOPIC_ORDER: GlossaryEntry["topic"][] = ["radar", "tracking", "ew", "signals", "simulator"];

export default function GlossaryPage() {
  const m = useMessages(M);
  const { list: all, byId } = useGlossary();
  const topics = TOPICS[useLocale()];
  const [q, setQ] = useState("");
  const [hash, setHash] = useState("");
  const done = usePrefs((s) => s.objectivesDone);
  const mark = usePrefs((s) => s.markObjective);
  useEffect(() => {
    const h = () => setHash(window.location.hash.slice(1));
    h();
    window.addEventListener("hashchange", h);
    if (window.location.hash) setTimeout(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "center" }), 50);
    return () => window.removeEventListener("hashchange", h);
  }, []);
  const needle = q.trim().toLocaleLowerCase();
  const list = all.filter((g) => !needle || `${g.term} ${g.short} ${g.long} ${g.why ?? ""}`.toLocaleLowerCase().includes(needle));
  const core = ["target", "detection", "track", "ew", "es", "ea"];
  return (
    <div>
      <PageHeader title={m.title} description={m.description} actions={<SearchInput label={m.search} value={q} onChange={setQ} placeholder={m.placeholder} className="w-56" />} />
      <div className="space-y-5 p-5">
        <div className="grid gap-2 md:grid-cols-3">
          {core.map((id) => {
            const g = byId.get(id)!;
            return (
              <a key={id} href={`#${id}`} className="rounded border border-accent/30 bg-accent-dim/40 p-3 hover:border-accent/60">
                <p className="text-sm font-semibold text-accent-strong">{g.term}</p>
                <p className="mt-0.5 text-xs text-muted">{g.short}</p>
              </a>
            );
          })}
        </div>
        {TOPIC_ORDER.map((topic) => {
          const entries = list.filter((g) => g.topic === topic);
          if (!entries.length) return null;
          return (
            <section key={topic} aria-labelledby={`topic-${topic}`}>
              <h2 id={`topic-${topic}`} className="mb-2 text-sm font-semibold text-fg">
                {topics[topic]}
              </h2>
              <dl className="divide-y divide-line border-y border-line">
                {entries.map((g) => {
                  const read = !!done[`glossary:${g.id}`];
                  return (
                    <div key={g.id} id={g.id} className={cx("grid gap-2 px-4 py-3 md:grid-cols-[220px_1fr_auto]", hash === g.id && "bg-accent-dim/40")}>
                      <dt className="text-sm font-semibold">{g.term}</dt>
                      <dd className="text-xs">
                        <p className="text-fg">{g.short}</p>
                        <p className="mt-1 text-muted">{g.long}</p>
                        {g.why && (
                          <p className="mt-1.5 text-fg/85">
                            <span className="font-semibold text-accent-strong">{m.why}: </span>
                            {g.why}
                          </p>
                        )}
                        {g.formula && (
                          <details className="mt-1.5">
                            <summary className="cursor-pointer text-2xs font-medium text-faint hover:text-fg">{m.formula}</summary>
                            <p className="mt-1 rounded border border-line bg-bg px-2 py-1 font-mono text-2xs text-fg/85">{g.formula}</p>
                          </details>
                        )}
                        {g.related.length > 0 && (
                          <p className="mt-1.5 text-2xs text-faint">
                            {m.related}{" "}
                            {g.related.map((r, i) => (
                              <span key={r}>
                                {i > 0 && ", "}
                                <a href={`#${r}`} className="text-accent hover:underline">
                                  {byId.get(r)?.term ?? r}
                                </a>
                              </span>
                            ))}
                          </p>
                        )}
                      </dd>
                      <dd>
                        <Button size="sm" variant={read ? "ghost" : "secondary"} icon={read ? Check : undefined} disabled={read} onClick={() => mark(`glossary:${g.id}`)}>
                          {read ? m.read : m.markRead}
                        </Button>
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          );
        })}
        {list.length === 0 && <p className="text-center text-xs text-faint">{m.none}</p>}
      </div>
    </div>
  );
}

"use client";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cx } from "@/components/ui/primitives";
import type { SelectionKind } from "@/lib/domain/types";
import { fmtSimTime } from "@/lib/domain/units";
import { usePrefs } from "@/store/prefs";
import { allScenarios, getRunner, useSim } from "@/store/sim";
import { messages, useLocale, useMessages } from "@/i18n";
import { useGlossary } from "@/i18n/content/glossary";
import { localizeScenario } from "@/i18n/content/scenarios";
import { LESSONS } from "@/lessons";
import { useNav } from "./nav";

const M = messages({
  en: {
    tracks: "Tracks",
    detections: "Detections",
    events: "Events",
    records: "PDW-style records",
    targets: "Targets (truth)",
    scenarios: "Scenarios",
    lessons: "Lessons",
    pages: "Pages",
    glossary: "Glossary",
    created: (t: string) => `created ${t}`,
    label: "Search IDs, events, lessons, scenarios, pages and glossary",
    placeholder: "Search TRK-, DET-, EVT-, scenarios…  (/)",
    noMatches: "No matches.",
    noMatchesNoSession: "No matches (start a session to search tracks, detections and events).",
  },
  tr: {
    tracks: "İzler",
    detections: "Tespitler",
    events: "Olaylar",
    records: "DTK kayıtları",
    targets: "Hedefler (gerçek durum)",
    scenarios: "Senaryolar",
    lessons: "Dersler",
    pages: "Sayfalar",
    glossary: "Sözlük",
    created: (t: string) => `oluşturulma: ${t}`,
    label: "Kimlik, olay, ders, senaryo, sayfa ve sözlük araması",
    placeholder: "TRK-, DET-, EVT-, senaryo ara…  (/)",
    noMatches: "Sonuç bulunamadı.",
    noMatchesNoSession: "Sonuç bulunamadı. İzlerde, tespitlerde ve olaylarda arama yapmak için bir oturum başlatın.",
  },
});

const DIFFICULTY_TR: Record<string, string> = { beginner: "başlangıç", intermediate: "orta", advanced: "ileri" };

interface Result {
  key: string;
  group: string;
  label: string;
  detail: string;
  run: () => void;
}

export function GlobalSearch() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const router = useRouter();
  const sessionId = useSim((s) => s.sessionId);
  const custom = usePrefs((s) => s.customScenarios);
  const inputRef = useRef<HTMLInputElement>(null);
  const m = useMessages(M);
  const locale = useLocale();
  const nav = useNav();
  const glossary = useGlossary().list;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !isTyping(e.target))) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo<Result[]>(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    const out: Result[] = [];
    const r = getRunner();
    const selectAndGo = (kind: SelectionKind, id: string, href: string, seekTick?: number) => () => {
      const st = useSim.getState();
      if (seekTick != null && seekTick > st.viewTick) st.seek(seekTick);
      st.select({ kind, id });
      router.push(href);
    };
    if (r && sessionId) {
      const up = term.toUpperCase();
      for (const t of r.tracks.values()) {
        if (t.id.includes(up)) out.push({ key: t.id, group: m.tracks, label: t.id, detail: m.created(fmtSimTime(t.createdTick / 10)), run: selectAndGo("track", t.id, "/simulate/live", t.createdTick) });
        if (out.length > 6) break;
      }
      if (up.startsWith("DET")) {
        for (const d of r.detections) {
          if (d.id.includes(up)) out.push({ key: d.id, group: m.detections, label: d.id, detail: fmtSimTime(d.t), run: selectAndGo("detection", d.id, "/simulate/live", d.tick) });
          if (out.length > 14) break;
        }
      }
      let ev = 0;
      for (const e of r.allEvents()) {
        if (e.hidden && !useSim.getState().revealed) continue;
        if (e.id.includes(up) || e.type.includes(up)) {
          out.push({ key: e.id, group: m.events, label: `${e.id} ${e.type}`, detail: fmtSimTime(e.t), run: selectAndGo("event", e.id, "/analyze/events", e.tick) });
          if (++ev > 6) break;
        }
      }
      if (up.startsWith("PDW")) {
        let n = 0;
        for (const p of r.records) {
          if (p.id.includes(up)) {
            out.push({ key: p.id, group: m.records, label: p.id, detail: fmtSimTime(p.toaS), run: selectAndGo("record", p.id, "/analyze/signal", p.tick) });
            if (++n > 6) break;
          }
        }
      }
      for (const t of localizeScenario(r.scenario, locale).targets) {
        if (t.id.toLowerCase().includes(term) || t.label.toLowerCase().includes(term))
          out.push({ key: t.id, group: m.targets, label: `${t.id} ${t.label}`, detail: t.profileId, run: selectAndGo("target", t.id, "/simulate/live") });
      }
    }
    for (const s of allScenarios().map((x) => localizeScenario(x, locale))) {
      if (s.id.toLowerCase().includes(term) || s.name.toLowerCase().includes(term))
        out.push({ key: s.id, group: m.scenarios, label: `${s.id} ${s.name}`, detail: locale === "tr" ? (DIFFICULTY_TR[s.difficulty] ?? s.difficulty) : s.difficulty, run: () => router.push(`/learn/scenarios?focus=${s.id}`) });
    }
    for (const l of LESSONS) {
      if (l.title[locale].toLowerCase().includes(term) || l.id.includes(term)) out.push({ key: `l-${l.id}`, group: m.lessons, label: l.title[locale], detail: l.summary[locale], run: () => router.push(`/learn/lessons/${l.id}`) });
    }
    for (const n of nav.flatMap((g) => g.items)) {
      if (n.label.toLowerCase().includes(term)) out.push({ key: n.href, group: m.pages, label: n.label, detail: n.description, run: () => router.push(n.href) });
    }
    for (const g of glossary) {
      if (g.term.toLowerCase().includes(term)) out.push({ key: `g-${g.id}`, group: m.glossary, label: g.term, detail: g.short, run: () => router.push(`/glossary#${g.id}`) });
    }
    return out.slice(0, 24);
  }, [q, sessionId, custom, router, locale]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (r: Result) => {
    r.run();
    setOpen(false);
    setQ("");
    inputRef.current?.blur();
  };

  return (
    <div className="relative w-full">
      <Search size={14} className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-faint" aria-hidden />
      <input
        ref={inputRef}
        role="combobox"
        aria-expanded={open && results.length > 0}
        aria-controls="global-search-list"
        aria-label={m.label}
        placeholder={m.placeholder}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(results.length - 1, a + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(0, a - 1));
          } else if (e.key === "Enter" && results[active]) {
            choose(results[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
            inputRef.current?.blur();
          }
        }}
        className="h-8 w-full rounded border border-line-strong bg-bg pr-2 pl-7 text-xs text-fg placeholder:text-faint focus:border-accent"
      />
      {open && q.trim() && (
        <ul id="global-search-list" role="listbox" className="absolute top-full right-0 left-0 z-50 mt-1 max-h-96 overflow-auto rounded border border-line-strong bg-overlay py-1 shadow-xl">
          {results.length === 0 && <li className="px-3 py-2 text-xs text-faint">{sessionId ? m.noMatches : m.noMatchesNoSession}</li>}
          {results.map((r, i) => (
            <li
              key={`${r.group}-${r.key}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(r);
              }}
              onMouseEnter={() => setActive(i)}
              className={cx("flex cursor-pointer items-baseline gap-2 px-3 py-1 text-xs", i === active ? "bg-accent-dim" : "")}
            >
              <span className="w-24 shrink-0 text-2xs text-faint">{r.group}</span>
              <span className="truncate font-mono text-fg">{r.label}</span>
              <span className="ml-auto truncate text-2xs text-faint">{r.detail}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function isTyping(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

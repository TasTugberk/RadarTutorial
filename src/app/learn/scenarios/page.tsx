"use client";
import { CheckCircle2, ChevronDown, ChevronRight, Circle, FlaskConical, Play, Radar } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { QuizPanel } from "@/components/learn/QuizPanel";
import { useStartScenario } from "@/components/shell/useStartScenario";
import { DataTable } from "@/components/ui/DataTable";
import { SearchInput, Select } from "@/components/ui/Fields";
import { ScenarioIntentView } from "@/components/ui/PageIntent";
import { Badge, Button, PageHeader, cx } from "@/components/ui/primitives";
import { type Locale, messages, useLocale, useMessages } from "@/i18n";
import { useLocalizedScenarios, useScenarioIntent } from "@/i18n/content/scenarios";
import type { Difficulty, Scenario } from "@/lib/domain/types";
import { bearingOf, fmtDuration } from "@/lib/domain/units";
import { DEFAULT_CONFIG, diffConfig } from "@/lib/sim/config";
import { findTargetProfile } from "@/lib/sim/library";
import { scenarioObjectiveIds } from "@/lib/sim/paths";
import { BUILTIN_SCENARIOS } from "@/lib/sim/scenarios";
import { useRunner } from "@/store/hooks";
import { usePrefs } from "@/store/prefs";
import { useQueryParam } from "@/store/useQueryParam";

const M = messages({
  en: {
    title: "Scenario Library",
    description:
      "Deterministic training scenarios, each built to show one behaviour of a radar or EW system. A scenario is fully defined by its configuration and seed, so the same scenario with the same parameter changes always produces identical data.",
    search: "Search scenarios",
    searchPh: "Search name or concept",
    difficulty: "Difficulty",
    allDiff: "All difficulties",
    newInLab: "New in Laboratory",
    noMatch: "No scenarios match the filter.",
    custom: "custom",
    progressTitle: "Objectives and understanding checks completed in any session",
    progress: (n: number, total: number) => `${n}/${total} done`,
    freeRun: "free run",
    runs: (n: number) => `${n} completed run${n > 1 ? "s" : ""}`,
    resume: "Resume",
    restart: "Restart",
    start: "Start",
    briefing: "Briefing",
    objectives: "Objectives",
    customObjective: "Custom scenario: run it to completion and review the debrief.",
    optional: "(optional)",
    doneBefore: "completed before",
    notDone: "not completed",
    completion: "Completion criteria",
    controls: "Available controls",
    concepts: "Concepts practised",
    understanding: "Check your understanding",
    initial: "Initial conditions",
    initialLine: (seed: number, dur: number, targets: number, clutter: number, masks: number) =>
      `duration ${dur} s · ${targets} target(s) · ${clutter} clutter patch(es) · ${masks} masking sector(s)`,
    seed: "Seed",
    fault: " · 1 injected fault (details hidden until the debrief)",
    jammers: (n: number) => ` · ${n} noise jammer(s)`,
    targetsIn: (id: string) => `Targets in ${id}`,
    colTarget: "Target",
    colProfile: "Profile",
    colStart: "Start",
    colSpeed: "Speed",
    colFrom: "From",
    configVsDefault: "Configuration vs default",
    defaultConfig: "Default radar configuration.",
    timeline: "Scenario timeline",
  },
  tr: {
    title: "Senaryo Kütüphanesi",
    description:
      "Her biri radar ya da EH sisteminin tek bir davranışını göstermek üzere kurulmuş deterministik eğitim senaryoları. Senaryoyu yapılandırması ve tohumu tamamen belirler; aynı senaryo, aynı parametre değişiklikleriyle her seferinde birebir aynı veriyi üretir.",
    search: "Senaryolarda ara",
    searchPh: "Ad ya da kavram ara",
    difficulty: "Zorluk",
    allDiff: "Tüm zorluklar",
    newInLab: "Laboratuvarda oluştur",
    noMatch: "Filtreye uyan senaryo yok.",
    custom: "özel",
    progressTitle: "Herhangi bir oturumda tamamlanan görevler ve anlama soruları",
    progress: (n: number, total: number) => `${n}/${total} tamamlandı`,
    freeRun: "serbest koşum",
    runs: (n: number) => `${n} koşum tamamlandı`,
    resume: "Sürdür",
    restart: "Yeniden başlat",
    start: "Başlat",
    briefing: "Brifing",
    objectives: "Görevler",
    customObjective: "Özel senaryo: sonuna kadar çalıştırın ve görev değerlendirmesini inceleyin.",
    optional: "(isteğe bağlı)",
    doneBefore: "daha önce tamamlandı",
    notDone: "tamamlanmadı",
    completion: "Tamamlanma ölçütü",
    controls: "Kullanılabilir denetimler",
    concepts: "Çalışılan kavramlar",
    understanding: "Bilgi kontrolü",
    initial: "Başlangıç koşulları",
    initialLine: (seed: number, dur: number, targets: number, clutter: number, masks: number) =>
      `süre ${dur} s · ${targets} hedef · ${clutter} kargaşa bölgesi · ${masks} maskeleme sektörü`,
    seed: "Tohum",
    fault: " · enjekte edilmiş 1 hata (ayrıntılar görev değerlendirmesine kadar gizli)",
    jammers: (n: number) => ` · ${n} gürültü karıştırıcısı`,
    targetsIn: (id: string) => `${id} senaryosundaki hedefler`,
    colTarget: "Hedef",
    colProfile: "Profil",
    colStart: "İlk konum",
    colSpeed: "Hız",
    colFrom: "Giriş zamanı",
    configVsDefault: "Varsayılandan farklı ayarlar",
    defaultConfig: "Varsayılan radar yapılandırması.",
    timeline: "Senaryo zaman çizelgesi",
  },
});

const DIFFICULTY: Record<Locale, Record<Difficulty, string>> = {
  en: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" },
  tr: { beginner: "Başlangıç", intermediate: "Orta", advanced: "İleri" },
};

export default function ScenarioLibraryPage() {
  const m = useMessages(M);
  const locale = useLocale();
  const custom = usePrefs((s) => s.customScenarios);
  const done = usePrefs((s) => s.objectivesDone);
  const results = usePrefs((s) => s.results);
  const focus = useQueryParam("focus");
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [diff, setDiff] = useState<"all" | Difficulty>("all");
  const { runner } = useRunner();
  const router = useRouter();
  const { start, dialog } = useStartScenario();
  const localized = useLocalizedScenarios([...BUILTIN_SCENARIOS, ...custom]);

  useEffect(() => {
    if (focus) {
      setOpen(focus);
      setTimeout(() => document.getElementById(`scn-${focus}`)?.scrollIntoView({ block: "start" }), 50);
    }
  }, [focus]);

  const needle = q.trim().toLocaleLowerCase();
  const all = localized.filter((s) => (diff === "all" || s.difficulty === diff) && (!needle || `${s.id} ${s.name} ${s.purpose} ${s.concepts.join(" ")}`.toLocaleLowerCase().includes(needle)));
  const original = (id: string) => [...BUILTIN_SCENARIOS, ...custom].find((x) => x.id === id)!;

  return (
    <div>
      <PageHeader
        title={m.title}
        description={m.description}
        actions={
          <>
            <SearchInput label={m.search} value={q} onChange={setQ} placeholder={m.searchPh} className="w-52" />
            <Select
              label={m.difficulty}
              value={diff}
              onChange={setDiff}
              options={[{ value: "all", label: m.allDiff }, ...(["beginner", "intermediate", "advanced"] as const).map((d) => ({ value: d, label: DIFFICULTY[locale][d] }))]}
            />
            <Link href="/simulate/lab" className="inline-flex h-8 items-center gap-1.5 rounded border border-line-strong bg-raised px-3 text-sm hover:bg-hover">
              <FlaskConical size={15} aria-hidden /> {m.newInLab}
            </Link>
          </>
        }
      />
      <ul className="divide-y divide-line px-6 py-2">
        {all.length === 0 && <li className="text-center text-xs text-faint">{m.noMatch}</li>}
        {all.map((s) => {
          const keys = s.custom ? s.objectives.filter((o) => !o.optional).map((o) => o.id) : scenarioObjectiveIds(s.id);
          const met = keys.filter((id) => done[id]).length;
          const completedRuns = results.filter((r) => r.scenarioId === s.id).length;
          const isCurrent = runner?.scenario.id === s.id;
          const expanded = open === s.id;
          return (
            <li key={s.id} id={`scn-${s.id}`} className={cx(isCurrent && "bg-accent-dim/40")}>
              <div className="flex flex-wrap items-center gap-3 px-2 py-3">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`scn-body-${s.id}`}
                  onClick={() => setOpen(expanded ? null : s.id)}
                  className="flex min-w-0 flex-1 items-start gap-2 text-left"
                >
                  {expanded ? <ChevronDown size={16} className="mt-0.5 shrink-0 text-faint" aria-hidden /> : <ChevronRight size={16} className="mt-0.5 shrink-0 text-faint" aria-hidden />}
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">
                      <span className="font-mono text-faint">{s.id}</span> {s.name} {s.custom && <Badge tone="accent">{m.custom}</Badge>}
                    </span>
                    <span className="block text-xs text-muted">{s.purpose}</span>
                  </span>
                </button>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone={s.difficulty === "beginner" ? "ok" : s.difficulty === "intermediate" ? "accent" : "warn"}>{DIFFICULTY[locale][s.difficulty]}</Badge>
                  <Badge>{fmtDuration(s.durationS)}</Badge>
                  <Badge title={m.progressTitle}>{keys.length ? m.progress(met, keys.length) : m.freeRun}</Badge>
                  {completedRuns > 0 && <Badge tone="ok">{m.runs(completedRuns)}</Badge>}
                </div>
                <div className="flex gap-2">
                  {isCurrent && (
                    <Button size="sm" icon={Radar} onClick={() => router.push("/simulate/live")}>
                      {m.resume}
                    </Button>
                  )}
                  <Button size="sm" variant="primary" icon={Play} onClick={() => start(original(s.id))}>
                    {isCurrent ? m.restart : m.start}
                  </Button>
                </div>
              </div>
              {expanded && <ScenarioDetails s={s} done={done} />}
            </li>
          );
        })}
      </ul>
      {dialog}
    </div>
  );
}

function H({ children, first = false }: { children: React.ReactNode; first?: boolean }) {
  return <h3 className={cx("mb-1 text-sm font-semibold text-fg", !first && "mt-3")}>{children}</h3>;
}

function ScenarioDetails({ s, done }: { s: Scenario; done: Record<string, string> }) {
  const m = useMessages(M);
  const custom = usePrefs((p) => p.customTargets);
  const intent = useScenarioIntent(s);
  const changed = diffConfig(DEFAULT_CONFIG, s.config);
  const jammers = s.jammers ?? [];
  return (
    <div id={`scn-body-${s.id}`} className="border-t border-line px-4 py-3 text-xs">
      {intent && (
        <div className="mb-3 rounded border border-accent/25 bg-accent-dim/30 p-3">
          <ScenarioIntentView intent={intent} />
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <section>
          <H first>{m.briefing}</H>
          <p className="text-muted">{s.briefing}</p>
          <H>{m.objectives}</H>
          <ul className="space-y-1">
            {s.objectives.length === 0 && <li className="text-faint">{m.customObjective}</li>}
            {s.objectives.map((o) => (
              <li key={o.id} className="flex gap-2">
                {done[o.id] ? <CheckCircle2 size={14} className="mt-px shrink-0 text-ok" aria-label={m.doneBefore} /> : <Circle size={14} className="mt-px shrink-0 text-faint" aria-label={m.notDone} />}
                <span>
                  {o.text} {o.optional && <span className="text-faint">{m.optional}</span>}
                </span>
              </li>
            ))}
          </ul>
          <H>{m.completion}</H>
          <p className="text-muted">{s.completionCriteria}</p>
          <H>{m.controls}</H>
          <p className="text-muted">{s.availableControls.join(" · ")}</p>
          <H>{m.concepts}</H>
          <div className="flex flex-wrap gap-1">
            {s.concepts.map((c) => (
              <Badge key={c}>{c}</Badge>
            ))}
          </div>
          {!s.custom && (
            <>
              <H>{m.understanding}</H>
              <QuizPanel scenarioId={s.id} />
            </>
          )}
        </section>
        <section className="min-w-0">
          <H first>{m.initial}</H>
          <p className="mb-2 text-muted">
            {m.seed} <span className="font-mono text-fg">{s.seed}</span> · {m.initialLine(s.seed, s.durationS, s.targets.length, s.clutterPatches.length, s.masks.length)}
            {jammers.length > 0 && m.jammers(jammers.length)}
            {s.faults.length > 0 && m.fault}
          </p>
          <DataTable
            label={m.targetsIn(s.id)}
            className="rounded border border-line"
            rows={s.targets}
            rowKey={(t) => t.id}
            columns={[
              { key: "id", header: m.colTarget, mono: true, render: (t) => <span title={t.label}>{t.id}</span> },
              { key: "p", header: m.colProfile, render: (t) => <span title={findTargetProfile(t.profileId, custom)?.name}>{t.label}</span> },
              { key: "start", header: m.colStart, unit: "km / °", mono: true, align: "right", render: (t) => `${(Math.hypot(t.waypoints[0].x, t.waypoints[0].y) / 1000).toFixed(1)} / ${bearingOf(t.waypoints[0].x, t.waypoints[0].y).toFixed(0)}` },
              { key: "spd", header: m.colSpeed, unit: "m/s", mono: true, align: "right", render: (t) => t.speedMps },
              { key: "t0", header: m.colFrom, unit: "s", mono: true, align: "right", render: (t) => t.startS },
            ]}
          />
          <H>{m.configVsDefault}</H>
          {changed.length ? (
            <ul className="space-y-0.5 font-mono text-2xs">
              {changed.map((c) => (
                <li key={c.def.path}>
                  {c.def.path}: {String(c.from)} → {String(c.to)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-faint">{m.defaultConfig}</p>
          )}
          {s.timeline.length > 0 && (
            <>
              <H>{m.timeline}</H>
              <ul className="space-y-0.5 text-2xs">
                {s.timeline.map((t) => (
                  <li key={t.id}>
                    <span className="font-mono text-faint">T+{t.atS}s</span> {t.note}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

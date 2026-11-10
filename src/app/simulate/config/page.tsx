"use client";
import { AlertTriangle, Info, Radio, RotateCcw } from "lucide-react";
import Link from "next/link";
import { NoSession } from "@/components/shell/NoSession";
import { DataTable } from "@/components/ui/DataTable";
import { NumberField, Toggle } from "@/components/ui/Fields";
import { Badge, Button, Callout, IconButton, KV, PageHeader, Panel } from "@/components/ui/primitives";
import type { ConfigValue, ParameterChange, RadarConfig } from "@/lib/domain/types";
import { fmtPct, fmtSimTime } from "@/lib/domain/units";
import { DEFAULT_CONFIG, PARAM_DEFS, PARAM_GROUPS, type ParamDef, getParam } from "@/lib/sim/config";
import {
  expectedClutterDetectionsPerScan,
  expectedNoiseFalseAlarmsPerScan,
  probabilityOfDetection,
  pulsesPerDwell,
  rangeForPd,
  rangeResolutionM,
  unambiguousRangeM,
} from "@/lib/sim/model";
import { useRunner } from "@/store/hooks";
import { useSim } from "@/store/sim";
import { toast } from "@/store/toast";
import { messages, useLocale, useMessages } from "@/i18n";
import { groupText, localizeSummary, paramText, paramValueError, validateConfigText } from "@/i18n/content/config";

const M = messages({
  en: {
    title: "Radar Configuration",
    noSessionWhat: "editing the live configuration",
    description:
      "Parameters of the simplified training model, grouped by purpose. Changes apply at the live head of the current session, are recorded as parameter-change events, and are replayed when the session is reproduced.",
    on: "on",
    off: "off",
    applied: (label: string, value: string, at: string) => `${label} set to ${value} at ${at}. A PARAMETER_CHANGED event was recorded.`,
    rejected: "Change rejected.",
    modelTitle: "Illustrative model, not a radar design tool",
    modelBody:
      "These parameters drive a deliberately simplified detection and tracking model with safe, illustrative values. Use them to build intuition about cause and effect, not to predict the performance of any real system.",
    replayTitle: "Viewing a replay — editing disabled",
    replayBody: (head: string, view: string) => `Parameters can only change at the live head (${head}). You are viewing ${view}.`,
    goLive: "Go live",
    completedTitle: "Session completed",
    completedBody: "Reset the scenario or start a new session to change parameters.",
    modified: "modified",
    effect: "Effect:",
    range: (min: string, max: string) => `range ${min}–${max}`,
    dflt: "default",
    error: "Error",
    warning: "Warning",
    enabled: "Enabled",
    disabled: "Disabled",
    value: "Value",
    resetTo: (label: string, v: string) => `Reset ${label} to default (${v})`,
    whatChanged: "What changed?",
    whatChangedSub: "Latest operator change in this session",
    oldValue: "Old value",
    newValue: "New value",
    appliedAt: "Applied at",
    changeId: "Change ID",
    effectCol: "Model-derived effect",
    before: "Before",
    after: "After",
    effectsNote1: "Effects are computed from the model equations. Observed behaviour, such as detections and track events, appears as the simulation continues. Compare them in the",
    liveRadar: "Live Radar",
    effectsNote2: "and the debrief.",
    noChange: "No change applied yet in this session. Edit a value and press Enter or leave the field to apply it.",
    derived: "Model-derived quantities",
    derivedSub: "Computed from the current configuration",
    log: "Parameter change log",
    logLabel: "Parameter changes",
    colPath: "Path",
    colOldNew: "Old → new",
    colSource: "Source",
    noLog: "No parameter changes recorded.",
    dqRangeRes: "Range resolution c·τ/2",
    dqUnamb: "Unambiguous range c/(2·PRF)",
    dqPulses: "Pulses per dwell",
    dqPd: "Pd, 1 m² at 30 km",
    dqR50: "Range for Pd 50 %, 1 m²",
    dqNoise: "Noise false alarms / scan",
    dqClutter: "Clutter detections / scan",
    dqConfirm: "Min. time to confirm",
    never: "never",
    noPatches: "no patches",
  },
  tr: {
    title: "Radar Yapılandırması",
    noSessionWhat: "canlı yapılandırmayı düzenlemek",
    description:
      "Basitleştirilmiş eğitim modelinin parametreleri, işlevlerine göre gruplanmıştır. Değişiklikler geçerli oturumun canlı ucunda uygulanır, parametre değişikliği olayı olarak kaydedilir ve oturum yeniden üretilirken aynen tekrarlanır.",
    on: "açık",
    off: "kapalı",
    applied: (label: string, value: string, at: string) => `${label}, ${at} itibarıyla ${value} değerine ayarlandı. PARAMETER_CHANGED olayı kaydedildi.`,
    rejected: "Değişiklik reddedildi.",
    modelTitle: "Temsili model; radar tasarım aracı değildir",
    modelBody:
      "Bu parametreler, güvenli ve temsili değerlerle bilerek basitleştirilmiş bir tespit ve iz takibi modelini çalıştırır. Onları gerçek bir sistemin performansını öngörmek için değil, neden-sonuç ilişkisini sezmek için kullanın.",
    replayTitle: "Yeniden oynatma görüntüleniyor — düzenleme kapalı",
    replayBody: (head: string, view: string) => `Parametreler yalnızca canlı uçta (${head}) değiştirilebilir. Şu anda ${view} anını görüntülüyorsunuz.`,
    goLive: "Canlıya geç",
    completedTitle: "Oturum tamamlandı",
    completedBody: "Parametreleri değiştirmek için senaryoyu sıfırlayın ya da yeni bir oturum başlatın.",
    modified: "değişti",
    effect: "Etkisi:",
    range: (min: string, max: string) => `aralık ${min}–${max}`,
    dflt: "varsayılan",
    error: "Hata",
    warning: "Uyarı",
    enabled: "Etkin",
    disabled: "Devre dışı",
    value: "Değer",
    resetTo: (label: string, v: string) => `Varsayılana döndür: ${label} (${v})`,
    whatChanged: "Ne değişti?",
    whatChangedSub: "Bu oturumda operatörün yaptığı son değişiklik",
    oldValue: "Eski değer",
    newValue: "Yeni değer",
    appliedAt: "Uygulandığı an",
    changeId: "Değişiklik kimliği",
    effectCol: "Modelden hesaplanan etki",
    before: "Önce",
    after: "Sonra",
    effectsNote1: "Etkiler model denklemlerinden hesaplanır. Tespitler ve iz olayları gibi gözlenen davranış ise simülasyon ilerledikçe ortaya çıkar. İkisini",
    liveRadar: "Canlı Radar",
    effectsNote2: "sayfasında ve görev değerlendirmesinde karşılaştırın.",
    noChange: "Bu oturumda henüz değişiklik uygulanmadı. Bir değeri düzenleyin; uygulamak için Enter'a basın ya da alandan çıkın.",
    derived: "Modelden türetilen büyüklükler",
    derivedSub: "Geçerli yapılandırmadan hesaplanır",
    log: "Parametre değişiklik günlüğü",
    logLabel: "Parametre değişiklikleri",
    colPath: "Yol",
    colOldNew: "Eski → yeni",
    colSource: "Kaynak",
    noLog: "Kaydedilmiş parametre değişikliği yok.",
    dqRangeRes: "Menzil çözünürlüğü c·τ/2",
    dqUnamb: "Belirsizliksiz menzil c/(2·PRF)",
    dqPulses: "Hüzme kalışı başına darbe",
    dqPd: "Pd, 30 km'de 1 m²",
    dqR50: "Pd = %50 menzili, 1 m²",
    dqNoise: "Gürültü kaynaklı yanlış alarm / tarama",
    dqClutter: "Kargaşa tespiti / tarama",
    dqConfirm: "En kısa onay süresi",
    never: "ulaşılmaz",
    noPatches: "kargaşa bölgesi yok",
  },
});

const SOURCE_TR: Record<string, string> = { operator: "operatör", scenario: "senaryo" };

export default function RadarConfigPage() {
  const { runner } = useRunner();
  const viewTick = useSim((s) => s.viewTick);
  const applyParam = useSim((s) => s.applyParam);
  const goLive = useSim((s) => s.goLive);
  const rawLastChange = useSim((s) => s.lastChange);
  const m = useMessages(M);
  const locale = useLocale();
  const lastChange = rawLastChange && localizeSummary(rawLastChange, locale);
  const fmtVal = (d: ParamDef, v: ConfigValue) => {
    if (typeof v === "boolean") return v ? m.on : m.off;
    const unit = paramText(d.path, locale).unit;
    return `${v}${unit ? ` ${unit}` : ""}`;
  };

  if (!runner)
    return (
      <div>
        <PageHeader title={m.title} />
        <div className="p-6">
          <NoSession what={m.noSessionWhat} />
        </div>
      </div>
    );

  const cfg = runner.config;
  const atHead = viewTick >= runner.headTick;
  const editable = atHead && !runner.completed;
  const issues = validateConfigText(cfg, locale);
  const patches = runner.scenario.clutterPatches;
  const changes = runner.paramChanges;

  const apply = (path: ParamDef["path"], v: ConfigValue) => {
    const res = applyParam(path, v);
    if (res.ok) toast("success", m.applied(paramText(path, locale).label, String(v), fmtSimTime(runner.headTick / 10)));
    else toast("error", res.error ?? m.rejected);
  };

  return (
    <div>
      <PageHeader
        title={m.title}
        description={m.description}
      />
      <div className="space-y-3 px-5 pt-4">
        <Callout tone="accent" icon={Info} title={m.modelTitle}>
          {m.modelBody}
        </Callout>
        {!atHead && (
          <Callout tone="warn" icon={AlertTriangle} title={m.replayTitle}>
            {m.replayBody(fmtSimTime(runner.headTick / 10), fmtSimTime(viewTick / 10))}
            <div className="mt-2">
              <Button size="sm" icon={Radio} onClick={goLive}>
                {m.goLive}
              </Button>
            </div>
          </Callout>
        )}
        {runner.completed && <Callout tone="neutral" title={m.completedTitle}>{m.completedBody}</Callout>}
      </div>
      <div className="grid gap-4 p-5 2xl:grid-cols-[1fr_420px]">
        <div className="space-y-4">
          {PARAM_GROUPS.map((g) => (
            <Panel key={g.id} title={groupText(g.id, locale).title} subtitle={groupText(g.id, locale).description} bodyClassName="p-0">
              <ul className="divide-y divide-line/70">
                {PARAM_DEFS.filter((d) => d.group === g.id).map((d) => {
                  const v = getParam(cfg, d.path);
                  const dv = getParam(DEFAULT_CONFIG, d.path);
                  const err = issues.find((i) => i.path === d.path);
                  const t = paramText(d.path, locale);
                  return (
                    <li key={d.path} className="grid gap-3 px-3 py-2.5 md:grid-cols-[1fr_220px]">
                      <div className="min-w-0 text-xs">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-medium text-fg">{t.label}</span>
                          <span className="font-mono text-2xs text-faint">{d.path}</span>
                          {v !== dv && <Badge tone="accent">{m.modified}</Badge>}
                        </div>
                        <p className="mt-0.5 text-muted">{t.description}</p>
                        <p className="mt-0.5 text-2xs text-faint">
                          {m.effect} {t.effect}
                        </p>
                        <p className="mt-0.5 font-mono text-2xs text-faint">
                          {d.kind !== "boolean" && `${m.range(String(d.min), String(d.max))}${t.unit ? " " + t.unit : ""} · `}
                          {m.dflt} {fmtVal(d, dv)}
                        </p>
                        {err && (
                          <p className={`mt-1 text-2xs ${err.severity === "error" ? "text-err" : "text-warn"}`}>
                            {err.severity === "error" ? m.error : m.warning}: {err.message}
                          </p>
                        )}
                      </div>
                      <div className="flex items-end gap-1">
                        <div className="flex-1">
                          {d.kind === "boolean" ? (
                            <Toggle checked={v as boolean} onChange={(nv) => apply(d.path, nv)} label={v ? m.enabled : m.disabled} disabled={!editable} />
                          ) : (
                            <NumberField
                              label={m.value}
                              unit={t.unit || undefined}
                              value={v as number}
                              min={d.min}
                              max={d.max}
                              integer={d.kind === "integer"}
                              disabled={!editable}
                              validate={(nv) => paramValueError(d.path, nv, locale)}
                              onCommit={(nv) => apply(d.path, nv)}
                            />
                          )}
                        </div>
                        <IconButton icon={RotateCcw} label={m.resetTo(t.label, fmtVal(d, dv))} disabled={!editable || v === dv} onClick={() => apply(d.path, dv)} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          ))}
        </div>

        <div className="space-y-4 2xl:sticky 2xl:top-0 2xl:self-start">
          <Panel title={m.whatChanged} subtitle={m.whatChangedSub}>
            {lastChange ? (
              <div className="space-y-2 text-xs">
                <p>
                  <span className="font-medium">{lastChange.label}</span> <span className="font-mono text-faint">{lastChange.path}</span>
                </p>
                <KV
                  items={[
                    { k: m.oldValue, v: String(lastChange.oldValue) },
                    { k: m.newValue, v: String(lastChange.newValue) },
                    { k: m.appliedAt, v: fmtSimTime(lastChange.tick / 10) },
                    { k: m.changeId, v: lastChange.changeId },
                  ]}
                />
                {lastChange.effects.length > 0 && (
                  <table className="w-full text-2xs">
                    <thead>
                      <tr className="text-left text-faint">
                        <th className="py-1 font-medium">{m.effectCol}</th>
                        <th className="py-1 text-right font-medium">{m.before}</th>
                        <th className="py-1 text-right font-medium">{m.after}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lastChange.effects.map((e) => (
                        <tr key={e.label} className="border-t border-line/60">
                          <td className="py-1 text-muted">{e.label}</td>
                          <td className="py-1 text-right font-mono">{e.before}</td>
                          <td className="py-1 text-right font-mono text-fg">{e.after}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {lastChange.qualitative && <Callout tone="neutral">{lastChange.qualitative}</Callout>}
                <p className="text-2xs text-faint">
                  {m.effectsNote1}{" "}
                  <Link className="text-accent hover:underline" href="/simulate/live">
                    {m.liveRadar}
                  </Link>{" "}
                  {m.effectsNote2}
                </p>
              </div>
            ) : (
              <p className="text-xs text-faint">{m.noChange}</p>
            )}
          </Panel>

          <Panel title={m.derived} subtitle={m.derivedSub}>
            <DerivedQuantities cfg={cfg} patches={patches} />
          </Panel>

          <Panel title={m.log} bodyClassName="p-0">
            <DataTable<ParameterChange>
              label={m.logLabel}
              rows={[...changes].reverse()}
              rowKey={(c) => c.id}
              columns={[
                { key: "t", header: "T+", mono: true, render: (c) => fmtSimTime(c.t).slice(5) },
                { key: "p", header: m.colPath, mono: true, render: (c) => c.path },
                { key: "v", header: m.colOldNew, mono: true, render: (c) => `${String(c.oldValue)} → ${String(c.newValue)}` },
                {
                  key: "s",
                  header: m.colSource,
                  render: (c) => <Badge tone={c.source === "operator" ? "accent" : "neutral"}>{locale === "tr" ? (SOURCE_TR[c.source] ?? c.source) : c.source}</Badge>,
                },
              ]}
              empty={<p className="px-3 text-center text-xs text-faint">{m.noLog}</p>}
            />
          </Panel>
        </div>
      </div>
    </div>
  );
}

function DerivedQuantities({ cfg, patches }: { cfg: RadarConfig; patches: Parameters<typeof expectedClutterDetectionsPerScan>[1] }) {
  const r50 = rangeForPd(cfg, 1, 0.5);
  const m = useMessages(M);
  return (
    <KV
      items={[
        { k: m.dqRangeRes, v: `${rangeResolutionM(cfg).toFixed(1)} m` },
        { k: m.dqUnamb, v: `${(unambiguousRangeM(cfg) / 1000).toFixed(1)} km` },
        { k: m.dqPulses, v: pulsesPerDwell(cfg).toFixed(1) },
        { k: m.dqPd, v: fmtPct(probabilityOfDetection(cfg, 30_000, 1), 1) },
        { k: m.dqR50, v: r50 == null ? m.never : `${(r50 / 1000).toFixed(1)} km` },
        { k: m.dqNoise, v: expectedNoiseFalseAlarmsPerScan(cfg).toFixed(2) },
        { k: m.dqClutter, v: patches.length ? expectedClutterDetectionsPerScan(cfg, patches).toFixed(1) : m.noPatches },
        { k: m.dqConfirm, v: `${((cfg.tracking.confirmHits - 1) * cfg.scan.scanPeriodS).toFixed(1)} s` },
      ]}
    />
  );
}

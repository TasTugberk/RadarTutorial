"use client";
import { AlertOctagon, AlertTriangle, CheckCircle2, Copy, MousePointerClick, Play, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useStartScenario } from "@/components/shell/useStartScenario";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { NumberField, Select, SelectField, TextField, Toggle } from "@/components/ui/Fields";
import { Badge, Button, Callout, Collapsible, IconButton, PageHeader, Panel, cx } from "@/components/ui/primitives";
import type { ConfigPath, Difficulty, FaultSpec, Scenario, ScenarioTimelineEntry, TargetSpec, Waypoint } from "@/lib/domain/types";
import { bearingOf, normDeg, polarToXY } from "@/lib/domain/units";
import { DEFAULT_CONFIG, PARAM_DEFS, cloneConfig, getParam, setParam } from "@/lib/sim/config";
import { TARGET_PROFILES } from "@/lib/sim/library";
import { BUILTIN_SCENARIOS, P, SCENARIO_SCHEMA_VERSION } from "@/lib/sim/scenarios";
import { validateScenario } from "@/lib/sim/scenarioValidation";
import { usePrefs } from "@/store/prefs";
import { toast } from "@/store/toast";
import { L, messages, useLocale, useMessages } from "@/i18n";
import { groupText, paramText } from "@/i18n/content/config";
import { useLocalizedScenarios } from "@/i18n/content/scenarios";

const M = messages({
  en: {
    noSaveErrors: (n: number) => `Fix ${n} validation error(s) before saving.`,
    saved: (id: string) => `Scenario ${id} saved to your library.`,
    title: "Scenario Laboratory",
    description:
      "Build a scenario from synthetic components. Validation runs continuously, and errors must be fixed before the scenario can be saved or run. Custom scenarios are stored locally and are deterministic for their seed.",
    loadLabel: "Load scenario into the editor",
    loadPlaceholder: "Load / duplicate…",
    newBlank: "New blank scenario",
    copyOf: (id: string, name: string) => `Copy of ${id} ${name}`,
    editOf: (id: string, name: string) => `Edit ${id} ${name}`,
    save: "Save",
    duplicated: (id: string) => `Duplicated as ${id} (unsaved).`,
    duplicate: "Duplicate",
    reset: "Reset",
    delete: "Delete",
    saveRun: "Save & run",
    scenario: "Scenario",
    savedTag: " · saved",
    notSavedTag: " · not saved",
    unsavedTag: " · unsaved changes",
    name: "Name",
    required: "Required.",
    difficulty: "Difficulty",
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
    purpose: "Purpose",
    concepts: "Concepts (comma-separated)",
    briefing: "Briefing",
    duration: "Duration",
    seed: "Seed",
    seedHint: "Same seed and configuration reproduce the same session.",
    targets: (n: number) => `Targets (${n})`,
    addTarget: "Add target",
    selectedForPlacement: "selected for placement",
    remove: (id: string) => `Remove ${id}`,
    label: "Label",
    profile: "Profile",
    speed: "Speed",
    startTime: "Start time",
    endTime: "End time (0 = end of path)",
    rcsScale: "RCS scale",
    envClutter: "Environment & clutter",
    clutterPatches: (n: number) => `Clutter patches (${n})`,
    add: "Add",
    noClutter: "No clutter patches.",
    idLabel: (id: string) => `${id} label`,
    active: "Active",
    maskSectors: (n: number) => `Masking sectors (${n})`,
    noMasks: "No masking sectors.",
    radarConfig: "Radar configuration",
    radarConfigSub: "Initial configuration of this scenario (illustrative training model)",
    scopePreview: "Scope preview",
    scopePreviewSub: "Paths, clutter and masking at scenario start",
    placing: "Placing… (click scope)",
    placeWaypoints: "Place waypoints",
    clickToAppend: (id: string) => `Click to append a waypoint to ${id}.`,
    placeHint: "Enable “Place waypoints” to add waypoints by clicking; edit exact values in the target list.",
    validation: "Validation",
    blocking: (n: number) => `${n} error(s) block save and run`,
    ready: "Ready to save and run",
    noIssues: "No issues.",
    error: "error",
    warning: "warning",
    customNote:
      "Custom scenarios have one generic objective (run to completion) and no expected outcomes. The debrief still computes every metric from the session data.",
    discardTitle: "Discard unsaved changes?",
    discardConfirm: "Discard changes",
    discardSaved: "The editor returns to the last saved version of this scenario.",
    discardBlank: "The editor returns to a new blank scenario.",
    deleteTitle: (id: string) => `Delete ${id}?`,
    deleteConfirm: "Delete scenario",
    deleted: (id: string) => `Scenario ${id} deleted.`,
    deleteBody: "The scenario is removed from your local library. Saved sessions that used it keep their own copy of the definition.",
    waypointsHint: "Waypoints (range / bearing from the radar). The target moves along them at constant speed and exits after the last one.",
    range: "Range",
    bearing: "Bearing",
    removeWaypoint: (n: number) => `Remove waypoint ${n}`,
    waypoint: "Waypoint",
    timeline: (n: number) => `Event timeline (${n})`,
    timelineSub: "Changes introduced at fixed simulation times",
    note: "Note",
    parameter: "Parameter",
    clutterToggle: "Clutter toggle",
    addPatchFirst: "Add a clutter patch first",
    noTimeline: "No timeline entries.",
    at: "At",
    value: "Value",
    patch: "Patch",
    faults: (n: number) => `Injected faults (${n})`,
    faultsSub: "Documented measurement inconsistencies for debugging exercises (hidden during the run)",
    bearingBias: "Bearing bias",
    rangeOffset: "Range offset",
    noFaults: "No faults.",
    start: "Start",
    bias: "Bias",
    offset: "Offset",
    sectorFrom: "Sector from",
    sectorTo: "Sector to",
    previewAria: "Scenario preview: target paths, clutter patches and masking sectors",
  },
  tr: {
    noSaveErrors: (n: number) => `Kaydedebilmek için önce doğrulama hatalarını düzeltin (${n} hata).`,
    saved: (id: string) => `${id} senaryosu kütüphanenize kaydedildi.`,
    title: "Senaryo Laboratuvarı",
    description:
      "Sentetik bileşenlerden senaryo oluşturun. Doğrulama sürekli çalışır; senaryoyu kaydetmek ya da çalıştırmak için önce hataları gidermeniz gerekir. Özel senaryolar yerel olarak saklanır ve aynı tohumla her seferinde aynı sonucu verir.",
    loadLabel: "Düzenleyiciye senaryo yükle",
    loadPlaceholder: "Yükle / çoğalt…",
    newBlank: "Yeni boş senaryo",
    copyOf: (id: string, name: string) => `Kopya: ${id} ${name}`,
    editOf: (id: string, name: string) => `Düzenle: ${id} ${name}`,
    save: "Kaydet",
    duplicated: (id: string) => `Senaryo ${id} kimliğiyle çoğaltıldı (henüz kaydedilmedi).`,
    duplicate: "Çoğalt",
    reset: "Sıfırla",
    delete: "Sil",
    saveRun: "Kaydet ve çalıştır",
    scenario: "Senaryo",
    savedTag: " · kayıtlı",
    notSavedTag: " · kaydedilmedi",
    unsavedTag: " · kaydedilmemiş değişiklik var",
    name: "Ad",
    required: "Zorunlu alan.",
    difficulty: "Zorluk",
    beginner: "Başlangıç",
    intermediate: "Orta",
    advanced: "İleri",
    purpose: "Amaç",
    concepts: "Kavramlar (virgülle ayırın)",
    briefing: "Brifing",
    duration: "Süre",
    seed: "Tohum",
    seedHint: "Aynı tohum ve yapılandırma, aynı oturumu yeniden üretir.",
    targets: (n: number) => `Hedefler (${n})`,
    addTarget: "Hedef ekle",
    selectedForPlacement: "yerleştirme için seçili",
    remove: (id: string) => `Kaldır: ${id}`,
    label: "Etiket",
    profile: "Profil",
    speed: "Hız",
    startTime: "Başlangıç zamanı",
    endTime: "Bitiş zamanı (0 = rota sonu)",
    rcsScale: "RKA ölçeği",
    envClutter: "Ortam ve kargaşa",
    clutterPatches: (n: number) => `Kargaşa bölgeleri (${n})`,
    add: "Ekle",
    noClutter: "Kargaşa bölgesi yok.",
    idLabel: (id: string) => `${id} etiketi`,
    active: "Etkin",
    maskSectors: (n: number) => `Maskeleme sektörleri (${n})`,
    noMasks: "Maskeleme sektörü yok.",
    radarConfig: "Radar yapılandırması",
    radarConfigSub: "Senaryonun başlangıç yapılandırması (örnek amaçlı eğitim modeli)",
    scopePreview: "Ekran önizlemesi",
    scopePreviewSub: "Senaryo başında rotalar, kargaşa ve maskeleme",
    placing: "Yerleştiriliyor… (ekrana tıklayın)",
    placeWaypoints: "Yol noktası yerleştir",
    clickToAppend: (id: string) => `Ekrana her tıkladığınızda ${id} rotasına yeni bir yol noktası eklenir.`,
    placeHint: "Ekrana tıklayarak yol noktası eklemek için “Yol noktası yerleştir” düğmesine basın. Kesin değerleri hedef listesinde düzenleyebilirsiniz.",
    validation: "Doğrulama",
    blocking: (n: number) => `${n} hata kaydetmeyi ve çalıştırmayı engelliyor`,
    ready: "Kaydetmeye ve çalıştırmaya hazır",
    noIssues: "Sorun yok.",
    error: "hata",
    warning: "uyarı",
    customNote:
      "Özel senaryolarda tek bir genel görev vardır (senaryoyu sonuna kadar çalıştırmak) ve beklenen sonuç tanımlanmaz. Görev değerlendirmesi yine de tüm metrikleri oturum verisinden hesaplar.",
    discardTitle: "Kaydedilmemiş değişiklikler atılsın mı?",
    discardConfirm: "Değişiklikleri at",
    discardSaved: "Düzenleyici, senaryonun son kaydedilen sürümüne döner.",
    discardBlank: "Düzenleyici yeni, boş bir senaryoya döner.",
    deleteTitle: (id: string) => `${id} silinsin mi?`,
    deleteConfirm: "Senaryoyu sil",
    deleted: (id: string) => `${id} senaryosu silindi.`,
    deleteBody: "Senaryo yerel kütüphanenizden kaldırılır. Bu senaryoyla kaydedilmiş oturumlar, senaryo tanımının kendi kopyasını saklamaya devam eder.",
    waypointsHint: "Yol noktaları (radara göre menzil / kerteriz). Hedef bu noktalar boyunca sabit hızla ilerler ve son noktadan sonra senaryodan çıkar.",
    range: "Menzil",
    bearing: "Kerteriz",
    removeWaypoint: (n: number) => `${n}. yol noktasını kaldır`,
    waypoint: "Yol noktası",
    timeline: (n: number) => `Olay zaman çizelgesi (${n})`,
    timelineSub: "Belirlenen simülasyon zamanlarında devreye giren değişiklikler",
    note: "Not",
    parameter: "Parametre",
    clutterToggle: "Kargaşa aç/kapa",
    addPatchFirst: "Önce bir kargaşa bölgesi ekleyin",
    noTimeline: "Zaman çizelgesi girdisi yok.",
    at: "Zaman",
    value: "Değer",
    patch: "Bölge",
    faults: (n: number) => `Enjekte edilen hatalar (${n})`,
    faultsSub: "Hata ayıklama alıştırmaları için belgelenmiş ölçüm tutarsızlıkları (çalışma sırasında gizlidir)",
    bearingBias: "Kerteriz sapması",
    rangeOffset: "Menzil kayması",
    noFaults: "Hata yok.",
    start: "Başlangıç",
    bias: "Sapma",
    offset: "Kayma",
    sectorFrom: "Sektör başı",
    sectorTo: "Sektör sonu",
    previewAria: "Senaryo önizlemesi: hedef rotaları, kargaşa bölgeleri ve maskeleme sektörleri",
  },
});

/** Display labels for timeline and fault kinds (records keep the English value). */
const KIND_TR: Record<string, string> = {
  annotation: "not",
  "set-parameter": "parametre ayarı",
  "clutter-patch": "kargaşa bölgesi",
  "bearing-bias": "kerteriz sapması",
  "range-offset": "menzil kayması",
};

/** Turkish labels for the numeric clutter/mask fields (English shows the field name stem). */
const SECTOR_FIELD_TR: Record<string, string> = {
  rangeMinM: "Menzil min",
  rangeMaxM: "Menzil maks",
  bearingMinDeg: "Kerteriz min",
  bearingMaxDeg: "Kerteriz maks",
  cnrDb: "CNR",
};

const newId = () => `CUS-${Date.now().toString(36).toUpperCase().slice(-5)}`;

function blankScenario(): Scenario {
  return {
    id: newId(),
    name: L("Untitled scenario", "Adsız senaryo"),
    purpose: L("Custom training scenario.", "Özel eğitim senaryosu."),
    briefing: L("Describe what the trainee should observe.", "Kursiyerin neleri gözlemlemesi gerektiğini buraya yazın."),
    difficulty: "intermediate",
    durationS: 120,
    seed: Math.floor(Math.random() * 100000),
    concepts: ["custom"],
    objectives: [],
    completionCriteria: L("Run the scenario to completion and review the debrief.", "Senaryoyu sonuna kadar çalıştırın ve görev değerlendirmesini inceleyin."),
    availableControls: ["Start / pause / resume / step", "Playback speed", "Seek recorded timeline", "Radar configuration (live head only)"],
    config: cloneConfig(DEFAULT_CONFIG),
    targets: [{ id: "TGT-01", label: L("Target 1", "Hedef 1"), profileId: "TP-FW-A", startS: 0, endS: null, speedMps: 180, waypoints: [P(45, 30), P(15, 80)], rcsScale: 1 }],
    clutterPatches: [],
    masks: [],
    timeline: [],
    faults: [],
    expected: [],
    custom: true,
    schemaVersion: SCENARIO_SCHEMA_VERSION,
  };
}

function asCustomCopy(s: Scenario): Scenario {
  const c = JSON.parse(JSON.stringify(s)) as Scenario;
  return { ...c, id: newId(), name: L(`${s.name} (copy)`, `${s.name} (kopya)`), custom: true, objectives: [], expected: [], completionCriteria: L("Run the scenario to completion and review the debrief.", "Senaryoyu sonuna kadar çalıştırın ve görev değerlendirmesini inceleyin.") };
}

export default function ScenarioLabPage() {
  const customScenarios = usePrefs((s) => s.customScenarios);
  const customTargets = usePrefs((s) => s.customTargets);
  const upsert = usePrefs((s) => s.upsertScenario);
  const remove = usePrefs((s) => s.deleteScenario);
  const [draft, setDraft] = useState<Scenario>(blankScenario);
  const [baseline, setBaseline] = useState<string>(() => "");
  const [selTarget, setSelTarget] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { start, dialog } = useStartScenario();
  const m = useMessages(M);
  const locale = useLocale();
  const builtins = useLocalizedScenarios(BUILTIN_SCENARIOS);
  const profiles = useMemo(() => [...TARGET_PROFILES, ...customTargets], [customTargets]);
  // Messages follow the UI language, so the locale is a dependency.
  const issues = useMemo(() => validateScenario(draft, profiles), [draft, profiles, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  const errors = issues.filter((i) => i.severity === "error");
  const saved = customScenarios.find((s) => s.id === draft.id);
  const dirty = JSON.stringify(draft) !== (baseline || JSON.stringify(saved ?? null));

  const up = (fn: (s: Scenario) => Scenario) => setDraft((s) => fn(s));
  const upTarget = (i: number, fn: (t: TargetSpec) => TargetSpec) => up((s) => ({ ...s, targets: s.targets.map((t, k) => (k === i ? fn(t) : t)) }));

  const save = (): boolean => {
    if (errors.length) {
      toast("error", m.noSaveErrors(errors.length));
      return false;
    }
    upsert(draft);
    setBaseline(JSON.stringify(draft));
    toast("success", m.saved(draft.id));
    return true;
  };

  const load = (id: string) => {
    if (id === "__blank") {
      const b = blankScenario();
      setDraft(b);
      setBaseline(JSON.stringify(b));
    } else {
      const src = [...BUILTIN_SCENARIOS, ...customScenarios].find((s) => s.id === id);
      if (!src) return;
      const d = src.custom ? (JSON.parse(JSON.stringify(src)) as Scenario) : asCustomCopy(src);
      setDraft(d);
      setBaseline(src.custom ? JSON.stringify(src) : "");
    }
    setSelTarget(0);
  };

  const addTarget = () =>
    up((s) => {
      const n = s.targets.length + 1;
      const id = `TGT-${String(n).padStart(2, "0")}`;
      return { ...s, targets: [...s.targets, { id: s.targets.some((t) => t.id === id) ? `TGT-${String(n + 10).padStart(2, "0")}` : id, label: L(`Target ${n}`, `Hedef ${n}`), profileId: "TP-FW-A", startS: 0, endS: null, speedMps: 180, waypoints: [P(40, (n * 70) % 360), P(15, (n * 70 + 40) % 360)], rcsScale: 1 }] };
    });

  return (
    <div>
      <PageHeader
        title={m.title}
        description={m.description}
        actions={
          <>
            <Select
              label={m.loadLabel}
              value=""
              onChange={load}
              options={[
                { value: "", label: m.loadPlaceholder },
                { value: "__blank", label: m.newBlank },
                ...builtins.map((s) => ({ value: s.id, label: m.copyOf(s.id, s.name) })),
                ...customScenarios.map((s) => ({ value: s.id, label: m.editOf(s.id, s.name) })),
              ]}
            />
            <Button size="sm" icon={Save} onClick={save} disabled={!!errors.length}>
              {m.save}
            </Button>
            <Button
              size="sm"
              icon={Copy}
              onClick={() => {
                const c = asCustomCopy(draft);
                setDraft(c);
                setBaseline("");
                toast("info", m.duplicated(c.id));
              }}
            >
              {m.duplicate}
            </Button>
            <Button size="sm" icon={RotateCcw} onClick={() => setConfirmReset(true)} disabled={!dirty}>
              {m.reset}
            </Button>
            {saved && (
              <Button size="sm" variant="danger" icon={Trash2} onClick={() => setConfirmDelete(true)}>
                {m.delete}
              </Button>
            )}
            <Button
              size="sm"
              variant="primary"
              icon={Play}
              disabled={!!errors.length}
              onClick={() => {
                if (save()) start(draft);
              }}
            >
              {m.saveRun}
            </Button>
          </>
        }
      />
      <div className="grid gap-4 p-5 xl:grid-cols-[1fr_440px]">
        <div className="min-w-0 space-y-4">
          <Panel title={m.scenario} subtitle={`${draft.id}${saved ? m.savedTag : m.notSavedTag}${dirty ? m.unsavedTag : ""}`}>
            <div className="grid gap-3 md:grid-cols-2">
              <TextField label={m.name} value={draft.name} onChange={(v) => up((s) => ({ ...s, name: v }))} error={draft.name.trim() ? null : m.required} />
              <SelectField<Difficulty>
                label={m.difficulty}
                value={draft.difficulty}
                onChange={(v) => up((s) => ({ ...s, difficulty: v }))}
                options={[
                  { value: "beginner", label: m.beginner },
                  { value: "intermediate", label: m.intermediate },
                  { value: "advanced", label: m.advanced },
                ]}
              />
              <TextField label={m.purpose} value={draft.purpose} onChange={(v) => up((s) => ({ ...s, purpose: v }))} />
              <TextField label={m.concepts} value={draft.concepts.join(", ")} onChange={(v) => up((s) => ({ ...s, concepts: v.split(",").map((x) => x.trim()).filter(Boolean) }))} />
              <div className="md:col-span-2">
                <TextField label={m.briefing} multiline value={draft.briefing} onChange={(v) => up((s) => ({ ...s, briefing: v }))} />
              </div>
              <NumberField label={m.duration} unit="s" value={draft.durationS} min={30} max={600} onCommit={(v) => up((s) => ({ ...s, durationS: v }))} />
              <NumberField label={m.seed} value={draft.seed} integer min={0} max={2 ** 31 - 1} onCommit={(v) => up((s) => ({ ...s, seed: v }))} hint={m.seedHint} />
            </div>
          </Panel>

          <Panel
            title={m.targets(draft.targets.length)}
            actions={
              <Button size="sm" icon={Plus} onClick={addTarget}>
                {m.addTarget}
              </Button>
            }
            bodyClassName="p-0"
          >
            {draft.targets.map((t, i) => (
              <div key={i} className={cx("border-b border-line p-3 last:border-b-0", i === selTarget && "bg-accent-dim/30")}>
                <div className="mb-2 flex items-center gap-2">
                  <button type="button" onClick={() => setSelTarget(i)} className="font-mono text-sm font-semibold text-accent hover:underline" aria-pressed={i === selTarget}>
                    {t.id}
                  </button>
                  {i === selTarget && <Badge tone="accent">{m.selectedForPlacement}</Badge>}
                  <IconButton className="ml-auto" size="sm" icon={Trash2} label={m.remove(t.id)} onClick={() => up((s) => ({ ...s, targets: s.targets.filter((_, k) => k !== i) }))} />
                </div>
                <div className="grid gap-3 md:grid-cols-3">
                  <TextField label={m.label} value={t.label} onChange={(v) => upTarget(i, (x) => ({ ...x, label: v }))} />
                  <SelectField label={m.profile} value={t.profileId} onChange={(v) => upTarget(i, (x) => ({ ...x, profileId: v }))} options={profiles.map((p) => ({ value: p.id, label: `${p.id} — ${p.name}` }))} />
                  <NumberField label={m.speed} unit="m/s" value={t.speedMps} min={1} max={1000} onCommit={(v) => upTarget(i, (x) => ({ ...x, speedMps: v }))} />
                  <NumberField label={m.startTime} unit="s" value={t.startS} min={0} onCommit={(v) => upTarget(i, (x) => ({ ...x, startS: v }))} />
                  <NumberField label={m.endTime} unit="s" value={t.endS ?? 0} min={0} onCommit={(v) => upTarget(i, (x) => ({ ...x, endS: v > 0 ? v : null }))} />
                  <NumberField label={m.rcsScale} unit="×" value={t.rcsScale} min={0.01} max={100} onCommit={(v) => upTarget(i, (x) => ({ ...x, rcsScale: v }))} />
                </div>
                <WaypointEditor wps={t.waypoints} onChange={(w) => upTarget(i, (x) => ({ ...x, waypoints: w }))} />
              </div>
            ))}
          </Panel>

          <Panel title={m.envClutter} bodyClassName="p-0">
            <Collapsible
              title={m.clutterPatches(draft.clutterPatches.length)}
              right={
                <Button size="sm" variant="ghost" icon={Plus} onClick={() => up((s) => ({ ...s, clutterPatches: [...s.clutterPatches, { id: `CP-${String(s.clutterPatches.length + 1).padStart(2, "0")}`, label: L("Clutter patch", "Kargaşa bölgesi"), rangeMinM: 2000, rangeMaxM: 8000, bearingMinDeg: 0, bearingMaxDeg: 40, cnrDb: 25, activeAtStart: true }] }))}>
                  {m.add}
                </Button>
              }
            >
              {draft.clutterPatches.length === 0 && <p className="text-xs text-faint">{m.noClutter}</p>}
              {draft.clutterPatches.map((c, i) => (
                <div key={i} className="mb-3 grid items-end gap-2 md:grid-cols-7">
                  <TextField label={m.idLabel(c.id)} value={c.label} onChange={(v) => up((s) => ({ ...s, clutterPatches: s.clutterPatches.map((x, k) => (k === i ? { ...x, label: v } : x)) }))} />
                  {(["rangeMinM", "rangeMaxM", "bearingMinDeg", "bearingMaxDeg", "cnrDb"] as const).map((f) => (
                    <NumberField key={f} label={locale === "tr" ? SECTOR_FIELD_TR[f] : f.replace(/M$|Deg$|Db$/, "")} unit={f.endsWith("M") ? "m" : f.endsWith("Deg") ? "°" : "dB"} value={c[f]} onCommit={(v) => up((s) => ({ ...s, clutterPatches: s.clutterPatches.map((x, k) => (k === i ? { ...x, [f]: v } : x)) }))} />
                  ))}
                  <div className="flex items-center gap-2 pb-1">
                    <Toggle checked={c.activeAtStart} onChange={(v) => up((s) => ({ ...s, clutterPatches: s.clutterPatches.map((x, k) => (k === i ? { ...x, activeAtStart: v } : x)) }))} label={m.active} />
                    <IconButton size="sm" icon={Trash2} label={m.remove(c.id)} onClick={() => up((s) => ({ ...s, clutterPatches: s.clutterPatches.filter((_, k) => k !== i), timeline: s.timeline.filter((tl) => !(tl.kind === "clutter-patch" && tl.patchId === c.id)) }))} />
                  </div>
                </div>
              ))}
            </Collapsible>
            <Collapsible
              title={m.maskSectors(draft.masks.length)}
              right={
                <Button size="sm" variant="ghost" icon={Plus} onClick={() => up((s) => ({ ...s, masks: [...s.masks, { id: `MS-${String(s.masks.length + 1).padStart(2, "0")}`, label: L("Terrain shadow (illustrative)", "Arazi gölgesi (örnek)"), rangeMinM: 5000, rangeMaxM: 20000, bearingMinDeg: 80, bearingMaxDeg: 100 }] }))}>
                  {m.add}
                </Button>
              }
            >
              {draft.masks.length === 0 && <p className="text-xs text-faint">{m.noMasks}</p>}
              {draft.masks.map((mk, i) => (
                <div key={i} className="mb-3 grid items-end gap-2 md:grid-cols-6">
                  <TextField label={m.idLabel(mk.id)} value={mk.label} onChange={(v) => up((s) => ({ ...s, masks: s.masks.map((x, k) => (k === i ? { ...x, label: v } : x)) }))} />
                  {(["rangeMinM", "rangeMaxM", "bearingMinDeg", "bearingMaxDeg"] as const).map((f) => (
                    <NumberField key={f} label={locale === "tr" ? SECTOR_FIELD_TR[f] : f.replace(/M$|Deg$/, "")} unit={f.endsWith("M") ? "m" : "°"} value={mk[f]} onCommit={(v) => up((s) => ({ ...s, masks: s.masks.map((x, k) => (k === i ? { ...x, [f]: v } : x)) }))} />
                  ))}
                  <IconButton size="sm" icon={Trash2} label={m.remove(mk.id)} onClick={() => up((s) => ({ ...s, masks: s.masks.filter((_, k) => k !== i) }))} />
                </div>
              ))}
            </Collapsible>
          </Panel>

          <TimelineEditor draft={draft} up={up} />

          <Panel title={m.radarConfig} subtitle={m.radarConfigSub} bodyClassName="p-0">
            {(["scan", "waveform", "detection", "tracking", "environment", "esm"] as const).map((g) => (
              <Collapsible key={g} title={locale === "tr" ? groupText(g, locale).title : g} defaultOpen={false}>
                <div className="grid gap-3 md:grid-cols-3">
                  {PARAM_DEFS.filter((d) => d.group === g).map((d) =>
                    d.kind === "boolean" ? (
                      <Toggle key={d.path} label={paramText(d.path, locale).label} checked={getParam(draft.config, d.path) as boolean} onChange={(v) => up((s) => ({ ...s, config: setParam(s.config, d.path, v) }))} />
                    ) : (
                      <NumberField key={d.path} label={paramText(d.path, locale).label} unit={paramText(d.path, locale).unit || undefined} min={d.min} max={d.max} integer={d.kind === "integer"} value={getParam(draft.config, d.path) as number} onCommit={(v) => up((s) => ({ ...s, config: setParam(s.config, d.path, v) }))} />
                    ),
                  )}
                </div>
              </Collapsible>
            ))}
          </Panel>

          <FaultEditor draft={draft} up={up} />
        </div>

        <div className="space-y-4 xl:sticky xl:top-0 xl:self-start">
          <Panel
            title={m.scopePreview}
            subtitle={m.scopePreviewSub}
            actions={
              <Button size="sm" icon={MousePointerClick} variant={placing ? "primary" : "secondary"} onClick={() => setPlacing(!placing)} disabled={!draft.targets.length}>
                {placing ? m.placing : m.placeWaypoints}
              </Button>
            }
          >
            <ScopePreview draft={draft} selTarget={selTarget} placing={placing} onPlace={(wp) => upTarget(selTarget, (t) => ({ ...t, waypoints: [...t.waypoints, wp] }))} />
            <p className="mt-2 text-2xs text-faint">
              {placing ? m.clickToAppend(draft.targets[selTarget]?.id ?? "") : m.placeHint}
            </p>
          </Panel>
          <Panel title={m.validation} subtitle={errors.length ? m.blocking(errors.length) : m.ready}>
            {issues.length === 0 ? (
              <p className="flex items-center gap-1.5 text-xs text-ok">
                <CheckCircle2 size={14} aria-hidden /> {m.noIssues}
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {issues.map((i, k) => (
                  <li key={k} className="flex gap-2">
                    {i.severity === "error" ? <AlertOctagon size={14} className="mt-px shrink-0 text-err" aria-label={m.error} /> : <AlertTriangle size={14} className="mt-px shrink-0 text-warn" aria-label={m.warning} />}
                    <span>
                      <span className="font-medium">{i.where}:</span> <span className="text-muted">{i.message}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Callout tone="neutral">{m.customNote}</Callout>
        </div>
      </div>
      {dialog}
      <ConfirmDialog
        open={confirmReset}
        title={m.discardTitle}
        confirmLabel={m.discardConfirm}
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setDraft(saved ? (JSON.parse(JSON.stringify(saved)) as Scenario) : blankScenario());
          setConfirmReset(false);
        }}
      >
        {saved ? m.discardSaved : m.discardBlank}
      </ConfirmDialog>
      <ConfirmDialog
        open={confirmDelete}
        title={m.deleteTitle(draft.id)}
        confirmLabel={m.deleteConfirm}
        danger
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          remove(draft.id);
          setConfirmDelete(false);
          setDraft(blankScenario());
          toast("info", m.deleted(draft.id));
        }}
      >
        {m.deleteBody}
      </ConfirmDialog>
    </div>
  );
}

function WaypointEditor({ wps, onChange }: { wps: Waypoint[]; onChange: (w: Waypoint[]) => void }) {
  const m = useMessages(M);
  return (
    <div className="mt-2">
      <p className="mb-1 text-2xs text-faint">{m.waypointsHint}</p>
      <div className="flex flex-wrap gap-2">
        {wps.map((w, i) => {
          const r = Math.hypot(w.x, w.y) / 1000;
          const b = bearingOf(w.x, w.y);
          const set = (rk: number, bd: number) => {
            const p = polarToXY(rk * 1000, normDeg(bd));
            onChange(wps.map((x, k) => (k === i ? { x: Math.round(p.x), y: Math.round(p.y) } : x)));
          };
          return (
            <div key={i} className="flex items-end gap-1 rounded border border-line p-1.5">
              <span className="pb-1.5 font-mono text-2xs text-faint">#{i + 1}</span>
              <div className="w-20">
                <NumberField label={m.range} unit="km" value={+r.toFixed(2)} min={0} max={200} onCommit={(v) => set(v, b)} />
              </div>
              <div className="w-20">
                <NumberField label={m.bearing} unit="°" value={+b.toFixed(1)} min={0} max={360} onCommit={(v) => set(r, v)} />
              </div>
              <IconButton size="sm" icon={Trash2} label={m.removeWaypoint(i + 1)} onClick={() => onChange(wps.filter((_, k) => k !== i))} />
            </div>
          );
        })}
        <Button size="sm" variant="ghost" icon={Plus} onClick={() => onChange([...wps, wps.length ? { ...wps[wps.length - 1], x: wps[wps.length - 1].x + 2000 } : P(20, 0)])}>
          {m.waypoint}
        </Button>
      </div>
    </div>
  );
}

function TimelineEditor({ draft, up }: { draft: Scenario; up: (fn: (s: Scenario) => Scenario) => void }) {
  const m = useMessages(M);
  const locale = useLocale();
  const add = (kind: ScenarioTimelineEntry["kind"]) =>
    up((s) => {
      const id = `TL-${String(s.timeline.length + 1).padStart(2, "0")}`;
      const e: ScenarioTimelineEntry =
        kind === "annotation"
          ? { id, atS: 30, kind, note: L("Note for the trainee.", "Kursiyer için not.") }
          : kind === "clutter-patch"
            ? { id, atS: 30, kind, patchId: s.clutterPatches[0]?.id ?? "", active: true, note: L("Clutter patch toggled.", "Kargaşa bölgesi açıldı/kapatıldı.") }
            : { id, atS: 30, kind, path: "detection.pfaExponent", value: -5, note: L("Threshold lowered.", "Eşik düşürüldü.") };
      return { ...s, timeline: [...s.timeline, e].sort((a, b) => a.atS - b.atS) };
    });
  const set = (i: number, patch: Partial<ScenarioTimelineEntry>) => up((s) => ({ ...s, timeline: s.timeline.map((x, k) => (k === i ? ({ ...x, ...patch } as ScenarioTimelineEntry) : x)) }));
  return (
    <Panel
      title={m.timeline(draft.timeline.length)}
      subtitle={m.timelineSub}
      actions={
        <>
          <Button size="sm" variant="ghost" icon={Plus} onClick={() => add("annotation")}>
            {m.note}
          </Button>
          <Button size="sm" variant="ghost" icon={Plus} onClick={() => add("set-parameter")}>
            {m.parameter}
          </Button>
          <Button size="sm" variant="ghost" icon={Plus} onClick={() => add("clutter-patch")} disabled={!draft.clutterPatches.length} title={draft.clutterPatches.length ? undefined : m.addPatchFirst}>
            {m.clutterToggle}
          </Button>
        </>
      }
    >
      {draft.timeline.length === 0 && <p className="text-xs text-faint">{m.noTimeline}</p>}
      <ul className="space-y-2">
        {draft.timeline.map((e, i) => (
          <li key={e.id} className="grid items-end gap-2 rounded border border-line p-2 md:grid-cols-[90px_120px_1fr_1fr_auto]">
            <NumberField label={m.at} unit="s" value={e.atS} min={0} onCommit={(v) => set(i, { atS: v })} />
            <div className="pb-1.5">
              <Badge>{locale === "tr" ? (KIND_TR[e.kind] ?? e.kind) : e.kind}</Badge>
            </div>
            {e.kind === "set-parameter" ? (
              <div className="grid grid-cols-2 gap-2">
                <SelectField label={m.parameter} value={e.path} onChange={(v) => set(i, { path: v as ConfigPath })} options={PARAM_DEFS.filter((d) => d.kind !== "boolean").map((d) => ({ value: d.path, label: d.path }))} />
                <NumberField label={m.value} value={e.value as number} onCommit={(v) => set(i, { value: v })} />
              </div>
            ) : e.kind === "clutter-patch" ? (
              <div className="grid grid-cols-2 items-end gap-2">
                <SelectField label={m.patch} value={e.patchId} onChange={(v) => set(i, { patchId: v })} options={draft.clutterPatches.map((c) => ({ value: c.id, label: c.id }))} />
                <Toggle label={m.active} checked={e.active} onChange={(v) => set(i, { active: v })} />
              </div>
            ) : (
              <span />
            )}
            <TextField label={m.note} value={e.note} onChange={(v) => set(i, { note: v })} />
            <IconButton size="sm" icon={Trash2} label={m.remove(e.id)} onClick={() => up((s) => ({ ...s, timeline: s.timeline.filter((_, k) => k !== i) }))} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function FaultEditor({ draft, up }: { draft: Scenario; up: (fn: (s: Scenario) => Scenario) => void }) {
  const m = useMessages(M);
  const locale = useLocale();
  const add = (kind: FaultSpec["kind"]) =>
    up((s) => {
      const id = `FLT-${String(s.faults.length + 1).padStart(2, "0")}`;
      const f: FaultSpec =
        kind === "bearing-bias"
          ? { id, kind, startS: 60, biasDeg: 4, bearingMinDeg: 90, bearingMaxDeg: 150, description: L("Bearing calibration offset in a sector.", "Bir sektörde kerteriz kalibrasyon kayması.") }
          : { id, kind, startS: 60, offsetM: 800, bearingMinDeg: 90, bearingMaxDeg: 150, description: L("Range offset in a sector.", "Bir sektörde menzil kayması.") };
      return { ...s, faults: [...s.faults, f] };
    });
  return (
    <Panel
      title={m.faults(draft.faults.length)}
      subtitle={m.faultsSub}
      actions={
        <>
          <Button size="sm" variant="ghost" icon={Plus} onClick={() => add("bearing-bias")}>
            {m.bearingBias}
          </Button>
          <Button size="sm" variant="ghost" icon={Plus} onClick={() => add("range-offset")}>
            {m.rangeOffset}
          </Button>
        </>
      }
    >
      {draft.faults.length === 0 && <p className="text-xs text-faint">{m.noFaults}</p>}
      {draft.faults.map((f, i) => {
        const set = (patch: Record<string, number | string>) => up((s) => ({ ...s, faults: s.faults.map((x, k) => (k === i ? ({ ...x, ...patch } as FaultSpec) : x)) }));
        return (
          <div key={f.id} className="mb-2 grid items-end gap-2 rounded border border-line p-2 md:grid-cols-6">
            <div className="pb-1.5">
              <Badge tone="err">{locale === "tr" ? (KIND_TR[f.kind] ?? f.kind) : f.kind}</Badge>
            </div>
            <NumberField label={m.start} unit="s" value={f.startS} min={0} onCommit={(v) => set({ startS: v })} />
            {f.kind === "bearing-bias" ? (
              <NumberField label={m.bias} unit="°" value={f.biasDeg} min={-30} max={30} onCommit={(v) => set({ biasDeg: v })} />
            ) : (
              <NumberField label={m.offset} unit="m" value={f.offsetM} min={-10000} max={10000} onCommit={(v) => set({ offsetM: v })} />
            )}
            <NumberField label={m.sectorFrom} unit="°" value={f.bearingMinDeg} min={0} max={360} onCommit={(v) => set({ bearingMinDeg: v })} />
            <NumberField label={m.sectorTo} unit="°" value={f.bearingMaxDeg} min={0} max={360} onCommit={(v) => set({ bearingMaxDeg: v })} />
            <IconButton size="sm" icon={Trash2} label={m.remove(f.id)} onClick={() => up((s) => ({ ...s, faults: s.faults.filter((_, k) => k !== i) }))} />
          </div>
        );
      })}
    </Panel>
  );
}

const COLORS = ["var(--chart-1)", "var(--chart-5)", "var(--chart-3)", "var(--chart-4)", "var(--color-err)", "var(--color-select)"];

function ScopePreview({ draft, selTarget, placing, onPlace }: { draft: Scenario; selTarget: number; placing: boolean; onPlace: (w: Waypoint) => void }) {
  const size = 400;
  const R = draft.config.scan.instrumentedRangeM;
  const k = (size / 2 - 18) / R;
  const c = size / 2;
  const X = (x: number) => c + x * k;
  const Y = (y: number) => c - y * k;
  const arc = (rMin: number, rMax: number, b0: number, b1: number) => {
    const w = normDeg(b1 - b0) || 359.9;
    const pt = (r: number, b: number) => {
      const p = polarToXY(r, b);
      return `${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`;
    };
    const large = w > 180 ? 1 : 0;
    return `M${pt(rMax, b0)} A${rMax * k},${rMax * k} 0 ${large} 1 ${pt(rMax, b0 + w)} L${pt(rMin, b0 + w)} A${rMin * k},${rMin * k} 0 ${large} 0 ${pt(rMin, b0)} Z`;
  };
  const step = R / 4;
  const m = useMessages(M);
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className={cx("w-full rounded bg-scope", placing ? "cursor-crosshair" : undefined)}
      role="img"
      aria-label={m.previewAria}
      onClick={(e) => {
        if (!placing) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const sx = ((e.clientX - rect.left) / rect.width) * size;
        const sy = ((e.clientY - rect.top) / rect.height) * size;
        onPlace({ x: Math.round((sx - c) / k), y: Math.round((c - sy) / k) });
      }}
    >
      {[1, 2, 3, 4].map((i) => (
        <g key={i}>
          <circle cx={c} cy={c} r={step * i * k} fill="none" stroke="var(--scope-ring)" />
          <text x={c + 3} y={c - step * i * k + 11} fontSize="10" fill="var(--scope-ring-label)" fontFamily="Barlow Semi Condensed, ui-sans-serif, sans-serif">
            {((step * i) / 1000).toFixed(0)} km
          </text>
        </g>
      ))}
      {[0, 90, 180, 270].map((b) => {
        const p = polarToXY(R, b);
        return <line key={b} x1={c} y1={c} x2={X(p.x)} y2={Y(p.y)} stroke="var(--scope-spoke)" />;
      })}
      {draft.masks.map((m) => (
        <path key={m.id} d={arc(m.rangeMinM, m.rangeMaxM, m.bearingMinDeg, m.bearingMaxDeg)} fill="var(--scope-mask)" fillOpacity={0.14} stroke="var(--scope-mask)" strokeOpacity={0.6} strokeDasharray="3 3" />
      ))}
      {draft.clutterPatches.map((p) => (
        <path key={p.id} d={arc(p.rangeMinM, p.rangeMaxM, p.bearingMinDeg, p.bearingMaxDeg)} fill={p.activeAtStart ? "var(--scope-clutter)" : "none"} fillOpacity={0.14} stroke="var(--scope-clutter)" strokeOpacity={0.6} strokeDasharray={p.activeAtStart ? undefined : "3 3"} />
      ))}
      {draft.targets.map((t, i) => {
        const col = COLORS[i % COLORS.length];
        const pts = t.waypoints.map((w) => `${X(w.x).toFixed(1)},${Y(w.y).toFixed(1)}`).join(" ");
        const first = t.waypoints[0];
        return (
          <g key={i} opacity={i === selTarget ? 1 : 0.7}>
            <polyline points={pts} fill="none" stroke={col} strokeWidth={i === selTarget ? 2 : 1.3} />
            {t.waypoints.map((w, k2) => (
              <circle key={k2} cx={X(w.x)} cy={Y(w.y)} r={k2 === 0 ? 4 : 2.5} fill={k2 === 0 ? col : "var(--scope-ground)"} stroke={col} />
            ))}
            {first && (
              <text x={X(first.x) + 6} y={Y(first.y) - 6} fontSize="10" fill={col} fontFamily="Barlow Semi Condensed, ui-sans-serif, sans-serif">
                {t.id}
              </text>
            )}
          </g>
        );
      })}
      <rect x={c - 2} y={c - 2} width={4} height={4} fill="var(--scope-site)" />
    </svg>
  );
}

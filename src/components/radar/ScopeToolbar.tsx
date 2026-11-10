"use client";
import { ChevronDown, ChevronRight, Layers as LayersIcon, Locate, Maximize2, PanelBottom, PanelRight, SlidersHorizontal, ZoomIn, ZoomOut } from "lucide-react";
import { NumberField, Select, SelectField, Toggle } from "@/components/ui/Fields";
import { Popover } from "@/components/ui/Popover";
import { IconButton, cx } from "@/components/ui/primitives";
import { rangeToDisplay, rangeUnitLabel } from "@/lib/domain/units";
import { useScenarioFeatures } from "@/store/hooks";
import { usePrefs } from "@/store/prefs";
import { getRunner, useSim } from "@/store/sim";
import { type Layers, RANGE_SCALES_M, useUi } from "@/store/ui";
import { type Locale, messages, useLocale, useMessages } from "@/i18n";

const LAYER_GROUPS: { id: "radar" | "environment" | "ew" | "training"; keys: (keyof Layers)[] }[] = [
  { id: "radar", keys: ["tracks", "detections", "trails", "labels"] },
  { id: "environment", keys: ["clutter", "terrain"] },
  { id: "ew", keys: ["jamming", "esm"] },
  { id: "training", keys: ["truth"] },
];

const LAYERS: Record<Locale, Record<keyof Layers, { label: string; title: string }>> = {
  en: {
    tracks: { label: "Tracks", title: "Track estimates from the Track Manager" },
    detections: { label: "Detections", title: "Raw detections, fading over the persistence window" },
    clutter: { label: "Clutter", title: "Scenario clutter patches (environment model)" },
    truth: { label: "Truth", title: "Where the targets really are. The radar never sees this; compare it with the tracks." },
    trails: { label: "Trails", title: "Where each track has been" },
    labels: { label: "Labels", title: "Track ID labels" },
    terrain: { label: "Terrain", title: "Illustrative terrain-masking sectors" },
    jamming: { label: "Jamming", title: "Strobes: bearings where jamming raises the receiver noise" },
    esm: { label: "ES bearings", title: "Lines of bearing from the passive receiver (no range)" },
  },
  tr: {
    tracks: { label: "İzler", title: "İz Yöneticisi'nin ürettiği iz kestirimleri" },
    detections: { label: "Tespitler", title: "Kalıcılık süresi boyunca solarak kaybolan ham tespitler" },
    clutter: { label: "Kargaşa", title: "Senaryodaki kargaşa bölgeleri (ortam modeli)" },
    truth: { label: "Gerçek durum", title: "Hedeflerin gerçek konumu. Radar bunu hiçbir zaman görmez; izlerle karşılaştırın." },
    trails: { label: "Kuyruklar", title: "Her izin geçtiği konumlar" },
    labels: { label: "Etiketler", title: "İz kimliği etiketleri" },
    terrain: { label: "Arazi", title: "Temsili arazi maskelemesi sektörleri" },
    jamming: { label: "Karıştırma", title: "Karıştırma strobları: karıştırmanın alıcı gürültüsünü yükselttiği kerterizler" },
    esm: { label: "ED kerterizleri", title: "Pasif alıcının ölçtüğü kerteriz hatları (menzil yok)" },
  },
};

const M = messages({
  en: {
    layers: "Layers",
    layersPanel: "Scope layers",
    group_radar: "Radar picture",
    group_environment: "Environment",
    group_ew: "Electronic warfare",
    group_training: "Training only",
    inScenario: "used here",
    display: "Display",
    displayPanel: "Display settings",
    zoomIn: "Zoom in (+)",
    scale: "Display range scale",
    zoomOut: "Zoom out (−)",
    centre: "Centre",
    centreTitle: "Centre the scope on the selected object",
    reset: "Reset",
    resetTitle: "Reset zoom and centre (0)",
    panels: "Panels",
    hideRail: "Hide objectives and inspector",
    showRail: "Show objectives and inspector",
    hideDock: "Hide lower panel",
    showDock: "Show lower panel",
    persistence: "Detection persistence",
    persistenceHint: "How long raw detections stay visible (fading).",
    trail: "Track trail length",
    trailHint: "History dots behind each track.",
    scans: "scans",
    rangeUnit: "Range unit",
    km: "Kilometres (km)",
    nmi: "Nautical miles (NM)",
    rangeHint: "Display only; data is stored in metres.",
    speedUnit: "Speed unit",
    knots: "knots",
    speedHint: "Display only; data is stored in m/s.",
    hints: "Beginner explanations",
    hintsDesc: "Plain-language notes and glossary links in the inspector.",
    legend: "Legend",
    legendRegion: "Scope legend",
    confirmed: "Confirmed track",
    tentative: "Tentative track",
    coasting: "Coasting track",
    lost: "Lost track",
    detExisting: "Detection → existing track",
    detNew: "Detection → new track",
    target: "Target (truth)",
    strobe: "Jamming strobe",
    strobeNote: "label: jamming-to-noise, dB",
    esBearing: "ES bearing",
    esNote: "label: library identity",
    selected: "Selected",
  },
  tr: {
    layers: "Katmanlar",
    layersPanel: "Ekran katmanları",
    group_radar: "Radar resmi",
    group_environment: "Ortam",
    group_ew: "Elektronik harp",
    group_training: "Yalnızca eğitim",
    inScenario: "bu senaryoda",
    display: "Görüntü",
    displayPanel: "Görüntü ayarları",
    zoomIn: "Yakınlaştır (+)",
    scale: "Ekran menzil ölçeği",
    zoomOut: "Uzaklaştır (−)",
    centre: "Ortala",
    centreTitle: "Ekranı seçili nesneye ortala",
    reset: "Sıfırla",
    resetTitle: "Yakınlaştırmayı ve merkezi sıfırla (0)",
    panels: "Paneller",
    hideRail: "Görevleri ve denetçiyi gizle",
    showRail: "Görevleri ve denetçiyi göster",
    hideDock: "Alt paneli gizle",
    showDock: "Alt paneli göster",
    persistence: "Tespit kalıcılığı",
    persistenceHint: "Ham tespitlerin solarak ekranda kalma süresi.",
    trail: "İz kuyruğu uzunluğu",
    trailHint: "Her izin arkasında kalan geçmiş konum noktaları.",
    scans: "tarama",
    rangeUnit: "Menzil birimi",
    km: "Kilometre (km)",
    nmi: "Deniz mili (NM)",
    rangeHint: "Yalnızca gösterimi etkiler; veri metre cinsinden saklanır.",
    speedUnit: "Hız birimi",
    knots: "knot",
    speedHint: "Yalnızca gösterimi etkiler; veri m/s cinsinden saklanır.",
    hints: "Başlangıç düzeyi açıklamalar",
    hintsDesc: "Denetçide sade dille yazılmış notları ve sözlük bağlantılarını gösterir.",
    legend: "Lejant",
    legendRegion: "Ekran lejantı",
    confirmed: "Onaylı iz",
    tentative: "Geçici iz",
    coasting: "Kör takipteki iz",
    lost: "Kayıp iz",
    detExisting: "Tespit → mevcut iz",
    detNew: "Tespit → yeni iz",
    target: "Hedef (gerçek durum)",
    strobe: "Karıştırma strobu",
    strobeNote: "etiket: J/N, dB",
    esBearing: "ED kerterizi",
    esNote: "etiket: kütüphane kimliği",
    selected: "Seçili",
  },
});

export function ScopeToolbar() {
  const scale = useUi((s) => s.rangeScaleM);
  const setView = useUi((s) => s.setView);
  const resetView = useUi((s) => s.resetView);
  const ui = useUi();
  const units = usePrefs((s) => s.settings.units);
  const selection = useSim((s) => s.selection);
  const idx = RANGE_SCALES_M.indexOf(scale);
  const m = useMessages(M);

  const centerOnSelection = () => {
    const r = getRunner();
    if (!r || !selection) return;
    const tick = useSim.getState().viewTick;
    const f = r.frameAt(tick);
    let p: { x: number; y: number } | undefined;
    if (selection.kind === "track") p = f.tracks.find((t) => t.id === selection.id);
    if (selection.kind === "target") p = f.targets.find((t) => t.id === selection.id);
    if (selection.kind === "detection") {
      const d = r.detectionById.get(selection.id);
      if (d) p = { x: d.rangeM * Math.sin((d.bearingDeg * Math.PI) / 180), y: d.rangeM * Math.cos((d.bearingDeg * Math.PI) / 180) };
    }
    if (p) setView({ centerX: p.x, centerY: p.y });
  };
  const canCentre = !!selection && (selection.kind === "track" || selection.kind === "target" || selection.kind === "detection");

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-line bg-surface px-2 py-1">
      <LayersMenu />
      <DisplayMenu />
      <div className="ml-auto flex items-center gap-1">
        <IconButton size="sm" icon={ZoomIn} label={m.zoomIn} disabled={idx === 0} onClick={() => setView({ rangeScaleM: RANGE_SCALES_M[Math.max(0, idx - 1)] })} />
        <Select
          label={m.scale}
          value={String(scale)}
          onChange={(v) => setView({ rangeScaleM: Number(v) })}
          options={RANGE_SCALES_M.map((r) => ({ value: String(r), label: `${rangeToDisplay(r, units.range).toFixed(units.range === "km" ? 0 : 1)} ${rangeUnitLabel(units.range)}` }))}
        />
        <IconButton size="sm" icon={ZoomOut} label={m.zoomOut} disabled={idx === RANGE_SCALES_M.length - 1} onClick={() => setView({ rangeScaleM: RANGE_SCALES_M[Math.min(RANGE_SCALES_M.length - 1, idx + 1)] })} />
        <TextTool icon={Locate} label={m.centre} title={m.centreTitle} disabled={!canCentre} onClick={centerOnSelection} />
        <TextTool icon={Maximize2} label={m.reset} title={m.resetTitle} onClick={() => resetView(getRunner()?.config.scan.instrumentedRangeM ?? 60_000)} />
      </div>
      <div className="flex items-center gap-0.5 border-l border-line pl-1.5" role="group" aria-label={m.panels}>
        <IconButton size="sm" icon={PanelRight} label={ui.inspectorOpen ? m.hideRail : m.showRail} active={ui.inspectorOpen} onClick={() => ui.set({ inspectorOpen: !ui.inspectorOpen })} />
        <IconButton size="sm" icon={PanelBottom} label={ui.dockOpen ? m.hideDock : m.showDock} active={ui.dockOpen} onClick={() => ui.set({ dockOpen: !ui.dockOpen })} />
      </div>
    </div>
  );
}

function TextTool({ icon: Icon, label, title, disabled, onClick }: { icon: typeof Locate; label: string; title: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-7 items-center gap-1 rounded px-1.5 text-xs text-muted transition-colors hover:bg-hover hover:text-fg disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Icon size={14} strokeWidth={1.75} aria-hidden />
      {label}
    </button>
  );
}

function LayersMenu() {
  const layers = useUi((s) => s.layers);
  const setLayer = useUi((s) => s.setLayer);
  const recordAction = useSim((s) => s.recordAction);
  const features = useScenarioFeatures();
  const m = useMessages(M);
  const text = LAYERS[useLocale()];
  const on = Object.values(layers).filter(Boolean).length;
  const used: Partial<Record<keyof Layers, boolean>> = { jamming: features.jammers, esm: features.emitters, clutter: true, tracks: true, detections: true };
  return (
    <Popover label={m.layers} icon={LayersIcon} panelLabel={m.layersPanel} badge={<span className="font-mono text-2xs text-faint tabular">{on}/{Object.keys(layers).length}</span>}>
      <div className="space-y-3">
        {LAYER_GROUPS.map((g) => (
          <fieldset key={g.id}>
            <legend className="mb-1 text-sm font-semibold text-fg">{m[`group_${g.id}`]}</legend>
            <ul className="space-y-1.5">
              {g.keys.map((key) => (
                <li key={key}>
                  <label className="flex cursor-pointer items-start gap-2 rounded px-1 py-0.5 hover:bg-hover">
                    <input
                      type="checkbox"
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      checked={layers[key]}
                      onChange={(e) => {
                        setLayer(key, e.target.checked);
                        if (e.target.checked) recordAction({ type: "layer-on", detail: key, objectId: null });
                      }}
                    />
                    <span className="min-w-0">
                      <span className={cx("text-xs", key === "truth" ? "text-truth" : "text-fg")}>{text[key].label}</span>
                      {g.id === "ew" && used[key] && <span className="ml-1.5 text-2xs text-accent">{m.inScenario}</span>}
                      <span className="block text-xs leading-snug text-muted">{text[key].title}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        ))}
      </div>
    </Popover>
  );
}

function DisplayMenu() {
  const m = useMessages(M);
  const settings = usePrefs((s) => s.settings);
  const update = usePrefs((s) => s.updateSettings);
  return (
    <Popover label={m.display} icon={SlidersHorizontal} panelLabel={m.displayPanel} width="w-[22rem]">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <NumberField label={m.persistence} unit={m.scans} integer min={1} max={8} value={settings.detectionPersistenceScans} onCommit={(v) => update({ detectionPersistenceScans: v })} hint={m.persistenceHint} />
          <NumberField label={m.trail} unit={m.scans} integer min={1} max={30} value={settings.trailLengthScans} onCommit={(v) => update({ trailLengthScans: v })} hint={m.trailHint} />
          <SelectField
            label={m.rangeUnit}
            value={settings.units.range}
            onChange={(v) => update({ units: { ...settings.units, range: v } })}
            options={[
              { value: "km", label: m.km },
              { value: "nmi", label: m.nmi },
            ]}
            hint={m.rangeHint}
          />
          <SelectField
            label={m.speedUnit}
            value={settings.units.speed}
            onChange={(v) => update({ units: { ...settings.units, speed: v } })}
            options={[
              { value: "mps", label: "m/s" },
              { value: "kn", label: m.knots },
              { value: "kmh", label: "km/h" },
            ]}
            hint={m.speedHint}
          />
        </div>
        <Toggle checked={settings.beginnerHints} onChange={(v) => update({ beginnerHints: v })} label={m.hints} description={m.hintsDesc} />
      </div>
    </Popover>
  );
}

/** Map key for the symbols the current scenario can show, set inline in the scope's collar. */
export function ScopeLegend() {
  const m = useMessages(M);
  const open = useUi((s) => s.legendOpen);
  const set = useUi((s) => s.set);
  const truth = useUi((s) => s.layers.truth);
  const features = useScenarioFeatures();
  return (
    <>
      <button type="button" aria-expanded={open} onClick={() => set({ legendOpen: !open })} className="inline-flex items-center gap-1 font-semibold text-fg hover:text-accent-strong">
        {open ? <ChevronDown size={13} aria-hidden /> : <ChevronRight size={13} aria-hidden />}
        {m.legend}
      </button>
      {open && (
        <ul className="flex flex-wrap items-center gap-x-3.5 gap-y-1" aria-label={m.legendRegion}>
          <LegendItem svg={<circle cx="7" cy="7" r="4.5" fill="none" strokeWidth="1.5" style={{ stroke: "var(--scope-confirmed)" }} />} label={m.confirmed} />
          <LegendItem svg={<circle cx="7" cy="7" r="4.5" fill="none" strokeWidth="1.3" strokeDasharray="2.5 2.5" style={{ stroke: "var(--scope-tentative)" }} />} label={m.tentative} />
          <LegendItem svg={<circle cx="7" cy="7" r="4.5" fill="none" strokeWidth="1.3" strokeDasharray="1 2" style={{ stroke: "var(--scope-coasting)" }} />} label={m.coasting} />
          <LegendItem svg={<g strokeWidth="1.3" fill="none" style={{ stroke: "var(--scope-lost)" }}><circle cx="7" cy="7" r="4.5" /><path d="M4.5 4.5l5 5M9.5 4.5l-5 5" /></g>} label={m.lost} />
          <LegendItem svg={<path d="M3.5 7h7M7 3.5v7" strokeWidth="1.3" style={{ stroke: "var(--scope-det)" }} />} label={m.detExisting} />
          <LegendItem svg={<path d="M4 4l6 6M10 4l-6 6" strokeWidth="1.3" style={{ stroke: "var(--scope-det-new)" }} />} label={m.detNew} />
          {truth && <LegendItem svg={<path d="M7 2.5L11.5 7 7 11.5 2.5 7z" fill="none" strokeWidth="1.2" style={{ stroke: "var(--scope-truth)" }} />} label={m.target} />}
          {features.jammers && (
            <LegendItem
              svg={
                <>
                  <path d="M1 13L13 2.5V9z" style={{ fill: "var(--scope-jam)" }} opacity="0.3" />
                  <path d="M1 13L13 2.5V9z" fill="none" strokeDasharray="1.5 2" style={{ stroke: "var(--scope-jam)" }} />
                </>
              }
              label={m.strobe}
              note={m.strobeNote}
            />
          )}
          {features.emitters && <LegendItem svg={<path d="M1 13L13 1" strokeWidth="1.3" strokeDasharray="3 2" style={{ stroke: "var(--scope-es)" }} />} label={m.esBearing} note={m.esNote} />}
          <LegendItem svg={<path d="M2 5V2h3M12 5V2H9M2 9v3h3M12 9v3H9" fill="none" strokeWidth="1.3" style={{ stroke: "var(--scope-select)" }} />} label={m.selected} />
        </ul>
      )}
    </>
  );
}

function LegendItem({ svg, label, note }: { svg: React.ReactNode; label: string; note?: string }) {
  return (
    <li className="inline-flex items-center gap-1.5" title={note}>
      <svg width="14" height="14" aria-hidden className="shrink-0">
        {svg}
      </svg>
      {label}
    </li>
  );
}

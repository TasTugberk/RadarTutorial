"use client";
import { useMemo, useState } from "react";
import { type Column, DataTable } from "@/components/ui/DataTable";
import { Checkbox, SearchInput, Select } from "@/components/ui/Fields";
import { SeverityBadge, TrackStateBadge } from "@/components/ui/Status";
import { Mono } from "@/components/ui/primitives";
import { messages, useMessages } from "@/i18n";
import { useEventMessage } from "@/i18n/content/events";
import { useValueLabel } from "@/i18n/content/values";
import type { Detection, EmitterTrackSnapshot, EventCategory, EventSeverity, SimEvent, TrackSnapshot, TrackState } from "@/lib/domain/types";
import { TICK_S, fmtSimTime, tickToTime } from "@/lib/domain/units";
import { trackSnapshotFromRecord } from "@/lib/sim/engine";
import { useFormat, useRunner, useViewTick } from "@/store/hooks";
import { useSim } from "@/store/sim";

const M = messages({
  en: {
    trackId: "Track ID",
    state: "State",
    kinClass: "Kinematic class",
    kinClassTitle: "Kinematic class derived from estimated speed — not an identification",
    range: "Range",
    bearing: "Bearing",
    radialV: "Radial velocity",
    est: (unit: string) => `${unit}, estimate`,
    lastUpd: "Last update",
    ageS: "s ago",
    lastUpdTitle: "Time since the last associated detection",
    lastUpdateAt: (t: string) => `Last update ${t}`,
    filterState: "Filter by track state",
    allStates: "All states",
    confirmed: "Confirmed",
    tentative: "Tentative",
    coasting: "Coasting",
    lost: "Lost",
    dropped: "Dropped",
    hideTentative: "Hide tentative",
    includeEnded: "Include ended",
    includeEndedTitle: "Include lost and dropped tracks no longer in the active list",
    rows: (n: number) => (n === 1 ? "1 row" : `${n} rows`),
    activeTracks: "Active tracks",
    noTracksYet: "No tracks yet. Start the simulation: tracks form after detections are associated over several scans.",
    noTracksMatch: "No tracks match the filter at this time.",
    noSession: "No active session.",
    detectionId: "Detection ID",
    time: "Time",
    radialVel: "Radial vel.",
    track: "Track",
    initiatedTitle: "Initiated a new tentative track",
    updatedTitle: "Updated an existing track",
    newPrefix: "new ",
    none: "none",
    timeWindow: "Time window",
    lastScan: "Last scan",
    last5: "Last 5 scans",
    wholeSession: "Whole session",
    association: "Association",
    allAssociations: "All associations",
    updatedTrack: "Updated a track",
    initiatedTrack: "Initiated a track",
    filterDet: "Filter by detection or track ID",
    detections: "Detections",
    noDetections: "No detections in this window. Detections appear when the beam sweeps a target, a clutter cell or a noise false alarm.",
    severity: "Severity",
    type: "Type",
    objects: "Objects",
    description: "Description",
    eventCategory: "Event category",
    allCategories: "All categories",
    allSeverities: "All severities",
    searchEvents: "Search event type, ID or object",
    searchPlaceholder: "type / ID / object",
    events: (n: number) => (n === 1 ? "1 event" : `${n} events`),
    typesNote: "Event types are data-contract names, so they stay in English.",
    eventStream: "Event stream",
    noEventsMatch: "No events match the filter up to this time.",
    esLabel: "ES emitter tracks",
    emitterTrack: "Emitter track",
    identity: "Identity",
    identifying: "identifying…",
    unknown: "unknown",
    score: "Match score",
    scoreTitle: "How well the measured RF, pulse width and PRI match the library entry (0–1)",
    aoa: "Bearing (AOA)",
    rfType: "RF type",
    agile: (n: number) => `agile ×${n}`,
    fixed: "fixed",
    priType: "PRI type",
    pulses: "Pulses",
    noEsTracks: "No emitter tracks yet. They form once enough pulses from one emitter arrive.",
  },
  tr: {
    trackId: "İz kimliği",
    state: "Durum",
    kinClass: "Kinematik sınıf",
    kinClassTitle: "Kestirilen hızdan türetilen kinematik sınıf — bir tanımlama değildir",
    range: "Menzil",
    bearing: "Kerteriz",
    radialV: "Radyal hız",
    est: (unit: string) => `${unit}, kestirim`,
    lastUpd: "Son güncelleme",
    ageS: "s önce",
    lastUpdTitle: "Son ilişkilendirilen tespitten bu yana geçen süre",
    lastUpdateAt: (t: string) => `Son güncelleme ${t}`,
    filterState: "İz durumuna göre filtrele",
    allStates: "Tüm durumlar",
    confirmed: "Onaylı",
    tentative: "Geçici",
    coasting: "Kör takip",
    lost: "Kayıp",
    dropped: "Düşürüldü",
    hideTentative: "Geçicileri gizle",
    includeEnded: "Bitenleri dahil et",
    includeEndedTitle: "Artık etkin listede olmayan kayıp ve düşürülmüş izleri dahil et",
    rows: (n: number) => `${n} satır`,
    activeTracks: "Etkin izler",
    noTracksYet: "Henüz iz yok. Simülasyonu başlat: izler, tespitler birkaç tarama boyunca ilişkilendirildikten sonra oluşur.",
    noTracksMatch: "Bu zamanda filtreyle eşleşen iz yok.",
    noSession: "Etkin oturum yok.",
    detectionId: "Tespit kimliği",
    time: "Zaman",
    radialVel: "Radyal hız",
    track: "İz",
    initiatedTitle: "Yeni bir geçici iz başlattı",
    updatedTitle: "Mevcut bir izi güncelledi",
    newPrefix: "yeni ",
    none: "yok",
    timeWindow: "Zaman penceresi",
    lastScan: "Son tarama",
    last5: "Son 5 tarama",
    wholeSession: "Tüm oturum",
    association: "İlişkilendirme",
    allAssociations: "Tüm ilişkilendirmeler",
    updatedTrack: "Bir izi güncelledi",
    initiatedTrack: "Bir iz başlattı",
    filterDet: "Tespit ya da iz kimliğine göre filtrele",
    detections: "Tespitler",
    noDetections: "Bu pencerede tespit yok. Tespitler, hüzme bir hedefi, bir kargaşa hücresini ya da bir gürültü yanlış alarmını taradığında görünür.",
    severity: "Önem",
    type: "Tür",
    objects: "Nesneler",
    description: "Açıklama",
    eventCategory: "Olay kategorisi",
    allCategories: "Tüm kategoriler",
    allSeverities: "Tüm önem düzeyleri",
    searchEvents: "Olay türü, kimlik ya da nesne ara",
    searchPlaceholder: "tür / kimlik / nesne",
    events: (n: number) => `${n} olay`,
    typesNote: "Olay türleri veri sözleşmesi adlarıdır; bu yüzden İngilizce kalır.",
    eventStream: "Olay akışı",
    noEventsMatch: "Bu zamana kadar filtreyle eşleşen olay yok.",
    esLabel: "ED yayıcı izleri",
    emitterTrack: "Yayıcı izi",
    identity: "Kimlik",
    identifying: "tanımlanıyor…",
    unknown: "bilinmiyor",
    score: "Eşleşme puanı",
    scoreTitle: "Ölçülen RF, darbe genişliği ve PRI'nin kütüphane kaydıyla ne kadar uyuştuğu (0–1)",
    aoa: "Kerteriz (AOA)",
    rfType: "RF türü",
    agile: (n: number) => `çevik ×${n}`,
    fixed: "sabit",
    priType: "PRI türü",
    pulses: "Darbe",
    noEsTracks: "Henüz yayıcı izi yok. Bir yayıcıdan yeterince darbe geldiğinde izler oluşur.",
  },
});

function useSelection() {
  const selection = useSim((s) => s.selection);
  const select = useSim((s) => s.select);
  const setHover = useSim((s) => s.setHover);
  return { selection, select, setHover };
}

// ---------------------------------------------------------------------------
// Tracks
// ---------------------------------------------------------------------------

type TrackRow = TrackSnapshot & { ended?: boolean };

export function TracksTable({ compact }: { compact?: boolean }) {
  const m = useMessages(M);
  const vl = useValueLabel();
  const { runner, rev } = useRunner();
  const tick = useViewTick();
  const f = useFormat();
  const { selection, select, setHover } = useSelection();
  const [stateFilter, setStateFilter] = useState<"all" | TrackState>("all");
  const [showEnded, setShowEnded] = useState(false);
  const [hideTentative, setHideTentative] = useState(false);

  const rows = useMemo<TrackRow[]>(() => {
    if (!runner) return [];
    const frame = runner.frameAt(tick);
    const out: TrackRow[] = [...frame.tracks];
    if (showEnded) {
      const present = new Set(out.map((t) => t.id));
      for (const rec of runner.tracks.values()) {
        if (present.has(rec.id) || rec.createdTick > tick) continue;
        const snap = trackSnapshotFromRecord(rec, tick);
        if (!snap) continue;
        out.push({ ...snap, ended: true });
      }
    }
    return out.filter((t) => (stateFilter === "all" || t.state === stateFilter) && !(hideTentative && t.state === "tentative"));
  }, [runner, tick, rev, stateFilter, showEnded, hideTentative]); // eslint-disable-line react-hooks/exhaustive-deps

  const related = useMemo(() => {
    const s = new Set<string>();
    if (!runner || !selection) return s;
    if (selection.kind === "detection") {
      const d = runner.detectionById.get(selection.id);
      if (d?.associatedTrackId) s.add(d.associatedTrackId);
    } else if (selection.kind === "event") {
      runner.getEvent(selection.id)?.refs.trackIds?.forEach((id) => s.add(id));
    }
    return s;
  }, [runner, selection]);

  const columns: Column<TrackRow>[] = [
    { key: "id", header: m.trackId, mono: true, render: (t) => <span className={t.ended ? "text-faint" : undefined}>{t.id}</span>, sortValue: (t) => t.id },
    { key: "state", header: m.state, render: (t) => <TrackStateBadge state={t.state} />, sortValue: (t) => t.state },
    { key: "class", header: m.kinClass, title: m.kinClassTitle, render: (t) => <span className="text-muted">{vl("kinematicClass", t.kinematicClass)}</span>, sortValue: (t) => t.kinematicClass },
    { key: "range", header: m.range, unit: f.rangeUnit, align: "right", mono: true, render: (t) => f.rangeValue(t.rangeM).toFixed(2), sortValue: (t) => t.rangeM },
    { key: "brg", header: m.bearing, unit: "deg", align: "right", mono: true, render: (t) => t.bearingDeg.toFixed(1).padStart(5, "0"), sortValue: (t) => t.bearingDeg },
    { key: "rv", header: m.radialV, unit: m.est(f.speedUnit), align: "right", mono: true, render: (t) => (t.hits < 2 ? "—" : `${t.radialVelocityMps > 0 ? "+" : ""}${f.speedValue(t.radialVelocityMps).toFixed(1)}`), sortValue: (t) => t.radialVelocityMps },
    { key: "upd", header: m.lastUpd, unit: m.ageS, align: "right", mono: true, title: m.lastUpdTitle, render: (t) => <span title={m.lastUpdateAt(fmtSimTime(tickToTime(t.lastUpdateTick)))}>{((tick - t.lastUpdateTick) * TICK_S).toFixed(1)}</span>, sortValue: (t) => t.lastUpdateTick },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-2 py-1.5">
        <Select
          label={m.filterState}
          value={stateFilter}
          onChange={setStateFilter}
          options={[
            { value: "all", label: m.allStates },
            { value: "confirmed", label: m.confirmed },
            { value: "tentative", label: m.tentative },
            { value: "coasting", label: m.coasting },
            { value: "lost", label: m.lost },
            { value: "dropped", label: m.dropped },
          ]}
        />
        <Checkbox checked={hideTentative} onChange={setHideTentative} label={m.hideTentative} />
        <Checkbox checked={showEnded} onChange={setShowEnded} label={m.includeEnded} title={m.includeEndedTitle} />
        <span className="ml-auto text-2xs text-faint">{m.rows(rows.length)}</span>
      </div>
      <DataTable
        label={m.activeTracks}
        className="flex-1"
        columns={compact ? columns.filter((c) => c.key !== "class") : columns}
        rows={rows}
        rowKey={(t) => t.id}
        selectedKey={selection?.kind === "track" ? selection.id : null}
        secondaryKeys={related}
        onSelect={(t) => select({ kind: "track", id: t.id })}
        onHover={(t) => setHover(t ? { kind: "track", id: t.id } : null)}
        initialSort={{ key: "id", dir: "asc" }}
        empty={<p className="px-3 text-center text-xs text-faint">{runner ? (tick === 0 ? m.noTracksYet : m.noTracksMatch) : m.noSession}</p>}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Detections
// ---------------------------------------------------------------------------

export function DetectionsTable() {
  const m = useMessages(M);
  const { runner, rev } = useRunner();
  const tick = useViewTick();
  const f = useFormat();
  const { selection, select, setHover } = useSelection();
  const [window, setWindow] = useState<"scan" | "5scans" | "all">("scan");
  const [assoc, setAssoc] = useState<"all" | "updated" | "initiated">("all");
  const [q, setQ] = useState("");

  const rows = useMemo<Detection[]>(() => {
    if (!runner) return [];
    const scanTicks = Math.round(runner.configAt(tick).scan.scanPeriodS / TICK_S);
    const from = window === "all" ? 0 : Math.max(0, tick - (window === "scan" ? scanTicks : 5 * scanTicks));
    const term = q.trim().toUpperCase();
    return runner
      .detectionsBetween(from, tick)
      .filter((d) => (assoc === "all" || d.association === assoc) && (!term || d.id.includes(term) || (d.associatedTrackId ?? "").includes(term)));
  }, [runner, tick, rev, window, assoc, q]); // eslint-disable-line react-hooks/exhaustive-deps

  const related = useMemo(() => {
    const s = new Set<string>();
    if (!runner || !selection) return s;
    if (selection.kind === "track") runner.tracks.get(selection.id)?.detectionIds.forEach((id) => s.add(id));
    if (selection.kind === "event") runner.getEvent(selection.id)?.refs.detectionIds?.forEach((id) => s.add(id));
    return s;
  }, [runner, selection]);

  const columns: Column<Detection>[] = [
    { key: "id", header: m.detectionId, mono: true, render: (d) => d.id, sortValue: (d) => d.id },
    { key: "t", header: m.time, unit: "T+", mono: true, align: "right", render: (d) => fmtSimTime(d.t).slice(5), sortValue: (d) => d.tick },
    { key: "range", header: m.range, unit: f.rangeUnit, align: "right", mono: true, render: (d) => f.rangeValue(d.rangeM).toFixed(2), sortValue: (d) => d.rangeM },
    { key: "brg", header: m.bearing, unit: "deg", align: "right", mono: true, render: (d) => d.bearingDeg.toFixed(1).padStart(5, "0"), sortValue: (d) => d.bearingDeg },
    { key: "snr", header: "SNR", unit: "dB", align: "right", mono: true, render: (d) => d.snrDb.toFixed(1), sortValue: (d) => d.snrDb },
    { key: "rv", header: m.radialVel, unit: f.speedUnit, align: "right", mono: true, render: (d) => `${d.radialVelocityMps > 0 ? "+" : ""}${f.speedValue(d.radialVelocityMps).toFixed(1)}`, sortValue: (d) => d.radialVelocityMps },
    {
      key: "trk",
      header: m.track,
      mono: true,
      render: (d) => (d.associatedTrackId ? <span title={d.association === "initiated" ? m.initiatedTitle : m.updatedTitle}>{d.association === "initiated" ? m.newPrefix : "→ "}{d.associatedTrackId}</span> : <span className="text-faint">{m.none}</span>),
      sortValue: (d) => d.associatedTrackId ?? "",
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-2 py-1.5">
        <Select
          label={m.timeWindow}
          value={window}
          onChange={setWindow}
          options={[
            { value: "scan", label: m.lastScan },
            { value: "5scans", label: m.last5 },
            { value: "all", label: m.wholeSession },
          ]}
        />
        <Select
          label={m.association}
          value={assoc}
          onChange={setAssoc}
          options={[
            { value: "all", label: m.allAssociations },
            { value: "updated", label: m.updatedTrack },
            { value: "initiated", label: m.initiatedTrack },
          ]}
        />
        <SearchInput label={m.filterDet} value={q} onChange={setQ} placeholder="DET- / TRK-" className="w-28" />
        <span className="ml-auto text-2xs text-faint">{m.rows(rows.length)}</span>
      </div>
      <DataTable
        label={m.detections}
        className="flex-1"
        columns={columns}
        rows={rows}
        rowKey={(d) => d.id}
        selectedKey={selection?.kind === "detection" ? selection.id : null}
        secondaryKeys={related}
        onSelect={(d) => select({ kind: "detection", id: d.id })}
        onHover={(d) => setHover(d ? { kind: "detection", id: d.id } : null)}
        initialSort={{ key: "t", dir: "desc" }}
        maxRows={300}
        empty={<p className="px-3 text-center text-xs text-faint">{runner ? m.noDetections : m.noSession}</p>}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

export function eventObjects(e: SimEvent): string[] {
  return [...(e.refs.trackIds ?? []), ...(e.refs.detectionIds ?? []), ...(e.refs.targetIds ?? []), ...(e.refs.recordIds ?? []), ...(e.refs.faultIds ?? []), ...(e.refs.emitterTrackIds ?? []), ...(e.refs.jammerIds ?? [])];
}

export function EventsTable({ maxRows = 300, onActivate }: { maxRows?: number; onActivate?: (e: SimEvent) => void }) {
  const m = useMessages(M);
  const vl = useValueLabel();
  const { runner, rev } = useRunner();
  const eventText = useEventMessage(runner?.scenario);
  const tick = useViewTick();
  const revealed = useSim((s) => s.revealed);
  const { selection, select } = useSelection();
  const [category, setCategory] = useState<"all" | EventCategory>("all");
  const [severity, setSeverity] = useState<"all" | EventSeverity>("all");
  const [q, setQ] = useState("");

  const rows = useMemo<SimEvent[]>(() => {
    if (!runner) return [];
    const term = q.trim().toUpperCase();
    return runner
      .eventsUpTo(tick, revealed)
      .filter(
        (e) =>
          (category === "all" || e.category === category) &&
          (severity === "all" || e.severity === severity) &&
          (!term || e.type.includes(term) || e.id.includes(term) || eventObjects(e).some((o) => o.includes(term)) || e.message.toUpperCase().includes(term) || eventText(e).toLocaleUpperCase().includes(q.trim().toLocaleUpperCase())),
      );
  }, [runner, tick, rev, category, severity, q, revealed]); // eslint-disable-line react-hooks/exhaustive-deps

  const related = useMemo(() => {
    const s = new Set<string>();
    if (!runner || !selection || selection.kind === "event") return s;
    for (const e of runner.allEvents()) if (eventObjects(e).includes(selection.id)) s.add(e.id);
    return s;
  }, [runner, selection, rev]); // eslint-disable-line react-hooks/exhaustive-deps

  const columns: Column<SimEvent>[] = [
    { key: "t", header: m.time, unit: "T+", mono: true, render: (e) => fmtSimTime(e.t).slice(5), sortValue: (e) => e.tick * 1e6 + Number(e.id.replace(/\D/g, "")) },
    { key: "sev", header: m.severity, render: (e) => <SeverityBadge severity={e.severity} />, sortValue: (e) => ["info", "notice", "warning", "error"].indexOf(e.severity) },
    { key: "type", header: m.type, mono: true, render: (e) => <span className={e.hidden ? "text-err" : undefined}>{e.type}</span>, sortValue: (e) => e.type },
    { key: "obj", header: m.objects, mono: true, render: (e) => <span className="text-muted">{eventObjects(e).slice(0, 2).join(", ") || "—"}</span>, sortValue: (e) => eventObjects(e)[0] ?? "" },
    { key: "msg", header: m.description, render: (e) => <span className="block max-w-[28rem] truncate text-muted" title={eventText(e)}>{eventText(e)}</span> },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-2 py-1.5">
        <Select
          label={m.eventCategory}
          value={category}
          onChange={setCategory}
          options={[
            { value: "all", label: m.allCategories },
            ...(["tracker", "detection", "jamming", "es", "truth", "scenario", "config", "session", "training", "operator", "fault"] as const).map((c) => ({ value: c, label: vl("category", c) })),
          ]}
        />
        <Select
          label={m.severity}
          value={severity}
          onChange={setSeverity}
          options={[{ value: "all", label: m.allSeverities }, ...(["info", "notice", "warning", "error"] as const).map((c) => ({ value: c, label: vl("severity", c) }))]}
        />
        <SearchInput label={m.searchEvents} value={q} onChange={setQ} placeholder={m.searchPlaceholder} className="w-36" />
        <span className="hidden text-xs text-faint xl:inline">{m.typesNote}</span>
        <span className="ml-auto text-2xs text-faint">{m.events(rows.length)}</span>
      </div>
      <DataTable
        label={m.eventStream}
        className="flex-1"
        columns={columns}
        rows={rows}
        rowKey={(e) => e.id}
        selectedKey={selection?.kind === "event" ? selection.id : null}
        secondaryKeys={related}
        onSelect={(e) => select({ kind: "event", id: e.id })}
        onActivate={onActivate}
        initialSort={{ key: "t", dir: "desc" }}
        maxRows={maxRows}
        empty={<p className="px-3 text-center text-xs text-faint">{runner ? m.noEventsMatch : m.noSession}</p>}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// ES emitter tracks
// ---------------------------------------------------------------------------

/** ES emitter tracks at the view time: pulses sorted into emitters and compared with the ES library. */
export function EmittersTable() {
  const m = useMessages(M);
  const vl = useValueLabel();
  const { runner, rev } = useRunner();
  const tick = useViewTick();
  const f = useFormat();
  const { selection, select } = useSelection();
  const rows = useMemo(() => (runner ? runner.frameAt(tick).esTracks : []), [runner, tick, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  const columns: Column<EmitterTrackSnapshot>[] = [
    { key: "id", header: m.emitterTrack, mono: true, render: (e) => e.id, sortValue: (e) => e.id },
    {
      key: "idn",
      header: m.identity,
      render: (e) => (e.identity == null ? <span className="text-faint">{m.identifying}</span> : e.identity === "unknown" ? <span className="text-warn">{m.unknown}</span> : <span className="text-ok">{e.identity}</span>),
      sortValue: (e) => e.identity ?? "",
    },
    { key: "sc", header: m.score, title: m.scoreTitle, mono: true, align: "right", render: (e) => (e.identity && e.identity !== "unknown" ? e.confidence.toFixed(2) : "—") },
    { key: "aoa", header: m.aoa, unit: "deg", mono: true, align: "right", render: (e) => f.bearing(e.aoaDeg), sortValue: (e) => e.aoaDeg },
    { key: "rf", header: "RF", unit: "MHz", mono: true, align: "right", render: (e) => (e.rfChannels > 1 ? `${e.rfMinMHz.toFixed(0)}–${e.rfMaxMHz.toFixed(0)}` : e.rfMeanMHz.toFixed(0)) },
    { key: "ag", header: m.rfType, render: (e) => (e.rfChannels > 1 ? m.agile(e.rfChannels) : m.fixed) },
    { key: "pw", header: "PW", unit: "µs", mono: true, align: "right", render: (e) => e.pwUs.toFixed(2), sortValue: (e) => e.pwUs },
    { key: "pri", header: "PRI", unit: "µs", mono: true, align: "right", render: (e) => (e.priUs.length ? e.priUs.map((p) => p.toFixed(0)).join("/") : "—") },
    { key: "prt", header: m.priType, render: (e) => vl("priType", e.priType) },
    { key: "n", header: m.pulses, mono: true, align: "right", render: (e) => e.pulses, sortValue: (e) => e.pulses },
    { key: "st", header: m.state, render: (e) => vl("emitterState", e.state) },
  ];
  return (
    <DataTable<EmitterTrackSnapshot>
      label={m.esLabel}
      className="h-full"
      rows={rows}
      rowKey={(e) => e.id}
      columns={columns}
      selectedKey={selection?.kind === "emitter" ? selection.id : null}
      onSelect={(e) => select({ kind: "emitter", id: e.id })}
      initialSort={{ key: "id", dir: "asc" }}
      empty={<p className="px-3 text-center text-xs text-faint">{runner ? m.noEsTracks : m.noSession}</p>}
    />
  );
}

export function TimeCell({ tick }: { tick: number }) {
  return <Mono>{fmtSimTime(tickToTime(tick))}</Mono>;
}

"use client";
import { Download, FileJson, Plus, X } from "lucide-react";
import { useMemo, useState } from "react";
import { kindOf } from "@/components/inspector/common";
import { NoSession } from "@/components/shell/NoSession";
import { type Column, DataTable } from "@/components/ui/DataTable";
import { Checkbox, Select } from "@/components/ui/Fields";
import { Button, EmptyState, IconButton, PageHeader, Panel } from "@/components/ui/primitives";
import { downloadText, sanitizeEvent, toCsv } from "@/lib/export";
import type { SessionRunner } from "@/lib/sim/session";
import { useRunner } from "@/store/hooks";
import { useSim } from "@/store/sim";
import { toast } from "@/store/toast";
import { messages, useLocale, useMessages } from "@/i18n";

type Row = Record<string, unknown>;
type CollectionId = "detections" | "tracks" | "events" | "records" | "paramChanges" | "targets";
type Op = "=" | "!=" | ">" | "<" | "contains";

const COLLECTIONS: { id: CollectionId; label: string; description: string }[] = [
  { id: "detections", label: "Detections", description: "Detection records (det-syn/1.0)." },
  { id: "tracks", label: "Tracks (summary)", description: "One row per track record: lifecycle summary." },
  { id: "events", label: "Events", description: "Simulation and operator events (hidden events excluded unless revealed)." },
  { id: "records", label: "PDW-style records", description: "Passive receiver records (pdw-syn/1.0)." },
  { id: "paramChanges", label: "Parameter changes", description: "Operator and scenario configuration changes." },
  { id: "targets", label: "Scenario targets (truth)", description: "Target specifications from the scenario." },
];

const COLLECTIONS_TR: Record<CollectionId, { label: string; description: string }> = {
  detections: { label: "Tespitler", description: "Tespit kayıtları (det-syn/1.0)." },
  tracks: { label: "İzler (özet)", description: "Her iz kaydı için tek satır: iz yaşam döngüsünün özeti." },
  events: { label: "Olaylar", description: "Simülasyon ve operatör olayları (gizli olaylar, oturum açığa çıkarılmadıkça listelenmez)." },
  records: { label: "PDW benzeri kayıtlar", description: "Pasif alıcı kayıtları (pdw-syn/1.0)." },
  paramChanges: { label: "Parametre değişiklikleri", description: "Operatörün ve senaryonun yaptığı yapılandırma değişiklikleri." },
  targets: { label: "Senaryo hedefleri (gerçek durum)", description: "Senaryoda tanımlı hedefler." },
};

const M = messages({
  en: {
    title: "Data Explorer",
    noSessionWhat: "the Data Explorer",
    description: "Query the collections of the active session with simple structured filters. Values are canonical internal units (metres, degrees, m/s, seconds).",
    exported: (n: number, coll: string, fmt: string) => `Exported ${n} ${coll} rows as ${fmt}.`,
    collection: "Collection",
    field: "Field",
    operator: "Operator",
    value: "Value",
    contains: "contains",
    numericRequired: "numeric value required",
    removeCondition: "Remove condition",
    addCondition: "Add condition",
    allMatch: "All conditions must match (AND).",
    rowsOf: (n: number, total: number) => `${n} of ${total} rows`,
    columns: (visible: number, total: number) => `Columns (${visible}/${total} visible)`,
    tableLabel: (coll: string) => `${coll} collection`,
    noRows: "No rows",
    noRowsBody: "The collection is empty or no row matches the conditions.",
    selectNote: "Selecting a row with a known ID selects that object everywhere (Live Radar, inspectors, Signal Analysis).",
  },
  tr: {
    title: "Veri Gezgini",
    noSessionWhat: "Veri Gezgini",
    description: "Etkin oturumun koleksiyonlarını basit, yapılandırılmış filtrelerle sorgulayın. Değerler iç kanonik birimlerdedir (metre, derece, m/s, saniye).",
    exported: (n: number, coll: string, fmt: string) => `${coll} koleksiyonundan ${n} satır dışa aktarıldı (${fmt}).`,
    collection: "Koleksiyon",
    field: "Alan",
    operator: "İşleç",
    value: "Değer",
    contains: "içerir",
    numericRequired: "sayısal değer girin",
    removeCondition: "Koşulu kaldır",
    addCondition: "Koşul ekle",
    allMatch: "Satırın tüm koşulları sağlaması gerekir (VE).",
    rowsOf: (n: number, total: number) => `${n} / ${total} satır`,
    columns: (visible: number, total: number) => `Sütunlar (${visible}/${total} görünür)`,
    tableLabel: (coll: string) => `${coll} koleksiyonu`,
    noRows: "Satır yok",
    noRowsBody: "Koleksiyon boş ya da koşullara uyan satır bulunmuyor.",
    selectNote: "Kimliği tanınan bir satırı seçtiğinizde o nesne her yerde seçilir (Canlı Radar, denetçiler, Sinyal Analizi).",
  },
});

function flatten(obj: Row, prefix = "", out: Row = {}): Row {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v as Row, key, out);
    else out[key] = Array.isArray(v) ? v.join(" ") : v;
  }
  return out;
}

function collect(r: SessionRunner, id: CollectionId, revealed: boolean): Row[] {
  switch (id) {
    case "detections":
      return r.detections.map((d) => flatten(d as unknown as Row));
    case "tracks":
      return [...r.tracks.values()].map((t) => ({
        id: t.id,
        createdTick: t.createdTick,
        lastTick: t.history.at(-1)?.tick ?? t.createdTick,
        updates: t.history.filter((h) => h.kind !== "miss").length,
        misses: t.history.filter((h) => h.kind === "miss").length,
        detections: t.detectionIds.length,
        finalState: t.stateChanges.at(-1)?.to ?? "tentative",
        everConfirmed: t.stateChanges.some((c) => c.to === "confirmed"),
      }));
    case "events":
      return r.eventsUpTo(r.headTick, revealed).map((e) => flatten({ ...(sanitizeEvent(e) as unknown as Row), payload: JSON.stringify(e.payload) }));
    case "records":
      return r.records.map((p) => flatten(p as unknown as Row));
    case "paramChanges":
      return r.paramChanges.map((p) => ({ ...p }));
    case "targets":
      return r.scenario.targets.map((t) => ({ ...t, waypoints: t.waypoints.length }));
  }
}

interface Cond {
  field: string;
  op: Op;
  value: string;
}

function matches(row: Row, c: Cond): boolean {
  const v = row[c.field];
  if (c.value === "") return true;
  const num = Number(c.value);
  switch (c.op) {
    case "=":
      return String(v) === c.value;
    case "!=":
      return String(v) !== c.value;
    case ">":
      return typeof v === "number" && Number.isFinite(num) && v > num;
    case "<":
      return typeof v === "number" && Number.isFinite(num) && v < num;
    case "contains":
      return String(v ?? "").toLowerCase().includes(c.value.toLowerCase());
  }
}

export default function DataExplorerPage() {
  const { runner, rev } = useRunner();
  const revealed = useSim((s) => s.revealed);
  const select = useSim((s) => s.select);
  const [coll, setColl] = useState<CollectionId>("detections");
  const [conds, setConds] = useState<Cond[]>([]);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const m = useMessages(M);
  const locale = useLocale();
  const collections = locale === "tr" ? COLLECTIONS.map((c) => ({ ...c, ...COLLECTIONS_TR[c.id] })) : COLLECTIONS;

  const rows = useMemo(() => (runner ? collect(runner, coll, revealed) : []), [runner, coll, revealed, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  const fields = useMemo(() => [...new Set(rows.slice(0, 50).flatMap((r) => Object.keys(r)))], [rows]);
  const filtered = useMemo(() => rows.filter((r) => conds.every((c) => matches(r, c))), [rows, conds]);
  const visible = fields.filter((f) => !hidden.has(f));

  if (!runner)
    return (
      <div>
        <PageHeader title={m.title} />
        <div className="p-6">
          <NoSession what={m.noSessionWhat} />
        </div>
      </div>
    );

  const columns: Column<Row>[] = visible.map((f) => ({
    key: f,
    header: f,
    mono: true,
    align: typeof rows[0]?.[f] === "number" ? "right" : "left",
    render: (r) => {
      const v = r[f];
      if (typeof v === "number") return Number.isInteger(v) ? v : v.toFixed(3);
      if (typeof v === "boolean") return v ? "true" : "false";
      if (v == null) return <span className="text-faint">null</span>;
      const s = String(v);
      return s.length > 60 ? <span title={s}>{s.slice(0, 60)}…</span> : s;
    },
    sortValue: (r) => (typeof r[f] === "number" ? (r[f] as number) : String(r[f] ?? "")),
  }));

  const exportAs = (fmt: "csv" | "json") => {
    const name = `${runner.sessionId}-${coll}`;
    if (fmt === "json") downloadText(`${name}.json`, JSON.stringify(filtered, null, 2));
    else downloadText(`${name}.csv`, toCsv(filtered, visible), "text/csv");
    toast("success", m.exported(filtered.length, coll, fmt.toUpperCase()));
  };

  return (
    <div>
      <PageHeader
        title={m.title}
        description={m.description}
        actions={
          <>
            <Button size="sm" icon={Download} onClick={() => exportAs("csv")} disabled={!filtered.length}>
              CSV
            </Button>
            <Button size="sm" icon={FileJson} onClick={() => exportAs("json")} disabled={!filtered.length}>
              JSON
            </Button>
          </>
        }
      />
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-start gap-4 border-b border-line pb-3">
          <div>
            <Select
              label={m.collection}
              value={coll}
              onChange={(v) => {
                setColl(v);
                setConds([]);
                setHidden(new Set());
              }}
              options={collections.map((c) => ({ value: c.id, label: c.label }))}
            />
            <p className="mt-1 max-w-56 text-2xs text-faint">{collections.find((c) => c.id === coll)?.description}</p>
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            {conds.map((c, i) => (
              <div key={i} className="flex flex-wrap items-center gap-1.5">
                <Select label={m.field} value={c.field} onChange={(v) => setConds(conds.map((x, k) => (k === i ? { ...x, field: v } : x)))} options={fields.map((f) => ({ value: f, label: f }))} />
                <Select<Op> label={m.operator} value={c.op} onChange={(v) => setConds(conds.map((x, k) => (k === i ? { ...x, op: v } : x)))} options={(["=", "!=", ">", "<", "contains"] as Op[]).map((o) => ({ value: o, label: o === "contains" ? m.contains : o }))} />
                <input aria-label={m.value} value={c.value} onChange={(e) => setConds(conds.map((x, k) => (k === i ? { ...x, value: e.target.value } : x)))} className="h-7 w-40 rounded border border-line-strong bg-bg px-2 font-mono text-xs focus:border-accent focus:outline-none" />
                {(c.op === ">" || c.op === "<") && c.value !== "" && !Number.isFinite(Number(c.value)) && <span className="text-2xs text-err">{m.numericRequired}</span>}
                <IconButton size="sm" icon={X} label={m.removeCondition} onClick={() => setConds(conds.filter((_, k) => k !== i))} />
              </div>
            ))}
            <Button size="sm" variant="ghost" icon={Plus} onClick={() => setConds([...conds, { field: fields[0] ?? "id", op: "contains", value: "" }])} disabled={!fields.length}>
              {m.addCondition}
            </Button>
            {conds.length > 0 && <p className="text-2xs text-faint">{m.allMatch}</p>}
          </div>
          <span className="text-2xs text-faint">
            {m.rowsOf(filtered.length, rows.length)}
          </span>
        </div>
        <details className="rounded border border-line bg-surface px-3 py-2 text-xs">
          <summary className="cursor-pointer text-muted">{m.columns(visible.length, fields.length)}</summary>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {fields.map((f) => (
              <Checkbox key={f} checked={!hidden.has(f)} onChange={(v) => setHidden((h) => { const n = new Set(h); if (v) n.delete(f); else n.add(f); return n; })} label={<span className="font-mono">{f}</span>} />
            ))}
          </div>
        </details>
        <Panel title={collections.find((c) => c.id === coll)?.label} bodyClassName="p-0">
          <DataTable<Row>
            label={m.tableLabel(coll)}
            className="max-h-[62vh]"
            columns={columns}
            rows={filtered}
            rowKey={(r) => String(r.id ?? JSON.stringify(r).slice(0, 80))}
            onSelect={(r) => {
              const id = String(r.id ?? "");
              const k = kindOf(id);
              if (k) select({ kind: k, id });
            }}
            maxRows={500}
            empty={<EmptyState title={m.noRows}>{m.noRowsBody}</EmptyState>}
          />
        </Panel>
        <p className="text-2xs text-faint">{m.selectNote}</p>
      </div>
    </div>
  );
}

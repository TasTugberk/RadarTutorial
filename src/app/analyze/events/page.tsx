"use client";
import { Download, FileJson, Radar } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { EventDetail } from "@/components/inspector/Inspector";
import { NoSession } from "@/components/shell/NoSession";
import { eventObjects } from "@/components/tables/SessionTables";
import { DataTable } from "@/components/ui/DataTable";
import { Checkbox, NumberField, SearchInput, Select } from "@/components/ui/Fields";
import { SeverityBadge } from "@/components/ui/Status";
import { Badge, Button, EmptyState, PageHeader, Panel } from "@/components/ui/primitives";
import { messages, msg, useMessages } from "@/i18n";
import { useValueLabel } from "@/i18n/content/values";
import type { EventCategory, EventSeverity, SimEvent } from "@/lib/domain/types";
import { fmtSimTime } from "@/lib/domain/units";
import { buildSanitizedExport, downloadText, sanitizeEvent, toCsv } from "@/lib/export";
import { useRunner } from "@/store/hooks";
import { useSim } from "@/store/sim";
import { toast } from "@/store/toast";
import { useQueryParam } from "@/store/useQueryParam";

const M = messages({
  en: {
    title: "Event Inspector",
    noSessionWhat: "the Event Inspector",
    description:
      "Trace simulation behaviour through the shared event model. The live stream and the debrief show the same events. Relationships are labelled recorded (explicit references, correlation ID or causedBy) or inferred (same objects, adjacent ticks).",
    exportedSession: (events: number, dets: number) => `Exported sanitized synthetic session (${events} events, ${dets} detections).`,
    exportedFiltered: (n: number, fmt: string) => `Exported ${n} filtered events as ${fmt}.`,
    filteredCsv: "Filtered CSV",
    filteredJson: "Filtered JSON",
    exportSession: "Export sanitized session",
    eventType: "Event type",
    allTypes: "All types",
    category: "Category",
    allCategories: "All categories",
    severity: "Severity",
    allSeverities: "All severities",
    origin: "Origin",
    allOrigins: "All origins",
    originSim: "Simulation (EVT-)",
    originOp: "Operator (OPR-)",
    objectSearch: "Object, correlation or event ID",
    from: "From",
    to: "To",
    uptoView: "Up to view time only",
    countOf: (n: number, total: number) => `${n} of ${total} events`,
    events: "Events",
    filteredEvents: "Filtered events",
    eventId: "Event ID",
    time: "Time",
    type: "Type",
    correlation: "Correlation",
    objects: "Objects",
    noMatch: "No events match",
    adjust: "Adjust the filters.",
    eventDetail: "Event detail",
    liveRadar: "Live Radar",
    noSelected: "No event selected",
    noSelectedBody: "Select an event to see its payload, references and related events. Use “Seek to” to move the simulation time to the event.",
    chain: (id: string) => `Correlation chain ${id}`,
    chainSubtitle: "Events that share the recorded correlation ID",
    recorded: "recorded",
  },
  tr: {
    title: "Olay Denetçisi",
    noSessionWhat: "Olay Denetçisi",
    description:
      "Simülasyonun davranışını ortak olay modeli üzerinden adım adım izleyin. Canlı akışta ve görev değerlendirmesinde aynı olaylar görünür. Olaylar arasındaki ilişkiler iki türlüdür: kayıtlı (açık başvuru, korelasyon kimliği ya da causedBy) ve çıkarılmış (aynı nesneler, komşu adımlar).",
    exportedSession: (events: number, dets: number) => `Arındırılmış sentetik oturum dışa aktarıldı (${events} olay, ${dets} tespit).`,
    exportedFiltered: (n: number, fmt: string) => `Filtrelenen ${n} olay ${fmt} biçiminde dışa aktarıldı.`,
    filteredCsv: "Filtreli CSV",
    filteredJson: "Filtreli JSON",
    exportSession: "Arındırılmış oturumu dışa aktar",
    eventType: "Olay türü",
    allTypes: "Tüm türler",
    category: "Kategori",
    allCategories: "Tüm kategoriler",
    severity: "Önem",
    allSeverities: "Tüm önem düzeyleri",
    origin: "Kaynak",
    allOrigins: "Tüm kaynaklar",
    originSim: "Simülasyon (EVT-)",
    originOp: "Operatör (OPR-)",
    objectSearch: "Nesne, korelasyon ya da olay kimliği",
    from: "Başlangıç",
    to: "Bitiş",
    uptoView: "Yalnızca görüntülenen ana kadar",
    countOf: (n: number, total: number) => `${n} / ${total} olay`,
    events: "Olaylar",
    filteredEvents: "Filtrelenen olaylar",
    eventId: "Olay kimliği",
    time: "Zaman",
    type: "Tür",
    correlation: "Korelasyon",
    objects: "Nesneler",
    noMatch: "Eşleşen olay yok",
    adjust: "Filtreleri değiştirin.",
    eventDetail: "Olay ayrıntısı",
    liveRadar: "Canlı Radar",
    noSelected: "Seçili olay yok",
    noSelectedBody: "Bir olay seçtiğinizde payload'u, başvuruları ve ilgili olaylar burada görünür. “… anına git” düğmesi simülasyon zamanını o olaya taşır.",
    chain: (id: string) => `${id} korelasyon zinciri`,
    chainSubtitle: "Kayıtlı korelasyon kimliği aynı olan olaylar",
    recorded: "kayıtlı",
  },
});

export default function EventInspectorPage() {
  const m = useMessages(M);
  const vl = useValueLabel();
  const { runner, rev } = useRunner();
  const router = useRouter();
  const viewTick = useSim((s) => s.viewTick);
  const revealed = useSim((s) => s.revealed);
  const selection = useSim((s) => s.selection);
  const select = useSim((s) => s.select);
  const objectParam = useQueryParam("object");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState<"all" | EventCategory>("all");
  const [severity, setSeverity] = useState<"all" | EventSeverity>("all");
  const [origin, setOrigin] = useState<"all" | "simulation" | "operator">("all");
  const [objectQ, setObjectQ] = useState("");
  const [fromS, setFromS] = useState(0);
  const [toS, setToS] = useState(9999);
  const [uptoView, setUptoView] = useState(false);

  useEffect(() => {
    if (objectParam) setObjectQ(objectParam);
  }, [objectParam]);

  const all = useMemo(() => (runner ? runner.eventsUpTo(uptoView ? viewTick : runner.headTick, revealed) : []), [runner, rev, revealed, uptoView, viewTick]); // eslint-disable-line react-hooks/exhaustive-deps
  const types = useMemo(() => [...new Set(all.map((e) => e.type))].sort(), [all]);
  const rows = useMemo(() => {
    const q = objectQ.trim().toUpperCase();
    return all.filter(
      (e) =>
        (type === "all" || e.type === type) &&
        (category === "all" || e.category === category) &&
        (severity === "all" || e.severity === severity) &&
        (origin === "all" || e.origin === origin) &&
        e.t >= fromS &&
        e.t <= toS &&
        (!q || eventObjects(e).some((o) => o.includes(q)) || e.correlationId.includes(q) || e.id.includes(q)),
    );
  }, [all, type, category, severity, origin, objectQ, fromS, toS]);

  if (!runner)
    return (
      <div>
        <PageHeader title={m.title} />
        <div className="p-6">
          <NoSession what={m.noSessionWhat} />
        </div>
      </div>
    );

  const selectedEvent = selection?.kind === "event" ? runner.getEvent(selection.id) : undefined;
  const chain = selectedEvent && !selectedEvent.correlationId.startsWith("SCAN") && selectedEvent.correlationId !== "OPERATOR" ? all.filter((e) => e.correlationId === selectedEvent.correlationId) : [];

  const exportSession = () => {
    const data = buildSanitizedExport(runner, { includeHidden: revealed });
    downloadText(`${runner.sessionId}-sanitized.json`, JSON.stringify(data, null, 2));
    toast("success", msg(M).exportedSession(data.events.length, data.detections.length));
  };
  const exportFiltered = (fmt: "json" | "csv") => {
    const evs = rows.map(sanitizeEvent);
    if (fmt === "json") downloadText(`${runner.sessionId}-events.json`, JSON.stringify(evs, null, 2));
    else downloadText(`${runner.sessionId}-events.csv`, toCsv(evs as unknown as Record<string, unknown>[], ["id", "tick", "t", "type", "severity", "category", "origin", "correlationId", "causedBy", "refs", "message", "payload"]), "text/csv");
    toast("success", msg(M).exportedFiltered(evs.length, fmt.toUpperCase()));
  };

  return (
    <div>
      <PageHeader
        title={m.title}
        description={m.description}
        actions={
          <>
            <Button size="sm" icon={Download} onClick={() => exportFiltered("csv")} disabled={!rows.length}>
              {m.filteredCsv}
            </Button>
            <Button size="sm" icon={FileJson} onClick={() => exportFiltered("json")} disabled={!rows.length}>
              {m.filteredJson}
            </Button>
            <Button size="sm" variant="primary" icon={Download} onClick={exportSession}>
              {m.exportSession}
            </Button>
          </>
        }
      />
      <div className="grid gap-4 p-5 xl:grid-cols-[1fr_420px]">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-end gap-3 border-b border-line pb-3">
            <Select label={m.eventType} value={type} onChange={setType} options={[{ value: "all", label: m.allTypes }, ...types.map((t) => ({ value: t, label: t }))]} />
            <Select label={m.category} value={category} onChange={setCategory} options={[{ value: "all", label: m.allCategories }, ...(["tracker", "detection", "jamming", "es", "truth", "scenario", "config", "session", "training", "operator", "fault"] as const).map((c) => ({ value: c, label: vl("category", c) }))]} />
            <Select label={m.severity} value={severity} onChange={setSeverity} options={[{ value: "all", label: m.allSeverities }, ...(["info", "notice", "warning", "error"] as const).map((c) => ({ value: c, label: vl("severity", c) }))]} />
            <Select
              label={m.origin}
              value={origin}
              onChange={setOrigin}
              options={[
                { value: "all", label: m.allOrigins },
                { value: "simulation", label: m.originSim },
                { value: "operator", label: m.originOp },
              ]}
            />
            <SearchInput label={m.objectSearch} value={objectQ} onChange={setObjectQ} placeholder="TRK-0003 / SCAN-0012 / EVT-…" className="w-48" />
            <div className="w-24">
              <NumberField label={m.from} unit="s" value={fromS} min={0} onCommit={setFromS} />
            </div>
            <div className="w-24">
              <NumberField label={m.to} unit="s" value={toS} min={0} onCommit={setToS} />
            </div>
            <Checkbox checked={uptoView} onChange={setUptoView} label={m.uptoView} />
            <span className="ml-auto text-2xs text-faint">
              {m.countOf(rows.length, all.length)}
            </span>
          </div>
          <Panel title={m.events} bodyClassName="p-0">
            <DataTable<SimEvent>
              label={m.filteredEvents}
              className="max-h-[60vh]"
              rows={rows}
              rowKey={(e) => e.id}
              selectedKey={selection?.kind === "event" ? selection.id : null}
              onSelect={(e) => select({ kind: "event", id: e.id })}
              initialSort={{ key: "t", dir: "asc" }}
              maxRows={500}
              columns={[
                { key: "id", header: m.eventId, mono: true, render: (e) => e.id, sortValue: (e) => e.id },
                { key: "t", header: m.time, unit: "T+", mono: true, render: (e) => fmtSimTime(e.t).slice(5), sortValue: (e) => e.tick * 1e6 + Number(e.id.replace(/\D/g, "")) },
                { key: "type", header: m.type, mono: true, render: (e) => e.type, sortValue: (e) => e.type },
                { key: "sev", header: m.severity, render: (e) => <SeverityBadge severity={e.severity} />, sortValue: (e) => ["info", "notice", "warning", "error"].indexOf(e.severity) },
                { key: "cat", header: m.category, render: (e) => <span className="text-muted">{vl("category", e.category)}</span>, sortValue: (e) => e.category },
                { key: "corr", header: m.correlation, mono: true, render: (e) => <span className="text-muted">{e.correlationId}</span>, sortValue: (e) => e.correlationId },
                { key: "obj", header: m.objects, mono: true, render: (e) => <span className="text-muted">{eventObjects(e).slice(0, 3).join(", ") || "—"}</span> },
              ]}
              empty={<EmptyState title={m.noMatch}>{m.adjust}</EmptyState>}
            />
          </Panel>
        </div>
        <div className="space-y-4">
          <Panel title={m.eventDetail} bodyClassName="p-0" actions={selectedEvent && eventObjects(selectedEvent).length > 0 ? <Button size="sm" icon={Radar} onClick={() => router.push("/simulate/live")}>{m.liveRadar}</Button> : undefined}>
            {selectedEvent ? (
              <EventDetail id={selectedEvent.id} />
            ) : (
              <EmptyState title={m.noSelected}>{m.noSelectedBody}</EmptyState>
            )}
          </Panel>
          {chain.length > 1 && (
            <Panel title={m.chain(selectedEvent!.correlationId)} subtitle={m.chainSubtitle} bodyClassName="p-0">
              <ol className="divide-y divide-line/60 text-xs">
                {chain.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => select({ kind: "event", id: e.id })} className={`flex w-full items-center gap-2 px-3 py-1 text-left hover:bg-hover ${e.id === selectedEvent!.id ? "bg-accent-dim" : ""}`}>
                      <span className="w-20 font-mono text-2xs text-faint">{fmtSimTime(e.t).slice(5)}</span>
                      <span className="font-mono text-2xs">{e.type}</span>
                      <Badge className="ml-auto">{m.recorded}</Badge>
                    </button>
                  </li>
                ))}
              </ol>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";
import { Download, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { DataTable } from "@/components/ui/DataTable";
import { SearchInput } from "@/components/ui/Fields";
import { SyntheticTag } from "@/components/ui/Status";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { Badge, Button, Callout, EmptyState, KV, PageHeader, Panel, cx } from "@/components/ui/primitives";
import { messages, msg, useMessages } from "@/i18n";
import { useLibraryText } from "@/i18n/content/library";
import { type ValueKind, useValueLabel } from "@/i18n/content/values";
import { LibraryExportSchema } from "@/lib/domain/schemas";
import type { EmitterProfile, TargetProfile } from "@/lib/domain/types";
import { fmtPct } from "@/lib/domain/units";
import { DEFAULT_CONFIG } from "@/lib/sim/config";
import { emitterGainDb, freeSpaceLossDb } from "@/lib/sim/engine";
import { EMITTER_PROFILES, LIBRARY_SCHEMA_VERSION, TARGET_PROFILES } from "@/lib/sim/library";
import { expectedSnrDb, probabilityOfDetection } from "@/lib/sim/model";
import { usePrefs } from "@/store/prefs";
import { toast } from "@/store/toast";
import { downloadText } from "@/lib/export";

type Tab = "targets" | "emitters";
type Entry = (TargetProfile & { kind: "target" }) | (EmitterProfile & { kind: "emitter" });

const M = messages({
  en: {
    title: "Emitter & Target Library",
    description:
      "Searchable library of synthetic, invented profiles used by scenarios. These are not real platforms or emitters, and the values are round illustrative numbers.",
    importJson: "Import JSON",
    exportLibrary: "Export library",
    exported: (t: number, e: number) => `Exported ${t} target and ${e} emitter profiles.`,
    notJson: (err: string) => `Not valid JSON: ${err}`,
    unknownEmitter: (id: string, em: string) => `targets.${id}.emitterId: unknown emitter "${em}".`,
    imported: (t: number, e: number, skipped: number) =>
      `Imported ${t} target and ${e} emitter profiles${skipped ? `; ${skipped} built-in ID(s) skipped` : ""}.`,
    entries: "Entries",
    searchLibrary: "Search library",
    searchPlaceholder: "Search ID, name…",
    targetProfiles: "Target profiles",
    emitterProfiles: "Emitter profiles",
    compare: "Compare",
    compareId: (id: string) => `Compare ${id}`,
    name: "Name",
    importedBadge: "imported",
    notInEs: "not in ES library",
    notInEsTitle: "Excluded from the ES identification library: ES can measure this emitter but reports it as unknown.",
    catRcs: "Category · RCS",
    rfMod: "RF · modulation",
    channels: (n: number) => `${n} ch.`,
    noMatch: "No entries match",
    clearSearch: "Clear the search.",
    tickHint: "Tick up to two entries of the same kind to compare them side by side.",
    entry: "Entry",
    syntheticProfile: "synthetic profile",
    selectEntry: "Select an entry",
    comparison: "Comparison",
    diffHighlighted: "Differences are highlighted",
    sameKind: "Select two entries of the same kind.",
    field: "Field",
    differs: " (differs)",
    importTitle: "Import library entries",
    cancel: "Cancel",
    validateImport: "Validate & import",
    expectedFormat: "Expected format: ",
    formatMid: ", the same as Export. Every entry is validated against its schema (see ",
    apiRef: "API & Schema Reference",
    formatEnd: "). Entries with built-in IDs are skipped. Imported entries are stored locally.",
    chooseFile: "Choose file…",
    libraryJson: "Library JSON",
    pastePlaceholder: "Paste JSON here or choose a file.",
    importRejected: "Import rejected",
    deleteTitle: (id: string) => `Delete ${id}?`,
    deleteEntry: "Delete entry",
    deleted: (id: string) => `Deleted imported entry ${id}.`,
    deleteBody: "Scenarios that reference this profile will fail validation until another profile is chosen.",
    presets: "Supported scenario presets",
    none: "none",
    deleteImported: "Delete imported entry",
    esCalloutTitle: "Not in the ES identification library",
    esCallout:
      "This emitter is deliberately left out of the ES library. ES still intercepts and measures its pulses and forms an emitter track, but identification can only report \"unknown\". Use it to practise recognising an unexpected emitter.",
    targetExamples: "Simulated characteristics with the default radar configuration (computed from the detection model)",
    range: "Range",
    meanSnr: "Mean SNR",
    pdPerLook: "Pd per look",
    emitterExamples: "Example PDW-style records (computed from the profile without noise: receiver at 25 km, main beam sweeping 0–3° off boresight)",
    offBore: "Off-bore °",
    // field labels
    fCategory: "Category",
    fMeanRcs: "Mean RCS",
    fSpeed: "Speed envelope",
    fEmitter: "Emitter",
    fPresets: "Presets",
    fSchema: "Schema",
    fRfChannels: "RF channels",
    fPriSeq: "PRI sequence",
    fPriJitter: "PRI jitter",
    fPulseWidth: "Pulse width",
    fModulation: "Modulation",
    fScanPeriod: "Scan period",
    fBeamwidth: "Beamwidth",
    fSidelobe: "Sidelobe level",
    fEsLibrary: "ES identification library",
    esIncluded: "included",
    esExcluded: "not included (measured, reported as unknown)",
  },
  tr: {
    title: "Yayıcı ve Hedef Kütüphanesi",
    description:
      "Senaryolarda kullanılan sentetik, kurgusal profillerin aranabilir kütüphanesi. Profiller gerçek platform ya da yayıcılara karşılık gelmez; değerler fikir vermek için seçilmiş yuvarlak sayılardır.",
    importJson: "JSON içe aktar",
    exportLibrary: "Kütüphaneyi dışa aktar",
    exported: (t: number, e: number) => `${t} hedef ve ${e} yayıcı profili dışa aktarıldı.`,
    notJson: (err: string) => `Geçersiz JSON: ${err}`,
    unknownEmitter: (id: string, em: string) => `targets.${id}.emitterId: tanımsız yayıcı "${em}".`,
    imported: (t: number, e: number, skipped: number) =>
      `${t} hedef ve ${e} yayıcı profili içe aktarıldı${skipped ? `; yerleşik kimlikli ${skipped} kayıt atlandı` : ""}.`,
    entries: "Kayıtlar",
    searchLibrary: "Kütüphanede ara",
    searchPlaceholder: "Kimlik ya da ad ara…",
    targetProfiles: "Hedef profilleri",
    emitterProfiles: "Yayıcı profilleri",
    compare: "Karşılaştır",
    compareId: (id: string) => `${id} kaydını karşılaştır`,
    name: "Ad",
    importedBadge: "içe aktarılmış",
    notInEs: "ED kütüphanesinde yok",
    notInEsTitle: "ED tanımlama kütüphanesine alınmamıştır: ED bu yayıcıyı ölçer ama “bilinmiyor” olarak bildirir.",
    catRcs: "Kategori · RCS",
    rfMod: "RF · modülasyon",
    channels: (n: number) => `${n} kanal`,
    noMatch: "Eşleşen kayıt yok",
    clearSearch: "Aramayı temizleyin.",
    tickHint: "Aynı türden en fazla iki kaydı işaretleyerek yan yana karşılaştırabilirsiniz.",
    entry: "Kayıt",
    syntheticProfile: "sentetik profil",
    selectEntry: "Bir kayıt seçin",
    comparison: "Karşılaştırma",
    diffHighlighted: "Farklar vurgulanmıştır",
    sameKind: "Aynı türden iki kayıt seçin.",
    field: "Alan",
    differs: " (farklı)",
    importTitle: "Kütüphane kaydı içe aktar",
    cancel: "Vazgeç",
    validateImport: "Doğrula ve içe aktar",
    expectedFormat: "Beklenen biçim: ",
    formatMid: " (dışa aktarılan dosyayla aynı). Her kayıt kendi şemasına göre doğrulanır (bkz. ",
    apiRef: "API ve Şema Referansı",
    formatEnd: "). Yerleşik kimlikli kayıtlar atlanır. İçe aktarılan kayıtlar yerel olarak saklanır.",
    chooseFile: "Dosya seç…",
    libraryJson: "Kütüphane JSON'u",
    pastePlaceholder: "JSON'u buraya yapıştırın ya da dosya seçin.",
    importRejected: "İçe aktarma reddedildi",
    deleteTitle: (id: string) => `${id} silinsin mi?`,
    deleteEntry: "Kaydı sil",
    deleted: (id: string) => `İçe aktarılan ${id} kaydı silindi.`,
    deleteBody: "Profili kullanan senaryolar, yerine başka profil seçilene kadar doğrulamadan geçmez.",
    presets: "Desteklenen senaryo ön ayarları",
    none: "yok",
    deleteImported: "İçe aktarılan kaydı sil",
    esCalloutTitle: "ED tanımlama kütüphanesinde yok",
    esCallout:
      "Yayıcı, ED kütüphanesinin dışında bilerek bırakılmıştır. ED darbelerini yine yakalar, ölçer ve yayıcı izi oluşturur; ancak tanımlama sonucu yalnızca “bilinmiyor” olabilir. Beklenmeyen bir yayıcıyı fark etme alıştırması için kullanabilirsiniz.",
    targetExamples: "Varsayılan radar yapılandırmasıyla simüle edilen özellikler (tespit modelinden hesaplanmıştır)",
    range: "Menzil",
    meanSnr: "Ortalama SNR",
    pdPerLook: "Bakış başına Pd",
    emitterExamples: "Örnek PDW benzeri kayıtlar (profilden gürültü eklenmeden hesaplanmıştır: alıcı 25 km uzakta, ana hüzme bakış ekseninden 0–3° sapmayla tarıyor)",
    offBore: "Eksen sapması °",
    fCategory: "Kategori",
    fMeanRcs: "Ortalama RCS",
    fSpeed: "Hız aralığı",
    fEmitter: "Yayıcı",
    fPresets: "Ön ayarlar",
    fSchema: "Şema",
    fRfChannels: "RF kanalları",
    fPriSeq: "PRI dizisi",
    fPriJitter: "PRI titreşimi",
    fPulseWidth: "Darbe genişliği",
    fModulation: "Modülasyon",
    fScanPeriod: "Tarama periyodu",
    fBeamwidth: "Hüzme genişliği",
    fSidelobe: "Yan lob seviyesi",
    fEsLibrary: "ED tanımlama kütüphanesi",
    esIncluded: "dahil",
    esExcluded: "dahil değil (ölçülür, “bilinmiyor” olarak bildirilir)",
  },
});

type Msgs = (typeof M)["en"];
type ValueLabel = (kind: ValueKind, value: string) => string;
type LibText = (p: { id: string; name: string; description: string }) => { name: string; description: string };

function fields(e: Entry, m: Msgs, vl: ValueLabel, txt: LibText): [string, string][] {
  if (e.kind === "target")
    return [
      ["ID", e.id],
      [m.name, txt(e).name],
      [m.fCategory, vl("targetCategory", e.category)],
      [m.fMeanRcs, `${e.rcsM2} m²`],
      [m.fSpeed, `${e.speedRangeMps[0]}–${e.speedRangeMps[1]} m/s`],
      [m.fEmitter, e.emitterId ?? m.none],
      [m.fPresets, e.presets.join(", ") || "—"],
      [m.fSchema, e.schemaVersion],
    ];
  return [
    ["ID", e.id],
    [m.name, txt(e).name],
    [m.fRfChannels, `${e.rfSetMHz.join(", ")} MHz`],
    [m.fPriSeq, `${e.priSequenceUs.join(" / ")} µs`],
    [m.fPriJitter, `${(e.priJitter * 100).toFixed(0)} %`],
    [m.fPulseWidth, `${e.pulseWidthUs} µs`],
    [m.fModulation, vl("modulation", e.modulation) + (e.modulation === "lfm" ? ` (${e.lfmBandwidthMHz} MHz)` : "")],
    ["ERP", `${e.erpDbm} dBm`],
    [m.fScanPeriod, `${e.scanPeriodS} s`],
    [m.fBeamwidth, `${e.beamwidthDeg}°`],
    [m.fSidelobe, `${e.sidelobeDb} dB`],
    [m.fEsLibrary, e.esCatalogued === false ? m.esExcluded : m.esIncluded],
    [m.fPresets, e.presets.join(", ") || "—"],
    [m.fSchema, e.schemaVersion],
  ];
}

export default function LibraryPage() {
  const m = useMessages(M);
  const vl = useValueLabel();
  const txt = useLibraryText();
  const customTargets = usePrefs((s) => s.customTargets);
  const customEmitters = usePrefs((s) => s.customEmitters);
  const upsertTarget = usePrefs((s) => s.upsertTarget);
  const upsertEmitter = usePrefs((s) => s.upsertEmitter);
  const deleteEntry = usePrefs((s) => s.deleteLibraryEntry);
  const [tab, setTab] = useState<Tab>("targets");
  const [q, setQ] = useState("");
  const [selId, setSelId] = useState<string | null>("TP-FW-A");
  const [compare, setCompare] = useState<string[]>([]);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [importIssues, setImportIssues] = useState<string[]>([]);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const entries = useMemo<Entry[]>(() => {
    const t: Entry[] = [...TARGET_PROFILES, ...customTargets].map((x) => ({ ...x, kind: "target" as const }));
    const e: Entry[] = [...EMITTER_PROFILES, ...customEmitters].map((x) => ({ ...x, kind: "emitter" as const }));
    return [...t, ...e];
  }, [customTargets, customEmitters]);
  const list = entries.filter((e) => (tab === "targets" ? e.kind === "target" : e.kind === "emitter") && (!q.trim() || `${e.id} ${e.name} ${e.description} ${txt(e).name} ${txt(e).description}`.toLocaleLowerCase().includes(q.toLocaleLowerCase())));
  const sel = entries.find((e) => e.id === selId);
  const cmp = compare.map((id) => entries.find((e) => e.id === id)).filter(Boolean) as Entry[];

  const exportLib = () => {
    const data = { format: "radar-sim-library", schemaVersion: LIBRARY_SCHEMA_VERSION, targets: [...TARGET_PROFILES, ...customTargets], emitters: [...EMITTER_PROFILES, ...customEmitters] };
    downloadText("radar-sim-library.json", JSON.stringify(data, null, 2));
    toast("success", msg(M).exported(data.targets.length, data.emitters.length));
  };

  const doImport = () => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(importText);
    } catch (e) {
      setImportIssues([msg(M).notJson((e as Error).message)]);
      return;
    }
    const res = LibraryExportSchema.safeParse(parsed);
    if (!res.success) {
      setImportIssues(res.error.issues.slice(0, 20).map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`));
      return;
    }
    const builtin = new Set([...TARGET_PROFILES, ...EMITTER_PROFILES].map((x) => x.id));
    const allEmitters = new Set([...EMITTER_PROFILES, ...customEmitters, ...res.data.emitters].map((x) => x.id));
    const issues: string[] = [];
    const newT = res.data.targets.filter((t) => !builtin.has(t.id));
    const newE = res.data.emitters.filter((t) => !builtin.has(t.id));
    for (const t of newT) if (t.emitterId && !allEmitters.has(t.emitterId)) issues.push(msg(M).unknownEmitter(t.id, t.emitterId));
    if (issues.length) {
      setImportIssues(issues);
      return;
    }
    newE.forEach((e) => upsertEmitter({ ...e, custom: true }));
    newT.forEach((t) => upsertTarget({ ...t, custom: true }));
    const skipped = res.data.targets.length + res.data.emitters.length - newT.length - newE.length;
    toast("success", msg(M).imported(newT.length, newE.length, skipped));
    setImportOpen(false);
    setImportText("");
    setImportIssues([]);
  };

  return (
    <div>
      <PageHeader
        title={m.title}
        description={m.description}
        actions={
          <>
            <Button size="sm" icon={Upload} onClick={() => setImportOpen(true)}>
              {m.importJson}
            </Button>
            <Button size="sm" icon={Download} onClick={exportLib}>
              {m.exportLibrary}
            </Button>
          </>
        }
      />
      <div className="grid gap-4 p-5 xl:grid-cols-[1fr_1fr]">
        <Panel bodyClassName="p-0" title={m.entries} actions={<SearchInput label={m.searchLibrary} value={q} onChange={setQ} placeholder={m.searchPlaceholder} className="w-44" />}>
          <div className="border-b border-line px-2">
            <Tabs<Tab>
              idPrefix="lib"
              size="sm"
              value={tab}
              onChange={setTab}
              tabs={[
                { id: "targets", label: m.targetProfiles, count: entries.filter((e) => e.kind === "target").length },
                { id: "emitters", label: m.emitterProfiles, count: entries.filter((e) => e.kind === "emitter").length },
              ]}
            />
          </div>
          <TabPanel idPrefix="lib" id={tab}>
            <DataTable<Entry>
              label={tab === "targets" ? m.targetProfiles : m.emitterProfiles}
              rows={list}
              rowKey={(e) => e.id}
              selectedKey={selId}
              secondaryKeys={new Set(compare)}
              onSelect={(e) => setSelId(e.id)}
              columns={[
                {
                  key: "cmp",
                  header: m.compare,
                  render: (e) => (
                    <input
                      type="checkbox"
                      aria-label={m.compareId(e.id)}
                      checked={compare.includes(e.id)}
                      onClick={(ev) => ev.stopPropagation()}
                      onChange={(ev) => setCompare((c) => (ev.target.checked ? [...c.filter((x) => x !== e.id), e.id].slice(-2) : c.filter((x) => x !== e.id)))}
                    />
                  ),
                },
                { key: "id", header: "ID", mono: true, render: (e) => e.id, sortValue: (e) => e.id },
                {
                  key: "name",
                  header: m.name,
                  render: (e) => (
                    <span>
                      {txt(e).name} {e.custom && <Badge tone="accent">{m.importedBadge}</Badge>}
                      {e.kind === "emitter" && e.esCatalogued === false && (
                        <Badge tone="warn" title={m.notInEsTitle}>
                          {m.notInEs}
                        </Badge>
                      )}
                    </span>
                  ),
                  sortValue: (e) => txt(e).name,
                },
                {
                  key: "key",
                  header: tab === "targets" ? m.catRcs : m.rfMod,
                  render: (e) => <span className="text-muted">{e.kind === "target" ? `${vl("targetCategory", e.category)} · ${e.rcsM2} m²` : `${e.rfSetMHz.length > 1 ? m.channels(e.rfSetMHz.length) : `${e.rfSetMHz[0]} MHz`} · ${vl("modulation", e.modulation)}`}</span>,
                },
              ]}
              empty={<EmptyState title={m.noMatch}>{m.clearSearch}</EmptyState>}
            />
          </TabPanel>
          <p className="border-t border-line px-3 py-2 text-2xs text-faint">{m.tickHint}</p>
        </Panel>

        <div className="space-y-4">
          <Panel title={sel ? txt(sel).name : m.entry} subtitle={sel ? `${sel.id} · ${sel.schemaVersion}` : undefined} actions={sel && <SyntheticTag text={m.syntheticProfile} />}>
            {sel ? <EntryDetail e={sel} onDelete={sel.custom ? () => setToDelete(sel.id) : undefined} /> : <EmptyState title={m.selectEntry} />}
          </Panel>
          {cmp.length === 2 && (
            <Panel title={m.comparison} subtitle={m.diffHighlighted} bodyClassName="p-0">
              {cmp[0].kind !== cmp[1].kind ? (
                <p className="p-3 text-xs text-warn">{m.sameKind}</p>
              ) : (
                <table className="w-full text-xs">
                  <thead className="bg-raised text-left text-muted">
                    <tr>
                      <th className="px-3 py-1 font-medium">{m.field}</th>
                      <th className="px-3 py-1 font-medium">{cmp[0].id}</th>
                      <th className="px-3 py-1 font-medium">{cmp[1].id}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fields(cmp[0], m, vl, txt).map(([k, v], i) => {
                      const v2 = fields(cmp[1], m, vl, txt)[i][1];
                      return (
                        <tr key={k} className={cx("border-t border-line/60", v !== v2 && "bg-warn-dim/40")}>
                          <td className="px-3 py-1 text-muted">{k}</td>
                          <td className="px-3 py-1 font-mono">{v}</td>
                          <td className="px-3 py-1 font-mono">
                            {v2}
                            {v !== v2 && <span className="sr-only">{m.differs}</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </Panel>
          )}
        </div>
      </div>
      <Dialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={m.importTitle}
        width={640}
        footer={
          <>
            <Button onClick={() => setImportOpen(false)}>{m.cancel}</Button>
            <Button variant="primary" onClick={doImport} disabled={!importText.trim()}>
              {m.validateImport}
            </Button>
          </>
        }
      >
        <div className="space-y-2 text-xs">
          <p>
            {m.expectedFormat}
            <code className="font-mono">{'{ "format": "radar-sim-library", "schemaVersion": "lib-syn/1.0", "targets": TargetProfile[], "emitters": EmitterProfile[] }'}</code>
            {m.formatMid}
            <Link href="/develop/api#TargetProfile" className="text-accent hover:underline">
              {m.apiRef}
            </Link>
            {m.formatEnd}
          </p>
          <div className="flex gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setImportText(await f.text());
              }}
            />
            <Button size="sm" onClick={() => fileRef.current?.click()}>
              {m.chooseFile}
            </Button>
          </div>
          <textarea aria-label={m.libraryJson} value={importText} onChange={(e) => setImportText(e.target.value)} spellCheck={false} className="h-56 w-full rounded border border-line-strong bg-bg p-2 font-mono text-2xs text-fg focus:border-accent focus:outline-none" placeholder={m.pastePlaceholder} />
          {importIssues.length > 0 && (
            <Callout tone="err" title={m.importRejected}>
              <ul className="list-disc pl-4">
                {importIssues.map((i) => (
                  <li key={i} className="font-mono text-2xs">
                    {i}
                  </li>
                ))}
              </ul>
            </Callout>
          )}
        </div>
      </Dialog>
      <ConfirmDialog
        open={!!toDelete}
        title={m.deleteTitle(String(toDelete))}
        danger
        confirmLabel={m.deleteEntry}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) deleteEntry(toDelete);
          toast("info", m.deleted(String(toDelete)));
          setToDelete(null);
          setSelId(null);
        }}
      >
        {m.deleteBody}
      </ConfirmDialog>
    </div>
  );
}

function EntryDetail({ e, onDelete }: { e: Entry; onDelete?: () => void }) {
  const m = useMessages(M);
  const vl = useValueLabel();
  const txt = useLibraryText();
  return (
    <div className="space-y-3 text-xs">
      <p className="text-muted">{txt(e).description}</p>
      {e.kind === "emitter" && e.esCatalogued === false && (
        <Callout tone="warn" title={m.esCalloutTitle}>
          {m.esCallout}
        </Callout>
      )}
      <KV items={fields(e, m, vl, txt).map(([k, v]) => ({ k, v }))} />
      <div>
        <p className="mb-1 text-2xs text-faint">{m.presets}</p>
        <div className="flex flex-wrap gap-1.5">
          {e.presets.length ? (
            e.presets.map((p) => (
              <Link key={p} href={`/learn/scenarios?focus=${p}`} className="font-mono text-accent hover:underline">
                {p}
              </Link>
            ))
          ) : (
            <span className="text-faint">{m.none}</span>
          )}
        </div>
      </div>
      {e.kind === "target" ? <TargetExamples t={e} /> : <EmitterExamples em={e} />}
      {onDelete && (
        <Button size="sm" variant="danger" icon={Trash2} onClick={onDelete}>
          {m.deleteImported}
        </Button>
      )}
    </div>
  );
}

function TargetExamples({ t }: { t: TargetProfile }) {
  const m = useMessages(M);
  const ranges = [10, 20, 30, 45, 60];
  return (
    <div>
      <p className="mb-1 text-2xs text-faint">{m.targetExamples}</p>
      <table className="w-full text-2xs">
        <thead className="text-left text-faint">
          <tr>
            <th className="py-0.5 font-medium">{m.range}</th>
            {ranges.map((r) => (
              <th key={r} className="py-0.5 text-right font-medium">
                {r} km
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="font-mono">
          <tr>
            <td className="py-0.5 font-sans text-muted">{m.meanSnr}</td>
            {ranges.map((r) => (
              <td key={r} className="py-0.5 text-right">
                {expectedSnrDb(DEFAULT_CONFIG, r * 1000, t.rcsM2).toFixed(1)} dB
              </td>
            ))}
          </tr>
          <tr>
            <td className="py-0.5 font-sans text-muted">{m.pdPerLook}</td>
            {ranges.map((r) => (
              <td key={r} className="py-0.5 text-right">
                {fmtPct(probabilityOfDetection(DEFAULT_CONFIG, r * 1000, t.rcsM2), 0)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function EmitterExamples({ em }: { em: EmitterProfile }) {
  const m = useMessages(M);
  const rangeM = 25_000;
  const rows = Array.from({ length: 6 }, (_, i) => {
    const pri = em.priSequenceUs[i % em.priSequenceUs.length];
    const rf = em.rfSetMHz[i % em.rfSetMHz.length];
    const off = i * 0.6;
    return { i, pri, rf, pa: em.erpDbm + emitterGainDb(em, off) - freeSpaceLossDb(rangeM, rf), off };
  });
  let toa = 0;
  return (
    <div>
      <p className="mb-1 text-2xs text-faint">{m.emitterExamples}</p>
      <table className="w-full text-2xs">
        <thead className="text-left text-faint">
          <tr>
            <th className="py-0.5 font-medium">#</th>
            <th className="py-0.5 text-right font-medium">TOA µs</th>
            <th className="py-0.5 text-right font-medium">RF MHz</th>
            <th className="py-0.5 text-right font-medium">PW µs</th>
            <th className="py-0.5 text-right font-medium">PA dBm</th>
            <th className="py-0.5 text-right font-medium">{m.offBore}</th>
          </tr>
        </thead>
        <tbody className="font-mono">
          {rows.map((r) => {
            const cur = toa;
            toa += r.pri;
            return (
              <tr key={r.i}>
                <td className="py-0.5">{r.i}</td>
                <td className="py-0.5 text-right">{cur.toFixed(0)}</td>
                <td className="py-0.5 text-right">{r.rf}</td>
                <td className="py-0.5 text-right">{em.pulseWidthUs}</td>
                <td className="py-0.5 text-right">{r.pa.toFixed(1)}</td>
                <td className="py-0.5 text-right">{r.off.toFixed(1)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

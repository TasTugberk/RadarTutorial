"use client";
import { Download, FolderOpen, Pencil, ShieldCheck, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { DataTable } from "@/components/ui/DataTable";
import { TextField } from "@/components/ui/Fields";
import { Badge, Button, Callout, EmptyState, IconButton, PageHeader, Panel } from "@/components/ui/primitives";
import type { SavedSession } from "@/lib/domain/types";
import { fmtSimTime, tickToTime } from "@/lib/domain/units";
import { downloadText } from "@/lib/export";
import { EMITTER_PROFILES, TARGET_PROFILES } from "@/lib/sim/library";
import { validateScenario } from "@/lib/sim/scenarioValidation";
import { SessionRunner, sessionDigest } from "@/lib/sim/session";
import { usePrefs } from "@/store/prefs";
import { getRunner, saveOnUnload, useSim } from "@/store/sim";
import { toast } from "@/store/toast";
import { fmtDateTime, messages, useLocale, useMessages } from "@/i18n";
import { scenarioName } from "@/i18n/content/scenarios";

const M = messages({
  en: {
    title: "Saved Sessions",
    description: "Saved sessions keep the scenario definition, seed, operator parameter changes, operator events and anomaly flags. Opening one regenerates all detections, tracks and events deterministically; Verify checks the rebuilt data against the stored digest.",
    reproduced: (id: string, d: string) => `Reproduced ${id} identically (digest ${d}).`,
    mismatch: (saved: string, d: string) => `Digest mismatch: saved ${saved}, rebuilt ${d}.`,
    rebuiltNoDigest: (id: string, d: string) => `Rebuilt ${id} (digest ${d}); no stored digest to compare.`,
    rebuildFailed: (id: string, err: string) => `Could not rebuild ${id}: ${err}`,
    notSaved: "File is not a saved-session record (missing id, seed, scenarioSnapshot, paramChanges…).",
    snapshotInvalid: (where: string, message: string) => `Scenario snapshot invalid: ${where}: ${message}`,
    imported: (id: string) => `Imported saved session ${id}.`,
    importFailed: (err: string) => `Import failed: ${err}`,
    import: "Import",
    autosave: "Autosave",
    autosaved: (at: string, name: string, t: string) => `Last session autosaved ${at}: ${name}, recorded to ${t}.`,
    resume: "Resume",
    fromAutosave: (name: string) => `${name} (from autosave)`,
    autosaveCopied: "Autosave copied to Saved Sessions.",
    keep: "Keep as saved session",
    savedSessions: (n: number) => `Saved sessions (${n})`,
    tableLabel: "Saved sessions",
    colName: "Name",
    colScenario: "Scenario",
    colSeed: "Seed",
    colRecorded: "Recorded",
    colParams: "Param changes",
    colStatus: "Status",
    completed: "completed",
    partial: "partial",
    colSaved: "Saved",
    colRepro: "Reproduction",
    rebuiltIn: (ms: string) => `Rebuilt in ${ms} ms`,
    identical: (d: string) => `identical · ${d}`,
    mismatchBadge: (d: string) => `mismatch · ${d}`,
    noDigest: "no digest",
    colActions: "Actions",
    open: (name: string) => `Open ${name}`,
    verify: "Verify deterministic reproduction",
    edit: "Rename / edit notes",
    export: "Export saved record",
    delete: "Delete",
    empty: "No saved sessions",
    emptyBody: "Use Save in the top bar while a session is loaded.",
    editTitle: "Edit saved session",
    cancel: "Cancel",
    save: "Save",
    updated: "Saved session updated.",
    name: "Name",
    nameRequired: "A name is required.",
    notes: "Notes",
    deleteTitle: (name: string) => `Delete “${name}”?`,
    deleted: "Saved session deleted.",
    deleteBody: "The saved record is removed from this browser. This cannot be undone. Export it first if you may need it.",
    replaceTitle: "Replace the current session?",
    openSaved: "Open saved session",
    replaceBody: "The current session has recorded data and will be autosaved as the last session before the saved one is opened.",
  },
  tr: {
    title: "Kayıtlı Oturumlar",
    description: "Kayıtlı oturumda senaryo tanımı, tohum, operatörün yaptığı parametre değişiklikleri, operatör olayları ve anomali işaretleri saklanır. Oturumu açtığınızda tüm tespitler, izler ve olaylar deterministik olarak yeniden üretilir. Doğrulama düğmesi, yeniden üretilen veriyi saklanan özet değeriyle karşılaştırır.",
    reproduced: (id: string, d: string) => `${id} birebir yeniden üretildi (özet: ${d}).`,
    mismatch: (saved: string, d: string) => `Özet değeri tutmuyor: kayıtlı ${saved}, yeniden üretilen ${d}.`,
    rebuiltNoDigest: (id: string, d: string) => `${id} yeniden üretildi (özet: ${d}). Karşılaştırılacak kayıtlı özet değeri yok.`,
    rebuildFailed: (id: string, err: string) => `Yeniden üretme başarısız (${id}): ${err}`,
    notSaved: "Dosya, kayıtlı oturum biçiminde değil (id, seed, scenarioSnapshot, paramChanges… alanları eksik).",
    snapshotInvalid: (where: string, message: string) => `Kayıttaki senaryo tanımı geçersiz: ${where}: ${message}`,
    imported: (id: string) => `Kayıtlı oturum içe aktarıldı: ${id}.`,
    importFailed: (err: string) => `İçe aktarma başarısız: ${err}`,
    import: "İçe aktar",
    autosave: "Otomatik kayıt",
    autosaved: (at: string, name: string, t: string) => `Son oturum otomatik olarak kaydedildi (${at}): ${name}, kayıt sonu ${t}.`,
    resume: "Devam et",
    fromAutosave: (name: string) => `${name} (otomatik kayıttan)`,
    autosaveCopied: "Otomatik kayıt, Kayıtlı Oturumlar'a kopyalandı.",
    keep: "Kayıtlı oturum olarak sakla",
    savedSessions: (n: number) => `Kayıtlı oturumlar (${n})`,
    tableLabel: "Kayıtlı oturumlar",
    colName: "Ad",
    colScenario: "Senaryo",
    colSeed: "Tohum",
    colRecorded: "Kayıt süresi",
    colParams: "Param. değişikliği",
    colStatus: "Durum",
    completed: "tamamlandı",
    partial: "yarım",
    colSaved: "Kayıt zamanı",
    colRepro: "Yeniden üretim",
    rebuiltIn: (ms: string) => `Yeniden üretim süresi: ${ms} ms`,
    identical: (d: string) => `birebir · ${d}`,
    mismatchBadge: (d: string) => `tutmuyor · ${d}`,
    noDigest: "özet yok",
    colActions: "İşlemler",
    open: (name: string) => `Aç: ${name}`,
    verify: "Deterministik yeniden üretimi doğrula",
    edit: "Adı ve notları düzenle",
    export: "Kaydı dışa aktar",
    delete: "Sil",
    empty: "Kayıtlı oturum yok",
    emptyBody: "Bir oturum yüklüyken üst çubuktaki Kaydet düğmesini kullanın.",
    editTitle: "Kayıtlı oturumu düzenle",
    cancel: "Vazgeç",
    save: "Kaydet",
    updated: "Kayıtlı oturum güncellendi.",
    name: "Ad",
    nameRequired: "Ad girmelisiniz.",
    notes: "Notlar",
    deleteTitle: (name: string) => `“${name}” silinsin mi?`,
    deleted: "Kayıtlı oturum silindi.",
    deleteBody: "Kayıt bu tarayıcıdan kaldırılır ve geri alınamaz. İleride gerekebilecekse önce dışa aktarın.",
    replaceTitle: "Geçerli oturum kapatılıp bu oturum açılsın mı?",
    openSaved: "Kayıtlı oturumu aç",
    replaceBody: "Geçerli oturumda kaydedilmiş veri var. Kayıtlı oturum açılmadan önce bu oturum, son oturum olarak otomatik kaydedilir.",
  },
});

function isSavedSession(v: unknown): v is SavedSession {
  const s = v as SavedSession;
  return !!s && typeof s === "object" && typeof s.id === "string" && typeof s.name === "string" && typeof s.seed === "number" && Array.isArray(s.paramChanges) && Array.isArray(s.operatorEvents) && !!s.scenarioSnapshot && typeof s.headTick === "number";
}

export default function SavedSessionsPage() {
  const sessions = usePrefs((s) => s.savedSessions);
  const last = usePrefs((s) => s.lastSession);
  const save = usePrefs((s) => s.saveSession);
  const del = usePrefs((s) => s.deleteSession);
  const rename = usePrefs((s) => s.renameSession);
  const customTargets = usePrefs((s) => s.customTargets);
  const customEmitters = usePrefs((s) => s.customEmitters);
  const loadSaved = useSim((s) => s.loadSaved);
  const router = useRouter();
  const [edit, setEdit] = useState<SavedSession | null>(null);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [toDelete, setToDelete] = useState<SavedSession | null>(null);
  const [toOpen, setToOpen] = useState<SavedSession | null>(null);
  const [verify, setVerify] = useState<Record<string, { ok: boolean; digest: string; ms: number }>>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const m = useMessages(M);
  const locale = useLocale();
  const scnName = (s: SavedSession) => scenarioName(s.scenarioId, s.scenarioSnapshot.name, locale);
  const libs = { targets: [...TARGET_PROFILES, ...customTargets], emitters: [...EMITTER_PROFILES, ...customEmitters] };

  const open = (s: SavedSession) => {
    saveOnUnload();
    loadSaved(s);
    router.push("/simulate/live");
  };
  const requestOpen = (s: SavedSession) => {
    const r = getRunner();
    if (r && r.headTick > 0 && !r.completed && r.sessionId !== s.id) setToOpen(s);
    else open(s);
  };
  const runVerify = (s: SavedSession) => {
    const t0 = performance.now();
    try {
      const r = SessionRunner.fromSaved(s, libs);
      const d = sessionDigest(r);
      setVerify((v) => ({ ...v, [s.id]: { ok: !s.digest || d === s.digest, digest: d, ms: performance.now() - t0 } }));
      toast(s.digest && d !== s.digest ? "error" : "success", s.digest ? (d === s.digest ? m.reproduced(s.id, d) : m.mismatch(s.digest, d)) : m.rebuiltNoDigest(s.id, d));
    } catch (e) {
      toast("error", m.rebuildFailed(s.id, (e as Error).message));
    }
  };

  const rows = [...sessions];

  return (
    <div>
      <PageHeader
        title={m.title}
        description={m.description}
        actions={
          <>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                try {
                  const v = JSON.parse(await f.text());
                  if (!isSavedSession(v)) throw new Error(m.notSaved);
                  const errs = validateScenario(v.scenarioSnapshot, libs.targets).filter((i) => i.severity === "error");
                  if (errs.length) throw new Error(m.snapshotInvalid(errs[0].where, errs[0].message));
                  save(v);
                  toast("success", m.imported(v.id));
                } catch (err) {
                  toast("error", m.importFailed((err as Error).message));
                }
              }}
            />
            <Button size="sm" icon={Upload} onClick={() => fileRef.current?.click()}>
              {m.import}
            </Button>
          </>
        }
      />
      <div className="space-y-4 p-5">
        {last && (
          <Callout tone="neutral" title={m.autosave}>
            {m.autosaved(fmtDateTime(last.savedAt), scnName(last), fmtSimTime(tickToTime(last.headTick)))}{" "}
            <button type="button" className="text-accent hover:underline" onClick={() => requestOpen(last)}>
              {m.resume}
            </button>{" "}
            ·{" "}
            <button type="button" className="text-accent hover:underline" onClick={() => { save({ ...last, name: m.fromAutosave(scnName(last)) }); toast("success", m.autosaveCopied); }}>
              {m.keep}
            </button>
          </Callout>
        )}
        <Panel title={m.savedSessions(rows.length)} bodyClassName="p-0">
          <DataTable<SavedSession>
            label={m.tableLabel}
            rows={rows}
            rowKey={(s) => s.id}
            columns={[
              { key: "name", header: m.colName, render: (s) => <span><span className="font-medium">{s.name}</span>{s.notes && <span className="block max-w-80 truncate text-2xs text-faint">{s.notes}</span>}</span>, sortValue: (s) => s.name },
              { key: "scn", header: m.colScenario, render: (s) => <span><span className="font-mono text-faint">{s.scenarioId}</span> {scnName(s)}</span>, sortValue: (s) => s.scenarioId },
              { key: "seed", header: m.colSeed, mono: true, align: "right", render: (s) => s.seed },
              { key: "head", header: m.colRecorded, unit: "T+", mono: true, align: "right", render: (s) => fmtSimTime(tickToTime(s.headTick)).slice(3), sortValue: (s) => s.headTick },
              { key: "pc", header: m.colParams, align: "right", mono: true, render: (s) => s.paramChanges.length },
              { key: "st", header: m.colStatus, render: (s) => <Badge tone={s.summary.completed ? "accent" : "neutral"}>{s.summary.completed ? m.completed : m.partial}</Badge> },
              { key: "at", header: m.colSaved, render: (s) => <span className="text-muted">{fmtDateTime(s.savedAt)}</span>, sortValue: (s) => s.savedAt },
              {
                key: "verify",
                header: m.colRepro,
                render: (s) => {
                  const v = verify[s.id];
                  return v ? <Badge tone={v.ok ? "ok" : "err"} title={m.rebuiltIn(v.ms.toFixed(0))}>{v.ok ? m.identical(v.digest) : m.mismatchBadge(v.digest)}</Badge> : <span className="font-mono text-2xs text-faint">{s.digest ?? m.noDigest}</span>;
                },
              },
              {
                key: "act",
                header: m.colActions,
                render: (s) => (
                  <span className="flex gap-0.5">
                    <IconButton size="sm" icon={FolderOpen} label={m.open(s.name)} onClick={() => requestOpen(s)} />
                    <IconButton size="sm" icon={ShieldCheck} label={m.verify} onClick={() => runVerify(s)} />
                    <IconButton size="sm" icon={Pencil} label={m.edit} onClick={() => { setEdit(s); setName(s.name); setNotes(s.notes); }} />
                    <IconButton size="sm" icon={Download} label={m.export} onClick={() => downloadText(`${s.id}.json`, JSON.stringify(s, null, 2))} />
                    <IconButton size="sm" icon={Trash2} label={m.delete} onClick={() => setToDelete(s)} />
                  </span>
                ),
              },
            ]}
            empty={<EmptyState icon={FolderOpen} title={m.empty}>{m.emptyBody}</EmptyState>}
          />
        </Panel>
      </div>
      <Dialog
        open={!!edit}
        onClose={() => setEdit(null)}
        title={m.editTitle}
        footer={
          <>
            <Button onClick={() => setEdit(null)}>{m.cancel}</Button>
            <Button variant="primary" disabled={!name.trim()} onClick={() => { if (edit) rename(edit.id, name.trim(), notes); setEdit(null); toast("success", m.updated); }}>
              {m.save}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <TextField label={m.name} value={name} onChange={setName} error={name.trim() ? null : m.nameRequired} />
          <TextField label={m.notes} value={notes} onChange={setNotes} multiline />
        </div>
      </Dialog>
      <ConfirmDialog open={!!toDelete} title={m.deleteTitle(toDelete?.name ?? "")} danger confirmLabel={m.delete} onCancel={() => setToDelete(null)} onConfirm={() => { if (toDelete) del(toDelete.id); toast("info", m.deleted); setToDelete(null); }}>
        {m.deleteBody}
      </ConfirmDialog>
      <ConfirmDialog open={!!toOpen} title={m.replaceTitle} confirmLabel={m.openSaved} onCancel={() => setToOpen(null)} onConfirm={() => { if (toOpen) open(toOpen); setToOpen(null); }}>
        {m.replaceBody}
      </ConfirmDialog>
    </div>
  );
}

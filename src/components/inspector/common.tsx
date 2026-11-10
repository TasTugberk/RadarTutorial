"use client";
import { Copy, Flag } from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/Fields";
import { Button, cx } from "@/components/ui/primitives";
import { messages, msg, useMessages } from "@/i18n";
import type { Id, SelectionKind } from "@/lib/domain/types";
import { useScenarioFeatures } from "@/store/hooks";
import { useSim } from "@/store/sim";
import { toast } from "@/store/toast";

const M = messages({
  en: {
    select: (id: string) => `Select ${id}`,
    copyJson: "Copy JSON",
    copied: "JSON copied to clipboard.",
    noClipboard: "Clipboard is unavailable in this browser context.",
    flagTitle: "Record a suspected anomaly at the current simulation time",
    flagButton: "Flag anomaly",
    dialogTitle: "Flag suspected anomaly",
    cancel: "Cancel",
    flag: "Flag",
    introPlain: "The flag records the current simulation time as an operator event (ANOMALY_FLAGGED). In scenarios with an injected fault, the debrief compares your flags with the actual fault.",
    introObjBefore: "The flag records the current simulation time and object ",
    introObjAfter: " as an operator event (ANOMALY_FLAGGED). In scenarios with an injected fault, the debrief compares your flags with the actual fault.",
    noteLabel: "What looks inconsistent?",
    notePlaceholder: "e.g. track jumps ~1.3 km sideways while innovations spike",
  },
  tr: {
    select: (id: string) => `${id} nesnesini seç`,
    copyJson: "JSON'u kopyala",
    copied: "JSON panoya kopyalandı.",
    noClipboard: "Pano bu tarayıcı ortamında kullanılamıyor.",
    flagTitle: "Şüpheli anomaliyi geçerli simülasyon zamanıyla kaydet",
    flagButton: "Anomali işaretle",
    dialogTitle: "Şüpheli anomali işaretle",
    cancel: "Vazgeç",
    flag: "İşaretle",
    introPlain: "İşaretlediğinizde geçerli simülasyon zamanı, ANOMALY_FLAGGED türünde bir operatör olayı olarak kaydedilir. Hata enjekte edilen senaryolarda görev değerlendirmesi, işaretlerinizi gerçek hatayla karşılaştırır.",
    introObjBefore: "İşaretlediğinizde geçerli simülasyon zamanı ve ",
    introObjAfter: " nesnesi, ANOMALY_FLAGGED türünde bir operatör olayı olarak kaydedilir. Hata enjekte edilen senaryolarda görev değerlendirmesi, işaretlerinizi gerçek hatayla karşılaştırır.",
    noteLabel: "Ne tutarsız görünüyor?",
    notePlaceholder: "ör. yenilik değerleri sıçrarken iz yana doğru ~1,3 km atlıyor",
  },
});

export function kindOf(id: Id): SelectionKind | null {
  if (id.startsWith("TRK-")) return "track";
  if (id.startsWith("DET-")) return "detection";
  if (id.startsWith("EVT-") || id.startsWith("OPR-")) return "event";
  if (id.startsWith("TGT-")) return "target";
  if (id.startsWith("PDW-")) return "record";
  if (id.startsWith("EMT-")) return "emitter";
  return null;
}

/** Clickable object ID that selects the object in every linked view. */
export function ObjLink({ id, className }: { id: Id; className?: string }) {
  const m = useMessages(M);
  const select = useSim((s) => s.select);
  const kind = kindOf(id);
  if (!kind) return <span className={cx("font-mono", className)}>{id}</span>;
  return (
    <button type="button" onClick={() => select({ kind, id })} className={cx("font-mono text-accent hover:underline", className)} title={m.select(id)}>
      {id}
    </button>
  );
}

export function JsonView({ value, maxHeight = 260 }: { value: unknown; maxHeight?: number }) {
  const m = useMessages(M);
  const text = JSON.stringify(value, null, 2);
  return (
    <div className="relative">
      <pre tabIndex={0} className="overflow-auto rounded border border-line bg-bg p-2 font-mono text-2xs leading-4 text-fg/90" style={{ maxHeight }}>
        {text}
      </pre>
      <button
        type="button"
        aria-label={m.copyJson}
        title={m.copyJson}
        onClick={() =>
          navigator.clipboard
            ?.writeText(text)
            .then(() => toast("success", msg(M).copied))
            .catch(() => toast("error", msg(M).noClipboard))
        }
        className="absolute top-1.5 right-1.5 rounded border border-line bg-raised p-1 text-faint hover:text-fg"
      >
        <Copy size={12} />
      </button>
    </div>
  );
}

export function FlagAnomalyButton({ objectId }: { objectId: Id | null }) {
  const m = useMessages(M);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const flag = useSim((s) => s.flagAnomaly);
  const { faults } = useScenarioFeatures();
  return (
    <>
      <Button size="sm" variant={faults ? "secondary" : "ghost"} icon={Flag} onClick={() => setOpen(true)} title={m.flagTitle}>
        {m.flagButton}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={m.dialogTitle}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>{m.cancel}</Button>
            <Button
              variant="primary"
              onClick={() => {
                flag(objectId, note.trim());
                setOpen(false);
                setNote("");
              }}
            >
              {m.flag}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs">
            {objectId ? (
              <>
                {m.introObjBefore}
                <span className="font-mono text-fg">{objectId}</span>
                {m.introObjAfter}
              </>
            ) : (
              m.introPlain
            )}
          </p>
          <TextField label={m.noteLabel} value={note} onChange={setNote} multiline placeholder={m.notePlaceholder} />
        </div>
      </Dialog>
    </>
  );
}

export function Explain({ children }: { children: React.ReactNode }) {
  return <div className="border-y border-line py-2 text-sm leading-relaxed text-fg/85">{children}</div>;
}

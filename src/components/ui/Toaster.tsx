"use client";
import { AlertOctagon, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { messages, useMessages } from "@/i18n";
import { useToast } from "@/store/toast";
import { cx } from "./primitives";

const ICON = { info: Info, success: CheckCircle2, warning: AlertTriangle, error: AlertOctagon };
const TONE = {
  info: "border-line-strong text-fg",
  success: "border-ok/50 text-fg",
  warning: "border-warn/50 text-fg",
  error: "border-err/60 text-fg",
};
const ICON_TONE = { info: "text-accent", success: "text-ok", warning: "text-warn", error: "text-err" };

const M = messages({
  en: { dismiss: "Dismiss notification" },
  tr: { dismiss: "Bildirimi kapat" },
});

export function Toaster() {
  const toasts = useToast((s) => s.toasts);
  const dismiss = useToast((s) => s.dismiss);
  const m = useMessages(M);
  return (
    <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
      {toasts.map((t) => {
        const Icon = ICON[t.kind];
        return (
          <div key={t.id} role={t.kind === "error" ? "alert" : "status"} className={cx("pointer-events-auto flex items-start gap-2 rounded border bg-overlay px-3 py-2 text-xs shadow-lg", TONE[t.kind])}>
            <Icon size={15} className={cx("mt-px shrink-0", ICON_TONE[t.kind])} aria-hidden />
            <p className="flex-1">{t.text}</p>
            <button type="button" aria-label={m.dismiss} onClick={() => dismiss(t.id)} className="text-faint hover:text-fg">
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { messages, msg, useLocale, useMessages } from "@/i18n";
import { localizeIssue } from "@/i18n/content/config";
import { scenarioName } from "@/i18n/content/scenarios";
import type { Scenario } from "@/lib/domain/types";
import { validateConfig } from "@/lib/sim/config";
import { getRunner, saveOnUnload, useSim } from "@/store/sim";
import { toast } from "@/store/toast";

const M = messages({
  en: {
    invalid: (id: string, err: string) => `Scenario ${id} has invalid configuration: ${err}`,
    title: "Replace the current session?",
    confirm: "Start new session",
    body: (name: string) => `The current session (${name}) has recorded data and is not complete. It will be autosaved as “last session”. Use Save in the top bar first if you want to keep it in Saved Sessions.`,
  },
  tr: {
    invalid: (id: string, err: string) => `Senaryo yapılandırması geçersiz (${id}): ${err}`,
    title: "Geçerli oturum kapatılıp yeni oturum başlatılsın mı?",
    confirm: "Yeni oturum başlat",
    body: (name: string) => `Geçerli oturumda (${name}) kaydedilmiş veri var ve oturum henüz tamamlanmadı. Bu oturum “son oturum” olarak otomatik kaydedilecek. Kayıtlı Oturumlar'da saklamak istiyorsanız önce üst çubuktaki Kaydet düğmesini kullanın.`,
  },
});

/**
 * Start a scenario, asking for confirmation if it would replace a session with recorded data.
 * Returns the trigger function and the dialog element to render.
 */
export function useStartScenario() {
  const router = useRouter();
  const loadScenario = useSim((s) => s.loadScenario);
  const [pending, setPending] = useState<Scenario | null>(null);
  const m = useMessages(M);
  const locale = useLocale();

  const doStart = (s: Scenario) => {
    const errors = validateConfig(s.config).filter((i) => i.severity === "error");
    if (errors.length) {
      toast("error", msg(M).invalid(s.id, localizeIssue(errors[0]).message));
      return;
    }
    saveOnUnload();
    loadScenario(s);
    router.push("/simulate/live");
  };

  const start = (s: Scenario) => {
    const r = getRunner();
    if (r && r.headTick > 0 && !r.completed) setPending(s);
    else doStart(s);
  };

  const dialog = (
    <ConfirmDialog
      open={!!pending}
      title={m.title}
      confirmLabel={m.confirm}
      onCancel={() => setPending(null)}
      onConfirm={() => {
        if (pending) doStart(pending);
        setPending(null);
      }}
    >
      {m.body(scenarioName(getRunner()?.scenario.id ?? "", getRunner()?.scenario.name ?? "", locale))}
    </ConfirmDialog>
  );
  return { start, dialog };
}

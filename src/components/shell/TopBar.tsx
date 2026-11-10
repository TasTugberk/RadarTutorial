"use client";
import { Copy, Moon, RotateCcw, Save, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/Fields";
import { Button, IconButton } from "@/components/ui/primitives";
import { fmtSimTime, tickToTime } from "@/lib/domain/units";
import { useRunner, useTheme } from "@/store/hooks";
import { usePrefs } from "@/store/prefs";
import { useSim } from "@/store/sim";
import { toast } from "@/store/toast";
import { LOCALES, fmtDateTime, messages, setLocale, useLocale, useMessages } from "@/i18n";
import { useLocalizedScenario } from "@/i18n/content/scenarios";
import { GlobalSearch } from "./GlobalSearch";

const M = messages({
  en: {
    replayTitle: "Viewing recorded data before the live head",
    liveTitle: "Viewing the live head of the simulation",
    sessionTitle: "Session ID and seed (reproducibility)",
    seed: "seed",
    timeTitle: "Simulation time (T+ since scenario start) / scenario duration",
    noSession: "No active session —",
    choose: "choose a scenario",
    reset: "Reset scenario",
    copy: "Copy session ID and seed",
    copied: "Session ID and seed copied.",
    noClipboard: "Clipboard is unavailable in this browser context.",
    save: "Save",
    saveSession: "Save session",
    cancel: "Cancel",
    saveExplain: "The saved record keeps the scenario definition, seed, operator parameter changes, operator events and anomaly flags. Detections, tracks and events are regenerated deterministically when the session is reopened.",
    name: "Name",
    nameRequired: "A name is required.",
    notes: "Notes",
    notesPlaceholder: "What were you investigating?",
    resetTitle: "Reset scenario?",
    resetConfirm: "Reset",
    resetBody: (ticks: number) =>
      `All generated data for this session (${ticks} ticks), the selection, and objective progress for this run will be cleared. The scenario restarts from T+0 with the same seed. Save the session first if you want to keep it.`,
    language: "Language",
    toLight: "Switch to the light theme",
    toDark: "Switch to the dark theme",
  },
  tr: {
    replayTitle: "Canlı uçtan önceki kayıtlı veriyi görüntülüyorsunuz",
    liveTitle: "Simülasyonun canlı ucunu görüntülüyorsunuz",
    sessionTitle: "Oturum kimliği ve tohum (yeniden üretilebilirlik için)",
    seed: "tohum",
    timeTitle: "Simülasyon zamanı (senaryo başlangıcından itibaren T+) / senaryo süresi",
    noSession: "Etkin oturum yok —",
    choose: "senaryo seçin",
    reset: "Senaryoyu sıfırla",
    copy: "Oturum kimliğini ve tohumu kopyala",
    copied: "Oturum kimliği ve tohum kopyalandı.",
    noClipboard: "Bu tarayıcı ortamında panoya erişilemiyor.",
    save: "Kaydet",
    saveSession: "Oturumu kaydet",
    cancel: "Vazgeç",
    saveExplain: "Kayıtta senaryo tanımı, tohum, operatörün yaptığı parametre değişiklikleri, operatör olayları ve anomali işaretleri saklanır. Oturumu yeniden açtığınızda tespitler, izler ve olaylar deterministik olarak yeniden üretilir.",
    name: "Ad",
    nameRequired: "Ad girmelisiniz.",
    notes: "Notlar",
    notesPlaceholder: "Neyi inceliyordunuz?",
    resetTitle: "Senaryo sıfırlansın mı?",
    resetConfirm: "Sıfırla",
    resetBody: (ticks: number) =>
      `Bu oturumda üretilen tüm veriler (${ticks} adım), seçim ve bu koşumdaki görev ilerlemesi silinir. Senaryo aynı tohumla T+0'dan yeniden başlar. Oturumu saklamak istiyorsanız önce kaydedin.`,
    language: "Dil",
    toLight: "Açık temaya geç",
    toDark: "Koyu temaya geç",
  },
});

const STATUS = {
  en: { completed: "Completed", running: "Running", paused: "Paused", ready: "Ready", replay: "Replay" },
  tr: { completed: "Tamamlandı", running: "Çalışıyor", paused: "Duraklatıldı", ready: "Hazır", replay: "Yeniden oynatma" },
} as const;

function ThemeSwitch() {
  const theme = useTheme();
  const update = usePrefs((p) => p.updateSettings);
  const m = useMessages(M);
  const next = theme === "dark" ? "light" : "dark";
  return <IconButton icon={theme === "dark" ? Sun : Moon} label={theme === "dark" ? m.toLight : m.toDark} onClick={() => update({ theme: next })} />;
}

function LanguageSwitch() {
  const locale = useLocale();
  const m = useMessages(M);
  return (
    <div role="group" aria-label={m.language} className="flex shrink-0 items-center gap-0.5 font-cond text-sm">
      {LOCALES.map((l) => (
        <button
          key={l.value}
          type="button"
          lang={l.value}
          aria-pressed={locale === l.value}
          title={l.label}
          onClick={() => setLocale(l.value)}
          className={locale === l.value ? "px-1 font-semibold text-accent-strong underline decoration-2 underline-offset-4" : "px-1 text-muted hover:text-fg"}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}

export function useSessionStatus() {
  const { runner } = useRunner();
  const viewTick = useSim((s) => s.viewTick);
  const playing = useSim((s) => s.playing);
  if (!runner) return null;
  const replay = viewTick < runner.headTick;
  const status = replay ? "replay" : runner.completed ? "completed" : playing ? "running" : runner.headTick === 0 ? "ready" : "paused";
  return { runner, viewTick, playing, replay, status } as const;
}

/** Session status as plain ink in its state colour; replay is a state of its own. */
export function StatusText() {
  const s = useSessionStatus();
  const m = useMessages(M);
  const locale = useLocale();
  if (!s) return null;
  const tone = s.status === "running" ? "text-ok" : s.status === "completed" ? "text-accent-strong" : s.status === "paused" || s.status === "replay" ? "text-warn" : "text-muted";
  return (
    <span title={s.replay ? m.replayTitle : m.liveTitle} className={`inline-flex items-center gap-1 font-semibold ${tone}`}>
      <span aria-hidden className={s.status === "running" ? "inline-block h-1.5 w-1.5 rounded-full bg-current" : "inline-block h-1.5 w-1.5 rounded-full border border-current"} />
      {STATUS[locale][s.status]}
    </span>
  );
}

export function TopBar() {
  const s = useSessionStatus();
  const onLive = usePathname() === "/simulate/live";
  const [saveOpen, setSaveOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const confirmReset = usePrefs((p) => p.settings.confirmReset);
  const saveCurrent = useSim((st) => st.saveCurrent);
  const reset = useSim((st) => st.reset);
  const m = useMessages(M);
  const scenario = useLocalizedScenario(s?.runner.scenario ?? null);

  const openSave = () => {
    if (!s) return;
    setName(`${scenario?.name ?? s.runner.scenario.name} — ${fmtDateTime(Date.now())}`);
    setNotes("");
    setSaveOpen(true);
  };

  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-line bg-surface px-4">
      {/* The scenario title gives way first; status and controls keep their size. */}
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {s ? (
          <>
            <div className="min-w-0">
              <p className="truncate text-[17px] leading-tight font-semibold text-fg" title={scenario?.purpose}>
                {scenario?.name}
              </p>
              <p className="flex min-w-0 items-center gap-1.5 truncate font-cond text-xs text-muted" title={`${m.sessionTitle}: ${s.runner.sessionId}`}>
                <span>{s.runner.scenario.id}</span>
                {/* Below sm the seed yields so the status is never the part that is cut. */}
                <span aria-hidden className="hidden sm:inline">
                  ·
                </span>
                <span className="hidden sm:inline">
                  {m.seed} {s.runner.seed}
                </span>
                <span aria-hidden>·</span>
                <span className="shrink-0">
                  <StatusText />
                </span>
                {/* On Live Radar the playback bar carries the clock; elsewhere the header does. */}
                {!onLive && (
                  <>
                    <span aria-hidden>·</span>
                    <span className="text-fg tabular" title={m.timeTitle}>
                      {fmtSimTime(tickToTime(s.viewTick))}
                    </span>
                  </>
                )}
              </p>
            </div>
          </>
        ) : (
          <p className="text-xs text-muted">
            {m.noSession}{" "}
            <Link className="text-accent hover:underline" href="/learn/scenarios">
              {m.choose}
            </Link>
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center justify-end gap-2">
        <div className="hidden md:block md:w-48 lg:w-56 xl:w-72">
          <GlobalSearch />
        </div>
        <LanguageSwitch />
        <ThemeSwitch />
        {s && (
          <>
            <IconButton
              icon={RotateCcw}
              label={m.reset}
              onClick={() => (confirmReset && s.runner.headTick > 0 ? setResetOpen(true) : reset())}
            />
            <IconButton
              className="hidden sm:inline-flex"
              icon={Copy}
              label={m.copy}
              onClick={() => {
                navigator.clipboard
                  ?.writeText(`${s.runner.sessionId} scenario=${s.runner.scenario.id} seed=${s.runner.seed}`)
                  .then(() => toast("success", m.copied))
                  .catch(() => toast("error", m.noClipboard));
              }}
            />
            <Button size="sm" variant="ghost" icon={Save} onClick={openSave} aria-label={m.saveSession}>
              <span className="hidden sm:inline">{m.save}</span>
            </Button>
          </>
        )}
      </div>
      <Dialog
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title={m.saveSession}
        footer={
          <>
            <Button onClick={() => setSaveOpen(false)}>{m.cancel}</Button>
            <Button
              variant="primary"
              disabled={!name.trim()}
              onClick={() => {
                saveCurrent(name.trim(), notes);
                setSaveOpen(false);
              }}
            >
              {m.save}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-xs">
            {m.saveExplain}
          </p>
          <TextField label={m.name} value={name} onChange={setName} error={name.trim() ? null : m.nameRequired} />
          <TextField label={m.notes} value={notes} onChange={setNotes} multiline placeholder={m.notesPlaceholder} />
        </div>
      </Dialog>
      <ConfirmDialog
        open={resetOpen}
        title={m.resetTitle}
        confirmLabel={m.resetConfirm}
        danger
        onCancel={() => setResetOpen(false)}
        onConfirm={() => {
          reset();
          setResetOpen(false);
        }}
      >
        {m.resetBody(s?.runner.headTick ?? 0)}
      </ConfirmDialog>
    </header>
  );
}

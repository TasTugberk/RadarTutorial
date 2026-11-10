"use client";
import { Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { NumberField, SelectField, Toggle } from "@/components/ui/Fields";
import { Button, KV, PageHeader, Panel } from "@/components/ui/primitives";
import { DEFAULT_SETTINGS, usePrefs } from "@/store/prefs";
import { suspendAutosave } from "@/store/sim";
import { useUi } from "@/store/ui";
import { toast } from "@/store/toast";
import { LOCALES, type Locale, messages, setLocale, useMessages } from "@/i18n";

const M = messages({
  en: {
    title: "Settings",
    description: "Display and interaction preferences. Settings change presentation only. Data is always stored in canonical units.",
    language: "Language / Dil",
    interfaceLanguage: "Interface language",
    languageNote: "Changes the language of the interface and learning content. Stored data and exports (IDs, event types, field names, event messages, JSON/CSV files and API responses) stay in English and canonical form.",
    units: "Units",
    range: "Range",
    km: "Kilometres (km)",
    nmi: "Nautical miles (NM)",
    speed: "Speed",
    mps: "Metres per second (m/s)",
    kn: "Knots (kn)",
    kmh: "Kilometres per hour (km/h)",
    motionPanel: "Appearance, motion & accessibility",
    theme: "Theme",
    themeSystem: "Follow operating system setting",
    themeLight: "Light (map paper)",
    themeDark: "Dark (for dim rooms)",
    themeHint: "The radar scope follows the theme too.",
    motion: "Motion",
    motionSystem: "Follow operating system setting",
    motionReduce: "Reduce motion (no sweep trail, no interpolation)",
    motionFull: "Full motion",
    motionHint: "Reduced motion keeps the simulation running but draws the sweep as a stepped line without a trail.",
    hints: "Beginner hints",
    hintsDesc: "Glossary tooltips on domain terms and explanations in the inspector.",
    confirmReset: "Confirm before resetting a scenario",
    confirmResetDesc: "Ask before discarding a session's recorded data.",
    display: "Radar display",
    persistence: "Detection persistence",
    trail: "Track trail length",
    scans: "scans",
    restored: "Settings restored to defaults.",
    restore: "Restore default settings",
    localData: "Local data",
    localNote: "Everything is stored in this browser's localStorage. Nothing is sent to a server.",
    storage: "Storage",
    storageEmpty: "empty or unavailable",
    clear: "Clear all local data",
    clearTitle: "Clear all local data?",
    clearConfirm: "Clear and reload",
    clearBody: "Settings, saved sessions, custom scenarios, imported library entries and training progress are permanently removed from this browser.",
  },
  tr: {
    title: "Ayarlar",
    description: "Görüntü ve etkileşim tercihleri. Ayarlar yalnızca gösterimi değiştirir; veriler her zaman temel birimlerde saklanır.",
    language: "Language / Dil",
    interfaceLanguage: "Arayüz dili",
    languageNote: "Arayüzün ve eğitim içeriğinin dilini değiştirir. Saklanan veriler ve dışa aktarımlar (kimlikler, olay türleri, alan adları, olay mesajları, JSON/CSV dosyaları ve API yanıtları) İngilizce ve standart biçimde kalır.",
    units: "Birimler",
    range: "Menzil",
    km: "Kilometre (km)",
    nmi: "Deniz mili (NM)",
    speed: "Hız",
    mps: "Metre/saniye (m/s)",
    kn: "Knot (kn)",
    kmh: "Kilometre/saat (km/h)",
    motionPanel: "Görünüm, hareket ve erişilebilirlik",
    theme: "Tema",
    themeSystem: "İşletim sistemi ayarını kullan",
    themeLight: "Açık (harita kâğıdı)",
    themeDark: "Koyu (loş ortam için)",
    themeHint: "Radar ekranı da seçilen temaya uyar.",
    motion: "Hareket",
    motionSystem: "İşletim sistemi ayarını kullan",
    motionReduce: "Hareketi azalt (tarama kuyruğu ve enterpolasyon yok)",
    motionFull: "Tam hareket",
    motionHint: "Hareket azaltıldığında simülasyon çalışmaya devam eder; yalnızca tarama çizgisi kuyruksuz ve adım adım çizilir.",
    hints: "Başlangıç ipuçları",
    hintsDesc: "Alan terimlerinin üzerinde sözlük ipuçları, denetçide açıklamalar.",
    confirmReset: "Senaryoyu sıfırlamadan önce onay iste",
    confirmResetDesc: "Oturumun kaydedilmiş verisi silinmeden önce onayınız istenir.",
    display: "Radar ekranı",
    persistence: "Tespit kalıcılığı",
    trail: "İz kuyruğu uzunluğu",
    scans: "tarama",
    restored: "Ayarlar varsayılan değerlere döndürüldü.",
    restore: "Varsayılan ayarlara dön",
    localData: "Yerel veri",
    localNote: "Tüm veriler bu tarayıcının localStorage alanında tutulur. Sunucuya hiçbir şey gönderilmez.",
    storage: "Depolama",
    storageEmpty: "boş ya da erişilemiyor",
    clear: "Tüm yerel verileri sil",
    clearTitle: "Tüm yerel veriler silinsin mi?",
    clearConfirm: "Sil ve yeniden yükle",
    clearBody: "Ayarlar, kayıtlı oturumlar, özel senaryolar, içe aktarılan kütüphane girdileri ve eğitim ilerlemesi bu tarayıcıdan kalıcı olarak silinir.",
  },
});

export default function SettingsPage() {
  const settings = usePrefs((s) => s.settings);
  const update = usePrefs((s) => s.updateSettings);
  const [confirm, setConfirm] = useState(false);
  const m = useMessages(M);
  const [usage, setUsage] = useState<{ key: string; kb: number }[]>([]);
  useEffect(() => {
    try {
      setUsage(
        Object.keys(localStorage)
          .filter((k) => k.startsWith("radar-sim."))
          .map((k) => ({ key: k, kb: ((localStorage.getItem(k) ?? "").length * 2) / 1024 })),
      );
    } catch {
      setUsage([]);
    }
  }, [settings]);
  return (
    <div>
      <PageHeader title={m.title} description={m.description} />
      <div className="grid gap-4 p-5 xl:grid-cols-2">
        <Panel title={m.language}>
          <SelectField<Locale>
            label={m.interfaceLanguage}
            value={settings.locale ?? "en"}
            onChange={setLocale}
            options={LOCALES.map((l) => ({ value: l.value, label: l.label }))}
            hint={m.languageNote}
          />
        </Panel>
        <Panel title={m.units}>
          <div className="grid gap-3 sm:grid-cols-2">
            <SelectField
              label={m.range}
              value={settings.units.range}
              onChange={(v) => update({ units: { ...settings.units, range: v } })}
              options={[
                { value: "km", label: m.km },
                { value: "nmi", label: m.nmi },
              ]}
            />
            <SelectField
              label={m.speed}
              value={settings.units.speed}
              onChange={(v) => update({ units: { ...settings.units, speed: v } })}
              options={[
                { value: "mps", label: m.mps },
                { value: "kn", label: m.kn },
                { value: "kmh", label: m.kmh },
              ]}
            />
          </div>
        </Panel>
        <Panel title={m.motionPanel}>
          <div className="space-y-3">
            <SelectField
              label={m.theme}
              value={settings.theme ?? "system"}
              onChange={(v) => update({ theme: v })}
              options={[
                { value: "system", label: m.themeSystem },
                { value: "light", label: m.themeLight },
                { value: "dark", label: m.themeDark },
              ]}
              hint={m.themeHint}
            />
            <SelectField
              label={m.motion}
              value={settings.reducedMotion}
              onChange={(v) => update({ reducedMotion: v })}
              options={[
                { value: "system", label: m.motionSystem },
                { value: "reduce", label: m.motionReduce },
                { value: "full", label: m.motionFull },
              ]}
              hint={m.motionHint}
            />
            <Toggle checked={settings.beginnerHints} onChange={(v) => update({ beginnerHints: v })} label={m.hints} description={m.hintsDesc} />
            <Toggle checked={settings.confirmReset} onChange={(v) => update({ confirmReset: v })} label={m.confirmReset} description={m.confirmResetDesc} />
          </div>
        </Panel>
        <Panel title={m.display}>
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField label={m.persistence} unit={m.scans} integer min={1} max={8} value={settings.detectionPersistenceScans} onCommit={(v) => update({ detectionPersistenceScans: v })} />
            <NumberField label={m.trail} unit={m.scans} integer min={1} max={30} value={settings.trailLengthScans} onCommit={(v) => update({ trailLengthScans: v })} />
          </div>
          <Button className="mt-3" size="sm" variant="ghost" onClick={() => { update({ ...DEFAULT_SETTINGS, locale: settings.locale }); toast("info", m.restored); }}>
            {m.restore}
          </Button>
        </Panel>
        <Panel title={m.localData}>
          <p className="mb-2 text-xs text-muted">{m.localNote}</p>
          <KV cols={1} items={usage.length ? usage.map((u) => ({ k: u.key, v: `${u.kb.toFixed(1)} KB` })) : [{ k: m.storage, v: m.storageEmpty }]} />
          <Button className="mt-3" size="sm" variant="danger" icon={Trash2} onClick={() => setConfirm(true)}>
            {m.clear}
          </Button>
        </Panel>
      </div>
      <ConfirmDialog
        open={confirm}
        title={m.clearTitle}
        danger
        confirmLabel={m.clearConfirm}
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          suspendAutosave();
          usePrefs.persist.clearStorage();
          useUi.persist.clearStorage();
          try {
            Object.keys(localStorage)
              .filter((k) => k.startsWith("radar-sim."))
              .forEach((k) => localStorage.removeItem(k));
          } catch {
            /* storage unavailable */
          }
          window.location.href = "/";
        }}
      >
        {m.clearBody}
      </ConfirmDialog>
    </div>
  );
}

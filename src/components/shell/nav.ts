import {
  Activity,
  BookOpen,
  BookText,
  Braces,
  ClipboardCheck,
  Database,
  FlaskConical,
  FolderClock,
  GitBranch,
  GraduationCap,
  LayoutDashboard,
  Library,
  type LucideIcon,
  Radar,
  ScrollText,
  Settings,
  SlidersHorizontal,
  TerminalSquare,
  Waves,
} from "lucide-react";
import { type Locale, useLocale } from "@/i18n";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    title: "Learn",
    items: [
      { href: "/", label: "Command Center", icon: LayoutDashboard, description: "Resume work or start a recommended scenario." },
      { href: "/learn/paths", label: "Learning Paths", icon: GraduationCap, description: "Ordered topics linking scenarios, pages and concepts." },
      { href: "/learn/scenarios", label: "Scenario Library", icon: BookOpen, description: "Training scenarios with briefings and objectives." },
      { href: "/glossary", label: "Glossary", icon: BookText, description: "Definitions of domain terms used throughout the app." },
    ],
  },
  {
    title: "Simulate",
    items: [
      { href: "/simulate/live", label: "Live Radar", icon: Radar, description: "PPI scope, tracks, detections, events and inspector." },
      { href: "/simulate/lab", label: "Scenario Laboratory", icon: FlaskConical, description: "Build a scenario from synthetic components." },
      { href: "/simulate/config", label: "Radar Configuration", icon: SlidersHorizontal, description: "Model parameters with validation and predicted effects." },
    ],
  },
  {
    title: "Analyze",
    items: [
      { href: "/analyze/signal", label: "Signal Analysis", icon: Waves, description: "PDW-style records, I/Q, spectrum and spectrogram." },
      { href: "/analyze/library", label: "Emitter & Target Library", icon: Library, description: "Synthetic target and emitter profiles." },
      { href: "/analyze/events", label: "Event Inspector", icon: ScrollText, description: "Trace and filter simulation events." },
      { href: "/analyze/debrief", label: "Mission Debrief", icon: ClipboardCheck, description: "Metrics, expected vs observed and timeline." },
    ],
  },
  {
    title: "Develop",
    items: [
      { href: "/develop/pipeline", label: "Processing Pipeline", icon: GitBranch, description: "Logical modules and records flowing through them." },
      { href: "/develop/playground", label: "Developer Playground", icon: TerminalSquare, description: "Local API, schema validation and test data." },
      { href: "/develop/data", label: "Data Explorer", icon: Database, description: "Query and export session collections." },
      { href: "/develop/api", label: "API & Schema Reference", icon: Braces, description: "Record schemas, units and the local API." },
    ],
  },
  {
    title: "Personal",
    items: [
      { href: "/personal/progress", label: "Training Progress", icon: Activity, description: "Completed scenarios and concepts practised." },
      { href: "/personal/sessions", label: "Saved Sessions", icon: FolderClock, description: "Reproducible saved sessions." },
      { href: "/personal/settings", label: "Settings", icon: Settings, description: "Language, units, motion, hints and display." },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV.flatMap((g) => g.items);

const GROUP_TR: Record<string, string> = { Learn: "Öğren", Simulate: "Simüle et", Analyze: "Analiz", Develop: "Geliştir", Personal: "Kişisel" };

const ITEM_TR: Record<string, { label: string; description: string }> = {
  "/": { label: "Komuta Merkezi", description: "Çalışmaya kaldığın yerden devam et ya da önerilen senaryoyu başlat." },
  "/learn/paths": { label: "Öğrenme Yolları", description: "Senaryoları, sayfaları ve kavramları sıralı konularda birleştirir." },
  "/learn/scenarios": { label: "Senaryo Kütüphanesi", description: "Brifingleri ve hedefleriyle eğitim senaryoları." },
  "/glossary": { label: "Sözlük", description: "Uygulama genelinde kullanılan alan terimlerinin tanımları." },
  "/simulate/live": { label: "Canlı Radar", description: "PPI ekranı, izler, tespitler, olaylar ve denetçi." },
  "/simulate/lab": { label: "Senaryo Laboratuvarı", description: "Sentetik bileşenlerden senaryo oluştur." },
  "/simulate/config": { label: "Radar Yapılandırması", description: "Doğrulama ve öngörülen etkilerle model parametreleri." },
  "/analyze/signal": { label: "Sinyal Analizi", description: "PDW tarzı kayıtlar, I/Q, spektrum ve spektrogram." },
  "/analyze/library": { label: "Yayıcı ve Hedef Kütüphanesi", description: "Sentetik hedef ve yayıcı profilleri." },
  "/analyze/events": { label: "Olay Denetçisi", description: "Simülasyon olaylarını izle ve filtrele." },
  "/analyze/debrief": { label: "Görev Değerlendirmesi", description: "Metrikler, beklenen ve gözlenen sonuçlar, zaman çizelgesi." },
  "/develop/pipeline": { label: "İşleme Hattı", description: "Mantıksal modüller ve aralarında akan kayıtlar." },
  "/develop/playground": { label: "Geliştirici Oyun Alanı", description: "Yerel API, şema doğrulama ve test verisi." },
  "/develop/data": { label: "Veri Gezgini", description: "Oturum koleksiyonlarını sorgula ve dışa aktar." },
  "/develop/api": { label: "API ve Şema Başvurusu", description: "Kayıt şemaları, birimler ve yerel API." },
  "/personal/progress": { label: "Eğitim İlerlemesi", description: "Tamamlanan senaryolar ve çalışılan kavramlar." },
  "/personal/sessions": { label: "Kayıtlı Oturumlar", description: "Yeniden üretilebilir kayıtlı oturumlar." },
  "/personal/settings": { label: "Ayarlar", description: "Dil, birimler, hareket, ipuçları ve görüntü." },
};

/** Navigation with labels in the given locale. */
export function localizedNav(locale: Locale): NavGroup[] {
  if (locale === "en") return NAV;
  return NAV.map((g) => ({ title: GROUP_TR[g.title] ?? g.title, items: g.items.map((it) => ({ ...it, ...ITEM_TR[it.href] })) }));
}

export function useNav(): NavGroup[] {
  return localizedNav(useLocale());
}


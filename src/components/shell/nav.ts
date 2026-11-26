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
  School,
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
      { href: "/learn/lessons", label: "Foundations", icon: School, description: "Short interactive lessons on the ideas behind EW data." },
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

const GROUP_TR: Record<string, string> = { Learn: "Öğrenme", Simulate: "Simülasyon", Analyze: "Analiz", Develop: "Geliştirme", Personal: "Kişisel" };

const ITEM_TR: Record<string, { label: string; description: string }> = {
  "/": { label: "Komuta Merkezi", description: "Kaldığınız yerden devam edin ya da önerilen senaryoyu başlatın." },
  "/learn/lessons": { label: "Temel Eğitim", description: "EH verisinin arkasındaki kavramları anlatan kısa, etkileşimli dersler." },
  "/learn/paths": { label: "Öğrenme Yolları", description: "Senaryoları, sayfaları ve kavramları birbirine bağlayan sıralı konular." },
  "/learn/scenarios": { label: "Senaryo Kütüphanesi", description: "Brifingi ve görevleri tanımlı eğitim senaryoları." },
  "/glossary": { label: "Sözlük", description: "Uygulamada geçen alan terimlerinin tanımları." },
  "/simulate/live": { label: "Canlı Radar", description: "PPI ekranı, izler, tespitler, olaylar ve denetçi." },
  "/simulate/lab": { label: "Senaryo Laboratuvarı", description: "Sentetik bileşenlerden senaryo kurun." },
  "/simulate/config": { label: "Radar Yapılandırması", description: "Model parametreleri, değer denetimi ve öngörülen etkiler." },
  "/analyze/signal": { label: "Sinyal Analizi", description: "DTK kayıtları, I/Q, spektrum ve spektrogram." },
  "/analyze/library": { label: "Yayıcı ve Hedef Kütüphanesi", description: "Sentetik hedef ve yayıcı profilleri." },
  "/analyze/events": { label: "Olay Denetçisi", description: "Simülasyon olaylarını adım adım izleyin ve filtreleyin." },
  "/analyze/debrief": { label: "Görev Değerlendirmesi", description: "Metrikler, beklenenle gözlenenin karşılaştırması ve zaman çizelgesi." },
  "/develop/pipeline": { label: "İşleme Hattı", description: "Mantıksal modüller ve aralarından geçen kayıtlar." },
  "/develop/playground": { label: "Geliştirici Deneme Alanı", description: "Yerel API, şema doğrulama ve test verisi." },
  "/develop/data": { label: "Veri Gezgini", description: "Oturum koleksiyonlarını sorgulayın ve dışa aktarın." },
  "/develop/api": { label: "API ve Şema Referansı", description: "Kayıt şemaları, birimler ve yerel API." },
  "/personal/progress": { label: "Eğitim İlerlemesi", description: "Tamamladığınız senaryolar ve çalıştığınız kavramlar." },
  "/personal/sessions": { label: "Kayıtlı Oturumlar", description: "Birebir yeniden üretilebilen kayıtlı oturumlar." },
  "/personal/settings": { label: "Ayarlar", description: "Dil, birimler, hareket, ipuçları ve ekran." },
};

/** Navigation with labels in the given locale. */
export function localizedNav(locale: Locale): NavGroup[] {
  if (locale === "en") return NAV;
  return NAV.map((g) => ({ title: GROUP_TR[g.title] ?? g.title, items: g.items.map((it) => ({ ...it, ...ITEM_TR[it.href] })) }));
}

export function useNav(): NavGroup[] {
  return localizedNav(useLocale());
}


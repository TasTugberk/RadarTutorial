import type { Metadata } from "next";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-semi-condensed/400.css";
import "@fontsource/barlow-semi-condensed/500.css";
import "@fontsource/barlow-semi-condensed/600.css";
import { AppShell } from "@/components/shell/AppShell";
import "./globals.css";

// Applies the saved theme before first paint so the page never flashes the other theme.
const THEME_BOOT = `try{var s=JSON.parse(localStorage.getItem("radar-sim.prefs.v1")||"{}");var t=(s.state&&s.state.settings&&s.state.settings.theme)||"system";if(t==="system")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;}catch(e){}`;

export const metadata: Metadata = {
  title: "Radar Simulator — EW Developer Training",
  description: "Synthetic radar training environment for software developers: deterministic scenarios, tracks, detections, events and signal records.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body className="antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}

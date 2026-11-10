"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import type { Detection, Selection, TrackSnapshot } from "@/lib/domain/types";
import { TICK_S, bearingOf, fmtBearing, fmtRange, fmtSimTime, fmtSpeed, normDeg, rangeToDisplay, rangeUnitLabel } from "@/lib/domain/units";
import { useReducedMotion } from "@/store/hooks";
import { usePrefs } from "@/store/prefs";
import { getRunner, runtime, useSim } from "@/store/sim";
import { RANGE_SCALES_M, useUi } from "@/store/ui";
import { L, getLocale, messages, useLocale, useMessages } from "@/i18n";
import { eventMessage } from "@/i18n/content/events";
import { localizeScenario } from "@/i18n/content/scenarios";

const M = messages({
  en: {
    radial: "radial",
    initiated: "initiated",
    updated: "updated",
    unassociated: "unassociated",
    esTrack: "ES emitter track",
    rangeUnknown: "range unknown",
    identity: "identity",
    pending: "pending",
    unknown: "unknown",
    truth: "truth (simulation only)",
    aria: "Plan position indicator radar scope. Use the Tracks and Detections tables for keyboard selection. Plus and minus keys zoom, 0 resets the view.",
    scale: "scale",
    rings: "rings",
    cursor: "cursor",
  },
  tr: {
    radial: "radyal",
    initiated: "başlatılan iz",
    updated: "güncellenen iz",
    unassociated: "ilişkilendirilmedi",
    esTrack: "ED yayıcı izi",
    rangeUnknown: "menzil bilinmiyor",
    identity: "kimlik:",
    pending: "bekleniyor",
    unknown: "bilinmiyor",
    truth: "gerçek durum (yalnızca simülasyon)",
    aria: "PPI radar ekranı. Klavyeyle seçim yapmak için İzler ve Tespitler tablolarını kullanın. Artı ve eksi tuşları yakınlaştırıp uzaklaştırır, 0 tuşu görünümü sıfırlar.",
    scale: "ölçek",
    rings: "halkalar",
    cursor: "imleç",
  },
});

/** Display labels for record enum values (records keep the English value). */
const TRACK_STATE_TR: Record<string, string> = {
  tentative: "geçici",
  confirmed: "onaylı",
  coasting: "kör takip",
  lost: "kayıp",
  dropped: "düşürüldü",
};
const KINEMATIC_TR: Record<string, string> = {
  slow: "yavaş",
  medium: "orta",
  fast: "hızlı",
  unknown: "bilinmiyor",
};

/** Scope inks, read from the theme's CSS variables (canvas cannot use CSS variables directly). */
const INK_VARS = {
  ground: "--scope-ground",
  outside: "--scope-outside",
  ring: "--scope-ring",
  ringIndex: "--scope-ring-index",
  ringLabel: "--scope-ring-label",
  spoke: "--scope-spoke",
  tick: "--scope-tick",
  bearing: "--scope-bearing",
  boundary: "--scope-boundary",
  sweep: "--scope-sweep",
  det: "--scope-det",
  detNew: "--scope-det-new",
  tentative: "--scope-tentative",
  confirmed: "--scope-confirmed",
  coasting: "--scope-coasting",
  lost: "--scope-lost",
  truth: "--scope-truth",
  select: "--scope-select",
  label: "--scope-label",
  clutter: "--scope-clutter",
  mask: "--scope-mask",
  jam: "--scope-jam",
  es: "--scope-es",
  site: "--scope-site",
} as const;
type Ink = Record<keyof typeof INK_VARS, string>;

let C = {} as Ink;
let inkTheme = "";
let maskPattern: CanvasPattern | null = null;
let jamPattern: CanvasPattern | null = null;

/** Mask names in the interface language, cached per scenario and locale (looked up every frame). */
let maskLabelKey = "";
let maskLabelMap: Record<string, string> = {};
function maskLabels(scn: Parameters<typeof localizeScenario>[0]) {
  const locale = getLocale();
  const key = `${scn.id}:${locale}`;
  if (key !== maskLabelKey) {
    maskLabelMap = Object.fromEntries(localizeScenario(scn, locale).masks.map((m) => [m.id, m.label]));
    maskLabelKey = key;
  }
  return maskLabelMap;
}

/** Map lettering for every label on the scope. */
const FONT = '500 12px "Barlow Semi Condensed", ui-sans-serif, system-ui, sans-serif';

function rgba(hex: string, a: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a.toFixed(3)})`;
}

/** Re-reads the inks and rebuilds the map-symbol patterns when the theme changes. */
function syncInk(ctx: CanvasRenderingContext2D) {
  const theme = document.documentElement.dataset.theme ?? "light";
  if (theme === inkTheme && C.ground) return;
  const cs = getComputedStyle(document.documentElement);
  C = Object.fromEntries(Object.entries(INK_VARS).map(([k, v]) => [k, cs.getPropertyValue(v).trim() || "#808080"])) as Ink;
  inkTheme = theme;
  // Terrain masks: diagonal hatching, as map symbology marks restricted ground.
  const hatch = document.createElement("canvas");
  hatch.width = hatch.height = 7;
  const h = hatch.getContext("2d")!;
  h.strokeStyle = rgba(C.mask, 0.55);
  h.lineWidth = 1;
  h.beginPath();
  h.moveTo(0, 7);
  h.lineTo(7, 0);
  h.stroke();
  maskPattern = ctx.createPattern(hatch, "repeat");
  // Jamming: a stipple of noise rather than a glow.
  const dots = document.createElement("canvas");
  dots.width = dots.height = 5;
  const d = dots.getContext("2d")!;
  d.fillStyle = rgba(C.jam, 0.9);
  d.fillRect(1, 1, 1.2, 1.2);
  d.fillRect(3.5, 3, 1, 1);
  jamPattern = ctx.createPattern(dots, "repeat");
}

interface Hit {
  sel: Selection;
  x: number;
  y: number;
  r: number;
  priority: number;
}

interface HoverInfo {
  sx: number;
  sy: number;
  lines: string[];
}

export const RING_STEPS_M = [1000, 2000, 2500, 5000, 10_000, 20_000, 25_000, 50_000];

export function ringStep(scaleM: number) {
  return RING_STEPS_M.find((s) => scaleM / s <= 6) ?? 50_000;
}

interface LabelBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Draws a label at the first candidate position that stays on the canvas and clear of labels
 * already placed this frame; falls back to the first candidate pulled inside the canvas.
 */
function placeLabel(ctx: CanvasRenderingContext2D, placed: LabelBox[], text: string, candidates: [number, number, CanvasTextAlign][], w: number, h: number) {
  const tw = ctx.measureText(text).width;
  const box = (x: number, y: number, align: CanvasTextAlign): LabelBox => ({
    x: align === "right" ? x - tw : align === "center" ? x - tw / 2 : x,
    y: y - 10,
    w: tw,
    h: 13,
  });
  const fits = (b: LabelBox) =>
    b.x >= 2 && b.y >= 2 && b.x + b.w <= w - 2 && b.y + b.h <= h - 2 && !placed.some((p) => b.x < p.x + p.w + 3 && p.x < b.x + b.w + 3 && b.y < p.y + p.h && p.y < b.y + b.h);
  let chosen = candidates.map(([x, y, a]) => box(x, y, a)).find(fits);
  if (!chosen) {
    const [x, y, a] = candidates[0];
    const b = box(x, y, a);
    chosen = {
      ...b,
      x: Math.min(Math.max(2, b.x), w - b.w - 2),
      y: Math.min(Math.max(2, b.y), h - b.h - 2),
    };
  }
  placed.push(chosen);
  ctx.textAlign = "left";
  ctx.fillText(text, chosen.x, chosen.y + 10);
}

export function RadarScope({ legend }: { legend?: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitsRef = useRef<Hit[]>([]);
  const xfRef = useRef({ cx: 0, cy: 0, k: 1, w: 0, h: 0 });
  const dragRef = useRef<{
    x: number;
    y: number;
    cx: number;
    cy: number;
    moved: boolean;
  } | null>(null);
  const [cursor, setCursor] = useState<{ r: number; b: number } | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [hover, setHover] = useState<HoverInfo | null>(null);
  const reduce = useReducedMotion();
  const reduceRef = useRef(reduce);
  reduceRef.current = reduce;
  const units = usePrefs((s) => s.settings.units);
  const rangeScaleM = useUi((s) => s.rangeScaleM);
  const m = useMessages(M);
  const locale = useLocale();
  const tr = locale === "tr";

  // Draw loop
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) return;
      const dpr = window.devicePixelRatio || 1;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncInk(ctx);
      drawScope(ctx, w, h, wrap);
    };

    const drawScope = (ctx: CanvasRenderingContext2D, w: number, h: number, wrap: HTMLDivElement) => {
      const ui = useUi.getState();
      const sim = useSim.getState();
      const prefs = usePrefs.getState();
      const r = getRunner();
      const hits: Hit[] = [];
      const placed: LabelBox[] = [];
      // Canvas labels keep clear of the HTML overlays drawn over the scope (legend, readout).
      const wr = wrap.getBoundingClientRect();
      wrap.querySelectorAll<HTMLElement>("[data-scope-overlay]").forEach((el) => {
        const r = el.getBoundingClientRect();
        placed.push({ x: r.left - wr.left, y: r.top - wr.top, w: r.width, h: r.height });
      });
      const radiusPx = Math.max(40, Math.min(w, h) / 2 - 26);
      const k = radiusPx / ui.rangeScaleM;
      const cx = w / 2 - ui.centerX * k;
      const cy = h / 2 + ui.centerY * k;
      xfRef.current = { cx, cy, k, w, h };
      const X = (x: number) => cx + x * k;
      const Y = (y: number) => cy - y * k;
      const ang = (deg: number) => ((deg - 90) * Math.PI) / 180; // canvas angle for a bearing

      ctx.fillStyle = C.outside;
      ctx.fillRect(0, 0, w, h);
      // Scope disc
      const maxR = r ? r.configAt(sim.viewTick).scan.instrumentedRangeM : 60_000;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * k, 0, Math.PI * 2);
      ctx.fillStyle = C.ground;
      ctx.fill();
      ctx.restore();

      const sector = (rMin: number, rMax: number, bMin: number, bMax: number, fill: string | CanvasPattern, stroke: string, dashed = false) => {
        const width = normDeg(bMax - bMin) || 360;
        ctx.beginPath();
        ctx.arc(cx, cy, rMax * k, ang(bMin), ang(bMin + width));
        ctx.arc(cx, cy, rMin * k, ang(bMin + width), ang(bMin), true);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.setLineDash(dashed ? [4, 4] : []);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      };

      // Terrain / background illustration: masking sectors
      if (r && ui.layers.terrain) {
        const labels = maskLabels(r.scenario);
        for (const m of r.scenario.masks) {
          sector(m.rangeMinM, m.rangeMaxM, m.bearingMinDeg, m.bearingMaxDeg, maskPattern ?? rgba(C.mask, 0.12), rgba(C.mask, 0.7), true);
          // Lettered just beyond the sector's far edge, like a map name set clear of its feature.
          const mid = m.bearingMinDeg + (normDeg(m.bearingMaxDeg - m.bearingMinDeg) || 360) / 2;
          const ux = Math.cos(ang(mid));
          const uy = Math.sin(ang(mid));
          ctx.fillStyle = C.mask;
          ctx.font = FONT;
          const at = (d: number): [number, number, CanvasTextAlign] => [cx + ux * d + (ux >= 0 ? 6 : -6), cy + uy * d + 4, ux >= 0 ? "left" : "right"];
          placeLabel(ctx, placed, labels[m.id] ?? m.label, [at(m.rangeMaxM * k + 8), at(m.rangeMaxM * k + 24), at(((m.rangeMinM + m.rangeMaxM) / 2) * k)], w, h);
        }
      }
      // Clutter patches
      if (r && ui.layers.clutter) {
        const frame = r.frameAt(sim.viewTick);
        const enabled = r.configAt(sim.viewTick).environment.clutterEnabled;
        for (const p of r.scenario.clutterPatches) {
          const active = enabled && frame.activePatches.includes(p.id);
          sector(p.rangeMinM, p.rangeMaxM, p.bearingMinDeg, p.bearingMaxDeg, active ? rgba(C.clutter, 0.12) : "rgba(0,0,0,0)", active ? rgba(C.clutter, 0.65) : rgba(C.clutter, 0.3), !active);
        }
      }

      // Range rings
      const step = ringStep(ui.rangeScaleM);
      ctx.lineWidth = 1;
      ctx.font = FONT;
      ctx.textAlign = "left";
      for (let rr = step; rr <= maxR; rr += step) {
        ctx.beginPath();
        ctx.arc(cx, cy, rr * k, 0, Math.PI * 2);
        // Every fifth ring is an index ring, drawn heavier like an index contour.
        const index = Math.round(rr / step) % 5 === 0;
        ctx.strokeStyle = index ? C.ringIndex : C.ring;
        ctx.lineWidth = index ? 1.5 : 0.9;
        ctx.stroke();
        const v = rangeToDisplay(rr, prefs.settings.units.range);
        const lx = cx + Math.cos(ang(45)) * rr * k + 3;
        const ly = cy + Math.sin(ang(45)) * rr * k - 3;
        if (lx > 0 && lx < w - 30 && ly > 10 && ly < h) {
          ctx.fillStyle = C.ringLabel;
          ctx.fillText(`${Number.isInteger(v) ? v : v.toFixed(1)}`, lx, ly);
          placed.push({ x: lx, y: ly - 10, w: 18, h: 12 });
        }
      }
      // Instrumented range boundary
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * k, 0, Math.PI * 2);
      ctx.strokeStyle = C.boundary;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Bearing spokes and ticks on outer boundary
      const outer = maxR * k;
      for (let b = 0; b < 360; b += 10) {
        const a = ang(b);
        const major = b % 30 === 0;
        if (major) {
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
          ctx.strokeStyle = C.spoke;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
        ctx.lineTo(cx + Math.cos(a) * (outer + (major ? 7 : 4)), cy + Math.sin(a) * (outer + (major ? 7 : 4)));
        ctx.strokeStyle = C.tick;
        ctx.stroke();
        if (major) {
          ctx.fillStyle = C.bearing;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const bx = cx + Math.cos(a) * (outer + 16);
          const by = cy + Math.sin(a) * (outer + 16);
          ctx.fillText(String(b).padStart(3, "0"), bx, by);
          placed.push({ x: bx - 12, y: by - 7, w: 24, h: 14 });
          ctx.textBaseline = "alphabetic";
        }
      }
      // Radar site
      ctx.fillStyle = C.site;
      ctx.fillRect(cx - 2, cy - 2, 4, 4);

      if (!r) {
        hitsRef.current = [];
        return;
      }

      const tick = sim.viewTick;
      const frame = r.frameAt(tick);
      const cfg = r.configAt(tick);
      const scanTicks = Math.max(1, Math.round(cfg.scan.scanPeriodS / TICK_S));
      const sel = sim.selection;
      const hov = sim.hover;

      // Secondary highlights derived from selection
      const selTrackId: string | null = sel?.kind === "track" ? sel.id : null;
      const selDetId: string | null = sel?.kind === "detection" ? sel.id : null;
      const relatedDet = new Set<string>();
      const relatedTracks = new Set<string>();
      const relatedTargets = new Set<string>();
      if (selDetId) {
        const d = r.detectionById.get(selDetId);
        if (d?.associatedTrackId) relatedTracks.add(d.associatedTrackId);
      }
      if (selTrackId) {
        const rec = r.tracks.get(selTrackId);
        rec?.detectionIds.slice(-6).forEach((id) => relatedDet.add(id));
      }
      if (sel?.kind === "event") {
        const ev = r.getEvent(sel.id);
        ev?.refs.trackIds?.forEach((id) => relatedTracks.add(id));
        ev?.refs.detectionIds?.forEach((id) => relatedDet.add(id));
        ev?.refs.targetIds?.forEach((id) => relatedTargets.add(id));
      }

      // Noise jamming: a strobe wedge where the main beam sees the jammer, and a faint full-disc
      // tint when jamming leaking through the sidelobes still exceeds the receiver noise.
      if (ui.layers.jamming) {
        const side = cfg.ep?.sidelobeLevelDb ?? -30;
        for (const st of frame.jamStrobes) {
          const sideJnr = st.jnrDb + side;
          if (sideJnr > 0) {
            ctx.beginPath();
            ctx.arc(cx, cy, outer, 0, Math.PI * 2);
            ctx.fillStyle = rgba(C.jam, Math.min(0.1, 0.025 + sideJnr * 0.008));
            ctx.fill();
          }
          const half = Math.min(8, Math.max(0.6, cfg.scan.beamwidthDeg * Math.sqrt(Math.max(0, st.jnrDb - 3) / 12)));
          const alpha = Math.min(0.55, 0.15 + st.jnrDb / 60);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, outer, ang(st.bearingDeg - half), ang(st.bearingDeg + half));
          ctx.closePath();
          ctx.fillStyle = rgba(C.jam, alpha * 0.35);
          ctx.fill();
          if (jamPattern) {
            ctx.globalAlpha = Math.min(1, alpha * 1.8);
            ctx.fillStyle = jamPattern;
            ctx.fill();
            ctx.globalAlpha = 1;
          }
          const ax = Math.cos(ang(st.bearingDeg));
          const ay = Math.sin(ang(st.bearingDeg));
          ctx.strokeStyle = rgba(C.jam, Math.min(0.8, alpha + 0.2));
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = FONT;
          ctx.fillStyle = C.label;
          const jx = cx + ax * (outer - 24);
          const jy = cy + ay * (outer - 24);
          placeLabel(
            ctx,
            placed,
            `J/N ${st.jnrDb.toFixed(0)} dB`,
            [
              [jx, jy, "center"],
              [cx + ax * (outer - 44), cy + ay * (outer - 44), "center"],
            ],
            w,
            h,
          );
          // Clicking a strobe opens the latest strobe event for that jammer.
          const ev = [...r.eventsUpTo(tick)].reverse().find((e) => e.type === "JAM_STROBE" && e.refs.jammerIds?.includes(st.jammerId));
          if (ev)
            for (const f of [0.35, 0.55, 0.75, 0.95])
              hits.push({
                sel: { kind: "event", id: ev.id },
                x: cx + ax * outer * f,
                y: cy + ay * outer * f,
                r: 8,
                priority: 0,
              });
        }
      }

      // ES emitter bearings (angle only: the passive receiver measures no range)
      if (ui.layers.esm || sel?.kind === "emitter") {
        for (const em of frame.esTracks) {
          if (em.state !== "active") continue;
          const isSel = sel?.kind === "emitter" && sel.id === em.id;
          if (!ui.layers.esm && !isSel) continue;
          const ax = Math.cos(ang(em.aoaDeg));
          const ay = Math.sin(ang(em.aoaDeg));
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = C.es;
          ctx.globalAlpha = isSel ? 1 : 0.6;
          ctx.lineWidth = isSel ? 1.8 : 1.1;
          ctx.beginPath();
          ctx.moveTo(cx + ax * 14, cy + ay * 14);
          ctx.lineTo(cx + ax * outer, cy + ay * outer);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 1;
          ctx.font = FONT;
          ctx.fillStyle = isSel ? C.select : C.es;
          const idText = em.identity == null ? "…" : em.identity === "unknown" ? L("unknown", "bilinmiyor") : em.identity;
          // Labelled near the scope edge, away from tracks at mid range; stepped inwards along the
          // bearing line when two emitters sit on close bearings.
          const align: CanvasTextAlign = ax >= 0 ? "left" : "right";
          const at = (d: number): [number, number, CanvasTextAlign] => [cx + ax * (outer - d) + (ax >= 0 ? 4 : -4), cy + ay * (outer - d) + (ay < 0 ? -4 : 12), align];
          placeLabel(ctx, placed, `${em.id} ${idText}`, [at(10), at(30), at(50), at(70), at(90)], w, h);
          for (const f of [0.3, 0.5, 0.7, 0.9])
            hits.push({
              sel: { kind: "emitter", id: em.id },
              x: cx + ax * outer * f,
              y: cy + ay * outer * f,
              r: 7,
              priority: 1,
            });
        }
      }

      // Sweep
      const playing = sim.playing;
      const sweepPerTick = (360 * TICK_S) / cfg.scan.scanPeriodS;
      const sweepDeg = normDeg(frame.sweepDeg + (playing && !reduceRef.current ? runtime.frac * sweepPerTick : 0));
      // A single ruled line, no phosphor afterglow.
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang(sweepDeg)) * outer, cy + Math.sin(ang(sweepDeg)) * outer);
      ctx.strokeStyle = C.sweep;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Detections
      const persistTicks = prefs.settings.detectionPersistenceScans * scanTicks;
      const drawDet = (d: Detection, alpha: number, emphasise: boolean) => {
        const b = (d.bearingDeg * Math.PI) / 180;
        const x = X(d.rangeM * Math.sin(b));
        const y = Y(d.rangeM * Math.cos(b));
        const s = emphasise ? 4.5 : 3.5;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = d.association === "initiated" ? C.detNew : C.det;
        ctx.lineWidth = emphasise ? 1.6 : 1.2;
        ctx.beginPath();
        if (d.association === "initiated") {
          ctx.moveTo(x - s, y - s);
          ctx.lineTo(x + s, y + s);
          ctx.moveTo(x + s, y - s);
          ctx.lineTo(x - s, y + s);
        } else {
          ctx.moveTo(x - s, y);
          ctx.lineTo(x + s, y);
          ctx.moveTo(x, y - s);
          ctx.lineTo(x, y + s);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
        hits.push({
          sel: { kind: "detection", id: d.id },
          x,
          y,
          r: 6,
          priority: 1,
        });
        return { x, y };
      };
      if (ui.layers.detections) {
        const dets = r.detectionsBetween(Math.max(0, tick - persistTicks), tick);
        for (const d of dets) {
          const age = (tick - d.tick) / Math.max(1, persistTicks);
          drawDet(d, Math.max(0.18, 1 - age * 0.8), relatedDet.has(d.id));
        }
      }
      // Always draw the selected / related detections, even if older or layer hidden.
      for (const id of [selDetId, ...relatedDet]) {
        if (!id) continue;
        const d = r.detectionById.get(id);
        if (!d || d.tick > tick) continue;
        const p = drawDet(d, 1, true);
        if (id === selDetId) bracket(ctx, p.x, p.y, 9, C.select);
        else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(C.sweep, 0.85);
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Truth targets
      if (ui.layers.truth || sel?.kind === "target") {
        for (const tg of frame.targets) {
          if (!tg.active) continue;
          if (!ui.layers.truth && !(sel?.kind === "target" && sel.id === tg.id)) continue;
          const x = X(tg.x);
          const y = Y(tg.y);
          ctx.strokeStyle = C.truth;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(x, y - 6);
          ctx.lineTo(x + 6, y);
          ctx.lineTo(x, y + 6);
          ctx.lineTo(x - 6, y);
          ctx.closePath();
          ctx.stroke();
          ctx.setLineDash([2, 3]);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + tg.vx * 30 * k, y - tg.vy * 30 * k);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = C.truth;
          ctx.font = FONT;
          ctx.textAlign = "right";
          ctx.fillText(tg.id, x - 9, y + 14);
          hits.push({
            sel: { kind: "target", id: tg.id },
            x,
            y,
            r: 8,
            priority: 2,
          });
          if ((sel?.kind === "target" && sel.id === tg.id) || relatedTargets.has(tg.id)) bracket(ctx, x, y, 11, sel?.id === tg.id ? C.select : rgba(C.sweep, 0.9));
        }
      }

      // Track trails
      const trailTicks = prefs.settings.trailLengthScans * scanTicks;
      if (ui.layers.trails) {
        for (const tk of frame.tracks) {
          if (tk.state === "tentative" && tk.id !== selTrackId) continue;
          const rec = r.tracks.get(tk.id);
          if (!rec) continue;
          ctx.fillStyle = tk.id === selTrackId ? C.confirmed : rgba(C.confirmed, sel ? 0.25 : 0.5);
          for (const hst of rec.history) {
            if (hst.tick > tick || hst.tick < tick - trailTicks || hst.kind === "miss") continue;
            ctx.fillRect(X(hst.x) - 1, Y(hst.y) - 1, 2, 2);
          }
        }
      }

      // Tracks
      const drawTrack = (tk: TrackSnapshot) => {
        const x = X(tk.x);
        const y = Y(tk.y);
        const isSel = tk.id === selTrackId;
        const isRel = relatedTracks.has(tk.id);
        // With something selected, everything unrelated drops to a lighter ink.
        ctx.globalAlpha = sel && !isSel && !isRel ? 0.4 : 1;
        const color = tk.state === "confirmed" ? C.confirmed : tk.state === "coasting" ? C.coasting : tk.state === "lost" ? C.lost : C.tentative;
        ctx.strokeStyle = color;
        ctx.lineWidth = tk.state === "confirmed" ? 1.6 : 1.3;
        ctx.setLineDash(tk.state === "tentative" ? [3, 3] : tk.state === "coasting" ? [1.5, 2.5] : []);
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        if (tk.state === "lost") {
          ctx.beginPath();
          ctx.moveTo(x - 4, y - 4);
          ctx.lineTo(x + 4, y + 4);
          ctx.moveTo(x + 4, y - 4);
          ctx.lineTo(x - 4, y + 4);
          ctx.stroke();
        }
        if (tk.state === "confirmed" || tk.state === "coasting") {
          // Velocity leader: 30 s of predicted travel.
          const len = Math.hypot(tk.vx, tk.vy) * 30 * k;
          if (len > 2) {
            const ux = tk.vx / Math.hypot(tk.vx, tk.vy);
            const uy = tk.vy / Math.hypot(tk.vx, tk.vy);
            ctx.beginPath();
            ctx.moveTo(x + ux * 6, y - uy * 6);
            ctx.lineTo(x + ux * (6 + len), y - uy * (6 + len));
            ctx.stroke();
          }
          if (tk.state === "confirmed") {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, y, 1.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if ((ui.layers.labels && tk.state !== "tentative") || isSel || isRel) {
          ctx.font = FONT;
          ctx.fillStyle = isSel ? C.select : tk.state === "confirmed" ? C.confirmed : C.label;
          placeLabel(
            ctx,
            placed,
            tk.id,
            [
              [x + 9, y - 7, "left"],
              [x + 9, y + 15, "left"],
              [x - 9, y - 7, "right"],
              [x - 9, y + 15, "right"],
            ],
            w,
            h,
          );
        }
        if (isSel) bracket(ctx, x, y, 11, C.select);
        else if (isRel) {
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(C.sweep, 0.9);
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        hits.push({
          sel: { kind: "track", id: tk.id },
          x,
          y,
          r: 9,
          priority: 3,
        });
      };
      if (ui.layers.tracks) {
        for (const tk of frame.tracks) if (tk.id !== selTrackId) drawTrack(tk);
      }
      const selSnap = selTrackId ? frame.tracks.find((t) => t.id === selTrackId) : undefined;
      if (selSnap) drawTrack(selSnap);
      if (!ui.layers.tracks) for (const tk of frame.tracks) if (relatedTracks.has(tk.id) && tk.id !== selSnap?.id) drawTrack(tk);

      // Hover ring
      if (hov) {
        const h = hits.find((x) => x.sel.kind === hov.kind && x.sel.id === hov.id);
        if (h) {
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.r + 3, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(C.label, 0.5);
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
      hitsRef.current = hits;
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const pick = (sx: number, sy: number): Hit | null => {
    let best: Hit | null = null;
    let bestScore = Infinity;
    for (const h of hitsRef.current) {
      const d = Math.hypot(h.x - sx, h.y - sy);
      if (d > h.r) continue;
      const score = d - h.priority * 2;
      if (score < bestScore) {
        best = h;
        bestScore = score;
      }
    }
    return best;
  };

  const describe = (sel: Selection): string[] => {
    const r = getRunner();
    if (!r) return [];
    const tick = useSim.getState().viewTick;
    const u = usePrefs.getState().settings.units;
    if (sel.kind === "track") {
      const t = r.frameAt(tick).tracks.find((x) => x.id === sel.id);
      if (!t) return [sel.id];
      const state = tr ? (TRACK_STATE_TR[t.state] ?? t.state) : t.state;
      const kin = tr ? (KINEMATIC_TR[t.kinematicClass] ?? t.kinematicClass) : t.kinematicClass;
      return [`${t.id} · ${state}`, `${fmtRange(t.rangeM, u.range)}  ${fmtBearing(t.bearingDeg)}`, `${m.radial} ${fmtSpeed(t.radialVelocityMps, u.speed, 1, true)} · ${kin}`];
    }
    if (sel.kind === "detection") {
      const d = r.detectionById.get(sel.id);
      if (!d) return [sel.id];
      return [
        `${d.id} · ${fmtSimTime(d.t)}`,
        `${fmtRange(d.rangeM, u.range)}  ${fmtBearing(d.bearingDeg)}  SNR ${d.snrDb.toFixed(1)} dB`,
        d.associatedTrackId ? `${d.association === "initiated" ? m.initiated : m.updated} ${d.associatedTrackId}` : m.unassociated,
      ];
    }
    if (sel.kind === "emitter") {
      const em = r.frameAt(tick).esTracks.find((x) => x.id === sel.id);
      if (!em) return [sel.id];
      const identity = em.identity == null ? m.pending : em.identity === "unknown" ? m.unknown : em.identity;
      return [
        `${em.id} · ${m.esTrack}`,
        `AOA ${fmtBearing(em.aoaDeg)} · ${m.rangeUnknown}`,
        `${m.identity} ${identity}${em.identity && em.identity !== "unknown" ? ` (${em.confidence.toFixed(2)})` : ""}`,
      ];
    }
    if (sel.kind === "event") {
      const ev = r.getEvent(sel.id);
      if (!ev) return [sel.id];
      const text = eventMessage(ev, locale, r.scenario);
      return [`${ev.type}`, text.slice(0, 60) + (text.length > 60 ? "…" : "")];
    }
    if (sel.kind === "target") {
      const t = r.frameAt(tick).targets.find((x) => x.id === sel.id);
      const spec = localizeScenario(r.scenario, locale).targets.find((x) => x.id === sel.id);
      if (!t) return [sel.id];
      return [`${t.id} · ${m.truth}`, spec?.label ?? "", `${fmtRange(t.rangeM, u.range)}  ${fmtBearing(t.bearingDeg)}`];
    }
    return [sel.id];
  };

  const toLocal = (e: React.MouseEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { sx: e.clientX - rect.left, sy: e.clientY - rect.top };
  };

  const onMove = (e: React.MouseEvent) => {
    const { sx, sy } = toLocal(e);
    const drag = dragRef.current;
    if (drag) {
      const dx = sx - drag.x;
      const dy = sy - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      if (drag.moved) {
        const { k } = xfRef.current;
        useUi.getState().setView({ centerX: drag.cx - dx / k, centerY: drag.cy + dy / k });
      }
      return;
    }
    const { cx, cy, k } = xfRef.current;
    const wx = (sx - cx) / k;
    const wy = (cy - sy) / k;
    setCursor({ r: Math.hypot(wx, wy), b: bearingOf(wx, wy) });
    const h = pick(sx, sy);
    const cur = useSim.getState().hover;
    if (h) {
      if (!cur || cur.id !== h.sel.id) useSim.getState().setHover(h.sel);
      setHover({ sx, sy, lines: describe(h.sel) });
    } else {
      if (cur) useSim.getState().setHover(null);
      setHover(null);
    }
  };

  const onDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const { sx, sy } = toLocal(e);
    const ui = useUi.getState();
    dragRef.current = {
      x: sx,
      y: sy,
      cx: ui.centerX,
      cy: ui.centerY,
      moved: false,
    };
  };

  const onUp = (e: React.MouseEvent) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (drag?.moved) return;
    const { sx, sy } = toLocal(e);
    const h = pick(sx, sy);
    useSim.getState().select(h ? h.sel : null);
  };

  const zoom = (dir: 1 | -1) => {
    const ui = useUi.getState();
    const i = RANGE_SCALES_M.indexOf(ui.rangeScaleM);
    const idx = i < 0 ? 5 : Math.max(0, Math.min(RANGE_SCALES_M.length - 1, i + dir));
    ui.setView({ rangeScaleM: RANGE_SCALES_M[idx] });
  };

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoom(e.deltaY > 0 ? 1 : -1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const step = ringStep(rangeScaleM);
  const pxPerM = size.w ? Math.max(40, Math.min(size.w, size.h) / 2 - 26) / rangeScaleM : 0;
  return (
    <div className="flex h-full w-full flex-col">
      <div ref={wrapRef} className="relative min-h-0 w-full flex-1 overflow-hidden">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="img"
          aria-label={m.aria}
          className="block cursor-crosshair focus-visible:outline-offset-[-2px]"
          onMouseMove={onMove}
          onMouseDown={onDown}
          onMouseUp={onUp}
          onMouseLeave={() => {
            dragRef.current = null;
            setCursor(null);
            setHover(null);
            useSim.getState().setHover(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "+" || e.key === "=") zoom(-1);
            else if (e.key === "-") zoom(1);
            else if (e.key === "0") useUi.getState().resetView(getRunner()?.config.scan.instrumentedRangeM ?? 60_000);
          }}
        />
        {hover && (
          <div
            role="tooltip"
            className="pointer-events-none absolute z-10 rounded border border-line-strong bg-overlay/95 px-2 py-1 font-mono text-2xs leading-4 text-fg shadow-lg"
            style={{
              left: Math.min(hover.sx + 14, (xfRef.current.w || 400) - 230),
              top: hover.sy + 14,
            }}
          >
            {hover.lines.map((l, i) => (
              <div key={i} className={i === 0 ? "text-accent-strong" : "text-muted"}>
                {l}
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Sheet collar: a two-tone scale bar measured from the current zoom, and the cursor position. */}
      <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-line bg-surface px-3 py-1.5 font-cond text-xs text-muted tabular">
        <ScaleBar pxPerStep={step * pxPerM} step={rangeToDisplay(step, units.range)} unit={rangeUnitLabel(units.range)} label={m.scale} />
        {legend}
        <span className="ml-auto min-w-[10rem] text-right text-fg">{cursor ? `${m.cursor} ${fmtRange(cursor.r, units.range)}  ${fmtBearing(cursor.b)}` : `${m.cursor} —`}</span>
      </div>
    </div>
  );
}

/** Map-style scale bar: alternating ink and paper segments, one per ring step, graduated beneath. */
function ScaleBar({ pxPerStep, step, unit, label }: { pxPerStep: number; step: number; unit: string; label: string }) {
  if (!(pxPerStep > 6)) return null;
  const n = Math.max(1, Math.min(4, Math.floor(160 / pxPerStep)));
  return (
    <span className="inline-flex items-start gap-2 pt-0.5" role="img" aria-label={`${label}: ${+(n * step).toFixed(1)} ${unit}`}>
      <span className="relative inline-block pb-3.5" style={{ width: n * pxPerStep }}>
        <span className="flex h-1.5 border border-fg">
          {Array.from({ length: n }, (_, i) => (
            <span key={i} className={i % 2 === 0 ? "bg-fg" : "bg-surface"} style={{ width: pxPerStep }} />
          ))}
        </span>
        {Array.from({ length: n + 1 }, (_, i) => (
          <span key={i} aria-hidden className="absolute top-2.5 -translate-x-1/2 leading-none" style={{ left: i * pxPerStep }}>
            {+(i * step).toFixed(1)}
          </span>
        ))}
      </span>
      <span className="leading-none">{unit}</span>
    </span>
  );
}

function bracket(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  const l = s * 0.55;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const [dx, dy] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    ctx.moveTo(x + dx * s, y + dy * s - dy * l);
    ctx.lineTo(x + dx * s, y + dy * s);
    ctx.lineTo(x + dx * s - dx * l, y + dy * s);
  }
  ctx.stroke();
}

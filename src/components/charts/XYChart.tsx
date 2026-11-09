"use client";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { EmptyState, cx } from "@/components/ui/primitives";
import { messages, useMessages } from "@/i18n";

const M = messages({
  en: {
    empty: "No data for the current selection.",
    unavailable: "Chart unavailable",
    computing: "Computing…",
    noData: "No data",
    clearSelection: "Clear selection",
    aria: (title: string, y: string, x: string) => `${title}: ${y} versus ${x}`,
  },
  tr: {
    empty: "Geçerli seçim için veri yok.",
    unavailable: "Grafik kullanılamıyor",
    computing: "Hesaplanıyor…",
    noData: "Veri yok",
    clearSelection: "Seçimi temizle",
    aria: (title: string, y: string, x: string) => `${title}: ${x} karşısında ${y}`,
  },
});

export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

export interface XYPoint {
  x: number;
  y: number;
  id?: string;
}

export interface XYSeries {
  id: string;
  name: string;
  points: XYPoint[];
  kind: "line" | "scatter";
  color: string;
  dashed?: boolean;
  shape?: "circle" | "square" | "triangle";
}

export function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [];
  if (min === max) return [min];
  const span = max - min;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-6; v += step) out.push(+v.toFixed(10));
  return out;
}

const fmtTick = (v: number) => {
  const a = Math.abs(v);
  if (a >= 1000) return v.toFixed(0);
  if (a >= 100) return v.toFixed(0);
  if (a >= 10) return v.toFixed(1).replace(/\.0$/, "");
  if (a >= 1) return v.toFixed(2).replace(/0$/, "").replace(/\.0$/, "");
  return v.toPrecision(2);
};

export interface XYChartProps {
  title: string;
  purpose?: ReactNode;
  xLabel: string;
  xUnit: string;
  yLabel: string;
  yUnit: string;
  series: XYSeries[];
  height?: number;
  xDomain?: [number, number];
  yDomain?: [number, number];
  /** Highlighted x-range (synchronised selection). */
  selection?: [number, number] | null;
  onBrush?: (range: [number, number] | null) => void;
  /** Show the "Clear selection" action (selection came from a brush, not a default). */
  brushActive?: boolean;
  cursorX?: number | null;
  cursorLabel?: string;
  onPointClick?: (seriesId: string, p: XYPoint) => void;
  selectedPointId?: string | null;
  emptyText?: string;
  loading?: boolean;
  error?: string | null;
  formatX?: (v: number) => string;
  formatY?: (v: number) => string;
  actions?: ReactNode;
  className?: string;
}

export function XYChart({
  title,
  purpose,
  xLabel,
  xUnit,
  yLabel,
  yUnit,
  series,
  height = 200,
  xDomain,
  yDomain,
  selection,
  onBrush,
  brushActive,
  cursorX,
  cursorLabel,
  onPointClick,
  selectedPointId,
  emptyText,
  loading,
  error,
  formatX = fmtTick,
  formatY = fmtTick,
  actions,
  className,
}: XYChartProps) {
  const tm = useMessages(M);
  const [wrapRef, size] = useSize<HTMLDivElement>();
  const [hover, setHover] = useState<{ sx: number; sy: number; s: XYSeries; p: XYPoint } | null>(null);
  const [brush, setBrush] = useState<{ a: number; b: number } | null>(null);
  const m = { l: 52, r: 12, t: 8, b: 34 };
  const w = Math.max(100, size.w);
  const h = height;
  const iw = w - m.l - m.r;
  const ih = h - m.t - m.b;
  const total = series.reduce((s, x) => s + x.points.length, 0);

  const [x0, x1, y0, y1] = useMemo(() => {
    let xa = Infinity;
    let xb = -Infinity;
    let ya = Infinity;
    let yb = -Infinity;
    for (const s of series)
      for (const p of s.points) {
        if (p.x < xa) xa = p.x;
        if (p.x > xb) xb = p.x;
        if (p.y < ya) ya = p.y;
        if (p.y > yb) yb = p.y;
      }
    if (xDomain) [xa, xb] = xDomain;
    if (yDomain) [ya, yb] = yDomain;
    if (!Number.isFinite(xa)) [xa, xb] = [0, 1];
    if (!Number.isFinite(ya)) [ya, yb] = [0, 1];
    if (xa === xb) [xa, xb] = [xa - 1, xb + 1];
    if (ya === yb) [ya, yb] = [ya - 1, yb + 1];
    if (!yDomain) {
      const pad = (yb - ya) * 0.08;
      ya -= pad;
      yb += pad;
    }
    return [xa, xb, ya, yb];
  }, [series, xDomain, yDomain]);

  const sx = (x: number) => m.l + ((x - x0) / (x1 - x0)) * iw;
  const sy = (y: number) => m.t + ih - ((y - y0) / (y1 - y0)) * ih;
  const invX = (px: number) => x0 + ((px - m.l) / iw) * (x1 - x0);

  const nearest = (px: number, py: number) => {
    let best: { s: XYSeries; p: XYPoint; d: number } | null = null;
    for (const s of series) {
      for (const p of s.points) {
        const dx = sx(p.x) - px;
        const dy = s.kind === "line" ? 0 : sy(p.y) - py;
        const d = s.kind === "line" ? Math.abs(dx) : Math.hypot(dx, dy);
        if (!best || d < best.d) best = { s, p, d };
      }
    }
    return best && best.d < 24 ? best : null;
  };

  const local = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
    return { px: e.clientX - rect.left, py: e.clientY - rect.top };
  };

  const body = () => {
    if (error) return <EmptyState title={tm.unavailable}>{error}</EmptyState>;
    if (loading) return <div className="flex h-full items-center justify-center text-xs text-faint" aria-busy="true">{tm.computing}</div>;
    if (!total) return <EmptyState title={tm.noData}>{emptyText ?? tm.empty}</EmptyState>;
    return (
      <svg
        width={w}
        height={h}
        role="img"
        aria-label={tm.aria(title, `${yLabel} (${yUnit})`, `${xLabel} (${xUnit})`)}
        onMouseMove={(e) => {
          const { px, py } = local(e);
          if (brush) setBrush({ ...brush, b: px });
          const n = nearest(px, py);
          setHover(n ? { sx: sx(n.p.x), sy: sy(n.p.y), s: n.s, p: n.p } : null);
        }}
        onMouseLeave={() => {
          setHover(null);
          setBrush(null);
        }}
        onMouseDown={(e) => {
          if (!onBrush) return;
          const { px } = local(e);
          setBrush({ a: px, b: px });
        }}
        onMouseUp={(e) => {
          const { px, py } = local(e);
          if (brush && Math.abs(brush.b - brush.a) > 4 && onBrush) {
            const a = invX(Math.min(brush.a, brush.b));
            const b = invX(Math.max(brush.a, brush.b));
            onBrush([Math.max(x0, a), Math.min(x1, b)]);
          } else if (onPointClick) {
            const n = nearest(px, py);
            if (n) onPointClick(n.s.id, n.p);
          }
          setBrush(null);
        }}
        className={cx(onBrush || onPointClick ? "cursor-crosshair" : undefined)}
      >
        {/* grid */}
        {niceTicks(y0, y1, 4).map((t) => (
          <g key={`y${t}`}>
            <line x1={m.l} x2={m.l + iw} y1={sy(t)} y2={sy(t)} stroke="var(--chart-grid)" />
            <text x={m.l - 6} y={sy(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--chart-tick)" fontFamily="Barlow Semi Condensed, ui-sans-serif, sans-serif">
              {formatY(t)}
            </text>
          </g>
        ))}
        {niceTicks(x0, x1, Math.max(2, Math.floor(iw / 90))).map((t) => (
          <g key={`x${t}`}>
            <line x1={sx(t)} x2={sx(t)} y1={m.t} y2={m.t + ih} stroke="var(--chart-grid)" />
            <text x={sx(t)} y={m.t + ih + 14} textAnchor="middle" fontSize="11" fill="var(--chart-tick)" fontFamily="Barlow Semi Condensed, ui-sans-serif, sans-serif">
              {formatX(t)}
            </text>
          </g>
        ))}
        <rect x={m.l} y={m.t} width={iw} height={ih} fill="none" stroke="var(--chart-frame)" />
        <text x={m.l + iw / 2} y={h - 4} textAnchor="middle" fontSize="11" fill="var(--color-muted)">
          {xLabel} ({xUnit})
        </text>
        <text transform={`translate(12 ${m.t + ih / 2}) rotate(-90)`} textAnchor="middle" fontSize="11" fill="var(--color-muted)">
          {yLabel} ({yUnit})
        </text>
        {selection && (
          <rect
            x={sx(Math.max(x0, selection[0]))}
            y={m.t}
            width={Math.max(1, sx(Math.min(x1, selection[1])) - sx(Math.max(x0, selection[0])))}
            height={ih}
            fill="var(--color-select)"
            fillOpacity={0.12}
            stroke="var(--color-select)"
            strokeOpacity={0.5}
          />
        )}
        <defs>
          <clipPath id={`clip-${title.replace(/\W/g, "")}`}>
            <rect x={m.l} y={m.t} width={iw} height={ih} />
          </clipPath>
        </defs>
        <g clipPath={`url(#clip-${title.replace(/\W/g, "")})`}>
          {series.map((s) =>
            s.kind === "line" ? (
              <g key={s.id}>
                <polyline
                  fill="none"
                  stroke={s.color}
                  strokeWidth={1.4}
                  strokeDasharray={s.dashed ? "4 3" : undefined}
                  points={s.points.map((p) => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(" ")}
                />
                {s.points.length <= 40 && s.points.map((p, i) => <circle key={p.id ?? i} cx={sx(p.x)} cy={sy(p.y)} r={2.5} fill={s.color} />)}
              </g>
            ) : (
              <g key={s.id} fill={s.color}>
                {s.points.map((p, i) => {
                  const x = sx(p.x);
                  const y = sy(p.y);
                  const sel = p.id != null && p.id === selectedPointId;
                  const r = sel ? 4 : 2.2;
                  return s.shape === "square" ? (
                    <rect key={p.id ?? i} x={x - r} y={y - r} width={r * 2} height={r * 2} opacity={0.85} />
                  ) : s.shape === "triangle" ? (
                    <path key={p.id ?? i} d={`M${x},${y - r - 0.5}L${x + r},${y + r}L${x - r},${y + r}Z`} opacity={0.85} />
                  ) : (
                    <circle key={p.id ?? i} cx={x} cy={y} r={r} opacity={0.85} />
                  );
                })}
              </g>
            ),
          )}
          {selectedPointId &&
            series.flatMap((s) => s.points.filter((p) => p.id === selectedPointId).map((p) => (
              <circle key={`sel-${p.id}`} cx={sx(p.x)} cy={sy(p.y)} r={6} fill="none" stroke="var(--chart-cursor)" strokeWidth={1.5} />
            )))}
          {cursorX != null && cursorX >= x0 && cursorX <= x1 && (
            <g>
              <line x1={sx(cursorX)} x2={sx(cursorX)} y1={m.t} y2={m.t + ih} stroke="var(--chart-cursor)" strokeOpacity={0.6} strokeDasharray="3 3" />
              {cursorLabel && (
                <text x={sx(cursorX) + 4} y={m.t + 11} fontSize="10" fill="var(--color-fg)">
                  {cursorLabel}
                </text>
              )}
            </g>
          )}
          {brush && <rect x={Math.min(brush.a, brush.b)} y={m.t} width={Math.abs(brush.b - brush.a)} height={ih} fill="var(--color-select)" fillOpacity={0.15} />}
        </g>
        {hover && (
          <g pointerEvents="none">
            <circle cx={hover.sx} cy={hover.sy} r={4} fill="none" stroke="var(--chart-cursor)" />
          </g>
        )}
      </svg>
    );
  };

  return (
    <figure className={cx("min-w-0", className)}>
      <figcaption className="flex items-start justify-between gap-2 pb-1.5">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-fg">{title}</p>
          {purpose && <p className="text-2xs text-faint">{purpose}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {selection && onBrush && brushActive && (
            <button type="button" className="text-2xs text-accent hover:underline" onClick={() => onBrush(null)}>
              {tm.clearSelection}
            </button>
          )}
          {actions}
        </div>
      </figcaption>
      <div ref={wrapRef} className="relative" style={{ height: h }}>
        {size.w > 0 && body()}
        {hover && (
          <div
            className="pointer-events-none absolute z-10 rounded border border-line-strong bg-overlay/95 px-2 py-1 font-mono text-2xs text-fg shadow"
            style={{ left: Math.min(hover.sx + 10, w - 190), top: Math.max(0, hover.sy - 40) }}
          >
            <div style={{ color: hover.s.color }}>{hover.s.name}{hover.p.id ? ` · ${hover.p.id}` : ""}</div>
            <div className="text-muted">
              {xLabel}: {formatX(hover.p.x)} {xUnit}
            </div>
            <div className="text-muted">
              {yLabel}: {formatY(hover.p.y)} {yUnit}
            </div>
          </div>
        )}
      </div>
    </figure>
  );
}

"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { EmptyState } from "@/components/ui/primitives";
import { messages, useMessages } from "@/i18n";
import { niceTicks, useSize } from "./XYChart";

const M = messages({
  en: {
    noData: "No data",
    aria: (title: string, y: string, x: string, z: string) => `${title}: ${y} versus ${x}, colour = power (${z})`,
  },
  tr: {
    noData: "Veri yok",
    aria: (title: string, y: string, x: string, z: string) => `${title}: ${x} karşısında ${y}, renk = güç (${z})`,
  },
});

/** Ramp with steadily rising lightness in map inks: charcoal → sienna → paper. */
const RAMP: [number, number, number][] = [
  [21, 22, 19],
  [52, 42, 32],
  [112, 60, 34],
  [172, 92, 46],
  [221, 156, 98],
  [247, 233, 204],
];

function rampColor(v: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, v)) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(t));
  const f = t - i;
  const a = RAMP[i];
  const b = RAMP[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

export function Heatmap({
  title,
  purpose,
  xs,
  ys,
  values,
  xLabel,
  xUnit,
  yLabel,
  yUnit,
  zUnit,
  height = 220,
  dynamicRangeDb = 40,
  emptyText,
}: {
  title: string;
  purpose?: ReactNode;
  xs: number[];
  ys: number[];
  /** values[xIndex][yIndex] */
  values: number[][];
  xLabel: string;
  xUnit: string;
  yLabel: string;
  yUnit: string;
  zUnit: string;
  height?: number;
  dynamicRangeDb?: number;
  emptyText?: string;
}) {
  const tx = useMessages(M);
  const [wrapRef, size] = useSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState<{ x: number; y: number; px: number; py: number; z: number } | null>(null);
  const m = { l: 52, r: 54, t: 8, b: 34 };
  const w = Math.max(120, size.w);
  const iw = w - m.l - m.r;
  const ih = height - m.t - m.b;
  let zMax = -Infinity;
  for (const row of values) for (const v of row) if (v > zMax) zMax = v;
  const zMin = zMax - dynamicRangeDb;

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !values.length || iw <= 0) return;
    const nx = values.length;
    const ny = values[0].length;
    c.width = nx;
    c.height = ny;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const img = ctx.createImageData(nx, ny);
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) {
        const [r, g, b] = rampColor((values[i][j] - zMin) / (zMax - zMin));
        const k = ((ny - 1 - j) * nx + i) * 4;
        img.data[k] = r;
        img.data[k + 1] = g;
        img.data[k + 2] = b;
        img.data[k + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [values, zMin, zMax, iw]);

  const empty = !values.length || !xs.length;
  const sx = (x: number) => m.l + ((x - xs[0]) / (xs[xs.length - 1] - xs[0] || 1)) * iw;
  const sy = (y: number) => m.t + ih - ((y - ys[0]) / (ys[ys.length - 1] - ys[0] || 1)) * ih;

  return (
    <figure className="min-w-0">
      <figcaption className="pb-1.5">
        <p className="text-xs font-semibold text-fg">{title}</p>
        {purpose && <p className="text-2xs text-faint">{purpose}</p>}
      </figcaption>
      <div ref={wrapRef} className="relative" style={{ height }}>
        {empty ? (
          <EmptyState title={tx.noData}>{emptyText}</EmptyState>
        ) : (
          size.w > 0 && (
            <>
              <canvas
                ref={canvasRef}
                aria-hidden
                className="absolute"
                style={{ left: m.l, top: m.t, width: iw, height: ih, imageRendering: "pixelated" }}
              />
              <svg
                width={w}
                height={height}
                className="absolute inset-0"
                role="img"
                aria-label={tx.aria(title, `${yLabel} (${yUnit})`, `${xLabel} (${xUnit})`, zUnit)}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const px = e.clientX - rect.left;
                  const py = e.clientY - rect.top;
                  if (px < m.l || px > m.l + iw || py < m.t || py > m.t + ih) return setHover(null);
                  const i = Math.min(xs.length - 1, Math.max(0, Math.floor(((px - m.l) / iw) * xs.length)));
                  const j = Math.min(ys.length - 1, Math.max(0, Math.floor(((m.t + ih - py) / ih) * ys.length)));
                  setHover({ x: xs[i], y: ys[j], px, py, z: values[i][j] });
                }}
                onMouseLeave={() => setHover(null)}
              >
                <rect x={m.l} y={m.t} width={iw} height={ih} fill="none" stroke="var(--chart-frame)" />
                {niceTicks(ys[0], ys[ys.length - 1], 4).map((t) => (
                  <text key={`y${t}`} x={m.l - 6} y={sy(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--chart-tick)" fontFamily="Barlow Semi Condensed, ui-sans-serif, sans-serif">
                    {t}
                  </text>
                ))}
                {niceTicks(xs[0], xs[xs.length - 1], Math.max(2, Math.floor(iw / 90))).map((t) => (
                  <text key={`x${t}`} x={sx(t)} y={m.t + ih + 14} textAnchor="middle" fontSize="11" fill="var(--chart-tick)" fontFamily="Barlow Semi Condensed, ui-sans-serif, sans-serif">
                    {t}
                  </text>
                ))}
                <text x={m.l + iw / 2} y={height - 4} textAnchor="middle" fontSize="11" fill="var(--color-muted)">
                  {xLabel} ({xUnit})
                </text>
                <text transform={`translate(12 ${m.t + ih / 2}) rotate(-90)`} textAnchor="middle" fontSize="11" fill="var(--color-muted)">
                  {yLabel} ({yUnit})
                </text>
                {/* colour bar */}
                {Array.from({ length: 24 }, (_, i) => {
                  const [r, g, b] = rampColor(i / 23);
                  return <rect key={i} x={w - m.r + 10} y={m.t + ih - ((i + 1) / 24) * ih} width={10} height={ih / 24 + 0.5} fill={`rgb(${r},${g},${b})`} />;
                })}
                <text x={w - m.r + 24} y={m.t + 8} fontSize="10" fill="var(--chart-tick)" fontFamily="Barlow Semi Condensed, ui-sans-serif, sans-serif">
                  {zMax.toFixed(0)}
                </text>
                <text x={w - m.r + 24} y={m.t + ih} fontSize="10" fill="var(--chart-tick)" fontFamily="Barlow Semi Condensed, ui-sans-serif, sans-serif">
                  {zMin.toFixed(0)}
                </text>
                <text x={w - m.r + 24} y={m.t + ih / 2} fontSize="10" fill="var(--chart-tick)">
                  {zUnit}
                </text>
              </svg>
              {hover && (
                <div className="pointer-events-none absolute z-10 rounded border border-line-strong bg-overlay/95 px-2 py-1 font-mono text-2xs text-muted shadow" style={{ left: Math.min(hover.px + 10, w - 170), top: Math.max(0, hover.py - 44) }}>
                  <div>
                    {xLabel}: {hover.x.toFixed(2)} {xUnit}
                  </div>
                  <div>
                    {yLabel}: {hover.y.toFixed(2)} {yUnit}
                  </div>
                  <div className="text-fg">
                    {hover.z.toFixed(1)} {zUnit}
                  </div>
                </div>
              )}
            </>
          )
        )}
      </div>
    </figure>
  );
}

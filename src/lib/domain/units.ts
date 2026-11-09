/**
 * Shared display-formatting layer. All values are stored in canonical SI units
 * (see types.ts) and converted here only for presentation.
 */

export type RangeUnit = "km" | "nmi";
export type SpeedUnit = "mps" | "kn" | "kmh";

export interface DisplayUnits {
  range: RangeUnit;
  speed: SpeedUnit;
}

export const DEFAULT_UNITS: DisplayUnits = { range: "km", speed: "mps" };

const M_PER_NMI = 1852;
const MPS_PER_KN = 0.514444;

export const SPEED_OF_LIGHT = 299_792_458;
export const TICK_S = 0.1;

export function rangeToDisplay(m: number, unit: RangeUnit): number {
  return unit === "km" ? m / 1000 : m / M_PER_NMI;
}

export function rangeFromDisplay(v: number, unit: RangeUnit): number {
  return unit === "km" ? v * 1000 : v * M_PER_NMI;
}

export function rangeUnitLabel(unit: RangeUnit): string {
  return unit === "km" ? "km" : "NM";
}

export function speedToDisplay(mps: number, unit: SpeedUnit): number {
  if (unit === "kn") return mps / MPS_PER_KN;
  if (unit === "kmh") return mps * 3.6;
  return mps;
}

export function speedUnitLabel(unit: SpeedUnit): string {
  return unit === "kn" ? "kn" : unit === "kmh" ? "km/h" : "m/s";
}

export function fmtRange(m: number | null | undefined, unit: RangeUnit, digits = 2): string {
  if (m == null || !Number.isFinite(m)) return "—";
  return `${rangeToDisplay(m, unit).toFixed(digits)} ${rangeUnitLabel(unit)}`;
}

export function fmtSpeed(mps: number | null | undefined, unit: SpeedUnit, digits = 1, signed = false): string {
  if (mps == null || !Number.isFinite(mps)) return "—";
  const v = speedToDisplay(mps, unit);
  const s = v.toFixed(digits);
  return `${signed && v > 0 ? "+" : ""}${s} ${speedUnitLabel(unit)}`;
}

export function fmtBearing(deg: number | null | undefined, digits = 1): string {
  if (deg == null || !Number.isFinite(deg)) return "—";
  return `${normDeg(deg).toFixed(digits).padStart(digits + 4, "0")}°`;
}

export function fmtDb(db: number | null | undefined, digits = 1, unit = "dB"): string {
  if (db == null || !Number.isFinite(db)) return "—";
  return `${db.toFixed(digits)} ${unit}`;
}

/** Simulation time as T+HH:MM:SS.s */
export function fmtSimTime(t: number | null | undefined): string {
  if (t == null || !Number.isFinite(t)) return "—";
  const neg = t < 0;
  const abs = Math.abs(t);
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  const ss = s.toFixed(1).padStart(4, "0");
  return `${neg ? "T−" : "T+"}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${ss}`;
}

/** Compact duration such as 2m 30s */
export function fmtDuration(s: number): string {
  if (!Number.isFinite(s)) return "—";
  const m = Math.floor(s / 60);
  const r = Math.round(s % 60);
  if (m === 0) return `${r}s`;
  return r === 0 ? `${m}m` : `${m}m ${r}s`;
}

export function fmtNum(v: number | null | undefined, digits = 2, unit?: string): string {
  if (v == null || !Number.isFinite(v)) return "—";
  return unit ? `${v.toFixed(digits)} ${unit}` : v.toFixed(digits);
}

export function fmtPct(v: number | null | undefined, digits = 0): string {
  if (v == null || !Number.isFinite(v)) return "—";
  return `${(v * 100).toFixed(digits)}%`;
}

export function normDeg(d: number): number {
  const r = d % 360;
  return r < 0 ? r + 360 : r;
}

/** Signed smallest difference a − b in degrees, in (−180, 180]. */
export function deltaDeg(a: number, b: number): number {
  let d = normDeg(a) - normDeg(b);
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

export function bearingOf(x: number, y: number): number {
  return normDeg((Math.atan2(x, y) * 180) / Math.PI);
}

export function polarToXY(rangeM: number, bearingDeg: number): { x: number; y: number } {
  const b = (bearingDeg * Math.PI) / 180;
  return { x: rangeM * Math.sin(b), y: rangeM * Math.cos(b) };
}

/** True if bearing lies in the clockwise sector from `from` to `to` (inclusive of `to`). */
export function inSector(bearing: number, from: number, to: number): boolean {
  const width = normDeg(to - from);
  const off = normDeg(bearing - from);
  if (width === 0) return false;
  return off > 0 && off <= width;
}

/** True if bearing is within the clockwise arc [min, max] (handles wrap through north). */
export function inArc(bearing: number, min: number, max: number): boolean {
  const width = normDeg(max - min);
  const off = normDeg(bearing - min);
  return off <= width;
}

export function arcWidth(min: number, max: number): number {
  const w = normDeg(max - min);
  return w === 0 ? 360 : w;
}

export function tickToTime(tick: number): number {
  return Math.round(tick * TICK_S * 10) / 10;
}

export function timeToTick(t: number): number {
  return Math.round(t / TICK_S);
}

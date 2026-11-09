/**
 * Simplified, illustrative radar equations used by both the simulation engine and the
 * configuration "What changed?" predictions. These are textbook approximations chosen
 * for teaching; they are NOT an operational radar performance model.
 */
import type { ClutterPatch, JammerSpec, RadarConfig } from "@/lib/domain/types";
import { SPEED_OF_LIGHT, arcWidth } from "@/lib/domain/units";

/** Reference range for `detection.referenceSnrDb` (SNR of a 1 m² target at this range). */
export const REFERENCE_RANGE_M = 30_000;
/** Pulses per dwell for the default configuration; integration gain is relative to this. */
export const REFERENCE_PULSES = (1000 * 4 * 2) / 360;
export const REFERENCE_PULSE_WIDTH_US = 1;

export const dbToLin = (db: number) => Math.pow(10, db / 10);
export const linToDb = (lin: number) => 10 * Math.log10(lin);

export function rangeResolutionM(cfg: RadarConfig): number {
  return (SPEED_OF_LIGHT * cfg.waveform.pulseWidthUs * 1e-6) / 2;
}

export function unambiguousRangeM(cfg: RadarConfig): number {
  return SPEED_OF_LIGHT / (2 * cfg.waveform.prfHz);
}

export function dwellTimeS(cfg: RadarConfig): number {
  return (cfg.scan.scanPeriodS * cfg.scan.beamwidthDeg) / 360;
}

export function pulsesPerDwell(cfg: RadarConfig): number {
  return cfg.waveform.prfHz * dwellTimeS(cfg);
}

/** Illustrative integration gain relative to the default configuration, dB. */
export function integrationGainDb(cfg: RadarConfig): number {
  return linToDb(pulsesPerDwell(cfg) / REFERENCE_PULSES);
}

export function pulseEnergyGainDb(cfg: RadarConfig): number {
  return linToDb(cfg.waveform.pulseWidthUs / REFERENCE_PULSE_WIDTH_US);
}

/** Expected (mean) SNR in dB for a target with mean RCS `rcsM2` at range `rangeM`. */
export function expectedSnrDb(cfg: RadarConfig, rangeM: number, rcsM2: number): number {
  const r = Math.max(rangeM, 100);
  return (
    cfg.detection.referenceSnrDb +
    linToDb(Math.max(rcsM2, 1e-6)) -
    40 * Math.log10(r / REFERENCE_RANGE_M) +
    integrationGainDb(cfg) +
    pulseEnergyGainDb(cfg) -
    2 * cfg.environment.atmosphericLossDbPerKm * (r / 1000)
  );
}

export function pfa(cfg: RadarConfig): number {
  return Math.pow(10, cfg.detection.pfaExponent);
}

/** Swerling-1 single-look probability of detection: Pd = Pfa^(1 / (1 + SNR)). */
export function pdSwerling1(snrDb: number, pFalseAlarm: number): number {
  return Math.pow(pFalseAlarm, 1 / (1 + dbToLin(snrDb)));
}

export function probabilityOfDetection(cfg: RadarConfig, rangeM: number, rcsM2: number): number {
  return pdSwerling1(expectedSnrDb(cfg, rangeM, rcsM2), pfa(cfg));
}

/** Range measurement 1-σ, m: resolution / sqrt(2·SNR), scaled. */
export function rangeSigmaM(cfg: RadarConfig, snrDb: number): number {
  const snr = Math.max(dbToLin(snrDb), 1);
  return Math.max(5, (rangeResolutionM(cfg) / Math.sqrt(2 * snr)) * cfg.detection.measurementNoiseScale);
}

/** Bearing measurement 1-σ, degrees: beamwidth / (1.6·sqrt(2·SNR)), scaled. */
export function bearingSigmaDeg(cfg: RadarConfig, snrDb: number): number {
  const snr = Math.max(dbToLin(snrDb), 1);
  return Math.max(0.05, (cfg.scan.beamwidthDeg / (1.6 * Math.sqrt(2 * snr))) * cfg.detection.measurementNoiseScale);
}

export const RADIAL_VELOCITY_SIGMA_MPS = 1.5;

/** Number of range-bearing resolution cells in one full scan. */
export function resolutionCellsPerScan(cfg: RadarConfig): number {
  return (cfg.scan.instrumentedRangeM / rangeResolutionM(cfg)) * (360 / cfg.scan.beamwidthDeg);
}

export function expectedNoiseFalseAlarmsPerScan(cfg: RadarConfig): number {
  return pfa(cfg) * resolutionCellsPerScan(cfg);
}

export function clutterCells(cfg: RadarConfig, patch: ClutterPatch): number {
  const rMax = Math.min(patch.rangeMaxM, cfg.scan.instrumentedRangeM);
  const dr = Math.max(0, rMax - patch.rangeMinM);
  return (dr / rangeResolutionM(cfg)) * (arcWidth(patch.bearingMinDeg, patch.bearingMaxDeg) / cfg.scan.beamwidthDeg);
}

export function clutterCellPd(cfg: RadarConfig, patch: ClutterPatch): number {
  const cnr = patch.cnrDb - cfg.environment.clutterAttenuationDb;
  return pdSwerling1(cnr, pfa(cfg));
}

export function expectedClutterDetectionsPerScan(cfg: RadarConfig, patches: ClutterPatch[]): number {
  if (!cfg.environment.clutterEnabled) return 0;
  return patches.reduce((sum, p) => sum + clutterCells(cfg, p) * clutterCellPd(cfg, p), 0);
}

/** Largest range at which Pd ≥ pdTarget for the given RCS (bisection), or null if never reached. */
export function rangeForPd(cfg: RadarConfig, rcsM2: number, pdTarget: number): number | null {
  let lo = 100;
  let hi = 400_000;
  if (probabilityOfDetection(cfg, lo, rcsM2) < pdTarget) return null;
  if (probabilityOfDetection(cfg, hi, rcsM2) >= pdTarget) return hi;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (probabilityOfDetection(cfg, mid, rcsM2) >= pdTarget) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** Stability region of the α-β filter: 0 < α < 2 and 0 < β < 4 − 2α. */
export function alphaBetaStable(alpha: number, beta: number): boolean {
  return alpha > 0 && alpha < 2 && beta > 0 && beta < 4 - 2 * alpha;
}

export function minTimeToConfirmS(cfg: RadarConfig): number {
  return (cfg.tracking.confirmHits - 1) * cfg.scan.scanPeriodS;
}

export function coastTimeS(cfg: RadarConfig): number {
  return cfg.tracking.coastLimitScans * cfg.scan.scanPeriodS;
}

// ---------------------------------------------------------------------------
// Electronic attack and protection (illustrative)
// ---------------------------------------------------------------------------

export const DEFAULT_EP = { frequencyAgility: false, agileBandMHz: 200, sidelobeLevelDb: -30 };

export function epOf(cfg: RadarConfig) {
  return cfg.ep ?? DEFAULT_EP;
}

/** Radar antenna gain relative to the main-beam peak at `offDeg` from boresight, dB. */
export function radarAntennaGainDb(cfg: RadarConfig, offDeg: number): number {
  const main = -12 * Math.pow(Math.abs(offDeg) / cfg.scan.beamwidthDeg, 2);
  return Math.max(main, epOf(cfg).sidelobeLevelDb);
}

/**
 * Power a spot noise jammer loses when the radar hops over a wider band than the jammer covers:
 * the jammer must spread its power over the agile band, so less of it lands in each radar pulse.
 */
export function agilityLossDb(cfg: RadarConfig, jam: JammerSpec): number {
  const ep = epOf(cfg);
  if (!ep.frequencyAgility) return 0;
  return linToDb(Math.max(1, ep.agileBandMHz / Math.max(jam.bandwidthMHz, 1)));
}

/**
 * Jammer-to-noise ratio received by the radar, dB. Jamming travels one way (radar ← jammer),
 * so it falls with 1/R² while the target echo falls with 1/R⁴; that difference causes burn-through.
 */
export function jammerJnrDb(cfg: RadarConfig, jam: JammerSpec, jammerRangeM: number, offBoresightDeg: number): number {
  const r = Math.max(jammerRangeM, 100);
  return (
    jam.jnrRefDb -
    20 * Math.log10(r / REFERENCE_RANGE_M) +
    radarAntennaGainDb(cfg, offBoresightDeg) -
    agilityLossDb(cfg, jam) -
    cfg.environment.atmosphericLossDbPerKm * (r / 1000)
  );
}

/** Signal-to-(interference + noise) ratio given SNR and the total J/N, dB. */
export function sinrDb(snrDb: number, jnrDb: number | null): number {
  if (jnrDb == null) return snrDb;
  return snrDb - linToDb(1 + dbToLin(jnrDb));
}

/** Sum of several J/N contributions in dB (powers add), or null when there are none. */
export function sumJnrDb(values: number[]): number | null {
  if (!values.length) return null;
  return linToDb(values.reduce((s, v) => s + dbToLin(v), 0));
}

/**
 * Burn-through range of a self-protection jammer: the largest range at which the echo of the
 * jamming platform (mean RCS `rcsM2`) is detected with Pd ≥ `pdTarget` despite the jamming.
 */
export function burnThroughRangeM(cfg: RadarConfig, jam: JammerSpec, rcsM2: number, pdTarget = 0.5): number | null {
  const pd = (r: number) => pdSwerling1(sinrDb(expectedSnrDb(cfg, r, rcsM2), jammerJnrDb(cfg, jam, r, 0)), pfa(cfg));
  let lo = 200;
  let hi = 200_000;
  if (pd(lo) < pdTarget) return null;
  if (pd(hi) >= pdTarget) return hi;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (pd(mid) >= pdTarget) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** J/N above which the radar display shows a jamming strobe, dB. */
export const STROBE_JNR_DB = 3;

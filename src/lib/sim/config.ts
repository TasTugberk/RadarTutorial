import type { ClutterPatch, ConfigPath, ConfigValue, JammerSpec, RadarConfig } from "@/lib/domain/types";
import { fmtPct } from "@/lib/domain/units";
import {
  agilityLossDb,
  alphaBetaStable,
  burnThroughRangeM,
  epOf,
  coastTimeS,
  expectedClutterDetectionsPerScan,
  expectedNoiseFalseAlarmsPerScan,
  integrationGainDb,
  minTimeToConfirmS,
  probabilityOfDetection,
  pulseEnergyGainDb,
  pulsesPerDwell,
  rangeForPd,
  rangeResolutionM,
  unambiguousRangeM,
} from "./model";

export const DEFAULT_CONFIG: RadarConfig = {
  scan: { scanPeriodS: 4, beamwidthDeg: 2, instrumentedRangeM: 60_000 },
  waveform: { pulseWidthUs: 1, prfHz: 1000 },
  detection: { referenceSnrDb: 15, pfaExponent: -6, measurementNoiseScale: 1 },
  tracking: {
    confirmHits: 3,
    confirmWindow: 4,
    coastLimitScans: 3,
    gateRadiusM: 1200,
    maxTargetSpeedMps: 320,
    alpha: 0.6,
    beta: 0.25,
  },
  environment: { clutterEnabled: true, clutterAttenuationDb: 25, atmosphericLossDbPerKm: 0.01 },
  esm: { sensitivityDbm: -85, aoaSigmaDeg: 2 },
  ep: { frequencyAgility: false, agileBandMHz: 200, sidelobeLevelDb: -30 },
};

export type ParamGroup = "scan" | "waveform" | "detection" | "tracking" | "environment" | "esm" | "ep";

export const PARAM_GROUPS: { id: ParamGroup; title: string; description: string }[] = [
  {
    id: "scan",
    title: "Display & scan behaviour",
    description: "Antenna rotation and coverage of the simulated surveillance radar.",
  },
  {
    id: "waveform",
    title: "Illustrative waveform",
    description: "Simplified pulse parameters. They set range resolution, ambiguity and integration gain.",
  },
  {
    id: "detection",
    title: "Detection model",
    description: "Swerling-1 threshold detection: Pd = Pfa^(1/(1+SNR)). Measurement noise derives from SNR.",
  },
  {
    id: "tracking",
    title: "Track management",
    description: "Greedy nearest-neighbour association, α-β filter and M-of-N confirmation.",
  },
  {
    id: "environment",
    title: "Environment & clutter",
    description: "Scenario clutter patches, the clutter filter and a simple atmospheric loss term.",
  },
  {
    id: "esm",
    title: "Passive receiver (PDW-style records)",
    description: "Co-located synthetic receiver that records pulses from emitter-carrying targets.",
  },
  {
    id: "ep",
    title: "Electronic protection",
    description: "Counter-measures that reduce the effect of noise jamming on the radar.",
  },
];

export interface ParamDef {
  path: ConfigPath;
  group: ParamGroup;
  label: string;
  unit: string;
  kind: "number" | "integer" | "boolean";
  min?: number;
  max?: number;
  step?: number;
  description: string;
  effect: string;
}

export const PARAM_DEFS: ParamDef[] = [
  {
    path: "scan.scanPeriodS",
    group: "scan",
    label: "Scan period",
    unit: "s",
    kind: "number",
    min: 1,
    max: 12,
    step: 0.5,
    description: "Time for one full 360° antenna rotation (revisit interval).",
    effect: "Longer periods give more pulses per dwell (higher SNR) but slower track updates.",
  },
  {
    path: "scan.beamwidthDeg",
    group: "scan",
    label: "Azimuth beamwidth",
    unit: "°",
    kind: "number",
    min: 0.5,
    max: 10,
    step: 0.1,
    description: "3 dB beamwidth. Sets bearing accuracy and the number of azimuth cells.",
    effect: "Wider beams integrate more pulses but measure bearing less precisely.",
  },
  {
    path: "scan.instrumentedRangeM",
    group: "scan",
    label: "Instrumented range",
    unit: "m",
    kind: "number",
    min: 10_000,
    max: 150_000,
    step: 5_000,
    description: "Maximum range processed by the detection model.",
    effect: "Targets beyond this range produce no detections. More range cells also means more noise false alarms.",
  },
  {
    path: "waveform.pulseWidthUs",
    group: "waveform",
    label: "Pulse width",
    unit: "µs",
    kind: "number",
    min: 0.1,
    max: 20,
    step: 0.1,
    description: "Uncompressed pulse width. Range resolution = c·τ/2.",
    effect: "Longer pulses add energy (SNR), but targets closer together than c·τ/2 merge into one detection.",
  },
  {
    path: "waveform.prfHz",
    group: "waveform",
    label: "Pulse repetition frequency",
    unit: "Hz",
    kind: "number",
    min: 300,
    max: 5000,
    step: 50,
    description: "Pulses per second. Unambiguous range = c/(2·PRF).",
    effect: "Higher PRF gives more pulses per dwell, but echoes beyond the unambiguous range fold to shorter apparent ranges.",
  },
  {
    path: "detection.referenceSnrDb",
    group: "detection",
    label: "Reference SNR (1 m² at 30 km)",
    unit: "dB",
    kind: "number",
    min: 0,
    max: 35,
    step: 0.5,
    description: "Lumped sensitivity term of the illustrative radar equation (power, gain, losses).",
    effect: "Raises or lowers SNR for every target by the same amount.",
  },
  {
    path: "detection.pfaExponent",
    group: "detection",
    label: "Pfa exponent (log₁₀)",
    unit: "",
    kind: "number",
    min: -9,
    max: -3,
    step: 0.5,
    description: "Probability of false alarm per resolution cell = 10^x. This sets the detection threshold.",
    effect: "Higher Pfa means a lower threshold: more detections of weak targets and more noise and clutter detections.",
  },
  {
    path: "detection.measurementNoiseScale",
    group: "detection",
    label: "Measurement noise scale",
    unit: "×",
    kind: "number",
    min: 0,
    max: 5,
    step: 0.1,
    description: "Multiplier on the SNR-derived range and bearing measurement noise.",
    effect: "Scales the scatter of detections around the true target position.",
  },
  {
    path: "tracking.confirmHits",
    group: "tracking",
    label: "Confirmation hits (M)",
    unit: "hits",
    kind: "integer",
    min: 1,
    max: 8,
    step: 1,
    description: "A tentative track is confirmed after M associated detections within N opportunities.",
    effect: "Larger M suppresses false tracks but delays confirmation of real ones.",
  },
  {
    path: "tracking.confirmWindow",
    group: "tracking",
    label: "Confirmation window (N)",
    unit: "scans",
    kind: "integer",
    min: 1,
    max: 10,
    step: 1,
    description: "Number of scan opportunities in which the M hits must occur.",
    effect: "Larger N tolerates missed detections during initiation, but keeps false tentative tracks alive longer.",
  },
  {
    path: "tracking.coastLimitScans",
    group: "tracking",
    label: "Coast limit",
    unit: "scans",
    kind: "integer",
    min: 1,
    max: 10,
    step: 1,
    description: "Consecutive missed updates before a confirmed track is declared lost.",
    effect: "Higher limits keep tracks through detection gaps but also keep dead tracks alive longer.",
  },
  {
    path: "tracking.gateRadiusM",
    group: "tracking",
    label: "Association gate radius",
    unit: "m",
    kind: "number",
    min: 100,
    max: 5000,
    step: 50,
    description: "Max distance between predicted track position and a detection for association (expands while coasting).",
    effect: "Small gates miss manoeuvring targets. Large gates increase mis-association between nearby objects.",
  },
  {
    path: "tracking.maxTargetSpeedMps",
    group: "tracking",
    label: "Max target speed (initiation)",
    unit: "m/s",
    kind: "number",
    min: 20,
    max: 600,
    step: 10,
    description: "Speed bound for the second-detection gate of a new tentative track.",
    effect: "Larger values let fast targets initiate, but more clutter pairs initiate too.",
  },
  {
    path: "tracking.alpha",
    group: "tracking",
    label: "Filter α (position gain)",
    unit: "",
    kind: "number",
    min: 0.05,
    max: 1.5,
    step: 0.05,
    description: "Weight of the measurement residual applied to the position estimate.",
    effect: "Higher α follows measurements closely (noisier estimate, faster response).",
  },
  {
    path: "tracking.beta",
    group: "tracking",
    label: "Filter β (velocity gain)",
    unit: "",
    kind: "number",
    min: 0.01,
    max: 2,
    step: 0.01,
    description: "Weight of the residual applied to the velocity estimate (divided by Δt).",
    effect: "Higher β adapts velocity faster after manoeuvres but amplifies noise.",
  },
  {
    path: "environment.clutterEnabled",
    group: "environment",
    label: "Clutter model enabled",
    unit: "",
    kind: "boolean",
    description: "Enable detections generated from the scenario's clutter patches.",
    effect: "Disabling removes all clutter-originated detections.",
  },
  {
    path: "environment.clutterAttenuationDb",
    group: "environment",
    label: "Clutter filter attenuation",
    unit: "dB",
    kind: "number",
    min: 0,
    max: 50,
    step: 1,
    description: "Illustrative clutter suppression (MTI-like) applied to the clutter-to-noise ratio.",
    effect: "More attenuation means fewer clutter detections. The model does not attenuate slow real targets.",
  },
  {
    path: "environment.atmosphericLossDbPerKm",
    group: "environment",
    label: "Atmospheric loss (one-way)",
    unit: "dB/km",
    kind: "number",
    min: 0,
    max: 0.2,
    step: 0.005,
    description: "One-way loss per kilometre, applied over the two-way path; grows with range.",
    effect: "Reduces SNR of distant targets more than near ones.",
  },
  {
    path: "esm.sensitivityDbm",
    group: "esm",
    label: "Receiver sensitivity",
    unit: "dBm",
    kind: "number",
    min: -110,
    max: -50,
    step: 1,
    description: "Pulses arriving below this power are not recorded as PDW-style records.",
    effect: "Lower values record weaker pulses (e.g. emitter sidelobes).",
  },
  {
    path: "esm.aoaSigmaDeg",
    group: "esm",
    label: "AOA measurement σ",
    unit: "°",
    kind: "number",
    min: 0.1,
    max: 10,
    step: 0.1,
    description: "1-σ noise of the angle-of-arrival field in PDW-style records.",
    effect: "Larger values spread the AOA scatter plot and make it harder to separate emitters at close bearings.",
  },
  {
    path: "ep.frequencyAgility",
    group: "ep",
    label: "Frequency agility",
    unit: "",
    kind: "boolean",
    description: "The radar changes frequency from pulse to pulse across the agile band.",
    effect: "A spot noise jammer cannot follow, so it must spread its power over the whole band. Less jamming lands in each pulse and burn-through happens at longer range.",
  },
  {
    path: "ep.agileBandMHz",
    group: "ep",
    label: "Agile bandwidth",
    unit: "MHz",
    kind: "number",
    min: 20,
    max: 1000,
    step: 10,
    description: "Width of the band the radar hops over when frequency agility is on.",
    effect: "A wider band dilutes a spot jammer further (only while agility is on).",
  },
  {
    path: "ep.sidelobeLevelDb",
    group: "ep",
    label: "Antenna sidelobe level",
    unit: "dB",
    kind: "number",
    min: -50,
    max: -13,
    step: 1,
    description: "Gain of the radar antenna outside its main beam, relative to the peak.",
    effect: "Lower sidelobes let less jamming in from other directions, so a stand-off jammer affects fewer bearings.",
  },
];

export const PARAM_BY_PATH = new Map(PARAM_DEFS.map((d) => [d.path, d]));

export function getParam(cfg: RadarConfig, path: ConfigPath): ConfigValue {
  const [g, k] = path.split(".") as [keyof RadarConfig, string];
  // Groups added later (ep) may be missing from older saved scenarios; fall back to defaults.
  return ((cfg[g] ?? DEFAULT_CONFIG[g]) as Record<string, ConfigValue>)[k];
}

export function setParam(cfg: RadarConfig, path: ConfigPath, value: ConfigValue): RadarConfig {
  const [g, k] = path.split(".") as [keyof RadarConfig, string];
  return { ...cfg, [g]: { ...((cfg[g] ?? DEFAULT_CONFIG[g]) as object), [k]: value } } as RadarConfig;
}

export function cloneConfig(cfg: RadarConfig): RadarConfig {
  return JSON.parse(JSON.stringify(cfg)) as RadarConfig;
}

/** Why a single parameter value is invalid (structured, so the UI can localize the message). */
export type ParamValueProblem =
  | { code: "unknown" }
  | { code: "boolean" }
  | { code: "number" }
  | { code: "integer" }
  | { code: "min"; limit: number; unit: string }
  | { code: "max"; limit: number; unit: string };

/** Structured cause of a configuration issue; `message` is the English text built from it. */
export type ConfigIssueDetail =
  | { code: "param"; problem: ParamValueProblem }
  | { code: "confirmExceedsWindow" }
  | { code: "filterUnstable" }
  | { code: "rangeFolds"; unambiguousKm: string }
  | { code: "falseAlarmCap" };

export interface ValidationIssue {
  path: ConfigPath | "config";
  severity: "error" | "warning";
  message: string;
  detail?: ConfigIssueDetail;
}

export function checkParamValue(path: ConfigPath, value: unknown): ParamValueProblem | null {
  const def = PARAM_BY_PATH.get(path);
  if (!def) return { code: "unknown" };
  if (def.kind === "boolean") return typeof value === "boolean" ? null : { code: "boolean" };
  if (typeof value !== "number" || !Number.isFinite(value)) return { code: "number" };
  if (def.kind === "integer" && !Number.isInteger(value)) return { code: "integer" };
  if (def.min != null && value < def.min) return { code: "min", limit: def.min, unit: def.unit };
  if (def.max != null && value > def.max) return { code: "max", limit: def.max, unit: def.unit };
  return null;
}

/** English text of a parameter value problem. */
export function paramProblemMessage(path: ConfigPath, p: ParamValueProblem): string {
  switch (p.code) {
    case "unknown":
      return `Unknown parameter "${path}".`;
    case "boolean":
      return "Expected true or false.";
    case "number":
      return "Enter a number.";
    case "integer":
      return "Enter a whole number.";
    case "min":
      return `Minimum is ${p.limit}${p.unit ? " " + p.unit : ""}.`;
    case "max":
      return `Maximum is ${p.limit}${p.unit ? " " + p.unit : ""}.`;
  }
}

export function validateParamValue(path: ConfigPath, value: unknown): string | null {
  const p = checkParamValue(path, value);
  return p ? paramProblemMessage(path, p) : null;
}

export function validateConfig(cfg: RadarConfig): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const def of PARAM_DEFS) {
    const problem = checkParamValue(def.path, getParam(cfg, def.path));
    if (problem)
      issues.push({ path: def.path, severity: "error", message: `${def.label}: ${paramProblemMessage(def.path, problem)}`, detail: { code: "param", problem } });
  }
  if (cfg.tracking.confirmHits > cfg.tracking.confirmWindow) {
    issues.push({
      path: "tracking.confirmHits",
      severity: "error",
      message: "Confirmation hits (M) cannot exceed the confirmation window (N).",
      detail: { code: "confirmExceedsWindow" },
    });
  }
  if (!alphaBetaStable(cfg.tracking.alpha, cfg.tracking.beta)) {
    issues.push({
      path: "tracking.beta",
      severity: "error",
      message: "α-β filter is unstable: require 0 < α < 2 and 0 < β < 4 − 2α.",
      detail: { code: "filterUnstable" },
    });
  }
  const rua = unambiguousRangeM(cfg);
  if (rua < cfg.scan.instrumentedRangeM) {
    const unambiguousKm = (rua / 1000).toFixed(1);
    issues.push({
      path: "waveform.prfHz",
      severity: "warning",
      message: `Unambiguous range ${unambiguousKm} km is shorter than the instrumented range; echoes beyond it will fold.`,
      detail: { code: "rangeFolds", unambiguousKm },
    });
  }
  if (expectedNoiseFalseAlarmsPerScan(cfg) > 25) {
    issues.push({
      path: "detection.pfaExponent",
      severity: "warning",
      message: "Expected noise false alarms exceed 25 per scan; the detection store will cap output per tick.",
      detail: { code: "falseAlarmCap" },
    });
  }
  return issues;
}

export interface PredictedEffect {
  label: string;
  before: string;
  after: string;
}

export interface ChangeSummary {
  path: ConfigPath;
  label: string;
  oldValue: ConfigValue;
  newValue: ConfigValue;
  effects: PredictedEffect[];
  /** Text shown when the model cannot quantify the effect. */
  qualitative: string | null;
}

/** English labels of model-derived effects (stored in PARAMETER_CHANGED payloads as is). */
export const EFFECT_LABELS = {
  pdRef: "Pd, 1 m² target at 30 km",
  r50: "Range where Pd = 50 % (1 m²)",
  noiseFa: "Noise false alarms / scan",
  clutterDet: "Clutter detections / scan (scenario patches)",
  rangeRes: "Range resolution",
  unambRange: "Unambiguous range",
  pulses: "Pulses per dwell",
  gain: "Integration + pulse-energy gain",
  revisit: "Revisit interval",
  confirmTime: "Minimum time to confirm",
  coastTime: "Coast time before loss",
  stability: "Filter stability",
  initGate: "Initiation gate (1 scan)",
  burnThrough: "Burn-through range (reference spot jammer on a 5 m² target)",
  agilityReduction: "Jamming reduction from agility",
  sidelobeJamming: "Jamming entering through sidelobes",
} as const;

/** Fixed English value words that can appear in effect before/after columns. */
export const EFFECT_WORDS = { never: "never", stable: "stable", unstable: "unstable" } as const;

/** English texts used when the model cannot quantify a change. */
export const QUALITATIVE_TEXTS = {
  unpredictable:
    "The model cannot predict this effect quantitatively. Observe association events, innovations and track continuity after the change.",
  esm: "This changes PDW-style record generation only (record count and AOA spread). The model does not predict a numeric summary.",
  none: "No calculated effect for this parameter. Observe the session to see its behaviour.",
} as const;

const km = (m: number | null) => (m == null ? EFFECT_WORDS.never : `${(m / 1000).toFixed(1)} km`);
const f1 = (v: number) => v.toFixed(1);
const f2 = (v: number) => v.toFixed(2);

/**
 * Compute model-derived observable effects of a parameter change.
 * Only effects the model can actually calculate are reported; otherwise `qualitative` explains.
 */
export function summarizeChange(
  before: RadarConfig,
  path: ConfigPath,
  newValue: ConfigValue,
  patches: ClutterPatch[] = [],
): ChangeSummary {
  const after = setParam(before, path, newValue);
  const def = PARAM_BY_PATH.get(path);
  const effects: PredictedEffect[] = [];
  const add = (label: string, a: string, b: string) => {
    if (a !== b) effects.push({ label, before: a, after: b });
  };
  const pdRef = (c: RadarConfig) => fmtPct(probabilityOfDetection(c, 30_000, 1), 1);
  const r50 = (c: RadarConfig) => km(rangeForPd(c, 1, 0.5));

  switch (path.split(".")[0]) {
    case "scan":
    case "waveform":
    case "detection":
    case "environment":
      add(EFFECT_LABELS.pdRef, pdRef(before), pdRef(after));
      add(EFFECT_LABELS.r50, r50(before), r50(after));
      add(EFFECT_LABELS.noiseFa, f2(expectedNoiseFalseAlarmsPerScan(before)), f2(expectedNoiseFalseAlarmsPerScan(after)));
      if (patches.length)
        add(
          EFFECT_LABELS.clutterDet,
          f1(expectedClutterDetectionsPerScan(before, patches)),
          f1(expectedClutterDetectionsPerScan(after, patches)),
        );
      add(EFFECT_LABELS.rangeRes, `${f1(rangeResolutionM(before))} m`, `${f1(rangeResolutionM(after))} m`);
      add(EFFECT_LABELS.unambRange, km(unambiguousRangeM(before)), km(unambiguousRangeM(after)));
      add(EFFECT_LABELS.pulses, f1(pulsesPerDwell(before)), f1(pulsesPerDwell(after)));
      add(
        EFFECT_LABELS.gain,
        `${f1(integrationGainDb(before) + pulseEnergyGainDb(before))} dB`,
        `${f1(integrationGainDb(after) + pulseEnergyGainDb(after))} dB`,
      );
      add(EFFECT_LABELS.revisit, `${f1(before.scan.scanPeriodS)} s`, `${f1(after.scan.scanPeriodS)} s`);
      break;
    case "tracking":
      add(EFFECT_LABELS.confirmTime, `${f1(minTimeToConfirmS(before))} s`, `${f1(minTimeToConfirmS(after))} s`);
      add(EFFECT_LABELS.coastTime, `${f1(coastTimeS(before))} s`, `${f1(coastTimeS(after))} s`);
      add(
        EFFECT_LABELS.stability,
        alphaBetaStable(before.tracking.alpha, before.tracking.beta) ? EFFECT_WORDS.stable : EFFECT_WORDS.unstable,
        alphaBetaStable(after.tracking.alpha, after.tracking.beta) ? EFFECT_WORDS.stable : EFFECT_WORDS.unstable,
      );
      add(
        EFFECT_LABELS.initGate,
        `${f1((before.tracking.maxTargetSpeedMps * before.scan.scanPeriodS) / 1000)} km`,
        `${f1((after.tracking.maxTargetSpeedMps * after.scan.scanPeriodS) / 1000)} km`,
      );
      break;
    case "ep": {
      const ref: JammerSpec = { id: "ref", label: "", platformId: "", technique: "noise", jnrRefDb: 16, bandwidthMHz: 20, startS: 0, endS: null };
      add(EFFECT_LABELS.burnThrough, km(burnThroughRangeM(before, ref, 5)), km(burnThroughRangeM(after, ref, 5)));
      add(EFFECT_LABELS.agilityReduction, `${f1(agilityLossDb(before, ref))} dB`, `${f1(agilityLossDb(after, ref))} dB`);
      add(EFFECT_LABELS.sidelobeJamming, `${f1(epOf(before).sidelobeLevelDb)} dB`, `${f1(epOf(after).sidelobeLevelDb)} dB`);
      break;
    }
    default:
      break;
  }

  let qualitative: string | null = null;
  if (effects.length === 0) {
    qualitative =
      path === "tracking.gateRadiusM" || path === "tracking.alpha" || path === "tracking.beta"
        ? QUALITATIVE_TEXTS.unpredictable
        : path.startsWith("esm.")
          ? QUALITATIVE_TEXTS.esm
          : QUALITATIVE_TEXTS.none;
  }
  return { path, label: def?.label ?? path, oldValue: getParam(before, path), newValue, effects, qualitative };
}

/** Parameters whose value differs between two configurations. */
export function diffConfig(base: RadarConfig, other: RadarConfig): { def: ParamDef; from: ConfigValue; to: ConfigValue }[] {
  return PARAM_DEFS.filter((d) => getParam(base, d.path) !== getParam(other, d.path)).map((d) => ({
    def: d,
    from: getParam(base, d.path),
    to: getParam(other, d.path),
  }));
}

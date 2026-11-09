/**
 * Synthetic I/Q model for PDW-style records (documented simplification):
 *  - The receiver channelises RF into 16 MHz channels. A record is analysed in the channel
 *    containing its measured RF, as complex baseband sampled at 40 MS/s.
 *  - The pulse is rectangular with the record's measured PW, and is placed 2 µs into the capture window.
 *  - The intrapulse modulation comes from the emitter profile: none (tone), LFM (linear chirp) or Barker-13.
 *  - Amplitude is set by the record's PA relative to a fixed −100 dBm receiver noise floor.
 *  - Noise is complex white Gaussian, seeded from the record ID, so the same record always
 *    yields the same samples.
 * The model ignores multipath, receiver non-linearity, filtering and quantisation.
 */
import type { EmitterProfile, PdwRecord } from "@/lib/domain/types";
import { createRng, hashString } from "./rng";

export const IQ_SAMPLE_RATE_HZ = 40e6;
export const CHANNEL_WIDTH_MHZ = 16;
export const NOISE_FLOOR_DBM = -100;
export const CAPTURE_GUARD_US = 2;
const BARKER13 = [1, 1, 1, 1, 1, -1, -1, 1, 1, -1, 1, -1, 1];

export interface IqCapture {
  recordId: string;
  fsHz: number;
  channelCenterMHz: number;
  offsetMHz: number;
  snrDb: number;
  pulseStartUs: number;
  pulseWidthUs: number;
  i: Float64Array;
  q: Float64Array;
  modulation: EmitterProfile["modulation"];
}

export function channelCenterMHz(rfMHz: number): number {
  return Math.floor(rfMHz / CHANNEL_WIDTH_MHZ) * CHANNEL_WIDTH_MHZ + CHANNEL_WIDTH_MHZ / 2;
}

export function synthesizeIq(rec: PdwRecord, emitter: EmitterProfile | undefined): IqCapture {
  const fs = IQ_SAMPLE_RATE_HZ;
  const pw = rec.pwUs;
  const totalUs = pw + 2 * CAPTURE_GUARD_US;
  const n = Math.round((totalUs * 1e-6) * fs);
  const center = channelCenterMHz(rec.rfMHz);
  const offsetHz = (rec.rfMHz - center) * 1e6;
  const snrDb = rec.paDbm - NOISE_FLOOR_DBM;
  const amp = Math.sqrt(Math.pow(10, snrDb / 10));
  const rng = createRng(hashString(rec.id));
  const i = new Float64Array(n);
  const q = new Float64Array(n);
  const modulation = emitter?.modulation ?? rec.modulation;
  const bw = (emitter?.lfmBandwidthMHz ?? 0) * 1e6;
  const pwS = pw * 1e-6;
  const startS = CAPTURE_GUARD_US * 1e-6;
  for (let k = 0; k < n; k++) {
    const t = k / fs;
    let si = 0;
    let sq = 0;
    const tp = t - startS;
    if (tp >= 0 && tp < pwS) {
      let phase: number;
      if (modulation === "lfm") {
        const k2 = bw / pwS;
        phase = 2 * Math.PI * ((offsetHz - bw / 2) * tp + 0.5 * k2 * tp * tp);
      } else {
        phase = 2 * Math.PI * offsetHz * tp;
      }
      let a = amp;
      if (modulation === "barker13") {
        const chip = Math.min(12, Math.floor((tp / pwS) * 13));
        a *= BARKER13[chip];
      }
      si = a * Math.cos(phase);
      sq = a * Math.sin(phase);
    }
    i[k] = si + rng.normal() * Math.SQRT1_2;
    q[k] = sq + rng.normal() * Math.SQRT1_2;
  }
  return { recordId: rec.id, fsHz: fs, channelCenterMHz: center, offsetMHz: offsetHz / 1e6, snrDb, pulseStartUs: CAPTURE_GUARD_US, pulseWidthUs: pw, i, q, modulation };
}

/** In-place iterative radix-2 FFT. Length must be a power of two. */
export function fft(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  if (n & (n - 1)) throw new Error("FFT length must be a power of two");
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1;
      let ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ar = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const ai = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k + len / 2] = re[i + k] - ar;
        im[i + k + len / 2] = im[i + k] - ai;
        re[i + k] += ar;
        im[i + k] += ai;
        const ncr = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = ncr;
      }
    }
  }
}

export const nextPow2 = (n: number) => 1 << Math.ceil(Math.log2(Math.max(2, n)));

const hann = (k: number, n: number) => 0.5 - 0.5 * Math.cos((2 * Math.PI * k) / (n - 1));

export interface Spectrum {
  freqMHz: number[];
  powerDb: number[];
}

/** Hann-windowed, zero-padded power spectrum of the capture, fft-shifted; frequency relative to channel centre. */
export function spectrum(cap: IqCapture): Spectrum {
  const n = nextPow2(cap.i.length);
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  for (let k = 0; k < cap.i.length; k++) {
    const w = hann(k, cap.i.length);
    re[k] = cap.i[k] * w;
    im[k] = cap.q[k] * w;
  }
  fft(re, im);
  const freqMHz: number[] = [];
  const powerDb: number[] = [];
  for (let k = 0; k < n; k++) {
    const idx = (k + n / 2) % n;
    freqMHz.push(((k - n / 2) * cap.fsHz) / n / 1e6);
    const p = (re[idx] ** 2 + im[idx] ** 2) / cap.i.length;
    powerDb.push(10 * Math.log10(p + 1e-12));
  }
  return { freqMHz, powerDb };
}

export interface Spectrogram {
  timesUs: number[];
  freqMHz: number[];
  /** [timeIndex][freqIndex] power in dB. */
  powerDb: number[][];
}

export function spectrogram(cap: IqCapture, win = 64, hop = 16): Spectrogram {
  const timesUs: number[] = [];
  const powerDb: number[][] = [];
  const freqMHz: number[] = [];
  for (let k = 0; k < win; k++) freqMHz.push(((k - win / 2) * cap.fsHz) / win / 1e6);
  for (let start = 0; start + win <= cap.i.length; start += hop) {
    const re = new Float64Array(win);
    const im = new Float64Array(win);
    for (let k = 0; k < win; k++) {
      const w = hann(k, win);
      re[k] = cap.i[start + k] * w;
      im[k] = cap.q[start + k] * w;
    }
    fft(re, im);
    const row: number[] = [];
    for (let k = 0; k < win; k++) {
      const idx = (k + win / 2) % win;
      row.push(10 * Math.log10((re[idx] ** 2 + im[idx] ** 2) / win + 1e-12));
    }
    powerDb.push(row);
    timesUs.push(((start + win / 2) / cap.fsHz) * 1e6);
  }
  return { timesUs, freqMHz, powerDb };
}

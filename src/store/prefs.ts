"use client";
/**
 * Persisted user preferences, library extensions, saved sessions and training progress.
 * Stored in localStorage (client-only application; see README "Persistence").
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { EmitterProfile, Id, SavedSession, Scenario, TargetProfile } from "@/lib/domain/types";
import type { DisplayUnits } from "@/lib/domain/units";
import { type Locale, defaultLocale } from "@/i18n";

export interface ScenarioResult {
  id: Id;
  scenarioId: Id;
  scenarioName: string;
  sessionId: Id;
  completedAt: string;
  durationS: number;
  objectivesMet: number;
  objectivesTotal: number;
  expectedMet: number;
  expectedTotal: number;
  summary: { confirmedTrueTracks: number; falseConfirmedTracks: number; falseDetections: number; idSwaps: number };
  conceptsPracticed: string[];
}

export interface RecentInspection {
  kind: string;
  id: Id;
  sessionId: Id;
  scenarioId: Id;
  label: string;
  tick: number;
  at: string;
}

export interface Settings {
  locale: Locale;
  units: DisplayUnits;
  reducedMotion: "system" | "reduce" | "full";
  /** Colour theme: light map paper, the dark night sheet, or follow the operating system. */
  theme: "system" | "light" | "dark";
  beginnerHints: boolean;
  detectionPersistenceScans: number;
  trailLengthScans: number;
  confirmReset: boolean;
}

interface PrefsState {
  settings: Settings;
  savedSessions: SavedSession[];
  lastSession: SavedSession | null;
  customScenarios: Scenario[];
  customTargets: TargetProfile[];
  customEmitters: EmitterProfile[];
  results: ScenarioResult[];
  recent: RecentInspection[];
  objectivesDone: Record<Id, string>;
  updateSettings: (p: Partial<Settings>) => void;
  saveSession: (s: SavedSession) => void;
  deleteSession: (id: Id) => void;
  renameSession: (id: Id, name: string, notes: string) => void;
  setLastSession: (s: SavedSession | null) => void;
  upsertScenario: (s: Scenario) => void;
  deleteScenario: (id: Id) => void;
  upsertTarget: (t: TargetProfile) => void;
  upsertEmitter: (e: EmitterProfile) => void;
  deleteLibraryEntry: (id: Id) => void;
  addResult: (r: ScenarioResult) => void;
  addRecent: (r: RecentInspection) => void;
  markObjective: (id: Id) => void;
  clearProgress: () => void;
}

export const DEFAULT_SETTINGS: Settings = {
  locale: "en",
  units: { range: "km", speed: "mps" },
  reducedMotion: "system",
  theme: "system",
  beginnerHints: true,
  detectionPersistenceScans: 2,
  trailLengthScans: 6,
  confirmReset: true,
};

const memory = new Map<string, string>();
const safeStorage = createJSONStorage(() => ({
  getItem: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return memory.get(k) ?? null;
    }
  },
  setItem: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      memory.set(k, v);
    }
  },
  removeItem: (k: string) => {
    try {
      localStorage.removeItem(k);
    } catch {
      memory.delete(k);
    }
  },
}));

export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      settings: { ...DEFAULT_SETTINGS, locale: defaultLocale() },
      savedSessions: [],
      lastSession: null,
      customScenarios: [],
      customTargets: [],
      customEmitters: [],
      results: [],
      recent: [],
      objectivesDone: {},
      updateSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      saveSession: (sess) =>
        set((s) => ({ savedSessions: [sess, ...s.savedSessions.filter((x) => x.id !== sess.id)].slice(0, 30) })),
      deleteSession: (id) => set((s) => ({ savedSessions: s.savedSessions.filter((x) => x.id !== id) })),
      renameSession: (id, name, notes) =>
        set((s) => ({ savedSessions: s.savedSessions.map((x) => (x.id === id ? { ...x, name, notes } : x)) })),
      setLastSession: (sess) => set({ lastSession: sess }),
      upsertScenario: (scn) =>
        set((s) => ({ customScenarios: [scn, ...s.customScenarios.filter((x) => x.id !== scn.id)] })),
      deleteScenario: (id) => set((s) => ({ customScenarios: s.customScenarios.filter((x) => x.id !== id) })),
      upsertTarget: (t) => set((s) => ({ customTargets: [...s.customTargets.filter((x) => x.id !== t.id), t] })),
      upsertEmitter: (e) => set((s) => ({ customEmitters: [...s.customEmitters.filter((x) => x.id !== e.id), e] })),
      deleteLibraryEntry: (id) =>
        set((s) => ({
          customTargets: s.customTargets.filter((x) => x.id !== id),
          customEmitters: s.customEmitters.filter((x) => x.id !== id),
        })),
      addResult: (r) => set((s) => ({ results: [r, ...s.results.filter((x) => x.id !== r.id)].slice(0, 200) })),
      addRecent: (r) =>
        set((s) => ({
          recent: [r, ...s.recent.filter((x) => !(x.id === r.id && x.sessionId === r.sessionId))].slice(0, 12),
        })),
      markObjective: (id) =>
        set((s) => (s.objectivesDone[id] ? s : { objectivesDone: { ...s.objectivesDone, [id]: new Date().toISOString() } })),
      clearProgress: () => set({ results: [], recent: [], objectivesDone: {} }),
    }),
    {
      name: "radar-sim.prefs.v1",
      storage: safeStorage,
      version: 1,
      // Older stored settings predate some keys (e.g. locale); fill them from defaults.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<PrefsState>;
        return { ...current, ...p, settings: { ...DEFAULT_SETTINGS, locale: defaultLocale(), ...p.settings } };
      },
    },
  ),
);

"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Layers {
  tracks: boolean;
  detections: boolean;
  clutter: boolean;
  truth: boolean;
  trails: boolean;
  labels: boolean;
  terrain: boolean;
  /** Noise-jamming strobes and sidelobe jamming. */
  jamming: boolean;
  /** ES emitter-track bearing lines. */
  esm: boolean;
}

const DEFAULT_LAYERS: Layers = { tracks: true, detections: true, clutter: true, truth: false, trails: true, labels: true, terrain: true, jamming: true, esm: true };

/** Lower dock on the Live Radar page: lesson tabs first, then the session data tables. */
export type DockTab = "scenario" | "quiz" | "tracks" | "detections" | "events" | "emitters" | "signal";

interface UiState {
  layers: Layers;
  rangeScaleM: number;
  centerX: number;
  centerY: number;
  /** Right-hand rail on the Live Radar page: objectives plus the inspector. */
  inspectorOpen: boolean;
  dockOpen: boolean;
  navCollapsed: boolean;
  dockTab: DockTab;
  rightWidth: number;
  dockHeight: number;
  legendOpen: boolean;
  objectivesOpen: boolean;
  /** Last playback speed, restored when a session is started or resumed. */
  playSpeed: number;
  /** Routes whose "Why this page" strip the user collapsed. */
  collapsedIntents: string[];
  toggleIntent: (pathname: string) => void;
  setLayer: (k: keyof Layers, v: boolean) => void;
  setView: (p: Partial<Pick<UiState, "rangeScaleM" | "centerX" | "centerY">>) => void;
  resetView: (rangeM: number) => void;
  set: (p: Partial<Omit<UiState, "setLayer" | "setView" | "resetView" | "set" | "toggleIntent">>) => void;
}

export const RANGE_SCALES_M = [5_000, 10_000, 20_000, 30_000, 40_000, 60_000, 80_000, 100_000, 150_000];

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      layers: DEFAULT_LAYERS,
      rangeScaleM: 60_000,
      centerX: 0,
      centerY: 0,
      inspectorOpen: true,
      dockOpen: true,
      navCollapsed: false,
      dockTab: "scenario",
      rightWidth: 340,
      dockHeight: 230,
      legendOpen: true,
      objectivesOpen: true,
      playSpeed: 1,
      collapsedIntents: [],
      toggleIntent: (p) =>
        set((s) => ({ collapsedIntents: s.collapsedIntents.includes(p) ? s.collapsedIntents.filter((x) => x !== p) : [...s.collapsedIntents, p] })),
      setLayer: (k, v) => set((s) => ({ layers: { ...s.layers, [k]: v } })),
      setView: (p) => set(p),
      resetView: (rangeM) => set({ rangeScaleM: RANGE_SCALES_M.find((r) => r >= rangeM) ?? 60_000, centerX: 0, centerY: 0 }),
      set: (p) => set(p),
    }),
    {
      name: "radar-sim.ui.v1",
      version: 2,
      // v1 had a separate tables column (now in the dock) and a narrower inspector.
      migrate: (persisted) => {
        const { tablesOpen: _o, tablesWidth: _w, rightWidth, dockHeight, ...rest } = (persisted ?? {}) as Record<string, unknown>;
        void _o;
        void _w;
        return { ...rest, rightWidth: Math.max(Number(rightWidth) || 340, 340), dockHeight: Math.max(Number(dockHeight) || 230, 230) } as unknown as UiState;
      },
      // Layers added later (jamming, esm) default to on for existing users.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<UiState>;
        return { ...current, ...p, layers: { ...DEFAULT_LAYERS, ...p.layers } };
      },
      partialize: (s) => ({
        layers: s.layers,
        inspectorOpen: s.inspectorOpen,
        dockOpen: s.dockOpen,
        navCollapsed: s.navCollapsed,
        rightWidth: s.rightWidth,
        dockHeight: s.dockHeight,
        legendOpen: s.legendOpen,
        objectivesOpen: s.objectivesOpen,
        playSpeed: s.playSpeed,
        collapsedIntents: s.collapsedIntents,
      }),
    },
  ),
);

/**
 * Test-data generator for the Developer Playground: produces schema-shaped records with
 * optional, documented defects so developers can exercise validation and UI error handling.
 */
import type { Detection } from "@/lib/domain/types";
import { createRng } from "./rng";

export type DefectKind = "none" | "missing-field" | "bearing-out-of-range" | "bad-id" | "wrong-type" | "negative-range";

export const DEFECTS: { id: DefectKind; label: string; description: string }[] = [
  { id: "missing-field", label: "Missing field", description: "Removes snrDb." },
  { id: "bearing-out-of-range", label: "Bearing ≥ 360°", description: "Sets bearingDeg to 361–400." },
  { id: "bad-id", label: "Malformed ID", description: "ID without the DET-nnnnnn pattern." },
  { id: "wrong-type", label: "Wrong type", description: "rangeM as a string." },
  { id: "negative-range", label: "Negative range", description: "rangeM below zero." },
];

export interface GeneratedItem {
  value: Record<string, unknown>;
  defect: DefectKind;
}

export function generateDetections(seed: number, count: number, defectRate: number, defects: DefectKind[]): GeneratedItem[] {
  const rng = createRng(seed);
  const out: GeneratedItem[] = [];
  for (let i = 0; i < count; i++) {
    const tick = 10 + i * 4;
    const range = 5000 + rng.next() * 50_000;
    const det: Detection = {
      id: `DET-${String(900000 + i).padStart(6, "0")}`,
      sessionId: "SES-GENERATED",
      tick,
      t: tick / 10,
      scanId: `SCAN-${String(1 + Math.floor(tick / 40)).padStart(4, "0")}`,
      rangeM: +range.toFixed(1),
      bearingDeg: +(rng.next() * 360).toFixed(3),
      radialVelocityMps: +(rng.normal() * 80).toFixed(2),
      snrDb: +(10 + rng.next() * 20).toFixed(1),
      rangeSigmaM: +(10 + rng.next() * 30).toFixed(1),
      bearingSigmaDeg: +(0.1 + rng.next() * 0.3).toFixed(3),
      associatedTrackId: rng.next() < 0.7 ? `TRK-${String(1 + Math.floor(rng.next() * 9)).padStart(4, "0")}` : null,
      association: "updated",
      truth: { source: "target", targetIds: ["TGT-01"], merged: false, rangeFolded: false, faultIds: [] },
    };
    if (!det.associatedTrackId) det.association = "unassociated";
    const value = JSON.parse(JSON.stringify(det)) as Record<string, unknown>;
    let defect: DefectKind = "none";
    if (defects.length && rng.next() < defectRate) {
      defect = defects[Math.floor(rng.next() * defects.length)];
      if (defect === "missing-field") delete value.snrDb;
      if (defect === "bearing-out-of-range") value.bearingDeg = 361 + rng.next() * 39;
      if (defect === "bad-id") value.id = `det_${i}`;
      if (defect === "wrong-type") value.rangeM = String(value.rangeM);
      if (defect === "negative-range") value.rangeM = -Math.abs(value.rangeM as number);
    }
    out.push({ value, defect });
  }
  return out;
}

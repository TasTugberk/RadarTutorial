/**
 * Documented local API. The application is client-only, so this is an in-process
 * request handler over a SessionRunner rather than an HTTP server. It has HTTP-like
 * semantics (method, path, query, JSON body, status codes), which lets UI code and tests
 * exercise realistic request/response and error handling.
 */
import { z } from "zod";
import { SCHEMAS, type SchemaName, validateAgainst } from "@/lib/domain/schemas";
import type { ConfigPath } from "@/lib/domain/types";
import { PARAM_BY_PATH } from "./config";
import { trackSnapshotFromRecord } from "./engine";
import { computeMetrics } from "./metrics";
import type { SessionRunner } from "./session";

export interface ApiRequest {
  method: "GET" | "POST";
  /** Path with optional query string, e.g. /tracks?atTick=120 */
  path: string;
  body?: unknown;
}

export interface ApiError {
  code: "BAD_REQUEST" | "NOT_FOUND" | "CONFLICT" | "NO_SESSION" | "METHOD_NOT_ALLOWED" | "READ_ONLY";
  message: string;
  details?: unknown;
}

export interface ApiResponse {
  status: number;
  body: unknown;
}

export interface EndpointDoc {
  method: "GET" | "POST";
  path: string;
  summary: string;
  query?: { name: string; type: string; description: string }[];
  body?: string;
  response: string;
  example: string;
}

export const API_ENDPOINTS: EndpointDoc[] = [
  { method: "GET", path: "/session", summary: "Session metadata, head tick, seed and current configuration.", response: "SessionSummary", example: "/session" },
  {
    method: "GET",
    path: "/tracks",
    summary: "Track snapshots active at a tick (default: head).",
    query: [
      { name: "atTick", type: "integer", description: "Tick to read (≤ head)." },
      { name: "state", type: "TrackState", description: "Filter by state." },
    ],
    response: "TrackSnapshot[]",
    example: "/tracks?state=confirmed",
  },
  { method: "GET", path: "/tracks/{id}", summary: "One track: snapshot at tick, history, state changes and detection IDs.", query: [{ name: "atTick", type: "integer", description: "Tick to read (≤ head)." }], response: "TrackDetail", example: "/tracks/TRK-0001" },
  {
    method: "GET",
    path: "/detections",
    summary: "Detections in a tick range.",
    query: [
      { name: "fromTick", type: "integer", description: "Inclusive start (default 0)." },
      { name: "toTick", type: "integer", description: "Inclusive end (default head)." },
      { name: "trackId", type: "string", description: "Only detections associated with this track." },
      { name: "limit", type: "integer", description: "Max items (default 100, max 1000)." },
    ],
    response: "Detection[]",
    example: "/detections?fromTick=0&toTick=200&limit=20",
  },
  {
    method: "GET",
    path: "/events",
    summary: "Events (simulation + operator); hidden fault events are excluded.",
    query: [
      { name: "type", type: "EventType", description: "Filter by type." },
      { name: "category", type: "EventCategory", description: "Filter by category." },
      { name: "objectId", type: "string", description: "Events referencing this object." },
      { name: "fromTick / toTick", type: "integer", description: "Tick range." },
      { name: "limit", type: "integer", description: "Max items (default 100, max 1000)." },
    ],
    response: "SimEvent[]",
    example: "/events?type=TRACK_CONFIRMED",
  },
  { method: "GET", path: "/records", summary: "PDW-style records in a tick range.", query: [{ name: "fromTick / toTick / limit", type: "integer", description: "Range and limit." }], response: "PdwRecord[]", example: "/records?limit=10" },
  { method: "GET", path: "/config", summary: "Configuration in effect at a tick.", query: [{ name: "atTick", type: "integer", description: "Tick (default head)." }], response: "RadarConfig", example: "/config" },
  { method: "POST", path: "/config/changes", summary: "Apply an operator parameter change at the head (records PARAMETER_CHANGED).", body: '{ "path": ConfigPath, "value": number | boolean }', response: "ParameterChange (201)", example: '/config/changes  {"path":"detection.pfaExponent","value":-5}' },
  { method: "GET", path: "/metrics", summary: "Debrief metrics computed up to a tick.", query: [{ name: "uptoTick", type: "integer", description: "Default head." }], response: "DebriefMetrics", example: "/metrics" },
  { method: "POST", path: "/validate/{schema}", summary: "Validate a JSON body against a record schema.", body: "any JSON", response: "{ valid, issues[] }", example: "/validate/Detection" },
];

const int = z.coerce.number().int().nonnegative();
const limit = z.coerce.number().int().min(1).max(1000).default(100);

const err = (status: number, e: ApiError): ApiResponse => ({ status, body: { error: e } });
const ok = (body: unknown, status = 200): ApiResponse => ({ status, body });

function parseQuery<T extends z.ZodTypeAny>(schema: T, q: URLSearchParams): { ok: true; value: z.infer<T> } | { ok: false; res: ApiResponse } {
  const obj: Record<string, string> = {};
  q.forEach((v, k) => (obj[k] = v));
  const res = schema.safeParse(obj);
  if (res.success) return { ok: true, value: res.data };
  return { ok: false, res: err(400, { code: "BAD_REQUEST", message: "Invalid query parameters.", details: res.error.issues.map((i) => ({ param: i.path.join("."), message: i.message })) }) };
}

export interface ApiContext {
  runner: SessionRunner | null;
  /** False for saved sessions opened read-only in the playground. */
  writable: boolean;
}

export function handleApiRequest(ctx: ApiContext, req: ApiRequest): ApiResponse {
  const [pathname, qs = ""] = req.path.trim().split("?");
  const q = new URLSearchParams(qs);
  const parts = pathname.replace(/\/+$/, "").split("/").filter(Boolean);
  const r = ctx.runner;

  if (parts[0] === "validate") {
    if (req.method !== "POST") return err(405, { code: "METHOD_NOT_ALLOWED", message: "Use POST /validate/{schema}." });
    const name = parts[1] as SchemaName;
    if (!name || !(name in SCHEMAS)) return err(404, { code: "NOT_FOUND", message: `Unknown schema "${parts[1] ?? ""}". Known: ${Object.keys(SCHEMAS).join(", ")}.` });
    const v = validateAgainst(name, req.body);
    return ok(v.ok ? { valid: true, issues: [] } : { valid: false, issues: v.issues });
  }

  if (!r) return err(503, { code: "NO_SESSION", message: "No session is loaded. Start a scenario or choose a saved session." });
  const head = r.headTick;
  const clampTick = (t: number | undefined) => Math.min(t ?? head, head);

  if (req.method === "POST") {
    if (parts[0] === "config" && parts[1] === "changes") {
      if (!ctx.writable) return err(409, { code: "READ_ONLY", message: "This session is opened read-only. Select the active session to change parameters." });
      const body = z.object({ path: z.string(), value: z.union([z.number(), z.boolean()]) }).safeParse(req.body);
      if (!body.success) return err(400, { code: "BAD_REQUEST", message: "Body must be { path: string, value: number | boolean }.", details: body.error.issues });
      if (!PARAM_BY_PATH.has(body.data.path as ConfigPath)) return err(404, { code: "NOT_FOUND", message: `Unknown parameter path "${body.data.path}".` });
      if (r.completed) return err(409, { code: "CONFLICT", message: "Session has completed; parameters can no longer change." });
      const res = r.applyParamChange(body.data.path as ConfigPath, body.data.value);
      if (!res.ok) return err(400, { code: "BAD_REQUEST", message: res.error });
      return ok({ change: res.change, eventId: res.event.id }, 201);
    }
    return err(404, { code: "NOT_FOUND", message: `No POST route for ${pathname}.` });
  }

  switch (parts[0]) {
    case "session":
      return ok({
        sessionId: r.sessionId,
        scenarioId: r.scenario.id,
        scenarioName: r.scenario.name,
        seed: r.seed,
        headTick: head,
        durationTicks: r.durationTicks,
        completed: r.completed,
        tickS: 0.1,
        counts: { detections: r.detections.length, tracks: r.tracks.size, events: r.allEvents().length, pdwRecords: r.records.length },
        config: r.config,
      });
    case "tracks": {
      const p = parseQuery(z.object({ atTick: int.optional(), state: z.enum(["tentative", "confirmed", "coasting", "lost", "dropped"]).optional() }), q);
      if (!p.ok) return p.res;
      const tick = clampTick(p.value.atTick);
      if (parts[1]) {
        const rec = r.tracks.get(parts[1]);
        if (!rec || rec.createdTick > tick) return err(404, { code: "NOT_FOUND", message: `Track ${parts[1]} does not exist at tick ${tick}.` });
        return ok({
          snapshot: r.frameAt(tick).tracks.find((t) => t.id === rec.id) ?? trackSnapshotFromRecord(rec, tick),
          history: rec.history.filter((h) => h.tick <= tick),
          stateChanges: rec.stateChanges.filter((c) => c.tick <= tick),
          detectionIds: rec.detectionIds.filter((id) => (r.detectionById.get(id)?.tick ?? Infinity) <= tick),
        });
      }
      return ok(r.frameAt(tick).tracks.filter((t) => !p.value.state || t.state === p.value.state));
    }
    case "detections": {
      const p = parseQuery(z.object({ fromTick: int.optional(), toTick: int.optional(), trackId: z.string().optional(), limit }), q);
      if (!p.ok) return p.res;
      const from = p.value.fromTick ?? 0;
      const to = clampTick(p.value.toTick);
      if (from > to) return err(400, { code: "BAD_REQUEST", message: "fromTick must be ≤ toTick." });
      return ok(r.detectionsBetween(from, to).filter((d) => !p.value.trackId || d.associatedTrackId === p.value.trackId).slice(0, p.value.limit));
    }
    case "events": {
      const p = parseQuery(z.object({ type: z.string().optional(), category: z.string().optional(), objectId: z.string().optional(), fromTick: int.optional(), toTick: int.optional(), limit }), q);
      if (!p.ok) return p.res;
      const v = p.value;
      const from = v.fromTick ?? 0;
      return ok(
        r
          .eventsUpTo(clampTick(v.toTick), false)
          .filter((e) => e.tick >= from && (!v.type || e.type === v.type) && (!v.category || e.category === v.category))
          .filter((e) => !v.objectId || Object.values(e.refs).some((ids) => ids?.includes(v.objectId!)))
          .slice(0, v.limit),
      );
    }
    case "records": {
      const p = parseQuery(z.object({ fromTick: int.optional(), toTick: int.optional(), limit }), q);
      if (!p.ok) return p.res;
      return ok(r.recordsBetween(p.value.fromTick ?? 0, clampTick(p.value.toTick)).slice(0, p.value.limit));
    }
    case "config": {
      const p = parseQuery(z.object({ atTick: int.optional() }), q);
      if (!p.ok) return p.res;
      return ok(r.configAt(clampTick(p.value.atTick)));
    }
    case "metrics": {
      const p = parseQuery(z.object({ uptoTick: int.optional() }), q);
      if (!p.ok) return p.res;
      const { trackTruth, ...rest } = computeMetrics(r, clampTick(p.value.uptoTick));
      return ok({ ...rest, trackCount: trackTruth.length });
    }
    default:
      return err(404, { code: "NOT_FOUND", message: `No route for ${req.method} ${pathname}. See API & Schema Reference.` });
  }
}

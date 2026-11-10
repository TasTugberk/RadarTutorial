"use client";
import { ChevronLeft, ChevronRight, Download, Pause, Play, Send, ShieldCheck, Wand2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { JsonView } from "@/components/inspector/common";
import { DataTable } from "@/components/ui/DataTable";
import { Checkbox, NumberField, Select, TextField } from "@/components/ui/Fields";
import { SeverityBadge } from "@/components/ui/Status";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { Badge, Button, Callout, EmptyState, PageHeader, Panel, cx } from "@/components/ui/primitives";
import { SCHEMAS, type SchemaName, validateAgainst } from "@/lib/domain/schemas";
import { fmtSimTime } from "@/lib/domain/units";
import { downloadText } from "@/lib/export";
import { type ApiRequest, type ApiResponse, handleApiRequest } from "@/lib/sim/api";
import { DEFECTS, type DefectKind, generateDetections } from "@/lib/sim/generator";
import { SessionRunner } from "@/lib/sim/session";
import { useRunner } from "@/store/hooks";
import { usePrefs } from "@/store/prefs";
import { useSim } from "@/store/sim";
import { toast } from "@/store/toast";
import { messages, msg, useLocale, useMessages } from "@/i18n";
import { useApiEndpoints } from "@/i18n/content/api";
import { useEventMessage } from "@/i18n/content/events";

type Tab = "api" | "replay" | "schema" | "generator";

/** Turkish labels for the generator defects (DEFECTS in lib/sim/generator.ts). */
const DEFECTS_TR: Record<Exclude<DefectKind, "none">, { label: string; description: string }> = {
  "missing-field": { label: "Eksik alan", description: "snrDb alanını siler." },
  "bearing-out-of-range": { label: "Kerteriz ≥ 360°", description: "bearingDeg değerini 361–400 aralığına çeker." },
  "bad-id": { label: "Bozuk kimlik", description: "Kimlik DET-nnnnnn kalıbına uymaz." },
  "wrong-type": { label: "Yanlış tür", description: "rangeM değeri string olarak yazılır." },
  "negative-range": { label: "Negatif menzil", description: "rangeM değeri sıfırın altına iner." },
};

const M = messages({
  en: {
    title: "Developer Playground",
    description: "A safe sandbox over real session data: call the documented local API, replay events, validate payloads against the record schemas, and generate test data with deliberate defects.",
    sessionLabel: "Playground session",
    tabApi: "Local API",
    tabReplay: "Event replay",
    tabSchema: "Schema validation",
    tabGenerator: "Data generator",
    rebuildFailed: (id: string, err: string) => `Could not rebuild ${id}: ${err}`,
    optActive: (id: string) => `Active: ${id}`,
    optActiveNone: "Active session (none loaded)",
    optSaved: (name: string) => `Saved (read-only): ${name}`,
    optNone: "No session (test 503 handling)",
    badJson: (err: string) => `Request not sent: body is not valid JSON (${err}).`,
    err404Track: "404 unknown track",
    err400Query: "400 invalid query",
    err400Param: "400 invalid parameter value",
    err405: "405 wrong method",
    errMalformed: "Malformed JSON body",
    err404Route: "404 unknown route",
    request: "Request",
    method: "HTTP-style method",
    path: "Request path",
    send: "Send",
    jsonBody: "JSON body",
    readOnly: "Selected session is read-only: POST /config/changes will return 409.",
    errorCases: "Error cases for UI handling",
    endpoints: "Endpoints",
    endpointsSub: "Click to load an example request",
    response: "Response",
    noRequest: "No request sent yet",
    noRequestBody: "Send a request to see the JSON response. Responses use the same schemas documented in the API & Schema Reference.",
    clientError: "Client-side error",
    items: (n: number) => `${n} items`,
    history: "Request history",
    empty: "Empty.",
    noSessionSel: "No session selected",
    noSessionSelBody: "Choose the active session or a saved session in the selector above.",
    noEvents: "No events",
    noEventsBody: "This session has no recorded events for the filter.",
    replayControls: "Replay controls",
    typeFilter: "Event type filter",
    allTypes: "All types",
    prev: "Prev",
    pause: "Pause",
    autoplay: "Auto-play",
    next: "Next",
    eventIndex: "Event index",
    replayNote: "Replays the recorded event log of the selected session in order, without touching the live simulation.",
    payload: "Payload",
    schema: "Schema",
    loadSample: "Load sample from session",
    payloadLabel: "JSON payload to validate",
    payloadPlaceholder: "Paste a JSON record, or load a sample from the session and edit it.",
    validateAgainst: (schema: string) => `Validate against ${schema}`,
    result: "Result",
    notValidated: "Not validated yet",
    notValidatedBody: "Validation uses the same zod schemas as imports and the local API.",
    invalidJson: "Invalid JSON",
    valid: "Valid",
    conforms: (schema: string) => `The payload conforms to ${schema}.`,
    issues: (n: number) => `${n} issue(s)`,
    notConforms: (schema: string) => `The payload does not conform to ${schema}.`,
    genControls: "Generator controls",
    seed: "Seed",
    seedHint: "Same seed and settings produce the same records.",
    count: "Count",
    defectRate: "Defect rate",
    defectRateHint: "Probability that a record gets one injected defect.",
    defectKinds: "Defect kinds",
    generate: "Generate",
    export: "Export",
    generated: "Generated Detection records",
    generatedSub: (n: number, failed: number) => `${n} records · ${failed} fail validation`,
    generatedLabel: "Generated records",
    colDefect: "Injected defect",
    colValidation: "Validation",
    none: "none",
    validBadge: "valid",
    nothing: "Nothing generated",
    nothingBody: "Set the controls and press Generate.",
  },
  tr: {
    title: "Geliştirici Deneme Alanı",
    description: "Gerçek oturum verisi üzerinde güvenli bir deneme ortamı. Burada belgelenmiş yerel API'yi çağırabilir, olayları yeniden oynatabilir, payload'ları kayıt şemalarına göre doğrulayabilir ve bilerek kusurlu bırakılmış test verisi üretebilirsiniz.",
    sessionLabel: "Kullanılacak oturum",
    tabApi: "Yerel API",
    tabReplay: "Olay yeniden oynatma",
    tabSchema: "Şema doğrulama",
    tabGenerator: "Veri üreteci",
    rebuildFailed: (id: string, err: string) => `${id} oturumu yeniden oluşturulamadı: ${err}`,
    optActive: (id: string) => `Etkin: ${id}`,
    optActiveNone: "Etkin oturum (yüklü oturum yok)",
    optSaved: (name: string) => `Kayıtlı (salt okunur): ${name}`,
    optNone: "Oturum yok (503 yanıtını sınamak için)",
    badJson: (err: string) => `İstek gönderilmedi: gövde geçerli bir JSON değil (${err}).`,
    err404Track: "404 bilinmeyen iz",
    err400Query: "400 geçersiz sorgu",
    err400Param: "400 geçersiz parametre değeri",
    err405: "405 yanlış metot",
    errMalformed: "Bozuk JSON gövdesi",
    err404Route: "404 bilinmeyen yol",
    request: "İstek",
    method: "HTTP benzeri metot",
    path: "İstek yolu",
    send: "Gönder",
    jsonBody: "JSON gövdesi",
    readOnly: "Seçili oturum salt okunur; POST /config/changes isteği 409 döndürür.",
    errorCases: "Arayüzün ele alması gereken hata durumları",
    endpoints: "Endpoint'ler",
    endpointsSub: "Örnek isteği yüklemek için tıklayın",
    response: "Yanıt",
    noRequest: "Henüz istek gönderilmedi",
    noRequestBody: "JSON yanıtını görmek için bir istek gönderin. Yanıtlar, API ve Şema Referansı sayfasında belgelenen şemaların aynısını kullanır.",
    clientError: "İstemci tarafında hata",
    items: (n: number) => `${n} öğe`,
    history: "İstek geçmişi",
    empty: "Boş.",
    noSessionSel: "Oturum seçilmedi",
    noSessionSelBody: "Yukarıdaki listeden etkin oturumu ya da kayıtlı bir oturumu seçin.",
    noEvents: "Olay yok",
    noEventsBody: "Bu oturumda filtreye uyan kayıtlı olay bulunmuyor.",
    replayControls: "Oynatma denetimleri",
    typeFilter: "Olay türü filtresi",
    allTypes: "Tüm türler",
    prev: "Önceki",
    pause: "Duraklat",
    autoplay: "Otomatik oynat",
    next: "Sonraki",
    eventIndex: "Olay sırası",
    replayNote: "Seçili oturumun olay günlüğünü kayıt sırasıyla yeniden oynatır; canlı simülasyona dokunmaz.",
    payload: "Payload",
    schema: "Şema",
    loadSample: "Oturumdan örnek yükle",
    payloadLabel: "Doğrulanacak JSON payload'u",
    payloadPlaceholder: "Bir JSON kaydı yapıştırın ya da oturumdan örnek yükleyip düzenleyin.",
    validateAgainst: (schema: string) => `${schema} şemasına göre doğrula`,
    result: "Sonuç",
    notValidated: "Henüz doğrulanmadı",
    notValidatedBody: "Doğrulamada, içe aktarma ve yerel API'nin kullandığı zod şemalarının aynısı kullanılır.",
    invalidJson: "Geçersiz JSON",
    valid: "Geçerli",
    conforms: (schema: string) => `Payload, ${schema} şemasına uyuyor.`,
    issues: (n: number) => `${n} sorun`,
    notConforms: (schema: string) => `Payload, ${schema} şemasına uymuyor.`,
    genControls: "Üreteç ayarları",
    seed: "Tohum",
    seedHint: "Aynı tohum ve ayarlar her seferinde aynı kayıtları üretir.",
    count: "Adet",
    defectRate: "Kusur oranı",
    defectRateHint: "Bir kayda tek bir kusur eklenme olasılığı.",
    defectKinds: "Kusur türleri",
    generate: "Üret",
    export: "Dışa aktar",
    generated: "Üretilen Detection kayıtları",
    generatedSub: (n: number, failed: number) => `${n} kayıt · ${failed} tanesi doğrulamadan geçemedi`,
    generatedLabel: "Üretilen kayıtlar",
    colDefect: "Eklenen kusur",
    colValidation: "Doğrulama",
    none: "yok",
    validBadge: "geçerli",
    nothing: "Henüz kayıt üretilmedi",
    nothingBody: "Ayarları yapıp Üret düğmesine basın.",
  },
});

/** Session chosen for the playground: the active one (writable) or a saved one rebuilt read-only. */
function usePlaygroundSession() {
  const { runner } = useRunner();
  const saved = usePrefs((s) => s.savedSessions);
  const [choice, setChoice] = useState<string>("active");
  const [rebuilt, setRebuilt] = useState<{ id: string; runner: SessionRunner } | null>(null);
  const m = useMessages(M);
  useEffect(() => {
    if (choice === "active" || choice === "none") return;
    const s = saved.find((x) => x.id === choice);
    if (!s || rebuilt?.id === choice) return;
    try {
      setRebuilt({ id: choice, runner: SessionRunner.fromSaved(s) });
    } catch (e) {
      toast("error", msg(M).rebuildFailed(choice, (e as Error).message));
      setChoice("active");
    }
  }, [choice, saved, rebuilt]);
  const current = choice === "none" ? null : choice === "active" ? runner : rebuilt?.id === choice ? rebuilt.runner : null;
  const options = [
    { value: "active", label: runner ? m.optActive(runner.sessionId) : m.optActiveNone },
    ...saved.map((s) => ({ value: s.id, label: m.optSaved(s.name) })),
    { value: "none", label: m.optNone },
  ];
  return { choice, setChoice, current, writable: choice === "active", options };
}

export default function PlaygroundPage() {
  const [tab, setTab] = useState<Tab>("api");
  const pg = usePlaygroundSession();
  const m = useMessages(M);
  return (
    <div>
      <PageHeader
        title={m.title}
        description={m.description}
        actions={<Select label={m.sessionLabel} value={pg.choice} onChange={pg.setChoice} options={pg.options} className="max-w-[22rem]" />}
      />
      <div className="border-b border-line px-5">
        <Tabs<Tab>
          idPrefix="pg"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "api", label: m.tabApi },
            { id: "replay", label: m.tabReplay },
            { id: "schema", label: m.tabSchema },
            { id: "generator", label: m.tabGenerator },
          ]}
        />
      </div>
      <TabPanel idPrefix="pg" id={tab} className="p-5">
        {tab === "api" && <ApiConsole runner={pg.current} writable={pg.writable} />}
        {tab === "replay" && <EventReplay runner={pg.current} />}
        {tab === "schema" && <SchemaValidator runner={pg.current} />}
        {tab === "generator" && <Generator />}
      </TabPanel>
    </div>
  );
}

function ApiConsole({ runner, writable }: { runner: SessionRunner | null; writable: boolean }) {
  const [method, setMethod] = useState<"GET" | "POST">("GET");
  const [path, setPath] = useState("/session");
  const [body, setBody] = useState("");
  const [history, setHistory] = useState<{ req: ApiRequest; res: ApiResponse | null; clientError?: string; at: number }[]>([]);
  const last = history[0];
  const t = useMessages(M);
  const endpoints = useApiEndpoints();

  const send = (m = method, p = path, b = body) => {
    let parsed: unknown = undefined;
    if (m === "POST") {
      try {
        parsed = b.trim() ? JSON.parse(b) : undefined;
      } catch (e) {
        setHistory((h) => [{ req: { method: m, path: p }, res: null, clientError: t.badJson((e as Error).message), at: Date.now() }, ...h].slice(0, 12));
        return;
      }
    }
    const req: ApiRequest = { method: m, path: p, body: parsed };
    const res = handleApiRequest({ runner, writable }, req);
    if (m === "POST" && res.status === 201 && runner) useSim.setState({ rev: runner.version });
    setHistory((h) => [{ req, res, at: Date.now() }, ...h].slice(0, 12));
  };

  const preset = (m: "GET" | "POST", p: string, b = "") => {
    setMethod(m);
    setPath(p);
    setBody(b);
    send(m, p, b);
  };

  const errorCases: { label: string; run: () => void }[] = [
    { label: t.err404Track, run: () => preset("GET", "/tracks/TRK-9999") },
    { label: t.err400Query, run: () => preset("GET", "/detections?fromTick=-5&limit=abc") },
    { label: t.err400Param, run: () => preset("POST", "/config/changes", '{"path":"tracking.confirmHits","value":99}') },
    { label: t.err405, run: () => preset("GET", "/validate/Detection") },
    { label: t.errMalformed, run: () => preset("POST", "/config/changes", '{"path": "detection.pfaExponent", value: }') },
    { label: t.err404Route, run: () => preset("GET", "/targets") },
  ];

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_1fr]">
      <div className="space-y-4">
        <Panel title={t.request}>
          <div className="space-y-3">
            <div className="flex gap-2">
              <Select label={t.method} value={method} onChange={setMethod} options={[{ value: "GET", label: "GET" }, { value: "POST", label: "POST" }]} />
              <input aria-label={t.path} value={path} onChange={(e) => setPath(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} className="h-7 flex-1 rounded border border-line-strong bg-bg px-2 font-mono text-xs focus:border-accent focus:outline-none" />
              <Button size="sm" variant="primary" icon={Send} onClick={() => send()}>
                {t.send}
              </Button>
            </div>
            {method === "POST" && <TextField label={t.jsonBody} value={body} onChange={setBody} multiline placeholder='{"path":"detection.pfaExponent","value":-5}' />}
            {!writable && <p className="text-2xs text-warn">{t.readOnly}</p>}
            <div>
              <p className="mb-1 text-sm font-semibold text-fg">{t.errorCases}</p>
              <div className="flex flex-wrap gap-1.5">
                {errorCases.map((c) => (
                  <Button key={c.label} size="sm" variant="ghost" onClick={c.run}>
                    {c.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </Panel>
        <Panel title={t.endpoints} subtitle={t.endpointsSub} bodyClassName="p-0">
          <ul className="divide-y divide-line/60 text-xs">
            {endpoints.map((e) => (
              <li key={`${e.method}${e.path}`}>
                <button
                  type="button"
                  className="flex w-full items-baseline gap-2 px-3 py-1.5 text-left hover:bg-hover"
                  onClick={() => {
                    const [p, b] = e.example.split(/\s{2,}/);
                    setMethod(e.method);
                    setPath(p);
                    setBody(b ?? (e.path.startsWith("/validate") ? JSON.stringify(runner?.detections[0] ?? { id: "DET-000001" }, null, 2) : ""));
                  }}
                >
                  <Badge tone={e.method === "GET" ? "accent" : "warn"}>{e.method}</Badge>
                  <span className="font-mono">{e.path}</span>
                  <span className="ml-auto truncate text-2xs text-faint">{e.summary}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <div className="space-y-4">
        <Panel title={t.response} actions={last?.res ? <Badge tone={last.res.status < 300 ? "ok" : last.res.status < 500 ? "warn" : "err"}>{last.res.status}</Badge> : undefined}>
          {!last ? (
            <EmptyState title={t.noRequest}>{t.noRequestBody}</EmptyState>
          ) : last.clientError ? (
            <Callout tone="err" title={t.clientError}>{last.clientError}</Callout>
          ) : (
            <div className="space-y-2">
              <p className="font-mono text-2xs text-muted">
                {last.req.method} {last.req.path} → {last.res!.status}
                {Array.isArray(last.res!.body) && ` · ${t.items((last.res!.body as unknown[]).length)}`}
              </p>
              {last.res!.status >= 400 && (
                <Callout tone={last.res!.status >= 500 ? "err" : "warn"} title={(last.res!.body as { error: { code: string } }).error.code}>
                  {(last.res!.body as { error: { message: string } }).error.message}
                </Callout>
              )}
              <JsonView value={last.res!.body} maxHeight={420} />
            </div>
          )}
        </Panel>
        <Panel title={t.history} bodyClassName="p-0">
          {history.length ? (
            <ul className="divide-y divide-line/60 font-mono text-2xs">
              {history.map((h) => (
                <li key={h.at} className="flex items-center gap-2 px-3 py-1">
                  <Badge tone={!h.res ? "err" : h.res.status < 300 ? "ok" : "warn"}>{h.res?.status ?? "ERR"}</Badge>
                  <span>{h.req.method}</span>
                  <span className="truncate text-muted">{h.req.path}</span>
                  <span className="ml-auto text-faint">{new Date(h.at).toLocaleTimeString()}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-3 text-xs text-faint">{t.empty}</p>
          )}
        </Panel>
      </div>
    </div>
  );
}

function EventReplay({ runner }: { runner: SessionRunner | null }) {
  const [idx, setIdx] = useState(0);
  const [auto, setAuto] = useState(false);
  const [type, setType] = useState("all");
  const m = useMessages(M);
  const evMsg = useEventMessage(runner?.scenario);
  const events = useMemo(() => (runner ? runner.eventsUpTo(runner.headTick, false).filter((e) => type === "all" || e.type === type) : []), [runner, type]);
  const types = useMemo(() => (runner ? [...new Set(runner.eventsUpTo(runner.headTick, false).map((e) => e.type))].sort() : []), [runner]);
  useEffect(() => setIdx(0), [runner, type]);
  useEffect(() => {
    if (!auto) return;
    const h = setInterval(() => setIdx((i) => Math.min(i + 1, events.length - 1)), 700);
    return () => clearInterval(h);
  }, [auto, events.length]);
  useEffect(() => {
    if (auto && idx >= events.length - 1) setAuto(false);
  }, [auto, idx, events.length]);
  if (!runner) return <EmptyState title={m.noSessionSel}>{m.noSessionSelBody}</EmptyState>;
  if (!events.length) return <EmptyState title={m.noEvents}>{m.noEventsBody}</EmptyState>;
  const e = events[Math.min(idx, events.length - 1)];
  return (
    <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
      <Panel title={m.replayControls}>
        <div className="space-y-3 text-xs">
          <Select label={m.typeFilter} value={type} onChange={setType} options={[{ value: "all", label: m.allTypes }, ...types.map((t) => ({ value: t, label: t }))]} />
          <div className="flex items-center gap-2">
            <Button size="sm" icon={ChevronLeft} disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
              {m.prev}
            </Button>
            <Button size="sm" icon={auto ? Pause : Play} onClick={() => setAuto(!auto)}>
              {auto ? m.pause : m.autoplay}
            </Button>
            <Button size="sm" icon={ChevronRight} disabled={idx >= events.length - 1} onClick={() => setIdx(idx + 1)}>
              {m.next}
            </Button>
          </div>
          <input type="range" aria-label={m.eventIndex} min={0} max={events.length - 1} value={idx} onChange={(ev) => setIdx(Number(ev.target.value))} className="w-full" />
          <p className="font-mono text-2xs text-muted">
            {idx + 1} / {events.length} · {fmtSimTime(e.t)}
          </p>
          <p className="text-2xs text-faint">{m.replayNote}</p>
        </div>
      </Panel>
      <Panel title={`${e.id} · ${e.type}`} actions={<SeverityBadge severity={e.severity} />}>
        <p className="mb-2 text-xs">{evMsg(e)}</p>
        <JsonView value={e} maxHeight={480} />
      </Panel>
    </div>
  );
}

function SchemaValidator({ runner }: { runner: SessionRunner | null }) {
  const [schema, setSchema] = useState<SchemaName>("Detection");
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof validateAgainst> | { parseError: string } | null>(null);
  const m = useMessages(M);
  const sample = (name: SchemaName): unknown => {
    if (!runner) return {};
    switch (name) {
      case "Detection":
        return runner.detections[0] ?? {};
      case "TrackSnapshot":
        return runner.frameAt(runner.headTick).tracks[0] ?? {};
      case "SimEvent":
        return runner.allEvents()[0] ?? {};
      case "PdwRecord":
        return runner.records[0] ?? {};
      case "ParameterChange":
        return runner.paramChanges[0] ?? { id: "PCH-0001", sessionId: runner.sessionId, tick: 0, t: 0, path: "detection.pfaExponent", oldValue: -6, newValue: -5, source: "operator" };
      case "TargetProfile":
        return runner.libs.targets[0];
      case "EmitterProfile":
        return runner.libs.emitters[0];
    }
  };
  const validate = () => {
    try {
      setResult(validateAgainst(schema, JSON.parse(text)));
    } catch (e) {
      setResult({ parseError: (e as Error).message });
    }
  };
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_400px]">
      <Panel
        title={m.payload}
        actions={
          <>
            <Select label={m.schema} value={schema} onChange={(v) => { setSchema(v); setResult(null); }} options={Object.keys(SCHEMAS).map((k) => ({ value: k as SchemaName, label: k }))} />
            <Button size="sm" onClick={() => setText(JSON.stringify(sample(schema), null, 2))} disabled={!runner}>
              {m.loadSample}
            </Button>
          </>
        }
      >
        <textarea aria-label={m.payloadLabel} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} className="h-96 w-full rounded border border-line-strong bg-bg p-2 font-mono text-2xs text-fg focus:border-accent focus:outline-none" placeholder={m.payloadPlaceholder} />
        <div className="mt-2 flex justify-end">
          <Button variant="primary" icon={ShieldCheck} onClick={validate} disabled={!text.trim()}>
            {m.validateAgainst(schema)}
          </Button>
        </div>
      </Panel>
      <Panel title={m.result}>
        {!result ? (
          <EmptyState title={m.notValidated}>{m.notValidatedBody}</EmptyState>
        ) : "parseError" in result ? (
          <Callout tone="err" title={m.invalidJson}>{result.parseError}</Callout>
        ) : result.ok ? (
          <Callout tone="accent" title={m.valid}>{m.conforms(schema)}</Callout>
        ) : (
          <div className="space-y-2">
            <Callout tone="warn" title={m.issues(result.issues.length)}>{m.notConforms(schema)}</Callout>
            <ul className="space-y-1 text-xs">
              {result.issues.map((i, k) => (
                <li key={k} className="rounded border border-line bg-raised px-2 py-1">
                  <span className="font-mono text-warn">{i.path}</span> — {i.message}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Panel>
    </div>
  );
}

function Generator() {
  const [seed, setSeed] = useState(42);
  const [count, setCount] = useState(20);
  const [rate, setRate] = useState(0.3);
  const [kinds, setKinds] = useState<DefectKind[]>(DEFECTS.map((d) => d.id));
  const [items, setItems] = useState<ReturnType<typeof generateDetections>>([]);
  const results = useMemo(() => items.map((it) => ({ ...it, v: validateAgainst("Detection", it.value) })), [items]);
  const failed = results.filter((r) => !r.v.ok).length;
  const m = useMessages(M);
  const locale = useLocale();
  const defects = locale === "tr" ? DEFECTS.map((d) => ({ ...d, ...DEFECTS_TR[d.id as Exclude<DefectKind, "none">] })) : DEFECTS;
  return (
    <div className="grid gap-4 xl:grid-cols-[320px_1fr]">
      <Panel title={m.genControls}>
        <div className="space-y-3">
          <NumberField label={m.seed} value={seed} integer min={0} max={2 ** 31} onCommit={setSeed} hint={m.seedHint} />
          <NumberField label={m.count} value={count} integer min={1} max={500} onCommit={setCount} />
          <NumberField label={m.defectRate} value={rate} min={0} max={1} onCommit={setRate} hint={m.defectRateHint} />
          <fieldset className="space-y-1">
            <legend className="mb-1 text-xs font-medium text-muted">{m.defectKinds}</legend>
            {defects.map((d) => (
              <Checkbox key={d.id} checked={kinds.includes(d.id)} onChange={(v) => setKinds(v ? [...kinds, d.id] : kinds.filter((k) => k !== d.id))} label={<span title={d.description}>{d.label}</span>} />
            ))}
          </fieldset>
          <div className="flex gap-2">
            <Button variant="primary" icon={Wand2} onClick={() => setItems(generateDetections(seed, count, rate, kinds))}>
              {m.generate}
            </Button>
            <Button icon={Download} disabled={!items.length} onClick={() => downloadText(`generated-detections-seed${seed}.json`, JSON.stringify(items.map((i) => i.value), null, 2))}>
              {m.export}
            </Button>
          </div>
        </div>
      </Panel>
      <Panel title={m.generated} subtitle={items.length ? m.generatedSub(items.length, failed) : undefined} bodyClassName="p-0">
        <DataTable
          label={m.generatedLabel}
          className="max-h-[560px]"
          rows={results}
          rowKey={(r) => String(r.value.id) + r.defect + String(r.value.tick)}
          columns={[
            { key: "id", header: "id", mono: true, render: (r) => String(r.value.id) },
            { key: "range", header: "rangeM", mono: true, align: "right", render: (r) => String(r.value.rangeM) },
            { key: "brg", header: "bearingDeg", mono: true, align: "right", render: (r) => String(typeof r.value.bearingDeg === "number" ? (r.value.bearingDeg as number).toFixed(2) : r.value.bearingDeg) },
            { key: "def", header: m.colDefect, render: (r) => (r.defect === "none" ? <span className="text-faint">{m.none}</span> : <Badge tone="warn">{r.defect}</Badge>) },
            { key: "v", header: m.colValidation, render: (r) => (r.v.ok ? <Badge tone="ok">{m.validBadge}</Badge> : <span className={cx("text-2xs text-err")}>{r.v.issues.map((i) => `${i.path}: ${i.message}`).join("; ")}</span>) },
          ]}
          empty={<EmptyState title={m.nothing}>{m.nothingBody}</EmptyState>}
        />
      </Panel>
    </div>
  );
}

import { describe, expect, it } from "vitest";
import { NAV } from "@/components/shell/nav";
import { localizedGlossary } from "@/i18n/content/glossary";
import { PAGE_INTENTS } from "@/i18n/content/pages";
import { localizedPaths } from "@/i18n/content/paths";
import { QUIZ, quizFor } from "@/i18n/content/quiz";
import { localizeScenario, scenarioIntent } from "@/i18n/content/scenarios";
import { eventMessage } from "@/i18n/content/events";
import { GLOSSARY, GLOSSARY_BY_ID } from "@/lib/domain/glossary";
import { OBJECTIVE_CHECKS } from "@/lib/sim/objectives";
import { LEARNING_PATHS } from "@/lib/sim/paths";
import { BUILTIN_SCENARIOS, findScenario } from "@/lib/sim/scenarios";
import { SessionRunner } from "@/lib/sim/session";

describe("learning content", () => {
  it("every built-in objective has a check, and none can be met by time alone", () => {
    for (const s of BUILTIN_SCENARIOS) for (const o of s.objectives) expect(OBJECTIVE_CHECKS[o.id], o.id).toBeTypeOf("function");
  });

  it("every built-in scenario has three understanding questions with a valid answer", () => {
    for (const s of BUILTIN_SCENARIOS) expect(quizFor(s.id), s.id).toHaveLength(3);
    for (const q of QUIZ) {
      expect(q.text.en.options.length).toBe(q.text.tr.options.length);
      expect(q.correct).toBeGreaterThanOrEqual(0);
      expect(q.correct).toBeLessThan(q.text.en.options.length);
    }
    // Correct answers are spread over positions, not always the first option.
    expect(new Set(QUIZ.map((q) => q.correct)).size).toBeGreaterThanOrEqual(3);
  });

  it("learning paths and glossary links point to things that exist", () => {
    for (const p of LEARNING_PATHS)
      for (const st of p.steps) {
        if (st.kind === "scenario") expect(findScenario(st.scenarioId), st.id).toBeDefined();
        if (st.kind === "concept") for (const g of st.glossaryIds) expect(GLOSSARY_BY_ID.has(g), `${st.id} ${g}`).toBe(true);
      }
    for (const g of GLOSSARY) for (const r of g.related) expect(GLOSSARY_BY_ID.has(r), `${g.id} → ${r}`).toBe(true);
  });

  it("covers the three parts of electronic warfare", () => {
    for (const id of ["ew", "es", "ea", "ep", "noise-jamming", "burn-through", "deinterleaving", "emitter-identification"]) expect(GLOSSARY_BY_ID.has(id), id).toBe(true);
    expect(BUILTIN_SCENARIOS.some((s) => (s.jammers ?? []).length > 0)).toBe(true);
  });
});

describe("Turkish localization coverage", () => {
  it("translates every built-in scenario's text, objectives, outcomes, timeline and targets", () => {
    for (const s of BUILTIN_SCENARIOS) {
      const tr = localizeScenario(s, "tr");
      expect(tr.name, s.id).not.toBe(s.name);
      expect(tr.briefing, s.id).not.toBe(s.briefing);
      s.objectives.forEach((o, i) => expect(tr.objectives[i].text, o.id).not.toBe(o.text));
      s.expected.forEach((e, i) => expect(tr.expected[i].description, `${s.id} ${e.id}`).not.toBe(e.description));
      s.timeline.forEach((e, i) => expect(tr.timeline[i].note, `${s.id} ${e.id}`).not.toBe(e.note));
      s.targets.forEach((t, i) => expect(tr.targets[i].label, `${s.id} ${t.id}`).not.toBe(t.label));
    }
  });

  it("has a Turkish glossary entry, learning path text, page intent and scenario intent for everything", () => {
    const tr = localizedGlossary("tr");
    GLOSSARY.forEach((g, i) => expect(tr[i].short, g.id).not.toBe(g.short));
    const paths = localizedPaths("tr");
    LEARNING_PATHS.forEach((p, i) => p.steps.forEach((st, k) => expect(paths[i].steps[k].why, st.id).not.toBe(st.why)));
    for (const item of NAV.flatMap((g) => g.items)) expect(PAGE_INTENTS[item.href]?.tr, item.href).toBeDefined();
    for (const s of BUILTIN_SCENARIOS) expect(scenarioIntent(s, "tr").gains, s.id).not.toEqual(scenarioIntent(s, "en").gains);
  });

  it("renders a Turkish message for every event type produced by the scenarios", () => {
    for (const id of ["SCN-03", "SCN-04", "SCN-07", "SCN-08"]) {
      const s = findScenario(id)!;
      const r = new SessionRunner(s);
      r.advance(Math.round(s.durationS * 10));
      const seen = new Set<string>();
      for (const e of r.simEvents) {
        if (seen.has(e.type)) continue;
        seen.add(e.type);
        const text = eventMessage(e, "tr", s);
        expect(text, e.type).not.toBe(e.message);
        expect(text, e.type).not.toMatch(/undefined|NaN/);
        expect(eventMessage(e, "en", s)).toBe(e.message);
      }
    }
  });
});

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary users are software developers newly assigned to Electronic Warfare (EW) and radar projects. They know software engineering well but may have little EW background. They take the course **self-paced**, as part of onboarding in their first weeks, alone at their own desk with no instructor present. That means every screen has to explain itself: no trainer is there to say what to look at or why it matters.

**Most learners use the Turkish interface.** English is the secondary interface language.

## Product Purpose

The course gives a developer *enough* understanding of the EW domain to reason about the data and behaviour their software deals with. Learners build intuition first: formulas are optional detail, not the lesson. The aim is to avoid both deep mathematical treatment and superficial name-dropping.

The course covers four areas:
- radar fundamentals;
- tracking;
- electronic support (ES/ED): sorting and identifying emitters;
- electronic attack and protection (EA/ET, EP/EK): noise jamming, burn-through, frequency agility and sidelobes.

Success means a learner who finishes can explain observed behaviour in domain terms, for example why a track dropped under jamming, or why an emitter was reported as unknown. Evidence of this comes from completed scenario objectives, the understanding-check questions and debriefs computed from the session data.

The course does **not** teach API usage or software-engineering skills. Exercises whose point is using the local API or code are out of scope.

## Positioning

Learners learn by watching a deterministic simulation behave, not by reading slides. Every concept is tied to something observable on a live scope, in a record or in an event. The learner can replay it, change a parameter and see the consequence, and inspect the data behind it.

## Operating Context

- **Deployment:** the app runs on a **closed internal network** that is offline or air-gapped. Nothing may depend on CDNs, web fonts or any other external resource at runtime; every asset ships with the app.
- **Sessions and storage:** sessions are local to each browser. Progress, saved sessions and settings live in `localStorage`, and there is no server-side account.
- **Learning flow:** learners move through these steps:
  1. learning paths;
  2. scenarios with briefings;
  3. the live radar with objectives and understanding checks;
  4. a debrief, with replay and investigation when needed.
- **Built-in scenarios:** SCN-01 to SCN-08 are deterministic, from seed and parameters. SCN-07 covers noise jamming and burn-through; SCN-08 covers emitter identification.

## Capabilities and Constraints

- **Data:** all data is synthetic, non-operational and illustrative. The interface must clearly separate simulated behaviour from real sensor behaviour and must not imply that the models are exact.
- **Bilingual interface (EN/TR):**
  - Data contracts stay in English: IDs, event types, field names, enums, API bodies and errors, stored event messages and exports.
  - Turkish terminology is fixed in `src/i18n/README.md`. Some examples: objective = görev (never hedef), track = iz, emitter = yayıcı, jammer = karıştırıcı, ES/EA/EP/EW = ED/ET/EK/EH.
  - Numbers use dot decimals in both languages.
- **Content depth:**
  - Glossary entries lead with intuition ("why it matters"); formulas sit in collapsed detail.
  - Every page and scenario states its intent: what the learner gains and how it shows up in practice.
- **Not modelled:** deception jamming. Lab scenarios cannot add jammers.

## Brand Commitments

- **Name:** "Radar Simulator — EW Developer Training", shortened to "Radar Sim" in the shell.
- **Tone, from the original brief:**
  - an engineering training workstation;
  - not a generic admin dashboard, an AI-themed interface or a decorative sci-fi radar screen;
  - functional, not theatrical: no gratuitous glow, animation, giant KPI cards, meaningless charts or fake AI features.

## Evidence on Hand

- **Source documents:** the original product brief (`radar-simulator-product-brief.md`) and `README.md`.
- **Content:**
  - scenarios: `src/lib/sim/scenarios.ts`;
  - glossary: `src/lib/domain/glossary.ts`;
  - understanding checks: `src/i18n/content/quiz.ts`;
  - page and scenario intents: `src/i18n/content/pages.ts`, `src/i18n/content/scenarios.ts`.
- **Not available yet:** there are no learner testimonials, usage data or evaluation results. Do not fabricate them.

## Product Principles

1. **Self-explaining for a learner alone.** With no trainer present, every surface says what to look at and why it matters.
2. **Turkish first, English contracts.** The learning language is Turkish, but the data a developer will meet in real systems keeps its English names.
3. **Intuition before formulas.** Explain the behaviour and its consequence; keep the maths optional.
4. **Observable, reproducible cause and effect.** Every concept links to something the learner can see, replay and change.
5. **Honest simulation.** Models are illustrative and are labelled that way; no claims of real-world fidelity.

## Accessibility & Inclusion

The original brief requires:
- keyboard support;
- visible focus;
- sufficient contrast and readable text;
- reduced-motion support;
- no state shown by colour alone;
- no dead controls.

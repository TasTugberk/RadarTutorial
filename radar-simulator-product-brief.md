# Radar Simulator — Product & Implementation Brief

## 1. Product vision

Build a polished, realistic web application that trains software developers working in the Electronic Warfare (EW) domain.

This is **not** a generic admin dashboard, an AI-themed interface, or a decorative sci-fi radar screen. It is an engineering training environment where developers can explore simulated radar behavior, inspect data, understand processing flows, reproduce anomalies, and connect domain concepts to software behavior.

The technology stack is deliberately unrestricted. Choose a practical, maintainable stack and explain the choice briefly before implementation. Prioritize a working, coherent product over a static mockup.

## 2. Product principles

1. **Engineering first:** Every panel must support a real training, analysis, configuration, or debugging task.
2. **Domain-appropriate detail:** Use meaningful concepts, units, identifiers, timestamps, structured records, and explicit state transitions.
3. **Coherent interactions:** Selecting a target, record, or event should update related views where appropriate.
4. **Explainable simulation:** Clearly distinguish simulated data from real sensor data. Do not imply that synthetic models perfectly represent real-world radar behavior.
5. **Progressive disclosure:** Give beginners contextual help without hiding the deeper information developers need.
6. **Credible visual design:** Aim for a mature engineering workstation—careful typography, consistent spacing, restrained colors, compact but readable data tables, and useful visualizations.
7. **Functional, not theatrical:** Avoid excessive glow, gratuitous animation, giant KPI cards, meaningless charts, fake AI features, and decorative widgets.
8. **Reproducibility:** Scenarios should be deterministic when configured with the same seed and parameters, wherever practical.
9. **Accessibility:** Keyboard support, visible focus, sufficient contrast, readable text, and reduced-motion support.
10. **No dead controls:** Every visible button, tab, filter, selector, toggle, and menu must work or be clearly marked as unavailable.

## 3. Intended users

Primary users are software developers implementing, integrating, testing, or maintaining software in an EW/radar-related domain. They may understand software engineering well but have different levels of domain knowledge.

The product must help users:
- Learn domain concepts through observable behavior.
- Inspect how detections, tracks, events, and records relate.
- Configure a simulated environment and observe the consequences.
- Investigate incorrect or unexpected outputs.
- Replay a session and reproduce a bug.
- Explore the data contracts between simulated system components.

This is a training and software-development tool. Use **synthetic, non-operational data and illustrative models**. Do not require classified, sensitive, or real operational data.

## 4. Information architecture

Use a persistent, practical navigation structure.

### Learn
- Command Center
- Learning Paths
- Scenario Library

### Simulate
- Live Radar
- Scenario Laboratory
- Radar Configuration

### Analyze
- Signal Analysis Workbench
- Emitter & Target Library
- Event Inspector
- Mission Debrief

### Develop
- Processing Pipeline
- Developer Playground
- Data Explorer
- API & Schema Reference

### Personal
- Training Progress
- Saved Sessions
- Settings

Do not build all pages as disconnected mockups. Implement a shared application shell, consistent state handling, and navigation between meaningful workflows.

## 5. Core pages and behavior

### 5.1 Command Center

Purpose: help the user resume work or start a useful training session quickly.

Include:
- Resume last simulation.
- Start a recommended beginner scenario.
- Recent sessions with scenario, duration, status, and score/summary.
- Learning progress by topic.
- Recently inspected records or saved investigations.
- A compact simulation-engine status area.

Avoid generic dashboard filler. Each item should link to a relevant action or page.

### 5.2 Live Radar — primary workspace

This is the main product experience and deserves the highest level of polish.

#### Layout
- Persistent left navigation.
- Compact top bar with current scenario, simulation status, simulation clock, global search, and user/session controls.
- Large central PPI (Plan Position Indicator) radar scope.
- Adjacent Active Tracks / Detections / Events tabs.
- Contextual right-side inspector for selected target, track, or detection.
- Lower dock or resizable panels for scenario information, event stream, display controls, and optional signal preview.

Allow panels to be resized or collapsed where practical. Preserve a clear hierarchy: radar first, data inspection second, configuration third.

#### Radar display
Implement an actual rendered scope, not a static screenshot. SVG, Canvas, or another suitable rendering method is acceptable.

Show:
- Range rings and range labels.
- Bearing ticks and labels.
- Radar sweep with a restrained trail.
- Target/detection symbols with consistent visual encoding.
- Track IDs and selected labels.
- Optional track trails/history.
- Range scale and cursor readout.
- Layer controls for tracks, raw detections, clutter, and background/terrain illustration.
- Zoom/reset view controls.

Use consistent symbols and a small legend. Do not rely on color alone to communicate status.

#### Interaction
- Selecting a symbol selects the corresponding row in the relevant table and populates the inspector.
- Selecting a table row highlights the corresponding symbol on the radar.
- Hovering provides a concise tooltip.
- A selected track exposes its track ID, category, range, bearing, radial velocity, status, creation time, last update, and available history.
- Display values with units and sensible precision.
- Empty, stale, lost, and selected states must be visually distinguishable.
- Make it possible to pause the simulation and inspect a stable state.

#### Simulation controls
Include:
- Start / pause / resume.
- Reset scenario with confirmation when necessary.
- Playback speed control.
- Step forward / step backward if the simulation model supports it.
- Seek on a recorded session timeline.
- Visible simulation time and elapsed/total duration.
- Clear indication of live simulation versus replay mode.

### 5.3 Active Tracks, Detections, and Events

Use separate tabs or clearly separated panels.

**Active Tracks table**
- Track ID
- Category/type
- Range
- Bearing
- Radial velocity or speed, as defined by the simulator
- Track state/status
- Last update

**Detections table**
- Detection ID
- Timestamp
- Range
- Bearing
- Signal/measurement quality fields available in the model
- Associated track, if any

**Event stream**
- Timestamp
- Event type
- Object/track ID
- Short description
- Severity/category where useful

Support sorting, filtering, and selecting a row. Use stable identifiers. Do not populate tables with arbitrary numbers that contradict the radar display.

### 5.4 Track / Detection Inspector

When an item is selected, show relevant details in a structured panel.

For a track:
- Identity and state.
- Current measurements.
- Track history and previous updates.
- Associated detections.
- Event timeline.
- Relevant source/processing references.
- A short domain explanation for less experienced users.

For a detection:
- Detection ID and timestamp.
- Measured properties available in the model.
- Source scenario/sensor.
- Whether it was associated with a track.
- Related events and downstream outputs.

Do not present unavailable fields as real measurements. Clearly label illustrative or derived values.

### 5.5 Scenario Library

Provide scenario cards or a compact list with useful metadata:
- Name and short purpose.
- Difficulty.
- Estimated duration.
- Concepts practiced.
- Completion status.
- Start / resume action.

Include at least these training scenarios:
1. **First Detection** — understand the difference between a detection and a track.
2. **Multi-Target Tracking** — inspect several targets and their histories.
3. **Crossing Targets** — explore track association in a controlled synthetic case.
4. **Clutter and False Detections** — distinguish useful detections from simulated clutter.
5. **Intermittent Detections** — inspect missed updates and track continuity.
6. **Debug a Broken Session** — identify an injected, documented simulation inconsistency.

Use deterministic scenario configurations or a seed so sessions can be reproduced. Each scenario needs a briefing, learning objectives, initial conditions, available controls, and completion criteria.

### 5.6 Scenario Laboratory

Create an editor for building a scenario from synthetic components.

Include:
- Map/scope preview.
- Target placement and trajectories.
- Target start/end conditions.
- Event timeline for introducing changes.
- Environment and clutter controls.
- Radar configuration panel.
- Validation messages.
- Save, duplicate, reset, and run actions.

Make editing understandable and safe: show validation errors before starting. If a feature is not fully implemented, do not fake it with an inert control.

### 5.7 Radar Configuration

Group parameters by purpose, with descriptions, units, permitted ranges, defaults, and validation.

Potential categories:
- Display and range.
- Scan behavior.
- Illustrative waveform parameters.
- Detection model.
- Track-management model.
- Environment and clutter.

The app must explain that these parameters drive a simplified training model. Use safe, illustrative values rather than presenting the tool as an operational radar design system.

A **What Changed?** summary should show old value, new value, and relevant observable effects after a parameter update. If the current model cannot calculate a predicted effect, say so rather than inventing one.

### 5.8 Signal Analysis Workbench

Build a technical analysis page with synchronized time and record selection.

Views may include:
- I/Q sample visualization.
- Time-domain signal plot.
- Spectrum.
- Spectrogram.
- PDW-style record table.
- Bearing-versus-range or measurement history plots, if supported by the synthetic model.

Each chart must have:
- Title and clear purpose.
- Axis labels and units.
- A visible time/record selection.
- Hover readouts or equivalent inspection.
- Loading, empty, and error states.

PDW-style records should have a documented schema and clearly synthetic values. Clicking a record should open its field-level inspector. Selecting a time range should synchronize with other views where possible.

Do not render random noise merely to make charts look technical. Charts must be generated from the same underlying simulation/session data as the tables and events.

### 5.9 Emitter & Target Library

Provide a searchable synthetic library with:
- Stable ID and display name.
- Category.
- Description.
- Supported scenario presets.
- Available simulated characteristics.
- Example records.
- Version or schema metadata where appropriate.

Allow users to inspect entries and compare two entries. Any import/export feature must validate data and explain its format. Avoid real-world operational emitter libraries or sensitive datasets.

### 5.10 Event Inspector

A developer-oriented page for tracing simulation behavior.

Support:
- Search/filter by event type, object ID, time, and category.
- Event detail panel.
- Correlation/session IDs.
- Structured payload inspection.
- Related events.
- Links to affected detections/tracks.
- Copy payload and export a sanitized synthetic session.
- Clear indication when a relationship is inferred rather than explicitly recorded.

Use a consistent event model so the event inspector, live stream, and debrief all refer to the same events.

### 5.11 Processing Pipeline

Show the **implemented synthetic software pipeline**, for example:

`Scenario Generator → Measurement/Deduction Generator → Detection Store → Track Manager → Event Stream → UI`

Use correct names for the actual modules that are implemented; avoid implying that this simplified sequence is a universal EW architecture.

For each stage, show:
- Responsibility.
- Input and output types.
- Recent processed item count.
- Status.
- Latest error/warning, if any.
- Links to sample input/output records.

Selecting a stage should allow inspection of a real example flowing through the pipeline. If the app runs as one process, describe the stages as logical modules rather than pretending they are separate distributed services.

### 5.12 Developer Playground

Provide a useful, safe sandbox with:
- Synthetic session selection.
- Event replay.
- JSON payload viewer.
- Schema validation.
- Example API requests/responses or a documented local API.
- Data generator controls.
- Error cases for testing UI handling.
- Copy/export actions.

Use real schemas and actual app data. Do not include fake API buttons or a code editor that does nothing.

### 5.13 Mission Debrief

At scenario completion, present a useful review:
- Scenario goal and completion state.
- Detection/tracking metrics actually calculated by the simulator.
- Missed, false, or unassociated detections when represented in the model.
- Important events and configuration changes.
- Timeline with selectable event markers.
- Replay from a selected point.
- Expected versus observed behavior for scenarios with explicit expected results.
- Suggested concepts to revisit.

Explain how metrics are calculated. Do not invent scores or claim accuracy beyond what the synthetic model measures.

### 5.14 Training Progress

Track progress based on completed learning objectives and scenario results.

Show:
- Completed scenarios.
- Concepts practiced.
- Results over time.
- Saved sessions/investigations.
- Suggested next scenario.

Keep gamification subtle. Do not make badges, streaks, or oversized progress rings the main focus.

## 6. Cross-page interaction contract

Build shared state and stable IDs so the app behaves as one system.

Required behavior:
- Selecting a track in any supported view selects/highlights it in related views.
- Selecting a detection reveals its related track, if one exists.
- Selecting an event reveals related objects and the corresponding simulation time.
- Seeking/replaying updates the radar, tables, and event stream consistently.
- Changing a parameter updates the configuration state and records a parameter-change event.
- Resetting a scenario clears or resets dependent state consistently.
- Saved sessions retain enough configuration, synthetic data, and seed information to reproduce the session where practical.

Avoid duplicated, contradictory data in individual components. Define domain models and a single source of truth for each active session.

## 7. Visual and interaction design

### Visual direction

Aim for a serious engineering tool used by developers for hours at a time—not a cinematic military game and not a generic SaaS template.

Use:
- Deep navy/charcoal surfaces with clear elevation.
- Restrained blue/teal accents for selection and active state.
- Amber for warnings and red for errors/lost states.
- Neutral text with readable contrast.
- A consistent spacing and sizing system.
- Clear typography hierarchy.
- Monospaced typography only for values, timestamps, IDs, and structured payloads.
- Thin borders and subtle separators rather than glowing cards.
- Compact, readable tables.
- Carefully aligned units and numeric columns.
- Simple, consistent line icons.

Avoid:
- Neon overload and large bloom effects.
- Glassmorphism everywhere.
- Huge rounded cards for every section.
- Decorative satellite imagery that competes with the data.
- Excessive gradients and shadows.
- Fake command-line text or arbitrary telemetry.
- Overly tiny labels.
- Every panel having the same visual weight.
- AI-generated gibberish in chart labels or data.
- Making the interface look like a static concept-art screenshot.

### Layout

Use a desktop-first responsive design. The primary target is a widescreen monitor, but smaller screens should still support inspection and configuration without horizontal overflow.

The Live Radar page should allocate most of its space to the radar and related track/event data. Configuration and selected-object details belong in contextual side panels. Allow users to collapse secondary panels to focus on the main task.

### Interaction quality

- Every action has clear feedback.
- Destructive actions require confirmation.
- Forms validate inputs and explain errors inline.
- Loading, empty, success, and error states are designed.
- Tooltips explain domain terms without blocking the workspace.
- Keyboard navigation and focus states work.
- Respect reduced-motion preferences.
- Do not use color as the only status indicator.

## 8. Domain terminology and data integrity

Use terminology consistently and define it in a built-in glossary.

At minimum, distinguish:
- **Detection:** a measurement or candidate observation generated by the synthetic detection model.
- **Track:** an evolving object estimate associated with one or more detections over time.
- **Target:** a simulated object in the scenario model.
- **Event:** a recorded state change or meaningful action in the simulation.
- **PDW-style record:** a synthetic record with a documented field schema; its fields must not imply real captured data.
- **I/Q data:** synthetic in-phase and quadrature samples generated by a documented simplified model.

Make clear that detections, targets, and tracks are different entities. Do not silently use the terms interchangeably.

All units should be explicit and consistent. Store canonical units internally and format values for display in one shared layer. Document any simplifications and assumptions.

## 9. Suggested domain model

Adapt the names and structures to the chosen implementation, but keep the conceptual relationships explicit.

- `Scenario`: ID, name, description, seed, configuration, objectives, duration.
- `SimulationSession`: ID, scenario ID, status, simulation time, seed, configuration snapshot.
- `Target`: ID, category, trajectory, start/end time, synthetic profile reference.
- `Detection`: ID, session ID, timestamp, range, bearing, quality fields, optional associated track ID.
- `Track`: ID, session ID, category, state, current estimate, created time, last update, history.
- `SimulationEvent`: ID, session ID, timestamp, type, severity/category, object references, structured payload.
- `SyntheticSignalRecord`: ID, session ID, timestamp, schema version, documented synthetic fields.
- `ParameterChange`: ID, session ID, timestamp, parameter path, old value, new value.
- `DebriefResult`: session ID, computed metrics, expected outcomes, observed outcomes.

Use stable IDs, schema validation, and timestamps with an explicitly defined time basis. If the implementation is client-only, persist sessions locally. If a backend is used, document its API and persistence strategy.

## 10. Implementation expectations

The goal is a **working prototype**, not just a design image.

Before building:
1. Briefly state the selected stack and why it fits.
2. Identify the main application modules and state model.
3. Define the synthetic simulation model and its limits.
4. Establish a shared design system and core components.

Then implement in vertical slices, starting with the Live Radar workflow and the underlying data model.

### Minimum viable working product

The first complete version must include:
- Shared application shell and navigation.
- Live radar visualization with generated synthetic targets.
- Start, pause, resume, reset, and playback speed.
- Active tracks and detections.
- Event stream with meaningful event data.
- Selection synchronization between radar, tables, and inspector.
- Radar/configuration controls that change simulation behavior.
- At least three working training scenarios.
- A signal-analysis view driven by the same session data.
- Session debrief with calculated metrics.
- Persistence of configuration and/or saved sessions.
- Responsive states, empty states, and error handling.

After this works, extend to the full page set. Do not build every page as an isolated shell before the central workflow functions.

### Quality bar
- No broken navigation.
- No inert controls.
- No contradictory values between charts, tables, and inspectors.
- No fake real-time metrics.
- No random chart data disconnected from the scenario.
- No unhandled runtime errors.
- No unexplained placeholder text.
- No inaccessible color-only states.
- No claims that a simplified training model is operationally accurate.

Include a short README with setup/run instructions, architecture overview, data-model notes, and known limitations. Include tests for core simulation transitions, parameter validation, event creation, and cross-view selection/state behavior.

## 11. Recommended build order

1. Shared shell, typography, colors, spacing, tables, tabs, forms, and panels.
2. Domain types and deterministic synthetic scenario generator.
3. Simulation clock and session lifecycle.
4. Radar scope and target/detection rendering.
5. Track/detection tables and synchronized selection.
6. Event model, event stream, and inspector.
7. Parameter editing and observable model changes.
8. Scenario library and scenario configuration.
9. Signal analysis based on session data.
10. Debrief, replay, and saved sessions.
11. Developer playground and processing pipeline.
12. Accessibility, responsive behavior, automated tests, and polish.

## 12. Acceptance checklist

The product is ready for review when a developer can:

- [ ] Start a scenario and see targets appear on a working radar scope.
- [ ] Pause the simulation and inspect a stable frame.
- [ ] Select a target/track and see matching information in related views.
- [ ] Distinguish a target, a detection, and a track.
- [ ] Inspect an event and navigate to its related object.
- [ ] Change a supported parameter and observe a model-driven effect.
- [ ] Run a scenario that demonstrates a specific learning objective.
- [ ] Inspect synthetic signal/record data with documented fields.
- [ ] Replay a session or a relevant portion of its timeline.
- [ ] Read a debrief whose metrics are derived from actual session data.
- [ ] Reproduce a scenario using its saved configuration and seed, where supported.
- [ ] Use the app without encountering dead controls, misleading data, or broken layouts.

## Final instruction

Build this as a coherent, credible developer-training product. Prioritize **domain understanding, data consistency, inspectability, reproducibility, and practical usability** over visual spectacle. The interface should look like a thoughtfully designed engineering tool made by people who understand both software development and the need to learn a technical domain.

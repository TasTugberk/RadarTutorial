---
version: 1
slug: "src-app-simulate-live-page-tsx"
primary_target: "src/app/simulate/live/page.tsx"
related_targets: ["src/app/globals.css"]
---

# Live Radar (and the app shell it sets)

Scope: the Live Radar workspace is the first surface of a replacement visual world for the whole app; every other route inherits the shell, tokens and type set here. Mode: Operate.

Audience and job: Turkish-speaking developers new to EW, onboarding alone; they run a scenario, watch the scope, follow objectives, inspect objects and hand off to the debrief. Constraints: offline closed network (fonts ship with the app), light and dark themes with a switch, Turkish first, state never by colour alone.

## Direction contract

THESIS: The workstation is printed like an HGK 1:25.000 military topographic map sheet. It refuses the category default of a navy console with teal glow and bordered cards inside bordered cards.

OWN-WORLD: Light: map-paper ground, near-black map ink, contour sienna as the one working accent (selection, active, primary action), hydrographic blue for tracks and links, woodland-green tint as the navigation rail, woodland green for success, road ochre for warning, red for loss, boundary violet for truth. Dark: the same sheet at night, warm charcoal-olive ground with the inks lifted, never navy. Barlow and Barlow Semi Condensed as map lettering; sentence-case headings at real sizes; no tiny tracked capitals; rules instead of boxes.

STORY: The learner sees the scope as a sheet they can read: rings as contours, bearings on the neat line, a scale bar and key in the collar. They follow the next objective beside it and finish at the debrief.

FIRST VIEWPORT: Woodland rail left; sheet-title header with the scenario name over one collar line "SCN-xx · tohum <seed> · status" (status as plain ink in its state colour; the map metaphor "pafta/baskı" was dropped because "tohum" is the term learners must learn); the PPI dominant, drawn on paper in light theme (contour-sienna rings, a heavier index ring every 50 km, hatched terrain masks, dotted-noise jamming wedge) with a collar beneath carrying a two-tone scale bar, key and cursor readout; objectives and inspector at right; playback with duration bars; dock below with briefing, quiz and data tabs.

FORM: Topographic map sheet, position 5 of 7 on the ordered list (seed:a0aa7740167a5a6d). Raises: hierarchy by scale contrast (specimen), duration as true length on the timeline (labanotation), chrome deleted (metro), one 4 px grid unit (Crouwel), selection burns brightest (transit), nothing labelled twice (Saville).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

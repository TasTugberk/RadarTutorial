---
name: Radar Sim Eğitim
description: A radar and EW training workstation printed like an HGK 1:25.000 topographic map sheet; map paper by day, the same sheet at night.
colors:
  contour-sienna: "#8f441f"
  contour-sienna-deep: "#84401f"
  contour-sienna-wash: "#f1e2d6"
  on-sienna: "#fbf8f3"
  hydro-blue: "#1f6fb2"
  woodland-green: "#2f6e33"
  road-ochre: "#8a5b00"
  road-ochre-wash: "#f4e7c6"
  loss-red: "#b3261e"
  loss-red-wash: "#f7dedb"
  boundary-violet: "#6a3f93"
  map-paper: "#edf0ea"
  sheet-surface: "#f6f8f3"
  sheet-raised: "#e4e8e0"
  sheet-overlay: "#fafbf8"
  sheet-hover: "#dfe3da"
  hairline: "#d4d9cf"
  rule-strong: "#b4b7a9"
  map-ink: "#1d201d"
  ink-muted: "#4b5149"
  ink-faint: "#5c6259"
  woodland-rail: "#dbe5cf"
  rail-ink: "#273024"
  rail-muted: "#4a5843"
  rail-active: "#f4f6ef"
  scope-paper: "#f5f7f2"
  contour-ring: "#c99576"
  contour-ring-index: "#a5532a"
  terrain-hatch: "#4f7a3a"
  jamming-stipple: "#4b5149"
  es-bearing: "#b02a7c"
typography:
  display:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  panel-title:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.25
  sheet-title:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 600
    lineHeight: 1.25
  section-title:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: "24px"
  body:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
    fontFeature: "\"tnum\" 1"
  body-small:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
  caption:
    fontFamily: "Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
  collar:
    fontFamily: "Barlow Semi Condensed, Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "18px"
    fontFeature: "\"tnum\" 1"
  data-value:
    fontFamily: "Barlow Semi Condensed, Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: "20px"
    fontFeature: "\"tnum\" 1"
  mono:
    fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, Liberation Mono, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
rounded:
  mark: "1px"
  sm: "4px"
  dialog: "6px"
  full: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
components:
  button-primary:
    backgroundColor: "{colors.contour-sienna}"
    textColor: "{colors.on-sienna}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "32px"
  button-primary-hover:
    backgroundColor: "{colors.contour-sienna-deep}"
    textColor: "{colors.on-sienna}"
  button-secondary:
    backgroundColor: "{colors.sheet-surface}"
    textColor: "{colors.map-ink}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "32px"
  button-secondary-hover:
    backgroundColor: "{colors.sheet-hover}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "32px"
  button-danger:
    backgroundColor: "{colors.loss-red-wash}"
    textColor: "{colors.loss-red}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "32px"
  button-small:
    rounded: "{rounded.sm}"
    padding: "0 8px"
    height: "28px"
    typography: "{typography.body-small}"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.sm}"
    size: "32px"
  icon-button-active:
    textColor: "{colors.contour-sienna}"
  tab:
    textColor: "{colors.ink-muted}"
    padding: "0 10px"
    height: "36px"
  tab-selected:
    textColor: "{colors.map-ink}"
  badge:
    backgroundColor: "{colors.sheet-raised}"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.sm}"
    padding: "0 6px"
    typography: "{typography.caption}"
  callout-warn:
    backgroundColor: "{colors.road-ochre-wash}"
    textColor: "{colors.road-ochre}"
    rounded: "{rounded.sm}"
    padding: "8px 12px"
  nav-item:
    textColor: "{colors.rail-ink}"
    rounded: "{rounded.sm}"
    padding: "0 8px"
    height: "30px"
  nav-item-active:
    backgroundColor: "{colors.rail-active}"
    textColor: "{colors.contour-sienna-deep}"
  top-bar:
    backgroundColor: "{colors.sheet-surface}"
    textColor: "{colors.map-ink}"
    height: "48px"
    padding: "0 16px"
  popover:
    backgroundColor: "{colors.sheet-overlay}"
    rounded: "{rounded.sm}"
    padding: "12px"
---

# Design System: Radar Sim Eğitim

## Overview

**Creative North Star: "The Night-Capable Map Sheet"**

The workstation is printed like a Turkish military topographic map sheet (HGK 1:25.000). Light theme is the sheet itself: pale green-grey map paper, near-black map ink, contour sienna for the one thing that is working, hydrographic blue for what moves. Dark theme is the same sheet read at night: warm charcoal-olive paper with the inks lifted, never a navy console. The radar scope is drawn as a map, not as a phosphor tube: range rings are contours with a heavier index contour, bearings are graduated on the neat line, terrain masks are hatched like restricted ground, jamming is a stipple of noise, and beneath the scope a collar carries a two-tone scale bar, the key and the cursor readout.

Structure comes from rules and margins, as on a printed sheet, not from cards. Sections are separated by hairlines and headed by real-size sentence-case headings; nothing sits in a box inside another box. Hierarchy is carried by scale contrast (26 px page titles against 13 px collar lettering), not by colour or capitals. Density is that of an instrument: compact controls (28 to 32 px), tabular figures everywhere, but body text at a readable 14 px because the audience is learning, not monitoring.

The category default this refuses is the dark navy console with teal glow and bordered cards nested inside bordered cards.

**Key Characteristics:**
- Map paper and map ink; a night sheet in warm charcoal, never navy.
- One working accent (contour sienna); hydro blue for tracks.
- Rules and margins instead of boxes; flat at rest.
- Barlow as map lettering, Barlow Semi Condensed for collar and data; sentence case only.
- The scope is a map sheet: contours, neat line, hatching, stipple, scale bar, collar key.
- Offline: both families ship with the app; no web fonts, no CDNs.

## Colors

A printed map's restrained ink set on pale paper: one warm working ink, one cool ink for moving things, three state inks and a violet for ground truth. Every ink has a lifted night counterpart (set on the dark theme root); tokens below are the light sheet.

### Primary
- **Contour Sienna** (`contour-sienna`): the one working accent. The primary action's fill, the focus ring (2 px outline, 1 px offset), the selected tab's underline, the active rail icon, the caret, native range and checkbox accents, text selection at 28 % mix. The deeper `contour-sienna-deep` carries hover on the solid fill and accent text (active nav label, hint lead-ins, timestamps in the lesson rail). `contour-sienna-wash` is the selected-row and tab-count background.
- **Index Contour** (`contour-ring`, `contour-ring-index`): the scope's range rings in sienna, with every fifth ring heavier (1.5 px against 0.9 px) and darker, as an index contour. The sweep is a single ruled line in the index ink.

### Secondary
- **Hydrographic Blue** (`hydro-blue`): confirmed tracks and their labels on the scope (first chart series too), operator-originated markers on the timeline, chart cursors and brush selections, and the secondary (related) highlight in data tables at 10 %. It marks what moves and what is linked, not the current pick.

### Tertiary (state and truth inks)
- **Woodland Green** (`woodland-green`): success; completed objectives, the "running" status, progress complete.
- **Road Ochre** (`road-ochre`, with `road-ochre-wash`): warning; paused and replay status, coasting tracks and new detections on the scope, warning callouts and timeline markers.
- **Loss Red** (`loss-red`, with `loss-red-wash`): loss and error; lost tracks (with a cross, so never by colour alone), danger buttons, error callouts.
- **Boundary Violet** (`boundary-violet`): ground truth only; truth targets on the scope, the truth layer toggle, the "in real systems" bullets, truth callouts and badges.
- **ES Magenta** (`es-bearing`): passive ES emitter bearing lines on the scope; nowhere else.

### Neutral
- **Map Paper** (`map-paper`): the page ground. `sheet-surface` is the slightly lighter printed area (top bar, rails, dock, collar); `sheet-raised` is table headers, keycaps, neutral badges; `sheet-overlay` floats (popovers, menus, tooltips); `sheet-hover` is hover.
- **Map Ink** (`map-ink`): text, the neat line, bearing ticks, the radar site, the scope's selection brackets, the scale bar's ink segments. `ink-muted` is secondary text and inactive controls; `ink-faint` is units and captions (still AA on paper).
- **Hairline** (`hairline`) and **Strong Rule** (`rule-strong`): the two rule weights. Hairlines separate regions; the strong rule (at 70 %) heads each panel and borders controls.
- **Woodland Rail** (`woodland-rail`, `rail-ink`, `rail-muted`, `rail-active`): the navigation rail is the woodland tint of the map, with its own ink set; the active item lifts to `rail-active`.
- **Scope Paper** (`scope-paper`): the scope disc; outside the instrumented range drops one step darker. `terrain-hatch` draws mask hatching; `jamming-stipple` the noise stipple and the timeline's jamming spans.

### Named Rules
**The One Working Ink Rule.** Contour sienna is the only accent. Its solid fill is reserved for the single primary action in view (start/resume on Live Radar); everything else uses it as a line, an underline or text.

**The Night Sheet Rule.** Dark theme is warm charcoal-olive paper (`#151613` ground) with lifted inks. No navy, no teal, no glow: jamming is stippled, the sweep is one ruled line without afterglow.

**The Not By Colour Alone Rule.** Every state ink travels with a shape: dashed rings for tentative tracks, dotted for coasting, a cross for lost, a filled versus outlined dot for running versus stopped status.

## Typography

**Display Font:** Barlow (400, 500, 600 via @fontsource, with ui-sans-serif, system-ui fallback)
**Collar/Data Font:** Barlow Semi Condensed (400, 500, 600, falling back to Barlow)
**Mono Font:** the platform monospace stack (ui-monospace, SF Mono, Menlo, Consolas), for IDs in tooltips, keycaps, JSON and counts

**Character:** Barlow is the lettering of road and map signage: plain, low-contrast, legible small. The semi-condensed cut sets collars, readouts and values tightly, the way a sheet's margin information is set.

### Hierarchy
- **Display** (600, 26 px, 1.25, -0.01em): page titles in the page header, one per page.
- **Panel title** (600, 18 px, 1.25): the heading that, with the rule above it, makes a panel.
- **Sheet title** (600, 17 px, 1.25): the scenario name in the top bar, over the collar line.
- **Section title** (600, 16 px): rail and dock section headings (Görevler, Denetçi), the rail wordmark.
- **Body** (400, 14 px / 20 px, tabular figures): all running text; descriptions capped at 70ch.
- **Body small** (400, 13 px / 18 px): the dominant control and table size; hints, toolbar buttons, callouts.
- **Caption** (400 to 500, 12 px / 16 px): KV keys, units under column heads, badges, tooltips. The floor; nothing is smaller.
- **Collar** (Semi Condensed 400, 13 px, tabular): the header collar line "SCN-xx · tohum N · status", scale bar figures, legend, cursor readout, the playback clock (14 px, 500).
- **Data value** (Semi Condensed 500, 14 px, tabular): values in key-value lists.

### Named Rules
**The Sentence Case Rule.** All headings, labels, tabs and buttons are sentence case at real sizes. No uppercase transforms and no positive letter-spacing anywhere; the only tracking in the system is the display title's -0.01em.

**The Collar Line Rule.** Identifiers and status set in the semi-condensed cut, joined by middle dots, in muted ink; the status alone takes its state ink.

**The Turkish First Rule.** Turkish is the primary language and English the secondary; lettering widths are sized for Turkish (the play button's label slot is wider in Turkish). Data contracts (IDs such as TRK-0001, event types such as JAM_STROBE) stay English and are set as they are. Fixed Turkish terms: görev, iz, yayıcı, karıştırıcı, ED/ET/EK/EH, tohum.

## Layout

A sheet with margins. Left, the woodland rail (224 px, folding to a 48 px icon rail below 1280 px). Top, a 48 px header carrying the sheet title and collar line, then search, language, theme and session actions. On Live Radar the scope dominates the body, framed by a slim toolbar above and the collar below; the objectives and inspector sit in a resizable right column (from 1024 px; stacked beneath below that); the playback bar and a resizable dock (briefing, quiz, data tabs) run across the bottom.

Spacing follows a 4 px unit (Tailwind's default scale): 4, 8, 12, 16, 20, 24, 32 px. Controls are 28 px (small) or 32 px tall; tabs 32 or 36 px; header and rail head 48 px. Page headers pad 24 px horizontally, 20 px top, 16 px bottom; panels and rail sections pad 12 px. Gaps between inline controls are 4 to 8 px.

**The True Length Rule.** Anything with duration is drawn at its true length on its time axis: the recorded span of the playback track, jamming spans beneath it, the scale bar's segments measured from the current zoom, velocity leaders as 30 s of predicted travel.

**The Labelled Once Rule.** Each fact appears in one place: session status lives in the header collar, and on Live Radar the clock moves from the header to the playback bar rather than appearing in both. The scope's map key lives in the collar, not repeated on the canvas.

## Elevation & Depth

Flat at rest. Depth on the page is tonal: paper, a lighter printed surface, a raised step for headers and keycaps, and rules between them. Shadows exist only on things that float above the sheet and are dismissed: popovers, menus, dialogs, toasts and canvas tooltips.

### Shadow Vocabulary
- **Float** (`--shadow-float`: `0 6px 18px rgba(29,32,29,0.16)` on paper, `0 8px 24px rgba(0,0,0,0.45)` at night): layer and display popovers on the scope toolbar.
- **Float, standard** (Tailwind `shadow-lg` / `shadow-xl`): tooltips and toasts (lg); dialogs and the global search list (xl).

### Named Rules
**The Flat Sheet Rule.** Nothing docked to the page casts a shadow. If it does not float and close, it is separated by a rule, not lifted.

## Shapes

Small, nearly square corners: 4 px on controls, badges, callouts, popovers and nav items; 6 px only on dialogs; 1 px on timeline marks; full circles for status dots and the toggle thumb. Form language is linear: hairlines, underlines (2 px sienna under the selected tab and the active language), ticks and brackets. On the scope, selection is four ink corner brackets around the object, a map's call-out mark rather than a halo.

**The Rules Not Boxes Rule.** A panel is a strong rule above and a heading, never a bordered card. Inside a panel, only small inline objects carry a border (badges, keycaps, callouts, code blocks, inputs); never a bordered container holding another bordered container.

## Components

### Buttons
- **Shape:** gently squared (4 px), 1 px border, 32 px tall (28 px small), icon 15 px at stroke 1.75.
- **Primary:** solid contour sienna with paper-white text, semibold; one per view.
- **Hover / Focus:** primary deepens to `contour-sienna-deep`; others take `sheet-hover`. Focus is the global 2 px sienna outline. Disabled drops to 45 % opacity.
- **Secondary:** sheet surface with a strong-rule border and ink text. **Ghost:** transparent, muted ink, hover fills. **Danger:** red wash, red ink, red border at 40 %.
- **Icon button:** 32 px square (28 px small), borderless; active state is sienna ink, not a fill.

### Chips and badges
- **Style:** 4 px corners, 1 px border at 40 % of the tone, the tone's wash behind, 12 px medium text. Tones: neutral, accent, ok, warn, err, truth.
- **Concept chips** in the lesson rail use the neutral tone.

### Cards / Containers
- **Panel:** no card. Strong rule (70 %) above, 12 px top padding, an 18 px semibold title, optional 13 px muted subtitle, actions right-aligned.
- **Collapsible:** a hairline below each section, a 14 px semibold toggle that turns sienna on hover.
- **Explain (ruled text):** explanatory prose set between two hairlines, 14 px relaxed leading at 85 % ink; no fill, no box.
- **Callout:** the exception allowed inline: 4 px corners, tone border at 40 %, tone wash, 13 px text, 8 px by 12 px padding.

### Inputs / Fields
- **Style:** strong-rule border, 4 px corners, paper or surface fill, 28 to 32 px tall; caret in sienna.
- **Focus:** the global 2 px sienna outline.

### Navigation
- **Rail:** woodland tint, group headings in semi-condensed 13 px semibold muted (sentence case), 30 px items at 14 px with a 16 px icon. Active: `rail-active` fill, semibold sienna-deep label and sienna icon, `aria-current`. Collapsed rail shows icons only with hairline group separators. A synthetic-data disclaimer sits at the rail foot under a hairline.
- **Tabs:** underline tabs; the selected tab takes a 2 px sienna underline and full ink, others muted. Counts sit in a small mono chip (sienna wash when selected). A hairline divider separates tab groups.
- **Top bar:** the sheet title (17 px semibold) over the collar line; the scenario title truncates first, then the seed, never the status.

### Data table
Dense 13 px rows with a sticky raised header; column units set as a 12 px faint second line under the header label. Selected row: sienna wash, medium weight; related row: hydro blue at 10 %; hover: `sheet-hover`.

### Radar scope (signature)
A canvas reading every ink from CSS variables, so both sheets render from the same tokens. Neat line in map ink with bearing ticks and three-digit bearings; sienna range contours with every fifth an index contour and sienna range figures; hatched terrain masks lettered beyond their far edge; jamming as a stippled strobe wedge; ES bearings dashed in magenta; tracks as rings coded by state ink and dash, confirmed tracks carrying a velocity leader. With something selected, unrelated objects drop to 40 % ink. Below the disc, the collar: a two-tone (ink and paper) scale bar graduated per ring step, a collapsible key, and the cursor's range and bearing.

### Playback bar
Transport icon buttons around the one solid sienna start/resume button; the clock in semi-condensed 14 px; a 6 px track showing the recorded span at 35 % sienna, jamming spans and event marks at true positions, and a 2 px ink playhead.

## Do's and Don'ts

### Do:
- **Do** use contour sienna as the only accent, and its solid fill for exactly one primary action per view.
- **Do** separate regions with the two rule weights (hairline, strong rule at 70 %) and real-size headings.
- **Do** set identifiers, readouts and values in Barlow Semi Condensed with tabular figures.
- **Do** pair every state ink with a shape or dash so state never relies on colour alone.
- **Do** draw durations, spans and scales at their true length on their axis.
- **Do** read scope and chart inks from the `--scope-*` and `--chart-*` variables so both sheets stay in step.
- **Do** keep spacing and control heights on the 4 px unit.

### Don't:
- **Don't** use navy grounds, teal accents or glows; the dark theme is a warm charcoal sheet.
- **Don't** nest a bordered box inside a bordered box; a panel is a rule and a heading.
- **Don't** use uppercase labels, small tracked capitals or text below 12 px.
- **Don't** label the same fact twice on one view (status, clock, key).
- **Don't** put a shadow on anything docked to the page.
- **Don't** load web fonts or CDN assets; the deployment is offline.

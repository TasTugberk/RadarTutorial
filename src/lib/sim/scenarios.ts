/**
 * Built-in deterministic training scenarios. Each is fully defined by its configuration
 * and seed; running it twice with the same operator parameter changes yields identical data.
 */
import type { Scenario, Waypoint } from "@/lib/domain/types";
import { polarToXY } from "@/lib/domain/units";
import { DEFAULT_CONFIG, cloneConfig } from "./config";

export const SCENARIO_SCHEMA_VERSION = "scn-syn/1.0";

/** Waypoint from polar coordinates: range in km, bearing in degrees. */
export const P = (rangeKm: number, bearingDeg: number): Waypoint => {
  const { x, y } = polarToXY(rangeKm * 1000, bearingDeg);
  return { x: Math.round(x), y: Math.round(y) };
};

/** Straight line through `center` along `headingDeg`, reaching center at time `tCross` at `speed`. */
const throughPoint = (center: Waypoint, headingDeg: number, speed: number, tCross: number, tEnd: number): Waypoint[] => {
  const h = (headingDeg * Math.PI) / 180;
  const ux = Math.sin(h);
  const uy = Math.cos(h);
  return [
    { x: Math.round(center.x - ux * speed * tCross), y: Math.round(center.y - uy * speed * tCross) },
    { x: Math.round(center.x + ux * speed * (tEnd - tCross)), y: Math.round(center.y + uy * speed * (tEnd - tCross)) },
  ];
};

const COMMON_CONTROLS = [
  "Start / pause / resume / step",
  "Playback speed",
  "Seek recorded timeline",
  "Layer toggles (tracks, detections, clutter, truth)",
  "Radar configuration (live head only)",
];

const crossPoint = P(28, 90);

export const BUILTIN_SCENARIOS: Scenario[] = [
  {
    id: "SCN-01",
    name: "First Detection",
    purpose: "Understand the difference between a target, a detection and a track.",
    briefing:
      "A single synthetic fixed-wing target flies inbound from the north-east. The radar does not see the target directly. Each time the beam sweeps across the target, the detection model may produce a detection: a noisy range/bearing measurement. The track manager associates successive detections into a track. The track starts tentative and is confirmed after M hits in N scans. Turn on the Truth layer to compare the simulated target (ground truth) with what the processing chain estimates.",
    difficulty: "beginner",
    durationS: 120,
    seed: 1101,
    concepts: ["detection", "track", "target", "track confirmation", "scan period"],
    objectives: [
      { id: "SCN-01.o1", text: "Select a raw detection and read its measured range and bearing.", hint: "Enable the Detections layer and click a small cross, or use the Detections tab." },
      { id: "SCN-01.o2", text: "Select the confirmed track that the detections formed.", hint: "Wait for a TRACK_CONFIRMED event, then click the track symbol or row." },
      { id: "SCN-01.o3", text: "Turn on the Truth layer and compare the target with its track.", hint: "Layer controls are above the scope. Truth is simulation-only information." },
      { id: "SCN-01.o4", text: "Pause the simulation while a confirmed track exists and inspect the stable frame.", hint: "Press Space or the pause button.", optional: true },
    ],
    completionCriteria: "Complete all required objectives. The scenario ends automatically at T+00:02:00.",
    availableControls: COMMON_CONTROLS,
    config: cloneConfig(DEFAULT_CONFIG),
    targets: [
      {
        id: "TGT-01",
        label: "Inbound fixed-wing",
        profileId: "TP-FW-A",
        startS: 0,
        endS: null,
        speedMps: 180,
        waypoints: [P(46, 40), P(12, 72)],
        rcsScale: 1,
      },
    ],
    clutterPatches: [],
    masks: [],
    timeline: [
      { id: "TL-01", atS: 0, kind: "annotation", note: "Watch the first sweeps: detections appear before any track exists." },
      { id: "TL-02", atS: 30, kind: "annotation", note: "By now the track should be confirmed. Compare the track position with the Truth layer." },
    ],
    faults: [],
    expected: [
      { id: "EXP-01", description: "The target is held by at least one confirmed track", metric: "confirmedTrueTracks", comparator: ">=", value: 1 },
      { id: "EXP-02", description: "No confirmed track is formed from noise", metric: "falseConfirmedTracks", comparator: "==", value: 0 },
    ],
    schemaVersion: SCENARIO_SCHEMA_VERSION,
  },
  {
    id: "SCN-02",
    name: "Multi-Target Tracking",
    purpose: "Inspect several targets of different classes and compare their track histories.",
    briefing:
      "Five synthetic objects move through coverage, one of them appearing later. Two carry synthetic emitters, so the passive receiver also produces PDW-style records for them. Inspect several tracks. Compare their kinematic class, radial velocity and update history, and open the Signal Analysis Workbench to see the emitter records.",
    difficulty: "beginner",
    durationS: 180,
    seed: 2202,
    concepts: ["multi-target tracking", "radial velocity", "kinematic class", "PDW-style records"],
    objectives: [
      { id: "SCN-02.o1", text: "Have confirmed tracks on at least four different targets.", hint: "Let the simulation run. Fast and slow targets confirm at different times." },
      { id: "SCN-02.o2", text: "Inspect the history of at least three different tracks.", hint: "Select tracks in the Tracks tab and read the History section of the inspector." },
      { id: "SCN-02.o3", text: "Open the Signal Analysis Workbench and select a PDW-style record.", hint: "Analyze → Signal Analysis Workbench, then click a row in the record table." },
    ],
    completionCriteria: "Complete all objectives before the scenario ends at T+00:03:00.",
    availableControls: COMMON_CONTROLS,
    config: cloneConfig(DEFAULT_CONFIG),
    targets: [
      { id: "TGT-01", label: "Fixed-wing west", profileId: "TP-FW-A", startS: 0, endS: null, speedMps: 200, waypoints: [P(55, 300), P(12, 210)], rcsScale: 1 },
      { id: "TGT-02", label: "Emitter carrier A", profileId: "TP-FW-B", startS: 0, endS: null, speedMps: 170, waypoints: [P(20, 15), P(58, 75)], rcsScale: 1 },
      { id: "TGT-03", label: "Rotary-wing south-east", profileId: "TP-RW-A", startS: 0, endS: null, speedMps: 50, waypoints: [P(18, 140), P(9, 175)], rcsScale: 1 },
      { id: "TGT-04", label: "Surface vessel", profileId: "TP-SV-A", startS: 0, endS: null, speedMps: 10, waypoints: [P(35, 232), P(33, 246)], rcsScale: 1 },
      { id: "TGT-05", label: "Late fixed-wing", profileId: "TP-FW-A", startS: 60, endS: null, speedMps: 220, waypoints: [P(58, 110), P(20, 98)], rcsScale: 1 },
    ],
    clutterPatches: [
      { id: "CP-01", label: "Near-range ground clutter", rangeMinM: 2000, rangeMaxM: 6000, bearingMinDeg: 330, bearingMaxDeg: 30, cnrDb: 24, activeAtStart: true },
    ],
    masks: [],
    timeline: [{ id: "TL-01", atS: 60, kind: "annotation", note: "A new target enters coverage from the east." }],
    faults: [],
    expected: [
      { id: "EXP-01", description: "At least four targets are held by confirmed tracks", metric: "confirmedTrueTracks", comparator: ">=", value: 4 },
      { id: "EXP-02", description: "At most one confirmed false track (noise/clutter)", metric: "falseConfirmedTracks", comparator: "<=", value: 1 },
    ],
    schemaVersion: SCENARIO_SCHEMA_VERSION,
  },
  {
    id: "SCN-03",
    name: "Crossing Targets",
    purpose: "Explore track association when two targets pass close to each other.",
    briefing:
      "Two synthetic fixed-wing targets cross in bearing near T+00:01:15 at a 30° crossing angle, about 400 m apart in range. Near the crossing, a detection can fall inside the association gate of both tracks. Watch for ASSOCIATION_AMBIGUITY events and check whether the track IDs stay on the correct targets. Then increase the pulse width (for example to 10 µs). The range resolution (c·τ/2 = 1.5 km) becomes coarser than the 400 m separation, and the two targets produce merged detections (UNRESOLVED_TARGETS).",
    difficulty: "intermediate",
    durationS: 150,
    seed: 3303,
    concepts: ["data association", "association gate", "range resolution", "track ID swap"],
    objectives: [
      { id: "SCN-03.o1", text: "Open an ASSOCIATION_AMBIGUITY event and identify the tracks involved.", hint: "Search the Events tab for ASSOCIATION_AMBIGUITY, or use the Event Inspector." },
      { id: "SCN-03.o2", text: "Inspect one of the crossing tracks after T+00:01:20.", hint: "Select the track and read its history and associated detections." },
      { id: "SCN-03.o3", text: "Change the pulse width and observe the effect on resolution.", hint: "Radar Configuration → Illustrative waveform → Pulse width." },
    ],
    completionCriteria: "Complete all objectives before the scenario ends at T+00:02:30.",
    availableControls: COMMON_CONTROLS,
    config: cloneConfig(DEFAULT_CONFIG),
    targets: [
      { id: "TGT-01", label: "Crossing, heading north-east", profileId: "TP-FW-A", startS: 0, endS: null, speedMps: 190, waypoints: throughPoint(crossPoint, 75, 190, 75, 150), rcsScale: 1 },
      { id: "TGT-02", label: "Crossing, heading south-east", profileId: "TP-FW-B", startS: 0, endS: null, speedMps: 190, waypoints: throughPoint(P(28.4, 90), 105, 190, 75, 150), rcsScale: 1 },
    ],
    clutterPatches: [],
    masks: [],
    timeline: [
      { id: "TL-01", atS: 55, kind: "annotation", note: "The targets are now within about two gate radii of each other." },
      { id: "TL-02", atS: 75, kind: "annotation", note: "Closest approach: same bearing, about 400 m apart in range." },
    ],
    faults: [],
    expected: [
      { id: "EXP-01", description: "Both targets are held by confirmed tracks", metric: "confirmedTrueTracks", comparator: ">=", value: 2 },
      { id: "EXP-02", description: "No track ID swap at default settings", metric: "idSwaps", comparator: "==", value: 0 },
    ],
    schemaVersion: SCENARIO_SCHEMA_VERSION,
  },
  {
    id: "SCN-04",
    name: "Clutter and False Detections",
    purpose: "Distinguish detections of real targets from simulated clutter and noise detections.",
    briefing:
      "Two clutter patches produce many detections that do not come from any target. The second patch activates at T+00:00:40. Each unassociated clutter detection starts a tentative track, and most of these are dropped before confirmation by the M-of-N rule. A slow rotary-wing target flies through the near patch. Use the Clutter and Truth layers to see where clutter is generated. Then change the clutter filter attenuation or the Pfa exponent and compare the false-detection rate.",
    difficulty: "intermediate",
    durationS: 150,
    seed: 4404,
    concepts: ["clutter", "false alarm", "Pfa", "M-of-N confirmation", "tentative track"],
    objectives: [
      { id: "SCN-04.o1", text: "Enable the Clutter layer and select a detection whose truth source is clutter.", hint: "The detection inspector shows its simulation-truth source." },
      { id: "SCN-04.o2", text: "Observe at least five tentative tracks being dropped.", hint: "TRACK_DROPPED events appear in the Events tab." },
      { id: "SCN-04.o3", text: "Change the clutter attenuation or the Pfa exponent.", hint: "Radar Configuration → Environment & clutter or Detection model." },
    ],
    completionCriteria: "Complete all objectives before the scenario ends at T+00:02:30.",
    availableControls: COMMON_CONTROLS,
    config: cloneConfig(DEFAULT_CONFIG),
    targets: [
      { id: "TGT-01", label: "Rotary-wing over clutter", profileId: "TP-RW-A", startS: 0, endS: null, speedMps: 60, waypoints: [P(11, 318), P(3, 30)], rcsScale: 1 },
      { id: "TGT-02", label: "Fixed-wing southbound", profileId: "TP-FW-A", startS: 0, endS: null, speedMps: 230, waypoints: [P(42, 172), P(6, 186)], rcsScale: 1 },
      { id: "TGT-03", label: "Surface vessel", profileId: "TP-SV-A", startS: 0, endS: null, speedMps: 8, waypoints: [P(16, 118), P(16.5, 122)], rcsScale: 1 },
    ],
    clutterPatches: [
      { id: "CP-01", label: "Near-range ground clutter", rangeMinM: 2000, rangeMaxM: 8000, bearingMinDeg: 320, bearingMaxDeg: 40, cnrDb: 25.5, activeAtStart: true },
      { id: "CP-02", label: "Southern clutter band", rangeMinM: 12_000, rangeMaxM: 17_000, bearingMinDeg: 160, bearingMaxDeg: 200, cnrDb: 27, activeAtStart: false },
    ],
    masks: [],
    timeline: [
      { id: "TL-01", atS: 40, kind: "clutter-patch", patchId: "CP-02", active: true, note: "Southern clutter band becomes active." },
      { id: "TL-02", atS: 110, kind: "clutter-patch", patchId: "CP-02", active: false, note: "Southern clutter band subsides." },
    ],
    faults: [],
    expected: [
      { id: "EXP-01", description: "Clutter produces dropped tentative tracks", metric: "droppedTentativeTracks", comparator: ">=", value: 5 },
      { id: "EXP-02", description: "At default settings some clutter detection sequences pass M-of-N and become false confirmed tracks (raise M or the clutter attenuation to reduce them)", metric: "falseConfirmedTracks", comparator: ">=", value: 1 },
    ],
    schemaVersion: SCENARIO_SCHEMA_VERSION,
  },
  {
    id: "SCN-05",
    name: "Intermittent Detections",
    purpose: "Inspect missed updates, coasting and track continuity.",
    briefing:
      "A small UAV crosses a terrain-shadow sector (illustrative masking: no detections are possible inside it). A second small UAV flies at a range where its probability of detection is only about 50 %. Tracks coast when expected updates are missed and are declared lost after the coast limit. Inspect how the track state changes, and change the coast limit to see its effect on continuity.",
    difficulty: "intermediate",
    durationS: 180,
    seed: 5505,
    concepts: ["missed detection", "coasting", "track loss", "probability of detection", "masking"],
    objectives: [
      { id: "SCN-05.o1", text: "Select a track while it is in the coasting state.", hint: "Coasting tracks use a dotted symbol and show 'coasting' in the table." },
      { id: "SCN-05.o2", text: "Find a TRACK_LOST event and inspect the lost track's history.", hint: "Search the Events tab for TRACK_LOST." },
      { id: "SCN-05.o3", text: "Change the coast limit parameter.", hint: "Radar Configuration → Track management → Coast limit." },
    ],
    completionCriteria: "Complete all objectives before the scenario ends at T+00:03:00.",
    availableControls: COMMON_CONTROLS,
    config: cloneConfig(DEFAULT_CONFIG),
    targets: [
      { id: "TGT-01", label: "UAV through terrain shadow", profileId: "TP-UAV-A", startS: 0, endS: null, speedMps: 45, waypoints: [P(10, 62), P(10, 108)], rcsScale: 1 },
      { id: "TGT-02", label: "UAV at marginal range", profileId: "TP-UAV-A", startS: 0, endS: null, speedMps: 40, waypoints: [P(17.5, 200), P(17, 232)], rcsScale: 1 },
      { id: "TGT-03", label: "Reference fixed-wing", profileId: "TP-FW-A", startS: 0, endS: null, speedMps: 200, waypoints: [P(50, 330), P(25, 290)], rcsScale: 1 },
    ],
    clutterPatches: [],
    masks: [{ id: "MS-01", label: "Terrain shadow (illustrative)", rangeMinM: 6000, rangeMaxM: 20_000, bearingMinDeg: 76, bearingMaxDeg: 94 }],
    timeline: [{ id: "TL-01", atS: 45, kind: "annotation", note: "The first UAV approaches the terrain-shadow sector." }],
    faults: [],
    expected: [
      { id: "EXP-01", description: "At least one track coasts through missed updates", metric: "coastingEvents", comparator: ">=", value: 1 },
      { id: "EXP-02", description: "At least one track is lost (continuity break)", metric: "lostTracks", comparator: ">=", value: 1 },
    ],
    schemaVersion: SCENARIO_SCHEMA_VERSION,
  },
  {
    id: "SCN-06",
    name: "Debug a Broken Session",
    purpose: "Identify an injected, documented simulation inconsistency using events, tracks and truth.",
    briefing:
      "This session contains one injected fault of a documented kind. A measurement-calibration error starts at an undisclosed time and affects detections in part of the coverage. Supported fault kinds: bearing-bias and range-offset (see API & Schema Reference → Fault kinds). Find the time at which the behaviour becomes inconsistent and the objects it affects. Then flag it with 'Flag anomaly' in the inspector. The fault is revealed in the debrief.",
    difficulty: "advanced",
    durationS: 180,
    seed: 6606,
    concepts: ["debugging", "innovation", "calibration error", "event correlation"],
    objectives: [
      { id: "SCN-06.o1", text: "Flag an anomaly at the correct time (within ±10 s of onset) or on an affected object.", hint: "Look for tracks that are lost and re-initiated, or innovations that suddenly grow." },
      { id: "SCN-06.o2", text: "Inspect the innovation history of a track.", hint: "Select a track; the History table lists the innovation of every update." },
      { id: "SCN-06.o3", text: "Compare detections with simulation truth using the Truth layer.", hint: "Truth shows where the detections should have been." },
    ],
    completionCriteria: "Flag the anomaly correctly. The scenario ends at T+00:03:00.",
    availableControls: [...COMMON_CONTROLS, "Flag anomaly (inspector)"],
    config: cloneConfig(DEFAULT_CONFIG),
    targets: [
      { id: "TGT-01", label: "Southbound fixed-wing", profileId: "TP-FW-A", startS: 0, endS: null, speedMps: 200, waypoints: [P(45, 82), P(20, 180)], rcsScale: 1 },
      { id: "TGT-02", label: "Agile-emitter carrier", profileId: "TP-FW-C", startS: 0, endS: null, speedMps: 210, waypoints: [P(50, 290), P(25, 340)], rcsScale: 1 },
      { id: "TGT-03", label: "Loitering rotary-wing", profileId: "TP-RW-A", startS: 0, endS: null, speedMps: 25, waypoints: [P(15, 126), P(16, 136), P(15, 126), P(16, 136)], rcsScale: 1 },
    ],
    clutterPatches: [],
    masks: [],
    timeline: [],
    faults: [
      {
        id: "FLT-01",
        kind: "bearing-bias",
        startS: 72,
        biasDeg: 5,
        bearingMinDeg: 100,
        bearingMaxDeg: 160,
        description: "A +5° bearing calibration offset is applied to detections measured between 100° and 160°.",
      },
    ],
    expected: [
      { id: "EXP-01", description: "The fault corrupts at least one detection", metric: "faultAffectedDetections", comparator: ">=", value: 1 },
      { id: "EXP-02", description: "The fault causes at least one track continuity break", metric: "lostTracks", comparator: ">=", value: 1 },
    ],
    schemaVersion: SCENARIO_SCHEMA_VERSION,
  },
  {
    id: "SCN-07",
    name: "Noise Jamming and Burn-Through",
    purpose: "See what noise jamming does to radar data, why the jammer's bearing is known but not its range, and how a counter-measure helps.",
    briefing:
      "An inbound strike aircraft carries a self-protection noise jammer that switches on at T+00:00:40. Jamming adds noise to the radar receiver, so the aircraft's echo is buried: its detections stop and its track is lost. The radar still sees the jamming itself as a strobe, a line at the jammer's bearing with no range. As the aircraft closes, its echo grows faster than its jamming, and at some range the echo wins again: burn-through. Later, a stand-off jammer far beyond radar range starts jamming from the north-west. It blinds that sector and leaks a little noise into every bearing through the antenna sidelobes. Try frequency agility (Radar Configuration → Electronic protection) and compare the burn-through range.",
    difficulty: "intermediate",
    durationS: 200,
    seed: 7707,
    concepts: ["electronic attack", "noise jamming", "jamming strobe", "burn-through", "electronic protection"],
    objectives: [
      { id: "SCN-07.o1", text: "Find a jamming strobe on the scope and open its JAM_STROBE event.", hint: "Click the pale wedge on the scope after T+00:40, or pick a JAM_STROBE row in the Events tab. The event shows the jammer's bearing and J/N." },
      { id: "SCN-07.o2", text: "Find a track that was lost after the jamming started.", hint: "Search the Events tab for TRACK_LOST, or tick 'Include ended' in the Tracks tab and select the lost track." },
      { id: "SCN-07.o3", text: "Open a BURN_THROUGH event and read the range at which the echo beat the jamming.", hint: "It appears late in the run, when the strike aircraft is close." },
      { id: "SCN-07.o4", text: "Change an electronic-protection setting and compare the predicted burn-through range.", hint: "Radar Configuration → Electronic protection → Frequency agility." },
    ],
    completionCriteria: "Complete all objectives before the scenario ends at T+00:03:20.",
    availableControls: [...COMMON_CONTROLS, "Electronic protection settings"],
    config: cloneConfig(DEFAULT_CONFIG),
    targets: [
      { id: "TGT-01", label: "Strike aircraft (self-protection jammer)", profileId: "TP-FW-E", startS: 0, endS: null, speedMps: 230, waypoints: [P(48, 52), P(4, 64)], rcsScale: 1 },
      { id: "TGT-02", label: "Transport (reference)", profileId: "TP-FW-A", startS: 0, endS: null, speedMps: 170, waypoints: [P(28, 205), P(42, 245)], rcsScale: 1 },
      { id: "TGT-03", label: "Stand-off jamming aircraft", profileId: "TP-FW-A", startS: 0, endS: null, speedMps: 150, waypoints: [P(78, 297), P(78, 303), P(78, 297), P(78, 303), P(78, 297)], rcsScale: 1 },
      { id: "TGT-04", label: "Escort on the stand-off bearing", profileId: "TP-FW-A", startS: 0, endS: null, speedMps: 200, waypoints: [P(45, 300), P(8, 300)], rcsScale: 1 },
    ],
    clutterPatches: [],
    masks: [],
    jammers: [
      { id: "JAM-01", label: "Self-protection noise jammer", platformId: "TGT-01", technique: "noise", jnrRefDb: 16, bandwidthMHz: 20, startS: 40, endS: null },
      { id: "JAM-02", label: "Stand-off noise jammer", platformId: "TGT-03", technique: "noise", jnrRefDb: 40, bandwidthMHz: 20, startS: 110, endS: null },
    ],
    timeline: [
      { id: "TL-01", atS: 30, kind: "annotation", note: "The strike aircraft is tracked normally. Its jammer switches on in 10 seconds." },
      { id: "TL-02", atS: 100, kind: "annotation", note: "A stand-off jammer beyond radar range is about to switch on in the north-west." },
    ],
    faults: [],
    expected: [
      { id: "EXP-01", description: "Jamming is visible as strobes from both jammers", metric: "jamStrobes", comparator: ">=", value: 2 },
      { id: "EXP-02", description: "Jamming breaks track continuity (at least one track lost)", metric: "lostTracks", comparator: ">=", value: 1 },
      { id: "EXP-03", description: "The strike aircraft burns through before the end", metric: "burnThroughEvents", comparator: ">=", value: 1 },
    ],
    schemaVersion: SCENARIO_SCHEMA_VERSION,
  },
  {
    id: "SCN-08",
    name: "Emitter Identification",
    purpose: "Follow how an ES system sorts interleaved pulses into emitters and identifies them against a library.",
    briefing:
      "Five platforms carry radars of their own. The passive receiver hears all their pulses mixed together in time. ES processing sorts the pulses into emitter tracks by angle of arrival and pulse width, measures each track's RF, pulse width and PRI pattern, and compares them with the ES library. Two aircraft carry the same emitter type: identification gives the type, not the platform. One emitter hops frequency from pulse to pulse. One emitter is not in the library at all, and it sits at almost the same bearing as a known one. Open the emitter tracks in the Signal Analysis Workbench and on the scope (ES layer), and compare identities with what the records show.",
    difficulty: "intermediate",
    durationS: 180,
    seed: 8808,
    concepts: ["electronic support", "deinterleaving", "emitter identification", "PRI", "frequency agility"],
    objectives: [
      { id: "SCN-08.o1", text: "Select an identified emitter track and read its identity and match score.", hint: "Click a dashed bearing line on the scope, or pick a row in the ES emitters tab below." },
      { id: "SCN-08.o2", text: "Find the emitter that the ES library cannot identify.", hint: "Look for an EMITTER_UNKNOWN event or an emitter track marked unknown." },
      { id: "SCN-08.o3", text: "Select two different emitter tracks that have the same identity.", hint: "Same type, different platforms and bearings." },
      { id: "SCN-08.o4", text: "Select a PDW-style record from the frequency-agile emitter.", hint: "Signal Analysis → records table. Its RF changes from pulse to pulse.", optional: true },
    ],
    completionCriteria: "Complete all required objectives before the scenario ends at T+00:03:00.",
    availableControls: COMMON_CONTROLS,
    config: cloneConfig(DEFAULT_CONFIG),
    targets: [
      { id: "TGT-01", label: "Patrol aircraft 1", profileId: "TP-FW-B", startS: 0, endS: null, speedMps: 140, waypoints: [P(32, 36), P(30, 50), P(32, 36), P(30, 50)], rcsScale: 1 },
      { id: "TGT-02", label: "Patrol aircraft 2", profileId: "TP-FW-B", startS: 0, endS: null, speedMps: 140, waypoints: [P(36, 158), P(34, 172), P(36, 158), P(34, 172)], rcsScale: 1 },
      { id: "TGT-03", label: "Aircraft with agile emitter", profileId: "TP-FW-C", startS: 0, endS: null, speedMps: 180, waypoints: [P(42, 252), P(40, 236), P(42, 252), P(40, 236)], rcsScale: 1 },
      { id: "TGT-04", label: "Surface vessel", profileId: "TP-SV-A", startS: 0, endS: null, speedMps: 8, waypoints: [P(24, 318), P(24.5, 321)], rcsScale: 1 },
      { id: "TGT-05", label: "Aircraft with uncatalogued emitter", profileId: "TP-FW-D", startS: 0, endS: null, speedMps: 140, waypoints: [P(29, 41), P(27, 55), P(29, 41), P(27, 55)], rcsScale: 1 },
    ],
    clutterPatches: [],
    masks: [],
    timeline: [{ id: "TL-01", atS: 20, kind: "annotation", note: "Two emitters lie only a few degrees apart in the north-east. Watch how ES keeps them apart." }],
    faults: [],
    expected: [
      { id: "EXP-01", description: "At least four emitter tracks are identified from the library", metric: "emittersIdentified", comparator: ">=", value: 4 },
      { id: "EXP-02", description: "The uncatalogued emitter is reported as unknown", metric: "unknownEmitters", comparator: ">=", value: 1 },
      { id: "EXP-03", description: "No emitter track is given a wrong identity", metric: "wrongIdentifications", comparator: "==", value: 0 },
    ],
    schemaVersion: SCENARIO_SCHEMA_VERSION,
  },
];

export function findScenario(id: string, custom: Scenario[] = []): Scenario | undefined {
  return BUILTIN_SCENARIOS.find((s) => s.id === id) ?? custom.find((s) => s.id === id);
}

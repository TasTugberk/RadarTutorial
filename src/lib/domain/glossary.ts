/**
 * Glossary. Each entry leads with intuition (`short`, `long`), then a practical consequence
 * (`why`). A formula, where useful, is optional detail shown collapsed in the UI.
 */
export interface GlossaryEntry {
  id: string;
  term: string;
  short: string;
  long: string;
  /** What this means in practice for the data you work with. */
  why?: string;
  /** Optional formula or quantitative rule, shown as collapsed detail. */
  formula?: string;
  related: string[];
  /** Grouping on the Glossary page. */
  topic: "radar" | "tracking" | "ew" | "signals" | "simulator";
}

export const GLOSSARY: GlossaryEntry[] = [
  // --- Radar basics ---------------------------------------------------------
  {
    id: "target",
    term: "Target",
    topic: "radar",
    short: "A real object in the scenario: the ground truth.",
    long: "Targets exist only in the simulator. The radar never sees a target directly; it only gets detections when its beam passes over one. The Truth layer shows where targets really are, so you can compare them with what the radar believes.",
    why: "Any system that confuses 'what is there' with 'what was measured' will be wrong in subtle ways. Keep the two apart in your mind and in your data.",
    related: ["detection", "track", "truth"],
  },
  {
    id: "detection",
    term: "Detection",
    topic: "radar",
    short: "One measurement: 'something echoed from roughly here, at this time'.",
    long: "Each time the beam passes, the radar may report detections: a range, a bearing and a radial speed, each with some error. A detection can come from a target, from clutter or from random noise. On its own, a single detection says nothing about which object it belongs to.",
    why: "Detections are noisy, incomplete and sometimes false. Treat each one as evidence, not as an object.",
    related: ["track", "false-alarm", "snr", "pd"],
  },
  {
    id: "track",
    term: "Track",
    topic: "tracking",
    short: "The radar's running estimate of one object, built from many detections over time.",
    long: "The tracker links detections that seem to belong together into a track, and keeps estimating the object's position and velocity. A track starts tentative, is confirmed once enough detections agree, coasts on prediction when updates are missed, and is eventually lost if nothing more arrives. A track can lag, drift, jump to the wrong object or follow clutter.",
    why: "A track is a belief, not a fact. Its state (tentative, confirmed, coasting, lost) tells you how much to trust it.",
    related: ["detection", "gate", "m-of-n", "coasting", "alpha-beta"],
  },
  { id: "truth", term: "Simulation truth", topic: "simulator", short: "What the simulator knows but a real radar never would.", long: "Truth fields (real target positions, the true source of each detection, injected faults) are shown only for training and for the debrief metrics.", why: "In real systems you never have truth; you judge quality from consistency. Truth here lets you check your judgement.", related: ["target"] },
  {
    id: "snr",
    term: "SNR",
    topic: "radar",
    short: "Signal-to-noise ratio: how far an echo stands out above the background noise.",
    long: "A strong echo from a large, close object stands well above the receiver noise; a small or distant one barely does. SNR drops very quickly with range, because the radar's pulse has to travel out and the echo back. More energy on the target (longer pulses, more pulses per look) raises it.",
    why: "Almost every radar behaviour (detection, accuracy, false alarms) comes back to SNR.",
    formula: "Here: SNR = reference SNR + 10·log₁₀(RCS) − 40·log₁₀(R / 30 km) + integration gain + pulse-energy gain − atmospheric loss. The 40·log₁₀ term is the R⁴ fall-off of a two-way echo.",
    related: ["pd", "rcs"],
  },
  {
    id: "pd",
    term: "Probability of detection (Pd)",
    topic: "radar",
    short: "The chance that one look at a target produces a detection.",
    long: "Pd is high for strong echoes and falls as SNR falls. Even a target the radar 'should' see is missed now and then, because echoes fluctuate from look to look. Small or distant targets are missed often.",
    why: "Missed detections are normal. Tracking logic must expect gaps instead of treating each one as a lost object.",
    formula: "Swerling-1 fluctuating target: Pd = Pfa^(1/(1+SNR)). Observed Pd in the debrief = detections ÷ beam opportunities.",
    related: ["pfa", "snr"],
  },
  {
    id: "pfa",
    term: "Pfa",
    topic: "radar",
    short: "Probability of false alarm: how often pure noise crosses the detection threshold.",
    long: "The radar declares a detection when the received power crosses a threshold. A low threshold catches weak targets but lets more noise through; a high threshold does the opposite. Pfa is the setting of that trade-off, per resolution cell.",
    why: "Pfa looks tiny (one in a million), but a radar checks hundreds of thousands of cells per scan, so false detections are a constant stream.",
    formula: "Expected noise false alarms per scan = Pfa × number of range-bearing cells.",
    related: ["false-alarm", "pd"],
  },
  { id: "false-alarm", term: "False alarm", topic: "radar", short: "A detection not caused by a target: noise or clutter.", long: "Noise false alarms appear at random places, scan after scan. Clutter detections come from the environment and cluster where the clutter is.", why: "Downstream code always receives some false detections; it must not create objects from single detections.", related: ["clutter", "pfa"] },
  { id: "clutter", term: "Clutter", topic: "radar", short: "Echoes from the environment (ground, sea, rain) that hide or mimic targets.", long: "Clutter is real reflected energy, just not from anything of interest. A clutter filter suppresses echoes that do not move; the rest can become false detections.", why: "Areas with clutter produce many short-lived tentative tracks and the occasional false confirmed one.", formula: "Modelled as patches with a clutter-to-noise ratio (CNR), reduced by the clutter filter attenuation before thresholding.", related: ["false-alarm"] },
  { id: "rcs", term: "RCS", topic: "radar", short: "Radar cross-section: how 'big' an object looks to the radar, in m².", long: "It depends on size, shape and material, and it fluctuates as the object turns. A large ship can be thousands of times brighter than a small drone.", why: "A low-RCS object is detected only at short range and is missed more often.", related: ["snr"] },
  { id: "range-resolution", term: "Range resolution", topic: "radar", short: "How close two objects can be in range and still be seen as two.", long: "A pulse has a physical length in space. Two objects closer together than about half that length return overlapping echoes, and the radar reports one merged detection.", why: "Longer pulses give more energy but blur nearby objects into one; this is why formations can look like a single target.", formula: "Range resolution = c·τ/2 (1 µs ≈ 150 m).", related: ["pulse-width"] },
  { id: "pulse-width", term: "Pulse width", topic: "radar", short: "How long each transmitted pulse lasts (τ).", long: "Longer pulses put more energy on the target (better SNR) but make range resolution coarser.", why: "A classic radar trade-off: sensitivity against the ability to separate objects.", related: ["range-resolution"] },
  { id: "prf", term: "PRF", topic: "radar", short: "Pulse repetition frequency: how many pulses per second the radar sends.", long: "More pulses per look give a stronger combined echo, but the radar must wait for each echo before the next pulse. Echoes from beyond that listening time arrive after the next pulse and appear at the wrong, shorter range.", why: "A target can appear at a false range ('range folding') without any software fault.", formula: "Unambiguous range = c/(2·PRF).", related: ["unambiguous-range", "pri"] },
  { id: "unambiguous-range", term: "Unambiguous range", topic: "radar", short: "The farthest range the radar can measure without confusion.", long: "Echoes from farther away come back after the next pulse has gone out, so they are measured against the wrong pulse and appear closer than they are.", why: "Recorded here as RANGE_FOLDED events, with the true and apparent ranges.", formula: "c/(2·PRF).", related: ["prf"] },
  { id: "radial-velocity", term: "Radial velocity", topic: "radar", short: "The part of an object's speed that is towards or away from the radar.", long: "The radar measures it from the Doppler shift. An object flying across the beam has almost zero radial velocity even when fast. Positive here means moving away.", why: "Radial velocity alone does not give heading or speed; the tracker derives those from position changes.", related: [] },
  { id: "scan", term: "Scan and beam", topic: "radar", short: "The antenna turns continuously; each direction is looked at once per rotation.", long: "The narrow beam lights up one bearing at a time. An object is seen only when the beam passes over it, so updates come once per scan period (here every few seconds).", why: "Data about any one object arrives in bursts, seconds apart. Between them, everything is prediction.", related: ["track"] },

  // --- Tracking -------------------------------------------------------------
  { id: "gate", term: "Association gate", topic: "tracking", short: "The area around a track's predicted position where its next detection is expected.", long: "Only detections inside the gate are considered for that track. The gate grows while a track is coasting, because uncertainty grows.", why: "Too small and the track misses its own object when it turns; too large and it grabs neighbours' detections.", related: ["track", "association"] },
  { id: "association", term: "Data association", topic: "tracking", short: "Deciding which detection belongs to which track.", long: "When objects are well apart this is easy. When they are close, a detection may fit several tracks, and a wrong choice moves a track onto the wrong object. This simulator uses a simple rule: closest match wins, established tracks first.", why: "Most visible tracker failures (ID swaps, jumping tracks) are association errors.", related: ["gate", "ambiguity"] },
  { id: "ambiguity", term: "Association ambiguity", topic: "tracking", short: "A detection that fits more than one established track.", long: "Recorded as ASSOCIATION_AMBIGUITY. The tracker must still choose one; with crossing objects, a wrong choice swaps the track identities.", why: "Ambiguity events point you to the moments where track identity is least reliable.", related: ["association"] },
  { id: "m-of-n", term: "M-of-N confirmation", topic: "tracking", short: "A new track is confirmed only after M detections in N looks.", long: "One detection could be noise; several consistent detections in a row are probably a real object. A tentative track that cannot reach M within N looks is dropped.", why: "This is the main defence against false tracks, paid for with a delay before real objects are confirmed.", formula: "Default here: 3 hits within 4 opportunities.", related: ["track"] },
  { id: "coasting", term: "Coasting", topic: "tracking", short: "A track carrying on by prediction after an expected update was missed.", long: "The tracker assumes the object kept moving as before. If a detection arrives again, the track recovers; after too many misses (the coast limit) it is declared lost.", why: "A coasting track's position is a guess. Displaying it as if measured hides that uncertainty.", related: ["track"] },
  { id: "alpha-beta", term: "α-β filter", topic: "tracking", short: "A simple tracking filter that blends prediction with each new measurement.", long: "After each detection, the track moves part of the way from where it predicted the object to where the detection says it is (α), and adjusts its velocity a little (β). High gains react fast but are jittery; low gains are smooth but lag behind manoeuvres. It is a simplified cousin of the Kalman filter.", why: "Lag after a turn and jitter on a straight path are both filter-tuning effects, not measurement errors.", formula: "x ← x̂ + α·r, v ← v + (β/Δt)·r, with r the innovation. Stable for 0 < α < 2 and 0 < β < 4 − 2α.", related: ["innovation"] },
  { id: "innovation", term: "Innovation", topic: "tracking", short: "The surprise: how far a detection is from where the track expected it.", long: "Small innovations mean the track predicts well. A sudden jump means the object manoeuvred, the wrong detection was associated, or the measurements are biased.", why: "Innovation history is one of the best clues when a track behaves strangely.", related: ["alpha-beta"] },
  { id: "correlation-id", term: "Correlation ID", topic: "simulator", short: "A label that groups related events together.", long: "All lifecycle events of one track share its ID; events of one scan share the scan ID; a parameter change and its effects share the change ID.", related: ["event"] },
  { id: "event", term: "Event", topic: "simulator", short: "A recorded state change, such as a track being confirmed or a jammer starting.", long: "Events have stable IDs, a time, a type, a severity and references to the objects involved. Simulation events start with EVT-; operator actions with OPR-.", related: ["correlation-id"] },
  { id: "tick", term: "Tick", topic: "simulator", short: "The 100 ms simulation step. All times are seconds since scenario start (T+).", long: "Each tick the simulator moves the beam, moves the targets, makes measurements, updates tracks, receives pulses and records events.", related: [] },

  // --- Electronic warfare ---------------------------------------------------
  {
    id: "ew",
    term: "Electronic warfare (EW)",
    topic: "ew",
    short: "Using the electromagnetic spectrum to sense, deny or protect, and stopping an opponent from doing the same.",
    long: "EW has three parts. Electronic Support (ES) listens to others' emissions to find and identify them. Electronic Attack (EA) interferes with their sensors, for example by jamming a radar. Electronic Protection (EP) keeps your own sensors working despite attack.",
    why: "Radar and EW are two sides of one problem: every radar is also a signal someone else can detect, and every jammer is a problem someone's radar must survive.",
    related: ["es", "ea", "ep"],
  },
  { id: "es", term: "Electronic Support (ES)", topic: "ew", short: "Passively listening to emitters to detect, locate and identify them.", long: "An ES receiver does not transmit. It intercepts pulses from other radars, measures each pulse (frequency, width, timing, direction), sorts the mixed pulse stream into individual emitters and compares them with a library.", why: "ES gives early warning (an emitter is often heard long before it can be seen) but gives a bearing, not a range.", related: ["pdw", "deinterleaving", "emitter-identification", "aoa"] },
  { id: "ea", term: "Electronic Attack (EA)", topic: "ew", short: "Interfering with an opponent's sensors, for example by jamming.", long: "The most common form against radar is noise jamming: transmitting noise on the radar's frequency so that echoes are buried. Deception jamming instead sends fake echoes to create false targets or false positions.", why: "Under jamming, missing detections and lost tracks are expected behaviour, not software faults.", related: ["noise-jamming", "burn-through", "jamming-strobe"] },
  { id: "ep", term: "Electronic Protection (EP)", topic: "ew", short: "Radar features that reduce the effect of jamming.", long: "Examples: changing frequency quickly (frequency agility) so a jammer cannot follow, low antenna sidelobes so jamming from other directions gets in less, and more power or longer looks to win back signal. Each has a cost in complexity, power or time.", why: "EP settings change what the radar reports under jamming; when comparing data from different runs, check the EP configuration first.", related: ["frequency-agility", "sidelobe", "ea"] },
  {
    id: "noise-jamming",
    term: "Noise jamming",
    topic: "ew",
    short: "Transmitting noise on the radar's frequency so real echoes are buried.",
    long: "The radar's receiver hears the jamming as extra noise. Echoes that were clearly above the noise now sit below it and are not detected. A self-protection jammer is carried by the target itself; a stand-off jammer stays far away and screens others.",
    why: "Under noise jamming the radar loses detections in the jammed direction, not everywhere, and it can still see the jammer's bearing.",
    formula: "Detection now depends on S/(J+N) instead of S/N. The jamming-to-noise ratio J/N falls with 1/R² (one-way), the echo with 1/R⁴ (two-way).",
    related: ["burn-through", "jamming-strobe", "sidelobe"],
  },
  {
    id: "burn-through",
    term: "Burn-through",
    topic: "ew",
    short: "The range at which a target's echo becomes strong enough to be seen through its own jamming.",
    long: "As a jamming aircraft comes closer, both its echo and its jamming get stronger at the radar, but the echo grows much faster. At some range the echo wins and the radar detects the aircraft again. That range is the burn-through range.",
    why: "A jammed target is not invisible forever; it reappears at shorter range. EP measures push the burn-through range outwards.",
    formula: "Echo ∝ 1/R⁴, jamming ∝ 1/R², so S/J ∝ 1/R²: halving the range improves S/J by about 6 dB.",
    related: ["noise-jamming", "ep"],
  },
  { id: "jamming-strobe", term: "Jamming strobe", topic: "ew", short: "A line on the radar display along the bearing of a noise jammer.", long: "Whenever the beam points at the jammer, the receiver is flooded with noise, so the whole bearing lights up. The radar learns the jammer's direction but not its distance, because noise carries no echo timing.", why: "Strobes are information: a bearing to a jammer. Two radars at different sites can cross their strobes to locate it.", related: ["noise-jamming", "aoa"] },
  { id: "sidelobe", term: "Sidelobes", topic: "ew", short: "Weak antenna sensitivity outside the main beam.", long: "An antenna mostly listens in one direction, but it also hears a little from every other direction. A strong jammer can push enough noise through these sidelobes to reduce detection everywhere, not just along its own bearing.", why: "Low-sidelobe antennas are a key protection against stand-off jamming.", formula: "Here the sidelobe level is a flat gain relative to the beam peak, e.g. −30 dB.", related: ["noise-jamming", "ep"] },
  { id: "frequency-agility", term: "Frequency agility", topic: "ew", short: "Changing frequency from pulse to pulse.", long: "A radar that hops across a wide band forces a noise jammer either to follow (hard) or to spread its power over the whole band, so less of it lands on each pulse. An ES receiver sees an agile emitter as pulses spread over several frequencies.", why: "The same technique protects a radar against jamming and makes the emitter harder to characterise for ES.", formula: "Spot jammer dilution ≈ 10·log₁₀(agile band ÷ jammer bandwidth) dB.", related: ["ep", "noise-jamming"] },
  { id: "pdw", term: "PDW-style record", topic: "signals", short: "One intercepted pulse, described by a few measured numbers.", long: "A Pulse Descriptor Word lists what the receiver measured for one pulse: time of arrival, frequency, pulse width, amplitude and angle of arrival. Here they come from a simplified receiver model and synthetic emitters.", why: "ES processing works on streams of these records, millions per second in real systems.", related: ["iq", "toa", "aoa", "es"] },
  { id: "deinterleaving", term: "Deinterleaving (pulse sorting)", topic: "signals", short: "Separating a mixed stream of pulses into the emitters that sent them.", long: "The receiver hears all emitters at once, pulses interleaved in time. Sorting groups pulses that share direction and pulse characteristics. Frequency alone is not enough, because some emitters hop frequency and others share nearby frequencies.", why: "Errors here (splitting one emitter in two, merging two into one) propagate into wrong identifications.", formula: "Here: a pulse joins the emitter track within ±max(4σ_AOA, 4°) in angle of arrival and ±15 % in pulse width.", related: ["pdw", "emitter-identification", "pri"] },
  { id: "emitter-identification", term: "Emitter identification", topic: "signals", short: "Matching a sorted emitter's parameters against a library of known emitter types.", long: "The measured frequency, pulse width and PRI pattern are scored against each library entry. A close enough match names the emitter type. If nothing matches, the emitter is reported as unknown: real, measured, but not in the library.", why: "Identification gives a type, not a platform. Two aircraft with the same radar look identical to ES.", formula: "Here: score = 0.4·RF match + 0.3·PW match + 0.3·PRI match; identified at ≥ 0.75.", related: ["deinterleaving", "es"] },
  { id: "pri", term: "PRI", topic: "signals", short: "Pulse repetition interval: the time between one pulse and the next (1/PRF).", long: "A stable PRI repeats exactly; a staggered PRI cycles through a few fixed values; a jittered PRI varies randomly around a mean. The pattern is one of the strongest clues to an emitter's identity.", why: "PRI comes from timing, so it survives even when frequency hops.", related: ["prf", "toa"] },
  { id: "toa", term: "TOA", topic: "signals", short: "Time of arrival of a pulse.", long: "Differences between successive arrival times from the same emitter give its PRI.", related: ["pdw", "pri"] },
  { id: "aoa", term: "AOA", topic: "signals", short: "Angle of arrival: the direction a pulse came from.", long: "The passive equivalent of a radar bearing. An ES system knows the direction of an emitter but not its distance. Matching an AOA to a radar track's bearing is an inference, not a measurement.", related: ["pdw", "es"] },
  { id: "iq", term: "I/Q data", topic: "signals", short: "The raw sampled signal, as pairs of numbers (in-phase and quadrature).", long: "I/Q samples keep both amplitude and phase, so the shape of a pulse and its frequency changes can be seen. Here they are synthesised for a selected record from its emitter profile.", related: ["pdw", "spectrum", "spectrogram"] },
  { id: "spectrum", term: "Spectrum", topic: "signals", short: "How a signal's power is spread over frequency.", long: "A plain pulse shows a peak at its frequency. A chirped (LFM) pulse spreads across a band. A phase-coded pulse spreads in a different pattern.", related: ["iq"] },
  { id: "spectrogram", term: "Spectrogram", topic: "signals", short: "Spectrum over time: how frequency changes during the pulse.", long: "A chirp shows as a diagonal line; a constant tone as a flat line.", related: ["iq"] },
];

export const GLOSSARY_BY_ID = new Map(GLOSSARY.map((g) => [g.id, g]));

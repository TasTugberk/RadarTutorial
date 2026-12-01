# Lesson review from a newcomer's seat, 2026-11-27

Reviewer: a software developer with no EW background, reading all 18 lessons in course order (`src/lessons/index.ts`) and trying to follow them without outside help. Only the English text was reviewed. The Turkish text was not.

Line numbers refer to the English strings in each lesson file, which are the line numbers of the lines quoted. Proposed wording is in English, short, and in the lesson's own tone. Nothing in `src/` was edited.

## Overall impression

The course is well built. Each lesson has one idea, a widget that shows it, tasks, and a "where it is used / in software" block. The writing is plain and the quizzes check understanding, not trivia. Three kinds of problem recur:

1. **Orientation is missing.** Nobody says up front who the listener is, what a receiver is for, or what ES, EA and RWR mean. The lessons then lean on those words.
2. **"Beam" is used long before it is explained.** It is the thread that connects the RF, scan, DF and jamming lessons, and it first appears without a "so what".
3. **Several claims are asserted, not shown.** Examples are the 6 dB per doubling in `db`, pulse compression in `mop`, the hyperbola in `tdoa`, and why the gate follows the stronger echo in `deception`. A newcomer can repeat them but cannot see why they hold.

## Summary table

| # | Lesson (title, file) | Clarity (1-5) | Top issue |
|---|---|---|---|
| 1 | Frequency, wavelength and bands (`rf.tsx`) | 3 | Beam and beamwidth are used without ever saying what a beam is or why a narrow one is wanted |
| 2 | The pulse: width, interval and duty cycle (`pulse.tsx`) | 3 | The "PRI sets how far it can see" claim is stated in one line, and the term "unambiguous range" is never defined |
| 3 | Power, decibels and who hears whom first (`db.tsx`) | 3 | The 6 dB / 12 dB per doubling is asserted and not motivated. The scenario and the word "threshold" arrive too late |
| 4 | Modulation inside the pulse (`mop.tsx`) | 3 | Pulse compression is magic: nothing says why marking the pulse lets the receiver squeeze the echo. "Bandwidth" is not defined |
| 5 | What is a PDW record? (`dtk.tsx`) | 4 | AOA is called the most reliable field, but where it comes from and its caveat are not given |
| 6 | The PDW stream (`dtk-stream.tsx`) | 4 | "Each emitter becomes a horizontal line" is true only for emitters that hold frequency. The link to the next lesson is not stated |
| 7 | PRI patterns (`pri-types.tsx`) | 3 | Stagger and dwell are explained with undefined jargon: blind speeds, range ambiguity, pulse-Doppler |
| 8 | Deinterleaving (`deinterleave.tsx`) | 3 | Step 2 (timing) is never shown. The widget and the dense intro cover only step 1 |
| 9 | Reading the scan from amplitude (`scan.tsx`) | 4 | Conical scan is stated without a reason. The side-lobe numbers are off |
| 10 | Identification against the library (`identify.tsx`) | 4 | "Score" is never defined, and task t2 can leave you with no candidate at all |
| 11 | Radar modes and threat level (`modes.tsx`) | 4 | Why CW illumination means "a weapon is on its way" is not explained. The ranking rule is only discovered in the tasks |
| 12 | Direction finding (`df.tsx`) | 3 | Dense jargon (lobe, channel, gain error, baseline). It never says why 10° versus 1° matters |
| 13 | Location from bearings (`location.tsx`) | 4 | No up-front reason to want a position. The single-platform case is only described, not shown |
| 14 | Location from time differences (`tdoa.tsx`) | 3 | The jump from "a time difference" to "a hyperbola" has no mental picture. FDOA dangles |
| 15 | Noise jamming and burn-through (`jamming.tsx`) | 3 | Switches to the attack side with no bridge. ERP, RCS and main beam are used cold. The "a third, not a tenth" result is unexplained |
| 16 | Deception: false targets and gate stealing (`deception.tsx`) | 3 | Doppler, velocity gate and tracker are undefined. It is never said why the gate follows the stronger copy |
| 17 | The ES chain as a data pipeline (`pipeline.tsx`) | 4 | "Track" is used since lesson 9 and defined nowhere. Threat assessment is missing from the chain |
| 18 | Data pitfalls the domain explains (`data-pitfalls.tsx`) | 4 | Unit vectors and float64 resolution are asserted. Parts drift toward software skill and away from the training aim |

---

## Cross-cutting issues (they affect several lessons)

**x-1. No orientation for the whole course, and abbreviations are used before they are defined.**
- `rf.tsx:12` opens with "Open any electronic warfare (EW) data file and one column is almost certainly called RF". It never says what EW is, who produces the data, or whose seat the learner is in.
- "ES" is used in `pulse.tsx:50` ("ES systems and radar warning receivers") before `db.tsx:19` defines it.
- "ELINT" appears first in `db.tsx:48` and is never defined in a lesson body.
- "RWR" is spelled out in `df.tsx:13` and `modes.tsx:24`, but "radar warning receiver" is already used in `db.tsx:47` and `dtk.tsx:54`.
- "EA" is introduced only in `jamming.tsx:12`, in the lesson where the course turns to the other side.
- Why a learner gets stuck: they read the `where` lists as noise because they do not yet know the roles.
- Proposed fix: a five-line "Start here" before lesson 1, repeated as the opening of `rf`. Wording:
  > Electronic warfare is the contest for the radio spectrum. Radars send pulses. In this course you sit on the listening side: a receiver on a ship or aircraft picks up pulses it did not send, measures them, and works out who is out there and whether they are dangerous. That listening job is **electronic support (ES)**. A **radar warning receiver (RWR)** is the ES unit that warns a crew. **ELINT** is ES done slowly, to study radars. Later we meet the other halves: **electronic attack (EA)**, which interferes with radars, and **electronic protection (EP)**, which is how radars fight back. Each lesson is one step of the listening job.

**x-2. The "beam" thread.** It runs through four lessons and is only explained in one.
- `rf` uses it and never explains it (see rf-1).
- `dtk.tsx:26` says amplitude "changes as the radar's beam sweeps past".
- `scan` is the first place it is defined.
- `jamming.tsx:19-21` relies on "main beam" and "side lobes" and the 40 dB gap.
- Fix: define beam and beamwidth in `rf` (text in rf-1), then point forward ("the lesson on scan shows what this looks like to a listener").

**x-3. AOA is called stable, but the DF lesson shows it moves when you turn.**
- `dtk.tsx:28` says AOA is "the one field an emitter cannot change by itself, so it is the most reliable for sorting".
- `dtk-stream.tsx:16` says direction "changes slowly".
- `deinterleave.tsx:15` says "Angle of arrival comes first, because the emitter cannot choose it".
- `df.tsx:18` says "When the platform turns, the relative bearing changes although the emitter has not moved."
- A newcomer who reads the sorting lessons will think AOA is a fixed label. The turn caveat never reaches the deinterleaving lesson.
- Fix: add one clause in `dtk` and `deinterleave`:
  > ... AOA is fixed by where the emitter is, not by the radar's settings. It is measured from your own platform, though, so a turn shifts every angle at once (the direction-finding lesson shows how to correct for it).

**x-4. Terms used before they are defined.**

| Term | First use | Defined |
|---|---|---|
| ES / ELINT / RWR | `pulse` / `db` | See x-1 |
| threshold (receiver) | `db.tsx:22` | Nowhere. See db-2 |
| Doppler | `pri-types.tsx:23` | Nowhere in the course |
| emitter track / tracker | `scan.tsx:27` | Nowhere. See pipe-1 |
| RCS, ERP | `jamming.tsx:47-48` | Nowhere |
| CW (continuous wave) | `modes.tsx:22` | Only as an abbreviation expansion |
| I/Q samples | `pipeline.tsx:82` | Nowhere |

**x-5. Drift from the training aim.** The brief for this course is understanding EW, not software skills. Some `inSoftware` bullets and most of `data-pitfalls` (uint32 modular subtraction, float64 resolution, lock-free queues in `pipeline.tsx:128`) teach programming. They are accurate and useful to a developer, but they are not EW. Suggestion: keep the bullets that a domain fact explains (angles wrap, dB is a ratio, one-way versus two-way loss) and move the pure software ones to a clearly marked "for the code" line, or drop them.

---

## 1. Frequency, wavelength and bands (`src/lessons/rf.tsx`)

### rf-1. Why beam / beamwidth matters is never said (the owner's known issue)

**Where:** `rf.tsx:25` (first use), `rf.tsx:28-29` (section "Why radars sit where they do"), `rf.tsx:54` and `rf.tsx:56` (task wording), `rf.tsx:74` (the formula).

**Passage:**
> "The choice of band is a trade. How narrow a beam an antenna makes depends on how many wavelengths fit across it. A long wave needs a very large antenna for a narrow beam; a short wave gets the same beam from a dish you can fit into the nose of a missile."
>
> "...tracking and fire-control radars and seekers, which need to point precisely, sit higher."

**Why a learner gets stuck.** The whole section is an argument about how to get a narrow beam, but it never says three things:
1. **What a beam is.** The word first appears at `rf.tsx:25` ("a small antenna has to give a narrow beam") with no explanation. Nowhere is it said that an antenna pours its power into a cone, as a torch does, nor that the cone's opening angle is the beamwidth.
2. **Why a narrow beam is worth the trouble.** The reader is told the *price* (big antenna, or high frequency and absorption) of narrow beams, but never the *benefit*. "Need to point precisely" is the only hint. The reader cannot weigh a trade when one side is blank.
3. **Why a listener cares.** This is an EW course. The reader has just met "RF" as a column in a record. They are not told that a narrow beam is also what makes a radar hard to hear. That is the payoff that links this lesson to `scan` (bursts only while the beam sweeps over you) and `jamming` (main beam versus side lobes).

The widget makes it worse. It prints "beamwidth 2°" and draws a fan, but a learner has no idea whether 2° is narrow or wide, so the tasks ("make the beam narrower than 2°", "bring the beam under 3°") look arbitrary.

**Proposed addition.** Insert it as the first paragraph of section 3 ("Why radars sit where they do"), before the current `s3p1`. About 90 words:

> **Why a narrow beam matters.** An antenna does not radiate equally in all directions. Like a torch, it pours its power into a cone, the **beam**, and the opening angle of that cone is the **beamwidth**. A narrow beam is worth having for three reasons. First, the same power fills a smaller cone, so it carries farther. Second, it says *where* the target is: a 2° beam places a target to within about 3.5 km at 100 km range, a 20° beam only to within 35 km. Third, for us as listeners: a narrow beam lights up only a thin slice of sky, so we hear the radar strongly only when the beam sweeps across us. The price is that the beam must be moved to cover the sky, and a narrow beam needs a big antenna or a short wavelength.

Then reword the current `s3p1` as the explanation of the price (it is already fine), and add one bridge sentence after it:

> Think of ripples passing through a gap: the more wavelengths fit across the gap, the more tightly the wave stays together beyond it.

**Widget fixes (small):**
- Add a readout, "Beam width at 100 km", with a value such as "3.5 km", so the angle turns into something tangible. The formula is `tan(θ/2)·2·100 km`, and the code already has the numbers.
- Change `t2` and `t4` so that each gives its reason, for example: "A tracking radar wants a beam under 2° so it knows where the target is to within a few km at 100 km." That tells the learner why the threshold exists.
- Add a forward pointer in `keys` (`rf.tsx:70`): "A narrow beam also means the radar only hits us now and then: see the lesson on scan."

### rf-2. The lesson opens inside the data, not inside the job

**Where:** `rf.tsx:12`.

**Passage:** "Open any electronic warfare (EW) data file and one column is almost certainly called RF... so the number says a lot about what kind of radar sent the signal."

**Why a learner gets stuck.** The reader does not know what the data file is, who collected it, or why the frequency "says a lot". "Carrier frequency" is also never explained: carrier of what?

**Proposed rewrite.** Use the "Start here" text in x-1, then:
> The **carrier frequency** is the frequency the radar chose to send on. A listening receiver can measure it, so RF is the first clue to who is out there.

### rf-3. The band table loses the reader late

**Where:** `rf.tsx:24-26` and `rf.tsx:26` (NATO letters), readout "NATO letter".

**Passage:** "There is a second letter scheme, used in NATO and EW circles, that runs from A to M... this is a classic source of confusion."

**Why a learner gets stuck.** Ku, K and Ka are one row in the Defs list but three segments on the ruler. The NATO letter is a readout that the learner is told matters, yet never used again in any lesson. It is a piece of trivia placed at the moment the learner is still trying to hold the first mapping (letter to frequency).

**Proposed fix.** Shorten to one sentence and move it below the tasks (or into the "In software" block, where it already appears): "Beware: NATO uses a different set of letters for the same bands, so a bare letter in a report needs its scheme named." Split the Ku/K/Ka row into one line so the ruler and the list agree.

---

## 2. The pulse: width, interval and duty cycle (`src/lessons/pulse.tsx`)

### pulse-1. "PRI sets how far the radar can look" is a one-line claim, and "unambiguous range" is never defined

**Where:** `pulse.tsx:23` (the claim), `pulse.tsx:41` and the widget (the term), `pulse.tsx:43` (task t1 reveals the idea).

**Passage:**
> "The **PRI sets how far the radar can look**. It has to wait for the echo before sending the next pulse; otherwise it cannot tell which pulse an echo belongs to. A wait of 1 ms covers about 150 km out and back."

**Why a learner gets stuck.** The sentence is correct and the reasoning is one clause. The learner never sees the failure case until task t1, where "the target at 320 km shows up at a wrong, closer range". The words "unambiguous range" appear in the widget label and readout with no definition. The "150 km per ms" is also unexplained: why 150 and not 300?

**Proposed addition** (after `s2p1`):
> Here is the failure. Say the radar fires every 1 ms, and a target is 200 km away. Radio waves cover 300 km in a millisecond, so the echo needs 1.33 ms for the round trip. By then the next pulse has already gone out, so the echo lands 0.33 ms *after* that pulse, and the radar reads it as a target at 50 km. It cannot tell the two cases apart. The farthest range where this cannot happen, 150 km for a 1 ms wait, is the **unambiguous range**. (150, not 300, because the signal goes out *and back*.)

### pulse-2. The "so what" for a listener is missing

**Where:** `pulse.tsx:22-24` (section 2), `pulse.tsx:50`.

**Passage:** "What the two numbers give away" then two paragraphs about what *the radar* gains from PRI and PW.

**Why a learner gets stuck.** The heading promises what the numbers "give away", but the text explains the radar designer's reasons. The listener side is a single bullet at `pulse.tsx:50`. The learner does not learn that the receiver can measure PW and PRI but cannot measure range or resolution.

**Proposed addition** (end of `s2p2`):
> We cannot see any of that from outside. What we *can* measure is the pulse width and the interval, and because both were chosen for the radar's job, they give a first guess at the job: long pulses with a long interval suggest search, short ones suggest tracking.

### pulse-3. Peak power, average power and "energy on target" appear without a sentence of meaning

**Where:** `pulse.tsx:24` and the `t4` task at `pulse.tsx:46`.

**Passage:** "The pulse width also sets how much energy goes out. The radar's peak power is limited, so a longer pulse is the simple way to put more energy on a distant target. The average power is the peak power times the duty cycle."

**Why a learner gets stuck.** Why does more energy help? The learner has not yet been told that a distant echo is faint and must stand out of the noise. Task t4 ("bring the duty cycle above 10%") has no stated purpose.

**Proposed fix:**
> A distant echo is faint, and to be noticed it must carry enough energy. Energy is power times time, so when power is capped a longer pulse is the way to get more.

Rewrite t4's lead-in: "See why radars stay far below 10%: a long pulse and a short interval together mean the transmitter is almost always on."

Also expand "ES" and "RWR" in `pulse.tsx:50` (see x-1).

---

## 3. Power, decibels and who hears whom first (`src/lessons/db.tsx`)

### db-1. "6 dB per doubling" is asserted

**Where:** `db.tsx:19`; the formula block at `db.tsx:63-64`.

**Passage:** "...each doubling of distance costs 6 dB. The radar's own echo has to travel out to the target and back, and spreads on both legs: each doubling costs **12 dB**."

**Why a learner gets stuck.** The number 6 is the whole point of the lesson, and the reader gets it as a fact. "Spreads" is not shown. The inverse-square idea sits only in the Formula block at the very end ("∝ 1 / R²").

**Proposed addition** (before `s2p1`'s numbers):
> Think of a light bulb. Its light spreads over the surface of a growing sphere. Double the distance and the sphere has four times the area, so each patch gets a quarter of the light. A quarter is 6 dB less (each factor of 2 is 3 dB, so each factor of 4 is 6 dB). The echo has to do this twice, out and back, so it loses 12 dB.

### db-2. "Threshold" is the engine of the widget and is never defined

**Where:** `db.tsx:22` (`tryIntro`); `db.tsx:32`, `db.tsx:45` (task t4 asks the learner to raise it).

**Passage:** "Each side detects the other while its curve is above its own threshold."

**Why a learner gets stuck.** "Threshold" and "sensitivity" are used as if known. The reader does not know that a receiver can only pick out a signal if it stands above its own noise.

**Proposed addition** (in `s2p1`):
> Every receiver has a weakest level it can still pick out of its own noise: its **threshold**, or sensitivity. Below it, the signal is lost.

### db-3. The "who sees whom" scenario is introduced only in the widget intro

**Where:** `db.tsx:19-20` (claim) versus `db.tsx:22` (the setup); formula note at `db.tsx:65`.

**Passage:** "A radar looks at a platform that carries an ES receiver."

**Why a learner gets stuck.** The claim "the listener hears the radar farther than the radar sees the platform" is made before the reader is told who is who. The formula note then brings in "antenna gain" and "10 m² target" for the first time.

**Proposed addition** (opening of section 2):
> Picture a ship carrying an ES receiver. A radar is searching for that ship. Who notices whom first?

Add to the note at `db.tsx:65`: "Gain is how much an antenna's beam boosts power in the direction it points. Target area (RCS) is how big the target looks to a radar: a larger value gives a stronger echo."

---

## 4. Modulation inside the pulse (`src/lessons/mop.tsx`)

### mop-1. Pulse compression is stated, not explained

**Where:** `mop.tsx:13`.

**Passage:** "...mark the inside of a long pulse so that every part of it is different from every other part. The receiver knows the marking and uses it to squeeze the long echo into a short, sharp one."

**Why a learner gets stuck.** This is the lesson's central idea and the one sentence given for it ("squeeze") is a metaphor. A newcomer cannot see why marking the pulse helps separate two overlapping echoes.

**Proposed addition:**
> Think of a long pulse as a long stretch of road. If the whole road is painted one colour, two echoes that overlap look like a single long smear: you cannot say where either begins. If the road is painted in a changing sequence of colours, then even where two echoes overlap, each carries its own colour at each moment, and the receiver can line up the known sequence and find exactly where each one starts. That lining-up is **pulse compression**.

### mop-2. "Bandwidth" is the key quantity and is never defined

**Where:** `mop.tsx:19`, `mop.tsx:63`, readout "Bandwidth".

**Passage:** "...what decides the resolution is no longer the length of the pulse but its **bandwidth**: how much spectrum the marking makes the pulse occupy."

**Why a learner gets stuck.** The reader has met "frequency" and "RF" as one number. "Spectrum", "bandwidth" and "sweep" are new. The later rule "150 m divided by the bandwidth in MHz" has nothing under it.

**Proposed rewrite:**
> A plain pulse sits on one frequency. A chirp slides from, say, 9395 to 9405 MHz, so it covers a stretch of 10 MHz of the radio spectrum. That stretch is the pulse's **bandwidth**. The wider the stretch, the more finely the pulse can be "marked" in time, and the finer the range resolution. Phase coding gets the same result by flipping the wave upside down, a sequence such as the Barker code, instead of sliding the frequency.

### mop-3. The listener's side is explained after the radar's side, and "RF is a span" contradicts the earlier lessons

**Where:** `mop.tsx:21`.

**Passage:** "Its measured frequency is not a point but a span, and the record of the pulse usually carries a flag or a type for the modulation found inside it."

**Why a learner gets stuck.** Lessons 1 to 3 taught RF as one number in a record. Here it becomes a span with no word on what the PDW now stores (start? centre? end?). Also "LPI radars" appears without an example of why anyone would want to be hard to hear.

**Proposed addition:**
> This changes what we read from the record: instead of one RF value, we may get a range, or one value plus a "chirp" flag. Radars that spread their energy this way are called low probability of intercept (LPI) radars because a receiver tuned to listen for strong narrow pulses can easily miss them.

---

## 5. What is a PDW record? (`src/lessons/dtk.tsx`)

### dtk-1. AOA is promoted without saying where it comes from

**Where:** `dtk.tsx:28`.

**Passage:** "**From which direction** the pulse came. The one field an emitter cannot change by itself, so it is the most reliable for sorting."

**Why a learner gets stuck.** The reader has just heard that a passive receiver "knows the direction but not the distance" and now treats it as given. No hint that direction needs special antennas (the DF lesson) or that it is measured relative to the platform (see x-3).

**Proposed rewrite:**
> **From which direction** the pulse came, measured from your own platform. It comes from comparing the pulse across several antennas (the direction-finding lesson shows how). It is the one field fixed by where the emitter is, not by the radar's settings, so it is the most reliable for sorting. It does shift when you turn, though.

### dtk-2. Amplitude description uses "beam sweeps past" before the idea exists

**Where:** `dtk.tsx:26`.

**Passage:** "It falls with distance and changes as the radar's beam sweeps past."

**Why a learner gets stuck.** This is the first appearance of "beam" for the reader who has not yet seen rf-1 (and with the current `rf` has not seen a beam explained).

**Proposed rewrite:** "It falls with distance, and it rises and falls as the radar's antenna turns towards and away from you (the scan lesson covers this)."

---

## 6. The PDW stream (`src/lessons/dtk-stream.tsx`)

### dtks-1. "Each emitter becomes a horizontal line" is true for only some emitters, and the link to the next lesson is implicit

**Where:** `dtk-stream.tsx:16`.

**Passage:** "An emitter tends to keep its frequency and pulse width from pulse to pulse... each emitter becomes a **horizontal line of dots**."

**Why a learner gets stuck.** A newcomer will generalise it. Frequency-agile and PRI-varying radars are met later and then seem to contradict this. The text also never states that this plot *is* the idea behind the next lesson (deinterleaving).

**Proposed addition** (end of `s2p1`):
> This works for emitters that hold their frequency. Some radars change it from pulse to pulse on purpose, and we will see what that does in the next lessons. Sorting the stream into emitters, by exactly this kind of plot, is called deinterleaving, and it is the topic of a later lesson.

### dtks-2. Why counting lines matters is not said

**Where:** `dtk-stream.tsx:16` and `dtk-stream.tsx:47` (task t2).

**Passage:** "Counting the lines is a first guess at how many emitters are on the air."

**Why a learner gets stuck.** Task t2 asks the learner to count and the page then rewards the right number, without saying why the number matters (every later step, from PRI to identification, assumes a correct count).

**Proposed addition:** "The number of lines is the number of radars: every later step, measuring each radar's PRI, naming it, judging it, starts from a correct count."

---

## 7. PRI patterns (`src/lessons/pri-types.tsx`)

### pri-1. The reasons for stagger and dwell are given in undefined jargon

**Where:** `pri-types.tsx:19` (stagger), `pri-types.tsx:23` (dwell and switch), `pri-types.tsx:21` (jitter).

**Passage:**
> "...It moves the radar's blind speeds apart and helps with range ambiguity."
>
> "Typical of pulse-Doppler radars, which compare bursts to resolve range and velocity ambiguity."

**Why a learner gets stuck.** "Blind speeds", "range ambiguity", "pulse-Doppler" and "velocity ambiguity" are all unknown. "Doppler" is not defined anywhere in the course (x-4). The reader is told these patterns exist for a design reason and then cannot see the reason. "Range ambiguity" is, in fact, the failure shown in `pulse`, and could be reused.

**Proposed rewrite.** Add one definition and shorten:
> A moving target changes the echo's frequency slightly: the **Doppler shift**, which is how radars measure speed. Some speeds get cancelled out, and a target moving at one of them seems to stand still: a *blind speed*. Using two or three intervals in turn moves these blind speeds to different places, so no target is blind at all of them.

For dwell and switch:
> Remember how a too-short interval makes distant echoes land in the wrong place? If the radar sends one burst at one interval and the next at another, a distant echo lands in a different wrong place each time, and the true range is the one both bursts agree on.

### pri-2. The lesson assumes sorted data, but sorting comes next

**Where:** `pri-types.tsx:13`.

**Passage:** "Take the records of one emitter and subtract each arrival time from the next."

**Why a learner gets stuck.** The previous lesson said the stream is a jumble and a difference of neighbours is meaningless. This lesson starts "take the records of one emitter" without saying that the sorting has been done (it is the lesson after this).

**Proposed addition:** "Assume the pulses of one emitter have already been picked out of the stream; the next lesson shows how."

### pri-3. Why the learner should care about patterns is a single clause

**Where:** `pri-types.tsx:14`.

**Passage:** "Two radars with the same mean PRI but different patterns are different radars."

**Proposed addition:** "A pattern is a fingerprint: it is set by the radar's design and rarely changes, so it is one of the best clues for naming a radar."

---

## 8. Deinterleaving (`src/lessons/deinterleave.tsx`)

### deint-1. Step 2 (timing) is described and never shown

**Where:** `deinterleave.tsx:16`; readout "PRI of the largest cluster" (`deinterleave.tsx:35`).

**Passage:** "The second step looks at **timing** inside each cluster. Two emitters in the same direction on the same frequency end up in one cluster, and only their PRIs can pull them apart."

**Why a learner gets stuck.** The widget covers only step 1 (clusters on AOA and RF). Step 2 is a promise. The reader cannot picture how a PRI pulls two emitters apart. The readout "PRI of the largest cluster" shows up with no explanation of how it was computed.

**Proposed addition:**
> To pull them apart by timing, look for gaps that repeat. If one train fires every 1000 µs and another every 1300 µs, the stream in one cluster has two regular rhythms woven together. A sorter picks a candidate interval, checks whether pulses really arrive at that spacing, and sets those aside as one emitter. What is left is the other one.

Add after the widget: "The 'PRI of the largest cluster' readout is the gap between successive records in that cluster: clean when one emitter is inside, irregular when two are mixed."

### deint-2. The sorting rule "AOA first" ignores AOA error and platform motion

**Where:** `deinterleave.tsx:15`.

See x-3. Also: the slider allows AOA tolerance up to 40°, but nothing says how wide a real receiver's AOA error is. The DF lesson, which follows, says an RWR is good to about 10°. Proposed addition: "How wide the AOA window must be depends on the receiver: an amplitude-comparison RWR needs around 10°, an interferometer 1° or less (the direction-finding lesson covers why)."

### deint-3. The `tryIntro` is the densest paragraph in the first half of the course

**Where:** `deinterleave.tsx:25`.

**Passage:** "A simple sorter takes the records in order of arrival: a record joins the first cluster whose centre is within both tolerances, otherwise it starts a new one. Every cluster found gets its own mark and a dashed box showing its window."

**Why a learner gets stuck.** One paragraph introduces cluster, centre, tolerance, window, sorter, true emitters, and a colour-and-mark legend all together.

**Proposed rewrite** (three short lines):
> Each dot is one pulse record, placed by direction (across) and frequency (up). The plus signs mark where three emitters really are. A simple sorter starts a new group for the first record, then puts each next record into a group if it lies within the dashed box around it, or starts a new group if not. Widen or narrow the boxes with the sliders and watch how many emitters it finds.

---

## 9. Reading the scan from amplitude (`src/lessons/scan.tsx`)

This is one of the clearest lessons. Two real issues.

### scan-1. Conical scan is described without a reason

**Where:** `scan.tsx:21`.

**Passage:** "The beam circles tightly around the target tens of times per second. The amplitude never drops out; it carries a **continuous ripple**."

**Why a learner gets stuck.** Why would a radar wobble its beam around a target? The reader cannot connect the ripple to anything the radar wants.

**Proposed addition:** "The radar wobbles the beam on purpose, to feel which side of its axis the target is on: if the echo is stronger on the left, steer left. A listener inside the beam sees the amplitude rise and fall at the wobble rate."

### scan-2. Side-lobe numbers do not match the dB just taught

**Where:** `scan.tsx:26`.

**Passage:** "...typically hundreds to thousands of times weaker (20 to 40 dB)..."

**Why a learner gets stuck.** In the dB lesson 20 dB is a factor of 100 and 40 dB is a factor of 10 000. "Hundreds to thousands" understates the top end by a factor of ten, and the learner has just learned to do this arithmetic.

**Proposed rewrite:** "...typically 100 to 10 000 times weaker (20 to 40 dB)..."

### scan-3. A back-reference to why the beam is narrow would pay off here

**Where:** `scan.tsx:13`.

**Passage:** "A radar antenna gathers its energy into a narrow **beam** and looks around by moving that beam."

**Proposed addition** (if rf-1 is adopted): "(The lesson on frequency showed why: a narrow beam carries farther and says where the target is, but it can only look at a thin slice of sky at a time, so it has to move.)"

---

## 10. Identification against the library (`src/lessons/identify.tsx`)

### ident-1. Task t2 can leave you with no candidate

**Where:** `identify.tsx:52`.

**Passage:** "Stay in the overlap, switch on the pulse width comparison and move the pulse width between 0.2 and 1 µs. Only one candidate is left, and **the extra parameter decides which**."

**Why a learner gets stuck.** In the code, C's PW range is 0.1-0.4 µs and E's is 0.6-1.5 µs. A value of 0.5 µs fits neither, so the learner who follows the instruction literally can land on zero candidates ("unknown") and think they did something wrong.

**Proposed rewrite:** "...switch on the pulse width comparison. Try a pulse width of 0.3 µs, then 0.8 µs. Each time only one candidate is left, and **the extra parameter decides which**."

### ident-2. "Score" and "ranked list" are not defined

**Where:** `identify.tsx:15` and the "Score" column.

**Passage:** "The result is not one truth but a ranked list of candidates, each with a score."

**Why a learner gets stuck.** The learner expects some probability. In the widget the score is simply how many of the compared parameters fall inside the type's ranges (2 of 2, 3 of 3).

**Proposed addition:** "In this lesson a score is simply how many of the compared parameters (frequency, PRI, pulse width) fall inside a type's ranges. Real systems weigh them, but the idea is the same."

### ident-3. No bridge to why the name matters

**Where:** `identify.tsx:14`.

**Proposed addition** (end of `s1p1`): "A name matters because it tells us what the radar can do and how dangerous it is, which is the topic of the next lesson."

---

## 11. Radar modes and threat level (`src/lessons/modes.tsx`)

### modes-1. Why steady CW means a missile is coming is not explained

**Where:** `modes.tsx:22`.

**Passage:** "A further signal appears, often a continuous wave (CW) or a very high PRF, to guide a missile or light up the target for it. **A weapon is assumed to be on its way.**"

**Why a learner gets stuck.** This is the climax of the sequence and the reason the whole ranking exists, yet "CW" and "light up" are bare. The reader cannot see why a missile needs a radar signal from someone else.

**Proposed addition:**
> Some missiles carry no radar transmitter of their own. They fly towards the echo of a radar beam kept steady on the target by the launcher's radar. That steady, continuous beam is the **illumination**, so hearing it is a strong sign a missile is in flight.

### modes-2. The ranking rule is only found by doing the tasks

**Where:** `modes.tsx:24-25` and tasks `modes.tsx:57-58`.

**Passage:** "...rank the emitters it hears... The ranking does not follow signal strength."

**Why a learner gets stuck.** The reader is told it does not follow strength, but not what it does follow. The levels (L1 to L4) look invented. t4 ("with both at the same level, the stronger one moves to the top") states the second half of the rule.

**Proposed addition** (end of `s3p2`): "The rule used here is simple: higher mode first. Only when two emitters are in the same mode does the stronger one go on top."

### modes-3. How does the receiver know it is the same radar after a mode change?

**Where:** `modes.tsx:12`.

**Passage:** "To the receiver the same emitter, from the same direction, suddenly shows a different PRI, a different pulse width and a different scan."

**Why a learner gets stuck.** The previous lessons taught that PRI and PW identify a radar. Now they change. The bullet at `modes.tsx:65` says "the parameter jump looks to the sorter exactly like a new emitter", which is the right worry, but it sits in the `inSoftware` block.

**Proposed addition** (into `s1p1`): "How do we know it is still the same radar? Its bearing and frequency band stay put, and the new parameters are ones that radar type is known to use in another mode."

---

## 12. Direction finding (`src/lessons/df.tsx`)

### df-1. Too much new jargon at once, and the key physical picture is missing

**Where:** `df.tsx:13-16`; widget `df.tsx:34-35`.

**Passage:** "Each antenna hears best along its own axis and progressively worse to the sides... A **phase interferometer** compares the phase of the pulse between closely spaced antennas and reaches about 1° or better; it needs several antenna spacings (baselines) to rule out ambiguous angles."

**Why a learner gets stuck.** Lobe, channel, gain error, baseline, phase and "ambiguous angles" arrive in five short paragraphs. The interferometer sentence is a black box. The widget slider "Gain error of channel 1" has no reason given: why would a channel have a gain error?

**Proposed additions:**
- For amplitude comparison: "Picture four cupped hands around your head. Each hears best in front of it. A sound from the front-right is loudest in the front-right hand and a little less in the neighbour. The *ratio* of the two loudnesses says where between them the sound came from."
- For the interferometer (using the wavelength idea from the first lesson): "A wave reaches the nearer of two antennas slightly before the other. The gap is a fraction of a wavelength, which the receiver reads as a phase difference. Because the wavelength is only centimetres, a tiny gap gives a measurable phase and so a fine angle."
- For the gain-error slider: "In real hardware each antenna's receiver chain amplifies slightly differently, by cables, temperature and ageing. To the maths, a 1 dB mismatch looks like the emitter has moved 4°."

### df-2. It never says why 10° versus 1° matters

**Where:** `df.tsx:15`, and the `where` bullet at `df.tsx:47` ("every degree counts").

**Passage:** "Errors of the order of 10° are typical."

**Why a learner gets stuck.** The reader has no sense of whether 10° is bad. The reason (the next two lessons turn bearings into positions) appears only in a `where` bullet.

**Proposed addition:** "To see why this matters: a 1° error at 100 km range moves the line by 1.7 km, a 10° error by 17 km. The next lesson crosses bearings to find a position, and the quality of those bearings decides how big the uncertainty area is."

### df-3. The "turn the platform" lesson is not tied back to sorting

**Where:** `df.tsx:18`.

See x-3. Proposed addition (end of `s3p1`): "This is why sorters compare *true* bearings, and why software must convert before it clusters."

---

## 13. Location from bearings (`src/lessons/location.tsx`)

### loc-1. No up-front reason to want a position

**Where:** `location.tsx:13` (opening).

**Why a learner gets stuck.** The lesson explains how to locate an emitter before saying why. The `where` list names platforms but not the purpose.

**Proposed addition** (first sentence): "Knowing a radar is out there is not enough. How far away it is decides whether it can reach you, whether to turn away, and whether anyone can find it."

### loc-2. The common single-platform case is described but not shown

**Where:** `location.tsx:14` (text) versus `location.tsx:22` (widget: stations A and B).

**Passage:** "The second place does not have to be a second platform. A single aircraft or ship can take bearings one after another as it moves."

**Why a learner gets stuck.** The learner may not see that the widget's station B can be the same aircraft a minute later, so the big takeaway ("long leg flown, better angle") is not tied to the widget.

**Proposed addition:** relabel in the widget "Station B (or the same aircraft after it has flown on)" and add to the `tryIntro` "Think of B as the same platform at a later time."

---

## 14. Location from time differences (`src/lessons/tdoa.tsx`)

### tdoa-1. The jump from "one difference" to "a hyperbola" has no picture

**Where:** `tdoa.tsx:14`.

**Passage:** "All the points that are, say, 6 km farther from A than from B form a curve, a hyperbola; when the difference is zero, the curve is the straight line midway between the two."

**Why a learner gets stuck.** Most newcomers do not carry a mental picture of a hyperbola. The sentence says what the curve is and not why one difference leaves many possible places.

**Proposed addition:**
> Try it on a map. Stand exactly on the line midway between A and B: you are equally far from both, so the difference is zero. Now step along that line: still zero. The same trick works for any other difference: there is a whole curve of positions that are 6 km farther from A than from B. One time difference only tells you which curve you are on, not where on it.

### tdoa-2. No bridge from the previous lesson

**Where:** `tdoa.tsx:13`.

**Passage:** "Two receivers some distance apart record the same pulse."

**Proposed addition** (opening): "A single receiver gave us only a line (a bearing). Here is a way to get a position from timing alone, without any direction-finding antenna, at the cost of several receivers that share a clock."

### tdoa-3. FDOA is introduced and dropped

**Where:** `tdoa.tsx:19`.

**Passage:** "Its companion is FDOA: when the receivers move, the same signal arrives at slightly different frequencies..."

**Why a learner gets stuck.** FDOA is never mentioned again and "Doppler" is not defined. The sentence adds a term the reader cannot use.

**Proposed fix:** either cut the sentence or end it with "(this is the Doppler shift, the same effect that lets radars measure speed)". The formula note at `tdoa.tsx:59` with `sin(γ/2)` is also hard to read without a line of explanation: "γ is the angle at the emitter between the two receivers: the narrower it is, the more a timing error costs."

---

## 15. Noise jamming and burn-through (`src/lessons/jamming.tsx`)

### jam-1. No bridge from listening to attacking

**Where:** `jamming.tsx:12`.

**Passage:** "**Noise jamming** is electronic attack (EA) in its plainest form..."

**Why a learner gets stuck.** After 14 lessons about listening, the course turns without comment to the side that interferes. The reader does not know whose seat they are now in (the jammer's? the radar's?) or why a listening course covers this.

**Proposed addition** (opening):
> So far we have listened. EW has other halves too. Electronic attack (EA) interferes with a radar so it cannot do its job. The next two lessons show two ways, and how the listening you have learned (frequency, PRI, mode) is what makes the attack possible.

### jam-2. "Burn-through falls to about a third, not a tenth" is a surprise with no explanation

**Where:** `jamming.tsx:56` (task t2) and the formula at `jamming.tsx:78`.

**Passage:** "The power went up ten times, yet the burn-through range fell to **about a third**, not a tenth."

**Why a learner gets stuck.** This is the best intuition-builder in the lesson, but the learner is only shown the result. The reason (a square root, from the echo falling twice as fast) sits in the formula block.

**Proposed addition** (after the task):
> Why a third? Doubling the distance costs the jamming 6 dB but the echo 12 dB, so range moves the echo twice as fast as the jamming. To make up a 10 dB gain in jamming power you only need to shift the range by half that on the echo's scale: a factor of about 3 (the square root of 10), not 10.

### jam-3. ERP, RCS and the 40 dB gap are used cold

**Where:** `jamming.tsx:47-48`, `jamming.tsx:19` and `jamming.tsx:58`, formula block `jamming.tsx:75-80`.

**Passage:** "Jammer power (ERP in the radar's band)", "Target size (RCS)", and "about **40 dB** more power than self-protection needed".

**Why a learner gets stuck.** ERP and RCS are never defined. The 40 dB is not derived. The reader had a hint in the scan lesson (side lobes are 20-40 dB weaker) and this is where it pays off, but it is not said. The formulas use a radar range equation with `(4π)³`, which sits oddly in an intuition-first course.

**Proposed additions:**
- ERP: "ERP is the jammer's radiated power including the boost from its antenna, counted only inside the radar's frequency band."
- RCS: "RCS is how large the target looks to a radar. A bigger target returns a stronger echo."
- For 40 dB: "A radar's side lobes are 20 to 40 dB weaker than its main beam (see the scan lesson), so a jammer entering through a side lobe needs that much more power."
- Label the formula block "For the curious" or fold it.

---

## 16. Deception: false targets and gate stealing (`src/lessons/deception.tsx`)

### dec-1. It is never said why the radar's gate follows the stronger copy

**Where:** `deception.tsx:21`.

**Passage:** "The jammer first lays a stronger copy exactly on top of the real echo, then slowly increases the copy's delay and walks the gate away from the target, then goes silent."

**Why a learner gets stuck.** The trick depends on the tracker preferring the stronger of two echoes inside its gate. The text says "stronger" but never says that the tracker locks onto the strongest echo in its gate. Without that, step 2 (walking away) looks like magic.

**Proposed addition:** "A tracking radar simply follows the strongest echo inside its gate. Once the stronger false copy sits on top of the real one, the gate follows the copy wherever it goes."

### dec-2. Doppler, velocity gate, tracker and "g" are undefined

**Where:** `deception.tsx:23` (velocity gate), `deception.tsx:32` (A-scope), `deception.tsx:51` (6 g), `deception.tsx:68`.

**Passage:** "The same game in Doppler: the copy's frequency is shifted little by little and the velocity gate is led away from the real target."

**Why a learner gets stuck.** There is no definition of Doppler anywhere in the course (x-4). "Tracking radar" and "tracker" are not defined either, and "g" is not explained.

**Proposed fix:** either cut velocity-gate pull-off to one clause ("the same trick applied to speed instead of range") or define Doppler once, early (see pri-1). Add in `tryIntro`: "A tracking radar follows one target by looking at echoes only inside a narrow window (the gate) around where it expects that target. 6 g is the sort of acceleration a real aircraft cannot exceed; a faster jump is rejected as impossible."

### dec-3. The dependency on the earlier lessons is stated in one place only

**Where:** `deception.tsx:29`.

**Passage:** "...there is no point in range gate pull-off against a radar that is only searching, because there is no gate to steal."

This is good and could be one line stronger by reusing the "modes" lesson: "That is why the listening lessons matter: the jammer first has to hear that the radar has moved from search to track."

---

## 17. The ES chain as a data pipeline (`src/lessons/pipeline.tsx`)

### pipe-1. "Track" and "fusion" are used since lesson 9 and never defined

**Where:** `pipeline.tsx:15` (first use in this lesson); earlier uses at `scan.tsx:27`, `modes.tsx:65`.

**Passage:** "...the emitters are tracked, identified, located and shown to the operator."

**Why a learner gets stuck.** The reader has met "emitter track" in `inSoftware` blocks without a definition. Stage names "Tracking and parameter extraction" and "Location and fusion" and "I/Q samples" are new.

**Proposed addition:**
> A **track** is the receiver's running record of one emitter: the parameters measured so far, its bearing history, its mode, and its identity. It is updated every time a new pulse from that emitter arrives, so one emitter becomes one track on the screen. **Fusion** means combining the bearings or tracks of several platforms into one picture.

### pipe-2. The chain has no stage for the mode and threat assessment

**Where:** the `stName` list at `pipeline.tsx:46-52`.

**Why a learner gets stuck.** The scan and modes lessons taught a reasoning step (read the scan, assess the mode, rank the threat). A learner looking for where it lives finds nothing between "Identification" and "Display".

**Proposed fix:** extend stage 5 to "Identification and threat assessment" and say in its description that scan, mode and threat level are worked out here from the tracked parameters.

### pipe-3. A single worked example would make it stick

**Where:** `pipeline.tsx:15-16`.

**Proposed addition:** one line following a single pulse train from antenna to screen, for example: "A burst of 40 pulses on 9.4 GHz arrives: the receiver measures 40 records, the sorter puts them in one group, the tracker computes a 1 ms PRI, the library says 'Track radar B', and the display shows a symbol, level high."

---

## 18. Data pitfalls the domain explains (`src/lessons/data-pitfalls.tsx`)

### pit-1. "Add the unit vectors" and float64 resolution are asserted

**Where:** `data-pitfalls.tsx:16` and `data-pitfalls.tsx:22`.

**Passage:** "Average bearings by adding their unit vectors" and "at today's Unix time one step is about 240 ns".

**Why a learner gets stuck.** Both are correct, and each is given as a recipe without a picture. Domain tasks aside, a developer with no background in numerics would not know why.

**Proposed additions:**
- "Think of each bearing as an arrow of length 1 pointing that way. Add the arrows and the sum points at the average direction. For 359° and 1° the arrows add up to north."
- "A float64 keeps about 16 significant digits. 1.7 billion seconds already uses ten of them on whole seconds, leaving about seven for the fraction: 100-ns steps."

### pit-2. Parts of the lesson are software skill, not EW

**Where:** `data-pitfalls.tsx:87` (uint32 modular subtraction), `data-pitfalls.tsx:22` (float64 epoch), `pipeline.tsx:128`.

See x-5. The lesson is the clearest and best-written one in the software module. Its strongest parts, angles, decibels and units/references, are domain knowledge. The counter-rollover and float64 parts are generic engineering with an EW example. Keep them if you want the course to double as a developer primer; otherwise consider marking them as such.

### pit-3. The opening promises "four" but the section after the tasks adds a fifth with no demo

**Where:** `data-pitfalls.tsx:13` ("four classic pitfalls") and `data-pitfalls.tsx:24` ("The fifth pitfall needs no demonstration").

**Why a learner gets stuck.** Mild, but the count changes in the middle. **Proposed fix:** write "five" at the top: "four you can try below, and a fifth, units and references, that needs no demonstration."

---

## Strengths worth keeping

- The **try-it tasks** work: each task has a clear visible outcome, and several (pulse t1, scan t4, db t1-t4, tdoa t2, jamming t2) are real "aha" moments.
- **Quizzes** mostly test reasoning, not recall (db.q1, pri-types.q2, pipeline.q1, tdoa.q2 are excellent).
- The **"In software" blocks** tie each concept to a bug the learner might meet later.
- The **chain of dependence** between lessons is real (pulse to PDW to stream to deinterleave to scan to library to mode), and many lessons explicitly say so. The fixes above mostly add one-sentence bridges and reasons, not new content.

---

## Verification (step 2, done by Claude Opus against the source)

Each item was checked against the lesson code and EW facts. **ACCEPTED** items are applied in English and Turkish. "(mod)" means accepted with corrected wording.

| Item | Decision | Reason |
|---|---|---|
| x-1 | ACCEPTED (mod) | No separate "Start here" page. A short orientation paragraph opens `rf` instead, where the course starts. |
| x-2 | ACCEPTED | Done through rf-1, dtk-2, scan-3 and jam-3. |
| x-3 | ACCEPTED | True: AOA is measured relative to the platform (df.tsx says so). Caveat added in `dtk` and `deinterleave`. |
| x-4 | ACCEPTED | Each term gets defined where it first matters: threshold (db-2), Doppler (pri-1), track (pipe-1, plus a short gloss in scan), RCS/ERP (jam-3), CW (modes-1), I/Q (pipeline). |
| x-5 / pit-2 | REJECTED (left for the owner) | Removing or moving the software-oriented content is a course-scope decision. Nothing deleted. |
| rf-1 | ACCEPTED | Checked: a 2° beam at 100 km is 2·100·tan 1° ≈ 3.5 km wide, and a 20° beam ≈ 35 km. Added the paragraph, a "beam width at 100 km" readout, reasons in t2/t4, and a forward pointer. The ripple/gap bridge sentence was not added because the paragraph is long enough. |
| rf-2 | ACCEPTED (mod) | `s1p1` already explains carrier frequency. Only the orientation (x-1) was added. |
| rf-3 | REJECTED | The NATO paragraph is two sentences, and the inSoftware bullet relies on it. The Ku/K/Ka grouping is an intentional summary. |
| pulse-1 | ACCEPTED | Checked: 200 km target, 400 km round trip at 300 km/ms is 1.33 ms, so the echo shows 0.33 ms after the next pulse, i.e. 50 km. |
| pulse-2, pulse-3 | ACCEPTED | |
| db-1 | ACCEPTED | Inverse-square reasoning is correct (4× area is 6 dB). |
| db-2, db-3 | ACCEPTED | |
| mop-1 | ACCEPTED | |
| mop-2 | ACCEPTED | c/2B = 150 m per MHz is correct. Phase coding is 180° flips. |
| mop-3 | ACCEPTED | |
| dtk-1 | ACCEPTED | |
| dtk-2 | ACCEPTED (mod) | Keeps the word "beam" (now defined in `rf`) and adds a pointer to the scan lesson. |
| dtks-1, dtks-2 | ACCEPTED | |
| pri-1 | ACCEPTED (mod) | Blind speed reworded correctly: a target whose Doppler shift matches a multiple of the pulse rate looks stationary and is filtered out with the ground clutter. |
| pri-2, pri-3 | ACCEPTED | pri-3 reworded: "set by the design", not "rarely changes", since modes change PRI. |
| deint-1, deint-2, deint-3 | ACCEPTED | Wording matched to the actual widget and readout code. |
| scan-1 | ACCEPTED | |
| scan-2 | ACCEPTED | 20 to 40 dB is 100 to 10 000 times, so the text was wrong. |
| scan-3 | ACCEPTED | |
| ident-1 | ACCEPTED | Confirmed: C's PW is 0.1–0.4 µs and E's is 0.6–1.5 µs, with ±0.05 µs tolerance, so 0.5 µs fits neither. |
| ident-2 | ACCEPTED | Confirmed: the score is a count of matching parameters. |
| ident-3 | ACCEPTED | |
| modes-1, modes-2, modes-3 | ACCEPTED | modes-2 wording checked against the ranking code. |
| df-1 | ACCEPTED | "1 dB ≈ 4°" matches task t2 and the figure model. |
| df-2 | ACCEPTED | 1° at 100 km ≈ 1.7 km and 10° ≈ 17 km, both correct. |
| df-3 | ACCEPTED | |
| loc-1, loc-2 | ACCEPTED | loc-2 is applied in the text and tryIntro, not as a new widget. |
| tdoa-1 | ACCEPTED | |
| tdoa-2 | ACCEPTED (mod) | The previous lesson already crossed bearings from two places, so the bridge says "no DF antenna needed", not "a single receiver gave only a line". |
| tdoa-3 | ACCEPTED | A Doppler pointer and a γ explanation were added. |
| jam-1 | ACCEPTED | |
| jam-2 | ACCEPTED (mod) | The reviewer's explanation was muddled. Correct reasoning: closing in helps the echo (12 dB per halving) twice as fast as the jamming (6 dB), so the net gain is 6 dB per halving. Recovering 10 dB needs a range factor of √10 ≈ 3. |
| jam-3 | ACCEPTED (mod) | ERP, RCS and the 40 dB gap are explained. The formula block was not relabelled because the kit's Formula component is already a separate, optional block. |
| dec-1, dec-2, dec-3 | ACCEPTED | |
| pipe-1, pipe-2, pipe-3 | ACCEPTED | pipe-2 was done in the stage name and description only. |
| pit-1 | ACCEPTED (mod) | The reviewer's float64 figure contradicted the lesson. Correct: at 1.7·10⁹ s a float64 step is 2⁻²² s ≈ 240 ns (the lesson is right). The explanation was written to match. |
| pit-3 | ACCEPTED | |

---

## Applied (step 3)

All ACCEPTED items were applied in English and Turkish across all 18 lesson files, except the tdoa-3 γ note, which the formula note already covered. `npm run typecheck` is clean and `npm test` passes (53/53). Nothing was committed.

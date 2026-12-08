# Concepts: what & why — Level IV {#concepts-level-iv}

*Level: IV*

The ideas behind the Level IV fault and protection questions. These build on the [Level II](#/study/concepts-level-2.md) and [Level III](#/study/concepts-level-3.md) concepts.

Every topic below has a **Deep dive →** link to its own page: the physical picture, how it shows up on test gear, worked examples, and a short self-check.

- [Per-unit: why engineers use it](#/study/concepts-level-4.md/per-unit)
- [Symmetrical components](#/study/concepts-level-4.md/symmetrical-components)
- [X/R ratio and asymmetrical fault current](#/study/concepts-level-4.md/x-over-r)
- [Differential protection](#/study/concepts-level-4.md/differential)
- [Coordination and selectivity](#/study/concepts-level-4.md/coordination)

## Per-unit: why engineers use it {#per-unit}

*Level: IV*

**[Deep dive: Per-unit: why engineers use it →](#/study/deep/per-unit.md)**

**What it is.** Each quantity is written as a fraction of a chosen base value. If the base is 480 V, then 456 V is 0.95 per unit.

**Why it's used.** With bases chosen properly on each side, a transformer's turns ratio drops out of the math: the same per-unit value describes both sides. Machines of very different sizes end up with similar per-unit impedances, so it's easy to spot an odd value. Fault studies become simple series and parallel impedance math.

**Math.** See [base changes and fault math](#/study/math.md/fault-math).

**Common mix-up.** Mixing per-unit values on different bases. Convert every impedance to one common MVA (and voltage) base before adding them.

**In the bank.** 19 theory questions use this (Level II: 3 · Level III: 5 · Level IV: 11), mostly in *Meters and math*, *Transformers*. Pick those topics in [Drills](#/drills).

## Symmetrical components {#symmetrical-components}

*Level: IV*

**[Deep dive: Symmetrical components →](#/study/deep/symmetrical-components.md)**

**What it is.** A method that breaks any unbalanced set of three phasors into three balanced sets:

- **Positive sequence:** normal rotation (A-B-C). This is what a healthy system mostly is.
- **Negative sequence:** reverse rotation (A-C-B).
- **Zero sequence:** all three equal and in step, with no rotation.

**Why it's used.** Balanced sets are easy to analyze. Each fault type creates a recognizable mix:

- Three-phase fault: positive sequence only.
- Line-to-line fault: positive and negative, no zero.
- Line-to-ground fault: positive, negative, and zero.

**Why it matters in the field.** Zero-sequence current needs a return path through ground or neutral, and a delta winding traps it (it circulates inside the delta and doesn't pass through). So a ground fault on the wye side of a delta-wye bank puts no zero-sequence current into the delta-side lines, and ground relays on the delta side never see it. Negative-sequence current heats rotors, which is why generators and motors have negative-sequence protection.

![A ground fault on a wye line sends zero-sequence current through the wye neutral; on the delta side it circulates inside the triangle and leaves no zero-sequence current on the lines](knowledge/img/xfmr/zero-seq-trapped-in-delta.svg "A wye-side ground fault: I0 returns through the grounded X0 and circulates inside the delta. No zero-sequence current reaches the delta lines.")

**Math.** See [symmetrical components and asymmetry](#/study/math.md/sequence).

**Common mix-up.** Zero-sequence current isn't "residual" by coincidence: the sum of the three phase currents is three times the zero-sequence current. A residual ground relay is measuring exactly that sum.

**In the bank.** 11 theory questions use this (Level II: 2 · Level III: 4 · Level IV: 5), mostly in *Meters and math*, *Grounding and ground resistance*, *Motors*. Pick those topics in [Drills](#/drills).

## X/R ratio and asymmetrical fault current {#x-over-r}

*Level: IV*

**[Deep dive: X/R ratio and asymmetrical fault current →](#/study/deep/x-over-r.md)**

**What it is.** X/R is the ratio of reactance to resistance in the path to a fault. It sets how much DC offset the first cycles of fault current carry.

**Why it happens.** Current in an inductive circuit can't jump instantly. If a fault starts at a point on the voltage wave where the steady-state current "should" already be large, the circuit makes up the difference with a decaying DC component. The first peaks are bigger than the symmetrical value, then settle down. The decay speed is set by L/R, so a higher X/R means a bigger and longer-lasting offset.

**Why it matters in the field.** Breakers and fuses are tested at a certain X/R. Systems close to big transformers or generators can have higher X/R than the test value, and then ratings need adjusting. DC offset is also a major cause of CT saturation (see [CT saturation](#/study/concepts-level-3.md/ct-saturation)).

**Math.** See [symmetrical components and asymmetry](#/study/math.md/sequence).

**Common mix-up.** The offset depends on *when* in the cycle the fault happens. Same system, same fault location, different offset each time. The maximum case is used for ratings.

**In the bank.** 9 theory questions use this (Level III: 2 · Level IV: 7), mostly in *Meters and math*, *Instrument transformers*, *Switches and fuses*. Pick those topics in [Drills](#/drills).

## Differential protection {#differential}

*Level: IV*

**[Deep dive: Differential protection →](#/study/deep/differential.md)**

**What it is.** A relay compares the current going into a protected zone with the current coming out. In a healthy zone they match. If they don't, current is leaking somewhere inside, which means a fault.

**Why it works.** It's Kirchhoff's current law: what goes into a node must come out. Faults outside the zone pass through, so in equals out, and the relay stays put. That makes it fast and very selective.

**Why it's not perfect.** CTs never match exactly, and their errors grow at high through-current. So the relay uses a *percentage (slope) restraint*: the more current passes through, the more difference it tolerates before tripping. Transformer differentials also have to deal with:

- the turns ratio and CT ratio mismatch,
- the 30° phase shift across a delta-wye bank,
- magnetizing inrush, which flows on one side only and looks like an internal fault. Inrush is rich in 2nd harmonic, so relays use that to restrain.
- overexcitation, which also draws extra magnetizing current on one side. It shows up mostly as 5th harmonic, which some relays use to block.

![A delta-wye bank with CTs connected in wye on the delta side and in delta on the wye side, both feeding one differential relay](knowledge/img/xfmr/diff-ct-compensation.svg "Delta CTs on the wye side make the same 30° shift as the bank, so through-load current lines up at the relay. Delta CTs on the wye side also trap zero-sequence current, so an outside ground fault doesn't look like a differential. The CT delta must be connected the same way as the bank's delta. Many microprocessor relays use wye CTs on both sides and do the shift and zero-sequence removal in settings. (IEEE C37.91-2021 Annex D)")

See [differential math](#/study/formulas-level-3.md/f3-diff). For where the 30° comes from, see [delta-wye banks and the 30° shift](#/study/deep/delta-wye-shift.md).

**Common mix-up.** A differential relay doesn't protect outside its CTs. Where zones don't overlap, a fault between a CT and its breaker can land in a blind spot.

**In the bank.** 5 theory questions use this (Level II: 4 · Level III: 1), mostly in *Transformers*, *Instrument transformers*, *Protective relays*. Pick those topics in [Drills](#/drills).

## Coordination and selectivity {#coordination}

*Level: IV*

**[Deep dive: Coordination and selectivity →](#/study/deep/coordination.md)**

**What it is.** Setting protective devices so the one closest to a fault trips first, and devices further upstream only trip if it fails.

**Why it works.** Each device's time-current curve sits below and to the left of the one upstream, with a time margin between them. That margin covers breaker operating time, relay overtravel, and tolerances, so the downstream device has time to clear before the upstream one decides to trip.

**Why it matters in the field.** Good coordination keeps an outage small. But slower upstream settings mean more arc-flash energy, so coordination and arc-flash safety have to be balanced. Field testing proves the devices actually operate where the study says.

**Math.** See [feeder coordination math](#/study/relays.md/coordination) and [coordination](#/study/formulas-level-4.md/f4-coord).

**Common mix-up.** Comparing curves without putting them on the same voltage base. A curve on the primary of a transformer must be shifted by the turns ratio before you compare it with the secondary devices.

**In the bank.** 3 theory questions use this (Level IV: 3), mostly in *Systems, studies, and commissioning*, *Electrical safety / NFPA 70E*. Pick those topics in [Drills](#/drills).

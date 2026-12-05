# Concepts: what & why — Level III {#concepts-level-iii}

*Level: III*

The what and why behind the Level III theory questions. Start with the [Level II concepts](#/study/concepts-level-2.md) if any of the basics (reactance, power factor, lagging and leading) feel shaky. Next up: [Level IV concepts](#/study/concepts-level-4.md).

Every topic below has a **Deep dive →** link to its own page: the physical picture, how it shows up on test gear, worked examples, and a short self-check.

When a section says **Analogy**, it is a memory aid, not the physics.

- [Harmonics](#/study/concepts-level-3.md/harmonics)
- [Insulation power factor and tan delta](#/study/concepts-level-3.md/tan-delta)
- [Partial discharge](#/study/concepts-level-3.md/partial-discharge)
- [Voltage unbalance and why motors hate it](#/study/concepts-level-3.md/unbalance)
- [CT saturation and the knee point](#/study/concepts-level-3.md/ct-saturation)
- [Percent impedance and fault current](#/study/concepts-level-3.md/percent-impedance)
- [System grounding: solid, resistance, ungrounded](#/study/concepts-level-3.md/system-grounding)
- [Inverse-time overcurrent](#/study/concepts-level-3.md/inverse-time)
- [Distance (impedance) relaying](#/study/concepts-level-3.md/distance)

## Harmonics {#harmonics}

*Level: III*

**[Deep dive: Harmonics →](#/study/deep/harmonics.md)**

**What it is.** Harmonics are currents or voltages at whole-number multiples of the power frequency: 180 Hz is the 3rd harmonic on a 60 Hz system, 300 Hz the 5th, and so on. Add them to the clean 60 Hz wave and you get a distorted shape.

![A distorted current wave made from a 60 hertz fundamental plus a third harmonic](knowledge/img/concepts/harmonic-distortion.svg)

**Why it happens.** Nonlinear loads (drives, rectifiers, UPS units, LED and computer power supplies) don't draw current smoothly. They take it in pulses near the voltage peaks. Any repeating non-sine shape can be broken down into a fundamental plus harmonics.

**Why it matters in the field.**

- Extra heating in transformers, motors, and cables, beyond what the RMS load suggests.
- **Triplen harmonics** (3rd, 9th, 15th...) are in step on all three phases, so in a wye system they add up in the neutral instead of cancelling. A neutral can carry more current than the phases.
- A capacitor bank and the system inductance can resonate near a harmonic, amplifying it (see [resonance](#/study/concepts-level-2.md/resonance)).
- Averaging meters misread distorted waves. Use true-RMS.

**Math.** See [harmonics at the PCC](#/study/math.md/harmonics).

**Common mix-up.** THD (distortion relative to the present fundamental) vs TDD (relative to a fixed maximum demand current). A lightly loaded feeder can show a high THD that isn't a real problem.

**In the bank.** 18 theory questions use this (Level II: 2 · Level III: 12 · Level IV: 4), mostly in *Meters and math*, *Transformers*, *Insulation resistance, PI, and DAR*. Pick those topics in [Drills](#/drills).

## Insulation power factor and tan delta {#tan-delta}

*Level: III*

**[Deep dive: Insulation power factor and tan delta →](#/study/deep/tan-delta.md)**

**What it is.** An AC test on insulation. The current through good insulation is almost all capacitive, leading the voltage by nearly 90°. A small part is in phase with voltage: that's the loss (heat) in the insulation. Power factor and tan delta (dissipation factor) both measure how big that loss part is.

**Why it happens.** Moisture, contamination, voids, and aging make the insulation lossier. The in-phase current grows, the angle pulls back from 90°, and the PF or tan delta goes up.

**Why it matters in the field.** It sees the overall quality of the insulation, not just a leakage path. Trending it over years on transformers, bushings, and cables shows slow deterioration.

- Insulation PF = loss current ÷ total current (cosine of the angle between V and I).
- Tan delta = loss current ÷ capacitive current (tangent of the small loss angle δ).
- For good insulation the two are nearly the same number.

See [transformer power factor](#/study/transformers.md/power-factor) and [cable tan delta](#/study/cables.md/tan-delta).

**Common mix-up.** This is not load power factor. For a motor, PF near 1 is good. For insulation, PF near 0 is good. Same trig, opposite meaning.

**In the bank.** 5 theory questions use this (Level II: 1 · Level III: 4), mostly in *Transformers*, *Cables, hipot, and VLF*, *Meters and math*. Pick those topics in [Drills](#/drills).

## Partial discharge {#partial-discharge}

*Level: III*

**[Deep dive: Partial discharge →](#/study/deep/partial-discharge.md)**

**What it is.** Small electrical sparks inside or on the surface of insulation that don't bridge the full gap between conductors. They happen in voids, cracks, gaps, and at sharp edges.

**Why it happens.** A void filled with gas breaks down at a lower electric stress than the solid around it. The field in the void gets concentrated, the gas ionizes, and a tiny discharge flashes across it each half-cycle.

**Why it matters in the field.** Each discharge erodes a bit of insulation. Over time it can grow into branching channels called electrical trees, and then a failure. PD testing finds these defects before they fail.

- **Inception voltage:** where PD starts as voltage rises.
- **Extinction voltage:** where PD stops as voltage falls. It is usually lower than inception.

If extinction is below normal operating voltage, a surge can start PD that then keeps going at normal voltage.

See [cable PD](#/study/cables.md/cable-pd).

**Common mix-up.** Corona (discharge into air around a conductor) and internal PD are both partial discharge, but internal PD in solid insulation is the one that eats it away.

**In the bank.** 3 theory questions use this (Level II: 1 · Level III: 2), mostly in *Cables, hipot, and VLF*, *Insulation resistance, PI, and DAR*. Pick those topics in [Drills](#/drills).

## Voltage unbalance and why motors hate it {#unbalance}

*Level: III*

**[Deep dive: Voltage unbalance and why motors hate it →](#/study/deep/unbalance.md)**

**What it is.** The three phase voltages aren't equal in size, or aren't exactly 120° apart.

**Why it hurts motors.** Unbalanced voltages contain a negative-sequence part: a small set of voltages rotating the *wrong* way. The motor's impedance to that backward set is low (about its locked-rotor impedance), so a small voltage unbalance drives a much larger current unbalance. The backward field also slips past the rotor at nearly twice line frequency, inducing extra rotor currents and heat.

**Why it matters in the field.** That's why a few percent of voltage unbalance can mean much more current unbalance and require derating the motor. Check unbalance at the motor terminals, under load.

**Math.** See [voltage and current unbalance](#/study/apparatus.md/unbalance) and [symmetrical components](#/study/concepts-level-4.md/symmetrical-components).

**Common mix-up.** Expecting current unbalance to match voltage unbalance. Current unbalance is usually several times larger.

**In the bank.** 6 theory questions use this (Level II: 2 · Level III: 3 · Level IV: 1), mostly in *Motors*. Pick those topics in [Drills](#/drills).

## CT saturation and the knee point {#ct-saturation}

*Level: III*

**[Deep dive: CT saturation and the knee point →](#/study/deep/ct-saturation.md)**

**What it is.** A CT core can carry only so much magnetic flux. When the voltage the CT must produce gets too high, the core saturates and the secondary stops following the primary.

**Why it happens.** Secondary voltage = secondary current × total burden (relay, wiring, CT winding). That voltage requires flux. Push past the knee of the excitation curve and the magnetizing current soaks up more and more of the current, so less reaches the relay and the waveform clips.

Things that drive a CT into saturation:

- Very high fault current.
- High burden, such as long or small secondary leads.
- DC offset in fault current (see [X/R ratio](#/study/concepts-level-4.md/x-over-r)).
- Leftover magnetism (remanence) from a previous fault or a DC test.

**Why it matters in the field.** A saturated CT can make an overcurrent relay slow, or make a differential relay see false current. The excitation test checks where the knee is. See [CT knee point](#/study/field-methods.md/ct-knee).

**Common mix-up.** A CT that's accurate at load current can still saturate on a fault. Accuracy at rated current says little about performance at many times rated.

**In the bank.** 23 theory questions use this (Level II: 7 · Level III: 3 · Level IV: 13), mostly in *Instrument transformers*, *Meters and math*, *Protective relays*. Pick those topics in [Drills](#/drills).

## Percent impedance and fault current {#percent-impedance}

*Level: III*

**[Deep dive: Percent impedance and fault current →](#/study/deep/percent-impedance.md)**

**What it is.** Transformer percent impedance (%Z) is the percent of rated primary voltage it takes to push full rated current through the transformer with its secondary shorted.

**Why it matters.** It tells you how stiff the transformer is. Low %Z means little opposition, so a fault on the secondary can draw a lot of current. High %Z limits fault current but gives more voltage drop under load.

**Math.** With an unlimited source, fault current ≈ full-load current × 100 ÷ %Z. See [per-unit fault current](#/study/math.md/per-unit).

**Why it matters in the field.** Available fault current drives breaker interrupting ratings, arc-flash energy, and coordination. When parallel transformers have different %Z, they don't share load evenly.

**Common mix-up.** Thinking a bigger %Z means a "bigger" transformer. It means more internal impedance and *less* fault current.

**In the bank.** 23 theory questions use this (Level II: 6 · Level III: 7 · Level IV: 10), mostly in *Meters and math*, *Transformers*, *Grounding and ground resistance*. Pick those topics in [Drills](#/drills).

## System grounding: solid, resistance, ungrounded {#system-grounding}

*Level: III*

**[Deep dive: System grounding: solid, resistance, ungrounded →](#/study/deep/system-grounding.md)**

**What it is.** How the system's neutral connects to earth.

- **Solidly grounded:** neutral tied straight to ground. A ground fault draws a big current and trips fast.
- **Resistance grounded:** a resistor in the neutral limits ground-fault current. Low-resistance grounding still trips; high-resistance grounding can let the process keep running on a first fault while an alarm sounds.
- **Ungrounded:** no intentional connection. The first ground fault draws only a small charging current through system capacitance.

**Why it matters in the field.** On an ungrounded system a first fault shifts the healthy phases up to full line-to-line voltage to ground, stressing insulation, and intermittent arcing faults can build transient overvoltages. A second fault on another phase becomes a phase-to-phase fault. The fault is also hard to find.

See [ground-fault protection](#/study/grounding.md/gfp).

**Common mix-up.** "Ungrounded" doesn't mean safe to touch. The system is still coupled to ground through capacitance.

**In the bank.** 10 theory questions use this (Level II: 1 · Level III: 4 · Level IV: 5), mostly in *Meters and math*, *Grounding and ground resistance*, *Insulation resistance, PI, and DAR*. Pick those topics in [Drills](#/drills).

## Inverse-time overcurrent {#inverse-time}

*Level: III*

**[Deep dive: Inverse-time overcurrent →](#/study/deep/inverse-time.md)**

**What it is.** A protective element that trips faster as current gets higher. A small overload takes a long time; a big fault trips quickly.

**Why it's shaped that way.** Cables and equipment heat with current squared times time. They can stand a mild overload for a while but a heavy one only briefly. An inverse curve follows that heating behavior, so it rides through motor starts and short overloads but still protects.

- **Pickup:** the current where the element starts timing.
- **Time dial (or time multiplier):** slides the whole curve up or down in time.
- **Curve shape:** moderately, very, or extremely inverse: how steeply time falls as current rises.

**Math.** See [inverse-time curve math](#/study/relays.md/curve-math).

**Common mix-up.** Changing the time dial doesn't change pickup, and changing pickup doesn't change the curve shape. Each knob does one thing.

**In the bank.** 24 theory questions use this (Level II: 3 · Level III: 9 · Level IV: 12), mostly in *Protective relays*, *Meters and math*, *Low-voltage breakers and trip units*. Pick those topics in [Drills](#/drills).

## Distance (impedance) relaying {#distance}

*Level: III*

**[Deep dive: Distance (impedance) relaying →](#/study/deep/distance.md)**

**What it is.** A distance relay divides measured voltage by measured current to get the apparent impedance looking out on a line.

**Why it works.** A line's impedance is spread evenly along its length. During a fault the relay sees roughly the impedance from the relay to the fault, so a smaller impedance means a closer fault. Comparing it with set reaches tells the relay whether the fault is in its zone.

**Why it matters in the field.** Zones let one relay trip instantly for close faults and add time delay for faults that might be on the next line. See [distance zones](#/study/relays.md/zones).

**Common mix-up.** A distance relay measures impedance, not distance in miles. Wrong CT or VT ratios, or a wrong line impedance setting, move the reach.

**In the bank.** 7 questions use this (Level II: 2 · Level III: 2 · Level IV: 3), mostly in *Protective relays*. Pick those topics in [Drills](#/drills).

# Concepts: what & why — Level II {#concepts-level-ii}

*Level: II*

The math pages show you how to get the number. This page is about what the number means and why the physics works that way. Plain words first, a formula link only where it helps.

Every topic below has a **Deep dive →** link to its own page: the physical picture, how it shows up on test gear, worked examples, and a short self-check.

Each entry has the same parts: what it is, why it happens, the common mix-up, and where the bank tests it. When a section says **Analogy**, it is a memory aid, not the physics.

The deeper levels build on this: [Level III concepts](#/study/concepts-level-3.md) · [Level IV concepts](#/study/concepts-level-4.md). For the numbers, use the [math page](#/study/math.md) and the [power triangle](#/study/power-triangle.md).

**AC basics**

- [Voltage, current, and resistance](#/study/concepts-level-2.md/vir)
- [AC, RMS, and peak](#/study/concepts-level-2.md/rms)
- [Phase and phase angle](#/study/concepts-level-2.md/phase)
- [Resistance vs reactance](#/study/concepts-level-2.md/reactance-vs-resistance)
- [Inductive reactance](#/study/concepts-level-2.md/inductive-reactance)
- [Capacitive reactance](#/study/concepts-level-2.md/capacitive-reactance)
- [Impedance](#/study/concepts-level-2.md/impedance)
- [Lagging vs leading](#/study/concepts-level-2.md/lag-lead)
- [Resonance](#/study/concepts-level-2.md/resonance)

**Power**

- [Real power](#/study/concepts-level-2.md/real-power)
- [Reactive power](#/study/concepts-level-2.md/reactive-power)
- [Apparent power](#/study/concepts-level-2.md/apparent-power)
- [Power factor](#/study/concepts-level-2.md/power-factor)
- [Why power-factor correction works](#/study/concepts-level-2.md/pf-correction)

**Three-phase and machines**

- [Three-phase basics](#/study/concepts-level-2.md/three-phase)
- [Line vs phase: wye and delta](#/study/concepts-level-2.md/line-vs-phase)
- [Delta-wye banks and the 30° shift](#/study/concepts-level-2.md/delta-wye-shift)
- [How a transformer works](#/study/concepts-level-2.md/transformer-basics)
- [Excitation current and volts per hertz](#/study/concepts-level-2.md/excitation)
- [How a CT works, and why you never open one](#/study/concepts-level-2.md/ct-basics)
- [Induction motor basics](#/study/concepts-level-2.md/motor-basics)

**Testing physics**

- [Insulation is a capacitor: the three test currents](#/study/concepts-level-2.md/dielectric)
- [Heat goes with current squared](#/study/concepts-level-2.md/i2r-heating)
- [Temperature changes resistance](#/study/concepts-level-2.md/temp-resistance)
- [Why four-wire (Kelvin) readings work](#/study/concepts-level-2.md/kelvin)
- [Emissivity: why shiny metal fools the camera](#/study/concepts-level-2.md/emissivity)
- [Grounding vs bonding](#/study/concepts-level-2.md/ground-vs-bond)

## Voltage, current, and resistance {#vir}

*Level: II*

**[Deep dive: Voltage, current, and resistance →](#/study/deep/vir.md)**

**What it is.** Voltage is the push. Current is the flow of charge that the push causes. Resistance is how hard the material fights that flow. Ohm's law ties them together: more push or less resistance means more current.

**Why it matters.** Almost every test you run is Ohm's law in disguise. A DLRO pushes a known current and reads the voltage drop. A megger applies a known voltage and reads a tiny current. Both report the ratio as ohms.

**Analogy.** Water in a hose: pressure is voltage, flow is current, a kinked hose is resistance. It works for DC and resistors. It breaks down for AC reactance, so drop it there.

**Math.** \( V = I R \). See [circuit laws](#/study/math.md/kvl).

**Common mix-up.** Voltage is measured *across* something (two points). Current is measured *through* something (in series). A voltmeter in series or an ammeter across a source is a classic wrong answer.

**In the bank.** 12 theory questions use this (Level II: 11 · Level III: 1), mostly in *Meters and math*. Pick those topics in [Drills](#/drills).

## AC, RMS, and peak {#rms}

*Level: II*

**[Deep dive: AC, RMS, and peak →](#/study/deep/rms.md)**

**What it is.** AC voltage swings positive and negative many times a second. Its value at any instant keeps changing, so we need one number to describe it. RMS (root mean square) is that number: the DC value that would heat a resistor the same amount.

**Why it matters.** "480 V" and "120 V" are RMS values. The actual peak of a sine wave is higher, about 1.414 times RMS. Insulation and surge devices see the peak, not the RMS.

**Math.** For a pure sine: \( V_{\text{peak}} = \sqrt{2}\,V_{\text{RMS}} \). See [RMS, peak, and peak-to-peak](#/study/math.md/rms-peak).

**Common mix-up.** The \( \sqrt{2} \) ratio only holds for a clean sine wave. On distorted waves (drives, rectifiers) an averaging meter reads wrong; a true-RMS meter does not. More on that in [harmonics](#/study/concepts-level-3.md/harmonics).

**In the bank.** 12 theory questions use this (Level II: 3 · Level III: 5 · Level IV: 4), mostly in *Meters and math*, *Switches and fuses*, *Insulation resistance, PI, and DAR*. Pick those topics in [Drills](#/drills).

## Phase and phase angle {#phase}

*Level: II*

**[Deep dive: Phase and phase angle →](#/study/deep/phase.md)**

**What it is.** Two AC waves at the same frequency can be lined up or shifted in time. The shift is measured as an angle, because one full cycle is 360°. "In phase" means they peak together. A 90° shift means one peaks a quarter cycle after the other.

**Why it matters.** In AC, voltage and current don't always peak together. That time shift, the phase angle \( \theta \), is what creates reactive power and sets the power factor. Everything in the power section below comes from this one idea.

**Common mix-up.** Phase angle (shift between voltage and current in one circuit) is not the same as the 120° between the three phases of a three-phase system. Same word "phase," two different things.

**In the bank.** 4 theory questions use this (Level II: 3 · Level III: 1), mostly in *Meters and math*. Pick those topics in [Drills](#/drills).

## Resistance vs reactance {#reactance-vs-resistance}

*Level: II*

**[Deep dive: Resistance vs reactance →](#/study/deep/reactance-vs-resistance.md)**

**What it is.** Both are measured in ohms and both limit AC current, but they act differently.

- **Resistance (R)** turns electrical energy into heat. It fights current the same way at any frequency, AC or DC.
- **Reactance (X)** does not burn energy. It stores energy for part of a cycle (in a magnetic or electric field) and hands it back later. It depends on frequency.

People sometimes say "inductive resistance." The correct term is **inductive reactance** (\( X_L \)). It is an opposition to current, so it feels like resistance, but no heat comes from it.

**Why it matters.** A transformer winding has a small resistance (what a winding-resistance test measures with DC) and a much bigger reactance at 60 Hz (what limits fault current). A DC test cannot see reactance at all.

**Common mix-up.** You cannot add R and X straight. They are 90° apart, so they combine like the sides of a right triangle. See [impedance](#/study/concepts-level-2.md/impedance).

**In the bank.** 21 theory questions use this (Level II: 10 · Level III: 5 · Level IV: 6), mostly in *Meters and math*, *Transformers*, *Protective relays*. Pick those topics in [Drills](#/drills).

## Inductive reactance {#inductive-reactance}

*Level: II*

**[Deep dive: Inductive reactance →](#/study/deep/inductive-reactance.md)**

**What it is.** A coil (inductor) builds a magnetic field when current flows through it. When the current tries to change, the changing field induces a voltage that pushes back against the change. That push-back is inductive reactance, \( X_L \).

**Why it happens.** AC is always changing, so a coil is always pushing back. The faster the change (higher frequency), the harder it pushes back. That is why \( X_L \) grows with frequency. At DC (no change) an ideal coil has no reactance and looks like a plain wire.

**Why it matters in the field.** Motors, transformers, reactors, and overhead lines are inductive. Inductance limits fault current, delays the rise of current, and is the reason most plant loads run at a lagging power factor. Long cables have inductance too, but they also have shunt capacitance; a lightly loaded cable can look capacitive (see [lagging vs leading](#/study/concepts-level-2.md/lag-lead)).

**Analogy.** A heavy flywheel: hard to speed up, hard to slow down. It resists *changes* in motion, not motion itself. A coil resists changes in current.

**Math.** \( X_L = 2\pi f L \). See [reactance](#/study/math.md/xl).

**Common mix-up.** An inductor opposes *change* in current, not current itself. That is why a winding-resistance test takes time to settle: the coil fights the current while it ramps up, then gets out of the way.

**In the bank.** 23 theory questions use this (Level II: 20 · Level III: 3), mostly in *Meters and math*, *Grounding and ground resistance*. Pick those topics in [Drills](#/drills).

## Capacitive reactance {#capacitive-reactance}

*Level: II*

**[Deep dive: Capacitive reactance →](#/study/deep/capacitive-reactance.md)**

**What it is.** A capacitor is two conductors separated by insulation. It stores energy in an electric field. Current only flows in or out while the voltage across it is changing. The opposition it gives to AC is capacitive reactance, \( X_C \).

**Why it happens.** The faster the voltage changes (higher frequency), the more charge moves in and out each second, so more current flows. That means \( X_C \) gets *smaller* as frequency goes up, the opposite of a coil. At DC, once charged, a capacitor blocks current completely.

![Inductive reactance rises with frequency, capacitive reactance falls, and they are equal at resonance](knowledge/img/concepts/reactance-vs-frequency.svg)

**Why it matters in the field.** Capacitor banks for PF correction, cable insulation, and bushings are all capacitors. Any insulation system has capacitance, which is why a cable charges up during an insulation test and must be discharged after.

**Math.** \( X_C = \dfrac{1}{2\pi f C} \). See [reactance](#/study/math.md/xl).

**Common mix-up.** Bigger capacitance means *less* reactance, not more. Doubling C halves \( X_C \).

**In the bank.** 21 theory questions use this (Level II: 18 · Level III: 3), mostly in *Meters and math*. Pick those topics in [Drills](#/drills).

## Impedance {#impedance}

*Level: II*

**[Deep dive: Impedance →](#/study/deep/impedance.md)**

**What it is.** Impedance (Z) is the total opposition to AC current: resistance and reactance combined. It is still measured in ohms.

**Why it happens.** Because resistance and reactance are 90° apart, they add like the two short sides of a right triangle. Z is the long side. Inductive and capacitive reactance point in opposite directions, so they partly cancel each other.

**Why it matters in the field.** Transformer percent impedance sets how much fault current can flow. A relay's distance element measures impedance. Ohm's law for AC uses Z, not R.

**Math.** For a series circuit, \( Z = \sqrt{R^{2} + (X_L - X_C)^{2}} \) and \( I = V/Z \). See [single-loop RLC](#/study/math.md/rlc).

**Common mix-up.** Adding R + X as plain numbers. A 3 Ω resistor in series with 4 Ω of reactance is 5 Ω, not 7 Ω.

**In the bank.** 38 theory questions use this (Level II: 16 · Level III: 11 · Level IV: 11), mostly in *Meters and math*, *Instrument transformers*, *Transformers*. Pick those topics in [Drills](#/drills).

## Lagging vs leading {#lag-lead}

*Level: II*

**[Deep dive: Lagging vs leading →](#/study/deep/lag-lead.md)**

**What it is.** Lagging and leading always describe **current compared with voltage**.

- **Lagging:** current peaks *after* voltage. This is an inductive load.
- **Leading:** current peaks *before* voltage. This is a capacitive load.

![Inductive load: current peaks after voltage, so current lags](knowledge/img/concepts/current-lags.svg)

**Why inductive loads lag.** A coil fights every change in current. When voltage rises, the current can't follow right away; it builds up late. In a pure inductor current lags by a full 90°. Real loads have resistance too, so the lag is somewhere between 0° and 90°.

**Why capacitive loads lead.** A capacitor's current flows while it is charging, and it charges fastest when the voltage is changing fastest, near the zero crossing. So current is already at its peak while voltage is still climbing. In a pure capacitor current leads by 90°.

![Capacitive load: current peaks before voltage, so current leads](knowledge/img/concepts/current-leads.svg)

On a phasor diagram, arrows spin counterclockwise. A lagging current is drawn clockwise from (behind) the voltage. A leading current is drawn counterclockwise from (ahead of) it.

![Phasor diagrams: lagging current sits clockwise of voltage, leading current sits counterclockwise](knowledge/img/concepts/phasors-lag-lead.svg)

**Why it matters in the field.** Most plants are lagging because they are full of motors and transformers. Capacitor banks pull the total back toward unity. A lightly loaded long cable or an overcorrected cap bank can push a system leading.

**Memory aid.** "ELI the ICE man": in an inductor (L), voltage (E) comes before current (I); in a capacitor (C), current (I) comes before voltage (E).

**Common mix-up.** "Lagging power" is shorthand for a lagging *power factor*. It is the current that lags, not the power. And a load can have the same PF number, say 0.85, lagging or leading. The number alone doesn't tell you which; the word does.

**In the bank.** 18 theory questions use this (Level II: 10 · Level III: 6 · Level IV: 2), mostly in *Meters and math*, *Transformers*, *Infrared thermography*. Pick those topics in [Drills](#/drills).

## Resonance {#resonance}

*Level: II*

**[Deep dive: Resonance →](#/study/deep/resonance.md)**

**What it is.** Resonance happens at the one frequency where inductive reactance equals capacitive reactance. They cancel, and the circuit acts as if only resistance is left.

**Why it happens.** \( X_L \) rises with frequency and \( X_C \) falls (see the graph under [capacitive reactance](#/study/concepts-level-2.md/capacitive-reactance)). They must cross somewhere. That crossing is the resonant frequency.

**Why it matters in the field.** In a *series* circuit at resonance, impedance drops to just R, so current can get very large and the voltage across the coil or capacitor can be far higher than the source. In a *parallel* circuit, impedance gets very high instead. A capacitor bank plus a transformer's inductance can resonate near a harmonic frequency, which is why harmonic studies look at cap banks (Level III).

**Math.** \( f_r = \dfrac{1}{2\pi\sqrt{LC}} \). See [AC circuit behavior](#/study/math.md/ac-behavior).

**Common mix-up.** At resonance the reactances cancel each other in the *total*, but each one is still there. In a *series* circuit the coil and capacitor can each have a voltage much higher than the source. In a *parallel* circuit the voltage stays about the source voltage, but a large current can circulate between the coil and the capacitor.

**In the bank.** 5 theory questions use this (Level II: 5), mostly in *Meters and math*. Pick those topics in [Drills](#/drills).

## Real power {#real-power}

*Level: II*

**[Deep dive: Real power →](#/study/deep/real-power.md)**

**What it is.** Real power (P), in watts or kW, is the power that actually does work: turning a shaft, making heat, lighting a lamp. It is the energy that leaves the circuit and doesn't come back.

**Why it happens.** Only the part of the current that is in step (in phase) with the voltage delivers energy on average. That in-phase part times the voltage is real power.

**Why it matters in the field.** kW is what the load really uses and what the kWh meter bills. It does not change when you add PF correction capacitors.

**Math.** For a single-phase circuit, or for one phase of a wye using phase voltage and phase current, \( P = V I \cos\theta \). For a three-phase circuit with line quantities, \( P = \sqrt{3}\,V_{\text{LL}}\,I_{L}\cos\theta \). See [power](#/study/math.md/power) and [line vs phase](#/study/concepts-level-2.md/line-vs-phase).

**Common mix-up.** Volts times amps is *not* watts on an AC circuit unless the PF is 1. Volts × amps is apparent power (VA).

**In the bank.** 25 theory questions use this (Level II: 19 · Level III: 4 · Level IV: 2), mostly in *Meters and math*, *Transformers*. Pick those topics in [Drills](#/drills).

## Reactive power {#reactive-power}

*Level: II*

**[Deep dive: Reactive power →](#/study/deep/reactive-power.md)**

**What it is.** Reactive power (Q), in vars or kvar, is energy that sloshes back and forth between the source and the magnetic or electric fields in the load, twice every cycle. It does no net work, but the current to carry it is real current.

**Why it happens.** A motor or transformer needs a magnetic field to work. Building that field each half-cycle takes energy, and the field gives it back when it collapses. That borrowed-and-returned energy is reactive power. It comes from the out-of-phase part of the current.

**Why it matters in the field.** The extra current heats cables and transformers (\( I^{2}R \) losses), uses up capacity, and adds voltage drop, all without doing work. That is why utilities penalize low PF and plants install capacitors.

**Analogy.** A beer mug: the liquid is real power, the foam is reactive power, the full mug is apparent power. You pay for and carry the whole mug, but only drink the beer. It is a memory aid; reactive power isn't wasted energy, it is borrowed energy.

**Convention.** Inductive loads are said to *absorb* vars. Capacitors are said to *supply* vars. That is just a sign convention for lagging vs leading Q.

**Math.** For single-phase (or per phase), \( Q = V I \sin\theta \). For three-phase with line quantities, \( Q = \sqrt{3}\,V_{\text{LL}}\,I_{L}\sin\theta \). See [power triangle](#/study/power-triangle.md).

**Common mix-up.** Reactive power is not "lost" power. It costs you current (and so heat and capacity), but the reactive energy itself comes back every cycle.

**In the bank.** 17 theory questions use this (Level II: 11 · Level III: 4 · Level IV: 2), mostly in *Meters and math*. Pick those topics in [Drills](#/drills).

## Apparent power {#apparent-power}

*Level: II*

**[Deep dive: Apparent power →](#/study/deep/apparent-power.md)**

**What it is.** Apparent power (S), in VA or kVA, is simply volts times amps, with no regard for phase. It is the combination of real and reactive power.

**Why it matters in the field.** Equipment heats up from current, regardless of whether that current does work. So transformers, generators, and UPS units are rated in kVA, not kW. A transformer at full kVA is fully loaded even if most of it is vars.

**Math.** For single-phase, \( S = V I \). For three-phase with line quantities, \( S = \sqrt{3}\,V_{\text{LL}}\,I_{L} \). In either case \( S^{2} = P^{2} + Q^{2} \). See the [power triangle](#/study/power-triangle.md).

**Common mix-up.** Adding kVA from two loads as plain numbers when their power factors differ. Add the kW together, add the kvar together, then combine. See [power](#/study/math.md/power).

**In the bank.** 49 theory questions use this (Level II: 26 · Level III: 8 · Level IV: 15), mostly in *Meters and math*, *Transformers*, *Instrument transformers*. Pick those topics in [Drills](#/drills).

## Power factor {#power-factor}

*Level: II*

**[Deep dive: Power factor →](#/study/deep/power-factor.md)**

**What it is.** Power factor is the fraction of apparent power that is real power: kW divided by kVA. It runs from 0 to 1. A PF of 1 (unity) means voltage and current are in step and every amp does work.

**Why it happens.** It equals the cosine of the phase angle between voltage and current. The bigger the shift, the smaller the cosine, so the more current you need for the same kW.

**Why it matters in the field.** A low PF means more current for the same work: hotter cables, more voltage drop, less spare capacity, and often a utility penalty. Lightly loaded motors are a big cause, because their magnetizing current stays about the same while their working current drops.

**Math.** \( \text{PF} = \dfrac{P}{S} = \cos\theta \). See [power](#/study/math.md/power).

**Common mix-up.** Power factor of a *load* (this page) and power factor of *insulation* (a transformer or cable PF test) use the same math but mean opposite things. For a load, close to 1 is good. For insulation, close to 0 is good. See [insulation power factor](#/study/concepts-level-3.md/tan-delta).

**In the bank.** 37 theory questions use this (Level II: 26 · Level III: 9 · Level IV: 2), mostly in *Meters and math*, *Transformers*, *Instrument transformers*. Pick those topics in [Drills](#/drills).

## Why power-factor correction works {#pf-correction}

*Level: II*

**[Deep dive: Why power-factor correction works →](#/study/deep/pf-correction.md)**

**What it is.** Adding capacitors next to an inductive load to bring the overall PF closer to 1.

**Why it works.** Inductive load current lags; capacitor current leads. They are in opposite directions, so they cancel. The capacitor ends up supplying the vars the motor needs locally, trading energy back and forth with it. The source no longer has to send that reactive current down the line.

**Why it matters in the field.** Less current upstream means lower losses, less voltage drop, freed-up transformer capacity, and a lower bill. The real power (kW) the load uses stays the same.

**Math.** \( Q_C = P(\tan\theta_1 - \tan\theta_2) \). See the [power triangle](#/study/power-triangle.md/pf-correction) worked example.

**Common mix-up.** Correction only lowers current *upstream* of the capacitors. The wiring between the capacitor and the motor still carries the motor's full current. And too much capacitance swings the system leading, which can raise voltage.

**In the bank.** 4 theory questions use this (Level II: 3 · Level IV: 1), mostly in *Meters and math*. Pick those topics in [Drills](#/drills).

## Three-phase basics {#three-phase}

*Level: II*

**[Deep dive: Three-phase basics →](#/study/deep/three-phase.md)**

**What it is.** Three AC voltages of the same size and frequency, each shifted one-third of a cycle (120°) from the next. The order they peak in (A-B-C or A-C-B) is the phase rotation.

![Three-phase voltages: A, B, and C sine waves spaced 120 degrees apart](knowledge/img/concepts/three-phase.svg)

**Why it's used.** In a balanced system the three currents add to zero at every instant, so the return conductor can be small or absent. Total power flow is steady instead of pulsing, which gives motors smooth torque. And a three-phase supply naturally makes a rotating magnetic field, which is how induction motors start themselves.

**Why it matters in the field.** Swapping any two phases reverses rotation. That is why you check phase rotation before bumping a motor or paralleling sources.

**Math.** See [three-phase relationships](#/study/math.md/three-phase).

**Common mix-up.** In a balanced wye system the neutral carries (ideally) no current. Unbalance or harmonics put current on it.

**In the bank.** 30 theory questions use this (Level II: 14 · Level III: 8 · Level IV: 8), mostly in *Meters and math*, *Transformers*, *Cables, hipot, and VLF*. Pick those topics in [Drills](#/drills).

## Line vs phase: wye and delta {#line-vs-phase}

*Level: II*

**[Deep dive: Line vs phase: wye and delta →](#/study/deep/line-vs-phase.md)**

**What it is.** "Line" values are measured between the wires coming out (line-to-line voltage, current in each line). "Phase" values are what each winding or load element sees.

![Wye and delta connections showing where line and phase quantities differ by root three](knowledge/img/concepts/wye-delta.svg)

- **Wye:** each element sits from a line to the neutral point. Line current equals phase current. Line voltage is \( \sqrt{3} \) times phase voltage.
- **Delta:** each element sits between two lines. Line voltage equals phase voltage. Line current is \( \sqrt{3} \) times phase current.

**Why \( \sqrt{3} \).** Line-to-line voltage is the *difference* between two phase voltages that are 120° apart. Subtracting two equal arrows 120° apart gives an arrow \( \sqrt{3} \) times as long, shifted 30°. It's geometry, not a fudge factor.

**Why it matters in the field.** It explains 480Y/277 V and 208Y/120 V, and why the same three resistors draw three times the power in delta as in wye on the same supply.

**Math.** See [three-phase relationships](#/study/math.md/three-phase).

**Common mix-up.** Using \( \sqrt{3} \) on the wrong quantity, or forgetting it on three-phase power. \( S = \sqrt{3}\,V_{\text{LL}}\,I_{L} \) uses line values.

**In the bank.** 46 theory questions use this (Level II: 29 · Level III: 14 · Level IV: 3), mostly in *Meters and math*, *Transformers*, *Grounding and ground resistance*. Pick those topics in [Drills](#/drills).

## Delta-wye banks and the 30° shift {#delta-wye-shift}

*Level: II*

**[Deep dive: Delta-wye banks, clock numbers, and the 30° shift →](#/study/deep/delta-wye-shift.md)**

**What it is.** A three-phase transformer can have its windings in delta or in wye on each side. The pair, plus a clock number, is its vector group, such as Dyn1.

![A delta winding with line terminals H1, H2, H3 beside a wye winding with terminals X1, X2, X3 and neutral X0](knowledge/img/xfmr/delta-wye-windings.svg "Delta: windings end to end, no neutral point. Wye: windings meet at a neutral point, brought out as X0.")

**Why it happens.** A delta winding carries line-to-line voltage and a wye winding carries line-to-neutral voltage. Those differ by \( \sqrt{3} \) in size and by 30° in angle, so a delta side and a wye side are turned 30° from each other.

![Dyn1: HV phasors H1, H2, H3 at 12, 4, 8 o'clock and LV phasors X1, X2, X3 at 1, 5, 9 o'clock, so the LV lags by 30 degrees](knowledge/img/xfmr/dyn1-phasors.svg "Dyn1: X1 sits at 1 o'clock, 30° clockwise of H1. The LV lags the HV by 30°.")

**Why it matters in the field.** The clock number says which way. Put HV at 12: Dyn1 puts the LV at 1 o'clock (30° behind, a lag) and Dyn11 puts it at 11 (30° ahead, a lead). Units with different shifts can't be paralleled, a transformer differential has to remove the shift, and TTR leads must go on the winding pairs that match the group. Read the [clock numbers](#/study/deep/delta-wye-shift.md/clock) and the [Dyn11 contrast](#/study/deep/delta-wye-shift.md/dyn1-dyn11) in the deep dive.

**Common mix-up.** Reading the clock the wrong way round. Clockwise is behind, so clock 1 lags and clock 11 leads.

## How a transformer works {#transformer-basics}

*Level: II*

**[Deep dive: How a transformer works →](#/study/deep/transformer-basics.md)**

**What it is.** Two (or more) coils wound on a shared iron core. AC in the primary makes a changing magnetic flux in the core. That changing flux passes through the secondary and induces a voltage in it.

**Why it happens.** Every turn of wire linked by the same changing flux gets the same voltage. So voltage divides by the turns ratio. Power in roughly equals power out, so current goes the other way: step voltage down and current goes up.

**Why it only works on AC.** Induction needs *changing* flux. Steady DC makes a steady field, so nothing is induced, and the winding just looks like a low resistance.

**Why it matters in the field.** A TTR test checks the turns ratio directly. Polarity marks (H1, X1) show which ends rise together at the same instant. The AC polarity test below uses that: tie H1 to an adjacent low-side lead and read the voltage across the other pair.

![AC polarity test on a 10 to 1 transformer: H1 jumpered to X1 reads 216 V (subtractive); H1 jumpered to X2 reads 264 V (additive)](knowledge/img/xfmr/ac-polarity-test.svg "AC polarity test with 240 V on the HV winding. Reads 216 V if subtractive, 264 V if additive.")

**Math.** \( \dfrac{V_P}{V_S} = \dfrac{N_P}{N_S} = \dfrac{I_S}{I_P} \). See [turns-ratio percent](#/study/math.md/ttr-pct).

**Common mix-up.** Thinking a step-down transformer "makes" current. It trades voltage for current; the power (minus small losses) stays the same.

**In the bank.** 10 theory questions use this (Level II: 6 · Level III: 3 · Level IV: 1), mostly in *Meters and math*, *Transformers*, *Instrument transformers*. Pick those topics in [Drills](#/drills).

## Excitation current and volts per hertz {#excitation}

*Level: II*

**[Deep dive: Excitation current and volts per hertz →](#/study/deep/excitation.md)**

**What it is.** Even with no load, a transformer draws a small current just to magnetize its core. That is the excitation (magnetizing) current. It is mostly reactive, so it lags.

**Why it happens.** The core flux is set by voltage divided by frequency. Raise the voltage, or lower the frequency, and the core needs more flux. Iron can only hold so much; near its limit (saturation) the magnetizing current shoots up and the current waveform distorts.

**Why it matters in the field.** An excitation test compares phases: a shorted turn or core problem shows up as an unusual current. Running a 60 Hz transformer on 50 Hz at full rated voltage raises volts per hertz by a factor of \( 60/50 = 1.2 \), so flux is about 20% high and the core is overexcited. Energizing a transformer can also cause a brief, large inrush as the core saturates.

**Common mix-up.** Excitation current is not load current. It flows at no load and depends on voltage and frequency, not on what is connected to the secondary.

**In the bank.** 10 theory questions use this (Level II: 7 · Level III: 2 · Level IV: 1), mostly in *Transformers*, *Instrument transformers*, *Meters and math*. Pick those topics in [Drills](#/drills).

## How a CT works, and why you never open one {#ct-basics}

*Level: II*

**[Deep dive: How a CT works, and why you never open one →](#/study/deep/ct-basics.md)**

**What it is.** A current transformer has a primary in series with the circuit (often just the conductor passing through a window) and a secondary with many turns. The secondary current is the primary current divided by the ratio.

**Why it happens.** A CT is driven by the primary current, not by voltage. The secondary acts like a current source: it will push its share of current through whatever is connected, raising its voltage as needed.

**Why you never open one.** If the secondary is opened while primary current flows, that current has nowhere to go. The CT drives its voltage as high as the core allows, the core saturates, and very high voltage spikes appear at the open terminals. That can shock someone, break down insulation, and damage the CT. Short the secondary before you lift the burden.

**Polarity marks.** The dots and the H1/X1 labels mark ends that go the same way at the same instant: current into H1 comes out of X1. Reverse the primary and the secondary loop runs backward, 180° off, so a differential or directional relay reads it wrong.

![CT polarity marks: current into H1 leaves X1; with the primary reversed the secondary loop runs backward](knowledge/img/xfmr/ct-polarity-marks.svg "CT polarity. Current into H1 comes out of X1. Reverse the primary and the secondary current is 180° off.")

**Math.** See [CT ratio](#/study/math.md/ct-ratio). More at [CT hazards](#/study/instrument-transformers.md/ct-hazards).

**Common mix-up.** A VT (PT) is the opposite. It is a voltage source, so its secondary must never be *shorted*. CTs: never open. VTs: never short.

**In the bank.** 33 theory questions use this (Level II: 19 · Level III: 7 · Level IV: 7), mostly in *Instrument transformers*, *Meters and math*, *Protective relays*. Pick those topics in [Drills](#/drills).

## Induction motor basics {#motor-basics}

*Level: II*

**[Deep dive: Induction motor basics →](#/study/deep/motor-basics.md)**

**What it is.** Three-phase current in the stator makes a magnetic field that rotates at synchronous speed. That field sweeps across the rotor bars, induces currents in them, and those currents make the rotor follow the field.

**Why it never quite keeps up (slip).** If the rotor turned at exactly synchronous speed, the field wouldn't cut across the bars, nothing would be induced, and there'd be no torque. So the rotor always runs a little slower. The difference is slip, and it grows with load.

**Why starting current is so high.** At standstill the rotor is like a shorted transformer secondary. The motor draws several times its running current, at a poor (lagging) power factor, until it speeds up.

**Why it matters in the field.** It explains inrush, why soft starters and drives exist, and why a lightly loaded motor has poor PF. See [motor speed, slip, and torque](#/study/apparatus.md/motor-speed).

**Common mix-up.** Synchronous speed is set by frequency and pole count, not by load. Only the slip changes with load.

**In the bank.** 8 theory questions use this (Level II: 7 · Level III: 1), mostly in *Motors*, *Meters and math*, *Insulation resistance, PI, and DAR*. Pick those topics in [Drills](#/drills).

## Insulation is a capacitor: the three test currents {#dielectric}

*Level: II*

**[Deep dive: Insulation is a capacitor: the three test currents →](#/study/deep/dielectric.md)**

**What it is.** Any insulation between two conductors forms a capacitor, with the insulation as the dielectric. Put DC across it and three kinds of current flow.

![Insulation test currents over time: charging current dies first, absorption fades, leakage stays steady](knowledge/img/concepts/insulation-currents.svg)

- **Capacitive charging current:** fills the "capacitor." Big at first, gone quickly.
- **Absorption (polarization) current:** molecules in the insulation slowly line up with the field. It fades over minutes.
- **Leakage (conduction) current:** flows through and over the insulation. Steady. This is the part that tells you about contamination and moisture.

**Why it matters in the field.** The megohm reading is voltage divided by *total* current. As charging and absorption die away, total current falls and the reading climbs. Good, dry insulation climbs a lot over time; wet or dirty insulation stays flat because leakage dominates. That is the idea behind PI and DAR. The insulation also stores charge, so it must be grounded after a test, and long enough for the absorbed charge to bleed off too.

More detail: [what the megger is measuring](#/study/insulation.md/current-components).

**Common mix-up.** A reading that rises with time is a good sign, not drift. A flat reading is the concern.

**In the bank.** 52 theory questions use this (Level II: 35 · Level III: 12 · Level IV: 5), mostly in *Meters and math*, *Insulation resistance, PI, and DAR*, *Grounding and ground resistance*. Pick those topics in [Drills](#/drills).

## Heat goes with current squared {#i2r-heating}

*Level: II*

**[Deep dive: Heat goes with current squared →](#/study/deep/i2r-heating.md)**

**What it is.** The heat made in a resistance is current squared times resistance.

**Why it matters in the field.** Double the current through the same bad joint and you get four times the heat. A connection that looks only warm at light load can be very hot at full load. That is why thermographers want circuits loaded during a scan, and why a small rise in contact resistance matters on high-current gear.

**Math.** \( P = I^{2} R \). See [AC circuit behavior](#/study/math.md/ac-behavior).

**Common mix-up.** Assuming heat rises in a straight line with load. It rises with the square.

**In the bank.** 12 theory questions use this (Level II: 7 · Level III: 5), mostly in *Meters and math*, *Instrument transformers*, *Infrared thermography*. Pick those topics in [Drills](#/drills).

## Temperature changes resistance {#temp-resistance}

*Level: II*

**[Deep dive: Temperature changes resistance →](#/study/deep/temp-resistance.md)**

**What it is.** The resistance of copper and aluminum goes up as they get warmer. Insulation resistance does the opposite: it drops as temperature rises.

**Why it happens.** In metal, heat makes atoms vibrate more, which gets in the way of moving electrons. In insulation, heat frees up more charge carriers and moisture moves more easily, so more leakage current flows.

**Why it matters in the field.** Winding resistance and insulation readings taken at different temperatures can't be compared until they are corrected to the same reference temperature.

**Math.** See [copper temperature correction](#/study/math.md/copper) and [IR temperature correction](#/study/insulation.md/temp-correction).

**Common mix-up.** Applying the copper direction to insulation. Hot copper reads higher; hot insulation reads lower.

**In the bank.** 7 theory questions use this (Level II: 5 · Level III: 2), mostly in *Meters and math*, *Insulation resistance, PI, and DAR*, *Contact and winding resistance*. Pick those topics in [Drills](#/drills).

## Why four-wire (Kelvin) readings work {#kelvin}

*Level: II*

**[Deep dive: Why four-wire (Kelvin) readings work →](#/study/deep/kelvin.md)**

**What it is.** A four-wire (Kelvin) measurement uses one pair of leads to push current and a separate pair to sense voltage right at the object.

**Why it works.** The sensing leads go to a high-impedance voltmeter, so almost no current flows in them. With almost no current, their own resistance drops almost no voltage. The meter sees only the drop across the object, not across the leads and clips.

**Why it matters in the field.** Contact resistance and winding resistance are often micro-ohms or milliohms, smaller than the leads themselves. A two-wire reading would mostly measure your leads.

**Common mix-up.** Putting the potential clips outside the current clips. The voltage leads must be *inside* the current leads, on the part you want to measure.

**In the bank.** 8 questions use this (Level II: 5 · Level III: 3), mostly in *Contact and winding resistance*, *Metering, SCADA, and automation*, *Meters and math*. Pick those topics in [Drills](#/drills).

## Emissivity: why shiny metal fools the camera {#emissivity}

*Level: II*

**[Deep dive: Emissivity: why shiny metal fools the camera →](#/study/deep/emissivity.md)**

**What it is.** Emissivity is how well a surface gives off infrared energy compared with an ideal radiator, on a scale from 0 to 1. Paint, tape, and oxidized surfaces are high. Clean, shiny metal is low.

**Why it happens.** A surface that gives off little of its own infrared reflects more of its surroundings instead. An IR camera only sees the energy that arrives, so a shiny surface reads cooler than it really is, or shows reflections of something else hot.

**Why it matters in the field.** Two parts at the same real temperature can look very different on screen. Compare like surfaces, change your angle to spot reflections, and take readings on high-emissivity spots when you can. See [emissivity and reflections](#/study/thermography.md/emissivity).

**Common mix-up.** Visible color isn't a reliable guide. White and black paint are both high emissivity in the infrared; finish (shiny vs dull) matters more.

**In the bank.** 4 theory questions use this (Level II: 3 · Level III: 1), mostly in *Infrared thermography*. Pick those topics in [Drills](#/drills).

## Grounding vs bonding {#ground-vs-bond}

*Level: II*

**[Deep dive: Grounding vs bonding →](#/study/deep/ground-vs-bond.md)**

**What it is.** Two different jobs that often get lumped together.

- **Grounding** connects the system to the earth. It gives the system a stable reference, helps control voltage during lightning and surges, and drains static.
- **Bonding** connects metal parts to each other and back to the source with a low-impedance path, so they stay at the same voltage.

**Why it matters in the field.** When a hot wire faults to an enclosure, bonding is what carries the fault current back to the source so it is large enough to trip the breaker fast. The earth itself is usually far too high in resistance to do that quickly.

More: [grounding page](#/study/grounding.md) and [system grounding](#/study/concepts-level-3.md/system-grounding).

**Common mix-up.** Believing a ground rod alone will clear a fault. The rod connects to earth; the bonding path is what clears the fault.

**In the bank.** 13 questions use this (Level II: 8 · Level III: 2 · Level IV: 3), mostly in *Grounding and ground resistance*, *Electrical safety / NFPA 70E*, *Transformers*. Pick those topics in [Drills](#/drills).

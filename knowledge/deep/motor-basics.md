# Induction motor basics: deep dive {#top}

*Level: II*

[← Level II concepts: Induction motor basics](#/study/concepts-level-2.md/motor-basics) · [All Level II concepts](#/study/concepts-level-2.md)

The induction motor is the workhorse of every plant. It has no electrical connection to its rotor, yet the rotor spins. Here's how.

## The physical picture {#picture}

*Level: II*

The stator has three sets of windings. Fed with three-phase current, they make a magnetic field that **rotates** around the stator at synchronous speed, set by frequency and the number of poles.

The rotor is usually a "squirrel cage": bars shorted together at both ends. As the rotating field sweeps past the bars, it induces voltage in them (just like a transformer secondary). Current flows in the bars, and current in a magnetic field feels a force. The rotor gets dragged along after the field.

$$
N_s = \frac{120 f}{P}
$$

$$
\text{slip} = \frac{N_s - N}{N_s}
$$

where P is the number of poles and N the actual rotor speed in rpm.

![Induction motor torque versus speed with the running point just below synchronous speed](knowledge/img/deep/torque-speed.svg)

## Why it never quite keeps up {#why}

*Level: II*

If the rotor turned exactly at synchronous speed, the field wouldn't move relative to the bars. No change, no induced voltage, no current, no torque. So the rotor always runs a little slower. That gap is **slip**. More load needs more torque, which needs more rotor current, which needs more slip.

**Why starting current is high:** at standstill the field sweeps past the bars at full speed. The rotor acts like a shorted transformer secondary, so the stator draws several times its normal running current. That current is limited mainly by the windings' leakage reactance, so it is mostly reactive and at a poor power factor. As the rotor speeds up, slip falls and current drops.

**Why light load means poor PF:** the magnetizing current to make the field stays about the same at any load. At light load, the working current is small by comparison.

## On test gear and in the field {#field}

*Level: II*

- **Bumping/jogging on first start** confirms rotation before the load is coupled.
- **Insulation and winding-resistance tests** on the stator; unbalanced winding resistance points to a bad connection or turn.
- **Soft starters and drives** limit starting current. A drive also changes the frequency, which changes synchronous speed.
- **Current unbalance** at the motor is a warning sign. See [voltage unbalance](#/study/deep/unbalance.md).

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — synchronous speed and slip.** A 4-pole, 60 Hz motor has a nameplate speed of 1750 rpm.

$$
N_s = \frac{120 \times 60}{4} = 1800\ \text{rpm}
$$

$$
s = \frac{1800 - 1750}{1800} \approx 0.028 = 2.8\ \text{percent}
$$

**Example 2 — on 50 Hz.** A 2-pole motor on 50 Hz: \( N_s = 120 \times 50 / 2 = 3000\ \text{rpm} \).

**Example 3 — rotor frequency.** In Example 1, the rotor bars see the field slip past at \( s \times f = 0.028 \times 60 \approx 1.7\ \text{Hz} \). At start (slip = 1) they see the full 60 Hz.

## Common mix-ups {#mix-ups}

*Level: II*

- **Load changes synchronous speed.** It doesn't; frequency and poles set it. Load changes slip.
- **A synchronous motor has slip.** It doesn't; it locks in at synchronous speed using a DC field or magnets.
- **Starting current reflects the load.** It's high even with no load coupled.

## Check yourself {#check}

*Level: II*

1. What's the synchronous speed of a 6-pole, 60 Hz motor?
2. Why must an induction motor run slower than synchronous speed?
3. Why is power factor poor during starting?

## Answers {#answers}

*Level: II*

1. \( 120 \times 60 / 6 = 1200\ \text{rpm} \).
2. Torque needs induced rotor current, and that needs the field to move relative to the rotor.
3. At standstill the motor looks like a transformer with a shorted secondary; the current is dominated by the inductive reactance of the windings.

## Related {#related}

*Level: II*

- [Three-phase basics](#/study/deep/three-phase.md)
- [Power factor](#/study/deep/power-factor.md)
- [Voltage unbalance](#/study/deep/unbalance.md)
- [Motor speed, slip, and torque](#/study/apparatus.md/motor-speed)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/motor-basics)

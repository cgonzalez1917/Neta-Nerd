# Voltage unbalance and why motors hate it: deep dive {#top}

*Level: III*

[← Level III concepts: Voltage unbalance and why motors hate it](#/study/concepts-level-3.md/unbalance) · [All Level III concepts](#/study/concepts-level-3.md)

Small differences between the three phase voltages cause much larger differences in motor current, and extra rotor heating. Here's the physics.

## The physical picture {#picture}

*Level: III*

A perfect three-phase supply has three equal voltages, exactly 120° apart. Real supplies drift: single-phase loads spread unevenly, a blown capacitor fuse, a bad connection, an open delta bank.

Any unbalanced set of three voltages can be split into a balanced **positive-sequence** set (normal rotation), a balanced **negative-sequence** set (reverse rotation), and a **zero-sequence** set (all in step).

![Positive, negative and zero sequence phasor sets](knowledge/img/deep/sequence-sets.svg)

The negative-sequence part is what hurts motors.

## Why motors react so strongly {#why}

*Level: III*

The positive-sequence voltage makes a field that rotates with the rotor. The rotor slips only slightly behind it, so the motor presents a fairly high impedance to it.

The negative-sequence voltage makes a field that rotates **backwards**. Relative to the forward-turning rotor, that field sweeps past at nearly twice line frequency (slip \( 2 - s \)). The rotor looks almost like it's at standstill to this field, so the motor's negative-sequence impedance is low, roughly its locked-rotor impedance.

Low impedance means a small negative-sequence voltage drives a large negative-sequence current. Result:

- current unbalance is several times the voltage unbalance,
- extra rotor current at about twice line frequency causes extra heat (and skin effect makes rotor bars more lossy at that frequency),
- the backward field also makes a small opposing torque and vibration.

## On test gear and in the field {#field}

*Level: III*

- **Measure at the motor terminals, under load.**
- **Calculate unbalance** as the largest deviation from the average, divided by the average. (Your standard or motor manufacturer gives the method and any derating; this page sets no limits.)
- **Rotate leads to find the source:** if the high-current phase follows the supply when you roll connections, the problem is upstream; if it stays with the motor winding, it's the motor.
- **Negative-sequence relays (46)** protect motors and generators from this heating.

## Worked examples {#examples}

*Level: III*

Illustrative numbers.

**Example 1 — voltage unbalance.** Line voltages 470, 480, and 490 V. Average 480 V; largest deviation 10 V.

$$
\text{unbalance} = \frac{10}{480} \times 100 \approx 2.1\ \text{percent}
$$

**Example 2 — current unbalance on the same motor (made-up readings).** Currents 100, 112, and 94 A. Average 102 A; largest deviation 10 A.

$$
\frac{10}{102} \times 100 \approx 9.8\ \text{percent}
$$

Around 2% voltage unbalance became around 10% current unbalance here, about 4.7 times. That is inside the usual "several times" range, at the low end of the 6-to-10-times rule of thumb. The ratio is roughly the motor's locked-rotor current divided by its full-load current, so real motors land a little below or above this depending on the motor and its load. These readings are made up; this is a rough guide, not a limit.

**Example 3 — what the rotor sees.** At 2% slip, the forward field slips past the rotor at \( 0.02 \times 60 = 1.2\ \text{Hz} \). The backward field slips past at \( (2 - 0.02) \times 60 = 118.8\ \text{Hz} \).

## Common mix-ups {#mix-ups}

*Level: III*

- **Current unbalance should equal voltage unbalance.** It's usually several times bigger.
- **Measuring with no load.** The effect shows under load.
- **Blaming the motor first.** Roll the leads to see whether the unbalance follows the supply.

## Check yourself {#check}

*Level: III*

1. Why is a motor's impedance to negative-sequence voltage low?
2. At what frequency does the negative-sequence field slip past a rotor running at 3% slip on 60 Hz?
3. How can rolling the motor leads help locate the cause?

## Answers {#answers}

*Level: III*

1. The backward field slips past the rotor at nearly twice line frequency, so the rotor acts almost as if it's at standstill, like locked-rotor impedance.
2. \( (2 - 0.03) \times 60 = 118.2\ \text{Hz} \).
3. If the high current moves with the supply phase, the cause is upstream; if it stays on the same motor lead, the motor is the cause.

## Related {#related}

*Level: III*

- [Symmetrical components](#/study/deep/symmetrical-components.md)
- [Induction motor basics](#/study/deep/motor-basics.md)
- [Voltage and current unbalance](#/study/apparatus.md/unbalance)

[← Back to the Level III concepts hub](#/study/concepts-level-3.md/unbalance)

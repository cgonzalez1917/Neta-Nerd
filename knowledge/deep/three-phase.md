# Three-phase basics: deep dive {#top}

*Level: II*

[← Level II concepts: Three-phase basics](#/study/concepts-level-2.md/three-phase) · [All Level II concepts](#/study/concepts-level-2.md)

Three AC voltages, the same size and frequency, each one-third of a cycle apart. This page explains why power systems are built this way.

## The physical picture {#picture}

*Level: II*

A generator has three sets of windings spaced evenly around its stator. As the magnetic rotor turns past them, each winding gets a sine-wave voltage, but they peak one after another, 120° apart.

![Three-phase voltages: A, B, and C sine waves spaced 120 degrees apart](knowledge/img/concepts/three-phase.svg)

The order they peak in (A, then B, then C, or A, C, B) is the **phase rotation** or sequence.

## Why it's used {#why}

*Level: II*

- **The currents cancel in the return.** With a balanced load, the three currents add to zero at every instant. A wye system's neutral carries little or nothing, and a delta system needs no neutral at all.
- **Power flow is steady.** Single-phase power pulses twice per cycle. Three balanced phases add up to constant power, which means smooth torque and less vibration in motors.
- **It makes a rotating field for free.** Three windings fed with three-phase current produce a magnetic field that spins. That's how an induction motor starts itself without any extra parts.
- **Less copper** for the same power than an equivalent single-phase system.

## On test gear and in the field {#field}

*Level: II*

- **Phase rotation meters** confirm the sequence before you connect motors or parallel sources.
- **Swapping any two phases** reverses a motor. Swapping all three in order (A→B, B→C, C→A) doesn't.
- **Unbalance** puts current on the neutral and creates negative-sequence effects that heat motors. See [voltage unbalance](#/study/deep/unbalance.md).
- **Relays and meters** depend on correct phase wiring; a swapped phase shows up as wrong angles.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — the currents really add to zero.** Each phase carries 50 A RMS, so peaks are about 70.7 A. At the instant A is at its peak:

$$
i_A = 70.7
$$

$$
i_B = 70.7\cos(-120^\circ) = -35.4
$$

$$
i_C = 70.7\cos(120^\circ) = -35.4
$$

$$
i_A + i_B + i_C = 0
$$

**Example 2 — unbalanced resistive wye: neutral current.** A, B, and C carry 40 A, 30 A, and 20 A, at 0°, −120°, and +120°.

$$
\text{horizontal: } 40 - 15 - 10 = 15
$$

$$
\text{vertical: } -25.98 + 17.32 = -8.66
$$

$$
I_N = \sqrt{15^{2} + 8.66^{2}} \approx 17.3\ \text{A}
$$

Not 0 (balanced) and not 90 (all added): the phasors partly cancel.

## Common mix-ups {#mix-ups}

*Level: II*

- **Balanced neutral current is zero only for clean sine waves.** Triplen harmonics add in the neutral. See [harmonics](#/study/deep/harmonics.md).
- **Phase angle vs phase spacing.** The 120° between phases isn't the power-factor angle.
- **Reversing a motor** needs only two leads swapped.

## Check yourself {#check}

*Level: II*

1. Why does a balanced wye system need little or no neutral current?
2. How do you reverse a three-phase motor?
3. Why do three-phase motors run smoother than single-phase ones?

## Answers {#answers}

*Level: II*

1. The three equal currents, 120° apart, add to zero at every instant.
2. Swap any two of the three supply leads.
3. Total three-phase power is constant instead of pulsing, so the torque is steady.

## Related {#related}

*Level: II*

- [Line vs phase: wye and delta](#/study/deep/line-vs-phase.md)
- [Induction motor basics](#/study/deep/motor-basics.md)
- [Three-phase relationships on the math page](#/study/math.md/three-phase)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/three-phase)

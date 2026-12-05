# Reactive power: deep dive {#top}

*Level: II*

[← Level II concepts: Reactive power](#/study/concepts-level-2.md/reactive-power) · [All Level II concepts](#/study/concepts-level-2.md)

Reactive power, Q, measured in vars or kvar, is energy that flows back and forth between the source and the magnetic or electric fields in the load. It does no net work, but carrying it takes real current.

## The physical picture {#picture}

*Level: II*

A motor can't make torque without a magnetic field. Every half cycle, the supply builds that field (energy goes in) and then the field collapses (energy comes back out). The energy is borrowed and returned, twice per cycle.

Plot voltage times current for a load whose current is 90° behind the voltage. The power wave swings positive (energy to the load) and negative (energy back to the source) by equal amounts. Average: zero. Energy moved, but none was used.

![Current 90 degrees behind voltage: power swings positive and negative and averages zero](knowledge/img/deep/power-90.svg)

Reactive power measures the size of that back-and-forth.

## Why it matters even though it "does nothing" {#why}

*Level: II*

The borrowed energy has to travel down the wires, so it needs current. That current is real:

- It heats cables, transformers, and generators (\( I^{2}R \) losses).
- It uses up equipment capacity that could carry working current.
- It adds voltage drop, especially on inductive lines and transformers.

For single-phase, or one phase using phase values:

$$
Q = V I \sin\theta
$$

For three-phase, using line values:

$$
Q = \sqrt{3}\,V_{\text{LL}}\,I_{L}\sin\theta
$$

**Sign convention:** inductive loads are said to *absorb* (consume) vars; capacitors are said to *supply* (generate) vars. It's just a way to keep lagging and leading Q straight. When a capacitor sits next to a motor, the energy really sloshes between the two of them instead of all the way back to the source.

**Analogy (memory aid only):** a mug of beer. The beer is real power, the foam is reactive power, and the full mug is apparent power. You carry the whole mug.

## On test gear and in the field {#field}

*Level: II*

- **Power analyzers** report kvar alongside kW and kVA.
- **Utilities** often bill for low power factor or for kvarh, because they have to size wires and transformers for the total current.
- **Generators and synchronous motors** can make or absorb vars by changing field excitation. Over-excited makes vars; under-excited absorbs them.
- **Voltage control:** adding vars (capacitors) near a load tends to raise local voltage; absorbing vars (reactors) lowers it.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — from volts, amps, and PF.** 240 V, 20 A, PF 0.80 lagging. \( \sin\theta = 0.60 \).

$$
Q = 240 \times 20 \times 0.60 = 2880\ \text{var} = 2.88\ \text{kvar}
$$

**Example 2 — from kW and kVA.** A load draws 30 kW and 50 kVA.

$$
Q = \sqrt{50^{2} - 30^{2}} = \sqrt{1600} = 40\ \text{kvar}
$$

**Example 3 — the cost in losses.** A feeder has 0.1 Ω of resistance. A load needs a working current of 50 A. At PF 1.0, current is 50 A; at PF 0.80, current is \( 50/0.80 = 62.5\ \text{A} \).

$$
I^{2}R = 50^{2} \times 0.1 = 250\ \text{W}
$$

$$
62.5^{2} \times 0.1 \approx 391\ \text{W}
$$

Same work done, about 56% more heat in the feeder.

## Common mix-ups {#mix-ups}

*Level: II*

- **"Reactive power is wasted power."** The reactive energy comes back. What's wasted is the extra \( I^{2}R \) heat from carrying it.
- **Adding kvar and kW.** They're at right angles. Combine them with the triangle.
- **Forgetting direction.** Lagging kvar and leading kvar cancel; they don't add.

## Check yourself {#check}

*Level: II*

1. A load draws 80 kW at 100 kVA. How many kvar?
2. Why does reactive power need current if it does no work?
3. A motor absorbs 50 kvar and a capacitor supplies 30 kvar on the same bus. What net kvar does the source see?

## Answers {#answers}

*Level: II*

1. \( \sqrt{100^{2} - 80^{2}} = 60\ \text{kvar} \).
2. The energy for the fields has to be carried to the load and back each cycle, and moving energy on wires takes current.
3. 20 kvar lagging.

## Related {#related}

*Level: II*

- [Real power](#/study/deep/real-power.md) · [Apparent power](#/study/deep/apparent-power.md)
- [Why PF correction works](#/study/deep/pf-correction.md)
- [Power triangle](#/study/power-triangle.md)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/reactive-power)

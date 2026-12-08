# Symmetrical components: deep dive {#top}

*Level: IV*

[← Level IV concepts: Symmetrical components](#/study/concepts-level-4.md/symmetrical-components) · [All Level IV concepts](#/study/concepts-level-4.md)

A method that turns any unbalanced set of three phasors into three balanced sets. It's how engineers analyze unbalanced faults, and how many relay elements decide what's going on.

## The physical picture {#picture}

*Level: IV*

Any set of three phase currents (or voltages), however lopsided, is the sum of:

- **Positive sequence:** three equal phasors, 120° apart, rotating A-B-C. This is a healthy system.
- **Negative sequence:** three equal phasors, 120° apart, rotating A-C-B (backwards).
- **Zero sequence:** three equal phasors, all in step.

![Positive, negative and zero sequence phasor sets](knowledge/img/deep/sequence-sets.svg)

These aren't separate currents you could put a meter on. They're a mathematical split that happens to match how machines and networks respond.

## Why it works so well {#why}

*Level: IV*

Each sequence acts on its own:

- Positive-sequence current makes a forward-rotating field: normal operation.
- Negative-sequence current makes a backward field, heating rotors in motors and generators.
- Zero-sequence current in all three phases at once only flows if there's a return path: a grounded neutral or ground.

Each fault type has a signature:

- **Three-phase fault:** positive only.
- **Line-to-line:** positive and negative, no zero.
- **Line-to-ground:** positive, negative, and zero.

**Delta windings trap zero sequence.** Zero-sequence currents, all in step, can circulate around a delta but can't leave through its line terminals. So a ground fault on the wye side of a delta-wye bank puts no zero-sequence current into the delta-side lines, and ground relays there don't see it.

![A ground fault on a wye line sends zero-sequence current through the wye neutral; on the delta side it circulates inside the triangle and leaves no zero-sequence current on the lines](knowledge/img/xfmr/zero-seq-trapped-in-delta.svg "A wye-side ground fault: I0 returns through the grounded X0 and circulates inside the delta. No zero-sequence current reaches the delta lines.")

The zero-sequence current from the three phase currents:

$$
I_0 = \frac{I_A + I_B + I_C}{3}
$$

$$
3I_0 = I_A + I_B + I_C \;(\text{the residual current})
$$

## On test gear and in the field {#field}

*Level: IV*

- **Residual ground relays** (CTs in wye, relay in the common return) measure \( 3I_0 \) directly.
- **Negative-sequence elements (46, 47)** protect motors and generators and detect open phases and reversed rotation.
- **Relay test sets** can generate sequence quantities directly.
- **Unbalanced voltages** at a motor contain negative sequence; see [voltage unbalance](#/study/deep/unbalance.md).

## Worked examples {#examples}

*Level: IV*

Illustrative numbers.

**Example 1 — balanced load.** \( 100\angle 0^\circ \), \( 100\angle{-120^\circ} \), \( 100\angle 120^\circ \). They sum to zero, so \( I_0 = 0 \). There's also no negative sequence: it's all positive.

**Example 2 — one phase lost.** \( I_A = 100\angle 0^\circ \), \( I_B = 100\angle{-120^\circ} \), \( I_C = 0 \). \( I_A + I_B \) is a 100 A phasor at −60°, so

$$
3I_0 = 100\ \text{A}
$$

$$
I_0 \approx 33.3\ \text{A}
$$

(This assumes the return current has a path, such as a neutral.)

**Example 3 — single line-to-ground fault.** Phase A carries 3000 A to ground; B and C carry nothing. Working through the sequence equations gives

$$
I_1 = I_2 = I_0 = \frac{3000}{3} = 1000\ \text{A}
$$

That's the classic result: for a line-to-ground fault, the three sequence currents are equal.

## Common mix-ups {#mix-ups}

*Level: IV*

- **Sequence currents are physical currents in separate wires.** They're components of the same phase currents.
- **Zero sequence flows anywhere.** It needs a ground or neutral return.
- **Residual = zero sequence.** Residual is three times zero sequence.

## Check yourself {#check}

*Level: IV*

1. Which fault type has no zero-sequence current?
2. Why don't ground relays on the delta side see a wye-side ground fault?
3. Phase currents sum to 60 A. What's \( I_0 \)?

## Answers {#answers}

*Level: IV*

1. Line-to-line (and three-phase).
2. The delta traps zero-sequence current, so none flows in the delta-side line conductors.
3. 20 A.

## Related {#related}

*Level: IV*

- [Voltage unbalance](#/study/deep/unbalance.md)
- [System grounding](#/study/deep/system-grounding.md)
- [Symmetrical components on the math page](#/study/math.md/sequence)

[← Back to the Level IV concepts hub](#/study/concepts-level-4.md/symmetrical-components)

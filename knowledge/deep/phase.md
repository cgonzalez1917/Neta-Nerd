# Phase and phase angle: deep dive {#top}

*Level: II*

[← Level II concepts: Phase and phase angle](#/study/concepts-level-2.md/phase) · [All Level II concepts](#/study/concepts-level-2.md)

Two waves can have the same size and frequency and still not line up. How far apart they are in time is the phase angle, and it's the root of power factor, reactive power, and lagging versus leading.

## The physical picture {#picture}

*Level: II*

Picture voltage and current on the same screen. If they cross zero and peak at the same moments, they are **in phase**. If one reaches its peak a little later than the other, it is shifted, or **out of phase**.

Because a cycle repeats, we measure the shift as an angle. One full cycle is 360°. A quarter cycle is 90°. Half a cycle is 180°, which means the two waves are exact opposites.

![Inductive load: current peaks after voltage, so current lags](knowledge/img/concepts/current-lags.svg)

A **phasor** is a shorthand for a sine wave: an arrow whose length is the size (RMS) and whose angle is the timing. All phasors spin counterclockwise together at the line frequency, so we freeze the picture and only care about the angles between them.

![Phasor diagrams: lagging current sits clockwise of voltage, leading current sits counterclockwise](knowledge/img/concepts/phasors-lag-lead.svg)

## Why voltage and current get out of step {#why}

*Level: II*

In a pure resistor, current follows voltage instantly, so they stay in phase.

Coils and capacitors store energy and give it back. That storage takes time:

- A coil resists changes in current, so current arrives late (it **lags**).
- A capacitor's current flows while it charges, which happens before the voltage reaches its peak, so current arrives early (it **leads**).

Real loads mix resistance with one or both of these, so the angle lands somewhere between 0° and 90°, lagging or leading.

## On test gear and in the field {#field}

*Level: II*

- **Power analyzers** and many relays show the angle between voltage and current directly.
- **Phase-angle meters** are used to check CT and VT wiring: if a current reads 180° off where it should be, a polarity is reversed.
- **Relay test sets** let you set the angle of each injected current and voltage. Directional and distance elements depend on it.
- **Power factor** is the cosine of this angle.

## Worked examples {#examples}

*Level: II*

Illustrative numbers, 60 Hz.

**Example 1 — angle from a time shift.** One cycle takes \( 1/60 \approx 16.67\ \text{ms} \). Current peaks 2.78 ms after voltage.

$$
\theta = \frac{2.78}{16.67} \times 360^\circ \approx 60^\circ \text{ lagging}
$$

**Example 2 — time shift from an angle.** A 30° lag is

$$
\frac{30}{360} \times 16.67\ \text{ms} \approx 1.39\ \text{ms}
$$

**Example 3 — angle to power factor.** At 60° lagging, \( \text{PF} = \cos 60^\circ = 0.50 \) lagging. Half the volt-amperes are doing real work.

## Common mix-ups {#mix-ups}

*Level: II*

- **Two meanings of "phase."** The angle between V and I in one circuit is not the 120° between phases A, B, and C.
- **Reading phasor direction.** Phasors spin counterclockwise. The one further counterclockwise is *ahead*.
- **180° looks like a wiring error.** A CT reading 180° from expected usually means reversed polarity, not a strange load.

## Check yourself {#check}

*Level: II*

1. At 60 Hz, how many milliseconds is a 90° shift?
2. On a phasor diagram the current arrow sits 25° clockwise of the voltage arrow. Lagging or leading?
3. What is the power factor of a load whose current is in phase with its voltage?

## Answers {#answers}

*Level: II*

1. A quarter cycle: \( 16.67 / 4 \approx 4.17\ \text{ms} \).
2. Lagging. Clockwise means behind.
3. 1.0 (unity), because \( \cos 0^\circ = 1 \).

## Related {#related}

*Level: II*

- [Lagging vs leading](#/study/deep/lag-lead.md)
- [Power factor](#/study/deep/power-factor.md)
- [Three-phase basics](#/study/deep/three-phase.md): the other kind of "phase"

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/phase)

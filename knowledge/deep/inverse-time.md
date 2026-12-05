# Inverse-time overcurrent: deep dive {#top}

*Level: III*

[← Level III concepts: Inverse-time overcurrent](#/study/concepts-level-3.md/inverse-time) · [All Level III concepts](#/study/concepts-level-3.md)

The bigger the current, the faster the trip. That simple rule lets one device ride through motor starts and short overloads but still clear real faults fast.

## The physical picture {#picture}

*Level: III*

Cables, transformers, and motors heat up with current squared, over time. They can carry a little extra current for a long time, a lot of extra current only briefly, and a fault only for a moment.

An inverse-time element copies that behavior. Below **pickup** it does nothing. Above pickup it times out, and the more current there is, the shorter the time.

![Inverse-time curves: trip time falls as current rises; time dial shifts the curve up or down](knowledge/img/deep/inverse-curve.svg)

## Why it's shaped that way {#why}

*Level: III*

Heating energy goes like \( I^{2} t \). If the device trips when a fixed amount of heating has built up, then

$$
I^{2} t = \text{constant} \quad \Rightarrow \quad t \propto \frac{1}{I^{2}}
$$

That's the pure "\( I^{2}t \)" shape used for many breaker long-time bands. Relay curves (moderately, very, extremely inverse) are variations with different steepness.

Three knobs, three jobs:

- **Pickup:** where timing starts.
- **Time dial / time multiplier:** slides the whole curve up or down in time. It doesn't move pickup.
- **Curve shape:** how steeply time falls as current rises.

Current is usually expressed as a **multiple of pickup** (M).

## On test gear and in the field {#field}

*Level: III*

- **Primary or secondary injection** checks pickup and times at several multiples.
- **Time-current curves** from the study tell you what times to expect.
- **Motor starting:** the curve must sit above the motor's starting current and time.
- **Breaker long-time bands** often follow \( I^{2}t \) and have a tolerance band, so a single test point is compared to a range.

## Worked examples {#examples}

*Level: III*

Illustrative numbers. These aren't real settings.

**Example 1 — the \( I^{2}t \) idea.** A long-time band is 10 s at 6 times pickup. With a pure \( I^{2}t \) shape:

$$
\text{at } 3\times:\ 10 \times \left(\frac{6}{3}\right)^{2} = 40\ \text{s}
$$

$$
\text{at } 12\times:\ 10 \times \left(\frac{6}{12}\right)^{2} = 2.5\ \text{s}
$$

**Example 2 — multiple of pickup.** A relay on a 400:5 CT has a 5 A secondary pickup, so 400 A primary. A 2400 A fault is \( M = 2400/400 = 6 \).

**Example 3 — time dial.** If the curve gives 0.8 s at M = 6 with a time dial of 2, it gives about 1.6 s with a time dial of 4. Time scales with the dial on most curves.

## Common mix-ups {#mix-ups}

*Level: III*

- **Time dial changes pickup.** It doesn't.
- **Testing below pickup.** The element won't time at all.
- **One test point proves the curve.** Test at more than one multiple to check the shape.

## Check yourself {#check}

*Level: III*

1. Pure \( I^{2}t \): 20 s at 4×. What at 8×?
2. What does the time dial do?
3. Why do overcurrent curves get faster with more current?

## Answers {#answers}

*Level: III*

1. \( 20 \times (4/8)^{2} = 5\ \text{s} \).
2. It slides the curve up or down in time without changing pickup or shape.
3. Equipment heating builds with \( I^{2}t \), so higher current must be cleared sooner.

## Related {#related}

*Level: III*

- [Coordination and selectivity](#/study/deep/coordination.md)
- [Heat goes with current squared](#/study/deep/i2r-heating.md)
- [Inverse-time curve math](#/study/relays.md/curve-math)

[← Back to the Level III concepts hub](#/study/concepts-level-3.md/inverse-time)

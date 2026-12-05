# Coordination and selectivity: deep dive {#top}

*Level: IV*

[← Level IV concepts: Coordination and selectivity](#/study/concepts-level-4.md/coordination) · [All Level IV concepts](#/study/concepts-level-4.md)

Coordination means the protective device closest to a fault trips first, and devices upstream only trip if it fails. Done right, a fault takes out the smallest possible part of the system.

## The physical picture {#picture}

*Level: IV*

Picture a main breaker feeding several feeders, each feeding several branch circuits. A fault on one branch should trip only that branch's device. The feeder and main above it see the same fault current, so they must be set to wait long enough for the branch device to clear.

On a time-current plot, each device's curve sits below and to the left of the one upstream, with a gap between them.

![Two time-current curves: the downstream device sits below the upstream one with a time margin](knowledge/img/deep/coordination-curves.svg)

## Why the margin matters {#why}

*Level: IV*

The time gap between curves has to cover:

- the downstream breaker's operating and arcing time after its relay decides to trip,
- relay overtravel (an electromechanical disk keeps turning briefly),
- tolerances in both devices and in CTs.

Too little margin: both trip. Too much: the upstream device is slow, which means more damage and more arc-flash energy for faults it has to clear. Coordination and arc-flash safety pull in opposite directions, and the study balances them.

**Instantaneous elements** can break coordination: if an upstream instantaneous setting is below the fault current at a downstream device, both may trip instantly.

## On test gear and in the field {#field}

*Level: IV*

- **Testing proves settings:** pickup and timing at several points on the curve should match the study.
- **As-found vs as-left:** a device found off its setting can ruin coordination.
- **Zone-selective interlocking** lets downstream devices tell upstream ones to wait, allowing faster upstream clearing for faults in their own zone.
- **Curves across transformers** must be shifted by the voltage ratio before comparing.

## Worked examples {#examples}

*Level: IV*

Illustrative numbers. Not a recommended margin.

**Example 1 — reading a margin.** At 5000 A, the feeder relay plus breaker clears in 0.25 s. The main's curve at 5000 A is 0.55 s. The margin is \( 0.55 - 0.25 = 0.30\ \text{s} \). The study states what margin is required; this page doesn't.

**Example 2 — moving current across a transformer.** A 13.8 kV to 480 V transformer (ratio 28.75). A 20,000 A fault on the 480 V side appears on the 13.8 kV side as

$$
\frac{20{,}000}{28.75} \approx 696\ \text{A}
$$

That's where you look on the primary device's curve.

**Example 3 — delta-wye and a ground fault.** For a line-to-ground fault on the grounded-wye secondary of a delta-wye transformer, the current shows up in **two** primary lines, at about \( 1/\sqrt{3} \) (0.577) of the ratio-converted value. With the 20,000 A fault above:

$$
\frac{696}{1.732} \approx 402\ \text{A}
$$

in each of two primary lines. Primary devices see less than the three-phase conversion would suggest, so coordination checks for ground faults account for this.

## Common mix-ups {#mix-ups}

*Level: IV*

- **Comparing curves on different voltage bases.**
- **Forgetting breaker operating time** when reading relay curves.
- **Faster is always safer.** Too fast upstream loses selectivity; too slow raises arc energy.

## Check yourself {#check}

*Level: IV*

1. Why must the upstream curve sit above the downstream curve?
2. A 4160 V to 480 V transformer (ratio 8.67): a 10,000 A three-phase fault at 480 V shows up as what primary current?
3. What can an upstream instantaneous setting do to coordination?

## Answers {#answers}

*Level: IV*

1. So the downstream device has time to clear before the upstream device trips.
2. \( 10{,}000 / 8.67 \approx 1153\ \text{A} \).
3. If it's below the fault current at a downstream device, both trip instantly and selectivity is lost.

## Related {#related}

*Level: IV*

- [Inverse-time overcurrent](#/study/deep/inverse-time.md)
- [Distance relaying](#/study/deep/distance.md)
- [Feeder coordination math](#/study/relays.md/coordination) · [Coordination on formulas IV](#/study/formulas-level-4.md/f4-coord)

[← Back to the Level IV concepts hub](#/study/concepts-level-4.md/coordination)

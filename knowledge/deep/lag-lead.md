# Lagging vs leading: deep dive {#top}

*Level: II*

[← Level II concepts: Lagging vs leading](#/study/concepts-level-2.md/lag-lead) · [All Level II concepts](#/study/concepts-level-2.md)

"Lagging power" is shorthand for a lagging power factor: the **current** reaches its peak after the voltage. Leading means the current peaks before. This page explains what's physically happening.

## The physical picture {#picture}

*Level: II*

Lagging and leading come from energy storage.

- **A coil (inductive)** stores energy in a magnetic field. The field resists any change in current. When voltage pushes, current can't jump up right away; it builds late. Current **lags**.
- **A capacitor (capacitive)** stores energy in an electric field between plates. Current flows while it's charging, and it charges fastest while the voltage is changing fastest, near zero. By the time voltage peaks, the capacitor is full and current has already peaked. Current **leads**.

![Inductive load: current peaks after voltage, so current lags](knowledge/img/concepts/current-lags.svg)

![Capacitive load: current peaks before voltage, so current leads](knowledge/img/concepts/current-leads.svg)

## Why most systems lag {#why}

*Level: II*

Motors and transformers need magnetic fields to work. Every cycle, their magnetizing current builds the field and lets it collapse. That current is lagging, and plants are full of motors and transformers.

In pure coils or capacitors the shift is a full 90°. Real loads have resistance doing real work, so the angle sits between 0° and 90°.

On a phasor diagram (arrows spinning counterclockwise), a lagging current is drawn clockwise of the voltage, and a leading current counterclockwise.

![Phasor diagrams: lagging current sits clockwise of voltage, leading current sits counterclockwise](knowledge/img/concepts/phasors-lag-lead.svg)

Memory aid: **ELI the ICE man**. In an inductor (L), voltage (E) comes before current (I). In a capacitor (C), current (I) comes before voltage (E).

## On test gear and in the field {#field}

*Level: II*

- **Power meters** show PF with a sign or a "lag/lead" label. The convention can vary by meter, so read the manual.
- **Leading conditions** show up with lightly loaded long cables (lots of shunt capacitance), overcorrected capacitor banks, or capacitive drive or UPS front ends at light load.
- **A leading PF can raise voltage** along a feeder, the opposite of what a lagging load does.
- **Generators** have limits on how far leading they can run; that's why operators watch it.

## Worked examples {#examples}

*Level: II*

Illustrative numbers, 60 Hz.

**Example 1 — time lag of a motor current.** A motor runs at 0.80 PF lagging. The angle is \( \cos^{-1}(0.80) \approx 36.9^\circ \), a delay of

$$
\frac{36.9}{360} \times 16.67\ \text{ms} \approx 1.71\ \text{ms}
$$

**Example 2 — splitting a lagging current.** A 10 A load at 0.80 PF lagging has an in-phase (working) part and a 90° lagging (magnetizing) part:

$$
I_{\text{working}} = 10 \times 0.80 = 8\ \text{A}
$$

$$
I_{\text{reactive}} = 10 \times 0.60 = 6\ \text{A lagging}
$$

**Example 3 — adding a capacitor.** Put a capacitor drawing 4 A (leading) on the same feed. Leading and lagging reactive currents cancel:

$$
I_{\text{reactive}} = 6 - 4 = 2\ \text{A lagging}
$$

$$
I = \sqrt{8^{2} + 2^{2}} \approx 8.25\ \text{A}
$$

$$
\text{PF} = \frac{8}{8.25} \approx 0.97 \text{ lagging}
$$

The supply current dropped from 10 A to about 8.25 A, and the working current didn't change.

## Common mix-ups {#mix-ups}

*Level: II*

- **It's the current that lags.** Not the power, not the voltage.
- **The PF number doesn't say which way.** 0.90 can be lagging or leading. The word matters.
- **Leading isn't "better."** Unity (in phase) is the target. Too much capacitance overshoots into leading.

## Check yourself {#check}

*Level: II*

1. A load is mostly capacitors. Does its current lead or lag?
2. Why does a coil make current lag?
3. A 20 A load at 0.60 PF lagging gets a capacitor drawing 16 A. What is the new reactive current?

## Answers {#answers}

*Level: II*

1. Lead.
2. The coil's magnetic field opposes every change in current, so current builds up after the voltage pushes.
3. The load's reactive part is \( 20 \times 0.80 = 16\ \text{A} \) lagging (since \( \sin\theta = 0.80 \) when PF is 0.60). The capacitor cancels all of it: 0 A reactive. The load is now at unity PF, drawing \( 20 \times 0.60 = 12\ \text{A} \).

## Related {#related}

*Level: II*

- [Phase and phase angle](#/study/deep/phase.md)
- [Reactive power](#/study/deep/reactive-power.md)
- [Why PF correction works](#/study/deep/pf-correction.md)
- [Power triangle, leading example](#/study/power-triangle.md)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/lag-lead)

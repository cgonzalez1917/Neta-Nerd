# Why power-factor correction works: deep dive {#top}

*Level: II*

[← Level II concepts: Why power-factor correction works](#/study/concepts-level-2.md/pf-correction) · [All Level II concepts](#/study/concepts-level-2.md)

Adding capacitors near inductive loads brings the power factor up toward 1. Here's what's physically happening and what it does and doesn't change.

## The physical picture {#picture}

*Level: II*

A motor's magnetic field needs energy that flows in and out every half cycle. Without correction, that energy travels all the way from the utility, through transformers and feeders, and back.

A capacitor also stores energy, in an electric field, but on the opposite part of the cycle. When the motor's field is giving energy back, the capacitor is soaking it up, and vice versa. Put them side by side and they trade energy locally. The supply no longer has to carry it.

![Capacitor correction shrinks the reactive side of the power triangle while real power stays the same](knowledge/img/power-triangle/ex4-pf-correction.svg)

*(The figure shows a different case: 120 kW, 0.80 to 0.96 lagging. The worked examples below use their own numbers.)*

## Why it lowers the current {#why}

*Level: II*

Inductive reactive current lags voltage by 90°. Capacitor current leads by 90°. They're exactly opposite, so they cancel. The working (in-phase) current is untouched.

Less total current upstream means:

- lower \( I^{2}R \) losses in cables and transformers,
- less voltage drop,
- freed-up kVA capacity,
- often a lower utility bill.

The capacitor size to go from angle \( \theta_1 \) to \( \theta_2 \) at real power P is

$$
Q_C = P(\tan\theta_1 - \tan\theta_2)
$$

## On test gear and in the field {#field}

*Level: II*

- **Where the capacitor sits matters.** Current drops only *upstream* of the capacitor. The wire between the capacitor and the motor still carries the full motor current.
- **Overcorrection** pushes the system leading, which can raise voltage, especially at light load.
- **Switched banks** add steps of kvar as load changes.
- **Harmonics:** a capacitor bank can resonate with system inductance and amplify harmonics. Detuning reactors are used to prevent that. See [harmonics](#/study/deep/harmonics.md).
- **Stored charge:** capacitors have discharge resistors, but always verify they're discharged before work.

## Worked examples {#examples}

*Level: II*

Illustrative numbers, 480 V three-phase.

**Example 1 — size the bank.** A 100 kW load at 0.75 PF lagging, target 0.95.

$$
\theta_1 = \cos^{-1}0.75 \approx 41.4^\circ,\ \tan\theta_1 \approx 0.882
$$

$$
\theta_2 = \cos^{-1}0.95 \approx 18.2^\circ,\ \tan\theta_2 \approx 0.329
$$

$$
Q_C = 100 \times (0.882 - 0.329) \approx 55.3\ \text{kvar}
$$

**Example 2 — the current drop upstream.**

$$
S_{\text{before}} = \frac{100}{0.75} \approx 133.3\ \text{kVA}
$$

$$
I_{\text{before}} \approx \frac{133{,}300}{831} \approx 160\ \text{A}
$$

$$
S_{\text{after}} = \frac{100}{0.95} \approx 105.3\ \text{kVA}
$$

$$
I_{\text{after}} \approx 127\ \text{A}
$$

**Example 3 — overcorrection.** The load above draws about 88.2 kvar, so 88.2 kvar of capacitors would bring it to unity. Someone installs 120 kvar.

$$
Q = 88.2 - 120 = -31.8\ \text{kvar (leading)}
$$

$$
\text{PF} = \frac{100}{\sqrt{100^{2} + 31.8^{2}}} \approx 0.95 \text{ leading}
$$

Same PF number as the goal, but on the wrong side.

## Common mix-ups {#mix-ups}

*Level: II*

- **Correction lowers kW.** It doesn't. It lowers kvar and current upstream.
- **Correction helps the motor's own cable.** Only if the capacitor is at the motor terminals, and even then the motor itself still draws its full current.
- **More capacitance is always better.** Past unity it becomes leading.

## Check yourself {#check}

*Level: II*

1. A load is 200 kW at 0.80 lagging. How much kvar does it draw?
2. Why does a capacitor cancel a motor's reactive current?
3. A capacitor is installed at the main switchboard. Does the motor feeder current go down?

## Answers {#answers}

*Level: II*

1. \( S = 250\ \text{kVA} \), so \( Q = \sqrt{250^{2} - 200^{2}} = 150\ \text{kvar} \).
2. Capacitor current leads voltage by 90° and the motor's reactive current lags by 90°. They are opposite and cancel.
3. No. Only the current upstream of the switchboard drops. The feeder still carries the motor's full current.

## Related {#related}

*Level: II*

- [Power triangle, PF correction example](#/study/power-triangle.md/pf-correction)
- [Reactive power](#/study/deep/reactive-power.md) · [Power factor](#/study/deep/power-factor.md)
- [Lagging vs leading](#/study/deep/lag-lead.md)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/pf-correction)

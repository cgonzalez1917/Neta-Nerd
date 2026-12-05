# Insulation power factor and tan delta: deep dive {#top}

*Level: III*

[← Level III concepts: Insulation power factor and tan delta](#/study/concepts-level-3.md/tan-delta) · [All Level III concepts](#/study/concepts-level-3.md)

An AC test that measures how "lossy" insulation is. Good insulation behaves almost like a perfect capacitor; aging, moisture, and contamination make it act a little more like a resistor.

## The physical picture {#picture}

*Level: III*

Put AC across insulation and current flows, mostly to charge and discharge its capacitance. That **capacitive current** leads the voltage by 90° and does no work.

A small part of the current is **in phase** with the voltage. It comes from leakage through the material and from energy lost each cycle as molecules are pushed back and forth by the field (dielectric loss). That part makes heat.

![Insulation current phasor: mostly capacitive current at 90 degrees plus a small in-phase loss current](knowledge/img/deep/tan-delta-phasor.svg)

The small angle between the total current and the ideal 90° line is **δ** (delta).

## Why the angle tells you about condition {#why}

*Level: III*

Moisture, contamination, voids, and chemical aging all add loss. The in-phase current grows relative to the capacitive current, δ gets bigger, and so do the two measures:

Dissipation factor:

$$
\tan\delta = \frac{I_R}{I_C}
$$

Insulation power factor:

$$
\text{PF} = \cos\theta = \frac{I_R}{I_{\text{total}}}
$$

where \( \theta \) is the angle between voltage and total current (\( \theta = 90^\circ - \delta \)). For good insulation \( I_R \) is tiny, so the two numbers are almost the same.

Because it's a ratio, it doesn't depend much on the size of the equipment. That makes it good for comparing and trending.

## On test gear and in the field {#field}

*Level: III*

- **Test sets** apply AC (often several kV at or near line frequency) and measure current, watts loss, capacitance, and PF or tan δ.
- **Capacitance** is reported too. A change in capacitance can mean a shorted layer in a bushing's condenser or a moved winding.
- **Temperature matters:** loss usually rises with temperature, so results are corrected to a reference temperature.
- **Cables at VLF:** tan δ is measured at very low frequency and at several voltage steps. How it changes with voltage and its stability over time are part of the picture.
- **This page sets no limits.** Use the standard and manufacturer data for acceptance.

## Worked examples {#examples}

*Level: III*

Illustrative numbers. (made-up values, not a limit)

**Example 1 — from the two currents.** At 10 kV, a bushing draws 10 mA capacitive and 0.037 mA in phase.

$$
\tan\delta = \frac{0.037}{10} = 0.0037 = 0.37\ \text{percent}
$$

$$
\text{PF} = \frac{0.037}{\sqrt{10^{2} + 0.037^{2}}} \approx 0.0037
$$

Practically the same number.

**Example 2 — watts loss.** In Example 1, the loss is

$$
P = V I_R = 10{,}000 \times 0.037 \times 10^{-3} = 0.37\ \text{W}
$$

**Example 3 — capacitance from the current.** At 60 Hz, \( C = I_C / (2\pi f V) \):

$$
C = \frac{0.010}{377 \times 10{,}000} \approx 2.65\ \text{nF}
$$

## Common mix-ups {#mix-ups}

*Level: III*

- **Insulation PF vs load PF.** For a motor load, close to 1 is good. For insulation, close to 0 is good.
- **Tan δ and PF are two ways to report the same test.** Both come from the same measurement of the loss angle. For good insulation they are nearly equal; they drift apart only when the loss gets large.
- **One reading tells all.** Trend and compare with similar units and earlier tests.

## Check yourself {#check}

*Level: III*

1. Which current component makes heat in the insulation?
2. Why are PF and tan δ nearly equal for good insulation?
3. A bushing's capacitance rises noticeably between tests. What might that suggest?

## Answers {#answers}

*Level: III*

1. The in-phase (resistive or loss) current, \( I_R \).
2. \( I_R \) is tiny compared to \( I_C \), so \( I_{\text{total}} \approx I_C \) and both ratios are about the same.
3. A change inside, such as shorted condenser layers in the bushing. It needs investigating.

## Related {#related}

*Level: III*

- [Power factor (load)](#/study/deep/power-factor.md)
- [Insulation is a capacitor](#/study/deep/dielectric.md)
- [Partial discharge](#/study/deep/partial-discharge.md)
- [Transformer power factor](#/study/transformers.md/power-factor) · [Cable tan delta](#/study/cables.md/tan-delta)

[← Back to the Level III concepts hub](#/study/concepts-level-3.md/tan-delta)

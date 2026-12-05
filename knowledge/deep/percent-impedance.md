# Percent impedance and fault current: deep dive {#top}

*Level: III*

[← Level III concepts: Percent impedance and fault current](#/study/concepts-level-3.md/percent-impedance) · [All Level III concepts](#/study/concepts-level-3.md)

A transformer's percent impedance (%Z) tells you how much it holds back current when something downstream shorts. It's the main number behind available fault current.

## The physical picture {#picture}

*Level: III*

Short the secondary of a transformer and slowly raise the primary voltage from zero. At first only a little current flows. At some small fraction of rated voltage, rated current is flowing in both windings. That fraction, as a percent, is the **percent impedance**.

It's mostly the transformer's **leakage reactance**: the bit of magnetic flux that links one winding but not the other. A little winding resistance adds to it.

![Available fault current falls as transformer percent impedance rises](knowledge/img/deep/pz-fault-curve.svg)

## Why low %Z means big fault current {#why}

*Level: III*

If 5% of rated voltage pushes rated current through a shorted transformer, then full rated voltage (20 times more) pushes 20 times rated current. In general, with a very strong ("infinite") source behind the transformer:

$$
I_{\text{sc}} \approx I_{\text{FL}} \times \frac{100}{\%Z}
$$

A real source has its own impedance, so the actual fault current is somewhat less. The infinite-bus number is the upper bound.

The trade-off: low %Z gives good voltage regulation (little drop under load) but high fault current. High %Z limits fault current but drops more voltage under load.

## On test gear and in the field {#field}

*Level: III*

- **Nameplate %Z** feeds short-circuit, coordination, and arc-flash studies.
- **Short-circuit impedance or leakage reactance tests** in the field check for winding movement after a through-fault: a change from the nameplate or earlier test is a warning.
- **Paralleled transformers** share load in proportion to kVA rating divided by %Z (with matching ratios and phase shift). Equal-%Z units share by their kVA ratings; if the %Z values differ, the lower-%Z unit takes more than its fair share and can reach full load first.
- **Breaker interrupting ratings** must be above the available fault current.

## Worked examples {#examples}

*Level: III*

Illustrative numbers.

**Example 1 — available fault current.** A 1000 kVA, 480 V transformer with 5.75% Z.

$$
I_{\text{FL}} = \frac{1{,}000{,}000}{1.732 \times 480} \approx 1203\ \text{A}
$$

$$
I_{\text{sc}} \approx 1203 \times \frac{100}{5.75} \approx 20{,}900\ \text{A}
$$

**Example 2 — lower impedance.** Same transformer at 4% Z: \( 1203 \times 25 \approx 30{,}100\ \text{A} \). Lower impedance, about 44% more fault current.

**Example 3 — what %Z means in volts.** On a 13,800 V primary, 5.75% is

$$
0.0575 \times 13{,}800 \approx 794\ \text{V}
$$

That much voltage, with the secondary shorted, drives rated current.

## Common mix-ups {#mix-ups}

*Level: III*

- **High %Z means a bigger transformer.** It means more internal impedance and less fault current.
- **The infinite-bus number is exact.** It's the worst case; source impedance lowers it.
- **%Z is resistance.** It's mostly reactance.

## Check yourself {#check}

*Level: III*

1. A transformer has 2000 A full-load current and 8% Z. Roughly what's the infinite-bus fault current?
2. Why does lower %Z give better voltage regulation?
3. Why might a post-fault impedance test differ from the nameplate?

## Answers {#answers}

*Level: III*

1. \( 2000 \times 100 / 8 = 25{,}000\ \text{A} \).
2. Less internal impedance means less voltage drop inside the transformer under load.
3. The fault forces can move or deform windings, changing the leakage reactance.

## Related {#related}

*Level: III*

- [Impedance](#/study/deep/impedance.md)
- [Per-unit](#/study/deep/per-unit.md)
- [X/R ratio](#/study/deep/x-over-r.md)
- [Per-unit fault current on the math page](#/study/math.md/per-unit)

[← Back to the Level III concepts hub](#/study/concepts-level-3.md/percent-impedance)

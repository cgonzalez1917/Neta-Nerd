# Per-unit: why engineers use it: deep dive {#top}

*Level: IV*

[← Level IV concepts: Per-unit: why engineers use it](#/study/concepts-level-4.md/per-unit) · [All Level IV concepts](#/study/concepts-level-4.md)

Per-unit writes every quantity as a fraction of a chosen base. It turns messy multi-voltage fault studies into simple series and parallel math.

## The physical picture {#picture}

*Level: IV*

Pick a base for each quantity. If the voltage base is 480 V, then 456 V is 0.95 per unit (pu). If the power base is 10 MVA, then a 2.5 MVA load is 0.25 pu.

You choose two bases (usually MVA and kV); the current and impedance bases follow from them:

$$
I_{\text{base}} = \frac{S_{\text{base}}}{\sqrt{3}\,V_{\text{base,LL}}}
$$

$$
Z_{\text{base}} = \frac{V_{\text{base,LL}}^{2}}{S_{\text{base}}}
$$

$$
Z_{\text{pu}} = \frac{Z_{\text{ohms}}}{Z_{\text{base}}}
$$

![One-line diagram with a voltage base on each side of a transformer and one common MVA base](knowledge/img/deep/per-unit-oneline.svg)

## Why it's so useful {#why}

*Level: IV*

- **Transformers drop out.** Use one MVA base everywhere and choose voltage bases on each side in the transformer's ratio. Then an impedance has the same per-unit value seen from either side. No more reflecting ohms through turns ratios.
- **Sizes compare easily.** A small and a large transformer of similar design have similar per-unit impedances, so an odd value stands out.
- **Fault math is simple.** Add per-unit impedances in series, divide 1.0 pu voltage by the total, and you have fault current in pu.

## On test gear and in the field {#field}

*Level: IV*

- **Nameplate %Z** is per-unit times 100, on the transformer's own rating.
- **Study reports** list impedances in pu on a common base; you'll see them when applying settings.
- **Relays and meters** sometimes display per-unit values of voltage, current, or V/Hz.

## Worked examples {#examples}

*Level: IV*

Illustrative numbers.

**Example 1 — bases and a per-unit impedance.** 10 MVA base, 13.8 kV.

$$
I_{\text{base}} = \frac{10{,}000{,}000}{1.732 \times 13{,}800} \approx 418\ \text{A}
$$

$$
Z_{\text{base}} = \frac{13.8^{2}}{10} \approx 19.04\ \Omega
$$

A 2 Ω line is \( 2 / 19.04 \approx 0.105\ \text{pu} \).

**Example 2 — changing base.** A transformer is 5% (0.05 pu) on its own 2.5 MVA rating. On a 10 MVA base (same voltage base):

$$
Z_{\text{new}} = Z_{\text{old}} \times \frac{S_{\text{new}}}{S_{\text{old}}} = 0.05 \times \frac{10}{2.5} = 0.20\ \text{pu}
$$

**Example 3 — a fault.** Source 0.02 pu plus that transformer 0.20 pu, in series: 0.22 pu. A bolted three-phase fault on the 480 V side:

$$
I_{\text{pu}} = \frac{1.0}{0.22} \approx 4.55
$$

$$
I_{\text{base,480}} = \frac{10{,}000{,}000}{1.732 \times 480} \approx 12{,}030\ \text{A}
$$

$$
I_f \approx 54{,}700\ \text{A}
$$

## Common mix-ups {#mix-ups}

*Level: IV*

- **Adding per-unit values on different bases.** Convert to one common base first.
- **Changing voltage base without correcting.** If the voltage base differs from the equipment rating, impedance scales with the square of the voltage ratio too.
- **Per-unit vs percent.** 0.05 pu is 5%.

## Check yourself {#check}

*Level: IV*

1. What's \( Z_{\text{base}} \) for 100 MVA and 138 kV?
2. A generator is 0.15 pu on 50 MVA. What is it on 100 MVA?
3. Why does a transformer "disappear" in a per-unit study?

## Answers {#answers}

*Level: IV*

1. \( 138^{2}/100 = 190.44\ \Omega \).
2. \( 0.15 \times 100/50 = 0.30\ \text{pu} \).
3. With voltage bases chosen in the turns ratio and one MVA base, the per-unit value is the same on both sides, so no ratio conversion is needed.

## Related {#related}

*Level: IV*

- [Percent impedance and fault current](#/study/deep/percent-impedance.md)
- [X/R ratio](#/study/deep/x-over-r.md)
- [Base changes and fault math](#/study/math.md/fault-math)

[← Back to the Level IV concepts hub](#/study/concepts-level-4.md/per-unit)

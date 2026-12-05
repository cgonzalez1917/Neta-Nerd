# Power factor: deep dive {#top}

*Level: II*

[← Level II concepts: Power factor](#/study/concepts-level-2.md/power-factor) · [All Level II concepts](#/study/concepts-level-2.md)

Power factor (PF) tells you how much of the current is doing useful work. It's real power divided by apparent power, a number from 0 to 1.

## The physical picture {#picture}

*Level: II*

Think of the current in a feeder as having two jobs: carrying energy that gets used (the in-phase part), and carrying energy that just goes back and forth to build fields (the 90° part).

PF is the fraction of the volt-amperes that's the first job. At PF 1.0, every amp works. At PF 0.5, you need twice the current for the same work.

![Power triangle for 120 kW and 50 kvar, giving 130 kVA and PF 0.923](knowledge/img/power-triangle/ex2-find-pf.svg)

## Why it's a cosine {#why}

*Level: II*

In the power triangle, P is the side next to the angle and S is the hypotenuse, so:

$$
\text{PF} = \frac{P}{S} = \cos\theta
$$

where \( \theta \) is the angle between voltage and current. (This is the "displacement" PF for clean sine waves. With harmonics, the true PF is lower than the cosine alone suggests.)

**Why lightly loaded motors have poor PF:** the magnetizing current that builds the field is roughly the same whether the motor is loaded or not. At light load the working current is small, so the magnetizing part dominates and PF drops.

## On test gear and in the field {#field}

*Level: II*

- **Power analyzers** show PF and usually whether it's lagging or leading.
- **Utility bills** may include a PF charge or kvar demand charge.
- **Low PF costs current:** hotter cables, more voltage drop, less spare transformer capacity.
- **Oversized motors** running lightly loaded are a classic cause of low plant PF.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — find PF.** A load measures 45 kW and 60 kVA.

$$
\text{PF} = \frac{45}{60} = 0.75
$$

**Example 2 — what better PF buys.** The same 45 kW on a 480 V three-phase feeder at PF 0.75 and at PF 0.95:

$$
S_{0.75} = 60\ \text{kVA} \Rightarrow I = \frac{60{,}000}{1.732 \times 480} \approx 72.2\ \text{A}
$$

$$
S_{0.95} = \frac{45}{0.95} \approx 47.4\ \text{kVA} \Rightarrow I \approx 57.0\ \text{A}
$$

About 21% less current for the same work.

**Example 3 — light load (simplified).** Pretend a motor's magnetizing need stays at 10 kvar at any load.

- At 40 kW: \( \text{PF} = 40 / \sqrt{40^{2} + 10^{2}} \approx 0.97 \).
- At 5 kW: \( \text{PF} = 5 / \sqrt{5^{2} + 10^{2}} \approx 0.45 \).

Real motors aren't this tidy, but the trend is right.

## Common mix-ups {#mix-ups}

*Level: II*

- **Load PF vs insulation PF.** For a load, near 1 is good. For an insulation power-factor test, near 0 is good. Same trig, opposite meaning. See [tan delta](#/study/deep/tan-delta.md).
- **PF without lag/lead.** 0.90 says nothing about direction.
- **PF changes kW.** It doesn't. It changes how much current it takes to deliver the kW.

## Check yourself {#check}

*Level: II*

1. 200 kW at 250 kVA. What's the PF?
2. Why does a lightly loaded induction motor have a poor PF?
3. Same kW, PF goes from 0.70 to 0.90. Does the current go up or down, and by about what fraction?

## Answers {#answers}

*Level: II*

1. 0.80.
2. Its magnetizing (reactive) current stays about the same while its working current shrinks.
3. Down. Current scales with \( 1/\text{PF} \): \( 0.70/0.90 \approx 0.78 \), so about 22% less.

## Related {#related}

*Level: II*

- [Why PF correction works](#/study/deep/pf-correction.md)
- [Lagging vs leading](#/study/deep/lag-lead.md)
- [Power triangle](#/study/power-triangle.md) · [Power on the math page](#/study/math.md/power)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/power-factor)

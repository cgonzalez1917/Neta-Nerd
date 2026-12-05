# Apparent power: deep dive {#top}

*Level: II*

[← Level II concepts: Apparent power](#/study/concepts-level-2.md/apparent-power) · [All Level II concepts](#/study/concepts-level-2.md)

Apparent power, S, measured in volt-amperes (VA) or kVA, is simply volts times amps with no regard for timing. It's the total "size" of the power flow, and it's what heats equipment.

## The physical picture {#picture}

*Level: II*

Real power does work. Reactive power sloshes back and forth. Both need current. The wire, the transformer winding, and the breaker don't know which electrons are doing work and which are just carrying borrowed energy. They heat up from the total current.

So equipment is sized by volts (insulation) and amps (heating), and the product is apparent power.

![Power triangle for 36 kW at 0.80 lagging PF, giving 45 kVA and 27 kvar](knowledge/img/power-triangle/ex1-find-q.svg)

## Why it's the hypotenuse {#why}

*Level: II*

Real and reactive power come from current parts that are 90° apart, so they combine at right angles:

$$
S^{2} = P^{2} + Q^{2}
$$

$$
S = V I \quad \text{(single-phase)}
$$

$$
S = \sqrt{3}\,V_{\text{LL}}\,I_{L} \quad \text{(three-phase, line values)}
$$

## On test gear and in the field {#field}

*Level: II*

- **Transformers, generators, UPS units** are rated in kVA because their limit is heat from current.
- **Clamp-on amps × volts** gives VA, not watts.
- **Load studies** compare measured kVA to transformer nameplate kVA.
- **Adding loads:** add kW to kW and kvar to kvar, then find kVA. kVA from loads with different PFs doesn't add straight.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — overloaded on kVA, not kW.** A 75 kVA transformer feeds a 60 kW load at 0.75 PF.

$$
S = \frac{60}{0.75} = 80\ \text{kVA}
$$

The kW is below 75, but the transformer is over its kVA rating.

**Example 2 — adding two loads.** Load 1: 40 kW at PF 1.0 (0 kvar). Load 2: 30 kW and 40 kvar (50 kVA).

$$
P = 70\ \text{kW}
$$

$$
Q = 40\ \text{kvar}
$$

$$
S = \sqrt{70^{2} + 40^{2}} \approx 80.6\ \text{kVA}
$$

Adding 40 + 50 = 90 kVA would be wrong.

**Example 3 — three-phase.** 208 V, 100 A per line.

$$
S = 1.732 \times 208 \times 100 \approx 36.0\ \text{kVA}
$$

## Common mix-ups {#mix-ups}

*Level: II*

- **kVA = kW.** Only at PF 1.
- **Adding kVA directly** for loads with different power factors.
- **Phase voltage with \( \sqrt{3} \).** Use line-to-line voltage with \( \sqrt{3} \), or phase voltage times 3 without it.

## Check yourself {#check}

*Level: II*

1. 480 V three-phase, 120 A. What is the kVA?
2. Why are transformers rated in kVA instead of kW?
3. A load draws 90 kW and 120 kvar. What is S?

## Answers {#answers}

*Level: II*

1. \( 1.732 \times 480 \times 120 \approx 99.8\ \text{kVA} \).
2. Their limit is heating from current, and the current is set by kVA no matter how much of it is real or reactive.
3. \( \sqrt{90^{2} + 120^{2}} = 150\ \text{kVA} \).

## Related {#related}

*Level: II*

- [Real power](#/study/deep/real-power.md) · [Reactive power](#/study/deep/reactive-power.md) · [Power factor](#/study/deep/power-factor.md)
- [Power triangle](#/study/power-triangle.md) · [Power on the math page](#/study/math.md/power)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/apparent-power)

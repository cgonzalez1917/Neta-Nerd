# Temperature changes resistance: deep dive {#top}

*Level: II*

[← Level II concepts: Temperature changes resistance](#/study/concepts-level-2.md/temp-resistance) · [All Level II concepts](#/study/concepts-level-2.md)

Metal conductors get more resistive as they warm. Insulation does the opposite: it gets *less* resistive. Both facts change how you compare readings.

## The physical picture {#picture}

*Level: II*

**In metal**, electrons flow through a lattice of atoms. Heat makes the atoms vibrate more, so electrons bump into them more often. More bumping, more resistance. For copper and aluminum the rise is close to a straight line over normal temperatures.

**In insulation**, there are almost no free charges to begin with. Heat frees up more of them, and moisture and ions move more easily. More carriers, more leakage current, lower resistance. The drop is steep, not a straight line.

![Copper resistance rises with temperature while insulation resistance falls](knowledge/img/deep/temp-resistance.svg)

## Why correction is needed {#why}

*Level: II*

A winding tested hot will read higher resistance than the same winding tested cold. An insulation test on a warm day will read lower than on a cold day. To compare with factory values or last year's test, you correct everything to one reference temperature.

For copper and aluminum the correction uses a constant for each metal:

$$
R_{2} = R_{1} \times \frac{k + T_{2}}{k + T_{1}}
$$

$$
k \approx 234.5 \text{ (copper)}, \quad k \approx 225 \text{ (aluminum)}
$$

Insulation correction uses tables or curves from the relevant guide; there's no single simple formula.

## On test gear and in the field {#field}

*Level: II*

- **Record the temperature** with every winding-resistance and insulation reading: winding, oil, or ambient as appropriate.
- **Winding resistance** on a transformer that just came off line reads high until it cools.
- **Insulation readings** trend downward on hot days; correct before calling it a decline.
- **Hot-resistance method:** a motor's winding temperature can be estimated from how much its resistance went up.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — copper to a reference temperature.** A copper winding reads 0.300 Ω at 20 °C. What would it be at 75 °C?

$$
R_{75} = 0.300 \times \frac{234.5 + 75}{234.5 + 20}
$$

$$
R_{75} = 0.300 \times \frac{309.5}{254.5} \approx 0.365\ \Omega
$$

**Example 2 — aluminum, warm to cool.** An aluminum winding reads 1.50 Ω at 30 °C. At 20 °C:

$$
R_{20} = 1.50 \times \frac{245}{255} \approx 1.44\ \Omega
$$

**Example 3 — estimating temperature from resistance.** A copper winding is 0.500 Ω cold at 25 °C and 0.600 Ω hot.

$$
T_{\text{hot}} = \frac{0.600}{0.500}(234.5 + 25) - 234.5
$$

$$
T_{\text{hot}} \approx 311.4 - 234.5 \approx 77^\circ\text{C}
$$

## Common mix-ups {#mix-ups}

*Level: II*

- **Same direction for copper and insulation.** Opposite directions.
- **Using the copper constant for aluminum.** Different metals, different constants.
- **Comparing uncorrected readings** from different days.

## Check yourself {#check}

*Level: II*

1. A copper winding warms up. Does its resistance rise or fall?
2. An insulation reading is lower this year, but it was tested 20 °C warmer. What do you do before comparing?
3. Copper reads 0.200 Ω at 20 °C. About what at 40 °C?

## Answers {#answers}

*Level: II*

1. Rise.
2. Correct both readings to the same reference temperature first.
3. \( 0.200 \times (274.5/254.5) \approx 0.216\ \Omega \).

## Related {#related}

*Level: II*

- [Copper temperature correction on the math page](#/study/math.md/copper)
- [IR temperature correction](#/study/insulation.md/temp-correction)
- [Insulation is a capacitor](#/study/deep/dielectric.md)
- [Heat goes with current squared](#/study/deep/i2r-heating.md)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/temp-resistance)

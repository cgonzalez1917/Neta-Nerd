# Heat goes with current squared: deep dive {#top}

*Level: II*

[← Level II concepts: Heat goes with current squared](#/study/concepts-level-2.md/i2r-heating) · [All Level II concepts](#/study/concepts-level-2.md)

The heat made in a conductor or joint is current squared times resistance. That square is why a slightly bad connection can become very hot when the load comes up.

## The physical picture {#picture}

*Level: II*

Every electron passing through a resistance loses some energy by bumping into atoms. Double the current and two things double: the number of electrons per second, and the voltage drop each one falls through (because \( V = IR \)). Two doubles make four times the heat.

$$
P = I^{2} R
$$

![Bar chart: one, two and three times the current give one, four and nine times the heat](knowledge/img/deep/i2r-bars.svg)

## Why it matters {#why}

*Level: II*

- A joint's resistance might rise a little from corrosion or loss of pressure. At light load the extra heat is small. At full load it can be many times bigger.
- Hotter metal has higher resistance, so a hot joint makes somewhat more heat. If the joint also oxidizes or loosens as it heats, the heating can outrun the cooling and feed on itself until it fails.
- Protective devices model this: a breaker's long-time element and a fuse respond to heating, which builds with current squared times time.

## On test gear and in the field {#field}

*Level: II*

- **Thermography** wants circuits loaded. A joint scanned at light load can look harmless and be hot at full load.
- **Comparing temperatures across phases** works best when the phases carry similar current.
- **DLRO readings** catch the high resistance before it makes heat.
- **Losses in feeders and transformers** rise with load squared. That's also why poor power factor (more current) costs energy.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — a joint at two loads.** A bolted joint has 100 µΩ.

$$
\text{at } 1000\ \text{A: } P = 1000^{2} \times 100 \times 10^{-6} = 100\ \text{W}
$$

$$
\text{at } 2000\ \text{A: } P = 400\ \text{W}
$$

**Example 2 — scan at partial load.** A joint was scanned at 40% of full load. At full load the current is 2.5 times higher, so heat is \( 2.5^{2} = 6.25 \) times higher. The temperature rise won't scale exactly with heat (cooling and resistance change with temperature), but it will be much more than what you saw.

**Example 3 — feeder losses.** A three-phase feeder has 0.05 Ω per conductor and carries 200 A.

$$
P = 3 \times 200^{2} \times 0.05 = 6000\ \text{W}
$$

## Common mix-ups {#mix-ups}

*Level: II*

- **Heat rises in a straight line with load.** It rises with the square.
- **Temperature rise is exactly proportional to heat.** Roughly, but not exactly; cooling and resistance change too.
- **A joint that's only warm is fine.** Check the load it was carrying.

## Check yourself {#check}

*Level: II*

1. Current through a joint goes up by 1.5 times. How much more heat?
2. Why does thermography want equipment loaded?
3. A joint's resistance doubles but current stays the same. How much more heat?

## Answers {#answers}

*Level: II*

1. \( 1.5^{2} = 2.25 \) times.
2. Heat grows with current squared, so a defect makes much more heat at high load and is easier to find.
3. Twice the heat (P is proportional to R at the same current).

## Related {#related}

*Level: II*

- [Voltage, current, and resistance](#/study/deep/vir.md)
- [Temperature changes resistance](#/study/deep/temp-resistance.md)
- [Emissivity](#/study/deep/emissivity.md)
- [AC circuit behavior on the math page](#/study/math.md/ac-behavior)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/i2r-heating)

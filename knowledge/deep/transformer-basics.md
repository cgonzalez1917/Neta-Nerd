# How a transformer works: deep dive {#top}

*Level: II*

[← Level II concepts: How a transformer works](#/study/concepts-level-2.md/transformer-basics) · [All Level II concepts](#/study/concepts-level-2.md)

A transformer moves energy from one coil to another through a shared magnetic field, changing voltage and current in the process. No moving parts, no electrical connection between the windings.

## The physical picture {#picture}

*Level: II*

Two coils are wound on the same iron core. AC in the primary makes a magnetic flux in the core that keeps reversing. The iron guides almost all of that flux through the secondary coil too.

A changing flux through a coil induces a voltage in every turn. Since both coils share the same flux, **every turn on both sides gets the same voltage**. More turns, more total voltage.

![Transformer: primary and secondary windings on one iron core sharing the same changing flux](knowledge/img/deep/transformer-core.svg)

## Why the ratios work {#why}

*Level: II*

Volts per turn are equal on both sides, so voltage divides by the turns ratio. Power in is nearly equal to power out (transformers are very efficient), so if voltage goes down, current goes up by the same ratio:

$$
\frac{V_P}{V_S} = \frac{N_P}{N_S} = \frac{I_S}{I_P}
$$

When you load the secondary, its current makes its own flux that opposes the core flux. The primary immediately draws more current to restore it. That's how the primary "knows" the load is there.

**Why only AC:** induction needs *changing* flux. Steady DC makes a steady flux, so nothing is induced in the secondary, and the primary is just a low-resistance coil that would draw a huge current.

## On test gear and in the field {#field}

*Level: II*

- **TTR (turns-ratio) test:** applies a low voltage to one winding and measures the other. It checks the ratio, finds shorted turns, and confirms the tap position.
- **Polarity marks (H1, X1):** ends that rise positive at the same instant. Getting polarity right matters for paralleling, CTs, and relays.
- **Winding resistance (DC):** checks connections and tap changer contacts; it doesn't measure the ratio.
- **Excitation test:** checks the core and the magnetizing current. See [excitation](#/study/deep/excitation.md).

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — current on each side.** A 4160 V to 480 V transformer supplies 100 A on the secondary.

$$
\text{ratio} = \frac{4160}{480} \approx 8.67
$$

$$
I_P = \frac{100}{8.67} \approx 11.5\ \text{A}
$$

**Example 2 — a TTR reading.** Nameplate ratio 13,800 / 480 = 28.75. The test reads 28.70. The percent difference is

$$
\frac{28.70 - 28.75}{28.75} \times 100 \approx -0.17
$$

Compare that to the acceptance criteria in your standard and job spec; this page doesn't set limits.

**Example 3 — polarity check.** A 2400 V to 240 V (10:1) single-phase unit has H1 jumpered to the adjacent X terminal. Apply 240 V across the high side and read from H2 to the other X terminal.

- If the windings oppose (subtractive): \( 240 - 24 = 216\ \text{V} \).
- If they add (additive): \( 240 + 24 = 264\ \text{V} \).

![AC polarity test on a 10 to 1 transformer: H1 jumpered to X1 reads 216 V (subtractive); H1 jumpered to X2 reads 264 V (additive)](knowledge/img/xfmr/ac-polarity-test.svg "AC polarity test with 240 V on the HV winding. Reads 216 V if subtractive, 264 V if additive.")

## Common mix-ups {#mix-ups}

*Level: II*

- **A step-down transformer "makes" current.** It trades voltage for current; power stays about the same.
- **Ratio from current and voltage the same way.** Voltage goes with turns; current goes inversely.
- **Transformers on DC.** They don't transform DC, and DC on a winding can saturate the core.

## Check yourself {#check}

*Level: II*

1. A 10:1 transformer has 2400 V on the primary. What's the secondary voltage?
2. In question 1, the secondary carries 50 A. What does the primary carry?
3. Why doesn't a transformer work on DC?

## Answers {#answers}

*Level: II*

1. 240 V.
2. 5 A.
3. Only a changing flux induces voltage. DC makes a steady flux, so nothing is induced in the secondary.

## Related {#related}

*Level: II*

- [Excitation current and volts per hertz](#/study/deep/excitation.md)
- [How a CT works](#/study/deep/ct-basics.md)
- [Line vs phase](#/study/deep/line-vs-phase.md)
- [Delta-wye banks, clock numbers, and the 30° shift](#/study/deep/delta-wye-shift.md)
- [Turns-ratio percent on the math page](#/study/math.md/ttr-pct)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/transformer-basics)

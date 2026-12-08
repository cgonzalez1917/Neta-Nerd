# Line vs phase: wye and delta: deep dive {#top}

*Level: II*

[← Level II concepts: Line vs phase: wye and delta](#/study/concepts-level-2.md/line-vs-phase) · [All Level II concepts](#/study/concepts-level-2.md)

"Line" quantities are what you measure on the wires. "Phase" quantities are what each winding or load element actually sees. In wye and delta they differ by \( \sqrt{3} \) in different places.

## The physical picture {#picture}

*Level: II*

**Wye (star):** three elements each run from a line to a shared center point, the neutral. Each element sees line-to-neutral voltage. The current in each line goes straight through one element.

**Delta:** three elements connected end to end in a triangle. Each element sits between two lines, so it sees the full line-to-line voltage. Each line current splits between two elements.

![Wye and delta connections showing where line and phase quantities differ by root three](knowledge/img/concepts/wye-delta.svg)

## Why \( \sqrt{3} \) {#why}

*Level: II*

Line-to-line voltage is the *difference* between two line-to-neutral voltages. Those two are equal in size but 120° apart. Subtracting two equal arrows 120° apart gives an arrow \( \sqrt{3} \) times as long, shifted 30°.

![Line-to-line voltage is the difference of two phase voltages 120 degrees apart, which is root three times longer](knowledge/img/deep/sqrt3-phasor.svg)

Same geometry for delta currents: each line current is the difference of two element currents 120° apart.

$$
\text{Wye: } V_{\text{LL}} = \sqrt{3}\,V_{\text{LN}},\quad I_{L} = I_{\text{ph}}
$$

$$
\text{Delta: } V_{\text{LL}} = V_{\text{ph}},\quad I_{L} = \sqrt{3}\,I_{\text{ph}}
$$

Total power is the same either way you count it:

$$
S = 3\,V_{\text{ph}}\,I_{\text{ph}} = \sqrt{3}\,V_{\text{LL}}\,I_{L}
$$

## On test gear and in the field {#field}

*Level: II*

- **480Y/277 V and 208Y/120 V** are wye systems: lighting on line-to-neutral, motors on line-to-line.
- **Delta-wye transformers** shift the phase by 30° between primary and secondary. It matters for paralleling and differential relays. See [delta-wye banks, clock numbers, and the 30° shift](#/study/deep/delta-wye-shift.md).

![Dyn1: HV phasors H1, H2, H3 at 12, 4, 8 o'clock and LV phasors X1, X2, X3 at 1, 5, 9 o'clock, so the LV lags by 30 degrees](knowledge/img/xfmr/dyn1-phasors.svg "Dyn1: X1 sits at 1 o'clock, 30° clockwise of H1. The LV lags the HV by 30°.")

- **TTR tests** on delta-wye units compare the right winding pairs, and the ratio reflects the \( \sqrt{3} \) relationship between the connections.
- **Wye-delta starters** start a motor in wye (each winding sees \( 1/\sqrt{3} \) of the voltage) and switch to delta to run.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — wye voltages.** A 208 V wye system:

$$
V_{\text{LN}} = \frac{208}{1.732} \approx 120.1\ \text{V}
$$

**Example 2 — delta currents.** Each element of a delta load carries 10 A. Each line carries \( 1.732 \times 10 \approx 17.3\ \text{A} \).

**Example 3 — same resistors, two connections.** Three 20 Ω resistors on a 480 V supply.

Wye: each sees \( 480/1.732 \approx 277\ \text{V} \), draws 13.9 A, and makes \( 277^{2}/20 \approx 3.84\ \text{kW} \). Total about 11.5 kW.

Delta: each sees 480 V, draws 24 A, and makes \( 480^{2}/20 = 11.52\ \text{kW} \). Total about 34.6 kW.

Delta gives three times the power: \( \sqrt{3} \) more voltage per element, squared.

## Common mix-ups {#mix-ups}

*Level: II*

- **\( \sqrt{3} \) on the wrong quantity.** In wye it's on voltage; in delta it's on current.
- **Using line voltage with a factor of 3.** Either \( 3\,V_{\text{ph}}I_{\text{ph}} \) or \( \sqrt{3}\,V_{\text{LL}}I_{L} \), not a mix.
- **Forgetting the 30° shift** across a delta-wye bank.

## Check yourself {#check}

*Level: II*

1. A wye system has 277 V line-to-neutral. What's the line-to-line voltage?
2. A delta motor draws 30 A per line. What's the current in each winding?
3. Why is the factor exactly \( \sqrt{3} \)?

## Answers {#answers}

*Level: II*

1. \( 1.732 \times 277 \approx 480\ \text{V} \).
2. \( 30 / 1.732 \approx 17.3\ \text{A} \).
3. It's the length of the difference between two equal phasors 120° apart: \( 2\cos 30^\circ = \sqrt{3} \).

## Related {#related}

*Level: II*

- [Three-phase basics](#/study/deep/three-phase.md)
- [How a transformer works](#/study/deep/transformer-basics.md)
- [Delta-wye banks, clock numbers, and the 30° shift](#/study/deep/delta-wye-shift.md)
- [Three-phase relationships on the math page](#/study/math.md/three-phase)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/line-vs-phase)

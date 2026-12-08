# Delta-wye banks, clock numbers, and the 30° shift: deep dive {#top}

*Level: II*

[← Level II concepts: Delta-wye banks and the 30° shift](#/study/concepts-level-2.md/delta-wye-shift) · [All Level II concepts](#/study/concepts-level-2.md)

A three-phase transformer can have its windings in delta or in wye on each side. That choice sets whether a neutral exists, how line and winding voltages relate, and the angle between the high-voltage (HV) and low-voltage (LV) sides. The short name for the result is the **vector group**, such as Dyn1.

## The windings {#windings}

*Level: II*

![A delta winding with line terminals H1, H2, H3 beside a wye winding with terminals X1, X2, X3 and neutral X0](knowledge/img/xfmr/delta-wye-windings.svg "Delta: windings end to end, no neutral point. Wye: windings meet at a neutral point, brought out as X0.")

HV terminals are H1, H2, H3. LV terminals are X1, X2, X3, and X0 is the LV neutral when it is brought out. In the group name, a capital letter is the HV winding and a small letter is the LV winding. D or d is delta, Y or y is wye, and an added n means the neutral is brought out. So **Dyn1** is a delta HV, a wye LV with its neutral out, and clock number 1.

## Why the shift happens {#why}

*Level: II*

Each wye leg sits between a line and the neutral, so it carries line-to-neutral voltage. Each delta winding sits between two lines, so it carries line-to-line voltage. Those two voltages differ in size by \( \sqrt{3} \) and in angle by 30° (the same geometry as on the [line vs phase page](#/study/deep/line-vs-phase.md)).

$$
V_{\text{LL}} = \sqrt{3}\,V_{\text{LN}}, \quad \text{and the two are } 30^\circ \text{ apart}
$$

When a LV wye leg shares a core leg with an HV delta winding, the LV phase voltage is in step with an HV *line-to-line* voltage. Next to the HV line-to-neutral reference, that is a 30° turn. Which way it turns depends on which pair of HV lines the leg is tied across, which is set by how the delta is closed.

## Reading the clock number {#clock}

*Level: II*

![A clock face with HV H1 at 12 o'clock, a solid LV phasor at 1 o'clock and a dashed LV phasor at 11 o'clock](knowledge/img/xfmr/clock-numbers.svg "The clock number is the LV hour with HV H1 fixed at 12. Each hour is 30°, and clockwise means the LV is behind (lags).")

Put the HV phasor at 12 o'clock. The LV phasor lands on the hour in the group name. Phasors turn counterclockwise, so a phasor clockwise of another is *behind* it. That makes the rule:

- **Hour × 30° = how far the LV is behind the HV.**
- Clock 1 is 30° behind: the LV **lags**.
- Clock 11 is 330° behind, which is the same as 30° ahead: the LV **leads**.
- Clock 12 (or 0) is in phase, as in Dd0 and Yy0.

## Dyn1 and Dyn11 side by side {#dyn1-dyn11}

*Level: II*

![Dyn1: HV phasors H1, H2, H3 at 12, 4, 8 o'clock and LV phasors X1, X2, X3 at 1, 5, 9 o'clock, so the LV lags by 30 degrees](knowledge/img/xfmr/dyn1-phasors.svg "Dyn1: X1 sits at 1 o'clock, 30° clockwise of H1. The LV lags the HV by 30°.")

![Dyn11: HV phasors H1, H2, H3 at 12, 4, 8 o'clock and LV phasors X1, X2, X3 at 11, 3, 7 o'clock, so the LV leads by 30 degrees](knowledge/img/xfmr/dyn11-phasors.svg "Dyn11: X1 sits at 11 o'clock, 30° counterclockwise of H1. The LV leads the HV by 30°.")

The two units can have the same windings and the same ratio. They differ only in how the delta is closed, so the LV set is turned the other way. For any delta-wye (or wye-delta) bank, ANSI practice puts the LV **lagging** the HV by 30° (IEEE C57.12.00-2021 §5.7.2). In clock terms that is the Dyn1 and Yd1 picture, and this site's nameplate notes use it. Other regions and older banks can differ, so read the plate.

The H phasors are drawn as line-to-neutral equivalents. A delta has no neutral, so they are a reference picture, not a measurement you can take.

## On test gear and in the field {#field}

*Level: II*

- **Nameplate.** The phasor diagram and the vector group on the plate are the picture above. Match them to the drawings before testing. See [reading a nameplate](#/study/transformers.md/nameplate).
- **TTR leads.** A three-phase TTR works one winding pair at a time, and the HV lead pair that goes with X1–X0 depends on the group (IEEE C57.12.90-2021 §7). Use your set's connection chart for the group on the plate. A wrong pairing is a common cause of a ratio that looks bad.

![Two panels showing which delta winding pairs with X1 to X0: H1 to H3 for Dyn1 and H1 to H2 for Dyn11](knowledge/img/xfmr/ttr-winding-pairs.svg "TTR winding pairs. Dyn1: H1–H3/X1–X0, H2–H1/X2–X0, H3–H2/X3–X0. Dyn11: H1–H2/X1–X0, H2–H3/X2–X0, H3–H1/X3–X0. reading = V_LL(H) / V_LN(X), e.g. 480/120.09 = 3.997. Check the set's chart.")

- **Paralleling and phasing.** Banks with different shifts cannot be tied. The shots between like-named phases show the angle. See [paralleling and phasing](#/study/apparatus.md/paralleling).
- **Differential relays.** The relay or its CT connection has to remove the 30° (IEEE C37.91-2021 Annex D). See [differential protection](#/study/deep/differential.md).

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — clock to angle.** A Yd1 unit has clock number 1, so the LV is \( 1 \times 30^\circ = 30^\circ \) behind the HV. A Dyn11 unit has clock number 11, so it is \( 11 \times 30^\circ = 330^\circ \) behind, which is 30° ahead.

**Example 2 — Dyn1 against Dyn11.** Their LV phasors sit at 1 o'clock and 11 o'clock, so \( \theta = 60^\circ \) apart. With an LV of 480 V, the line-to-neutral value is \( 480/1.732 \approx 277\ \text{V} \). The voltage across like-named phases is

$$
\Delta V = 2\,V_{\text{LN}} \sin\frac{\theta}{2} = 2 \times 277 \times \sin 30^\circ \approx 277\ \text{V}
$$

That is a line-to-ground-sized reading, not zero, so the buses must not be tied.

**Example 3 — Dyn1 against Dd0.** Dd0 is in phase with its HV, so the two LV sides are \( \theta = 30^\circ \) apart.

$$
\Delta V = 2 \times 277 \times \sin 15^\circ \approx 143\ \text{V}
$$

About half of line-to-ground. Again, not a pair you can parallel.

## Common mix-ups {#mix-ups}

*Level: II*

- **Reading the clock the wrong way.** Clockwise is lag. Clock 1 lags, clock 11 leads.
- **Treating Dyn1 and Dyn11 as interchangeable.** Same windings, same ratio, but 60° apart.
- **Looking for a neutral on the delta side.** There isn't one. The H1 phasor is a reference.
- **Trusting phase letters.** Compare like-named terminals by measurement, not by the letters painted on the bus.

## Check yourself {#check}

*Level: II*

1. Does a Dyn11 unit's LV lead or lag its HV, and by how much?
2. How many degrees apart are the LV sides of a Dyn1 and a Dyn11?
3. Why can't a Dyn1 be paralleled with a Dd0?

## Answers {#answers}

*Level: II*

1. It leads, by 30° (clock 11 is 30° counterclockwise of 12).
2. 60° (1 o'clock against 11 o'clock).
3. Their LV voltages are 30° apart, so closing the tie would put the 143 V (in the 480 V example) difference across it.

## Related {#related}

*Level: II*

- [Line vs phase: wye and delta](#/study/deep/line-vs-phase.md)
- [How a transformer works](#/study/deep/transformer-basics.md)
- [Differential protection](#/study/deep/differential.md)
- [Paralleling and phasing](#/study/apparatus.md/paralleling)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/delta-wye-shift)

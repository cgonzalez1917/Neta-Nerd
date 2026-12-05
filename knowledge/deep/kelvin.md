# Why four-wire (Kelvin) readings work: deep dive {#top}

*Level: II*

[← Level II concepts: Why four-wire (Kelvin) readings work](#/study/concepts-level-2.md/kelvin) · [All Level II concepts](#/study/concepts-level-2.md)

A four-wire measurement uses one pair of leads to push current and a separate pair to sense voltage right on the object. It's how you measure micro-ohms without measuring your own test leads.

## The physical picture {#picture}

*Level: II*

Every lead and clip has some resistance. In a two-wire measurement the same leads carry the test current *and* sense the voltage, so the meter sees the voltage drop across the leads and clips too.

In a four-wire measurement:

- **Current leads (C1, C2)** carry the test current through the object.
- **Potential leads (P1, P2)** connect to a high-impedance voltmeter and clip on *inside* the current clips, right where you want to measure.

![Four-wire measurement: current leads outside, potential leads inside on the test object](knowledge/img/deep/kelvin.svg)

## Why the lead resistance drops out {#why}

*Level: II*

The voltmeter's input impedance is very high, so almost no current flows in the potential leads. With almost no current, their resistance drops almost no voltage (\( V = IR \) with I near zero). The meter reads only the voltage between the two potential clip points.

The current leads' resistance doesn't matter either: the test set regulates the current, and the current is the same everywhere in the series loop.

## On test gear and in the field {#field}

*Level: II*

- **DLRO / micro-ohmmeters,** **winding-resistance sets,** and **breaker contact-resistance tests** all use four-wire connections.
- **Clip placement:** the potential clips define exactly what you measured. Put them on the two sides of the joint or contact you care about.
- **Clean contact surfaces** for the current clips so the test set can push its current.
- **Ground resistance testers** use the same idea with separate current and potential probes.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — two-wire is useless at micro-ohms.** The leads and clips total 0.1 Ω. The joint is 50 µΩ. A two-wire reading shows about

$$
0.1 + 0.00005 = 0.10005\ \Omega
$$

That's 2000 times the real value: you mostly measured your leads.

**Example 2 — why the potential leads carry almost nothing.** 100 A through the 50 µΩ joint makes 5 mV. With a 10 MΩ voltmeter input:

$$
I_{\text{potential}} = \frac{0.005}{10 \times 10^{6}} = 5 \times 10^{-10}\ \text{A}
$$

Half a nanoamp. Its drop across the potential leads is nothing.

**Example 3 — clips in the wrong place.** The potential clips are put outside the current clips, picking up two clip contacts of about 20 µΩ each. The reading becomes about \( 50 + 40 = 90\ \mu\Omega \), nearly double the joint's real value.

## Common mix-ups {#mix-ups}

*Level: II*

- **Potential clips outside the current clips.** They belong inside, on the part under test.
- **Swapping C and P leads.** The current won't be where you think, or the reading will include the clips.
- **Long leads make four-wire readings wrong.** Not much; that's the point of four-wire. They mainly limit how much current the set can push.

## Check yourself {#check}

*Level: II*

1. Why does the resistance of the potential leads not affect the reading?
2. Where should the potential clips go relative to the current clips?
3. Why can't you use a two-wire ohmmeter for a breaker contact?

## Answers {#answers}

*Level: II*

1. Almost no current flows in them, so they drop almost no voltage.
2. Inside, on the object being measured.
3. The contact is micro-ohms; the meter's own leads are far larger and would swamp the reading.

## Related {#related}

*Level: II*

- [Voltage, current, and resistance](#/study/deep/vir.md)
- [Heat goes with current squared](#/study/deep/i2r-heating.md)
- [Contact and winding resistance](#/study/resistance.md)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/kelvin)

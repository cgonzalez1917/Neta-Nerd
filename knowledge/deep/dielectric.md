# Insulation is a capacitor: the three test currents: deep dive {#top}

*Level: II*

[← Level II concepts: Insulation is a capacitor: the three test currents](#/study/concepts-level-2.md/dielectric) · [All Level II concepts](#/study/concepts-level-2.md)

Every piece of insulation between a conductor and ground is a capacitor. When you put a DC test voltage across it, three different currents flow, and the way they change over time tells you about the insulation.

## The physical picture {#picture}

*Level: II*

The conductor and ground are the plates; the insulation is the dielectric. Apply DC and three things happen inside:

1. **Capacitive charging current.** Charge rushes onto the "plates." It's big for an instant and dies away quickly.
2. **Absorption (polarization) current.** Molecules and trapped charges in the insulation slowly rotate and shift to line up with the field. This takes time, so this current fades over minutes.
3. **Leakage (conduction) current.** A small steady current flows through the bulk of the insulation and across its surfaces. Moisture and dirt make it bigger.

![Insulation test currents over time: charging current dies first, absorption fades, leakage stays steady](knowledge/img/concepts/insulation-currents.svg)

A useful model is three branches in parallel:

![Insulation modeled as a capacitance, a slow resistor-capacitor branch, and a leakage resistance in parallel](knowledge/img/deep/insulation-model.svg)

## Why the reading climbs with time {#why}

*Level: II*

The tester shows voltage divided by **total** current. As charging and absorption die away, total current falls, so the megohm reading rises.

- **Good, dry insulation:** leakage is tiny, so absorption is a big share of the current. As it fades, the reading climbs a lot.
- **Wet or contaminated insulation:** leakage dominates and stays steady, so the reading stays flat.

That's the whole idea behind comparing a later reading to an earlier one (PI and DAR). This page doesn't give limits; see [insulation](#/study/insulation.md/pi-dar) for how the ratios are used.

**Why discharge matters:** the capacitance holds charge after the test. The absorbed charge also creeps back out slowly, so a "discharged" winding can recover a dangerous voltage if it's ungrounded too soon.

## On test gear and in the field {#field}

*Level: II*

- **Megger readings rise during the test** on good insulation. That's not drift.
- **Guard terminal:** routes surface leakage around the meter so it reads only bulk insulation.
- **Temperature:** insulation resistance drops as temperature rises, so readings must be corrected before comparing.
- **Ground after the test,** and keep it grounded for a while, especially large windings and long cables.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — good insulation.** 5000 V applied. At 1 minute the current is 3.2 µA; at 10 minutes, 1.4 µA.

$$
R_{1} = \frac{5000}{3.2 \times 10^{-6}} \approx 1560\ \text{M}\Omega
$$

$$
R_{10} = \frac{5000}{1.4 \times 10^{-6}} \approx 3570\ \text{M}\Omega
$$

$$
\frac{R_{10}}{R_{1}} \approx 2.3
$$

The reading climbed as absorption faded. (Illustrative numbers only; not a pass or fail value.)

**Example 2 — wet insulation.** At 1 minute, 50 µA (100 MΩ). At 10 minutes, 48 µA (about 104 MΩ). Ratio about 1.04: flat, because steady leakage swamps everything.

**Example 3 — stored energy.** A cable with 0.5 µF of capacitance tested at 5 kV stores

$$
\tfrac{1}{2} \times 0.5 \times 10^{-6} \times 5000^{2} = 6.25\ \text{J}
$$

Enough for a painful, dangerous shock.

## Common mix-ups {#mix-ups}

*Level: II*

- **A climbing reading is unstable.** It's the healthy sign.
- **High megohms at 15 seconds means good.** A quick reading is mostly charging current; time-based comparison tells more.
- **Disconnected means discharged.** Ground it.

## Check yourself {#check}

*Level: II*

1. Which current is gone first: charging, absorption, or leakage?
2. Why does wet insulation give a flat reading over time?
3. Why can a winding show voltage again after you remove the discharge ground?

## Answers {#answers}

*Level: II*

1. Charging current.
2. Steady leakage current is the biggest part of the total, so the total barely changes as absorption fades.
3. Absorbed charge slowly comes back out of the insulation (dielectric absorption) and builds voltage on the ungrounded winding.

## Related {#related}

*Level: II*

- [Capacitive reactance](#/study/deep/capacitive-reactance.md)
- [Temperature changes resistance](#/study/deep/temp-resistance.md)
- [Insulation power factor and tan delta](#/study/deep/tan-delta.md)
- [What the megger is measuring](#/study/insulation.md/current-components)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/dielectric)

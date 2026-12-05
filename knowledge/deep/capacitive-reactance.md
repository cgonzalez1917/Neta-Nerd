# Capacitive reactance: deep dive {#top}

*Level: II*

[← Level II concepts: Capacitive reactance](#/study/concepts-level-2.md/capacitive-reactance) · [All Level II concepts](#/study/concepts-level-2.md)

What is capacitive? Two conductors separated by insulation, storing energy in the electric field between them. A capacitor lets AC through by charging and discharging, and the opposition it offers is capacitive reactance, \( X_C \).

## The physical picture {#picture}

*Level: II*

A capacitor is two plates with insulation (the dielectric) between them. Connect a voltage and electrons pile onto one plate and leave the other. No charge crosses the insulation, but charge flows in the wires on both sides while the plates fill up.

The separated charge sets up an electric field across the dielectric. That field holds energy, the way a stretched spring does.

![A charged capacitor with an electric field between its plates](knowledge/img/deep/capacitor-field.svg)

$$
\text{stored energy} = \tfrac{1}{2} C V^{2}
$$

Once the plates are charged to the source voltage, current stops. Current only flows while the voltage across the capacitor is **changing**.

## Why it makes current lead {#why}

*Level: II*

On AC the voltage keeps changing, so the capacitor keeps charging and discharging and current keeps flowing in the wires.

The current is biggest when the voltage is changing fastest, which is as the voltage sine crosses zero. When the voltage reaches its peak it is momentarily not changing, so the current is zero right then. That puts the current peak a quarter cycle (90°) **ahead** of the voltage peak. Current leads.

Faster change means more charge moved per second, so more current for the same voltage. Reactance goes *down* as frequency or capacitance goes up:

$$
X_C = \frac{1}{2\pi f C}
$$

![Inductive reactance rises with frequency, capacitive reactance falls, and they are equal at resonance](knowledge/img/concepts/reactance-vs-frequency.svg)

## On test gear and in the field {#field}

*Level: II*

- **Every insulation system is a capacitor.** Cable insulation between conductor and shield, bushing insulation, winding-to-ground insulation.
- **Insulation tests charge that capacitance.** That's the big first rush of current on a megger, and why a long cable takes a while to "come up."
- **Discharge after testing.** The insulation holds energy after the test set stops. Ground it before touching, and give it time.
- **AC withstand on a cable** needs a source that can supply the charging current. A VLF set uses a very low frequency so \( X_C \) is huge and the charging current is small.
- **Power-factor capacitors** supply leading current that cancels the lagging current of motors.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — current into a capacitor.** 50 µF on 240 V, 60 Hz.

$$
X_C = \frac{1}{2\pi \times 60 \times 50 \times 10^{-6}} \approx 53.1\ \Omega
$$

$$
I = \frac{240}{53.1} \approx 4.52\ \text{A}
$$

**Example 2 — double the frequency.** At 120 Hz the same capacitor has \( X_C \approx 26.5\ \Omega \), half as much, and draws twice the current.

**Example 3 — charging current of a cable.** A cable section has 1 µF of capacitance to its shield, energized at 7200 V to ground, 60 Hz.

$$
X_C = \frac{1}{377 \times 1 \times 10^{-6}} \approx 2653\ \Omega
$$

$$
I = \frac{7200}{2653} \approx 2.7\ \text{A}
$$

That current flows with no load connected at all. At 0.1 Hz the same cable's reactance is 600 times higher, so a VLF set needs far less current.

**Example 4 — why you discharge.** A 10 µF capacitance charged to 5000 V stores

$$
\tfrac{1}{2} \times 10 \times 10^{-6} \times 5000^{2} = 125\ \text{J}
$$

That's plenty to hurt someone.

## Common mix-ups {#mix-ups}

*Level: II*

- **Bigger C, bigger reactance.** Backwards. Bigger capacitance means *less* reactance.
- **Current flows "through" the insulation.** Charging current flows in the wires; the dielectric itself only carries a tiny leakage current.
- **A disconnected capacitor is safe.** It can stay charged. Discharge and ground it.

## Check yourself {#check}

*Level: II*

1. What happens to \( X_C \) if you double the capacitance?
2. Why is a capacitor's current zero at the instant voltage peaks?
3. Why does a VLF set need much less current than a 60 Hz set to test the same cable?

## Answers {#answers}

*Level: II*

1. It halves.
2. At the peak the voltage is momentarily not changing, and capacitor current depends on how fast the voltage changes.
3. \( X_C \) rises as frequency falls. At a very low frequency the cable's reactance is very high, so the charging current is small.

## Related {#related}

*Level: II*

- [Inductive reactance](#/study/deep/inductive-reactance.md): the mirror image
- [Insulation is a capacitor](#/study/deep/dielectric.md)
- [Resonance](#/study/deep/resonance.md)
- [Reactance on the math page](#/study/math.md/xl)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/capacitive-reactance)

# Voltage, current, and resistance: deep dive {#top}

*Level: II*

[← Level II concepts: Voltage, current, and resistance](#/study/concepts-level-2.md/vir) · [All Level II concepts](#/study/concepts-level-2.md)

Everything else on these pages sits on top of three ideas: push, flow, and opposition. This page builds a clear picture of each one and shows how your test sets use them.

## The physical picture {#picture}

*Level: II*

A metal conductor is full of loose electrons. With nothing pushing them, they drift around at random and no net charge moves.

**Voltage** is a difference in electrical "pressure" between two points. It's energy per unit of charge: one volt means each coulomb of charge gains or loses one joule moving between those points. Put a voltage across a conductor and the loose electrons get a steady nudge in one direction.

**Current** is the rate that charge actually moves past a point. One ampere is one coulomb per second. The electrons themselves crawl along slowly; what travels fast is the push, passed from electron to electron.

**Resistance** is how much the material gets in the way. Electrons bump into the vibrating atoms of the metal, and each bump turns some of their energy into heat. More bumping means more resistance.

![Simple circuit: a source V pushes current I through a resistor R](knowledge/img/deep/ohms-circuit.svg)

## Why Ohm's law works {#why}

*Level: II*

For most metals at a steady temperature, double the push and you double the flow. That straight-line relationship is Ohm's law:

$$
V = I R
$$

$$
I = \frac{V}{R}
$$

$$
R = \frac{V}{I}
$$

It's a property of the material, not a law of nature for everything. Arcs, semiconductors, and hot filaments don't follow a straight line. But wires, windings, bus, and joints do, closely enough for field work.

Two related rules hold everywhere:

- **Current law:** whatever current flows into a junction flows out. Charge doesn't pile up in a wire.
- **Voltage law:** walking around any closed loop, the rises and drops add to zero. Energy isn't created by going in a circle.

## On test gear and in the field {#field}

*Level: II*

Most resistance-type test sets are Ohm's law boxes. They differ only in which side they hold fixed.

- **DLRO / micro-ohmmeter:** pushes a known, large current and reads the tiny voltage drop. Big current makes a small resistance produce a readable voltage.
- **Insulation tester (megger):** applies a known, high voltage and reads the tiny current that leaks through. High voltage makes a huge resistance pass a readable current.
- **Winding-resistance set:** pushes DC through a winding and reads the drop once the current settles.
- **Clamp meter:** reads current by its magnetic field, without breaking the circuit.

In all of these, a voltmeter goes *across* two points and an ammeter goes *in series* with the flow.

## Worked examples {#examples}

*Level: II*

These numbers are made up for illustration.

**Example 1 — simple heater.** A 40 Ω heater element sits on 120 V.

$$
I = \frac{V}{R} = \frac{120\ \text{V}}{40\ \Omega} = 3\ \text{A}
$$

**Example 2 — what a DLRO is doing.** The set pushes 100 A through a bus joint and reads 5 mV across it.

$$
R = \frac{V}{I} = \frac{0.005\ \text{V}}{100\ \text{A}} = 0.00005\ \Omega = 50\ \mu\Omega
$$

**Example 3 — what a megger is doing.** The set applies 1000 V and measures 2 µA.

$$
R = \frac{1000\ \text{V}}{2 \times 10^{-6}\ \text{A}} = 5 \times 10^{8}\ \Omega = 500\ \text{M}\Omega
$$

Same law, opposite ends of the scale: one is a few millionths of an ohm, the other half a billion ohms.

## Common mix-ups {#mix-ups}

*Level: II*

- **Across vs through.** Voltage is measured across (two points). Current is measured through (in series). An ammeter across a source is a short circuit.
- **Prefixes.** Micro (µ) is a millionth, milli (m) a thousandth, mega (M) a million. Most wrong answers in resistance math are prefix slips. See [unit prefixes](#/study/math.md/prefixes).
- **"Current is used up."** It isn't. The same current flows out of a load as flows in. What gets used is energy.

## Check yourself {#check}

*Level: II*

1. A 10 Ω and a 20 Ω resistor are in series across 30 V. What is the current, and what is the voltage across the 20 Ω resistor?
2. Why does a DLRO use a high current instead of a high voltage?
3. You put a meter on its amps range across a live 120 V outlet. What happens, and why?

## Answers {#answers}

*Level: II*

1. Total resistance is 30 Ω, so the current is 1 A. The 20 Ω resistor drops \( 1\ \text{A} \times 20\ \Omega = 20\ \text{V} \).
2. The resistance is tiny. A big current through a tiny resistance makes a voltage large enough to read accurately.
3. The amps range is a near-zero resistance, so it's a short across the outlet. Huge current flows until the meter fuse (hopefully) blows. Ammeters go in series, never across.

## Related {#related}

*Level: II*

- [Circuit laws on the math page](#/study/math.md/kvl)
- [Resistance vs reactance](#/study/deep/reactance-vs-resistance.md): what changes on AC
- [Four-wire (Kelvin) readings](#/study/deep/kelvin.md)
- [Heat goes with current squared](#/study/deep/i2r-heating.md)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/vir)

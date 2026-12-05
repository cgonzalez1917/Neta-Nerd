# Resistance vs reactance: deep dive {#top}

*Level: II*

[← Level II concepts: Resistance vs reactance](#/study/concepts-level-2.md/reactance-vs-resistance) · [All Level II concepts](#/study/concepts-level-2.md)

Both are measured in ohms and both hold back AC current. But one turns energy into heat and the other only borrows energy and gives it back. If you've heard "inductive resistance," what's meant is inductive **reactance**.

## The physical picture {#picture}

*Level: II*

**Resistance** is friction. Electrons collide with the metal's atoms and lose energy as heat. It acts the same on DC and AC, at any frequency.

**Reactance** is storage. A coil stores energy in a magnetic field; a capacitor stores it in an electric field. Each half-cycle they soak up energy and then hand it back to the circuit. Nothing is burned, but the back-and-forth still pushes against the current.

Because storage takes time, reactance shifts the current 90° from the voltage. Resistance doesn't shift it at all.

![Impedance triangle: resistance along the bottom, reactance up the side, impedance as the hypotenuse](knowledge/img/deep/impedance-triangle.svg)

## Why reactance depends on frequency {#why}

*Level: II*

- A coil pushes back against *change* in current. Faster change (higher frequency) means more push-back. Inductive reactance rises with frequency.
- A capacitor passes current only while its voltage changes. Faster change means more current, so capacitive reactance falls with frequency.
- At DC (zero frequency) a coil has no reactance and a charged capacitor blocks completely.

Resistance and reactance are 90° apart, so in a series circuit they combine like the sides of a right triangle into impedance:

$$
Z = \sqrt{R^{2} + X^{2}}
$$

## On test gear and in the field {#field}

*Level: II*

- **Winding-resistance test (DC):** sees only R. Reactance is invisible at DC, which is why you get a small number.
- **Transformer impedance or short-circuit test (AC):** sees mostly reactance, because at 60 Hz a winding's X is much bigger than its R.
- **Heat:** only R makes heat. A reactor can carry a lot of current and stay fairly cool; a bad joint with a little extra R gets hot.
- **Fault current:** limited mainly by reactance of transformers, lines, and machines.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — a coil on DC and AC.** A coil has 2 Ω of resistance and 0.05 H of inductance.

On 12 V DC, only R counts: \( I = 12/2 = 6\ \text{A} \).

On 120 V, 60 Hz AC:

$$
X_L = 2\pi \times 60 \times 0.05 \approx 18.85\ \Omega
$$

$$
Z = \sqrt{2^{2} + 18.85^{2}} \approx 18.96\ \Omega
$$

$$
I = \frac{120}{18.96} \approx 6.33\ \text{A}
$$

Ten times the voltage gives about the same current, because reactance did most of the limiting.

**Example 2 — where the heat goes.** In Example 1 on AC, heat comes only from R:

$$
P = I^{2}R = 6.33^{2} \times 2 \approx 80\ \text{W}
$$

Volts times amps is \( 120 \times 6.33 \approx 760\ \text{VA} \). Most of that is reactive, borrowed and returned, not heat.

## Common mix-ups {#mix-ups}

*Level: II*

- **"Inductive resistance."** The right term is inductive reactance, \( X_L \). Resistance and reactance are different things.
- **Adding R and X directly.** 3 Ω of R and 4 Ω of X in series is 5 Ω, not 7 Ω.
- **Expecting a DC test to show impedance.** A DC ohmmeter on a transformer winding reads only its resistance.

## Check yourself {#check}

*Level: II*

1. Which one makes heat: resistance, reactance, or both?
2. A circuit has 6 Ω of resistance and 8 Ω of reactance in series. What is the impedance?
3. Why does a winding-resistance reading tell you nothing about the winding's reactance?

## Answers {#answers}

*Level: II*

1. Only resistance. Reactance stores and returns energy.
2. \( \sqrt{6^{2} + 8^{2}} = \sqrt{100} = 10\ \Omega \).
3. It's a DC test. At zero frequency inductive reactance is zero, so only resistance shows up.

## Related {#related}

*Level: II*

- [Inductive reactance](#/study/deep/inductive-reactance.md)
- [Capacitive reactance](#/study/deep/capacitive-reactance.md)
- [Impedance](#/study/deep/impedance.md)
- [Reactance on the math page](#/study/math.md/xl)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/reactance-vs-resistance)

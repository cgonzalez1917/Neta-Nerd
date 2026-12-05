# Impedance: deep dive {#top}

*Level: II*

[← Level II concepts: Impedance](#/study/concepts-level-2.md/impedance) · [All Level II concepts](#/study/concepts-level-2.md)

Impedance, Z, is the total opposition to AC current: resistance and reactance together. It's what Ohm's law uses on AC.

## The physical picture {#picture}

*Level: II*

A real circuit has some of everything. Wire and loads have resistance that makes heat. Coils store energy in magnetic fields. Capacitance stores it in electric fields.

Each part holds the current back in its own way, and with its own timing:

- Resistance pushes back in step with the current.
- Inductive reactance pushes back a quarter cycle one way.
- Capacitive reactance pushes back a quarter cycle the other way.

Because they act at different times, you can't just add the ohms. You add them like arrows.

![Impedance triangle: resistance along the bottom, reactance up the side, impedance as the hypotenuse](knowledge/img/deep/impedance-triangle.svg)

## Why it adds like a triangle {#why}

*Level: II*

In a series circuit, R is drawn along the horizontal and reactance up (inductive) or down (capacitive). Inductive and capacitive reactance point in opposite directions, so they partly cancel. What's left, the net reactance \( X_L - X_C \), combines with R at right angles:

$$
Z = \sqrt{R^{2} + (X_L - X_C)^{2}}
$$

$$
\theta = \tan^{-1}\!\left(\frac{X_L - X_C}{R}\right)
$$

$$
I = \frac{V}{Z}
$$

The angle \( \theta \) is the angle between voltage and current. If \( X_L \) wins, the circuit is inductive and current lags. If \( X_C \) wins, it's capacitive and current leads.

These formulas are for **series** circuits. Parallel branches combine differently (you add their currents, or their admittances), so don't use the series formula on a parallel circuit.

## On test gear and in the field {#field}

*Level: II*

- **Transformer impedance (%Z)** comes from a short-circuit test and sets the available fault current.
- **Distance relays** divide voltage by current to get impedance and decide how far away a fault is.
- **Ground-fault loop impedance** decides how much current flows in a fault and how fast the protective device clears.
- **Cable and line impedance** sets voltage drop under load.

## Worked examples {#examples}

*Level: II*

Illustrative numbers, series circuits on 100 V.

**Example 1 — inductive circuit.** \( R = 30\ \Omega \), \( X_L = 60\ \Omega \), \( X_C = 20\ \Omega \).

$$
X = 60 - 20 = 40\ \Omega
$$

$$
Z = \sqrt{30^{2} + 40^{2}} = 50\ \Omega
$$

$$
I = \frac{100}{50} = 2\ \text{A}
$$

$$
\theta = \tan^{-1}(40/30) \approx 53.1^\circ \text{ lagging}
$$

**Example 2 — the part voltages.** In Example 1, the resistor drops 60 V, the coil 120 V, and the capacitor 40 V. The coil alone has more voltage than the source! The coil and capacitor voltages are opposite, so they net to 80 V, and

$$
\sqrt{60^{2} + 80^{2}} = 100\ \text{V}
$$

which is the source again.

**Example 3 — capacitive circuit.** \( R = 8\ \Omega \), \( X_C = 6\ \Omega \), no coil. \( Z = \sqrt{64 + 36} = 10\ \Omega \), and the current leads by \( \tan^{-1}(6/8) \approx 36.9^\circ \).

## Common mix-ups {#mix-ups}

*Level: II*

- **Straight addition.** 30 + 40 = 70 Ω is wrong; it's 50 Ω.
- **Adding \( X_L \) and \( X_C \).** They subtract.
- **Using the series formula on a parallel circuit.**
- **Expecting part voltages to add up to the source.** They add as arrows, not as plain numbers.

## Check yourself {#check}

*Level: II*

1. Series circuit: \( R = 5\ \Omega \), \( X_L = 20\ \Omega \), \( X_C = 8\ \Omega \). Find Z.
2. In question 1, does current lead or lag?
3. Why can a component's voltage in a series RLC circuit be bigger than the source voltage?

## Answers {#answers}

*Level: II*

1. Net \( X = 12\ \Omega \). \( Z = \sqrt{25 + 144} = 13\ \Omega \).
2. Lag. \( X_L \) is bigger, so the circuit is inductive.
3. The coil and capacitor voltages point in opposite directions and largely cancel each other. Each alone can be large while their sum stays small.

## Related {#related}

*Level: II*

- [Single-loop RLC on the math page](#/study/math.md/rlc)
- [Resistance vs reactance](#/study/deep/reactance-vs-resistance.md)
- [Resonance](#/study/deep/resonance.md)
- [Percent impedance and fault current](#/study/deep/percent-impedance.md)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/impedance)

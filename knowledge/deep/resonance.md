# Resonance: deep dive {#top}

*Level: II*

[← Level II concepts: Resonance](#/study/concepts-level-2.md/resonance) · [All Level II concepts](#/study/concepts-level-2.md)

Resonance is the frequency where a coil and a capacitor exactly cancel each other. It can make currents or voltages much larger than you'd expect.

## The physical picture {#picture}

*Level: II*

A coil and a capacitor both store energy, but in opposite kinds of fields. Connected together, they can trade energy back and forth: the capacitor discharges into the coil, the coil's field builds, then collapses and charges the capacitor the other way.

Like a child on a swing, this exchange has a natural rhythm. Push at that rhythm and the swinging builds up. That rhythm is the resonant frequency.

## Why it happens at one frequency {#why}

*Level: II*

Inductive reactance rises with frequency; capacitive reactance falls. At exactly one frequency they are equal, and because they act in opposite directions, they cancel.

![Inductive reactance rises with frequency, capacitive reactance falls, and they are equal at resonance](knowledge/img/concepts/reactance-vs-frequency.svg)

Setting \( 2\pi f L = 1/(2\pi f C) \) and solving:

$$
f_r = \frac{1}{2\pi\sqrt{LC}}
$$

**Series resonance:** the cancelling reactances leave only R. Impedance is at its lowest, so current is at its highest. The coil and capacitor each carry that big current, so each can have a voltage much higher than the source. They're opposite, so they cancel in the total.

**Parallel resonance:** the coil and capacitor branch currents are equal and opposite, so the source supplies almost nothing. Impedance seen by the source is very high. The voltage stays about the source voltage, but a large current circulates between the coil and capacitor.

![Series circuit current peaks at the resonant frequency; more resistance gives a lower, broader peak](knowledge/img/deep/resonance-curve.svg)

## On test gear and in the field {#field}

*Level: II*

- **Capacitor banks and harmonics.** A bank plus the system's inductance forms a resonant circuit. If its resonance lands near a harmonic made by drives, that harmonic gets amplified. See [harmonics](#/study/deep/harmonics.md).
- **Resonant test sets.** Some AC withstand sets for cables and GIS tune a reactor to the test object's capacitance so a small supply can make a high test voltage.
- **Ferroresonance.** A nonlinear cousin involving iron-core transformers and cable capacitance, which can cause erratic overvoltages when one phase is open. Worth knowing the word.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — find the resonant frequency.** \( L = 100\ \text{mH} \), \( C = 70.4\ \mu\text{F} \).

$$
f_r = \frac{1}{2\pi\sqrt{0.100 \times 70.4 \times 10^{-6}}}
$$

$$
f_r \approx \frac{1}{2\pi \times 0.002653} \approx 60\ \text{Hz}
$$

**Example 2 — series resonance on 120 V.** Same L and C in series with \( R = 5\ \Omega \), on 120 V at 60 Hz. The reactances cancel, so \( Z = 5\ \Omega \) and

$$
I = \frac{120}{5} = 24\ \text{A}
$$

$$
X_L = 2\pi \times 60 \times 0.1 \approx 37.7\ \Omega
$$

$$
V_L = 24 \times 37.7 \approx 905\ \text{V}
$$

A 120 V source puts about 905 V across the coil (and the capacitor).

**Example 3 — parallel resonance on 120 V.** Same L and C in parallel. Each branch draws about \( 120/37.7 \approx 3.18\ \text{A} \), but in opposite directions. Ideally the source supplies almost nothing while 3.18 A circulates between them.

## Common mix-ups {#mix-ups}

*Level: II*

- **"The reactances disappear."** They cancel in the total, but each one is still there carrying current.
- **High voltage at any resonance.** That's series resonance. Parallel resonance gives high circulating current at about source voltage.
- **Only electronics care about resonance.** Power systems with capacitor banks care a lot.

## Check yourself {#check}

*Level: II*

1. At resonance in a series RLC circuit, what limits the current?
2. If you make C four times bigger, what happens to the resonant frequency?
3. In a parallel LC circuit at resonance, is the source current high or low?

## Answers {#answers}

*Level: II*

1. Only the resistance.
2. It halves, because \( f_r \) goes with \( 1/\sqrt{C} \).
3. Low. The branch currents cancel; the large current circulates inside the LC loop.

## Related {#related}

*Level: II*

- [AC circuit behavior on the math page](#/study/math.md/ac-behavior)
- [Inductive reactance](#/study/deep/inductive-reactance.md) · [Capacitive reactance](#/study/deep/capacitive-reactance.md)
- [Impedance](#/study/deep/impedance.md)
- [Harmonics](#/study/deep/harmonics.md)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/resonance)

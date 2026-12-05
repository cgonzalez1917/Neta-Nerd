# Inductive reactance: deep dive {#top}

*Level: II*

[← Level II concepts: Inductive reactance](#/study/concepts-level-2.md/inductive-reactance) · [All Level II concepts](#/study/concepts-level-2.md)

What is inductive? A coil that stores energy in a magnetic field and fights every change in current. That fight, on AC, is inductive reactance, \( X_L \).

## The physical picture {#picture}

*Level: II*

Any current makes a magnetic field around its conductor. Wind the conductor into a coil and the fields from each turn add up. Put an iron core inside and the field gets much stronger.

That field holds energy. Building it takes energy from the circuit; letting it collapse gives the energy back.

![A coil with current builds a magnetic field that stores energy](knowledge/img/deep/coil-field.svg)

The key fact (Faraday's and Lenz's laws): a *changing* magnetic field induces a voltage in the coil, and that voltage always pushes **against** the change. Try to increase the current and the coil pushes back. Try to cut it off and the coil tries to keep it going.

$$
\text{stored energy} = \tfrac{1}{2} L I^{2}
$$

## Why it makes current lag {#why}

*Level: II*

Apply a rising AC voltage. The coil's back-voltage opposes the current rising, so the current builds up late. In a pure inductor, current reaches its peak a quarter cycle (90°) after voltage.

Another way to see it: the coil's voltage is set by how fast the current is changing. A sine-wave current changes fastest as it crosses zero, so that's where the voltage peaks. Voltage is at its peak when current is only at zero, and current peaks a quarter cycle later.

Faster change means more back-voltage, so

$$
X_L = 2\pi f L
$$

Double the frequency, double the reactance. At DC an ideal coil is just a wire.

## On test gear and in the field {#field}

*Level: II*

- **Motors, transformers, reactors, overhead lines** are inductive. That's why most plants run at a lagging power factor.
- **Fault current** is held back mainly by inductive reactance in transformers and lines.
- **Winding-resistance tests** take time to settle. The coil fights the DC current as it ramps up. The settling time scales with \( L/R \), so big, low-resistance windings take a long time.
- **Opening an inductive circuit** makes an arc or a voltage spike: the collapsing field tries to keep current flowing. That's why DC coils get suppression diodes and why you discharge a winding after a DC test.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — current through a coil.** A 100 mH coil on 120 V, 60 Hz (ignore its resistance).

$$
X_L = 2\pi \times 60 \times 0.100 \approx 37.7\ \Omega
$$

$$
I = \frac{120}{37.7} \approx 3.18\ \text{A}
$$

**Example 2 — same coil, other frequencies.** At 50 Hz, \( X_L \approx 31.4\ \Omega \). At 600 Hz, \( X_L \approx 377\ \Omega \). Ten times the frequency, ten times the reactance.

**Example 3 — find L from a reading.** A reactor shows 75.4 Ω of reactance at 60 Hz.

$$
L = \frac{X_L}{2\pi f} = \frac{75.4}{377} = 0.200\ \text{H}
$$

**Example 4 — why a winding takes time to settle.** A winding has \( L = 2\ \text{H} \) and \( R = 0.5\ \Omega \). Its time constant is \( L/R = 4\ \text{s} \). DC current is essentially settled after about five time constants, roughly 20 s. Reading early gives a falsely high resistance.

## Common mix-ups {#mix-ups}

*Level: II*

- **Calling it resistance.** It opposes current like resistance but makes no heat.
- **Millihenries vs henries.** 10 mH is 0.010 H. Forgetting the "milli" is a factor-of-1000 error.
- **Inductors oppose current.** They oppose *change* in current. Steady DC flows freely.

## Check yourself {#check}

*Level: II*

1. What happens to \( X_L \) if frequency triples?
2. Why does current lag voltage in a coil?
3. Why might you see an arc when you open a switch feeding a big coil?

## Answers {#answers}

*Level: II*

1. It triples.
2. The coil's induced voltage opposes every change in current, so current builds up late. In a pure coil it lags by 90°.
3. The coil's magnetic field collapses and induces a voltage that tries to keep current flowing. That voltage can jump the opening contacts.

## Related {#related}

*Level: II*

- [Capacitive reactance](#/study/deep/capacitive-reactance.md): the mirror image
- [Lagging vs leading](#/study/deep/lag-lead.md)
- [Excitation current and volts per hertz](#/study/deep/excitation.md)
- [Reactance on the math page](#/study/math.md/xl)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/inductive-reactance)

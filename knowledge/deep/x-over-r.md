# X/R ratio and asymmetrical fault current: deep dive {#top}

*Level: IV*

[← Level IV concepts: X/R ratio and asymmetrical fault current](#/study/concepts-level-4.md/x-over-r) · [All Level IV concepts](#/study/concepts-level-4.md)

The first few cycles of fault current are often bigger and lopsided compared with the steady fault value. X/R decides how big and how long that lopsidedness is.

## The physical picture {#picture}

*Level: IV*

Current in an inductive circuit can't jump instantly; the magnetic field has to build. When a fault happens, the steady-state fault current "wants" to be at some value on its sine wave right away. If that value isn't zero at the instant of the fault, the circuit makes up the difference with a **decaying DC current**.

So the total fault current is a symmetrical sine plus a DC part that dies away. The waveform starts shifted to one side, then settles.

![Asymmetrical fault current: a symmetrical sine plus a decaying DC offset](knowledge/img/deep/offset-fault.svg)

## Why X/R controls it {#why}

*Level: IV*

The DC part decays with the circuit's time constant, \( L/R \). In terms of reactance at power frequency:

$$
\tau = \frac{L}{R} = \frac{X}{2\pi f R}
$$

- **Higher X/R:** slower decay, bigger first peaks.
- **Lower X/R:** the DC dies away quickly.

How much offset you get also depends on **when** in the voltage cycle the fault starts. The worst case (fully offset) is used for ratings. Systems near large transformers and generators tend to have high X/R.

## On test gear and in the field {#field}

*Level: IV*

- **Breakers and fuses** are tested at a specific X/R. If the system's X/R is higher, the study may derate them.
- **CT saturation:** the DC part builds flux in one direction and can drive CTs into saturation. See [CT saturation](#/study/deep/ct-saturation.md).
- **Relay test sets** can add DC offset to test how elements respond.
- **Mechanical forces** on bus and windings go with the square of the *peak* current, so asymmetry matters for bracing.

## Worked examples {#examples}

*Level: IV*

Illustrative numbers, 60 Hz.

**Example 1 — time constant.** X/R = 15.

$$
\tau = \frac{15}{377} \approx 0.040\ \text{s} = 40\ \text{ms}
$$

About 2.4 cycles per time constant.

**Example 2 — first peak (approximate).** A widely used approximation for the first peak of a fully offset current is

$$
I_{\text{peak}} \approx \sqrt{2}\,I_{\text{sym}}\left(1 + e^{-\pi/(X/R)}\right)
$$

With X/R = 15 and a 20 kA symmetrical fault:

$$
e^{-\pi/15} \approx 0.811
$$

$$
I_{\text{peak}} \approx 1.414 \times 20 \times 1.811 \approx 51\ \text{kA}
$$

**Example 3 — lower X/R.** At X/R = 5, \( \tau \approx 13\ \text{ms} \) and \( e^{-\pi/5} \approx 0.53 \), so the peak factor is about \( 1.414 \times 1.53 \approx 2.17 \) instead of 2.56.

## Common mix-ups {#mix-ups}

*Level: IV*

- **The offset is the same every fault.** It depends on the point on the wave where the fault starts.
- **RMS symmetrical current tells the whole story.** Peaks and early RMS values can be much higher.
- **X/R is set by the fault.** It's a property of the system impedance up to the fault point.

## Check yourself {#check}

*Level: IV*

1. What's the DC time constant at 60 Hz for X/R = 30?
2. Why does high X/R make CTs saturate more easily?
3. Why can two identical faults at the same spot have different first peaks?

## Answers {#answers}

*Level: IV*

1. \( 30/377 \approx 0.080\ \text{s} \), about 80 ms.
2. The DC part lasts longer, building flux in one direction until the core saturates.
3. The offset depends on where in the voltage cycle each fault happens to start.

## Related {#related}

*Level: IV*

- [CT saturation and the knee point](#/study/deep/ct-saturation.md)
- [Percent impedance and fault current](#/study/deep/percent-impedance.md)
- [Inductive reactance](#/study/deep/inductive-reactance.md)
- [Symmetrical components and asymmetry on the math page](#/study/math.md/sequence)

[← Back to the Level IV concepts hub](#/study/concepts-level-4.md/x-over-r)

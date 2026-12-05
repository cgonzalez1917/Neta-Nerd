# Excitation current and volts per hertz: deep dive {#top}

*Level: II*

[← Level II concepts: Excitation current and volts per hertz](#/study/concepts-level-2.md/excitation) · [All Level II concepts](#/study/concepts-level-2.md)

Even with nothing connected to the secondary, a transformer draws a little current. That's the excitation (magnetizing) current, and it's set by voltage and frequency, not by load.

## The physical picture {#picture}

*Level: II*

To induce voltage, the core needs a flux that rises and falls every cycle. Making that flux takes a magnetizing current. A healthy core is very easy to magnetize, so the current is small.

The core flux needed is set by the applied voltage and the frequency. The faster the flux reverses (higher frequency), the less flux it takes to induce a given voltage. So:

$$
\Phi \propto \frac{V}{f}
$$

That's why "volts per hertz" (V/Hz) is the number that tells you how hard the core is working.

![Excitation curve: voltage rises steeply with little current until the knee, then the core saturates](knowledge/img/deep/magnetizing-curve.svg)

## Why too many volts per hertz is a problem {#why}

*Level: II*

Iron can only carry so much flux. Below its limit, more flux takes only a little more current. Past the **knee** of its magnetizing curve, the iron saturates: every extra bit of flux takes a lot more current. The current shoots up, gets peaky and distorted, and the core heats.

So raising the voltage, or lowering the frequency at the same voltage, pushes the core toward saturation. That's **overexcitation**.

Energizing a transformer can also saturate the core briefly. Depending on where on the wave you close and any leftover magnetism, the flux can start offset and drive the core past the knee. The result is **inrush**: a large, lopsided current for a few cycles, rich in 2nd harmonic.

## On test gear and in the field {#field}

*Level: II*

- **Excitation test:** apply a set voltage to each phase and measure the current. Compare phases and compare with earlier results. A shorted turn or core damage stands out.
- **Phase pattern:** on a three-phase core-type transformer, the middle leg often draws less excitation current than the two outer legs, because its flux path is shorter. A "two high, one low" pattern is typical; what matters is consistency with prior and factory results.
- **Remanence:** a DC test (winding resistance) can leave the core magnetized and distort a following excitation test. Do excitation before DC tests, or demagnetize first.
- **Overexcitation protection (24)** watches V/Hz on generators and transformers.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — V/Hz on 50 Hz.** A 480 V, 60 Hz transformer runs at 8 V/Hz. Run at 480 V on 50 Hz:

$$
\frac{480}{50} = 9.6\ \text{V/Hz}
$$

$$
\frac{9.6}{8} = 1.2
$$

That's a factor of \( 60/50 = 1.2 \): flux is about 20% high and the core is overexcited.

**Example 2 — the voltage that keeps V/Hz the same.** At 50 Hz, to stay at 8 V/Hz:

$$
8 \times 50 = 400\ \text{V}
$$

**Example 3 — reading a phase comparison (made-up values).** Excitation currents read A = 32 mA, B = 22 mA, C = 31 mA. The outer phases match each other and the center is lower: that pattern fits a normal core-type unit. If instead A were 32, B 22, and C 58 mA, phase C would stand out and need investigating.

## Common mix-ups {#mix-ups}

*Level: II*

- **Excitation current is load current.** It flows with no load at all.
- **Higher frequency overexcites.** Backwards. Lower frequency at the same voltage overexcites.
- **Adding 1.2.** The 60/50 change is a *factor* of 1.2, not an addition.

## Check yourself {#check}

*Level: II*

1. What two quantities set the core flux?
2. Why does running below rated frequency at rated voltage overheat the core?
3. Why do excitation tests come before DC winding-resistance tests?

## Answers {#answers}

*Level: II*

1. Voltage and frequency (flux goes with V/f).
2. V/Hz rises, flux rises, the core heads past the knee and saturates, and magnetizing current and core losses shoot up.
3. DC can leave the core magnetized (remanence), which distorts the excitation reading.

## Related {#related}

*Level: II*

- [How a transformer works](#/study/deep/transformer-basics.md)
- [CT saturation and the knee point](#/study/deep/ct-saturation.md)
- [Inductive reactance](#/study/deep/inductive-reactance.md)
- [Transformer excitation notes](#/study/transformers.md/excitation)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/excitation)

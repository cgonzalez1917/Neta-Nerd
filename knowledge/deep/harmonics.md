# Harmonics: deep dive {#top}

*Level: III*

[← Level III concepts: Harmonics](#/study/concepts-level-3.md/harmonics) · [All Level III concepts](#/study/concepts-level-3.md)

Harmonics are extra currents and voltages at whole-number multiples of 60 Hz. They distort the wave and cause heating, nuisance problems, and sometimes resonance.

## The physical picture {#picture}

*Level: III*

A motor or heater draws current that follows the voltage sine smoothly. That's a **linear** load.

Many modern loads don't. A drive, UPS, battery charger, or LED driver has a rectifier that fills a capacitor only near the voltage peaks. It gulps current in short, tall pulses. That's a **nonlinear** load.

Any repeating wave shape, however odd, can be built from a sine at the base frequency (the fundamental) plus sines at 2, 3, 5, 7… times that frequency. Those extra sines are the harmonics.

![A distorted current wave made from a 60 hertz fundamental plus a third harmonic](knowledge/img/concepts/harmonic-distortion.svg)

## Why harmonics cause trouble {#why}

*Level: III*

- **Extra heating.** Harmonic currents add RMS current, which heats cables and windings. Higher frequencies also raise eddy-current and skin-effect losses, so transformers and motors run hotter than the plain RMS amps suggest.
- **Triplens in the neutral.** The 3rd harmonic of phase A, B, and C all line up in time (120° at 60 Hz is 360° at 180 Hz). In a four-wire wye they add in the neutral instead of cancelling. The 9th, 15th, and so on do the same.
- **Resonance.** A capacitor bank plus system inductance has a natural frequency. If it sits near a harmonic a drive is making, that harmonic is amplified. See [resonance](#/study/deep/resonance.md).
- **Voltage distortion.** Harmonic currents flowing through source impedance distort the voltage that other equipment sees.
- **Metering errors.** Average-responding meters misread distorted waves.

## On test gear and in the field {#field}

*Level: III*

- **Power-quality analyzers** show the harmonic spectrum, THD, and TDD.
- **True-RMS meters** read heating correctly on distorted waves.
- **Neutral current** in a building full of single-phase electronics can exceed phase current.
- **Detuned capacitor banks** add a reactor so the bank's resonance sits below the main harmonics.
- **K-rated transformers** are built to handle harmonic heating.

## Worked examples {#examples}

*Level: III*

Illustrative numbers.

**Example 1 — harmonic frequencies.** On 60 Hz, the 3rd harmonic is 180 Hz, the 5th 300 Hz, the 7th 420 Hz.

**Example 2 — THD and RMS.** A current has a 100 A fundamental, 20 A of 5th, and 14 A of 7th.

$$
\text{THD} = \frac{\sqrt{20^{2} + 14^{2}}}{100} \approx 0.244
$$

That's 24.4 percent.

$$
I_{\text{RMS}} = \sqrt{100^{2} + 20^{2} + 14^{2}} \approx 102.9\ \text{A}
$$

**Example 3 — triplens add in the neutral.** Each phase carries 30 A of 3rd harmonic. In the neutral they're in step, so

$$
I_{N,3} = 3 \times 30 = 90\ \text{A}
$$

even if the 60 Hz parts cancel perfectly.

**Example 4 — where a cap bank resonates (rough estimate).** A common approximation for the harmonic number where a bank resonates with the source is

$$
h \approx \sqrt{\frac{S_{\text{sc}}}{Q_{\text{cap}}}}
$$

With 20 MVA of short-circuit strength and a 0.8 Mvar bank, \( h \approx \sqrt{25} = 5 \): right on the 5th harmonic that six-pulse drives make.

## Common mix-ups {#mix-ups}

*Level: III*

- **THD vs TDD.** THD compares harmonics to the present fundamental; TDD compares them to a fixed maximum demand current. A lightly loaded feeder can show a high THD that's small in amps.
- **Balanced load means no neutral current.** Not with triplen harmonics.
- **Harmonics are a voltage problem only.** They start as current drawn by loads; voltage distortion follows.

## Check yourself {#check}

*Level: III*

1. What harmonic is 300 Hz on a 60 Hz system?
2. Why do 3rd-harmonic currents add in a wye neutral?
3. Why might a capacitor bank make harmonic problems worse?

## Answers {#answers}

*Level: III*

1. The 5th.
2. A 120° shift at 60 Hz is a 360° shift at 180 Hz, so the three 3rd-harmonic currents are in step and add.
3. The bank and the system inductance form a resonant circuit; if its resonance is near a harmonic, that harmonic is amplified.

## Related {#related}

*Level: III*

- [Harmonics at the PCC on the math page](#/study/math.md/harmonics)
- [AC, RMS, and peak](#/study/deep/rms.md)
- [Resonance](#/study/deep/resonance.md)
- [Why PF correction works](#/study/deep/pf-correction.md)

[← Back to the Level III concepts hub](#/study/concepts-level-3.md/harmonics)

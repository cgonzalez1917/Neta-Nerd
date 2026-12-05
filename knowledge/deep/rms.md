# AC, RMS, and peak: deep dive {#top}

*Level: II*

[← Level II concepts: AC, RMS, and peak](#/study/concepts-level-2.md/rms) · [All Level II concepts](#/study/concepts-level-2.md)

The nameplate says 480 V, but the voltage on the bus is never sitting at 480 V. It swings through zero 120 times a second. This page explains what the single number on the nameplate really means.

## The physical picture {#picture}

*Level: II*

AC voltage rises to a positive peak, falls through zero, reaches a negative peak, and comes back, 60 times a second in North America. Current follows the same back-and-forth. Electrons just rock back and forth in place; energy still flows from source to load.

![Sine wave with RMS level, peak, and peak-to-peak marked](knowledge/img/deep/rms-peak.svg)

You need one number to describe a wave that never holds still. The useful choice is the one that predicts **heat**, because heat is what loads and conductors care about.

## Why RMS is the number we use {#why}

*Level: II*

Heat in a resistor goes with the square of voltage (or current). Squaring makes the negative half count the same as the positive half.

RMS means: **square** the wave, take the **mean** (average) over a cycle, then take the square **root**. The result is the DC value that would heat the same resistor just as much.

For a clean sine wave this works out to a fixed ratio:

$$
V_{\text{RMS}} = \frac{V_{\text{peak}}}{\sqrt{2}} \approx 0.707\,V_{\text{peak}}
$$

$$
V_{\text{peak}} = \sqrt{2}\,V_{\text{RMS}} \approx 1.414\,V_{\text{RMS}}
$$

Peak-to-peak is the full swing from the positive peak to the negative peak, twice the peak.

## On test gear and in the field {#field}

*Level: II*

- **Nameplates and system voltages** are RMS. So is the reading on any normal multimeter.
- **Insulation, surge arresters, and capacitors** feel the *peak*. Insulation breaks down on the instantaneous stress, not the average.
- **Oscilloscopes** show the actual wave, so you read peak or peak-to-peak off the screen.
- **Average-responding meters** measure the average of the rectified wave and scale it to show RMS assuming a perfect sine. On a distorted wave (drives, rectifiers, LED drivers) that assumption breaks and the reading is off. A **true-RMS** meter does the real calculation.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — a receptacle.** 120 V RMS.

$$
V_{\text{peak}} = 1.414 \times 120 \approx 169.7\ \text{V}
$$

$$
V_{\text{p-p}} = 2 \times 169.7 \approx 339.4\ \text{V}
$$

**Example 2 — a 480 V bus.** The line-to-line voltage peaks at

$$
1.414 \times 480 \approx 678.8\ \text{V}
$$

That's the stress the phase-to-phase insulation sees every half cycle.

**Example 3 — reading a scope.** A scope shows a clean sine with a 340 V peak.

$$
V_{\text{RMS}} = \frac{340}{1.414} \approx 240.4\ \text{V}
$$

## Common mix-ups {#mix-ups}

*Level: II*

- **Applying \( \sqrt{2} \) to every wave.** The 1.414 ratio is only for a clean sine. A square wave, a chopped drive output, or a peaky rectifier current has a different ratio.
- **Peak vs peak-to-peak.** Peak is measured from zero. Peak-to-peak is the whole swing, twice as big.
- **Thinking AC "averages to zero" so it does no work.** The plain average of a sine is zero, but the heating (RMS) is not. That's exactly why RMS exists.

## Check yourself {#check}

*Level: II*

1. A clean 277 V RMS sine wave peaks at about what voltage?
2. Why might an average-responding meter read low on a VFD's input current?
3. A scope shows 200 V peak-to-peak on a clean sine. What's the RMS value?

## Answers {#answers}

*Level: II*

1. \( 1.414 \times 277 \approx 391.7\ \text{V} \).
2. The drive draws current in narrow, tall pulses. The meter's built-in sine-wave scaling doesn't fit that shape, so its result is wrong. A true-RMS meter computes the real heating value.
3. Peak is 100 V, so RMS is \( 100 / 1.414 \approx 70.7\ \text{V} \).

## Related {#related}

*Level: II*

- [RMS, peak, and peak-to-peak on the math page](#/study/math.md/rms-peak)
- [Harmonics](#/study/deep/harmonics.md): why waves get distorted
- [Phase and phase angle](#/study/deep/phase.md)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/rms)

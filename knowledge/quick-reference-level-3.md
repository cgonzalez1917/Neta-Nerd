# Level III quick reference {#quick-reference-iii}

*Level: III*

Short memory aids for the Level III formulas and field limits that build on the [Level II quick reference](#/study/quick-reference-level-2.md). Each card has a hook, a short aid, a tiny example, and a source line. Where a standard defines a number, the card names the table or section and does not quote it. Manufacturer data still wins when it exists. Worked examples for the same formulas are on the [Level III formula study guide](#/study/formulas-level-3.md).

## TTR within one-half percent {#qr3-ttr}

*Level: III*

**Memory.** Turns-ratio results may not deviate by more than one-half percent (0.5%) from the calculated or nameplate ratio, or from the adjacent coils.

This is a percent error against a known ratio, not a percent difference between two peer measurements: \(\frac{\text{measured} - \text{expected}}{\text{expected}} \times 100\%\).

**Example.** A \(\frac{4{,}160}{480\ \mathrm{V}}\) winding has a calculated ratio of 8.667. A measured 8.70 is \(\frac{8.70 - 8.667}{8.667} \times 100\% \approx 0.38\%\), inside the half-percent window. A measured 8.73 would be about 0.73% and would not pass this screen.

**Source.** ATS-2025 7.2.2.D.3 for liquid-filled, with the same half-percent wording in the dry-type 7.2.1 sections.

## PI and DAR: later over earlier, and two different floors {#qr3-pi-dar}

*Level: III*

**Memory.** PI is the 10-minute megohms over the 1-minute megohms. DAR is the 60-second reading over the 30-second reading. Both are later divided by earlier, so a clean, drying insulation reads above 1.

On ATS AC induction machines (7.15.1): machines larger than 200 hp (150 kW) get the ten-minute PI test; 200 hp and below get the one-minute test and a 60/30 DAR (7.15.1.B.2). PI shall not be less than 2.0, and DAR shall not be less than 1.4 (7.15.1.D.2). The one-minute megohms still have to meet Table 100.11.

Liquid-filled transformers are a different floor: PI shall not be less than 1.0 (7.2.2.D.2). A PI of 1.2 can be acceptable on that transformer rule and unacceptable on the motor rule.

IEEE 43-2013 Table 3, for rotating machines, is by thermal class: Class 105 (A) minimum PI is 1.5; Class 130 (B) and above is 2.0. That 2.0 is not a blanket IEEE 43 number for every motor insulation class.

**Example.** 400 MΩ at 1 minute and 1,000 MΩ at 10 minutes is \(\mathrm{PI} = 2.5\), not 0.4. Invert the ratio and you fail a good winding.

**Source.** ATS-2025 7.15.1.B.2, 7.15.1.D.2; 7.2.2.D.2; IEEE 43-2013 Table 3 (and 12.2).

## Fault current from percent Z {#qr3-isc}

*Level: III*

**Memory.** \(I_{\mathrm{SC}} \approx \frac{I_{\mathrm{FLA}}}{\frac{\%Z}{100}}\) on an infinite bus. A lower percent impedance gives more fault current. Get FLA first, then divide by the decimal impedance.

**Example.** 300 kVA, 208 V three-phase, 5.7% Z: FLA ≈ \(300 \times 2.78 \approx 833\ \mathrm{A}\), then \(\frac{833}{0.057} \approx 14.6\ \mathrm{kA}\). The same 300 kVA at 480 V is only about 6.3 kA. The 14.6 kA figure is a 208 V number.

**Source.** Pure math for the relationship. Nameplate \(\%Z\) and voltage come from the transformer; do not invent a \(\%Z\).

## Winding-resistance test current, 10 percent on an ATS job {#qr3-winding-i}

*Level: III*

**Memory.** On an ATS transformer winding-resistance test, keep the test current at 10% of rated winding current or less.

ATS 7.2.2.B.8 writes that 10 percent limit and points at IEEE C57.152. Large dry-type 7.2.1.2.B.7 says the same 10%. The 2025 edition of C57.152, at 7.2.7.3 item d, says currents should not exceed 15% of rated winding current, to avoid heating. Follow the ATS 10% on an ATS job; do not treat 15% as the NETA ceiling.

**Example.** A winding rated 400 A: stay at 40 A or less on the ATS rule.

**Source.** ATS-2025 7.2.2.B.8 and 7.2.1.2.B.7. Comparison only: IEEE C57.152-2025 7.2.7.3 item d (15%).

## Copper 234.5, aluminum 225 {#qr3-234}

*Level: III*

**Memory.** Correct winding resistance with \(R_{2} = \frac{R_{1} \times (\text{Tk} + T_{2})}{\text{Tk} + T_{1}}\), temperatures in °C. `Tk` is 234.5 for copper and 225 for aluminum. Neither constant is on the NETA exam formula sheet.

Alloyed aluminum can use a slightly higher constant; IEEE C57.12.90 notes it may be as high as 230 °C. Confirm the metal before you correct.

**Example.** 0.100 Ω of copper measured at 20 °C, corrected to 75 °C: \(\frac{0.100 \times (234.5 + 75)}{234.5 + 20} = \frac{0.100 \times 309.5}{254.5} \approx 0.122\ \Omega\).

**Source.** IEEE C57.12.90-2021 5.2 Equation (1); also IEEE C57.152-2025 7.2.7.

## CT dots: into H1, out X1 {#qr3-ct-dot}

*Level: III*

**Memory.** At the instant primary current enters H1, secondary current leaves X1, as if the conductor ran straight through. Reverse the CT and the secondary current turns 180°.

Polarity results have to agree with the marks. A polarity error will make a residual or differential scheme see current that is not there, or miss current that is.

**Example.** Injecting into H1, the secondary should come out X1 and return on X2. If your test set shows the opposite, the CT or the leads are reversed.

**Source.** ATS-2025 7.10.1.D.2 and 7.10.2.D.2; IEEE C57.13 polarity convention as applied in the instrument-transformer study notes.

## Device numbers worth having cold {#qr3-c37-2}

*Level: III*

**Memory.** IEEE C37.2 is the device-number language. A short field set:

- 21 distance, 25 synchronism check, 27 undervoltage, 32 reverse power
- 40 loss of field, 46 negative sequence, 49 thermal
- 50 instantaneous overcurrent, 51 time overcurrent, 52 AC circuit breaker
- 59 overvoltage, 67 directional overcurrent, 79 reclosing, 81 frequency
- 86 lockout, 87 differential
- Ground or residual suffix: \(\frac{50 G}{51 G}\), \(\frac{50 N}{51 N}\)

An `a` contact follows the device; a `b` contact is the opposite. A 51 that drives an 86, which then trips a 52, is the usual lockout path: resetting the breaker does not reset the 86.

**Example.** A 51N is a time-overcurrent residual (neutral) element. A 87T is a transformer differential.

**Source.** IEEE C37.2-2022 (device function numbers). The 51-to-86-to-52 path is scheme practice, also summarized on the [Level III study page](#/study/level-3.md/schemes).

## Insulation power factor, Table 100.3 {#qr3-pf}

*Level: III*

**Memory.** For power transformers, regulators, and reactors, the 20 °C fallback ceilings are 0.5% on mineral oil and 1.0% on natural ester fluid. Distribution-transformer power factor is compared to previously obtained results, not to those two numbers.

Manufacturer data wins when it exists. Correct to 20 °C before you compare.

**Example.** A mineral-oil power transformer at 0.42%, already corrected to 20 °C, is under the 0.5% fallback. The same reading on a natural-ester unit is under the 1.0% fallback. A distribution unit is judged against its own earlier tests.

**Source.** ATS-2025 Table 100.3, and 7.2.2.D.4.

## VLF withstand and tan-delta bands {#qr3-vlf}

*Level: III*

**Memory.** VLF acceptance voltages live in Table 100.6.3 (0.1 Hz, phase-to-ground, sinusoidal). Recommended duration is at least 30 minutes without failure; a 60-minute withstand is suggested for a critical circuit. For a cosine-rectangular waveform, multiply the table voltage by \(\sqrt{2}\).

Common field ratings, sinusoidal, phase-to-ground acceptance voltage: 5 kV system → 10 kV; 8 kV → 13 kV; 15 kV → 21 kV; 25 kV → 32 kV; 35 kV → 44 kV. The table continues up through 138 kV.

Tan-delta evaluation, after IEEE 400.2, is in two ATS tables, values in \(10^{-3}\). A circuit is only "acceptable" if every criterion is acceptable; one "further study" or "action required" result puts the cable in that more severe category.

PE-based insulation (Table 100.6.7.1):

| Criterion | Acceptable | Further study | Action required |
| --- | --- | --- | --- |
| Standard deviation at any step | < 0.1 | 0.1 to 0.5 | > 0.5 |
| Tip-up (\(1.5 U_{o}\) minus \(0.5 U_{o}\)) | < 5 | 5 to 80 | > 80 |
| Mean at any step | < 4 | 4 to 50 | > 50 |

EPR (Table 100.6.7.2): standard deviation < 0.1 / 0.1–1.3 / > 1.3; tip-up < 5 / 5–100 / > 100; mean < 35 / 35–120 / > 120. EPR numbers depend on the fill; the table is for unknown filled EPR.

**Example.** A new 15 kV shielded cable, sinusoidal VLF: 21 kV phase-to-ground for at least 30 minutes. \(U_{o}\) for a 15 kV rated new circuit is \(\frac{15}{\sqrt{3}} \approx 8.7\ \mathrm{kV}\), so the tan-delta steps are \(0.5 U_{o}\), \(1.0 U_{o}\), and \(1.5 U_{o}\) around that value (Table 100.6.6 note 2).

**Source.** ATS-2025 Tables 100.6.3, 100.6.6, 100.6.7.1, and 100.6.7.2 (VLF voltages adapted from IEEE 400.2; tan-delta criteria based on IEEE 400.2-2013 Tables 4 and 5).

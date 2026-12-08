# Formula sheet (in-app panel) {#formula-sheet}

Source for the Formulas button. Written for Neta Nerd in our own layout and wording. Formulas only: no limits, no acceptance numbers, no standard text.

Each row is `- TAG | name | formula | note`. TAG is `G` or `M`.

- `G` = GIVEN. The relationship is printed on the NETA Official Electrical Formulae Sheet (updated June 29, 2017, the version NETA links from its Exam Preparation page). See [Math you do not get for free](#/study/math.md/not-on-sheet).
- `M` = NOT GIVEN. You have to memorize it or rebuild it. Rearrangements and combinations of given lines count as not given, because the sheet does not print the rearranged form.

## Basics: Ohm's law, power, accuracy {#fs-basics}

- G | Ohm's law | \(V = I \times R\) | Two of V, I, R fix the third.
  - ↳ | Primary ohms to relay secondary ohms | \(Z_{\text{sec}} = Z_{\text{pri}} \times \dfrac{\text{CTR}}{\text{VTR}}\) | \(Z_{\text{pri}} = \dfrac{V_{\text{pri}}}{I_{\text{pri}}}\) → \(Z_{\text{sec}} = \dfrac{V_{\text{sec}}}{I_{\text{sec}}}\) → \(V_{\text{sec}} = \dfrac{V_{\text{pri}}}{\text{VTR}}\) → \(I_{\text{sec}} = \dfrac{I_{\text{pri}}}{\text{CTR}}\) → \(Z_{\text{sec}} = \dfrac{V_{\text{pri}} / \text{VTR}}{I_{\text{pri}} / \text{CTR}} = Z_{\text{pri}} \times \dfrac{\text{CTR}}{\text{VTR}}\) | CT ratio on top, VT ratio on the bottom.
  - ↳ | Per-unit ohms to relay secondary ohms | \(Z_{\text{sec}} = Z_{\text{pu}} \times Z_{\text{base}} \times \dfrac{\text{CTR}}{\text{VTR}}\) | \(Z_{\text{pri}} = Z_{\text{pu}} \times Z_{\text{base}}\) → \(Z_{\text{sec}} = Z_{\text{pu}} \times Z_{\text{base}} \times \dfrac{\text{CTR}}{\text{VTR}}\) | First to primary ohms, then to the relay's secondary ohms.
  - ↳ | CT burden voltage | \(V_{s} = I_{s} \times (R_{CT} + R_{\text{leads}} + R_{\text{relay}})\) | \(V = I \times R\) → \(V_{s} = I_{s} \times (R_{CT} + R_{\text{leads}} + R_{\text{relay}})\) | The secondary voltage the CT must supply. Use the round-trip lead resistance.
  - ↳ | CT voltage with offset | \(V_{\text{req}} = I_{s} \times Z_{s} \times \left(1 + \dfrac{X}{R}\right)\) | \(V_{s} = I_{s} \times Z_{s}\) → \(V_{\text{req}} = I_{s} \times Z_{s} \times \left(1 + \dfrac{X}{R}\right)\) | The \(1 + X/R\) term covers the DC offset.
  - ↳ | Load sharing, paralleled transformers | \(S_{1} = S_{\text{total}} \times \dfrac{Z_{2}}{Z_{1} + Z_{2}}\) | \(S_{1} Z_{1} = S_{2} Z_{2}\) → \(S_{2} = S_{1} \times \dfrac{Z_{1}}{Z_{2}}\) → \(S_{\text{total}} = S_{1} \times \dfrac{Z_{1} + Z_{2}}{Z_{2}}\) → \(S_{1} = S_{\text{total}} \times \dfrac{Z_{2}}{Z_{1} + Z_{2}}\) | The lower-impedance unit takes the bigger share. Impedances in per unit on one base.
- G | DC power | \(P = I \times V\) | Watts from volts and amperes.
  - ↳ | Power at the relay secondary | \(P_{\text{sec}} = \dfrac{P_{\text{pri}}}{\text{CTR} \times \text{VTR}}\) | \(P_{\text{sec}} = V_{\text{sec}} \times I_{\text{sec}}\) → \(V_{\text{sec}} = \dfrac{V_{\text{pri}}}{\text{VTR}}\) → \(I_{\text{sec}} = \dfrac{I_{\text{pri}}}{\text{CTR}}\) → \(P_{\text{sec}} = \dfrac{V_{\text{pri}} \times I_{\text{pri}}}{\text{VTR} \times \text{CTR}} = \dfrac{P_{\text{pri}}}{\text{CTR} \times \text{VTR}}\) | Power is voltage times current, so both ratios divide it.
- G | Power in a resistance | \(P = I^{2} \times R\) | Heat in a resistor.
  - ↳ | Transformer losses at a load fraction | \(P_{\text{total}} = P_{\text{no-load}} + P_{\text{load}} \times (\text{load fraction})^{2}\) | \(P_{\text{winding}} = I^{2} R\) → current follows the load fraction, so loss follows \((\text{load fraction})^{2}\) → \(P_{\text{total}} = P_{\text{no-load}} + P_{\text{load}} \times (\text{load fraction})^{2}\) | Core loss does not change with load. Winding loss follows the square of the load.
- M | Power from voltage and resistance | \(P = \dfrac{V^{2}}{R}\) | Same heat, written with voltage.
  - ↳ | Base impedance | \(Z_{\text{base}} = \dfrac{\text{kV}^{2}}{\text{MVA}}\) | \(P = \dfrac{V^{2}}{R}\) → \(S_{\text{base}} = \dfrac{V_{\text{base}}^{2}}{Z_{\text{base}}}\) → \(Z_{\text{base}} = \dfrac{V_{\text{base}}^{2}}{S_{\text{base}}}\) → \(\dfrac{(1000\,\text{kV})^{2}}{10^{6}\,\text{MVA}} = \dfrac{\text{kV}^{2}}{\text{MVA}}\) | kV is line to line, MVA is three-phase. The answer is in ohms.
  - ↳ | Total power of equal elements | \(P_{\text{total}} = n \times \dfrac{V^{2}}{R}\) | \(P_{1} = \dfrac{V^{2}}{R}\) → \(P_{\text{total}} = n \times P_{1}\) | n identical resistive elements, each on the same voltage.
- G | Percent accuracy | \(\%\ \text{accuracy} = \dfrac{\text{actual} - \text{specified}}{\text{specified}} \times 100\) | Sign tells you high or low.
  - ↳ | Percent deviation from a reference | \(\%\ \text{deviation} = \dfrac{\text{reading} - \text{reference}}{\text{reference}} \times 100\) | reading in place of actual, reference in place of specified | Same equation as the sheet's percent accuracy.
  - ↳ | Percent above the lowest from a ratio | \(\%\ \text{above lowest} = \left(\dfrac{\text{highest}}{\text{lowest}} - 1\right) \times 100\) | \(\dfrac{\text{highest} - \text{lowest}}{\text{lowest}} \times 100\) → \(\left(\dfrac{\text{highest}}{\text{lowest}} - 1\right) \times 100\) | A ratio of 1.32 is 32% above.
  - ↳ | Percent spread between readings | \(\%\ \text{spread} = \dfrac{\text{highest} - \text{lowest}}{\text{lowest}} \times 100\) | highest in place of actual, lowest in place of specified | Same equation as the sheet's percent accuracy.
  - ↳ | Percent rise from a baseline | \(\%\ \text{rise} = \dfrac{\text{now} - \text{baseline}}{\text{baseline}} \times 100\) | today's reading in place of actual, baseline in place of specified | Same equation as the sheet's percent accuracy.
  - ↳ | Percent difference between two readings | \(\%\ \text{difference} = \dfrac{\lvert A - B \rvert}{(A + B)/2} \times 100\) | size of the difference = \(\lvert A - B \rvert\) → reference = the average, \(\dfrac{A + B}{2}\) | With no reference value, the average of the two readings goes under the bar.
  - ↳ | Meter error from registration | \(\%\ \text{error} = \%\ \text{registration} - 100\) | \(\dfrac{\text{registered} - \text{true}}{\text{true}} \times 100\) → \(\dfrac{\text{registered}}{\text{true}} \times 100 - 100\) → \(\%\ \text{error} = \%\ \text{registration} - 100\) | Positive means the meter reads high.
- G | Sine wave peak | \(V_{\text{peak}} = \sqrt{2} \times V_{\text{rms}}\) | A meter reads rms.
  - ↳ | Peak fault current | \(I_{\text{peak}} \approx \sqrt{2} \times I_{\text{sym}} \times \left(1 + e^{-\pi / (X/R)}\right)\) | \(I_{\text{peak}} = \sqrt{2} \times I_{\text{rms}}\) → multiply by \(\left(1 + e^{-\pi / (X/R)}\right)\) for the DC offset at the first peak | First-peak estimate. The \(\sqrt{2}\) turns rms into peak.
  - ↳ | Peak from peak-to-peak | \(V_{\text{peak}} = \dfrac{V_{\text{pp}}}{2}\) | \(V_{\text{pp}} = 2 \times V_{\text{peak}}\) → \(V_{\text{peak}} = \dfrac{V_{\text{pp}}}{2}\) | Peak-to-peak runs from the negative peak to the positive peak.
  - ↳ | Peak of a rated rms voltage | \(V_{\text{peak}} = k \times \sqrt{2} \times V_{\text{rated}}\) | \(V_{\text{peak}} = \sqrt{2} \times V_{\text{rms}}\) → \(V_{\text{peak}} = k \times \sqrt{2} \times V_{\text{rated}}\) | Rated voltage is rms. k is the test factor from the cited rule.
- M | Series resistances | \(R_{T} = R_{1} + R_{2} + \cdots\) | Same current through every element.
  - ↳ | Series impedances in rectangular form | \(Z_{T} = (R_{1} + R_{2}) + j\,(X_{1} + X_{2})\) | add the real parts, add the j parts | Add real parts together and j parts together. A plus j is inductive, a minus j is capacitive.
  - ↳ | Parallel capacitors | \(C_{T} = C_{1} + C_{2} + \cdots\) | same shape as series resistors, with C in place of R | Parallel capacitors simply add, like series resistors.
  - ↳ | Series inductors | \(L_{T} = L_{1} + L_{2} + \cdots\) | same shape as series resistors, with L in place of R | Uncoupled inductors in series add, like series resistors.
- M | Parallel resistances | \(\dfrac{1}{R_{T}} = \dfrac{1}{R_{1}} + \dfrac{1}{R_{2}} + \cdots\) | Two branches: \(R_{T} = \dfrac{R_{1} R_{2}}{R_{1} + R_{2}}\). The total is below the smallest branch.
  - ↳ | Parallel resistors, two branches | \(R_{T} = \dfrac{R_{1} R_{2}}{R_{1} + R_{2}}\) | \(\dfrac{1}{R_{T}} = \dfrac{1}{R_{1}} + \dfrac{1}{R_{2}}\) → \(\dfrac{1}{R_{T}} = \dfrac{R_{2} + R_{1}}{R_{1} R_{2}}\) → \(R_{T} = \dfrac{R_{1} R_{2}}{R_{1} + R_{2}}\) | Product over sum. Only for two branches. The total is below the smaller one.
  - ↳ | Series capacitors | \(\dfrac{1}{C_{T}} = \dfrac{1}{C_{1}} + \dfrac{1}{C_{2}} + \cdots\) | same shape as parallel resistors, with C in place of R | Series capacitors combine like parallel resistors. The total is below the smallest one.
  - ↳ | Series capacitors, two | \(C_{T} = \dfrac{C_{1} C_{2}}{C_{1} + C_{2}}\) | \(\dfrac{1}{C_{T}} = \dfrac{1}{C_{1}} + \dfrac{1}{C_{2}}\) → \(\dfrac{1}{C_{T}} = \dfrac{C_{2} + C_{1}}{C_{1} C_{2}}\) → \(C_{T} = \dfrac{C_{1} C_{2}}{C_{1} + C_{2}}\) | Product over sum, for two capacitors only.
  - ↳ | Parallel inductors, two | \(L_{T} = \dfrac{L_{1} L_{2}}{L_{1} + L_{2}}\) | \(\dfrac{1}{L_{T}} = \dfrac{1}{L_{1}} + \dfrac{1}{L_{2}}\) → \(L_{T} = \dfrac{L_{1} L_{2}}{L_{1} + L_{2}}\) | Uncoupled inductors in parallel combine like parallel resistors.
- M | Percent of a value | \(\text{percent} = \dfrac{\text{part}}{\text{whole}} \times 100\) | Percent means per hundred. Divide by 100 to turn a percent into a decimal.
  - ↳ | Percent voltage drop | \(\%\ \text{drop} = \dfrac{V_{\text{drop}}}{V_{\text{source}}} \times 100\) | \(\text{percent} = \dfrac{\text{part}}{\text{whole}} \times 100\) → \(\%\ \text{drop} = \dfrac{V_{\text{drop}}}{V_{\text{source}}} \times 100\) | Drop over source voltage, as a percent.
  - ↳ | Allowed voltage drop | \(V_{\text{drop, max}} = \dfrac{\%}{100} \times V\) | \(\%\ \text{drop} = \dfrac{V_{\text{drop}}}{V_{\text{source}}} \times 100\) → \(\dfrac{\%}{100} = \dfrac{V_{\text{drop}}}{V_{\text{source}}}\) → \(V_{\text{drop, max}} = \dfrac{\%}{100} \times V\) | The percent comes from the design target. V is the source voltage.
  - ↳ | Percent unbalance | \(\%\ \text{unbalance} = \dfrac{\text{max deviation from average}}{\text{average}} \times 100\) | part = largest difference from the average → whole = the average | Average the three readings, find the largest difference from that average, and divide.
  - ↳ | Percent from decimal | \(\text{percent} = \text{decimal} \times 100\) | \(\dfrac{\text{part}}{\text{whole}} = \text{decimal}\) → \(\text{percent} = \text{decimal} \times 100\) | Write out powers of ten first (\(0.1 \times 10^{-3} = 0.0001\)), then multiply.
  - ↳ | Percent slip | \(\%\ \text{slip} = \dfrac{n_{s} - n}{n_{s}} \times 100\) | part = \(n_{s} - n\) → whole = \(n_{s}\) | Synchronous speed from the frequency line, then compare it with the running speed.
  - ↳ | Percent registration | \(\%\ \text{registration} = \dfrac{\text{registered}}{\text{true}} \times 100\) | part = registered energy → whole = true energy | 100% is a perfect meter.
  - ↳ | Percent impedance from a short-circuit test | \(\%Z = \dfrac{V_{\text{impedance}}}{V_{\text{rated}}} \times 100\) | impedance voltage in place of part, rated voltage in place of whole | V_impedance is the voltage that drives rated current through the shorted winding.
  - ↳ | Percent of reading | \(\%\ \text{of reading} = \dfrac{\text{error}}{\text{reading}} \times 100\) | error in place of part, reading in place of whole | The same error looks bigger at a low reading.
- M | Ratio of two values | \(\text{ratio} = \dfrac{A}{B}\) | One reading or setting divided by another, in the same units. A ratio of 1 means they are equal.
  - ↳ | Multiple of pickup | \(M = \dfrac{I_{\text{fault}}}{I_{\text{pickup}}}\) | fault current in place of A, pickup current in place of B | Put both currents on the same side of the CT before dividing.
  - ↳ | Phase-to-phase resistance ratio | \(\text{phase ratio} = \dfrac{R_{\text{best}}}{R_{\text{worst}}}\) | best phase in place of A, worst phase in place of B | A ratio near 1 means balanced phases.
  - ↳ | CT saturation ratio | \(\text{saturation ratio} = \dfrac{V_{\text{required}}}{V_{\text{class}}}\) | required voltage in place of A, class voltage in place of B | Above 1 means the CT is expected to saturate.
  - ↳ | Minimum CT ratio for a fault | \(\text{minimum ratio} = \dfrac{I_{\text{fault, max}}}{k \times I_{\text{rated sec}}}\) | fault current in place of A, k times the rated secondary in place of B | Keeps the secondary fault current within k times the rated secondary. k comes from the cited rule.
  - ↳ | Minimum from a per-length rule | \(\text{minimum} = \dfrac{k}{\text{length}}\) | k in place of A, length in place of B | k and the unit come from the cited rule. A longer run leaks more, so the minimum falls.
  - ↳ | Uniformity ratio | \(\text{uniformity ratio} = \dfrac{\text{brightest}}{\text{dimmest}}\) | brightest in place of A, dimmest in place of B | A ratio of 1 is perfectly even.
  - ↳ | Loss per kilometer | \(\text{dB/km} = \dfrac{\text{total dB}}{\text{length in km}}\) | total dB in place of A, length in km in place of B | Total loss over the length.
- M | Kirchhoff's current law | \(\sum I_{\text{in}} = \sum I_{\text{out}}\) | Current into a junction equals current out of it.
  - ↳ | Neutral current, 120/240 V | \(I_{N} = \lvert I_{\text{leg 1}} - I_{\text{leg 2}} \rvert\) | \(I_{\text{leg 1}} = I_{\text{leg 2}} + I_{N}\) → \(I_{N} = I_{\text{leg 1}} - I_{\text{leg 2}}\) | Resistive loads on the two legs. Only the unbalance returns on the neutral.
- M | Time constant | \(\tau = \dfrac{L}{R}\) | Seconds, with L in henries and R in ohms.
- M | Triangle wave rms | \(I_{\text{rms}} = \dfrac{I_{\text{peak}}}{\sqrt{3}}\) | Triangular wave. A sine wave uses \(\sqrt{2}\) instead.

## AC reactance and impedance {#fs-ac}

- G | Inductive reactance | \(X_{L} = 2 \pi f L\) | f in hertz, L in henries. Convert mH first.
- G | Capacitive reactance | \(X_{C} = \dfrac{1}{2 \pi f C}\) | f in hertz, C in farads. Convert µF first.
- G | Series impedance (series R, L, C circuit only) | \(Z = \sqrt{R^{2} + (X_{L} - X_{C})^{2}}\) | Net reactance is \(X_{L} - X_{C}\). Not for parallel branches.
- G | Current from impedance | \(V = I \times Z\) | Rearrange for \(I = V / Z\).
  - ↳ | Polar division | \(\dfrac{V \angle \theta_{V}}{Z \angle \theta_{Z}} = \dfrac{V}{Z} \angle (\theta_{V} - \theta_{Z})\) | \(V = I \times Z\) → \(I = \dfrac{V}{Z}\) → \(I = \dfrac{V}{Z} \angle (\theta_{V} - \theta_{Z})\) | Divide the sizes, subtract the angles. Multiplying does the opposite: multiply sizes, add angles.
- M | Impedance in rectangular form | \(Z = R + jX\) | R is the resistance and X is the net reactance. The angle of Z gives X over R.
  - ↳ | X over R from the angle | \(\dfrac{X}{R} = \tan(\text{angle})\) | \(Z = R + jX\) → \(\tan \theta = \dfrac{X}{R}\) | Angle of the impedance.
- M | Which way current swings | ELI and ICE | Inductive: current lags voltage (lagging PF). Capacitive: current leads voltage (leading PF).
  - ↳ | ELI and ICE, inductive circuit | \(\text{ELI: voltage (E) leads current (I) in an inductive circuit}\) | ELI: voltage (E) leads current (I) in an inductor, so the current lags | The same fact as current lagging voltage.
- G | Series resonance | \(f_{0} = \dfrac{1}{2 \pi \sqrt{L C}}\) | At resonance \(X_{L} = X_{C}\), so \(Z = R\).

## Power and power factor (single phase) {#fs-power}

- G | Real power | \(P = V \times I \times \cos \theta\) | \(\cos \theta\) is the power factor.
- G | Power factor | \(\cos \theta = \dfrac{R}{Z} = \dfrac{\text{watts}}{\text{volt-amperes}} = \dfrac{\text{kW}}{\text{kVA}}\) | Lagging or leading comes from the sign of net reactance.
  - ↳ | Sine from power factor | \(\sin \theta = \sqrt{1 - \text{PF}^{2}}\) | \(\text{PF} = \cos \theta\) → \(\sin^{2} \theta + \cos^{2} \theta = 1\) → \(\sin^{2} \theta = 1 - \text{PF}^{2}\) → \(\sin \theta = \sqrt{1 - \text{PF}^{2}}\) | Power factor is \(\cos \theta\). Take the positive root for the size of the angle.
  - ↳ | Angle from power factor | \(\theta = \cos^{-1}(\text{PF})\) | \(\text{PF} = \cos \theta\) → \(\theta = \cos^{-1}(\text{PF})\) | Calculator in degrees mode.
- M | Apparent power | \(S = V \times I\) | Volt-amperes, not watts.
- M | Power triangle | \(S = \sqrt{P^{2} + Q^{2}}\) | S in kVA, P in kW, Q in kvar.
  - ↳ | kvar from kVA and kW | \(\text{kvar} = \sqrt{\text{kVA}^{2} - \text{kW}^{2}}\) | \(\text{kVA} = \sqrt{\text{kW}^{2} + \text{kvar}^{2}}\) → \(\text{kVA}^{2} = \text{kW}^{2} + \text{kvar}^{2}\) → \(\text{kvar}^{2} = \text{kVA}^{2} - \text{kW}^{2}\) → \(\text{kvar} = \sqrt{\text{kVA}^{2} - \text{kW}^{2}}\) | Use it when you have kVA and kW but no angle. Same triangle as above with the legs named by their units.
  - ↳ | Reactive power from kVA and angle | \(\text{kvar} = \text{kVA} \times \sin \theta\) | \(\text{kVA}^{2} = \text{kW}^{2} + \text{kvar}^{2}\) → \(\text{kvar}^{2} = \text{kVA}^{2} - \text{kVA}^{2} \cos^{2} \theta = \text{kVA}^{2} (1 - \cos^{2} \theta)\) → \(1 - \cos^{2} \theta = \sin^{2} \theta\) → \(\text{kvar} = \text{kVA} \times \sin \theta\) | Pairs with the sheet's \(\text{kW} = \text{kVA} \times \text{PF}\).
  - ↳ | Reactive power from S and P | \(Q = \sqrt{S^{2} - P^{2}}\) | \(S^{2} = P^{2} + Q^{2}\) → \(Q^{2} = S^{2} - P^{2}\) → \(Q = \sqrt{S^{2} - P^{2}}\) | Use when no angle is given.
  - ↳ | Reactive power from the angle | \(Q = P \times \tan \theta = S \times \sin \theta\) | \(P = S \cos \theta,\ Q = S \sin \theta\) → \(\dfrac{Q}{P} = \tan \theta\) | Needs the angle in degrees mode.
- M | Sine and cosine identity | \(\sin^{2} \theta + \cos^{2} \theta = 1\) | True for any angle. It lets you get the sine from a power factor.

## Three-phase power, wye and delta {#fs-three}

- G | Three-phase apparent power | \(\text{VA} = \sqrt{3} \times V \times I\) | V is line to line, I is line current.
  - ↳ | Three-phase real power | \(P = \sqrt{3} \times V_{LL} \times I_{L} \times \text{PF}\) | \(\text{VA} = \sqrt{3} \times V \times I\) → \(P = \sqrt{3} \times V_{LL} \times I_{L} \times \text{PF}\) | The two given lines combined.
  - ↳ | Three-phase line current | \(I_{L} = \dfrac{P}{\sqrt{3} \times V_{LL} \times \text{PF}}\) | \(P = \sqrt{3} \times V_{LL} \times I_{L} \times \text{PF}\) → \(I_{L} = \dfrac{P}{\sqrt{3} \times V_{LL} \times \text{PF}}\) | Drop the \(\sqrt{3}\) and you have the single-phase answer.
- G | Real power from kVA | \(\text{kW} = \text{kVA} \times \text{PF}\) | Same as \(P = S \times \text{PF}\).
- G | Line-to-line voltage | \(V_{LL} = \sqrt{3} \times V_{LN}\) | \(\sqrt{3} \approx 1.732\).
- G | Balanced wye | \(V_{\text{line}} = \sqrt{3} \times V_{\text{phase}}\) and \(I_{\text{line}} = I_{\text{phase}}\) | Line to neutral is the phase voltage.
- G | Balanced delta | \(V_{\text{line}} = V_{\text{phase}}\) and \(I_{\text{line}} = \sqrt{3} \times I_{\text{phase}}\) | Each winding sees the full line voltage.
- M | Law of cosines | \(c^{2} = a^{2} + b^{2} - 2 a b \cos C\) | Side c is opposite angle C. At \(C = 90^{\circ}\) it is the Pythagorean rule.
  - ↳ | Voltage across like phases of two systems | \(V_{\text{like phases}} = 2 \times V_{LG} \times \sin\left(\dfrac{\theta}{2}\right)\) | \(V^{2} = V_{LG}^{2} + V_{LG}^{2} - 2 V_{LG}^{2} \cos \theta = 2 V_{LG}^{2} (1 - \cos \theta)\) → \(1 - \cos \theta = 2 \sin^{2}(\theta/2)\) → \(V^{2} = 4 V_{LG}^{2} \sin^{2}(\theta/2)\) → \(V = 2 \times V_{LG} \times \sin(\theta/2)\) | Two same-named phases of systems that are out of step by angle \(\theta\).

## Capacitors, motors, meters {#fs-misc}

- G | Capacitance from reactive power | \(C = \dfrac{\text{VAR}}{2 \pi f V^{2}}\) | Farads, with V in volts.
- G | Capacitor kvar from reactance | \(\text{kVAR} = \dfrac{\text{kV}^{2} \times 1000}{X_{C}}\) | Enter kilovolts, not volts.
- G | Capacitor kvar at another voltage | \(\text{kVAR}_{1} = \text{kVAR}_{2} \times \left(\dfrac{\text{kV}_{1}}{\text{kV}_{2}}\right)^{2}\) | The ratio is squared.
- G | Horsepower | \(1\ \text{hp} = 746\ \text{W}\) | Output power of a motor.
- G | Torque | \(T = \dfrac{33{,}000 \times \text{hp}}{6.28 \times \text{rpm}}\) | Pound-feet.
- G | Frequency | \(f = \dfrac{P \times n_{s}}{120}\) | P is poles, \(n_{s}\) is synchronous rpm.
- G | Watthour constant | \(K_{h} = \text{watthours per disk revolution}\) | With instrument transformers the primary \(K_{h}\) applies to the primary circuit.
  - ↳ | Primary watthour constant | \(K_{h,\text{primary}} = K_{h,\text{secondary}} \times \text{CT ratio} \times \text{VT ratio}\) | \(\text{primary energy} = \text{secondary energy} \times \text{CT ratio} \times \text{VT ratio}\) → \(K_{h,\text{primary}} = K_{h,\text{secondary}} \times \text{CT ratio} \times \text{VT ratio}\) | Meter on instrument transformers: the primary constant is bigger by both ratios. \(K_{h}\) on this line is the secondary \(K_{h}\), and the multiplier = CT \(\times\) VT.
- M | Meter demand from disk turns | \(\text{kW} = \dfrac{3.6 \times \text{revolutions} \times K_{h}}{\text{seconds}}\) | 3.6 is 3600 seconds per hour divided by 1000 W per kW. EEI Handbook.
  - ↳ | Primary kW with instrument transformers | \(\text{kW} = \dfrac{3.6 \times \text{revolutions} \times K_{h} \times \text{multiplier}}{\text{seconds}}\) | \(\text{kW}_{\text{secondary}} = \dfrac{3.6 \times \text{revolutions} \times K_{h}}{\text{seconds}}\) → \(\text{kW}_{\text{primary}} = \text{kW}_{\text{secondary}} \times \text{multiplier}\) | Same as the disk-turn line, times the instrument multiplier.
- M | Live-zero current to value | \(\text{value} = \text{low} + \dfrac{\text{mA} - 4}{16} \times \text{span}\) | 4 mA is the bottom of the range, 20 mA the top, so the loop covers 16 mA.
  - ↳ | Value to live-zero current | \(\text{mA} = 4 + 16 \times \dfrac{\text{value}}{\text{full scale}}\) | \(\text{value} = \dfrac{\text{mA} - 4}{16} \times \text{full scale}\) → \(16 \times \dfrac{\text{value}}{\text{full scale}} = \text{mA} - 4\) → \(\text{mA} = 4 + 16 \times \dfrac{\text{value}}{\text{full scale}}\) | For a range that starts at zero.
- M | Motor input power | \(P_{\text{in}} = \dfrac{P_{\text{out}}}{\text{efficiency}}\) | Efficiency as a decimal. Input is always bigger than output.

## Transformers {#fs-xfmr}

- M | Turns and voltage ratio | \(a = \dfrac{N_{H}}{N_{L}} = \dfrac{V_{H}}{V_{L}}\) | At no load, H is the high side and L is the low side.
  - ↳ | Instrument multiplier | \(\text{multiplier} = \text{CT ratio} \times \text{VT ratio}\) | \(\text{CT ratio} = \dfrac{I_{\text{pri}}}{I_{\text{sec}}}\) → \(\text{VT ratio} = \dfrac{V_{\text{pri}}}{V_{\text{sec}}}\) → \(\text{multiplier} = \text{CT ratio} \times \text{VT ratio}\) | Reading times multiplier gives the primary value.
  - ↳ | CT ratio | \(\text{CT ratio} = \dfrac{\text{rated primary}}{\text{rated secondary}}\) | rated primary current in place of H, rated secondary current in place of L | 1200:5 is a ratio of 240.
  - ↳ | VT ratio | \(\text{VT ratio} = \dfrac{\text{rated primary voltage}}{\text{rated secondary voltage}}\) | rated primary voltage in place of H, rated secondary voltage in place of L | 4200:120 is a ratio of 35.
  - ↳ | Winding-shift factor, wye-side ground fault | \(\text{shift factor} = \dfrac{\sqrt{3} \times V_{H}}{V_{L}}\) | \(\dfrac{V_{H}}{V_{L}}\) → \(\sqrt{3} \times \dfrac{V_{H}}{V_{L}}\) | For a wye-side ground fault seen by a delta-side phase element.
  - ↳ | Winding-shift factor, phase-to-phase fault | \(\text{shift factor} = 0.87 \times \dfrac{V_{H}}{V_{L}}\) | \(\dfrac{V_{H}}{V_{L}}\) → \(\dfrac{\sqrt{3}}{2} \times \dfrac{V_{H}}{V_{L}} \approx 0.87 \times \dfrac{V_{H}}{V_{L}}\) | 0.87 is \(\dfrac{\sqrt{3}}{2}\).
  - ↳ | CT tap voltage | \(V_{\text{tap}} = V_{\text{class}} \times \dfrac{\text{tap turns}}{\text{full turns}}\) | \(\dfrac{V_{\text{tap}}}{V_{\text{class}}} = \dfrac{\text{tap turns}}{\text{full turns}}\) → \(V_{\text{tap}} = V_{\text{class}} \times \dfrac{\text{tap turns}}{\text{full turns}}\) | The voltage rating scales with the turns in use.
- M | Current ratio | \(\dfrac{I_{L}}{I_{H}} = \dfrac{V_{H}}{V_{L}} = a\) | Current goes up as voltage goes down.
  - ↳ | CT secondary current | \(I_{\text{sec}} = \dfrac{I_{\text{pri}}}{\text{CT ratio}}\) | \(\text{CT ratio} = \dfrac{I_{\text{pri}}}{I_{\text{sec}}}\) → \(\text{CT ratio} \times I_{\text{sec}} = I_{\text{pri}}\) → \(I_{\text{sec}} = \dfrac{I_{\text{pri}}}{\text{CT ratio}}\) | CTR means the same ratio. Divide the primary current by it.
  - ↳ | Primary current from secondary | \(I_{p} = I_{s} \times \text{CTR}\) | \(I_{s} = \dfrac{I_{p}}{\text{CTR}}\) → \(I_{p} = I_{s} \times \text{CTR}\) | The turned-around CT line.
- M | Subtractive and additive polarity | \(\text{subtractive: } V_{H} - V_{L}\), \(\text{additive: } V_{H} + V_{L}\) | What the voltmeter reads across the jumper loop.
- M | Single-phase full-load current | \(I_{\text{FL}} = \dfrac{\text{kVA} \times 1000}{V}\) | Use the voltage of the winding you are on.
  - ↳ | Single-phase full-load current, kV form | \(I_{\text{FL}} = \dfrac{\text{kVA}}{\text{kV}}\) | \(I_{\text{FL}} = \dfrac{\text{kVA} \times 1000}{V}\) → \(V = \text{kV} \times 1000\) → \(I_{\text{FL}} = \dfrac{\text{kVA}}{\text{kV}}\) | Same as the volts form, with the 1000s cancelled.
- M | Three-phase full-load current | \(I_{\text{FL}} = \dfrac{\text{kVA} \times 1000}{\sqrt{3} \times V_{LL}}\) | Use that winding's own line-to-line voltage.
- M | Fault current from percent impedance | \(I_{\text{SC}} = \dfrac{I_{\text{FL}}}{Z\% / 100}\) | Estimate with a stiff source. Divide, do not multiply.
  - ↳ | Fault current with a source impedance | \(I_{\text{SC}} = \dfrac{I_{\text{FL}}}{Z_{\text{source, pu}} + Z_{\text{xfmr, pu}}}\) | \(I_{\text{SC}} = \dfrac{I_{\text{FL}}}{Z_{\text{pu}}}\) → \(Z_{\text{pu}} = Z_{\text{source, pu}} + Z_{\text{xfmr, pu}}\) → \(I_{\text{SC}} = \dfrac{I_{\text{FL}}}{Z_{\text{source, pu}} + Z_{\text{xfmr, pu}}}\) | Source and transformer are in series, so their per-unit impedances add.
  - ↳ | Fault current multiplier | \(\text{multiplier} = \dfrac{100}{Z\%}\) | \(I_{\text{SC}} = \dfrac{I_{\text{FL}}}{Z\% / 100}\) → \(\dfrac{1}{Z\% / 100} = \dfrac{100}{Z\%}\) → \(I_{\text{SC}} = I_{\text{FL}} \times \dfrac{100}{Z\%}\) | How many times full-load current flows into a bolted fault on a stiff source. 5% gives 20.
  - ↳ | Percent impedance from fault current | \(Z\% = \dfrac{I_{\text{FL}}}{I_{\text{SC}}} \times 100\) | \(I_{\text{SC}} = \dfrac{I_{\text{FL}}}{Z\% / 100}\) → \(\dfrac{Z\%}{100} = \dfrac{I_{\text{FL}}}{I_{\text{SC}}}\) → \(Z\% = \dfrac{I_{\text{FL}}}{I_{\text{SC}}} \times 100\) | Works backward from a stiff-source study number to the impedance it assumed.
  - ↳ | Source impedance per phase from fault current | \(Z_{\text{source}} = \dfrac{V_{LL}}{\sqrt{3} \times I_{\text{SC}}}\) | \(V = I \times Z\) → \(Z = \dfrac{V_{LN}}{I_{\text{SC}}}\) → \(V_{LN} = \dfrac{V_{LL}}{\sqrt{3}}\) → \(Z_{\text{source}} = \dfrac{V_{LL}}{\sqrt{3} \times I_{\text{SC}}}\) | Ohms per phase behind a point, from the three-phase bolted fault current there.
  - ↳ | Point-to-point f factor | \(f = \dfrac{Z_{\text{cable}}}{Z_{\text{source}}}\) | \(I_{\text{end}} = \dfrac{V_{LN}}{Z_{\text{source}} + Z_{\text{cable}}}\) → divide top and bottom by \(Z_{\text{source}}\) → the cable shows up only as the ratio \(f = \dfrac{Z_{\text{cable}}}{Z_{\text{source}}}\) | Cable ohms per phase over source ohms per phase. A long or small cable gives a big f.
  - ↳ | Point-to-point multiplier | \(M = \dfrac{1}{1 + f}\) | \(\dfrac{I_{\text{end}}}{I_{\text{start}}} = \dfrac{Z_{\text{source}}}{Z_{\text{source}} + Z_{\text{cable}}}\) → divide top and bottom by \(Z_{\text{source}}\) → \(M = \dfrac{1}{1 + f}\) | Always below 1. It is not \(1 - f\).
  - ↳ | Fault current at the end of a cable run | \(I_{\text{SC, end}} = M \times I_{\text{SC, start}}\) | \(M = \dfrac{I_{\text{SC, end}}}{I_{\text{SC, start}}}\) → \(I_{\text{SC, end}} = M \times I_{\text{SC, start}}\) | Quick estimate that adds ohm magnitudes directly. A full study adds R and X separately.
  - ↳ | Fault current with motor contribution | \(I_{\text{total}} = I_{\text{SC}} + k \times I_{\text{FL, motors}}\) | sources in parallel feed the same fault → their currents add → each motor feeds about \(\dfrac{I_{\text{FL}}}{X''}\) → \(k = \dfrac{1}{X''}\) | First-cycle estimate only. k comes from the cited practice, not from memory. Motor current dies out within a few cycles.

## Resistance, cable, temperature, insulation {#fs-resist}

- G | Resistance per 1000 ft | \(R_{1000\,\text{ft}} = R_{\text{measured}} \times \dfrac{1000}{L}\) | L is the length in feet. A run longer than 1000 ft reads more than its per-1000-ft value, so the factor is below 1.
  - ↳ | Resistance of a run | \(R_{\text{run}} = R_{1000\,\text{ft}} \times \dfrac{L}{1000}\) | \(R_{1000\,\text{ft}} = R_{\text{measured}} \times \dfrac{1000}{L}\) → \(R_{\text{measured}} = R_{1000\,\text{ft}} \times \dfrac{L}{1000}\) → \(R_{\text{run}} = R_{1000\,\text{ft}} \times \dfrac{L}{1000}\) | The same relation turned around.
- M | Copper winding resistance with temperature | \(R_{2} = R_{1} \times \dfrac{234.5 + T_{2}}{234.5 + T_{1}}\) | Degrees C. The constant for aluminum is 225. A hotter winding reads higher.
  - ↳ | Aluminum winding resistance with temperature | \(R_{2} = R_{1} \times \dfrac{225 + T_{2}}{225 + T_{1}}\) | \(R \propto 225 + T\) → \(\dfrac{R_{2}}{R_{1}} = \dfrac{225 + T_{2}}{225 + T_{1}}\) → \(R_{2} = R_{1} \times \dfrac{225 + T_{2}}{225 + T_{1}}\) | Same shape as copper with 225 in place of 234.5 (IEEE C57.12.90-2021 §5.2). Alloyed Al can differ, use the question's value.
- M | Insulation resistance to a reference temperature | \(R_{c} = R_{a} \times K\) | K comes from the correction table in the standard, not from a formula. Hotter insulation reads lower.
  - ↳ | Insulation resistance, halving rule | \(R_{\text{ref}} = R_{\text{read}} \times 2^{(T_{\text{read}} - T_{\text{ref}}) / 10}\) | \(K = 2^{(T_{\text{read}} - T_{\text{ref}}) / 10}\) → \(R_{\text{ref}} = R_{\text{read}} \times K\) | Rule of thumb: IR halves for every 10 °C rise. Use it only when the question gives the rule.
- M | Polarization index | \(\text{PI} = \dfrac{R_{10\,\text{min}}}{R_{1\,\text{min}}}\) | Ratio of two readings at the same temperature.
- M | Dielectric absorption ratio | \(\text{DAR} = \dfrac{R_{60\,\text{s}}}{R_{30\,\text{s}}}\) | Ratio of two readings at the same temperature.
- M | Reflection coefficient | \(\rho = \dfrac{Z_{d} - Z_{o}}{Z_{d} + Z_{o}}\) | \(Z_{o}\) is the cable's impedance and \(Z_{d}\) is what the pulse meets. Positive is an open-type fault, negative is a short-type fault.
- M | Power factor and dissipation factor | \(\text{PF} = \sin \delta\), \(\text{DF} = \tan \delta\), and for a small \(\delta\), \(\sin \delta \approx \tan \delta \approx \delta\) in radians | Insulation test results. \(\delta\) is the loss angle.

## Units and conversions {#fs-units}

- M | Unit prefixes | \(\text{m} = 10^{-3},\ \mu = 10^{-6},\ \text{n} = 10^{-9},\ \text{k} = 10^{3},\ \text{M} = 10^{6},\ \text{G} = 10^{9}\) | The reactance lines want henries and farads, so convert milli and micro first.
  - ↳ | Gigohms and megohms | \(1\ \text{G}\Omega = 1000\ \text{M}\Omega\) | \(\text{G} = 10^{9},\ \text{M} = 10^{6}\) → \(\dfrac{10^{9}}{10^{6}} = 10^{3}\) | Going to the bigger unit, divide by 1000.
  - ↳ | Microfarads and nanofarads | \(1\ \mu\text{F} = 1000\ \text{nF}\) | \(\mu = 10^{-6},\ \text{n} = 10^{-9}\) → \(\dfrac{10^{-6}}{10^{-9}} = 10^{3}\) | Going to the smaller unit, multiply by 1000.
  - ↳ | Milliohms and microohms | \(1\ \text{m}\Omega = 1000\ \mu\Omega\) | \(\text{m} = 10^{-3},\ \mu = 10^{-6}\) → \(\dfrac{10^{-3}}{10^{-6}} = 10^{3}\) | Going to the bigger unit, divide by 1000.
  - ↳ | Hours to minutes | \(\text{minutes} = \text{hours} \times 60\) | one hour is 60 minutes | A Class number is in hours.
- M | Fahrenheit from Celsius | \(^{\circ}\text{F} = 1.8 \times {}^{\circ}\text{C} + 32\) | For a temperature, not a difference.
  - ↳ | Temperature difference, Fahrenheit from Celsius | \(\Delta T_{^{\circ}\text{F}} = 1.8 \times \Delta T_{^{\circ}\text{C}}\) | \(T_{2,^{\circ}\text{F}} = 1.8\,T_{2,^{\circ}\text{C}} + 32\) → \(T_{1,^{\circ}\text{F}} = 1.8\,T_{1,^{\circ}\text{C}} + 32\) → \(\Delta T_{^{\circ}\text{F}} = 1.8 \times \Delta T_{^{\circ}\text{C}}\) | No +32 for a rise or a difference.

## Percent windows, margins and settings {#fs-rules}

- M | Average of readings | \(\text{average} = \dfrac{a + b + c}{3}\) | Sum of the readings over how many there are.
  - ↳ | Bushing temperature estimate | \(T_{\text{bushing}} \approx \dfrac{T_{\text{ambient}} + T_{\text{top oil}}}{2}\) | \(\text{average of two} = \dfrac{T_{1} + T_{2}}{2}\) → \(T_{\text{bushing}} \approx \dfrac{T_{\text{ambient}} + T_{\text{top oil}}}{2}\) | Average of two temperatures.
- M | Setting as a multiple | \(\text{result} = \text{multiple} \times \text{reference}\) | A pickup, inrush, or rating written as a multiple of a reference current. The multiple comes from the question or the cited rule.
  - ↳ | Percent of a rating | \(\text{value} = \text{percent} \times \text{rating}\) | \(\text{percent} = \dfrac{\text{part}}{\text{whole}} \times 100\) → \(\text{part} = \dfrac{\text{percent}}{100} \times \text{whole}\) → \(\text{value} = \text{percent} \times \text{rating}\) | Write the percent as a decimal first (75% is 0.75). The percent itself comes from the standard or the nameplate.
  - ↳ | Percent above or below a value | \(\text{value} \times (1 - p) \text{ to } \text{value} \times (1 + p)\) | \(\text{value} + p \times \text{value} = \text{value} \times (1 + p)\) → \(\text{value} - p \times \text{value} = \text{value} \times (1 - p)\) | p is the percent as a decimal. Use the minus side for the low end and the plus side for the high end.
  - ↳ | Maintenance interval from the matrix | \(\text{adjusted interval} = \text{base interval} \times \text{matrix factor}\) | matrix factor in place of multiple, base interval in place of reference | The matrix factor comes from the standard's reliability and condition table.
  - ↳ | Relay reference current | \(I_{r} = \text{setting} \times \text{plug}\) | setting in place of multiple, plug rating in place of reference | A breaker's long-time setting times the plug rating.
  - ↳ | Percent of full scale | \(\text{error} = \text{accuracy} \times \text{full scale}\) | accuracy in place of multiple, full scale in place of reference | A class given as a percent of full scale is the same number of amperes everywhere on the scale.
  - ↳ | Discharge resistor sizing | \(R = k \times V\) | k in place of multiple, test voltage in place of reference | k in ohms per volt (or per kilovolt) comes from the cited rule. V is the test or line voltage.
  - ↳ | Flag line for cell resistance | \(\text{flag above} = \max\left((1 + p) \times \text{average},\ \text{average} + \delta\right)\) | \((1 + p) \times \text{average}\) → \(\text{average} + \delta\) → \(\text{flag above} = \max\left((1 + p) \times \text{average},\ \text{average} + \delta\right)\) | p is a percent as a decimal and \(\delta\) is a fixed step in the same unit. The larger of the two is the flag.
  - ↳ | Purge volume | \(\text{purge gas} = \text{volume changes} \times \text{enclosure volume}\) | volume changes in place of multiple, enclosure volume in place of reference | The number of changes comes from the standard.
  - ↳ | Grounded time after a test | \(t_{\text{grounded}} \ge k \times t_{\text{applied}}\) | k in place of multiple, applied time in place of reference | k comes from the cited rule. Stay grounded at least that many times as long as the voltage was on.
- M | Investigation line from the lowest reading | \(\text{investigate line} = \text{lowest} \times (1 + \text{allowed deviation})\) | The allowed deviation comes from the cited rule, as a decimal. A reading above the line gets investigated.
  - ↳ | Deviation from the lowest reading | \(\text{investigate if } (\text{reading} - \text{lowest}) > \text{allowed deviation} \times \text{lowest}\) | \(\text{reading} > \text{lowest} \times (1 + \text{allowed deviation})\) → \(\text{reading} - \text{lowest} > \text{allowed deviation} \times \text{lowest}\) | Same test as the investigation line, written as a difference.
- M | Cumulative time | \(t_{n} = t_{n-1} + \text{interval}_{n}\) | Running total of the test schedule.
- M | Test voltage from the rated voltage | \(V_{\text{test}} = a + b \times V_{\text{rated}}\) | A fixed offset plus a multiple of the rating. The numbers come from the cited rule.
- M | Derating for ambient | \(\text{reduction} = \text{rate per }^{\circ}\text{C} \times (T_{\text{amb}} - T_{\text{reference}})\) | Only for ambient above the reference.
- M | Temperature limit scaled by load | \(T_{\text{limit}} = (T_{\text{rated total}} - T_{\text{rated amb}}) \times \left(\dfrac{I_{\text{meas}}}{I_{\text{rated}}}\right)^{n} + T_{\text{amb}}\) | Allowed rise at the rated current, scaled by the load ratio to the power n, plus today's ambient.

## Per unit and fault current {#fs-fault}

- M | Per-unit value | \(\text{per unit} = \dfrac{\text{actual}}{\text{base}}\) | Every per-unit number is the real value over its own base. 1.0 pu is the base itself.
  - ↳ | Per unit from percent | \(\text{per unit} = \dfrac{\text{percent}}{100}\) | \(100\% = 1.0\ \text{pu}\) → \(\text{per unit} = \dfrac{\text{percent}}{100}\) | 5.75% is 0.0575 pu. A fault current divides by this number; it does not multiply by the percent.
  - ↳ | Volts per hertz in per unit | \(V/\text{Hz (pu)} = \dfrac{V_{\text{pu}}}{f_{\text{pu}}}\) | \(V_{\text{pu}} = \dfrac{V}{V_{\text{base}}}\) → \(f_{\text{pu}} = \dfrac{f}{f_{\text{base}}}\) → \(V/\text{Hz (pu)} = \dfrac{V_{\text{pu}}}{f_{\text{pu}}}\) | Put the voltage and the frequency each on their own base before dividing.
  - ↳ | Volts per hertz against rated | \(\dfrac{V / f_{\text{actual}}}{V / f_{\text{rated}}} = \dfrac{f_{\text{rated}}}{f_{\text{actual}}}\) | \(\dfrac{V / f_{\text{actual}}}{V / f_{\text{rated}}}\) → \(\dfrac{1 / f_{\text{actual}}}{1 / f_{\text{rated}}} = \dfrac{f_{\text{rated}}}{f_{\text{actual}}}\) | Same voltage on a lower frequency raises volts per hertz by the frequency ratio.
  - ↳ | Ohms from per unit | \(Z_{\Omega} = Z_{\text{pu}} \times Z_{\text{base}}\) | \(Z_{\text{pu}} = \dfrac{Z_{\Omega}}{Z_{\text{base}}}\) → \(Z_{\Omega} = Z_{\text{pu}} \times Z_{\text{base}}\) | Per unit times the base gives real ohms.
  - ↳ | Per-unit impedance on a new MVA base | \(Z_{\text{new}} = Z_{\text{old}} \times \dfrac{S_{\text{new}}}{S_{\text{old}}}\) | \(Z_{\text{new}} \times Z_{\text{base,new}} = Z_{\text{old}} \times Z_{\text{base,old}}\) → \(Z_{\text{new}} = Z_{\text{old}} \times \dfrac{Z_{\text{base,old}}}{Z_{\text{base,new}}}\) → \(Z_{\text{base}} = \dfrac{V^{2}}{S}\) → \(\dfrac{Z_{\text{base,old}}}{Z_{\text{base,new}}} = \dfrac{S_{\text{new}}}{S_{\text{old}}}\) | Same base voltage on both. Ohms stay the same, only the base moves.
  - ↳ | Per-unit impedance on a new MVA and voltage base | \(Z_{\text{new}} = Z_{\text{old}} \times \dfrac{S_{\text{new}}}{S_{\text{old}}} \times \left(\dfrac{V_{\text{old}}}{V_{\text{new}}}\right)^{2}\) | \(Z_{\text{new}} = Z_{\text{old}} \times \dfrac{Z_{\text{base,old}}}{Z_{\text{base,new}}}\) → \(Z_{\text{base}} = \dfrac{V^{2}}{S}\) → \(\dfrac{V_{\text{old}}^{2} / S_{\text{old}}}{V_{\text{new}}^{2} / S_{\text{new}}} = \dfrac{S_{\text{new}}}{S_{\text{old}}} \times \left(\dfrac{V_{\text{old}}}{V_{\text{new}}}\right)^{2}\) | Same idea when the base voltage also changes. The voltage ratio is squared.
  - ↳ | Source impedance in per unit | \(Z_{\text{source, pu}} = \dfrac{\text{MVA}_{\text{base}}}{\text{MVA}_{\text{fault}}}\) | \(Z_{\text{source}} = \dfrac{V^{2}}{\text{MVA}_{\text{fault}}}\) → \(Z_{\text{source, pu}} = \dfrac{V^{2} / \text{MVA}_{\text{fault}}}{V^{2} / \text{MVA}_{\text{base}}} = \dfrac{\text{MVA}_{\text{base}}}{\text{MVA}_{\text{fault}}}\) | A stiffer source (bigger fault MVA) has a smaller per-unit impedance.
  - ↳ | Generator fault current from reactance | \(I_{f} = \dfrac{I_{\text{rated}}}{X''_{d}}\) | \(I_{\text{pu}} = \dfrac{V_{\text{pu}}}{X_{\text{pu}}}\) → \(V_{\text{pu}} = 1.0\) → \(I_{f} = I_{\text{rated}} \times \dfrac{1.0}{X''_{d}} = \dfrac{I_{\text{rated}}}{X''_{d}}\) | Per unit on the machine's own base. Use the subtransient reactance for the first cycles.
  - ↳ | Motor subtransient reactance from locked-rotor current | \(X'' = \dfrac{1}{I_{\text{LR, pu}}}\) | \(I_{\text{pu}} = \dfrac{V_{\text{pu}}}{X_{\text{pu}}}\) → at standstill on rated voltage, \(V_{\text{pu}} = 1.0\) and the current is locked-rotor current → \(X'' = \dfrac{1}{I_{\text{LR, pu}}}\) | On the motor's own base. Locked-rotor current of 6 times full load gives about 0.17 pu.
  - ↳ | Fault current from series reactances | \(I_{f} = \dfrac{I_{\text{base}}}{X_{\text{gen}} + X_{\text{xfmr}}}\) | \(I_{\text{pu}} = \dfrac{1.0}{X_{\text{gen}} + X_{\text{xfmr}}}\) → \(I_{f} = \dfrac{I_{\text{base}}}{X_{\text{gen}} + X_{\text{xfmr}}}\) | Both reactances in per unit on one base.
  - ↳ | Per-unit fault current | \(I_{f,\text{pu}} = \dfrac{V_{f}}{Z_{1}}\) | \(I_{\text{pu}} = \dfrac{V_{\text{pu}}}{Z_{\text{pu}}}\) → \(I_{f,\text{pu}} = \dfrac{V_{f}}{Z_{1}}\) | \(V_{f}\) is the prefault voltage in per unit, usually 1.0. \(Z_{1}\) is the positive-sequence impedance.
  - ↳ | Fault current in amperes from per unit | \(I_{f} = I_{f,\text{pu}} \times I_{\text{base}}\) | \(I_{\text{pu}} = \dfrac{I}{I_{\text{base}}}\) → \(I = I_{\text{pu}} \times I_{\text{base}}\) | Per unit times the base current.
- M | Asymmetry factor | \(\text{factor} = \sqrt{1 + 2 e^{-2 \pi / (X/R)}}\) | Multiplies the symmetrical current to give total rms current one half cycle after fault inception. Higher X/R means more offset.
  - ↳ | Total current with offset | \(I_{\text{total}} = \text{factor} \times I_{\text{sym}}\) | \(\text{factor} = \dfrac{I_{\text{total}}}{I_{\text{sym}}}\) → \(I_{\text{total}} = \text{factor} \times I_{\text{sym}}\) | Symmetrical current times the asymmetry factor.
- M | Sequence currents in a ground fault | \(I_{1} = I_{2} = I_{0} = \dfrac{V_{f}}{Z_{1} + Z_{2} + Z_{0}}\) | Series networks, one shared current. The faulted phase carries three of them.
  - ↳ | Line-to-ground fault current | \(I_{LG} = \dfrac{3 \times V_{LN}}{Z_{1} + Z_{2} + Z_{0} + 3 Z_{G}}\) | \(I_{1} = \dfrac{V_{LN}}{Z_{1} + Z_{2} + Z_{0} + 3 Z_{G}}\) → \(I_{LG} = 3 \times I_{1}\) | The three sequence networks sit in series. Ground impedance counts three times.
  - ↳ | Line-to-ground fault in per unit | \(I_{LG} = \dfrac{3 \times V_{f}}{Z_{1} + Z_{2} + Z_{0}}\) | \(I_{1} = I_{2} = I_{0} = \dfrac{V_{f}}{Z_{1} + Z_{2} + Z_{0}}\) → \(I_{a} = I_{1} + I_{2} + I_{0} = 3 \times I_{1}\) | Same fault with no ground impedance, in per unit.
- M | Positive-sequence current, line-to-line fault | \(I_{1} = \dfrac{V_{f}}{Z_{1} + Z_{2}}\) | Positive and negative networks in series.
  - ↳ | Line-to-line fault current | \(I_{LL} = \dfrac{\sqrt{3}}{2} \times I_{3\phi} \approx 0.87 \times I_{3\phi}\) | \(Z_{1} = Z_{2}\) → \(I_{LL} = \dfrac{V_{LL}}{Z_{1} + Z_{2}} = \dfrac{\sqrt{3} \times V_{LN}}{2 Z_{1}}\) → \(I_{3\phi} = \dfrac{V_{LN}}{Z_{1}}\) → \(I_{LL} = \dfrac{\sqrt{3}}{2} \times I_{3\phi} \approx 0.87 \times I_{3\phi}\) | Assumes \(Z_{1} = Z_{2}\). A line-to-line fault is about 87% of the three-phase one.
  - ↳ | Line current from a sequence current | \(I_{\text{line}} = \sqrt{3} \times I_{1}\) | \(I_{2} = -I_{1},\ I_{0} = 0\) → \(I_{b} = a^{2} I_{1} + a I_{2} = (a^{2} - a)\, I_{1}\) → \(a^{2} - a = -j\sqrt{3}\) → \(\lvert I_{b} \rvert = \sqrt{3} \times I_{1}\) | For a line-to-line fault, the phase currents are equal and opposite and have this size.
- M | Zero-sequence current | \(I_{0} = \dfrac{I_{a} + I_{b} + I_{c}}{3}\) | Phasor sum, not a plain sum. The residual current in the ground return is three times it.
  - ↳ | Residual current | \(I_{\text{residual}} = I_{a} + I_{b} + I_{c} = 3 I_{0}\) | \(I_{0} = \dfrac{I_{a} + I_{b} + I_{c}}{3}\) → \(3 I_{0} = I_{a} + I_{b} + I_{c}\) | What a residual CT connection measures.

## CTs, VTs and protective relays {#fs-relay}

- M | Inverse-time relay curve | \(t = \text{TD} \times \left(\dfrac{A}{M^{p} - 1} + B\right)\) | Curve-family form. A, B and p are the curve's constants and TD is the dial. M is the multiple of pickup.
  - ↳ | Time multiplier curve | \(t = \text{TMS} \times f(M)\) | \(f(M) = \dfrac{A}{M^{p} - 1} + B\) → \(t = \text{TMS} \times f(M)\) | The curve gives the time at TMS = 1. Multiply it by the time multiplier setting.
- M | Reset time | \(t_{\text{reset}} = \text{TD} \times \dfrac{t_{r}}{\lvert M^{2} - 1 \rvert}\) | For a multiple below 1. \(t_{r}\) is the curve's reset constant.
- M | Definite time | \(t = \text{set delay for every current above pickup}\) | A flat delay, with no curve.
- M | Varying current in a relay | \(\sum \dfrac{\Delta t}{t(M)} = 1 \text{ at trip}\) | Each slice of time uses up its share of the curve. Trip happens when the shares sum to 1.
- M | I-squared-t band | \(I^{2} t = \text{constant}\) | On this band, doubling the current cuts the time to a quarter.
- M | Two-winding differential currents | \(I_{op} = \lvert I_{W1} + I_{W2} \rvert\), \(I_{rt} = \dfrac{\lvert I_{W1} \rvert + \lvert I_{W2} \rvert}{2}\) | Currents are taken into the zone. A through-fault cancels in the first and shows in the second.
- M | Differential trip rule | \(\text{trip if } I_{op} > \text{minimum and } I_{op} > k \times I_{rt}\) | k is the slope setting. Both tests must be met.
  - ↳ | Differential restraint | \(\text{restrain if } I_{op} \le k \times I_{rt}\) | \(I_{op} > k \times I_{rt}\) → \(I_{op} \le k \times I_{rt}\) | The opposite of the slope test.
- M | CT voltage with remanence | \(V_{\text{req}} = \dfrac{V_{\text{base}}}{1 - \text{remanence (pu)}}\) | Remanent flux uses up part of the CT's room before saturation.
- M | Coordination margin | \(\text{margin} = t_{\text{upstream}} - t_{\text{downstream}}\) | Time between the two devices at the same fault current.
  - ↳ | Coordination interval, required time | \(t_{\text{required}} = t_{\text{downstream}} + \text{margin}\) | \(\text{margin} = t_{\text{upstream}} - t_{\text{downstream}}\) → \(t_{\text{upstream}} = t_{\text{downstream}} + \text{margin}\) | The upstream device must be at least this slow.
- M | Fuse clearing estimate | \(t_{\text{clear}} \approx 1.10 \times t_{\text{melt}} + 0.004\ \text{s}\) | Rule of thumb from melt time to total clearing time (IEEE 1584-2018 §6.9.2). Only when only the average melt curve exists; otherwise use the maker's total clearing curve.
- M | Relay loss-of-field mho | \(\text{far edge} = \text{offset} + \text{diameter} = \dfrac{X'_{d}}{2} + X_{d}\) | The circle's far edge on the impedance plane.
- M | Relay distance reach | \(\text{reach} = k \times X_{d} + X_{s}\), \(\text{offset} = X_{s}\) | Set from the machine reactance and the system reactance behind it. k comes from the cited rule.
- M | Negative-sequence heating | \(I_{2}^{2} \times t = K\) | K is the machine's constant for negative-sequence heating.
- M | Continuous negative-sequence capability | \(I_{2,\text{cont}}\ (\%) = a - \dfrac{\text{MVA} - b}{c}\) | a, b and c come from the machine standard's table for the cooling type and size.
- M | Secondary voltage and uncovered fraction | \(V_{\text{sec}} = \dfrac{V_{LN}}{\text{ratio}}\), \(\text{uncovered fraction} = \dfrac{V_{\text{pickup}}}{V_{\text{sec}}}\) | A pickup above the secondary voltage leaves part of the line uncovered.

## Grounding and soil {#fs-ground}

- M | Wenner soil resistivity | \(\rho = 2 \pi a R\) | a is the probe spacing and R is the meter reading. Shallow probes only.
- M | Touch voltage limit form | \(E_{\text{touch50}} = \dfrac{(1000 + 1.5\, C_{s} \rho_{s}) \times 0.116}{\sqrt{t}}\) | Body-current form for a 50 kg person. \(C_{s}\) is the surface-layer factor and t is the shock time. IEEE 80-2013 Eq. 32.
- M | Fall-of-potential probe placement | \(d_{\text{potential}} = 0.62 \times d_{\text{current}}\) | Put the voltage probe at this share of the way to the current probe. IEEE 81-2012 §8.2.2.4. Assumes uniform soil and a far current probe.
- M | Three-point ground test | \(r_{1} = \dfrac{r_{12} + r_{13} - r_{23}}{2}\) | Three rods tested two at a time. Subtracting the third pair leaves twice the first rod.
- M | Slope method | \(\mu = \dfrac{R_{3} - R_{2}}{R_{2} - R_{1}}\) | Three readings at set probe positions. The result goes to a table to find the probe spacing.
- M | Driven-rod spacing | \(\text{minimum spacing} = d_{1} + d_{2}\) | Sum of the two depths driven, so the rods do not share their earth.

## Batteries {#fs-batt}

- M | Battery capacity from discharge time | \(\text{capacity}\ \% = \dfrac{t_{\text{actual}}}{t_{\text{rated}}} \times K_{t} \times 100\) | \(K_{t}\) is the temperature correction factor.
- M | String voltage from cell voltage | \(V_{\text{string}} = \text{V per cell} \times \text{cells}\) | Cells in series add their voltages.
  - ↳ | Cells from a string voltage | \(\text{cells} = \dfrac{V_{\text{max system}}}{V_{\text{equalize per cell}}}\), \(V_{\text{min per cell}} = \dfrac{V_{\text{min battery}}}{\text{cells}}\) | \(V_{\text{string}} = \text{V per cell} \times \text{cells}\) → \(\text{cells} = \dfrac{V_{\text{string}}}{\text{V per cell}}\) → \(\text{V per cell} = \dfrac{V_{\text{string}}}{\text{cells}}\) | Divide the string limit by the per-cell voltage. Round the cell count to a whole number.
- M | Open-circuit voltage from specific gravity | \(\text{OCV} = \text{SG} + 0.845\) | Per cell, lead-acid. IEEE 450-2020 Annex A.
- M | Specific gravity temperature correction | \(\text{SG}_{\text{corrected}} = \text{reading} + 0.001 \times \dfrac{T - 77}{3}\) | Degrees F. IEEE 450-2020 Annex B: 0.001 per 3 °F from 77 °F, added when the cell is hot.
- M | Terminal temperature rise | \(\text{rise} = T_{\text{terminal}} - T_{\text{ambient}}\) | Same units for both.

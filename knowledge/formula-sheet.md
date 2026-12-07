# Formula sheet (in-app panel) {#formula-sheet}

Source for the Formulas button. Written for Neta Nerd in our own layout and wording. Formulas only: no limits, no acceptance numbers, no standard text.

Each row is `- TAG | name | formula | note`. TAG is `G` or `M`.

- `G` = GIVEN. The relationship is printed on the NETA Official Electrical Formulae Sheet (updated June 29, 2017, the version NETA links from its Exam Preparation page). See [Math you do not get for free](#/study/math.md/not-on-sheet).
- `M` = NOT GIVEN. You have to memorize it or rebuild it. Rearrangements and combinations of given lines count as not given, because the sheet does not print the rearranged form.

## Basics: Ohm's law, power, accuracy {#fs-basics}

- G | Ohm's law | \(V = I \times R\) | Two of V, I, R fix the third.
- G | DC power | \(P = I \times V\) | Watts from volts and amperes.
- G | Power in a resistance | \(P = I^{2} \times R\) | Heat in a resistor.
- M | Power from voltage and resistance | \(P = \dfrac{V^{2}}{R}\) | Same heat, written with voltage.
- G | Percent accuracy | \(\%\ \text{accuracy} = \dfrac{\text{actual} - \text{specified}}{\text{specified}} \times 100\) | Sign tells you high or low.
- G | Sine wave peak | \(V_{\text{peak}} = \sqrt{2} \times V_{\text{rms}}\) | A meter reads rms.
- M | Series resistances | \(R_{T} = R_{1} + R_{2} + \cdots\) | Same current through every element.
- M | Parallel resistances | \(\dfrac{1}{R_{T}} = \dfrac{1}{R_{1}} + \dfrac{1}{R_{2}} + \cdots\) | Two branches: \(R_{T} = \dfrac{R_{1} R_{2}}{R_{1} + R_{2}}\). The total is below the smallest branch.

## AC reactance and impedance {#fs-ac}

- G | Inductive reactance | \(X_{L} = 2 \pi f L\) | f in hertz, L in henries. Convert mH first.
- G | Capacitive reactance | \(X_{C} = \dfrac{1}{2 \pi f C}\) | f in hertz, C in farads. Convert µF first.
- G | Series impedance (series R, L, C circuit only) | \(Z = \sqrt{R^{2} + (X_{L} - X_{C})^{2}}\) | Net reactance is \(X_{L} - X_{C}\). Not for parallel branches.
- G | Current from impedance | \(V = I \times Z\) | Rearrange for \(I = V / Z\).
- M | Which way current swings | ELI and ICE | Inductive: current lags voltage (lagging PF). Capacitive: current leads voltage (leading PF).
- G | Series resonance | \(f_{0} = \dfrac{1}{2 \pi \sqrt{L C}}\) | At resonance \(X_{L} = X_{C}\), so \(Z = R\).

## Power and power factor (single phase) {#fs-power}

- G | Real power | \(P = V \times I \times \cos \theta\) | \(\cos \theta\) is the power factor.
- G | Power factor | \(\cos \theta = \dfrac{R}{Z} = \dfrac{\text{watts}}{\text{volt-amperes}} = \dfrac{\text{kW}}{\text{kVA}}\) | Lagging or leading comes from the sign of net reactance.
- M | Apparent power | \(S = V \times I\) | Volt-amperes, not watts.
- M | Power triangle | \(S = \sqrt{P^{2} + Q^{2}}\) | S in kVA, P in kW, Q in kvar.
- M | Reactive power from S and P | \(Q = \sqrt{S^{2} - P^{2}}\) | Use when no angle is given.
- M | Reactive power from the angle | \(Q = P \times \tan \theta = S \times \sin \theta\) | Needs the angle in degrees mode.

## Three-phase power, wye and delta {#fs-three}

- G | Three-phase apparent power | \(\text{VA} = \sqrt{3} \times V \times I\) | V is line to line, I is line current.
- G | Real power from kVA | \(\text{kW} = \text{kVA} \times \text{PF}\) | Same as \(P = S \times \text{PF}\).
- M | Three-phase real power | \(P = \sqrt{3} \times V_{LL} \times I_{L} \times \text{PF}\) | The two given lines combined.
- M | Three-phase line current | \(I_{L} = \dfrac{P}{\sqrt{3} \times V_{LL} \times \text{PF}}\) | Drop the \(\sqrt{3}\) and you have the single-phase answer.
- G | Line-to-line voltage | \(V_{LL} = \sqrt{3} \times V_{LN}\) | \(\sqrt{3} \approx 1.732\).
- G | Balanced wye | \(V_{\text{line}} = \sqrt{3} \times V_{\text{phase}}\) and \(I_{\text{line}} = I_{\text{phase}}\) | Line to neutral is the phase voltage.
- G | Balanced delta | \(V_{\text{line}} = V_{\text{phase}}\) and \(I_{\text{line}} = \sqrt{3} \times I_{\text{phase}}\) | Each winding sees the full line voltage.

## Capacitors, motors, meters {#fs-misc}

- G | Capacitance from reactive power | \(C = \dfrac{\text{VAR}}{2 \pi f V^{2}}\) | Farads, with V in volts.
- G | Capacitor kvar from reactance | \(\text{kVAR} = \dfrac{\text{kV}^{2} \times 1000}{X_{C}}\) | Enter kilovolts, not volts.
- G | Capacitor kvar at another voltage | \(\text{kVAR}_{1} = \text{kVAR}_{2} \times \left(\dfrac{\text{kV}_{1}}{\text{kV}_{2}}\right)^{2}\) | The ratio is squared.
- G | Horsepower | \(1\ \text{hp} = 746\ \text{W}\) | Output power of a motor.
- G | Torque | \(T = \dfrac{33{,}000 \times \text{hp}}{6.28 \times \text{rpm}}\) | Pound-feet.
- G | Frequency | \(f = \dfrac{P \times n_{s}}{120}\) | P is poles, \(n_{s}\) is synchronous rpm.
- G | Watthour constant | \(K_{h} = \text{watthours per disk revolution}\) | With instrument transformers the primary \(K_{h}\) applies to the primary circuit.
- M | Meter demand from disk turns | \(\text{kW} = \dfrac{3.6 \times \text{revolutions} \times K_{h}}{\text{seconds}}\) | 3.6 is 3600 seconds per hour divided by 1000 W per kW.

## Transformers {#fs-xfmr}

- M | Turns and voltage ratio | \(a = \dfrac{N_{H}}{N_{L}} = \dfrac{V_{H}}{V_{L}}\) | At no load, H is the high side and L is the low side.
- M | Current ratio | \(\dfrac{I_{L}}{I_{H}} = \dfrac{V_{H}}{V_{L}} = a\) | Current goes up as voltage goes down.
- M | Single-phase full-load current | \(I_{\text{FL}} = \dfrac{\text{kVA} \times 1000}{V}\) | Use the voltage of the winding you are on.
- M | Three-phase full-load current | \(I_{\text{FL}} = \dfrac{\text{kVA} \times 1000}{\sqrt{3} \times V_{LL}}\) | Use that winding's own line-to-line voltage.
- M | Fault current from percent impedance | \(I_{\text{SC}} = \dfrac{I_{\text{FL}}}{Z\% / 100}\) | Estimate with a stiff source. Divide, do not multiply.

## Resistance, cable, temperature, insulation {#fs-resist}

- G | Resistance per 1000 ft | \(R_{1000\,\text{ft}} = R_{\text{measured}} \times \dfrac{1000}{L}\) | L is the length in feet. A run longer than 1000 ft reads more than its per-1000-ft value, so the factor is below 1.
- M | Resistance of a run | \(R_{\text{run}} = R_{1000\,\text{ft}} \times \dfrac{L}{1000}\) | The same relation turned around.
- M | Copper winding resistance with temperature | \(R_{2} = R_{1} \times \dfrac{234.5 + T_{2}}{234.5 + T_{1}}\) | Degrees C. The constant for aluminum is 225. A hotter winding reads higher.
- M | Insulation resistance to a reference temperature | \(R_{c} = R_{a} \times K\) | K comes from the correction table in the standard, not from a formula. Hotter insulation reads lower.
- M | Polarization index | \(\text{PI} = \dfrac{R_{10\,\text{min}}}{R_{1\,\text{min}}}\) | Ratio of two readings at the same temperature.
- M | Dielectric absorption ratio | \(\text{DAR} = \dfrac{R_{60\,\text{s}}}{R_{30\,\text{s}}}\) | Ratio of two readings at the same temperature.

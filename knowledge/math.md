# Math you do not get for free {#not-on-sheet}

*Level: II*

The certification exam shows a one-page formula sheet on screen. This bank follows the official NETA Electrical Formulae Sheet, updated June 29, 2017. It is linked from NETA’s exam-preparation page: https://www.netaworld.org/certification-exam/exam-preparation686

An older one-page PDF, from the previous exam-preparation address, is an incomplete excerpt. It stops after the power-factor line and drops the rest of the official sheet. Study the June 29, 2017 sheet.

Printed on that official sheet:

- DC: \(V = I R\), \(P = I V\)
- Percent accuracy: \(\frac{\text{actual} - \text{specified}}{\text{specified}} \times 100\%\)
- Sine wave: \(V_{\mathrm{peak}} = \sqrt{2} \times V_{\mathrm{rms}}\)
- \(V_{\mathrm{LL}} = \sqrt{3} \times V_{\mathrm{LN}}\)
- \(V = I Z\)
- \(X_{L} = 2 \pi f L\)
- \(X_{C} = \frac{1}{2 \pi f C}\)
- \(Z = \sqrt{R^{2} + (X_{L} - X_{C})^{2}}\)
- \(P = V I \cos \theta = I^{2} R\)
- \(\cos \theta = R/Z = \text{power factor} = \frac{\text{watts}}{\text{volt-amperes}} = \mathrm{kW}/\mathrm{kVA}\)
- Three-phase: \(\mathrm{VA} = \sqrt{3} \times V \times I\), and \(\mathrm{kW} = \mathrm{kVA} \times \mathrm{PF}\)
- Balanced delta: line current = `1.732 ×` phase current, and line voltage = phase voltage
- Balanced wye: line current = phase current, and line voltage = `1.732 ×` phase voltage
- \(1\ \mathrm{hp} = 746\ \mathrm{W}\)
- Torque: \(\frac{33{,}000 \times \mathrm{hp}}{6.28 \times \mathrm{rpm}}\) (pound-feet)
- Resistance per 1000 ft: \(R_{\text{per 1000 ft}} = R_{\mathrm{measured}} \times \frac{1000}{\text{length}}\) (see [run length](#/study/math.md/run-length) for going the other way)
- \(C = \frac{\mathrm{VAR}}{2 \pi f V^{2}}\)
- \(\mathrm{kVAR} = \frac{\mathrm{kV}^{2} \times 1000}{X_{C}}\)
- Capacitor kvar at another voltage: \(\mathrm{kVAR}_{1} = \mathrm{kVAR}_{2} \times \left(\frac{\mathrm{kV}_{1}}{\mathrm{kV}_{2}}\right)^{2}\)
- Resonance: \(f = \frac{1}{2 \pi \sqrt{L C}}\)
- Machine frequency: \(f = \frac{P \times n_{s}}{120}\) (P is poles, \(n_{s}\) is synchronous rpm)
- Watthour meters: \(K_{h}\) is the watthours one disk revolution stands for. With instrument transformers, the primary \(K_{h}\) is the energy figure for the primary circuit.

Not on the sheet, so memorize them. Each of these was checked against the June 29, 2017 sheet and is absent:

- Sine, cosine, and tangent of ordinary angles. The sheet uses \(\cos \theta\) inside the power and power-factor lines. It does not print a value for 30°, 45°, or 60°, and it does not print \(\tan \theta\).
- ELI and ICE: current lags voltage in an inductor and leads in a capacitor.
- Copper temperature correction with the constant 234.5. Aluminum uses 225. Neither constant is printed.
- Polarization index (10 min / 1 min) and dielectric absorption (60 s / 30 s).
- The kvar triangle identity \(\mathrm{kvar} = \sqrt{\mathrm{kVA}^{2} - \mathrm{kW}^{2}}\).
- Parallel-resistor shortcuts, including product over sum.
- Unit prefixes (milli, micro, and the rest). The reactance lines want henries and farads.

Insulation-resistance temperature multipliers are a table, not a line on the sheet. The on-screen calculator is a TI-30XS. If it is in radians, \(\cos(60)\) is not one half. Switch to degrees before an angle problem.

## How the step-by-step answers read {#step-format}

Every calculation question in the bank explains itself in the same order, so you can practice the habit the exam rewards:

1. **Given** lists the numbers in the stem with their units.
2. **Formula** names the starting line. A cyan GIVEN badge means it is printed on the official sheet. An amber NOT GIVEN — MEMORIZE badge means you have to carry it in your head. A rearranged or combined version of a sheet line counts as not given, because the sheet only prints the original form.
3. **Rearrange** shows how the sheet line turns into the one you use: solve for the unknown, drop a term that is zero (no capacitor means \(X_{C} = 0\), so \(Z = \sqrt{R^{2} + X_{L}^{2}}\)), combine two lines, or convert units (mH to H, µF to F, kVA to VA, percent to per unit, \(\sqrt{3}\) for three phase).
4. **Plug in** does the arithmetic one line at a time with units.
5. **Answer** is the final value. **Watch out** names the usual wrong choice.

The Formulas button opens a sheet with the same GIVEN and NOT GIVEN tags.

## Level II {#math-level-ii}

*Level: II*

## Power {#power}

*Level: II*

The sheet prints single-phase \(P = V I \cos \theta\), power factor as \(\mathrm{kW}/\mathrm{kVA}\), three-phase \(\mathrm{VA} = \sqrt{3} \times V \times I\), and \(\mathrm{kW} = \mathrm{kVA} \times \mathrm{PF}\).

\(S\ (\mathrm{VA}) = \sqrt{3} \times V_{\mathrm{LL}} \times I_{L}\)

\(P\ (\mathrm{W}) = S \times \mathrm{PF}\), the same statement as \(\mathrm{kW} = \mathrm{kVA} \times \mathrm{PF}\).

\(\mathrm{kvar} = \sqrt{\mathrm{kVA}^{2} - \mathrm{kW}^{2}}\) when you were not given the angle. That square root is not on the sheet. If you were given \(\theta\), \(\mathrm{kvar} = \mathrm{kW} \times \tan \theta\), and tan is also not printed for you.

Worked: 200 kW at 0.80 PF. \(\mathrm{kVA} = \frac{200}{0.80} = 250\). \(\mathrm{kvar} = \sqrt{250^{2} - 200^{2}} = \sqrt{22500} = 150\).

Worked: 240 kW at 0.80 lagging PF. \(\mathrm{kVA} = \frac{240}{0.80} = 300\). The sine of the angle is 0.60, so \(\mathrm{kvar} = 300 \times 0.60 = 180\). Same answer from \(\mathrm{kvar} = \sqrt{300^{2} - 240^{2}}\).

Worked, two loads on one feeder: 100 kW at 0.80 lagging, and 60 kVA at 0.50 lagging. Convert each load to real and reactive power, add those parts, then recombine. The first load is 125 kVA and 75 kvar. The second is 30 kW and about 52 kvar. Combined P is 130 kW and combined Q is about 127 kvar, so \(S = \sqrt{130^{2} + 127^{2}} \approx 182\ \mathrm{kVA}\). You cannot add a kW figure to a kVA figure.

Worked: 480 V, 100 A, unity PF. \(P = 1.732 \times 480 \times 100 = 83.1\ \mathrm{kW}\). Drop the \(\sqrt{3}\) and you report the single-phase product, 48 kW.

See the [power triangle](#/study/power-triangle.md) page for worked examples with drawings: find \( Q \), find PF, three-phase, PF correction, and a leading load.

For what real, reactive, and apparent power mean, and why low PF costs you current, see [concepts: what & why](#/study/concepts-level-2.md/reactive-power).

## Also on the official sheet {#official-rest}

*Level: II*

Balanced delta: line current is 1.732 times phase current, and line voltage equals phase voltage. A delta phase current of 10 A is a line current of 17.32 A. The voltage you read line to line is the phase voltage.

Balanced wye: line current equals phase current, and line voltage is 1.732 times phase voltage. 277 V from line to neutral is \(1.732 \times 277 \approx 480\ \mathrm{V}\) line to line. That is the same relationship as \(V_{\mathrm{LL}} = \sqrt{3} \times V_{\mathrm{LN}}\). The sheet writes 1.732 on the delta and wye lines and a radical on the line-to-neutral line.

\(1\ \mathrm{hp} = 746\ \mathrm{W}\) is printed. Shaft horsepower is output. A 25 hp shaft is \(25 \times 746 = 18{,}650\ \mathrm{W}\) out of the shaft. Line current that also folds in efficiency is not printed as one formula. Build it from this line, three-phase VA, and the efficiency you were given.

Torque in pound-feet: \(\frac{33{,}000 \times \mathrm{hp}}{6.28 \times \mathrm{rpm}}\). The 6.28 stands in for \(2 \pi\). At 10 hp and 1800 rpm, \(\frac{330{,}000}{6.28 \times 1800} \approx 29.2\ \text{lb-ft}\).

Resistance and length of run: to get resistance per 1000 ft from a measured run, \(R_{\text{per 1000 ft}} = R_{\mathrm{measured}} \times \frac{1000}{\text{length}}\). A 500 ft run that measures 0.20 Ω is \(0.20 \times \frac{1000}{500} = 0.40\ \Omega\) per 1000 ft. To predict a run from a per-1000-ft value, multiply by length / 1000: 0.40 Ω per 1000 ft over a 250 ft run is \(0.40 \times \frac{250}{1000} = 0.10\ \Omega\). See [run length](#/study/math.md/run-length).

Capacitance from reactive power: \(C = \frac{\mathrm{VAR}}{2 \pi f V^{2}}\), farads. A 10,000 var capacitor at 480 V and 60 Hz is about 115 µF. The companion line is \(\mathrm{kVAR} = \frac{\mathrm{kV}^{2} \times 1000}{X_{C}}\). At 0.48 kV and \(X_{C} = 23.04\ \Omega\), that is \(\frac{0.2304 \times 1000}{23.04} = 10\ \mathrm{kvar}\).

A capacitor moved to another voltage: \(\mathrm{kVAR}_{1} = \mathrm{kVAR}_{2} \times \left(\frac{\mathrm{kV}_{1}}{\mathrm{kV}_{2}}\right)^{2}\). A 100 kvar unit rated 4.16 kV, energized at 4.00 kV, delivers \(100 \times \left(\frac{4.00}{4.16}\right)^{2} \approx 92.4\ \mathrm{kvar}\).

Series resonance: \(f = \frac{1}{2 \pi \sqrt{L C}}\). \(L = 0.20\ \mathrm{H}\) and \(C = 50\ \mu\mathrm{F}\) (\(50 \times 10^{-6}\ \mathrm{F}\)) resonate near 50.3 Hz.

Machine frequency: \(f = \frac{P \times n_{s}}{120}\). Four poles at 1800 rpm synchronous is \(\frac{4 \times 1800}{120} = 60\ \mathrm{Hz}\).

Watthour meters are a note, not one algebra line. \(K_{h}\) is the watthours one revolution of the disk stands for. When instrument transformers feed the meter, the primary \(K_{h}\) is the constant for energy in the primary circuit.

## Reactance {#xl}

*Level: II*

\(X_{L} = 2 \pi f L\) is on the sheet. Henries are not millihenries. 10 mH is 0.010 H.

At 60 Hz, \(X_{L} = 2 \times \pi \times 60 \times 0.010 \approx 3.77\ \Omega\). Leave the “milli” off and you publish about 3770 Ω.

\(X_{C} = \frac{1}{2 \pi f C}\) with C in farads. 10 µF is \(10 \times 10^{-6}\ \mathrm{F}\). At 60 Hz, \(X_{C} \approx 265\ \Omega\).

ELI: current lags voltage in an inductor. ICE: current leads voltage in a capacitor. The sheet will build Z for you; it will not tell you which way the phasor points.

Net reactance on the sheet is \(X_{L} - X_{C}\), not the sum. \(R = 3\ \Omega\), \(X_{L} = 10\ \Omega\), \(X_{C} = 4\ \Omega\) gives \(Z = \sqrt{3^{2} + 6^{2}} = \sqrt{45} \approx 6.71\ \Omega\), not 17 Ω.

Why a coil pushes back harder at higher frequency, and why current lags in a coil and leads in a capacitor: [concepts: inductive reactance](#/study/concepts-level-2.md/inductive-reactance) and [lagging vs leading](#/study/concepts-level-2.md/lag-lead).

## Circuit laws the sheet assumes {#kvl}

*Level: II*

Series resistances add. Two equal resistors in parallel are half of one: \(12\ \Omega \parallel 12\ \Omega = 6\ \Omega\). \(R_{\mathrm{parallel}} = \frac{R_{1} \times R_{2}}{R_{1} + R_{2}}\).

A divider: 480 V across 30 Ω in series with 10 Ω. Current is \(\frac{480}{40} = 12\ \mathrm{A}\). The 10 Ω resistor drops 120 V. The two drops add to the source (KVL). They do not split in proportion to the smaller resistor’s name.

Inductors combine like resistors. 20 mH in series with 20 mH is 40 mH. The same two in parallel are 10 mH.

Kirchhoff's current law is the other half: current into a junction equals current out. 100 A in, with branches of 35 A and 40 A at the same power factor, leaves 25 A for the third branch. With different phase angles, add the currents as phasors.

An open element in a series loop reads the whole source voltage, because no current flows and nothing else drops any voltage. Across an open switch in a 120 V lamp circuit you read 120 V, and across the lamp about 0 V. The same reading finds an open fuse.

## CT ratio {#ct-ratio}

*Level: II*

Secondary amperes = primary amperes × (secondary rating / primary rating).

A 600:5 CT with 240 A primary: ratio 120, secondary \(\frac{240}{120} = 2.0\ \mathrm{A}\).

Polarity in the field: current into H1 leaves X1. One ground on the secondary circuit, where the drawings put it.

## Turns-ratio percent {#ttr-pct}

*Level: II*

Percent accuracy on the official sheet is \(\frac{\text{actual} - \text{specified}}{\text{specified}} \times 100\). For a turns-ratio check, the calculated ratio is the specified value and the measured ratio is the actual value:

\(\%\ \text{deviation} = \frac{\text{measured} - \text{calculated}}{\text{calculated}} \times 100\)

Nameplate \(\frac{13800}{480} = 28.75\). Measured 28.95.

\(\frac{28.95 - 28.75}{28.75} \times 100 = 0.70\%\), which is outside the one-half percent ATS allows. The half-percent rule is in the transformer pages; the arithmetic is yours.

## Copper temperature correction {#copper}

*Level: II*

Not on the official sheet. For copper windings:

\(R_{2} = \frac{R_{1} \times (234.5 + T_{2})}{234.5 + T_{1}}\)

with temperatures in °C. Aluminum uses 225 instead of 234.5.

0.420 Ω at 25 °C, corrected to 75 °C:

\(\frac{0.420 \times (234.5 + 75)}{234.5 + 25} = \frac{0.420 \times 309.5}{259.5} = 0.501\ \Omega\).

Flip the fraction and you “correct” the wrong direction, to about 0.352 Ω. A hot winding reads higher resistance. Comparing a 25 °C reading with a 75 °C factory value without this step makes a healthy winding look low.

Insulation resistance moves the other way: hotter insulation reads lower megohms. That correction is a table multiplier, \(R_{c} = R_{a} \times K\), not the copper formula. See insulation.

## Per-unit fault current {#per-unit}

*Level: II*

Percent impedance on a transformer nameplate is the percent of rated voltage that, applied to one winding with the other shorted, circulates rated current.

\(I_{\mathrm{SC}} \approx \frac{I_{\mathrm{FL}}}{Z_{\mathrm{pu}}}\) when the source is stiff and you ignore cable. \(Z_{\mathrm{pu}} = \frac{\text{percent}}{100}\).

1500 kVA at 480 V:

\(I_{\mathrm{FL}} = \frac{1{,}500{,}000}{\sqrt{3} \times 480} \approx 1804\ \mathrm{A}\).

At 5.75% Z, \(Z_{\mathrm{pu}} = 0.0575\), \(I_{\mathrm{SC}} \approx \frac{1804}{0.0575} \approx 31.4\ \mathrm{kA}\).

Multiplying by 5.75 instead of dividing by 0.0575 is the usual miss (you land near 10 kA).

## A temperature rise is not a temperature {#delta-t}

*Level: II*

Table 100.18 talks about a difference, \(\Delta T\). A difference in Celsius converts by 1.8, with no +32. A 10 °C rise is an 18 °F rise. Adding 32 turns a rise into a fake temperature (50 °F) and will make a mild connection look like a fire.

## Unit prefixes {#prefixes}

*Level: II*

Not on the sheet. Every step is a factor of 1000.

- tera (T) = \(10^{12}\)
- giga (G) = \(10^{9}\)
- mega (M) = \(10^{6}\)
- kilo (k) = \(10^{3}\)
- milli (m) = \(10^{-3}\)
- micro (µ, sometimes typed u) = \(10^{-6}\)
- nano (n) = \(10^{-9}\)
- pico (p) = \(10^{-12}\)

Capital M is mega and lowercase m is milli. That one letter is the difference between a megohm and a milliohm. Worked: \(2{,}500\ \mathrm{M}\Omega = 2.5\ \mathrm{G}\Omega\). \(0.047\ \mu\mathrm{F} = 47\ \mathrm{nF}\). \(1{,}500\ \mu\Omega = 1.5\ \mathrm{m}\Omega\).

## Single-loop RLC, start to finish {#rlc}

*Level: II*

The sheet gives every piece: \(X_{L} = 2 \pi f L\), \(X_{C} = \frac{1}{2 \pi f C}\), \(Z = \sqrt{R^{2} + (X_{L} - X_{C})^{2}}\), \(V = I Z\), and \(\cos \theta = R/Z\). The work is doing them in order without dropping a prefix.

Worked: 120 V, 60 Hz, \(R = 30\ \Omega\), \(L = 0.20\ \mathrm{H}\), \(C = 50\ \mu\mathrm{F}\).

1. \(X_{L} = 2 \pi \times 60 \times 0.20 = 75.4\ \Omega\)
2. \(X_{C} = \frac{1}{2 \pi \times 60 \times 50 \times 10^{-6}} = 53.1\ \Omega\)
3. Net \(X = 75.4 - 53.1 = 22.3\ \Omega\), inductive because \(X_{L}\) is larger
4. \(Z = \sqrt{30^{2} + 22.3^{2}} = 37.4\ \Omega\)
5. \(I = \frac{120}{37.4} = 3.21\ \mathrm{A}\)
6. \(\mathrm{PF} = \frac{30}{37.4} = 0.80\), lagging. \(\theta = \cos^{-1}(0.80) = 36.7^{\circ}\) in degree mode

If \(X_{C}\) is the larger one, the circuit is capacitive and current leads. ELI the ICE man tells you the direction. The sheet doesn't.

## Combining capacitors and resistors {#cap-combos}

*Level: II*

Not on the sheet.

- Resistors and inductors: series add. Parallel use reciprocals: \(1/R = 1/R_{1} + 1/R_{2} + \dots\). The parallel total is always below the smallest branch.
- Capacitors are backward: parallel add, and series use reciprocals. 10 µF and 15 µF in series is 6 µF. In parallel it's 25 µF.

Three resistors in parallel, 60, 30, and 20 Ω: \(1/60 + 1/30 + 1/20 = 6/60\), so the total is 10 Ω. Product over sum works only two at a time.

## 4–20 mA scaling {#loop-scaling}

*Level: II*

Not on the sheet. Analog transducers and transmitters commonly use a 4–20 mA loop (IEEE C37.1 lists it as a standard dc analog signal range). 4 mA is the bottom of the range, not zero current, and the live span is 16 mA.

- Reading from current: \(\text{value} = \frac{\mathrm{mA} - 4}{16} \times \text{full range}\)
- Current from reading: \(\mathrm{mA} = 4 + 16 \times \left(\frac{\text{value}}{\text{full range}}\right)\)

Worked: 0–150 °C transmitter at 8 mA: \(\frac{8 - 4}{16} \times 150 = 37.5\,{}^{\circ}\mathrm{C}\). A 0–2000 A transducer at 1200 A: \(4 + 16 \times 0.6 = 13.6\ \mathrm{mA}\). The usual miss is treating the loop as 0–20 mA.

## RMS, peak, and peak-to-peak {#rms-peak}

*Level: II*

The sheet prints \(V_{\mathrm{peak}} = \sqrt{2} \times V_{\mathrm{rms}}\). Peak-to-peak is twice peak, and that step is not printed. Meters and relays usually report rms. Oscilloscopes and some event records show peak or peak-to-peak.

Worked: 480 V rms peaks at 679 V. A scope trace of 340 V peak-to-peak is 170 V peak, which is 120 V rms.

## More drills on the lower block {#sheet-drills}

*Level: II*

- **Delta and wye.** Delta line current 52 A is a phase current of \(\frac{52}{1.732} = 30\ \mathrm{A}\). A 4160 V wye has \(\frac{4160}{1.732} = 2402\ \mathrm{V}\) per phase.
- **Capacitor on another voltage.** 100 kvar at 480 V on a 440 V bus: \(100 \times (440/480)^{2} = 84\ \mathrm{kvar}\). The square matters.
- **kvar from reactance.** \(\mathrm{kVAR} = \frac{\mathrm{kV}^{2} \times 1000}{X_{C}}\). At 0.48 kV and 4.608 Ω: 50 kvar. Enter kilovolts, not volts.
- **Resonance.** 10 mH and 100 µF: \(f = \frac{1}{2 \pi \sqrt{0.010 \times 100 \times 10^{-6}}} = 159\ \mathrm{Hz}\). At resonance \(Z = R\).
- **Machine speed.** \(n_{s} = \frac{120 \times f}{P}\). Six poles at 60 Hz is 1200 rpm. Four poles at 50 Hz is 1500 rpm.
- **Watthour meters.** \(K_{h}\) is watthours per disk revolution. \(\mathrm{kW} = \frac{3.6 \times \text{revolutions} \times K_{h}}{\text{seconds}}\), where 3.6 is 3600 seconds per hour divided by 1000 W per kW. \(\text{Primary } K_{h} = K_{h} \times \text{CT ratio} \times \text{VT ratio}\).
- **Torque.** 50 hp at 1750 rpm: \(\frac{33{,}000 \times 50}{6.28 \times 1750} = 150\ \text{lb-ft}\).
- **Motor current.** Build it: hp × 746 = output watts, divide by efficiency for input watts, divide by PF for VA, then \(I = \frac{\mathrm{VA}}{1.732 \times V}\).
- **Percent accuracy.** Divide by the specified value, not the measured one. Keep the sign.

## Resistance and run length {#run-length}

*Level: II*

Conductor resistance is proportional to length. Check the units every time you use the resistance-and-length line: a longer run must read more ohms.

- From a per-1000-ft value to a run: \(R_{\mathrm{run}} = R_{\text{per 1000 ft}} \times \left(\frac{\text{length}}{1000}\right)\). 0.20 Ω per 1000 ft over 2,500 ft is 0.50 Ω.
- From a measured run to a per-1000-ft value: \(R_{\text{per 1000 ft}} = R_{\mathrm{measured}} \times \left(\frac{1000}{\text{length}}\right)\). A 2,000 ft shield that measures 30 Ω is 15 Ω per 1000 ft.

If an answer says a long run reads less than its per-1000-ft value, the fraction is upside down.

## AC circuit behavior {#ac-behavior}

*Level: II*

Sources: EEI Handbook for Electricity Metering, 11th ed., ch. 4; the NETA formula sheet.

- **Which way the current swings.** In a series circuit, net reactance is \(X_{L} - X_{C}\). If \(X_{L}\) is larger, the circuit is inductive and current lags voltage (lagging power factor). If \(X_{C}\) is larger, current leads. If they're equal, the circuit is at series resonance: the reactances cancel, only R limits current, and the power factor is 1. Worked: \(R = 8\ \Omega\), \(X_{L} = X_{C} = 15\ \Omega\) on 120 V gives \(Z = 8\ \Omega\) and 15 A.
- **Pure reactance uses no real power.** In an ideal inductor or capacitor, the current is 90° from the voltage, so \(P = V I \cos 90^{\circ} = 0\). The volt-amperes are all reactive. \(120\ \mathrm{V} \times 5\ \mathrm{A}\) into an ideal inductor is 600 var and 0 W. That current still heats the wiring.
- **Inductors absorb vars, capacitors supply them.** Motors and transformer magnetizing current absorb reactive power. A shunt capacitor bank produces it. Add capacitors to a lagging load and the source delivers less kvar, kVA falls, line current falls, and kW stays about where the work puts it.
- **DC steady state.** At \(f = 0\), \(X_{L} = 0\) and \(X_{C}\) is effectively infinite. After the transient dies out, an ideal inductor looks like a wire and a charged capacitor looks like an open. That's why winding-resistance readings take time to settle and a cable on an insulation tester charges before it reads leakage.
- **Heat goes with current squared.** \(P = I^{2} R\). 1.5 times the current through the same joint is 2.25 times the heat. Two times the current is four times the heat.

## Three-phase and three-wire relationships {#three-phase}

*Level: II*

Sources: EEI Handbook for Electricity Metering, 11th ed., ch. 4; the NETA formula sheet.

- **Wye voltages.** \(V_{\mathrm{LL}} = \sqrt{3} \times V_{\mathrm{LN}}\). With ABC (positive) sequence, \(V_{\mathrm{AB}}\) leads \(V_{\mathrm{AN}}\) by 30°. With ACB it lags by 30°.
- **Same answer two ways.** A balanced wye load at 277 V, 50 A, and 0.90 PF per phase is \(3 \times 277 \times 50 \times 0.90 \approx 37.4\ \mathrm{kW}\). \(\sqrt{3} \times 480 \times 50 \times 0.90\) gives the same 37.4 kW. Leaving out the power factor gives kVA (41.6 kVA), not kW.
- **Wye versus delta on the same supply.** Three 10 Ω resistors in wye on 480 V each see 277 V: about 23 kW total. In delta each sees 480 V: about 69 kW. Voltage per element rises by \(\sqrt{3}\), power by 3.
- **Three-wire (120/240 V) neutral.** With balanced legs the neutral carries nothing. With resistive loads it carries the difference: 40 A and 25 A legs leave 15 A on the neutral.
- **Open neutral.** The two loads end up in series across 240 V. 6 Ω and 18 Ω in series is 24 Ω, so 10 A flows. The 18 Ω load gets 180 V and the 6 Ω load gets 60 V. The lightly loaded side gets the overvoltage.

## Level III {#math-level-iii}

*Level: III*

## Harmonics at the point of common coupling {#harmonics}

*Level: III*

ATS section 6.6 is the harmonic study. The report compares calculated voltage and current distortion with IEEE 519 and calls out anything over those limits. It also wants the impedance-versus-frequency plot, so resonances are visible, and a check of transformer capability under the nonsinusoidal current using the method in IEEE C57.110.

Field work includes recognizing the effects, not only reading the study (IEEE 519-2022; IEEE 141-1993 Ch. 9 and 8.14). Nonlinear loads, such as a large rectifier, inject harmonic current. Capacitors have falling impedance with frequency, so they can absorb a large share of that current and overheat. Transformers on the same bus see extra heating as well, hotter than the kVA load would suggest, and voltage waveforms can look flat-topped. Temporary monitoring should stay in place long enough to characterize the condition, and a study or mitigation should come before anyone adds more capacitors, which can make a resonance worse.

IEEE 519-2022 clause 5 puts the voltage-distortion limits at the point of common coupling, not on each drive or each panel. The weekly short-time values use the table; the very-short-time daily values are allowed up to one and a half times those table values. A bus from just over 1 kV through 69 kV is the row whose total voltage distortion limit is 5 percent. Lower voltage buses are allowed more distortion. Higher voltage buses are allowed less. Do not paste the whole table into a report; use the row for the voltage at the point of common coupling.

## Wye capacitors, line to line {#caps}

*Level: III*

Three equal capacitors in wye: a measurement from phase A to phase B sees two units in series. Series capacitance is half of one unit when they match. 100 µF cans read about 50 µF from A to B. Do not call the bank failed because the line-to-line reading is not the nameplate microfarads of one can.

## Fault current down a cable run {#fault-cable-run}

*Level: III*

Every ohm between the source and the fault is in series. Turn the bus fault current into ohms per phase, \(Z_{\mathrm{source}} = \frac{V_{LL}}{\sqrt{3} \times I_{\mathrm{SC}}}\), add the cable, and the far-end current is the start current times \(M = \frac{1}{1 + f}\), with \(f = \frac{Z_{\mathrm{cable}}}{Z_{\mathrm{source}}}\).

- Use one-way length for a three-phase fault. Parallel sets divide the cable ohms.
- A cable that is small against the source (f near 0) barely matters. A cable as big as the source (f = 1) halves the current.
- This adds magnitudes, which is a quick estimate. A study adds R and X separately.

## Motors feed the fault too {#fault-motors}

*Level: III*

Sources: IEEE Std 141-1993, 4.2.3 and 4.5.4.1; IEEE Std 399-1997, Table 7-2, note 5.

An induction motor's subtransient reactance is about 1 over its per-unit locked-rotor current, so a motor with 6 times locked-rotor current starts out feeding about 6 times its full-load current into a terminal fault. Study practice then applies multipliers by motor size and time frame, and the contribution is gone within a few cycles. For a group of low-voltage motors of unknown size, IEEE 141 reports about 4 times rated current as the accepted first-cycle estimate.

## Level IV {#math-level-iv}

*Level: IV*

## Base changes and fault math {#fault-math}

*Level: IV*

Sources: Blackburn and Domin, Protective Relaying, 4th ed., 2.5 through 2.8 and 2.10; IEEE 242-2001, Clause 2; ANSI/NETA ETT-2026, 8.4.2.B and 8.4.2.H.6.

**Changing the MVA base.** Per-unit impedance grows in proportion to the base MVA: \(Z_{\mathrm{new}} = Z_{\mathrm{old}} \times \left(\frac{\mathrm{MVA}_{\mathrm{new}}}{\mathrm{MVA}_{\mathrm{old}}}\right)\). An 8% impedance on a 15 MVA base is \(\frac{0.08 \times 100}{15} \approx 0.533\ \mathrm{pu}\) (53.3%) on a 100 MVA base.

**Changing the voltage base.** If the rated voltage of the equipment differs from the study base at the same point, also multiply by \(\left(\frac{\mathrm{kV}_{\mathrm{old}}}{\mathrm{kV}_{\mathrm{new}}}\right)^{2}\). A 25 MVA, 13.2 kV generator with \(X''_{d} = 0.18\) on a 100 MVA, 13.8 kV base:

1. MVA change: \(\frac{0.18 \times 100}{25} = 0.72\).
2. Voltage change: \(\left(\frac{13.2}{13.8}\right)^{2} \approx 0.915\).
3. Result: \(0.72 \times 0.915 \approx 0.659\ \mathrm{pu}\).

Apply the voltage term only when the two kV values belong to the same voltage level. Across a transformer, the bases are linked by the turns ratio.

**Per-unit to ohms.** \(Z_{\mathrm{ohms}} = \frac{Z_{\mathrm{pu}} \times \mathrm{kV}^{2}}{\mathrm{MVA}}\). Take a 12% reactance rated 20 MVA at 13.8 kV: the result is \(0.12 \times 9.52 \approx 1.14\ \mathrm{ohms}\).

**Add the source.** For a 2500 kVA, 480 V, 5.75% transformer fed from a 500 MVA utility source, put both on the transformer base: source \(\frac{2.5}{500} = 0.005\ \mathrm{pu}\), total `0.0625 pu`. Full-load current is about 3007 A, so the bolted fault is about \(\frac{3007}{0.0625} \approx 48\ \mathrm{kA}\). The infinite-bus answer is about 52 kA.

**Generator contribution.** Use saturated subtransient reactance for the first few cycles. A 50 MVA, 13.8 kV machine with \(X''_{d} = 0.15\) has rated current near 2092 A and a terminal fault near \(\frac{2092}{0.15} \approx 13.9\ \mathrm{kA}\).

**Base current.** \(I_{\mathrm{base}} = \frac{\mathrm{MVA}}{1.732 \times \mathrm{kV}}\). At 100 MVA and 138 kV this is about 418 A, so a 0.30 pu impedance to the fault gives about 1395 A.

## Symmetrical components and asymmetry {#sequence}

*Level: IV*

Sources: IEEE 242-2001, 2.4 Equation (2-3), 2.7, and 8.3.2; Blackburn and Domin, Protective Relaying, 4th ed., Chapter 4; IEEE C37.230-2020, 6.2; ANSI/NETA ETT-2026, 8.4.2.B and 8.4.2.G.

**Asymmetrical rms factor.** The first-cycle rms current with full offset is the symmetrical current times \(\sqrt{1 + 2 \times e^{\frac{-2 \pi}{X/R}}}\).

- \(X/R = 15\): \(\frac{2 \pi}{15} \approx 0.419\), \(e^{-0.419} \approx 0.658\), factor \(\sqrt{2.316} \approx 1.52\). A 20 kA symmetrical fault is about 30.4 kA asymmetrical.
- \(X/R = 25\): \(e^{-0.251} \approx 0.778\), factor \(\sqrt{2.556} \approx 1.60\). That is the familiar 1.6 multiplier, which is only valid up to about this \(X/R\).

**Phase-to-phase faults.** A bolted line-to-line fault is about 0.87 of the three-phase value. If the three-phase fault is 2400 A and pickup is 600 A, the phase-to-phase multiple is \(\frac{0.87 \times 2400}{600} \approx 3.48\).

**Single line-to-ground fault.** \(I_{F} = \frac{3 \times V_{\mathrm{LN}}}{Z_{1} + Z_{2} + Z_{0} + 3 \times Z_{G}}\). On a 13.8 kV system, \(3 \times 7967 \approx 23{,}900\ \mathrm{V}\). With \(Z_{1} = Z_{2} = 0.5\), \(Z_{0} = 0.6\), and an 8 ohm ground impedance, the bottom is \(0.5 + 0.5 + 0.6 + 24 = 25.6\ \mathrm{ohms}\), so IF is about 934 A. Forgetting the 3 on ZG overstates the current by more than double.

**Sequence currents in a ground fault.** With one phase faulted to ground, I0 = I1 = I2 = IF / 3. A 600 A fault has 200 A in each sequence, and the residual (\(3 \times I_{0}\)) a ground relay sees is 600 A.

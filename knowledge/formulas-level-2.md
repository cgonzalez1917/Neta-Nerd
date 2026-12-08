# Level II formula study guide {#formulas-level-ii}

*Level: II*

NETA publishes no official per-level formula sheet. The Level II, III, and IV formula pages are a study grouping, not a NETA outline. On the exam the on-screen sheet is the official NETA Electrical Formulae Sheet, which the [math page](#/study/math.md) lists. This page adds the relationships a Level II technician is expected to rebuild without being handed the rearranged formula, with a worked example for each and a drill in the question bank. Memory aids for these formulas, and the field limits that go with them, are on the [Level II quick reference](#/study/quick-reference-level-2.md).

Where a standard defines something, this page names the standard and the section and does not quote it. Check every limit and table in the edition that applies to the job.

## Ohm's law and resistive power {#f2-ohm}

*Level: II*

- \(V = I \times R\)
- \(P = V \times I = I^{2} \times R = \frac{V^{2}}{R}\)
- Series: resistances add, and the same current flows through every element, so voltages add.
- Parallel: conductances add, every branch sees the same voltage, so currents add.

### Worked example: loading a test heater bank {#f2-ohm-we1}

**Scenario.** A 480 V single-phase test source feeds a heater bank wired as two elements in series, 12 Ω and 28 Ω, to load a feeder during a temperature-rise check. You want the current and the heat in each element.

**Given.** \(V = 480\ \mathrm{V}\), \(R_{1} = 12\ \Omega\), \(R_{2} = 28\ \Omega\)

1. Series resistances add: \(R_{\mathrm{total}} = 12\ \Omega + 28\ \Omega = 40\ \Omega\).
2. The same current flows in both: \(I = \frac{V}{R_{\mathrm{total}}} = \frac{480\ \mathrm{V}}{40\ \Omega} = 12\ \mathrm{A}\).
3. Voltage across the 28 Ω element: \(V_{2} = I \times R_{2} = 12\ \mathrm{A} \times 28\ \Omega = 336\ \mathrm{V}\). Across the 12 Ω element: \(V_{1} = 12\ \mathrm{A} \times 12\ \Omega = 144\ \mathrm{V}\). Check: \(336\ \mathrm{V} + 144\ \mathrm{V} = 480\ \mathrm{V}\).
4. Heat in each element: \(P_{2} = I^{2} \times R_{2} = 12^{2}\ \mathrm{A}^{2} \times 28\ \Omega = 4{,}032\ \mathrm{W}\) and \(P_{1} = 12^{2}\ \mathrm{A}^{2} \times 12\ \Omega = 1{,}728\ \mathrm{W}\).
5. Total: \(4{,}032\ \mathrm{W} + 1{,}728\ \mathrm{W} = 5{,}760\ \mathrm{W}\), which matches \(V \times I = 480\ \mathrm{V} \times 12\ \mathrm{A} = 5{,}760\ \mathrm{W}\).

**Answer.** 12 A flows, the 28 Ω element dissipates 4,032 W, and the 12 Ω element dissipates 1,728 W.

**Common mistake.** Putting the full 480 V across one element. \(\frac{V^{2}}{R} = \frac{480^{2}}{28} = 8{,}229\ \mathrm{W}\) would be the heat if that element sat alone on the source, which is not the series circuit.

### Worked example: two branches in parallel {#f2-ohm-we2}

**Scenario.** A 120 V bench test circuit has a 30 Ω lamp bank and a 60 Ω lamp bank connected in parallel as a dummy load.

**Given.** \(V = 120\ \mathrm{V}\), \(R_{1} = 30\ \Omega\), \(R_{2} = 60\ \Omega\)

1. Conductances add: \(\frac{1}{R_{\mathrm{total}}} = \frac{1}{30} + \frac{1}{60} = 2/60 + 1/60 = 3/60\ \mathrm{S}\), so \(R_{\mathrm{total}} = \frac{60}{3} = 20\ \Omega\).
2. Each branch sees the full 120 V: \(I_{1} = \frac{120\ \mathrm{V}}{30\ \Omega} = 4\ \mathrm{A}\) and \(I_{2} = \frac{120\ \mathrm{V}}{60\ \Omega} = 2\ \mathrm{A}\).
3. Currents add: \(I_{\mathrm{total}} = 4\ \mathrm{A} + 2\ \mathrm{A} = 6\ \mathrm{A}\). Check: \(\frac{120\ \mathrm{V}}{20\ \Omega} = 6\ \mathrm{A}\).
4. Power: \(P = V \times I_{\mathrm{total}} = 120\ \mathrm{V} \times 6\ \mathrm{A} = 720\ \mathrm{W}\).

**Answer.** 20 Ω total, 6 A from the source, 720 W.

**Common mistake.** Adding the resistances, \(30\ \Omega + 60\ \Omega = 90\ \Omega\), which is the series answer. A parallel total is always lower than the smallest branch.

## AC reactance and series impedance {#f2-ac}

*Level: II*

- \(X_{L} = 2 \pi \times f \times L\) rises with frequency and inductance.
- \(X_{C} = \frac{1}{2 \pi \times f \times C}\) falls as frequency or capacitance rises.
- Series R–L–C: \(Z = \sqrt{R^{2} + (X_{L} - X_{C})^{2}}\), \(I = \frac{V}{Z}\), and \(\mathrm{PF} = \frac{R}{Z}\).
- Current lags the voltage when net reactance is inductive and leads when it is capacitive.
- Convert millihenries to henries and microfarads to farads before you compute reactance.

### Worked example: a reactor in series with a resistor {#f2-ac-we1}

**Scenario.** On a 60 Hz, 120 V supply you connect a 0.05 H test reactor in series with a 12 Ω load resistor and want the current and power factor.

**Given.** \(V = 120\ \mathrm{V}\), \(f = 60\ \mathrm{Hz}\), \(R = 12\ \Omega\), \(L = 0.05\ \mathrm{H}\)

1. Inductive reactance: \(X_{L} = 2 \pi \times f \times L = 2 \pi \times 60\ \mathrm{Hz} \times 0.05\ \mathrm{H} = 18.85\ \Omega\).
2. Impedance: \(Z = \sqrt{R^{2} + X_{L}^{2}} = \sqrt{12^{2} + 18.85^{2}} = \sqrt{144 + 355.3} = 22.35\ \Omega\).
3. Current: \(I = \frac{V}{Z} = \frac{120\ \mathrm{V}}{22.35\ \Omega} = 5.37\ \mathrm{A}\).
4. Power factor: \(\mathrm{PF} = \frac{R}{Z} = \frac{12\ \Omega}{22.35\ \Omega} = 0.537\), lagging because the net reactance is inductive.

**Answer.** 5.37 A at a power factor of 0.537 lagging.

**Common mistake.** Adding the ohms directly, \(12\ \Omega + 18.85\ \Omega = 30.85\ \Omega\), which would give 3.89 A. Resistance and reactance sit at right angles, so they combine as a square root.

### Worked example: adding a capacitor to the same circuit {#f2-ac-we2}

**Scenario.** Now put a 100 µF capacitor in series with that reactor and resistor on the same 120 V, 60 Hz supply.

**Given.** \(C = 100\ \mu\mathrm{F} = 100 \times 10^{-6}\ \mathrm{F}\), with \(R = 12\ \Omega\) and \(X_{L} = 18.85\ \Omega\) from above

1. Capacitive reactance: \(X_{C} = \frac{1}{2 \pi \times f \times C} = \frac{1}{2 \pi \times 60\ \mathrm{Hz} \times 100 \times 10^{-6}\ \mathrm{F}} = 26.53\ \Omega\).
2. Net reactance: \(X = X_{L} - X_{C} = 18.85\ \Omega - 26.53\ \Omega = -7.68\ \Omega\). The negative sign means the circuit is now capacitive.
3. Impedance: \(Z = \sqrt{12^{2} + 7.68^{2}} = \sqrt{144 + 59.0} = 14.25\ \Omega\).
4. Current: \(I = \frac{120\ \mathrm{V}}{14.25\ \Omega} = 8.42\ \mathrm{A}\).
5. Power factor: \(\mathrm{PF} = \frac{12}{14.25} = 0.842\), leading.

**Answer.** 8.42 A at a power factor of 0.842 leading.

**Common mistake.** Adding \(X_{L}\) and \(X_{C}\) (45.38 Ω) instead of subtracting. In a series circuit the two reactances oppose each other. Also keep the capacitance in farads, because 100 left as microfarads is off by a factor of a million.

## The power triangle {#f2-power-triangle}

*Level: II*

- \(S^{2} = P^{2} + Q^{2}\), with S in kVA, P in kW, Q in kvar.
- \(\mathrm{PF} = \frac{P}{S} = \cos \theta\).
- \(Q = S \times \sin \theta = P \times \tan \theta\).
- Single phase: \(S = V \times I\) and \(P = V \times I \times \mathrm{PF}\).
- A lagging power factor means a net inductive load.

### Worked example: a single-phase motor on a clamp meter {#f2-power-triangle-we}

**Scenario.** A 240 V single-phase pump motor draws 22 A, and a power analyzer shows a power factor of 0.85 lagging. You want real power, reactive power, and the apparent power the feeder carries.

**Given.** \(V = 240\ \mathrm{V}\), \(I = 22\ \mathrm{A}\), \(\mathrm{PF} = 0.85\ \text{lagging}\)

1. Apparent power: \(S = V \times I = 240\ \mathrm{V} \times 22\ \mathrm{A} = 5{,}280\ \mathrm{VA}\).
2. Real power: \(P = S \times \mathrm{PF} = 5{,}280\ \mathrm{VA} \times 0.85 = 4{,}488\ \mathrm{W}\).
3. Reactive power from the triangle: \(Q = \sqrt{S^{2} - P^{2}} = \sqrt{5{,}280^{2} - 4{,}488^{2}} = 2{,}781\ \mathrm{var}\).
4. Check with the angle: \(\sin \theta = \sqrt{1 - 0.85^{2}} = 0.527\), and \(Q = S \times \sin \theta = 5{,}280 \times 0.527 = 2{,}781\ \mathrm{var}\).

**Answer.** \(S = 5{,}280\ \mathrm{VA}\), \(P = 4{,}488\ \mathrm{W}\), \(Q = 2{,}781\ \mathrm{var}\) lagging.

**Common mistake.** Reading \(V \times I = 5{,}280\) as watts. That product is volt-amperes. Real power needs the power factor.

## Balanced three-phase power {#f2-three-phase}

*Level: II*

- \(S = \sqrt{3} \times V_{L} \times I_{L}\).
- \(P = \sqrt{3} \times V_{L} \times I_{L} \times \mathrm{PF}\), so \(I_{L} = \frac{P}{\sqrt{3} \times V_{L} \times \mathrm{PF}}\).
- Wye: line voltage is \(\sqrt{3}\) times phase voltage, \(V_{\mathrm{LN}} = \frac{V_{\mathrm{LL}}}{\sqrt{3}}\), and line current equals phase current.
- Delta: line voltage equals phase voltage and line current is \(\sqrt{3}\) times phase current.
- Nameplate three-phase voltages such as 480 V and 13.8 kV are line-to-line.

### Worked example: a load bank step on a 480 V generator test {#f2-three-phase-we}

**Scenario.** During a generator acceptance test the load bank is stepped to 150 kW. The line-to-line voltage is 480 V and the bank plus house load runs at 0.80 power factor. You want the line current to compare with the generator's ammeter.

**Given.** \(P = 150\ \mathrm{kW}\), \(V_{\mathrm{LL}} = 480\ \mathrm{V}\), \(\mathrm{PF} = 0.80\)

1. Solve \(P = \sqrt{3} \times V_{L} \times I_{L} \times \mathrm{PF}\) for current: \(I_{L} = \frac{P}{\sqrt{3} \times V_{L} \times \mathrm{PF}}\).
2. Denominator: \(1.732 \times 480\ \mathrm{V} \times 0.80 = 665.1\ \mathrm{V}\).
3. \(I_{L} = \frac{150{,}000\ \mathrm{W}}{665.1\ \mathrm{V}} = 225.5\ \mathrm{A}\).
4. Line-to-neutral voltage for reference: \(V_{\mathrm{LN}} = \frac{480\ \mathrm{V}}{1.732} = 277\ \mathrm{V}\).
5. Check: \(\sqrt{3} \times 480\ \mathrm{V} \times 225.5\ \mathrm{A} \times 0.80 = 149{,}982\ \mathrm{W}\), which rounds to 150 kW.

**Answer.** About 225.5 A in each line.

**Common mistake.** Dropping the \(\sqrt{3}\). \(\frac{150{,}000}{480 \times 0.80} = 390.6\ \mathrm{A}\) is the single-phase answer and overstates the current by a factor of 1.732.

## Transformer ratio, full-load current, and short-circuit current {#f2-xfmr}

*Level: II*

- Voltage ratio \(a = \frac{V_{H}}{V_{L}}\), which matches the turns ratio at no load.
- Three-phase full-load current on a winding: \(I_{\mathrm{FLA}} = \frac{\mathrm{kVA} \times 1000}{\sqrt{3} \times V}\), using that winding's own voltage. Single phase drops the \(\sqrt{3}\).
- Bolted infinite-bus fault current: \(I_{\mathrm{SC}} = \frac{I_{\mathrm{FLA}}}{\frac{Z\%}{100}}\). A lower impedance gives more fault current.
- The two sides of one transformer carry currents in the ratio of the voltages, so \(\frac{I_{L}}{I_{H}} = \frac{V_{H}}{V_{L}}\).

### Worked example: full-load and fault current on a 2,000 kVA unit {#f2-xfmr-we}

**Scenario.** You are checking the available fault current on both sides of a 2,000 kVA, 13,200 V to 480 V three-phase transformer with a nameplate impedance of 5.5%, assuming an infinite source.

**Given.** \(\mathrm{kVA} = 2{,}000\), \(V_{H} = 13{,}200\ \mathrm{V}\), \(V_{L} = 480\ \mathrm{V}\), \(Z\% = 5.5\)

1. High-side full-load current: \(I_{H} = \frac{2{,}000{,}000\ \mathrm{VA}}{1.732 \times 13{,}200\ \mathrm{V}} = 87.48\ \mathrm{A}\).
2. Low-side full-load current: \(I_{L} = \frac{2{,}000{,}000\ \mathrm{VA}}{1.732 \times 480\ \mathrm{V}} = 2{,}405.6\ \mathrm{A}\).
3. Per-unit impedance: \(Z = \frac{5.5}{100} = 0.055\).
4. High-side fault current: \(I_{\mathrm{SC},H} = \frac{87.48\ \mathrm{A}}{0.055} = 1{,}590\ \mathrm{A}\).
5. Low-side fault current: \(I_{\mathrm{SC},L} = \frac{2{,}405.6\ \mathrm{A}}{0.055} = 43{,}739\ \mathrm{A}\).
6. Check with the voltage ratio: \(\frac{13{,}200}{480} = 27.5\), and \(\frac{43{,}739\ \mathrm{A}}{1{,}590\ \mathrm{A}} = 27.5\).

**Answer.** About 1.59 kA on the 13.2 kV side and 43.7 kA on the 480 V side.

**Common mistake.** Multiplying by the per-unit impedance instead of dividing. \(2{,}405.6\ \mathrm{A} \times 0.055 = 132\ \mathrm{A}\) is far below full-load current, which should be a warning sign.

## Fault current: multiplier, cable runs, and motors {#f2-fault-run}

*Level: II*

Sources: engineering fundamentals (impedances in series); IEEE Std 141-1993, 4.2.2, 4.2.3, 4.5.4.1 and 4.5.4.3.

- **Multiplier.** On an infinite bus, \(I_{\mathrm{SC}} = I_{\mathrm{FL}} \times \frac{100}{Z\%}\). A 5% transformer gives 20 times full-load current, a 4% one gives 25 times. Working backward, \(Z\% = \frac{I_{\mathrm{FL}}}{I_{\mathrm{SC}}} \times 100\).
- **Why infinite bus is the top number.** It leaves out the utility source impedance and any cable, which can only reduce the transformer-limited current. Two things can still push the real current above the nameplate estimate. The transformer's impedance has a tolerance, ±7.5% of the stated value for a two-winding unit above 2.5% Z (IEEE C57.12.00-2021, 9.2), so a unit built on the low side passes about 8% more. Running motors also feed the fault for the first few cycles. For arc flash, a lower current can mean a slower trip, so a lower bound matters too.
- **Down a cable run (point-to-point idea).** The cable is in series with everything behind it. Turn the starting fault current into source ohms per phase, \(Z_{\mathrm{source}} = \frac{V_{LL}}{\sqrt{3} \times I_{\mathrm{SC}}}\). Then \(f = \frac{Z_{\mathrm{cable}}}{Z_{\mathrm{source}}}\), \(M = \frac{1}{1 + f}\), and the far-end current is \(M \times I_{\mathrm{SC,start}}\). M is not \(1 - f\).
- For a balanced three-phase fault, each phase is one conductor long, so use the one-way length. Parallel sets divide the cable ohms by the number of sets.
- This quick form adds ohm magnitudes directly. A full study adds resistance and reactance separately, and uses the cable maker's data.
- **Motors feed the fault.** A running induction motor turns into a brief generator when the voltage collapses. Its current dies out within a few cycles, because nothing keeps its rotor flux up once the supply is gone (4.2.3). A synchronous motor's field is fed from dc, so it keeps generating into the fault and its current fades more slowly (4.2.2).
- For low-voltage motors of unknown size, IEEE 141 reports a common first-cycle estimate of about 4 times their rated current (4.5.4.1). Add that to the source fault current when checking fuse and breaker first-cycle duty. Leave it out for time-delayed relays set past about six cycles (4.5.4.3).

### Worked example: a panel on a cable run from the switchboard {#f2-fault-run-we}

**Scenario.** A 480 V switchboard has 30 kA available. A panel is fed through a run whose impedance is 0.0050 Ω per phase.

1. Source ohms: \(Z_{\mathrm{source}} = \frac{480}{1.732 \times 30{,}000} = 0.00924\ \Omega\).
2. \(f = \frac{0.0050}{0.00924} = 0.541\).
3. \(M = \frac{1}{1.541} = 0.649\).
4. At the panel: \(0.649 \times 30{,}000\ \mathrm{A} = 19{,}465\ \mathrm{A}\), about 19.5 kA.

**Common mistake.** Multiplying by f (16.2 kA) or by \(1 + f\) (46.2 kA). The cable can only lower the current.

## Insulation resistance, PI, DAR, and temperature {#f2-ir}

*Level: II*

- \(\mathrm{PI} = \frac{\text{IR at 10 minutes}}{\text{IR at 1 minute}}\), unless the procedure names other times.
- \(\mathrm{DAR} = \frac{\text{IR at 60 seconds}}{\text{IR at 30 seconds}}\), the pair ATS 7.15.1.B.2 names for the one-minute machine test.
- Both are later over earlier, so a clean, drying insulation reads above 1.
- Insulation resistance falls as the winding warms, so readings are corrected to a reference temperature, 40 °C for rotating machines (IEEE 43-2013, 6.3).
- For thermoplastic insulation, IEEE 43-2013, 6.3.3.1 halves the reading for every 10 °C of rise. Thermosetting insulation uses a gentler factor (6.3.3.2), so use the correction for the insulation system actually in the machine.

### Worked example: PI, DAR, and a temperature correction on a motor {#f2-ir-we}

**Scenario.** A 4,160 V motor winding is tested with a megohmmeter at a winding temperature of 50 °C. The readings are 400 MΩ at 30 seconds, 480 MΩ at 1 minute, and 1,320 MΩ at 10 minutes. You want PI, DAR, and the 1-minute reading referred to 40 °C using the halving rule above.

**Given.** \(\mathrm{IR} (30\ \mathrm{s}) = 400\ \mathrm{M}\Omega\), \(\mathrm{IR} (1\ \mathrm{min}) = 480\ \mathrm{M}\Omega\), \(\mathrm{IR} (10\ \mathrm{min}) = 1{,}320\ \mathrm{M}\Omega\), \(T = 50\,{}^{\circ}\mathrm{C}\)

1. Polarization index, later over earlier: \(\mathrm{PI} = \frac{1{,}320\ \mathrm{M}\Omega}{480\ \mathrm{M}\Omega} = 2.75\).
2. Dielectric absorption ratio: \(\mathrm{DAR} = \frac{480\ \mathrm{M}\Omega}{400\ \mathrm{M}\Omega} = 1.20\).
3. Temperature step: 50 °C is 10 °C above the 40 °C reference, which is one halving step.
4. The winding was warmer than the reference, so the reading is corrected upward: \(\mathrm{IR}(1\ \mathrm{min})\) at 40 °C \(= 480\ \mathrm{M}\Omega \times 2 = 960\ \mathrm{M}\Omega\).
5. PI and DAR are ratios of readings taken at the same temperature, so correcting every reading by the same factor leaves them unchanged.

**Answer.** \(\mathrm{PI} = 2.75\), \(\mathrm{DAR} = 1.20\), and the corrected 1-minute reading is 960 MΩ.

**Common mistake.** Correcting in the wrong direction. A warm winding reads low, so the corrected value is larger than the raw one. Pass-fail limits come from ATS or MTS and the specification, not from this page, and the halving rule fits thermoplastic insulation only.

## Percent error versus percent difference {#f2-percent}

*Level: II*

- Percent error compares a measurement with a known or expected value: \(\frac{\text{measured} - \text{expected}}{\text{expected}} \times 100\%\).
- Percent difference compares two peer values with no reference: \(\frac{\lvert A - B \rvert}{\frac{A + B}{2}} \times 100\%\).
- A turns-ratio result is compared with the calculated or nameplate ratio, which makes it a percent error. ATS 7.2.2.D.3 limits the deviation to one-half percent.

### Worked example: turns-ratio test on a 4,160 V to 480 V transformer {#f2-percent-we}

**Scenario.** A TTR on a 4,160 V to 480 V transformer with a nameplate ratio of 8.667 reads 8.688, 8.671, and 8.679 on the three phases. You want the percent error of the first phase and the percent difference between the first two.

**Given.** \(\text{nameplate} = \frac{4{,}160}{480} = 8.667\), \(A = 8.688\), \(B = 8.671\)

1. Percent error compares with the nameplate: \(\frac{8.688 - 8.667}{8.667} \times 100 = +0.25\%\).
2. The other phases against the nameplate: \(\frac{8.671 - 8.667}{8.667} \times 100 = +0.05\%\) and \(\frac{8.679 - 8.667}{8.667} \times 100 = +0.14\%\).
3. Percent difference between peers uses their average: \(\frac{\lvert 8.688 - 8.671 \rvert}{\frac{8.688 + 8.671}{2}} \times 100 = \frac{0.017}{8.680} \times 100 = 0.20\%\).
4. All three percent errors are inside the one-half percent figure cited above, so the ratio result is acceptable on this point.

**Answer.** +0.25% error on the first phase, and 0.20% difference between the first two phases.

**Common mistake.** Using percent difference when the question compares with a nameplate. The two numbers can be close for tiny deviations, but the denominators are different, so read the wording.

## Multiple of pickup and CT referral {#f2-pickup}

*Level: II*

- Multiple of pickup: \(M = \frac{I}{I_{\mathrm{pickup}}}\), with both currents on the same side of the CT.
- CT ratio: \(\mathrm{CTR} = \frac{\text{primary rating}}{\text{secondary rating}}\), for example 600:5 gives 120.
- \(I_{\mathrm{sec}} = \frac{I_{\mathrm{pri}}}{\mathrm{CTR}}\) when the CT is not saturated, and primary pickup is secondary pickup times CTR.
- At \(M < 1\) a time-overcurrent element does not time out toward a trip.

### Worked example: a 51 element on a 1,200:5 CT {#f2-pickup-we}

**Scenario.** A feeder 51 is set to pick up at 6.0 A secondary on a 1,200:5 CT. A relay test set injects the equivalent of a 7,200 A primary fault. You want the multiple of pickup and the primary pickup.

**Given.** \(\text{CT} = 1{,}200{:}5\), \(I_{\mathrm{pickup}} = 6.0\ \mathrm{A}\ \text{secondary}\), \(I_{\mathrm{fault}} = 7{,}200\ \mathrm{A}\ \text{primary}\)

1. CT ratio: \(\mathrm{CTR} = \frac{1{,}200}{5} = 240\).
2. Fault current on the secondary side: \(I_{\mathrm{sec}} = \frac{7{,}200\ \mathrm{A}}{240} = 30\ \mathrm{A}\).
3. Multiple of pickup: \(M = \frac{30\ \mathrm{A}}{6.0\ \mathrm{A}} = 5.0\).
4. Primary pickup: \(6.0\ \mathrm{A} \times 240 = 1{,}440\ \mathrm{A}\).
5. Check on the primary side: \(\frac{7{,}200\ \mathrm{A}}{1{,}440\ \mathrm{A}} = 5.0\).

**Answer.** The element sees 5.0 times pickup, and its primary pickup is 1,440 A.

**Common mistake.** Dividing a primary current by a secondary setting, \(\frac{7{,}200}{6.0} = 1{,}200\), which skips the CT ratio entirely.

## Common traps at Level II {#f2-traps}

*Level: II*

- Forgetting the \(\sqrt{3}\) on a three-phase problem, or using it on a single-phase one.
- Mixing line-to-line and line-to-neutral voltage.
- Using \(P = V \times I\) on a circuit whose power factor is not 1.
- Swapping \(X_{L}\) and \(X_{C}\), or adding them in a series circuit instead of subtracting.
- Leaving inductance in millihenries or capacitance in microfarads.
- Computing short-circuit current as full-load current times per-unit impedance instead of dividing by it.
- Inverting PI or DAR. The later reading goes on top.
- Comparing a hot insulation reading with a cold benchmark without correcting for temperature.
- Using percent difference when the question asked for percent error, or the reverse.
- Quoting a ratio-deviation limit from memory instead of reading the ATS or MTS paragraph.

Level III builds on these formulas: [Level III formula study guide](#/study/formulas-level-3.md).

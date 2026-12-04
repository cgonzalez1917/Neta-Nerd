# Level II formula study guide {#formulas-level-ii}

*Level: II*

NETA publishes no official per-level formula sheet. The Level II, III, and IV formula pages are a study grouping, not a NETA outline. On the exam the on-screen sheet is the official NETA Electrical Formulae Sheet, which the [math page](#/study/math.md) lists. This page adds the relationships a Level II technician is expected to rebuild without being handed the rearranged formula, with a worked example for each and a drill in the question bank. Memory aids for these formulas, and the field limits that go with them, are on the [Level II quick reference](#/study/quick-reference-level-2.md).

Where a standard defines something, this page names the standard and the section and does not quote it. Check every limit and table in the edition that applies to the job.

## Ohm's law and resistive power {#f2-ohm}

*Level: II*

- `V = I × R`
- `P = V × I = I² × R = V² / R`
- Series: resistances add, and the same current flows through every element, so voltages add.
- Parallel: conductances add, every branch sees the same voltage, so currents add.

### Worked example: loading a test heater bank {#f2-ohm-we1}

**Scenario.** A 480 V single-phase test source feeds a heater bank wired as two elements in series, 12 Ω and 28 Ω, to load a feeder during a temperature-rise check. You want the current and the heat in each element.

**Given.** `V = 480 V`, `R1 = 12 Ω`, `R2 = 28 Ω`

1. Series resistances add: `R_total = 12 Ω + 28 Ω = 40 Ω`.
2. The same current flows in both: `I = V / R_total = 480 V / 40 Ω = 12 A`.
3. Voltage across the 28 Ω element: `V2 = I × R2 = 12 A × 28 Ω = 336 V`. Across the 12 Ω element: `V1 = 12 A × 12 Ω = 144 V`. Check: 336 V + 144 V = 480 V.
4. Heat in each element: `P2 = I² × R2 = 12² A² × 28 Ω = 4,032 W` and `P1 = 12² A² × 12 Ω = 1,728 W`.
5. Total: 4,032 W + 1,728 W = 5,760 W, which matches `V × I = 480 V × 12 A = 5,760 W`.

**Answer.** 12 A flows, the 28 Ω element dissipates 4,032 W, and the 12 Ω element dissipates 1,728 W.

**Common mistake.** Putting the full 480 V across one element. `V² / R = 480² / 28 = 8,229 W` would be the heat if that element sat alone on the source, which is not the series circuit.

### Worked example: two branches in parallel {#f2-ohm-we2}

**Scenario.** A 120 V bench test circuit has a 30 Ω lamp bank and a 60 Ω lamp bank connected in parallel as a dummy load.

**Given.** `V = 120 V`, `R1 = 30 Ω`, `R2 = 60 Ω`

1. Conductances add: `1 / R_total = 1 / 30 + 1 / 60 = 2/60 + 1/60 = 3/60 S`, so `R_total = 60 / 3 = 20 Ω`.
2. Each branch sees the full 120 V: `I1 = 120 V / 30 Ω = 4 A` and `I2 = 120 V / 60 Ω = 2 A`.
3. Currents add: `I_total = 4 A + 2 A = 6 A`. Check: `120 V / 20 Ω = 6 A`.
4. Power: `P = V × I_total = 120 V × 6 A = 720 W`.

**Answer.** 20 Ω total, 6 A from the source, 720 W.

**Common mistake.** Adding the resistances, 30 Ω + 60 Ω = 90 Ω, which is the series answer. A parallel total is always lower than the smallest branch.

## AC reactance and series impedance {#f2-ac}

*Level: II*

- `X_L = 2π × f × L` rises with frequency and inductance.
- `X_C = 1 / (2π × f × C)` falls as frequency or capacitance rises.
- Series R–L–C: `Z = √(R² + (X_L − X_C)²)`, `I = V / Z`, and `PF = R / Z`.
- Current lags the voltage when net reactance is inductive and leads when it is capacitive.
- Convert millihenries to henries and microfarads to farads before you compute reactance.

### Worked example: a reactor in series with a resistor {#f2-ac-we1}

**Scenario.** On a 60 Hz, 120 V supply you connect a 0.05 H test reactor in series with a 12 Ω load resistor and want the current and power factor.

**Given.** `V = 120 V`, `f = 60 Hz`, `R = 12 Ω`, `L = 0.05 H`

1. Inductive reactance: `X_L = 2π × f × L = 2π × 60 Hz × 0.05 H = 18.85 Ω`.
2. Impedance: `Z = √(R² + X_L²) = √(12² + 18.85²) = √(144 + 355.3) = 22.35 Ω`.
3. Current: `I = V / Z = 120 V / 22.35 Ω = 5.37 A`.
4. Power factor: `PF = R / Z = 12 Ω / 22.35 Ω = 0.537`, lagging because the net reactance is inductive.

**Answer.** 5.37 A at a power factor of 0.537 lagging.

**Common mistake.** Adding the ohms directly, 12 Ω + 18.85 Ω = 30.85 Ω, which would give 3.89 A. Resistance and reactance sit at right angles, so they combine as a square root.

### Worked example: adding a capacitor to the same circuit {#f2-ac-we2}

**Scenario.** Now put a 100 µF capacitor in series with that reactor and resistor on the same 120 V, 60 Hz supply.

**Given.** `C = 100 µF = 100 × 10⁻⁶ F`, with `R = 12 Ω` and `X_L = 18.85 Ω` from above

1. Capacitive reactance: `X_C = 1 / (2π × f × C) = 1 / (2π × 60 Hz × 100×10⁻⁶ F) = 26.53 Ω`.
2. Net reactance: `X = X_L − X_C = 18.85 Ω − 26.53 Ω = −7.68 Ω`. The negative sign means the circuit is now capacitive.
3. Impedance: `Z = √(12² + 7.68²) = √(144 + 59.0) = 14.25 Ω`.
4. Current: `I = 120 V / 14.25 Ω = 8.42 A`.
5. Power factor: `PF = 12 / 14.25 = 0.842`, leading.

**Answer.** 8.42 A at a power factor of 0.842 leading.

**Common mistake.** Adding X_L and X_C (45.38 Ω) instead of subtracting. In a series circuit the two reactances oppose each other. Also keep the capacitance in farads, because 100 left as microfarads is off by a factor of a million.

## The power triangle {#f2-power-triangle}

*Level: II*

- `S² = P² + Q²`, with S in kVA, P in kW, Q in kvar.
- `PF = P / S = cos θ`.
- `Q = S × sin θ = P × tan θ`.
- Single phase: `S = V × I` and `P = V × I × PF`.
- A lagging power factor means a net inductive load.

### Worked example: a single-phase motor on a clamp meter {#f2-power-triangle-we}

**Scenario.** A 240 V single-phase pump motor draws 22 A, and a power analyzer shows a power factor of 0.85 lagging. You want real power, reactive power, and the apparent power the feeder carries.

**Given.** `V = 240 V`, `I = 22 A`, `PF = 0.85 lagging`

1. Apparent power: `S = V × I = 240 V × 22 A = 5,280 VA`.
2. Real power: `P = S × PF = 5,280 VA × 0.85 = 4,488 W`.
3. Reactive power from the triangle: `Q = √(S² − P²) = √(5,280² − 4,488²) = 2,781 var`.
4. Check with the angle: `sin θ = √(1 − 0.85²) = 0.527`, and `Q = S × sin θ = 5,280 × 0.527 = 2,781 var`.

**Answer.** `S = 5,280 VA`, `P = 4,488 W`, `Q = 2,781 var` lagging.

**Common mistake.** Reading `V × I = 5,280` as watts. That product is volt-amperes. Real power needs the power factor.

## Balanced three-phase power {#f2-three-phase}

*Level: II*

- `S = √3 × V_L × I_L`.
- `P = √3 × V_L × I_L × PF`, so `I_L = P / (√3 × V_L × PF)`.
- Wye: line voltage is √3 times phase voltage, `V_LN = V_LL / √3`, and line current equals phase current.
- Delta: line voltage equals phase voltage and line current is √3 times phase current.
- Nameplate three-phase voltages such as 480 V and 13.8 kV are line-to-line.

### Worked example: a load bank step on a 480 V generator test {#f2-three-phase-we}

**Scenario.** During a generator acceptance test the load bank is stepped to 150 kW. The line-to-line voltage is 480 V and the bank plus house load runs at 0.80 power factor. You want the line current to compare with the generator's ammeter.

**Given.** `P = 150 kW`, `V_LL = 480 V`, `PF = 0.80`

1. Solve `P = √3 × V_L × I_L × PF` for current: `I_L = P / (√3 × V_L × PF)`.
2. Denominator: `1.732 × 480 V × 0.80 = 665.1 V`.
3. `I_L = 150,000 W / 665.1 V = 225.5 A`.
4. Line-to-neutral voltage for reference: `V_LN = 480 V / 1.732 = 277 V`.
5. Check: `√3 × 480 V × 225.5 A × 0.80 = 149,982 W`, which rounds to 150 kW.

**Answer.** About 225.5 A in each line.

**Common mistake.** Dropping the √3. `150,000 / (480 × 0.80) = 390.6 A` is the single-phase answer and overstates the current by a factor of 1.732.

## Transformer ratio, full-load current, and short-circuit current {#f2-xfmr}

*Level: II*

- Voltage ratio `a = V_H / V_L`, which matches the turns ratio at no load.
- Three-phase full-load current on a winding: `I_FLA = kVA × 1000 / (√3 × V)`, using that winding's own voltage. Single phase drops the √3.
- Bolted infinite-bus fault current: `I_SC = I_FLA / (Z% / 100)`. A lower impedance gives more fault current.
- The two sides of one transformer carry currents in the ratio of the voltages, so `I_L / I_H = V_H / V_L`.

### Worked example: full-load and fault current on a 2,000 kVA unit {#f2-xfmr-we}

**Scenario.** You are checking the available fault current on both sides of a 2,000 kVA, 13,200 V to 480 V three-phase transformer with a nameplate impedance of 5.5%, assuming an infinite source.

**Given.** `kVA = 2,000`, `V_H = 13,200 V`, `V_L = 480 V`, `Z% = 5.5`

1. High-side full-load current: `I_H = 2,000,000 VA / (1.732 × 13,200 V) = 87.48 A`.
2. Low-side full-load current: `I_L = 2,000,000 VA / (1.732 × 480 V) = 2,405.6 A`.
3. Per-unit impedance: `Z = 5.5 / 100 = 0.055`.
4. High-side fault current: `I_SC,H = 87.48 A / 0.055 = 1,590 A`.
5. Low-side fault current: `I_SC,L = 2,405.6 A / 0.055 = 43,739 A`.
6. Check with the voltage ratio: `13,200 / 480 = 27.5`, and `43,739 A / 1,590 A = 27.5`.

**Answer.** About 1.59 kA on the 13.2 kV side and 43.7 kA on the 480 V side.

**Common mistake.** Multiplying by the per-unit impedance instead of dividing. `2,405.6 A × 0.055 = 132 A` is far below full-load current, which should be a warning sign.

## Insulation resistance, PI, DAR, and temperature {#f2-ir}

*Level: II*

- `PI = IR at 10 minutes / IR at 1 minute`, unless the procedure names other times.
- `DAR = IR at 60 seconds / IR at 30 seconds`, the pair ATS 7.15.1.B.2 names for the one-minute machine test.
- Both are later over earlier, so a clean, drying insulation reads above 1.
- Insulation resistance falls as the winding warms, so readings are corrected to a reference temperature, 40 °C for rotating machines (IEEE 43-2013, 6.3).
- For thermoplastic insulation, IEEE 43-2013, 6.3.3.1 halves the reading for every 10 °C of rise. Thermosetting insulation uses a gentler factor (6.3.3.2), so use the correction for the insulation system actually in the machine.

### Worked example: PI, DAR, and a temperature correction on a motor {#f2-ir-we}

**Scenario.** A 4,160 V motor winding is tested with a megohmmeter at a winding temperature of 50 °C. The readings are 400 MΩ at 30 seconds, 480 MΩ at 1 minute, and 1,320 MΩ at 10 minutes. You want PI, DAR, and the 1-minute reading referred to 40 °C using the halving rule above.

**Given.** `IR(30 s) = 400 MΩ`, `IR(1 min) = 480 MΩ`, `IR(10 min) = 1,320 MΩ`, `T = 50 °C`

1. Polarization index, later over earlier: `PI = 1,320 MΩ / 480 MΩ = 2.75`.
2. Dielectric absorption ratio: `DAR = 480 MΩ / 400 MΩ = 1.20`.
3. Temperature step: 50 °C is 10 °C above the 40 °C reference, which is one halving step.
4. The winding was warmer than the reference, so the reading is corrected upward: `IR(1 min) at 40 °C = 480 MΩ × 2 = 960 MΩ`.
5. PI and DAR are ratios of readings taken at the same temperature, so correcting every reading by the same factor leaves them unchanged.

**Answer.** `PI = 2.75`, `DAR = 1.20`, and the corrected 1-minute reading is 960 MΩ.

**Common mistake.** Correcting in the wrong direction. A warm winding reads low, so the corrected value is larger than the raw one. Pass-fail limits come from ATS or MTS and the specification, not from this page, and the halving rule fits thermoplastic insulation only.

## Percent error versus percent difference {#f2-percent}

*Level: II*

- Percent error compares a measurement with a known or expected value: `(measured − expected) / expected × 100%`.
- Percent difference compares two peer values with no reference: `|A − B| / ((A + B) / 2) × 100%`.
- A turns-ratio result is compared with the calculated or nameplate ratio, which makes it a percent error. ATS 7.2.2.D.3 limits the deviation to one-half percent.

### Worked example: turns-ratio test on a 4,160 V to 480 V transformer {#f2-percent-we}

**Scenario.** A TTR on a 4,160 V to 480 V transformer with a nameplate ratio of 8.667 reads 8.688, 8.671, and 8.679 on the three phases. You want the percent error of the first phase and the percent difference between the first two.

**Given.** `nameplate = 4,160 / 480 = 8.667`, `A = 8.688`, `B = 8.671`

1. Percent error compares with the nameplate: `(8.688 − 8.667) / 8.667 × 100 = +0.25%`.
2. The other phases against the nameplate: `(8.671 − 8.667) / 8.667 × 100 = +0.05%` and `(8.679 − 8.667) / 8.667 × 100 = +0.14%`.
3. Percent difference between peers uses their average: `|8.688 − 8.671| / ((8.688 + 8.671) / 2) × 100 = 0.017 / 8.680 × 100 = 0.20%`.
4. All three percent errors are inside the one-half percent figure cited above, so the ratio result is acceptable on this point.

**Answer.** +0.25% error on the first phase, and 0.20% difference between the first two phases.

**Common mistake.** Using percent difference when the question compares with a nameplate. The two numbers can be close for tiny deviations, but the denominators are different, so read the wording.

## Multiple of pickup and CT referral {#f2-pickup}

*Level: II*

- Multiple of pickup: `M = I / I_pickup`, with both currents on the same side of the CT.
- CT ratio: `CTR = primary rating / secondary rating`, for example 600:5 gives 120.
- `I_sec = I_pri / CTR` when the CT is not saturated, and primary pickup is secondary pickup times CTR.
- At `M < 1` a time-overcurrent element does not time out toward a trip.

### Worked example: a 51 element on a 1,200:5 CT {#f2-pickup-we}

**Scenario.** A feeder 51 is set to pick up at 6.0 A secondary on a 1,200:5 CT. A relay test set injects the equivalent of a 7,200 A primary fault. You want the multiple of pickup and the primary pickup.

**Given.** `CT = 1,200:5`, `I_pickup = 6.0 A secondary`, `I_fault = 7,200 A primary`

1. CT ratio: `CTR = 1,200 / 5 = 240`.
2. Fault current on the secondary side: `I_sec = 7,200 A / 240 = 30 A`.
3. Multiple of pickup: `M = 30 A / 6.0 A = 5.0`.
4. Primary pickup: `6.0 A × 240 = 1,440 A`.
5. Check on the primary side: `7,200 A / 1,440 A = 5.0`.

**Answer.** The element sees 5.0 times pickup, and its primary pickup is 1,440 A.

**Common mistake.** Dividing a primary current by a secondary setting, `7,200 / 6.0 = 1,200`, which skips the CT ratio entirely.

## Common traps at Level II {#f2-traps}

*Level: II*

- Forgetting the √3 on a three-phase problem, or using it on a single-phase one.
- Mixing line-to-line and line-to-neutral voltage.
- Using `P = V × I` on a circuit whose power factor is not 1.
- Swapping `X_L` and `X_C`, or adding them in a series circuit instead of subtracting.
- Leaving inductance in millihenries or capacitance in microfarads.
- Computing short-circuit current as full-load current times per-unit impedance instead of dividing by it.
- Inverting PI or DAR. The later reading goes on top.
- Comparing a hot insulation reading with a cold benchmark without correcting for temperature.
- Using percent difference when the question asked for percent error, or the reverse.
- Quoting a ratio-deviation limit from memory instead of reading the ATS or MTS paragraph.

Level III builds on these formulas: [Level III formula study guide](#/study/formulas-level-3.md).

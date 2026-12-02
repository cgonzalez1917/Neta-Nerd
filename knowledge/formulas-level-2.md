# Level II formula study guide {#formulas-level-ii}

*Level: II*

NETA publishes no official per-level formula sheet. The Level II, III, and IV formula pages are a study grouping, not a NETA outline. On the exam the on-screen sheet is the official NETA Electrical Formulae Sheet, which the [math page](#/study/math.md) lists. This page adds the relationships a Level II technician is expected to rebuild without being handed the rearranged formula, with a worked example for each and a drill in the question bank.

Where a standard defines something, this page names the standard and the section and does not quote it. Check every limit and table in the edition that applies to the job.

## Ohm's law and resistive power {#f2-ohm}

*Level: II*

- `V = I × R`
- `P = V × I = I² × R = V² / R`
- Series: resistances add, and the same current flows through every element, so voltages add.
- Parallel: conductances add, every branch sees the same voltage, so currents add.

Worked example: 480 V across 8 Ω and 16 Ω in series. Current is 480 / 24 = 20 A. The 16 Ω resistor dissipates 20² × 16 = 6,400 W and the 8 Ω resistor 3,200 W. The 9,600 W total matches 480 V × 20 A. Using the full 480 V across one resistor is the usual slip.

## AC reactance and series impedance {#f2-ac}

*Level: II*

- `X_L = 2π × f × L` rises with frequency and inductance.
- `X_C = 1 / (2π × f × C)` falls as frequency or capacitance rises.
- Series R–L–C: `Z = √(R² + (X_L − X_C)²)`, `I = V / Z`, and `PF = R / Z`.
- Current lags the voltage when net reactance is inductive and leads when it is capacitive.
- Convert millihenries to henries and microfarads to farads before you compute reactance.

Worked example: 120 V, 60 Hz, 25 Ω in series with 0.08 H. `X_L = 2π × 60 × 0.08 = 30.16 Ω`, `Z = √(25² + 30.16²) = 39.17 Ω`, `I = 3.06 A`, power factor 25 / 39.17 = 0.638 lagging. Resistance and reactance do not add directly; they sit at right angles.

## The power triangle {#f2-power-triangle}

*Level: II*

- `S² = P² + Q²`, with S in kVA, P in kW, Q in kvar.
- `PF = P / S = cos θ`.
- `Q = S × sin θ = P × tan θ`.
- Single phase: `S = V × I` and `P = V × I × PF`.
- A lagging power factor means a net inductive load.

Worked example: 240 V, 15 A, power factor 0.80 lagging. `S = 3,600 VA`, `P = 2,880 W`, and `Q = √(3,600² − 2,880²) = 2,160 VAR`. A power factor of 0.80 is a 3-4-5 triangle, so the sine is 0.60 and `Q = 3,600 × 0.60`. You never need the voltage to rebuild the triangle from kW and power factor.

## Balanced three-phase power {#f2-three-phase}

*Level: II*

- `S = √3 × V_L × I_L`.
- `P = √3 × V_L × I_L × PF`, so `I_L = P / (√3 × V_L × PF)`.
- Wye: line voltage is √3 times phase voltage, `V_LN = V_LL / √3`, and line current equals phase current.
- Delta: line voltage equals phase voltage and line current is √3 times phase current.
- Nameplate three-phase voltages such as 480 V and 13.8 kV are line-to-line.

Worked example: 75 kW at 480 V and 0.90 power factor. `I_L = 75,000 / (√3 × 480 × 0.90) = 100.2 A`. Without the √3 you get 173.6 A, almost double, which is the commonest Level II arithmetic slip. Keep √3 as a radical until the last step.

## Transformer ratio, full-load current, and short-circuit current {#f2-xfmr}

*Level: II*

- Voltage ratio `a = V_H / V_L`, which matches the turns ratio at no load.
- Three-phase full-load current on a winding: `I_FLA = kVA × 1000 / (√3 × V)`, using that winding's own voltage. Single phase drops the √3.
- Bolted infinite-bus fault current: `I_SC = I_FLA / (Z% / 100)`. A lower impedance gives more fault current.
- The two sides of one transformer carry currents in the ratio of the voltages, so `I_L / I_H = V_H / V_L`.

Worked example: a 1,500 kVA, 13,800 V to 480 V unit at 5.75%. `I_H = 62.76 A` and `I_L = 1,804 A`. High-side fault current is 62.76 / 0.0575 = 1,091 A. Low-side fault current is 1,804 / 0.0575 = 31,378 A, 28.75 times larger, the same as the voltage ratio. Multiplying by the per-unit impedance instead of dividing is a classic wrong turn.

## Insulation resistance, PI, DAR, and temperature {#f2-ir}

*Level: II*

- `PI = IR at 10 minutes / IR at 1 minute`, unless the procedure names other times.
- `DAR = IR at 60 seconds / IR at 30 seconds`, the pair ATS 7.15.1.B.2 names for the one-minute machine test.
- Both are later over earlier, so a clean, drying insulation reads above 1.
- Insulation resistance falls as the winding warms, so readings are corrected to a reference temperature, 40 °C for rotating machines (IEEE 43-2013, 6.3).
- For thermoplastic insulation, IEEE 43-2013, 6.3.3.1 halves the reading for every 10 °C of rise. Thermosetting insulation uses a gentler factor (6.3.3.2), so use the correction for the insulation system actually in the machine.

Worked example: 2.0 GΩ read at 30 °C and referred to 40 °C with the halving rule becomes 2.0 × 0.5 = 1.0 GΩ. A reading taken colder than the reference is corrected downward, and one taken hotter is corrected upward. Pass-fail limits come from ATS or MTS and the specification, not from this page.

## Percent error versus percent difference {#f2-percent}

*Level: II*

- Percent error compares a measurement with a known or expected value: `(measured − expected) / expected × 100%`.
- Percent difference compares two peer values with no reference: `|A − B| / ((A + B) / 2) × 100%`.
- A turns-ratio result is compared with the calculated or nameplate ratio, which makes it a percent error. ATS 7.2.2.D.3 limits the deviation to one-half percent.

Worked example: 10.04 measured against a 10.00 nameplate is `(0.04 / 10.00) × 100 = +0.40%`. The percent difference between 4.012 and 3.990 is `0.022 / 4.001 × 100 = 0.550%`. For tiny deviations the two come out almost equal, so read the wording of the question for which denominator it wants.

## Multiple of pickup and CT referral {#f2-pickup}

*Level: II*

- Multiple of pickup: `M = I / I_pickup`, with both currents on the same side of the CT.
- CT ratio: `CTR = primary rating / secondary rating`, for example 600:5 gives 120.
- `I_sec = I_pri / CTR` when the CT is not saturated, and primary pickup is secondary pickup times CTR.
- At `M < 1` a time-overcurrent element does not time out toward a trip.

Worked example: a 51 element on a 600:5 CT picks up at 4.5 A secondary. A 3,600 A primary fault is 30 A secondary, so `M = 30 / 4.5 = 6.67`. On the primary side the pickup is 4.5 × 120 = 540 A, and 3,600 / 540 gives the same 6.67. Dividing a primary current by a secondary setting is the usual error.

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

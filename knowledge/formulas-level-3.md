# Level III formula study guide {#formulas-level-iii}

*Level: III*

NETA publishes no official per-level formula sheet. The Level II, III, and IV formula pages are a study grouping, not a NETA outline. Level III assumes you can already use the [Level II formulas](#/study/formulas-level-2.md). This page adds relay curves, trip-unit timing, CT burden, ground-fault current, insulation power factor, a first look at symmetrical components, and the per-unit system, with a worked example for each and drills in the question bank. Converting a per-unit fault into amperes, and solving a coordination study for a time dial, are on the [Level IV formula page](#/study/formulas-level-4.md). Memory aids for these formulas, and the field limits that go with them, are on the [Level III quick reference](#/study/quick-reference-level-3.md).

Where a standard defines something, this page names the standard and the section and does not quote it. Work every field number from the edition and the manufacturer data that apply.

## IEEE C37.112 inverse-time curves {#f3-c37112}

*Level: III*

- Multiple of pickup: `M = I / I_pickup`, both currents on the same side of the CT.
- For `M > 1`: `t = TD × (A / (M^p − 1) + B)`. The time dial `TD` scales the whole bracket. It is a multiplier, not a time in seconds.
- Constants used in this bank, from IEEE C37.112-2018, Table 1: moderately inverse `A = 0.0515, B = 0.114, p = 0.02`; very inverse `A = 19.61, B = 0.491, p = 2`; extremely inverse `A = 28.2, B = 0.1217, p = 2`.
- A larger multiple of pickup makes the denominator larger and the time shorter, which is what inverse means.
- Use the curve family the relay is set to. The IEC constants are a different family, and a manufacturer curve may differ from the IEEE one.

### Worked example: extremely inverse relay test point {#f3-c37112-we1}

**Scenario.** A feeder 51 uses the extremely inverse curve with a time dial of 4.0 and a pickup of 5.0 A secondary. The test set injects 25.0 A. You want the expected operate time.

**Given.** `TD = 4.0`, `I_pickup = 5.0 A`, `I = 25.0 A`, `A = 28.2`, `B = 0.1217`, `p = 2`

1. Multiple of pickup: `M = 25.0 A / 5.0 A = 5`.
2. Denominator: `M² − 1 = 25 − 1 = 24`.
3. Inverse term: `A / 24 = 28.2 / 24 = 1.175 s`.
4. Add the constant: `1.175 + 0.1217 = 1.2967 s`.
5. Scale by the time dial: `t = 4.0 × 1.2967 s = 5.19 s`.

**Answer.** The test set should record about 5.19 s.

**Common mistake.** Reading the dial as seconds, which would give 4.0 s, or leaving B out, which gives `4.0 × 1.175 = 4.70 s`.

### Worked example: the moderately inverse exponent {#f3-c37112-we2}

**Scenario.** A relay is on the moderately inverse curve with a time dial of 2.0, and the fault is 6 times pickup.

**Given.** `TD = 2.0`, `M = 6`, `A = 0.0515`, `B = 0.114`, `p = 0.02`

1. Raise the multiple to the exponent: `M^p = 6^0.02 = 1.0365`.
2. Denominator: `M^p − 1 = 0.0365`.
3. Inverse term: `A / 0.0365 = 0.0515 / 0.0365 = 1.412 s`.
4. Add the constant: `1.412 + 0.114 = 1.526 s`.
5. Scale by the time dial: `t = 2.0 × 1.526 s = 3.05 s`.

**Answer.** About 3.05 s.

**Common mistake.** Keying in the exponent as 2 instead of 0.02. That gives `0.0515 / 35 + 0.114 = 0.115 s` per unit of dial, which is far too fast for this curve.

## Long-time and short-time trip-unit timing {#f3-lt-st}

*Level: III*

- Many long-time bands are I²t. If the delay at 6 times the long-time pickup is `t6`, then `t = t6 × (6 × I_LTPU / I)²` for any current above pickup.
- A short-time band may be definite time, where the delay is the same at every current above the short-time pickup, or I²t, depending on the trip unit and the switch setting.
- Instantaneous has no intentional delay.
- This is a generic practice model. A real trip unit follows the manufacturer's published curve, so confirm the characteristic and the multiple at which its delay is defined.

### Worked example: scaling a long-time delay and a short-time delay {#f3-lt-st-we}

**Scenario.** A low-voltage breaker trip unit has a long-time pickup of 1,200 A, and its published I²t band gives 12 s at 6 times pickup (7,200 A). A test injects 3,000 A. The short-time band is definite time at 0.30 s with a pickup of 4,800 A.

**Given.** `I_LTPU = 1,200 A`, `t6 = 12 s`, `I_test = 3,000 A`

1. Check the test current is above pickup: `3,000 A / 1,200 A = 2.5` times pickup.
2. I²t scaling from the 6-times point: `t = t6 × (6 × I_LTPU / I)² = 12 s × (7,200 A / 3,000 A)²`.
3. Ratio and square: `7,200 / 3,000 = 2.4`, and `2.4² = 5.76`.
4. `t = 12 s × 5.76 = 69.1 s`.
5. For the short-time band, 3,000 A is below its 4,800 A pickup, so only long-time applies. A test at 8,000 A would meet the definite-time band, which still trips in 0.30 s.

**Answer.** About 69 s at 3,000 A, and 0.30 s at any current above the short-time pickup.

**Common mistake.** Scaling linearly, `12 × 2.4 = 28.8 s`, or applying the I²t rule to a definite-time band. This model is generic, so use the manufacturer's published curve for the real trip unit.

## CT burden and a steady-state saturation screen {#f3-ct}

*Level: III*

- Secondary voltage `V_s = I_s × Z_b`, and burden in volt-amperes `VA = I_s² × Z_b`.
- Burden is the relay or meter input, plus the round-trip lead resistance, plus the CT's own winding resistance.
- A nameplate burden is quoted at rated secondary current. In service, VA rises with the square of the secondary current.
- Steady-state screen: `I_s,max ≈ V_knee / (R_CT + R_leads + R_relay)`, and `I_p,max ≈ I_s,max × CTR`. It ignores remanence and dc offset, so a CT that passes the screen can still saturate on a high X/R fault. IEEE C37.110 covers the offset case, and the [CT saturation math](#/study/instrument-transformers.md/ct-saturation-math) section works it.

### Worked example: burden and a saturation screen on a 1,200:5 CT {#f3-ct-we}

**Scenario.** A 1,200:5 C400 CT feeds a relay through leads that measure 0.25 Ω one way. The CT winding resistance is 0.6 Ω and the relay input is 0.1 Ω. You want the burden VA at a few currents and the largest primary current the steady-state screen allows.

**Given.** `V_knee = 400 V` (the C400 rating, used as the knee voltage in the screen), `R_CT = 0.6 Ω`, `R_lead = 0.25 Ω one way`, `R_relay = 0.1 Ω`, `CTR = 240`

1. Lead loop resistance: `2 × 0.25 Ω = 0.50 Ω`.
2. External burden: `0.50 Ω + 0.1 Ω = 0.60 Ω`.
3. Burden VA at rated 5 A: `VA = I² × Z = 5² A² × 0.60 Ω = 15 VA`.
4. Burden VA at 40 A secondary: `VA = 40² A² × 0.60 Ω = 960 VA`, which is 64 times larger because current is 8 times larger.
5. Total loop resistance for the screen: `0.6 Ω + 0.50 Ω + 0.1 Ω = 1.20 Ω`.
6. `I_s,max = 400 V / 1.20 Ω = 333 A`.
7. `I_p,max = 333 A × 240 = 80,000 A`.

**Answer.** 15 VA at 5 A, 960 VA at 40 A, and a screening limit of about 80 kA primary.

**Common mistake.** Counting the leads one way, which uses 1.0 Ω of loop resistance instead of 1.2 Ω and overstates the CT. The screen also ignores dc offset and remanence, so a CT that passes can still saturate on a high X/R fault.

## Ground-fault current and residual pickup {#f3-ground}

*Level: III*

- Residual current is the phasor sum of the phase currents, `Ia + Ib + Ic = 3 × I₀`. It is not the sum of the magnitudes.
- A balanced load cancels to nearly zero residual even though each phase is large.
- Primary pickup is secondary pickup times CT ratio, the same as for a phase element.
- Solidly grounded wye, source impedance neglected: `V_LN = V_LL / √3`, and `I_G ≈ V_LN / R_G`.

### Worked example: a residual relay on a resistance-grounded 4,160 V system {#f3-ground-we}

**Scenario.** A 4,160 V wye system is grounded through a 12 Ω neutral resistor. A residual ground relay sits on 600:5 CTs and is set to pick up at 1.0 A secondary. You want the ground-fault current for a bolted fault and the multiple of pickup, neglecting source impedance.

**Given.** `V_LL = 4,160 V`, `R_G = 12 Ω`, `CT = 600:5`, `I_pickup = 1.0 A secondary`

1. Line-to-neutral voltage: `V_LN = 4,160 V / 1.732 = 2,402 V`.
2. Ground-fault current: `I_G = V_LN / R_G = 2,402 V / 12 Ω = 200 A`.
3. CT ratio: `600 / 5 = 120`, so the primary pickup is `1.0 A × 120 = 120 A`.
4. Multiple of pickup: `200 A / 120 A = 1.67`.

**Answer.** About 200 A of ground-fault current, or 1.67 times the residual pickup.

**Common mistake.** Using 4,160 V in `V / R`, which gives 347 A. A line-to-ground fault is driven by the line-to-neutral voltage.

## Insulation power factor and tan δ {#f3-pf}

*Level: III*

- Insulation power factor `PF = watts / (V × I)` of the test, and it equals `sin δ`, where δ is the small loss angle.
- Dissipation factor is `tan δ`. For small angles `sin δ ≈ tan δ ≈ δ` in radians, so the two are nearly the same number. IEEE C57.152-2025, 7.2.14.1.1 treats them as interchangeable for transformer insulation at low power factors.
- Report insulation power factor as a percent, for example 0.40%. It is not a load power factor of 0.40.
- The exact relation is `tan δ = PF / √(1 − PF²)`.

### Worked example: a bushing power-factor test {#f3-pf-we}

**Scenario.** A power-factor test set applies 10 kV to a bushing and records 3.2 mA of charging current and 0.112 W of loss. You want the insulation power factor and tan δ.

**Given.** `V = 10 kV`, `I = 3.2 mA`, `W = 0.112 W`

1. Apparent power: `S = V × I = 10,000 V × 0.0032 A = 32 VA`.
2. Power factor: `PF = W / S = 0.112 W / 32 VA = 0.0035`.
3. As a percent: `0.0035 × 100 = 0.35%`.
4. Exact tan δ: `0.0035 / √(1 − 0.0035²) = 0.0035000`, the same to every digit a meter shows.

**Answer.** The insulation power factor is 0.35%, and tan δ is also 0.35%.

**Common mistake.** Reading 0.0035 or 0.35% as a load power factor of 0.35. Insulation power factor is a small loss fraction, and healthy insulation sits near zero, not near 1.

## Symmetrical components, introduction {#f3-seq}

*Level: III*

- Any unbalanced three-phase set is the sum of positive-sequence (normal ABC rotation), negative-sequence (ACB rotation), and zero-sequence (three equal phasors in phase) sets.
- The operator `a = 1∠120°`, `a² = 1∠240°`, and `1 + a + a² = 0`.
- `I₀ = (Ia + Ib + Ic) / 3`, `I₁ = (Ia + a × Ib + a² × Ic) / 3`, `I₂ = (Ia + a² × Ib + a × Ic) / 3`.
- Recovery: `Ia = I₀ + I₁ + I₂`, `Ib = I₀ + a² × I₁ + a × I₂`, `Ic = I₀ + a × I₁ + a² × I₂`.
- A balanced positive-sequence load has `I₀ = I₂ = 0`. Zero-sequence current is what a residual ground relay sees.

### Worked example: a lost phase on a four-wire feeder {#f3-seq-we}

**Scenario.** A four-wire feeder loses phase C, and a power-quality recorder shows `Ia = 120∠0° A`, `Ib = 120∠−120° A`, `Ic = 0`. You want the sequence components.

**Given.** `Ia = 120∠0°`, `Ib = 120∠−120°`, `Ic = 0`, `a = 1∠120°`

1. Zero sequence: `I₀ = (Ia + Ib + Ic) / 3`. In rectangular form `Ib = −60 − j103.9`, so `Ia + Ib = 60 − j103.9 = 120∠−60°`, and `I₀ = 40∠−60° A`.
2. Positive sequence: `a × Ib = 120∠0° = 120`, so `I₁ = (120 + 120 + 0) / 3 = 80∠0° A`.
3. Negative sequence: `a² × Ib = 120∠120° = −60 + j103.9`, so `Ia + a² × Ib = 60 + j103.9 = 120∠60°`, and `I₂ = 40∠60° A`.
4. Check by recovery: `Ia = I₀ + I₁ + I₂ = (20 − j34.6) + 80 + (20 + j34.6) = 120 A`. And `Ic = I₀ + a × I₁ + a² × I₂ = 0`, as it should be.

**Answer.** `I₀ = 40 A`, `I₁ = 80 A`, `I₂ = 40 A`, with the angles above. A residual ground relay sees `3 × I₀ = 120 A`.

**Common mistake.** Putting `a` and `a²` on the wrong phases in the positive and negative sequence formulas. The recovery check catches that, because the phase currents will not come back.

## Per-unit system and base change {#f3-per-unit}

*Level: III*

- `Z_base = V_base² / S_base` and `I_base = S_base / (√3 × V_base)`, with `V_base` line-to-line. `Z_pu = Z_ohms / Z_base`.
- A transformer nameplate percent impedance is per-unit on its own kVA and voltage. 5.75% is 0.0575 pu.
- Base change: `Z_new = Z_old × (S_new / S_old) × (V_old / V_new)²`. At the same voltage only the MVA ratio matters. See Blackburn and Domin, Protective Relaying, 4th ed., 2.10, Equation 2.34.
- Bolted three-phase fault at 1.0 pu prefault voltage: `I_f,pu = 1 / Z₁,pu`, and `I_f amperes = I_f,pu × I_base`.

### Worked example: putting two impedances on one base {#f3-per-unit-we}

**Scenario.** A study uses a 100 MVA base at 13.8 kV. A 7.5 MVA transformer is nameplated 5.5% on its own base, and the utility source is given as 0.12 pu on the study base. You want the total impedance and the bolted three-phase fault in per-unit.

**Given.** `Z_xfmr = 5.5% on 7.5 MVA`, `Z_source = 0.12 pu on 100 MVA`, `V_f = 1.0 pu`

1. Convert the percent to per-unit: `5.5% = 0.055 pu`.
2. Base change at the same voltage, only the MVA ratio matters: `Z_new = 0.055 × (100 MVA / 7.5 MVA) = 0.055 × 13.33 = 0.733 pu`.
3. Add the series impedances on the common base: `Z_total = 0.12 + 0.733 = 0.853 pu`.
4. Fault current: `I_f,pu = 1.0 / 0.853 = 1.172 pu`.

**Answer.** `Z_total = 0.853 pu` and `I_f = 1.17 pu`. Multiply by the base current for amperes, as shown on the Level IV page.

**Common mistake.** Adding 0.12 and 0.055 without moving them to the same base. Percent impedances on different MVA bases cannot be added until they are converted.

## Differential-relay slope {#f3-diff}

*Level: III*

- After CT ratio and transformer connection compensation, with both winding currents defined into the zone: `I_op = |I_W1 + I_W2|`.
- Restraint in the convention used in this bank: `I_rt = (|I_W1| + |I_W2|) / 2`. Other manufacturers use a different definition, so use the one in the relay manual.
- A percent-slope element trips only when `I_op` is above the minimum pickup and above `k × I_rt`.
- On a through-current point the two winding currents are nearly equal and opposite, so `I_op` is only the mismatch. On an internal fault they add.

### Worked example: a through-current point and an internal fault {#f3-diff-we}

**Scenario.** A transformer differential element has a slope setting `k = 0.30`, a minimum pickup of 0.35 A, and uses the restraint definition above. A relay test reports two cases after CT ratio and connection compensation.

**Given.** `k = 0.30`, `minimum = 0.35 A`

*Case 1, external fault.* `W1 = 3.8 A into the zone`, `W2 = 3.5 A out of the zone`.

1. W2 counts as −3.5 A into the zone: `I_op = |3.8 + (−3.5)| = 0.30 A`.
2. Restraint: `I_rt = (3.8 + 3.5) / 2 = 3.65 A`.
3. Slope line: `0.30 × 3.65 = 1.095 A`.
4. `0.30 A` is below both 0.35 A and 1.095 A, so the element restrains.

*Case 2, internal fault.* `W1 = 3.0 A in`, `W2 = 2.5 A in`.

1. `I_op = |3.0 + 2.5| = 5.5 A`.
2. `I_rt = (3.0 + 2.5) / 2 = 2.75 A`, so the slope line is `0.30 × 2.75 = 0.825 A`.
3. `5.5 A` is above both 0.35 A and 0.825 A, so the element trips.

**Answer.** Case 1 restrains and Case 2 trips.

**Common mistake.** Adding 3.8 and 3.5 without reversing the sign of the outgoing current. That gives 7.3 A of operating current on an external fault and a false trip.

## Common traps at Level III {#f3-traps}

*Level: III*

- Forming a multiple of pickup with a primary current and a secondary pickup, or the reverse.
- Reading the time dial as seconds.
- Putting the wrong exponent in the curve, especially 2 on the moderately inverse curve.
- Treating a definite-time short-time band as I²t, or an I²t long-time band as a fixed delay.
- Taking burden VA from the nameplate when the secondary current is not the rated current.
- Using one-way lead resistance in a burden or saturation estimate.
- Trusting a knee-voltage check that ignored dc offset on a high X/R fault.
- Adding phase-current magnitudes to estimate residual current.
- Using line-to-line voltage in `V / R` for a line-to-ground fault.
- Reading a 0.40% insulation power factor as 0.40, or as 40%.
- Mixing up the `a` and `a²` placements in the sequence formulas.
- Changing the MVA base without scaling the per-unit impedance, or scaling by the voltage ratio instead of its square.
- Using `I_base = S_base / V_base` and leaving out the √3.
- Summing both winding currents of a through-fault in a differential check without reversing the sign of the outgoing current.

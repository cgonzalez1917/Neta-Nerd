# Level III formula study guide {#formulas-level-iii}

*Level: III*

NETA publishes no official per-level formula sheet. The Level II, III, and IV formula pages are a study grouping, not a NETA outline. Level III assumes you can already use the [Level II formulas](#/study/formulas-level-2.md). This page adds relay curves, trip-unit timing, CT burden, ground-fault current, insulation power factor, a first look at symmetrical components, and the per-unit system, with a worked example for each and drills in the question bank. Converting a per-unit fault into amperes, and solving a coordination study for a time dial, are on the [Level IV formula page](#/study/formulas-level-4.md).

Where a standard defines something, this page names the standard and the section and does not quote it. Work every field number from the edition and the manufacturer data that apply.

## IEEE C37.112 inverse-time curves {#f3-c37112}

*Level: III*

- Multiple of pickup: `M = I / I_pickup`, both currents on the same side of the CT.
- For `M > 1`: `t = TD × (A / (M^p − 1) + B)`. The time dial `TD` scales the whole bracket. It is a multiplier, not a time in seconds.
- Constants used in this bank, from IEEE C37.112-2018, Table 1: moderately inverse `A = 0.0515, B = 0.114, p = 0.02`; very inverse `A = 19.61, B = 0.491, p = 2`; extremely inverse `A = 28.2, B = 0.1217, p = 2`.
- A larger multiple of pickup makes the denominator larger and the time shorter, which is what inverse means.
- Use the curve family the relay is set to. The IEC constants are a different family, and a manufacturer curve may differ from the IEEE one.

Worked example: very inverse, `TD = 3.0`, pickup 3 A, injection 12 A. `M = 4`, so `M² − 1 = 15`, `A / 15 = 1.307`, and adding B gives 1.798. Times the dial: 5.40 s. The moderately inverse exponent is 0.02, not 2, so key it in carefully. More worked curve math, including the reset equation, is in the [inverse-time curve math](#/study/relays.md/curve-math) section. Solving the same equation for a time dial, as in a coordination check, is on the [Level IV page](#/study/formulas-level-4.md/f4-coord).

## Long-time and short-time trip-unit timing {#f3-lt-st}

*Level: III*

- Many long-time bands are I²t. If the delay at 6 times the long-time pickup is `t6`, then `t = t6 × (6 × I_LTPU / I)²` for any current above pickup.
- A short-time band may be definite time, where the delay is the same at every current above the short-time pickup, or I²t, depending on the trip unit and the switch setting.
- Instantaneous has no intentional delay.
- This is a generic practice model. A real trip unit follows the manufacturer's published curve, so confirm the characteristic and the multiple at which its delay is defined.

Worked example: long-time pickup 800 A, 20 s at 6 times pickup (4,800 A). At 2,400 A, `t = 20 × (4,800 / 2,400)² = 80 s`. Half the current takes four times as long. A definite-time short-time band set to 0.20 s still trips in 0.20 s at 8,000 A; scaling it as if it were I²t would be wrong.

## CT burden and a steady-state saturation screen {#f3-ct}

*Level: III*

- Secondary voltage `V_s = I_s × Z_b`, and burden in volt-amperes `VA = I_s² × Z_b`.
- Burden is the relay or meter input, plus the round-trip lead resistance, plus the CT's own winding resistance.
- A nameplate burden is quoted at rated secondary current. In service, VA rises with the square of the secondary current.
- Steady-state screen: `I_s,max ≈ V_knee / (R_CT + R_leads + R_relay)`, and `I_p,max ≈ I_s,max × CTR`. It ignores remanence and dc offset, so a CT that passes the screen can still saturate on a high X/R fault. IEEE C37.110 covers the offset case, and the [CT saturation math](#/study/instrument-transformers.md/ct-saturation-math) section works it.

Worked example: 600:5 CT, 0.5 Ω burden at 8.0 A secondary. `V_s = 4.0 V` and `VA = 8.0 × 4.0 = 32 VA`, against 12.5 VA at the rated 5 A. For a 200 V knee and 0.3 + 0.4 + 0.2 = 0.9 Ω of loop resistance, `I_s,max = 222 A` and `I_p,max = 222 × 120 = 26.7 kA`. Using one-way lead resistance understates the burden and overstates the CT.

## Ground-fault current and residual pickup {#f3-ground}

*Level: III*

- Residual current is the phasor sum of the phase currents, `Ia + Ib + Ic = 3 × I₀`. It is not the sum of the magnitudes.
- A balanced load cancels to nearly zero residual even though each phase is large.
- Primary pickup is secondary pickup times CT ratio, the same as for a phase element.
- Solidly grounded wye, source impedance neglected: `V_LN = V_LL / √3`, and `I_G ≈ V_LN / R_G`.

Worked example: 400:5 CT with a 0.5 A secondary residual pickup is 0.5 × 80 = 40 A primary. A 480 V system with a 5.5 Ω fault path carries `277.1 / 5.5 = 50.4 A`, above that pickup. Using the 480 V line-to-line figure would give 87.3 A, high by √3.

## Insulation power factor and tan δ {#f3-pf}

*Level: III*

- Insulation power factor `PF = watts / (V × I)` of the test, and it equals `sin δ`, where δ is the small loss angle.
- Dissipation factor is `tan δ`. For small angles `sin δ ≈ tan δ ≈ δ` in radians, so the two are nearly the same number. IEEE C57.152-2025, 7.2.14.1.1 treats them as interchangeable for transformer insulation at low power factors.
- Report insulation power factor as a percent, for example 0.40%. It is not a load power factor of 0.40.
- The exact relation is `tan δ = PF / √(1 − PF²)`.

Worked example: 10 kV applied, 2.0 mA of charging current, 0.08 W of loss. `S = 20 VA` and `PF = 0.08 / 20 = 0.0040 = 0.40%`. The exact tan δ is 0.004000032, the same to every digit a meter shows.

## Symmetrical components, introduction {#f3-seq}

*Level: III*

- Any unbalanced three-phase set is the sum of positive-sequence (normal ABC rotation), negative-sequence (ACB rotation), and zero-sequence (three equal phasors in phase) sets.
- The operator `a = 1∠120°`, `a² = 1∠240°`, and `1 + a + a² = 0`.
- `I₀ = (Ia + Ib + Ic) / 3`, `I₁ = (Ia + a × Ib + a² × Ic) / 3`, `I₂ = (Ia + a² × Ib + a × Ic) / 3`.
- Recovery: `Ia = I₀ + I₁ + I₂`, `Ib = I₀ + a² × I₁ + a × I₂`, `Ic = I₀ + a × I₁ + a² × I₂`.
- A balanced positive-sequence load has `I₀ = I₂ = 0`. Zero-sequence current is what a residual ground relay sees.

Worked example: `Ia = 100∠0°`, `Ib = 80∠−120°`, `Ic = 80∠120°`. The two 80 A phasors add to −80 A, so `I₀ = (100 − 80) / 3 = 6.67 A`. `I₁ = 86.67 A` and `I₂ = 6.67 A`. Check: 6.67 + 86.67 + 6.67 = 100 A, which gives back `Ia`. The fault math that uses these sequence currents is on the [Level IV formula page](#/study/formulas-level-4.md).

## Per-unit system and base change {#f3-per-unit}

*Level: III*

- `Z_base = V_base² / S_base` and `I_base = S_base / (√3 × V_base)`, with `V_base` line-to-line. `Z_pu = Z_ohms / Z_base`.
- A transformer nameplate percent impedance is per-unit on its own kVA and voltage. 5.75% is 0.0575 pu.
- Base change: `Z_new = Z_old × (S_new / S_old) × (V_old / V_new)²`. At the same voltage only the MVA ratio matters. See Blackburn and Domin, Protective Relaying, 4th ed., 2.10, Equation 2.34.
- Bolted three-phase fault at 1.0 pu prefault voltage: `I_f,pu = 1 / Z₁,pu`, and `I_f amperes = I_f,pu × I_base`.

Worked example: prefault voltage 1.0 pu and `Z₁ = 0.125` pu. The bolted three-phase fault is `1.0 / 0.125 = 8.0` pu. Multiply by the base current to get amperes. Converting a given MVA and kV base into amperes, and checking that a larger impedance gives a smaller current, is on the [Level IV formula page](#/study/formulas-level-4.md/f4-per-unit).

## Differential-relay slope {#f3-diff}

*Level: III*

- After CT ratio and transformer connection compensation, with both winding currents defined into the zone: `I_op = |I_W1 + I_W2|`.
- Restraint in the convention used in this bank: `I_rt = (|I_W1| + |I_W2|) / 2`. Other manufacturers use a different definition, so use the one in the relay manual.
- A percent-slope element trips only when `I_op` is above the minimum pickup and above `k × I_rt`.
- On a through-current point the two winding currents are nearly equal and opposite, so `I_op` is only the mismatch. On an internal fault they add.

Worked example: `k = 0.25`, minimum 0.30 A, W1 4.2 A in and W2 3.6 A out. `I_op = 0.60 A`, `I_rt = 3.90 A`, and the slope line is 0.975 A, so the element restrains. Adding 4.2 and 3.6 without reversing the sign of the outgoing current would give 7.8 A and a false trip. An internal fault with 4.0 A and 3.0 A both in gives `I_op = 7.0 A`, far above `0.25 × 3.5 = 0.875 A`.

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

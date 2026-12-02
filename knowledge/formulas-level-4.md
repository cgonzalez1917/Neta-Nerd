# Level IV formula study guide {#formulas-level-iv}

*Level: IV*

NETA publishes no official per-level formula sheet. The Level II, III, and IV formula pages are a study grouping, not a NETA outline. Level IV assumes both the [Level II](#/study/formulas-level-2.md) and [Level III](#/study/formulas-level-3.md) formulas, including per-unit values, symmetrical components, and relay slope. This page adds converting a per-unit fault into amperes, sequence-network fault current, coordination time-dial math, X/R offset, and the ideas behind arc-flash incident energy, with a worked example for each and drills in the question bank.

Where a standard defines something, this page names the standard and the section and does not quote it. No arc-flash equation appears here.

## Per-unit fault current in amperes {#f4-per-unit}

*Level: IV*

The base and per-unit change formulas are on the [Level III page](#/study/formulas-level-3.md/f3-per-unit). Level IV work is converting those per-unit currents into amperes and checking that the answer moves the right way when impedance changes.

- `I_base = S_base / (√3 × V_base)`, with `V_base` line-to-line.
- Bolted three-phase fault at 1.0 pu prefault voltage: `I_f,pu = 1 / Z₁`, and `I_f amperes = I_f,pu × I_base`.
- Short-circuit MVA is `S_SC = S_base / Z₁`, and `I_f = S_SC / (√3 × V_base)` must agree.

Worked example: 10 MVA, 4.16 kV base gives `I_base = 10,000,000 / (√3 × 4,160) = 1,387.9 A`. A source of 0.15 pu gives `1 / 0.15 = 6.667 pu = 9,252 A`. Cross-check: short-circuit MVA is 10 / 0.15 = 66.67 MVA, and 66.67 MVA / (√3 × 4.16 kV) is 9,252 A. At 0.20 pu the current is 5.00 pu = 6,939 A, which is 9,252 × 0.15 / 0.20. Higher impedance must give lower current.

## Coordination and the minimum time dial {#f4-coord}

*Level: IV*

- Two series devices coordinate at a given current when the upstream device is slower than the downstream one by the margin the study sets. Relay-to-relay margins in studies are commonly a few tenths of a second, and the project or the engineer of record sets the number.
- At a check current: `t_upstream ≥ t_downstream + t_margin`.
- For an IEEE C37.112 upstream element, solve for the dial: `TD ≥ t_up,min / (A / (M^p − 1) + B)`. The curve constants and the operate equation are on the [Level III page](#/study/formulas-level-3.md/f3-c37112).
- More feeder coordination examples are in the [feeder coordination math](#/study/relays.md/coordination) section.

Worked example: downstream 0.35 s at 4,000 A, margin 0.30 s, upstream very inverse with 800 A pickup. The upstream relay needs at least 0.65 s. `M = 5`, the bracket is `19.61 / 24 + 0.491 = 1.308`, so `TD ≥ 0.65 / 1.308 = 0.497`. A dial of 0.50 just meets it.

## Symmetrical-component fault calculations {#f4-faults}

*Level: IV*

Reduce the system to three sequence impedances at the fault bus, `Z₁`, `Z₂`, and `Z₀`, then connect them for the fault type. `V_f` is the prefault voltage, 1.0 pu in a simple study.

- Three-phase: `I₁ = V_f / Z₁`, `I₂ = I₀ = 0`, and each phase carries `I₁`.
- Line-to-line (phases B and C): `I₁ = V_f / (Z₁ + Z₂)`, `I₂ = −I₁`, `I₀ = 0`. The line current in each faulted phase is `√3 × I₁`.
- Single line-to-ground (phase A): `I₁ = I₂ = I₀ = V_f / (Z₁ + Z₂ + Z₀ + 3 × Z_f)`, and `Ia = 3 × I₁`.
- A ground fault is not always the largest. It exceeds the three-phase value only when `Z₂ + Z₀` is less than `2 × Z₁`, so calculate both.
- Convert to amperes with `I_base = S_base / (√3 × V_base)`.

Worked example on a 10 MVA, 4.16 kV base (`I_base = 1,387.9 A`):

1. Single line-to-ground with `Z₁ = Z₂ = 0.2`, `Z₀ = 0.6`: `I₁ = 1.0 / 1.0 = 1.00 pu`, so `Ia = 3.00 pu = 4,164 A`. The three-phase fault at 1.0 / 0.2 = 5.00 pu is bigger because `Z₀` is large.
2. With `Z₁ = Z₂ = 0.10` and `Z₀ = 0.20`: single line-to-ground is 3 / 0.40 = 7.5 pu, below the 10 pu three-phase value.
3. Line-to-line with `Z₁ = Z₂ = 0.25`: `I₁ = 2.00 pu`, `I₂ = −2.00 pu`, and the line current is 3.46 pu = 4,808 A. Reporting 2.00 as the line current is the usual slip.

## X/R and asymmetrical offset {#f4-xr}

*Level: IV*

- A fault current is a symmetrical ac part plus a decaying dc offset. The dc part decays with time constant `τ = (X/R) / ω`, so a high X/R keeps the offset large for longer.
- Half-cycle study model for the first peak: `I_peak ≈ √2 × I_sym × (1 + e^(−π / (X/R)))`. The exponent has π in it.
- Half-cycle total rms including dc: `I_rms,total = I_sym × √(1 + 2 × e^(−2π / (X/R)))`. This exponent has 2π in it.
- These are textbook half-cycle models. Breaker application uses the multiplying factors of IEEE C37.010, and IEEE 242 gives the approximate asymmetry factor used for interrupting checks. Peak and rms are different quantities.

Worked example: 20.0 kA symmetrical at X/R = 14. The symmetrical peak is `√2 × 20.0 = 28.28 kA`. The offset left at a half cycle is `28.28 × e^(−π/14) = 28.28 × 0.799 = 22.60 kA`, so the first peak is about 50.9 kA. The total rms is `20.0 × √(1 + 2 × e^(−2π/14)) = 30.2 kA`. Using the 2π exponent in the peak formula gives 46.3 kA, which is wrong.

## Arc-flash incident energy, concepts only {#f4-arc-flash}

*Level: IV*

- Incident energy is the heat energy per unit area that reaches a worker at a working distance. The arc-flash boundary is the distance at which it falls to a stated threshold. NFPA 70E-2024 states that threshold in Article 100.
- IEEE 1584-2018 is the calculation method. Clause 4 covers the model and its range. Clause 6 walks the analysis: system data, bolted-fault current, gap and enclosure, electrode configuration (6.6), working distance (6.7), arcing current (6.8), arc duration (6.9), incident energy (6.10), and arc-flash boundary (6.11).
- Arcing current is not the same as bolted-fault current. Duration is normally the clearing time of the protective device, which is why a faster trip lowers the energy. Distance, electrode configuration, and enclosure size all change the result.
- Do not use a shortcut to size PPE or label equipment. A simple proportion on clearing time is a way to see why speed matters, not a result. No IEEE 1584 equation is reproduced on this page.

Worked example of the idea, not a calculation: a relay change that clears a fault in 0.10 s instead of 0.50 s cuts the duration term by a factor of five. The incident energy for the label still has to come from a full IEEE 1584-2018 analysis that also uses arcing current, electrode configuration, working distance, and enclosure.

## Common traps at Level IV {#f4-traps}

*Level: IV*

- Reporting a sequence current as if it were the line current, especially `I₁` instead of `√3 × I₁` on a line-to-line fault.
- Leaving the factor of 3 out of the single line-to-ground phase current.
- Assuming a ground fault is always the worst-case current.
- Using the 2π exponent in the peak formula, or π in the rms-with-dc formula.
- Calling a half-cycle model a breaker rating. Use the multiplying factors in the application standard.
- Computing incident energy from bolted-fault current instead of arcing current, or from a shortcut instead of IEEE 1584-2018.
- Mixing bases when adding impedances from different transformers.
- Leaving the √3 out of `I_base` when converting a per-unit fault into amperes.
- Treating the required upstream time as if it were the time dial, or solving for the dial without adding the coordination margin.

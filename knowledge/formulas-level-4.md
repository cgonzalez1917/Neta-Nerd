# Level IV formula study guide {#formulas-level-iv}

*Level: IV*

NETA publishes no official per-level formula sheet. The Level II, III, and IV formula pages are a study grouping, not a NETA outline. Level IV assumes both the [Level II](#/study/formulas-level-2.md) and [Level III](#/study/formulas-level-3.md) formulas, including per-unit values, symmetrical components, and relay slope. This page adds converting a per-unit fault into amperes, sequence-network fault current, coordination time-dial math, X/R offset, and the ideas behind arc-flash incident energy, with a worked example for each and drills in the question bank. Memory aids for these formulas, and the field limits that go with them, are on the [Level IV quick reference](#/study/quick-reference-level-4.md).

Where a standard defines something, this page names the standard and the section and does not quote it. No arc-flash equation appears here.

## Per-unit fault current in amperes {#f4-per-unit}

*Level: IV*

The base and per-unit change formulas are on the [Level III page](#/study/formulas-level-3.md/f3-per-unit). Level IV work is converting those per-unit currents into amperes and checking that the answer moves the right way when impedance changes.

- `I_base = S_base / (√3 × V_base)`, with `V_base` line-to-line.
- Bolted three-phase fault at 1.0 pu prefault voltage: `I_f,pu = 1 / Z₁`, and `I_f amperes = I_f,pu × I_base`.
- Short-circuit MVA is `S_SC = S_base / Z₁`, and `I_f = S_SC / (√3 × V_base)` must agree.

### Worked example: from a per-unit fault to amperes {#f4-per-unit-we}

**Scenario.** A 13.8 kV bus is studied on a 25 MVA base. The source impedance seen at the bus is 0.12 pu. You want the bolted three-phase fault in amperes, then a check with short-circuit MVA, and what happens at 0.16 pu.

**Given.** `S_base = 25 MVA`, `V_base = 13.8 kV`, `Z₁ = 0.12 pu`, `V_f = 1.0 pu`

1. Base current: `I_base = 25,000,000 VA / (1.732 × 13,800 V) = 1,045.9 A`.
2. Fault in per-unit: `I_f,pu = 1.0 / 0.12 = 8.333 pu`.
3. Fault in amperes: `I_f = 8.333 × 1,045.9 A = 8,716 A`.
4. Cross-check: `S_SC = 25 MVA / 0.12 = 208.3 MVA`, and `208.3 MVA / (1.732 × 13.8 kV) = 8,716 A`.
5. Higher impedance: at `Z₁ = 0.16 pu`, `I_f,pu = 6.25 pu` and `I_f = 6.25 × 1,045.9 A = 6,537 A`. Check by scaling: `8,716 A × 0.12 / 0.16 = 6,537 A`.

**Answer.** 8,716 A at 0.12 pu, and 6,537 A at 0.16 pu.

**Common mistake.** Leaving the √3 out of `I_base`, which gives 1,811 A of base current and an answer high by 1.732.

## Coordination and the minimum time dial {#f4-coord}

*Level: IV*

- Two series devices coordinate at a given current when the upstream device is slower than the downstream one by the margin the study sets. Relay-to-relay margins in studies are commonly a few tenths of a second, and the project or the engineer of record sets the number.
- At a check current: `t_upstream ≥ t_downstream + t_margin`.
- For an IEEE C37.112 upstream element, solve for the dial: `TD ≥ t_up,min / (A / (M^p − 1) + B)`. The curve constants and the operate equation are on the [Level III page](#/study/formulas-level-3.md/f3-c37112).
- More feeder coordination examples are in the [feeder coordination math](#/study/relays.md/coordination) section.

### Worked example: the minimum time dial for an upstream relay {#f4-coord-we}

**Scenario.** A downstream feeder relay trips in 0.28 s at a 3,000 A check fault. The upstream relay is on the very inverse curve with a 600 A primary pickup, and the study sets a 0.30 s coordination margin. You want the smallest time dial that coordinates.

**Given.** `t_down = 0.28 s`, `t_margin = 0.30 s`, `I = 3,000 A`, `I_pickup = 600 A`, `A = 19.61`, `B = 0.491`, `p = 2`

1. Required upstream time: `t_up,min = 0.28 s + 0.30 s = 0.58 s`.
2. Multiple of pickup: `M = 3,000 A / 600 A = 5`, so `M² − 1 = 24`.
3. Bracket at a dial of 1.0: `19.61 / 24 + 0.491 = 0.817 + 0.491 = 1.308 s`.
4. Solve for the dial: `TD ≥ 0.58 s / 1.308 s = 0.443`.
5. Check a dial of 0.45: `0.45 × 1.308 s = 0.589 s`, which is at least 0.58 s.

**Answer.** A time dial of at least 0.44, and 0.45 works with a little room.

**Common mistake.** Treating the required time as the dial, 0.58, or dropping the margin and solving for `0.28 / 1.308 = 0.21`. The 0.30 s margin here is a made-up study figure, so use the one your project sets.

## Symmetrical-component fault calculations {#f4-faults}

*Level: IV*

Reduce the system to three sequence impedances at the fault bus, `Z₁`, `Z₂`, and `Z₀`, then connect them for the fault type. `V_f` is the prefault voltage, 1.0 pu in a simple study.

- Three-phase: `I₁ = V_f / Z₁`, `I₂ = I₀ = 0`, and each phase carries `I₁`.
- Line-to-line (phases B and C): `I₁ = V_f / (Z₁ + Z₂)`, `I₂ = −I₁`, `I₀ = 0`. The line current in each faulted phase is `√3 × I₁`.
- Single line-to-ground (phase A): `I₁ = I₂ = I₀ = V_f / (Z₁ + Z₂ + Z₀ + 3 × Z_f)`, and `Ia = 3 × I₁`.
- A ground fault is not always the largest. It exceeds the three-phase value only when `Z₂ + Z₀` is less than `2 × Z₁`, so calculate both.
- Convert to amperes with `I_base = S_base / (√3 × V_base)`.

### Worked example 1: ground fault versus three-phase fault {#f4-faults-we1}

**Scenario.** On a 25 MVA, 13.8 kV base (`I_base = 1,045.9 A`), the sequence network at a bus is `Z₁ = Z₂ = 0.15 pu` and `Z₀ = 0.45 pu`. You want the single line-to-ground phase current and a comparison with the three-phase fault.

1. Single line-to-ground sequence current: `I₁ = 1.0 / (0.15 + 0.15 + 0.45) = 1.0 / 0.75 = 1.333 pu`.
2. Phase A current: `Ia = 3 × 1.333 = 4.00 pu = 4.00 × 1,045.9 A = 4,184 A`.
3. Three-phase fault: `1.0 / 0.15 = 6.667 pu = 6,973 A`.
4. Check the rule: `Z₂ + Z₀ = 0.60` is not less than `2 × Z₁ = 0.30`, so the ground fault is smaller.

**Answer.** 4,184 A line-to-ground, below the 6,973 A three-phase fault.

**Common mistake.** Reporting `I₁ = 1.333 pu` as the phase current, or leaving out the factor of 3.

### Worked example 2: a low zero-sequence impedance {#f4-faults-we2}

**Scenario.** Same base, with `Z₁ = Z₂ = 0.15 pu` and a solidly grounded transformer making `Z₀ = 0.05 pu`.

1. Sequence current: `I₁ = 1.0 / (0.15 + 0.15 + 0.05) = 1.0 / 0.35 = 2.857 pu`.
2. Phase A current: `Ia = 3 × 2.857 = 8.571 pu = 8.571 × 1,045.9 A = 8,965 A`.
3. Three-phase fault is still 6.667 pu = 6,973 A.
4. Check the rule: `Z₂ + Z₀ = 0.20` is less than `2 × Z₁ = 0.30`, so the ground fault is the larger one.

**Answer.** 8,965 A line-to-ground, above the 6,973 A three-phase value.

**Common mistake.** Assuming a three-phase fault is always the worst case. Calculate both.

### Worked example 3: line-to-line fault {#f4-faults-we3}

**Scenario.** Same base and `Z₁ = Z₂ = 0.15 pu`. A bolted fault joins phases B and C.

1. Sequence current: `I₁ = 1.0 / (0.15 + 0.15) = 3.333 pu`, with `I₂ = −3.333 pu` and `I₀ = 0`.
2. Line current in each faulted phase: `√3 × I₁ = 1.732 × 3.333 = 5.774 pu`.
3. In amperes: `5.774 × 1,045.9 A = 6,039 A`.
4. Check: `0.866 × 6,973 A = 6,039 A`, so a line-to-line fault is 0.866 times the three-phase value when `Z₁ = Z₂`.

**Answer.** About 6,039 A in each faulted phase.

**Common mistake.** Reporting the sequence current, 3.333 pu, as the line current. The faulted line current is `√3 × I₁`.

## X/R and asymmetrical offset {#f4-xr}

*Level: IV*

- A fault current is a symmetrical ac part plus a decaying dc offset. The dc part decays with time constant `τ = (X/R) / ω`, so a high X/R keeps the offset large for longer.
- Half-cycle study model for the first peak: `I_peak ≈ √2 × I_sym × (1 + e^(−π / (X/R)))`. The exponent has π in it.
- Half-cycle total rms including dc: `I_rms,total = I_sym × √(1 + 2 × e^(−2π / (X/R)))`. This exponent has 2π in it.
- These are textbook half-cycle models. Breaker application uses the multiplying factors of IEEE C37.010, and IEEE 242 gives the approximate asymmetry factor used for interrupting checks. Peak and rms are different quantities.

### Worked example: peak and rms with dc offset at X/R = 18 {#f4-xr-we}

**Scenario.** A study gives 31.5 kA symmetrical at a bus with X/R = 18. You want the half-cycle first-peak estimate and the half-cycle total rms using the models above.

**Given.** `I_sym = 31.5 kA`, `X/R = 18`

1. Symmetrical peak: `√2 × 31.5 kA = 44.55 kA`.
2. Decay at a half cycle for the peak formula: `π / 18 = 0.1745`, so `e^(−π/18) = 0.840`.
3. First peak: `I_peak = 44.55 kA × (1 + 0.840) = 81.96 kA`, about 82.0 kA.
4. Decay for the rms formula: `2π / 18 = 0.3491`, so `e^(−2π/18) = 0.705`.
5. Total rms: `I_rms,total = 31.5 kA × √(1 + 2 × 0.705) = 31.5 kA × √2.411 = 48.9 kA`.

**Answer.** About 82.0 kA first peak and 48.9 kA total rms at a half cycle.

**Common mistake.** Using the 2π exponent in the peak formula, `44.55 × (1 + 0.705) = 76.0 kA`, or using π in the rms formula. These are textbook half-cycle models, so breaker duty checks use the multiplying factors in the application standard.

## Arc-flash incident energy, concepts only {#f4-arc-flash}

*Level: IV*

- Incident energy is the heat energy per unit area that reaches a worker at a working distance. The arc-flash boundary is the distance at which it falls to a stated threshold. NFPA 70E-2024 states that threshold in Article 100.
- IEEE 1584-2018 is the calculation method. Clause 4 covers the model and its range. Clause 6 walks the analysis: system data, bolted-fault current, gap and enclosure, electrode configuration (6.6), working distance (6.7), arcing current (6.8), arc duration (6.9), incident energy (6.10), and arc-flash boundary (6.11).
- Arcing current is not the same as bolted-fault current. Duration is normally the clearing time of the protective device, which is why a faster trip lowers the energy. Distance, electrode configuration, and enclosure size all change the result.
- Do not use a shortcut to size PPE or label equipment. A simple proportion on clearing time is a way to see why speed matters, not a result. No IEEE 1584 equation is reproduced on this page.

### Worked example of the idea, not a calculation {#f4-arc-flash-we}

**Scenario.** A relay setting change would clear a fault in 0.10 s instead of 0.50 s on the same equipment. You want to know what that does to the incident-energy result, without computing an incident energy.

1. Clearing time went from 0.50 s to 0.10 s, a ratio of `0.50 / 0.10 = 5`.
2. Arc duration is one input to incident energy, so the duration term falls by a factor of five.
3. The other inputs are unchanged by the relay setting: arcing current, electrode configuration, working distance, and enclosure.
4. The label value still has to come from a full IEEE 1584-2018 analysis with all of those inputs.

**Answer.** Faster clearing lowers the duration term fivefold, but the incident energy for the label is not read off that ratio.

**Common mistake.** Scaling an old incident-energy number by the time ratio and calling it the new result. Do not use a shortcut to size PPE or label equipment.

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

# Level IV formula study guide {#formulas-level-iv}

*Level: IV*

NETA publishes no official per-level formula sheet. The Level II, III, and IV formula pages are a study grouping, not a NETA outline. Level IV assumes both the [Level II](#/study/formulas-level-2.md) and [Level III](#/study/formulas-level-3.md) formulas, including per-unit values, symmetrical components, and relay slope. This page adds converting a per-unit fault into amperes, sequence-network fault current, coordination time-dial math, \(X/R\) offset, and the ideas behind arc-flash incident energy, with a worked example for each and drills in the question bank. Memory aids for these formulas, and the field limits that go with them, are on the [Level IV quick reference](#/study/quick-reference-level-4.md).

Where a standard defines something, this page names the standard and the section and does not quote it. No arc-flash equation appears here.

## Per-unit fault current in amperes {#f4-per-unit}

*Level: IV*

The base and per-unit change formulas are on the [Level III page](#/study/formulas-level-3.md/f3-per-unit). Level IV work is converting those per-unit currents into amperes and checking that the answer moves the right way when impedance changes.

- \(I_{\mathrm{base}} = \frac{S_{\mathrm{base}}}{\sqrt{3} \times V_{\mathrm{base}}}\), with \(V_{\mathrm{base}}\) line-to-line.
- Bolted three-phase fault at 1.0 pu prefault voltage: \(I_{f,\mathrm{pu}} = \frac{1}{Z_{1}}\), and \(I_{\mathrm{f\ amperes}} = I_{f,\mathrm{pu}} \times I_{\mathrm{base}}\).
- Short-circuit MVA is \(S_{\mathrm{SC}} = \frac{S_{\mathrm{base}}}{Z_{1}}\), and \(I_{f} = \frac{S_{\mathrm{SC}}}{\sqrt{3} \times V_{\mathrm{base}}}\) must agree.

### Worked example: from a per-unit fault to amperes {#f4-per-unit-we}

**Scenario.** A 13.8 kV bus is studied on a 25 MVA base. The source impedance seen at the bus is 0.12 pu. You want the bolted three-phase fault in amperes, then a check with short-circuit MVA, and what happens at 0.16 pu.

**Given.** \(S_{\mathrm{base}} = 25\ \mathrm{MVA}\), \(V_{\mathrm{base}} = 13.8\ \mathrm{kV}\), \(Z_{1} = 0.12\ \mathrm{pu}\), \(V_{f} = 1.0\ \mathrm{pu}\)

1. Base current: \(I_{\mathrm{base}} = \frac{25{,}000{,}000\ \mathrm{VA}}{1.732 \times 13{,}800\ \mathrm{V}} = 1{,}045.9\ \mathrm{A}\).
2. Fault in per-unit: \(I_{f,\mathrm{pu}} = \frac{1.0}{0.12} = 8.333\ \mathrm{pu}\).
3. Fault in amperes: \(I_{f} = 8.333 \times 1{,}045.9\ \mathrm{A} = 8{,}716\ \mathrm{A}\).
4. Cross-check: \(S_{\mathrm{SC}} = \frac{25\ \mathrm{MVA}}{0.12} = 208.3\ \mathrm{MVA}\), and \(\frac{208.3\ \mathrm{MVA}}{1.732 \times 13.8\ \mathrm{kV}} = 8{,}716\ \mathrm{A}\).
5. Higher impedance: at \(Z_{1} = 0.16\ \mathrm{pu}\), \(I_{f,\mathrm{pu}} = 6.25\ \mathrm{pu}\) and \(I_{f} = 6.25 \times 1{,}045.9\ \mathrm{A} = 6{,}537\ \mathrm{A}\). Check by scaling: \(\frac{8{,}716\ \mathrm{A} \times 0.12}{0.16} = 6{,}537\ \mathrm{A}\).

**Answer.** 8,716 A at 0.12 pu, and 6,537 A at 0.16 pu.

**Common mistake.** Leaving the \(\sqrt{3}\) out of \(I_{\mathrm{base}}\), which gives 1,811 A of base current and an answer high by 1.732.

## Coordination and the minimum time dial {#f4-coord}

*Level: IV*

- Two series devices coordinate at a given current when the upstream device is slower than the downstream one by the margin the study sets. Relay-to-relay margins in studies are commonly a few tenths of a second, and the project or the engineer of record sets the number.
- At a check current: \(t_{\mathrm{upstream}} \ge t_{\mathrm{downstream}} + t_{\mathrm{margin}}\).
- For an IEEE C37.112 upstream element, solve for the dial: \(\mathrm{TD} \ge \frac{t_{\mathrm{up},\mathrm{min}}}{\frac{A}{M^{p} - 1} + B}\). The curve constants and the operate equation are on the [Level III page](#/study/formulas-level-3.md/f3-c37112).
- More feeder coordination examples are in the [feeder coordination math](#/study/relays.md/coordination) section.

### Worked example: the minimum time dial for an upstream relay {#f4-coord-we}

**Scenario.** A downstream feeder relay trips in 0.28 s at a 3,000 A check fault. The upstream relay is on the very inverse curve with a 600 A primary pickup, and the study sets a 0.30 s coordination margin. You want the smallest time dial that coordinates.

**Given.** \(t_{\mathrm{down}} = 0.28\ \mathrm{s}\), \(t_{\mathrm{margin}} = 0.30\ \mathrm{s}\), \(I = 3{,}000\ \mathrm{A}\), \(I_{\mathrm{pickup}} = 600\ \mathrm{A}\), \(A = 19.61\), \(B = 0.491\), \(p = 2\)

1. Required upstream time: \(t_{\mathrm{up},\mathrm{min}} = 0.28\ \mathrm{s} + 0.30\ \mathrm{s} = 0.58\ \mathrm{s}\).
2. Multiple of pickup: \(M = \frac{3{,}000\ \mathrm{A}}{600\ \mathrm{A}} = 5\), so \(M^{2} - 1 = 24\).
3. Bracket at a dial of 1.0: \(\frac{19.61}{24} + 0.491 = 0.817 + 0.491 = 1.308\ \mathrm{s}\).
4. Solve for the dial: \(\mathrm{TD} \ge \frac{0.58\ \mathrm{s}}{1.308\ \mathrm{s}} = 0.443\).
5. Check a dial of 0.45: \(0.45 \times 1.308\ \mathrm{s} = 0.589\ \mathrm{s}\), which is at least 0.58 s.

**Answer.** A time dial of at least 0.44, and 0.45 works with a little room.

**Common mistake.** Treating the required time as the dial, 0.58, or dropping the margin and solving for \(\frac{0.28}{1.308} = 0.21\). The 0.30 s margin here is a made-up study figure, so use the one your project sets.

## Symmetrical-component fault calculations {#f4-faults}

*Level: IV*

Reduce the system to three sequence impedances at the fault bus, \(Z_{1}\), \(Z_{2}\), and \(Z_{0}\), then connect them for the fault type. \(V_{f}\) is the prefault voltage, 1.0 pu in a simple study.

- Three-phase: \(I_{1} = \frac{V_{f}}{Z_{1}}\), \(I_{2} = I_{0} = 0\), and each phase carries \(I_{1}\).
- Line-to-line (phases B and C): \(I_{1} = \frac{V_{f}}{Z_{1} + Z_{2}}\), \(I_{2} = -I_{1}\), \(I_{0} = 0\). The line current in each faulted phase is \(\sqrt{3} \times I_{1}\).
- Single line-to-ground (phase A): \(I_{1} = I_{2} = I_{0} = \frac{V_{f}}{Z_{1} + Z_{2} + Z_{0} + 3 \times Z_{f}}\), and \(I_{a} = 3 \times I_{1}\).
- A ground fault is not always the largest. It exceeds the three-phase value only when \(Z_{2} + Z_{0}\) is less than \(2 \times Z_{1}\), so calculate both.
- Convert to amperes with \(I_{\mathrm{base}} = \frac{S_{\mathrm{base}}}{\sqrt{3} \times V_{\mathrm{base}}}\).

### Worked example 1: ground fault versus three-phase fault {#f4-faults-we1}

**Scenario.** On a 25 MVA, 13.8 kV base (\(I_{\mathrm{base}} = 1{,}045.9\ \mathrm{A}\)), the sequence network at a bus is \(Z_{1} = Z_{2} = 0.15\ \mathrm{pu}\) and \(Z_{0} = 0.45\ \mathrm{pu}\). You want the single line-to-ground phase current and a comparison with the three-phase fault.

1. Single line-to-ground sequence current: \(I_{1} = \frac{1.0}{0.15 + 0.15 + 0.45} = \frac{1.0}{0.75} = 1.333\ \mathrm{pu}\).
2. Phase A current: \(I_{a} = 3 \times 1.333 = 4.00\ \mathrm{pu} = 4.00 \times 1{,}045.9\ \mathrm{A} = 4{,}184\ \mathrm{A}\).
3. Three-phase fault: \(\frac{1.0}{0.15} = 6.667\ \mathrm{pu} = 6{,}973\ \mathrm{A}\).
4. Check the rule: \(Z_{2} + Z_{0} = 0.60\) is not less than \(2 \times Z_{1} = 0.30\), so the ground fault is smaller.

**Answer.** 4,184 A line-to-ground, below the 6,973 A three-phase fault.

**Common mistake.** Reporting \(I_{1} = 1.333\ \mathrm{pu}\) as the phase current, or leaving out the factor of 3.

### Worked example 2: a low zero-sequence impedance {#f4-faults-we2}

**Scenario.** Same base, with \(Z_{1} = Z_{2} = 0.15\ \mathrm{pu}\) and a solidly grounded transformer making \(Z_{0} = 0.05\ \mathrm{pu}\).

1. Sequence current: \(I_{1} = \frac{1.0}{0.15 + 0.15 + 0.05} = \frac{1.0}{0.35} = 2.857\ \mathrm{pu}\).
2. Phase A current: \(I_{a} = 3 \times 2.857 = 8.571\ \mathrm{pu} = 8.571 \times 1{,}045.9\ \mathrm{A} = 8{,}965\ \mathrm{A}\).
3. Three-phase fault is still \(6.667\ \mathrm{pu} = 6{,}973\ \mathrm{A}\).
4. Check the rule: \(Z_{2} + Z_{0} = 0.20\) is less than \(2 \times Z_{1} = 0.30\), so the ground fault is the larger one.

**Answer.** 8,965 A line-to-ground, above the 6,973 A three-phase value.

**Common mistake.** Assuming a three-phase fault is always the worst case. Calculate both.

### Worked example 3: line-to-line fault {#f4-faults-we3}

**Scenario.** Same base and \(Z_{1} = Z_{2} = 0.15\ \mathrm{pu}\). A bolted fault joins phases B and C.

1. Sequence current: \(I_{1} = \frac{1.0}{0.15 + 0.15} = 3.333\ \mathrm{pu}\), with \(I_{2} = -3.333\ \mathrm{pu}\) and \(I_{0} = 0\).
2. Line current in each faulted phase: \(\sqrt{3} \times I_{1} = 1.732 \times 3.333 = 5.774\ \mathrm{pu}\).
3. In amperes: \(5.774 \times 1{,}045.9\ \mathrm{A} = 6{,}039\ \mathrm{A}\).
4. Check: \(0.866 \times 6{,}973\ \mathrm{A} = 6{,}039\ \mathrm{A}\), so a line-to-line fault is 0.866 times the three-phase value when \(Z_{1} = Z_{2}\).

**Answer.** About 6,039 A in each faulted phase.

**Common mistake.** Reporting the sequence current, 3.333 pu, as the line current. The faulted line current is \(\sqrt{3} \times I_{1}\).

## X/R and asymmetrical offset {#f4-xr}

*Level: IV*

- A fault current is a symmetrical ac part plus a decaying dc offset. The dc part decays with time constant \(\tau = \frac{X/R}{\omega}\), so a high \(X/R\) keeps the offset large for longer.
- Half-cycle study model for the first peak: \(I_{\mathrm{peak}} \approx \sqrt{2} \times I_{\mathrm{sym}} \times \left(1 + e^{\frac{-\pi}{X/R}}\right)\). The exponent has \(\pi\) in it.
- Half-cycle total rms including dc: \(I_{\mathrm{rms},\mathrm{total}} = I_{\mathrm{sym}} \times \sqrt{1 + 2 \times e^{\frac{-2 \pi}{X/R}}}\). This exponent has \(2 \pi\) in it.
- These are textbook half-cycle models. Breaker application uses the multiplying factors of IEEE C37.010, and IEEE 242 gives the approximate asymmetry factor used for interrupting checks. Peak and rms are different quantities.

### Worked example: peak and rms with dc offset at X/R = 18 {#f4-xr-we}

**Scenario.** A study gives 31.5 kA symmetrical at a bus with \(X/R = 18\). You want the half-cycle first-peak estimate and the half-cycle total rms using the models above.

**Given.** \(I_{\mathrm{sym}} = 31.5\ \mathrm{kA}\), \(X/R = 18\)

1. Symmetrical peak: \(\sqrt{2} \times 31.5\ \mathrm{kA} = 44.55\ \mathrm{kA}\).
2. Decay at a half cycle for the peak formula: \(\frac{\pi}{18} = 0.1745\), so \(e^{-\pi/18} = 0.840\).
3. First peak: \(I_{\mathrm{peak}} = 44.55\ \mathrm{kA} \times (1 + 0.840) = 81.96\ \mathrm{kA}\), about 82.0 kA.
4. Decay for the rms formula: \(\frac{2 \pi}{18} = 0.3491\), so \(e^{-2 \pi/18} = 0.705\).
5. Total rms: \(I_{\mathrm{rms},\mathrm{total}} = 31.5\ \mathrm{kA} \times \sqrt{1 + 2 \times 0.705} = 31.5\ \mathrm{kA} \times \sqrt{2.411} = 48.9\ \mathrm{kA}\).

**Answer.** About 82.0 kA first peak and 48.9 kA total rms at a half cycle.

**Common mistake.** Using the \(2 \pi\) exponent in the peak formula, \(44.55 \times (1 + 0.705) = 76.0\ \mathrm{kA}\), or using \(\pi\) in the rms formula. These are textbook half-cycle models, so breaker duty checks use the multiplying factors in the application standard.

## Arc-flash incident energy, concepts only {#f4-arc-flash}

*Level: IV*

- Incident energy is the heat energy per unit area that reaches a worker at a working distance. The arc-flash boundary is the distance at which it falls to a stated threshold. NFPA 70E-2024 states that threshold in Article 100.
- IEEE 1584-2018 is the calculation method. Clause 4 covers the model and its range. Clause 6 walks the analysis: system data, bolted-fault current, gap and enclosure, electrode configuration (6.6), working distance (6.7), arcing current (6.8), arc duration (6.9), incident energy (6.10), and arc-flash boundary (6.11).
- Arcing current is not the same as bolted-fault current. Duration is normally the clearing time of the protective device, which is why a faster trip lowers the energy. Distance, electrode configuration, and enclosure size all change the result.
- Do not use a shortcut to size PPE or label equipment. A simple proportion on clearing time is a way to see why speed matters, not a result. No IEEE 1584 equation is reproduced on this page.

### Worked example of the idea, not a calculation {#f4-arc-flash-we}

**Scenario.** A relay setting change would clear a fault in 0.10 s instead of 0.50 s on the same equipment. You want to know what that does to the incident-energy result, without computing an incident energy.

1. Clearing time went from 0.50 s to 0.10 s, a ratio of \(\frac{0.50}{0.10} = 5\).
2. Arc duration is one input to incident energy, so the duration term falls by a factor of five.
3. The other inputs are unchanged by the relay setting: arcing current, electrode configuration, working distance, and enclosure.
4. The label value still has to come from a full IEEE 1584-2018 analysis with all of those inputs.

**Answer.** Faster clearing lowers the duration term fivefold, but the incident energy for the label is not read off that ratio.

**Common mistake.** Scaling an old incident-energy number by the time ratio and calling it the new result. Do not use a shortcut to size PPE or label equipment.

## Common traps at Level IV {#f4-traps}

*Level: IV*

- Reporting a sequence current as if it were the line current, especially \(I_{1}\) instead of \(\sqrt{3} \times I_{1}\) on a line-to-line fault.
- Leaving the factor of 3 out of the single line-to-ground phase current.
- Assuming a ground fault is always the worst-case current.
- Using the \(2 \pi\) exponent in the peak formula, or \(\pi\) in the rms-with-dc formula.
- Calling a half-cycle model a breaker rating. Use the multiplying factors in the application standard.
- Computing incident energy from bolted-fault current instead of arcing current, or from a shortcut instead of IEEE 1584-2018.
- Mixing bases when adding impedances from different transformers.
- Leaving the \(\sqrt{3}\) out of \(I_{\mathrm{base}}\) when converting a per-unit fault into amperes.
- Treating the required upstream time as if it were the time dial, or solving for the dial without adding the coordination margin.

# Level IV quick reference {#quick-reference-iv}

*Level: IV*

Short memory aids for the Level IV formulas that build on the [Level II](#/study/quick-reference-level-2.md) and [Level III](#/study/quick-reference-level-3.md) cards. Each card has a hook, a short aid, a tiny example, and a source line. Where a standard defines a number, the card names the section and does not quote it. Worked examples for the same formulas are on the [Level IV formula study guide](#/study/formulas-level-4.md). This page does not add arc-flash numeric shortcuts; IEEE 1584-2018 remains the method cited on the formula guide.

## A delta-wye bank blocks zero sequence {#qr4-delta-wye}

*Level: IV*

**Memory.** Zero-sequence current does not pass through a delta-wye transformer. The delta traps it as a circulating current. Ground-fault current on the wye side does not appear as a matching ground current on the delta side.

That is why an 87T needs vector and zero-sequence compensation (or a matching CT connection) so load and through-fault current cancel, and why a 51G or residual 51N has to be applied on the side where it can actually see the ground current.

**Example.** A ground fault on the wye-secondary of a delta-wye bank will operate a correctly applied secondary 51G. The same fault does not send zero-sequence current out of the delta primary, so a primary residual 51N alone will not clear it.

**Source.** Protection application (IEEE C37.91 and the Level IV relaying / CT-application study notes). This is a network fact, not a numeric limit.

## Per-unit base change {#qr4-pu}

*Level: IV*

**Memory.** You cannot add impedances that were given on different MVA or kV bases. Change base first: \(Z_{\mathrm{new}} = Z_{\mathrm{old}} \times \left(\frac{S_{\mathrm{new}}}{S_{\mathrm{old}}}\right) \times \left(\frac{V_{\mathrm{old}}}{V_{\mathrm{new}}}\right)^{2}\). Then \(I_{\mathrm{base}} = \frac{S_{\mathrm{base}}}{\sqrt{3} \times V_{\mathrm{base}}}\) and \(I_{A} = I_{\mathrm{pu}} \times I_{\mathrm{base}}\).

**Example.** A transformer is 0.07 pu on 10 MVA, 13.8 kV. On a 100 MVA, 13.8 kV study base, \(Z = 0.07 \times \left(\frac{100}{10}\right) \times 1 = 0.70\ \mathrm{pu}\). \(I_{\mathrm{base}} = \frac{100}{1.732 \times 13.8} \approx 4{,}184\ \mathrm{A}\), so 1.0 pu fault current on that base is about 4.18 kA.

**Source.** Pure math. Same relationship as on the Level III and Level IV formula pages.

## First peak, up to 2√2 times symmetrical rms {#qr4-asym}

*Level: IV*

**Memory.** A fully offset fault's first peak approaches \(2 \sqrt{2} \approx 2.828\) times the symmetrical rms as \(X/R\) gets very large. The working half-cycle estimate is \(I_{\mathrm{peak}} \approx \sqrt{2} \times I_{\mathrm{sym}} \times \left(1 + e^{\frac{-\pi}{X/R}}\right)\). The exponent uses \(\pi\), not \(2 \pi\).

The companion half-cycle rms, including dc, uses \(2 \pi\): \(I_{\mathrm{rms},\mathrm{total}} = I_{\mathrm{sym}} \times \sqrt{1 + 2 e^{\frac{-2 \pi}{X/R}}}\). These are textbook models. Breaker duty uses the multiplying factors in the application standard, not this ceiling by itself.

**Example.** 31.5 kA symmetrical, \(X/R = 18\): \(\sqrt{2} \times 31.5 = 44.55\ \mathrm{kA}\), \(e^{-\pi/18} \approx 0.840\), first peak ≈ 82 kA, which is about 2.60 × symmetrical rms, under the 2.828 ceiling.

**Source.** Pure math for the \(2 \sqrt{2}\) ceiling and the half-cycle models, as already used on the Level IV formula page. Breaker application: IEEE C37.010 multiplying factors; IEEE 242 for the approximate asymmetry factor used in interrupting checks.

## CT saturation: one plus X/R {#qr4-ct-sat}

*Level: IV*

**Memory.** To stay out of saturation with a full dc offset and a resistive burden, the CT needs a saturation voltage of at least \(I_{s} \times Z_{s} \times (1 + X/R)\). The hook is "the AC requirement, times one plus \(X/R\)."

\(I_{s}\) is the secondary fault current (primary fault divided by the turns ratio). \(Z_{s}\) is the total secondary impedance. IEEE C37.110-2023 writes Equation (11) in terms of saturation voltage, not knee-point voltage. Some manufacturer guides substitute the knee or the C-class voltage; the guide's own note says you have to check that the substitute is still conservative. Remanence makes the requirement even larger.

**Example.** 20 kA primary on a 1200:5 CT is 83.3 A secondary. If \(Z_{s} = 0.8\ \Omega\) and \(X/R = 12\), the offset requirement is \(83.3 \times 0.8 \times (1 + 12) \approx 866\ \mathrm{V}\) of saturation voltage. A C400 CT is not in that neighborhood.

**Source.** IEEE C37.110-2023 4.5.2.3 Equation (11), with 4.3 on saturation voltage versus knee-point, and note 13 on substituting knee or accuracy-class voltage.

## Sequence currents, three hooks {#qr4-seq}

*Level: IV*

**Memory.** Three-phase: \(I_{1} = \frac{V}{Z_{1}}\), and each phase carries \(I_{1}\). Line-to-line: \(I_{1} = \frac{V}{Z_{1} + Z_{2}}\), \(I_{2} = -I_{1}\), and each faulted phase carries \(\sqrt{3} \times I_{1}\) (about 0.87 of the three-phase current when \(Z_{1} = Z_{2}\)). Single line-to-ground: \(I_{1} = I_{2} = I_{0} = \frac{V}{Z_{1} + Z_{2} + Z_{0} + 3 Z_{f}}\), and \(I_{a} = 3 \times I_{1}\).

A ground fault is larger than the three-phase fault only when \(Z_{2} + Z_{0}\) is less than \(2 \times Z_{1}\). Do not report a sequence current as if it were the line current.

**Example.** \(Z_{1} = Z_{2} = 0.15\ \mathrm{pu}\), \(Z_{0} = 0.45\ \mathrm{pu}\): SLG \(I_{1} = \frac{1}{0.75} = 1.333\ \mathrm{pu}\), \(I_{a} = 4.00\ \mathrm{pu}\). Three-phase is \(\frac{1}{0.15} = 6.67\ \mathrm{pu}\), so the ground fault is smaller, which matches \(Z_{2} + Z_{0} = 0.60\) not being less than \(2 \times Z_{1} = 0.30\).

**Source.** Pure math, as on the Level IV formula page. Background: IEEE 242-2001 2.4 and 2.7; Blackburn and Domin, 4th ed., Chapter 4.

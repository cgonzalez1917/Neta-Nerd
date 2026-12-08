# Differential protection: deep dive {#top}

*Level: IV*

[← Level IV concepts: Differential protection](#/study/concepts-level-4.md/differential) · [All Level IV concepts](#/study/concepts-level-4.md)

A differential relay compares what goes into a protected zone with what comes out. If they don't match, the difference is going into a fault inside the zone.

## The physical picture {#picture}

*Level: IV*

Put CTs on every connection into a piece of equipment: a transformer, a bus, a generator, a motor. Wire them so that, for normal load or an outside fault, the currents into the relay cancel. Only current that disappears inside the zone shows up as a difference.

![Differential protection compares current entering and leaving a zone](knowledge/img/deep/differential-zone.svg)

It's Kirchhoff's current law: what flows into a node flows out. A fault inside the zone is a leak.

## Why it needs restraint {#why}

*Level: IV*

CTs aren't perfect. Their ratios don't match exactly, tap changers shift the ratio, and at high through-fault currents one CT may saturate more than another. That creates a false difference that grows with the current flowing through.

So relays use **percentage (slope) restraint**: the trip threshold rises with the through current. The relay compares the difference current to a restraint current (often an average or the largest of the zone's currents; it varies by relay). A small difference at heavy through current is tolerated; the same difference at light current is a fault.

**Transformer differentials** have extra problems:

- **Ratio and CT mismatch** between windings, handled by taps or settings.
- **Phase shift:** a delta-wye bank shifts current by 30°, so the relay (or the CT connection) must compensate. [Where the 30° comes from.](#/study/deep/delta-wye-shift.md)
- **Magnetizing inrush:** on energizing, current flows into one winding only and looks like an internal fault. Inrush is rich in 2nd harmonic, so the relay uses that to restrain.
- **Overexcitation:** extra magnetizing current that shows up mostly as 5th harmonic, which some relays use to block.

![A delta-wye bank with CTs connected in wye on the delta side and in delta on the wye side, both feeding one differential relay](knowledge/img/xfmr/diff-ct-compensation.svg "Delta CTs on the wye side make the same 30° shift as the bank, so through-load current lines up at the relay. Delta CTs on the wye side also trap zero-sequence current, so an outside ground fault doesn't look like a differential. The CT delta must be connected the same way as the bank's delta. Many microprocessor relays use wye CTs on both sides and do the shift and zero-sequence removal in settings. (IEEE C37.91-2021 Annex D)")

## On test gear and in the field {#field}

*Level: IV*

- **Commissioning:** prove CT polarities and ratios with load or primary injection, and check that the relay's measured difference is near zero under load.
- **Slope tests:** inject restraint and operate currents to map the characteristic.
- **Harmonic restraint tests:** inject 2nd harmonic to confirm blocking.
- **Zones should overlap** at breakers so there's no blind spot between them.

## Worked examples {#examples}

*Level: IV*

Illustrative numbers. Restraint definitions vary by relay; here restraint is the average of the two currents.

**Example 1 — normal load.** Both CTs on a bus are 400:5. In: 4.0 A secondary. Out: 4.0 A. Difference 0.

**Example 2 — through fault with mismatch.** An external fault drives 40 A secondary in and, because of CT error, 38 A out.

$$
I_{\text{diff}} = 2\ \text{A}
$$

$$
I_{\text{rest}} = \frac{40 + 38}{2} = 39\ \text{A}
$$

$$
\frac{I_{\text{diff}}}{I_{\text{rest}}} \approx 5\ \text{percent}
$$

A slope setting above that keeps the relay from tripping.

**Example 3 — internal fault fed from one side.** 30 A in, 0 A out.

$$
I_{\text{diff}} = 30\ \text{A}
$$

$$
I_{\text{rest}} = 15\ \text{A}
$$

$$
\frac{I_{\text{diff}}}{I_{\text{rest}}} = 200\ \text{percent}
$$

Far above any slope: trip.

## Common mix-ups {#mix-ups}

*Level: IV*

- **Differential protects everything nearby.** Only what's between its CTs.
- **Inrush means a fault.** It's a normal energizing event; the 2nd harmonic gives it away.
- **Ignoring the 30° shift** across a delta-wye bank when checking phase angles.

## Check yourself {#check}

*Level: IV*

1. Why does an external fault normally not trip a differential relay?
2. Why do transformer differentials use 2nd-harmonic restraint?
3. What is slope restraint protecting against?

## Answers {#answers}

*Level: IV*

1. The same current enters and leaves the zone, so the difference is near zero.
2. Magnetizing inrush flows into only one winding and looks like an internal fault, but it has a lot of 2nd harmonic that real faults don't.
3. False difference current from CT mismatch and saturation during heavy through-faults.

## Related {#related}

*Level: IV*

- [CT saturation](#/study/deep/ct-saturation.md)
- [Excitation and inrush](#/study/deep/excitation.md)
- [Line vs phase (30° shift)](#/study/deep/line-vs-phase.md)
- [Delta-wye banks, clock numbers, and the 30° shift](#/study/deep/delta-wye-shift.md)
- [Differential math](#/study/formulas-level-3.md/f3-diff)

[← Back to the Level IV concepts hub](#/study/concepts-level-4.md/differential)

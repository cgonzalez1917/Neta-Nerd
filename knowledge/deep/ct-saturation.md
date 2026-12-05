# CT saturation and the knee point: deep dive {#top}

*Level: III*

[← Level III concepts: CT saturation and the knee point](#/study/concepts-level-3.md/ct-saturation) · [All Level III concepts](#/study/concepts-level-3.md)

A CT can only reproduce primary current faithfully while its core is below saturation. Push it too hard and the secondary current collapses or distorts, right when a relay needs it most.

## The physical picture {#picture}

*Level: III*

To push secondary current through its burden (relay, wires, its own winding), the CT must produce a voltage. Producing voltage takes changing flux in the core. A little of the primary current goes to magnetizing the core; the rest appears on the secondary.

While flux stays below the knee, magnetizing current is tiny and the CT is accurate. Past the knee, the core saturates: magnetizing current shoots up and soaks up the current that should go to the relay.

![Excitation curve: voltage rises steeply with little current until the knee, then the core saturates](knowledge/img/deep/magnetizing-curve.svg)

## Why it happens on faults {#why}

*Level: III*

The voltage the CT has to make is secondary current times total burden. Things that raise it:

- **High fault current** (more secondary current).
- **High burden:** long or small secondary leads, electromechanical relay coils.
- **DC offset:** an asymmetrical fault current has a decaying DC part. DC builds flux in one direction cycle after cycle, so the core can saturate even if the AC part alone would be fine. Higher X/R, longer-lasting DC, more trouble.
- **Remanence:** flux left in the core from a previous fault or a DC test starts the core partway to saturation.

When the CT saturates, its output goes peaky and short, and the RMS value the relay sees drops.

## On test gear and in the field {#field}

*Level: III*

- **Excitation test:** raise the secondary voltage in steps and record excitation current. The knee shows on the curve. Compare with the manufacturer's curve and the other phases.
- **Burden measurement:** checks that wiring and devices are what the design assumed.
- **Demagnetize** after DC tests (winding resistance) to remove remanence.
- **Effects on relays:** an overcurrent relay can trip slow; a differential relay can see false difference current during an external fault.

## Worked examples {#examples}

*Level: III*

Illustrative numbers.

**Example 1 — voltage needed for a symmetrical fault.** A 1200:5 CT sees 24 kA primary, so 100 A secondary. The total burden is 0.4 Ω.

$$
V = 100 \times 0.4 = 40\ \text{V}
$$

If the CT's knee is well above 40 V, it handles the symmetrical current.

**Example 2 — longer leads.** The relay moves farther away and the burden doubles to 0.8 Ω. Now the CT needs 80 V. Same CT, much closer to the knee.

**Example 3 — DC offset.** A common rough guide is that to avoid saturation with a fully offset fault, the CT needs about \( (1 + X/R) \) times the symmetrical voltage. That assumes full offset and no leftover magnetism, and it is conservative; remanence would make it worse. With X/R = 20:

$$
(1 + 20) \times 40 = 840\ \text{V}
$$

Far beyond what most relaying CTs can make, so the CT will saturate for part of the first cycles. Relays are designed to cope with some of that; the protection engineer checks it.

## Common mix-ups {#mix-ups}

*Level: III*

- **Accurate at load means accurate at faults.** Not necessarily; faults can drive it past the knee.
- **Saturation is only about AC current.** DC offset and remanence matter a lot.
- **Bigger ratio is always safer.** A higher ratio lowers secondary current but can reduce sensitivity at low currents; it's a design trade-off.

## Check yourself {#check}

*Level: III*

1. Name three things that make CT saturation more likely.
2. Why should you demagnetize a CT after a DC winding-resistance test?
3. Why does the DC part of fault current saturate CTs so effectively?

## Answers {#answers}

*Level: III*

1. Any three of: high fault current, high burden, DC offset (high X/R), remanence.
2. The DC leaves flux in the core (remanence), which starts it closer to saturation during the next fault and distorts excitation tests.
3. DC keeps building flux in one direction instead of reversing it each half cycle, so the core walks into saturation.

## Related {#related}

*Level: III*

- [How a CT works](#/study/deep/ct-basics.md)
- [X/R ratio and asymmetrical fault current](#/study/deep/x-over-r.md)
- [Excitation current and volts per hertz](#/study/deep/excitation.md)
- [CT knee point](#/study/field-methods.md/ct-knee)

[← Back to the Level III concepts hub](#/study/concepts-level-3.md/ct-saturation)

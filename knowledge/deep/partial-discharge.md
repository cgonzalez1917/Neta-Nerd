# Partial discharge: deep dive {#top}

*Level: III*

[← Level III concepts: Partial discharge](#/study/concepts-level-3.md/partial-discharge) · [All Level III concepts](#/study/concepts-level-3.md)

Tiny sparks inside or on insulation that don't bridge from conductor to ground. Each one is small, but over time they eat the insulation away.

## The physical picture {#picture}

*Level: III*

Solid insulation is rarely perfect. There can be gas-filled voids, cracks, gaps at interfaces, contamination on surfaces, or sharp edges on conductors.

Gas breaks down at a much lower electric stress than solid insulation. Worse, the field inside a thin void is *higher* than in the surrounding solid, because gas has a lower permittivity. So the void sees extra stress and breaks down first. A small discharge flashes across it, then stops. Next half cycle, it happens again.

![Solid insulation with a small gas void that partially discharges, and an electrical tree](knowledge/img/deep/pd-void.svg)

## Why it leads to failure {#why}

*Level: III*

Each discharge bombards the void walls with electrons, ions, heat, and ultraviolet light, and makes chemical by-products. The wall erodes. Over months or years, tiny branching channels called **electrical trees** grow from the defect toward the other electrode. When a tree bridges enough of the insulation, it fails completely.

Two voltages describe it:

- **Inception voltage:** the voltage where PD starts as voltage is raised.
- **Extinction voltage:** the voltage where PD stops as voltage is lowered. It's usually lower than inception.

If extinction is below the normal operating voltage, a surge can start PD that then keeps going at normal voltage.

## On test gear and in the field {#field}

*Level: III*

- **PD testing** detects the tiny current pulses, or the electromagnetic, acoustic, or UHF signals they make.
- **Magnitude units:** some methods report apparent charge in picocoulombs (pC); others report sensor millivolts. Results from different methods and sensors can't be compared directly.
- **Location:** time-of-arrival methods on cables can locate the PD site.
- **Corona and surface tracking:** discharges in air at sharp edges or across dirty surfaces. You may hear hissing or smell ozone in switchgear.

## Worked examples {#examples}

*Level: III*

Illustrative numbers.

**Example 1 — inception and extinction.** A cable joint has a PD inception of 9 kV and an extinction of 6 kV. It normally runs at 8 kV to ground.

- At 8 kV, PD won't start on its own (below 9 kV).
- A switching surge pushes it above 9 kV and PD starts.
- Back at 8 kV, PD continues, because 8 kV is above the 6 kV extinction.

**Example 2 — why the void sees more stress.** In a thin, flat void whose flat faces point toward the electrodes (so the field crosses its thin dimension), the stress in the gas is roughly the solid's relative permittivity times the stress in the solid. A rounder void sees less: for a sphere the factor is 3εr ÷ (2εr + 1), about 1.3 when εr is near 3. If the solid's relative permittivity were 3 (illustrative), the gas would see about three times the stress, and gas breaks down more easily to begin with.

## Common mix-ups {#mix-ups}

*Level: III*

- **PD means the insulation has failed.** It's a warning; failure may be months or years away.
- **Comparing pC from one method with mV from another.** Different quantities.
- **Corona is harmless.** In air it's less damaging than internal PD, but it still erodes and makes ozone and acids.

## Check yourself {#check}

*Level: III*

1. Why does a gas void break down before the solid around it?
2. What's the risk if PD extinction voltage is below operating voltage?
3. What are electrical trees?

## Answers {#answers}

*Level: III*

1. Gas breaks down at lower stress, and the field inside the void is concentrated higher than in the solid.
2. Once a surge starts PD, it keeps going at normal operating voltage.
3. Branching damage channels that grow through solid insulation from repeated discharges, eventually leading to breakdown.

## Related {#related}

*Level: III*

- [Insulation power factor and tan delta](#/study/deep/tan-delta.md)
- [Capacitive reactance](#/study/deep/capacitive-reactance.md)
- [Cable PD](#/study/cables.md/cable-pd)

[← Back to the Level III concepts hub](#/study/concepts-level-3.md/partial-discharge)

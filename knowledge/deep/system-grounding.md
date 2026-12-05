# System grounding: solid, resistance, ungrounded: deep dive {#top}

*Level: III*

[← Level III concepts: System grounding: solid, resistance, ungrounded](#/study/concepts-level-3.md/system-grounding) · [All Level III concepts](#/study/concepts-level-3.md)

How the system's neutral connects to earth decides how big a ground fault current is, what happens to the other phase voltages, and whether the process can keep running.

## The physical picture {#picture}

*Level: III*

A three-phase system has a neutral point (the center of a wye). There are three main choices for it:

![Three ways to connect a system neutral: solid, through a resistor, or not at all](knowledge/img/deep/grounding-methods.svg)

- **Solidly grounded:** neutral bonded straight to ground.
- **Resistance grounded:** a resistor between neutral and ground. Low-resistance limits fault current to hundreds of amps; high-resistance limits it to a few amps.
- **Ungrounded:** no intentional connection. The system is still tied to ground through the capacitance of cables and windings.

## Why they behave differently {#why}

*Level: III*

**Solid:** a phase-to-ground fault is almost a short across the phase voltage. Big current, fast trip, and the healthy phases stay close to normal voltage. But big fault current means more damage and arc energy.

**Resistance:** the resistor sets the fault current by Ohm's law (phase-to-neutral voltage divided by the resistance). Damage is limited. With high-resistance grounding, the current is small enough that the system can keep running on a first fault while an alarm sounds and the fault is found.

**Ungrounded:** a first fault only drives a small capacitive charging current, so nothing trips. But the faulted phase is now at ground potential, which shifts the neutral and puts the two healthy phases at **full line-to-line voltage** to ground. Intermittent (arcing) faults can pump up transient overvoltages well above that. A second fault on another phase becomes a phase-to-phase fault. And the first fault is hard to find.

## On test gear and in the field {#field}

*Level: III*

- **Ground detection lights or relays** on ungrounded systems show which phase is faulted (that phase's light goes dim).
- **High-resistance grounding** systems have pulsing circuits to help locate the fault.
- **Ground-fault protection** on solidly grounded services trips on residual or zero-sequence current.
- **Neutral grounding resistors** need checking: an open resistor turns the system into an ungrounded one without anyone noticing.

## Worked examples {#examples}

*Level: III*

Illustrative numbers, 480 V system (277 V to neutral).

**Example 1 — ungrounded, first fault.** Phase A faults solidly to ground. Phases B and C now measure 480 V to ground instead of 277 V: \( \sqrt{3} \) times higher.

**Example 2 — high-resistance grounding.** A 55.4 Ω neutral resistor:

$$
I_f \approx \frac{277}{55.4} = 5\ \text{A}
$$

Small enough to alarm instead of trip.

**Example 3 — open resistor.** If that resistor were found open, a ground fault would behave like Example 1: no current to detect, healthy phases at 480 V to ground.

## Common mix-ups {#mix-ups}

*Level: III*

- **Ungrounded means safe to touch.** It's still coupled to ground through capacitance.
- **HRG means no ground fault ever trips.** A first fault alarms; a second fault on another phase is a short that trips.
- **Resistance grounding limits phase-to-phase faults.** It only limits faults involving ground.

## Check yourself {#check}

*Level: III*

1. On an ungrounded 480 V system, what do the healthy phases read to ground during a solid fault on one phase?
2. What's the main operating advantage of high-resistance grounding?
3. What's the danger of an undetected open neutral resistor?

## Answers {#answers}

*Level: III*

1. About 480 V (line-to-line).
2. The system can keep running through a first ground fault while it's located.
3. The system silently becomes ungrounded: ground faults go undetected and overvoltages become possible.

## Related {#related}

*Level: III*

- [Grounding vs bonding](#/study/deep/ground-vs-bond.md)
- [Symmetrical components](#/study/deep/symmetrical-components.md)
- [Ground-fault protection](#/study/grounding.md/gfp)

[← Back to the Level III concepts hub](#/study/concepts-level-3.md/system-grounding)

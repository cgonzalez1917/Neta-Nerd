# Grounding vs bonding: deep dive {#top}

*Level: II*

[← Level II concepts: Grounding vs bonding](#/study/concepts-level-2.md/ground-vs-bond) · [All Level II concepts](#/study/concepts-level-2.md)

Two different jobs that often get blurred together. Grounding ties the system to the earth. Bonding ties metal parts together and back to the source so a fault can clear fast.

## The physical picture {#picture}

*Level: II*

**Grounding** connects the electrical system (and equipment) to the earth through rods, grids, and conductors. It gives the system a stable reference voltage, helps control voltage from lightning and surges, and drains static.

**Bonding** connects all the metal that could become energized (enclosures, raceways, frames) to each other and back to the source's neutral point with a low-impedance conductor. It keeps them at the same voltage and gives fault current a good path home.

![Fault current returns to the source over the bonding path, not through the earth](knowledge/img/deep/fault-path.svg)

## Why bonding clears faults and earth doesn't {#why}

*Level: II*

When a hot conductor touches a metal enclosure, current wants to get back to the source. A protective device trips quickly only if that current is large.

- The **bonding path** (equipment grounding conductor, raceway, bus) has very low impedance, so a large current flows and the breaker trips fast.
- The **earth path** has much higher resistance (rod to soil to the source's ground). Only a small current flows, often too small to trip the breaker at all, while the enclosure sits at a dangerous voltage.

So the earth is not the fault-clearing path. The bonding conductor is.

## On test gear and in the field {#field}

*Level: II*

- **Fall-of-potential and clamp-on testers** measure the resistance of a grounding electrode to earth.
- **Point-to-point (continuity) tests** check bonding between equipment and the grounding system.
- **Ground-fault protection** relies on the fault current getting back to the source through a known path.
- **Loose or missing bonds** can leave an enclosure energized after a fault.

## Worked examples {#examples}

*Level: II*

Illustrative numbers, 120 V to ground, 20 A breaker.

**Example 1 — fault cleared by bonding.** The fault loop (hot conductor plus bonding path) totals 0.2 Ω.

$$
I = \frac{120}{0.2} = 600\ \text{A}
$$

Thirty times the breaker rating: it trips quickly.

**Example 2 — the same fault with only earth as a return.** No bond. Assume (made-up values, not a target or a limit) the enclosure's ground rod is 40 Ω to earth and the source's ground is 10 Ω.

$$
I = \frac{120}{40 + 10} = 2.4\ \text{A}
$$

The breaker never trips. The enclosure sits at about \( 2.4 \times 40 = 96\ \text{V} \) to the earth around it.

**Example 3 — bonding doesn't make the enclosure zero volts.** In Example 1, if the bonding path is 0.1 Ω of the loop, the enclosure rises to about \( 600 \times 0.1 = 60\ \text{V} \) during the fault. Bonding's job is to make that brief by tripping fast, and to keep nearby metal at the same voltage.

## Common mix-ups {#mix-ups}

*Level: II*

- **A ground rod clears faults.** It doesn't; bonding does.
- **Lower earth resistance means faster tripping.** Not on a typical solidly grounded system; the bonding path sets the fault current.
- **Grounding and bonding are the same.** Related, but different jobs.

## Check yourself {#check}

*Level: II*

1. What is the main job of the equipment bonding path during a fault?
2. Why can't the earth be relied on to trip a breaker?
3. What does grounding the system to earth do, if not clear faults?

## Answers {#answers}

*Level: II*

1. Carry enough fault current back to the source to trip the protective device quickly, and keep metal parts at the same voltage.
2. The earth path's resistance is high, so the fault current is too small.
3. It sets a stable reference voltage, helps limit overvoltage from lightning and surges, and drains static.

## Related {#related}

*Level: II*

- [System grounding: solid, resistance, ungrounded](#/study/deep/system-grounding.md)
- [Grounding page](#/study/grounding.md)
- [Voltage, current, and resistance](#/study/deep/vir.md)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/ground-vs-bond)

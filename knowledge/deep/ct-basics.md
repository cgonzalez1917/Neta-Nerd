# How a CT works, and why you never open one: deep dive {#top}

*Level: II*

[← Level II concepts: How a CT works, and why you never open one](#/study/concepts-level-2.md/ct-basics) · [All Level II concepts](#/study/concepts-level-2.md)

A current transformer shrinks a big primary current to a small, proportional secondary current for meters and relays. It behaves like a current source, which is exactly why an open secondary is dangerous.

## The physical picture {#picture}

*Level: II*

The primary is the power conductor, often just passing once through the CT's window. The secondary is many turns of fine wire on a ring-shaped core.

The primary current makes flux in the core. The secondary current makes flux that opposes it. In a healthy CT the two nearly cancel; only a tiny leftover flux is needed to drive the secondary current through its burden (relay, meter, and wiring).

$$
I_S = \frac{I_P}{N}
$$

$$
(N = \text{turns ratio, e.g. } 600{:}5 = 120)
$$

![A CT secondary with a shorting switch next to the relay](knowledge/img/deep/ct-shorting.svg)

## Why it's a current source, and why open is dangerous {#why}

*Level: II*

A CT's primary current is set by the power system load, not by the CT. The CT has to push its share of that current around the secondary loop, whatever is connected. If the burden goes up, the CT simply makes more voltage to keep the current flowing.

Open the secondary and there's no path. The secondary flux that was cancelling the primary is gone, so the primary current magnetizes the core hard, all the way into saturation each half cycle. As the flux slams from saturated one way to saturated the other, it induces very high, sharp voltage spikes across the open terminals. That can:

- shock or kill someone,
- break down the CT's insulation,
- overheat the core.

**Rule:** short the CT secondary (shorting block or switch) before opening anything in the secondary circuit.

## On test gear and in the field {#field}

*Level: II*

- **Ratio test:** inject a known primary current (or use a voltage method) and compare secondary current.
- **Polarity:** the dot or H1/X1 marks matter for directional and differential relays.
- **Burden check:** measure the total secondary loop impedance.
- **Excitation test:** finds the knee point and shorted turns. See [CT saturation](#/study/deep/ct-saturation.md).
- **VTs are the opposite:** a VT is a voltage source and must never be shorted.

![CT polarity marks: current into H1 leaves X1; with the primary reversed the secondary loop runs backward](knowledge/img/xfmr/ct-polarity-marks.svg "CT polarity. Current into H1 comes out of X1. Reverse the primary and the secondary current is 180° off.")

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — secondary current.** A 600:5 CT carries 450 A primary.

$$
I_S = 450 \times \frac{5}{600} = 3.75\ \text{A}
$$

**Example 2 — voltage the CT has to make.** The secondary loop (relay, wiring, CT winding) totals 0.5 Ω.

$$
V = 3.75 \times 0.5 \approx 1.9\ \text{V}
$$

Small. Now open the loop: the burden goes toward infinite, and so does the voltage the CT tries to make, until the core saturates and spikes.

**Example 3 — ratio check.** Inject 300 A primary into a 600:5 CT (ratio 120:1). The secondary reads 2.49 A.

$$
\text{measured ratio} = \frac{300}{2.49} \approx 120.5
$$

$$
\text{error} \approx \frac{120.5 - 120}{120} \times 100 \approx 0.4\ \text{percent}
$$

## Common mix-ups {#mix-ups}

*Level: II*

- **CTs: never open. VTs: never short.**
- **A CT with no load connected is "off."** If primary current flows, it's live, and an open secondary is the worst case.
- **Lifting a lead at a relay to "just check."** Short it upstream first.

## Check yourself {#check}

*Level: II*

1. A 1200:5 CT carries 900 A. What's the secondary current?
2. Why does an open CT secondary produce high voltage?
3. What is the opposite rule for a VT, and why?

## Answers {#answers}

*Level: II*

1. \( 900 \times 5/1200 = 3.75\ \text{A} \).
2. Without secondary current to cancel it, the primary current drives the core into saturation every half cycle, and the rapid flux swings induce large voltage spikes.
3. Never short a VT. It's a voltage source, so a short draws a huge current and destroys it.

## Related {#related}

*Level: II*

- [CT saturation and the knee point](#/study/deep/ct-saturation.md)
- [How a transformer works](#/study/deep/transformer-basics.md)
- [CT ratio on the math page](#/study/math.md/ct-ratio) · [CT hazards](#/study/instrument-transformers.md/ct-hazards)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/ct-basics)

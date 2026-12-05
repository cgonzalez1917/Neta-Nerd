# Real power: deep dive {#top}

*Level: II*

[← Level II concepts: Real power](#/study/concepts-level-2.md/real-power) · [All Level II concepts](#/study/concepts-level-2.md)

Real power, P, measured in watts (W) or kilowatts (kW), is the power that actually does something: turns a shaft, heats a room, lights a lamp. It's what the energy meter bills.

## The physical picture {#picture}

*Level: II*

At every instant, power is voltage times current. On AC both are swinging, so the instantaneous power swings too.

When voltage and current are in step, they are positive together and negative together. Their product is **always positive**: energy only flows from source to load. The average of that pulsing wave is real power.

![In phase: instant power is always positive, so energy flows one way](knowledge/img/deep/power-in-phase.svg)

When current is shifted from voltage, part of each cycle has the product going negative, meaning energy flows back to the source. Only the part of the current that's in step with voltage delivers energy on average.

## Why the cosine shows up {#why}

*Level: II*

Split the current into two parts: one in phase with voltage, one 90° off. Only the in-phase part, \( I\cos\theta \), carries energy on average. So:

For single-phase, or one phase using phase values:

$$
P = V I \cos\theta
$$

For three-phase, using line values:

$$
P = \sqrt{3}\,V_{\text{LL}}\,I_{L}\cos\theta
$$

where \( \cos\theta \) is the power factor. Energy is power times time: kW × hours = kWh.

## On test gear and in the field {#field}

*Level: II*

- **Watt meters and power analyzers** multiply voltage and current sample by sample and average the result. That's real power directly.
- **kWh meters** integrate real power over time.
- **Motor output** is mechanical power. Input real power is output plus losses (heat in windings, iron, friction).
- **PF correction** doesn't change kW. The load still does the same work.

## Worked examples {#examples}

*Level: II*

Illustrative numbers.

**Example 1 — resistive heater.** 240 V, 20 A, PF 1.0.

$$
P = 240 \times 20 \times 1.0 = 4800\ \text{W} = 4.8\ \text{kW}
$$

**Example 2 — motor, same volts and amps.** 240 V, 20 A, PF 0.80 lagging.

$$
P = 240 \times 20 \times 0.80 = 3840\ \text{W} = 3.84\ \text{kW}
$$

Same current, less work done. The rest of the volt-amperes is reactive.

**Example 3 — three-phase load.** 480 V, 50 A, PF 0.90.

$$
P = 1.732 \times 480 \times 50 \times 0.90 \approx 37.4\ \text{kW}
$$

**Example 4 — energy.** The motor in Example 2 runs 5 hours: \( 3.84 \times 5 = 19.2\ \text{kWh} \).

## Common mix-ups {#mix-ups}

*Level: II*

- **Volts × amps = watts.** Only at PF 1. Otherwise volts × amps is volt-amperes (VA).
- **Forgetting \( \sqrt{3} \)** on three-phase with line values.
- **Power vs energy.** kW is a rate; kWh is an amount.

## Check yourself {#check}

*Level: II*

1. 120 V, 10 A, PF 0.5. How many watts?
2. Why is instantaneous power always positive in a purely resistive circuit?
3. Does adding PF-correction capacitors change a motor's kW?

## Answers {#answers}

*Level: II*

1. \( 120 \times 10 \times 0.5 = 600\ \text{W} \).
2. Voltage and current are in step, so they're always the same sign, and their product is never negative.
3. No. The kW is set by the work the motor does. Capacitors change the kvar and the supply current.

## Related {#related}

*Level: II*

- [Reactive power](#/study/deep/reactive-power.md)
- [Apparent power](#/study/deep/apparent-power.md)
- [Power factor](#/study/deep/power-factor.md)
- [Power on the math page](#/study/math.md/power) · [Power triangle](#/study/power-triangle.md)

[← Back to the Level II concepts hub](#/study/concepts-level-2.md/real-power)

# ANSI device numbers {#device-numbers}

*Level: II*

One-lines and schematics mark each relay, breaker and switch with a number instead of a name. The numbers come from IEEE C37.2 (ANSI/IEEE standard device numbers). This page is a reference list in plain words. Section numbers point at IEEE C37.2-2022, 3.1. The relays page has the same devices in context: [device numbers](#/study/relays.md/numbers), [device numbers on the job](#/study/relays.md/numbers-field), [suffixes and a/b contacts](#/study/relays.md/suffixes).

## Common device numbers {#common}

*Level: II*

| No. | Short name | What it does, in plain words | Where you'll see it in the field |
| --- | --- | --- | --- |
| 2 | Time-delay starting or closing | Adds a delay before something in a sequence starts or closes. | Timers in start or close sequences on control drawings. |
| 25 | Synchronism check | Lets a breaker close only when the two sides are close enough in voltage, angle and frequency. | Tie breakers, generator breakers, automatic transfer schemes. |
| 27 | Undervoltage | Operates when the voltage it watches drops below a setting. | Transfer schemes that start on loss of utility; motor protection; voltage alarms. |
| 32 | Directional power | Looks at power flowing in one direction and operates at a setting. | Reverse power on generators; power direction supervision. |
| 47 | Phase-sequence voltage | Watches the phase order and balance of three-phase voltage. | Motor starters and ATS controllers that block on reversed rotation or a lost phase. |
| 49 | Thermal (machine or transformer) | Operates when a load-carrying winding gets too hot. | Motor overload and transformer winding-temperature relays; RTD inputs (49T). |
| 50 | Instantaneous overcurrent | Trips on overcurrent with no deliberate delay. | Feeder and transformer relays; the fast element for heavy close-in faults. |
| 51 | Time (inverse) overcurrent | Waits to trip on overcurrent. The bigger the current, the shorter the wait, along an inverse curve. | Feeders, mains and transformer relays; coordination with downstream devices. |
| 52 | AC circuit breaker | The breaker itself, which opens and closes the power circuit. | On one-lines and in trip and close circuits (see 52a/52b below). |
| 59 | Overvoltage | Operates when the voltage it watches rises above a setting. | Generator and bus overvoltage; ground overvoltage (59G/59N). |
| 62 | Time-delay stopping or opening | Puts a deliberate delay in front of a stop or trip in a sequence. | Delay timers in control schemes; 62BF for breaker failure without current monitoring. |
| 63 | Pressure | Reacts to pressure reaching a set level, or to pressure changing faster than a set rate. | Sudden-pressure relays on liquid-filled transformers. |
| 64 | Ground detector | Picks up an insulation failure to ground in a machine or other apparatus. | Field ground on generators; stator ground detection. Ground overcurrent in the CT neutral uses 50N/51N instead. |
| 67 | Directional overcurrent | Trips on overcurrent flowing in one chosen direction; needs a reference (polarizing) voltage or current. | Parallel feeders, loops, bus ties, generator connections. |
| 79 | Reclosing | Recloses a breaker automatically after a trip and locks it out after the last failed try. | Overhead distribution feeders. |
| 81 | Frequency | Watches system frequency, and sometimes how quickly it is changing, and operates past a high or low setting. | Underfrequency load shedding (81U); generator under/overfrequency. |
| 86 | Lockout | After tripping, it holds the equipment out of service. Someone has to reset it by hand before it can go back in. | Transformer and bus differential trips; its b contact blocks closing. |
| 87 | Differential | Compares current going into and out of a zone and operates for faults inside the zone. | Transformers, buses, generators. |
| 94 | Tripping / trip-free | A trip relay that resets on its own, unlike a lockout. | Trip circuits that repeat or expand a trip to several breakers. |

## Suffixes and a/b contacts {#suffixes}

*Level: II*

Letters after a number narrow down what the device watches or which part of the system it belongs to. The same letter can mean different things in different uses, so read it with the device it follows.

| Suffix | Plain meaning | Example |
| --- | --- | --- |
| N | Works on the sum of the three phase currents or voltages (zero when balanced, shows ground current on a ground fault) | 51N, 50N |
| G | Measured in the path to ground, such as a CT on a neutral-to-ground lead | 51G |
| P | Phase: the element on a phase current or voltage; also used for phase comparison | 51P, 50P |
| T | Transformer (on a differential or protection device); also temperature or target in other uses | 87T, 49T |
| B | Bus (on a differential); also blocking, battery or blower in other uses | 87B |
| BF | Breaker failure | 50BF, 62BF |

**a and b contacts.** Named for the device's rest (reference) position, which for a breaker is open:

- **a:** open when the device is at rest, closed when it operates. A 52a is closed when the breaker is closed. Typical job: in series with the trip coil.
- **b:** closed when the device is at rest, open when it operates. A 52b is closed when the breaker is open. Typical job: in the close circuit.

## Combinations you'll see {#combos}

*Level: II*

| Label | What it means |
| --- | --- |
| 50/51 | One device with both an instantaneous and a time overcurrent element. |
| 50BF | Breaker failure with current monitoring: a trip was sent, and current is still flowing after a timer. |
| 62BF | Breaker failure without current monitoring. |
| 51N | Time overcurrent on residual (ground) current. |
| 51G | Time overcurrent on current measured in the ground path. |
| 50N / 50G | The instantaneous versions of the two above. |
| 87T | Differential protection around a transformer. |
| 87B | Differential protection around a bus. |

## Less common and line relays {#line}

*Level: III*

| No. | Short name | What it does, in plain words | Where you'll see it in the field |
| --- | --- | --- | --- |
| 21 | Distance (impedance) | Watches the impedance the relay sees (voltage over current). When that value moves inside a set zone on the impedance plane, it operates. The zone is a reach down the line. | Transmission and subtransmission lines; back-up on some transformers. Distance zones are covered on the [relays page](#/study/relays.md/zones). |

## Generator and system-swing relays {#generator}

*Level: IV*

| No. | Short name | What it does, in plain words | Where you'll see it in the field |
| --- | --- | --- | --- |
| 24 | Volts per hertz | Watches volts divided by hertz, which tracks core flux, and operates when that ratio leaves its set range. | Generators and generator transformers during start-up and shutdown at low speed. |
| 40 | Loss of field (field over/under excitation) | Watches the machine's excitation. A field that is lost or too weak, or a machine pulling in excessive vars, makes it operate; overexcitation is covered too. | Synchronous generators and motors. |
| 46 | Negative-sequence / current unbalance | Operates on unbalanced phase currents, or when negative-sequence current passes a setting. | Generators, motors and feeders; a lost phase or a broken conductor. |
| 78 | Phase-angle / out of step | Operates when a power swing goes unstable, or when the angle between a pair of voltages, a pair of currents, or a voltage and a current reaches a set value. | Generators and tie lines during system swings. |

Generator applications are on the relays page: [generator protection](#/study/relays.md/generator).

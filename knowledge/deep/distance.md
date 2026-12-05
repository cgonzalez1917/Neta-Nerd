# Distance (impedance) relaying: deep dive {#top}

*Level: III*

[← Level III concepts: Distance (impedance) relaying](#/study/concepts-level-3.md/distance) · [All Level III concepts](#/study/concepts-level-3.md)

A distance relay works out how far away a fault is by dividing voltage by current. That lets it trip instantly for nearby faults and wait for faults that might belong to the next line.

## The physical picture {#picture}

*Level: III*

A transmission or distribution line has impedance spread evenly along its length: so many ohms per mile. During a fault, the relay at one end sees the voltage at its bus and the current flowing toward the fault. Their ratio is the impedance of the line from the relay to the fault.

$$
Z_{\text{seen}} = \frac{V_{\text{relay}}}{I_{\text{relay}}}
$$

Close fault: small impedance. Far fault: larger impedance. Load conditions: a much larger impedance at a different angle.

![Distance relay zones reaching along a line: zone 1 short of the remote bus, zones 2 and 3 beyond it](knowledge/img/deep/distance-zones.svg)

## Why zones {#why}

*Level: III*

The relay compares the measured impedance with set **reaches**:

- **Zone 1:** set short of the remote bus and trips with no intentional delay. Set short because CT, VT, and line-data errors could make a fault just past the remote bus look like it's inside.
- **Zone 2:** reaches past the remote bus to cover the rest of the line, with a short delay so the next line's relay gets first chance.
- **Zone 3:** reaches further still as backup, with a longer delay.

The reach is often drawn as a circle (a "mho" characteristic) on an R-X diagram. A fault impedance that falls inside the circle is inside the zone.

## On test gear and in the field {#field}

*Level: III*

- **Test sets** inject a set of voltages and currents that represent a fault at a chosen impedance and angle, then check which zone operates and how fast.
- **Secondary ohms:** the relay sees impedance through CTs and VTs. Wrong ratios move the reach.
- **Fault resistance and infeed** (current fed into the fault from the other end) can make a fault look farther than it is.
- **Pilot schemes** use communication between line ends to trip both ends fast for any fault on the line.

## Worked examples {#examples}

*Level: III*

Illustrative numbers. Not real settings.

**Example 1 — line impedance and a zone 1 reach.** A 20-mile line has 0.8 Ω per mile, 16 Ω total. For this example, zone 1 is set to 80% of the line:

$$
0.80 \times 16 = 12.8\ \Omega \text{ primary}
$$

**Example 2 — what the relay sees, in secondary ohms.** CT ratio 600:5 (120:1); VT ratio 1000:1.

$$
Z_{\text{sec}} = Z_{\text{pri}} \times \frac{\text{CTR}}{\text{VTR}} = 12.8 \times \frac{120}{1000} \approx 1.54\ \Omega
$$

**Example 3 — a fault on the line.** A fault 5 miles out shows \( 5 \times 0.8 = 4\ \Omega \) primary: inside zone 1, trips instantly.

## Common mix-ups {#mix-ups}

*Level: III*

- **It measures miles.** It measures impedance; miles come from ohms per mile.
- **Zone 1 covers the whole line.** It's set short on purpose.
- **Secondary ohms equal primary ohms.** Multiply by CT ratio over VT ratio.

## Check yourself {#check}

*Level: III*

1. Why is zone 1 set short of the remote bus?
2. A relay sees a fault at 6 Ω primary on a line of 0.6 Ω per mile. How far away is the fault?
3. Why does zone 2 have a time delay?

## Answers {#answers}

*Level: III*

1. Measurement and data errors could make a fault just past the remote bus look inside zone 1, causing an unwanted instant trip.
2. \( 6 / 0.6 = 10\ \text{miles} \).
3. Its reach extends into the next line, so it waits to give that line's own relay the chance to clear the fault first.

## Related {#related}

*Level: III*

- [Impedance](#/study/deep/impedance.md)
- [Coordination and selectivity](#/study/deep/coordination.md)
- [Distance zones](#/study/relays.md/zones)

[← Back to the Level III concepts hub](#/study/concepts-level-3.md/distance)

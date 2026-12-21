# Low-resistance ohms {#dlro}

*Level: II*

A DLRO (digital low-resistance ohmmeter) measures milliohms and microhms. Four terminals — Kelvin — split the job: one pair drives current, the other pair reads voltage inside the current leads, so lead resistance and most of the clip contact drop out of the answer. Two-wire ohms on a breaker pole is a measurement of the leads.

Use a stable current, write the current down, and do not unclip an inductive winding until the test set has ramped the current off. The collapse will bite.

## The 50 percent rule {#fifty-percent}

*Level: II*

ATS repeats this for bolted connections and for many breaker poles. Wording from 7.4.D.1, and the same idea at 7.6.1.2.D.2 and 7.2.2.D.1:

Compare with similar connections. Investigate a value that deviates from the similar set by more than 50 percent of the lowest value.

That is 1.5 times the lowest reading, not 50 percent of the highest, and not a universal 100 µΩ ceiling. Manufacturer limits win when you have them.

Worked: poles at 40, 48, and 70 µΩ. \(\text{Threshold} = 40 \times 1.5 = 60\ \mu\Omega\). Investigate 70. Leave 48 alone under this screen.

Same screen on a medium-voltage air breaker when the manufacturer publishes no microhm limit (ATS 7.6.1.3.D.2). Poles at 28, 30, and 43 µΩ: half of 28 is 14, so the investigate threshold is 42 µΩ. Investigate 43. Leave 30 alone under this screen.

Millivolt drop is the same fact at a known current. \(V = I R\). 200 A through 150 µΩ is 0.030 V, 30 mV.

## Winding resistance {#winding}

*Level: II*

Liquid-filled transformers, ATS 7.2.2.D.8: temperature-corrected winding resistance shall compare within two percent of a previous test or of the adjacent phases.

Wait until the number stops drifting. Inductance, especially on a large delta, makes the first seconds lie. Record the tap, the winding temperature (not just the air), and the current. Correct copper with 234.5 and aluminum with 225 before you declare a phase high. See the math page.

Demagnetize when the test set offers it. Residual flux from a DC winding-resistance test is a classic cause of a brutal inrush on energization.

A single shorted turn may barely move DC resistance and still shout on excitation current and sometimes on TTR. Resistance is the better test for a loose joint, a broken strand, or a tap-changer contact.

## Busway insulation, because it is a resistance minimum {#busway}

*Level: II*

ATS 7.4.D.2.a, low-voltage metal-enclosed busway, no manufacturer data: correct the reading to a nominal 100-foot run.

\(\text{Minimum megohms} = \frac{100}{\text{length in feet}}\)

A 200-foot run is 0.5 MΩ. A 50-foot run is 2 MΩ. Shorter bus should read higher. Do not apply the withstand until the insulation is above that floor (same paragraph).

Medium-voltage busway falls back to Table 100.1 when the manufacturer is silent (7.4.D.2.b). Connection resistance on the bus still uses the 50 percent screen (7.4.D.4) if there is no manufacturer band.

## Getting a trustworthy low-resistance reading {#dlro-practice}

*Level: II*

- **High current, four wires.** A true low-resistance ohmmeter pushes a high current and senses voltage on a separate pair of leads, so lead and clip resistance fall out of the answer. A multimeter cannot push enough current to show how a joint behaves under real load.
- **Reverse and average.** Joints between unlike metals make small standing voltages (thermal emfs). A meter that reads forward and reverse and averages cancels them.
- **Dead only.** The instrument's internal current source is low impedance. Connected across a live circuit it acts as a current sink. Test only de-energized, locked-out samples.
- **Never connect a potential clip to a current clip.** The drop at the current contact then adds error.

Source: Megger, A Guide to Low Resistance Testing, pp. 3-11.

## Trending and temperature {#dlro-trend}

*Level: II*

- **Why trend.** Keep each joint's earlier readings. Changes point to temperature, corrosion, vibration, lost torque or fatigue, often long before a fixed limit is crossed.
- **Why it matters.** At fixed load current, heat at a joint is current squared times resistance, so heating climbs right along with resistance. A joint that goes from one microhm to a hundred makes about a hundred times the heat at the same current.
- **Temperature.** Copper's resistance rises with temperature. Carbon and graphite go the other way. Record temperature and material with each reading, and correct before comparing.

Source: Megger, A Guide to Low Resistance Testing, 'Trending' (p. 14); 'Effects of Temperature' (p. 18).

## Bolt torque and Table 100.12 {#bolt-torque-l2}

*Level: II*

ATS checks the tightness of accessible bolted electrical connections with a calibrated torque wrench. Use the manufacturer's published torque. **Table 100.12 is the fallback, used only when the manufacturer gives no torque data.** The tables are for US standard fasteners with national coarse threads; for metric fasteners, ask the manufacturer.

Table 100.12 has four parts (ATS-2025 and MTS-2023 use the same values):

| Table | Hardware | Columns |
| --- | --- | --- |
| 100.12.1 | Heat-treated steel, cadmium or zinc plated | SAE Grade 1&2, 5, 7, 8 (read the grade from the head marks) |
| 100.12.2 | Silicon bronze | Nonlubricated and lubricated |
| 100.12.3 | Aluminum alloy | Lubricated only |
| 100.12.4 | Stainless steel | Uncoated; includes 18-8 bolts, nuts and washers and 302 alloy Belleville washers |

Example: a 1/2 inch silicon bronze bolt is 40 lb-ft dry and 25 lb-ft lubricated (Table 100.12.2). A lubricated thread turns more easily, so the same torque makes a higher clamping force. Don't use a dry value on a lubricated bolt.

MTS looks for high-resistance bolted connections with one or more of three methods: a low-resistance ohmmeter, a calibrated torque wrench (manufacturer data or Table 100.12), or a thermographic survey (MTS-2023 7.1.A.8). A bad joint can show up as high microhms, low torque, or heat, so the methods back each other up.

## Level III {#resistance-level-iii}

*Level: III*

## Millivolt drop and which limit wins {#mv-drop-l3}

*Level: III*

Sources: ANSI/NETA ATS-2025 7.6.1.2.D.2 and 7.24.1.D.3.

- **Convert first.** \(R = \frac{V}{I}\). At 100 A, 6.0 mV is 60 µΩ and 9.3 mV is 93 µΩ.
- **Manufacturer range first.** When the manufacturer publishes a normal range, values up to its top are acceptable, even if one pole is more than 50% above another. Note the spread and trend it.
- **50% screen only as the fallback.** With no published data, investigate any pole more than 50% above the lowest of adjacent poles or similar units. \(60\ \mu\Omega \times 1.5 = 90\ \mu\Omega\), so 93 µΩ is flagged.
- There's no universal pass line such as 100 µΩ.

## Contact placement on round conductors {#dlro-spacing}

*Level: III*

For rigorous tests, put the current contacts well outside the potential contacts so the current has spread evenly where voltage is sensed. For a round conductor, Megger shows about one and a half circumferences between a current contact and the nearest potential contact (ASTM B193 practice). The order of clips within a pair does not matter, but a potential clip must never be attached to a current clip.

Source: Megger, A Guide to Low Resistance Testing, pp. 10-11.

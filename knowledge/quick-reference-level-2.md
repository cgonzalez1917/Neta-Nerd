# Level II quick reference {#quick-reference-ii}

*Level: II*

Short memory aids for the formulas and field limits a Level II technician uses often, starting with the 3-4-5 triangle at 0.8 power factor. Each card has a hook, a short aid, a tiny example, and a source line. Where a standard defines a number, the card names the table or section and does not quote it. Manufacturer data still wins when it exists; table values are the fallback. Worked examples for the same formulas are on the [Level II formula study guide](#/study/formulas-level-2.md).

## The 3-4-5 at 0.8 PF {#qr2-345}

*Level: II*

**Memory.** At 0.8 power factor the power triangle is a 3-4-5: kVA is 5, kW is 4, kvar is 3.

The cosine is \(4/5 = 0.8\) and the sine is \(3/5 = 0.6\), so reactive power is 0.6 of apparent. Scale the triple to the kW you were given. A lagging 0.8 means a net inductive load.

**Example.** 200 kW at 0.8 PF: scale 3-4-5 by 50, which is 250 kVA and 150 kvar. Check: \(\frac{200}{0.8} = 250\), and \(\sqrt{250^{2} - 200^{2}} = 150\).

**Source.** Pure math. No citation.

## Root-three lives on the line {#qr2-root3}

*Level: II*

**Memory.** \(S = \sqrt{3} \times V_{L} \times I_{L}\), and \(P = \sqrt{3} \times V_{L} \times I_{L} \times \mathrm{PF}\). Use \(\sqrt{3}\) only when both voltage and current are line values. Drop it on a single-phase problem.

Nameplate three-phase voltages such as 480 V and 13.8 kV are line-to-line. \(\sqrt{3} \approx 1.732\).

**Example.** 480 V, 100 A, unity PF: \(1.732 \times 480 \times 100 = 83{,}136\ \mathrm{W} \approx 83.1\ \mathrm{kW}\). Leave out the \(\sqrt{3}\) and you report the single-phase product, 48 kW.

**Source.** Pure math. No citation.

## FLA per kVA, two numbers to keep {#qr2-fla}

*Level: II*

**Memory.** Three-phase full-load amperes are about 1.2 A per kVA at 480 V and about 2.78 A per kVA at 208 V.

The exact line is \(I_{\mathrm{FLA}} = \frac{\mathrm{kVA} \times 1000}{\sqrt{3} \times V}\). \(\frac{1000}{\sqrt{3} \times 480} \approx 1.203\), and \(\frac{1000}{\sqrt{3} \times 208} \approx 2.776\). Single-phase drops the \(\sqrt{3}\).

**Example.** A 150 kVA, 480 V three-phase unit is about \(150 \times 1.2 = 180\ \mathrm{A}\). A 75 kVA, 208 V unit is about \(75 \times 2.78 = 208\ \mathrm{A}\) — the amperes match the volts.

**Source.** Pure math. No citation.

## Wye voltage gets the root, delta current gets the root {#qr2-wye-delta}

*Level: II*

**Memory.** In a balanced wye, line voltage is 1.732 times phase voltage and line current equals phase current. In a balanced delta, line voltage equals phase voltage and line current is 1.732 times phase current.

\(\frac{480}{1.732} \approx 277\ \mathrm{V}\). \(\frac{208}{1.732} \approx 120\ \mathrm{V}\).

**Example.** A delta winding carrying 10 A in each phase has a line current of 17.32 A. The voltage you read line-to-line is the phase voltage.

**Source.** Pure math. No citation.

## Ohm's law and the power wheel {#qr2-ohm}

*Level: II*

**Memory.** If you know any two of V, I, R, or P, the others fall out: \(V = I \times R\), and \(P = V \times I = I^{2} \times R = \frac{V^{2}}{R}\).

Series: resistances add, one current, voltages add. Parallel: the total is always smaller than the smallest branch, one voltage, currents add.

**Example.** 12 Ω and 28 Ω in series on 480 V: total 40 Ω, current 12 A, heat \(12^{2} \times 28 = 4{,}032\ \mathrm{W}\) in the 28 Ω element and 1,728 W in the 12 Ω element.

**Source.** Pure math. No citation.

## IR temperature: oil tens, solid fifteens, then use the table {#qr2-ir-temp}

*Level: II*

**Memory.** Oil-immersed insulation roughly halves every 10 °C; solid insulation (other than rotating machines) roughly halves every 15 °C. Do not correct a job reading with the rhyme alone. Use Table 100.14.

Table 100.14.1 corrects to 20 °C (\(R_{c} = R_{a} \times K\)) for Table 100.1 and transformer readings compared at 20 °C. Table 100.14.2 corrects to 40 °C, which is the companion to the machine table, 100.11. At 40 °C (104 °F) the oil multiplier to 20 °C is 3.95 and the solid-insulation multiplier is 2.50.

**Example.** An oil-immersed reading of 4 MΩ at 40 °C: \(4 \times 3.95 = 15.8\ \mathrm{M}\Omega\) at 20 °C.

**Source.** ATS-2025 Tables 100.14.1 and 100.14.2, including the 10 °C / 15 °C note under 100.14.2. Machine windings use IEEE 43-2013 6.3, not this table.

## Dry-type, 600 V and below: 500 MΩ, not 500 Ω {#qr2-ir-dry-600}

*Level: II*

**Memory.** For a dry-type transformer rated 600 V and below, the ATS fallback is a 1,000 V dc test and a 500 MΩ floor, compared at the Table 100.14 reference temperature.

The 500 is megohms. A 500 ohm reading would be a failed winding, not a pass. The liquid-filled unit in the same voltage row has a 100 MΩ floor at the same 1,000 V dc. Manufacturer data, when it exists, replaces the table.

**Example.** A 480 V dry-type that reads 420 MΩ at 20 °C is under the 500 MΩ fallback and gets investigated. The same number on a liquid-filled 480 V unit would be above that row's 100 MΩ fallback.

**Source.** ATS-2025 Table 100.5, 600 V and below row.

## Transformer IR minima, all voltage classes {#qr2-ir-xfmr}

*Level: II*

**Memory.** One test voltage for both constructions; the dry-type floor is five times the liquid-filled floor in every row.

Fallback values from ATS-2025 Table 100.5, in megohms, when the manufacturer is silent. Laid out by winding-voltage class:

| Winding rating | Test voltage (dc) | Liquid-filled (MΩ) | Dry-type (MΩ) |
| --- | --- | --- | --- |
| 600 V and below | 1,000 V | 100 | 500 |
| 601 V to 5,000 V | 2,500 V | 1,000 | 5,000 |
| Greater than 5,000 V | 5,000 V | 5,000 | 25,000 |

Ester-filled units often read lower than mineral-oil units; compare them with factory or earlier results (Table 100.5 note 4). Correct temperature with Table 100.14.

**Example.** A 13.8 kV liquid-filled winding, no factory number on file: 5,000 V dc test, 5,000 MΩ fallback.

**Source.** ATS-2025 Table 100.5.

## Apparatus and cable IR minima {#qr2-ir-1001}

*Level: II*

**Memory.** Table 100.1 is the fallback for electrical apparatus and systems other than rotating machines, at 20 °C. It is not the transformer table and not the motor table.

| Nominal equipment rating | Test voltage (dc) | Minimum (MΩ) at 20 °C |
| --- | --- | --- |
| 250 V | 500 V | 25 |
| 600 V | 1,000 V | 100 |
| 1,000 V | 1,000 V | 100 |
| 2,500 V | 1,000 V | 500 |
| 5,000 V | 2,500 V | 1,500 |
| 8,000 V | 2,500 V | 2,500 |
| 15,000 V | 2,500 V | 5,000 |
| 25,000 V | 5,000 V | 10,000 |
| 34,500 V | 5,000 V | 100,000 |
| 46,000 V and above | 5,000 V | 100,000 |

Do not energize a cable, or keep it in service, on these megohm floors alone. Length, geometry, and the manufacturer's ohms-per-length matter (Table 100.1 note 6).

**Example.** A 600 V switchgear bus with no manufacturer number: 1,000 V dc, 100 MΩ at 20 °C.

**Source.** ATS-2025 Table 100.1.

## Motor IR minima {#qr2-ir-motor}

*Level: II*

**Memory.** Motors use Table 100.11, one minute, corrected to 40 °C, not Table 100.1. After 1970, form-wound AC windings have a 100 MΩ floor. Random-wound and form-wound below 1 kV, on a winding rated under 1,000 V, have a 5 MΩ floor. Older windings, field windings, and others not in those columns use \(\mathrm{kV} + 1\), where kV is the rated terminal-to-terminal voltage.

Test-voltage bands in that table, by winding rating: under 1,000 V at 500 V dc; 1,000–2,500 V at 500–1,000 V dc; 2,501–5,000 V at 1,000–2,500 V dc; 5,001–12,000 V at 2,500–5,000 V dc; above 12,000 V at 5,000–10,000 V dc.

**Example.** A 4,160 V form-wound AC stator built in 1998: use the after-1970 column, 100 MΩ at 40 °C, with a test voltage in the 1,000–2,500 V dc band. A 480 V random-wound motor: 500 V dc, 5 MΩ at 40 °C.

**Source.** ATS-2025 Table 100.11.

## The 50-percent-of-the-lowest DLRO screen {#qr2-dlro}

*Level: II*

**Memory.** After a low-resistance (DLRO) check of similar bolted connections, investigate any reading that differs from the others by more than half of the lowest reading.

If the lowest of the set is 10 µΩ, half of that is 5 µΩ, so look at anything above 15 µΩ or below 5 µΩ. "Fifty percent above the lowest" only catches the high side. Manufacturer range, when published, still comes first.

**Example.** Three similar lugs read 12, 13, and 20 µΩ. Lowest is 12; 50% of 12 is 6; 20 is 8 above 12, so 20 µΩ is investigated.

**Source.** Recurring ATS-2025 Test Values – Electrical wording, for example 7.2.2.D.1 and 7.13.D.1.

## Fuse resistance, 15 percent apart {#qr2-fuse}

*Level: II*

**Memory.** Fuse resistances that differ from each other by more than 15 percent get investigated.

Compare identical fuses to each other, not to a guessed number.

**Example.** Three identical fuses read 8.0, 8.2, and 9.5 mΩ. 9.5 is 19% above 8.0, so that one is investigated.

**Source.** Recurring ATS-2025 Test Values wording in the switch and motor-control sections, for example 7.5.1.1.

## Torque: manufacturer first, then Table 100.12 by material {#qr2-torque}

*Level: II*

**Memory.** Do not guess a torque. Use the manufacturer's value. If there is none, Table 100.12 is four subtables by fastener material, in pound-feet, national coarse thread: 100.12.1 heat-treated steel (by SAE grade), 100.12.2 silicon bronze (lubricated vs not), 100.12.3 aluminum alloy (lubricated), 100.12.4 stainless (uncoated). Metric hardware is not in the table.

**Example.** From 100.12.1, a 3/8 in SAE 5 steel fastener is 20 lb-ft. The same diameter in SAE 2 is 12 lb-ft. Pick the grade that is actually on the bolt.

**Source.** ATS-2025 Table 100.12 (100.12.1 through 100.12.4). Visual-and-mechanical items throughout Section 7 point here when the manufacturer is silent.

## Thermography rise bands {#qr2-thermo}

*Level: II*

**Memory.** Table 100.18 has two different \(\Delta T\) columns. Similar components under similar load are one scale; component versus ambient air is a wider scale. Do not mix them.

Suggested actions, laid out by the two comparison methods:

| Similar components | Versus ambient | Suggested action |
| --- | --- | --- |
| 1 °C to 3 °C | 1 °C to 10 °C | Possible deficiency; investigate |
| 4 °C to 15 °C | 11 °C to 20 °C | Probable deficiency; repair as time permits |
| — | 21 °C to 40 °C | Monitor until it can be corrected |
| Greater than 15 °C | Greater than 40 °C | Major discrepancy; repair immediately |

Load current has a large effect because heating goes as current squared. These are guidelines when there is no equipment-specific temperature rating.

**Example.** Two similar lugs, same load, one is 18 °C hotter than the other: that is the "greater than 15 °C" similar-component band, repair immediately.

**Source.** ATS-2025 Table 100.18.

## Ground resistance, three NETA numbers {#qr2-ground}

*Level: II*

**Memory.** Three different ohm values, three different jobs. Do not quote the NEC 25 Ω rod rule as a NETA passing reading.

- Main electrode to ground, large commercial or industrial: no greater than 5 Ω, unless the owner specifies otherwise.
- Main electrode to ground, generating or transmission station: 1 Ω or less, unless the owner specifies otherwise.
- Point-to-point from the main grounding system to major frames, the system neutral, and derived neutrals: investigate anything above 0.5 Ω.

The electrode test itself is a fall-of-potential or an IEEE 81 alternative (7.13.B.2).

**Example.** A plant electrode measures 4.2 Ω: under the 5 Ω commercial/industrial fallback. A 0.7 Ω reading from the main grid to a switchgear frame is above 0.5 Ω and is investigated, even if the electrode itself passed.

**Source.** ATS-2025 7.13.D.2 (ATS points at IEEE 142) and 7.13.D.3. Method: 7.13.B.2 and IEEE 81.

## Breaker primary injection, two tables {#qr2-injection}

*Level: II*

**Memory.** Inverse-time at 300% of rated continuous current is Table 100.7 (maximum trip time, by frame and by ≤250 V vs 251–600 V). Instantaneous field tolerances are Table 100.8: electronic trip \(\pm 30\%\) of the setting, adjustable \(\pm 40\%\) of the setting, nonadjustable \(\pm 25\%\) beyond the manufacturer's published trip band. Manufacturer data still wins.

Times in 100.7 get longer as the frame gets larger, and the 251–600 V column is longer than the ≤250 V column.

**Example.** A 100 A molded-case breaker on a 480 V panel is in the 51–100 A, 251–600 V cell of Table 100.7: it has to trip within 160 s at 300% of rated continuous current (300 A). An electronic instantaneous set at 800 A is checked to \(800\ \mathrm{A} \pm 30\%\), which is 560 A to 1,040 A, if the manufacturer has not given a tighter band.

**Source.** ATS-2025 Tables 100.7 and 100.8 (both adapted from NEMA AB 4-2017).

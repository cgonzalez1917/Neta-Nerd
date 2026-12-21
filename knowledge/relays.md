# Device numbers {#numbers}

*Level: II*

Full list: [ANSI device numbers](#/study/device-numbers.md/device-numbers), a separate reference page with every common number, suffix and combo.

IEEE device numbers are the short language of a one-line. Learn these until they are boring:

- 21 distance
- 25 synchronism check
- 27 undervoltage
- 32 directional power
- 40 loss of field
- 46 negative-sequence / current unbalance
- 47 phase-sequence voltage
- 49 thermal
- 50 instantaneous overcurrent
- 51 time overcurrent
- 52 circuit breaker
- 59 overvoltage
- 63 sudden pressure
- 64 ground detector
- 67 directional overcurrent
- 79 reclosing
- 81 frequency
- 86 lockout
- 87 differential

50 is no intentional time delay. 51 is the inverse-time element. 87 compares currents into and out of a zone. 86 is a lockout that stays tripped until a person resets it. 52 is the breaker, not the relay.

Generator applications of 32, 40, 24, 64, and 67, including loss-of-field and motoring practice, are in [generator protection](#/study/relays.md/generator).

## Level II {#relays-level-ii}

*Level: II*

## What ATS tells you to test {#testing}

*Level: II*

Electromechanical and solid-state relays are ATS 7.9.1. Microprocessor relays are 7.9.2. Read the section that matches the relay. Do not hipot a numeric relay because the electromechanical section told you to megger a case.

7.9.1 electrical tests are element by element. Examples you can be asked to list, not to invent:

- 50: determine pickup.
- 51: minimum pickup, and time delay at two points on the curve.
- 67: directional-unit pickup at maximum torque angle, the closing zone, the torque angle, the overcurrent unit.
- 87: operating-unit pickup, each restraint unit, slope, harmonic restraint, instantaneous pickup, and the restraint characteristic.

The section tells you to determine harmonic restraint. It does not, in that paragraph, name the second harmonic. In transformer differential practice the second harmonic is the inrush restraint and the fifth is associated with overexcitation. Confirm both in the relay manual before you argue with a setting.

Functional tests in 7.9.1: each contact has to do its job in the scheme, including breaker trip, close inhibit, 86 lockout, and alarms. A relay that picks up in a test set and never moves the trip wire has not been commissioned.

Microprocessor relays do not drift the way a dirty induction disk does. You still prove inputs, outputs, the trip path, and that the as-left file is the file the study asked for. Download events before you wipe them.

Settings that do not match the coordination study get written down as found. As-left is the engineered file unless the owner directs otherwise. You do not invent a time dial to make a test pretty.

Walking the internal scheme logic is in [walking relay logic](#/study/relays.md/testing-logic). Reduced-frequency protection on a machine start is in [reduced-frequency protection](#/study/relays.md/testing-reduced-frequency).

## Schemes {#schemes}

*Level: II*

See the Level III page for the 51–86–52 order, `a` versus `b` contacts, and key interlocks. Short version: the 51 (or 50) decides, the 86 remembers, the 52 opens. An 86 `b` contact in the close circuit is closed only while the lockout is reset.

Which fault current to take from a study, including the saturated subtransient reactance \(X''_{d}\) for an initial generator-bus current, is in [applying study data](#/study/apparatus.md/studies-apply).

Saturation of a CT is not instantaneous. Some high-speed instantaneous overcurrent elements can still operate in the time-to-saturation window. See [relaying CT application](#/study/instrument-transformers.md/ct-application).


## CT secondaries

*Level: II*

Never open a current-transformer secondary while the primary can carry current. The secondary will try to keep ampere-turns flowing and the voltage can become dangerous. Short the secondary or keep it on its burden. ATS 7.10.1 also wants exactly one ground on the CT secondary circuit, at the place the drawings specify.

## Common mistakes

*Level: II*

- Swapping 50 and 51 on a one-line.
- Reporting a numeric relay “in cal” because the software element picked up, with the breaker trip contact lifted.
- Leaving a shipping screw in an electromechanical disk.
- Meggering through a shorting bar that was left open, or the reverse, and calling the result a ratio.

## Reading the drawing set {#drawings}

*Level: II*

Different drawings answer different questions. Grab the right one.

- **One-line (single-line).** Single lines and symbols show the course of the power system and its devices. Physical layout is ignored (IEEE 315 A4.1.1). Use it for switching, isolation points, sources, CT and VT locations, and protection zones.
- **Three-line.** All three phases drawn out. Use it when phasing, CT polarity, or delta connections matter.
- **Schematic (elementary).** Shows how a circuit works without regard to where parts physically sit (IEEE 315 A4.1.2). Use it to trace control logic: the 52a contact, the 86 seal-in, the trip coil. Devices are drawn de-energized. A device with no de-energized position, such as a control switch or a breaker-housing TOC, is drawn normally open with a note on when it closes (IEEE C37.2-2022 4.5.3).
- **Wiring (connection).** Locates devices, terminals, and wires in an assembly. Use it to find which terminal a lead lands on.
- **Control sequence (truth table).** A chart of which contacts are made in each position of a switch (C37.2 4.5.2).
- **As-built.** The drawing corrected to match what was installed. ECS-2024 5.4 wants all drawing packages as-built, a full set left on site, and a duplicate to the owner. Its pre-energization lists have test data, as-built drawings, and relay as-left files submitted before energizing.

Almost every ATS section starts with "compare equipment nameplate data with drawings." Settings and test values come from the drawings and studies, so a mismatch caught there saves everything after it.

## Print reading with drawings {#schematic-reading-l2}

*Level: II*

The drawings below are original practice drawings. Contacts are drawn in their normal state: breaker open, relays de-energized, lockout reset.

### Feeder one-line

![Feeder one-line: 13.8 kV bus, feeder breaker 52, three CTs to a feeder relay with 50/51 and 50N/51N, a VT feeding 27 and 59, and dashed trip lines from the relay to lockout 86 and from 86 to the breaker](knowledge/img/schematics/feeder-oneline.svg "Follow the dashed trip lines: the feeder relay trips lockout 86, and 86 trips breaker 52. The CTs feed the current elements; the VT feeds the voltage elements 27 and 59.")

Read a one-line from source to load. The dashed lines are trip signals, not power wiring. Here the relay does not trip the breaker directly: it operates the 86 lockout, and the lockout trips the breaker.

### Transformer differential three-line

![Three-line of a delta-wye transformer between breakers 52-1 and 52-2, with HV CTs connected in wye and LV CTs connected in delta feeding 87T, and 86T tripping both breakers](knowledge/img/schematics/xfmr-diff-three-line.svg "HV CTs (delta side of the transformer) are wired in wye; LV CTs (wye side) are wired in delta. 87T operates 86T, and 86T trips both breakers.")

A delta-wye transformer shifts current by 30 degrees from one side to the other. Wiring the CTs in wye on the delta side and in delta on the wye side matches that shift, so through current lines up at the 87T. The delta CT connection also keeps zero-sequence current from an outside ground fault from looking like a differential. Because a transformer fault is fed from both sides, the lockout trips both breakers and blocks closing until it is reset. (IEEE C37.91-2021)

### DC breaker trip circuit

![DC trip circuit: trip fuse, parallel trip contacts CS-T, 50/51 and 86, a 52a contact in series with trip coil 52TC, a red light with resistor across the trip contacts, and a green light through 52b](knowledge/img/schematics/dc-trip-circuit.svg "Any one of CS-T, 50/51 or 86 can energize the trip coil through 52a. When the breaker opens, 52a opens and cuts off the trip coil. With the breaker closed, the red light current flows through 52a and the trip coil.")

- The trip contacts are in parallel, so any one of them trips the breaker.
- **52a in series with the trip coil:** 52a is closed only while the breaker is closed. When the breaker opens, 52a opens and drops out the trip coil, so the coil isn't left energized and the relay contact doesn't have to break trip-coil current.
- **Red light:** wired around the trip contacts and through 52a and the trip coil. With the breaker closed, a lit red light shows dc is available to the trip coil and the trip path is continuous.
- **Green light:** wired through 52b, so it is lit when the breaker is open. (Blackburn, Protective Relaying, 4th ed., 14.22, Figure 14.10)

### DC close and anti-pump circuit

![DC close circuit: close fuse, CS-C, 86b, spring-charged limit switch LS, then 52b and a normally closed 52Y contact to close coil 52CC; a branch through 52a, with a 52Y seal-in contact in parallel, feeds the 52Y anti-pump relay](knowledge/img/schematics/dc-close-antipump.svg "The close path needs CS-C, 86b (lockout reset), LS (springs charged), 52b (breaker open) and the normally closed 52Y contact. Once the breaker closes with CLOSE held, 52Y picks up through 52a, seals in, and opens its contact in the close path.")

- **86b:** opens when the lockout trips, so the breaker can't be closed until the lockout is reset.
- **LS:** closed only when the closing spring is charged.
- **52b:** closed only while the breaker is open.
- **Anti-pump (52Y):** if the breaker closes and then trips while CLOSE is still held, 52Y is still sealed in, and its open contact in the close path stops another close. Releasing CLOSE drops out 52Y. (IEEE C37.13-2015, anti-pump device)

### Motor starter control circuit

![Motor starter control circuit: control fuse, STOP pushbutton, START pushbutton with an M seal-in contact in parallel, OL overload contact, a 27 contact, and starter coil M](knowledge/img/schematics/motor-starter-control.svg "STOP, OL and 27 are in series with coil M. The M seal-in contact is in parallel with START and keeps the coil energized after START is released.")

The starter coil M picks up only when every series contact is closed: STOP not pressed, OL not tripped, and the 27 undervoltage relay reset, with its contact closed under normal voltage. The M seal-in contact closes with the starter and holds the coil in after START is released. Pressing STOP, or an overload trip, opens the series path and drops the coil.

## Logic for relay and control work {#logic}

*Level: II*

Sources: IEEE C37.2-2022 4.2.1 and 4.5.1; SEL-751 instruction manual Section 4 (SELOGIC operators and latch bits).

- **Contacts are gates.** Contacts in series make an AND. Contacts in parallel make an OR. A b contact is a NOT of its device.
- **Drawn at rest.** Diagrams show b contacts closed and a contacts open, with the device non-operated. aa is an early a, bb is an early b, and LC is the breaker's latch-check switch.
- **Seal-in.** SV05 := (SV05 OR IN101) AND (IN103 OR RB02). The output feeds its own OR, like a relay contact across a start button, and holds until the AND term goes false.
- **Precedence in SELOGIC,** high to low: parentheses, NOT, R_TRIG and F_TRIG, math, comparisons, AND, OR. So A OR B AND C means A OR (B AND C). Use parentheses rather than relying on memory.
- **NOT of a group.** NOT(RB01 OR SV02) is a NOR: it is 1 only when both inputs are 0.
- **Edges.** R_TRIG and F_TRIG pulse for one processing interval. They're used for event triggers and counters.
- **Latches.** SET makes the latch bit 1, and RST makes it 0. If both are true, reset wins. The state is kept through a power loss, but an output contact driven by it drops until the relay restarts.
- **Math with NOT.** MV01 := 12 * IN101 + (MV01 + 1) * NOT IN101 is an if/else: 12 when the input is on, otherwise count up.

Walking the installed scheme, not only the element, is in [walking relay logic](#/study/relays.md/testing-logic).

## Device numbers on the job {#numbers-field}

*Level: II*

Full list: [ANSI device numbers](#/study/device-numbers.md/common).

Source: IEEE C37.2-2022, 3.1 and 3.7.

Know the common ones by what they do in a real event:

- **50** trips with no intentional delay above its setting: heavy close-in faults.
- **51** waits on an inverse-time curve: rides through starts and short overloads, trips faster as current rises.
- **50/51** is one device doing both jobs. Above the 50 setting, the 50 operates first.
- **52** is the ac breaker. It is the device that actually interrupts the circuit.
- **86** trips and holds the equipment out until a person resets it, locally or remotely. Its b contact blocks closing.
- **87** compares current in and out of a zone and operates for faults inside it.
- **27 / 59** under- and overvoltage. **81** frequency or its rate of change, used for load shedding.
- **25** permits a close only when the two sides match in magnitude, angle and frequency.
- **32** power flowing the wrong way, such as a generator motoring after losing its prime mover.
- **46** unbalanced or negative-sequence current, such as a lost phase. **47** voltage phase sequence or balance.
- **49** winding temperature of a machine or transformer. **26** is the other thermal device, for oil, ambient or apparatus other than the winding.
- **79** recloses automatically and locks out after the last try.

## Ground suffixes and a/b contacts {#suffixes}

*Level: II*

Full list: [suffixes and a/b contacts](#/study/device-numbers.md/suffixes) and [combinations](#/study/device-numbers.md/combos).

Source: IEEE C37.2-2022, 3.5.3, footnotes 10 and 12; the device 64 note; and 4.1.

- **N** means the element works on the sum of the three phase currents (or voltages). That sum is zero when the phases are balanced and shows the ground current when one phase faults to ground. 50N and 51N are the usual ground elements on a feeder relay.
- **G** means a CT is placed in the ground lead itself, such as a transformer's neutral-to-ground connection, so the element sees the current returning through ground: 51G.
- Ground elements can be set well below phase pickup, because load current mostly cancels in the residual.
- **a contact:** open when the device is in its reference position (a breaker open), closed when it operates. **b contact:** the opposite.
- A 52a in series with the trip coil lets the coil pick up only while the breaker is closed, and opens the coil circuit when it trips. The close circuit normally uses a 52b.

## Directional overcurrent (67) basics {#directional}

*Level: II*

Full list: [ANSI device numbers](#/study/device-numbers.md/common).

Sources: IEEE C37.2-2022, 3.1.67; Blackburn, Protective Relaying, 4th ed., Chapter 3 and 3.10.

- A 67 operates for overcurrent flowing in one chosen direction.
- Current alone has no direction. Line current can flip about 180° depending on which side of the CTs the fault is, while system voltage holds its phase fairly well. So the relay compares current with a reference, the **polarizing quantity**, usually a voltage. Ground directional elements may use a voltage, a current, or both.
- Use it where fault current can come from either side: parallel feeders, looped lines, bus ties, and generator connections. On a plain radial feeder it adds nothing.
- Polarity of the CT and VT wiring decides whether forward really is forward. Prove it in service.

## Differential (87) basics {#differential-basics}

*Level: II*

Full list: [ANSI device numbers](#/study/device-numbers.md/combos).

Sources: IEEE C37.2-2022, 3.1.87; Blackburn, Protective Relaying, 4th ed., 6.2.

- An 87 compares the currents entering and leaving its zone. The zone ends at the CTs.
- For load and for faults outside the zone, current in essentially equals current out. The difference is small but not zero, because of CT differences and losses.
- A fault inside the zone makes a large difference, and the relay operates.
- Restraint and slope keep it secure for heavy through faults. Testing is in [what ATS tells you to test](#/study/relays.md/testing).

## Level III {#relays-level-iii}

*Level: III*

## Walking relay logic {#testing-logic}

*Level: III*

ATS 7.9.2 also wants the internal scheme logic walked against the owner's narrative or logic diagram, and the settings and the logic to match the latest engineered files (7.9.2.B.5.3, A.8, and C.3). Pickup and timing in isolation do not prove the scheme.

Proving the scheme, not only the element, is a logic check. A trip programmed as 50 AND 67, with an 86 contact in series, needs every term true, including that 86 contact in the trip path. If the elements assert in the test set and the breaker stays closed because a wiring error held the 86 contact open, the installation is not accepted. Walk the internal logic against the owner's narrative or diagram before you sign the relay off (ATS-2025 7.9.2).

## Distance zones {#zones}

*Level: III*

Full list: [less common and line relays](#/study/device-numbers.md/line).

ATS 7.9.1 tests a 21 as a distance relay: reach, angle, and timing. IEEE C37.113-2015 is the line-relaying guide that uses those device numbers (clause 3.2 points at IEEE C37.2).

Clause 4.4: the boundary of a zone is where the current transformers are. Overlap is deliberate so a fault at a boundary is in some zone. Clause 4.6: zone 2 is the time-delayed backup that covers from the end of zone 1 to the far end of the line, and it also backs up a failed zone 1. A second independent scheme (often called main 1 and main 2) is local redundancy. Remote backup is a relay at another station.

Clause 5.5.2: an instantaneous, non-piloted zone 1 is set so it does not overreach the remote terminal. Reach is measured from the voltage transformers. Direction comes from the current transformers. Line-side instrument transformers are the straightforward place to measure the line. Direct underreaching transfer trip uses elements set short of the remote bus. Permissive overreaching transfer trip uses an overreaching element and a permissive signal from the far end.

## IEC 61850 basics {#iec61850}

*Level: III*

Sources for this section: Adamiak, Baigent, and Mackiewicz, IEC 61850 user overview; the SEL-751 instruction manual (Appendix G); IEEE C37.2-2022 Annexes B and D; and the EEI Handbook 11th ed. Ch. 10.

- **Model.** An IED is split into logical devices, which hold logical nodes, which hold data. Logical-node names follow function. IEC 61850-7-4 groups them by a standard first letter: A automatic control, C supervisory control, G generic, I interfacing and archiving, L system, M metering and measurement, P protection, R protection-related, S sensors, T instrument transformers, X switchgear, Y power transformers, and Z other equipment. XCBR is a circuit breaker. MMXU is a three-phase measurement unit; MMXU1 and MMXU2 are typical instance suffixes when one device measures more than one feeder. C37.2 Table D.1 maps 50 to PIOC, 51 to PTOC, 52 to XCBR, 87 to PDIF, 27 to PTUV, 59 to PTOV, and 79 to RREC.
- **MMS (IEC 61850-8-1).** Client/server. SCADA and engineering tools use it to browse data, receive reports, and move settings and event files. The abstract models are mapped to the Manufacturing Message Specification (MMS, ISO 9506) because it is a public ISO protocol with a proven record that can carry the named objects and rich services of the model. Mapping the same model onto a protocol that only offers simple read and write of register numbers would be clumsy. Logical devices map to MMS domains. MMS traffic can run over TCP/IP or ISO transport.
- **GOOSE and sampled values on the stack.** GOOSE and sampled values are placed directly in the Ethernet frame, skipping the middle layers. That is a change from the older UCA-style GSSE event, which ran over connectionless ISO services. GOOSE is still the fast peer-to-peer multicast for status, controls, trips, and interlocks. After a change, the message repeats at the minimum time, again at the minimum time, then at twice the minimum, then at the maximum interval until the next change. With the SEL default of 8 ms that is 0, 8, 16, and 32 ms. Subscribers filter by control-block reference and multicast address.
- **Testing flags.** An SEL-751 rejects incoming GOOSE data when the message is flagged Test or Needs Commissioning, the configuration revision changes, or it can't be decoded. Check those flags first when a subscribed trip doesn't act.
- **SCL files (Part 6).** All four use the same XML methods and format, but they are not interchangeable. SSD is the system specification. ICD is what one IED is capable of. SCD is the configured substation automation system as a whole. CID is one IED as configured, ready to be loaded.
- **Process bus and sampled values.** A merging unit at the process layer collects currents, voltages, and status, samples them at an agreed, synchronized rate, and publishes sampled measured values so an IED can align data from more than one unit. IEC 61850-9-1 is a unidirectional point-to-point link with a fixed dataset. 9-2 is a configurable dataset, described in SCL, that can be multicast from one publisher to many subscribers, and is the more general process-bus form. As of the Adamiak overview's implementation agreement, a common base rate was 80 samples in each power-system cycle for ordinary protection and monitoring, and 256 samples in each cycle for high-frequency work such as power quality or high-resolution oscillography. Later editions of 9-2 may publish other rates; read the edition in force on the job. The EEI handbook also describes optical current sensors with a 9-2 output at 80 samples per cycle.
- **Legacy gateways.** A single physical device may contain more than one logical device, so a concentrator, or a gateway that fronts several devices, can present each legacy IED (for example a DNP or Modbus unit) as its own logical device without leaving the model.
- **The network is the wiring.** C37.2 calls managed Ethernet switches the auxiliary relays of a GOOSE scheme, device 16 with suffix ES. Their settings decide whether a trip arrives, so record and back them up like relay settings. ATS 7.23 covers firmware, settings, time sync, and failover.

## Directional elements in practice {#directional-l3}

*Level: III*

Source: Blackburn, Protective Relaying, 4th ed., 3.10 and 5.14.

- Directional control lets an overcurrent element on a loop ignore faults behind it. That cuts coordination cases and allows lower or faster settings.
- It costs complexity and some dependability, so it is used only where it actually buys a better setting.
- Microprocessor relays need a minimum polarizing voltage or current before they trust a direction. A blown VT fuse removes the reference, and the relay's loss-of-potential logic decides what happens. Read the manual.
- A swapped CT or VT lead can make forward and reverse trade places. Finish with an in-service direction check.

## Boolean logic precedence and automation I/O tests {#boolean-logic-l3}

*Level: III*

In microprocessor relay equations (such as SEL SELogic, Table 4.72), operator precedence runs from parentheses (highest), to NOT and edge triggers (`R_TRIG`, `F_TRIG`), to AND, to OR (lowest). Evaluating `A OR B AND NOT C` without parentheses computes `NOT C` first, then `B AND (NOT C)`, and finally ORs that result with `A`.

Under ANSI/NETA ATS-2025 7.23 (Automation Systems and Communications), verifying digital outputs on a PLC or substation automation controller means actually operating the controlled device—not just watching front-panel LEDs—and verifying all internal logic functions including tagging, lockouts, and local/remote control.

## Level IV {#relays-level-iv}

*Level: IV*

## Generator protection {#generator}

*Level: IV*

Full list: [generator and system-swing relays](#/study/device-numbers.md/generator).

Sources: Blackburn and Domin, Protective Relaying, 4th ed., Chapters 8.9 through 8.12; IEEE C37.2-2022, 3.1.32 and 3.1.40. These are application notes, not a substitute for the machine's setting study or IEEE C37.102.

- **Loss of field (40).** Normal generation sits slightly lagging, in the first quadrant of the P-Q plane. When the field breaker opens, or excitation is lost, operation moves into the fourth quadrant and the system has to supply the missing vars (8.11.1). If the system can feed those vars without a steep voltage decline, the unit may keep running as an induction generator; otherwise it can fall out of step. The change is not instantaneous, so an early alarm may let an operator restore the field.

  Complete-loss setting (mode 1): a smaller circle in the fourth quadrant, diameter on the order of the synchronous reactance \(X_{d}\), with the top of the circle 50% to 75% of the transient reactance \(X'_{d}\) below the origin. A trip in about 0.2 to 0.3 s is typical when the unit is to be shut down.

  Partial-plus-complete setting (mode 2): a wider circle, preferably inside the minimum-excitation limiter and outside the capability and steady-state stability curves. A directional unit is required so nearby faults and stable swings do not operate it; the 40 then operates below the directional line and inside the circle. Where used, an undervoltage element that drops out in the 87% to 80% band of rated voltage supervises the scheme. If voltage stays healthy, alarm and a delayed trip, typically 10 s to 1 min, give the operator time to restore field. If voltage falls below that dropout, trip in about 0.2 to 0.3 s. Large, important units often run both the small and the wide 40 settings.

- **Motoring (32).** If the prime mover is removed while the generator stays online with the field excited, the system motors the unit at synchronous speed. That overheats steam turbines and can cavitate hydro runners. Typical reverse-power values to keep the machine spinning with no prime-mover input: condensing steam about 1% to 3% of nameplate kW, noncondensing steam 3% or more, hydro 0.2% to 2% or more, diesel about 25%, and gas turbine 50% or more (8.12.1). A backup 32 is recommended even though the machine control has its own detection. Microprocessor relays can be as sensitive as 1 mA, with an operating time of about 2 s. IEEE C37.2 uses this reverse-power, loss-of-prime-mover case as the example for device 32. Device 40 is the field over/under-excitation relay, not the motoring function.

- **Volts per hertz (24).** Machines and transformers already run close to the saturation knee, so a modest overvoltage produces large exciting current. A dangerous window is while the unit is off the system and speed is changing, because voltage tracks frequency and flux. Pickup should stay constant on a V/Hz basis; a plain 59 does not do that during start or shutdown (8.12.2). A typical two-level supplement to the machine controls is about 110% of rated to alarm and then trip in about 1 min, and about 120% of rated to trip in about 6 s, preferably from a separate VT so a blown metering-VT fuse cannot operate the 24.

- **Inadvertent energization.** Closing the generator breaker into a live bus while the machine is on the turning gear, while it is coasting, at standstill, or after a bad synchronize can find ordinary stator protection impaired or unavailable at low frequency (8.12.3 and 8.10). Because the unit breaker itself may be the problem, adjacent breakers need to be opened at once by local breaker-failure or remote trip. Blackburn describes a 67 directional inverse-time overcurrent element in each phase, looking into the generator, typically picked up at about 0.5 pu and operating in about 0.25 s at 2.0 pu. That application can also stand in for motoring protection and is faster on these events.

- **Field ground (64).** On brushed units a voltage-divider 64 can be added if the exciter equipment does not already provide one. Brushless machines typically drop pilot brushes now and then to measure field insulation, and watch the exciter field continuously (8.9). These checks usually alarm so the operator can decide what to do, but they may be wired to trip when the owner prefers that.

## Generator setting math {#gen-math}

*Level: IV*

Sources: IEEE C37.102-2023, 4.3.3.2.2, 4.5.2.4, 4.5.3, 4.5.5, 4.5.6.3, 4.6.2.3, and 5.4; ANSI/NETA ETT-2026, 8.4.3.E and 8.4.3.J. The machine data below are a worked example, not settings for a real unit.

**Example machine.** 120 MVA, 13.8 kV, \(X_{d} = 1.80\ \mathrm{pu}\), \(X'_{d} = 0.25\ \mathrm{pu}\). CTs 6000:5 (ratio 1200). VTs 14,400:120 (ratio 120).

**Ohms on the relay side.**

1. Base impedance: \(Z_{b} = \frac{\mathrm{kV}^{2}}{\mathrm{MVA}} = \frac{13.8^{2}}{120} \approx 1.587\ \mathrm{ohms}\) primary.
2. Relay ohms = primary \(\frac{\mathrm{ohms} \times \mathrm{CTR}}{\mathrm{VTR}} = \frac{1.587 \times 1200}{120} \approx 15.87\ \mathrm{ohms}\) for 1.0 pu.
3. So \(X_{d}\) is about \(1.80 \times 15.87 \approx 28.6\ \mathrm{ohms}\) and \(X'_{d}/2\) is about \(0.125 \times 15.87 \approx 1.98\ \mathrm{ohms}\).

A frequent slip is inverting the ratio (\(\frac{\mathrm{VTR}}{\mathrm{CTR}}\)), which shrinks every value by a factor of 100.

**Loss of field (40), two-zone mho, offset \(X'_{d}/2\).**

- Zone 1: diameter 1.0 pu (about 15.9 ohms), offset about 1.98 ohms, short delay.
- Zone 2: diameter \(X_{d}\) (about 28.6 ohms), same offset, delay near half a second.
- The far edge of the zone 2 circle sits at offset plus diameter: \(1.98 + 28.6 \approx 30.5\ \mathrm{ohms}\).

**Second scheme with a directional unit.** With a 0.20 pu system reactance \(X_{s}\) (3.17 ohms on the relay base), the outer reach is \(1.1 \times X_{d} + X_{s} = 31.4 + 3.17 \approx 34.6\ \mathrm{ohms}\) and its offset is \(X_{s}\).

**Reverse power (32).** A 1.0 MW reverse-power setting on this machine is \(\frac{1{,}000{,}000}{1200 \times 120} \approx 6.94\ \mathrm{W}\) three-phase secondary. Divide per phase only if the relay asks for it. For a 2 MW diesel on 150:5 and 4200:120, 10% is 200 kW, which is \(\frac{200{,}000}{30 \times 35} \approx 190\ \mathrm{W}\) secondary, with a delay of about 6 to 10 s.

**Volts per hertz (24).** Per-unit V/Hz is per-unit voltage divided by per-unit frequency.

- Rated voltage at 54 Hz: \(\frac{1.0}{0.90} \approx 1.11\ \mathrm{pu}\).
- 14.49 kV at 58 Hz: \(\frac{1.05}{0.967} \approx 1.086\ \mathrm{pu}\).
- On the relay side, the VT base for 13.8 kV is \(\frac{13{,}800}{120} = 115\ \mathrm{V}\), not 120 V. A 126 V reading at 57 Hz is \(\frac{\frac{126}{115}}{0.95} \approx 1.15\ \mathrm{pu}\).

**Inadvertent energization.** Rated current is \(\frac{120{,}000}{1.732 \times 13.8} \approx 5020\ \mathrm{A}\). If the weakest close-in event drives 1.2 pu, a pickup at half of that is about 3012 A primary, or about 2.5 A secondary. Backfeed from an auxiliary transformer can be only about 0.1 pu, roughly 0.42 A secondary here, which is why a separate low setting or other logic is used for that case.

**Negative sequence (46).** The heating limit is \(I_{2}^{2} \times t = K\). With \(K = 10\) and \(I_{2} = 0.5\ \mathrm{pu}\), \(t = \frac{10}{0.25} = 40\ \mathrm{s}\). For a 400 MVA directly cooled rotor the continuous I2 limit is \(8 - \frac{400 - 350}{300} \approx 7.83\%\).

**Voltage-restrained overcurrent (51V).** If the restrained element runs down to 25% of its pickup at zero volts, a 6.0 A setting becomes 1.5 A during a close-in fault.

**Stator ground (59G).** A terminal ground fault puts full line-to-neutral voltage, \(\frac{13{,}800}{1.732} \approx 7967\ \mathrm{V}\), on the grounding transformer. Through 14,400:240 (60:1) the relay sees about 133 V. A 5 V pickup reaches to \(\frac{5}{133} \approx 3.8\%\) of the winding from the neutral, covering roughly 96%.

## Reduced-frequency protection {#testing-reduced-frequency}

*Level: IV*

When a machine is brought up through reduced frequency, review whether the whole protection package still works once frequency is up to about one-quarter to one-half of rated, and above (Blackburn and Domin, Protective Relaying, 4th ed., 8.10). Some steam units spend hours in that band. If a relay or an instrument transformer cannot perform there, add temporary supplemental protection until the unit is at rated speed and voltage.

## Inverse-time curve math {#curve-math}

*Level: IV*

Sources: IEEE C37.112-2018, 3.2 Equations (1) to (3), 3.3, 3.4, Table 1, and Annex A.2 and A.3; IEC 60255-151:2009, 3.10 and 4.4.1.3; ANSI/NETA ETT-2026, 8.4.2.B and 8.4.2.H.4. Work every number yourself; a test set or relay manual may use a different time-dial convention.

**The operate equation.** For a constant current, the IEEE family of curves gives

\(t = \frac{A}{M^{p} - 1} + B\)

where M is the multiple of pickup (current seen by the relay divided by its pickup, both on the same side of the CT). The constants for the three standard IEEE shapes are:

- Moderately inverse (MI): \(A = 0.0515\), \(B = 0.1140\), \(p = 0.02\), reset constant \(t_{r} = 4.85\).
- Very inverse (VI): \(A = 19.61\), \(B = 0.491\), \(p = 2\), \(t_{r} = 21.6\).
- Extremely inverse (EI): \(A = 28.2\), \(B = 0.1217\), \(p = 2\), \(t_{r} = 29.1\).

**The time dial.** C37.112 does not fix a time-dial scale. In this bank, a "time-dial factor" multiplies A, B, and \(t_{r}\) together, so a factor of 0.5 halves the whole curve. Scale both terms, not just A.

**Worked example, VI at \(M = 5\), factor 1.0.**

1. \(M^{2} - 1 = 25 - 1 = 24\).
2. \(\frac{A}{24} = \frac{19.61}{24} \approx 0.817\ \mathrm{s}\).
3. Add B: \(0.817 + 0.491 \approx 1.31\ \mathrm{s}\).

**Worked example, MI at \(M = 10\).** The exponent is 0.02, not 2. \(10^{0.02} \approx 1.0471\), so the bottom is about 0.0471 and \(\frac{0.0515}{0.0471} \approx 1.093\ \mathrm{s}\). Add B and t is about 1.21 s. If you key p as 2 you get roughly 0.11 s, which is far too fast.

**Getting M from a fault study.** Convert the pickup to primary amps first. A 5.0 A pickup on 600:5 CTs (ratio 120) is 600 A primary, so a 4800 A fault is \(M = 8\). Then VI gives \(\frac{19.61}{63} + 0.491 \approx 0.80\ \mathrm{s}\).

**Solving for the dial.** If you need 0.60 s from an EI curve at \(M = 6\), find the factor-1.0 time first: \(\frac{28.2}{35} + 0.1217 \approx 0.927\ \mathrm{s}\). Then the factor is \(\frac{0.60}{0.927} \approx 0.65\).

**Reset.** For an electromechanical-style reset, \(t_{\mathrm{reset}} = \frac{t_{r}}{M^{2} - 1}\) with M below 1. This is a negative number; read its size. At \(M = 0\) the reset time equals \(t_{r}\) times the dial factor, for example \(0.5 \times 21.6 = 10.8\ \mathrm{s}\) for VI. If a recloser's dead time is shorter than that, the relay starts the next shot partly wound up.

**Currents that change during a fault.** The standard expresses operation as an integral: the relay trips when the sum of (time spent / operate time at that current) reaches 1. Example: 0.5 s at \(M = 5\) (VI, full time 1.31 s) uses about 0.382 of the travel. The rest, 0.618, at \(M = 10\) (full time about 0.689 s) takes about 0.426 s. Total is close to 0.93 s.

**High multiples.** Because B is a fixed floor, the curve flattens at high M. At \(M = 40\) a VI curve is about 0.503 s, mostly B. Annex A.3 also points out that the electromechanical designs the equations model stop getting faster beyond a few multiples of pickup, sooner for MI than for EI.

**Conformance band.** C37.112 uses a band of 0.85 to 1.15 times the equation time, over 1.5 to 20 times pickup, to say whether a relay's curve has the named shape. It is a shape test, not the acceptance tolerance for your test. At \(M = 5\) on VI the band is about 1.11 to 1.50 s.

**IEC curves.** IEC 60255-151 writes the operate time as \(\mathrm{TMS} \times \left[\frac{k}{(G/G_{S})^{\alpha} - 1} + c\right]\). The constants are in that standard's annex; use the relay's own table. Two points carry over: time scales in direct proportion to TMS (1.20 s at TMS 0.30 becomes 0.40 s at TMS 0.10), and the dependent-time range runs from 2 x GS up to GD, where GD is at least 20 x GS. The relay must start no lower than GS and no higher than 1.3 x GS.

## Feeder coordination math {#coordination}

*Level: IV*

Sources: IEEE C37.230-2020, 5.2, 6.1.1, 6.1.3, 6.2, and 6.2.1; IEEE C37.112-2018, 3.2 and 3.3; IEEE 242-2001, 15.5 with Tables 15-1 and 15-2; ANSI/NETA ETT-2026, 8.4.2.H.4 and 8.4.2.H.6.

**Phase pickup.** C37.230 describes phase time-overcurrent pickups set between 1.25x and 3.00x of the heaviest steady load. For 320 A of load that is 400 A to 960 A primary. On 600:5 CTs, divide by 120 to get about 3.33 A to 8.0 A. Then check that the pickup still sees the smallest fault at the end of the zone.

**Coordinating time interval (CTI).** IEEE 242 gives typical minimum margins between curves.

- Relay to relay, induction disk: 0.30 s when field calibrated, 0.35 s if not. Static relays: 0.20 s calibrated, 0.25 s if not.
- Relay backing up a fuse: start from the fuse total clearing time and add 0.22 s (induction disk) or 0.12 s (static). There is no breaker time in this margin because the fuse is the device that clears. IEEE 242 Table 15-3 assumes relay settings that were field-tested and calibrated.

Example: two VI relays at the same fault. The downstream relay, factor 0.5 at \(M = 15\), is \(0.5 \times \left(\frac{19.61}{224} + 0.491\right) \approx 0.289\ \mathrm{s}\). The upstream relay, factor 0.4 at \(M = 5\), is \(0.4 \times 1.31 \approx 0.523\ \mathrm{s}\). The gap is about 0.23 s, which meets a 0.20 s static margin but not a 0.30 s induction-disk margin.

**Transformer inrush.** Plot inrush as points the fast trip must clear. For a 150 kVA single-phase unit at 7.2 kV, full-load current is \(\frac{150}{7.2} \approx 20.8\ \mathrm{A}\). Using the conservative small-unit factors of 12 at 0.1 s and 25 at 0.01 s gives about 250 A and 521 A. Larger three-phase units use smaller factors.

**Shifting curves across a delta-wye bank.** Put both curves on one voltage base before you compare them.

- Phase faults: shift the high-side curve by the turns ratio. For the closest phase-to-phase case, C37.230 uses 87% of the turns ratio. On 115/13.2 kV that is \(0.87 \times 8.71 \approx 7.58\), so a 200 A high-side pickup plots at about 1516 A on the 13.2 kV base.
- Ground faults on the wye side: the high side sees less current per phase. The shift factor is about the turns ratio times 1.732. On 138/12.5 kV, \(1.732 \times 11.04 \approx 19.1\), so 100 A high side is about 1912 A on the feeder base.

**Fuse saving with a recloser.** The fast curve saves the fuse only where it is below the fuse's minimum-melt curve. If those curves cross at 800 A, a 1500 A fault melts the fuse and trips the fast curve too, so every customer still gets a blink. Partial-range fuse saving stops the fast curve's reach near the crossing so higher faults are left to the fuse.

**Reset and reclosing.** If an upstream induction-disk relay has not fully reset when the recloser closes back in, its next run starts partway along. Over several shots it can catch up with the downstream device. Fixes include matching reset behavior, adding margin, or lengthening the dead time beyond the relay's reset time.

## Latch equations, edge triggers, and redundant SCADA failover {#boolean-logic-l4}

*Level: IV*

A seal-in latch equation such as `SV04 := (SV04 OR IN102) AND (PB01_LED OR RB01)` feeds its own output back into the OR term: once `IN102` asserts `1` while a hold bit is `1`, `SV04` remains latched at `1` after `IN102` drops out until both hold bits go to `0`. By contrast, a rising-edge trigger (`R_TRIG`) applies only to an individual Relay Word bit (not a parenthesized group) and asserts `1` for a single processing interval on a `0` to `1` transition.

At the systems level, ATS-2025 7.23 requires testing redundant communication link failovers against manufacturer failover times, verifying deadband and zero-deadband settings, confirming accurate date/time event timestamping, and clearing test events and alarms when testing is complete.

## NFPA 70B relay test details {#nfpa70b-relays}

*Level: II*

NFPA 70B-2026 Table 35.3.5 splits tasks by relay type. Only electromechanical relays get the check that the time dial reads zero. On solid-state and microprocessor relays, a copy of the settings and logic is saved when those change, and the relay's maintenance and operating statistics are reviewed. Every type gets an offline enhanced check that each input and output does what the control drawings say. When testing is done, counters, targets, and the events the test created are cleared.

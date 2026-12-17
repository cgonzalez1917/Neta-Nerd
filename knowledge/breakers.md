# What is visual, and what is electrical {#inspections}

*Level: II*

ATS low-voltage power breakers are 7.6.1.2. Molded-case breakers are 7.6.1.1.1. The note in the molded-case section: MCCBs typically have a spring, over-center handle; insulated-case breakers have a two-step stored-energy mechanism. Do not use those names as synonyms.

Visual and mechanical inspection (the A steps) includes comparing the nameplate with the drawings, looking at the mechanism, operating it, torque, and confirming the settings match the coordination study. Torque with no manufacturer value uses Table 100.12.

Electrical tests (the B steps) include insulation resistance, contact resistance, and primary-current injection of long-time, short-time, ground-fault, and instantaneous pickup. A question that calls contact resistance a “visual inspection” is wrong. A question that calls the nameplate check an “electrical test” is wrong.

Table 100.12.1, heat-treated steel, cadmium or zinc plated, national coarse: a 1/2 inch SAE grade 5 bolt is 48 pound-feet. Grade 2 at the same diameter is 30. Match the head marks before you use the column. Metric hardware is the manufacturer’s table, not this one.

## Primary and secondary injection {#primary}

*Level: II*

Primary injection pushes high current through the poles, so it exercises the sensors or CTs, the trip unit, and the mechanical trip. That is how ATS writes the long-time, short-time, ground-fault, and instantaneous tests (7.6.1.2.B.3 through B.6, and the same pattern on molded-case breakers).

Secondary injection, 7.6.1.2.B.7, is marked optional. It stimulates the trip unit. It does not prove the sensors or the power path. Do not offer it as a substitute for the primary tests the section lists as the method.

Long-time is the inverse-time overload. Short-time is the intentional delay that lets a downstream device clear. Instantaneous has no intentional delay. Ground is the ground-fault function, with its own pickup and delay. The letters LSIG are those four.

On a typical electronic trip unit the rating plug sets In. A long-time pickup of 1.0 is 1.0 times the plug, not times the frame. The frame is the mechanical and interrupting structure. Changing the plug does not change the interrupting rating, and it still has to respect the conductors and the study.

## Tolerances {#tolerances}

*Level: II*

If the manufacturer’s curve exists, trip times have to land in that band. If it does not, molded-case inverse-time testing at 300% of rated continuous current uses Table 100.7.

Checked cell: 51–100 A range, 251–600 V frame column, maximum trip time 160 seconds. The ≤250 V column on that same row is 140 seconds. A 0–30 A, ≤250 V breaker is 50 seconds. Read the row and the voltage column. Integrally fused breakers tested with solid links can take longer (note under the table).

Instantaneous field tolerances, Table 100.8:

- ATS-2025: electronic trip units +30% / −30% of the setting; adjustable +40% / −40%; nonadjustable, +25% above the high side of the published band and −25% below the low side.
- MTS-2023 Table 100.8: electronic still +30% / −30%; adjustable is +40% / −30%, not \(\pm 40\%\). Nonadjustable matches the \(\pm 25\%\) band rule.

Using the acceptance adjustable band on a maintenance test, or hanging the adjustable band on an electronic unit, is a wrong table. Both tables cite NEMA AB 4.

Medium-voltage air breakers are judged the same way against the manufacturer, not against "it felt normal." ATS 7.6.1.3 includes a contact-timing test and requires the timing values to agree with the times the manufacturer publishes (A.15, C.4, and C.5). Travel and velocity, when recorded, are judged the same way.

IEEE C37.09-2018 5.12, written for high-voltage breaker design tests, also records opening time on every circuit breaker, and travel-versus-time traces on S2-class units whose interrupting time is three cycles or shorter. Once a breaker is already in service, those same records may be used to judge whether operation is still correct.

## Contact resistance and control wire {#contact}

*Level: II*

7.6.1.2.D.2: contact resistance shall not exceed the manufacturer’s high end. With no data, investigate a pole that deviates from adjacent poles or similar breakers by more than 50 percent of the lowest value. Same screen as bolted connections.

7.6.1.2.D.3: control-wiring insulation resistance shall not be less than 2 MΩ.

Insulation resistance on the poles themselves, with no manufacturer voltage, uses Table 100.1 (7.6.1.2.B.1): one minute, breaker closed phase-to-phase and phase-to-ground, and across each open pole. Pull the plugs or fuses the manual requires before that voltage hits a solid-state trip unit, and put them back.

## Auxiliaries {#aux}

*Level: II*

7.6.1.2.B.8: verify auxiliary features, including trip and pickup indicators, zone interlocking, electrical close and trip, trip-free, antipump, and the trip-unit battery. Then reset trip logs.

Trip-free: the breaker will trip even if the close command is held. Antipump: one close attempt per close signal; it will not hammer closed and trip and closed again while the close input stays picked up.

Zone interlocking is listed because you have to prove the restraint wiring, not because the standard spells the logic in that sentence. See the Level III schemes note: a downstream device restrains the upstream short-time or ground function; no restraint, and the upstream device is allowed to use its faster time.

Table 100.20.1, rated control voltages for circuit breakers (from IEEE C37.06 as cited): 125 V DC indoor closing and auxiliary functions, 100–140 V; the opening-function column on that row runs 70–140 V. Measure closing voltage at the breaker with no operating current, and minimum voltage with maximum operating current, as the table introduction says. A 125 V coil that only sees 80 V on a close may not be a bad breaker.

## Common mistakes

*Level: II*

- Calling secondary injection “good enough” on a new breaker.
- Torque from the wrong SAE column.
- Forgetting to restore the trip plugs before the breaker is racked in.
- Applying Table 100.7 at a current other than 300% and still quoting its seconds.

## Field sequence for a power breaker {#field-sequence}

*Level: II*

ATS 7.6.1.2 is a list, not a mandated order, but a sensible order keeps you from testing something you'll have to redo:

1. **Nameplate against drawings** (A.1). Wrong frame, sensor, or plug stops everything.
2. **Mechanical**: condition, arc chutes, contacts and wipe, mechanism and alignment per the manual, torque (Table 100.12 if the manual is silent), cell fit, racking, lubrication (A.2–A.13).
3. **Counter**: record as-found. It should advance one count per close-open cycle (A.15, C.4).
4. **Insulation resistance**: one minute, each pole closed (phase-to-phase and phase-to-ground) and across each open pole (B.1). For 600 V gear with no manufacturer value, Table 100.1 gives 1000 V dc and 100 MΩ. Pull anything the trip-unit manual says can't take it.
5. **Contact resistance** (B.2). Investigate deviations over 50% of the lowest similar pole when there's no manufacturer band (D.2).
6. **Primary injection**: long-time, short-time, ground-fault, and instantaneous pickup and delay against the manufacturer's curves (B.3–B.6).
7. **Auxiliaries**: trip and pickup indicators, zone interlocking, electrical close and trip, trip-free, antipump, trip-unit battery. Then reset trip logs and indicators (B.8).
8. **Charging mechanism** per the manufacturer (B.9, D.10).
9. **Final settings** per the coordination study (A.14, C.3), recorded as-left with the counter.

Medium-voltage air breakers (ATS 7.6.1.3.B.4 and D.4) add a test-position sequence that is easy to short-cut: close and trip from the control switch, a trip initiated from every protective relay assigned to the breaker, and checks that charging, trip-free, and antipump behavior all work as designed. A control-switch close and trip alone does not finish that list.

## Maintenance mode (energy-reducing maintenance switching) {#maintenance-mode}

*Level: II*

Many trip units have a maintenance or arc-reduction mode, sold under names such as ERMS, ARMS, or RELT. NFPA 70E-2024 Informative Annex O.2.3(3) describes the idea: the trip unit is set to operate faster while someone works inside the arc flash boundary, then set back to normal when the work is done, with a local indicator showing its state.

Why it works: IEEE 1584-2018 found that incident energy grows roughly in proportion to arc duration (Annex G.3). Cut the clearing time and you cut the energy. Available fault current and working distance don't change.

What it costs: while it's on, the breaker trips with no intentional delay above its maintenance pickup. A fault on a downstream feeder can take out the whole bus, because the time separation the coordination study relied on is gone. Turn it off and confirm the indicator when the work ends.

Product example, Eaton PXR 20/25 (manual MN013003EN, 3.5 and 4.6):

- A front switch labeled MAINT. MODE turns it on locally, and a blue ring lights while it's active. It can also be enabled by a remote contact or over communications.
- Enabled over communications means disabled over communications. Cycling the front switch won't turn it off.
- The maintenance pickup is adjustable. Picking it is a study decision, partly so motor inrush on the same feeder doesn't trip it.

Testing: relay-based arc-energy reduction schemes are checked under ATS-2025 7.9.2.B.6: element pickup and timing, zone interlocking, normal versus maintenance mode logic, communication-failure alarms, and light-sensor pickup against ambient. ATS-2025 7.27 is reserved, so there is no separate section yet. For trip units, prove the mode per the manufacturer.

Labels: NFPA 70E-2024 130.5(G) requires the incident energy analysis to account for the device's clearing time, including its condition of maintenance. A breaker that hasn't been exercised and trips slowly can make the label understate the hazard.

## Charging motors {#charging-motor}

*Level: II*

Sources: NEMA AB 4-2017, 8.6.2; ANSI/NETA ATS-2025 7.6.1.2.B.9 and D.10, 7.8.B.7 to B.9.

- On an insulated-case breaker with a spring-charging motor, AB 4 has you confirm the motor works and that charging doesn't take too long. Judge the time against the manufacturer's data. A slow charge can point to low control voltage or a dragging mechanism.
- ATS judges a power breaker's charging mechanism against the manufacturer's data.
- On a 600 V network protector, ATS checks that the motor can charge the closing mechanism at the manufacturer's minimum control voltage, along with minimum pickup of the motor control relay and the trip actuator.

## Interrupting, short-time, and withstand ratings {#ratings}

*Level: II*

Sources: IEEE Std C37.13-2015, 5.6, 5.7, A.1.4.6.2 and A.1.4.6.3; NFPA 70-2023 (NEC), 110.9.

- **Rated short-circuit current (interrupting rating).** The highest available fault current at which the breaker has been tested to interrupt. For an unfused breaker the test duty is an opening, then a close and another opening. This is what NEC 110.9 compares with the available fault current at the line terminals, at nominal voltage.
- **Rated short-time current.** A carry (withstand) rating. The breaker stays closed through that much available current for its short-time duty without damage, so a downstream device gets a chance to clear first. The duty is two periods of rated duration, at least 0.5 s each, with 15 s of no current between them (5.7.1). The preferred duration is 0.5 s.
- **No instantaneous trip.** A breaker with long-time and short-time elements but no instantaneous has to ride the fault through its delay, so it is applied by its short-time and short-circuit ratings together (A.1.4.6.3).
- **With an instantaneous trip.** The highest instantaneous setting may not be above the breaker's short-time rating (A.1.4.6.2).
- **Fused breakers** have no short-time rating at all (5.7.2). Their fuses do the fast clearing.
- **Field check.** On the nameplate, find the interrupting (short-circuit) rating at the system voltage and, for a power breaker with delayed short-time, the short-time rating. Compare both with the study's available fault current. A trip setting is not a rating.

Equipment short-circuit current ratings (SCCR) and available fault current labels are in [available fault current labels and SCCR](#/study/apparatus.md/sccr).

## Zone selective interlocking basics {#zsi-basics}

*Level: II*

ZSI lets a trip unit skip part of its intentional delay when no downstream device is restraining it, so a fault is cleared faster while selectivity stays. It acts on the short-time and ground-fault delays. The instantaneous element has no intentional delay to skip. Shorter clearing time lowers arc-flash incident energy. Eaton's example drops a 300 ms trip to 75 ms.

Source: Eaton AP02602002EN (Sept 2018).

## ZSI wiring notes {#zsi-wiring}

*Level: III*

- On Eaton trip units, leave the zone-interlock common off earth ground. That terminal is only the reference for the interlock circuit.
- Use twisted-pair control wire kept away from power conductors. Each output and input counts as a load on the line, so there is a limit to how many devices fit on one run.
- On Eaton trip units, a unit with its output jumpered to its own input is self-interlocked and runs its full delay.
- Main-tie-main schemes use steering (blocking) diodes so one group's output reaches only the upstream devices meant to see it.
- Test the send and receive signals at commissioning.

Source: Eaton AP02602002EN (Sept 2018).

## NFPA 70B low-voltage breaker details {#nfpa70b-lv-breakers}

*Level: II*

In NFPA 70B-2026 Tables 15.3.4 and 15.3.5, trip-bar force is measured on insulated-case and LV power breakers but not molded-case. Draw-out breakers get a shutter check. The 300 percent thermal-magnetic test applies to molded-case frames only, while the electronic-trip version covers all four columns. Instantaneous is found by run-up or pulse. Millivolt drop is an enhanced test, online or offline. A note takes an adjustable breaker's rating at its maximum setting.

## NEC 240.87 arc energy reduction triggers {#nec-240-87-l2}

*Level: II*

NEC 240.87 applies to any circuit breaker where the highest continuous current trip setting for which the installed overcurrent device is rated **or can be adjusted** is 1200 A or higher. Dialing an adjustable 1600 A electronic trip unit down to 1000 A does not exempt the breaker from 240.87.

Approved methods under 240.87(B) include zone-selective interlocking, differential relaying, an energy-reducing maintenance switch (ERMS) with a local status indicator, an active arc-flash mitigation system, a permanent instantaneous trip setting below available arcing current, an instantaneous override, or an approved equivalent. Temporarily turning down the standard instantaneous trip dial during maintenance is explicitly prohibited by 240.87(B)(5).

## NEC 240.87 and 240.67 documentation and field testing {#nec-240-87-l3}

*Level: III*

Both NEC 240.87 (breakers ≥ 1200 A) and NEC 240.67 (fuses ≥ 1200 A) require documentation showing device location and proving that the chosen clearing-time reduction method is set to operate below the available arcing current. For fuses under 240.67(B), a fuse that clears in 0.07 s or less at the available arcing current satisfies the rule; otherwise one of the listed mitigation methods (differential relaying, ERMS with local status indicator, active arc-flash mitigation, current-limiting electronically actuated fuses, or an approved equivalent) must be provided.

Both sections also require on-site performance testing when first installed—by primary current injection or another approved method—performed by a qualified person in accordance with the manufacturer's instructions. Under both 240.67(C) and 240.87(C), a written record of this test must be made and kept available to the authority having jurisdiction.

## LVPCB short-time ratings and ZSI schemes {#lv-breakers-l4}

*Level: IV*

An unfused low-voltage power circuit breaker applied with short-time delay for selective coordination relies on its rated short-time current capability. Under IEEE C37.13-2015 5.7.1, the standard short-time duty cycle is two periods of rated short-time current of at least 0.5 s (0.5 s preferred), separated by a 15 s zero-current interval.

In main-tie-main switchgear using zone-selective interlocking (ZSI), steering diodes are wired into the restraint circuits so a downstream feeder's restraint signal reaches only the upstream breaker(s) feeding the fault and cannot backfeed through self-interlock jumpers into other feeders or the opposite main.

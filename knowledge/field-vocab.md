# Field names vs NETA test names {#field-vocab}

*Level: II*

On the job, techs often call a test by the tool or the brand that runs it. The NETA books name the same test by what it checks. This page puts the two side by side, so a stem that says *insulation-resistance test* and a crew that says *megger it* read as the same test.

Each entry gives the **NETA name**, the **field name**, and a short plain definition of what the test does and why you run it. When a test has no common nickname, the field name is marked *same*. Brand names are called out as brands. Section numbers point at ANSI/NETA ATS-2025; look up limits in your own copy. No limits are listed here.

The questions on this site mix both kinds of wording, for example *megger* next to *insulation resistance*, and *hipot* next to *dielectric withstand* (*overpotential* in the NETA Study Guide and NFPA 70B). Treat them as the same test unless the stem says otherwise.

Pairs at a glance:

| NETA name | Field name |
| --- | --- |
| Insulation-resistance test | Megger, megging (brand) |
| Polarization index, dielectric absorption ratio | PI, DAR |
| Low-resistance ohmmeter test on bolted connections; contact/pole-resistance test | Ductor (field spelling of the Ducter brand), DLRO, micro-ohm test |
| Dielectric withstand voltage test | Hipot; also "overpotential" (NETA Study Guide, NFPA 70B) |
| Very low frequency (VLF) dielectric withstand test | VLF, VLF hipot |
| Primary current injection | Primary injection (same), shooting the breaker (informal) |
| Secondary injection (trip unit) | Secondary injection (same) |
| Insulation power-factor or dissipation-factor test | Doble test (brand), PF, tan delta |
| Turns-ratio test | TTR |
| Winding-resistance test | Winding resistance (same) |
| Excitation-current test | Excitation test |
| Sweep frequency response analysis | SFRA |
| Protection element tests on a relay | Relay testing, secondary injection, shooting relays (informal) |
| Fall-of-potential test | Fall-of-potential (same) |
| Clamp-on ground resistance test | Clamp-on, stakeless |
| Point-to-point test | Point-to-point, continuity of the bond |
| Phase rotation | Rotation check |
| Phasing | Phasing (same) |
| Thermographic survey | IR scan, infrared survey, thermography |
| CT ratio-verification test | CT ratio test |
| CT polarity test | Polarity check, DC kick (one method) |
| CT excitation test | Saturation test, excitation curve |
| CT burden measurement | Burden check |
| Dissolved-gas analysis | DGA, gas-in-oil |
| Dielectric breakdown voltage | Oil breakdown, BDV |
| Core insulation resistance | Core ground test (core insulation test, core megger) |
| Contact-timing test | Timing test |

## Insulation resistance {#fv-insulation-resistance}

*Level: II*

- **NETA name:** Insulation-resistance test (for example ATS 7.2.2.B.2).
- **Field name:** Megger, megging. **Megger** is a trademark of Megger Group for its insulation testers, used as the everyday name for the test.
- **What it is:** A DC voltage is put across the insulation and the small leakage current is read back as megohms. You run it to catch wet, dirty, or damaged insulation before energizing, and before any withstand test.

More: [insulation resistance](#/study/insulation.md/spot).

## Polarization index and dielectric absorption ratio {#fv-pi-dar}

*Level: II*

- **NETA name:** Polarization index and dielectric absorption ratio, calculated from the insulation-resistance test (ATS 7.2.2.B.2).
- **Field name:** PI and DAR.
- **What it is:** Ratios of insulation-resistance readings taken at two times in one DC test, such as 10 minutes over 1 minute for PI. A reading that keeps climbing points to dry, sound insulation; a flat one points to moisture or contamination.

More: [PI and DAR](#/study/insulation.md/pi-dar).

## Dielectric withstand {#fv-hipot}

*Level: II*

- **NETA name:** Dielectric withstand voltage test (ATS 7.1.1.B.3 switchgear, 7.3.3.B.5 medium- and high-voltage cable, and others). The NETA Study Guide and NFPA 70B also call this an overpotential test.
- **Field name:** Hipot, short for high potential. **AC hipot** and **DC hipot** say which kind of voltage is used.
- **What it is:** A voltage well above normal operating voltage is held on the insulation for a set time to see whether it holds without breaking down. It is a go or no-go proof test, where insulation resistance is a trending measurement.

More: [cable insulation and withstand](#/study/cables.md/ir).

## Very low frequency (VLF) withstand {#fv-vlf}

*Level: II*

- **NETA name:** Very low frequency (VLF) dielectric withstand test (ATS 7.3.3.B.5).
- **Field name:** VLF, VLF hipot.
- **What it is:** An AC withstand run at a very low frequency, so the cable's capacitance draws far less charging current and a portable set can test a long shielded cable. It is a common choice for medium-voltage cable, where DC withstand on aged extruded cable is discouraged.

More: [VLF](#/study/cables.md/vlf).

## Resistance of bolted connections and contacts {#fv-ductor}

*Level: II*

- **NETA name:** Resistance measurements through bolted connections with a low-resistance ohmmeter (ATS 7.2.2.B.1, 7.13.B.1); contact/pole-resistance test on breakers (ATS 7.6.1.2.B.2).
- **Field name:** Ductor, DLRO, micro-ohm test. *Ductor* is the common field spelling, taken from the Megger **DUCTER** instrument brand. DLRO stands for digital low-resistance ohmmeter.
- **What it is:** A four-wire (Kelvin) ohmmeter pushes a known current through a joint, bus connection, or breaker contact and reads the tiny voltage drop as microhms. You run it to find loose, dirty, or worn connections that would heat up under load.

More: [low-resistance ohms](#/study/resistance.md/dlro).

## Winding resistance {#fv-winding-resistance}

*Level: II*

- **NETA name:** Measure the resistance of each winding, measured at each tap connection (ATS 7.2.2.B.8).
- **Field name:** Same. Winding resistance, sometimes called a DC winding resistance test.
- **What it is:** The DC resistance of each transformer winding, compared across phases and with earlier tests. It finds loose internal joints, broken strands, and bad tap-changer contacts.

More: [winding resistance](#/study/resistance.md/winding).

## Turns ratio {#fv-ttr}

*Level: II*

- **NETA name:** Turns-ratio test (ATS 7.2.2.B.3).
- **Field name:** TTR, short for transformer turns ratio.
- **What it is:** Compares the voltage ratio between windings with the nameplate ratio, on one tap or every tap. It finds wrong tap settings, shorted turns, and connection errors.

More: [turns ratio](#/study/transformers.md/ttr).

## Excitation current {#fv-excitation}

*Level: II*

- **NETA name:** Excitation-current test (ATS 7.2.2.B.6).
- **Field name:** Excitation test.
- **What it is:** Measures the small current each phase draws to magnetize the core at a set voltage, then compares the phases. It is sensitive to shorted turns and core problems that ratio and winding resistance can miss.

More: [excitation](#/study/transformers.md/excitation).

## Insulation power factor or dissipation factor {#fv-pf}

*Level: II*

- **NETA name:** Insulation power-factor or dissipation-factor test (ATS 7.2.2.B.4).
- **Field name:** Doble test, PF, tan delta. **Doble** is a maker of power-factor test sets, and crews use the brand as the name of the test.
- **What it is:** Applies AC to the insulation and measures how much of the current is loss, reported as power factor or as tan delta (dissipation factor). Rising loss points to moisture, contamination, or aging insulation in windings and bushings.

More: [power factor](#/study/transformers.md/power-factor).

## Sweep frequency response analysis {#fv-sfra}

*Level: II*

- **NETA name:** Sweep frequency response analysis (ATS 7.2.2.B.7, optional).
- **Field name:** SFRA.
- **What it is:** Records how a winding responds across a range of frequencies and compares the trace with a baseline. A changed trace can show winding movement or core problems after shipping or a fault.

More: [SFRA](#/study/transformers.md/sfra).

## Core insulation resistance {#fv-core}

*Level: II*

- **NETA name:** Core insulation resistance, measured with the core ground strap removed (ATS 7.2.2.B.11, optional).
- **Field name:** Core ground test (core insulation test, core megger).
- **What it is:** Measures the core-to-tank insulation resistance with the designed core ground lifted. It finds an unintended second core ground, which lets circulating current heat the core.

More: [core ground](#/study/transformers.md/core).

## Dissolved-gas analysis {#fv-dga}

*Level: II*

- **NETA name:** Dissolved-gas analysis (DGA) (ATS 7.2.2.B.15).
- **Field name:** DGA, gas-in-oil.
- **What it is:** A lab measures the gases dissolved in an oil sample. Which gases are present, and how fast they are rising, points to arcing, partial discharge, or overheating inside the transformer.

More: [dissolved gas](#/study/field-methods.md/dga).

## Dielectric breakdown voltage {#fv-oil-bdv}

*Level: II*

- **NETA name:** Dielectric breakdown voltage (ATS 7.2.2.B.14).
- **Field name:** Oil breakdown, BDV.
- **What it is:** Raises AC voltage across an oil sample between two electrodes until the oil breaks down. A low breakdown voltage points to water or particles in the oil.

More: [oil](#/study/transformers.md/oil).

## Primary current injection {#fv-primary-injection}

*Level: II*

- **NETA name:** Primary current injection (ATS 7.6.1.2.B.3 through B.6).
- **Field name:** Same. Primary injection, and shooting the breaker.
- **What it is:** A high-current test set pushes current through the breaker poles, so the sensors or CTs, the trip unit, and the trip mechanism are all exercised. It is how the long-time, short-time, instantaneous, and ground-fault functions get checked for pickup and timing on a low-voltage power breaker.

More: [primary and secondary injection](#/study/breakers.md/primary).

## Trip unit testing by secondary injection {#fv-secondary-injection}

*Level: II*

- **NETA name:** Test functions of the trip unit by means of secondary injection (ATS 7.6.1.2.B.7, optional).
- **Field name:** Same. Secondary injection.
- **What it is:** The test set feeds the trip unit's inputs directly instead of the poles. It checks the trip unit's logic and timing but does not prove the sensors or the power path, so it does not replace primary injection.

More: [primary and secondary injection](#/study/breakers.md/primary).

## Relay testing {#fv-relay-testing}

*Level: II*

- **NETA name:** Protection element tests (ATS 7.9.1.B.3 electromechanical and solid-state, 7.9.2.B.4 microprocessor-based).
- **Field name:** Relay testing, secondary injection. Shooting relays is informal field talk for running the injection tests.
- **What it is:** A relay test set applies current and voltage to the relay's inputs to check pickup, timing, and outputs, and ideally trips the breaker through the relay's output. It proves the settings and the trip path match the coordination study.

More: [what ATS tells you to test](#/study/relays.md/testing).

## Contact-timing test {#fv-timing}

*Level: II*

- **NETA name:** Contact-timing test (ATS 7.6.1.3.A.15; also 7.6.2–7.6.4).
- **Field name:** Timing test.
- **What it is:** Records how fast each pole opens and closes, and how evenly the poles move together. Slow or uneven poles point to a worn or dry mechanism.

More: [timing tolerances](#/study/breakers.md/tolerances).

## CT ratio {#fv-ct-ratio}

*Level: II*

- **NETA name:** Ratio-verification test (ATS 7.10.1.B.3).
- **Field name:** CT ratio test.
- **What it is:** Checks that the installed turns ratio of a CT matches its nameplate and the tap in use. It confirms the relay or meter sees the current it is set for; it is not an accuracy-class test.

More: [ratio and polarity](#/study/instrument-transformers.md/ratio).

## CT polarity {#fv-ct-polarity}

*Level: II*

- **NETA name:** Polarity test (ATS 7.10.1.B.2).
- **Field name:** Polarity check. A DC kick is one method of doing it.
- **What it is:** Confirms that when primary current enters H1, secondary current leaves X1 at the same instant. Wrong polarity makes differential and directional schemes misoperate.

More: [ratio and polarity](#/study/instrument-transformers.md/ratio).

## CT excitation {#fv-ct-excitation}

*Level: II*

- **NETA name:** Excitation test on CTs used for relaying (ATS 7.10.1.B.4).
- **Field name:** Saturation test, excitation curve.
- **What it is:** Applies AC voltage to the secondary with the primary open and plots voltage against exciting current to find the knee where the core saturates. It confirms the CT's accuracy class and finds shorted turns.

More: [CT ratio, polarity, excitation](#/study/field-methods.md/ct-knee).

## CT burden {#fv-ct-burden}

*Level: II*

- **NETA name:** Measure current circuit burdens at the CT shorting terminal block (ATS 7.10.1.B.5).
- **Field name:** Burden check.
- **What it is:** Measures the load on the CT secondary, from relays, meters, and wiring, and compares it with the CT's burden rating. Too much burden can push the CT into saturation on a fault.

More: [CT field tests](#/study/instrument-transformers.md/ct-field).

## Fall-of-potential {#fv-fop}

*Level: II*

- **NETA name:** Fall-of-potential or alternative test (ATS 7.13.B.2).
- **Field name:** Same. Fall-of-potential.
- **What it is:** Passes current between the grounding electrode and a far current probe, and reads the voltage to a potential probe placed in between, to get the electrode's resistance to earth. You run it to see whether the ground system is low enough in resistance.

Note: IEEE 81-2012 lists the three-point method (8.2.2.2) and the fall-of-potential method (8.2.2.4) separately. The three-point method (triangulation) measures the resistance between each pair of three electrodes and solves for the one under test, with no probe moved along a line. Some three-terminal ground testers are labeled for "three-point" hookups, but a fall-of-potential test stays fall-of-potential whatever the tester is called.

More: [fall-of-potential](#/study/grounding.md/fop).

## Clamp-on ground resistance {#fv-clamp-on}

*Level: II*

- **NETA name:** Allowed as an alternative under ATS 7.13.B.2 ("fall-of-potential or alternative test").
- **Field name:** Clamp-on, stakeless.
- **What it is:** A clamp induces a test voltage around the ground conductor and measures the loop current, with no probes driven. It only reads the electrode on its own when there is a good return path through other grounds, so it doesn't give a valid reading on an isolated rod.

More: [clamp-on testers](#/study/grounding.md/clamp-on).

## Point-to-point {#fv-point-to-point}

*Level: II*

- **NETA name:** Point-to-point test (ATS 7.13.B.3).
- **Field name:** Point-to-point, continuity of the bond.
- **What it is:** Measures the resistance between the main grounding system and equipment frames, the system neutral, and derived neutrals. It finds a poor bond between equipment and the ground system.

More: [point-to-point limits](#/study/grounding.md/limits).

## Phase rotation {#fv-rotation}

*Level: II*

- **NETA name:** Phase rotation (ATS 7.22.1.B.3, engine generators).
- **Field name:** Rotation check.
- **What it is:** Confirms the order in which the three phases reach their peaks, usually with a phase rotation meter. Wrong rotation makes motors run backward and stops sources from being paralleled.

More: [emergency systems](#/study/apparatus.md/emergency).

## Phasing {#fv-phasing-test}

*Level: II*

- **NETA name:** Phasing checks (ATS 7.1.1.B.13 switchgear, 7.22.1.B.3 engine generators).
- **Field name:** Same. Phasing.
- **What it is:** Measures voltage between each pair of like-named phases on two sources; near zero means they are the same phase. It proves two buses can be tied without a short circuit.

More: [transformer paralleling and phasing](#/study/apparatus.md/paralleling).

## Thermographic survey {#fv-ir-scan}

*Level: II*

- **NETA name:** Thermographic survey (ATS Section 9).
- **Field name:** IR scan, infrared survey, thermography.
- **What it is:** An infrared camera looks at energized equipment under load and finds spots that run hotter than similar parts. It points to loose joints, overloaded phases, and failing parts without opening the gear.

More: [infrared thermography](#/study/thermography.md).

See also: [reading NETA wording](#/study/neta-wording.md) for acceptance, maintenance, shall, should, investigate, and as-found.

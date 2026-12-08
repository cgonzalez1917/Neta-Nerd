# Reading NETA wording {#neta-wording}

*Level: II*

NETA exam stems borrow the vocabulary of the two test books. Knowing what a word commits you to is half the question. These notes explain the terms in plain language and point to the clause or table. Read the book itself for the full text. The site does not reproduce the tables.

For test names, see [field names vs NETA test names](#/study/field-vocab.md): megger and insulation resistance, ductor and contact resistance, hipot and dielectric withstand, and more.

## Level II {#neta-wording-level-ii}

*Level: II*

## Acceptance or maintenance {#acceptance-vs-maintenance}

*Level: II*

- **Acceptance (ATS).** New or newly installed equipment, tested before it carries load for the first time. The question is whether it is ready to energize, built to the design, and inside the manufacturer's tolerances (ATS-2025 Section 1).
- **Maintenance (MTS).** Equipment that is already in service. The question is whether it can stay in service, and what its condition of maintenance and reliability are (MTS-2023 1.1).

If a stem says *new*, *initial energization*, *commissioning a new lineup*, or *received in new equipment*, you are in ATS. If it says *in service*, *service-aged*, *routine*, or *after N years*, you are in MTS. The section numbers mostly line up between the books (7.2.2 is liquid-filled transformers in both), but the limits and the test lists do not always match.

Examples of the lists differing:

- Turns ratio on a liquid-filled transformer: every tap position at acceptance, the designated tap at maintenance (ATS 7.2.2.B.3; MTS 7.2.2.B.3).
- Oil sample: liquid power factor (ASTM D924) is a regular item in ATS 7.2.2.B.14 and an optional one in MTS 7.2.2.B.14.
- Limits: winding power factor, SF6 gas, breaker trip tolerances, and insulating-fluid limits all have separate ATS and MTS tables. Never put an acceptance number in a maintenance report, or the reverse.

## Shall, should, and the asterisk {#shall-should}

*Level: II*

Both books define the two words in Appendix A. **Shall** is a requirement with no deviation. **Should** is the recommended or preferred way, not a requirement. ATS test values are written mostly with *shall*. MTS test values are written mostly with *should*, which leaves room for judgment on aged equipment.

An **asterisk** in front of an item marks an **optional** test (ATS-2025 and MTS-2023 prefaces). Optional is not the same as *should*. It means NETA weighed whether another test gives the same information, how the cost compares, and how established the method is. On larger or critical systems, some optional tests are still worth doing.

## Investigate {#investigate}

*Level: II*

Many test-value items do not give a pass or fail. They tell you to **investigate** a result that trips a screen. Typical screens:

- **Similar items.** Bolted joints or breaker poles compared with each other. Investigate a value more than 50 percent above the lowest similar value (for example ATS 7.2.2.D.1; MTS 7.2.2.D.1 and 7.6.1.2.D.3 when no manufacturer data exists).
- **Nameplate.** Bushing power factor and capacitance, and leakage reactance, compared with the nameplate (ATS and MTS 7.2.2.D.5 and D.10).
- **Previous results.** Many MTS items compare with *previously obtained results*: polarization index, distribution-transformer power factor, core insulation, winding resistance (MTS 7.2.2.D).

Investigate means find the cause before you decide. Retest, check the connection or the lead, correct for temperature, then compare with adjacent phases, a sister unit, manufacturer data, and the last test. Both prefaces leave the meaning of the data to an experienced testing professional. Investigate is a flag, not an automatic reject.

## As-found and as-left {#as-found-as-left}

*Level: II*

- **As-found** is the condition when the equipment comes out of service, before any maintenance (MTS Appendix A). ATS uses the same term for the condition before testing.
- **As-left** is the condition after all maintenance and corrective work, and as-left values are the results taken at that point.

Most MTS equipment sections put an optional "perform as-found tests" step *before* cleaning and a "perform as-left tests" step at the end of the inspection list (for example MTS 7.1.A and 7.2.2.A; the relay section 7.9.1.A has the as-found step too). The order matters. Cleaning, lubricating, and calibrating change how the device performs, so test first or you never learn how it would have behaved in service.

Relays and breakers:

- Record the as-found settings before you touch anything. On a microprocessor relay, download the settings and logic and compare them with the coordination study (MTS 7.9.2.A.9).
- Leave the device on the newest engineered setting file or study settings. As-found settings that differ are written down and reviewed, not quietly overwritten (MTS 7.9.1 and 7.9.2 test values; 7.6.1.2.A.14 and C.4 for breaker trip units).
- Read the operation counter at the start and again at the end of the job on breakers and switches (for example MTS 7.6.1.2.A.16).
- Test data records must show both as-found and as-left results (MTS 5.4).

## Service-aged insulating fluid {#service-aged-fluid}

*Level: II*

*Service-aged* means fluid that has been in service, as opposed to new fluid received in new equipment. Each book has its own set of fluid tables under 100.4:

- **ATS-2025 Table 100.4.x** covers new fluid: mineral oil (100.4.1), silicone (100.4.2), and less-flammable hydrocarbon (100.4.3).
- **MTS-2023 Table 100.4.x** covers service-aged fluid: mineral oil (100.4.1), less-flammable hydrocarbon (100.4.2), silicone (100.4.3), tetrachloroethylene (100.4.4), and natural ester (100.4.5).

The table numbers for silicone and LFH are swapped between the books. Read the title, not just the number.

For mineral oil, the maintenance limits are looser than the acceptance limits for every test. The ATS interfacial-tension minimum for new oil is 38 mN/m. The MTS minimum for aged oil in the 69 kV and below class is 25 mN/m. New oil's acid number has to be very low, and aged oil is allowed several times more. The same pattern holds for water, power factor, color, and dielectric breakdown. The visual check stays strict in both books: bright and clear, and in MTS also free of particles.

MTS Table 100.4.1 also lists D877 for service-aged mineral oil, at 26 kV in every voltage class. Only D1816 changes with class. ATS Table 100.4.1 has no D877 row, only D1816. IEEE C57.106-2015, the source of most of the other MTS mineral-oil values (note 1), marks its own D877 row as not for transformers and, in 5.2.1, prefers D1816 for transformer oil. MTS note 2 points the 26 kV D877 figure to IEEE 637-1985 Table 1.

How to read a fluid question:

1. Which fluid? Mineral oil, silicone, LFH, or ester each have their own table.
2. New or in service? ATS or MTS.
3. Which voltage class column? The mineral-oil and ester tables split at 69 kV and 230 kV.
4. Which method and condition? D1816 at a 1 mm or a 2 mm gap, and power factor at 25 °C or 100 °C, are different rows.

The oil tests themselves are covered in [oil](#/study/transformers.md/oil).

## Level III {#neta-wording-level-iii}

*Level: III*

## Why aged-fluid limits differ {#service-aged-why}

*Level: III*

The ATS fluid tables check that new fluid arrived the way it was refined. The MTS mineral-oil table comes from the IEEE C57.106 limits for oil to stay in service. Oil in a transformer sees heat, oxygen, and moisture, so it oxidizes. Oxidation makes acids (higher neutralization number) and polar compounds (lower interfacial tension), darkens the color, and raises power factor. Water from the paper and the air drives breakdown voltage down. A maintenance limit is a reference point for continued use, not a spec for new product (C57.106-2015 4.2.2).

Points that show up in analysis questions:

- **Voltage class tightens the limits.** In the MTS mineral-oil table, water and acid maximums fall and interfacial-tension and breakdown minimums rise as the class goes up. Power factor at 25 °C does not change between classes.
- **One value out is not a verdict.** C57.106 classifies in-service oil on the whole set of results. It does not intend oil to be pulled when one property crosses a limit, or kept until all of them do (4.2.1). Acid number is the usual guide for when to reclaim or replace (5.3.4).
- **Esters are not mineral oil.** MTS Table 100.4.5 gives natural ester much higher water limits, because esters hold many times more dissolved water before saturation (C57.147-2018 4.16). Its power-factor limit is also different. A mineral-oil limit applied to an ester sample gives a false alarm.
- **Class tables for LFH and ester are typical values.** When a result approaches them, the table notes send you to the fluid manufacturer for brand-specific guidance (MTS Table 100.4.2 note 2; Table 100.4.5 note 1).
- **Silicone ages too.** Its in-service power-factor and water limits are well above the new-fluid values in ATS Table 100.4.2.

## Trending and comparison {#trending}

*Level: III*

Maintenance testing is about change. A single reading tells you where a value sits against a floor. A series tells you where it is heading.

- **Baseline.** The acceptance test, or the first maintenance test, is the baseline. MTS Table 100.1 notes say insulation-resistance data can set up a trend, and that departures from the baseline are how you evaluate the insulation. Correct for temperature first (Table 100.14).
- **Previous results.** MTS compares polarization index, winding resistance, distribution-transformer power factor, SFRA, and core insulation with earlier results (MTS 7.2.2.D). A PI that drops from about 2 to 1.3 is worth chasing even though it is above 1.0.
- **Oil.** Interfacial tension falling while the acid number climbs is the classic oxidation pattern. Plan treatment while both are still inside the limits.
- **Adjacent phases and sister units** are the comparison when there is no history. **Manufacturer data** comes first whenever it exists.

## Maintenance intervals (MTS Appendix B) {#maintenance-intervals}

*Level: III*

Appendix B gives a base frequency in months for each equipment section, split into visual, visual and mechanical, and visual, mechanical, and electrical. Some sections also have a separate fluid-sampling line. Multiply the base by a factor from the maintenance frequency matrix, which crosses equipment condition (poor, average, good) with the reliability requirement (low, medium, high). Poor condition on a high-reliability circuit shortens the interval the most. Good condition on a low-reliability circuit lengthens it the most.

Appendix B calls the matrix a guide. NETA's preferred program is reliability-based and specific to the plant. You decide the condition and the criticality, and the test history and trends complete the picture. Worked examples are in [applying study data](#/study/apparatus.md/studies-apply).

## As-found records and settings review {#settings-review}

*Level: III*

- **Download before you inject.** On a microprocessor relay, pull the events, the sequence of events, and the maintenance and statistical data first. Testing writes new events, and MTS has you clear those records once testing is done (MTS 7.9.2.A.2, A.3, B.5.5).
- **Calibrate to the right tolerance.** Electromechanical and solid-state elements are calibrated to the manufacturer's tolerances unless the setting engineer names critical test points (MTS 7.9.1.D.3). Record the as-found number before you adjust it. Changing the tap changes the setting, not the calibration.
- **First trip.** On medium-voltage breakers, the optional operator-analysis (first-trip) test comes before as-found tests and cleaning. Compare its timing and trip-coil current trace with manufacturer data, or with earlier results if there is none (MTS 7.6.1.3.A.4 and C.1). Cycling the breaker first can hide a sluggish mechanism.
- **Settings that don't match.** When as-found differs from the study, the report says so, the as-left matches the study or engineered file, and the difference goes to the owner for review. A mismatch can explain a past misoperation.

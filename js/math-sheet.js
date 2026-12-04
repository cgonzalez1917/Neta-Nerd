/* Math cheat sheet for #/math. Original wording. No acceptance limits. */
(function (global) {
  "use strict";

  var SECTIONS = [
    {
      id: "dc",
      jump: "DC",
      title: "DC circuits",
      banner: "On the official sheet",
      cards: [
        {
          title: "Ohm's law and DC power",
          badge: "sheet",
          formulas: ["\\(V = I \\times R\\)", "\\(P = I \\times V\\)"],
          variables: [
            ["\\(V\\)", "voltage, in volts"],
            ["\\(I\\)", "current, in amperes"],
            ["\\(R\\)", "resistance, in ohms"],
            ["\\(P\\)", "power, in watts"]
          ],
          field: "Use this on a DC control circuit, a charger, or any resistor while the meter is on DC. Two of voltage, current, and resistance fix the third. Power is the heat that resistor has to shed.",
          example: "A DC coil measures 48 \u03a9 and draws 2.5 A.",
          steps: [
            "\\(V = 2.5\\ \\mathrm{A} \\times 48\\ \\Omega = 120\\ \\mathrm{V}\\).",
            "\\(P = 120\\ \\mathrm{V} \\times 2.5\\ \\mathrm{A} = 300\\ \\mathrm{W}\\).",
            "Check with \\(I^{2} R\\). \\(I^{2} = 2.5 \\times 2.5 = 6.25\\). Then \\(6.25 \\times 48\\ \\Omega = 300\\ \\mathrm{W}\\). Same heat."
          ]
        },
        {
          title: "Percent accuracy",
          badge: "sheet",
          formulas: ["\\(\\%\\ \\text{accuracy} = \\frac{\\text{actual} - \\text{specified}}{\\text{specified}} \\times 100\\)"],
          variables: [
            ["actual", "the value you measured, in the same units as specified"],
            ["specified", "the setting, nameplate, or stated value"]
          ],
          field: "Use this when a measured pickup, time, voltage, or current has to be compared with a specified number in the same units. The sign is the direction of the miss: positive means actual came out higher than specified. Whether that percent is acceptable depends on the device. See the ATS table.",
          example: "A relay is specified to pick up at 5.00 A. It picks up at 5.15 A.",
          steps: [
            "\\(\\text{Difference} = 5.15\\ \\mathrm{A} - 5.00\\ \\mathrm{A} = 0.15\\ \\mathrm{A}\\).",
            "\\(\\frac{0.15}{5.00} = 0.030\\).",
            "\\(0.030 \\times 100 = 3.00\\%\\). The pickup is 3.00% above the specified value."
          ]
        }
      ]
    },
    {
      id: "ac-volts",
      jump: "AC volts",
      title: "AC voltage and impedance",
      cards: [
        {
          title: "Peak voltage from rms",
          badge: "sheet",
          formulas: ["\\(V_{\\mathrm{peak}} = \\sqrt{2} \\times V_{\\mathrm{rms}}\\)"],
          variables: [
            ["\\(V_{\\mathrm{peak}}\\)", "crest voltage of a sine wave, in volts"],
            ["\\(V_{\\mathrm{rms}}\\)", "rms voltage, in volts"],
            ["\\(\\sqrt{2}\\)", "about 1.414. The square-root key is closer. Sine waves only."]
          ],
          field: "On a sine wave the crest is \\(\\sqrt{2}\\) times the rms value. Use it when a peak reading, a scope shot, or a surge has to sit next to an rms nameplate or an rms test voltage. A waveform that is not a sine wave does not have this crest factor. The same \\(\\sqrt{2}\\) converts rms current to peak current.",
          example: "A sine wave measures 120 V rms. Use 1.414 for \\(\\sqrt{2}\\).",
          steps: [
            "\\(1.414 \\times 120\\ \\mathrm{V} = 169.68\\ \\mathrm{V}\\).",
            "That rounds to 169.7 V peak. The square-root key on the calculator gives the same 169.7 V."
          ]
        },
        {
          title: "Line-to-line from line-to-neutral",
          badge: "sheet",
          formulas: ["\\(V_{\\mathrm{LL}} = \\sqrt{3} \\times V_{\\mathrm{LN}}\\)"],
          variables: [
            ["\\(V_{\\mathrm{LL}}\\)", "voltage between two phase conductors, in volts"],
            ["\\(V_{\\mathrm{LN}}\\)", "voltage from a phase conductor to neutral, in volts"],
            ["\\(\\sqrt{3}\\)", "about 1.732 on a balanced wye. These examples use 1.732."]
          ],
          field: "On a balanced wye, the voltage between phases is \\(\\sqrt{3}\\) times the voltage from phase to neutral. Use it when the drawing says 208 V or 480 V and the meter is hooked from phase to neutral, or the other way around. It is the wye relationship, not a transformer turns ratio. A 208 V wye is about 120 V to neutral, and a 480 V wye is about 277 V to neutral.",
          example: "A balanced wye measures 120 V from line to neutral.",
          steps: [
            "\\(V_{\\mathrm{LL}} = 1.732 \\times 120\\ \\mathrm{V} = 207.84\\ \\mathrm{V}\\).",
            "That is 207.8 V, the line-to-line voltage of a 208 V wye."
          ]
        },
        {
          title: "Ohm's law with impedance",
          badge: "sheet",
          formulas: ["\\(V = I \\times Z\\)"],
          variables: [
            ["\\(V\\)", "voltage across the branch, in volts"],
            ["\\(I\\)", "current through the branch, in amperes"],
            ["\\(Z\\)", "impedance, in ohms"]
          ],
          field: "This is Ohm's law when the opposition to AC current is impedance, not a pure resistance. Use it on a reactor, a transformer winding, or any series branch once Z is already in ohms.",
          example: "A reactor of 24 \u03a9 impedance carries 10 A.",
          steps: [
            "\\(V = 10\\ \\mathrm{A} \\times 24\\ \\Omega = 240\\ \\mathrm{V}\\) across the reactor."
          ]
        }
      ]
    },
    {
      id: "reactance",
      jump: "Reactance",
      title: "Reactance and series impedance",
      cards: [
        {
          title: "Inductive reactance",
          badge: "sheet",
          formulas: ["\\(X_{L} = 2 \\times \\pi \\times f \\times L\\)"],
          variables: [
            ["\\(X_{L}\\)", "inductive reactance, in ohms"],
            ["\\(f\\)", "frequency, in hertz"],
            ["\\(L\\)", "inductance, in henries, not millihenries"],
            ["\\(\\pi\\)", "the pi key on the calculator, 3.1416 to four decimals"]
          ],
          field: "Inductive reactance is the ohms an inductor presents at one frequency. Convert millihenries to henries before you multiply. Use it for reactors and for the inductive side of an impedance triangle. Current lags voltage in an inductor. Leave the milli prefix on a 10 mH coil and the ohms come out about a thousand times high, near 3,770 \u03a9 instead of 3.77 \u03a9.",
          example: "A 10 mH inductor at 60 Hz. 10 mH is 0.010 H.",
          steps: [
            "\\(2 \\times \\pi \\times 60 = 376.99\\).",
            "\\(X_{L} = 376.99 \\times 0.010\\ \\mathrm{H} = 3.77\\ \\Omega\\)."
          ]
        },
        {
          title: "Capacitive reactance",
          badge: "sheet",
          formulas: ["\\(X_{C} = \\frac{1}{2 \\times \\pi \\times f \\times C}\\)"],
          variables: [
            ["\\(X_{C}\\)", "capacitive reactance, in ohms"],
            ["\\(f\\)", "frequency, in hertz"],
            ["\\(C\\)", "capacitance, in farads. Microfarads means \\(\\times 10^{-6}\\)."],
            ["\\(\\pi\\)", "the pi key on the calculator"]
          ],
          field: "Capacitive reactance falls as frequency or capacitance rises. Use it for capacitor banks, surge capacitors, and the capacitive side of a cable or a filter. Current leads voltage in a capacitor.",
          example: "A 10 \u00b5F capacitor at 60 Hz. 10 \u00b5F is 0.000010 F.",
          steps: [
            "\\(2 \\times \\pi \\times 60 = 376.99\\).",
            "\\(376.99 \\times 0.000010\\ \\mathrm{F} = 0.0037699\\).",
            "\\(X_{C} = \\frac{1}{0.0037699} = 265.3\\ \\Omega\\), which is 265 \u03a9 to the nearest ohm."
          ]
        },
        {
          title: "Series impedance",
          badge: "sheet",
          formulas: ["\\(Z = \\sqrt{R^{2} + (X_{L} - X_{C})^{2}}\\)"],
          variables: [
            ["\\(Z\\)", "impedance of a series branch, in ohms"],
            ["\\(R\\)", "resistance, in ohms"],
            ["\\(X_{L}\\)", "inductive reactance, in ohms"],
            ["\\(X_{C}\\)", "capacitive reactance, in ohms"],
            ["\\(X_{L} - X_{C}\\)", "net reactance. Subtract. Do not add the two reactances."]
          ],
          field: "This builds the ohms of a series resistor, inductor, and capacitor that share one current. The sheet subtracts the reactances before the square. A positive net reactance is inductive. Use the result in \\(V = I Z\\) and in the power-factor ratio \\(R/Z\\).",
          example: "\\(R = 3\\ \\Omega\\), \\(X_{L} = 10\\ \\Omega\\), \\(X_{C} = 4\\ \\Omega\\), all in series.",
          steps: [
            "\\(\\text{Net reactance} = 10\\ \\Omega - 4\\ \\Omega = 6\\ \\Omega\\). The branch is net inductive.",
            "\\(R^{2} = 3^{2} = 9\\). \\(\\text{Net reactance squared} = 6^{2} = 36\\).",
            "\\(9 + 36 = 45\\). \\(Z = \\sqrt{45} = 6.708\\ \\Omega\\), which is 6.71 \u03a9.",
            "Adding the three ohms, \\(3 + 10 + 4\\), gives 17 \u03a9. That is not Z."
          ]
        }
      ]
    },
    {
      id: "power",
      jump: "Power",
      title: "Single-phase power and power factor",
      cards: [
        {
          title: "AC power",
          badge: "sheet",
          formulas: ["\\(P = V \\times I \\times \\cos \\theta\\)", "\\(P = I^{2} \\times R\\)"],
          variables: [
            ["\\(P\\)", "real power, in watts"],
            ["\\(V\\)", "circuit voltage, in volts"],
            ["\\(I\\)", "current, in amperes"],
            ["\\(\\theta\\)", "angle between voltage and current. \\(\\cos \\theta\\) is the power factor."],
            ["\\(R\\)", "resistance, in ohms. \\(I^{2} R\\) is the heat in that resistance."]
          ],
          field: "Real watts in a single-phase AC circuit. The cosine drops the reactive part, so a large current at a poor power factor is not a large wattage. \\(I^{2} R\\) is only the heat in the resistance. Use the pair to check a wattmeter against an ammeter on a heater or any single-phase load. Take the cosine in degrees.",
          example: "A single-phase load runs at 240 V and 12 A with a power factor of 0.80. The resistance in the circuit is 16 \u03a9.",
          steps: [
            "From voltage and current: \\(P = 240\\ \\mathrm{V} \\times 12\\ \\mathrm{A} \\times 0.80 = 2{,}304\\ \\mathrm{W}\\).",
            "From current and resistance: \\(12^{2} = 144\\). Then \\(144 \\times 16\\ \\Omega = 2{,}304\\ \\mathrm{W}\\).",
            "The two forms match. \\(Z = \\frac{240\\ \\mathrm{V}}{12\\ \\mathrm{A}} = 20\\ \\Omega\\), and \\(R/Z = 16/20 = 0.80\\), which is the power factor used above."
          ]
        },
        {
          title: "Power factor identities",
          badge: "sheet",
          formulas: ["\\(\\cos \\theta = \\frac{R}{Z} = \\mathrm{PF} = \\frac{W}{\\mathrm{VA}} = \\frac{\\mathrm{kW}}{\\mathrm{kVA}}\\)"],
          variables: [
            ["\\(\\theta\\)", "angle between voltage and current"],
            ["\\(R\\)", "resistance, in ohms"],
            ["\\(Z\\)", "impedance, in ohms"],
            ["PF", "power factor, a decimal from 0 to 1 in these examples"],
            ["\\(W\\)", "watts, real power"],
            ["VA", "volt-amperes, apparent power"],
            ["kW and kVA", "the same two quantities in thousands"]
          ],
          field: "These are one ratio written five ways. \\(R/Z\\) comes from the impedance triangle. Watts over volt-amperes is what the meters say. kW over kVA is that ratio with the thousands already divided out. Use it to turn a watt reading and a volt-ampere reading into power factor, or to check a reported power factor against R and Z.",
          example: "A series branch has \\(R = 3\\ \\Omega\\) and \\(Z = 5\\ \\Omega\\). Current is 10 A.",
          steps: [
            "\\(\\cos \\theta = R/Z = \\frac{3\\ \\Omega}{5\\ \\Omega} = 0.60\\).",
            "\\(V = I \\times Z = 10\\ \\mathrm{A} \\times 5\\ \\Omega = 50\\ \\mathrm{V}\\).",
            "\\(\\mathrm{VA} = 50\\ \\mathrm{V} \\times 10\\ \\mathrm{A} = 500\\ \\mathrm{VA} = 0.500\\ \\mathrm{kVA}\\).",
            "\\(W = I^{2} \\times R = 100 \\times 3\\ \\Omega = 300\\ \\mathrm{W} = 0.300\\ \\mathrm{kW}\\).",
            "\\(\\mathrm{PF} = \\frac{300\\ \\mathrm{W}}{500\\ \\mathrm{VA}} = 0.60\\).",
            "\\(\\mathrm{kW}/\\mathrm{kVA} = \\frac{0.300}{0.500} = 0.60\\). All five names are 0.60."
          ]
        }
      ]
    },
    {
      id: "three-phase",
      jump: "Three-phase",
      title: "Three-phase power and voltage unbalance",
      cards: [
        {
          title: "Three-phase power",
          badge: "sheet",
          formulas: ["\\(\\mathrm{VA} = \\sqrt{3} \\times V \\times I\\)", "\\(\\mathrm{kW} = \\mathrm{kVA} \\times \\mathrm{PF}\\)"],
          variables: [
            ["kVA", "three-phase apparent power"],
            ["kW", "three-phase real power"],
            ["\\(V_{\\mathrm{LL}}\\)", "line-to-line voltage, in volts"],
            ["\\(I\\)", "line current, in amperes"],
            ["PF", "power factor as a decimal"],
            ["\\(\\sqrt{3}\\)", "1.732 in these examples, for a balanced load"]
          ],
          field: "The official sheet prints three-phase VA as \\(\\sqrt{3} \\times V \\times I\\), and real power as kVA times power factor. Divide VA by 1000 when you want kVA. The \\(\\sqrt{3}\\) is required because line-to-line voltage is not the phase voltage. Use it for a load check from a clamp meter and a line-to-line voltage. Leave \\(\\sqrt{3}\\) out and you report the single-phase product. When you only have kW and kVA, the kvar square root is not printed. That identity is on the math study page.",
          example: "A balanced 480 V load draws 100 A. Power factor is 0.80. \\(\\sqrt{3} = 1.732\\).",
          steps: [
            "\\(\\sqrt{3} \\times V_{\\mathrm{LL}} = 1.732 \\times 480\\ \\mathrm{V} = 831.36\\).",
            "\\(831.36 \\times 100\\ \\mathrm{A} = 83{,}136\\).",
            "\\(\\mathrm{kVA} = \\frac{83{,}136}{1{,}000} = 83.136\\ \\mathrm{kVA}\\).",
            "At a power factor of 1.00, kW equals that kVA: 83.136 kW, or 83.1 kW to one decimal.",
            "At 0.80 PF, \\(\\mathrm{kW} = 83.136 \\times 0.80 = 66.5088\\ \\mathrm{kW}\\), which rounds to 66.509 kW.",
            "Drop \\(\\sqrt{3}\\) and the unity-power-factor product is \\(\\frac{480 \\times 100}{1{,}000} = 48.0\\ \\mathrm{kW}\\). That is the single-phase figure, not the three-phase load."
          ]
        },
        {
          title: "Full-load current from kVA",
          badge: "memorize",
          formulas: ["\\(I_{\\mathrm{FL}} = \\frac{\\mathrm{kVA} \\times 1000}{\\sqrt{3} \\times V_{\\mathrm{LL}}}\\)"],
          variables: [
            ["\\(I_{\\mathrm{FL}}\\)", "full-load line current, in amperes"],
            ["kVA", "three-phase apparent power at the rated voltage"],
            ["\\(V_{\\mathrm{LL}}\\)", "rated line-to-line voltage, in volts"],
            ["1000", "turns kVA into volt-amperes"],
            ["\\(\\sqrt{3}\\)", "1.732 here, for a balanced three-phase load"]
          ],
          field: "The sheet prints \\(\\mathrm{VA} = \\sqrt{3} \\times V \\times I\\). It does not print this card\u2019s solved-for-current line, so the rearrangement is one you do. The 1000 turns kVA back into volt-amperes. Use it to turn a transformer nameplate into amperes before you talk about loading or about fault current.",
          example: "A 1,500 kVA transformer rated 480 V line-to-line. \\(\\sqrt{3} = 1.732\\).",
          steps: [
            "\\(\\text{Volt-amperes} = 1{,}500\\ \\mathrm{kVA} \\times 1{,}000 = 1{,}500{,}000\\ \\mathrm{VA}\\).",
            "\\(\\sqrt{3} \\times V_{\\mathrm{LL}} = 1.732 \\times 480\\ \\mathrm{V} = 831.36\\ \\mathrm{V}\\).",
            "\\(I_{\\mathrm{FL}} = \\frac{1{,}500{,}000}{831.36} = 1{,}804.27\\ \\mathrm{A}\\).",
            "Check: \\(831.36 \\times 1{,}804 = 1{,}499{,}773.44\\). The remainder is \\(1{,}500{,}000 - 1{,}499{,}773.44 = 226.56\\), and \\(\\frac{226.56}{831.36} = 0.2725\\). So 1,804.27 A, which is 1,804 A to the nearest ampere."
          ]
        },
        {
          title: "Voltage unbalance",
          badge: "memorize",
          formulas: ["\\(\\%\\ \\text{unbalance} = \\left(\\frac{\\text{maximum deviation from the average}}{\\text{average}}\\right) \\times 100\\)"],
          variables: [
            ["average", "the sum of the three line-to-line voltages, divided by 3, in volts"],
            ["deviation", "how far one line-to-line voltage sits from that average, in volts. Use the absolute value."],
            ["maximum deviation", "the largest of those three gaps"]
          ],
          field: "Average the three line-to-line voltages, then see how far the worst one sits from that average. The percent is that gap divided by the average. This is the NEMA definition used on motor buses. It is not (highest \u2212 lowest) divided by the highest. If the equipment section states a limit, see the ATS table.",
          example: "Line-to-line readings are 478 V, 482 V, and 471 V.",
          steps: [
            "\\(\\text{Sum} = 478 + 482 + 471 = 1{,}431\\ \\mathrm{V}\\).",
            "\\(\\text{Average} = \\frac{1{,}431}{3} = 477\\ \\mathrm{V}\\).",
            "Deviations: \\(478 - 477 = 1\\ \\mathrm{V}\\), \\(482 - 477 = 5\\ \\mathrm{V}\\), and \\(477 - 471 = 6\\ \\mathrm{V}\\).",
            "The largest deviation is 6 V.",
            "\\(\\frac{6}{477} \\times 100 = 1.258\\%\\), which rounds to 1.26%."
          ]
        }
      ]
    },
    {
      id: "transformers",
      jump: "Transformers",
      title: "Transformers",
      cards: [
        {
          title: "Turns ratio and current ratio",
          badge: "memorize",
          formulas: ["\\(\\frac{V_{p}}{V_{s}} = \\frac{N_{p}}{N_{s}} = \\frac{I_{s}}{I_{p}}\\)"],
          variables: [
            ["\\(V_{p}\\) and \\(V_{s}\\)", "primary and secondary voltage, as a matching pair (line-to-line with line-to-line, or winding with winding)"],
            ["\\(N_{p}\\) and \\(N_{s}\\)", "primary and secondary turns"],
            ["\\(I_{p}\\) and \\(I_{s}\\)", "primary and secondary current, in amperes"],
            ["ratio", "the ideal-transformer ratio. Current sits in the opposite direction from voltage."]
          ],
          field: "On an ideal transformer the voltage ratio and the turns ratio are the same number, and the currents sit in the opposite ratio so both windings carry the same volt-amperes. The low-voltage winding carries the higher current. Use the voltage ratio as the calculated turns ratio for a TTR test, and the current ratio as a check on load amperes. Compare line-to-line with line-to-line. Mixing in a line-to-neutral voltage invents a \\(\\sqrt{3}\\) the nameplate does not have.",
          example: "Nameplate 13,800 V to 480 V. Primary current is 10 A. Treat the transformer as ideal.",
          steps: [
            "\\(480 \\times 28 = 13{,}440\\). The remainder is \\(13{,}800 - 13{,}440 = 360\\). Then \\(\\frac{360}{480} = 0.75\\).",
            "\\(\\text{Turns ratio} = \\frac{13{,}800}{480} = 28.75\\).",
            "\\(\\text{Secondary current} = 10\\ \\mathrm{A} \\times 28.75 = 287.5\\ \\mathrm{A}\\).",
            "Check the volt-amperes: \\(13{,}800\\ \\mathrm{V} \\times 10\\ \\mathrm{A} = 138{,}000\\ \\mathrm{VA}\\), and \\(\\frac{138{,}000}{480\\ \\mathrm{V}} = 287.5\\ \\mathrm{A}\\)."
          ]
        },
        {
          title: "Percent impedance and fault current",
          badge: "memorize",
          formulas: ["\\(Z_{\\mathrm{pu}} = \\frac{\\%Z}{100}\\)", "\\(I_{\\mathrm{SC}} = \\frac{I_{\\mathrm{FL}}}{Z_{\\mathrm{pu}}}\\)"],
          variables: [
            ["\\(\\%Z\\)", "nameplate percent impedance"],
            ["\\(Z_{\\mathrm{pu}}\\)", "that percent written as a decimal. 5.75% is 0.0575."],
            ["\\(I_{\\mathrm{FL}}\\)", "full-load current at the voltage you are using, in amperes"],
            ["\\(I_{\\mathrm{SC}}\\)", "approximate bolted-fault current, in amperes, from the transformer alone"]
          ],
          field: "Percent impedance is the percent of rated voltage that pushes full-load current through one winding with the other winding shorted. For a stiff source, ignoring the cable, available fault current is full-load current divided by that percent as a decimal. Use it as a quick estimate of what the transformer can feed into a bolted fault. It is not a coordination study. Divide by the decimal. Multiplying by the percent number, or dividing by the percent number, is the usual miss.",
          example: "The 1,500 kVA, 480 V transformer above, with \\(I_{\\mathrm{FL}}\\) taken as 1,804 A, and a nameplate impedance of 5.75%.",
          steps: [
            "\\(Z_{\\mathrm{pu}} = \\frac{5.75}{100} = 0.0575\\).",
            "\\(I_{\\mathrm{SC}} = \\frac{1{,}804\\ \\mathrm{A}}{0.0575} = 31{,}374\\ \\mathrm{A}\\).",
            "\\(31{,}374\\ \\mathrm{A} = 31.4\\ \\mathrm{kA}\\) to three figures.",
            "Check: \\(0.0575 \\times 31{,}374 = 1{,}804.005\\ \\mathrm{A}\\).",
            "Dividing by 5.75 instead gives \\(\\frac{1{,}804}{5.75} = 313.7\\ \\mathrm{A}\\). Multiplying by 5.75 gives \\(1{,}804 \\times 5.75 = 10{,}373\\ \\mathrm{A}\\), about 10.4 kA. Neither one is the fault current."
          ]
        },
        {
          title: "Turns-ratio percent error",
          badge: "memorize",
          formulas: ["\\(\\%\\ \\text{ratio error} = \\frac{\\text{measured} - \\text{calculated}}{\\text{calculated}} \\times 100\\)"],
          variables: [
            ["calculated", "the ratio you computed from the nameplate voltages"],
            ["measured", "the ratio the test set reported"]
          ],
          field: "Same percent-change shape as the accuracy formula on the sheet, used on a turns-ratio test. Calculated is the nameplate ratio. Measured is what the set reported. A small gap in the ratio can be a larger percent than it looks. Compare the percent with the allowance for that transformer. See the ATS table.",
          example: "Calculated ratio 28.75, from \\(\\frac{13{,}800\\ \\mathrm{V}}{480\\ \\mathrm{V}}\\). The set measures 28.95.",
          steps: [
            "\\(\\text{Difference} = 28.95 - 28.75 = 0.20\\).",
            "\\(\\frac{0.20}{28.75} = 0.0069565\\).",
            "\\(0.0069565 \\times 100 = 0.69565\\%\\), which rounds to 0.696%, or 0.70% to two decimal places."
          ]
        }
      ]
    },
    {
      id: "cts",
      jump: "CTs",
      title: "Current transformers",
      cards: [
        {
          title: "CT ratio and secondary current",
          badge: "memorize",
          formulas: ["\\(I_{s} = I_{p} \\times \\left(\\frac{\\text{rated secondary}}{\\text{rated primary}}\\right)\\)"],
          variables: [
            ["\\(I_{p}\\)", "primary current, in amperes"],
            ["\\(I_{s}\\)", "secondary current, in amperes"],
            ["rated primary", "the nameplate primary, such as 600 in a 600:5"],
            ["rated secondary", "the nameplate secondary, usually 5 A or 1 A"]
          ],
          field: "Secondary current is primary current scaled by the nameplate ratio. A 600:5 has a ratio of 120, so you divide primary amperes by 120. Use it to predict the relay or meter reading during a primary injection or under a known load. Polarity is a separate check. The ratio arithmetic does not prove the polarity marks.",
          example: "A 600:5 CT with 240 A in the primary.",
          steps: [
            "\\(\\text{Ratio} = \\frac{600}{5} = 120\\).",
            "\\(I_{s} = \\frac{240\\ \\mathrm{A}}{120} = 2.0\\ \\mathrm{A}\\).",
            "Check: \\(240 \\times \\left(\\frac{5}{600}\\right) = \\frac{1{,}200}{600} = 2.0\\ \\mathrm{A}\\)."
          ]
        }
      ]
    },
    {
      id: "motors",
      jump: "Motors",
      title: "Motors",
      cards: [
        {
          title: "Horsepower in watts",
          badge: "sheet",
          formulas: ["\\(1\\ \\mathrm{hp} = 746\\ \\mathrm{W}\\)"],
          variables: [
            ["hp", "shaft output, in horsepower. This is not watts drawn from the line."],
            ["746", "watts in one horsepower, printed on the official sheet"]
          ],
          field: "The official sheet prints \\(1\\ \\mathrm{hp} = 746\\ \\mathrm{W}\\). That is shaft output, not the watts the line has to supply. Efficiency and power factor are still yours. The line-current formula that includes them is the next card.",
          example: "A shaft is rated 25 hp.",
          steps: [
            "\\(25 \\times 746 = 18{,}650\\ \\mathrm{W}\\) of shaft output.",
            "That 18,650 W is not yet line input. Divide by efficiency before you turn it into current."
          ]
        },
        {
          title: "Motor line current from horsepower",
          badge: "memorize",
          formulas: [
            "\\(I = \\frac{\\mathrm{hp} \\times 746}{\\sqrt{3} \\times V_{\\mathrm{LL}} \\times \\text{efficiency} \\times \\mathrm{PF}}\\)"
          ],
          variables: [
            ["hp", "shaft output, in horsepower. This is not watts drawn from the line."],
            ["746", "watts in one horsepower"],
            ["\\(V_{\\mathrm{LL}}\\)", "line-to-line voltage, in volts"],
            ["efficiency", "output divided by input, as a decimal. 95% is 0.95."],
            ["PF", "power factor, as a decimal"],
            ["\\(I\\)", "line current, in amperes, for a three-phase motor"],
            ["\\(\\sqrt{3}\\)", "1.732 here. Drop it for a single-phase motor."]
          ],
          field: "Nameplate horsepower is shaft output. The 746 W per horsepower and the three-phase VA line are on the sheet. Efficiency is not, so this combined current formula is one you build. The line has to supply the output plus the losses, which is why efficiency is in the denominator, and it has to supply the reactive part, which is why power factor is there too. Use this for a three-phase motor when you have horsepower, voltage, efficiency, and power factor, and the ampere line of the nameplate is not in front of you. A single-phase motor uses the same relationship without the \\(\\sqrt{3}\\).",
          example: "A three-phase motor, 25 hp, 460 V, efficiency 0.95, power factor 0.88. \\(\\sqrt{3} = 1.732\\).",
          steps: [
            "\\(\\text{Shaft output} = 25 \\times 746 = 18{,}650\\ \\mathrm{W}\\).",
            "\\(\\text{Input power} = \\frac{18{,}650}{0.95} = 19{,}631.58\\ \\mathrm{W}\\). Check: \\(0.95 \\times 19{,}631.58 = 18{,}650.00\\ \\mathrm{W}\\).",
            "\\(\\sqrt{3} \\times V_{\\mathrm{LL}} = 1.732 \\times 460 = 796.72\\).",
            "\\(796.72 \\times 0.88 = 701.1136\\), which is 701.11 to two decimals.",
            "\\(I = \\frac{19{,}631.58\\ \\mathrm{W}}{701.11\\ \\mathrm{V}} = 28.00\\ \\mathrm{A}\\).",
            "Check: \\(701.11 \\times 28.00 = 19{,}631.08\\ \\mathrm{W}\\), which is 0.50 W under the input, so the current is 28.00 A."
          ]
        },
        {
          title: "Motor torque",
          badge: "sheet",
          formulas: ["\\(\\text{Torque} = \\frac{33{,}000 \\times \\mathrm{hp}}{6.28 \\times \\mathrm{rpm}}\\)"],
          variables: [
            ["Torque", "shaft torque, in pound-feet"],
            ["hp", "shaft horsepower"],
            ["33,000", "foot-pounds per minute in one horsepower"],
            ["6.28", "the sheet\u2019s stand-in for \\(2 \\pi\\)"],
            ["rpm", "shaft speed, in revolutions per minute"]
          ],
          field: "The official sheet prints this torque line next to \\(1\\ \\mathrm{hp} = 746\\ \\mathrm{W}\\). The 6.28 is \\(2 \\pi\\) rounded to three figures, so the result matches the usual \\(\\frac{5{,}252 \\times \\mathrm{hp}}{\\mathrm{rpm}}\\) form. Use it when a question gives horsepower and speed and asks for pound-feet. It is shaft torque, not the bolt torque in a mechanical table.",
          example: "10 hp at 1,800 rpm.",
          steps: [
            "\\(6.28 \\times 1{,}800 = 11{,}304\\).",
            "\\(33{,}000 \\times 10 = 330{,}000\\).",
            "\\(\\frac{330{,}000}{11{,}304} = 29.19\\), which is 29.2 lb-ft."
          ]
        }
      ]
    },
    {
      id: "official-rest",
      jump: "Sheet, cont.",
      title: "More lines on the official sheet",
      banner: "On the official sheet",
      cards: [
        {
          title: "Balanced delta and wye",
          badge: "sheet",
          formulas: [
            "Delta: \\(I_{\\mathrm{line}} = 1.732 \\times I_{\\mathrm{phase}}\\), \\(V_{\\mathrm{line}} = V_{\\mathrm{phase}}\\)",
            "Wye: \\(I_{\\mathrm{line}} = I_{\\mathrm{phase}}\\), \\(V_{\\mathrm{line}} = 1.732 \\times V_{\\mathrm{phase}}\\)"
          ],
          variables: [
            ["\\(I_{\\mathrm{line}}\\) and \\(I_{\\mathrm{phase}}\\)", "line current and the current in one winding, in amperes"],
            ["\\(V_{\\mathrm{line}}\\) and \\(V_{\\mathrm{phase}}\\)", "line-to-line voltage and the voltage across one winding, in volts"],
            ["1.732", "the sheet\u2019s decimal for \\(\\sqrt{3}\\) on these two lines"]
          ],
          field: "Printed for a balanced delta and a balanced wye. In delta the line current is the larger one and the line voltage is the phase voltage. In wye the line current is the phase current and the line voltage is 1.732 times the phase voltage. That wye voltage line is the same relationship as \\(V_{\\mathrm{LL}} = \\sqrt{3} \\times V_{\\mathrm{LN}}\\).",
          example: "A balanced delta winding carries 10 A per phase. A balanced wye measures 277 V from line to neutral.",
          steps: [
            "\\(\\text{Delta line current} = 1.732 \\times 10\\ \\mathrm{A} = 17.32\\ \\mathrm{A}\\). Delta line voltage equals the phase voltage.",
            "\\(\\text{Wye line voltage} = 1.732 \\times 277\\ \\mathrm{V} = 479.8\\ \\mathrm{V}\\), about 480 V. Wye line current equals the phase current."
          ]
        },
        {
          title: "Resistance per 1000 ft",
          badge: "sheet",
          formulas: [
            "\\(R_{\\text{per}\\,1000\\,\\text{ft}} = R_{\\text{measured}} \\times \\frac{1000}{L}\\)",
            "\\(R_{\\text{run}} = R_{\\text{per}\\,1000\\,\\text{ft}} \\times \\frac{L}{1000}\\)"
          ],
          variables: [
            ["\\(R_{\\text{measured}}\\)", "the ohms you read on the run"],
            ["\\(L\\)", "the length of the conductor run, in feet"],
            ["\\(R_{\\text{per}\\,1000\\,\\text{ft}}\\)", "the resistance scaled to 1000 ft, the way conductor tables list it"],
            ["\\(R_{\\text{run}}\\)", "the resistance you expect for a run of length \\(L\\)"]
          ],
          field: "This length correction converts between ohms per 1000 ft and the ohms of an actual run. To compare a reading with a table, multiply the measured ohms by 1000 and divide by the run length in feet. To predict a run from a table value, multiply by the run length and divide by 1000. It is not the copper temperature correction. 234.5 is still one you memorize.",
          example: "A 500 ft run measures 0.20 \u03a9. Separately, predict a 250 ft run of the same conductor.",
          steps: [
            "\\(R_{\\text{per}\\,1000\\,\\text{ft}} = 0.20\\ \\Omega \\times \\frac{1000}{500} = 0.40\\ \\Omega\\) per 1000 ft.",
            "\\(R_{\\text{run}} = 0.40\\ \\Omega \\times \\frac{250}{1000} = 0.10\\ \\Omega\\) for the 250 ft run."
          ]
        },
        {
          title: "Capacitance and capacitor kvar",
          badge: "sheet",
          formulas: [
            "\\(C = \\frac{\\mathrm{VAR}}{2 \\times \\pi \\times f \\times V^{2}}\\)",
            "\\(\\mathrm{kVAR} = \\frac{\\mathrm{kV}^{2} \\times 1000}{X_{C}}\\)"
          ],
          variables: [
            ["\\(C\\)", "capacitance, in farads"],
            ["VAR", "reactive power, in vars"],
            ["\\(V\\)", "voltage across the capacitor, in volts"],
            ["kV", "that same voltage, in kilovolts"],
            ["\\(X_{C}\\)", "capacitive reactance, in ohms"],
            ["\\(f\\)", "frequency, in hertz"]
          ],
          field: "Both lines are on the official sheet. The first turns a var reading and a voltage into farads. The second turns kilovolts and capacitive reactance into kvar. Microfarads are still a prefix you apply yourself.",
          example: "10,000 var at 480 V and 60 Hz. Separately, \\(X_{C} = 23.04\\ \\Omega\\) at 0.48 kV.",
          steps: [
            "\\(V^{2} = 480 \\times 480 = 230{,}400\\).",
            "\\(2 \\times \\pi \\times 60 = 376.99\\).",
            "\\(376.99 \\times 230{,}400 = 86{,}858{,}000\\), to the nearest thousand.",
            "\\(C = \\frac{10{,}000}{86{,}858{,}000} = 0.0001151\\ \\mathrm{F}\\), about 115 \u00b5F.",
            "\\(\\mathrm{kVAR} = \\frac{0.48^{2} \\times 1000}{23.04}\\). \\(0.48^{2} = 0.2304\\). Then \\(0.2304 \\times 1000 = 230.4\\), and \\(\\frac{230.4}{23.04} = 10\\ \\mathrm{kvar}\\)."
          ]
        },
        {
          title: "Capacitor kvar at another voltage",
          badge: "sheet",
          formulas: ["\\(\\mathrm{kVAR}_{1} = \\mathrm{kVAR}_{2} \\times \\left(\\frac{\\mathrm{kV}_{1}}{\\mathrm{kV}_{2}}\\right)^{2}\\)"],
          variables: [
            ["\\(\\mathrm{kVAR}_{2}\\)", "nameplate kvar at the rated voltage kV2"],
            ["\\(\\mathrm{kV}_{1}\\)", "the voltage you actually apply, in kilovolts"],
            ["\\(\\mathrm{kVAR}_{1}\\)", "kvar delivered at kV1"]
          ],
          field: "Printed capacitor conversion. kvar moves with the square of the voltage. Use the same units on both kilovolt numbers. A lower applied voltage delivers less than nameplate kvar.",
          example: "A 100 kvar capacitor rated 4.16 kV, energized at 4.00 kV.",
          steps: [
            "\\(\\frac{4.00}{4.16} = 0.9615\\).",
            "\\(0.9615^{2} = 0.9245\\).",
            "\\(100 \\times 0.9245 = 92.45\\), about 92.4 kvar."
          ]
        },
        {
          title: "Series resonance",
          badge: "sheet",
          formulas: ["\\(f = \\frac{1}{2 \\times \\pi \\times \\sqrt{L \\times C}}\\)"],
          variables: [
            ["\\(f\\)", "resonant frequency, in hertz"],
            ["\\(L\\)", "inductance, in henries"],
            ["\\(C\\)", "capacitance, in farads"],
            ["\\(\\pi\\)", "the pi key on the calculator"]
          ],
          field: "The official sheet prints the series resonant frequency. L is henries and C is farads. Leaving a micro prefix on C makes the frequency come out far too low.",
          example: "\\(L = 0.20\\ \\mathrm{H}\\) and \\(C = 50\\ \\mu\\mathrm{F}\\). 50 \u00b5F is 0.000050 F.",
          steps: [
            "\\(L \\times C = 0.20 \\times 0.000050 = 0.000010\\).",
            "\\(\\sqrt{0.000010} = 0.003162\\).",
            "\\(2 \\times \\pi \\times 0.003162 = 0.01987\\).",
            "\\(f = \\frac{1}{0.01987} = 50.3\\ \\mathrm{Hz}\\)."
          ]
        },
        {
          title: "Machine frequency",
          badge: "sheet",
          formulas: ["\\(f = \\frac{P \\times n_{s}}{120}\\)"],
          variables: [
            ["\\(f\\)", "frequency, in hertz"],
            ["\\(P\\)", "number of poles"],
            ["\\(n_{s}\\)", "synchronous speed, in revolutions per minute"],
            ["120", "the sheet\u2019s constant on this line"]
          ],
          field: "Printed machine frequency. Poles times synchronous rpm, divided by 120. Use it to go from a nameplate speed and pole count to hertz, or to check that an 1800 rpm machine on 60 Hz is a 4-pole machine.",
          example: "4 poles, 1,800 rpm synchronous.",
          steps: [
            "\\(4 \\times 1{,}800 = 7{,}200\\).",
            "\\(\\frac{7{,}200}{120} = 60\\ \\mathrm{Hz}\\)."
          ]
        },
        {
          title: "Watthour constant",
          badge: "sheet",
          formulas: ["Kh: watthours per disk revolution", "With CTs or PTs, use the primary \\(K_{h}\\)"],
          variables: [
            ["\\(K_{h}\\)", "watthour constant. One revolution of the disk stands for this many watthours."],
            ["primary \\(K_{h}\\)", "the constant for energy on the primary side when instrument transformers feed the meter"]
          ],
          field: "The official sheet states this as a note, not as one algebra line. \\(K_{h}\\) is the watthours counted by a single turn of the disk. When the meter is fed through instrument transformers, the primary constant is the one for energy in the primary circuit. The sheet does not print the CT ratio formula. That ratio is still one you remember.",
          example: "A meter \\(K_{h}\\) is 7.2 watthours per revolution, and the disk makes 10 revolutions.",
          steps: [
            "\\(\\text{Energy at the meter} = 7.2 \\times 10 = 72\\) watthours.",
            "If CTs or PTs are in the circuit, 72 watthours is not yet the primary energy. Use the primary \\(K_{h}\\) for the primary circuit."
          ]
        }
      ]
    },
    {
      id: "insulation",
      jump: "Insulation",
      title: "Insulation",
      cards: [
        {
          title: "Polarization index and DAR",
          badge: "memorize",
          formulas: ["\\(\\mathrm{PI} = \\frac{R\\ \\text{at 10 min}}{R\\ \\text{at 1 min}}\\)", "\\(\\mathrm{DAR} = \\frac{R\\ \\text{at 60 s}}{R\\ \\text{at 30 s}}\\)"],
          variables: [
            ["PI", "polarization index, a ratio with no units"],
            ["DAR", "dielectric absorption ratio, a ratio with no units"],
            ["\\(R\\)", "insulation resistance from the same megohmmeter run, usually in megohms. The later reading is the numerator."]
          ],
          field: "Polarization index is the 10-minute insulation resistance divided by the 1-minute reading. Dielectric absorption ratio is the 60-second reading divided by the 30-second reading. Both come from one DC test, later reading on top. Use the ratio to see whether the insulation resistance is still climbing, which one spot reading does not show. Do not flip the fraction. What counts as acceptable depends on the equipment. See the ATS table.",
          example: "One winding reads 400 M\u03a9 at 1 minute and 1,000 M\u03a9 at 10 minutes. On a shorter test the same winding reads 160 M\u03a9 at 30 seconds and 200 M\u03a9 at 60 seconds.",
          steps: [
            "\\(\\mathrm{PI} = \\frac{1{,}000\\ \\mathrm{M}\\Omega}{400\\ \\mathrm{M}\\Omega} = 2.50\\).",
            "\\(\\mathrm{DAR} = \\frac{200\\ \\mathrm{M}\\Omega}{160\\ \\mathrm{M}\\Omega} = 1.25\\).",
            "Flipped, those ratios would be 0.40 and 0.80. That puts the earlier reading on top, which is the wrong direction."
          ]
        },
        {
          title: "Insulation resistance and temperature",
          badge: "memorize",
          thumb: true,
          formulas: ["Rule of thumb: \u00d7 2 for each 10 \u00b0C cooler", "Rule of thumb: \u00d7 1/2 for each 10 \u00b0C hotter"],
          variables: [
            ["10 \u00b0C", "one step of insulation temperature, not a winding-resistance correction"],
            ["\u00d7 2 or \u00d7 1/2", "the rough change in megohms for that step. This is a rule of thumb, not a table factor."]
          ],
          field: "This is a rule of thumb, not a number from the standard. Insulation resistance falls as the insulation gets hotter: about half for each 10 \u00b0C rise, and about double for each 10 \u00b0C drop. Use it to judge whether a megohm change is about temperature or about the insulation. It is not exact, and it is not the same factor for oil, solid insulation, and machines. When the report needs a corrected value, use the correction tables in the standard. See the ATS table. Do not put a megohmmeter reading through the copper formula. Hotter insulation reads lower megohms, which is the opposite of a copper winding.",
          example: "A winding reads 800 M\u03a9 at 40 \u00b0C. Estimate the 20 \u00b0C value with the rule of thumb only.",
          steps: [
            "From 40 \u00b0C to 30 \u00b0C is one step cooler, so double: \\(800\\ \\mathrm{M}\\Omega \\times 2 = 1{,}600\\ \\mathrm{M}\\Omega\\).",
            "From 30 \u00b0C to 20 \u00b0C is a second step, so double again: \\(1{,}600\\ \\mathrm{M}\\Omega \\times 2 = 3{,}200\\ \\mathrm{M}\\Omega\\).",
            "The other way, a reading taken 10 \u00b0C hotter than 40 \u00b0C would be about half of 800 M\u03a9, or 400 M\u03a9, by this same rule of thumb.",
            "For a report, replace this estimate with the factor in the standard's correction table."
          ]
        },
        {
          title: "Percent power factor and dissipation factor",
          badge: "memorize",
          formulas: [
            "\\(\\%\\mathrm{PF} = \\left(\\frac{W}{V \\times I}\\right) \\times 100\\)",
            "\\(\\mathrm{PF} = \\cos \\theta = \\sin \\delta\\)",
            "\\(\\mathrm{DF} = \\tan \\delta = \\frac{\\mathrm{PF}}{\\sqrt{1 - \\mathrm{PF}^{2}}}\\)"
          ],
          variables: [
            ["%PF", "insulation power factor, in percent"],
            ["\\(W\\)", "watts measured by the test set"],
            ["\\(V\\)", "test voltage, in volts"],
            ["\\(I\\)", "test current, in amperes"],
            ["\\(\\theta\\)", "angle between the test voltage and the current"],
            ["\\(\\delta\\)", "loss angle, the complement of \\(\\theta\\), so \\(\\delta = 90^{\\circ} - \\theta\\)"],
            ["DF", "dissipation factor, \\(\\tan \\delta\\). In the square-root line, PF is the decimal, not the percent."]
          ],
          field: "Watts over volt-amperes is the power-factor line on the official sheet. The percent, the loss angle, and dissipation factor are not printed, so this card stays in the memorize set. Percent power factor is real watts divided by volt-amperes, times 100. Dissipation factor is the tangent of the loss angle. On a good specimen both percents are small and nearly the same number. Use them on an insulation power-factor set and on a tan-delta cable set. Liquid-filled results get a temperature correction before a comparison, and that factor is a table. See the ATS table. A tan-delta figure published in thousandths is not already a percent.",
          example: "Drill numbers, chosen so the square root is obvious, not a specimen you would accept: 10,000 V, 0.00300 A, and 6.00 W.",
          steps: [
            "\\(\\text{Volt-amperes} = 10{,}000\\ \\mathrm{V} \\times 0.00300\\ \\mathrm{A} = 30.0\\ \\mathrm{VA}\\).",
            "\\(\\mathrm{PF} = \\frac{6.00\\ \\mathrm{W}}{30.0\\ \\mathrm{VA}} = 0.200\\).",
            "\\(\\%\\mathrm{PF} = 0.200 \\times 100 = 20.0\\%\\).",
            "\\(\\mathrm{PF}^{2} = 0.040\\), so \\(1 - \\mathrm{PF}^{2} = 0.960\\), and \\(\\sqrt{0.960} = 0.9798\\).",
            "\\(\\mathrm{DF} = \\frac{0.200}{0.9798} = 0.2041\\), which is 20.4%.",
            "At a field-sized decimal the gap closes. \\(\\mathrm{PF} = 0.005\\) gives \\(\\mathrm{DF} = \\frac{0.005}{\\sqrt{1 - 0.000025}} = 0.005000\\), so both are 0.500%."
          ]
        }
      ]
    },
    {
      id: "temperature",
      jump: "Temperature",
      title: "Temperature",
      cards: [
        {
          title: "Winding resistance temperature correction",
          badge: "memorize",
          formulas: [
            "Copper: \\(R_{2} = \\frac{R_{1} \\times (234.5 + T_{2})}{234.5 + T_{1}}\\)",
            "Aluminum: \\(R_{2} = \\frac{R_{1} \\times (225 + T_{2})}{225 + T_{1}}\\)"
          ],
          variables: [
            ["\\(R_{1}\\)", "resistance you measured, in ohms"],
            ["\\(T_{1}\\)", "temperature of that measurement, in \u00b0C"],
            ["\\(R_{2}\\)", "resistance corrected to T2, in ohms"],
            ["\\(T_{2}\\)", "temperature you are correcting to, in \u00b0C"],
            ["234.5", "copper constant, in \u00b0C"],
            ["225", "aluminum constant, in \u00b0C"]
          ],
          field: "Copper and aluminum resistance rise almost in a straight line with temperature. Correct the field ohms to the temperature of the number you are comparing them with, or a cold winding looks low and a hot winding looks high. Both temperatures are Celsius. Use this on transformer, motor, and coil winding-resistance tests. It corrects the metal. It does not correct insulation resistance.",
          example: "A copper winding measures 0.420 \u03a9 at 25 \u00b0C. Correct it to 75 \u00b0C. Then repeat the same two temperatures with the aluminum constant.",
          steps: [
            "Copper, new temperature: \\(234.5 + 75 = 309.5\\).",
            "Copper, measured temperature: \\(234.5 + 25 = 259.5\\).",
            "\\(0.420\\ \\Omega \\times 309.5 = 129.99\\).",
            "\\(\\frac{129.99}{259.5} = 0.5009\\ \\Omega\\), which rounds to 0.501 \u03a9.",
            "Flip the fraction and the correction runs the wrong way: \\(0.420 \\times 259.5 = 108.99\\), and \\(\\frac{108.99}{309.5} = 0.3521\\), which is 0.352 \u03a9. A hot winding should read higher, not lower.",
            "Aluminum, same temperatures: \\(\\frac{225 + 75}{225 + 25} = \\frac{300}{250} = 1.200\\).",
            "\\(0.420\\ \\Omega \\times 1.200 = 0.504\\ \\Omega\\)."
          ]
        },
        {
          title: "Celsius, Fahrenheit, and a temperature rise",
          badge: "memorize",
          formulas: [
            "\\({}^{\\circ}\\mathrm{F} = ({}^{\\circ}\\mathrm{C} \\times 1.8) + 32\\)",
            "\\({}^{\\circ}\\mathrm{C} = \\frac{{}^{\\circ}\\mathrm{F} - 32}{1.8}\\)",
            "\\(\\Delta {}^{\\circ}\\mathrm{F} = \\Delta {}^{\\circ}\\mathrm{C} \\times 1.8\\)",
            "\\(\\Delta {}^{\\circ}\\mathrm{C} = \\frac{\\Delta {}^{\\circ}\\mathrm{F}}{1.8}\\)"
          ],
          variables: [
            ["\u00b0C and \u00b0F", "a temperature, which has a zero point"],
            ["\u0394\u00b0C and \u0394\u00b0F", "a rise or a difference, which does not"],
            ["1.8", "the size of one Celsius degree in Fahrenheit degrees. \\(9/5 = 1.8\\)."],
            ["32", "the offset between the two zero points. It belongs on a temperature. It does not belong on a rise."]
          ],
          field: "A temperature and a temperature rise convert differently. The 32 degree offset is the gap between the two zero points. A rise has no zero point, so the offset drops out and only the 1.8 scale factor remains. Going the other way, a rise in Fahrenheit divides by 1.8 and still does not use 32. Use this on infrared rises and on winding-temperature rises. Adding 32 to a rise turns it into a temperature and makes a mild rise look severe. If a limit is in play, see the ATS table.",
          example: "A reference point is 25 \u00b0C. A connection beside it runs 10 \u00b0C hotter.",
          steps: [
            "The reference as a temperature: \\(25 \\times 1.8 = 45\\), and \\(45 + 32 = 77\\,{}^{\\circ}\\mathrm{F}\\).",
            "Check the other direction: \\(\\frac{77 - 32}{1.8} = \\frac{45}{1.8} = 25\\,{}^{\\circ}\\mathrm{C}\\).",
            "A rise of 25 \u00b0C would be \\(25 \\times 1.8 = 45\\,{}^{\\circ}\\mathrm{F}\\), not 77 \u00b0F. The +32 is not part of a rise.",
            "The connection's rise is 10 \u00b0C. In Fahrenheit that rise is \\(10 \\times 1.8 = 18\\,{}^{\\circ}\\mathrm{F}\\).",
            "Treating the 10 \u00b0C rise as a temperature instead: \\(10 \\times 1.8 + 32 = 50\\,{}^{\\circ}\\mathrm{F}\\). That 50 \u00b0F is not the rise."
          ]
        }
      ]
    },
    {
      id: "cables",
      jump: "Cables",
      title: "Cables and hipot charging current",
      cards: [
        {
          title: "Capacitive charging current",
          badge: "memorize",
          formulas: ["\\(I_{c} = 2 \\times \\pi \\times f \\times C \\times V\\)"],
          variables: [
            ["\\(I_{c}\\)", "charging current, in amperes, for a sine wave"],
            ["\\(f\\)", "test frequency, in hertz"],
            ["\\(C\\)", "capacitance of the specimen, in farads"],
            ["\\(V\\)", "test voltage, in volts rms, for a sine wave"],
            ["\\(\\pi\\)", "the pi key on the calculator"]
          ],
          field: "A capacitor on a sine wave draws current equal to \\(2 \\pi f C V\\). A cable or a bus under an AC hipot is that capacitor, from the conductor to the shield or to ground. Use it to see the current the test set has to supply, and to tell charging current from a fault. Current is proportional to frequency, so the same cable at 0.1 Hz draws far less than it does at 60 Hz. The formula is for a sine wave. The voltage you are allowed to apply is in the ATS table.",
          example: "One conductor, 0.50 \u00b5F to the shield, energized at 10,000 V sine wave. 0.50 \u00b5F is 0.00000050 F. The 10,000 V is drill arithmetic, not a test voltage from a table.",
          steps: [
            "At 60 Hz, \\(2 \\times \\pi \\times 60 = 376.99\\).",
            "\\(376.99 \\times 0.00000050\\ \\mathrm{F} = 0.000188495\\).",
            "\\(0.000188495 \\times 10{,}000\\ \\mathrm{V} = 1.885\\ \\mathrm{A}\\).",
            "0.1 Hz is \\(\\frac{60}{0.1} = 600\\) times lower in frequency.",
            "\\(\\frac{1.885\\ \\mathrm{A}}{600} = 0.003142\\ \\mathrm{A}\\), which is 3.14 mA. Same cable, same voltage, milliamperes instead of amperes."
          ]
        }
      ]
    }
  ];

  function paragraphs(h, text) {
    return h("p", {}, text);
  }

  function renderCard(h, card) {
    var badges = [
      h("span", { class: "math-badge " + (card.badge === "sheet" ? "sheet" : "mem") },
        card.badge === "sheet" ? "ON NETA SHEET" : "MEMORIZE")
    ];
    if (card.thumb) badges.push(h("span", { class: "math-badge thumb" }, "RULE OF THUMB"));

    return h("article", { class: "panel formula" },
      h("div", { class: "formula-head" },
        h("h3", {}, card.title),
        h("div", { class: "math-badges" }, badges)
      ),
      card.formulas.map(function (line) { return h("p", { class: "eq" }, line); }),
      h("h4", {}, "Variables"),
      h("ul", { class: "vars" }, card.variables.map(function (pair) {
        return h("li", {}, h("b", {}, pair[0]), " \u2014 " + pair[1]);
      })),
      h("h4", {}, "In the field"),
      paragraphs(h, card.field),
      h("h4", {}, "Worked example"),
      h("p", { class: "example" }, card.example),
      h("ol", { class: "steps" }, card.steps.map(function (step) {
        return h("li", {}, step);
      }))
    );
  }

  function mount(app, h) {
    var jump = h("nav", { class: "math-jump", "aria-label": "Cheat sheet sections" },
      SECTIONS.map(function (sec) {
        return h("button", {
          type: "button",
          class: "btn small",
          onclick: function () {
            var node = document.getElementById(sec.id);
            if (node) node.scrollIntoView({ block: "start" });
          }
        }, sec.jump);
      })
    );

    app.append(
      h("p", { class: "kicker" }, "Formula sheet \u00b7 June 29, 2017"),
      h("h1", {}, "Math cheat sheet"),
      h("p", { class: "lede" }, "The certification exam shows the official NETA Electrical Formulae Sheet on screen, updated June 29, 2017. These badges follow that sheet. An older website PDF is an incomplete excerpt and stops before three-phase VA, horsepower, and the rest of the page. ON NETA SHEET is printed for you. MEMORIZE is the set you have to remember."),
      h("div", { class: "math-legend" },
        h("span", { class: "math-badge sheet" }, "ON NETA SHEET"),
        h("span", { class: "math-badge mem" }, "MEMORIZE")
      ),
      h("p", {}, "Each card has the formula, what the letters mean, when a field tester uses it, and one worked example. The numbers are drill arithmetic. This page does not set pass/fail limits. Where a limit exists, see the ATS table for the equipment in front of you."),
      h("p", {}, "Longer notes, including kvar and the parallel-resistor recipe, are on the math study page. Confirm what your sitting shows on NETA\u2019s exam-preparation page. The on-screen calculator is a TI-30XS. Set it to degrees before a cosine. These examples use \u221a3 = 1.732."),
      h("div", { class: "math-links" },
        h("a", { class: "btn primary", href: "#/study/math.md" }, "Math study page"),
        h("a", {
          class: "btn ghost",
          href: "https://www.netaworld.org/certification-exam/exam-preparation686",
          target: "_blank",
          rel: "noopener noreferrer"
        }, "NETA exam preparation")
      ),
      jump
    );

    SECTIONS.forEach(function (sec) {
      var blockKids = [];
      if (sec.banner) blockKids.push(h("p", { class: "kicker math-banner" }, sec.banner));
      var section = h("section", { class: "math-sec", id: sec.id },
        blockKids,
        h("h2", {}, sec.title)
      );
      sec.cards.forEach(function (card) { section.append(renderCard(h, card)); });
      app.append(section);
    });

    app.append(
      h("p", { class: "math-end" },
        h("button", {
          type: "button",
          class: "btn small",
          onclick: function () { window.scrollTo(0, 0); }
        }, "Back to top")
      )
    );
  }

  /* js/math-render.js owns window.NetaMath; the cheat sheet adds mount() to the same object. */
  global.NetaMath = global.NetaMath || {};
  global.NetaMath.mount = mount;
})(window);

# Power triangle {#power-triangle}

*Level: II*

The power triangle is the right triangle with real power \( P \) along the horizontal, reactive power \( Q \) along the vertical, and apparent power \( S \) as the hypotenuse. The power-factor angle \( \theta \) sits between \( P \) and \( S \).

$$
P = S\cos\theta,\qquad Q = S\sin\theta,\qquad S^{2} = P^{2} + Q^{2},\qquad \text{PF} = \frac{P}{S} = \cos\theta
$$

When the angle is not given, use \( Q = \sqrt{S^{2} - P^{2}} \). If you have \( \theta \), use \( Q = P\tan\theta \). Those two identities are not on the NETA Electrical Formulae Sheet (updated June 29, 2017). Memorize them.

A **lagging** power factor is an inductive load: current lags voltage, and \( Q \) is drawn upward. A **leading** power factor is a capacitive load: current leads voltage, and \( Q \) is drawn downward. To raise a lagging power factor, add capacitors. The capacitor rating is

$$
Q_C = P(\tan\theta_1 - \tan\theta_2)
$$

where \( \theta_1 \) is the present angle and \( \theta_2 \) is the target angle. Real power \( P \) does not change.

Why inductive loads lag, what reactive power physically is, and why capacitors cancel it: [concepts: what & why](#/study/concepts-level-2.md/lag-lead).

Source: NETA Electrical Formulae Sheet (updated June 29, 2017).

## Example 1 — Find \( Q \) from \( P \) and power factor {#find-q}

*Level: II*

A 36 kW load operates at 0.80 lagging power factor. Find the reactive and apparent power.

**Answer:** \( Q = 27\,\text{kvar} \), \( S = 45\,\text{kVA} \)

![Power triangle for 36 kW at 0.80 lagging PF, giving 45 kVA and 27 kvar](knowledge/img/power-triangle/ex1-find-q.svg)

**Given:** \( P = 36\,\text{kW} \), \( \text{PF} = 0.80 \) lagging

**Find:** \( Q \) and \( S \)

1. Apparent power:

$$
S = \frac{P}{\text{PF}} = \frac{36}{0.80} = 45\,\text{kVA}
$$

2. Reactive power from the triangle:

$$
Q = \sqrt{S^{2} - P^{2}} = \sqrt{45^{2} - 36^{2}} = \sqrt{2025 - 1296} = \sqrt{729} = 27\,\text{kvar}
$$

**Answer:** \( Q = 27\,\text{kvar} \) lagging, \( S = 45\,\text{kVA} \)

**Check:** \( \sin\theta = 0.60 \), so \( Q = 45 \times 0.60 = 27\,\text{kvar} \). The sides 36 : 27 : 45 are a 4-3-5 triangle scaled by 9. Also \( \theta = \cos^{-1}(0.80) = 36.87^\circ \).

**Watch out:** 45 is the kVA, not the kvar. That is the trap answer.

## Example 2 — Find PF and \( S \) from \( P \) and \( Q \) {#find-pf}

*Level: II*

A plant load measures \( P = 120\,\text{kW} \) and \( Q = 50\,\text{kvar} \) lagging. Find the apparent power and the power factor.

**Answer:** \( S = 130\,\text{kVA} \), \( \text{PF} = 0.923 \) lagging

![Power triangle for 120 kW and 50 kvar lagging, giving 130 kVA](knowledge/img/power-triangle/ex2-find-pf.svg)

**Given:** \( P = 120\,\text{kW} \), \( Q = 50\,\text{kvar} \) lagging

**Find:** \( S \) and \( \text{PF} \)

1. Apparent power is the hypotenuse:

$$
S = \sqrt{P^{2} + Q^{2}} = \sqrt{120^{2} + 50^{2}} = \sqrt{14{,}400 + 2{,}500} = \sqrt{16{,}900} = 130\,\text{kVA}
$$

2. Power factor:

$$
\text{PF} = \frac{P}{S} = \frac{120}{130} = \frac{12}{13} = 0.923076\ldots \approx 0.923\text{ lagging}
$$

**Answer:** \( S = 130\,\text{kVA} \), \( \text{PF} = 0.923 \) lagging

**Check:** \( 130 \times (12/13) = 120\,\text{kW} \). Using the rounded factor, \( 130 \times 0.923 = 119.99\,\text{kW} \approx 120\,\text{kW} \). Also \( \theta = \tan^{-1}(50/120) = 22.62^\circ \), and \( 130\cos(22.62^\circ) = 120\,\text{kW} \). The sides 120 : 50 : 130 are a 12-5-13 triangle scaled by 10.

**Watch out:** Power factor is \( P/S \), not \( Q/S \). \( Q/S = 50/130 = 0.385 \), which is \( \sin\theta \), not the PF.

## Example 3 — Three-phase \( S \), \( P \), and \( Q \) from line voltage, current, and PF {#three-phase}

*Level: II*

A 480 V, three-phase feeder measures 120.3 A at 0.80 lagging power factor. Find \( S \), \( P \), and \( Q \).

**Answer:** \( S = 100.0\,\text{kVA} \), \( P = 80.0\,\text{kW} \), \( Q = 60.0\,\text{kvar} \)

![Power triangle for a 480 V three-phase feeder at 120.3 A and 0.80 PF, giving 100.0 kVA, 80.0 kW, and 60.0 kvar](knowledge/img/power-triangle/ex3-three-phase.svg)

**Given:** \( V_{LL} = 480\,\text{V} \), \( I = 120.3\,\text{A} \), three-phase, \( \text{PF} = 0.80 \) lagging

**Find:** \( S \), \( P \), and \( Q \)

1. Apparent power:

$$
S = \sqrt{3}\, V_{LL}\, I = \sqrt{3} \times 480\,\text{V} \times 120.3\,\text{A} = 100{,}016\,\text{VA} = 100.016\,\text{kVA} \approx 100.0\,\text{kVA}
$$

The clamp reading 120.3 A is to one tenth of an amp. The exact current for 100 kVA at 480 V is 120.28 A.

2. Real power:

$$
P = S \times \text{PF} = 100.0 \times 0.80 = 80.0\,\text{kW}
$$

3. Reactive power:

$$
Q = \sqrt{S^{2} - P^{2}} = \sqrt{100.0^{2} - 80.0^{2}} = \sqrt{3{,}600} = 60.0\,\text{kvar}
$$

**Answer:** \( S = 100.0\,\text{kVA} \), \( P = 80.0\,\text{kW} \), \( Q = 60.0\,\text{kvar} \) lagging

**Check:** \( \sin\theta = 0.60 \), so \( Q = 100.0 \times 0.60 = 60.0\,\text{kvar} \). The sides 80 : 60 : 100 are a 4-3-5 triangle scaled by 20. Using the unrounded result, \( S = 100.016\,\text{kVA} \), \( P = 80.012\,\text{kW} \), and \( Q = 60.009\,\text{kvar} \), which all round to the values above.

**Watch out:** Do not drop the \( \sqrt{3} \). \( 480 \times 120.3 / 1000 = 57.7\,\text{kVA} \) is the single-phase product, not the three-phase apparent power. Also, 100.0 is the kVA, not the kW or the kvar.

## Example 4 — Capacitor kvar to raise the power factor {#pf-correction}

*Level: II*

A 120 kW load operates at 0.80 lagging PF. What capacitor kvar is needed to raise the PF to 0.96 lagging?

**Answer:** \( Q_C = 55\,\text{kvar} \)

![Before and after power triangles for raising 120 kW from 0.80 to 0.96 lagging PF, requiring 55 kvar of capacitors](knowledge/img/power-triangle/ex4-pf-correction.svg)

**Given:** \( P = 120\,\text{kW} \), present \( \text{PF} = 0.80 \) lagging, target \( \text{PF} = 0.96 \) lagging

**Find:** \( Q_C \)

1. Present angle and reactive power:

$$
\theta_1 = \cos^{-1}(0.80) = 36.87^\circ,\qquad \tan\theta_1 = 0.75
$$

$$
S_1 = \frac{120}{0.80} = 150\,\text{kVA},\qquad Q_1 = \sqrt{150^{2} - 120^{2}} = 90\,\text{kvar}
$$

2. Target angle and reactive power. Real power stays 120 kW:

$$
\theta_2 = \cos^{-1}(0.96) = 16.26^\circ
$$

$$
\tan\theta_2 = \frac{\sqrt{1 - 0.96^{2}}}{0.96} = \frac{\sqrt{0.0784}}{0.96} = \frac{0.28}{0.96} = \frac{7}{24} = 0.2916\overline{6}
$$

$$
S_2 = \frac{120}{0.96} = 125\,\text{kVA},\qquad Q_2 = 120 \times \frac{7}{24} = 35\,\text{kvar}
$$

3. Capacitor rating:

$$
Q_C = P(\tan\theta_1 - \tan\theta_2) = 120\left(0.75 - 0.2916\overline{6}\right) = 55\,\text{kvar}
$$

**Answer:** \( Q_C = 55\,\text{kvar} \)

**Check:** \( Q_C = Q_1 - Q_2 = 90 - 35 = 55\,\text{kvar} \). The after triangle 120 : 35 : 125 is a 24-7-25 triangle scaled by 5, because \( 24^{2} + 7^{2} = 576 + 49 = 625 = 25^{2} \).

**Watch out:** Do not subtract apparent powers. \( S_1 - S_2 = 150 - 125 = 25\,\text{kVA} \) is not the capacitor size. The capacitors cancel part of \( Q \), and \( P \) does not change. The load is still lagging after the correction: 0.96 is not unity and is not leading.

## Example 5 — Leading (capacitive) load {#leading}

*Level: II*

A 48 kW load operates at 0.80 leading power factor. Find \( Q \) and \( S \).

**Answer:** \( Q = 36\,\text{kvar} \) leading, \( S = 60\,\text{kVA} \)

![Power triangle for 48 kW at 0.80 leading PF, with Q drawn downward as 36 kvar leading and S = 60 kVA](knowledge/img/power-triangle/ex5-leading.svg)

**Given:** \( P = 48\,\text{kW} \), \( \text{PF} = 0.80 \) leading

**Find:** \( Q \) and \( S \)

1. Apparent power:

$$
S = \frac{P}{\text{PF}} = \frac{48}{0.80} = 60\,\text{kVA}
$$

2. Reactive power, drawn downward because the load is leading:

$$
Q = \sqrt{S^{2} - P^{2}} = \sqrt{60^{2} - 48^{2}} = \sqrt{3{,}600 - 2{,}304} = \sqrt{1{,}296} = 36\,\text{kvar leading}
$$

**Answer:** \( Q = 36\,\text{kvar} \) leading, \( S = 60\,\text{kVA} \)

**Check:** \( \sin\theta = 0.60 \), so \( Q = 60 \times 0.60 = 36\,\text{kvar} \). The sides 48 : 36 : 60 are a 4-3-5 triangle scaled by 12. Also \( \theta = \cos^{-1}(0.80) = 36.87^\circ \) leading.

**Watch out:** Leading means capacitive, so \( Q \) is drawn downward. Do not draw this the same way as Example 1 and call it lagging. 60 is the kVA; the reactive power is 36 kvar leading. Adding more capacitors would drive the PF further leading.

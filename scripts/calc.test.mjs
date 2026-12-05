import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, "js/calc.js"), "utf8"), ctx);
const Calc = ctx.NetaCalc;

function run(keys) {
  const calc = Calc.create();
  keys.forEach(function (key) { Calc.press(calc, key); });
  return calc;
}

function result(keys) {
  return Calc.view(run(keys)).result;
}

test("defaults are CLASSIC and DEG", () => {
  const calc = Calc.create();
  assert.equal(calc.classic, true);
  assert.equal(calc.angle, "DEG");
  assert.equal(calc.notation, "NORM");
  assert.equal(calc.fix, null);
  assert.equal(calc.ans, null);
});

test("cos(60) is 0.5 in DEG and sin opens with a parenthesis", () => {
  const calc = Calc.create();
  Calc.press(calc, "sin");
  assert.equal(Calc.view(calc).entry, "sin(");
  Calc.press(calc, "clear");
  assert.equal(result(["cos", "6", "0", "enter"]), "0.5");
  assert.equal(run(["cos", "6", "0", "enter"]).text, "cos(60)");
});

test("1/(2π·60·25E-6) is 106.1032954", () => {
  const calc = run(["1", "div", "lparen", "2", "mul", "pi", "mul", "6", "0", "mul", "2", "5", "ee", "neg", "6", "rparen", "enter"]);
  assert.equal(calc.text, "1÷(2×π×60×25E-6)");
  assert.equal(Calc.view(calc).result, "106.1032954");
});

test("implied multiplication with pi matches the explicit product", () => {
  const shown = result(["1", "div", "lparen", "2", "pi", "mul", "6", "0", "mul", "2", "5", "ee", "neg", "6", "rparen", "enter"]);
  assert.equal(shown, "106.1032954");
});

test("sin(30) in RAD is about -0.9880316241", () => {
  const calc = Calc.create();
  Calc.press(calc, "mode");
  Calc.press(calc, "right");
  Calc.press(calc, "enter");
  assert.equal(calc.angle, "RAD");
  assert.equal(calc.mode, false);
  ["sin", "3", "0", "enter"].forEach(function (key) { Calc.press(calc, key); });
  assert.equal(Calc.view(calc).result, "−0.9880316241");
});

test("sin⁻¹(0.5) is 30 in DEG", () => {
  const calc = run(["2nd", "sin", "0", "dot", "5", "enter"]);
  assert.equal(calc.text, "sin⁻¹(0.5)");
  assert.equal(Calc.view(calc).result, "30");
  assert.equal(calc.second, false);
});

test("square root of 2 and squaring it again", () => {
  const rooted = run(["2nd", "x2", "2", "enter"]);
  assert.equal(rooted.text, "√(2)");
  assert.equal(Calc.view(rooted).result, "1.414213562");
  Calc.press(rooted, "x2");
  Calc.press(rooted, "enter");
  assert.equal(rooted.text, "Ans²");
  assert.equal(Calc.view(rooted).result, "2");
  assert.equal(result(["9", "x2", "enter"]), "81");
  assert.equal(result(["3", "x2", "x2", "enter"]), "81");
});

test("negation is below exponent and square, and the minus key is subtraction", () => {
  assert.equal(result(["neg", "3", "pow", "2", "enter"]), "−9");
  assert.equal(result(["neg", "3", "x2", "enter"]), "−9");
  assert.equal(result(["lparen", "neg", "3", "rparen", "pow", "2", "enter"]), "9");
  assert.equal(result(["0", "sub", "3", "pow", "2", "enter"]), "−9");
  const chained = run(["5", "enter", "sub", "3", "pow", "2", "enter"]);
  assert.equal(chained.text, "Ans−3^2");
  assert.equal(Calc.view(chained).result, "−4");
});

test("2^3^2 is 64 in CLASSIC and 512 in MATHPRINT", () => {
  assert.equal(result(["2", "pow", "3", "pow", "2", "enter"]), "64");
  const calc = Calc.create();
  Calc.press(calc, "1");
  Calc.press(calc, "add");
  Calc.press(calc, "1");
  Calc.press(calc, "enter");
  assert.equal(calc.history.length, 1);
  Calc.press(calc, "mathprint");
  assert.equal(calc.classic, false);
  assert.equal(calc.history.length, 0);
  ["2", "pow", "3", "pow", "2", "enter"].forEach(function (key) { Calc.press(calc, key); });
  assert.equal(Calc.view(calc).result, "512");
  Calc.press(calc, "classic");
  ["2", "pow", "3", "pow", "2", "enter"].forEach(function (key) { Calc.press(calc, key); });
  assert.equal(Calc.view(calc).result, "64");
});

test("Ans chains and an operator first continues from Ans", () => {
  const calc = run(["2", "add", "3", "enter"]);
  assert.equal(Calc.view(calc).result, "5");
  Calc.press(calc, "mul");
  Calc.press(calc, "2");
  Calc.press(calc, "enter");
  assert.equal(calc.text, "Ans×2");
  assert.equal(Calc.view(calc).result, "10");
  Calc.press(calc, "2nd");
  Calc.press(calc, "neg");
  Calc.press(calc, "add");
  Calc.press(calc, "1");
  Calc.press(calc, "enter");
  assert.equal(calc.text, "Ans+1");
  assert.equal(Calc.view(calc).result, "11");
});

test("divide by zero is an error and does not replace Ans", () => {
  const calc = run(["8", "enter", "1", "div", "0", "enter"]);
  assert.equal(Calc.view(calc).error, "DIVIDE BY 0");
  assert.equal(calc.ans, 8);
  Calc.press(calc, "clear");
  assert.equal(calc.text, "");
  assert.equal(calc.ans, 8);
  assert.equal(result(["0", "inv", "enter"]), "");
  const zero = run(["0", "inv", "enter"]);
  assert.equal(Calc.view(zero).error, "DIVIDE BY 0");
});

test("up arrow scrolls history and enter pastes it", () => {
  const calc = run(["1", "add", "1", "enter", "3", "add", "4", "enter"]);
  assert.equal(Calc.view(calc).result, "7");
  Calc.press(calc, "up");
  assert.equal(Calc.view(calc).entry, "1+1");
  assert.equal(Calc.view(calc).result, "2");
  Calc.press(calc, "down");
  assert.equal(Calc.view(calc).entry, "3+4");
  assert.equal(Calc.view(calc).result, "7");
  Calc.press(calc, "up");
  Calc.press(calc, "enter");
  assert.equal(calc.text, "1+1");
  assert.equal(calc.fresh, false);
  Calc.press(calc, "enter");
  assert.equal(Calc.view(calc).result, "2");
});

test("display uses 10 digits and scientific notation past that", () => {
  assert.equal(Calc.formatResult(1 / 7), "0.1428571429");
  assert.equal(Calc.formatResult(Math.PI), "3.141592654");
  assert.equal(Calc.formatResult(1e10), "1×10^10");
  assert.equal(Calc.formatResult(4e-10), "4×10^−10");
  assert.equal(Calc.formatResult(0.0000034), "0.0000034");
  assert.equal(Calc.formatResult(3e-8), "0.00000003");
  assert.equal(result(["pi", "enter"]), "3.141592654");
});

test("domain errors for a negative square root", () => {
  const calc = run(["sqrt", "neg", "4", "enter"]);
  assert.equal(Calc.view(calc).error, "DOMAIN");
});

test("closing the UI state is a fresh CLASSIC DEG calculator", () => {
  const again = Calc.create();
  assert.equal(again.angle, "DEG");
  assert.equal(again.notation, "NORM");
  assert.equal(again.fix, null);
  assert.equal(again.classic, true);
  assert.equal(again.ans, null);
  assert.equal(again.history.length, 0);
  assert.equal(again.text, "");
});

test("log, ln, 10^x and e^x", () => {
  const log = run(["log", "1", "0", "0", "0", "enter"]);
  assert.equal(log.text, "log(1000)");
  assert.equal(Calc.view(log).result, "3");

  const composed = run(["ln", "2nd", "ln", "1", "enter"]);
  assert.equal(composed.text, "ln(e^(1))");
  assert.equal(Calc.view(composed).result, "1");

  const ten = run(["2nd", "log", "2", "enter"]);
  assert.equal(ten.text, "10^(2)");
  assert.equal(Calc.view(ten).result, "100");

  const invE = run(["2nd", "ln", "neg", "1", "enter"]);
  assert.equal(invE.text, "e^((-)1)");
  assert.equal(Calc.view(invE).result, "0.3678794412");

  const rc = run(["2nd", "ln", "neg", "0", "dot", "0", "0", "5", "div", "lparen", "1", "0", "0", "0", "mul", "1", "0", "ee", "neg", "6", "rparen", "enter"]);
  assert.equal(rc.text, "e^((-)0.005÷(1000×10E-6))");
  assert.equal(Calc.view(rc).result, "0.6065306597");
});

test("log(0) and ln of a negative are DOMAIN", () => {
  assert.equal(Calc.view(run(["log", "0", "enter"])).error, "DOMAIN");
  assert.equal(Calc.view(run(["ln", "neg", "1", "enter"])).error, "DOMAIN");
});

test("GRAD, SCI, ENG, and fixed decimals", () => {
  const grad = Calc.create();
  Calc.press(grad, "grad");
  ["sin", "1", "0", "0", "enter"].forEach(function (key) { Calc.press(grad, key); });
  assert.equal(grad.angle, "GRAD");
  assert.equal(Calc.view(grad).result, "1");

  const sci = Calc.create();
  Calc.press(sci, "sci");
  ["1", "2", "3", "4", "5", "enter"].forEach(function (key) { Calc.press(sci, key); });
  assert.equal(Calc.view(sci).result, "1.2345×10^4");

  const eng = Calc.create();
  Calc.press(eng, "eng");
  ["1", "2", "3", "4", "5", "enter"].forEach(function (key) { Calc.press(eng, key); });
  assert.equal(Calc.view(eng).result, "12.345×10^3");

  const fix = Calc.create();
  Calc.press(fix, "fix2");
  ["1", "div", "3", "enter"].forEach(function (key) { Calc.press(fix, key); });
  assert.equal(Calc.view(fix).result, "0.33");
  Calc.press(fix, "float");
  assert.equal(Calc.view(fix).result, "0.3333333333");
});

test("NORM float shows 25E-6 as a decimal and uses scientific only past 10 digits", () => {
  assert.equal(result(["2", "5", "ee", "neg", "6", "enter"]), "0.000025");
  assert.equal(result(["1", "div", "3", "enter"]), "0.3333333333");
  assert.equal(result(["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "1", "enter"]), "1.23456789×10^10");
  assert.equal(result(["1", "ee", "neg", "1", "2", "enter"]), "1×10^−12");
  assert.equal(Calc.formatResult(0.000025), "0.000025");
  assert.equal(Calc.formatResult(1 / 3), "0.3333333333");
  assert.equal(Calc.formatResult(12345678901), "1.23456789×10^10");
  assert.equal(Calc.formatResult(1e-12), "1×10^−12");
});

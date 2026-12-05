import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function load(file) {
  const ctx = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), ctx);
  return ctx;
}

const { NetaMd } = load("js/md.js");
const { NetaMath } = load("js/math-render.js");
const { NetaTutorMd } = load("js/tutor-md.js");

test("study markdown leaves inline math untouched", () => {
  const html = NetaMd.render("Use \\(V_{LN} * I_{L} * x\\) and *stress* here.");
  assert.match(html, /\\\(V_\{LN\} \* I_\{L\} \* x\\\)/);
  assert.match(html, /<em>stress<\/em>/);
});

test("study markdown leaves display math untouched", () => {
  const html = NetaMd.render("$$I_{\\mathrm{FL}} = \\frac{kVA}{\\sqrt{3} \\times V}$$");
  assert.ok(html.includes("$$I_{\\mathrm{FL}} = \\frac{kVA}{\\sqrt{3} \\times V}$$"));
});

test("pipes inside math do not split table cells", () => {
  const html = NetaMd.render("| a | b |\n| --- | --- |\n| \\(|Z| = 5\\) | two |");
  assert.ok(html.includes("\\(|Z| = 5\\)"));
  assert.equal((html.match(/<td/g) || []).length, 2);
});

test("math is still HTML-escaped", () => {
  const html = NetaMd.render("\\(a < b\\)");
  assert.ok(html.includes("\\(a &lt; b\\)"));
});

test("a single dollar sign is plain text", () => {
  const html = NetaMd.render("The kit costs $5 and *x* is $6.");
  assert.ok(html.includes("<em>x</em>"));
});

test("tutor markdown leaves math untouched", () => {
  const html = NetaTutorMd.render("So \\(X_{C} = \\frac{1}{2 \\pi f C}\\) and **done**.");
  assert.ok(html.includes("\\(X_{C} = \\frac{1}{2 \\pi f C}\\)"));
  assert.match(html, /<strong>done<\/strong>/);
});

test("toPlain turns math spans into readable text", () => {
  const t = NetaMath.toPlain;
  assert.equal(t("Use \\(X'_{d}\\) here"), "Use X'_d here");
  assert.equal(t("\\(\\frac{a}{b}\\)"), "a/b");
  assert.equal(t("\\(I_{\\mathrm{FLA}} = \\frac{\\mathrm{kVA} \\times 1000}{\\sqrt{3} \\times V}\\)"), "I_FLA = (kVA × 1000)/(√3 × V)");
  assert.equal(t("\\(\\sqrt{250^{2} - 200^{2}} = 150\\)"), "√(250² - 200²) = 150");
  assert.equal(t("\\(25 \\times 10^{-6}\\ \\mathrm{F}\\)"), "25 × 10⁻⁶ F");
  assert.equal(t("\\(83{,}136\\ \\mathrm{W}\\) at \\(40\\,{}^{\\circ}\\mathrm{C}\\)"), "83,136 W at 40 °C");
  assert.equal(t("\\(\\left(\\frac{S_{\\mathrm{new}}}{S_{\\mathrm{old}}}\\right)^{2}\\)"), "(S_new/S_old)²");
  assert.equal(t("\\(\\cos \\theta = R/Z\\)"), "cos θ = R/Z");
  assert.equal(t("No math, $5 and a / b."), "No math, $5 and a / b.");
  assert.equal(t(null), "");
});

function bankStrings() {
  const out = [];
  for (const f of fs.readdirSync(path.join(root, "questions"))) {
    if (f === "index.json") continue;
    const list = JSON.parse(fs.readFileSync(path.join(root, "questions", f), "utf8"));
    for (const q of list) {
      for (const k of ["question", "explanation", "reference"]) if (typeof q[k] === "string") out.push([q.id + " " + k, q[k]]);
      q.choices.forEach((c, i) => out.push([q.id + " choices[" + i + "]", c]));
    }
  }
  return out;
}

test("every bank string comes out of toPlain with no TeX left", () => {
  for (const [where, text] of bankStrings()) {
    const plain = NetaMath.toPlain(text);
    assert.ok(!/\\[A-Za-z(){}]|\\\(|\$\$/.test(plain), where + ": " + plain);
    assert.ok(!/[{}]/.test(plain) || /[{}]/.test(text.replace(/\\\([\s\S]*?\\\)/g, "")), where + ": stray brace in " + plain);
  }
});

test("a 160-character clip of a plain reference never holds half a math span", () => {
  for (const [where, text] of bankStrings()) {
    if (!/ reference$/.test(where)) continue;
    const clipped = NetaMath.toPlain(text).slice(0, 160);
    assert.ok(!clipped.includes("\\("), where);
  }
});

test("slash lists and device-number pairs stay text, not fractions", () => {
  const texts = bankStrings().map((x) => ["questions " + x[0], x[1]]);
  for (const f of fs.readdirSync(path.join(root, "knowledge")).filter((f) => f.endsWith(".md"))) {
    texts.push([f, fs.readFileSync(path.join(root, "knowledge", f), "utf8")]);
  }
  const NUM = "[\\d{},.]+(?:\\\\ \\\\mathrm\\{[A-Za-z]+\\})?";
  const chained = new RegExp("\\\\frac\\{\\\\frac\\{" + NUM + "\\}\\{" + NUM + "\\}\\}\\{");
  const device = /\\frac\{\d+ ?[A-Z]\}\{\d+ ?[A-Z]\}/;
  for (const [where, text] of texts) {
    for (const m of text.matchAll(/\\\(([\s\S]*?)\\\)/g)) {
      assert.ok(!device.test(m[1]), where + ": " + m[1]);
      if (chained.test(m[1])) assert.match(m[1], /=|\\approx/, where + ": " + m[1]);
    }
  }
});

test("study markdown renders a safe relative image as a figure", () => {
  const html = NetaMd.render("![Power triangle](knowledge/img/power-triangle/ex1-find-q.svg)");
  assert.match(html, /<figure class="study-fig"><img src="knowledge\/img\/power-triangle\/ex1-find-q\.svg" alt="Power triangle"><\/figure>/);
  assert.ok(!html.includes("<p>"));
});

test("study markdown rejects unsafe image sources", () => {
  const cases = [
    "![x](javascript:alert(1))",
    "![x](https://evil.example/a.svg)",
    "![x](knowledge/img/../../secret.svg)",
    "![x](data:image/svg+xml;base64,PHN2Zz4=)",
    "![x](/etc/passwd)"
  ];
  for (const src of cases) {
    const html = NetaMd.render(src);
    assert.ok(!html.includes("<img"), src + " -> " + html);
  }
});

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { test } from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const katex = require("../vendor/katex/katex.min.js");

const sandbox = { URL: URL };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, "js/tutor-md.js"), "utf8"), sandbox, { filename: "tutor-md.js" });
const { render, texifyPlain } = sandbox.NetaTutorMd;

const SHEET = "NETA Electrical Formulae Sheet (updated June 29, 2017): Z = √(R² + (X_L − X_C)²); Ohm's law V = I×R";

function spans(text) {
  const out = [];
  String(text).replace(/\\\(([\s\S]*?)\\\)/g, (_, tex) => { out.push(tex); return ""; });
  return out;
}

test("plain formulas from the tutor become LaTeX", () => {
  assert.equal(
    texifyPlain(SHEET),
    "NETA Electrical Formulae Sheet (updated June 29, 2017): \\(Z = \\sqrt{R^{2} + (X_{L} - X_{C})^{2}}\\); Ohm's law \\(V = I\\times R\\)"
  );
  assert.equal(texifyPlain("X_L = 2πfL, then X_C = 1/(2πfC)."), "\\(X_{L} = 2\\pi fL\\), then \\(X_{C} = 1/(2\\pi fC)\\).");
  assert.equal(texifyPlain("P = I²R, and S = V×I."), "\\(P = I^{2}R\\), and \\(S = V\\times I\\).");
  assert.equal(texifyPlain("Use X_L and X_C, then √3 and I²R losses."), "Use \\(X_{L}\\) and \\(X_{C}\\), then \\(\\sqrt{3}\\) and \\(I^{2}R\\) losses.");
  assert.equal(texifyPlain("V = I×R - the basic law"), "\\(V = I\\times R\\) - the basic law");
});

test("fallback leaves ordinary prose, units, and money alone", () => {
  [
    "I = 5 A at 480 V",
    "50 m² of floor and $5",
    "x = 5",
    "a = b",
    "snake_case_name and file_1.txt",
    "Hello = world and 3 = 4",
    "The kit costs $5 and *x* is $6.",
    "No formulas here."
  ].forEach((text) => assert.equal(texifyPlain(text), text));
});

test("fallback does not touch existing math, code, or links", () => {
  const input = "Already \\(Z = \\sqrt{R^{2} + X_{L}^{2}}\\) and `X_L = 5×R` and [X_L = 2×R](https://example.com/x).";
  const html = render(input);
  assert.ok(html.includes("\\(Z = \\sqrt{R^{2} + X_{L}^{2}}\\)"));
  assert.ok(html.includes("<code>X_L = 5×R</code>"));
  assert.ok(html.includes('>X_L = 2×R</a>'));
  assert.equal((html.match(/\\\(/g) || []).length, 1);
});

test("fallback output is escaped and cannot add HTML", () => {
  const html = render("<img src=x onerror=alert(1)> Z = R < X_L × 2 <script>alert(1)</script>");
  assert.equal(/<img|<script/.test(html), false);
  assert.match(html, /&lt;img/);
});

test("every math span the fallback writes passes KaTeX strict mode", () => {
  const samples = [
    SHEET,
    "X_L = 2πfL, then X_C = 1/(2πfC).",
    "P = I²R, and S = V×I.",
    "I_FL = kVA / (√3 × kV)",
    "PF = kW/kVA",
    "V_LL = √3 × V_LN",
    "Use X_L and X_C, then √3 and I²R losses.",
    "√(R² + X²) is the magnitude",
    "Z = R + jX",
    "I = V/R when V = 120 V",
    "S = √(P² + Q²) = 5"
  ];
  samples.forEach((sample) => {
    const found = spans(texifyPlain(sample));
    assert.ok(found.length > 0, sample);
    found.forEach((tex) => {
      assert.doesNotThrow(() => katex.renderToString(tex, { strict: "error", throwOnError: true }), sample + " -> " + tex);
    });
  });
});

test("LaTeX the bot writes with \\text{} units passes through and renders in strict mode", () => {
  const input = "Then \\(V = 480\\ \\text{V}\\) and \\(I = \\frac{3\\ \\text{kVA} \\times 1000}{\\sqrt{3} \\times 480\\ \\text{V}}\\).";
  const html = render(input);
  const found = spans(html.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"));
  assert.equal(found.length, 2);
  found.forEach((tex) => katex.renderToString(tex, { strict: "error", throwOnError: true }));
});

test("the setup rulebook asks for LaTeX math and has a newer version line", () => {
  const doc = fs.readFileSync(path.join(root, "docs/tutor-bot-setup.md"), "utf8");
  assert.match(doc, /^Version: 1\.2\.0$/m);
  assert.match(doc, /### Math notation/);
  assert.match(doc, /\\text\{\}/);
});

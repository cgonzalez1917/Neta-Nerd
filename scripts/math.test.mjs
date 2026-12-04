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

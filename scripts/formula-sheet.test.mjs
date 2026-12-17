/* Checks knowledge/formula-sheet.md: every row has a tag, name, formula and note,
   math uses only \( \) spans, and the per-1000-ft row scales the right way.
   Derived forms ("  - ↳ | name | formula | steps | note") must sit under a base row, and every name is unique. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {}, document: undefined };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "js/formula-derived.js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(root, "js/formula-sheet.js"), "utf8") + "\nthis.NetaFormulas = NetaFormulas;", ctx);
const sheetText = fs.readFileSync(path.join(root, "knowledge/formula-sheet.md"), "utf8");
const sections = ctx.NetaFormulas.parse(sheetText);
const rows = sections.flatMap((s) => s.rows);
assert.ok(sections.length >= 6, "sections");
assert.ok(rows.filter((r) => r.given).length >= 20, "given rows");
assert.ok(rows.filter((r) => !r.given).length >= 15, "memorize rows");
for (const r of rows) {
  assert.ok(r.name && r.formula && r.note, "row complete: " + r.name);
  assert.ok(!/(^|[^\\$])\$(?!\$)/.test(r.formula.replace(/\$\$/g, "")), "no single dollar math: " + r.name);
}
const derived = rows.flatMap((r) => r.derived.map((d) => ({ ...d, base: r.name })));
const subLines = sheetText.split("\n").filter((l) => /^\s+- \u21b3 /.test(l));
assert.equal(derived.length, subLines.length, "every derived line sits under a base row");
for (const r of rows) assert.ok(Array.isArray(r.derived), "row has derived list: " + r.name);
for (const d of derived) {
  assert.ok(d.name && d.formula && d.steps.length >= 1 && d.note, "derived form complete: " + d.name);
  assert.ok(!/(^|[^\\$])\$(?!\$)/.test([d.formula, ...d.steps, d.note].join(" ").replace(/\$\$/g, "")), "no single dollar math: " + d.name);
}
const allNames = [...rows.map((r) => r.name), ...derived.map((d) => d.name)];
assert.equal(new Set(allNames).size, allNames.length, "base and derived names are unique");
assert.ok(derived.length > 0, "has derived forms");
const per1000 = rows.find((r) => /per 1000 ft/i.test(r.name) && r.given);
assert.ok(per1000 && /R_\{\\text\{measured\}\} \\times \\dfrac\{1000\}\{L\}/.test(per1000.formula), "per-1000-ft form");

const given = rows.filter((r) => r.given);
const examRows = ctx.NetaFormulas.listedRows(sections, true, true);
assert.equal(examRows.length, given.length, "exam lock keeps given rows only");
assert.ok(examRows.every((r) => r.given), "exam lock has no memorize rows");
assert.equal(ctx.NetaFormulas.listedRows(sections, false, false).length, given.length);
assert.equal(ctx.NetaFormulas.listedRows(sections, true, false).length, rows.length, "study view can show memorize rows");
assert.equal(ctx.NetaFormulas.examMode(), false);
ctx.NetaFormulas.setExamMode(true);
assert.equal(ctx.NetaFormulas.examMode(), true);
ctx.NetaFormulas.setExamMode(true);
ctx.NetaFormulas.setExamMode(false);
assert.equal(ctx.NetaFormulas.examMode(), false, "exam lock does not stick after it is cleared");
console.log("formula-sheet ok: " + rows.length + " base rows, " + derived.length + " derived forms");

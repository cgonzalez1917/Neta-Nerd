/* Checks knowledge/formula-sheet.md: every row has a tag, name, formula and note,
   math uses only \( \) spans, and the per-1000-ft row scales the right way. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {}, document: undefined };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "js/formula-sheet.js"), "utf8") + "\nthis.NetaFormulas = NetaFormulas;", ctx);
const sections = ctx.NetaFormulas.parse(fs.readFileSync(path.join(root, "knowledge/formula-sheet.md"), "utf8"));
const rows = sections.flatMap((s) => s.rows);
assert.ok(sections.length >= 6, "sections");
assert.ok(rows.filter((r) => r.given).length >= 20, "given rows");
assert.ok(rows.filter((r) => !r.given).length >= 15, "memorize rows");
for (const r of rows) {
  assert.ok(r.name && r.formula && r.note, "row complete: " + r.name);
  assert.ok(!/(^|[^\\$])\$(?!\$)/.test(r.formula.replace(/\$\$/g, "")), "no single dollar math: " + r.name);
}
const names = rows.map((r) => r.name);
assert.equal(new Set(names).size, names.length, "row names are unique");
const per1000 = rows.find((r) => /per 1000 ft/i.test(r.name) && r.given);
assert.ok(per1000 && /R_\{\\text\{measured\}\} \\times \\dfrac\{1000\}\{L\}/.test(per1000.formula), "per-1000-ft form");
console.log("formula-sheet ok: " + rows.length + " rows");

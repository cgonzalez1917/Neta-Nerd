/* Checks js/formula-derived.js: the sub-row parser, the closed <details> it builds,
   and the study-page fold that turns flat list items into one group under their base row. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/* A tiny DOM, just enough for group() and enhance(). */
class Node {
  constructor(tag) { this.tag = tag; this.className = ""; this.children = []; this.parent = null; this.innerHTML = ""; }
  append(...kids) { for (const k of kids) { k.parent = this; this.children.push(k); } }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this); this.parent = null; }
  walk(fn) { fn(this); this.children.forEach((c) => c.walk(fn)); }
  find(tag) { const out = []; this.walk((n) => { if (n.tag === tag) out.push(n); }); return out; }
  querySelectorAll(sel) { assert.equal(sel, "ul"); return this.find("ul"); }
}
const document = { createElement: (tag) => new Node(tag) };
const ctx = { window: {}, document };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "js/formula-derived.js"), "utf8") + "\nthis.NetaDerived = NetaDerived;", ctx);
const D = ctx.NetaDerived;

const line = "  - \u21b3 | kvar from kVA and kW | \\(\\text{kvar} = \\sqrt{\\text{kVA}^{2} - \\text{kW}^{2}}\\) | \\(a\\) \u2192 \\(b\\) \u2192 \\(c\\) | Use it when there is no angle.";
const sub = D.parseSub(line);
assert.equal(sub.name, "kvar from kVA and kW");
assert.equal(sub.formula, "\\(\\text{kvar} = \\sqrt{\\text{kVA}^{2} - \\text{kW}^{2}}\\)");
assert.equal(JSON.stringify(sub.steps), JSON.stringify(["\\(a\\)", "\\(b\\)", "\\(c\\)"]));
assert.equal(sub.note, "Use it when there is no angle.");

// Not sub-rows: a top-level row, an unindented arrow row, a row with too few fields.
assert.equal(D.parseSub("- M | Power triangle | \\(S\\) | note"), null);
assert.equal(D.parseSub("- \u21b3 | a | b | c"), null);
assert.equal(D.parseSub("  - \u21b3 | only | two"), null);

// group(): one <details>, closed by default, labeled with the count, one item per derived form.
const g = D.group([
  { name: "A", formula: "f1", steps: ["s1", "s2"], note: "n1" },
  { name: "B", formula: "f2", steps: [], note: "" }
]);
assert.equal(g.tag, "details");
assert.equal(g.open, undefined, "closed by default");
assert.equal(g.children[0].tag, "summary");
assert.equal(g.children[0].innerHTML, "derived forms (2) \u00b7 memorize");
const items = g.find("li");
assert.equal(items.length, 2);
assert.deepEqual(items[0].find("div").filter((d) => d.className === "fd-step").map((d) => d.innerHTML), ["s1", "s2"]);
assert.equal(items[1].find("div").filter((d) => d.className === "fd-steps").length, 0, "no empty steps block");
assert.equal(items[0].find("p").length, 1);
assert.equal(items[1].find("p").length, 0);

// enhance(): flat <li>s from md.js, sub-rows folded into one group inside the base row's <li>.
const article = new Node("article");
const ul = new Node("ul");
const li = (html) => { const n = new Node("li"); n.innerHTML = html; return n; };
const base1 = li("M | Power triangle | f | note");
const s1 = li("\u21b3 | x | fx | st1 \u2192 st2 | nx");
const s2 = li("\u21b3 | y | fy | st3 | ny");
const base2 = li("G | Ohm | f | note");
ul.append(base1, s1, s2, base2);
article.append(ul);
D.enhance(article);
assert.deepEqual(ul.children, [base1, base2], "sub-row items are removed from the list");
assert.equal(base1.children.length, 1);
assert.equal(base1.children[0].children[0].innerHTML, "derived forms (2) \u00b7 memorize");
assert.equal(base2.children.length, 0);

console.log("formula-derived ok");

/* Level IV mock length and official domain mixes. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = fs.readFileSync(path.join(root, "js/app.js"), "utf8");

assert.match(src, /IV:\s*\{\s*safety:\s*0\.10,\s*theory:\s*0\.15,\s*component:\s*0\.55,\s*systems:\s*0\.20\s*\}/);
assert.match(src, /IV:\s*\{\s*safety:\s*"10%",\s*theory:\s*"15%",\s*component:\s*"55%",\s*systems:\s*"20%"\s*\}/);
assert.match(src, /count:\s*65,\s*minutes:\s*120/);
assert.match(src, /count:\s*33,\s*minutes:\s*60/);
assert.match(src, /Level IV: a full exam is 65 questions and 2 hours/);
assert.doesNotMatch(src, /A full exam is 100 questions and 2 hours\. A half exam is 50 questions and 60 minutes/);

const DOMAINS = ["safety", "theory", "component", "systems"];
const FRACTIONS = {
  II: { safety: 0.15, theory: 0.25, component: 0.55, systems: 0.05 },
  III: { safety: 0.13, theory: 0.23, component: 0.47, systems: 0.17 },
  IV: { safety: 0.10, theory: 0.15, component: 0.55, systems: 0.20 }
};

function mockQuotas(level, total) {
  const weights = FRACTIONS[level];
  const parts = DOMAINS.map(function (id) {
    const exact = weights[id] * total;
    return { id, n: Math.floor(exact), frac: exact - Math.floor(exact) };
  });
  let used = parts.reduce(function (sum, p) { return sum + p.n; }, 0);
  const order = parts.slice().sort(function (a, b) { return b.frac - a.frac || b.n - a.n; });
  let i = 0;
  while (used < total) {
    order[i].n += 1;
    used += 1;
    i += 1;
  }
  const out = {};
  parts.forEach(function (p) { out[p.id] = p.n; });
  return out;
}

function sum(q) { return DOMAINS.reduce(function (n, id) { return n + q[id]; }, 0); }

assert.deepEqual(mockQuotas("II", 100), { safety: 15, theory: 25, component: 55, systems: 5 });
assert.deepEqual(mockQuotas("III", 100), { safety: 13, theory: 23, component: 47, systems: 17 });
assert.equal(sum(mockQuotas("IV", 65)), 65);
assert.deepEqual(mockQuotas("IV", 65), { safety: 6, theory: 10, component: 36, systems: 13 });
assert.equal(sum(mockQuotas("IV", 33)), 33);
assert.deepEqual(mockQuotas("IV", 33), { safety: 3, theory: 5, component: 18, systems: 7 });
assert.equal(sum(mockQuotas("II", 50)), 50);
assert.equal(sum(mockQuotas("III", 50)), 50);

const index = JSON.parse(fs.readFileSync(path.join(root, "questions/index.json"), "utf8"));
const counts = { II: {}, III: {}, IV: {} };
DOMAINS.forEach(function (id) {
  counts.II[id] = 0;
  counts.III[id] = 0;
  counts.IV[id] = 0;
});
index.topics.forEach(function (topic) {
  const rows = JSON.parse(fs.readFileSync(path.join(root, "questions", topic.file), "utf8"));
  rows.forEach(function (q) {
    if (counts[q.level] && counts[q.level][q.domain] != null) counts[q.level][q.domain] += 1;
  });
});

function canFill(level, total) {
  const quotas = mockQuotas(level, total);
  return DOMAINS.every(function (id) { return counts[level][id] >= quotas[id]; });
}

assert.ok(canFill("IV", 65), "Level IV bank cannot fill a 65-question mock: " + JSON.stringify(counts.IV));
assert.ok(canFill("IV", 33), "Level IV bank cannot fill a 33-question half mock: " + JSON.stringify(counts.IV));
assert.ok(canFill("II", 100) && canFill("III", 100));
console.log("mock-format ok", { IV: counts.IV, quotas65: mockQuotas("IV", 65), quotas33: mockQuotas("IV", 33) });

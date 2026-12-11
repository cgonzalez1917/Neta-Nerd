import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { SEEN_BODY_BUDGET, SEEN_CAP } from "../functions/api/progress/_lib.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const store = new Map();
const localStorage = {
  getItem(key) { return store.has(key) ? store.get(key) : null; },
  setItem(key, value) { store.set(key, String(value)); },
  removeItem(key) { store.delete(key); }
};
const ctx = vm.createContext({ localStorage: localStorage });
vm.runInContext(fs.readFileSync(path.join(root, "js/seen-pick.js"), "utf8"), ctx);
const NetaSeen = ctx.NetaSeen;

const T0 = 1_700_000_000_000;

function q(id) { return { id: id }; }
function asIs(arr) { return arr.slice(); }

test("picker caps match the progress record", () => {
  assert.equal(NetaSeen.SEEN_CAP, SEEN_CAP);
  assert.equal(NetaSeen.BODY_BUDGET, SEEN_BODY_BUDGET);
});

test("unseen questions come first and a short set fills with the oldest", () => {
  const questions = [q("a"), q("b"), q("c"), q("d"), q("e")];
  const seen = { b: T0 + 300, d: T0 + 100, e: T0 + 200 };
  const picked = NetaSeen.pickUnseenFirst(questions, seen, 4, asIs);
  assert.equal(picked.questions.map(function (row) { return row.id; }).join(","), "a,c,d,e");
  assert.equal(picked.note, "");
  assert.equal(picked.exhausted, false);
  assert.equal(picked.seenCount, 3);
  assert.equal(picked.total, 5);
  assert.equal(NetaSeen.countSeen(questions, seen), 3);
});

test("a full set of seen questions is the oldest ones, with the note", () => {
  const questions = [q("a"), q("b"), q("c")];
  const seen = { a: T0 + 100, b: T0 + 300, c: T0 + 200 };
  const picked = NetaSeen.pickUnseenFirst(questions, seen, 2, asIs);
  assert.equal(picked.questions.map(function (row) { return row.id; }).join(","), "a,c");
  assert.equal(picked.exhausted, true);
  assert.equal(picked.note, "You've seen all 3 in this set, so these are your oldest ones.");
});

test("enough unseen questions are not filled with old ones", () => {
  const questions = [q("a"), q("b"), q("c")];
  const picked = NetaSeen.pickUnseenFirst(questions, { c: T0 + 50 }, 1, asIs);
  assert.equal(picked.questions.map(function (row) { return row.id; }).join(","), "a");
  assert.equal(picked.note, "");
});

test("merge keeps the newest timestamp, a clear, and a per-question reset", () => {
  const merged = NetaSeen.mergeSeen(
    { seen: { a: T0 + 1, b: T0 + 5 }, seenRemoved: {}, seenClearedAt: 0 },
    { seen: { a: T0 + 4, c: T0 + 2 }, seenRemoved: { b: T0 + 9 }, seenClearedAt: T0 + 3 }
  );
  assert.equal(merged.seen.a, T0 + 4);
  assert.equal(merged.seen.b, undefined);
  assert.equal(merged.seen.c, undefined);
  assert.equal(merged.seenClearedAt, T0 + 3);
  assert.equal(merged.seenRemoved.b, T0 + 9);

  const redone = NetaSeen.mergeSeen(merged, {
    seen: { b: T0 + 12 },
    seenRemoved: {},
    seenClearedAt: 0
  });
  assert.equal(redone.seen.b, T0 + 12);
  assert.equal(redone.seen.a, T0 + 4);

  const wiped = NetaSeen.mergeSeen(redone, {
    seen: { a: T0 + 4, b: T0 + 12 },
    seenRemoved: {},
    seenClearedAt: T0 + 20
  });
  assert.equal(JSON.stringify(wiped.seen), "{}");
  assert.equal(wiped.seenClearedAt, T0 + 20);

  const stale = NetaSeen.mergeSeen(wiped, {
    seen: { a: T0 + 4 },
    seenRemoved: {},
    seenClearedAt: 0
  });
  assert.equal(JSON.stringify(stale.seen), "{}");
  assert.equal(stale.seenClearedAt, T0 + 20);
});

test("the seen cap keeps the newest ids and ignores blocked keys", () => {
  const seen = {};
  for (let i = 0; i < SEEN_CAP + 10; i++) seen["id-" + i] = T0 + i;
  seen["__proto__"] = T0 + 1;
  const merged = NetaSeen.mergeSeen({ seen: seen, seenRemoved: {}, seenClearedAt: 0 }, {});
  assert.equal(Object.keys(merged.seen).length, SEEN_CAP);
  assert.equal(merged.seen["id-0"], undefined);
  assert.equal(merged.seen["id-" + (SEEN_CAP + 9)], T0 + SEEN_CAP + 9);
  assert.equal(Object.keys(merged.seen).indexOf("__proto__"), -1);
});

test("trim drops reset markers before seen ids and keeps the other fields", () => {
  const base = {
    keep: "K".repeat(200),
    missed: [{ questionId: "m-1" }],
    seen: { a: 10, b: 20 },
    seenRemoved: {},
    seenClearedAt: 0
  };
  const withRemoved = Object.assign({}, base, {
    seenRemoved: { r1: 1, r2: 2, r3: 3, r4: 4, r5: 5 }
  });
  const budget = JSON.stringify(base).length;
  const trimmed = NetaSeen.trimSeenPayload(withRemoved, budget);
  assert.equal(trimmed.keep, base.keep);
  assert.equal(trimmed.missed[0].questionId, "m-1");
  assert.equal(JSON.stringify(trimmed.seen), JSON.stringify({ a: 10, b: 20 }));
  assert.ok(JSON.stringify(trimmed).length <= budget);
  assert.ok(Object.keys(trimmed.seenRemoved).length < 5);

  const packed = {
    keep: "K".repeat(50),
    seen: { a: 1, b: 2, c: 3, d: 4 },
    seenRemoved: {},
    seenClearedAt: 0
  };
  const tight = JSON.stringify(packed).length - 10;
  const shorter = NetaSeen.trimSeenPayload(packed, tight);
  assert.equal(shorter.keep.length, 50);
  assert.equal(shorter.seen.a, undefined);
  assert.equal(shorter.seen.d, 4);
  assert.ok(JSON.stringify(shorter).length <= tight);
});

test("device storage seeds seen ids and a reset does not erase answer history", () => {
  store.clear();
  const at = T0 + 50;
  localStorage.setItem("netanerd-progress-v1", JSON.stringify({
    seen: { "q-1": { correct: false, choice: 0, at: at } },
    sessions: [{ mode: "practice", correct: 0, total: 1 }]
  }));
  const snap = NetaSeen.snapshot();
  assert.equal(snap.seen["q-1"], at);
  const seeded = JSON.parse(localStorage.getItem("netanerd-progress-v1"));
  assert.equal(seeded.seen["q-1"].correct, false);
  assert.equal(seeded.seen["q-1"].choice, 0);
  assert.equal(seeded.sessions[0].mode, "practice");

  NetaSeen.applyRemote({
    seen: { "q-2": at + 5 },
    seenRemoved: {},
    seenClearedAt: 0
  });
  assert.equal(NetaSeen.snapshot().seen["q-1"], at);
  assert.equal(NetaSeen.snapshot().seen["q-2"], at + 5);

  NetaSeen.applyRemote({
    seen: {},
    seenRemoved: { "q-1": at + 8 },
    seenClearedAt: 0
  });
  assert.equal(NetaSeen.snapshot().seen["q-1"], undefined);
  assert.equal(NetaSeen.snapshot().seen["q-2"], at + 5);

  NetaSeen.applyRemote({ seen: {}, seenRemoved: {}, seenClearedAt: at + 10 });
  assert.equal(JSON.stringify(NetaSeen.snapshot().seen), "{}");
  const after = JSON.parse(localStorage.getItem("netanerd-progress-v1"));
  assert.equal(after.seen["q-1"].correct, false);
  assert.equal(after.sessions[0].mode, "practice");
  assert.equal(after.seenClearedAt, at + 10);

  NetaSeen.applyRemote({
    seen: { "q-1": at, "q-2": at + 5 },
    seenRemoved: {},
    seenClearedAt: 0
  });
  assert.equal(JSON.stringify(NetaSeen.snapshot().seen), "{}");
});

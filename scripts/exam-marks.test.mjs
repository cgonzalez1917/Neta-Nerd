/* Highlight ranges, choice cross-out, and the exam countdown. */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "js/exam-marks.js"), "utf8") + "\nthis.NetaExamMarks = NetaExamMarks;", ctx);
const M = ctx.NetaExamMarks;

assert.equal(M.formatClock(0), "00:00:00");
assert.equal(M.formatClock(-40), "00:00:00");
assert.equal(M.formatClock(1000), "00:00:01");
assert.equal(M.formatClock(90 * 1000), "00:01:30");
assert.equal(M.formatClock(5 * 60 * 1000), "00:05:00");
assert.equal(M.formatClock(120 * 60 * 1000), "02:00:00");
assert.equal(M.formatClock(59999), "00:01:00");

const stem = { where: "stem", choice: 0 };
let marks = M.addMark([], Object.assign({ kind: "hl", color: "yellow", start: 2, end: 6 }, stem), 20);
marks = M.addMark(marks, Object.assign({ kind: "hl", color: "yellow", start: 5, end: 9 }, stem), 20);
assert.equal(marks.length, 1);
assert.equal(marks[0].start, 2);
assert.equal(marks[0].end, 9);

marks = M.addMark(marks, Object.assign({ kind: "hl", color: "pink", start: 2, end: 4 }, stem), 20);
assert.equal(marks.length, 2, "different colors stay apart");

const choiceMark = { where: "choice", choice: 1, kind: "strike", color: "", start: 0, end: 4 };
marks = M.addMark(marks, choiceMark, 4);
assert.equal(marks.length, 3, "a choice mark is kept beside stem marks");
assert.equal(marks.find((m) => m.where === "choice").end, 4);

marks = M.addMark(marks, Object.assign({ kind: "hl", color: "yellow", start: 0, end: 50 }, stem), 12);
const yellow = marks.find((m) => m.kind === "hl" && m.color === "yellow" && m.where === "stem");
assert.ok(yellow.end <= 12, "ranges clip to the text length");

let struck = M.addMark([], Object.assign({ kind: "strike", start: 0, end: 8 }, stem), 10);
assert.equal(M.covered(struck, Object.assign({ kind: "strike", start: 2, end: 6 }, stem), 10), true);
assert.equal(M.covered(struck, Object.assign({ kind: "strike", start: 6, end: 10 }, stem), 10), false);
struck = M.removeOverlaps(struck, Object.assign({ kind: "strike", start: 3, end: 5 }, stem), 10);
assert.equal(JSON.stringify(struck.map((m) => [m.start, m.end])), JSON.stringify([[0, 3], [5, 8]]));

const text = "Select this phrase";
const segs = M.segments(text, [
  { kind: "hl", color: "pink", start: 7, end: 11, where: "stem" },
  { kind: "strike", start: 7, end: 16, where: "stem" }
]);
assert.equal(segs.map((s) => s.text).join(""), text);
assert.equal(segs.find((s) => s.text === "this").hl, "pink");
assert.equal(segs.find((s) => s.text === "this").strike, true);
assert.equal(segs.find((s) => s.text === " phra").strike, true);
assert.equal(segs.find((s) => s.text === " phra").hl, "");
assert.equal(segs.find((s) => s.text === "se").strike, false);

assert.equal(JSON.stringify(M.toggleEliminated([], 2)), JSON.stringify([2]));
assert.equal(JSON.stringify(M.toggleEliminated([2, 0], 2)), JSON.stringify([0]));
assert.equal(M.isEliminated([0, 2], 2), true);
assert.equal(M.isEliminated([0], 1), false);

const app = fs.readFileSync(path.join(root, "js/app.js"), "utf8");
assert.match(app, /NetaExamMarks\.formatClock/);
assert.match(app, /End Review/);
assert.doesNotMatch(app, /End Section", "exit"/);
assert.match(app, /kip Tutorial/);
assert.doesNotMatch(app, /not in this practice build yet/);
assert.doesNotMatch(app, /scratch pad is not in this build/);
assert.match(app, /Alt\+N/);
assert.match(app, /Alt\+P/);

console.log("exam-marks ok");

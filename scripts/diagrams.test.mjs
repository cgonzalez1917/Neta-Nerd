import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
require(path.join(root, "js/md.js"));
const NetaMd = globalThis.NetaMd;
const dir = path.join(root, "knowledge/img/xfmr");
const svgs = fs.readdirSync(dir).filter((f) => f.endsWith(".svg")).sort();
const PALETTE = new Set(["#0f1317", "#2e3740", "#e8eef2", "#b7c0c8", "#ffb000", "#00e5ff", "#46515c"]);

function mdFiles(d) {
  const out = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (e.name !== "img") out.push(...mdFiles(p)); }
    else if (e.name.endsWith(".md")) out.push(p);
  }
  return out;
}

test("transformer diagrams are accessible, in the site palette, and self-contained", () => {
  assert.ok(svgs.length >= 8, "expected the diagram set");
  for (const f of svgs) {
    const s = fs.readFileSync(path.join(dir, f), "utf8");
    assert.match(s, /role="img"/, f);
    assert.match(s, /<title id="t">[^<]{10,}<\/title>/, f + " title");
    assert.match(s, /<desc id="d">[^<]{40,}<\/desc>/, f + " desc");
    const vb = /viewBox="0 0 (\d+) (\d+)"/.exec(s);
    assert.ok(vb, f + " viewBox");
    assert.ok(s.includes(`width="${vb[1]}" height="${vb[2]}"`), f + " width/height match viewBox");
    assert.ok(Number(vb[1]) <= 480, f + " stays narrow enough for phones");
    assert.ok(!/<script|<image|<foreignObject|href=|url\(http|@import/i.test(s), f + " is self-contained");
    for (const m of s.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) assert.ok(PALETTE.has(m[0].toLowerCase()), f + " off-palette " + m[0]);
    for (const m of s.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)) assert.ok(Number(m[1]) >= 12, f + " text too small: " + m[1]);
  }
});

function clockHour(svg, stroke, marker) {
  const m = new RegExp(`<line x1="([\\d.]+)" y1="([\\d.]+)" x2="([\\d.]+)" y2="([\\d.]+)" stroke="${stroke}"[^>]*marker-end="url\\(#${marker}\\)"`).exec(svg);
  assert.ok(m, "arrow " + stroke);
  const dx = Number(m[3]) - Number(m[1]);
  const dy = Number(m[4]) - Number(m[2]);
  const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  return (deg + 360) % 360;
}

test("Dyn1 puts X1 30 degrees clockwise (lag) of H1 and Dyn11 30 degrees counterclockwise (lead)", () => {
  const d1 = fs.readFileSync(path.join(dir, "dyn1-phasors.svg"), "utf8");
  const d11 = fs.readFileSync(path.join(dir, "dyn11-phasors.svg"), "utf8");
  const h1 = clockHour(d1, "#00e5ff", "ac");
  assert.ok(Math.abs(h1) < 0.01, "H1 sits at 12 o'clock");
  assert.ok(Math.abs(clockHour(d1, "#ffb000", "aa") - 30) < 0.5, "Dyn1: X1 at 1 o'clock");
  assert.ok(Math.abs(clockHour(d11, "#ffb000", "aa") - 330) < 0.5, "Dyn11: X1 at 11 o'clock");
  assert.match(d1, /LV lags HV by 30°/);
  assert.match(d11, /LV leads HV by 30°/);
});

test("every diagram reference in the study pages exists and carries alt text and a caption", () => {
  const seen = new Set();
  for (const f of mdFiles(path.join(root, "knowledge"))) {
    const text = fs.readFileSync(f, "utf8");
    for (const m of text.matchAll(/^!\[([^\]]*)\]\((knowledge\/img\/xfmr\/[^)\s]+)(?:\s+"([^"]*)")?\)$/gm)) {
      assert.ok(fs.existsSync(path.join(root, m[2])), f + " missing " + m[2]);
      assert.ok(m[1].length >= 25, f + " alt too short for " + m[2]);
      assert.ok(m[3] && m[3].length >= 25, f + " caption missing for " + m[2]);
      seen.add(path.basename(m[2]));
    }
  }
  for (const s of svgs) assert.ok(seen.has(s), s + " is not used on any study page");
});

test("review wording stays on the diagrams and the delta-wye page", () => {
  const read = (name) => fs.readFileSync(path.join(dir, name), "utf8");
  assert.match(read("zero-seq-trapped-in-delta.svg"), /no I0 leaves on H1 H2 H3/);
  assert.ok(!read("zero-seq-trapped-in-delta.svg").includes("none leaves"));
  const ttr = read("ttr-winding-pairs.svg");
  assert.match(ttr, /H1–H3\/X1–X0, H2–H1\/X2–X0, H3–H2\/X3–X0/);
  assert.match(ttr, /H1–H2\/X1–X0, H2–H3\/X2–X0, H3–H1\/X3–X0/);
  assert.match(ttr, /reading = V_LL\(H\) \/ V_LN\(X\), e\.g\. 480\/120\.09 = 3\.997/);
  assert.match(read("ac-polarity-test.svg"), />H2–X1</);
  assert.match(read("ct-polarity-marks.svg"), /Ground the secondary at one point only/);
  const d11 = read("dyn11-phasors.svg");
  const h1 = /<text x="([\d.]+)" y="([\d.]+)"[^>]*>H1<\/text>/.exec(d11);
  const deg = /<text x="([\d.]+)" y="([\d.]+)"[^>]*>30°<\/text>/.exec(d11);
  assert.ok(h1 && deg, "Dyn11 has H1 and 30° labels");
  assert.ok(Math.abs(Number(h1[1]) - Number(deg[1])) >= 30, "H1 and 30° are spaced apart");
  const shift = fs.readFileSync(path.join(root, "knowledge/deep/delta-wye-shift.md"), "utf8");
  assert.ok(!/step-down/i.test(shift), "30° lag is not limited to step-down");
  assert.match(shift, /IEEE C57\.12\.00-2021 §5\.7\.2/);
  assert.match(shift, /IEEE C57\.12\.90-2021 §7/);
  assert.match(shift, /IEEE C37\.91-2021 Annex D/);
  for (const rel of ["knowledge/concepts-level-4.md", "knowledge/deep/differential.md"]) {
    const md = fs.readFileSync(path.join(root, rel), "utf8");
    assert.match(md, /Delta CTs on the wye side also trap zero-sequence current, so an outside ground fault doesn't look like a differential/);
    assert.match(md, /The CT delta must be connected the same way as the bank's delta/);
    assert.match(md, /Many microprocessor relays use wye CTs on both sides and do the shift and zero-sequence removal in settings/);
    assert.match(md, /\(IEEE C37\.91-2021 Annex D\)/);
  }
});

test("study markdown renders an optional figure caption and keeps escaping", () => {
  const html = NetaMd.render('![Alt text](knowledge/img/xfmr/clock-numbers.svg "Hour × 30° <b>lag</b>")');
  assert.match(html, /<figure class="study-fig"><img src="knowledge\/img\/xfmr\/clock-numbers\.svg" alt="Alt text"><figcaption [^>]*>Hour × 30° &lt;b&gt;lag&lt;\/b&gt;<\/figcaption><\/figure>/);
  const plain = NetaMd.render("![Alt text](knowledge/img/xfmr/clock-numbers.svg)");
  assert.ok(!plain.includes("figcaption"));
  assert.equal(NetaMd.render('![x](https://evil.example/a.svg "cap")').includes("<img"), false);
  assert.equal(NetaMd.render('![x](knowledge/img/../a.svg "cap")').includes("<figure"), false);
});

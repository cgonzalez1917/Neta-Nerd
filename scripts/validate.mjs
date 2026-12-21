#!/usr/bin/env node
/**
 * Validate the Neta Nerd question bank.
 * Usage: node scripts/validate.mjs
 */
import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const LEVELS = new Set(["II", "III", "IV"]);
const REMOVED_LEVELS = new Set(["ETT", "I"]);
const DOMAINS = new Set(["safety", "theory", "component", "systems"]);
const REQUIRED = ["id", "level", "topic", "domain", "question", "choices", "answer", "explanation", "reference", "verified", "kb"];
const IMAGE_FIELDS = ["image", "image_width", "image_height", "image_alt", "image_credit"];
const OPTIONAL = new Set(["link", "formula", ...IMAGE_FIELDS]);

// Formula sheet rows, so every Formula line in a calculation explanation can be checked against the sheet.
// Top-level rows are "- G|M | name | formula | note". An indented "  - ↳ | name | formula | steps | note" line is a
// derived form of the row above it. A G line must equal a whole G row, or one exact span of a
// chained G row (a = b = c), or one equation pair cut from such a span.
// M lines must equal a top-level M row's formula or a derived form's formula.
const sheetProblems = [];
const sheetRows = [];
const sheetDerived = [];
const sheetNames = new Map();
{
  const text = await readFile(join(root, "knowledge/formula-sheet.md"), "utf8");
  let base = null;
  const seeName = (name, where) => {
    if (sheetNames.has(name)) sheetProblems.push(`formula-sheet.md: duplicate row name "${name}" (${where} and ${sheetNames.get(name)})`);
    else sheetNames.set(name, where);
  };
  for (const [i, l] of text.split("\n").entries()) {
    const at = `line ${i + 1}`;
    if (/^## /.test(l)) { base = null; continue; }
    const top = /^- ([GM]) \| (.*)$/.exec(l);
    if (top) {
      const p = top[2].split(" | ");
      base = { tag: top[1], name: p[0], formula: p[1] };
      sheetRows.push(base);
      seeName(base.name, at);
      continue;
    }
    const sub = /^\s+- \u21b3 \| (.*)$/.exec(l);
    if (sub) {
      const p = sub[1].split(" | ");
      if (!base) sheetProblems.push(`formula-sheet.md ${at}: derived form "${p[0]}" is not under a base row`);
      else if (p.length < 4 || !p[2]) sheetProblems.push(`formula-sheet.md ${at}: derived form "${p[0]}" needs name | formula | steps | note`);
      seeName(p[0], at);
      sheetDerived.push({ name: p[0], formula: p[1], base: base && base.name });
    } else if (/^\s+- /.test(l)) sheetProblems.push(`formula-sheet.md ${at}: indented row must be a "  - ↳ | name | formula | steps | note" derived form`);
  }
}
const sheetM = new Set([...sheetRows.filter((r) => r.tag === "M").map((r) => r.formula), ...sheetDerived.map((d) => d.formula)]);
const normPF = (t) => t.replace(/\\text\{PF\}/g, "\\cos \\theta");
const sheetGSpans = new Set();
for (const r of sheetRows.filter((x) => x.tag === "G")) {
  sheetGSpans.add(normPF(r.formula));
  for (const span of r.formula.match(/\\\(.*?\\\)/g) || []) {
    const inner = normPF(span.slice(2, -2));
    sheetGSpans.add(`\\(${inner}\\)`);
    const parts = inner.split(" = ");
    for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) sheetGSpans.add(`\\(${parts[i]} = ${parts[j]}\\)`);
  }
}
const onSheetG = (text) => {
  const spans = normPF(text.replace(/\s*\((wye|delta)\)/g, "")).match(/\\\(.*?\\\)/g) || [];
  return spans.length > 0 && spans.every((sp) => sheetGSpans.has(sp));
};

// WebP stores its canvas size in VP8, VP8L or VP8X. No image-library dependency.
function webpSize(data) {
  if (data.length < 20 || data.toString("ascii", 0, 4) !== "RIFF" || data.toString("ascii", 8, 12) !== "WEBP" || data.readUInt32LE(4) + 8 !== data.length) throw new Error("invalid WebP container");
  for (let pos = 12; pos + 8 <= data.length;) {
    const type = data.toString("ascii", pos, pos + 4);
    const size = data.readUInt32LE(pos + 4);
    const start = pos + 8;
    if (start + size > data.length) throw new Error("truncated WebP chunk");
    if (type === "VP8X" && size >= 10) return [1 + data.readUIntLE(start + 4, 3), 1 + data.readUIntLE(start + 7, 3)];
    if (type === "VP8 " && size >= 10 && data.toString("hex", start + 3, start + 6) === "9d012a") return [data.readUInt16LE(start + 6) & 0x3fff, data.readUInt16LE(start + 8) & 0x3fff];
    if (type === "VP8L" && size >= 5 && data[start] === 0x2f) {
      const bits = data.readUInt32LE(start + 1);
      return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
    }
    pos = start + size + (size % 2);
  }
  throw new Error("WebP size not found");
}

// SVG diagrams store size on the root width/height, or on viewBox when those are missing.
function svgSize(text) {
  const width = /\bwidth="(\d+)"/.exec(text);
  const height = /\bheight="(\d+)"/.exec(text);
  if (width && height) return [Number(width[1]), Number(height[1])];
  const vb = /\bviewBox="\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)\s*"/.exec(text);
  if (!vb) throw new Error("SVG size not found");
  const w = Number(vb[1]);
  const h = Number(vb[2]);
  if (!Number.isInteger(w) || !Number.isInteger(h) || w <= 0 || h <= 0) throw new Error("SVG size not found");
  return [w, h];
}

async function validateQuestionImage(q, where) {
  if (!IMAGE_FIELDS.some((key) => key in q)) return;
  for (const key of IMAGE_FIELDS) if (!(key in q)) fail(`${where} image requires ${key}`);
  for (const key of ["image_alt", "image_credit"]) {
    if (typeof q[key] !== "string" || !q[key].trim()) fail(`${where} ${key} must be non-empty text`);
  }
  for (const key of ["image_width", "image_height"]) {
    if (!Number.isInteger(q[key]) || q[key] <= 0) fail(`${where} ${key} must be a positive integer`);
  }
  const photo = typeof q.image === "string" && /^img\/questions\/[a-z0-9-]+\.webp$/.test(q.image);
  const diagram = typeof q.image === "string" && /^knowledge\/img\/schematics\/[a-z0-9-]+\.svg$/.test(q.image);
  if (!photo && !diagram) {
    fail(`${where} image must be img/questions/<lowercase-name>.webp or knowledge/img/schematics/<lowercase-name>.svg`);
    return;
  }
  if (typeof q.image_credit === "string") {
    if (photo && !/^Photo: \S/.test(q.image_credit)) fail(`${where} image_credit must be Photo: <maker or distributor>`);
    if (diagram && !/^Diagram: \S/.test(q.image_credit)) fail(`${where} image_credit must be Diagram: <source>`);
  }
  try {
    if (photo) {
      const size = webpSize(await readFile(join(root, q.image)));
      if (size[0] !== q.image_width || size[1] !== q.image_height) fail(`${where} image dimensions ${q.image_width}x${q.image_height} != file ${size[0]}x${size[1]}`);
    } else {
      const text = await readFile(join(root, q.image), "utf8");
      if (/<script|<foreignObject|href\s*=\s*["']https?:/i.test(text)) fail(`${where} image ${q.image}: SVG must be self-contained`);
      const size = svgSize(text);
      if (size[0] !== q.image_width || size[1] !== q.image_height) fail(`${where} image dimensions ${q.image_width}x${q.image_height} != file ${size[0]}x${size[1]}`);
    }
  } catch (e) { fail(`${where} image ${q.image}: ${e.message}`); }
}

const errors = [];
function fail(msg) { errors.push(msg); }
for (const p of sheetProblems) fail(p);

const index = JSON.parse(await readFile(join(root, "questions/index.json"), "utf8"));
if (!index.issuesUrl || !index.issuesUrl.startsWith("https://")) fail("questions/index.json issuesUrl must be https");
if (!Array.isArray(index.topics) || !index.topics.length) fail("manifest topics missing");

const seenPrefix = new Set();
const seenTopic = new Set();
const questions = [];

for (const topic of index.topics) {
  for (const key of ["id", "title", "file", "idPrefix"]) {
    if (!topic[key]) fail(`topic missing ${key}: ${JSON.stringify(topic)}`);
  }
  if (seenTopic.has(topic.id)) fail(`duplicate topic id ${topic.id}`);
  seenTopic.add(topic.id);
  if (seenPrefix.has(topic.idPrefix)) fail(`duplicate idPrefix ${topic.idPrefix}`);
  seenPrefix.add(topic.idPrefix);
  const path = join(root, "questions", topic.file);
  let rows;
  try { rows = JSON.parse(await readFile(path, "utf8")); }
  catch (e) { fail(`${topic.file}: ${e.message}`); continue; }
  if (!Array.isArray(rows)) { fail(`${topic.file} is not an array`); continue; }
  const idRe = new RegExp("^" + topic.idPrefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "-\\d{3,}$");
  for (const q of rows) {
    q.__file = topic.file;
    const where = `${topic.file}:${q && q.id ? q.id : "?"}`;
    if (!q || typeof q !== "object") { fail(`${where} not an object`); continue; }
    for (const key of REQUIRED) if (!(key in q)) fail(`${where} missing ${key}`);
    for (const key of Object.keys(q)) {
      if (key === "__file") continue;
      if (!REQUIRED.includes(key) && !OPTIONAL.has(key)) fail(`${where} unknown field ${key}`);
    }
    if (typeof q.id !== "string" || !idRe.test(q.id)) fail(`${where} id must match ${topic.idPrefix}-###`);
    const levelValues = Array.isArray(q.level) ? q.level : [q.level];
    if (q.level == null || (typeof q.level === "string" && !q.level.trim()) || (Array.isArray(q.level) && !q.level.length)) fail(`${where} missing level`);
    else if (levelValues.some((level) => REMOVED_LEVELS.has(level))) fail(`${where} level ${JSON.stringify(q.level)} is not allowed; ETT and I were removed`);
    else if (levelValues.length !== 1 || !LEVELS.has(levelValues[0])) fail(`${where} bad level ${JSON.stringify(q.level)}; expected II, III, or IV`);
    if (!DOMAINS.has(q.domain)) fail(`${where} bad domain ${q.domain}`);
    if (q.topic !== topic.id) fail(`${where} topic ${q.topic} != ${topic.id}`);
    if (typeof q.question !== "string" || !q.question.trim()) fail(`${where} empty question`);
    if (typeof q.explanation !== "string" || !q.explanation.trim()) fail(`${where} empty explanation`);
    if (typeof q.reference !== "string" || !q.reference.trim()) fail(`${where} empty reference`);
    if (typeof q.verified !== "boolean") fail(`${where} verified must be boolean`);
    if (!Array.isArray(q.choices) || q.choices.length < 2 || q.choices.length > 6) fail(`${where} choices must be 2–6 strings`);
    else {
      const texts = q.choices.map((c) => (typeof c === "string" ? c.trim() : ""));
      if (texts.some((c) => !c)) fail(`${where} empty choice`);
      if (new Set(texts).size !== texts.length) fail(`${where} duplicate choices`);
    }
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.choices || []).length) fail(`${where} answer index out of range`);
    if (typeof q.kb !== "string" || !/^[a-z0-9-]+\.md#[a-z0-9-]+$/.test(q.kb)) fail(`${where} kb must look like file.md#anchor`);
    if (q.link != null) {
      if (typeof q.link !== "string" || !q.link.startsWith("https://") || /\s/.test(q.link)) fail(`${where} link must be https`);
    }
    if (q.formula != null) {
      if (typeof q.formula !== "string" || q.formula.length > 40 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(q.formula)) fail(`${where} formula must be a lowercase slug such as ohms-law`);
      const steps = String(q.explanation || "").split("\n");
      const has = (re) => steps.some((l) => re.test(l));
      if (!has(/^Given: \S/)) fail(`${where} calculation explanation needs a "Given:" line (see CONTRIBUTING.md, step-by-step math explanations)`);
      if (!has(/^Formula \((on the NETA sheet|not given \u2014 memorize)\): \S/)) fail(`${where} calculation explanation needs a "Formula (on the NETA sheet):" or "Formula (not given \u2014 memorize):" line`);
      if (!has(/^Rearrange: \S/)) fail(`${where} calculation explanation needs a "Rearrange:" line (write "Rearrange: none needed. Use the formula as written." if nothing changes)`);
      for (const l of steps) {
        const mm = /^Formula \(not given \u2014 memorize\): (.+)$/.exec(l);
        if (mm && !sheetM.has(mm[1])) fail(`${where} memorize formula is not a row or derived form on knowledge/formula-sheet.md (add it as an M row, or as a derived form under its base): ${mm[1]}`);
        const gg = /^Formula \(on the NETA sheet\): (.+)$/.exec(l);
        if (gg && !onSheetG(gg[1])) fail(`${where} given formula is not on knowledge/formula-sheet.md as a G row: ${gg[1]}`);
      }
      if (!has(/^Plug in:$/) || !has(/^1\. /)) fail(`${where} calculation explanation needs "Plug in:" followed by numbered steps`);
      if (!has(/^Answer: \S/)) fail(`${where} calculation explanation needs an "Answer:" line`);
    }
    await validateQuestionImage(q, where);
    questions.push(q);
  }
}

const ids = new Map();
for (const q of questions) {
  if (ids.has(q.id)) fail(`duplicate id ${q.id} in ${ids.get(q.id)} and ${q.__file}`);
  else ids.set(q.id, q.__file);
}

const kbCache = new Map();
for (const q of questions) {
  const [file, anchor] = q.kb.split("#");
  if (!kbCache.has(file)) {
    try { kbCache.set(file, await readFile(join(root, "knowledge", file), "utf8")); }
    catch { kbCache.set(file, null); }
  }
  const text = kbCache.get(file);
  if (text == null) fail(`${q.id} kb file missing: ${file}`);
  else if (!text.includes(`{#${anchor}}`)) fail(`${q.id} kb anchor {#${anchor}} not in ${file}`);
}

const queue = await readFile(join(root, "knowledge/review-queue.md"), "utf8");
for (const q of questions) {
  if ((q.level === "II" || q.level === "III") && q.verified === false) {
    if (!queue.includes(`<!-- q:${q.id} -->`)) fail(`review queue missing ${q.id}`);
  }
}

const by = {};
for (const q of questions) {
  by[q.level] = by[q.level] || {};
  by[q.level][q.domain] = (by[q.level][q.domain] || 0) + 1;
}
const verified = questions.filter((q) => q.verified).length;

const toolsPath = join(root, "data/tools.json");
let toolsDoc;
try { toolsDoc = JSON.parse(await readFile(toolsPath, "utf8")); }
catch (e) { fail(`data/tools.json: ${e.message}`); }
if (toolsDoc) {
  const cats = toolsDoc.categories;
  if (!Array.isArray(cats) || !cats.length || cats.some((c) => typeof c !== "string" || !c.trim())) {
    fail("data/tools.json categories must be non-empty strings");
  }
  const catSet = new Set(Array.isArray(cats) ? cats : []);
  if (!Array.isArray(toolsDoc.items)) fail("data/tools.json items must be an array");
  else {
    const seenTool = new Set();
    const https = /^https:\/\/\S+$/;
    const people = new Set(["Angelo", "Cristian"]);
    for (const item of toolsDoc.items) {
      const where = `data/tools.json:${item && item.id ? item.id : "?"}`;
      if (!item || typeof item !== "object") { fail(`${where} not an object`); continue; }
      if (typeof item.id !== "string" || !item.id.trim()) fail(`${where} missing id`);
      else if (seenTool.has(item.id)) fail(`${where} duplicate id`);
      else seenTool.add(item.id);
      if ("status" in item) fail(`${where} status was removed`);
      for (const key of ["added_by", "qty", "unit_price_paid", "date"]) {
        if (key in item) fail(`${where} ${key} belongs on a buyer, not the item`);
      }
      for (const key of ["maker", "model", "name", "subcategory", "use", "unit", "currency", "rating", "notes", "image_credit"]) {
        if (typeof item[key] !== "string" || !item[key].trim()) fail(`${where} missing ${key}`);
      }
      if (item.material != null && (typeof item.material !== "string" || !item.material.trim())) fail(`${where} material must be a non-empty string`);
      if (item.link_label != null && (typeof item.link_label !== "string" || !item.link_label.trim())) fail(`${where} link_label must be a non-empty string`);
      if (!catSet.has(item.category)) fail(`${where} category is not in categories`);
      if (!Array.isArray(item.buyers) || !item.buyers.length) fail(`${where} buyers must be a non-empty array`);
      else {
        const seenBuyer = new Set();
        for (const buyer of item.buyers) {
          const who = `${where} buyer`;
          if (!buyer || typeof buyer !== "object") { fail(`${who} must be an object`); continue; }
          if (!people.has(buyer.name)) fail(`${who} name must be Angelo or Cristian`);
          else if (seenBuyer.has(buyer.name)) fail(`${where} duplicate buyer ${buyer.name}`);
          else seenBuyer.add(buyer.name);
          if (typeof buyer.qty !== "number" || !(buyer.qty > 0)) fail(`${who} qty must be a positive number`);
          if (typeof buyer.unit_price_paid !== "number") fail(`${who} unit_price_paid must be a number`);
          if (buyer.date != null && (typeof buyer.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(buyer.date))) fail(`${who} date must be YYYY-MM-DD`);
        }
      }
      const official = typeof item.official_url === "string" && item.official_url.trim();
      const shopName = typeof item.shop_name === "string" && item.shop_name.trim();
      const shopUrl = typeof item.shop_url === "string" && item.shop_url.trim();
      const shopHome = typeof item.shop_home_url === "string" && item.shop_home_url.trim();
      if (official) {
        if (!https.test(item.official_url)) fail(`${where} official_url must be https`);
        if (typeof item.distributor_name !== "string" || !item.distributor_name.trim()) fail(`${where} missing distributor_name`);
        if (typeof item.distributor_url !== "string" || !https.test(item.distributor_url)) fail(`${where} distributor_url must be https`);
      } else if (shopName && shopUrl && shopHome) {
        if (!https.test(item.shop_url)) fail(`${where} shop_url must be https`);
        if (!https.test(item.shop_home_url)) fail(`${where} shop_home_url must be https`);
      } else {
        fail(`${where} needs official_url plus distributor_name/url, or shop_name, shop_url and shop_home_url`);
      }
      const key = official
        ? `brand\0${item.maker}\0${item.model}`
        : `shop\0${item.shop_name}\0${item.shop_url}`;
      if (seenTool.has(key)) fail(`${where} duplicate product ${official ? item.maker + " " + item.model : item.shop_name}`);
      else seenTool.add(key);
      if (typeof item.image !== "string" || !item.image || item.image.includes("..") || item.image.startsWith("/") || item.image.includes("\\")) {
        fail(`${where} image path is not a repo-relative file`);
      } else {
        try { await readFile(join(root, item.image)); }
        catch { fail(`${where} image missing ${item.image}`); }
        if (!Number.isInteger(item.image_width) || item.image_width <= 0) fail(`${where} image_width must be a positive integer`);
        if (!Number.isInteger(item.image_height) || item.image_height <= 0) fail(`${where} image_height must be a positive integer`);
      }
      if (!Array.isArray(item.field_notes) || item.field_notes.length < 1 || item.field_notes.length > 3 || item.field_notes.some((n) => typeof n !== "string" || !n.trim())) {
        fail(`${where} field_notes must be 1 to 3 strings`);
      }
    }
  }
}

if (errors.length) {
  console.error(`FAILED ${errors.length} problem(s):`);
  for (const e of errors) console.error(" - " + e);
  process.exit(1);
}

console.log(`OK ${questions.length} questions, ${verified} marked verified.`);
for (const level of ["II", "III", "IV"]) {
  const row = by[level] || {};
  const n = Object.values(row).reduce((a, b) => a + b, 0);
  const bits = ["safety", "theory", "component", "systems"].map((d) => `${d} ${row[d] || 0}`).join(", ");
  console.log(`  ${level}: ${n} (${bits})`);
}

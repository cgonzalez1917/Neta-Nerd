import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  EXCERPT_MAX,
  LIBRARY_BYTE_CAP,
  clearLibraryCache,
  parseCatalog,
  scoreChunks,
  searchLibrary,
  selectShards
} from "../functions/api/tutor/_lib.js";
import {
  DEFAULT_SHARD_BUCKET,
  SHARD_MAX_BYTES,
  buildReferenceIndex
} from "./build-library-index.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const builder = path.join(root, "scripts/build-library-index.mjs");
const TOKEN = "PRIVATEEXTRACTTOKEN";

beforeEach(() => {
  clearLibraryCache();
});

function recordingBucket(objects) {
  const calls = [];
  return {
    calls: calls,
    async get(key) {
      calls.push(key);
      if (!Object.prototype.hasOwnProperty.call(objects, key)) return null;
      const value = objects[key];
      const text = typeof value === "string" ? value : JSON.stringify(value);
      return {
        async text() { return text; },
        async json() { return JSON.parse(text); }
      };
    }
  };
}

function diskBucket(dir) {
  const calls = [];
  return {
    calls: calls,
    async get(key) {
      calls.push(key);
      const file = path.join(dir, key);
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
      const text = fs.readFileSync(file, "utf8");
      return {
        size: Buffer.byteLength(text),
        async text() { return text; },
        async json() { return JSON.parse(text); }
      };
    }
  };
}

function reasons(skipped) {
  const counts = {};
  skipped.forEach(function (row) {
    counts[row.reason] = (counts[row.reason] || 0) + 1;
  });
  return counts;
}

function writeExtracts(dir) {
  const textDir = path.join(dir, "text");
  fs.mkdirSync(textDir, { recursive: true });
  const alpha = [
    "Opening note for the alpha guide on the bench before anyone starts.",
    ["INSULATION RESISTANCE", "", TOKEN + " check the feeder leads before the test voltage is applied to the cable."].join("\n"),
    ["7.15.1 Discharge Step", "", "The second reading waits until the cable is discharged and the clamps are off."].join("\n")
  ].join("\f");
  const cable = [
    ["CABLE SHIELD", "", "The concentric neutral stays grounded during this shield continuity check on the cable."].join("\n"),
    "The next page repeats the shield check for the same cable run out at the pole."
  ].join("\f");
  fs.writeFileSync(path.join(textDir, "alpha.txt"), alpha);
  fs.writeFileSync(path.join(textDir, "cable.txt"), cable);
  fs.writeFileSync(path.join(textDir, "empty.txt"), "\f\n   \f");
  fs.writeFileSync(path.join(textDir, "dup.txt"), "Another copy of the alpha guide that should lose to the first id match and stay unused here.");
  return {
    alpha: path.join(textDir, "alpha.txt"),
    cable: path.join(textDir, "cable.txt"),
    empty: path.join(textDir, "empty.txt"),
    missing: path.join(textDir, "missing.txt"),
    dup: path.join(textDir, "dup.txt")
  };
}

function referenceManifest(files) {
  return {
    guides: [
      { id: "alpha-guide", title: "Alpha Guide", publisher: "Public Lab", edition_date: "2023-03", pages: 3, sha256: "abc", topics: ["insulation"], text_path: files.alpha },
      { id: "empty-guide", title: "Empty Guide", publisher: "Public Lab", edition_date: "2020-01", pages: 1, sha256: "eee", topics: [], text_path: files.empty },
      { id: "missing-guide", title: "Missing Guide", publisher: "Public Lab", edition_date: "2020-01", pages: 1, sha256: "mmm", topics: [], text_path: files.missing },
      { id: "no-path", title: "No Path", publisher: "Public Lab", edition_date: "2020-01", pages: 1, sha256: "nnn", topics: [] }
    ],
    cristian_guides: [
      { id: "alpha-guide", title: "Alpha Duplicate", publisher: "Private", edition_date: "2024-01", pages: 1, sha256: "zzz", topics: ["insulation"], notes: "skip me", text_path: files.dup },
      { id: "gamma-guide", title: "Gamma Copy", publisher: "Private", edition_date: "2024-01", pages: 2, sha256: "ABC", topics: ["cables"], text_path: files.cable },
      { id: "cable-guide", title: "Cable Guide", publisher: "Private Lab", edition_date: "2024-06", pages: 2, sha256: "ccc", topics: ["cables"], text_path: files.cable }
    ],
    not_downloaded: [{ id: "skip-me", title: "Not here" }],
    cristian_duplicates_skipped: [{ id: "also-skip", title: "Already skipped" }]
  };
}

test("byte cap, excerpt cap, and catalog constants stay fixed", () => {
  assert.equal(LIBRARY_BYTE_CAP, 8 * 1024 * 1024);
  assert.equal(EXCERPT_MAX, 600);
  assert.equal(SHARD_MAX_BYTES, Math.floor(2.5 * 1024 * 1024));
  assert.equal(DEFAULT_SHARD_BUCKET, "neta-nerd-library");
});

test("parseCatalog keeps book rows and drops a shard id that is not a slug", () => {
  assert.equal(parseCatalog(null), null);
  assert.equal(parseCatalog([]), null);
  assert.equal(parseCatalog({
    books: [{ id: "a", title: "A", shard: "../secret", chunkCount: 1 }],
    shards: [{ id: "../secret", bytes: 10, terms: ["feeder"] }]
  }), null);
  const parsed = parseCatalog({
    v: 2,
    builtAt: "2026-01-01T00:00:00.000Z",
    books: [{
      id: "alpha-guide",
      title: "Alpha Guide",
      edition: "2023-03",
      publisher: "Public Lab",
      topics: ["insulation", ""],
      shard: "alpha-guide",
      chunkCount: 2
    }],
    shards: [{ id: "alpha-guide", bytes: 1200, terms: ["Feeder", "insulation-resistance"] }]
  });
  assert.equal(parsed.v, 2);
  assert.equal(parsed.books[0].title, "Alpha Guide");
  assert.equal(parsed.books[0].edition, "2023-03");
  assert.equal(parsed.books[0].shard, "alpha-guide");
  assert.equal(parsed.books[0].chunkCount, 2);
  assert.deepEqual(parsed.books[0].topics, ["insulation"]);
  assert.equal(parsed.shards[0].bytes, 1200);
  assert.deepEqual(parsed.shards[0].terms, ["feeder", "insulation", "resistance"]);
});

test("selectShards prefers a title match over a shard that only shares stray terms", () => {
  const catalog = {
    v: 2,
    builtAt: "2026-01-01T00:00:00.000Z",
    books: [
      { id: "oil-book", title: "Transformer oil", edition: "2024", publisher: "Lab", topics: ["transformers"], shard: "oil-book", chunkCount: 1 },
      { id: "other-book", title: "Unrelated notes", edition: "2024", publisher: "Lab", topics: ["batteries"], shard: "other-book", chunkCount: 1 }
    ],
    shards: [
      { id: "oil-book", bytes: 100, terms: ["sample"] },
      { id: "other-book", bytes: 100, terms: ["insulation", "resistance", "feeder", "cable"] }
    ]
  };
  const byTitle = selectShards(catalog, "transformer oil dielectric");
  assert.equal(byTitle[0].id, "oil-book");
  assert.equal(byTitle.some(function (row) { return row.id === "other-book"; }), false);
  const byTerm = selectShards(catalog, "insulation feeder");
  assert.equal(byTerm[0].id, "other-book");
  assert.deepEqual(selectShards(catalog, "what is it"), []);
});

test("excerpts stay within 600 characters", () => {
  const pad = "alpha ".repeat(500);
  const text = pad + "feeder cable " + pad;
  const ranked = scoreChunks([{
    id: "long-0001",
    book: "Field notes",
    edition: "study",
    section: "Insulation",
    page: 8,
    text: text
  }], "feeder cable", 1);
  assert.equal(ranked.length, 1);
  assert.ok(ranked[0].excerpt.length <= EXCERPT_MAX);
  assert.ok(ranked[0].excerpt.length < text.length);
  assert.match(ranked[0].excerpt, /feeder/);
  assert.equal(ranked[0].book, "Field notes");
  assert.equal(ranked[0].page, 8);
});

test("search stops at the byte cap and does not open shards that would pass it", async () => {
  const three = 3 * 1024 * 1024;
  function shard(id, section) {
    return {
      v: 2,
      id: id,
      chunks: [{
        id: id + "-0001",
        book: "Field notes",
        edition: "study",
        section: section,
        page: 4,
        text: "Set up an insulation-resistance test on a feeder in the " + section + " notes."
      }]
    };
  }
  const catalog = {
    v: 2,
    builtAt: "2026-01-01T00:00:00.000Z",
    books: ["part-a", "part-b", "part-c"].map(function (id) {
      return { id: id, title: "Field notes", edition: "study", publisher: "Lab", topics: ["insulation"], shard: id, chunkCount: 1 };
    }),
    shards: [
      { id: "aa-huge", bytes: LIBRARY_BYTE_CAP + 1, terms: ["feeder", "insulation"] },
      { id: "part-a", bytes: three, terms: ["feeder", "insulation"] },
      { id: "part-b", bytes: three, terms: ["feeder", "insulation"] },
      { id: "part-c", bytes: three, terms: ["feeder", "insulation"] }
    ]
  };
  const bucket = recordingBucket({
    "index/catalog.json": catalog,
    "index/shards/part-a.json": shard("part-a", "Part A"),
    "index/shards/part-b.json": shard("part-b", "Part B"),
    "index/shards/part-c.json": shard("part-c", "Part C"),
    "index/shards/aa-huge.json": shard("aa-huge", "Huge")
  });
  const excerpts = await searchLibrary(bucket, "feeder insulation");
  assert.ok(excerpts.length >= 1);
  assert.ok(excerpts.length <= 2);
  const sections = excerpts.map(function (row) { return row.section; });
  assert.equal(sections.includes("Huge"), false);
  assert.equal(sections.includes("Part C"), false);
  excerpts.forEach(function (row) {
    assert.ok(row.excerpt.length <= EXCERPT_MAX);
    assert.equal(row.book, "Field notes");
    assert.equal(row.edition, "study");
    assert.equal(typeof row.page, "number");
  });
  assert.deepEqual(bucket.calls.filter(function (key) { return key === "index/catalog.json"; }), ["index/catalog.json"]);
  assert.equal(bucket.calls.includes("index/shards/aa-huge.json"), false);
  assert.equal(bucket.calls.includes("index/shards/part-c.json"), false);
  assert.equal(bucket.calls.includes("index/shards/part-a.json"), true);
  assert.equal(bucket.calls.includes("index/shards/part-b.json"), true);
  const again = await searchLibrary(bucket, "feeder insulation");
  assert.ok(again.length >= 1);
  assert.deepEqual(bucket.calls.filter(function (key) { return key === "index/catalog.json"; }), ["index/catalog.json"]);
});

test("a missing catalog falls back to legacy chunks.json", async () => {
  const bucket = recordingBucket({
    "index/chunks.json": {
      v: 1,
      chunks: [{
        id: "notes-0001",
        book: "Field notes",
        edition: "study",
        section: "Batteries",
        page: 9,
        text: "Water a flooded battery only after the charge current has tapered."
      }]
    }
  });
  const excerpts = await searchLibrary(bucket, "flooded battery vents");
  assert.equal(excerpts[0].section, "Batteries");
  assert.equal(excerpts[0].book, "Field notes");
  assert.equal(excerpts[0].edition, "study");
  assert.equal(excerpts[0].page, 9);
  assert.ok(bucket.calls.includes("index/catalog.json"));
  assert.ok(bucket.calls.includes("index/chunks.json"));
  assert.equal(bucket.calls.some(function (key) { return key.startsWith("index/shards/"); }), false);
});

test("a broken catalog still falls back to chunks.json", async () => {
  const bucket = recordingBucket({
    "index/catalog.json": "{",
    "index/chunks.json": {
      chunks: [{
        id: "notes-0002",
        book: "Field notes",
        edition: "study",
        section: "Insulation resistance",
        page: 4,
        text: "Discharge the feeder before the insulation-resistance leads go on."
      }]
    }
  });
  const excerpts = await searchLibrary(bucket, "insulation resistance feeder");
  assert.equal(excerpts[0].section, "Insulation resistance");
});

test("an unbound, empty, or throwing bucket returns no excerpts", async () => {
  assert.deepEqual(await searchLibrary(undefined, "feeder"), []);
  assert.deepEqual(await searchLibrary(null, "feeder"), []);
  assert.deepEqual(await searchLibrary({}, "feeder"), []);
  assert.deepEqual(await searchLibrary(recordingBucket({}), "feeder"), []);
  assert.deepEqual(await searchLibrary({ async get() { throw new Error("r2 down"); } }, "feeder"), []);
});

test("the reference builder shards a synthetic manifest and skips empties and duplicates", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "neta-lib-"));
  try {
    const files = writeExtracts(dir);
    const manifest = referenceManifest(files);
    const builtAt = "2026-01-01T00:00:00.000Z";
    const result = buildReferenceIndex(manifest, { manifestDir: dir, builtAt: builtAt });
    const ids = result.books.map(function (book) { return book.id; });
    assert.deepEqual(ids.sort(), ["alpha-guide", "cable-guide"]);
    assert.equal(result.skipped.some(function (row) { return row.id === "skip-me" || row.id === "also-skip"; }), false);
    assert.deepEqual(reasons(result.skipped), {
      empty: 1,
      missing: 1,
      "no-text-path": 1,
      "duplicate-id": 1,
      "duplicate-sha256": 1
    });
    assert.equal(result.catalog.v, 2);
    assert.equal(result.catalog.builtAt, builtAt);
    assert.ok(result.catalogBytes < 1024 * 1024);
    assert.ok(result.catalogBytes > 0);
    assert.ok(result.largestShardBytes <= SHARD_MAX_BYTES);
    assert.equal(result.chunkCount > 0, true);
    const alpha = result.catalog.books.find(function (book) { return book.id === "alpha-guide"; });
    assert.equal(alpha.title, "Alpha Guide");
    assert.equal(alpha.edition, "2023-03");
    assert.equal(alpha.publisher, "Public Lab");
    assert.deepEqual(alpha.topics, ["insulation"]);
    assert.equal(alpha.shard, "alpha-guide");
    assert.equal(alpha.chunkCount > 0, true);
    const alphaShard = JSON.parse(result.shards.find(function (shard) { return shard.id === "alpha-guide"; }).json);
    const marked = alphaShard.chunks.find(function (chunk) { return chunk.text.includes(TOKEN); });
    assert.equal(marked.section, "INSULATION RESISTANCE");
    assert.equal(marked.page, 2);
    assert.equal(marked.book, "Alpha Guide");
    assert.equal(marked.edition, "2023-03");
    assert.deepEqual(Object.keys(marked).sort(), ["book", "edition", "id", "page", "section", "text"]);
    const discharge = alphaShard.chunks.find(function (chunk) { return /discharged/.test(chunk.text); });
    assert.equal(discharge.section, "7.15.1 Discharge Step");
    assert.equal(discharge.page, 3);
    assert.equal(result.catalogJson.toLowerCase().includes("check the feeder leads"), false);
    const picked = selectShards(result.catalog, "feeder leads");
    assert.equal(picked[0].id, "alpha-guide");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("blank sha256 values do not collapse two books, and a big book splits under the byte limit", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "neta-lib-"));
  try {
    const textDir = path.join(dir, "text");
    fs.mkdirSync(textDir);
    const sentence = "Check the feeder insulation before applying the test leads to this cable run. ";
    fs.writeFileSync(path.join(textDir, "one.txt"), sentence.repeat(8));
    fs.writeFileSync(path.join(textDir, "two.txt"), ("Record the shield reading on the cable neutral. ").repeat(8));
    const plain = {
      guides: [
        { id: "one-book", title: "One Book", edition_date: "2020", sha256: "", topics: ["one"], text_path: path.join(textDir, "one.txt") },
        { id: "two-book", title: "Two Book", edition_date: "2021", sha256: "  ", topics: ["two"], text_path: path.join(textDir, "two.txt") }
      ]
    };
    const both = buildReferenceIndex(plain, { manifestDir: dir, builtAt: "2026-01-01T00:00:00.000Z" });
    assert.deepEqual(both.books.map(function (book) { return book.id; }).sort(), ["one-book", "two-book"]);
    const para = sentence.repeat(12);
    fs.writeFileSync(path.join(textDir, "split.txt"), [para, para, para, para].join("\f"));
    const splitManifest = {
      guides: [{ id: "split-book", title: "Split Book", edition_date: "2022", sha256: "split", topics: ["feeders"], text_path: path.join(textDir, "split.txt") }]
    };
    const loose = buildReferenceIndex(splitManifest, { manifestDir: dir, builtAt: "2026-01-01T00:00:00.000Z" });
    assert.equal(loose.shards.length, 1);
    const sample = JSON.parse(loose.shards[0].json).chunks[0];
    const oneBytes = Buffer.byteLength(JSON.stringify({ v: 2, id: "split-book-01", chunks: [sample] }), "utf8");
    const limit = oneBytes + 40;
    const tight = buildReferenceIndex(splitManifest, { manifestDir: dir, maxShardBytes: limit, builtAt: "2026-01-01T00:00:00.000Z" });
    assert.ok(tight.shards.length > 1);
    tight.shards.forEach(function (shard) {
      assert.match(shard.id, /^split-book-\d\d$/);
      const rows = JSON.parse(shard.json).chunks;
      if (rows.length > 1) assert.ok(shard.bytes <= limit, shard.id + " is " + shard.bytes);
      rows.forEach(function (chunk) { assert.ok(chunk.text.length < 2000); });
    });
    assert.equal(new Set(tight.books.map(function (book) { return book.id; })).size, 1);
    assert.equal(tight.books.length, tight.shards.length);
    assert.ok(tight.catalogBytes < 1024 * 1024);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the builder CLI prints upload commands with the catalog last and does not print extract text", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "neta-lib-"));
  try {
    const files = writeExtracts(dir);
    const manifestPath = path.join(dir, "manifest.json");
    fs.writeFileSync(manifestPath, JSON.stringify(referenceManifest(files)));
    const out = path.join(dir, "out");
    const run = spawnSync(process.execPath, [
      builder,
      "--manifest", manifestPath,
      "--dir", out,
      "--bucket", "neta-nerd-library"
    ], { encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
    assert.equal((run.stdout + run.stderr).includes(TOKEN), false);
    assert.match(run.stdout, /books 2 skipped 5 chunks \d+ shards \d+ largest \d+ catalog \d+/);
    const lines = run.stdout.split("\n").filter(function (line) { return line.startsWith("npx wrangler r2 object put "); });
    assert.ok(lines.length >= 2);
    assert.equal(lines.slice(0, -1).every(function (line) {
      return line.includes("neta-nerd-library/index/shards/") && line.endsWith("--remote");
    }), true);
    assert.match(lines[lines.length - 1], /npx wrangler r2 object put neta-nerd-library\/index\/catalog\.json --file .+ --remote$/);
    assert.equal(lines.some(function (line) { return line.includes("index/chunks.json"); }), false);
    assert.equal(fs.existsSync(path.join(out, "index/chunks.json")), false);
    const catalog = JSON.parse(fs.readFileSync(path.join(out, "index/catalog.json"), "utf8"));
    assert.equal(catalog.v, 2);
    assert.ok(Buffer.byteLength(JSON.stringify(catalog)) < 1024 * 1024);
    const shardFile = path.join(out, "index/shards/alpha-guide.json");
    assert.equal(fs.existsSync(shardFile), true);
    assert.match(fs.readFileSync(shardFile, "utf8"), new RegExp(TOKEN));
    const bucket = diskBucket(out);
    const excerpts = await searchLibrary(bucket, "feeder leads");
    assert.equal(excerpts[0].book, "Alpha Guide");
    assert.equal(excerpts[0].edition, "2023-03");
    assert.equal(excerpts[0].section, "INSULATION RESISTANCE");
    assert.equal(excerpts[0].page, 2);
    assert.ok(excerpts[0].excerpt.length <= EXCERPT_MAX);
    assert.equal(bucket.calls.includes("index/catalog.json"), true);
    assert.equal(bucket.calls.includes("index/shards/alpha-guide.json"), true);
    assert.equal(bucket.calls.includes("index/chunks.json"), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("the sharded CLI defaults to the neta-nerd-library bucket", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "neta-lib-"));
  try {
    const files = writeExtracts(dir);
    const manifestPath = path.join(dir, "manifest.json");
    fs.writeFileSync(manifestPath, JSON.stringify(referenceManifest(files)));
    const run = spawnSync(process.execPath, [
      builder,
      "--manifest", manifestPath,
      "--dir", path.join(dir, "out")
    ], { encoding: "utf8" });
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /npx wrangler r2 object put neta-nerd-library\/index\/catalog\.json /);
    assert.equal(run.stdout.includes(TOKEN), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

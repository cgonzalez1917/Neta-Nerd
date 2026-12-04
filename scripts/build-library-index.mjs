#!/usr/bin/env node
/* Build a private R2 chunk index from local text, Markdown, JSON, or PDFs.
   Do not commit the output, a source PDF, an extract, or a verbatim standards passage.

   Sharded library (about 22,000 pages). Reads guides + cristian_guides from the
   field-tech manifest. Ignores not_downloaded and cristian_duplicates_skipped.
   Writes index/catalog.json and index/shards/<slug>.json. Add --upload to run the
   puts; the catalog is uploaded last.

     node scripts/build-library-index.mjs \
       --manifest /workspace/fieldtech/references/manifest.json \
       --dir ./library-out --bucket neta-nerd-library --upload

   One file (legacy single chunks.json):
     node scripts/build-library-index.mjs \
       --book "NETA Study Guide" --edition "public" --section "General" \
       --input ./private/neta-study-guide.txt \
       --dir ./library-out --bucket neta-library

   Small manifest (paths are relative to the manifest):
     { "books": [ { "file": "neta-study-guide.txt", "book": "NETA Study Guide", "edition": "public", "section": "General" } ] }

   Plain text may mark a page with a line `@@page 12`. Markdown headings (#, ##, ###),
   numbered headings, and short all-caps lines become the section. Form feeds
   (\f) become page numbers. PDFs in the legacy mode need poppler's pdftotext.

   JSON input is either { "chunks": [ { "section", "page", "text" } ] } or an array of those objects.
   Book and edition come from the flags or the JSON object. */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TARGET = 1000;
const HARD = 1400;
export const SHARD_MAX_BYTES = Math.floor(2.5 * 1024 * 1024);
export const DEFAULT_REFERENCE_MANIFEST = "/workspace/fieldtech/references/manifest.json";
export const DEFAULT_SHARD_BUCKET = "neta-nerd-library";
const CATALOG_TARGET_BYTES = 900 * 1024;
const MIN_EXTRACT_CHARS = 40;
const TERMS_PER_SHARD = 32;
const TERM_STOP = new Set([
  "a", "an", "the", "of", "to", "and", "or", "for", "in", "on", "is", "it", "at", "by",
  "be", "as", "with", "from", "that", "this", "what", "how", "should", "i", "my", "me",
  "do", "we", "you", "your", "before", "after", "about", "into", "over", "can", "if",
  "page", "table", "figure", "section", "shall", "may", "not", "are", "was", "were",
  "been", "have", "has", "had", "will", "than", "then", "also", "such", "other",
  "only", "when", "where", "which", "their", "there", "these", "those", "using",
  "used", "use", "any", "all", "per", "via", "within", "without", "between", "each",
  "its", "they", "them", "our", "but", "out", "up", "no", "yes", "one", "two"
]);

export function slug(value) {
  const out = String(value || "book").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return (out || "book").slice(0, 48);
}

function splitPages(text) {
  const source = String(text || "").replace(/\r\n/g, "\n");
  const hasFeed = source.includes("\f");
  return source.split("\f").map(function (part, index) {
    let number = hasFeed ? index + 1 : "";
    const kept = [];
    part.split("\n").forEach(function (line) {
      const marker = /^@@page\s+(\d+)\s*$/.exec(line.trim());
      if (marker) {
        number = Number(marker[1]);
        return;
      }
      kept.push(line);
    });
    return { number: number, text: kept.join("\n") };
  }).filter(function (page, index, all) {
    return page.text.trim() || all.length === 1;
  });
}

function headingOf(line) {
  const text = String(line || "").trim();
  if (!text || text.length > 100) return "";
  const md = /^(#{1,3})\s+(.+)$/.exec(text);
  if (md) return md[2].replace(/\s*\{#[a-z0-9-]+\}\s*$/i, "").trim();
  if (/^\d+(?:\.\d+){1,5}\s+[A-Za-z]/.test(text)) {
    const words = text.split(/\s+/);
    if (words.length >= 2 && words.length <= 14) return text;
  }
  const letters = text.replace(/[^A-Za-z]/g, "");
  const words = text.split(/\s+/).filter(Boolean);
  if (letters.length >= 8 && letters === letters.toUpperCase() && words.length >= 2 && words.length <= 12 && !/[a-z]/.test(text)) {
    return text;
  }
  return "";
}

function blocksOnPage(text, baseSection) {
  const lines = String(text || "").split("\n");
  const blocks = [];
  let section = baseSection || "";
  let buf = [];
  function flush() {
    const body = buf.join("\n").trim();
    buf = [];
    if (!body) return;
    blocks.push({ section: section, text: body });
  }
  lines.forEach(function (line) {
    const heading = headingOf(line);
    if (heading) {
      flush();
      section = heading;
      return;
    }
    buf.push(line);
  });
  flush();
  return blocks;
}

function packText(text) {
  const paras = String(text || "").split(/\n{2,}/).map(function (part) { return part.trim(); }).filter(Boolean);
  const pieces = [];
  let buf = "";
  function flush() {
    if (buf.trim()) pieces.push(buf.trim());
    buf = "";
  }
  paras.forEach(function (para) {
    if (para.length > HARD) {
      flush();
      let line = "";
      para.split(/\s+/).forEach(function (word) {
        if (!word) return;
        if (line && (line.length + 1 + word.length) > TARGET) {
          pieces.push(line);
          line = word;
        } else line = line ? line + " " + word : word;
      });
      if (line) pieces.push(line);
      return;
    }
    if (!buf) buf = para;
    else if ((buf.length + 2 + para.length) <= TARGET) buf += "\n\n" + para;
    else {
      flush();
      buf = para;
    }
  });
  flush();
  return pieces;
}

export function chunkPlainText(text, meta) {
  const book = String((meta && meta.book) || "").trim();
  const edition = String((meta && meta.edition) || "").trim();
  const baseSection = String((meta && meta.section) || "").trim();
  const chunks = [];
  splitPages(text).forEach(function (page) {
    blocksOnPage(page.text, baseSection).forEach(function (block) {
      packText(block.text).forEach(function (piece) {
        if (!piece.trim()) return;
        chunks.push({
          book: book,
          edition: edition,
          section: block.section || "",
          page: page.number === "" || page.number == null ? "" : page.number,
          text: piece.trim()
        });
      });
    });
  });
  return chunks;
}

function assignIds(chunks) {
  const counts = {};
  return chunks.map(function (chunk) {
    const base = slug(chunk.book);
    counts[base] = (counts[base] || 0) + 1;
    return {
      id: base + "-" + String(counts[base]).padStart(4, "0"),
      book: chunk.book,
      edition: chunk.edition,
      section: chunk.section || "",
      page: chunk.page == null ? "" : chunk.page,
      text: chunk.text
    };
  });
}

export function buildLibrary(docs) {
  const chunks = [];
  (docs || []).forEach(function (doc) {
    const book = String((doc && doc.book) || "").trim();
    const edition = String((doc && doc.edition) || "").trim();
    const section = String((doc && doc.section) || "").trim();
    if (doc && Array.isArray(doc.chunks)) {
      doc.chunks.forEach(function (row) {
        const made = chunkPlainText(row && row.text, {
          book: (row && row.book) || book,
          edition: (row && row.edition) || edition,
          section: (row && row.section) || section
        });
        made.forEach(function (chunk) {
          if ((chunk.page === "" || chunk.page == null) && row && row.page != null && row.page !== "") chunk.page = row.page;
          chunks.push(chunk);
        });
      });
      return;
    }
    chunkPlainText(doc && doc.text, { book: book, edition: edition, section: section }).forEach(function (chunk) {
      chunks.push(chunk);
    });
  });
  return assignIds(chunks);
}

export function groupBooks(chunks) {
  const order = [];
  const map = new Map();
  chunks.forEach(function (chunk) {
    const key = chunk.book + "\n" + chunk.edition;
    if (!map.has(key)) {
      map.set(key, []);
      order.push(key);
    }
    map.get(key).push(chunk);
  });
  return order.map(function (key) {
    const rows = map.get(key);
    return { book: rows[0].book, edition: rows[0].edition, slug: slug(rows[0].book), chunks: rows };
  });
}

function pdftotext(file) {
  const run = spawnSync("pdftotext", ["-layout", "-enc", "UTF-8", file, "-"], {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024
  });
  if (run.error && run.error.code === "ENOENT") {
    throw new Error("pdftotext is not installed. Install poppler, or export the PDF to a .txt file first.");
  }
  if (run.status !== 0) throw new Error("pdftotext failed for " + path.basename(file) + ". Export that PDF to text and pass the .txt file.");
  return run.stdout || "";
}

function readInput(file, meta) {
  const ext = path.extname(file).toLowerCase();
  if (ext === ".pdf") return Object.assign({}, meta, { text: pdftotext(file) });
  const raw = fs.readFileSync(file, "utf8");
  if (ext === ".json") {
    let data;
    try { data = JSON.parse(raw); }
    catch (e) { throw new Error("Could not read " + path.basename(file)); }
    if (Array.isArray(data)) return Object.assign({}, meta, { chunks: data });
    if (data && Array.isArray(data.chunks)) {
      return {
        book: meta.book || data.book || "",
        edition: meta.edition || data.edition || "",
        section: meta.section || data.section || "",
        chunks: data.chunks
      };
    }
    throw new Error("JSON input needs a chunks array: " + path.basename(file));
  }
  return Object.assign({}, meta, { text: raw });
}

function assertMeta(doc, label) {
  if (!String(doc.book || "").trim()) throw new Error(label + " needs a book name.");
  if (!String(doc.edition || "").trim()) throw new Error(label + " needs an edition.");
}

function readManifest(file) {
  let data;
  try { data = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (e) { throw new Error("Could not read the manifest."); }
  const books = Array.isArray(data) ? data : data && data.books;
  if (!Array.isArray(books) || !books.length) throw new Error("Manifest needs a books array.");
  const dir = path.dirname(path.resolve(file));
  return books.map(function (row, index) {
    if (!row || typeof row.file !== "string" || !row.file.trim()) throw new Error("Manifest book " + (index + 1) + " needs a file.");
    const full = path.resolve(dir, row.file);
    return readInput(full, {
      book: row.book || "",
      edition: row.edition || "",
      section: row.section || ""
    });
  });
}

export function isReferenceManifest(data) {
  return !!data && typeof data === "object" && !Array.isArray(data) && (Array.isArray(data.guides) || Array.isArray(data.cristian_guides));
}

function usableText(raw) {
  const folded = String(raw || "").replace(/\f/g, " ").replace(/\s+/g, " ").trim();
  const alnum = folded.replace(/[^A-Za-z0-9]+/g, "");
  if (alnum.length < MIN_EXTRACT_CHARS) return "";
  return String(raw);
}

function collectReferenceEntries(manifest) {
  const guides = Array.isArray(manifest.guides) ? manifest.guides : [];
  const extra = Array.isArray(manifest.cristian_guides) ? manifest.cristian_guides : [];
  const entries = [];
  const skipped = [];
  guides.concat(extra).forEach(function (row) {
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      skipped.push({ id: "", reason: "invalid" });
      return;
    }
    const id = String(row.id || "").trim();
    if (!id) {
      skipped.push({ id: "", reason: "no-id" });
      return;
    }
    entries.push(row);
  });
  return { entries: entries, skipped: skipped };
}

function readEntryText(entry, manifestDir) {
  const given = entry && entry.text_path;
  if (typeof given !== "string" || !given.trim()) return { reason: "no-text-path" };
  const full = path.isAbsolute(given) ? given : path.resolve(manifestDir || process.cwd(), given);
  let raw;
  try { raw = fs.readFileSync(full, "utf8"); }
  catch (e) { return { reason: "missing" }; }
  const text = usableText(raw);
  if (!text) return { reason: "empty" };
  return { text: text };
}

function topicList(value) {
  if (!Array.isArray(value)) return [];
  const out = [];
  value.forEach(function (item) {
    const text = String(item == null ? "" : item).trim();
    if (!text || text.length > 80 || out.length >= 24) return;
    out.push(text);
  });
  return out;
}

function assignBookIds(bookId, chunks) {
  const base = slug(bookId);
  return chunks.map(function (chunk, index) {
    return {
      id: base + "-" + String(index + 1).padStart(4, "0"),
      book: chunk.book,
      edition: chunk.edition,
      section: chunk.section || "",
      page: chunk.page == null ? "" : chunk.page,
      text: chunk.text
    };
  });
}

function shellBytes(id) {
  return Buffer.byteLength(JSON.stringify({ v: 2, id: id, chunks: [] }), "utf8");
}

function chunkBytes(chunk) {
  return Buffer.byteLength(JSON.stringify(chunk), "utf8");
}

function payloadWeight(id, rows) {
  let total = shellBytes(id);
  for (let i = 0; i < rows.length; i++) {
    total += chunkBytes(rows[i]);
    if (i) total += 1;
  }
  return total;
}

function slugTaken(base, used) {
  if (used.has(base)) return true;
  const prefix = base + "-";
  for (const id of used) {
    if (id.startsWith(prefix)) return true;
  }
  return false;
}

function reserveSlug(bookId, used) {
  let base = slug(bookId);
  if (!slugTaken(base, used)) return base;
  let n = 2;
  while (slugTaken(base + "-" + n, used)) n += 1;
  return base + "-" + n;
}

export function packBookChunks(bookId, chunks, maxBytes, usedSlugs) {
  const limit = maxBytes > 0 ? maxBytes : SHARD_MAX_BYTES;
  const used = usedSlugs || new Set();
  const base = reserveSlug(bookId, used);
  const rows = chunks || [];
  if (payloadWeight(base, rows) <= limit) {
    used.add(base);
    return [{ id: base, chunks: rows }];
  }
  const parts = [];
  let current = [];
  let weight = 0;
  let index = 1;
  function partId(i) {
    return base + "-" + String(i).padStart(2, "0");
  }
  rows.forEach(function (chunk) {
    const id = partId(index);
    const add = chunkBytes(chunk) + (current.length ? 1 : 0);
    if (current.length && weight + add > limit) {
      parts.push({ id: id, chunks: current });
      index += 1;
      current = [chunk];
      weight = shellBytes(partId(index)) + chunkBytes(chunk);
      return;
    }
    if (!current.length) weight = shellBytes(id);
    current.push(chunk);
    weight += add;
  });
  if (current.length) parts.push({ id: partId(index), chunks: current });
  used.add(base);
  parts.forEach(function (part) { used.add(part.id); });
  return parts;
}

function termCounts(chunks) {
  const tf = {};
  (chunks || []).forEach(function (chunk) {
    const seen = new Set();
    const words = String((chunk.section || "") + " " + (chunk.text || "")).toLowerCase().match(/[a-z0-9]+/g) || [];
    words.forEach(function (term) {
      if (term.length < 3 || term.length > 32 || TERM_STOP.has(term) || seen.has(term) || /^\d+$/.test(term)) return;
      seen.add(term);
      tf[term] = (tf[term] || 0) + 1;
    });
  });
  return tf;
}

function distinctiveTerms(shardChunks) {
  const counts = shardChunks.map(function (shard) { return termCounts(shard.chunks); });
  const df = {};
  counts.forEach(function (tf) {
    Object.keys(tf).forEach(function (term) { df[term] = (df[term] || 0) + 1; });
  });
  const n = shardChunks.length || 1;
  return counts.map(function (tf) {
    const ranked = Object.keys(tf).map(function (term) {
      const idf = Math.log(1 + n / (df[term] || 1));
      return { term: term, score: (1 + Math.log(1 + tf[term])) * idf };
    });
    ranked.sort(function (a, b) { return b.score - a.score || a.term.localeCompare(b.term); });
    return ranked.slice(0, TERMS_PER_SHARD).map(function (row) { return row.term; });
  });
}

function labelTerms(book) {
  const words = String([book.title, book.publisher].concat(book.topics || []).join(" ")).toLowerCase().match(/[a-z0-9]+/g) || [];
  const out = [];
  const seen = new Set();
  words.forEach(function (term) {
    if (term.length < 3 || TERM_STOP.has(term) || seen.has(term)) return;
    seen.add(term);
    out.push(term);
  });
  return out;
}

function fitCatalog(catalog) {
  function size() { return Buffer.byteLength(JSON.stringify(catalog), "utf8"); }
  const caps = [16, 8, 4];
  for (let i = 0; i < caps.length && size() > CATALOG_TARGET_BYTES; i++) {
    catalog.shards.forEach(function (shard) {
      if (shard.terms.length > caps[i]) shard.terms = shard.terms.slice(0, caps[i]);
    });
  }
  return catalog;
}

export function buildReferenceIndex(manifest, options) {
  const opts = options || {};
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) throw new Error("Could not read the manifest.");
  if (!isReferenceManifest(manifest)) throw new Error("Manifest needs guides or cristian_guides.");
  const manifestDir = opts.manifestDir || "";
  const maxBytes = opts.maxShardBytes > 0 ? opts.maxShardBytes : SHARD_MAX_BYTES;
  const collected = collectReferenceEntries(manifest);
  const skipped = collected.skipped.slice();
  const built = [];
  const usedSlugs = new Set();
  const seenId = new Set();
  const seenHash = new Set();
  collected.entries.forEach(function (entry) {
    const id = String(entry.id || "").trim();
    const hash = String(entry.sha256 || "").trim().toLowerCase();
    if (seenId.has(id)) {
      skipped.push({ id: id, reason: "duplicate-id" });
      return;
    }
    if (hash && seenHash.has(hash)) {
      skipped.push({ id: id, reason: "duplicate-sha256" });
      return;
    }
    const read = opts.readText ? opts.readText(entry) : readEntryText(entry, manifestDir);
    if (!read || read.reason) {
      skipped.push({ id: id, reason: (read && read.reason) || "missing" });
      return;
    }
    const title = String(entry.title || entry.id || "").trim() || String(entry.id);
    const edition = String(entry.edition_date || entry.edition || "").trim();
    const publisher = String(entry.publisher || "").trim();
    const topics = topicList(entry.topics);
    const rawChunks = chunkPlainText(read.text, { book: title, edition: edition, section: "" });
    if (!rawChunks.length) {
      skipped.push({ id: id, reason: "empty" });
      return;
    }
    seenId.add(id);
    if (hash) seenHash.add(hash);
    const chunks = assignBookIds(entry.id, rawChunks);
    packBookChunks(entry.id, chunks, maxBytes, usedSlugs).forEach(function (part) {
      built.push({
        id: String(entry.id),
        title: title,
        edition: edition,
        publisher: publisher,
        topics: topics,
        shard: part.id,
        chunkCount: part.chunks.length,
        chunks: part.chunks
      });
    });
  });
  const shardMap = new Map();
  built.forEach(function (book) {
    if (!shardMap.has(book.shard)) shardMap.set(book.shard, []);
    book.chunks.forEach(function (chunk) { shardMap.get(book.shard).push(chunk); });
  });
  const shardIds = Array.from(shardMap.keys()).sort();
  const shardChunks = shardIds.map(function (id) { return { id: id, chunks: shardMap.get(id) }; });
  const termsByShard = {};
  distinctiveTerms(shardChunks).forEach(function (terms, index) {
    termsByShard[shardIds[index]] = terms;
  });
  built.forEach(function (book) {
    const have = new Set(termsByShard[book.shard] || []);
    const merged = (termsByShard[book.shard] || []).slice();
    labelTerms(book).forEach(function (term) {
      if (have.has(term) || merged.length >= TERMS_PER_SHARD) return;
      have.add(term);
      merged.push(term);
    });
    termsByShard[book.shard] = merged;
  });
  const shardFiles = shardIds.map(function (id) {
    const json = JSON.stringify({ v: 2, id: id, chunks: shardMap.get(id) });
    return { id: id, bytes: Buffer.byteLength(json, "utf8"), json: json };
  });
  const catalog = fitCatalog({
    v: 2,
    builtAt: opts.builtAt || new Date().toISOString(),
    books: built.map(function (book) {
      return {
        id: book.id,
        title: book.title,
        edition: book.edition,
        publisher: book.publisher,
        topics: book.topics,
        shard: book.shard,
        chunkCount: book.chunkCount
      };
    }),
    shards: shardIds.map(function (id) {
      const file = shardFiles.find(function (shard) { return shard.id === id; });
      return { id: id, bytes: file ? file.bytes : 0, terms: termsByShard[id] || [] };
    })
  });
  const catalogJson = JSON.stringify(catalog);
  let chunkCount = 0;
  let largest = 0;
  shardFiles.forEach(function (shard) {
    chunkCount += shardMap.get(shard.id).length;
    if (shard.bytes > largest) largest = shard.bytes;
  });
  return {
    books: catalog.books,
    skipped: skipped,
    chunkCount: chunkCount,
    shards: shardFiles,
    catalog: catalog,
    catalogJson: catalogJson,
    catalogBytes: Buffer.byteLength(catalogJson, "utf8"),
    largestShardBytes: largest
  };
}

export function writeReferenceIndex(result, dir) {
  const shardDir = path.join(dir, "index", "shards");
  fs.mkdirSync(shardDir, { recursive: true });
  (result.shards || []).forEach(function (shard) {
    fs.writeFileSync(path.join(shardDir, shard.id + ".json"), shard.json);
  });
  fs.writeFileSync(path.join(dir, "index", "catalog.json"), result.catalogJson);
}

function displayPath(file) {
  const rel = path.relative(process.cwd(), file);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) return file;
  return rel.split(path.sep).join("/");
}

function shellWord(value) {
  const text = String(value);
  if (/^[A-Za-z0-9._+\/=@:-]+$/.test(text)) return text;
  return "'" + text.replace(/'/g, "'\\''") + "'";
}

export function referenceUploadCommands(bucket, dir) {
  const shardDir = path.join(dir, "index", "shards");
  const names = fs.readdirSync(shardDir).filter(function (name) { return name.endsWith(".json"); }).sort();
  const commands = names.map(function (name) {
    const key = "index/shards/" + name;
    const file = displayPath(path.join(shardDir, name));
    const object = bucket + "/" + key;
    return {
      key: key,
      line: "npx wrangler r2 object put " + shellWord(object) + " --file " + shellWord(file) + " --remote",
      args: ["wrangler", "r2", "object", "put", object, "--file", file, "--remote"]
    };
  });
  const catalogKey = "index/catalog.json";
  const catalogFile = displayPath(path.join(dir, "index", "catalog.json"));
  const catalogObject = bucket + "/" + catalogKey;
  commands.push({
    key: catalogKey,
    line: "npx wrangler r2 object put " + shellWord(catalogObject) + " --file " + shellWord(catalogFile) + " --remote",
    args: ["wrangler", "r2", "object", "put", catalogObject, "--file", catalogFile, "--remote"]
  });
  return commands;
}

function executeUploads(commands) {
  commands.forEach(function (command, index) {
    const run = spawnSync("npx", command.args, { stdio: "inherit" });
    if (run.error) throw new Error("Could not run npx wrangler for " + command.key);
    if (run.status !== 0) {
      const catalogLeft = commands.slice(index + 1).some(function (item) { return item.key === "index/catalog.json"; });
      throw new Error("Upload failed for " + command.key + (catalogLeft ? ". The catalog was not uploaded." : "."));
    }
  });
}

function runReference(args, data) {
  const bucket = args.bucketSet ? (String(args.bucket || "").trim() || DEFAULT_SHARD_BUCKET) : DEFAULT_SHARD_BUCKET;
  const dir = path.resolve(args.dir);
  warnIfCommittable(dir);
  const result = buildReferenceIndex(data, { manifestDir: path.dirname(path.resolve(args.manifest)) });
  if (!result.chunkCount) throw new Error("No chunks were produced. Check that the text extracts exist and are non-empty.");
  writeReferenceIndex(result, dir);
  const commands = referenceUploadCommands(bucket, dir);
  const ids = new Set(result.books.map(function (book) { return book.id; }));
  console.log("books " + ids.size + " skipped " + result.skipped.length + " chunks " + result.chunkCount + " shards " + result.shards.length + " largest " + result.largestShardBytes + " catalog " + result.catalogBytes);
  console.log("");
  console.log("Upload every shard, then the catalog last:");
  commands.forEach(function (command) { console.log(command.line); });
  console.log("");
  console.log("Bind the bucket as NETA_LIBRARY. Do not commit these files.");
  if (args.upload) executeUploads(commands);
}

function parseArgs(argv) {
  const out = { dir: "library-out", bucket: "", bucketSet: false, manifest: "", inputs: [], help: false, upload: false };
  let book = "";
  let edition = "";
  let section = "";
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--help" || arg === "-h") out.help = true;
    else if (arg === "--upload") out.upload = true;
    else if (arg === "--dir" || arg === "--bucket" || arg === "--manifest" || arg === "--book" || arg === "--edition" || arg === "--section" || arg === "--input" || arg === "--file") {
      if (next == null || next.startsWith("--")) throw new Error(arg + " needs a value.");
      if (arg === "--dir") out.dir = next;
      else if (arg === "--bucket") { out.bucket = next; out.bucketSet = true; }
      else if (arg === "--manifest") out.manifest = next;
      else if (arg === "--book") book = next;
      else if (arg === "--edition") edition = next;
      else if (arg === "--section") section = next;
      else out.inputs.push({ file: next, book: book, edition: edition, section: section });
      i += 1;
    } else throw new Error("Unknown argument " + arg);
  }
  return out;
}

function sh(value) {
  return "'" + String(value).replace(/'/g, "'\\''") + "'";
}

function warnIfCommittable(dir) {
  const abs = path.resolve(dir);
  const rel = path.relative(root, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) return;
  if (rel === "library-out" || rel.startsWith("library-out" + path.sep)) return;
  if (rel === "reference-out" || rel.startsWith("reference-out" + path.sep)) return;
  console.error("Warning: " + (rel || ".") + " is inside the repo. Do not commit this index or any source PDF.");
}

function helpText() {
  return [
    "Build a private NETA_LIBRARY index. Do not commit the output or a copyrighted PDF.",
    "",
    "Sharded layout for the field-tech manifest (guides + cristian_guides):",
    "  node scripts/build-library-index.mjs --manifest /workspace/fieldtech/references/manifest.json --dir ./library-out --bucket neta-nerd-library",
    "  node scripts/build-library-index.mjs --dir ./library-out --upload",
    "",
    "That writes index/catalog.json and index/shards/<slug>.json (big books become <slug>-NN).",
    "It prints npx wrangler r2 object put commands. --upload runs them, catalog last.",
    "The default manifest is " + DEFAULT_REFERENCE_MANIFEST + " and the default bucket is " + DEFAULT_SHARD_BUCKET + ".",
    "",
    "One text, Markdown, JSON, or PDF file (legacy index/chunks.json):",
    "  node scripts/build-library-index.mjs --book \"NETA Study Guide\" --edition public --input ./private/guide.txt",
    "  node scripts/build-library-index.mjs --manifest ./private/library.json --dir ./library-out --bucket neta-library",
    "",
    "Flags: --book --edition --section --input (--file) --manifest --dir --bucket --upload --help",
    "A later --book applies to the next --input. PDF input uses pdftotext.",
    "Text pages: a line `@@page 12`, or a form feed. Headings become the section."
  ].join("\n");
}

function putCommand(bucket, key, file) {
  return "wrangler r2 object put " + sh(bucket + "/" + key) + " --file " + sh(file) + " --content-type application/json --remote";
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(helpText());
    return;
  }
  if (!args.manifest && !args.inputs.length) args.manifest = DEFAULT_REFERENCE_MANIFEST;
  if (args.manifest) {
    let data;
    try { data = JSON.parse(fs.readFileSync(args.manifest, "utf8")); }
    catch (e) { throw new Error("Could not read the manifest."); }
    if (isReferenceManifest(data)) {
      if (args.inputs.length) throw new Error("A guides manifest does not take --input.");
      runReference(args, data);
      return;
    }
  }
  let docs = [];
  if (args.manifest) docs = docs.concat(readManifest(args.manifest));
  args.inputs.forEach(function (row) {
    docs.push(readInput(path.resolve(row.file), { book: row.book, edition: row.edition, section: row.section }));
  });
  if (!docs.length) throw new Error("Pass --input or --manifest.\n\n" + helpText());
  docs.forEach(function (doc, index) { assertMeta(doc, "Input " + (index + 1)); });
  const chunks = buildLibrary(docs);
  if (!chunks.length) throw new Error("No chunks were produced. Check that the inputs have text.");
  const dir = path.resolve(args.dir);
  warnIfCommittable(dir);
  const indexDir = path.join(dir, "index");
  const booksDir = path.join(dir, "books");
  fs.mkdirSync(indexDir, { recursive: true });
  fs.mkdirSync(booksDir, { recursive: true });
  const groups = groupBooks(chunks);
  const books = groups.map(function (group) {
    const filename = group.slug + ".json";
    const body = { v: 1, book: group.book, edition: group.edition, chunks: group.chunks };
    fs.writeFileSync(path.join(booksDir, filename), JSON.stringify(body, null, 2) + "\n");
    return { file: "books/" + filename, book: group.book, edition: group.edition };
  });
  const chunksFile = path.join(indexDir, "chunks.json");
  const manifestFile = path.join(indexDir, "manifest.json");
  fs.writeFileSync(chunksFile, JSON.stringify({ v: 1, chunks: chunks }, null, 2) + "\n");
  fs.writeFileSync(manifestFile, JSON.stringify({ v: 1, books: books }, null, 2) + "\n");
  const bucket = args.bucketSet ? (String(args.bucket || "").trim() || "neta-library") : "neta-library";
  const uploads = [];
  function legacyPut(key, file) {
    console.log("  " + putCommand(bucket, key, file));
    uploads.push({
      key: key,
      args: ["wrangler", "r2", "object", "put", bucket + "/" + key, "--file", file, "--content-type", "application/json", "--remote"]
    });
  }
  console.log("chunks " + chunks.length + " books " + groups.length);
  console.log("Wrote " + path.relative(process.cwd(), chunksFile));
  console.log("");
  console.log("Upload the combined index. That object is enough on its own:");
  legacyPut("index/chunks.json", chunksFile);
  console.log("");
  console.log("Or upload the manifest and each book. If an older index/chunks.json is already in the bucket, delete it so the manifest is the one that is read:");
  legacyPut("index/manifest.json", manifestFile);
  books.forEach(function (book) {
    legacyPut(book.file, path.join(dir, book.file));
  });
  console.log("");
  console.log("Bind the bucket as NETA_LIBRARY. Do not commit these files.");
  if (args.upload) executeUploads(uploads);
}

const entry = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (entry === fileURLToPath(import.meta.url)) {
  try { main(); }
  catch (err) {
    console.error(err && err.message ? err.message : String(err));
    process.exit(1);
  }
}

#!/usr/bin/env node
/* Build a private R2 chunk index from local text, Markdown, JSON, or PDFs.
   PDFs need poppler's pdftotext on PATH. This script does not upload anything.
   Do not commit the output, a source PDF, or a verbatim standards passage.

   One file:
     node scripts/build-library-index.mjs \
       --book "NETA Study Guide" --edition "public" --section "General" \
       --input ./private/neta-study-guide.txt \
       --dir ./library-out --bucket neta-library

   Several files (paths are relative to the manifest):
     node scripts/build-library-index.mjs --manifest ./private/library.json --dir ./library-out

   Manifest:
     { "books": [ { "file": "neta-study-guide.txt", "book": "NETA Study Guide", "edition": "public", "section": "General" } ] }

   Plain text may mark a page with a line `@@page 12`. Markdown headings (#, ##, ###)
   become the section. pdftotext form feeds become page numbers.

   JSON input is either { "chunks": [ { "section", "page", "text" } ] } or an array of those objects.
   Book and edition come from the flags or the JSON object. */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TARGET = 1000;
const HARD = 1400;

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
    const heading = /^(#{1,3})\s+(.+)$/.exec(line.trim());
    if (heading) {
      flush();
      section = heading[2].replace(/\s*\{#[a-z0-9-]+\}\s*$/i, "").trim();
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

function parseArgs(argv) {
  const out = { dir: "library-out", bucket: "neta-library", manifest: "", inputs: [], help: false };
  let book = "";
  let edition = "";
  let section = "";
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--help" || arg === "-h") out.help = true;
    else if (arg === "--dir" || arg === "--bucket" || arg === "--manifest" || arg === "--book" || arg === "--edition" || arg === "--section" || arg === "--input" || arg === "--file") {
      if (next == null || next.startsWith("--")) throw new Error(arg + " needs a value.");
      if (arg === "--dir") out.dir = next;
      else if (arg === "--bucket") out.bucket = next;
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
  console.error("Warning: " + (rel || ".") + " is inside the repo. Do not commit this index or any source PDF.");
}

function helpText() {
  return [
    "Build a private NETA_LIBRARY index from local text, Markdown, JSON, or PDFs.",
    "Nothing is uploaded. Do not commit the output or a copyrighted PDF.",
    "",
    "  node scripts/build-library-index.mjs --book \"NETA Study Guide\" --edition public --input ./private/guide.txt",
    "  node scripts/build-library-index.mjs --manifest ./private/library.json --dir ./library-out --bucket neta-library",
    "",
    "Flags: --book --edition --section --input (--file) --manifest --dir --bucket --help",
    "A later --book applies to the next --input. PDF input uses pdftotext.",
    "Text pages: a line `@@page 12`. Markdown headings become the section."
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
  const bucket = String(args.bucket || "neta-library").trim() || "neta-library";
  console.log("chunks " + chunks.length + " books " + groups.length);
  console.log("Wrote " + path.relative(process.cwd(), chunksFile));
  console.log("");
  console.log("Upload the combined index. That object is enough on its own:");
  console.log("  " + putCommand(bucket, "index/chunks.json", chunksFile));
  console.log("");
  console.log("Or upload the manifest and each book. If an older index/chunks.json is already in the bucket, delete it so the manifest is the one that is read:");
  console.log("  " + putCommand(bucket, "index/manifest.json", manifestFile));
  books.forEach(function (book) {
    console.log("  " + putCommand(bucket, book.file, path.join(dir, book.file)));
  });
  console.log("");
  console.log("Bind the bucket as NETA_LIBRARY. Do not commit these files.");
}

const entry = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (entry === fileURLToPath(import.meta.url)) {
  try { main(); }
  catch (err) {
    console.error(err && err.message ? err.message : String(err));
    process.exit(1);
  }
}

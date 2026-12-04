/* Live tutor for Cloudflare Pages Functions.
   Bindings (dashboard, not secrets):
     TUTOR_JOBS      KV namespace. Job records expire after 86400 seconds.
     NETA_LIBRARY    R2 bucket. Private study chunks. Optional.
                   index/catalog.json plus index/shards/<id>.json, or legacy index/chunks.json.
   Secrets (encrypt them; never commit the values):
     TUTOR_WEBHOOK_URL_ANGELO
     TUTOR_WEBHOOK_KEY_ANGELO
     TUTOR_WEBHOOK_URL_CRISTIAN
     TUTOR_WEBHOOK_KEY_CRISTIAN
     TUTOR_CALLBACK_SECRET
   Ask and status require a valid neta_session cookie.
   Callback is server-to-server and checks Authorization: Bearer <TUTOR_CALLBACK_SECRET>. */

import { readCookie, readSession, timingSafeEqualBytes } from "../auth/_lib.js";
import { progressForAsk } from "../progress/_lib.js";

export const JOB_TTL = 86400;
export const WEBHOOK_TIMEOUT_MS = 8000;

const QUESTION_MAX = 2000;
const HISTORY_MAX = 10;
const TURN_MAX = 2000;
const ANSWER_MAX = 20000;
const ERROR_MAX = 300;
const BODY_MAX = 120000;
const CALLBACK_BODY_MAX = 100000;
export const EXCERPT_MAX = 600;
export const LIBRARY_BYTE_CAP = 8 * 1024 * 1024;
export const WEBHOOK_MAX_BYTES = 16 * 1024;
export const HISTORY_MAX_TURNS = 6;
export const HISTORY_MSG_MAX = 1200;
export const WEBHOOK_EXCERPTS_MAX = 6;
export const WEBHOOK_EXCERPT_CHARS_MAX = 6000;
const TOP_EXCERPTS = 5;
const MAX_CHUNKS = 2500;
const MAX_BOOKS = 30;
const MAX_SHARDS_PER_ASK = 6;
const SHARD_CANDIDATES = 16;
const INDEX_KEY = "index/chunks.json";
const MANIFEST_KEY = "index/manifest.json";
const CATALOG_KEY = "index/catalog.json";
const SHARD_PREFIX = "index/shards/";
const COOKIE = "neta_session";
const JOB_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const enc = new TextEncoder();
const STOP = new Set([
  "a", "an", "the", "of", "to", "and", "or", "for", "in", "on", "is", "it", "at", "by",
  "be", "as", "with", "from", "that", "this", "what", "how", "should", "i", "my", "me",
  "do", "we", "you", "your", "before", "after", "about", "into", "over", "can", "if"
]);

export function json(status, body) {
  return new Response(JSON.stringify(body), {
    status: status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff"
    }
  });
}

function present(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function clip(value, max) {
  return String(value == null ? "" : value).trim().slice(0, max);
}

function pageValue(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  return clip(value, 40);
}

export function parseJobId(value) {
  if (typeof value !== "string") return "";
  const id = value.trim().toLowerCase();
  return JOB_RE.test(id) ? id : "";
}

export async function requireUser(context) {
  const env = (context && context.env) || {};
  const request = context && context.request;
  const token = request ? readCookie(request, COOKIE) : "";
  if (!present(env.SESSION_SECRET) || !token) return { error: json(401, { error: "unauthorized" }) };
  try {
    const session = await readSession(token, env.SESSION_SECRET, Math.floor(Date.now() / 1000));
    if (!session.authenticated) return { error: json(401, { error: "unauthorized" }) };
    return { user: session.user };
  } catch (e) {
    return { error: json(401, { error: "unauthorized" }) };
  }
}

export function webhookFor(env, user) {
  if (!env || (user !== "angelo" && user !== "cristian")) return null;
  const url = user === "cristian" ? env.TUTOR_WEBHOOK_URL_CRISTIAN : env.TUTOR_WEBHOOK_URL_ANGELO;
  const key = user === "cristian" ? env.TUTOR_WEBHOOK_KEY_CRISTIAN : env.TUTOR_WEBHOOK_KEY_ANGELO;
  if (!present(url) || !present(key)) return null;
  let parsed;
  try { parsed = new URL(String(url).trim()); }
  catch (e) { return null; }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
  return { url: parsed.href, key: String(key).trim() };
}

export function jobsConfigured(env) {
  const jobs = env && env.TUTOR_JOBS;
  return !!jobs && typeof jobs.get === "function" && typeof jobs.put === "function";
}

export function callbackConfigured(env) {
  return jobsConfigured(env) && present(env && env.TUTOR_CALLBACK_SECRET);
}

export function askConfigured(env, user) {
  return callbackConfigured(env) && !!webhookFor(env, user);
}

export function bearerMatches(request, secret) {
  const expected = typeof secret === "string" ? secret.trim() : "";
  if (!expected) return false;
  const header = (request && request.headers && request.headers.get("authorization")) || "";
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header);
  const provided = match ? match[1] : "";
  return timingSafeEqualBytes(enc.encode(provided), enc.encode(expected));
}

export function sanitizeQuestion(raw) {
  if (typeof raw !== "string") return "";
  const question = raw.trim();
  if (!question || question.length > QUESTION_MAX) return "";
  return question;
}

export function sanitizeHistory(raw) {
  if (!Array.isArray(raw)) return [];
  const turns = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== "object") continue;
    const role = item.role === "assistant" || item.role === "user" ? item.role : "";
    const content = typeof item.content === "string" ? item.content.trim().slice(0, TURN_MAX) : "";
    if (!role || !content) continue;
    turns.push({ role: role, content: content });
  }
  return turns.slice(-HISTORY_MAX);
}

export function normalizeCitations(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (let i = 0; i < raw.length && out.length < 12; i++) {
    const item = raw[i];
    if (!item || typeof item !== "object") continue;
    const book = clip(item.book, 160);
    const edition = clip(item.edition, 80);
    const section = clip(item.section, 160);
    const page = pageValue(item.page);
    const excerpt = clip(item.excerpt, 500);
    if (!book && !section && page === "" && !excerpt) continue;
    const row = { book: book, edition: edition, section: section, page: page };
    if (excerpt) row.excerpt = excerpt;
    out.push(row);
  }
  return out;
}

function safeKey(key) {
  if (typeof key !== "string") return "";
  const text = key.trim();
  if (!text || text.includes("..") || text.startsWith("/") || text.includes("\\") || text.includes("\0")) return "";
  return text;
}

async function readJson(bucket, key) {
  let obj = null;
  try { obj = await bucket.get(key); }
  catch (e) { return null; }
  if (!obj) return null;
  try {
    if (typeof obj.json === "function") return await obj.json();
  } catch (e) { /* fall through to text */ }
  try {
    const text = typeof obj.text === "function" ? await obj.text() : "";
    if (!text) return null;
    return JSON.parse(text);
  } catch (e) {
    return null;
  }
}

function asChunk(raw, fallback) {
  if (!raw || typeof raw !== "object") return null;
  const text = typeof raw.text === "string" ? raw.text.trim() : "";
  if (!text) return null;
  return {
    id: clip(raw.id, 80),
    book: clip(raw.book || fallback.book || "", 160),
    edition: clip(raw.edition || fallback.edition || "", 80),
    section: clip(raw.section || fallback.section || "", 160),
    page: pageValue(raw.page == null || raw.page === "" ? fallback.page : raw.page),
    text: text.slice(0, 4000)
  };
}

function chunksFrom(data, fallback) {
  const rows = Array.isArray(data) ? data : (data && Array.isArray(data.chunks) ? data.chunks : []);
  const inherit = {
    book: data && !Array.isArray(data) ? data.book : "",
    edition: data && !Array.isArray(data) ? data.edition : "",
    section: data && !Array.isArray(data) ? data.section : ""
  };
  const base = fallback || {};
  const out = [];
  for (let i = 0; i < rows.length; i++) {
    const chunk = asChunk(rows[i], {
      book: base.book || inherit.book || "",
      edition: base.edition || inherit.edition || "",
      section: base.section || inherit.section || "",
      page: base.page
    });
    if (chunk) out.push(chunk);
  }
  return out;
}

export async function loadChunks(bucket) {
  if (!bucket || typeof bucket.get !== "function") return [];
  try {
    const direct = await readJson(bucket, INDEX_KEY);
    const fromDirect = chunksFrom(direct, {});
    if (fromDirect.length) return fromDirect.slice(0, MAX_CHUNKS);
    const manifest = await readJson(bucket, MANIFEST_KEY);
    const books = manifest && Array.isArray(manifest.books) ? manifest.books.slice(0, MAX_BOOKS) : [];
    const all = [];
    for (let i = 0; i < books.length && all.length < MAX_CHUNKS; i++) {
      const book = books[i] || {};
      const key = safeKey(book.file);
      if (!key) continue;
      const data = await readJson(bucket, key);
      const rows = chunksFrom(data, { book: book.book || "", edition: book.edition || "" });
      for (let j = 0; j < rows.length && all.length < MAX_CHUNKS; j++) all.push(rows[j]);
    }
    return all;
  } catch (e) {
    return [];
  }
}

function tokens(text) {
  return String(text || "").toLowerCase().match(/[a-z0-9]+/g) || [];
}

function wordIndex(lower, term) {
  let from = 0;
  while (from < lower.length) {
    const at = lower.indexOf(term, from);
    if (at < 0) return -1;
    const beforeOk = at === 0 || !/[a-z0-9]/.test(lower.charAt(at - 1));
    const afterAt = at + term.length;
    const afterOk = afterAt >= lower.length || !/[a-z0-9]/.test(lower.charAt(afterAt));
    if (beforeOk && afterOk) return at;
    from = at + 1;
  }
  return -1;
}

function toExcerpt(chunk, terms) {
  const text = String(chunk.text || "");
  const lower = text.toLowerCase();
  let at = -1;
  for (let i = 0; i < terms.length; i++) {
    const found = wordIndex(lower, terms[i]);
    if (found >= 0 && (at < 0 || found < at)) at = found;
  }
  let excerpt;
  if (at < 0) excerpt = text.trim().slice(0, EXCERPT_MAX);
  else {
    const start = Math.max(0, at - 80);
    const end = Math.min(text.length, start + EXCERPT_MAX);
    excerpt = text.slice(start, end).trim();
    if (start > 0) excerpt = "…" + excerpt;
    if (end < text.length) excerpt = excerpt + "…";
    if (excerpt.length > EXCERPT_MAX) excerpt = excerpt.slice(0, EXCERPT_MAX);
  }
  return {
    book: clip(chunk.book, 160),
    edition: clip(chunk.edition, 80),
    section: clip(chunk.section, 160),
    page: pageValue(chunk.page),
    excerpt: excerpt
  };
}

export function scoreChunks(chunks, question, limit) {
  const qTokens = tokens(question).filter(function (term) { return term.length > 1 && !STOP.has(term); });
  if (!qTokens.length || !Array.isArray(chunks)) return [];
  const docs = [];
  const df = {};
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    if (!chunk || typeof chunk.text !== "string" || !chunk.text.trim()) continue;
    const hay = tokens([chunk.book, chunk.section, chunk.text].filter(Boolean).join(" "));
    if (!hay.length) continue;
    const tf = {};
    const seen = new Set();
    for (let t = 0; t < hay.length; t++) {
      tf[hay[t]] = (tf[hay[t]] || 0) + 1;
      seen.add(hay[t]);
    }
    docs.push({ chunk: chunk, tf: tf });
    seen.forEach(function (term) { df[term] = (df[term] || 0) + 1; });
  }
  const n = docs.length || 1;
  const ranked = [];
  for (let i = 0; i < docs.length; i++) {
    const doc = docs[i];
    let score = 0;
    let hits = 0;
    for (let q = 0; q < qTokens.length; q++) {
      const count = doc.tf[qTokens[q]] || 0;
      if (!count) continue;
      hits += 1;
      const idf = Math.log(1 + n / (df[qTokens[q]] || 1));
      score += (1 + Math.log(1 + count)) * idf;
    }
    if (!hits) continue;
    score *= 1 + hits / qTokens.length;
    ranked.push({ chunk: doc.chunk, score: score });
  }
  ranked.sort(function (a, b) {
    return b.score - a.score || String(a.chunk.id || "").localeCompare(String(b.chunk.id || ""));
  });
  return ranked.slice(0, limit || TOP_EXCERPTS).map(function (row) { return toExcerpt(row.chunk, qTokens); });
}

let catalogCache = null;

export function clearLibraryCache() {
  catalogCache = null;
}

function byteLength(text) {
  return enc.encode(String(text || "")).length;
}

function safeSlug(value) {
  const text = String(value || "").trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(text) || text.length > 80) return "";
  return text;
}

function queryTerms(question) {
  const seen = new Set();
  const out = [];
  const parts = tokens(question);
  for (let i = 0; i < parts.length; i++) {
    const term = parts[i];
    if (term.length < 2 || STOP.has(term) || seen.has(term)) continue;
    seen.add(term);
    out.push(term);
  }
  return out;
}

function asTerms(raw) {
  const out = [];
  const seen = new Set();
  const rows = Array.isArray(raw) ? raw : [];
  for (let i = 0; i < rows.length && out.length < 64; i++) {
    const parts = String(rows[i] || "").toLowerCase().match(/[a-z0-9]+/g) || [];
    for (let j = 0; j < parts.length && out.length < 64; j++) {
      const term = parts[j];
      if (term.length < 2 || seen.has(term)) continue;
      seen.add(term);
      out.push(term);
    }
  }
  return out;
}

function asTopics(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (let i = 0; i < raw.length && out.length < 24; i++) {
    const topic = clip(raw[i], 80);
    if (topic) out.push(topic);
  }
  return out;
}

export function parseCatalog(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const shardRows = Array.isArray(data.shards) ? data.shards : [];
  const shards = [];
  const seen = new Set();
  for (let i = 0; i < shardRows.length; i++) {
    const row = shardRows[i];
    if (!row || typeof row !== "object") continue;
    const id = safeSlug(row.id);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const bytes = typeof row.bytes === "number" && Number.isFinite(row.bytes) && row.bytes > 0 ? Math.floor(row.bytes) : 0;
    shards.push({ id: id, bytes: bytes, terms: asTerms(row.terms) });
  }
  const bookRows = [];
  const books = Array.isArray(data.books) ? data.books : [];
  for (let i = 0; i < books.length; i++) {
    const row = books[i];
    if (!row || typeof row !== "object") continue;
    const shard = safeSlug(row.shard);
    const id = clip(row.id, 80);
    const title = clip(row.title || row.book || "", 160);
    if (!shard || (!id && !title)) continue;
    bookRows.push({
      id: id,
      title: title,
      edition: clip(row.edition, 80),
      publisher: clip(row.publisher, 120),
      topics: asTopics(row.topics),
      shard: shard,
      chunkCount: typeof row.chunkCount === "number" && Number.isFinite(row.chunkCount) ? Math.max(0, Math.floor(row.chunkCount)) : 0
    });
  }
  if (!shards.length && !bookRows.length) return null;
  return {
    v: typeof data.v === "number" ? data.v : 2,
    builtAt: clip(data.builtAt, 40),
    books: bookRows,
    shards: shards
  };
}

export function selectShards(catalog, question, limit) {
  const parsed = parseCatalog(catalog);
  const qTokens = queryTerms(question);
  if (!parsed || !qTokens.length) return [];
  const byShard = new Map();
  function rowFor(id, bytes) {
    let row = byShard.get(id);
    if (!row) {
      row = { id: id, bytes: bytes || 0, score: 0 };
      byShard.set(id, row);
    } else if (bytes && !row.bytes) row.bytes = bytes;
    return row;
  }
  for (let i = 0; i < parsed.shards.length; i++) {
    const shard = parsed.shards[i];
    const row = rowFor(shard.id, shard.bytes);
    const terms = new Set(shard.terms);
    for (let q = 0; q < qTokens.length; q++) {
      if (terms.has(qTokens[q])) row.score += 3;
    }
  }
  const credited = new Set();
  for (let i = 0; i < parsed.books.length; i++) {
    const book = parsed.books[i];
    const credit = book.shard + "\0" + book.id;
    if (credited.has(credit)) continue;
    credited.add(credit);
    const hay = new Set(queryTerms([book.title, book.id, book.edition, book.publisher].concat(book.topics).join(" ")));
    let hits = 0;
    for (let q = 0; q < qTokens.length; q++) {
      if (hay.has(qTokens[q])) hits += 1;
    }
    if (!hits) continue;
    const row = rowFor(book.shard, 0);
    row.score += 10 * hits;
    if (hits >= 2) row.score += 6;
  }
  const ranked = [];
  byShard.forEach(function (row) {
    if (row.score > 0) ranked.push(row);
  });
  ranked.sort(function (a, b) {
    return b.score - a.score || a.id.localeCompare(b.id);
  });
  return ranked.slice(0, limit || SHARD_CANDIDATES);
}

async function readJsonSized(bucket, key) {
  const safe = safeKey(key);
  if (!safe) return null;
  let obj = null;
  try { obj = await bucket.get(safe); }
  catch (e) { return null; }
  if (!obj) return null;
  let text = "";
  try {
    if (typeof obj.text === "function") text = await obj.text();
  } catch (e) { text = ""; }
  let data = null;
  if (text) {
    try { data = JSON.parse(text); }
    catch (e) { data = null; }
  }
  if (data == null && typeof obj.json === "function") {
    try { data = await obj.json(); }
    catch (e) { data = null; }
  }
  if (data == null) return null;
  const sized = typeof obj.size === "number" && Number.isFinite(obj.size) && obj.size >= 0
    ? obj.size
    : byteLength(text || JSON.stringify(data));
  return { data: data, bytes: sized };
}

async function loadCatalog(bucket) {
  if (catalogCache && catalogCache.bucket === bucket) return catalogCache.catalog;
  const loaded = await readJsonSized(bucket, CATALOG_KEY);
  const catalog = loaded ? parseCatalog(loaded.data) : null;
  if (catalog) catalogCache = { bucket: bucket, catalog: catalog };
  return catalog;
}

async function loadRankedChunks(bucket, catalog, question) {
  const picked = selectShards(catalog, question, SHARD_CANDIDATES);
  const chunks = [];
  let readBytes = 0;
  let opened = 0;
  for (let i = 0; i < picked.length; i++) {
    if (opened >= MAX_SHARDS_PER_ASK) break;
    const shard = picked[i];
    const planned = shard.bytes > 0 ? shard.bytes : 0;
    if (planned > LIBRARY_BYTE_CAP) continue;
    if (planned && readBytes + planned > LIBRARY_BYTE_CAP) continue;
    const loaded = await readJsonSized(bucket, SHARD_PREFIX + shard.id + ".json");
    if (!loaded) continue;
    const size = planned || loaded.bytes || 0;
    if (size > LIBRARY_BYTE_CAP) continue;
    if (readBytes + size > LIBRARY_BYTE_CAP) break;
    readBytes += size;
    opened += 1;
    const rows = chunksFrom(loaded.data, {});
    for (let j = 0; j < rows.length; j++) chunks.push(rows[j]);
  }
  return chunks;
}

export async function searchLibrary(bucket, question) {
  try {
    if (!bucket || typeof bucket.get !== "function") return [];
    const catalog = await loadCatalog(bucket);
    if (catalog) return scoreChunks(await loadRankedChunks(bucket, catalog, question), question, TOP_EXCERPTS);
    const chunks = await loadChunks(bucket);
    return scoreChunks(chunks, question, TOP_EXCERPTS);
  } catch (e) {
    return [];
  }
}

export async function writeJob(kv, jobId, record) {
  await kv.put(jobId, JSON.stringify(record), { expirationTtl: JOB_TTL });
}

export async function readJob(kv, jobId) {
  const value = await kv.get(jobId, "json");
  if (value == null) return null;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (e) {
      return null;
    }
  }
  return typeof value === "object" ? value : null;
}

const PROGRESS_MISSES_MAX = 4;
const PROGRESS_QUIZZES_MAX = 5;
const PROGRESS_TOPICS_MAX = 6;
const PROGRESS_ID_MAX = 80;
const PROGRESS_QUESTION_MAX = 180;
const PROGRESS_ANSWER_MAX = 80;
const PROGRESS_TOPIC_MAX = 80;
const PROGRESS_TABLE_MAX = 80;
const PROGRESS_MODE_MAX = 40;
const PROGRESS_DATE_MAX = 40;
const ELLIPSIS = "…";

function payloadBytes(body) {
  return enc.encode(JSON.stringify(body)).length;
}

function codePoints(text) {
  return Array.from(text);
}

function clipWithEllipsis(value, max) {
  const text = typeof value === "string" ? value : "";
  if (max < 1) return "";
  const chars = codePoints(text);
  if (chars.length <= max) return text;
  if (max === 1) return ELLIPSIS;
  return chars.slice(0, max - 1).join("") + ELLIPSIS;
}

function finiteNum(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function capHistory(raw) {
  const rows = Array.isArray(raw) ? raw : [];
  const turns = [];
  for (let i = 0; i < rows.length; i++) {
    const item = rows[i];
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const role = item.role === "assistant" || item.role === "user" ? item.role : "";
    if (!role || typeof item.content !== "string" || !item.content) continue;
    turns.push({ role: role, content: item.content });
  }
  const recent = turns.slice(-HISTORY_MAX_TURNS);
  const out = [];
  for (let i = 0; i < recent.length; i++) {
    out.push({ role: recent[i].role, content: clipWithEllipsis(recent[i].content, HISTORY_MSG_MAX) });
  }
  return out;
}

function capExcerpts(raw) {
  const rows = Array.isArray(raw) ? raw : [];
  const out = [];
  let used = 0;
  for (let i = 0; i < rows.length && out.length < WEBHOOK_EXCERPTS_MAX; i++) {
    const item = rows[i];
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const excerpt = clipWithEllipsis(item.excerpt, EXCERPT_MAX);
    const chars = codePoints(excerpt).length;
    if (used + chars > WEBHOOK_EXCERPT_CHARS_MAX) break;
    used += chars;
    const row = {};
    if (typeof item.book === "string") row.book = item.book;
    if (typeof item.edition === "string") row.edition = item.edition;
    if (typeof item.section === "string") row.section = item.section;
    if (typeof item.page === "number" && Number.isFinite(item.page)) row.page = item.page;
    else if (typeof item.page === "string") row.page = item.page;
    row.excerpt = excerpt;
    out.push(row);
  }
  return out;
}

function shapeMiss(row) {
  return {
    questionId: clipWithEllipsis(row.questionId, PROGRESS_ID_MAX),
    question: clipWithEllipsis(row.question, PROGRESS_QUESTION_MAX),
    userAnswer: clipWithEllipsis(row.userAnswer, PROGRESS_ANSWER_MAX),
    correctAnswer: clipWithEllipsis(row.correctAnswer, PROGRESS_ANSWER_MAX),
    topic: clipWithEllipsis(row.topic, PROGRESS_TOPIC_MAX),
    table: clipWithEllipsis(row.table, PROGRESS_TABLE_MAX),
    timestamp: finiteNum(row.timestamp),
    mode: clipWithEllipsis(row.mode, PROGRESS_MODE_MAX)
  };
}

function shapeQuiz(row) {
  return {
    date: clipWithEllipsis(row.date, PROGRESS_DATE_MAX),
    score: finiteNum(row.score),
    total: finiteNum(row.total),
    mode: clipWithEllipsis(row.mode, PROGRESS_MODE_MAX)
  };
}

function shapeTopic(row) {
  return {
    topic: clipWithEllipsis(row.topic, PROGRESS_TOPIC_MAX),
    correct: finiteNum(row.correct),
    total: finiteNum(row.total),
    accuracy: finiteNum(row.accuracy)
  };
}

function firstObjects(raw, max, shape) {
  const rows = Array.isArray(raw) ? raw : [];
  const out = [];
  for (let i = 0; i < rows.length && out.length < max; i++) {
    const item = rows[i];
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    out.push(shape(item));
  }
  return out;
}

function capProgress(raw) {
  const src = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  return {
    recentMisses: firstObjects(src.recentMisses, PROGRESS_MISSES_MAX, shapeMiss),
    recentQuizzes: firstObjects(src.recentQuizzes, PROGRESS_QUIZZES_MAX, shapeQuiz),
    weakTopics: firstObjects(src.weakTopics, PROGRESS_TOPICS_MAX, shapeTopic)
  };
}

function longestPrefix(text, fits) {
  const chars = codePoints(typeof text === "string" ? text : "");
  let lo = 0;
  let hi = chars.length;
  let best = "";
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const next = chars.slice(0, mid).join("");
    if (fits(next)) {
      best = next;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}

function fitWebhookBudget(body) {
  if (payloadBytes(body) <= WEBHOOK_MAX_BYTES) return body;
  while (body.excerpts.length && payloadBytes(body) > WEBHOOK_MAX_BYTES) body.excerpts.pop();
  while (body.history.length && payloadBytes(body) > WEBHOOK_MAX_BYTES) body.history.shift();
  if (payloadBytes(body) > WEBHOOK_MAX_BYTES) {
    body.question = longestPrefix(body.question, function (next) {
      body.question = next;
      return payloadBytes(body) <= WEBHOOK_MAX_BYTES;
    });
  }
  const lists = ["recentMisses", "weakTopics", "recentQuizzes"];
  for (let i = 0; i < lists.length; i++) {
    const list = body.progress[lists[i]];
    while (list.length && payloadBytes(body) > WEBHOOK_MAX_BYTES) list.pop();
  }
  const tail = ["callbackUrl", "user", "jobId", "type"];
  for (let i = 0; i < tail.length; i++) {
    const key = tail[i];
    if (payloadBytes(body) <= WEBHOOK_MAX_BYTES) break;
    body[key] = longestPrefix(body[key], function (next) {
      body[key] = next;
      return payloadBytes(body) <= WEBHOOK_MAX_BYTES;
    });
  }
  return body;
}

export function buildWebhookPayload(input) {
  const src = input && typeof input === "object" && !Array.isArray(input) ? input : {};
  const body = {
    type: typeof src.type === "string" && src.type ? src.type : "neta_tutor_question",
    jobId: typeof src.jobId === "string" ? src.jobId : "",
    user: typeof src.user === "string" ? src.user : "",
    callbackUrl: typeof src.callbackUrl === "string" ? src.callbackUrl : "",
    question: typeof src.question === "string" ? src.question : "",
    progress: capProgress(src.progress),
    history: capHistory(src.history),
    excerpts: capExcerpts(src.excerpts)
  };
  return fitWebhookBudget(body);
}

async function readBody(request, limit) {
  const text = await request.text();
  if (!text || text.length > limit) throw new Error("body");
  return JSON.parse(text);
}

export async function handleAsk(context) {
  const env = (context && context.env) || {};
  const request = context && context.request;
  const auth = await requireUser(context);
  if (auth.error) return auth.error;
  const user = auth.user;
  if (!askConfigured(env, user)) return json(503, { error: "tutor_not_configured" });
  let data;
  try { data = await readBody(request, BODY_MAX); }
  catch (e) { return json(400, { error: "invalid_request" }); }
  const question = sanitizeQuestion(data && data.question);
  if (!question) return json(400, { error: "invalid_request" });
  const history = sanitizeHistory(data && data.history);
  const hook = webhookFor(env, user);
  let excerpts = [];
  try { excerpts = await searchLibrary(env.NETA_LIBRARY, question); }
  catch (e) { excerpts = []; }
  const supplied = data && data.progress && typeof data.progress === "object" && !Array.isArray(data.progress)
    ? data.progress
    : null;
  let progress = { recentMisses: [], recentQuizzes: [], weakTopics: [] };
  try { progress = await progressForAsk(env, user, supplied); }
  catch (e) { progress = { recentMisses: [], recentQuizzes: [], weakTopics: [] }; }
  const jobId = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const pending = { status: "pending", user: user, question: question, createdAt: createdAt };
  try { await writeJob(env.TUTOR_JOBS, jobId, pending); }
  catch (e) { return json(503, { error: "tutor_not_configured" }); }
  const callbackUrl = new URL("/api/tutor/callback", request.url).toString();
  const payload = buildWebhookPayload({
    type: "neta_tutor_question",
    jobId: jobId,
    user: user,
    callbackUrl: callbackUrl,
    question: question,
    progress: progress,
    history: history,
    excerpts: excerpts
  });
  let posted = false;
  try {
    const res = await fetch(hook.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + hook.key,
        "X-Automation-Key": hook.key
      },
      body: JSON.stringify(payload),
      redirect: "manual",
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS)
    });
    posted = !!res.ok;
    if (res.body && typeof res.body.cancel === "function") {
      try { await res.body.cancel(); }
      catch (e) { /* the status is what matters */ }
    }
  } catch (e) {
    posted = false;
  }
  if (!posted) {
    try {
      const current = await readJob(env.TUTOR_JOBS, jobId);
      if (!current || current.status === "pending") {
        await writeJob(env.TUTOR_JOBS, jobId, {
          status: "error",
          user: user,
          question: question,
          createdAt: createdAt,
          error: "webhook_failed"
        });
      }
    } catch (e) { /* the 502 still reports the failure */ }
    return json(502, { error: "webhook_failed" });
  }
  return json(200, { jobId: jobId, status: "pending" });
}

export async function handleCallback(context) {
  const env = (context && context.env) || {};
  const request = context && context.request;
  if (!callbackConfigured(env)) return json(503, { error: "tutor_not_configured" });
  if (!bearerMatches(request, env.TUTOR_CALLBACK_SECRET)) return json(401, { error: "unauthorized" });
  let data;
  try { data = await readBody(request, CALLBACK_BODY_MAX); }
  catch (e) { return json(400, { error: "invalid_request" }); }
  const jobId = parseJobId(data && data.jobId);
  if (!jobId) return json(400, { error: "invalid_request" });
  let existing;
  try { existing = await readJob(env.TUTOR_JOBS, jobId); }
  catch (e) { return json(503, { error: "tutor_not_configured" }); }
  if (!existing) return json(404, { error: "not_found" });
  const errorText = data && typeof data.error === "string" ? data.error.trim().slice(0, ERROR_MAX) : "";
  let next;
  if (errorText) {
    next = {
      status: "error",
      user: existing.user,
      question: existing.question,
      createdAt: existing.createdAt,
      error: errorText
    };
  } else if (data && typeof data.answer === "string") {
    next = {
      status: "done",
      user: existing.user,
      question: existing.question,
      createdAt: existing.createdAt,
      answer: data.answer.slice(0, ANSWER_MAX),
      citations: normalizeCitations(data.citations)
    };
  } else {
    return json(400, { error: "invalid_request" });
  }
  try { await writeJob(env.TUTOR_JOBS, jobId, next); }
  catch (e) { return json(503, { error: "tutor_not_configured" }); }
  return json(200, { ok: true });
}

export async function handleStatus(context) {
  const env = (context && context.env) || {};
  const request = context && context.request;
  const auth = await requireUser(context);
  if (auth.error) return auth.error;
  if (!jobsConfigured(env)) return json(503, { error: "tutor_not_configured" });
  let jobId = "";
  try { jobId = parseJobId(new URL(request.url).searchParams.get("jobId")); }
  catch (e) { jobId = ""; }
  if (!jobId) return json(400, { error: "invalid_request" });
  let job;
  try { job = await readJob(env.TUTOR_JOBS, jobId); }
  catch (e) { return json(503, { error: "tutor_not_configured" }); }
  if (!job) return json(404, { error: "not_found" });
  if (job.user !== auth.user) return json(403, { error: "forbidden" });
  const body = { status: job.status || "pending" };
  if (job.status === "done") {
    body.answer = typeof job.answer === "string" ? job.answer : "";
    body.citations = Array.isArray(job.citations) ? job.citations : [];
  } else if (job.status === "error") {
    body.error = typeof job.error === "string" && job.error ? job.error : "error";
  }
  return json(200, body);
}

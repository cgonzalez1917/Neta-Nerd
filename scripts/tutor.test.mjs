import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { mintSession } from "../functions/api/auth/_lib.js";
import { onRequestPost as askRoute } from "../functions/api/tutor/ask.js";
import { onRequestPost as callbackRoute } from "../functions/api/tutor/callback.js";
import { onRequestGet as statusRoute } from "../functions/api/tutor/status.js";
import { onRequestGet as draftsRoute } from "../functions/api/tutor/drafts.js";
import { DRAFT_BUSY_TTL, DRAFT_GIVE_UP_MS, JOB_TTL, REVIEW_LIMITS, WEBHOOK_MAX_BYTES, WEBHOOK_TIMEOUT_MS, scoreChunks } from "../functions/api/tutor/_lib.js";
import { buildLibrary, chunkPlainText } from "./build-library-index.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const secret = randomBytes(32).toString("hex");
const callbackSecret = "test-callback-secret";
const angeloKey = "test-angelo-key";
const cristianKey = "test-cristian-key";

function memoryKv() {
  const rows = new Map();
  return {
    rows: rows,
    async get(key, type) {
      const row = rows.get(key);
      if (!row) return null;
      if (row.exp && row.exp <= Date.now()) {
        rows.delete(key);
        return null;
      }
      if (type === "json") return JSON.parse(JSON.stringify(row.value));
      return JSON.stringify(row.value);
    },
    async put(key, value, opts) {
      const ttl = opts && opts.expirationTtl;
      rows.set(key, {
        value: JSON.parse(value),
        ttl: ttl,
        exp: ttl ? Date.now() + ttl * 1000 : 0
      });
    }
  };
}

function bucketFrom(map, bang) {
  return {
    async get(key) {
      if (bang) throw new Error("r2 down");
      if (!Object.prototype.hasOwnProperty.call(map, key)) return null;
      const text = typeof map[key] === "string" ? map[key] : JSON.stringify(map[key]);
      return {
        async json() {
          if (text === "{") throw new Error("bad json");
          return JSON.parse(text);
        },
        async text() { return text; }
      };
    }
  };
}

const library = {
  v: 1,
  chunks: [
    {
      id: "notes-0001",
      book: "Field notes",
      edition: "study",
      section: "Insulation resistance",
      page: 4,
      text: "Set up an insulation-resistance test on a feeder by isolating the cable and discharging stored energy."
    },
    {
      id: "notes-0002",
      book: "Field notes",
      edition: "study",
      section: "Batteries",
      page: 9,
      text: "Water a flooded battery only after the charge current has tapered and the vents are clear."
    }
  ]
};

let kv;
let webhook;
let env;

function listen(handler) {
  const server = http.createServer(handler);
  return new Promise(function (resolve) {
    server.listen(0, "127.0.0.1", function () { resolve(server); });
  });
}

before(async () => {
  kv = memoryKv();
  const seen = [];
  webhook = await listen(function (req, res) {
    const chunks = [];
    req.on("data", function (chunk) { chunks.push(chunk); });
    req.on("end", function () {
      const body = JSON.parse(Buffer.concat(chunks).toString() || "{}");
      seen.push({ url: req.url, headers: req.headers, body: body });
      const code = req.url.includes("fail") ? 500 : 200;
      res.writeHead(code, { "content-type": "application/json" });
      res.end("{}");
    });
  });
  webhook.seen = seen;
  const port = webhook.address().port;
  env = {
    SESSION_SECRET: secret,
    TUTOR_JOBS: kv,
    TUTOR_CALLBACK_SECRET: callbackSecret,
    TUTOR_WEBHOOK_URL_ANGELO: "http://127.0.0.1:" + port + "/angelo",
    TUTOR_WEBHOOK_KEY_ANGELO: angeloKey,
    TUTOR_WEBHOOK_URL_CRISTIAN: "http://127.0.0.1:" + port + "/cristian",
    TUTOR_WEBHOOK_KEY_CRISTIAN: cristianKey,
    NETA_LIBRARY: bucketFrom({ "index/chunks.json": library })
  };
});

after(async () => {
  if (webhook) await new Promise(function (resolve) { webhook.close(resolve); });
});

async function tokenFor(user) {
  return mintSession(user, secret, Math.floor(Date.now() / 1000));
}

async function ask(body, user, useEnv) {
  const headers = { "content-type": "application/json" };
  if (user) headers.cookie = "neta_session=" + await tokenFor(user);
  const request = new Request("https://neta-nerd.test/api/tutor/ask", {
    method: "POST",
    headers: headers,
    body: JSON.stringify(body)
  });
  return askRoute({ request: request, env: useEnv || env });
}

async function status(jobId, user, useEnv) {
  const headers = {};
  if (user) headers.cookie = "neta_session=" + await tokenFor(user);
  const url = "https://neta-nerd.test/api/tutor/status" + (jobId == null ? "" : "?jobId=" + encodeURIComponent(jobId));
  return statusRoute({ request: new Request(url, { headers: headers }), env: useEnv || env });
}

function callback(body, bearer, useEnv) {
  const headers = { "content-type": "application/json" };
  if (bearer != null) headers.authorization = bearer;
  return callbackRoute({
    request: new Request("https://neta-nerd.test/api/tutor/callback", {
      method: "POST",
      headers: headers,
      body: JSON.stringify(body)
    }),
    env: useEnv || env
  });
}

test("timeouts and stealth markup stay fixed", () => {
  assert.equal(JOB_TTL, 86400);
  assert.equal(WEBHOOK_TIMEOUT_MS, 8000);
  assert.equal(DRAFT_GIVE_UP_MS, 90000);
  assert.equal(DRAFT_BUSY_TTL, 90);
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /<a href="#\/tutor" data-nav="tutor" class="nav-extra" hidden>Tutor<\/a>/);
  const footer = html.slice(html.indexOf("<footer"), html.indexOf("</footer>"));
  assert.equal(/tutor/i.test(footer), false);
  assert.match(html, /js\/tutor-md\.js/);
});

test("signed-out ask and status are 401 and do not call the webhook", async () => {
  const beforeCount = webhook.seen.length;
  const askRes = await ask({ question: "isolation resistance" });
  assert.equal(askRes.status, 401);
  assert.deepEqual(await askRes.json(), { error: "unauthorized" });
  const statusRes = await status("11111111-1111-4111-8111-111111111111");
  assert.equal(statusRes.status, 401);
  assert.deepEqual(await statusRes.json(), { error: "unauthorized" });
  const bare = await statusRoute({
    request: new Request("https://neta-nerd.test/api/tutor/status?jobId=11111111-1111-4111-8111-111111111111"),
    env: {}
  });
  assert.equal(bare.status, 401);
  assert.equal(webhook.seen.length, beforeCount);
});

test("unconfigured tutor fails closed with 503", async () => {
  const locked = await ask({ question: "What is insulation resistance?" }, null, {});
  assert.equal(locked.status, 401);
  const cases = [
    { SESSION_SECRET: secret, TUTOR_CALLBACK_SECRET: callbackSecret },
    { SESSION_SECRET: secret, TUTOR_JOBS: kv },
    {
      SESSION_SECRET: secret,
      TUTOR_JOBS: kv,
      TUTOR_CALLBACK_SECRET: callbackSecret,
      TUTOR_WEBHOOK_URL_CRISTIAN: env.TUTOR_WEBHOOK_URL_CRISTIAN,
      TUTOR_WEBHOOK_KEY_CRISTIAN: cristianKey
    },
    {
      SESSION_SECRET: secret,
      TUTOR_JOBS: kv,
      TUTOR_CALLBACK_SECRET: "  ",
      TUTOR_WEBHOOK_URL_ANGELO: env.TUTOR_WEBHOOK_URL_ANGELO,
      TUTOR_WEBHOOK_KEY_ANGELO: angeloKey
    },
    {
      SESSION_SECRET: secret,
      TUTOR_JOBS: kv,
      TUTOR_CALLBACK_SECRET: callbackSecret,
      TUTOR_WEBHOOK_URL_ANGELO: "file:///tmp/hook",
      TUTOR_WEBHOOK_KEY_ANGELO: angeloKey
    }
  ];
  for (const useEnv of cases) {
    const res = await ask({ question: "What is insulation resistance?" }, "angelo", useEnv);
    assert.equal(res.status, 503, JSON.stringify(Object.keys(useEnv)));
    assert.deepEqual(await res.json(), { error: "tutor_not_configured" });
  }
  const statusRes = await status("11111111-1111-4111-8111-111111111111", "angelo", { SESSION_SECRET: secret });
  assert.equal(statusRes.status, 503);
  assert.deepEqual(await statusRes.json(), { error: "tutor_not_configured" });
});

test("ask rejects an empty or oversized question", async () => {
  const empty = await ask({ question: "   " }, "angelo");
  assert.equal(empty.status, 400);
  assert.deepEqual(await empty.json(), { error: "invalid_request" });
  const huge = await ask({ question: "a".repeat(2001) }, "angelo");
  assert.equal(huge.status, 400);
  const bad = await askRoute({
    request: new Request("https://neta-nerd.test/api/tutor/ask", {
      method: "POST",
      headers: { cookie: "neta_session=" + await tokenFor("angelo"), "content-type": "application/json" },
      body: "{"
    }),
    env: env
  });
  assert.equal(bad.status, 400);
});

test("ask posts one webhook with excerpts and a pending job", async () => {
  const history = [];
  for (let i = 0; i < 12; i++) history.push({ role: i % 2 ? "assistant" : "user", content: "turn " + i });
  history.push({ role: "system", content: "drop me" });
  const beforeCount = webhook.seen.length;
  const res = await ask({
    question: "  How should I set up an insulation-resistance test on a feeder?  ",
    history: history
  }, "angelo");
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "pending");
  assert.match(body.jobId, /^[0-9a-f-]{36}$/);
  assert.equal(webhook.seen.length, beforeCount + 1);
  const hit = webhook.seen[webhook.seen.length - 1];
  assert.equal(hit.url, "/angelo");
  assert.equal(hit.headers.authorization, "Bearer " + angeloKey);
  assert.equal(hit.headers["x-automation-key"], angeloKey);
  assert.match(hit.headers["content-type"], /^application\/json/);
  assert.equal(hit.body.type, "neta_tutor_question");
  assert.equal(hit.body.user, "angelo");
  assert.equal(hit.body.question, "How should I set up an insulation-resistance test on a feeder?");
  assert.deepEqual(Object.keys(hit.body), [
    "type", "jobId", "user", "callbackUrl", "question", "progress", "history", "excerpts"
  ]);
  assert.equal(hit.body.history.length, 6);
  assert.equal(hit.body.history[0].content, "turn 6");
  assert.equal(hit.body.history[5].content, "turn 11");
  assert.equal(JSON.stringify(hit.body).includes(angeloKey), false);
  assert.equal(JSON.stringify(hit.body).includes(callbackSecret), false);
  assert.equal(hit.body.callbackUrl, "https://neta-nerd.test/api/tutor/callback");
  assert.equal(hit.body.excerpts[0].book, "Field notes");
  assert.equal(hit.body.excerpts[0].edition, "study");
  assert.equal(hit.body.excerpts[0].section, "Insulation resistance");
  assert.equal(hit.body.excerpts[0].page, 4);
  assert.match(hit.body.excerpts[0].excerpt, /feeder/);
  assert.equal(hit.body.excerpts.some(function (row) { return row.section === "Batteries"; }), false);
  assert.deepEqual(hit.body.progress, { recentMisses: [], recentQuizzes: [], weakTopics: [] });
  const stored = kv.rows.get(body.jobId);
  assert.equal(stored.ttl, 86400);
  assert.equal(stored.value.status, "pending");
  assert.equal(stored.value.user, "angelo");
  const pending = await status(body.jobId, "angelo");
  assert.equal(pending.status, 200);
  assert.deepEqual(await pending.json(), { status: "pending" });
  const done = await callback({
    jobId: body.jobId,
    answer: "Discharge the feeder.",
    citations: [
      { book: "Field notes", edition: "study", section: "Insulation resistance", page: 4, excerpt: "isolating the cable" },
      { nope: true },
      "skip"
    ]
  }, "Bearer " + callbackSecret);
  assert.equal(done.status, 200);
  assert.deepEqual(await done.json(), { ok: true });
  const saved = kv.rows.get(body.jobId);
  assert.equal(saved.ttl, 86400);
  assert.equal(saved.value.user, "angelo");
  assert.equal(saved.value.question, "How should I set up an insulation-resistance test on a feeder?");
  assert.equal(saved.value.status, "done");
  assert.equal(saved.value.answer, "Discharge the feeder.");
  assert.deepEqual(saved.value.citations, [
    { book: "Field notes", edition: "study", section: "Insulation resistance", page: 4, excerpt: "isolating the cable" }
  ]);
  const ready = await status(body.jobId, "angelo");
  assert.equal(ready.status, 200);
  assert.equal((await ready.json()).answer, "Discharge the feeder.");
  const forbidden = await status(body.jobId, "cristian");
  assert.equal(forbidden.status, 403);
  const forbiddenBody = await forbidden.json();
  assert.deepEqual(forbiddenBody, { error: "forbidden" });
  assert.equal(JSON.stringify(forbiddenBody).includes("Discharge"), false);
});

test("cristian uses a separate webhook and a failed webhook is 502", async () => {
  const ok = await ask({ question: "Water a flooded battery after charge." }, "cristian");
  assert.equal(ok.status, 200);
  const hit = webhook.seen[webhook.seen.length - 1];
  assert.equal(hit.url, "/cristian");
  assert.equal(hit.headers.authorization, "Bearer " + cristianKey);
  assert.equal(hit.body.excerpts[0].section, "Batteries");
  const original = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async function (_url, init) {
    calls += 1;
    assert.ok(init.signal instanceof AbortSignal);
    assert.equal(init.redirect, "manual");
    throw new DOMException("The operation was aborted", "TimeoutError");
  };
  try {
    const failed = await ask({ question: "insulation resistance feeder" }, "angelo");
    assert.equal(failed.status, 502);
    assert.deepEqual(await failed.json(), { error: "webhook_failed" });
    assert.equal(calls, 1);
    const jobId = [...kv.rows.keys()].find(function (key) { return kv.rows.get(key).value.error === "webhook_failed"; });
    assert.equal(kv.rows.get(jobId).value.status, "error");
    assert.equal(kv.rows.get(jobId).ttl, 86400);
  } finally {
    globalThis.fetch = original;
  }
});

test("an empty or broken library still asks with no excerpts", async () => {
  const unbound = Object.assign({}, env, { NETA_LIBRARY: undefined });
  const res = await ask({ question: "insulation resistance" }, "angelo", unbound);
  assert.equal(res.status, 200);
  assert.deepEqual(webhook.seen[webhook.seen.length - 1].body.excerpts, []);
  const broken = Object.assign({}, env, { NETA_LIBRARY: bucketFrom({}, true) });
  const again = await ask({ question: "insulation resistance" }, "angelo", broken);
  assert.equal(again.status, 200);
  assert.deepEqual(webhook.seen[webhook.seen.length - 1].body.excerpts, []);
  const manifestEnv = Object.assign({}, env, {
    NETA_LIBRARY: bucketFrom({
      "index/manifest.json": { v: 1, books: [{ file: "books/notes.json", book: "Field notes", edition: "study" }] },
      "books/notes.json": { chunks: [library.chunks[1]] }
    })
  });
  const fromManifest = await ask({ question: "flooded battery vents" }, "angelo", manifestEnv);
  assert.equal(fromManifest.status, 200);
  assert.equal(webhook.seen[webhook.seen.length - 1].body.excerpts[0].section, "Batteries");
});

test("callback bearer, missing job, and status validation", async () => {
  const missingSecret = await callback({ jobId: "11111111-1111-4111-8111-111111111111", answer: "x" }, "Bearer " + callbackSecret, {
    TUTOR_JOBS: kv
  });
  assert.equal(missingSecret.status, 503);
  assert.deepEqual(await missingSecret.json(), { error: "tutor_not_configured" });
  for (const bearer of [undefined, "", "Bearer", "Bearer wrong-secret", "bearer " + callbackSecret + "x"]) {
    const res = await callback({ jobId: "11111111-1111-4111-8111-111111111111", answer: "x" }, bearer);
    assert.equal(res.status, 401, String(bearer));
    assert.deepEqual(await res.json(), { error: "unauthorized" });
  }
  const withCookie = await callbackRoute({
    request: new Request("https://neta-nerd.test/api/tutor/callback", {
      method: "POST",
      headers: { cookie: "neta_session=" + await tokenFor("angelo"), "content-type": "application/json" },
      body: JSON.stringify({ jobId: "11111111-1111-4111-8111-111111111111", answer: "nope" })
    }),
    env: env
  });
  assert.equal(withCookie.status, 401);
  const absent = await callback({ jobId: "11111111-1111-4111-8111-111111111111", answer: "x" }, "Bearer " + callbackSecret);
  assert.equal(absent.status, 404);
  assert.deepEqual(await absent.json(), { error: "not_found" });
  const noId = await status("", "angelo");
  assert.equal(noId.status, 400);
  const badId = await status("not-a-job", "angelo");
  assert.equal(badId.status, 400);
  const unknown = await status("22222222-2222-4222-8222-222222222222", "angelo");
  assert.equal(unknown.status, 404);
  assert.deepEqual(await unknown.json(), { error: "not_found" });
  const created = await ask({ question: "battery vents after charge" }, "cristian");
  const jobId = (await created.json()).jobId;
  const erred = await callback({ jobId: jobId, error: "  bot failed  " }, "Bearer " + callbackSecret);
  assert.equal(erred.status, 200);
  const row = await status(jobId, "cristian");
  assert.deepEqual(await row.json(), { status: "error", error: "bot failed" });
  const neither = await callback({ jobId: jobId }, "Bearer " + callbackSecret);
  assert.equal(neither.status, 400);
});

test("ask posts a webhook body inside the byte budget", async () => {
  const jobs = memoryKv();
  const useEnv = Object.assign({}, env, { TUTOR_JOBS: jobs });
  const original = globalThis.fetch;
  let posted = "";
  globalThis.fetch = async function (_url, init) {
    posted = typeof init.body === "string" ? init.body : String(init.body || "");
    return new Response("{}", { status: 200, headers: { "content-type": "application/json" } });
  };
  try {
    const history = [];
    for (let i = 0; i < 12; i++) {
      history.push({
        role: i % 2 ? "assistant" : "user",
        content: "turn " + i + " µΩ😀 " + "y".repeat(4000)
      });
    }
    const missed = [];
    for (let i = 0; i < 15; i++) {
      missed.push({
        questionId: "ir-" + i,
        question: "Q".repeat(500),
        topic: "Insulation Resistance",
        table: "ATS 7.15.1",
        userAnswer: "A".repeat(300),
        correctAnswer: "B".repeat(300),
        timestamp: 1_710_000_000_000 + i,
        mode: "practice"
      });
    }
    const question = ("How should I set up an insulation-resistance test on a feeder µΩ😀? " + "x".repeat(2000)).slice(0, 2000);
    const res = await ask({ question: question, history: history, progress: { missed: missed } }, "angelo", useEnv);
    assert.equal(res.status, 200);
    const bytes = new TextEncoder().encode(posted).length;
    assert.ok(bytes <= WEBHOOK_MAX_BYTES, String(bytes));
    const body = JSON.parse(posted);
    assert.deepEqual(Object.keys(body).slice(0, 5), ["type", "jobId", "user", "callbackUrl", "question"]);
    assert.equal(body.callbackUrl, "https://neta-nerd.test/api/tutor/callback");
    assert.equal(body.user, "angelo");
    assert.equal(body.history.length, 6);
    body.history.forEach(function (turn) {
      assert.ok(Array.from(turn.content).length <= 1200);
    });
    assert.equal(body.progress.recentMisses.length, 4);
    assert.equal(JSON.stringify(body).includes(angeloKey), false);
  } finally {
    globalThis.fetch = original;
  }
});

test("keyword score prefers the chunk that shares the question terms", () => {
  const ranked = scoreChunks(library.chunks, "insulation-resistance test on a feeder", 2);
  assert.equal(ranked[0].section, "Insulation resistance");
  assert.equal(ranked.length, 1);
  assert.deepEqual(scoreChunks(library.chunks, "what is it"), []);
});

test("tutor markdown escapes html and limits links to http(s)", () => {
  const sandbox = { URL: URL, console: console };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "js/tutor-md.js"), "utf8"), sandbox, { filename: "tutor-md.js" });
  const render = sandbox.NetaTutorMd.render;
  const attack = "<script>alert(1)</script>\n<img src=x onerror=\"alert(1)\">";
  const html = render(attack);
  assert.equal(html.includes("<script"), false);
  assert.equal(html.includes("<img"), false);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt;/);
  const rich = render([
    "## Check the feeder",
    "",
    "Discharge it.",
    "",
    "- Open the switch",
    "- Record voltage",
    "",
    "1. First step",
    "",
    "**Verify** it in *your* book.",
    "",
    "`meter`",
    "",
    "```",
    "<script>alert(1)</script>",
    "```",
    "",
    "See [the guide](https://example.com/ir) and [bad](javascript:alert(1))."
  ].join("\n"));
  assert.match(rich, /<h3>Check the feeder<\/h3>/);
  assert.match(rich, /<ul><li>Open the switch<\/li><li>Record voltage<\/li><\/ul>/);
  assert.match(rich, /<ol><li>First step<\/li><\/ol>/);
  assert.match(rich, /<strong>Verify<\/strong>/);
  assert.match(rich, /<em>your<\/em>/);
  assert.match(rich, /<code>meter<\/code>/);
  assert.match(rich, /<pre><code>&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(rich, /href="https:\/\/example\.com\/ir"/);
  assert.equal(rich.includes("javascript:"), true);
  assert.equal(/href="javascript:/i.test(rich), false);
});

test("library builder chunks text without printing it", () => {
  const token = "DISCHARGE-TOKEN-XYZ";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "neta-lib-"));
  const src = path.join(dir, "guide.txt");
  fs.writeFileSync(src, "@@page 2\n# Insulation resistance\n\n" + token + " before the leads go on.\n\nCompare the reading with the last job.\n");
  const out = path.join(dir, "out");
  const run = spawnSync(process.execPath, [
    path.join(root, "scripts/build-library-index.mjs"),
    "--book", "NETA Study Guide",
    "--edition", "public",
    "--section", "General",
    "--input", src,
    "--dir", out,
    "--bucket", "neta-library"
  ], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout.includes(token), false);
  assert.equal(run.stderr.includes(token), false);
  assert.match(run.stdout, /wrangler r2 object put 'neta-library\/index\/chunks.json'/);
  const index = JSON.parse(fs.readFileSync(path.join(out, "index/chunks.json"), "utf8"));
  assert.equal(index.v, 1);
  assert.equal(index.chunks.length, 1);
  assert.equal(index.chunks[0].id, "neta-study-guide-0001");
  assert.equal(index.chunks[0].book, "NETA Study Guide");
  assert.equal(index.chunks[0].edition, "public");
  assert.equal(index.chunks[0].section, "Insulation resistance");
  assert.equal(index.chunks[0].page, 2);
  assert.match(index.chunks[0].text, new RegExp(token));
  const manifest = JSON.parse(fs.readFileSync(path.join(out, "index/manifest.json"), "utf8"));
  assert.equal(manifest.books[0].file, "books/neta-study-guide.json");
  const book = JSON.parse(fs.readFileSync(path.join(out, "books/neta-study-guide.json"), "utf8"));
  assert.equal(book.chunks[0].id, index.chunks[0].id);
  const pages = chunkPlainText("Page one.\fPage two.", { book: "Notes", edition: "public", section: "" });
  assert.deepEqual(pages.map(function (row) { return row.page; }), [1, 2]);
  const fromJson = buildLibrary([{
    book: "Formulae Sheet",
    edition: "public",
    chunks: [{ section: "Ohm", page: 3, text: "Write the formula, then the units." }]
  }]);
  assert.equal(fromJson[0].id, "formulae-sheet-0001");
  assert.equal(fromJson[0].page, 3);
  assert.equal(fromJson[0].section, "Ohm");
  const fakePdf = path.join(dir, "fake.pdf");
  fs.writeFileSync(fakePdf, "not a pdf SECRET-PDF-TOKEN");
  const pdfRun = spawnSync(process.execPath, [
    path.join(root, "scripts/build-library-index.mjs"),
    "--book", "Owned book",
    "--edition", "2025",
    "--input", fakePdf,
    "--dir", path.join(dir, "pdf-out")
  ], { encoding: "utf8" });
  assert.equal((pdfRun.stdout + pdfRun.stderr).includes("SECRET-PDF-TOKEN"), false);
});

function draftMiss(id) {
  return {
    qid: id,
    stem: "Stem for " + id + " about insulation resistance on a feeder.",
    picked: "the tempting row",
    correct: "the book row",
    topic: "Insulation Resistance"
  };
}

test("callback schema v2 caps fields, drops unknown keys, and keeps markdown as text", async () => {
  const created = await ask({ question: "How should I set up an insulation-resistance test on a feeder?" }, "angelo");
  const jobId = (await created.json()).jobId;
  const huge = "x".repeat(8000);
  const items = [];
  for (let i = 0; i < 11; i++) {
    items.push({
      qid: "ir-" + String(i).padStart(3, "0"),
      title: "T" + i + huge,
      where: "W" + huge,
      why: "because",
      wrongFrom: "the other row",
      memoryHook: "remember the row",
      eli5: "<script>alert(1)</script>",
      extra: "drop me"
    });
  }
  const savedRes = await callback({
    jobId: jobId,
    answer: "fallback " + huge,
    summary: "sum " + huge,
    studyNext: "read the table",
    quickDrill: "name the row",
    leaked: "nope",
    breakdown: items,
    citations: [{ book: "Field notes", edition: "study", section: "Insulation", page: 4 }]
  }, "Bearer " + callbackSecret);
  assert.equal(savedRes.status, 200);
  const saved = kv.rows.get(jobId).value;
  assert.equal(saved.leaked, undefined);
  assert.equal(saved.breakdown.length, REVIEW_LIMITS.breakdown);
  assert.equal(saved.breakdown[0].extra, undefined);
  assert.equal(saved.breakdown[0].title.length, REVIEW_LIMITS.title);
  assert.equal(saved.breakdown[0].where.length, REVIEW_LIMITS.field);
  assert.equal(saved.summary.length, REVIEW_LIMITS.summary);
  assert.ok(saved.answer.length <= 20000);
  assert.match(saved.breakdown[0].eli5, /<script>alert\(1\)<\/script>/);
  const body = await (await status(jobId, "angelo")).json();
  assert.equal(body.breakdown.length, 10);
  assert.equal(body.studyNext, "read the table");
  assert.equal(body.quickDrill, "name the row");
  assert.equal(body.summary.length, REVIEW_LIMITS.summary);
  assert.equal(body.leaked, undefined);
  assert.match(body.breakdown[0].eli5, /<script>/);
  const bare = await callback({ jobId: jobId, breakdown: [{ title: "only structured" }] }, "Bearer " + callbackSecret);
  assert.equal(bare.status, 400);
  assert.equal(kv.rows.get(jobId).value.summary.length, REVIEW_LIMITS.summary);
});

test("signed-out miss drafts do not call the webhook", async () => {
  const before = webhook.seen.length;
  const res = await ask({
    type: "neta_tutor_miss_draft",
    session: "11111111-1111-4111-8111-111111111111",
    misses: [draftMiss("ir-001")]
  });
  assert.equal(res.status, 401);
  assert.deepEqual(await res.json(), { error: "unauthorized" });
  assert.equal(webhook.seen.length, before);
});

test("miss drafts dedupe, rate-limit, and use the webhook payload path", async () => {
  const session = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const before = webhook.seen.length;
  const first = await ask({
    type: "neta_tutor_miss_draft",
    session: session,
    misses: [draftMiss("ir-010"), draftMiss("ir-011"), draftMiss("ir-012")],
    progress: { missed: [], quizzes: [], topicStats: {} }
  }, "angelo");
  assert.equal(first.status, 200);
  const firstBody = await first.json();
  assert.equal(firstBody.status, "pending");
  assert.deepEqual(firstBody.accepted, ["ir-010", "ir-011", "ir-012"]);
  assert.equal(webhook.seen.length, before + 1);
  const hit = webhook.seen[webhook.seen.length - 1];
  assert.equal(hit.body.type, "neta_tutor_miss_draft");
  assert.equal(hit.body.misses.length, 3);
  assert.equal(hit.body.misses[0].qid, "ir-010");
  assert.match(hit.body.question, /ir-010/);
  assert.deepEqual(Object.keys(hit.body).slice(0, 5), ["type", "jobId", "user", "callbackUrl", "question"]);
  assert.ok(hit.body.misses);
  assert.equal(new TextEncoder().encode(JSON.stringify(hit.body)).length <= WEBHOOK_MAX_BYTES, true);
  const blocked = await ask({
    type: "neta_tutor_miss_draft",
    session: session,
    misses: [draftMiss("ir-013")]
  }, "angelo");
  assert.equal(blocked.status, 429);
  assert.equal((await blocked.json()).error, "draft_inflight");
  assert.equal(webhook.seen.length, before + 1);
  const done = await callback({
    jobId: firstBody.jobId,
    answer: "fallback markdown",
    summary: "two patterns",
    studyNext: "open the table",
    quickDrill: "name the value",
    breakdown: [{
      qid: "ir-010",
      title: "PI cutoff",
      where: "the insulation table",
      why: "**5000** is the row",
      wrongFrom: "100 is the tempting row",
      memoryHook: "read the row",
      eli5: "plain words"
    }]
  }, "Bearer " + callbackSecret);
  assert.equal(done.status, 200);
  const dup = await ask({
    type: "neta_tutor_miss_draft",
    session: session,
    misses: [draftMiss("ir-010"), draftMiss("ir-013")]
  }, "angelo");
  assert.equal(dup.status, 200);
  const dupBody = await dup.json();
  assert.deepEqual(dupBody.accepted, ["ir-013"]);
  assert.equal(dupBody.skipped[0].qid, "ir-010");
  assert.equal(dupBody.skipped[0].reason, "exists");
  assert.equal(webhook.seen.length, before + 2);
  await callback({
    jobId: dupBody.jobId,
    answer: "ok",
    breakdown: [{ qid: "ir-013", title: "Thirteen" }]
  }, "Bearer " + callbackSecret);
  const more = ["ir-014", "ir-015", "ir-016", "ir-017", "ir-018", "ir-019"];
  for (let i = 0; i < more.length; i += 3) {
    const batch = more.slice(i, i + 3).map(draftMiss);
    const res = await ask({ type: "neta_tutor_miss_draft", session: session, misses: batch }, "angelo");
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.accepted.length, batch.length);
    const closed = await callback({
      jobId: body.jobId,
      answer: "ok",
      breakdown: [{ qid: batch[0].qid, title: batch[0].qid }]
    }, "Bearer " + callbackSecret);
    assert.equal(closed.status, 200);
  }
  const limited = await ask({
    type: "neta_tutor_miss_draft",
    session: session,
    misses: [draftMiss("ir-020")]
  }, "angelo");
  assert.equal(limited.status, 200);
  const limitedBody = await limited.json();
  assert.deepEqual(limitedBody.accepted, []);
  assert.equal(limitedBody.status, "skipped");
  assert.equal(limitedBody.skipped[0].reason, "rate");
  assert.equal(limitedBody.jobId, "");
  const list = await draftsRoute({
    request: new Request("https://neta-nerd.test/api/tutor/drafts?session=" + session, {
      headers: { cookie: "neta_session=" + await tokenFor("angelo") }
    }),
    env: env
  });
  assert.equal(list.status, 200);
  const listed = await list.json();
  const ten = listed.drafts.find(function (row) { return row.qid === "ir-010"; });
  assert.equal(ten.status, "done");
  assert.equal(ten.breakdown[0].title, "PI cutoff");
  assert.equal(ten.eli5 === undefined, true);
  assert.equal(ten.breakdown[0].eli5, "plain words");
  assert.equal(listed.drafts.filter(function (row) { return row.status === "done"; }).length, 10);
  const stranger = await draftsRoute({
    request: new Request("https://neta-nerd.test/api/tutor/drafts?session=" + session, {
      headers: { cookie: "neta_session=" + await tokenFor("cristian") }
    }),
    env: env
  });
  const strangerBody = await stranger.json();
  assert.equal(stranger.status, 200);
  assert.deepEqual(strangerBody.drafts, []);
});

test("a stale in-flight draft does not block the next batch", async () => {
  const session = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  const first = await ask({
    type: "neta_tutor_miss_draft",
    session: session,
    misses: [draftMiss("ir-110")]
  }, "angelo");
  assert.equal(first.status, 200);
  const firstBody = await first.json();
  const stored = kv.rows.get(firstBody.jobId);
  stored.value.createdAt = new Date(Date.now() - DRAFT_GIVE_UP_MS - 1000).toISOString();
  const next = await ask({
    type: "neta_tutor_miss_draft",
    session: session,
    misses: [draftMiss("ir-111")]
  }, "angelo");
  assert.equal(next.status, 200);
  const nextBody = await next.json();
  assert.deepEqual(nextBody.accepted, ["ir-111"]);
  await callback({ jobId: nextBody.jobId, answer: "ok" }, "Bearer " + callbackSecret);
});

test("breakdown rendering escapes html and falls back to answer markdown", () => {
  const sandbox = { URL: URL, console: console };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "js/tutor-md.js"), "utf8"), sandbox, { filename: "tutor-md.js" });
  vm.runInContext(fs.readFileSync(path.join(root, "js/tutor-review.js"), "utf8"), sandbox, { filename: "tutor-review.js" });
  const review = sandbox.NetaTutorReview;
  const md = sandbox.NetaTutorMd.render;
  const attack = review.renderAnswerHtml({
    who: "Field tech",
    summary: "<script>alert(1)</script>",
    citations: [{ book: "NFPA 70E", edition: "2024", section: "Table 130.4(E)(a)", page: "" }],
    breakdown: [{
      qid: "ir-001",
      title: "<img src=x onerror=alert(1)>",
      where: "See [x](javascript:alert(1))",
      why: "**right**",
      wrongFrom: "the other row",
      memoryHook: "\"read the row\"",
      eli5: "<script>nope</script>"
    }],
    studyNext: "Open the table.",
    quickDrill: "Name the value."
  }, md);
  assert.equal(attack.includes("<script"), false);
  assert.equal(attack.includes("<img"), false);
  assert.equal(/href="javascript:/i.test(attack), false);
  assert.match(attack, /aria-expanded="false"/);
  assert.match(attack, /role="tablist"/);
  assert.match(attack, /role="tab"/);
  assert.match(attack, />ELI5</);
  assert.match(attack, /Where your answer came from/);
  assert.match(attack, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(attack, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(attack, /Study next/);
  assert.match(attack, /Quick drill/);
  assert.match(attack, /NFPA 70E · 2024 · Table 130\.4\(E\)\(a\)/);
  const plain = review.renderAnswerHtml({ content: "## Check the feeder\n\n**Verify** it." }, md);
  assert.match(plain, /<h3>Check the feeder<\/h3>/);
  assert.match(plain, /<strong>Verify<\/strong>/);
  assert.equal(plain.includes("tutor-breakdown"), false);
  assert.equal(plain.includes("tutor-miss"), false);
  const plan = review.planReview(
    [{ qid: "a" }, { qid: "b" }, { qid: "c" }, { qid: "d" }],
    [
      { qid: "a", status: "done" },
      { qid: "b", status: "pending" },
      { qid: "c", status: "error" },
      { qid: "d", status: "queued" }
    ]
  );
  assert.equal(plan.show.map(function (row) { return row.miss.qid; }).join(","), "a,b,d");
  assert.equal(plan.ask.map(function (row) { return row.qid; }).join(","), "c");
  assert.equal(review.acceptPrefire(""), false);
  assert.equal(review.acceptPrefire("guest"), false);
  assert.equal(review.acceptPrefire("angelo"), true);
  assert.equal(review.acceptPrefire("cristian"), true);
});

test("miss review shows the bank question above the tabs", () => {
  const sandbox = { URL: URL, console: console };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "js/tutor-md.js"), "utf8"), sandbox, { filename: "tutor-md.js" });
  vm.runInContext(fs.readFileSync(path.join(root, "js/tutor-review.js"), "utf8"), sandbox, { filename: "tutor-review.js" });
  const review = sandbox.NetaTutorReview;
  const md = sandbox.NetaTutorMd.render;
  const bank = {
    "ir-001": { stem: "PI floor for a motor", choices: ["1.0", "1.4", "2.0", "5.0"], answer: 2, picked: 0 },
    "ir-002": { stem: "DAR floor for a motor", choices: ["1.0", "1.4", "2.0", "4.0"], answer: 1, picked: 3 },
    "ir-003": { stem: "Machines above 200 hp", choices: ["One minute", "Ten minute PI", "Spot only", "DC hipot"], answer: 1, picked: 2 },
    "ir-004": { stem: "Correct the reading first", choices: ["Skip it", "Correct to 20 C", "Correct to 40 C"], answer: 1, picked: null },
    "xss-001": {
      stem: "<script>alert(1)</script>",
      choices: ["<img src=x onerror=alert(1)>", "safe & sound", "\"><script>alert(1)</script>"],
      answer: 1,
      picked: 0
    }
  };
  function lookup(qid) {
    if (qid === "boom") throw new Error("lookup failed");
    return Object.prototype.hasOwnProperty.call(bank, qid) ? bank[qid] : null;
  }
  const html = review.renderAnswerHtml({
    who: "Field tech",
    summary: "Three misses.",
    breakdown: [
      { qid: "ir-001", title: "One", stem: "BOT-STEM-SHOULD-NOT-BE-REQUIRED", choices: ["from the bot"], where: "Table", why: "Because", wrongFrom: "Guess", memoryHook: "Hook", eli5: "Plain" },
      { qid: "ir-002", title: "Two", where: "Table", why: "Because", wrongFrom: "Guess", memoryHook: "Hook", eli5: "Plain" },
      { qid: "ir-003", title: "Three", where: "Table", why: "Because", wrongFrom: "Guess", memoryHook: "Hook", eli5: "Plain" },
      { qid: "ir-004", title: "No pick stored", where: "Table", why: "Because", wrongFrom: "Guess", memoryHook: "Hook", eli5: "Plain" },
      { qid: "missing-999", title: "Still listed", where: "Nowhere", why: "No row", wrongFrom: "Guess", memoryHook: "Skip", eli5: "Plain" },
      { qid: "xss-001", title: "Hostile", where: "Table", why: "Because", wrongFrom: "Guess", memoryHook: "Hook", eli5: "Plain" },
      { qid: "boom", title: "Lookup threw", where: "Table", why: "Because", wrongFrom: "Guess", memoryHook: "Hook", eli5: "Plain" }
    ]
  }, md, lookup);
  assert.equal(/<script/i.test(html), false);
  assert.equal(/<img/i.test(html), false);
  assert.equal(html.includes("lookup failed"), false);
  assert.equal(html.includes("BOT-STEM-SHOULD-NOT-BE-REQUIRED"), false);
  assert.equal(html.includes("from the bot"), false);
  assert.equal(/not found|could not|unknown qid/i.test(html), false);
  const panels = html.split(/<div class="tutor-miss"[^>]*>/).slice(1);
  assert.equal(panels.length, 7);
  ["ir-001", "ir-002", "ir-003"].forEach(function (qid, n) {
    const panel = panels[n];
    const q = bank[qid];
    const qAt = panel.indexOf('class="tutor-q"');
    const tabAt = panel.indexOf('role="tablist"');
    assert.ok(qAt >= 0 && qAt < tabAt, qid + " question is above the tabs");
    assert.ok(panel.includes(q.stem));
    let pos = qAt;
    q.choices.forEach(function (choice) {
      const at = panel.indexOf(">" + choice + "<", pos);
      assert.ok(at > pos, qid + " missing choice " + choice);
      pos = at + 1;
    });
    assert.ok(panel.includes('class="tutor-q-choice is-yours"><span class="tutor-q-mark is-wrong">✗ YOUR ANSWER</span><span class="tutor-q-text">' + q.choices[q.picked] + "</span>"));
    assert.ok(panel.includes('class="tutor-q-choice is-correct"><span class="tutor-q-mark is-right">✓ CORRECT</span><span class="tutor-q-text">' + q.choices[q.answer] + "</span>"));
    const yoursAt = panel.indexOf("✗ YOUR ANSWER");
    const yoursText = panel.indexOf(q.choices[q.picked], yoursAt);
    assert.ok(yoursAt >= 0 && yoursText > yoursAt, qid + " mark is not above its choice");
    assert.equal(panel.split("is-yours").length - 1, 1);
    assert.equal(panel.split("is-correct").length - 1, 1);
  });
  const unpicked = panels[3];
  assert.match(unpicked, /Correct the reading first/);
  assert.equal(unpicked.includes("YOUR ANSWER"), false);
  assert.match(unpicked, /✓ CORRECT/);
  assert.match(unpicked, /Correct to 20 C/);
  const unknown = panels[4];
  assert.equal(unknown.includes("tutor-q"), false);
  assert.match(unknown, /Still listed/);
  assert.match(unknown, /role="tablist"/);
  const hostile = panels[5];
  assert.match(hostile, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(hostile, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(hostile, /safe &amp; sound/);
  assert.match(hostile, /&quot;&gt;&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(hostile, /✗ YOUR ANSWER/);
  assert.match(hostile, /✓ CORRECT/);
  const thrown = panels[6];
  assert.equal(thrown.includes("tutor-q"), false);
  assert.match(thrown, /Lookup threw/);
  assert.match(thrown, /role="tab"/);
  const again = review.renderAnswerHtml({
    breakdown: [{ qid: "ir-001", title: "Again", where: "Table" }]
  }, md, lookup);
  const firstId = /id="(tutor-miss-\d+)"/.exec(panels[0])[1];
  const secondId = /id="(tutor-miss-\d+)"/.exec(again)[1];
  assert.notEqual(firstId, secondId);
  const photo = review.renderAnswerHtml({
    breakdown: [{ qid: "arr-015", title: "Photo", where: "The device.", why: "The housing.", wrongFrom: "A post.", memoryHook: "Line to ground.", eli5: "It dumps a surge." }]
  }, md, function () {
    return {
      stem: "Identify the device in the photo.",
      choices: ["Distribution-class surge arrester", "Post insulator"],
      answer: 0,
      picked: 1,
      image: {
        src: "img/questions/eaton-ultrasil-arrester.webp",
        alt: "Gray polymer housing with stacked sheds, a cap on top and a metal stud at the bottom.",
        credit: "Photo: Eaton",
        width: 267,
        height: 600
      }
    };
  });
  const figureAt = photo.indexOf('class="tutor-q-figure"');
  const stemAt = photo.indexOf("Identify the device in the photo.");
  const tabAt = photo.indexOf('role="tablist"');
  assert.ok(figureAt >= 0 && figureAt < stemAt && stemAt < tabAt);
  assert.match(photo, /<img src="img\/questions\/eaton-ultrasil-arrester\.webp" alt="Gray polymer housing with stacked sheds, a cap on top and a metal stud at the bottom\." loading="lazy" decoding="async" width="267" height="600">/);
  assert.match(photo, /Photo: Eaton/);
  const bad = review.renderAnswerHtml({
    breakdown: [{ qid: "xss-img", title: "Bad photo", where: "Table" }]
  }, md, function () {
    return {
      stem: "Stem",
      choices: ["A", "B"],
      answer: 1,
      picked: 0,
      image: { src: "javascript:alert(1)", alt: "<script>alert(1)</script>", credit: "<img src=x onerror=alert(1)>" }
    };
  });
  assert.equal(bad.includes("<img"), false);
  assert.equal(/<script/i.test(bad), false);
  assert.match(bad, />Stem</);
  assert.match(bad, /✗ YOUR ANSWER/);
  assert.match(html, /data-qid="ir-001"/);
  assert.match(html, /data-qid="xss-001"/);
  assert.match(html, /data-qid="missing-999"/);
});

test("breakdown patch subtracts gone qids before adding new ones", () => {
  const sandbox = { URL: URL, console: console };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, "js/tutor-review.js"), "utf8"), sandbox, { filename: "tutor-review.js" });
  const review = sandbox.NetaTutorReview;
  const grown = review.planBreakdownPatch(["ir-001"], [
    { qid: "ir-001" },
    { qid: "ir-002" },
    { qid: "ir-003" },
    { qid: "ir-004" },
    { qid: "ir-005" }
  ]);
  assert.equal(JSON.stringify(grown.remove), "[]");
  assert.equal(grown.add.map(function (row) { return row.key; }).join(","), "ir-002,ir-003,ir-004,ir-005");
  assert.equal(grown.add.map(function (row) { return row.beforeKey; }).join("|"), "|||");
  const mid = review.planBreakdownPatch(["ir-001", "ir-005"], [
    { qid: "ir-001" },
    { qid: "ir-002" },
    { qid: "ir-005" }
  ]);
  assert.equal(JSON.stringify(mid.remove), "[]");
  assert.equal(JSON.stringify(mid.add), JSON.stringify([{ key: "ir-002", index: 1, beforeKey: "ir-005" }]));
  const drop = review.planBreakdownPatch(["ir-001", "ir-009", "ir-001"], [
    { qid: "ir-001" },
    { qid: "ir-002" }
  ]);
  assert.equal(drop.remove.join(","), "ir-009");
  assert.equal(drop.add.length, 1);
  assert.equal(drop.add[0].key, "ir-002");
  assert.equal(drop.add[0].beforeKey, "");
  const quiet = review.planBreakdownPatch(["ir-001", "ir-002"], [{ qid: "ir-001" }, { qid: "ir-002" }]);
  assert.equal(JSON.stringify(quiet.remove), "[]");
  assert.equal(JSON.stringify(quiet.add), "[]");
});

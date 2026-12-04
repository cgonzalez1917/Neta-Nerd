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
import { JOB_TTL, WEBHOOK_MAX_BYTES, WEBHOOK_TIMEOUT_MS, scoreChunks } from "../functions/api/tutor/_lib.js";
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

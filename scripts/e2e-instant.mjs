/* Headless smoke test for the instant Tutor answer with a mocked Workers AI binding.
   Checks: the quick answer streams in first, the "deeper answer coming" line shows, the bot's
   callback lands below it as a Deeper answer block, math renders after the stream, a bot error
   drops the pending line quietly, and with no AI binding the page behaves exactly as before.
   Uses system Chrome through playwright-core (CHROME=/path/to/chrome, playwright-core in /tmp/pw). */

import { randomBytes } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { mintSession } from "../functions/api/auth/_lib.js";
import { onRequestGet as me } from "../functions/api/auth/me.js";
import { onRequestPost as ask } from "../functions/api/tutor/ask.js";
import { onRequestPost as callback } from "../functions/api/tutor/callback.js";
import { onRequestGet as status } from "../functions/api/tutor/status.js";
import { onRequestGet as drafts } from "../functions/api/tutor/drafts.js";
import { onRequestPost as instant } from "../functions/api/tutor/instant.js";
import { onRequestGet as progressGet, onRequestPost as progressPost } from "../functions/api/progress/index.js";

const require = createRequire("/tmp/pw/package.json");
const { chromium } = require("playwright-core");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const SECRET = randomBytes(32).toString("hex");
const CALLBACK_SECRET = "e2e-callback-secret";
const KEY = "e2e-webhook-key";
const DEEPER = "## Deeper answer body\n\nUse the ATS table for the test voltage.";
const INSTANT_PARTS = [
  "**Quick:** pick the test voltage from the table, ",
  "then read the meter. Ohm's law: \\(V = IR\\).",
  "\n\n$$P = VI$$\n\n",
  "Check ANSI/NETA ATS-2025 Table 100.1 for the value; ",
  "the deeper answer will follow."
];

const failures = [];
function fail(message) { failures.push(message); console.error("FAIL " + message); }
function ok(message) { console.log("ok   " + message); }

function memoryKv() {
  const rows = new Map();
  return {
    async get(key, type) {
      const row = rows.get(key);
      if (!row) return null;
      return type === "json" ? JSON.parse(row) : row;
    },
    async put(key, value) { rows.set(key, value); }
  };
}

const mode = { ai: true, aiShape: "answer", deeper: "answer", deeperDelayMs: 2500 };
const webhookBodies = [];
const aiCalls = [];
let port = 0;

const ai = {
  async run(model, input) {
    aiCalls.push({ model: model, input: input });
    const enc = new TextEncoder();
    let i = 0;
    if (mode.aiShape === "reasoning-only") {
      return new ReadableStream({
        async pull(controller) {
          await new Promise(function (r) { setTimeout(r, 180); });
          if (i++ < 3) {
            controller.enqueue(enc.encode("data: " + JSON.stringify({ choices: [{ delta: { content: null, reasoning: "HIDDEN THINKING " + i } }] }) + "\n\n"));
            return;
          }
          controller.enqueue(enc.encode("data: [DONE]\n\n"));
          controller.close();
        }
      });
    }
    return new ReadableStream({
      async pull(controller) {
        await new Promise(function (r) { setTimeout(r, 180); });
        if (i < INSTANT_PARTS.length) {
          controller.enqueue(enc.encode("data: " + JSON.stringify({ choices: [{ delta: { content: INSTANT_PARTS[i++] } }] }) + "\n\n"));
          return;
        }
        controller.enqueue(enc.encode("data: [DONE]\n\n"));
        controller.close();
      }
    });
  }
};

const kv = memoryKv();
function env() {
  const out = {
    SESSION_SECRET: SECRET,
    TUTOR_JOBS: kv,
    TUTOR_CALLBACK_SECRET: CALLBACK_SECRET,
    TUTOR_WEBHOOK_URL_CRISTIAN: "http://127.0.0.1:" + port + "/__mock/webhook",
    TUTOR_WEBHOOK_KEY_CRISTIAN: KEY
  };
  if (mode.ai) out.AI = ai;
  return out;
}

const handlers = {
  "GET /api/auth/me": me,
  "POST /api/tutor/ask": ask,
  "POST /api/tutor/callback": callback,
  "GET /api/tutor/status": status,
  "GET /api/tutor/drafts": drafts,
  "POST /api/tutor/instant": instant,
  "GET /api/progress": progressGet,
  "POST /api/progress": progressPost
};
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".md": "text/markdown", ".woff2": "font/woff2", ".webp": "image/webp", ".png": "image/png" };

function readBody(req) {
  return new Promise(function (resolve, reject) {
    const chunks = [];
    req.on("data", function (c) { chunks.push(c); });
    req.on("end", function () { resolve(Buffer.concat(chunks)); });
    req.on("error", reject);
  });
}

async function runHandler(handler, method, url, headers, body) {
  const h = new Headers();
  Object.keys(headers).forEach(function (k) { if (k !== "host" && k !== "content-length") h.set(k, headers[k]); });
  const request = new Request("http://127.0.0.1:" + port + url, { method: method, headers: h, body: body && body.length ? body : undefined });
  return handler({ request: request, env: env() });
}

function deliver(body) {
  setTimeout(async function () {
    const payload = mode.deeper === "error" ? { jobId: body.jobId, error: "bot gave up" } : { jobId: body.jobId, answer: DEEPER };
    await runHandler(callback, "POST", "/api/tutor/callback", {
      "content-type": "application/json",
      authorization: "Bearer " + CALLBACK_SECRET
    }, Buffer.from(JSON.stringify(payload)));
  }, mode.deeperDelayMs);
}

const server = http.createServer(async function (req, res) {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  try {
    if (url.pathname === "/__mock/webhook") {
      const body = JSON.parse((await readBody(req)).toString());
      webhookBodies.push(body);
      if (req.headers.authorization !== "Bearer " + KEY) { res.writeHead(401); res.end(); return; }
      res.writeHead(200, { "content-type": "application/json" });
      res.end("{}");
      deliver(body);
      return;
    }
    if (url.pathname === "/api/news") { res.writeHead(200, { "content-type": "application/json" }); res.end('{"items":[]}'); return; }
    const handler = handlers[req.method + " " + url.pathname];
    if (handler) {
      const body = req.method === "GET" ? undefined : await readBody(req);
      const response = await runHandler(handler, req.method, url.pathname + url.search, req.headers, body);
      const out = {};
      response.headers.forEach(function (v, k) { out[k] = v; });
      res.writeHead(response.status, out);
      if (!response.body) { res.end(); return; }
      const reader = response.body.getReader();
      for (;;) {
        const step = await reader.read();
        if (step.done) break;
        res.write(Buffer.from(step.value));
      }
      res.end();
      return;
    }
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, "") || "index.html";
    const full = path.resolve(root, rel);
    if (!full.startsWith(root) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "content-type": types[path.extname(full)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(full).pipe(res);
  } catch (e) {
    res.writeHead(500); res.end(String(e && e.message));
  }
});
await new Promise(function (r) { server.listen(0, "127.0.0.1", r); });
port = server.address().port;
const base = "http://127.0.0.1:" + port + "/";

const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"]
});
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
await context.addCookies([{ name: "neta_session", value: await mintSession("cristian", SECRET, Math.floor(Date.now() / 1000)), url: base }]);
const page = await context.newPage();
const consoleErrors = [];
page.on("console", function (m) { if (m.type() === "error") consoleErrors.push(m.text()); });
page.on("pageerror", function (e) { consoleErrors.push(String(e)); });
const outDir = process.env.ARTIFACTS || "/tmp/e2e-instant";
fs.mkdirSync(outDir, { recursive: true });

async function openTutor() {
  await page.goto(base + "#/tutor");
  await page.locator("textarea[aria-label='Study question']").waitFor({ timeout: 15000 });
}

async function askIt(text) {
  await page.locator("textarea[aria-label='Study question']").fill(text);
  await page.locator('[data-tutor="ask"]').click();
}

/* 1. Instant first, deeper below it. */
await openTutor();
const t0 = Date.now();
await askIt("What test voltage for IR on a 480 V feeder?");
await page.locator(".tutor-msg.is-instant").waitFor({ timeout: 5000 });
const firstText = Date.now() - t0;
if (firstText > 2000) fail("first instant text took " + firstText + " ms");
else ok("first instant text after " + firstText + " ms");
const midStream = await page.locator(".tutor-msg.is-instant .tutor-md").evaluate(function (el) {
  return { noMath: el.classList.contains("no-math"), text: el.textContent };
});
if (!midStream.noMath) fail("streaming body is not marked no-math");
await page.waitForFunction(function () {
  var el = document.querySelector(".tutor-msg.is-instant .tutor-md");
  return el && !el.classList.contains("no-math") && el.textContent.indexOf("deeper answer will follow") >= 0;
}, null, { timeout: 8000 });
const afterInstant = await page.evaluate(function () {
  var inst = document.querySelector(".tutor-msg.is-instant");
  return {
    label: (inst.querySelector(".tutor-label") || {}).textContent,
    katex: inst.querySelectorAll(".katex").length,
    display: inst.querySelectorAll(".katex-display").length,
    rawDollar: inst.querySelector(".tutor-md").textContent.indexOf("$$") >= 0,
    wait: (inst.querySelector(".tutor-deeper-wait") || {}).textContent || "",
    deeper: document.querySelectorAll(".tutor-msg.is-deeper").length,
    askDisabled: document.querySelector('[data-tutor="ask"]').disabled,
    busy: document.querySelector('[data-tutor="status"]').getAttribute("aria-busy")
  };
});
if (afterInstant.label !== "Quick answer") fail("instant label " + afterInstant.label);
if (afterInstant.katex < 2 || afterInstant.display < 1 || afterInstant.rawDollar) fail("math not rendered after stream " + JSON.stringify(afterInstant));
else ok("math rendered after stream (" + afterInstant.katex + " katex nodes)");
if (afterInstant.wait.indexOf("deeper answer from field ref coming") < 0) fail("pending line missing: " + afterInstant.wait);
else ok("pending line: " + afterInstant.wait.trim());
if (afterInstant.deeper !== 0) fail("deeper answer arrived before the instant one finished");
if (afterInstant.askDisabled || afterInstant.busy === "true") fail("composer still busy after the instant answer");
else ok("composer free after the instant answer");
await page.screenshot({ path: path.join(outDir, "instant-pending.png") });

await page.locator(".tutor-msg.is-deeper").waitFor({ timeout: 10000 });
const final = await page.evaluate(function () {
  var rows = Array.prototype.map.call(document.querySelectorAll(".tutor-thread .tutor-msg"), function (el) {
    return el.className.replace(/\s+/g, " ");
  });
  var deeper = document.querySelector(".tutor-msg.is-deeper");
  return {
    rows: rows,
    label: (deeper.querySelector(".tutor-label") || {}).textContent,
    body: deeper.textContent,
    wait: document.querySelectorAll(".tutor-deeper-wait").length,
    katex: document.querySelectorAll(".tutor-msg.is-instant .katex").length
  };
});
const order = final.rows.map(function (c) { return c.indexOf("is-user") >= 0 ? "user" : c.indexOf("is-instant") >= 0 ? "instant" : c.indexOf("is-deeper") >= 0 ? "deeper" : "bot"; });
if (order.join(",") !== "user,instant,deeper") fail("thread order " + order.join(","));
else ok("thread order user, instant, deeper");
if (final.label !== "Deeper answer · field ref") fail("deeper label " + final.label);
if (final.body.indexOf("Use the ATS table") < 0) fail("deeper body missing");
if (final.wait !== 0) fail("pending line still shown after the deeper answer");
if (final.katex < 2) fail("math lost after repaint");
await page.screenshot({ path: path.join(outDir, "instant-deeper.png") });

if (aiCalls.length !== 1 || aiCalls[0].model !== "@cf/meta/llama-3.3-70b-instruct-fp8-fast") fail("AI calls " + JSON.stringify(aiCalls.map(function (c) { return c.model; })));
if (webhookBodies.length !== 1 || webhookBodies[0].type !== "neta_tutor_question") fail("webhook not fired once in parallel");
else ok("bot webhook fired in parallel, unchanged type " + webhookBodies[0].type);

/* 2. Off-page history is plain text, and a bot error drops the pending line quietly. */
mode.deeper = "error";
mode.deeperDelayMs = 1500;
await askIt("And for a 4160 V cable?");
await page.waitForFunction(function () { return document.querySelectorAll(".tutor-msg.is-instant").length === 2; }, null, { timeout: 8000 });
const hist = webhookBodies[1] && webhookBodies[1].history || [];
const rawTex = hist.some(function (t) { return /\\\(|\$\$/.test(t.content); });
if (!hist.length || rawTex) fail("webhook history not plain text: " + JSON.stringify(hist).slice(0, 300));
else ok("webhook history goes out as plain text");
const instHist = aiCalls[1] && aiCalls[1].input.messages.filter(function (m) { return m.role !== "system"; }) || [];
if (instHist.some(function (m) { return /\\\(/.test(m.content); })) fail("instant history not plain text");
await page.waitForFunction(function () {
  var all = document.querySelectorAll(".tutor-msg.is-instant");
  var last = all[all.length - 1];
  return last && !last.querySelector(".no-math") && !last.querySelector(".tutor-deeper-wait");
}, null, { timeout: 12000 });
await page.waitForTimeout(2500);
const errState = await page.evaluate(function () {
  return {
    instants: document.querySelectorAll(".tutor-msg.is-instant").length,
    deepers: document.querySelectorAll(".tutor-msg.is-deeper").length,
    wait: document.querySelectorAll(".tutor-deeper-wait").length,
    status: document.querySelector('[data-tutor="status"]').textContent,
    retry: !document.querySelector('[data-tutor="retry"]').hidden
  };
});
if (errState.instants !== 2 || errState.deepers !== 1 || errState.wait !== 0 || errState.retry || errState.status) {
  fail("bot error state " + JSON.stringify(errState));
} else ok("bot error: pending line dropped quietly, instant answer kept");

/* 3. Reload keeps the thread with no stuck pending line. */
await page.reload();
await page.locator(".tutor-msg.is-deeper").waitFor({ timeout: 10000 });
const reloaded = await page.evaluate(function () {
  return { instants: document.querySelectorAll(".tutor-msg.is-instant").length, wait: document.querySelectorAll(".tutor-deeper-wait").length };
});
if (reloaded.instants !== 2 || reloaded.wait !== 0) fail("after reload " + JSON.stringify(reloaded));
else ok("reload keeps both answers, no stuck pending line");

/* 4. No AI binding: only the bot answer, exactly as before, and no console noise. */
mode.ai = false;
mode.deeper = "answer";
mode.deeperDelayMs = 800;
await page.locator('button', { hasText: "New chat" }).first().click().catch(function () {});
await page.reload();
await page.locator("textarea[aria-label='Study question']").waitFor();
const beforeCount = await page.locator(".tutor-msg.is-bot").count();
await askIt("What is a polarization index?");
await page.waitForFunction(function (n) { return document.querySelectorAll(".tutor-msg.is-bot").length > n; }, beforeCount, { timeout: 10000 });
const offState = await page.evaluate(function () {
  var bots = document.querySelectorAll(".tutor-msg.is-bot");
  var last = bots[bots.length - 1];
  return {
    cls: last.className,
    text: last.textContent,
    status: document.querySelector('[data-tutor="status"]').textContent
  };
});
if (/is-instant|is-deeper/.test(offState.cls) || offState.text.indexOf("Use the ATS table") < 0 || offState.status !== "Answer ready.") {
  fail("not-connected fallback " + JSON.stringify(offState));
} else ok("no AI binding: bot answer only, status " + offState.status);
await page.screenshot({ path: path.join(outDir, "instant-off.png") });

/* 4b. A reasoning-only model: the page never shows the reasoning and falls back to the bot answer. */
mode.ai = true;
mode.aiShape = "reasoning-only";
mode.deeperDelayMs = 800;
{
  const botsBefore = await page.locator(".tutor-msg.is-bot").count();
  await askIt("What is dielectric absorption ratio?");
  await page.waitForFunction(function (n) { return document.querySelectorAll(".tutor-msg.is-bot").length > n; }, botsBefore, { timeout: 10000 });
  await page.waitForTimeout(600);
  const thinkState = await page.evaluate(function () {
    var bots = document.querySelectorAll(".tutor-msg.is-bot");
    var last = bots[bots.length - 1];
    return { cls: last.className, text: last.textContent, page: document.body.textContent.indexOf("HIDDEN THINKING") >= 0, status: document.querySelector('[data-tutor="status"]').textContent };
  });
  if (thinkState.page) fail("reasoning text reached the page");
  else if (/is-instant/.test(thinkState.cls) || thinkState.text.indexOf("Use the ATS table") < 0 || thinkState.status !== "Answer ready.") fail("reasoning-only fallback " + JSON.stringify(thinkState));
  else ok("reasoning-only stream: nothing shown, bot answer appears, status " + thinkState.status);
}
mode.aiShape = "answer";

/* 5. Review my misses with the instant answer on: the composer stays busy until the bot's review lands. */
mode.ai = true;
mode.deeper = "answer";
mode.deeperDelayMs = 2000;
await page.reload();
await page.locator('[data-tutor="review-misses"]').waitFor();
await page.locator('[data-tutor="review-misses"]').click();
await page.locator(".tutor-msg.is-instant").last().waitFor({ timeout: 8000 });
await page.waitForFunction(function () {
  var all = document.querySelectorAll(".tutor-msg.is-instant");
  var last = all[all.length - 1];
  return last && last.querySelector(".tutor-deeper-wait") && !last.querySelector(".no-math");
}, null, { timeout: 8000 });
const reviewBusy = await page.locator('[data-tutor="ask"]').isDisabled();
if (!reviewBusy) fail("review ask freed the composer before the deeper answer");
else ok("review ask keeps the composer busy until the deeper answer");
await page.waitForFunction(function () {
  var rows = document.querySelectorAll(".tutor-thread .tutor-msg");
  var last = rows[rows.length - 1];
  return last && last.classList.contains("is-deeper");
}, null, { timeout: 10000 });
const reviewDone = await page.evaluate(function () {
  return {
    disabled: document.querySelector('[data-tutor="ask"]').disabled,
    wait: document.querySelectorAll(".tutor-deeper-wait").length
  };
});
if (reviewDone.disabled || reviewDone.wait) fail("review finish " + JSON.stringify(reviewDone));
else ok("review deeper answer landed and freed the composer");
const asksBefore = webhookBodies.length;
await page.locator('[data-tutor="review-misses"]').click();
await page.waitForTimeout(800);
if (webhookBodies.length !== asksBefore) fail("second Review my misses asked again instead of focusing the held review");
else ok("second Review my misses reuses the held review");

if (consoleErrors.length) fail("console errors: " + consoleErrors.join(" | "));
else ok("no console errors");

await browser.close();
server.close();
console.log(failures.length ? failures.length + " failure(s)" : "instant smoke OK");
process.exit(failures.length ? 1 : 0);

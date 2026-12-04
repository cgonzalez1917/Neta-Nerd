/* Headless checks for quiz-aware tutoring and cross-device progress sync.
   Pins and webhook keys exist only in this process. */

import { randomBytes } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { onRequestPost as login } from "../functions/api/auth/login.js";
import { onRequestGet as me } from "../functions/api/auth/me.js";
import { onRequestPost as logout } from "../functions/api/auth/logout.js";
import { pbkdf2HashPin } from "../functions/api/auth/_lib.js";
import { onRequestPost as ask } from "../functions/api/tutor/ask.js";
import { onRequestPost as callback } from "../functions/api/tutor/callback.js";
import { onRequestGet as status } from "../functions/api/tutor/status.js";
import { onRequestGet as drafts } from "../functions/api/tutor/drafts.js";
import { onRequestGet as progressGet, onRequestPost as progressPost } from "../functions/api/progress/index.js";

const require = createRequire("/tmp/pw/package.json");
const { chromium } = require("playwright-core");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = process.env.ARTIFACTS || "/opt/cursor/artifacts";
fs.mkdirSync(outDir, { recursive: true });

const CALLBACK_SECRET = "e2e-progress-callback";
const ANGELO_KEY = "e2e-progress-angelo";
const CRISTIAN_KEY = "e2e-progress-cristian";

function loadBank() {
  const index = JSON.parse(fs.readFileSync(path.join(root, "questions/index.json"), "utf8"));
  const questions = [];
  index.topics.forEach(function (topic) {
    const rows = JSON.parse(fs.readFileSync(path.join(root, "questions", topic.file), "utf8"));
    rows.forEach(function (row) { questions.push(row); });
  });
  return questions;
}

function questionOnScreen(stem, choiceTexts) {
  const matches = bank.filter(function (row) {
    return String(row.question || "").trim() === String(stem || "").trim();
  });
  const shown = choiceTexts.map(function (text) { return String(text || "").trim(); }).filter(Boolean).sort();
  const exact = matches.find(function (row) {
    const texts = (row.choices || []).map(function (choice) { return String(choice).trim(); }).sort();
    if (texts.length !== shown.length) return false;
    for (let i = 0; i < texts.length; i++) if (texts[i] !== shown[i]) return false;
    return true;
  });
  return exact || (matches.length === 1 ? matches[0] : null);
}

const bank = loadBank();
const failures = [];
function fail(message) {
  failures.push(message);
  console.error("FAIL " + message);
}

function randomPin() {
  return String(100000 + (randomBytes(3).readUIntBE(0, 3) % 900000));
}

const pins = { angelo: randomPin(), cristian: randomPin() };

function memoryKv() {
  const rows = new Map();
  return {
    async get(key, type) {
      const row = rows.get(key);
      if (!row) return null;
      if (type === "json") return JSON.parse(JSON.stringify(row.value));
      return JSON.stringify(row.value);
    },
    async put(key, value) {
      rows.set(key, { value: JSON.parse(value) });
    }
  };
}

const kv = memoryKv();
let lastWebhook = null;
let port = 0;

function tutorAnswer(body) {
  const progress = body && body.progress ? body.progress : {};
  const misses = Array.isArray(progress.recentMisses) ? progress.recentMisses : [];
  const quizzes = Array.isArray(progress.recentQuizzes) ? progress.recentQuizzes : [];
  const weak = Array.isArray(progress.weakTopics) ? progress.weakTopics : [];
  const topic = (weak[0] && weak[0].topic) || (misses[0] && misses[0].topic) || "this topic";
  const id = misses[0] ? misses[0].questionId : "none";
  return [
    "## Patterns in your misses",
    "",
    "You missed **" + misses.length + "** logged question" + (misses.length === 1 ? "" : "s") + ", including `" + id + "`.",
    "",
    "Weakest topic: " + topic + ".",
    "",
    "Recent quizzes: " + quizzes.length + ".",
    "",
    "Verify the limit in *your* own book."
  ].join("\n");
}

const baseEnv = {
  PIN_HASH_ANGELO: await pbkdf2HashPin(pins.angelo),
  PIN_HASH_CRISTIAN: await pbkdf2HashPin(pins.cristian),
  SESSION_SECRET: randomBytes(32).toString("hex"),
  TUTOR_JOBS: kv,
  TUTOR_CALLBACK_SECRET: CALLBACK_SECRET
};

function tutorEnv() {
  const env = Object.assign({}, baseEnv);
  if (!port) return env;
  const hook = "http://127.0.0.1:" + port + "/__mock/webhook";
  env.TUTOR_WEBHOOK_URL_ANGELO = hook;
  env.TUTOR_WEBHOOK_KEY_ANGELO = ANGELO_KEY;
  env.TUTOR_WEBHOOK_URL_CRISTIAN = hook;
  env.TUTOR_WEBHOOK_KEY_CRISTIAN = CRISTIAN_KEY;
  return env;
}

const handlers = {
  "POST /api/auth/login": login,
  "GET /api/auth/me": me,
  "POST /api/auth/logout": logout,
  "POST /api/tutor/ask": ask,
  "POST /api/tutor/callback": callback,
  "GET /api/tutor/status": status,
  "GET /api/tutor/drafts": drafts,
  "GET /api/progress": progressGet,
  "POST /api/progress": progressPost
};

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8"
};

function readBody(req) {
  return new Promise(function (resolve, reject) {
    const chunks = [];
    req.on("data", function (chunk) { chunks.push(chunk); });
    req.on("end", function () { resolve(Buffer.concat(chunks)); });
    req.on("error", reject);
  });
}

function fileFor(urlPath) {
  let decoded = "/";
  try { decoded = decodeURIComponent(urlPath.split("?")[0]); }
  catch (e) { return null; }
  const rel = decoded.replace(/^\/+/, "");
  const full = path.resolve(root, rel || "index.html");
  if (full !== root && !full.startsWith(root + path.sep)) return null;
  return full;
}

function sendFile(res, full) {
  let stat;
  try { stat = fs.statSync(full); }
  catch (e) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  if (stat.isDirectory()) return sendFile(res, path.join(full, "index.html"));
  const ext = path.extname(full).toLowerCase();
  res.writeHead(200, { "content-type": types[ext] || "application/octet-stream", "cache-control": "no-store" });
  fs.createReadStream(full).pipe(res);
}

function postCallback(callbackUrl, jobId, body) {
  const answer = tutorAnswer(body);
  const payload = { jobId: jobId, answer: answer, citations: [] };
  if (body && body.type === "neta_tutor_miss_draft") {
    const misses = Array.isArray(body.misses) ? body.misses : [];
    payload.summary = answer;
    payload.studyNext = "Study the table behind the miss.";
    payload.quickDrill = "Name the correct value.";
    payload.breakdown = misses.map(function (miss) {
      return {
        qid: miss.qid,
        title: (miss.qid || "Miss") + " — " + (miss.picked || "picked"),
        where: "The table for " + (miss.topic || "this topic") + ".",
        why: "The correct answer is **" + (miss.correct || "the book") + "**.",
        wrongFrom: "The picked answer was *" + (miss.picked || "the other row") + "*.",
        memoryHook: "Read the row, then the column.",
        eli5: "Plain words for " + (miss.qid || "this miss") + "."
      };
    });
  }
  fetch(callbackUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + CALLBACK_SECRET
    },
    body: JSON.stringify(payload)
  }).catch(function (err) { console.error("callback " + err.message); });
}

const server = http.createServer(async function (req, res) {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  try {
    if (url.pathname === "/__mock/last" && req.method === "GET") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(lastWebhook || {}));
      return;
    }
    if (url.pathname === "/__mock/webhook" && req.method === "POST") {
      const raw = await readBody(req);
      const body = JSON.parse(raw.toString() || "{}");
      lastWebhook = { headers: req.headers, body: body };
      const expected = body.user === "cristian" ? CRISTIAN_KEY : ANGELO_KEY;
      if (req.headers.authorization !== "Bearer " + expected || req.headers["x-automation-key"] !== expected) {
        res.writeHead(401, { "content-type": "text/plain" });
        res.end("bad key");
        return;
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end('{"ok":true}');
      postCallback(body.callbackUrl, body.jobId, body);
      return;
    }
    if (url.pathname === "/api/news" && req.method === "GET") {
      const saved = fs.readFileSync(path.join(root, "data/news.json"));
      res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      res.end(saved);
      return;
    }
    const handler = handlers[req.method + " " + url.pathname];
    if (handler) {
      const body = req.method === "GET" || req.method === "HEAD" ? undefined : await readBody(req);
      const headers = new Headers();
      Object.keys(req.headers).forEach(function (name) {
        if (name === "host" || name === "content-length") return;
        const value = req.headers[name];
        if (Array.isArray(value)) value.forEach(function (item) { headers.append(name, item); });
        else if (value != null) headers.set(name, value);
      });
      const host = req.headers.host || ("127.0.0.1:" + port);
      const request = new Request("http://" + host + url.pathname + url.search, {
        method: req.method,
        headers: headers,
        body: body && body.length ? body : undefined
      });
      const response = await handler({ request: request, env: tutorEnv() });
      const bytes = Buffer.from(await response.arrayBuffer());
      const out = {};
      response.headers.forEach(function (value, name) {
        if (name === "set-cookie") return;
        out[name] = value;
      });
      const cookies = typeof response.headers.getSetCookie === "function" ? response.headers.getSetCookie() : [];
      if (cookies.length) out["set-cookie"] = cookies.length === 1 ? cookies[0] : cookies;
      res.writeHead(response.status, out);
      res.end(bytes);
      return;
    }
    const full = fileFor(url.pathname);
    if (!full) {
      res.writeHead(400);
      res.end("Bad path");
      return;
    }
    sendFile(res, full);
  } catch (err) {
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end("Harness error");
    console.error(err);
  }
});

await new Promise(function (resolve) { server.listen(0, "127.0.0.1", resolve); });
port = server.address().port;
const base = "http://localhost:" + port + "/";
console.log("progress harness " + base);

const viewports = [
  { name: "1280x720", width: 1280, height: 720 },
  { name: "2560x1440", width: 2560, height: 1440 },
  { name: "390x844", width: 390, height: 844 }
];

async function layout(page, label) {
  const info = await page.evaluate(function () {
    const doc = document.documentElement;
    const footer = document.querySelector(".site-footer");
    const header = document.querySelector(".site-header");
    const overflowX = doc.scrollWidth - doc.clientWidth;
    const fr = footer.getBoundingClientRect();
    const footerDocBottom = fr.bottom + window.scrollY;
    const short = doc.scrollHeight <= doc.clientHeight + 2;
    const footerOk = short
      ? Math.abs(fr.bottom - window.innerHeight) <= 2
      : Math.abs(footerDocBottom - doc.scrollHeight) <= 2;
    const scrollers = [];
    document.querySelectorAll("body *").forEach(function (el) {
      if (el.closest(".auth-layer")) return;
      const style = getComputedStyle(el);
      const y = style.overflowY === "auto" || style.overflowY === "scroll";
      if (y && el.scrollHeight > el.clientHeight + 4) {
        scrollers.push((el.className && String(el.className)) || el.tagName);
      }
    });
    return {
      overflowX: overflowX,
      footerOk: footerOk,
      headerSticky: header ? getComputedStyle(header).position === "sticky" : false,
      scrollers: scrollers.filter(function (name) {
        return name.indexOf("td-") !== 0 && name.indexOf("tutor-thread") === -1;
      })
    };
  });
  if (info.overflowX > 1) fail(label + " horizontal overflow " + info.overflowX);
  if (!info.footerOk) fail(label + " footer is not pinned on a short page or not at the document end");
  if (!info.headerSticky) fail(label + " header is not sticky");
  if (info.scrollers.length) fail(label + " inner scrollers: " + info.scrollers.join(", "));
  return info;
}

async function shot(page, name) {
  const file = path.join(outDir, name + ".png");
  await page.screenshot({ path: file, fullPage: false });
  console.log("shot " + file);
}

async function gotoHash(page, hash, needle) {
  await page.evaluate(function (next) { location.hash = next; }, hash);
  if (!needle) return;
  await page.waitForFunction(function (text) {
    return (document.body.textContent || "").indexOf(text) >= 0;
  }, needle, { timeout: 15000 });
}

async function signIn(page, user, keypad) {
  await page.locator('[data-auth="sign-in"]').click();
  await page.locator(".auth-sheet").waitFor();
  await page.locator('.who-card[data-user="' + user + '"]').click();
  const pin = pins[user];
  if (keypad) {
    for (const digit of pin) await page.locator('.pin-pad button[data-pad="' + digit + '"]').click();
    await page.locator('.auth-sheet button[type="submit"]').click();
  } else {
    for (const digit of pin) await page.keyboard.press(digit);
    await page.locator(".pin-capture").focus();
    await page.keyboard.press("Enter");
  }
  await page.locator('[data-auth="badge"]').waitFor({ timeout: 10000 });
}

function watch(page, errors) {
  const progressHits = [];
  page.on("pageerror", function (err) { errors.push(String(err)); });
  page.on("console", function (msg) {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (text.indexOf("Failed to load resource") === 0 && (text.indexOf("401") >= 0 || text.indexOf("503") >= 0)) return;
    errors.push(text);
  });
  page.on("request", function (req) {
    if (req.url().indexOf("/api/progress") >= 0) progressHits.push(req.method() + " " + req.url());
  });
  return progressHits;
}

async function showSignedOutResults(page) {
  await page.evaluate(function () {
    sessionStorage.setItem("netanerd-result-v1", JSON.stringify({
      mode: "practice",
      reason: "complete",
      rows: [{ id: "ir-001", choice: 0, correct: false, answered: true }],
      correct: 0,
      total: 1,
      seconds: 12,
      at: Date.now()
    }));
    location.hash = "#/results";
  });
  await page.locator("h1", { hasText: "Score" }).waitFor();
}

async function assertNoReviewButton(page, label) {
  const count = await page.locator('[data-tutor="review-quiz"], [data-tutor="review-misses"]').count();
  if (count) fail(label + " review control count " + count);
  const text = await page.locator("body").innerText();
  if (text.indexOf("Review with Tutor") >= 0) fail(label + " shows Review with Tutor");
  if (text.indexOf("Review my misses") >= 0) fail(label + " shows Review my misses");
}

function assertWebhookProgress(body, missedId, label) {
  const progress = body && body.progress;
  if (!progress) {
    fail(label + " webhook missing progress");
    return;
  }
  const misses = progress.recentMisses || [];
  const quizzes = progress.recentQuizzes || [];
  const weak = progress.weakTopics || [];
  if (!Array.isArray(misses) || !Array.isArray(quizzes) || !Array.isArray(weak)) {
    fail(label + " progress arrays");
    return;
  }
  const hit = misses.find(function (row) { return row.questionId === missedId; });
  if (!hit) {
    fail(label + " recentMisses missing " + missedId);
  } else {
    ["question", "userAnswer", "correctAnswer", "topic", "table", "mode"].forEach(function (key) {
      if (hit[key] == null || hit[key] === "") fail(label + " miss." + key + " empty");
    });
    if (typeof hit.timestamp !== "number") fail(label + " miss.timestamp");
  }
  if (!quizzes.length) fail(label + " recentQuizzes empty");
  else if (quizzes[0].mode !== "practice" || typeof quizzes[0].score !== "number" || typeof quizzes[0].total !== "number" || !quizzes[0].date) {
    fail(label + " recentQuizzes " + JSON.stringify(quizzes[0]));
  }
  if (!weak.length || typeof weak[0].accuracy !== "number" || typeof weak[0].total !== "number") {
    fail(label + " weakTopics " + JSON.stringify(weak[0] || null));
  }
}

async function finishShortQuiz(page) {
  await gotoHash(page, "#/drills", "Start practice");
  await page.getByRole("button", { name: "10", exact: true }).click();
  await page.getByRole("button", { name: "Start practice" }).click();
  let missed = null;
  for (let n = 0; n < 10; n++) {
    await page.locator(".stem").waitFor();
    const stem = (await page.locator(".stem").innerText()).trim();
    const choiceTexts = await page.locator(".choice").evaluateAll(function (nodes) {
      return nodes.map(function (node) {
        const span = node.querySelector("span:last-child");
        return span ? span.textContent.trim() : "";
      });
    });
    const question = questionOnScreen(stem, choiceTexts);
    if (!question) throw new Error("stem not in bank");
    const answer = String(question.choices[question.answer]).trim();
    const wrong = choiceTexts.findIndex(function (text) { return text !== answer; });
    const right = choiceTexts.findIndex(function (text) { return text === answer; });
    if (wrong < 0 || right < 0) throw new Error("choices for " + question.id);
    if (n === 0) missed = question;
    await page.locator(".choice").nth(n === 0 ? wrong : right).click();
    await page.getByRole("button", { name: "Check answer" }).click();
    await page.locator(".feedback").waitFor();
    if (n === 9) await page.getByRole("button", { name: "See results" }).click();
    else await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await page.locator("h1", { hasText: "Score" }).waitFor();
  return missed;
}

async function waitForBots(page, count) {
  await page.waitForFunction(function (n) {
    var nodes = document.querySelectorAll(".tutor-msg.is-bot");
    if (nodes.length < n) return false;
    return (nodes[n - 1].textContent || "").indexOf("Patterns in your misses") >= 0;
  }, count, { timeout: 15000 });
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/local/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"]
});

let missedId = "";
let scoreText = "";

try {
  const signedOut = await fetch(base + "api/progress");
  if (signedOut.status !== 401) fail("preflight GET " + signedOut.status);
  const signedOutPost = await fetch(base + "api/progress", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ missed: [] })
  });
  if (signedOutPost.status !== 401) fail("preflight POST " + signedOutPost.status);

  for (const spec of viewports) {
    console.log("viewport " + spec.name);
    const context = await browser.newContext({ viewport: { width: spec.width, height: spec.height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    const progressHits = watch(page, errors);
    const tag = spec.name;
    await page.goto(base + "#/", { waitUntil: "domcontentloaded" });
    await page.locator("h1", { hasText: "Field desk" }).waitFor();
    await showSignedOutResults(page);
    await assertNoReviewButton(page, tag + " signed-out results");
    if (progressHits.length) fail(tag + " signed-out progress calls " + progressHits.join(", "));
    await layout(page, tag + " signed-out results");

    await signIn(page, "angelo", spec.width <= 640);
    if (spec.width === 1280) {
      const missed = await finishShortQuiz(page);
      missedId = missed.id;
      scoreText = (await page.locator(".score-num").innerText()).trim();
      const review = page.locator('[data-tutor="review-quiz"]');
      if ((await review.count()) !== 1) fail("results review button count");
      const touch = await review.evaluate(function (el) { return getComputedStyle(el).touchAction; });
      if (touch !== "manipulation") fail("review button touch-action " + touch);
      await review.scrollIntoViewIfNeeded();
      await layout(page, tag + " results");
      await shot(page, "results-review-btn-1280x720");
      if (!progressHits.some(function (hit) { return hit.indexOf("POST") === 0; })) fail("quiz did not POST /api/progress");
      let draftHook = null;
      for (let i = 0; i < 20; i++) {
        const hook = await fetch(base + "__mock/last").then(function (res) { return res.json(); });
        if (hook.body && hook.body.type === "neta_tutor_miss_draft") { draftHook = hook; break; }
        await page.waitForTimeout(250);
      }
      if (!draftHook) fail("quiz did not prefire a miss draft");
      else {
        const misses = draftHook.body.misses || [];
        if (!misses.some(function (row) { return row.qid === missedId; })) fail("draft misses missing " + missedId);
        const progress = draftHook.body.progress || {};
        const hit = (progress.recentMisses || []).find(function (row) { return row.questionId === missedId; });
        if (!hit) fail("draft progress missing " + missedId);
        if ((progress.recentQuizzes || []).length) assertWebhookProgress(draftHook.body, missedId, "prefire");
      }
      const draftJob = draftHook && draftHook.body && draftHook.body.jobId;
      await review.click();
      await page.waitForFunction(function () { return location.hash.indexOf("#/tutor") === 0; });
      await waitForBots(page, 1);
      await page.locator(".tutor-miss").first().waitFor({ timeout: 15000 });
      const afterReview = await fetch(base + "__mock/last").then(function (res) { return res.json(); });
      if (!afterReview.body || afterReview.body.type !== "neta_tutor_miss_draft" || afterReview.body.jobId !== draftJob) {
        fail("review sent a new tutor job " + JSON.stringify(afterReview.body && afterReview.body.type));
      }
      if ((await page.locator('[data-tutor="review-misses"]').count()) !== 1) fail("review my misses missing");
      const missTouch = await page.locator('[data-tutor="review-misses"]').evaluate(function (el) {
        return getComputedStyle(el).touchAction;
      });
      if (missTouch !== "manipulation") fail("review misses touch-action " + missTouch);
      await page.evaluate(function () {
        var head = document.querySelector(".tutor-head");
        var header = document.querySelector(".site-header");
        var top = header ? header.getBoundingClientRect().height : 0;
        var y = head.getBoundingClientRect().top + window.scrollY - top - 8;
        window.scrollTo(0, Math.max(0, y));
      });
      await layout(page, tag + " tutor review");
      await shot(page, "tutor-review-misses-1280x720");
      const beforeSecond = progressHits.length;
      await page.locator('[data-tutor="review-misses"]').click();
      await page.locator(".tutor-msg.is-user", { hasText: "Review my newest missed questions" }).waitFor({ timeout: 10000 });
      await waitForBots(page, 2);
      const second = await fetch(base + "__mock/last").then(function (res) { return res.json(); });
      if (!second.body || second.body.jobId !== draftJob) fail("review my misses fired a new job");
      if (second.body.question && second.body.question.indexOf("Review my newest missed questions") >= 0) {
        fail("review my misses repeated a drafted question");
      }
      void beforeSecond;
    } else {
      await gotoHash(page, "#/tutor", "Part 2");
      const fontSize = await page.locator("textarea").evaluate(function (el) { return parseFloat(getComputedStyle(el).fontSize); });
      if (!(fontSize >= 16)) fail(tag + " composer font-size " + fontSize);
      await page.locator('[data-tutor="review-misses"]').click();
      await waitForBots(page, 1);
      const hook = await fetch(base + "__mock/last").then(function (res) { return res.json(); });
      assertWebhookProgress(hook.body, missedId, tag + " review");
      if (spec.width === 2560) {
        await page.locator(".site-footer").scrollIntoViewIfNeeded();
        await layout(page, tag + " tutor footer");
        await shot(page, "tutor-review-misses-2560x1440");
      } else {
        await page.evaluate(function () {
          var head = document.querySelector(".tutor-head");
          var header = document.querySelector(".site-header");
          var top = header ? header.getBoundingClientRect().height : 0;
          var y = head.getBoundingClientRect().top + window.scrollY - top - 8;
          window.scrollTo(0, Math.max(0, y));
        });
        const touch = await page.locator('[data-tutor="review-misses"]').evaluate(function (el) {
          return getComputedStyle(el).touchAction;
        });
        if (touch !== "manipulation") fail(tag + " review misses touch-action " + touch);
        await layout(page, tag + " tutor");
        await shot(page, "tutor-review-misses-390x844");
      }
    }
    if (errors.length) fail(tag + " console/page errors: " + errors.join(" | "));
    await context.close();
  }

  const fresh = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const restored = await fresh.newPage();
  restored.setDefaultTimeout(15000);
  const restoreErrors = [];
  watch(restored, restoreErrors);
  await restored.goto(base + "#/", { waitUntil: "domcontentloaded" });
  await restored.evaluate(function () { localStorage.clear(); sessionStorage.clear(); });
  await restored.reload({ waitUntil: "domcontentloaded" });
  await restored.locator("h1", { hasText: "Field desk" }).waitFor();
  const beforeSignIn = await restored.evaluate(function () { return localStorage.getItem("neta_progress_v1:angelo"); });
  if (beforeSignIn) fail("fresh context already had angelo progress");
  await signIn(restored, "angelo", false);
  await gotoHash(restored, "#/progress", missedId);
  await restored.locator("text=Recent quizzes").waitFor();
  if (!(await restored.locator("text=" + scoreText).count())) fail("restored quizzes missing " + scoreText);
  const stored = await restored.evaluate(function () { return localStorage.getItem("neta_progress_v1:angelo"); });
  if (!stored || stored.indexOf(missedId) < 0) fail("restored local log missing " + missedId);
  await layout(restored, "restored progress");
  await shot(restored, "progress-synced-1280x720");
  if (restoreErrors.length) fail("restore console/page errors: " + restoreErrors.join(" | "));
  await fresh.close();
} finally {
  await browser.close();
  await new Promise(function (resolve) { server.close(resolve); });
}

if (!missedId) fail("quiz never recorded a miss");
if (failures.length) {
  console.error(failures.length + " failure(s)");
  process.exit(1);
}
console.log("e2e progress ok");

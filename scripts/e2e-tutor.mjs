/* Headless checks for the signed-in tutor, the webhook round trip, and signed-out stealth.
   Uses system Chrome through playwright-core. Pins and webhook keys exist only in this process. */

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

function loadBank() {
  const index = JSON.parse(fs.readFileSync(path.join(root, "questions/index.json"), "utf8"));
  const questions = [];
  index.topics.forEach(function (topic) {
    const rows = JSON.parse(fs.readFileSync(path.join(root, "questions", topic.file), "utf8"));
    rows.forEach(function (row) { questions.push(row); });
  });
  return questions;
}

const bank = loadBank();

function mathSig(text) {
  const tex = [];
  const words = String(text || "").replace(/\\\(([\s\S]*?)\\\)|\$\$([\s\S]+?)\$\$/g, function (_, a, b) {
    tex.push(String(a != null ? a : b).replace(/\s+/g, ""));
    return " ";
  }).replace(/\s+/g, " ").trim();
  return words + "\n" + tex.join("|");
}

/* KaTeX replaces \\( \\) on screen and keeps the source in an annotation.
   Compare the words outside the math plus that source, so a rendered choice
   still matches the bank. */
function shownSig(el) {
  if (!el) return "";
  function fromText(text) {
    var tex = [];
    var words = String(text || "").replace(/\\\(([\s\S]*?)\\\)|\$\$([\s\S]+?)\$\$/g, function (_, a, b) {
      tex.push(String(a != null ? a : b).replace(/\s+/g, ""));
      return " ";
    }).replace(/\s+/g, " ").trim();
    return words + "\n" + tex.join("|");
  }
  if (!el.querySelector || !el.querySelector(".katex")) return fromText(el.textContent || "");
  var clone = el.cloneNode(true);
  var tex = [];
  Array.prototype.forEach.call(clone.querySelectorAll(".katex"), function (node) {
    var ann = node.querySelector("annotation");
    tex.push(String(ann ? ann.textContent : "").replace(/\s+/g, ""));
    node.replaceWith(clone.ownerDocument.createTextNode(" "));
  });
  var words = String(clone.textContent || "").replace(/\s+/g, " ").trim();
  return words + "\n" + tex.join("|");
}

function questionOnScreen(stem, choiceTexts) {
  const matches = bank.filter(function (row) {
    return mathSig(row.question) === String(stem || "");
  });
  const shown = choiceTexts.map(function (text) { return String(text || ""); }).filter(Boolean).sort();
  const exact = matches.find(function (row) {
    const texts = (row.choices || []).map(mathSig).sort();
    if (texts.length !== shown.length) return false;
    for (let i = 0; i < texts.length; i++) if (texts[i] !== shown[i]) return false;
    return true;
  });
  return exact || (matches.length === 1 ? matches[0] : null);
}
const outDir = process.env.ARTIFACTS || "/opt/cursor/artifacts";
fs.mkdirSync(outDir, { recursive: true });

const CALLBACK_SECRET = "e2e-callback-secret";
const ANGELO_KEY = "e2e-angelo-key";
const CRISTIAN_KEY = "e2e-cristian-key";
const QUESTION = "How should I set up an insulation-resistance test on a feeder?";
const ANSWER = [
  "## Check the feeder",
  "",
  "Discharge stored energy before the leads go on.",
  "",
  "- Open the visible disconnect",
  "- Record the test voltage",
  "",
  "**Verify** the limit in *your* own book.",
  "",
  "`meter`",
  "",
  "See [the public guide](https://example.com/ir-guide) and [bad](javascript:alert(1)).",
  "",
  "<script>alert(1)</script>",
  "<img src=x onerror=alert(1)>"
].join("\n");

const viewports = [
  { name: "2560x1440", width: 2560, height: 1440 },
  { name: "1280x720", width: 1280, height: 720 },
  { name: "390x844", width: 390, height: 844 }
];

const failures = [];
function fail(message) {
  failures.push(message);
  console.error("FAIL " + message);
}

function randomPin() {
  return String(100000 + (randomBytes(3).readUIntBE(0, 3) % 900000));
}

const angeloPin = randomPin();
const cristianPin = randomPin();
const pins = { angelo: angeloPin, cristian: cristianPin };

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
const library = {
  async get(key) {
    if (key !== "index/chunks.json") return null;
    const body = {
      v: 1,
      chunks: [{
        id: "field-notes-0001",
        book: "Field notes",
        edition: "study",
        section: "Insulation resistance",
        page: 4,
        text: "Set up an insulation-resistance test on a feeder by isolating the cable, discharging stored energy, and reading the test voltage in the instrument manual."
      }]
    };
    return { async json() { return body; }, async text() { return JSON.stringify(body); } };
  }
};

let tutorOn = true;
let lastWebhook = null;
let holdCallbacks = false;
const heldCallbacks = [];
const webhookLog = [];
let port = 0;

const baseEnv = {
  PIN_HASH_ANGELO: await pbkdf2HashPin(angeloPin),
  PIN_HASH_CRISTIAN: await pbkdf2HashPin(cristianPin),
  SESSION_SECRET: randomBytes(32).toString("hex"),
  TUTOR_JOBS: kv,
  TUTOR_CALLBACK_SECRET: CALLBACK_SECRET,
  NETA_LIBRARY: library
};

function tutorEnv() {
  const env = Object.assign({}, baseEnv);
  if (!tutorOn || !port) return env;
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

function deliverCallback(callbackUrl, jobId, body) {
  const excerpts = body && body.excerpts;
  const citations = (Array.isArray(excerpts) ? excerpts : []).map(function (row) {
    return { book: row.book, edition: row.edition, section: row.section, page: row.page };
  });
  const payload = { jobId: jobId, answer: ANSWER, citations: citations };
  if (body && body.type === "neta_tutor_miss_draft") {
    const misses = Array.isArray(body.misses) ? body.misses : [];
    payload.summary = "Two patterns in these misses.";
    payload.studyNext = "Open the table those misses came from.";
    payload.quickDrill = "Name the value the book uses.";
    payload.breakdown = misses.map(function (miss) {
      return {
        qid: miss.qid,
        title: (miss.qid || "Miss") + " — you said " + (miss.picked || "that") + ", answer " + (miss.correct || "the book"),
        where: "The section named in the question.",
        why: "The correct value is **" + (miss.correct || "the book value") + "**.",
        wrongFrom: "The picked answer was *" + (miss.picked || "the other row") + "*.",
        memoryHook: "\"Read the row, then the column.\"",
        eli5: "Think of it like a fence that has to be the height the book names."
      };
    });
    if (!payload.breakdown.length) {
      payload.breakdown = [{ qid: "ir-001", title: "Missed question", where: "The table", why: "The book row.", wrongFrom: "The other row.", memoryHook: "Read the row.", eli5: "Plain words." }];
    }
  }
  fetch(callbackUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "authorization": "Bearer " + CALLBACK_SECRET
    },
    body: JSON.stringify(payload)
  }).catch(function (err) { console.error("callback " + err.message); });
}

function postCallback(callbackUrl, jobId, body) {
  if (holdCallbacks) {
    heldCallbacks.push({ callbackUrl: callbackUrl, jobId: jobId, body: body });
    return;
  }
  deliverCallback(callbackUrl, jobId, body);
}

function flushHeldCallbacks() {
  const batch = heldCallbacks.splice(0, heldCallbacks.length);
  batch.forEach(function (row) { deliverCallback(row.callbackUrl, row.jobId, row.body); });
}

const server = http.createServer(async function (req, res) {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  try {
    if (url.pathname === "/__test/config" && req.method === "POST") {
      const body = JSON.parse((await readBody(req)).toString() || "{}");
      if (Object.prototype.hasOwnProperty.call(body, "tutor")) tutorOn = !!body.tutor;
      if (body.dropHeld) heldCallbacks.splice(0, heldCallbacks.length);
      if (Object.prototype.hasOwnProperty.call(body, "holdCallbacks")) holdCallbacks = !!body.holdCallbacks;
      if (body.flushCallbacks) flushHeldCallbacks();
      if (body.releaseOne) {
        const row = heldCallbacks.shift();
        if (row) deliverCallback(row.callbackUrl, row.jobId, row.body);
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ tutor: tutorOn, holdCallbacks: holdCallbacks, held: heldCallbacks.length }));
      return;
    }
    if (url.pathname === "/__mock/last" && req.method === "GET") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(lastWebhook || {}));
      return;
    }
    if (url.pathname === "/__mock/webhook" && req.method === "POST") {
      const raw = await readBody(req);
      const body = JSON.parse(raw.toString() || "{}");
      lastWebhook = { headers: req.headers, body: body };
      webhookLog.push({
        type: typeof body.type === "string" ? body.type : "",
        jobId: typeof body.jobId === "string" ? body.jobId : ""
      });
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
console.log("tutor harness " + base);

function cookiePair(res) {
  const list = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  const raw = list[0] || res.headers.get("set-cookie") || "";
  return raw.split(";")[0];
}

async function apiLogin(user) {
  const res = await fetch(base + "api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ user: user, pin: pins[user] })
  });
  if (res.status !== 200) throw new Error("login " + user + " " + res.status);
  return cookiePair(res);
}

async function preflight() {
  const signedOutAsk = await fetch(base + "api/tutor/ask", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ question: QUESTION })
  });
  if (signedOutAsk.status !== 401) fail("preflight ask " + signedOutAsk.status);
  const signedOutStatus = await fetch(base + "api/tutor/status?jobId=11111111-1111-4111-8111-111111111111");
  if (signedOutStatus.status !== 401) fail("preflight status " + signedOutStatus.status);
  const noBearer = await fetch(base + "api/tutor/callback", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jobId: "11111111-1111-4111-8111-111111111111", answer: "x" })
  });
  if (noBearer.status !== 401) fail("preflight callback missing bearer " + noBearer.status);
  const badBearer = await fetch(base + "api/tutor/callback", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer not-the-secret" },
    body: JSON.stringify({ jobId: "11111111-1111-4111-8111-111111111111", answer: "x" })
  });
  if (badBearer.status !== 401) fail("preflight callback bad bearer " + badBearer.status);

  await fetch(base + "__test/config", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ tutor: false })
  });
  const angelo = await apiLogin("angelo");
  const unconfigured = await fetch(base + "api/tutor/ask", {
    method: "POST",
    headers: { "content-type": "application/json", cookie: angelo },
    body: JSON.stringify({ question: QUESTION })
  });
  const unconfiguredBody = await unconfigured.json();
  if (unconfigured.status !== 503 || unconfiguredBody.error !== "tutor_not_configured") {
    fail("preflight 503 " + unconfigured.status + " " + JSON.stringify(unconfiguredBody));
  }
  await fetch(base + "__test/config", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ tutor: true })
  });

  const asked = await fetch(base + "api/tutor/ask", {
    method: "POST",
    headers: { "content-type": "application/json", cookie: angelo },
    body: JSON.stringify({ question: QUESTION, history: [{ role: "user", content: "earlier" }] })
  });
  const askedBody = await asked.json();
  if (asked.status !== 200 || !askedBody.jobId) fail("preflight ask happy " + asked.status + " " + JSON.stringify(askedBody));
  let done = null;
  for (let i = 0; i < 30; i++) {
    const polled = await fetch(base + "api/tutor/status?jobId=" + askedBody.jobId, { headers: { cookie: angelo } });
    done = await polled.json();
    if (done.status === "done") break;
    await new Promise(function (resolve) { setTimeout(resolve, 100); });
  }
  if (!done || done.status !== "done") fail("preflight job did not finish " + JSON.stringify(done));
  if (!lastWebhook || lastWebhook.headers.authorization !== "Bearer " + ANGELO_KEY) fail("preflight webhook key");
  if (!lastWebhook || lastWebhook.headers["x-automation-key"] !== ANGELO_KEY) fail("preflight automation key");
  if (!lastWebhook.body.excerpts || lastWebhook.body.excerpts[0].book !== "Field notes") fail("preflight excerpts");
  const cristian = await apiLogin("cristian");
  const cross = await fetch(base + "api/tutor/status?jobId=" + askedBody.jobId, { headers: { cookie: cristian } });
  const crossBody = await cross.json();
  if (cross.status !== 403 || crossBody.error !== "forbidden" || JSON.stringify(crossBody).includes("Check the feeder")) {
    fail("preflight cross-user " + cross.status + " " + JSON.stringify(crossBody));
  }
  console.log("preflight ok");
}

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

async function assertNoHints(page, label) {
  const text = await page.evaluate(function () {
    var parts = [];
    [".site-header", "#app", ".site-footer", ".auth-sheet"].forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;
      var style = getComputedStyle(el);
      if (el.hidden || style.display === "none" || style.visibility === "hidden") return;
      parts.push(el.innerText || "");
    });
    return parts.join("\n").toLowerCase();
  });
  ["members-only", "job number", "tutor", "progress", "sign in to open", "field tech"].forEach(function (phrase) {
    if (text.indexOf(phrase) >= 0) fail(label + " mentions " + phrase);
  });
}

async function assertPrivateRedirect(page, hash) {
  await page.evaluate(function (next) { location.hash = next; }, hash);
  await page.waitForFunction(function () {
    var now = location.hash || "#/";
    return (now === "#/" || now === "#") && (document.body.textContent || "").indexOf("Field desk") >= 0;
  });
  const landed = await page.evaluate(function () { return location.hash || "#/"; });
  if (landed !== "#/" && landed !== "#") fail(hash + " stayed on " + landed);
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

async function signOut(page) {
  await page.locator('[data-auth="sign-out"]').click();
  await page.locator('[data-auth="sign-in"]').waitFor();
}

async function askAndRead(page, user) {
  await gotoHash(page, "#/tutor", "Part 2");
  if (await page.locator("text=Check the book").count()) fail(user + " disclaimer card still present");
  const box = page.locator("textarea[aria-label='Study question']");
  const fontSize = await box.evaluate(function (el) { return parseFloat(getComputedStyle(el).fontSize); });
  if (!(fontSize >= 16)) fail(user + " composer font-size " + fontSize);
  const touch = await page.locator('[data-tutor="ask"]').evaluate(function (el) { return getComputedStyle(el).touchAction; });
  if (touch !== "manipulation") fail(user + " ask touch-action " + touch);
  await box.fill(QUESTION);
  await page.locator('[data-tutor="ask"]').click();
  const pendingText = user === "angelo" ? "Asking Field Tech..." : "Thinking...";
  await page.locator('[data-tutor="status"]').waitFor();
  const sawPending = await page.waitForFunction(function (text) {
    var el = document.querySelector('[data-tutor="status"]');
    if (!el) return false;
    return el.textContent.indexOf(text) >= 0 || el.textContent.indexOf("Answer ready") >= 0;
  }, pendingText, { timeout: 8000 }).then(function () { return true; }).catch(function () { return false; });
  if (!sawPending) fail(user + " status never showed " + pendingText);
  const pendingState = await page.locator('[data-tutor="status"]').evaluate(function (el) {
    return { text: el.textContent || "", busy: el.getAttribute("aria-busy") };
  });
  if (pendingState.text.indexOf(pendingText) >= 0 && pendingState.busy !== "true") {
    fail(user + " pending status was not busy");
  }
  await page.locator(".tutor-cite", { hasText: "Field notes · study · Insulation resistance · p. 4" }).waitFor({ timeout: 15000 });
  const xss = await page.locator(".tutor-msg.is-bot .tutor-md").evaluate(function (el) {
    return {
      scripts: el.querySelectorAll("script").length,
      imgs: el.querySelectorAll("img").length,
      text: el.textContent || "",
      links: Array.prototype.map.call(el.querySelectorAll("a"), function (a) { return a.getAttribute("href"); }),
      strong: el.querySelectorAll("strong").length,
      heading: el.querySelector("h2, h3, h4") ? el.querySelector("h2, h3, h4").textContent : ""
    };
  });
  if (xss.scripts || xss.imgs) fail(user + " rendered active html " + JSON.stringify(xss));
  if (xss.text.indexOf("<script>") < 0 || xss.text.indexOf("onerror") < 0) fail(user + " escaped payload not visible");
  if (xss.strong < 1 || xss.heading.indexOf("Check the feeder") < 0) fail(user + " markdown missing " + JSON.stringify(xss));
  if (xss.links.join(" ") !== "https://example.com/ir-guide") fail(user + " links " + xss.links.join(" "));
  const stored = await page.evaluate(function (name) {
    return localStorage.getItem("neta_tutor_chat_v1:" + name);
  }, user);
  if (!stored || stored.indexOf("Check the feeder") < 0 || stored.indexOf(QUESTION) < 0) fail(user + " chat was not stored");
}

async function readQuestionBlock(panel) {
  return panel.evaluate(function (el) {
    function shownSig(node) {
      if (!node) return "";
      function fromText(text) {
        var tex = [];
        var words = String(text || "").replace(/\\\(([\s\S]*?)\\\)|\$\$([\s\S]+?)\$\$/g, function (_, a, b) {
          tex.push(String(a != null ? a : b).replace(/\s+/g, ""));
          return " ";
        }).replace(/\s+/g, " ").trim();
        return words + "\n" + tex.join("|");
      }
      if (!node.querySelector || !node.querySelector(".katex")) return fromText(node.textContent || "");
      var clone = node.cloneNode(true);
      var tex = [];
      Array.prototype.forEach.call(clone.querySelectorAll(".katex"), function (katex) {
        var ann = katex.querySelector("annotation");
        tex.push(String(ann ? ann.textContent : "").replace(/\s+/g, ""));
        katex.replaceWith(clone.ownerDocument.createTextNode(" "));
      });
      return String(clone.textContent || "").replace(/\s+/g, " ").trim() + "\n" + tex.join("|");
    }
    var block = el.querySelector(".tutor-q");
    var tabs = el.querySelector("[role=tablist]");
    if (!block) return { missing: true, text: el.textContent || "" };
    var wrong = block.querySelector(".tutor-q-mark.is-wrong");
    var right = block.querySelector(".tutor-q-mark.is-right");
    return {
      missing: false,
      stem: shownSig(block.querySelector(".tutor-q-stem")),
      beforeTabs: !!(tabs && (block.compareDocumentPosition(tabs) & Node.DOCUMENT_POSITION_FOLLOWING)),
      scripts: block.querySelectorAll("script, img").length,
      html: block.innerHTML,
      colors: {
        wrong: wrong ? getComputedStyle(wrong).color : "",
        right: right ? getComputedStyle(right).color : ""
      },
      choices: Array.prototype.map.call(block.querySelectorAll(".tutor-q-choice"), function (li) {
        return {
          text: shownSig(li.querySelector(".tutor-q-text")),
          yours: li.classList.contains("is-yours"),
          correct: li.classList.contains("is-correct"),
          wrongMark: (li.querySelector(".is-wrong") || {}).textContent || "",
          rightMark: (li.querySelector(".is-right") || {}).textContent || ""
        };
      })
    };
  });
}

async function assertOpenedQuestions(page, root, questions, label) {
  for (const q of questions) {
    const toggle = page.locator(root + " .tutor-miss-toggle").filter({ hasText: q.id }).first();
    if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
    const panelId = await toggle.getAttribute("aria-controls");
    const info = await readQuestionBlock(page.locator("#" + panelId));
    if (info.missing) fail(label + " " + q.id + " has no question block");
    else {
      if (info.stem !== mathSig(q.question)) fail(label + " " + q.id + " stem " + JSON.stringify(info.stem));
      if (!info.beforeTabs) fail(label + " " + q.id + " question is not above the tabs");
      if (info.scripts) fail(label + " " + q.id + " injected html");
      if (info.html.indexOf("BOT-STEM-SHOULD-NOT-BE-REQUIRED") >= 0) fail(label + " " + q.id + " used bot stem");
      if (info.choices.length !== q.choices.length) fail(label + " " + q.id + " choice count " + info.choices.length);
      q.choices.forEach(function (text, i) {
        if (!info.choices[i] || info.choices[i].text !== mathSig(text)) fail(label + " " + q.id + " choice " + i + " " + JSON.stringify(info.choices[i]));
      });
      const yours = info.choices.filter(function (row) { return row.yours; });
      const right = info.choices.filter(function (row) { return row.correct; });
      if (yours.length !== 1 || yours[0].text !== mathSig(q.choices[q.picked])) fail(label + " " + q.id + " picked " + JSON.stringify(yours));
      else if (yours[0].wrongMark.indexOf("✗") < 0 || yours[0].wrongMark.toUpperCase().indexOf("YOUR ANSWER") < 0) fail(label + " " + q.id + " wrong mark " + yours[0].wrongMark);
      if (right.length !== 1 || right[0].text !== mathSig(q.choices[q.answer])) fail(label + " " + q.id + " correct " + JSON.stringify(right));
      else if (right[0].rightMark.indexOf("✓") < 0 || right[0].rightMark.toUpperCase().indexOf("CORRECT") < 0) fail(label + " " + q.id + " right mark " + right[0].rightMark);
      if (!info.colors.wrong || info.colors.wrong === info.colors.right) fail(label + " " + q.id + " marks are not distinct " + JSON.stringify(info.colors));
    }
  }
}

async function leaveOneOpen(page, root, qid) {
  const toggles = page.locator(root + " .tutor-miss-toggle");
  const count = await toggles.count();
  for (let i = 0; i < count; i++) {
    const toggle = toggles.nth(i);
    const text = await toggle.innerText();
    const want = text.indexOf(qid) >= 0;
    const open = (await toggle.getAttribute("aria-expanded")) === "true";
    if (want !== open) await toggle.click();
  }
}

async function frameQuestion(page, root) {
  await page.locator(root + " .tutor-miss-panel:not([hidden]) .tutor-q").first().evaluate(function (el) {
    var thread = el.closest(".tutor-thread");
    if (thread) {
      var top = el.getBoundingClientRect().top - thread.getBoundingClientRect().top + thread.scrollTop;
      thread.scrollTop = Math.max(0, top - 8);
      thread.classList.remove("is-pinned");
      return;
    }
    var header = document.querySelector(".site-header");
    var bar = header ? header.getBoundingClientRect().height : 0;
    var y = el.getBoundingClientRect().top + window.scrollY - bar - 8;
    window.scrollTo(0, Math.max(0, y));
  });
}

async function reviewThreeMisses(page, tag) {
  const bank = JSON.parse(fs.readFileSync(path.join(root, "questions/insulation.json"), "utf8"));
  const questions = ["ir-001", "ir-002", "ir-003"].map(function (id) {
    const q = bank.find(function (row) { return row.id === id; });
    return {
      id: q.id,
      question: q.question,
      choices: q.choices,
      answer: q.answer,
      picked: (q.answer + 1) % q.choices.length
    };
  });
  await page.evaluate(function () { location.hash = "#/drills"; });
  await page.locator("text=Practice").first().waitFor();
  const drafted = await page.evaluate(async function (pack) {
    const session = crypto.randomUUID();
    const res = await fetch("/api/tutor/ask", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        type: "neta_tutor_miss_draft",
        session: session,
        misses: pack.map(function (q) {
          return {
            qid: q.id,
            stem: "BOT-STEM-SHOULD-NOT-BE-REQUIRED",
            picked: q.choices[q.picked],
            correct: q.choices[q.answer],
            topic: "Insulation Resistance"
          };
        })
      })
    });
    const body = await res.json();
    sessionStorage.setItem("netanerd-result-v1", JSON.stringify({
      mode: "practice",
      reason: "complete",
      tutorSession: session,
      rows: pack.map(function (q) {
        return { id: q.id, choice: q.picked, correct: false, answered: true };
      }),
      correct: 0,
      total: pack.length,
      seconds: 40,
      at: Date.now()
    }));
    return { status: res.status, jobId: body.jobId || "", error: body.error || "" };
  }, questions);
  if (drafted.status !== 200 || !drafted.jobId) fail(tag + " three-miss draft " + JSON.stringify(drafted));
  await page.evaluate(function () { location.hash = "#/results"; });
  await page.locator("h1", { hasText: "Score" }).waitFor();
  await page.locator("[data-tutor=drafts] .tutor-miss-toggle").nth(2).waitFor({ timeout: 15000 });
  const draftCount = await page.locator("[data-tutor=drafts] .tutor-miss-toggle").count();
  if (draftCount !== 3) fail(tag + " drafts toggles " + draftCount);
  await assertOpenedQuestions(page, "[data-tutor=drafts]", questions, tag + " results");
  await leaveOneOpen(page, "[data-tutor=drafts]", "ir-003");
  await frameQuestion(page, "[data-tutor=drafts]");
  await layout(page, tag + " review question results");
  await shot(page, "review-question-results-" + tag);

  await page.locator('[data-tutor="review-quiz"]').click();
  await page.waitForFunction(function () { return location.hash.indexOf("#/tutor") === 0; });
  await page.locator(".tutor-thread .tutor-miss-toggle").nth(2).waitFor({ timeout: 15000 });
  const tutorCount = await page.locator(".tutor-thread .tutor-miss-toggle").count();
  if (tutorCount !== 3) fail(tag + " tutor toggles " + tutorCount);
  await assertOpenedQuestions(page, ".tutor-thread", questions, tag + " tutor");
  await leaveOneOpen(page, ".tutor-thread", "ir-003");
  await frameQuestion(page, ".tutor-thread");
  await layout(page, tag + " review question");
  await shot(page, "review-question-" + tag);

  await page.evaluate(function () {
    localStorage.setItem("neta_tutor_chat_v1:angelo", JSON.stringify({
      v: 1,
      messages: [{
        role: "assistant",
        content: "No matching question.",
        summary: "Nothing matched this id.",
        breakdown: [{
          qid: "no-such-qid",
          title: "Unknown question",
          where: "Nowhere",
          why: "No row.",
          wrongFrom: "Guess",
          memoryHook: "Skip",
          eli5: "Plain."
        }],
        at: Date.now()
      }]
    }));
    location.hash = "#/drills";
  });
  await page.locator("text=Practice").first().waitFor();
  await page.evaluate(function () { location.hash = "#/tutor"; });
  await page.locator(".tutor-miss-toggle", { hasText: "Unknown question" }).click();
  const unknown = await page.locator(".tutor-miss-panel").evaluate(function (el) {
    return {
      blocks: el.querySelectorAll(".tutor-q").length,
      text: el.textContent || "",
      tabs: el.querySelectorAll("[role=tab]").length
    };
  });
  if (unknown.blocks !== 0) fail(tag + " unknown qid rendered a question");
  if (unknown.tabs < 1) fail(tag + " unknown qid hid the tabs");
  if (/not found|could not|lookup failed/i.test(unknown.text)) fail(tag + " unknown qid error " + unknown.text);
  await page.evaluate(function () { localStorage.removeItem("neta_tutor_chat_v1:angelo"); });
  await reviewLongAndPhoto(page, tag);
}

async function frameEl(page, locator) {
  await locator.evaluate(function (el) {
    var thread = el.closest(".tutor-thread");
    if (thread) {
      var top = el.getBoundingClientRect().top - thread.getBoundingClientRect().top + thread.scrollTop;
      thread.scrollTop = Math.max(0, top - 12);
      thread.classList.remove("is-pinned");
      return;
    }
    var header = document.querySelector(".site-header");
    var bar = header ? header.getBoundingClientRect().height : 0;
    var y = el.getBoundingClientRect().top + window.scrollY - bar - 8;
    window.scrollTo(0, Math.max(0, y));
  });
}

async function reviewLongAndPhoto(page, tag) {
  const relays = JSON.parse(fs.readFileSync(path.join(root, "questions/relays.json"), "utf8"));
  const arresters = JSON.parse(fs.readFileSync(path.join(root, "questions/arresters.json"), "utf8"));
  const relay = relays.find(function (row) { return row.id === "relay-161"; });
  const photo = arresters.find(function (row) { return row.id === "arr-015"; });
  const pack = [
    { id: relay.id, picked: 0 },
    { id: photo.id, picked: 1 }
  ];
  await page.evaluate(function (rows) {
    sessionStorage.setItem("netanerd-result-v1", JSON.stringify({
      mode: "practice",
      reason: "complete",
      tutorSession: "",
      rows: rows.map(function (row) {
        return { id: row.id, choice: row.picked, correct: false, answered: true };
      }),
      correct: 0,
      total: rows.length,
      seconds: 30,
      at: Date.now()
    }));
    localStorage.setItem("neta_tutor_chat_v1:angelo", JSON.stringify({
      v: 1,
      messages: [{
        role: "assistant",
        content: "Review these two misses.",
        summary: "A long stem and a photo.",
        breakdown: rows.map(function (row) {
          return {
            qid: row.id,
            title: row.id,
            where: "The book.",
            why: "Because.",
            wrongFrom: "The other row.",
            memoryHook: "Read the row.",
            eli5: "Plain words."
          };
        }),
        at: Date.now()
      }]
    }));
    location.hash = "#/drills";
  }, pack);
  await page.locator("text=Practice").first().waitFor();
  await page.evaluate(function () { location.hash = "#/tutor"; });
  await page.locator(".tutor-miss-toggle", { hasText: "relay-161" }).waitFor();
  await leaveOneOpen(page, ".tutor-thread", "relay-161");
  const relayPanelId = await page.locator(".tutor-miss-toggle", { hasText: "relay-161" }).getAttribute("aria-controls");
  const relayPanel = page.locator("#" + relayPanelId);
  const layout = await relayPanel.evaluate(function (panel) {
    function problem(li) {
      var mark = li.querySelector(".tutor-q-mark");
      var text = li.querySelector(".tutor-q-text");
      if (!mark || !text) return "missing";
      if (text.querySelector(".tutor-q-mark")) return "mark inside text";
      var m = mark.getBoundingClientRect();
      var range = document.createRange();
      range.selectNodeContents(text);
      var lines = Array.prototype.slice.call(range.getClientRects());
      if (m.height < 1 || !lines.length) return "empty";
      var textTop = lines[0].top;
      lines.forEach(function (line) { if (line.top < textTop) textTop = line.top; });
      if (m.bottom > textTop + 1) return "label is not above the text";
      var before = false;
      var after = false;
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i];
        if (line.bottom <= m.top + 1) before = true;
        if (line.top >= m.bottom - 1) after = true;
        if (line.top < m.bottom - 1 && line.bottom > m.top + 1) return "label overlaps a text line";
      }
      if (before && after) return "label sits between text lines";
      return "";
    }
    var marked = panel.querySelectorAll(".tutor-q-choice.is-yours, .tutor-q-choice.is-correct");
    var problems = [];
    Array.prototype.forEach.call(marked, function (li) {
      var why = problem(li);
      if (why) problems.push(((li.querySelector(".tutor-q-text") || {}).textContent || "") + " — " + why);
    });
    function shownSig(el) {
      if (!el) return "";
      function fromText(text) {
        var tex = [];
        var words = String(text || "").replace(/\\\(([\s\S]*?)\\\)|\$\$([\s\S]+?)\$\$/g, function (_, a, b) {
          tex.push(String(a != null ? a : b).replace(/\s+/g, ""));
          return " ";
        }).replace(/\s+/g, " ").trim();
        return words + "\n" + tex.join("|");
      }
      if (!el.querySelector(".katex")) return fromText(el.textContent || "");
      var clone = el.cloneNode(true);
      var tex = [];
      Array.prototype.forEach.call(clone.querySelectorAll(".katex"), function (node) {
        var ann = node.querySelector("annotation");
        tex.push(String(ann ? ann.textContent : "").replace(/\s+/g, ""));
        node.replaceWith(clone.ownerDocument.createTextNode(" "));
      });
      return String(clone.textContent || "").replace(/\s+/g, " ").trim() + "\n" + tex.join("|");
    }
    var stemEl = panel.querySelector(".tutor-q-stem");
    return { count: marked.length, problems: problems, stem: shownSig(stemEl) };
  });
  if (layout.stem !== mathSig(relay.question)) fail(tag + " relay-161 stem " + JSON.stringify(layout.stem));
  if (layout.count !== 2) fail(tag + " relay-161 marks " + layout.count);
  if (layout.problems.length) fail(tag + " relay-161 layout " + layout.problems.join(" | "));
  const yoursText = await relayPanel.locator(".tutor-q-choice.is-yours .tutor-q-text").evaluate(shownSig);
  if (yoursText !== mathSig(relay.choices[0])) fail(tag + " relay-161 picked text split " + yoursText);
  if (tag === "390x844" || tag === "1280x720") {
    const lines = await relayPanel.locator(".tutor-q-choice.is-yours .tutor-q-text").evaluate(function (el) {
      var range = document.createRange();
      range.selectNodeContents(el);
      return range.getClientRects().length;
    });
    if (lines < 2 && tag === "390x844") fail(tag + " relay-161 choice did not wrap");
  }
  await frameEl(page, relayPanel.locator(".tutor-q-choice.is-yours"));
  await shot(page, "review-question-long-" + tag);

  await leaveOneOpen(page, ".tutor-thread", "arr-015");
  const photoPanelId = await page.locator(".tutor-miss-toggle", { hasText: "arr-015" }).getAttribute("aria-controls");
  const photoPanel = page.locator("#" + photoPanelId);
  const img = photoPanel.locator(".tutor-q-figure img");
  await img.waitFor();
  const loaded = await img.evaluate(function (el) {
    return new Promise(function (resolve) {
      function done() {
        resolve({
          width: el.naturalWidth,
          alt: el.alt,
          loading: el.getAttribute("loading"),
          src: el.getAttribute("src") || ""
        });
      }
      el.addEventListener("load", done);
      el.addEventListener("error", done);
      if (el.complete) done();
    });
  });
  if (!(loaded.width > 0)) fail(tag + " arr-015 image did not load " + JSON.stringify(loaded));
  if (loaded.alt !== photo.image_alt) fail(tag + " arr-015 alt " + loaded.alt);
  if (loaded.loading !== "lazy") fail(tag + " arr-015 loading " + loaded.loading);
  if (loaded.src.indexOf("eaton-ultrasil-arrester.webp") < 0) fail(tag + " arr-015 src " + loaded.src);
  const order = await photoPanel.evaluate(function (panel) {
    var figure = panel.querySelector(".tutor-q-figure");
    var stem = panel.querySelector(".tutor-q-stem");
    var tabs = panel.querySelector("[role=tablist]");
    if (!figure || !stem || !tabs) return false;
    return (figure.compareDocumentPosition(stem) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      (stem.compareDocumentPosition(tabs) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  if (!order) fail(tag + " arr-015 image is not above the stem and tabs");
  await frameEl(page, photoPanel.locator(".tutor-q-figure"));
  await shot(page, "review-question-photo-" + tag);
  await page.evaluate(function () { localStorage.removeItem("neta_tutor_chat_v1:angelo"); });
}

async function shotTutorLayouts(page, tag) {
  await page.evaluate(function () {
    var line = "Set up an insulation-resistance test by isolating the feeder and discharging stored energy before the leads go on. ";
    var messages = [];
    for (var i = 0; i < 16; i++) {
      messages.push({
        role: i % 2 ? "assistant" : "user",
        content: "Turn " + (i + 1) + ". " + line.repeat(5),
        at: Date.now() + i
      });
    }
    localStorage.setItem("neta_tutor_chat_v1:angelo", JSON.stringify({ v: 1, messages: messages }));
    location.hash = "#/drills";
  });
  await page.locator("text=Practice").first().waitFor();
  await page.evaluate(function () { location.hash = "#/tutor"; });
  await page.locator(".tutor-thread .tutor-msg").nth(12).waitFor();
  await page.evaluate(function () { window.scrollTo(0, 0); });
  const thread = await page.locator(".tutor-thread").evaluate(function (el) {
    var style = getComputedStyle(el);
    var first = el.querySelector(".tutor-msg");
    var footer = document.querySelector(".site-footer").getBoundingClientRect();
    var compose = document.querySelector(".tutor-compose").getBoundingClientRect();
    return {
      height: Math.round(el.getBoundingClientRect().height),
      scrolls: el.scrollHeight > el.clientHeight + 4,
      opacity: first ? parseFloat(getComputedStyle(first).opacity) : 1,
      mask: style.maskImage || style.webkitMaskImage || "",
      composeTop: compose.top,
      composeBottom: compose.bottom,
      footerTop: footer.top,
      innerHeight: window.innerHeight
    };
  });
  console.log(tag + " thread height " + thread.height + "px");
  if (!thread.scrolls) fail(tag + " thread does not scroll");
  if (!(thread.opacity < 0.95)) fail(tag + " older opacity " + thread.opacity);
  if (!thread.mask || thread.mask === "none") fail(tag + " thread fade missing");
  if (thread.composeTop < 0 || thread.composeBottom > thread.innerHeight + 2) {
    fail(tag + " composer not in the first screen " + JSON.stringify(thread));
  }
  if (thread.footerTop < thread.innerHeight - 2) fail(tag + " footer shares the first screen " + thread.footerTop);
  var threadMin = tag.indexOf("390x844") >= 0 ? 480 : 380;
  if (thread.height < threadMin) fail(tag + " thread height " + thread.height + " < " + threadMin);
  await layout(page, tag + " long thread");
  await shot(page, "tutor-thread-" + tag);

  await page.evaluate(function () {
    var messages = [{
      role: "assistant",
      content: "Markdown fallback.",
      summary: "**Pattern 1: Math setups (2 of 6).** The misses share two setups.",
      breakdown: [{
        qid: "ir-001",
        title: "PI cutoff — you said 100 MΩ, answer 5000 MΩ",
        where: "ANSI/NETA ATS insulation table.",
        why: "The limit is the higher value.",
        wrongFrom: "100 MΩ is a common cable rule of thumb.",
        memoryHook: "Read the row, then the column.",
        eli5: "Think of it like a fence. The book says how tall the fence has to be."
      }],
      studyNext: "1. Open the insulation table.",
      quickDrill: "What is the cutoff? *5000 MΩ*",
      citations: [{ book: "NFPA 70E", edition: "2024", section: "Table 130.4(E)(a)", page: "" }]
    }];
    localStorage.setItem("neta_tutor_chat_v1:angelo", JSON.stringify({ v: 1, messages: messages }));
    location.hash = "#/drills";
  });
  await page.locator("text=Practice").first().waitFor();
  await page.evaluate(function () { location.hash = "#/tutor"; });
  await page.locator(".tutor-miss-toggle").click();
  await page.locator(".tutor-tab", { hasText: "ELI5" }).click();
  await page.locator(".tutor-tabpanel", { hasText: "fence" }).waitFor();
  await page.locator(".tutor-thread").evaluate(function (el) {
    var summary = el.querySelector(".tutor-summary");
    el.scrollTop = summary ? Math.max(0, summary.offsetTop - 4) : 0;
    el.classList.remove("is-pinned");
  });
  const expanded = await page.locator(".tutor-miss-toggle").getAttribute("aria-expanded");
  const selected = await page.locator(".tutor-tab", { hasText: "ELI5" }).getAttribute("aria-selected");
  if (expanded !== "true") fail(tag + " miss row aria-expanded " + expanded);
  if (selected !== "true") fail(tag + " ELI5 tab not selected");
  await shot(page, "tutor-breakdown-" + tag);

  const drafted = await page.evaluate(async function () {
    const session = crypto.randomUUID();
    const res = await fetch("/api/tutor/ask", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        type: "neta_tutor_miss_draft",
        session: session,
        misses: [{
          qid: "ir-001",
          stem: "A feeder insulation-resistance test is set up how?",
          picked: "Leave it energized",
          correct: "Isolate and discharge",
          topic: "Insulation Resistance"
        }]
      })
    });
    const body = await res.json();
    sessionStorage.setItem("netanerd-result-v1", JSON.stringify({
      mode: "practice",
      reason: "complete",
      tutorSession: session,
      rows: [{ id: "ir-001", choice: 0, correct: false, answered: true }],
      correct: 0,
      total: 1,
      seconds: 20,
      at: Date.now()
    }));
    return { status: res.status, jobId: body.jobId || "", session: session };
  });
  if (drafted.status !== 200 || !drafted.jobId) fail(tag + " prefire " + JSON.stringify(drafted));
  await page.evaluate(function () { location.hash = "#/results"; });
  await page.locator("h1", { hasText: "Score" }).waitFor();
  await page.locator("[data-tutor=drafts] .tutor-miss-toggle").waitFor({ timeout: 15000 });
  await page.locator("[data-tutor=drafts]").scrollIntoViewIfNeeded();
  await shot(page, "tutor-results-drafts-" + tag);
  await page.evaluate(function () { localStorage.removeItem("neta_tutor_chat_v1:angelo"); });
  await reviewThreeMisses(page, tag);
}

async function finishThreeMissQuiz(page) {
  await page.evaluate(async function () {
    localStorage.removeItem("neta_tutor_chat_v1:angelo");
    sessionStorage.removeItem("neta_tutor_drafts_v1");
    async function wipe() {
      var now = Date.now();
      if (window.NetaAuth && typeof window.NetaAuth.clearMisses === "function") window.NetaAuth.clearMisses();
      await fetch("/api/progress", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ quizzes: [], missed: [], topicStats: {}, removed: {}, clearedAt: now })
      });
    }
    await wipe();
    await new Promise(function (resolve) { setTimeout(resolve, 400); });
    await wipe();
  });
  await gotoHash(page, "#/drills", "Start practice");
  await page.getByRole("button", { name: "10", exact: true }).click();
  await page.getByRole("button", { name: "Start practice" }).click();
  for (let n = 0; n < 10; n++) {
    await page.locator(".stem").waitFor();
    await page.waitForFunction(function () {
      var stem = document.querySelector(".stem");
      var choices = document.querySelectorAll(".choice");
      if (!stem || !choices.length) return false;
      var nodes = [stem].concat(Array.prototype.slice.call(choices));
      for (var i = 0; i < nodes.length; i++) {
        var text = nodes[i].textContent || "";
        if (text.indexOf("\\(") >= 0 && !nodes[i].querySelector(".katex")) return false;
      }
      return true;
    }, null, { timeout: 5000 });
    const shown = await page.evaluate(function () {
      function shownSig(el) {
        if (!el) return "";
        function fromText(text) {
          var tex = [];
          var words = String(text || "").replace(/\\\(([\s\S]*?)\\\)|\$\$([\s\S]+?)\$\$/g, function (_, a, b) {
            tex.push(String(a != null ? a : b).replace(/\s+/g, ""));
            return " ";
          }).replace(/\s+/g, " ").trim();
          return words + "\n" + tex.join("|");
        }
        if (!el.querySelector || !el.querySelector(".katex")) return fromText(el.textContent || "");
        var clone = el.cloneNode(true);
        var tex = [];
        Array.prototype.forEach.call(clone.querySelectorAll(".katex"), function (node) {
          var ann = node.querySelector("annotation");
          tex.push(String(ann ? ann.textContent : "").replace(/\s+/g, ""));
          node.replaceWith(clone.ownerDocument.createTextNode(" "));
        });
        return String(clone.textContent || "").replace(/\s+/g, " ").trim() + "\n" + tex.join("|");
      }
      return {
        stem: shownSig(document.querySelector(".stem")),
        choices: Array.prototype.map.call(document.querySelectorAll(".choice"), function (node) {
          var span = node.querySelector("span:last-child");
          return shownSig(span || node);
        })
      };
    });
    const question = questionOnScreen(shown.stem, shown.choices);
    if (!question) throw new Error("stem not in bank " + JSON.stringify(shown.stem).slice(0, 180));
    const answer = mathSig(question.choices[question.answer]);
    const wrong = shown.choices.findIndex(function (text) { return text !== answer; });
    const right = shown.choices.findIndex(function (text) { return text === answer; });
    if (wrong < 0 || right < 0) throw new Error("choices for " + question.id + " " + JSON.stringify(shown.choices));
    await page.locator(".choice").nth(n < 3 ? wrong : right).click();
    await page.getByRole("button", { name: "Check answer" }).click();
    await page.locator(".feedback").waitFor();
    if (n === 9) await page.getByRole("button", { name: "See results" }).click();
    else await page.getByRole("button", { name: "Next", exact: true }).click();
  }
  await page.locator("h1", { hasText: "Score" }).waitFor();
}

function attachJobCounter(page) {
  const counts = { asks: 0, drafts: 0, watching: false };
  page.on("request", function (req) {
    if (!counts.watching) return;
    const url = req.url();
    if (req.method() === "POST" && url.indexOf("/api/tutor/ask") >= 0) counts.asks += 1;
    if (req.method() === "GET" && url.indexOf("/api/tutor/drafts?") >= 0) counts.drafts += 1;
  });
  return counts;
}

async function storedCount(page) {
  return page.evaluate(function () {
    var raw = localStorage.getItem("neta_tutor_chat_v1:angelo");
    try {
      var parsed = JSON.parse(raw || "null");
      return parsed && parsed.messages ? parsed.messages.length : 0;
    } catch (e) { return 0; }
  });
}

async function assertStoredReview(page, label, expectedMessages) {
  const ready = await page.waitForFunction(function (expected) {
    var raw = localStorage.getItem("neta_tutor_chat_v1:angelo");
    var count = 0;
    try {
      var parsed = JSON.parse(raw || "null");
      count = parsed && parsed.messages ? parsed.messages.length : 0;
    } catch (e) { count = 0; }
    var thread = document.querySelector(".tutor-thread");
    var text = thread ? thread.innerText : "";
    return location.hash.indexOf("#/tutor") === 0
      && !document.querySelector(".tutor-empty")
      && text.indexOf("No questions in this chat yet") < 0
      && document.querySelector(".tutor-miss-toggle")
      && count === expected;
  }, expectedMessages, { timeout: 15000 }).then(function () { return true; }).catch(function () { return false; });
  if (!ready) fail(label + " showed the empty chat or the wrong message count");
  await page.waitForTimeout(400);
  const count = await storedCount(page);
  if (count !== expectedMessages) fail(label + " stored messages " + count + " expected " + expectedMessages);
  const empty = await page.locator(".tutor-empty").count();
  if (empty) fail(label + " showed the empty chat");
}

async function burstClicks(page, selector, gaps) {
  const steps = [0].concat(gaps);
  for (let i = 0; i < steps.length; i++) {
    if (steps[i]) await page.waitForTimeout(steps[i]);
    const hit = await page.evaluate(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return false;
      el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      return true;
    }, selector);
    if (!hit && i === 0) fail("missing " + selector);
  }
}

async function assertDblclickReview(page, tag) {
  const jobs = attachJobCounter(page);
  await finishThreeMissQuiz(page);
  await page.locator("[data-tutor=drafts] .tutor-miss-toggle").nth(2).waitFor({ timeout: 20000 });
  const review = page.locator('[data-tutor="review-quiz"]');
  if ((await review.count()) !== 1) fail(tag + " review button missing");
  if (await review.isDisabled()) fail(tag + " review button disabled before the click");
  await review.scrollIntoViewIfNeeded();
  await page.evaluate(function () {
    var btn = document.querySelector('[data-tutor="review-quiz"]');
    var header = document.querySelector(".site-header");
    var top = header ? header.getBoundingClientRect().height : 0;
    var y = btn.getBoundingClientRect().top + window.scrollY - top - 16;
    window.scrollTo(0, Math.max(0, y));
  });
  await layout(page, tag + " dblclick results");
  await shot(page, "dblclick-results-" + tag);

  const patterns = [
    { name: "0ms", gaps: [0] },
    { name: "50ms", gaps: [50] },
    { name: "100ms", gaps: [100] },
    { name: "250ms", gaps: [250] },
    { name: "triple", gaps: [0, 0] }
  ];
  jobs.watching = true;
  for (let p = 0; p < patterns.length; p++) {
    const pattern = patterns[p];
    await page.evaluate(function () { localStorage.removeItem("neta_tutor_chat_v1:angelo"); });
    await page.evaluate(function () { location.hash = "#/results"; });
    await page.locator("h1", { hasText: "Score" }).waitFor();
    await page.locator('[data-tutor="review-quiz"]').waitFor();
    jobs.asks = 0;
    const jobsBefore = webhookLog.length;
    await burstClicks(page, '[data-tutor="review-quiz"]', pattern.gaps);
    await assertStoredReview(page, tag + " review with tutor " + pattern.name, 2);
    if (jobs.asks !== 0) fail(tag + " review with tutor " + pattern.name + " sent " + jobs.asks + " asks");
    if (webhookLog.length !== jobsBefore) fail(tag + " review with tutor " + pattern.name + " created " + (webhookLog.length - jobsBefore) + " jobs");
    if (pattern.name === "0ms") {
      await page.locator(".tutor-thread").evaluate(function (el) {
        var summary = el.querySelector(".tutor-summary");
        el.scrollTop = summary ? Math.max(0, summary.offsetTop - 4) : 0;
      });
      await page.evaluate(function () { window.scrollTo(0, 0); });
      await layout(page, tag + " dblclick review");
      await shot(page, "dblclick-review-" + tag);
    }
  }

  await page.evaluate(function () { localStorage.removeItem("neta_tutor_chat_v1:angelo"); });
  await page.evaluate(function () { location.hash = "#/results"; });
  await page.locator('[data-tutor="review-quiz"]').waitFor();
  await page.locator('[data-tutor="review-quiz"]').click();
  await assertStoredReview(page, tag + " review with tutor single", 2);
  const snapshot = await page.evaluate(function () { return localStorage.getItem("neta_tutor_chat_v1:angelo"); });

  for (let p = 0; p < patterns.length; p++) {
    const pattern = patterns[p];
    await page.evaluate(function (raw) {
      localStorage.setItem("neta_tutor_chat_v1:angelo", raw);
      location.hash = "#/drills";
    }, snapshot);
    await page.locator("text=Practice").first().waitFor();
    await page.evaluate(function () { location.hash = "#/tutor"; });
    await page.locator(".tutor-msg").nth(1).waitFor();
    await page.locator('[data-tutor="review-misses"]').waitFor();
    jobs.asks = 0;
    const jobsBefore = webhookLog.length;
    await burstClicks(page, '[data-tutor="review-misses"]', pattern.gaps);
    await assertStoredReview(page, tag + " review my misses " + pattern.name, 4);
    if (jobs.asks !== 0) fail(tag + " review my misses " + pattern.name + " sent " + jobs.asks + " asks");
    if (webhookLog.length !== jobsBefore) fail(tag + " review my misses " + pattern.name + " created " + (webhookLog.length - jobsBefore) + " jobs");
    if (pattern.name === "50ms") {
      await page.locator(".tutor-thread").evaluate(function (el) { el.scrollTop = el.scrollHeight; });
      await page.evaluate(function () { window.scrollTo(0, 0); });
      await shot(page, "review-misses-dbl-" + tag);
    }
  }
  jobs.watching = false;
  await page.evaluate(function () { localStorage.removeItem("neta_tutor_chat_v1:angelo"); });
}

async function runViewport(browser, spec) {
  const context = await browser.newContext({ viewport: { width: spec.width, height: spec.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", function (err) { errors.push(String(err)); });
  page.on("console", function (msg) {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (text.indexOf("Failed to load resource") === 0 && (text.indexOf("401") >= 0 || text.indexOf("503") >= 0)) return;
    errors.push(text);
  });
  const tag = spec.name;
  await page.goto(base + "#/", { waitUntil: "domcontentloaded" });
  await page.locator("h1", { hasText: "Field desk" }).waitFor();
  await assertNoHints(page, tag + " signed out");
  await shot(page, "stealth-signed-out-" + tag);
  const nav = await page.locator(".site-nav a:visible").count();
  if (nav !== 5) fail(tag + " signed-out nav " + nav);
  await assertPrivateRedirect(page, "#/tutor");
  await layout(page, tag + " signed out");
  const api401 = await page.evaluate(async function () {
    const askRes = await fetch("/api/tutor/ask", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question: "insulation resistance" })
    });
    const statusRes = await fetch("/api/tutor/status?jobId=11111111-1111-4111-8111-111111111111");
    return { ask: askRes.status, status: statusRes.status };
  });
  if (api401.ask !== 401 || api401.status !== 401) fail(tag + " signed-out api " + JSON.stringify(api401));

  await signIn(page, "angelo", spec.width <= 640);
  await askAndRead(page, "angelo");
  await page.evaluate(function () { window.scrollTo(0, 0); });
  await layout(page, tag + " tutor");
  await shot(page, "tutor-chat-" + tag);
  await page.locator('[data-tutor="new"]').click();
  await page.locator(".tutor-empty").waitFor();
  const cleared = await page.evaluate(function () { return localStorage.getItem("neta_tutor_chat_v1:angelo"); });
  if (cleared) fail(tag + " new chat left storage");
  await shotTutorLayouts(page, tag);
  await assertDblclickReview(page, tag);
  await signOut(page);
  await assertNoHints(page, tag + " after sign-out");
  await assertPrivateRedirect(page, "#/tutor");

  if (spec.width === 1280) {
    await signIn(page, "cristian", false);
    await gotoHash(page, "#/tutor", "Part 2");
    if (await page.locator("text=" + QUESTION).count()) fail("cristian saw angelo question");
    await askAndRead(page, "cristian");
    const separate = await page.evaluate(function () {
      return {
        angelo: localStorage.getItem("neta_tutor_chat_v1:angelo"),
        cristian: localStorage.getItem("neta_tutor_chat_v1:cristian")
      };
    });
    if (separate.angelo) fail("angelo chat came back");
    if (!separate.cristian || separate.cristian.indexOf(QUESTION) < 0) fail("cristian chat missing");
    await signOut(page);
    await fetch(base + "__test/config", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tutor: false })
    });
    await signIn(page, "angelo", false);
    await gotoHash(page, "#/tutor", "Part 2");
    await page.locator("textarea[aria-label='Study question']").fill("Is tutor connected?");
    await page.locator('[data-tutor="ask"]').click();
    await page.locator('[data-tutor="status"]', { hasText: "Tutor isn't connected for this account yet." }).waitFor({ timeout: 10000 });
    const unconfigured = await page.locator('[data-tutor="status"]').evaluate(function (el) {
      return {
        pending: el.classList.contains("is-pending"),
        busy: el.getAttribute("aria-busy"),
        before: getComputedStyle(el, "::before").content
      };
    });
    if (unconfigured.pending || unconfigured.busy === "true") fail("unconfigured spinner " + JSON.stringify(unconfigured));
    if (unconfigured.before !== "none") fail("unconfigured marker " + unconfigured.before);
    if (await page.locator('[data-tutor="retry"]:visible').count()) fail("unconfigured showed retry");
    await page.locator('[data-tutor="status"]').scrollIntoViewIfNeeded();
    await layout(page, tag + " unconfigured");
    await shot(page, "tutor-unconfigured-1280x720");
    await fetch(base + "__test/config", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tutor: true })
    });
  }

  if (errors.length) fail(tag + " console/page errors: " + errors.join(" | "));
  await context.close();
}

async function threadGap(page) {
  return page.locator(".tutor-thread").evaluate(function (el) {
    return {
      top: el.scrollTop,
      gap: el.scrollHeight - el.scrollTop - el.clientHeight
    };
  });
}

async function settleThread(page) {
  let last = null;
  for (let i = 0; i < 25; i++) {
    const now = await threadGap(page);
    if (last && Math.abs(now.top - last.top) <= 0.5) return now;
    last = now;
    await page.waitForTimeout(40);
  }
  return last;
}

async function gestureUp(page, touch) {
  const thread = page.locator(".tutor-thread");
  if (touch) {
    const box = await thread.boundingBox();
    const client = await page.context().newCDPSession(page);
    const x = Math.round(box.x + box.width / 2);
    const y = Math.round(box.y + box.height * 0.72);
    const before = (await threadGap(page)).top;
    await client.send("Input.synthesizeScrollGesture", {
      x: x,
      y: y,
      yDistance: -1100,
      speed: 500,
      gestureSourceType: "touch"
    });
    let after = await settleThread(page);
    if (after.top >= before - 40) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: x, y: y, id: 0 }]
      });
      for (let step = 1; step <= 10; step++) {
        await client.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: x, y: y + step * 28, id: 0 }]
        });
        await page.waitForTimeout(16);
      }
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      after = await settleThread(page);
    }
    if (after.top >= before - 40) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: x, y: Math.round(box.y + 40), id: 0 }]
      });
      for (let step = 1; step <= 10; step++) {
        await client.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: x, y: Math.round(box.y + 40) - step * 28, id: 0 }]
        });
        await page.waitForTimeout(16);
      }
      await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }
    await client.detach();
    return;
  }
  await thread.hover();
  for (let i = 0; i < 10; i++) await page.mouse.wheel(0, -400);
}

async function scrollThreadUp(page, touch) {
  const before = await threadGap(page);
  await gestureUp(page, touch);
  let settled = await settleThread(page);
  if (settled.gap <= 80) {
    await gestureUp(page, touch);
    settled = await settleThread(page);
  }
  if (settled.top >= before.top - 40 || settled.gap <= 80) {
    fail((touch ? "touch" : "wheel") + " did not scroll the thread up, top " + before.top + " -> " + settled.top + " gap " + settled.gap);
  }
  return settled;
}

async function assertJumpPill(browser, spec) {
  const context = await browser.newContext({
    viewport: { width: spec.width, height: spec.height },
    deviceScaleFactor: 1,
    hasTouch: !!spec.touch,
    isMobile: !!spec.touch
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", function (err) { errors.push(String(err)); });
  try {
    await fetch(base + "__test/config", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tutor: true, holdCallbacks: false, flushCallbacks: true })
    });
    await new Promise(function (resolve) { setTimeout(resolve, 400); });
    await fetch(base + "__test/config", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tutor: true, holdCallbacks: true })
    });
    await page.goto(base + "#/", { waitUntil: "domcontentloaded" });
    await page.locator("h1", { hasText: "Field desk" }).waitFor();
    await signIn(page, "angelo", spec.width <= 640);
    const drafted = await page.evaluate(async function (specName) {
      const session = "s-math-128-" + specName;
      const res = await fetch("/api/tutor/ask", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          type: "neta_tutor_miss_draft",
          session: session,
          misses: [{
            qid: "math-128",
            stem: "A feeder insulation reading is compared with what?",
            picked: "100 MΩ",
            correct: "5000 MΩ",
            topic: "Meters and math"
          }]
        })
      });
      const body = await res.json();
      const line = "Set up an insulation-resistance test by isolating the feeder and discharging stored energy before the leads go on. ";
      const messages = [];
      for (let i = 0; i < 16; i++) {
        messages.push({
          role: i % 2 ? "assistant" : "user",
          content: "Turn " + (i + 1) + ". " + line.repeat(4),
          at: Date.now() + i
        });
      }
      localStorage.setItem("neta_tutor_chat_v1:angelo", JSON.stringify({ v: 1, messages: messages }));
      return { status: res.status, jobId: body.jobId || "", error: body.error || "", session: session };
    }, spec.name);
    if (drafted.status !== 200 || !drafted.jobId) fail(spec.name + " pending draft " + JSON.stringify(drafted));
    await page.evaluate(function () { location.hash = "#/tutor"; });
    await page.locator(".tutor-thread .tutor-msg").nth(12).waitFor();
    await page.evaluate(function (pack) {
      var now = Date.now();
      localStorage.setItem("neta_progress_v1:angelo", JSON.stringify({
        v: 1,
        items: {
          "math-128": { id: "math-128", misses: 1, lastMissed: now, level: "II", domain: "theory", topic: "meters-math", resolved: false }
        },
        quizzes: [],
        missed: [{
          questionId: "math-128",
          question: "A feeder insulation reading is compared with what?",
          topic: "Meters and math",
          table: "study",
          userAnswer: "100 MΩ",
          correctAnswer: "5000 MΩ",
          timestamp: now,
          mode: "practice",
          misses: 1,
          resolved: false
        }],
        topicStats: {},
        removed: {},
        clearedAt: 0,
        updatedAt: null
      }));
      var book = {};
      book[pack.session] = { "math-128": { status: "pending", jobId: pack.jobId } };
      sessionStorage.setItem("neta_tutor_drafts_v1", JSON.stringify({
        sessions: book,
        qids: { "math-128": { session: pack.session, status: "pending", jobId: pack.jobId } }
      }));
      document.querySelector('[data-tutor="review-misses"]').click();
    }, { jobId: drafted.jobId, session: drafted.session });
    await page.locator(".tutor-drafting", { hasText: "math-128" }).waitFor({ timeout: 10000 });
    const parked = await scrollThreadUp(page, spec.touch);
    if (parked.gap <= 80) fail(spec.name + " did not scroll up, gap " + parked.gap);
    const poll = page.waitForResponse(function (res) {
      return res.url().indexOf("/api/tutor/drafts?") >= 0 && res.ok();
    });
    await poll;
    await page.waitForTimeout(80);
    const held = await threadGap(page);
    if (Math.abs(held.top - parked.top) > 2) {
      fail(spec.name + " draft poll moved scrollTop " + parked.top + " -> " + held.top);
    }
    const pill = page.locator('[data-tutor="jump"]');
    if (await pill.isHidden()) {
      fail(spec.name + " jump pill hidden while scrolled up");
      return;
    }
    const pillText = await pill.innerText();
    if (pillText.indexOf("Jump to latest") < 0) fail(spec.name + " jump pill text " + pillText);
    await page.evaluate(function () { window.scrollTo(0, 0); });
    await shot(page, "jump-pill-" + spec.name);
    await pill.click();
    await page.waitForFunction(function () {
      var el = document.querySelector(".tutor-thread");
      var button = document.querySelector('[data-tutor="jump"]');
      if (!el || !button) return false;
      var gap = el.scrollHeight - el.scrollTop - el.clientHeight;
      return gap <= 2 && button.hidden;
    }, null, { timeout: 8000 });
    await shot(page, "jump-bottom-" + spec.name);
    await page.locator("textarea[aria-label='Study question']").fill("Stay with the latest note.");
    await page.locator('[data-tutor="ask"]').click();
    await page.locator(".tutor-msg.is-user", { hasText: "Stay with the latest note." }).waitFor({ timeout: 10000 });
    const followed = await threadGap(page);
    if (followed.gap > 2) fail(spec.name + " new message left the bottom, gap " + followed.gap);
    if (errors.length) fail(spec.name + " jump console/page errors: " + errors.join(" | "));
  } finally {
    await fetch(base + "__test/config", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tutor: true, holdCallbacks: false, flushCallbacks: true })
    }).catch(function () {});
    await context.close();
  }
}

const stayIds = ["ir-001", "ir-002", "ir-003", "ir-004", "ir-005"];
const stayQuestions = stayIds.map(function (id) {
  const q = bank.find(function (row) { return row.id === id; });
  return {
    id: q.id,
    question: q.question,
    choices: q.choices,
    answer: q.answer,
    picked: 0
  };
});

async function harnessConfig(body) {
  const res = await fetch(base + "__test/config", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error("config " + res.status);
}

async function completeDraft(jobId, q, long) {
  const pad = long ? " Read the row, then the column.".repeat(28) : "";
  const picked = q.choices[q.picked];
  const correct = q.choices[q.answer];
  const res = await fetch(base + "api/tutor/callback", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + CALLBACK_SECRET
    },
    body: JSON.stringify({
      jobId: jobId,
      answer: "Drafted " + q.id + ".",
      summary: "Pattern for " + q.id + ".",
      breakdown: [{
        qid: q.id,
        title: q.id + " — you said " + picked + ", answer " + correct,
        where: "The section named in the question." + pad,
        why: "The correct value is **" + correct + "**.",
        wrongFrom: "The picked answer was *" + picked + "*.",
        memoryHook: "Memory hook for " + q.id + ": read the row, then the column.",
        eli5: "Plain words for " + q.id + "." + pad
      }]
    })
  });
  if (!res.ok) fail("draft callback " + q.id + " " + res.status);
}

async function postMissDraft(page, session, q) {
  const result = await page.evaluate(async function (pack) {
    const res = await fetch("/api/tutor/ask", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        type: "neta_tutor_miss_draft",
        session: pack.session,
        misses: [{
          qid: pack.q.id,
          stem: pack.q.question,
          picked: pack.q.choices[pack.q.picked],
          correct: pack.q.choices[pack.q.answer],
          topic: "Insulation Resistance"
        }]
      })
    });
    const body = await res.json().catch(function () { return {}; });
    return { status: res.status, jobId: body.jobId || "", error: body.error || "" };
  }, { session: session, q: q });
  if (result.status !== 200 || !result.jobId) fail(q.id + " draft ask " + JSON.stringify(result));
  await harnessConfig({ dropHeld: true });
  return result.jobId;
}

async function readStay(page) {
  return page.evaluate(function () {
    var panel = document.querySelector("[data-stay=open-1]");
    var thread = document.querySelector(".tutor-thread");
    var toggle = null;
    if (panel) {
      var buttons = document.querySelectorAll(".tutor-thread .tutor-miss-toggle");
      for (var i = 0; i < buttons.length; i++) {
        if (buttons[i].getAttribute("aria-controls") === panel.id) toggle = buttons[i];
      }
    }
    var tab = panel ? panel.querySelector("[role=tab][aria-selected=true]") : null;
    var titles = [];
    document.querySelectorAll(".tutor-thread .tutor-miss-toggle").forEach(function (el) {
      titles.push(el.textContent || "");
    });
    return {
      panelId: panel ? panel.id : "",
      expanded: toggle ? toggle.getAttribute("aria-expanded") : "",
      tab: tab ? (tab.textContent || "").replace(/\s+/g, " ").trim() : "",
      hidden: panel ? !!panel.hidden : true,
      threadTop: thread ? thread.scrollTop : -1,
      pageX: window.scrollX,
      pageY: window.scrollY,
      titles: titles
    };
  });
}

async function assertStay(page, mark, qids, label) {
  const now = await readStay(page);
  if (now.panelId !== mark.panelId || !now.panelId) {
    fail(label + " rebuilt item 1 " + mark.panelId + " -> " + (now.panelId || "missing"));
  }
  if (now.expanded !== "true" || now.hidden) fail(label + " closed item 1");
  if (now.tab.indexOf("Memory hook") < 0) fail(label + " tab " + now.tab);
  if (Math.abs(now.threadTop - mark.threadTop) > 2) {
    fail(label + " thread scroll " + mark.threadTop + " -> " + now.threadTop);
  }
  if (Math.abs(now.pageY - mark.pageY) > 2 || Math.abs(now.pageX - mark.pageX) > 2) {
    fail(label + " page scroll " + mark.pageX + "," + mark.pageY + " -> " + now.pageX + "," + now.pageY);
  }
  if (!now.titles.length || now.titles[0].indexOf("ir-001") < 0) fail(label + " reordered " + now.titles.join(" | "));
  qids.forEach(function (qid) {
    const hit = now.titles.filter(function (title) { return title.indexOf(qid) >= 0; }).length;
    if (hit !== 1) fail(label + " " + qid + " count " + hit);
  });
  return now;
}

async function assertStayOpen(browser, spec) {
  const context = await browser.newContext({ viewport: { width: spec.width, height: spec.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", function (err) { errors.push(String(err)); });
  page.on("console", function (msg) {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (text.indexOf("Failed to load resource") === 0 && (text.indexOf("401") >= 0 || text.indexOf("503") >= 0)) return;
    errors.push(text);
  });
  const tag = spec.name;
  try {
    await harnessConfig({ tutor: true, holdCallbacks: false, dropHeld: true, flushCallbacks: true });
    await harnessConfig({ tutor: true, holdCallbacks: true });
    await page.goto(base + "#/", { waitUntil: "domcontentloaded" });
    await page.locator("h1", { hasText: "Field desk" }).waitFor();
    await signIn(page, "angelo", spec.width <= 640);
    await gotoHash(page, "#/tutor", "Part 2");
    const session = "stay-" + tag.replace(/[^a-z0-9]+/gi, "").toLowerCase() + "-s1";
    const firstJob = await postMissDraft(page, session, stayQuestions[0]);
    await completeDraft(firstJob, stayQuestions[0], true);
    const ready = await page.waitForFunction(async function (id) {
      const res = await fetch("/api/tutor/drafts?session=" + id, { credentials: "same-origin", cache: "no-store" });
      const body = await res.json();
      const row = (body.drafts || []).find(function (item) { return item.qid === "ir-001"; });
      return !!(row && row.status === "done" && row.breakdown && row.breakdown.length);
    }, session, { timeout: 10000 }).then(function () { return true; }).catch(function () { return false; });
    if (!ready) fail(tag + " ir-001 draft did not finish");

    await page.evaluate(function (pack) {
      var line = "Set up an insulation-resistance test by isolating the feeder and discharging stored energy before the leads go on. ";
      var messages = [];
      for (var i = 0; i < 14; i++) {
        messages.push({
          role: i % 2 ? "assistant" : "user",
          content: "Turn " + (i + 1) + ". " + line.repeat(4),
          at: Date.now() + i
        });
      }
      localStorage.setItem("neta_tutor_chat_v1:angelo", JSON.stringify({ v: 1, messages: messages }));
      var now = Date.now();
      var missed = pack.questions.map(function (q, index) {
        return {
          questionId: q.id,
          question: q.question,
          topic: "Insulation Resistance",
          table: "study",
          userAnswer: q.choices[q.picked],
          correctAnswer: q.choices[q.answer],
          timestamp: now - index * 1000,
          mode: "practice",
          misses: 1,
          resolved: false
        };
      });
      var items = {};
      missed.forEach(function (row) {
        items[row.questionId] = {
          id: row.questionId,
          misses: 1,
          lastMissed: row.timestamp,
          level: "II",
          domain: "component",
          topic: "insulation-resistance",
          resolved: false
        };
      });
      localStorage.setItem("neta_progress_v1:angelo", JSON.stringify({
        v: 1,
        items: items,
        quizzes: [],
        missed: missed,
        topicStats: {},
        removed: {},
        clearedAt: 0,
        updatedAt: null
      }));
      var book = {};
      book[pack.session] = {};
      var qids = {};
      pack.questions.forEach(function (q, index) {
        var row = index === 0
          ? { status: "done", jobId: pack.jobId }
          : { status: "queued", jobId: "" };
        book[pack.session][q.id] = row;
        qids[q.id] = { session: pack.session, status: row.status, jobId: row.jobId };
      });
      sessionStorage.setItem("neta_tutor_drafts_v1", JSON.stringify({ sessions: book, qids: qids }));
      location.hash = "#/drills";
    }, { session: session, jobId: firstJob, questions: stayQuestions });
    await page.locator("text=Practice").first().waitFor();
    await page.evaluate(function () { location.hash = "#/tutor"; });
    await page.locator(".tutor-thread .tutor-msg").nth(10).waitFor();
    await page.locator('[data-tutor="review-misses"]').click();
    await page.locator(".tutor-thread .tutor-miss-toggle", { hasText: "ir-001" }).waitFor({ timeout: 15000 });
    await page.locator(".tutor-drafting", { hasText: "ir-005" }).waitFor({ timeout: 10000 });
    await page.locator("textarea[aria-label='Study question']").fill("Hold this question while the other misses land.");
    const firstStatus = page.waitForResponse(function (res) {
      return res.url().indexOf("/api/tutor/status?") >= 0 && res.ok();
    });
    await page.locator('[data-tutor="ask"]').click();
    await page.locator(".tutor-msg.is-user", { hasText: "Hold this question" }).waitFor({ timeout: 10000 });
    await firstStatus;

    const mark = await page.evaluate(function () {
      var toggles = document.querySelectorAll(".tutor-thread .tutor-miss-toggle");
      var toggle = null;
      for (var i = 0; i < toggles.length; i++) {
        if ((toggles[i].textContent || "").indexOf("ir-001") >= 0) toggle = toggles[i];
      }
      if (!toggle) return null;
      if (toggle.getAttribute("aria-expanded") !== "true") toggle.click();
      var panel = document.getElementById(toggle.getAttribute("aria-controls"));
      if (!panel) return null;
      var tabs = panel.querySelectorAll("[role=tab]");
      var hook = null;
      for (var t = 0; t < tabs.length; t++) {
        if ((tabs[t].textContent || "").indexOf("Memory hook") >= 0) hook = tabs[t];
      }
      if (hook) hook.click();
      panel.setAttribute("data-stay", "open-1");
      var thread = document.querySelector(".tutor-thread");
      var maxThread = Math.max(0, thread.scrollHeight - thread.clientHeight);
      var top = Math.round(maxThread * 0.45);
      if (maxThread - top < 100) top = Math.max(0, maxThread - 140);
      thread.scrollTop = top;
      var maxPage = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      var pageY = maxPage >= 72 ? 72 : maxPage;
      window.scrollTo(0, pageY);
      var selected = panel.querySelector("[role=tab][aria-selected=true]");
      return {
        panelId: panel.id,
        tab: selected ? (selected.textContent || "").replace(/\s+/g, " ").trim() : "",
        expanded: toggle.getAttribute("aria-expanded"),
        threadTop: thread.scrollTop,
        pageX: window.scrollX,
        pageY: window.scrollY,
        maxThread: maxThread,
        maxPage: maxPage,
        gap: thread.scrollHeight - thread.scrollTop - thread.clientHeight
      };
    });
    if (!mark || mark.expanded !== "true") fail(tag + " could not open item 1");
    if (!mark || mark.tab.indexOf("Memory hook") < 0) fail(tag + " memory hook not selected " + (mark && mark.tab));
    if (!mark || mark.maxThread < 80 || mark.gap < 80) fail(tag + " thread was not parked mid-scroll " + JSON.stringify(mark));
    if (!mark || mark.pageY < 8) fail(tag + " page did not scroll " + JSON.stringify(mark));
    console.log(tag + " parked " + JSON.stringify(mark));

    await Promise.all([
      page.waitForResponse(function (res) {
        return res.url().indexOf("/api/tutor/drafts?") >= 0 && res.ok();
      }, { timeout: 10000 }),
      page.waitForResponse(function (res) {
        return res.url().indexOf("/api/tutor/status?") >= 0 && res.ok();
      }, { timeout: 10000 })
    ]);
    await page.waitForTimeout(150);
    await assertStay(page, mark, ["ir-001"], tag + " after status and draft polls");

    for (let i = 1; i < stayQuestions.length; i++) {
      const q = stayQuestions[i];
      const statusPoll = page.waitForResponse(function (res) {
        return res.url().indexOf("/api/tutor/status?") >= 0 && res.ok();
      }, { timeout: 10000 });
      const jobId = await postMissDraft(page, session, q);
      await completeDraft(jobId, q, false);
      await statusPoll;
      await page.locator(".tutor-thread .tutor-miss-toggle", { hasText: q.id }).waitFor({ timeout: 15000 });
      await page.waitForTimeout(80);
      const seen = stayIds.slice(0, i + 1);
      await assertStay(page, mark, seen, tag + " after " + q.id);
    }

    await page.evaluate(function () {
      window.scrollTo(0, 0);
      var panel = document.querySelector("[data-stay=open-1]");
      var thread = document.querySelector(".tutor-thread");
      var tab = panel && panel.querySelector("[role=tab][aria-selected=true]");
      if (!tab || !thread) return;
      var top = tab.getBoundingClientRect().top - thread.getBoundingClientRect().top + thread.scrollTop;
      thread.scrollTop = Math.max(0, top - Math.round(thread.clientHeight * 0.28));
    });
    await page.waitForTimeout(50);
    const framed = await readStay(page);
    if (framed.expanded !== "true" || framed.tab.indexOf("Memory hook") < 0 || framed.panelId !== mark.panelId) {
      fail(tag + " lost the open tab before the screenshot");
    }
    await shot(page, "stay-open-" + tag);
    if (errors.length) fail(tag + " stay-open console/page errors: " + errors.join(" | "));
  } finally {
    await harnessConfig({ tutor: true, holdCallbacks: false, dropHeld: true, flushCallbacks: true }).catch(function () {});
    await context.close();
  }
}

await preflight();
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/local/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"]
});

try {
  for (const spec of viewports) {
    console.log("viewport " + spec.name);
    await runViewport(browser, spec);
  }
  const jumpSpecs = [
    { name: "1280x720", width: 1280, height: 720, touch: false },
    { name: "390x844", width: 390, height: 844, touch: true },
    { name: "2560x1440", width: 2560, height: 1440, touch: false }
  ];
  for (const spec of jumpSpecs) {
    console.log("jump pill " + spec.name);
    await assertJumpPill(browser, spec);
  }
  for (const spec of viewports) {
    console.log("stay open " + spec.name);
    await assertStayOpen(browser, spec);
  }
} finally {
  await browser.close();
  await new Promise(function (resolve) { server.close(resolve); });
}

if (failures.length) {
  console.error(failures.length + " failure(s)");
  process.exit(1);
}
console.log("e2e tutor ok");

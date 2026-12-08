/* Headless check that tutor answers draw as KaTeX, with a stubbed bot (no live secrets).
   The bot replies with plain-text formulas, LaTeX, and an HTML attack. Uses system Chrome through playwright-core.
   Env: ARTIFACTS (screenshot dir), CHROME (browser path). */

import { randomBytes } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { onRequestPost as login } from "../functions/api/auth/login.js";
import { onRequestGet as me } from "../functions/api/auth/me.js";
import { onRequestPost as ask } from "../functions/api/tutor/ask.js";
import { onRequestPost as callback } from "../functions/api/tutor/callback.js";
import { onRequestGet as status } from "../functions/api/tutor/status.js";
import { onRequestGet as drafts } from "../functions/api/tutor/drafts.js";
import { onRequestGet as progressGet, onRequestPost as progressPost } from "../functions/api/progress/index.js";
import { pbkdf2HashPin } from "../functions/api/auth/_lib.js";

const require = createRequire("/tmp/pw/package.json");
const { chromium } = require("playwright-core");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = process.env.ARTIFACTS || "/tmp/tutor-math-shots";
fs.mkdirSync(outDir, { recursive: true });

const CALLBACK_SECRET = "e2e-callback-secret";
const HOOK_KEY = "e2e-cristian-key";
const PIN = String(100000 + (randomBytes(3).readUIntBE(0, 3) % 900000));
const SHEET = "NETA Electrical Formulae Sheet (updated June 29, 2017): Z = √(R² + (X_L − X_C)²); Ohm's law V = I×R";

const ANSWER = [
  "**Series RLC impedance.** " + SHEET + ".",
  "",
  "- Reactances first: X_L = 2πfL, then X_C = 1/(2πfC).",
  "- Power: P = I²R, and S = V×I.",
  "- Already LaTeX: \\(Z = \\sqrt{R^{2} + (X_{L} - X_{C})^{2}}\\) with \\(R = 3\\ \\text{Ω}\\).",
  "- Plain money and units stay plain: $5 and 50 m² of floor.",
  "",
  "<script>window.__pwned = 1</script><img src=x onerror=\"window.__pwned = 2\">"
].join("\n");

const BREAKDOWN = [{
  qid: "math-012",
  title: "math-012: impedance of a series RLC",
  where: SHEET,
  why: "The sheet writes Z with (X_L − X_C). Then \\(Z = \\sqrt{3^{2} + (16.7 - 0)^{2}}\\).",
  wrongFrom: "Adding X_L + X_C instead of subtracting.",
  memoryHook: "L and C fight: Z = √(R² + (X_L − X_C)²).",
  eli5: "Coil and capacitor push opposite ways. Subtract them first."
}];

const failures = [];
function fail(message) { failures.push(message); console.error("FAIL " + message); }

const store = new Map();
const kv = {
  async get(key, type) { const row = store.get(key); if (!row) return null; return type === "json" ? JSON.parse(JSON.stringify(row)) : JSON.stringify(row); },
  async put(key, value) { store.set(key, JSON.parse(value)); }
};
let port = 0;
const env = {
  PIN_HASH_CRISTIAN: await pbkdf2HashPin(PIN),
  PIN_HASH_ANGELO: await pbkdf2HashPin("654321"),
  SESSION_SECRET: randomBytes(32).toString("hex"),
  TUTOR_JOBS: kv,
  TUTOR_CALLBACK_SECRET: CALLBACK_SECRET
};
function liveEnv() {
  const hook = "http://127.0.0.1:" + port + "/__mock/webhook";
  return Object.assign({}, env, { TUTOR_WEBHOOK_URL_CRISTIAN: hook, TUTOR_WEBHOOK_KEY_CRISTIAN: HOOK_KEY });
}
const handlers = {
  "POST /api/auth/login": login, "GET /api/auth/me": me, "POST /api/tutor/ask": ask, "POST /api/tutor/callback": callback,
  "GET /api/tutor/status": status, "GET /api/tutor/drafts": drafts, "GET /api/progress": progressGet, "POST /api/progress": progressPost
};
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".md": "text/markdown" };
function body(req) { return new Promise(function (ok) { const c = []; req.on("data", function (d) { c.push(d); }); req.on("end", function () { ok(Buffer.concat(c)); }); }); }

const server = http.createServer(async function (req, res) {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  try {
    if (url.pathname === "/__mock/webhook" && req.method === "POST") {
      const hook = JSON.parse((await body(req)).toString() || "{}");
      res.writeHead(200, { "content-type": "application/json" });
      res.end('{"ok":true}');
      fetch(hook.callbackUrl, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + CALLBACK_SECRET },
        body: JSON.stringify(/breakdown/i.test(hook.question || "")
          ? { jobId: hook.jobId, answer: "Short version.", breakdown: BREAKDOWN, summary: "Impedance: " + SHEET }
          : { jobId: hook.jobId, answer: ANSWER })
      }).catch(function () {});
      return;
    }
    if (url.pathname === "/api/news") { res.writeHead(200, { "content-type": "application/json" }); res.end(fs.readFileSync(path.join(root, "data/news.json"))); return; }
    const handler = handlers[req.method + " " + url.pathname];
    if (handler) {
      const raw = req.method === "GET" ? undefined : await body(req);
      const headers = new Headers();
      Object.keys(req.headers).forEach(function (n) { if (n !== "host" && n !== "content-length") headers.set(n, String(req.headers[n])); });
      const response = await handler({ request: new Request("http://" + req.headers.host + url.pathname + url.search, { method: req.method, headers: headers, body: raw && raw.length ? raw : undefined }), env: liveEnv() });
      const out = {};
      response.headers.forEach(function (v, n) { if (n !== "set-cookie") out[n] = v; });
      const cookies = response.headers.getSetCookie();
      if (cookies.length) out["set-cookie"] = cookies;
      res.writeHead(response.status, out);
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }
    let rel = decodeURIComponent(url.pathname).replace(/^\/+/, "") || "index.html";
    const full = path.resolve(root, rel);
    if (!full.startsWith(root) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { res.writeHead(404); res.end("nf"); return; }
    res.writeHead(200, { "content-type": types[path.extname(full)] || "application/octet-stream", "cache-control": "no-store" });
    fs.createReadStream(full).pipe(res);
  } catch (e) { res.writeHead(500); res.end("err"); console.error(e); }
});
await new Promise(function (r) { server.listen(0, "127.0.0.1", r); });
port = server.address().port;
const base = "http://localhost:" + port + "/";

async function run(browser, spec) {
  const context = await browser.newContext({ viewport: { width: spec.width, height: spec.height }, hasTouch: spec.touch, isMobile: spec.touch, deviceScaleFactor: 2 });
  const resLogin = await fetch(base + "api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ user: "cristian", pin: PIN }) });
  if (resLogin.status !== 200) throw new Error("login " + resLogin.status);
  const pair = (resLogin.headers.getSetCookie()[0] || "").split(";")[0].split("=");
  await context.addCookies([{ name: pair[0], value: pair.slice(1).join("="), url: base }]);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", function (e) { errors.push(String(e)); });
  page.on("console", function (m) { if (m.type() === "error" || /KaTeX/.test(m.text())) errors.push(m.text()); });
  await page.goto(base + "#/tutor", { waitUntil: "load" });
  const box = page.locator("textarea[aria-label='Study question']");
  await box.fill("Walk me through series RLC impedance.");
  await page.locator('[data-tutor="ask"]').click();
  await page.locator(".tutor-msg.is-bot .katex").first().waitFor({ state: "attached", timeout: 15000 });
  await page.waitForFunction(function () { var s = document.querySelector('[data-tutor="status"]'); return !s || !/Thinking|Asking/.test(s.textContent); });
  await box.fill("Give me the breakdown of that miss.");
  await page.locator('[data-tutor="ask"]').click();
  await page.locator(".tutor-miss-toggle").first().waitFor({ timeout: 15000 });
  await page.locator(".tutor-miss-toggle").first().click();
  await page.waitForTimeout(500);
  const info = await page.evaluate(function () {
    const scope = document.querySelector(".tutor-thread") || document.body;
    const text = scope.innerText;
    return {
      raw: /\\\(|\$\$/.test(scope.textContent.replace(/<annotation[\s\S]*?<\/annotation>/g, "")) && /\\\(/.test(Array.from(scope.querySelectorAll(".tutor-md")).map(function (n) { var c = n.cloneNode(true); c.querySelectorAll(".katex").forEach(function (k) { k.remove(); }); return c.textContent; }).join(" ")),
      plainFormula: /Z = √|X_L|I²R|V = I×R/.test(Array.from(scope.querySelectorAll(".tutor-md")).map(function (n) { var c = n.cloneNode(true); c.querySelectorAll(".katex").forEach(function (k) { k.remove(); }); return c.textContent; }).join(" ")),
      katex: scope.querySelectorAll(".katex").length,
      katexErr: scope.querySelectorAll(".katex-error").length,
      pwned: window.__pwned || 0,
      script: scope.querySelectorAll("script, img").length,
      money: /\$5 and 50 m²/.test(text),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  if (info.katex < 12) fail(spec.name + " expected KaTeX in answer and chips, saw " + info.katex);
  if (info.katexErr) fail(spec.name + " katex-error nodes " + info.katexErr);
  if (info.raw) fail(spec.name + " raw \\( left on screen");
  if (info.plainFormula) fail(spec.name + " plain-text formula still on screen");
  if (info.pwned || info.script) fail(spec.name + " HTML from the bot got through");
  if (!info.money) fail(spec.name + " dollar amount or m² was mangled");
  if (info.overflow > 1) fail(spec.name + " horizontal overflow " + info.overflow);
  if (errors.length) fail(spec.name + " console errors: " + errors.join(" | "));
  const files = [];
  const bots = page.locator(".tutor-msg.is-bot");
  for (const [i, label] of [[0, "answer"], [1, "chips"]]) {
    const file = path.join(outDir, "tutor-math-" + label + "-" + spec.name + ".png");
    await bots.nth(i).scrollIntoViewIfNeeded();
    await bots.nth(i).screenshot({ path: file });
    files.push(file);
  }
  console.log(spec.name + " " + JSON.stringify(info) + " shots " + files.join(" "));
  await context.close();
}

const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
try {
  await run(browser, { name: "desktop", width: 1280, height: 900, touch: false });
  await run(browser, { name: "mobile", width: 390, height: 844, touch: true });
} finally {
  await browser.close();
  server.close();
}
if (failures.length) { console.error(failures.length + " failure(s)"); process.exit(1); }
console.log("e2e tutor math ok");

/* Headless checks for the on-screen calculator.
   Opens drills, study, and the practice exam. Saves viewport screenshots. */

import { createRequire } from "node:module";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire("/tmp/pw/package.json");
const { chromium } = require("playwright-core");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = process.env.ARTIFACTS || "/opt/cursor/artifacts";
fs.mkdirSync(outDir, { recursive: true });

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

function contentType(file) {
  const ext = path.extname(file);
  return {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".webp": "image/webp",
    ".md": "text/markdown; charset=utf-8",
    ".png": "image/png"
  }[ext] || "application/octet-stream";
}

function shortIds() {
  const index = JSON.parse(fs.readFileSync(path.join(root, "questions/index.json"), "utf8"));
  const ids = [];
  index.topics.forEach(function (topic) {
    const rows = JSON.parse(fs.readFileSync(path.join(root, "questions", topic.file), "utf8"));
    rows.forEach(function (row) {
      if (row.image) return;
      if (!row.question || row.question.length > 100) return;
      if (!Array.isArray(row.choices) || row.choices.length < 2 || row.choices.length > 6) return;
      if (row.choices.some(function (choice) { return String(choice).length > 48; })) return;
      ids.push(row.id);
    });
  });
  return ids;
}

function startServer() {
  return new Promise(function (resolve) {
    const server = http.createServer(function (req, res) {
      let urlPath = "/";
      try { urlPath = decodeURIComponent((req.url || "/").split("?")[0]); }
      catch (e) { res.writeHead(400); res.end("bad"); return; }
      if (urlPath === "/") urlPath = "/index.html";
      const file = path.normalize(path.join(root, urlPath));
      if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404); res.end("no"); return;
      }
      res.writeHead(200, { "content-type": contentType(file), "cache-control": "no-store" });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, "127.0.0.1", function () { resolve(server); });
  });
}

async function shot(page, name) {
  const file = path.join(outDir, name + ".png");
  await page.screenshot({ path: file, fullPage: false });
  console.log("shot " + file);
}

async function openCalc(page) {
  if (!(await page.locator("#calc-panel").count())) {
    await page.locator("[data-calc-open]").first().click();
    await page.locator("#calc-panel").waitFor();
  }
  await page.waitForTimeout(80);
}

async function closeCalc(page) {
  if (!(await page.locator("#calc-panel").count())) return;
  await page.getByRole("button", { name: "Close calculator" }).click();
  await page.locator("#calc-panel").waitFor({ state: "detached" });
}

async function assertChoicesClear(page, label) {
  const info = await page.evaluate(function () {
    const panel = document.querySelector(".calc-panel");
    if (!panel) return { missing: true };
    const pb = panel.getBoundingClientRect();
    const nodes = Array.from(document.querySelectorAll(".choice, .td-choice"));
    return {
      count: nodes.length,
      panel: { top: Math.round(pb.top), bottom: Math.round(pb.bottom), left: Math.round(pb.left), height: Math.round(pb.height) },
      rows: nodes.map(function (el) {
        const b = el.getBoundingClientRect();
        const covers = b.bottom > pb.top + 1 && b.top < pb.bottom - 1 && b.right > pb.left + 1 && b.left < pb.right - 1;
        return {
          top: Math.round(b.top),
          bottom: Math.round(b.bottom),
          covers: covers,
          off: b.top < -1 || b.bottom > window.innerHeight + 1
        };
      })
    };
  });
  if (info.missing) { fail(label + " panel missing"); return; }
  if (info.count < 2) fail(label + " choices " + info.count);
  info.rows.forEach(function (row, i) {
    if (row.covers) fail(label + " choice " + i + " covered by panel " + JSON.stringify(info));
    if (row.off) fail(label + " choice " + i + " off screen " + JSON.stringify(info));
  });
  if (!info.rows.some(function (row) { return row.covers || row.off; })) {
    console.log(label + " choices clear of panel (" + info.count + ")");
  }
}

async function startDrill(page) {
  await page.evaluate(function () { location.hash = "#/drills"; });
  await page.locator("h1", { hasText: "Practice the test" }).waitFor();
  await page.evaluate(function () {
    var session = {
      mode: "practice",
      index: 0,
      items: ["math-034", "math-048"].map(function (id) {
        return { id: id, order: [0, 1, 2, 3], picked: null, revealed: false, recorded: false };
      })
    };
    localStorage.setItem("netanerd-live-v1", JSON.stringify({ practice: session }));
    localStorage.setItem("netanerd-live-active-v1", JSON.stringify("practice"));
    location.hash = "#/run";
  });
  await page.locator(".stem", { hasText: "parallel" }).waitFor();
  await page.locator(".choice").first().waitFor();
}

async function runViewport(browser, base, spec, ids) {
  const context = await browser.newContext({
    viewport: { width: spec.width, height: spec.height },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", function (err) { errors.push(String(err)); });
  const tag = spec.name;

  await page.goto(base + "#/", { waitUntil: "domcontentloaded" });
  await page.locator("h1", { hasText: "Field desk" }).waitFor();
  await page.locator("[data-auth='sign-in']").waitFor();
  const nav = await page.locator(".site-nav a:visible").count();
  if (nav !== 5) fail(tag + " signed-out nav " + nav);
  if (await page.locator("[data-calc-open]").count()) fail(tag + " calculator button on the signed-out home");
  const footer = await page.locator(".site-footer").innerText();
  if (footer.indexOf("not affiliated with, endorsed by, or sponsored by NETA") < 0) fail(tag + " footer text changed");
  if (await page.locator(".site-footer [data-calc-open]").count()) fail(tag + " calculator button in the footer");
  if (await page.locator(".site-footer a", { hasText: "Calculator" }).count()) fail(tag + " footer calculator link");

  await page.evaluate(function () { location.hash = "#/tutor"; });
  await page.waitForFunction(function () { return (location.hash || "#/") === "#/" || location.hash === ""; });
  await page.locator("h1", { hasText: "Field desk" }).waitFor();

  await startDrill(page);
  await openCalc(page);
  await assertChoicesClear(page, tag + " drills");
  await shot(page, "calc-drills-" + tag);
  await page.locator(".calc-key[data-calc-key='mode']").click();
  await page.getByRole("button", { name: "GRAD", exact: true }).waitFor();
  await page.locator(".calc-mode").evaluate(function (node) { node.scrollIntoView({ block: "nearest" }); });
  await page.waitForTimeout(40);
  await shot(page, "calc-mode-" + tag);
  await page.locator(".calc-mode [data-calc-key='enter']").click();
  await page.locator(".calc-mode").waitFor({ state: "detached" });

  await page.locator("#calc-panel").focus();
  await page.keyboard.press("2");
  await page.keyboard.press("+");
  await page.keyboard.press("3");
  await page.keyboard.press("Enter");
  await page.locator(".calc-result", { hasText: "5" }).waitFor();
  const before = (await page.locator(".calc-result").innerText()).trim();
  await page.locator(".dot").nth(1).click();
  await page.locator(".stem", { hasText: "kvar" }).waitFor();
  if (!(await page.locator("#calc-panel").count())) fail(tag + " panel closed on question change");
  const after = (await page.locator(".calc-result").innerText()).trim();
  if (after !== before) fail(tag + " result changed across questions " + before + " -> " + after);
  await assertChoicesClear(page, tag + " drills next");

  await page.locator(".calc-key[data-calc-key='mode']").click();
  await page.getByRole("button", { name: "RAD", exact: true }).click();
  await closeCalc(page);
  await openCalc(page);
  const status = (await page.locator(".calc-status").innerText()).replace(/\s+/g, " ");
  const entry = (await page.locator(".calc-entry").innerText()).trim();
  const result = (await page.locator(".calc-result").innerText()).trim();
  if (status.indexOf("DEG") < 0 || status.indexOf("CLASSIC") < 0) fail(tag + " mode not reset " + status);
  if (status.indexOf("RAD") >= 0) fail(tag + " RAD survived close " + status);
  if (entry || result) fail(tag + " not cleared entry=" + JSON.stringify(entry) + " result=" + JSON.stringify(result));
  await page.locator("#calc-panel").focus();
  await page.keyboard.press("*");
  await page.keyboard.press("2");
  await page.keyboard.press("Enter");
  const cleared = (await page.locator(".calc-result").innerText()).trim();
  if (cleared === "10" || cleared === "5") fail(tag + " Ans survived close " + cleared);
  if (cleared.indexOf("SYNTAX") < 0) fail(tag + " expected a cleared Ans, saw " + cleared);

  if (spec.width === 1280) {
    await page.keyboard.press("Escape");
    if (await page.locator("#calc-panel").count()) fail(tag + " Escape did not close");
    await openCalc(page);
    await page.locator("#calc-panel").focus();
    await page.keyboard.press("c");
    await page.keyboard.press("6");
    await page.keyboard.press("0");
    await page.keyboard.press("Enter");
    await page.locator(".calc-result", { hasText: "0.5" }).waitFor();
    await page.keyboard.press("Tab");
    const trapped = await page.evaluate(function () {
      var panel = document.getElementById("calc-panel");
      return !!(panel && panel.contains(document.activeElement));
    });
    if (!trapped) fail(tag + " tab left the panel");
    await page.keyboard.press("Escape");
  } else {
    await closeCalc(page);
  }

  await page.evaluate(function () { location.hash = "#/study/test-day.md"; });
  await page.locator("text=mirrors that one").waitFor();
  if (await page.locator("[data-calc-open]").count() < 1) fail(tag + " study page has no calculator button");
  await openCalc(page);
  await shot(page, "calc-study-" + tag);

  await closeCalc(page);
  await page.evaluate(function () { location.hash = "#/mock"; });
  await page.getByRole("button", { name: "Start practice exam" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.locator(".td-agree input").check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Skip Tutorial" }).click();
  await page.getByRole("button", { name: "Yes" }).click();
  await page.locator(".td-choice").first().waitFor();
  const jumped = await page.evaluate(function (wanted) {
    var map = JSON.parse(localStorage.getItem("netanerd-live-v1") || "null");
    var session = map && map.mock;
    if (!session || !session.items) return "";
    var idx = session.items.findIndex(function (item) { return wanted.indexOf(item.id) >= 0; });
    if (idx < 0) return "";
    session.index = idx;
    session.screen = "item";
    localStorage.setItem("netanerd-live-v1", JSON.stringify(map));
    if ((location.hash || "") !== "#/mock/run") location.hash = "#/mock/run";
    else window.dispatchEvent(new HashChangeEvent("hashchange"));
    return session.items[idx].id;
  }, ids);
  if (!jumped) {
    for (var i = 0; i < 15; i++) {
      const fig = await page.locator(".td-figure").count();
      const stem = await page.locator(".td-stem").innerText();
      if (!fig && stem.length < 160) break;
      await page.getByRole("button", { name: "Next" }).click();
    }
  } else {
    await page.locator(".td-stem").waitFor();
    console.log(tag + " exam item " + jumped);
  }
  await page.locator(".td-choice").first().waitFor();
  await openCalc(page);
  await page.waitForTimeout(100);
  await assertChoicesClear(page, tag + " exam");
  await shot(page, "calc-exam-" + tag);
  await closeCalc(page);

  if (errors.length) fail(tag + " page errors: " + errors.join(" | "));
  await context.close();
}

const ids = shortIds();
const server = await startServer();
const port = server.address().port;
const base = "http://127.0.0.1:" + port + "/";
console.log("server " + base);
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/local/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"]
});

try {
  for (const spec of viewports) {
    console.log("viewport " + spec.name);
    await runViewport(browser, base, spec, ids);
  }
} finally {
  await browser.close();
  server.close();
}

if (failures.length) {
  console.error(failures.length + " failure(s)");
  process.exit(1);
}
console.log("e2e calc ok");

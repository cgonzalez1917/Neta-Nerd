/* Headless checks for sign-in, unlocked tabs, and the sticky footer.
   Uses system Chrome through playwright-core. The harness mints ephemeral PINs. */

import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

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
const failures = [];

function fail(message) {
  failures.push(message);
  console.error("FAIL " + message);
}

function startHarness() {
  return new Promise(function (resolve, reject) {
    const child = spawn(process.execPath, ["scripts/auth-harness.mjs"], {
      cwd: root,
      stdio: ["ignore", "pipe", "pipe"]
    });
    let buffer = "";
    const timer = setTimeout(function () {
      child.kill();
      reject(new Error("harness did not start"));
    }, 20000);
    child.stdout.on("data", function (chunk) {
      buffer += chunk.toString();
      const line = buffer.split("\n").find(function (row) { return row.startsWith("AUTH_HARNESS "); });
      if (!line) return;
      clearTimeout(timer);
      resolve({ child: child, info: JSON.parse(line.slice("AUTH_HARNESS ".length)) });
    });
    child.stderr.on("data", function (chunk) { process.stderr.write(chunk); });
    child.on("exit", function (code) {
      if (code) reject(new Error("harness exited " + code));
    });
  });
}

async function layout(page, label) {
  const info = await page.evaluate(function () {
    const doc = document.documentElement;
    const footer = document.querySelector(".site-footer");
    const header = document.querySelector(".site-header");
    const exam = document.body.classList.contains("exam-driver");
    const overflowX = doc.scrollWidth - doc.clientWidth;
    if (exam) {
      const td = document.querySelector(".td");
      const box = td ? td.getBoundingClientRect() : null;
      return {
        exam: true,
        overflowX: overflowX,
        footerHidden: footer ? getComputedStyle(footer).display === "none" : false,
        headerHidden: header ? getComputedStyle(header).display === "none" : false,
        tdHeight: box ? Math.round(box.height) : 0,
        innerHeight: window.innerHeight,
        docSlack: doc.scrollHeight - doc.clientHeight
      };
    }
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
      exam: false,
      overflowX: overflowX,
      footerOk: footerOk,
      short: short,
      headerSticky: header ? getComputedStyle(header).position === "sticky" : false,
      scrollers: scrollers.filter(function (name) { return name.indexOf("td-") !== 0; })
    };
  });
  if (info.overflowX > 1) fail(label + " horizontal overflow " + info.overflowX);
  if (info.exam) {
    if (!info.footerHidden || !info.headerHidden) fail(label + " exam chrome still visible");
    if (Math.abs(info.tdHeight - info.innerHeight) > 2) fail(label + " exam shell height " + info.tdHeight + " vs " + info.innerHeight);
    if (info.docSlack > 2) fail(label + " exam document scrolls");
  } else {
    if (!info.footerOk) fail(label + " footer is not pinned on a short page or not at the document end");
    if (!info.headerSticky) fail(label + " header is not sticky");
    if (info.scrollers.length) fail(label + " inner scrollers: " + info.scrollers.join(", "));
  }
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

async function assertPadlock(page, signed, label) {
  const info = await page.evaluate(function () {
    function read(sel) {
      var el = document.querySelector(sel);
      if (!el) return null;
      var style = getComputedStyle(el);
      var rect = el.getBoundingClientRect();
      return {
        hidden: el.hasAttribute("hidden"),
        display: style.display,
        w: rect.width,
        h: rect.height,
        color: style.color
      };
    }
    return { closed: read(".lock-closed"), open: read(".lock-open") };
  });
  function shown(node) {
    return node && !node.hidden && node.display !== "none" && node.w > 1 && node.h > 1;
  }
  function gone(node) {
    return node && node.hidden && node.display === "none" && node.w < 1 && node.h < 1;
  }
  if (!info.closed || !info.open) {
    fail(label + " padlock missing");
    return;
  }
  if (signed) {
    if (!gone(info.closed)) fail(label + " closed padlock still visible " + JSON.stringify(info.closed));
    if (!shown(info.open)) fail(label + " open padlock not visible " + JSON.stringify(info.open));
    if (info.open.color !== "rgb(0, 229, 255)") fail(label + " open padlock color " + info.open.color);
  } else if (!shown(info.closed) || !gone(info.open)) {
    fail(label + " signed-out padlock " + JSON.stringify(info));
  }
}

async function signIn(page, user, pin, keypad) {
  await page.locator('[data-auth="sign-in"]').click();
  await page.locator(".auth-sheet").waitFor();
  await page.locator('.who-card[data-user="' + user + '"]').click();
  if (keypad) {
    for (const digit of pin) {
      await page.locator('.pin-pad button[data-pad="' + digit + '"]').click();
    }
    await page.locator('.auth-sheet button[type="submit"]').click();
  } else {
    for (const digit of pin.slice(0, -1)) await page.keyboard.press(digit);
    await page.keyboard.press("Backspace");
    await page.keyboard.press(pin[pin.length - 2] || pin[0]);
    await page.keyboard.press(pin[pin.length - 1]);
    const filled = await page.locator(".pin-cell.is-filled").count();
    if (filled !== pin.length) fail("keyboard PIN filled " + filled + " of " + pin.length);
    await page.locator(".pin-capture").focus();
    await page.keyboard.press("Enter");
  }
  await page.locator('[data-auth="badge"]').waitFor({ timeout: 10000 });
  const cookies = await page.context().cookies();
  if (!cookies.some(function (cookie) { return cookie.name === "neta_session" && cookie.httpOnly && cookie.secure; })) {
    fail("session cookie was not stored");
  }
}

async function missOne(page) {
  await gotoHash(page, "#/drills", "Start practice");
  await page.getByRole("button", { name: "10", exact: true }).click();
  await page.getByRole("button", { name: "Start practice" }).click();
  for (var attempt = 0; attempt < 8; attempt++) {
    await page.locator(".stem").waitFor();
    const stem = (await page.locator(".stem").innerText()).trim();
    const question = bank.find(function (row) { return row.question === stem; });
    if (!question) throw new Error("stem not in bank");
    const choiceTexts = await page.locator(".choice").evaluateAll(function (nodes) {
      return nodes.map(function (node) {
        const span = node.querySelector("span:last-child");
        return span ? span.textContent.trim() : "";
      });
    });
    const answer = String(question.choices[question.answer]).trim();
    const wrong = choiceTexts.findIndex(function (text) { return text !== answer; });
    if (wrong < 0) throw new Error("no wrong choice");
    await page.locator(".choice").nth(wrong).click();
    await page.getByRole("button", { name: "Check answer" }).click();
    if (await page.locator(".feedback.bad").count()) return question;
    const next = page.getByRole("button", { name: "Next" });
    if (!(await next.count())) break;
    await next.click();
  }
  throw new Error("could not record a miss");
}

async function runViewport(browser, base, pins, spec) {
  const context = await browser.newContext({
    viewport: { width: spec.width, height: spec.height },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  const errors = [];
  let auth401 = 0;
  page.on("pageerror", function (err) { errors.push(String(err)); });
  page.on("console", function (msg) {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (text.indexOf("401") >= 0) { auth401 += 1; return; }
    errors.push(text);
  });
  const tag = spec.name;
  await page.goto(base + "#/", { waitUntil: "domcontentloaded" });
  await page.locator("h1", { hasText: "Field desk" }).waitFor();
  await layout(page, tag + " home signed out");
  const signInBox = await page.locator('[data-auth="sign-in"]').boundingBox();
  if (!signInBox) fail(tag + " missing sign in");
  else if (signInBox.x < 0 || signInBox.x + signInBox.width > spec.width + 1 || signInBox.y < 0) {
    fail(tag + " sign in clipped " + JSON.stringify(signInBox));
  }
  const metaDisplay = await page.locator(".header-meta").evaluate(function (el) { return getComputedStyle(el).display; });
  if (spec.width <= 640 && metaDisplay !== "none") fail(tag + " II–IV still visible");
  if (spec.width > 640 && metaDisplay === "none") fail(tag + " II–IV hidden on desktop");
  const signedOutNav = await page.locator(".site-nav a:visible").count();
  if (signedOutNav !== 5) fail(tag + " signed-out nav count " + signedOutNav);
  if (await page.locator("text=Angelo's desk").count()) fail(tag + " signed-out home shows the desk");
  await assertPadlock(page, false, tag + " home signed out");
  await shot(page, "home-signed-out-" + tag);

  await page.locator('[data-auth="sign-in"]').click();
  await page.locator(".auth-sheet").waitFor();
  await page.locator('.who-card[data-user="angelo"]').click();
  const sheet = await page.locator(".auth-sheet").boundingBox();
  if (!sheet) fail(tag + " modal missing");
  else if (spec.width <= 640) {
    if (Math.abs(sheet.y + sheet.height - spec.height) > 3) fail(tag + " sheet not on the bottom " + JSON.stringify(sheet));
    if (sheet.x > 1 || sheet.width < spec.width - 2) fail(tag + " sheet not full width " + JSON.stringify(sheet));
  } else {
    const center = sheet.x + sheet.width / 2;
    if (Math.abs(center - spec.width / 2) > 40) fail(tag + " modal not centered " + JSON.stringify(sheet));
  }
  await layout(page, tag + " modal open");
  await shot(page, "modal-" + tag);
  await page.keyboard.press("Escape");
  await page.waitForFunction(function () { return document.querySelector(".auth-layer").hidden; });

  if (spec.width === 1280) {
    await page.locator('[data-auth="sign-in"]').click();
    await page.locator('.who-card[data-user="angelo"]').click();
    await page.keyboard.press("1");
    await page.keyboard.press("2");
    await page.keyboard.press("3");
    await page.keyboard.press("4");
    await page.locator(".pin-capture").focus();
    await page.keyboard.press("Enter");
    await page.locator(".auth-error", { hasText: "does not match" }).waitFor();
    await page.keyboard.press("Escape");
  }

  await signIn(page, "angelo", pins.angelo, spec.width <= 640);
  const badge = (await page.locator('[data-auth="badge"]').innerText()).trim();
  if (badge !== "ANGELO") fail(tag + " badge " + badge);
  const badgeBg = await page.locator('[data-auth="badge"]').evaluate(function (el) { return getComputedStyle(el).backgroundColor; });
  if (badgeBg !== "rgb(254, 89, 54)") fail(tag + " angelo badge color " + badgeBg);
  await assertPadlock(page, true, tag + " signed in");
  const nav = await page.evaluate(function () {
    const links = Array.from(document.querySelectorAll(".site-nav a")).filter(function (a) { return !a.hidden; });
    const tops = links.map(function (a) { return Math.round(a.getBoundingClientRect().top); });
    const first = tops[0];
    return {
      labels: links.map(function (a) { return a.textContent.replace(/\s+/g, " ").trim(); }),
      row1: tops.filter(function (top) { return Math.abs(top - first) < 3; }).length,
      row2: tops.filter(function (top) { return top > first + 8; }).length
    };
  });
  if (nav.labels.join("|") !== "Home|Drills|Studying|Manuals|Tools|Tutor|Progress") {
    fail(tag + " nav labels " + nav.labels.join("|"));
  }
  if (spec.width <= 640) {
    if (nav.row1 !== 5 || nav.row2 !== 2) fail(tag + " mobile rows " + nav.row1 + "/" + nav.row2);
  } else if (nav.row2 !== 0 || nav.row1 !== 7) {
    fail(tag + " desktop rows " + nav.row1 + "/" + nav.row2);
  }
  const headerOverflow = await page.locator(".header-in").evaluate(function (el) {
    const box = el.getBoundingClientRect();
    return box.right > window.innerWidth + 1 || el.scrollWidth > el.clientWidth + 1;
  });
  if (headerOverflow) fail(tag + " header overflows");
  await page.locator("text=Angelo's desk").waitFor();
  await layout(page, tag + " home signed in");
  await shot(page, "home-signed-in-" + tag);

  await gotoHash(page, "#/manuals", "Public equipment manuals");
  if (!(await page.locator("text=Example Substation").count())) fail(tag + " missing example job");
  if (await page.locator("text=members-only area").count()) fail(tag + " old manuals copy still showing");
  await assertPadlock(page, true, tag + " manuals signed in");
  await layout(page, tag + " manuals");
  await shot(page, "manuals-signed-in-" + tag);

  await gotoHash(page, "#/tutor", "Part 2");
  if (!(await page.locator("text=NEC 2023").count())) fail(tag + " tutor disclaimer missing");
  await layout(page, tag + " tutor");
  await shot(page, "tutor-" + tag);

  const missed = await missOne(page);
  await layout(page, tag + " run");
  await shot(page, "run-" + tag);
  await gotoHash(page, "#/progress", missed.id);
  if (!(await page.locator("text=Re-drill missed").count())) fail(tag + " re-drill missing");
  await layout(page, tag + " progress");
  await shot(page, "progress-" + tag);
  await page.getByRole("button", { name: "Re-drill missed" }).click();
  await page.waitForFunction(function () { return location.hash.indexOf("#/run") === 0; });
  await page.locator(".stem").waitFor();
  const rerun = await page.locator(".meta").first().innerText();
  if (rerun.indexOf("Missed review") < 0) fail(tag + " re-drill mode " + rerun);

  const routes = [
    ["#/drills", "Practice the test"],
    ["#/study", "Study"],
    ["#/tools", "Field tools"],
    ["#/math", "Math"],
    ["#/about", "About these drills"],
    ["#/mock", "Mock exam"]
  ];
  for (const pair of routes) {
    await gotoHash(page, pair[0], pair[1]);
    await layout(page, tag + " " + pair[0]);
  }
  await page.evaluate(function () { window.scrollTo(0, document.documentElement.scrollHeight); });
  await layout(page, tag + " mock scrolled");
  if (spec.width === 2560) await shot(page, "mock-setup-2560x1440");

  await gotoHash(page, "#/math", "Math cheat sheet");
  await page.waitForSelector("h1");
  await page.evaluate(function () { window.scrollTo(0, document.documentElement.scrollHeight); });
  await page.waitForTimeout(100);
  await layout(page, tag + " math bottom");
  if (spec.width === 2560) await shot(page, "math-bottom-2560x1440");

  await gotoHash(page, "#/mock", "Start practice exam");
  await page.getByRole("button", { name: "Half", exact: false }).click();
  await page.getByRole("button", { name: "Start practice exam" }).click();
  await page.locator(".td").waitFor();
  await layout(page, tag + " mock run");
  if (spec.width === 1280) await shot(page, "mock-run-1280x720");

  await page.evaluate(function () { location.hash = "#/"; });
  await page.locator('[data-auth="sign-out"]').click();
  await page.locator('[data-auth="sign-in"]').waitFor();
  await gotoHash(page, "#/tutor", "Sign in to open the study tutor");
  await layout(page, tag + " tutor gate");
  await gotoHash(page, "#/progress", "Sign in to open your missed-question log");
  await gotoHash(page, "#/manuals", "Public equipment manuals");
  if (await page.locator("text=#24-1048").count()) fail(tag + " job numbers visible signed out");
  if (await page.locator("text=members-only area").count()) fail(tag + " old manuals copy after sign-out");
  await assertPadlock(page, false, tag + " manuals signed out");
  await layout(page, tag + " manuals signed out");
  await shot(page, "manuals-signed-out-" + tag);
  const lockedNav = await page.locator(".site-nav a:visible").count();
  if (lockedNav !== 5) fail(tag + " nav after sign-out " + lockedNav);

  if (spec.width === 1280) {
    await signIn(page, "cristian", pins.cristian, false);
    const cristianBg = await page.locator('[data-auth="badge"]').evaluate(function (el) { return getComputedStyle(el).backgroundColor; });
    if ((await page.locator('[data-auth="badge"]').innerText()).trim() !== "CRISTIAN") fail("cristian badge text");
    if (cristianBg !== "rgb(0, 228, 254)") fail("cristian badge color " + cristianBg);
    await gotoHash(page, "#/progress", "No missed questions yet");
    await page.waitForSelector("h1");
    const leaked = await page.locator("text=" + missed.id).count();
    if (leaked) fail("cristian saw angelo miss " + missed.id);
    if (!(await page.locator("text=No missed questions yet").count())) fail("cristian progress was not empty");
    await shot(page, "progress-cristian-1280x720");
    const stored = await page.evaluate(function () {
      return {
        angelo: localStorage.getItem("neta_progress_v1:angelo"),
        cristian: localStorage.getItem("neta_progress_v1:cristian")
      };
    });
    if (!stored.angelo || stored.angelo.indexOf(missed.id) < 0) fail("angelo log missing the miss");
    if (stored.cristian && stored.cristian.indexOf(missed.id) >= 0) fail("cristian log contains angelo miss");
  }

  if (spec.width === 1280) {
    if (auth401 !== 1) fail(tag + " expected the wrong-PIN 401, saw " + auth401);
  } else if (auth401) fail(tag + " unexpected 401 x" + auth401);
  if (errors.length) fail(tag + " console/page errors: " + errors.join(" | "));
  await context.close();
}

const started = await startHarness();
const base = "http://localhost:" + started.info.port + "/";
console.log("harness " + base);
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/local/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"]
});

try {
  for (const spec of viewports) {
    console.log("viewport " + spec.name);
    await runViewport(browser, base, started.info, spec);
  }
} finally {
  await browser.close();
  started.child.kill();
}

if (failures.length) {
  console.error(failures.length + " failure(s)");
  process.exit(1);
}
console.log("e2e ok");

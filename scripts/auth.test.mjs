import assert from "node:assert/strict";
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { before, beforeEach, test } from "node:test";
import { onRequestPost as loginRoute } from "../functions/api/auth/login.js";
import { onRequestPost as logoutRoute } from "../functions/api/auth/logout.js";
import { onRequestGet as meRoute } from "../functions/api/auth/me.js";
import { mintSession, pbkdf2HashPin, readSession, resetAuthForTests } from "../functions/api/auth/_lib.js";

let env;
let angeloPin;
let cristianPin;

function randomPin() {
  const n = randomBytes(4).readUInt32BE(0) % 900000 + 100000;
  return String(n);
}

function nodeHash(pin) {
  const salt = randomBytes(16);
  const hash = pbkdf2Sync(pin, salt, 100000, 32, "sha256");
  return "pbkdf2:100000:" + salt.toString("hex") + ":" + hash.toString("hex");
}

before(async () => {
  angeloPin = randomPin();
  cristianPin = randomPin();
  env = {
    PIN_HASH_ANGELO: nodeHash(angeloPin),
    PIN_HASH_CRISTIAN: await pbkdf2HashPin(cristianPin),
    SESSION_SECRET: randomBytes(32).toString("hex")
  };
});

beforeEach(() => {
  resetAuthForTests();
});

function post(body, headers) {
  return new Request("https://neta-nerd.test/api/auth/login", {
    method: "POST",
    headers: Object.assign({ "content-type": "application/json" }, headers || {}),
    body: JSON.stringify(body)
  });
}

function ctx(request, useEnv) {
  return { request: request, env: useEnv === undefined ? env : useEnv };
}

async function login(body, headers, useEnv) {
  return loginRoute(ctx(post(body, headers), useEnv));
}

function cookieHeader(response) {
  const list = typeof response.headers.getSetCookie === "function"
    ? response.headers.getSetCookie()
    : [response.headers.get("set-cookie") || ""];
  return list[0] || "";
}

function cookiePair(header) {
  return header.split(";")[0];
}

test("login accepts a Node pbkdf2 hash and sets the session cookie", async () => {
  const res = await login({ user: "angelo", pin: angeloPin }, { "cf-connecting-ip": "203.0.113.10" });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { authenticated: true, user: "angelo" });
  const cookie = cookieHeader(res);
  assert.match(cookie, /^neta_session=[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+;/);
  assert.match(cookie, /Path=\//);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Max-Age=2592000/);
  const me = await meRoute(ctx(new Request("https://neta-nerd.test/api/auth/me", {
    headers: { cookie: cookiePair(cookie) }
  })));
  assert.equal(me.status, 200);
  assert.deepEqual(await me.json(), { authenticated: true, user: "angelo" });
});

test("login accepts the Web Crypto hash for Cristian", async () => {
  const res = await login({ user: "cristian", pin: cristianPin }, { "cf-connecting-ip": "203.0.113.11" });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { authenticated: true, user: "cristian" });
});

test("wrong PIN is 401 and a PIN does not cross users", async () => {
  const wrong = await login({ user: "angelo", pin: cristianPin }, { "cf-connecting-ip": "203.0.113.12" });
  assert.equal(wrong.status, 401);
  const body = await wrong.json();
  assert.equal(body.error, "invalid_pin");
  assert.equal(body.message, "That PIN does not match.");
  assert.equal(JSON.stringify(body).includes(cristianPin), false);
  const cross = await login({ user: "cristian", pin: angeloPin }, { "cf-connecting-ip": "203.0.113.13" });
  assert.equal(cross.status, 401);
});

test("invalid user or PIN shape is 400 and is not a successful sign-in", async () => {
  const cases = [
    { user: "bob", pin: "1234" },
    { user: "Angelo", pin: angeloPin },
    { user: "angelo", pin: "123" },
    { user: "angelo", pin: "1234567" },
    { user: "angelo", pin: "12ab" },
    { user: "angelo", pin: 123456 },
    {}
  ];
  for (const body of cases) {
    const res = await login(body, { "cf-connecting-ip": "203.0.113.14" });
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.equal((await res.json()).error, "invalid_request");
  }
  const empty = await loginRoute(ctx(new Request("https://neta-nerd.test/api/auth/login", { method: "POST", body: "" })));
  assert.equal(empty.status, 400);
});

test("missing or empty secrets are 503 and never sign anyone in", async () => {
  const bodies = [
    {},
    { SESSION_SECRET: "", PIN_HASH_ANGELO: "", PIN_HASH_CRISTIAN: "" },
    { SESSION_SECRET: env.SESSION_SECRET, PIN_HASH_ANGELO: env.PIN_HASH_ANGELO, PIN_HASH_CRISTIAN: "" },
    { SESSION_SECRET: env.SESSION_SECRET, PIN_HASH_ANGELO: "pbkdf2:100000:abcd:abcd", PIN_HASH_CRISTIAN: env.PIN_HASH_CRISTIAN },
    { SESSION_SECRET: "   ", PIN_HASH_ANGELO: env.PIN_HASH_ANGELO, PIN_HASH_CRISTIAN: env.PIN_HASH_CRISTIAN }
  ];
  for (const useEnv of bodies) {
    const res = await login({ user: "angelo", pin: angeloPin }, { "cf-connecting-ip": "203.0.113.15" }, useEnv);
    assert.equal(res.status, 503);
    assert.deepEqual(await res.json(), {
      error: "auth_not_configured",
      message: "Sign-in is not configured yet."
    });
  }
});

test("five failures in the window lock that IP and user", async () => {
  const headers = { "cf-connecting-ip": "198.51.100.20" };
  for (let i = 0; i < 4; i++) {
    const res = await login({ user: "angelo", pin: "000000" }, headers);
    assert.equal(res.status, 401);
  }
  const locked = await login({ user: "angelo", pin: "000000" }, headers);
  assert.equal(locked.status, 429);
  const body = await locked.json();
  assert.equal(body.error, "rate_limited");
  assert.equal(typeof body.retryAfterSec, "number");
  assert.ok(body.retryAfterSec > 0);
  assert.match(locked.headers.get("retry-after") || "", /^\d+$/);
  const still = await login({ user: "angelo", pin: angeloPin }, headers);
  assert.equal(still.status, 429);
  const otherUser = await login({ user: "cristian", pin: cristianPin }, headers);
  assert.equal(otherUser.status, 200);
  const otherIp = await login({ user: "angelo", pin: angeloPin }, { "cf-connecting-ip": "198.51.100.21" });
  assert.equal(otherIp.status, 200);
});

test("a successful sign-in clears the failure count", async () => {
  const headers = { "cf-connecting-ip": "198.51.100.30" };
  for (let i = 0; i < 4; i++) {
    assert.equal((await login({ user: "angelo", pin: "111111" }, headers)).status, 401);
  }
  assert.equal((await login({ user: "angelo", pin: angeloPin }, headers)).status, 200);
  assert.equal((await login({ user: "angelo", pin: "111111" }, headers)).status, 401);
});

test("me rejects a missing, bad, expired, or not-yet-valid cookie", async () => {
  const missing = await meRoute(ctx(new Request("https://neta-nerd.test/api/auth/me")));
  assert.deepEqual(await missing.json(), { authenticated: false });

  const garbage = await meRoute(ctx(new Request("https://neta-nerd.test/api/auth/me", {
    headers: { cookie: "neta_session=aaaa.bbbb" }
  })));
  assert.deepEqual(await garbage.json(), { authenticated: false });

  const now = Math.floor(Date.now() / 1000);
  const good = await mintSession("cristian", env.SESSION_SECRET, now);
  const flipped = good.slice(0, -1) + (good.endsWith("a") ? "b" : "a");
  const tampered = await meRoute(ctx(new Request("https://neta-nerd.test/api/auth/me", {
    headers: { cookie: "neta_session=" + flipped }
  })));
  assert.deepEqual(await tampered.json(), { authenticated: false });

  const [body] = good.split(".");
  const payload = JSON.parse(Buffer.from(body.replace(/-/g, "+").replace(/_/g, "/"), "base64url").toString());
  payload.u = "angelo";
  const swappedBody = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const swapped = await meRoute(ctx(new Request("https://neta-nerd.test/api/auth/me", {
    headers: { cookie: "neta_session=" + swappedBody + "." + good.split(".")[1] }
  })));
  assert.deepEqual(await swapped.json(), { authenticated: false });

  const expiredTok = await mintSession("angelo", env.SESSION_SECRET, now - 40 * 24 * 60 * 60);
  const expired = await meRoute(ctx(new Request("https://neta-nerd.test/api/auth/me", {
    headers: { cookie: "neta_session=" + expiredTok }
  })));
  assert.deepEqual(await expired.json(), { authenticated: false });

  const futureTok = await mintSession("angelo", env.SESSION_SECRET, now + 5 * 24 * 60 * 60);
  const future = await meRoute(ctx(new Request("https://neta-nerd.test/api/auth/me", {
    headers: { cookie: "neta_session=" + futureTok }
  })));
  assert.deepEqual(await future.json(), { authenticated: false });

  const noSecret = await meRoute(ctx(new Request("https://neta-nerd.test/api/auth/me", {
    headers: { cookie: "neta_session=" + good }
  }), {}));
  assert.deepEqual(await noSecret.json(), { authenticated: false });

  const direct = await readSession(good, env.SESSION_SECRET, now);
  assert.deepEqual(direct, { authenticated: true, user: "cristian" });
});

test("logout clears the session cookie", async () => {
  const res = await logoutRoute();
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { authenticated: false });
  const cookie = cookieHeader(res);
  assert.match(cookie, /^neta_session=;/);
  assert.match(cookie, /Max-Age=0/);
  assert.match(cookie, /Path=\//);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);
});

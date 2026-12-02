/* PIN sign-in for Cloudflare Pages Functions.
   Pages secrets (encrypt them; never commit the values):
     PIN_HASH_ANGELO
     PIN_HASH_CRISTIAN
     SESSION_SECRET
   Hash format: pbkdf2:100000:<hex-salt>:<hex-hash>
     salt is 16 random bytes, hash is PBKDF2-SHA256 of the PIN, 100000 iterations, 32 bytes.
   One-line hash (do not commit the output):
     node -e 'const c=require("crypto");const pin=process.argv[1];const s=c.randomBytes(16);const h=c.pbkdf2Sync(pin,s,100000,32,"sha256");console.log("pbkdf2:100000:"+s.toString("hex")+":"+h.toString("hex"))' 'YOUR_PIN'
   One-line session secret:
     node -e 'console.log(require("crypto").randomBytes(32).toString("hex"))'
   Session cookie: neta_session=<base64url(payload)>.<base64url(hmac)>; payload is {"u","exp"}. */

const ITERATIONS = 100000;
const HASH_BITS = 256;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;
const SESSION_SECS = 30 * 24 * 60 * 60;
const COOKIE = "neta_session";
const USERS = { angelo: "PIN_HASH_ANGELO", cristian: "PIN_HASH_CRISTIAN" };
const HASH_RE = /^pbkdf2:100000:([0-9a-f]{32}):([0-9a-f]{64})$/i;
const enc = new TextEncoder();
const dec = new TextDecoder();

const buckets = new Map();

export function resetAuthForTests() {
  buckets.clear();
}

function present(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function hashConfigured(value) {
  return present(value) && HASH_RE.test(value.trim());
}

export function authConfigured(env) {
  if (!env) return false;
  return present(env.SESSION_SECRET) && hashConfigured(env.PIN_HASH_ANGELO) && hashConfigured(env.PIN_HASH_CRISTIAN);
}

function json(status, body, extra) {
  const headers = new Headers();
  headers.set("content-type", "application/json; charset=utf-8");
  headers.set("cache-control", "no-store");
  headers.set("x-content-type-options", "nosniff");
  if (extra) {
    Object.keys(extra).forEach(function (key) {
      headers.append(key, extra[key]);
    });
  }
  return new Response(JSON.stringify(body), { status: status, headers: headers });
}

function notConfigured() {
  return json(503, { error: "auth_not_configured", message: "Sign-in is not configured yet." });
}

function clientIp(request) {
  const cf = request.headers.get("cf-connecting-ip");
  if (cf && cf.trim()) return cf.trim().slice(0, 80);
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0].trim();
    if (first) return first.slice(0, 80);
  }
  return "local";
}

function bucketKey(ip, user) {
  return ip + "\n" + user;
}

function lockLeft(bucket, now) {
  return Math.max(1, Math.ceil((bucket.start + WINDOW_MS - now) / 1000));
}

function rateState(ip, user, now) {
  const key = bucketKey(ip, user);
  const bucket = buckets.get(key);
  if (!bucket) return { limited: false, key: key };
  if (now - bucket.start >= WINDOW_MS) {
    buckets.delete(key);
    return { limited: false, key: key };
  }
  if (bucket.fails >= MAX_FAILS) {
    return { limited: true, key: key, retryAfterSec: lockLeft(bucket, now) };
  }
  return { limited: false, key: key, bucket: bucket };
}

function noteFailure(ip, user, now) {
  const state = rateState(ip, user, now);
  if (state.limited) return state;
  const key = state.key;
  let bucket = state.bucket;
  if (!bucket) bucket = { start: now, fails: 0 };
  bucket.fails += 1;
  buckets.set(key, bucket);
  if (bucket.fails >= MAX_FAILS) {
    return { limited: true, retryAfterSec: lockLeft(bucket, now) };
  }
  return { limited: false };
}

function clearFailures(ip, user) {
  buckets.delete(bucketKey(ip, user));
}

function rateLimited(sec) {
  const retryAfterSec = Math.max(1, sec | 0);
  return json(429, {
    error: "rate_limited",
    retryAfterSec: retryAfterSec,
    message: "Too many tries. Try again in " + retryAfterSec + " seconds."
  }, { "retry-after": String(retryAfterSec) });
}

export function timingSafeEqualBytes(a, b) {
  const left = a instanceof Uint8Array ? a : new Uint8Array(0);
  const right = b instanceof Uint8Array ? b : new Uint8Array(0);
  if (left.length === 0 || left.length !== right.length) {
    const n = Math.max(left.length, right.length, 32);
    let sink = 1;
    for (let i = 0; i < n; i++) sink |= (left[i] || 0) ^ (right[i] || 0);
    void sink;
    return false;
  }
  const subtle = globalThis.crypto && crypto.subtle;
  if (subtle && typeof subtle.timingSafeEqual === "function") return subtle.timingSafeEqual(left, right);
  let diff = 0;
  for (let i = 0; i < left.length; i++) diff |= left[i] ^ right[i];
  return diff === 0;
}

function hex(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i++) out += bytes[i].toString(16).padStart(2, "0");
  return out;
}

function unhex(text) {
  const out = new Uint8Array(text.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(text.slice(i * 2, i * 2 + 2), 16);
  return out;
}

async function derive(pin, salt, bits) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
  const derived = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    hash: "SHA-256",
    salt: salt,
    iterations: ITERATIONS
  }, key, bits);
  return new Uint8Array(derived);
}

export async function pbkdf2HashPin(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(pin, salt, HASH_BITS);
  return "pbkdf2:" + ITERATIONS + ":" + hex(salt) + ":" + hex(hash);
}

function parseStored(stored) {
  if (!present(stored)) return null;
  const match = HASH_RE.exec(stored.trim());
  if (!match) return null;
  return { salt: unhex(match[1]), hash: unhex(match[2]) };
}

async function pinMatches(pin, stored) {
  const parsed = parseStored(stored);
  const salt = parsed ? parsed.salt : crypto.getRandomValues(new Uint8Array(16));
  const expected = parsed ? parsed.hash : new Uint8Array(HASH_BITS / 8);
  const actual = await derive(pin, salt, expected.length * 8);
  if (!parsed) {
    timingSafeEqualBytes(actual, actual);
    return false;
  }
  return timingSafeEqualBytes(actual, expected);
}

function b64url(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromB64url(text) {
  if (typeof text !== "string" || !text || !/^[A-Za-z0-9_-]+$/.test(text)) return null;
  const pad = text.length % 4 === 0 ? "" : "=".repeat(4 - (text.length % 4));
  try {
    const bin = atob(text.replace(/-/g, "+").replace(/_/g, "/") + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch (e) {
    return null;
  }
}

async function hmac(message, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret.trim()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return new Uint8Array(sig);
}

export async function mintSession(user, secret, nowSec) {
  const exp = nowSec + SESSION_SECS;
  const payload = JSON.stringify({ u: user, exp: exp });
  const body = b64url(enc.encode(payload));
  const sig = await hmac(body, secret);
  return body + "." + b64url(sig);
}

export async function readSession(token, secret, nowSec) {
  const fail = { authenticated: false };
  if (!present(secret) || typeof token !== "string" || !token) return fail;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return fail;
  const provided = fromB64url(parts[1]);
  const expected = await hmac(parts[0], secret);
  if (!timingSafeEqualBytes(provided, expected)) return fail;
  const raw = fromB64url(parts[0]);
  if (!raw) return fail;
  let data;
  try { data = JSON.parse(dec.decode(raw)); }
  catch (e) { return fail; }
  if (!data || (data.u !== "angelo" && data.u !== "cristian")) return fail;
  if (typeof data.exp !== "number" || !Number.isFinite(data.exp)) return fail;
  if (data.exp < nowSec) return fail;
  if (data.exp > nowSec + 31 * 24 * 60 * 60) return fail;
  return { authenticated: true, user: data.u };
}

function cookieHeader(token, maxAge) {
  return COOKIE + "=" + token + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" + maxAge;
}

export function readCookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  const parts = raw.split(";");
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    if (part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim();
  }
  return "";
}

export async function login(context) {
  const env = context.env || {};
  if (!authConfigured(env)) return notConfigured();
  const request = context.request;
  let data;
  try {
    const text = await request.text();
    if (!text || text.length > 2000) throw new Error("body");
    data = JSON.parse(text);
  } catch (e) {
    return json(400, { error: "invalid_request", message: "Enter a name and a 4 to 6 digit PIN." });
  }
  const user = data && data.user;
  const pin = data && data.pin;
  if ((user !== "angelo" && user !== "cristian") || typeof pin !== "string" || !/^\d{4,6}$/.test(pin)) {
    return json(400, { error: "invalid_request", message: "Enter a name and a 4 to 6 digit PIN." });
  }
  const now = Date.now();
  const ip = clientIp(request);
  const gate = rateState(ip, user, now);
  if (gate.limited) return rateLimited(gate.retryAfterSec);
  const stored = env[USERS[user]];
  let match = false;
  try { match = await pinMatches(pin, stored); }
  catch (e) {
    return json(500, { error: "server_error", message: "Sign-in failed. Try again." });
  }
  if (!match) {
    const failed = noteFailure(ip, user, now);
    if (failed.limited) return rateLimited(failed.retryAfterSec);
    return json(401, { error: "invalid_pin", message: "That PIN does not match." });
  }
  clearFailures(ip, user);
  try {
    const token = await mintSession(user, env.SESSION_SECRET, Math.floor(now / 1000));
    return json(200, { authenticated: true, user: user }, { "set-cookie": cookieHeader(token, SESSION_SECS) });
  } catch (e) {
    return json(500, { error: "server_error", message: "Sign-in failed. Try again." });
  }
}

export async function me(context) {
  const env = context.env || {};
  const token = readCookie(context.request, COOKIE);
  if (!present(env.SESSION_SECRET) || !token) return json(200, { authenticated: false });
  try {
    const session = await readSession(token, env.SESSION_SECRET, Math.floor(Date.now() / 1000));
    if (!session.authenticated) return json(200, { authenticated: false });
    return json(200, { authenticated: true, user: session.user });
  } catch (e) {
    return json(200, { authenticated: false });
  }
}

export async function logout() {
  return json(200, { authenticated: false }, { "set-cookie": cookieHeader("", 0) });
}

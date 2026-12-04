/* Local static site plus the Pages auth functions.
   Prints one JSON line, AUTH_HARNESS {...}, with ephemeral test PINs.
   Those PINs are generated in this process. They are not secrets and not committed. */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { onRequestPost as login } from "../functions/api/auth/login.js";
import { onRequestGet as me } from "../functions/api/auth/me.js";
import { onRequestPost as logout } from "../functions/api/auth/logout.js";
import { pbkdf2HashPin } from "../functions/api/auth/_lib.js";
import { onRequestGet as progressGet, onRequestPost as progressPost } from "../functions/api/progress/index.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT) || 8787;

function randomPin() {
  return String(100000 + (randomBytes(3).readUIntBE(0, 3) % 900000));
}

const angelo = randomPin();
const cristian = randomPin();
function memoryKv() {
  const rows = new Map();
  return {
    async get(key, type) {
      const row = rows.get(key);
      if (!row) return null;
      if (type === "json") return JSON.parse(JSON.stringify(row));
      return JSON.stringify(row);
    },
    async put(key, value) {
      rows.set(key, JSON.parse(value));
    }
  };
}

const env = {
  PIN_HASH_ANGELO: await pbkdf2HashPin(angelo),
  PIN_HASH_CRISTIAN: await pbkdf2HashPin(cristian),
  SESSION_SECRET: randomBytes(32).toString("hex"),
  TUTOR_JOBS: memoryKv()
};

const handlers = {
  "POST /api/auth/login": login,
  "GET /api/auth/me": me,
  "POST /api/auth/logout": logout,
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

async function sendFile(res, full) {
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

const server = http.createServer(async function (req, res) {
  const url = new URL(req.url || "/", "http://localhost");
  const key = req.method + " " + url.pathname;
  try {
    if (url.pathname === "/api/tutor/ask" && req.method === "POST") {
      res.writeHead(204);
      res.end();
      return;
    }
    if (url.pathname === "/api/news" && req.method === "GET") {
      const body = fs.readFileSync(path.join(root, "data/news.json"));
      res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      res.end(body);
      return;
    }
    const handler = handlers[key];
    if (handler) {
      const body = req.method === "GET" || req.method === "HEAD" ? undefined : await readBody(req);
      const headers = new Headers();
      Object.keys(req.headers).forEach(function (name) {
        const value = req.headers[name];
        if (Array.isArray(value)) value.forEach(function (item) { headers.append(name, item); });
        else if (value != null) headers.set(name, value);
      });
      const request = new Request("http://localhost" + url.pathname, {
        method: req.method,
        headers: headers,
        body: body && body.length ? body : undefined
      });
      const response = await handler({ request: request, env: env });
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
    await sendFile(res, full);
  } catch (err) {
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end("Harness error");
  }
});

server.listen(port, "127.0.0.1", function () {
  console.log("AUTH_HARNESS " + JSON.stringify({
    port: port,
    angelo: angelo,
    cristian: cristian
  }));
});

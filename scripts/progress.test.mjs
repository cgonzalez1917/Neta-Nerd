import assert from "node:assert/strict";
import http from "node:http";
import { after, before, test } from "node:test";
import { randomBytes } from "node:crypto";
import { mintSession } from "../functions/api/auth/_lib.js";
import { onRequestGet as progressGet, onRequestPost as progressPost } from "../functions/api/progress/index.js";
import { MISS_CAP, QUIZ_CAP, tutorProgress } from "../functions/api/progress/_lib.js";
import { onRequestPost as askRoute } from "../functions/api/tutor/ask.js";

const secret = randomBytes(32).toString("hex");

function memoryKv() {
  const rows = new Map();
  const puts = [];
  return {
    rows: rows,
    puts: puts,
    async get(key, type) {
      const row = rows.get(key);
      if (!row) return null;
      if (type === "json") return JSON.parse(JSON.stringify(row.value));
      return JSON.stringify(row.value);
    },
    async put(key, value, opts) {
      puts.push({ key: key, opts: opts === undefined ? null : opts });
      rows.set(key, { value: JSON.parse(value) });
    }
  };
}

function listen(handler) {
  const server = http.createServer(handler);
  return new Promise(function (resolve) {
    server.listen(0, "127.0.0.1", function () { resolve(server); });
  });
}

let jobs;
let progressNs;
let webhook;
let env;

before(async () => {
  jobs = memoryKv();
  progressNs = memoryKv();
  const seen = [];
  webhook = await listen(function (req, res) {
    const chunks = [];
    req.on("data", function (chunk) { chunks.push(chunk); });
    req.on("end", function () {
      seen.push(JSON.parse(Buffer.concat(chunks).toString() || "{}"));
      res.writeHead(200, { "content-type": "application/json" });
      res.end("{}");
    });
  });
  webhook.seen = seen;
  const port = webhook.address().port;
  env = {
    SESSION_SECRET: secret,
    TUTOR_JOBS: jobs,
    TUTOR_CALLBACK_SECRET: "progress-callback",
    TUTOR_WEBHOOK_URL_ANGELO: "http://127.0.0.1:" + port + "/hook",
    TUTOR_WEBHOOK_KEY_ANGELO: "angelo-key",
    TUTOR_WEBHOOK_URL_CRISTIAN: "http://127.0.0.1:" + port + "/hook",
    TUTOR_WEBHOOK_KEY_CRISTIAN: "cristian-key"
  };
});

after(async () => {
  if (webhook) await new Promise(function (resolve) { webhook.close(resolve); });
});

async function tokenFor(user) {
  return mintSession(user, secret, Math.floor(Date.now() / 1000));
}

function isolated() {
  const kv = memoryKv();
  return { kv: kv, useEnv: Object.assign({}, env, { TUTOR_JOBS: kv }) };
}

async function call(route, method, body, user, useEnv) {
  const headers = { "content-type": "application/json" };
  if (user) headers.cookie = "neta_session=" + await tokenFor(user);
  const request = new Request("https://neta-nerd.test/api/progress", {
    method: method,
    headers: headers,
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body)
  });
  return route({ request: request, env: useEnv || env });
}

function miss(id, extra) {
  return Object.assign({
    questionId: id,
    question: "Question " + id,
    topic: "Insulation Resistance",
    table: "ATS 7.15.1",
    userAnswer: "1.0",
    correctAnswer: "2.0",
    timestamp: 1_700_000_000_000,
    mode: "practice"
  }, extra || {});
}

function quiz(id, day, score, total) {
  return {
    id: id,
    date: new Date(Date.UTC(2024, 0, day)).toISOString(),
    score: score,
    total: total,
    mode: "timed",
    topics: ["Insulation Resistance"]
  };
}

test("signed-out progress routes are 401", async () => {
  const getRes = await call(progressGet, "GET");
  assert.equal(getRes.status, 401);
  assert.deepEqual(await getRes.json(), { error: "unauthorized" });
  const postRes = await call(progressPost, "POST", { quizzes: [], missed: [], topicStats: {} });
  assert.equal(postRes.status, 401);
  assert.deepEqual(await postRes.json(), { error: "unauthorized" });
  const bare = await progressGet({
    request: new Request("https://neta-nerd.test/api/progress"),
    env: {}
  });
  assert.equal(bare.status, 401);
});

test("missing KV fails closed with 503", async () => {
  const getRes = await call(progressGet, "GET", undefined, "angelo", { SESSION_SECRET: secret });
  assert.equal(getRes.status, 503);
  assert.deepEqual(await getRes.json(), { error: "progress_not_configured" });
  const postRes = await call(progressPost, "POST", { missed: [] }, "cristian", { SESSION_SECRET: secret });
  assert.equal(postRes.status, 503);
  assert.deepEqual(await postRes.json(), { error: "progress_not_configured" });
});

test("empty progress and a saved record stay on the session user", async () => {
  const box = isolated();
  const empty = await call(progressGet, "GET", undefined, "angelo", box.useEnv);
  assert.equal(empty.status, 200);
  assert.deepEqual(await empty.json(), {
    updatedAt: null,
    quizzes: [],
    missed: [],
    topicStats: {},
    removed: {},
    clearedAt: 0
  });
  const saved = await call(progressPost, "POST", {
    user: "cristian",
    quizzes: [quiz("q-1", 10, 8, 10)],
    missed: [miss("ir-001")],
    topicStats: { "Insulation Resistance": { correct: 8, total: 10 } }
  }, "angelo", box.useEnv);
  assert.equal(saved.status, 200);
  const body = await saved.json();
  assert.equal(typeof body.updatedAt, "string");
  assert.equal(body.quizzes.length, 1);
  assert.equal(body.quizzes[0].id, "q-1");
  assert.equal(body.quizzes[0].score, 8);
  assert.equal(body.quizzes[0].total, 10);
  assert.equal(body.missed.length, 1);
  assert.equal(body.missed[0].questionId, "ir-001");
  assert.equal(body.missed[0].userAnswer, "1.0");
  assert.equal(body.missed[0].correctAnswer, "2.0");
  assert.equal(body.missed[0].table, "ATS 7.15.1");
  assert.equal(body.topicStats["Insulation Resistance"].correct, 8);
  assert.equal(box.kv.rows.has("progress:angelo"), true);
  assert.equal(box.kv.rows.has("progress:cristian"), false);
  assert.equal(box.kv.puts.some(function (row) {
    return row.key === "progress:angelo" && row.opts && row.opts.expirationTtl;
  }), false);
  const again = await call(progressGet, "GET", undefined, "angelo", box.useEnv);
  const againBody = await again.json();
  assert.equal(againBody.missed[0].questionId, "ir-001");
  const cristian = await call(progressGet, "GET", undefined, "cristian", box.useEnv);
  const cristianBody = await cristian.json();
  assert.deepEqual(cristianBody.missed, []);
  assert.deepEqual(cristianBody.quizzes, []);
  assert.equal(JSON.stringify(cristianBody).includes("ir-001"), false);
});

test("users cannot read or overwrite each other", async () => {
  const box = isolated();
  await call(progressPost, "POST", {
    missed: [miss("ir-001", { question: "Angelo only" })]
  }, "angelo", box.useEnv);
  await call(progressPost, "POST", {
    missed: [miss("cr-9", { question: "Cristian only", timestamp: 1_700_000_100_000 })]
  }, "cristian", box.useEnv);
  const angelo = await call(progressGet, "GET", undefined, "angelo", box.useEnv);
  const angeloBody = await angelo.json();
  assert.equal(angeloBody.missed.some(function (row) { return row.questionId === "cr-9"; }), false);
  assert.equal(angeloBody.missed.some(function (row) { return row.questionId === "ir-001"; }), true);
  const cristian = await call(progressGet, "GET", undefined, "cristian", box.useEnv);
  const cristianBody = await cristian.json();
  assert.equal(cristianBody.missed.some(function (row) { return row.questionId === "cr-9"; }), true);
  assert.equal(cristianBody.missed.some(function (row) { return row.questionId === "ir-001"; }), false);
  assert.equal(box.kv.rows.has("progress:angelo"), true);
  assert.equal(box.kv.rows.has("progress:cristian"), true);
  assert.notEqual(box.kv.rows.get("progress:angelo").value, box.kv.rows.get("progress:cristian").value);
});

test("quizzes, misses, and strings are capped and merged", async () => {
  const box = isolated();
  const quizzes = [];
  for (let day = 1; day <= QUIZ_CAP + 10; day++) quizzes.push(quiz("day-" + day, day, 1, 2));
  const missed = [];
  for (let i = 0; i < MISS_CAP + 20; i++) {
    const long = i === MISS_CAP + 18;
    missed.push(miss("m-" + i, {
      question: long ? "Q".repeat(800) : "Question " + i,
      userAnswer: long ? "A".repeat(500) : "1.0",
      correctAnswer: long ? "B".repeat(500) : "2.0",
      timestamp: 1_800_000_000_000 + i
    }));
  }
  missed.push(miss("m-" + (MISS_CAP + 19), {
    userAnswer: "newer",
    timestamp: 1_800_000_000_000 + MISS_CAP + 19
  }));
  const res = await call(progressPost, "POST", {
    quizzes: quizzes,
    missed: missed,
    topicStats: { Wiring: { correct: -4, total: 3 }, Insulation: { correct: 1, total: 2 } }
  }, "angelo", box.useEnv);
  const body = await res.json();
  assert.equal(body.quizzes.length, QUIZ_CAP);
  assert.equal(body.quizzes.some(function (row) { return row.id === "day-1"; }), false);
  assert.equal(body.quizzes[0].id, "day-" + (QUIZ_CAP + 10));
  assert.equal(body.missed.length, MISS_CAP);
  assert.equal(body.missed.some(function (row) { return row.questionId === "m-0"; }), false);
  const newest = body.missed.find(function (row) { return row.questionId === "m-" + (MISS_CAP + 19); });
  const clipped = body.missed.find(function (row) { return row.questionId === "m-" + (MISS_CAP + 18); });
  assert.equal(newest.userAnswer, "newer");
  assert.equal(clipped.question.length, 500);
  assert.equal(clipped.userAnswer.length, 300);
  assert.equal(clipped.correctAnswer.length, 300);
  assert.equal(body.topicStats.Wiring.correct, 0);
  assert.equal(body.topicStats.Wiring.total, 3);
  const repeat = await call(progressPost, "POST", {
    topicStats: { Insulation: { correct: 1, total: 2 } }
  }, "angelo", box.useEnv);
  const once = (await repeat.json()).topicStats.Insulation;
  assert.deepEqual(once, { correct: 1, total: 2 });
  const higher = await call(progressPost, "POST", {
    topicStats: { Insulation: { correct: 4, total: 9 } }
  }, "angelo", box.useEnv);
  assert.deepEqual((await higher.json()).topicStats.Insulation, { correct: 4, total: 9 });
});

test("a clear and a newer miss merge without bringing the old row back", async () => {
  const box = isolated();
  await call(progressPost, "POST", {
    missed: [miss("gone-1", { timestamp: 1_600_000_000_000 })],
    clearedAt: 0
  }, "cristian", box.useEnv);
  const cleared = await call(progressPost, "POST", {
    missed: [],
    clearedAt: 1_600_000_000_500
  }, "cristian", box.useEnv);
  assert.equal((await cleared.json()).missed.some(function (row) { return row.questionId === "gone-1"; }), false);
  const revived = await call(progressPost, "POST", {
    missed: [miss("gone-1", { timestamp: 1_600_000_001_000, userAnswer: "after clear" })]
  }, "cristian", box.useEnv);
  const revivedBody = await revived.json();
  const row = revivedBody.missed.find(function (item) { return item.questionId === "gone-1"; });
  assert.equal(row.userAnswer, "after clear");
  const removed = await call(progressPost, "POST", {
    missed: [],
    removed: { "gone-1": 1_600_000_002_000 }
  }, "cristian", box.useEnv);
  assert.equal((await removed.json()).missed.some(function (item) { return item.questionId === "gone-1"; }), false);
});

test("bad progress bodies are rejected", async () => {
  const broken = await call(progressPost, "POST", "{", "angelo");
  assert.equal(broken.status, 400);
  assert.deepEqual(await broken.json(), { error: "invalid_request" });
  const huge = await call(progressPost, "POST", "x".repeat(400001), "angelo");
  assert.equal(huge.status, 400);
});

test("tutor ask attaches KV progress and a fresh client summary", async () => {
  const box = isolated();
  const seeded = await call(progressPost, "POST", {
    quizzes: [quiz("seed", 20, 3, 5)],
    missed: [miss("ir-001", { timestamp: 1_710_000_000_000, userAnswer: "stored" })],
    topicStats: {
      "Insulation Resistance": { correct: 1, total: 4 },
      Batteries: { correct: 3, total: 4 }
    }
  }, "angelo", box.useEnv);
  assert.equal(seeded.status, 200);
  const headers = { "content-type": "application/json", cookie: "neta_session=" + await tokenFor("angelo") };
  const res = await askRoute({
    request: new Request("https://neta-nerd.test/api/tutor/ask", {
      method: "POST",
      headers: headers,
      body: JSON.stringify({
        question: "Review the questions I missed",
        progress: {
          missed: [miss("ir-009", {
            timestamp: 1_720_000_000_000,
            question: "Fresh miss",
            userAnswer: "wrong",
            correctAnswer: "right",
            topic: "Batteries"
          })],
          quizzes: [quiz("fresh", 21, 4, 5)],
          topicStats: { Batteries: { correct: 3, total: 4 } }
        }
      })
    }),
    env: box.useEnv
  });
  assert.equal(res.status, 200);
  const hit = webhook.seen.filter(function (row) { return row.question === "Review the questions I missed"; }).pop();
  assert.equal(hit.type, "neta_tutor_question");
  assert.ok(Array.isArray(hit.progress.recentMisses));
  assert.ok(Array.isArray(hit.progress.recentQuizzes));
  assert.ok(Array.isArray(hit.progress.weakTopics));
  assert.equal(hit.progress.recentMisses[0].questionId, "ir-009");
  assert.equal(hit.progress.recentMisses[0].userAnswer, "wrong");
  assert.equal(hit.progress.recentMisses[0].correctAnswer, "right");
  assert.equal(hit.progress.recentMisses[0].topic, "Batteries");
  assert.equal(hit.progress.recentMisses[0].table, "ATS 7.15.1");
  assert.equal(hit.progress.recentMisses[0].mode, "practice");
  assert.equal(typeof hit.progress.recentMisses[0].timestamp, "number");
  assert.equal(hit.progress.recentMisses.some(function (row) { return row.questionId === "ir-001" && row.userAnswer === "stored"; }), true);
  assert.equal(hit.progress.recentQuizzes[0].date, quiz("fresh", 21, 4, 5).date);
  assert.equal(hit.progress.recentQuizzes[0].score, 4);
  assert.equal(hit.progress.recentQuizzes[0].total, 5);
  assert.equal(hit.progress.recentQuizzes[0].mode, "timed");
  assert.equal("id" in hit.progress.recentQuizzes[0], false);
  assert.deepEqual(hit.progress.weakTopics[0], {
    topic: "Insulation Resistance",
    correct: 1,
    total: 4,
    accuracy: 0.25
  });
  const stored = box.kv.rows.get("progress:angelo").value;
  assert.equal(stored.missed.some(function (row) { return row.questionId === "ir-009"; }), true);
  const jobPut = box.kv.puts.filter(function (row) { return row.key !== "progress:angelo"; }).pop();
  assert.equal(jobPut.opts.expirationTtl, 86400);
});

test("PROGRESS_KV wins over TUTOR_JOBS and an empty record still shapes the webhook", async () => {
  const onlyJobs = memoryKv();
  const namespaced = memoryKv();
  const useEnv = Object.assign({}, env, { TUTOR_JOBS: onlyJobs, PROGRESS_KV: namespaced });
  const saved = await call(progressPost, "POST", { missed: [miss("kv-1")] }, "angelo", useEnv);
  assert.equal(saved.status, 200);
  assert.equal(namespaced.rows.has("progress:angelo"), true);
  assert.equal(onlyJobs.rows.has("progress:angelo"), false);
  const headers = { "content-type": "application/json", cookie: "neta_session=" + await tokenFor("cristian") };
  const res = await askRoute({
    request: new Request("https://neta-nerd.test/api/tutor/ask", {
      method: "POST",
      headers: headers,
      body: JSON.stringify({ question: "What is insulation resistance?" })
    }),
    env: useEnv
  });
  assert.equal(res.status, 200);
  assert.deepEqual(webhook.seen[webhook.seen.length - 1].progress, {
    recentMisses: [],
    recentQuizzes: [],
    weakTopics: []
  });
  assert.equal(namespaced.rows.has("progress:cristian"), false);
  const compact = tutorProgress({
    missed: [miss("ir-001")],
    quizzes: [quiz("q", 3, 1, 1)],
    topicStats: {}
  });
  assert.equal(compact.recentMisses.length, 1);
  assert.equal(compact.recentQuizzes.length, 1);
  assert.deepEqual(compact.weakTopics, []);
});

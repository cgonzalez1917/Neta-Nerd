import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { afterEach, beforeEach, test } from "node:test";
import { mintSession } from "../functions/api/auth/_lib.js";
import { onRequestPost as instantRoute } from "../functions/api/tutor/instant.js";
import {
  INSTANT_MODEL,
  INSTANT_RATE_LIMIT,
  INSTANT_RATE_WINDOW_S,
  buildInstantMessages,
  deltaOf,
  instantProvider,
  resetInstantForTests,
  sseParser,
  takeInstantSlot,
  thinkFilter
} from "../functions/api/tutor/_instant.js";
import { INSTANT_SYSTEM_PROMPT } from "../functions/api/tutor/_instant-prompt.js";

const secret = randomBytes(32).toString("hex");
const QUESTION = "What test voltage do I use for insulation resistance on a 480 V feeder?";

function memoryKv() {
  const rows = new Map();
  return {
    rows: rows,
    async get(key, type) {
      const row = rows.get(key);
      if (!row) return null;
      return type === "json" ? JSON.parse(row.value) : row.value;
    },
    async put(key, value, opts) {
      rows.set(key, { value: value, ttl: opts && opts.expirationTtl });
    }
  };
}

function sseStream(parts, opts) {
  const enc = new TextEncoder();
  let i = 0;
  return new ReadableStream({
    pull(controller) {
      if (i < parts.length) {
        controller.enqueue(enc.encode(parts[i++]));
        return;
      }
      if (opts && opts.explode) controller.error(new Error("socket reset"));
      else controller.close();
    }
  });
}

function mockAi(parts, opts) {
  const calls = [];
  return {
    calls: calls,
    async run(model, input) {
      calls.push({ model: model, input: input });
      if (opts && opts.throws) throw new Error("model down");
      return sseStream(parts, opts);
    }
  };
}

async function cookie(user) {
  return "neta_session=" + await mintSession(user || "cristian", secret, Math.floor(Date.now() / 1000));
}

async function call(env, body, user) {
  const headers = { "content-type": "application/json" };
  if (user !== null) headers.cookie = await cookie(user);
  const request = new Request("https://neta-nerd.test/api/tutor/instant", {
    method: "POST",
    headers: headers,
    body: typeof body === "string" ? body : JSON.stringify(body || { question: QUESTION })
  });
  return instantRoute({ request: request, env: Object.assign({ SESSION_SECRET: secret }, env) });
}

async function events(res) {
  const text = await res.text();
  return text.split("\n").filter(function (line) { return line.indexOf("data: ") === 0; }).map(function (line) {
    return JSON.parse(line.slice(6));
  });
}

function joined(list) {
  return list.filter(function (e) { return typeof e.delta === "string"; }).map(function (e) { return e.delta; }).join("");
}

const realFetch = globalThis.fetch;
beforeEach(function () { resetInstantForTests(); });
afterEach(function () { globalThis.fetch = realFetch; });

test("provider selection prefers the Workers AI binding, then a complete OpenAI-compatible config", () => {
  const ai = { run() {} };
  assert.deepEqual(instantProvider({ AI: ai }), { kind: "workers-ai", model: INSTANT_MODEL });
  assert.equal(instantProvider({ AI: ai, LLM_API_KEY: "k", LLM_BASE_URL: "https://llm.test/v1", LLM_MODEL: "m" }).kind, "workers-ai");
  assert.deepEqual(instantProvider({ LLM_API_KEY: "k", LLM_BASE_URL: "https://llm.test/v1/", LLM_MODEL: " m " }), {
    kind: "openai",
    model: "m",
    url: "https://llm.test/v1/chat/completions"
  });
  assert.equal(instantProvider({ LLM_API_KEY: "k", LLM_BASE_URL: "https://llm.test/v1/chat/completions", LLM_MODEL: "m" }).url,
    "https://llm.test/v1/chat/completions");
  assert.equal(instantProvider({ LLM_API_KEY: "k", LLM_BASE_URL: "https://llm.test/v1" }), null);
  assert.equal(instantProvider({ LLM_BASE_URL: "https://llm.test/v1", LLM_MODEL: "m" }), null);
  assert.equal(instantProvider({ LLM_API_KEY: "k", LLM_BASE_URL: "not a url", LLM_MODEL: "m" }), null);
  assert.equal(instantProvider({ LLM_API_KEY: "k", LLM_BASE_URL: "ftp://llm.test", LLM_MODEL: "m" }), null);
  assert.equal(instantProvider({ AI: {} }), null);
  assert.equal(instantProvider({}), null);
  assert.equal(INSTANT_MODEL, "@cf/meta/llama-3.3-70b-instruct-fp8-fast");
});

test("no provider returns a quiet not-connected reply and does not spend a rate-limit slot", async () => {
  const kv = memoryKv();
  const res = await call({ TUTOR_JOBS: kv });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /application\/json/);
  assert.deepEqual(await res.json(), { connected: false, error: "instant_not_configured" });
  assert.equal(kv.rows.size, 0);
});

test("instant is session-gated and validates the question", async () => {
  const ai = mockAi([]);
  const anon = await call({ AI: ai }, null, null);
  assert.equal(anon.status, 401);
  assert.equal((await call({ AI: ai }, "{")).status, 400);
  assert.equal((await call({ AI: ai }, { question: "   " })).status, 400);
  assert.equal((await call({ AI: ai }, { question: "x".repeat(2001) })).status, 400);
  assert.equal(ai.calls.length, 0);
});

test("Workers AI streams through as normalized SSE, split chunks and both delta shapes included", async () => {
  const ai = mockAi([
    'data: {"choices":[{"delta":{"content":"Use "}}]}\n\ndata: {"choi',
    'ces":[{"delta":{"content":"\\\\(V = IR\\\\)"}}]}\n\n',
    'data: {"choices":[{"delta":{"reasoning_content":"hidden"}}]}\n\n',
    'data: {"response":" then check ATS-2025."}\n\n',
    "data: [DONE]\n\n"
  ]);
  const library = {
    async get(key) {
      if (key !== "index/chunks.json") return null;
      const body = { v: 1, chunks: [{ id: "c1", book: "ANSI/NETA ATS", edition: "2025", section: "Table 100.1", page: 12, text: "Insulation resistance test voltage for a 480 V feeder is chosen from the table." }] };
      return { async json() { return body; }, async text() { return JSON.stringify(body); } };
    }
  };
  const res = await call({ AI: ai, NETA_LIBRARY: library }, {
    question: QUESTION,
    history: [{ role: "user", content: "earlier" }, { role: "assistant", content: "earlier answer" }, { role: "system", content: "drop me" }]
  });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/event-stream/);
  assert.equal(res.headers.get("x-tutor-provider"), "workers-ai");
  const list = await events(res);
  assert.equal(joined(list), "Use \\(V = IR\\) then check ATS-2025.");
  assert.deepEqual(list[list.length - 1], { done: true });
  assert.equal(ai.calls.length, 1);
  const { model, input } = ai.calls[0];
  assert.equal(model, INSTANT_MODEL);
  assert.equal(input.stream, true);
  assert.equal(input.messages[0].role, "system");
  assert.equal(input.messages[0].content, INSTANT_SYSTEM_PROMPT);
  assert.deepEqual(input.messages.slice(1, 3).map(function (m) { return m.role; }), ["user", "assistant"]);
  const last = input.messages[input.messages.length - 1];
  assert.equal(last.role, "user");
  assert.match(last.content, /ANSI\/NETA ATS · 2025 · Table 100\.1 · p\. 12/);
  assert.match(last.content, /Question:\n.*480 V feeder/);
});

test("OpenAI-compatible fallback posts to the configured endpoint with the bearer key", async () => {
  let seen = null;
  globalThis.fetch = async function (url, init) {
    seen = { url: String(url), init: init };
    return new Response(sseStream(['data: {"choices":[{"delta":{"content":"Short answer."}}]}\n\n', "data: [DONE]\n\n"]), {
      status: 200,
      headers: { "content-type": "text/event-stream" }
    });
  };
  const res = await call({ LLM_API_KEY: "sk-test", LLM_BASE_URL: "https://llm.test/v1", LLM_MODEL: "tiny-model" });
  assert.equal(res.headers.get("x-tutor-provider"), "openai");
  assert.equal(joined(await events(res)), "Short answer.");
  assert.equal(seen.url, "https://llm.test/v1/chat/completions");
  assert.equal(seen.init.headers.Authorization, "Bearer sk-test");
  const sent = JSON.parse(seen.init.body);
  assert.equal(sent.model, "tiny-model");
  assert.equal(sent.stream, true);
  assert.equal(sent.messages[0].content, INSTANT_SYSTEM_PROMPT);
});

test("upstream failures end cleanly: 502 before the stream, an error event during it", async () => {
  const down = await call({ AI: mockAi([], { throws: true }) });
  assert.equal(down.status, 502);
  assert.deepEqual(await down.json(), { error: "instant_failed" });

  globalThis.fetch = async function () { return new Response("nope", { status: 401 }); };
  const denied = await call({ LLM_API_KEY: "k", LLM_BASE_URL: "https://llm.test/v1", LLM_MODEL: "m" });
  assert.equal(denied.status, 502);

  const broken = await call({ AI: mockAi(['data: {"response":"Partial"}\n\n'], { explode: true }) });
  const list = await events(broken);
  assert.equal(joined(list), "Partial");
  assert.deepEqual(list[list.length - 1], { error: "upstream" });

  const empty = await call({ AI: mockAi([]) });
  assert.deepEqual(await events(empty), [{ error: "empty" }]);
});

test("rate limit allows 20 instant answers per user per 10 minutes, shared through KV", async () => {
  const kv = memoryKv();
  const ai = { calls: 0, async run() { this.calls += 1; return sseStream(['data: {"response":"ok"}\n\n']); } };
  for (let i = 0; i < INSTANT_RATE_LIMIT; i++) {
    const res = await call({ AI: ai, TUTOR_JOBS: kv });
    assert.equal(res.status, 200, "call " + (i + 1));
    await res.text();
  }
  const blocked = await call({ AI: ai, TUTOR_JOBS: kv });
  assert.equal(blocked.status, 429);
  const body = await blocked.json();
  assert.equal(body.error, "rate_limited");
  assert.ok(Number(blocked.headers.get("retry-after")) >= 1);
  assert.equal(ai.calls, INSTANT_RATE_LIMIT);

  resetInstantForTests();
  assert.equal((await call({ AI: ai, TUTOR_JOBS: kv })).status, 429, "KV keeps the count across isolates");
  const other = await call({ AI: ai, TUTOR_JOBS: kv }, undefined, "angelo");
  assert.equal(other.status, 200, "the other account has its own budget");
  await other.text();

  const key = [...kv.rows.keys()].find(function (k) { return k.indexOf("instant-rate:cristian:") === 0; });
  assert.equal(kv.rows.get(key).ttl, INSTANT_RATE_WINDOW_S + 60);
});

test("rate limit works from memory without KV and resets in the next window", async () => {
  const start = 1_800_000_000_000;
  for (let i = 0; i < INSTANT_RATE_LIMIT; i++) assert.equal((await takeInstantSlot({}, "cristian", start + i)).ok, true);
  const blocked = await takeInstantSlot({}, "cristian", start + 50);
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfter > 0 && blocked.retryAfter <= INSTANT_RATE_WINDOW_S);
  assert.equal((await takeInstantSlot({}, "cristian", start + INSTANT_RATE_WINDOW_S * 1000)).ok, true);
});

test("SSE parser handles CRLF, comments, junk and a final line without a newline", () => {
  const parser = sseParser();
  assert.deepEqual(parser.push(': keep-alive\r\ndata: {"response":"a"}\r\n\r\ndata: not json\n'), [{ delta: "a" }]);
  assert.deepEqual(parser.push('data: {"choices":[{"delta":{"content":"b"}}]}'), []);
  assert.deepEqual(parser.flush(), [{ delta: "b" }]);
});

test("messages say when no excerpts matched and carry weak topics and misses", () => {
  const messages = buildInstantMessages({
    question: "Why did I miss this?",
    history: [],
    excerpts: [],
    progress: {
      weakTopics: [{ topic: "Relays", correct: 2, total: 9 }],
      recentMisses: [{ questionId: "relay-001", topic: "Relays", question: "Which device number is lockout?", userAnswer: "52", correctAnswer: "86" }]
    }
  });
  const text = messages[messages.length - 1].content;
  assert.match(text, /none matched\. Do not state numeric limits/);
  assert.match(text, /Weak topics: Relays 2\/9/);
  assert.match(text, /Missed relay-001 \(Relays\).*picked: 52 \| correct: 86/);
});

test("the system prompt keeps the content rules", () => {
  assert.match(INSTANT_SYSTEM_PROMPT, /Never invent a numeric limit/);
  assert.match(INSTANT_SYSTEM_PROMPT, /\\\( \.\.\. \\\)/);
  assert.match(INSTANT_SYSTEM_PROMPT, /\$\$ \.\.\. \$\$/);
  assert.match(INSTANT_SYSTEM_PROMPT, /Never use a single dollar sign/);
  assert.match(INSTANT_SYSTEM_PROMPT, /120 to 250 words/);
});

test("Llama 3.3 stream shape: delta.content wins over the lossy top-level response field", async () => {
  const lossy = [
    'data: {"object":"chat.completion.chunk","choices":[{"index":0,"delta":{"role":"assistant","content":""}}],"response":""}\n\n',
    'data: {"choices":[{"index":0,"delta":{"content":"Use \\\\(R = 0.20\\\\) "}}],"usage":{"completion_tokens":3},"response":"Use \\\\(R = \\\\) "}\n\n',
    'data: {"choices":[{"index":0,"delta":{"content":"then \\u00d7 1000/500."}}],"response":"then 1000."}\n\n',
    'data: {"response":"","usage":{"completion_tokens":9}}\n\n',
    "data: [DONE]\n\n"
  ];
  const res = await call({ AI: mockAi(lossy) });
  const list = await events(res);
  assert.equal(joined(list), "Use \\(R = 0.20\\) then \u00d7 1000/500.");
  assert.deepEqual(list[list.length - 1], { done: true });
  assert.equal(deltaOf({ response: "legacy only" }), "legacy only");
  assert.equal(deltaOf({ choices: [{ message: { content: "full", reasoning: "secret" } }], response: "x" }), "full");
});

test("a reasoning-only stream never shows reasoning and ends as an empty instant answer", async () => {
  const thinkingOnly = [
    'data: {"choices":[{"delta":{"role":"assistant","content":null,"reasoning":"The user asks about IR... 5 MOhm?"}}]}\n\n',
    'data: {"choices":[{"delta":{"content":null,"reasoning_content":"still thinking"}}]}\n\n',
    'data: {"choices":[{"delta":{"reasoning":"more"}}],"response":"leaky legacy text"}\n\n',
    "data: [DONE]\n\n"
  ];
  const res = await call({ AI: mockAi(thinkingOnly) });
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.doesNotMatch(text, /MOhm|still thinking|more|leaky/);
  assert.deepEqual(text.split("\n").filter(Boolean).map(function (l) { return JSON.parse(l.slice(6)); }), [{ error: "empty" }]);

  const closedWithoutDone = await call({ AI: mockAi(thinkingOnly.slice(0, 2)) });
  assert.deepEqual(await events(closedWithoutDone), [{ error: "empty" }]);
});

test("a reasoning model that returns content:null in a plain reply fails quietly with 502", async () => {
  const ai = { async run() { return { choices: [{ message: { content: null, reasoning: "all the text is here" } }] }; } };
  const res = await call({ AI: ai });
  assert.equal(res.status, 502);
  assert.deepEqual(await res.json(), { error: "instant_failed" });
  const text = { async run() { return { choices: [{ message: { content: "Plain reply." } }] }; } };
  assert.equal(joined(await events(await call({ AI: text }))), "Plain reply.");
});

test("inline <think> blocks are dropped, even when the tags are split across chunks", async () => {
  const parts = [
    'data: {"choices":[{"delta":{"content":"<thi"}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"nk>secret plan</th"}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"ink>Real answer "}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"1 < 2."}}]}\n\n',
    "data: [DONE]\n\n"
  ];
  const list = await events(await call({ AI: mockAi(parts) }));
  assert.equal(joined(list), "Real answer 1 < 2.");
  assert.deepEqual(list[list.length - 1], { done: true });
  const filter = thinkFilter();
  assert.equal(filter.feed("a <") + filter.feed("b") + filter.flush(), "a <b");
  const open = thinkFilter();
  assert.equal(open.feed("ok <think>never closed") + open.flush(), "ok ");
});

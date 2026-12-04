/* Instant Tutor answer for Cloudflare Pages Functions: POST /api/tutor/instant.
   Streams a short first answer while the Grok Bot webhook job (/api/tutor/ask) works on the deeper one.
   Provider order:
     1. Workers AI binding env.AI (dashboard: Settings > Bindings > Workers AI, variable name AI), model INSTANT_MODEL.
     2. OpenAI-compatible endpoint: secrets LLM_API_KEY, plus LLM_BASE_URL and LLM_MODEL.
     3. Neither: 200 JSON { connected: false, error: "instant_not_configured" }, and the page shows only
        the deeper answer, as before.
   Reuses the same session gate, R2 excerpt search (NETA_LIBRARY) and progress context as /ask.
   Rate limit: INSTANT_RATE_LIMIT answers per user per INSTANT_RATE_WINDOW_S, counted in TUTOR_JOBS KV
   (plus an in-memory count per isolate). Nothing here logs request bodies, keys or answers.
   Response: text/event-stream of `data: {"delta":"..."}` lines, then `data: {"done":true}`
   or `data: {"error":"..."}`. */

import { emptyProgress, mergeProgress, progressBinding, progressKey, readProgress, tutorProgress } from "../progress/_lib.js";
import { json, jobsConfigured, readJob, requireUser, sanitizeHistory, sanitizeQuestion, searchLibrary, writeJob } from "./_lib.js";
import { INSTANT_SYSTEM_PROMPT } from "./_instant-prompt.js";

/* Google Gemma 4 26B A4B instruct on Workers AI: Cloudflare-recommended current open model,
   OpenAI-style chat + SSE streaming, 256K context, zero data retention, $0.10 / $0.30 per M tokens. */
export const INSTANT_MODEL = "@cf/google/gemma-4-26b-a4b-it";
export const INSTANT_MAX_TOKENS = 700;
export const INSTANT_TEMPERATURE = 0.2;
export const INSTANT_RATE_LIMIT = 20;
export const INSTANT_RATE_WINDOW_S = 600;
export const INSTANT_UPSTREAM_TIMEOUT_MS = 45000;
export const INSTANT_ANSWER_MAX = 8000;
export const INSTANT_NOT_CONFIGURED = "instant_not_configured";

const BODY_MAX = 120000;
const HISTORY_TURNS = 6;
const HISTORY_CHARS = 1200;
const EXCERPTS_MAX = 5;
const MISSES_MAX = 4;
const TOPICS_MAX = 5;
const memoryRate = new Map();

function present(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function resetInstantForTests() {
  memoryRate.clear();
}

export function instantProvider(env) {
  if (env && env.AI && typeof env.AI.run === "function") {
    return { kind: "workers-ai", model: INSTANT_MODEL };
  }
  if (env && present(env.LLM_API_KEY) && present(env.LLM_BASE_URL) && present(env.LLM_MODEL)) {
    let url;
    try { url = new URL(String(env.LLM_BASE_URL).trim()); }
    catch (e) { return null; }
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    let href = url.href.replace(/\/+$/, "");
    if (!/\/chat\/completions$/.test(href)) href += "/chat/completions";
    return { kind: "openai", model: String(env.LLM_MODEL).trim(), url: href };
  }
  return null;
}

function rateKey(user, windowIndex) {
  return "instant-rate:" + user + ":" + windowIndex;
}

export async function takeInstantSlot(env, user, nowMs) {
  const windowMs = INSTANT_RATE_WINDOW_S * 1000;
  const index = Math.floor(nowMs / windowMs);
  const key = rateKey(user, index);
  const retryAfter = Math.max(1, Math.ceil(((index + 1) * windowMs - nowMs) / 1000));
  const kv = jobsConfigured(env) ? env.TUTOR_JOBS : null;
  let count = memoryRate.get(key) || 0;
  if (kv) {
    try {
      const row = await readJob(kv, key);
      if (row && Number.isFinite(row.n)) count = Math.max(count, row.n);
    } catch (e) { /* fall back to the in-memory count */ }
  }
  if (count >= INSTANT_RATE_LIMIT) return { ok: false, retryAfter: retryAfter };
  count += 1;
  memoryRate.set(key, count);
  for (const old of memoryRate.keys()) {
    if (!old.endsWith(":" + index)) memoryRate.delete(old);
  }
  if (kv) {
    try { await writeJob(kv, key, { n: count }, INSTANT_RATE_WINDOW_S + 60); }
    catch (e) { /* the in-memory count still applies */ }
  }
  return { ok: true, remaining: INSTANT_RATE_LIMIT - count };
}

async function instantProgress(env, user, supplied) {
  const blank = { recentMisses: [], recentQuizzes: [], weakTopics: [] };
  try {
    let stored = emptyProgress();
    if (progressBinding(env) && progressKey(user)) stored = await readProgress(env, user);
    const client = supplied && typeof supplied === "object" && !Array.isArray(supplied) ? supplied : null;
    /* Read-only: /ask saves the merged progress, so the two parallel calls never race on a write. */
    return tutorProgress(client ? mergeProgress(stored, client) : stored);
  } catch (e) {
    return blank;
  }
}

function line(value, max) {
  return String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, max);
}

export function buildInstantMessages(input) {
  const excerpts = Array.isArray(input.excerpts) ? input.excerpts.slice(0, EXCERPTS_MAX) : [];
  const progress = input.progress || {};
  const parts = [];
  if (excerpts.length) {
    parts.push("Library excerpts (best matches; cite book, edition and section, never quote at length):");
    excerpts.forEach(function (row, i) {
      const where = [row.book, row.edition, row.section, row.page !== "" && row.page != null ? "p. " + row.page : ""]
        .map(function (v) { return line(v, 160); }).filter(Boolean).join(" · ");
      parts.push("[" + (i + 1) + "] " + (where || "Library") + "\n" + line(row.excerpt, 700));
    });
  } else {
    parts.push("Library excerpts: none matched. Do not state numeric limits; name the standard and table to check and say the deeper answer will follow.");
  }
  const topics = Array.isArray(progress.weakTopics) ? progress.weakTopics.slice(0, TOPICS_MAX) : [];
  const misses = Array.isArray(progress.recentMisses) ? progress.recentMisses.slice(0, MISSES_MAX) : [];
  if (topics.length || misses.length) {
    parts.push("Student progress (for coaching only):");
    if (topics.length) {
      parts.push("Weak topics: " + topics.map(function (t) {
        return line(t.topic, 80) + " " + t.correct + "/" + t.total;
      }).join("; "));
    }
    misses.forEach(function (m) {
      parts.push("Missed " + line(m.questionId, 40) + " (" + line(m.topic, 60) + "): " + line(m.question, 180) +
        " | picked: " + line(m.userAnswer, 80) + " | correct: " + line(m.correctAnswer, 80));
    });
  }
  parts.push("Question:\n" + input.question);
  const history = (Array.isArray(input.history) ? input.history : []).slice(-HISTORY_TURNS).map(function (turn) {
    return { role: turn.role, content: String(turn.content).slice(0, HISTORY_CHARS) };
  });
  return [{ role: "system", content: INSTANT_SYSTEM_PROMPT }].concat(history, [{ role: "user", content: parts.join("\n\n") }]);
}

export function deltaOf(chunk) {
  if (!chunk || typeof chunk !== "object") return "";
  if (typeof chunk.response === "string") return chunk.response;
  const choice = Array.isArray(chunk.choices) ? chunk.choices[0] : null;
  if (choice && typeof choice === "object") {
    if (choice.delta && typeof choice.delta.content === "string") return choice.delta.content;
    if (typeof choice.text === "string") return choice.text;
    if (choice.message && typeof choice.message.content === "string") return choice.message.content;
  }
  return "";
}

/* Incremental parser for upstream SSE. push(text) returns [{ delta } | { done: true }]. */
export function sseParser() {
  let buffer = "";
  function lineEvents(raw) {
    const text = raw.replace(/\r$/, "");
    if (!text.startsWith("data:")) return [];
    const data = text.slice(5).trim();
    if (!data) return [];
    if (data === "[DONE]") return [{ done: true }];
    let parsed;
    try { parsed = JSON.parse(data); }
    catch (e) { return []; }
    const delta = deltaOf(parsed);
    return delta ? [{ delta: delta }] : [];
  }
  return {
    push(text) {
      buffer += text;
      const out = [];
      let at;
      while ((at = buffer.indexOf("\n")) >= 0) {
        const raw = buffer.slice(0, at);
        buffer = buffer.slice(at + 1);
        out.push.apply(out, lineEvents(raw));
      }
      return out;
    },
    flush() {
      const rest = buffer;
      buffer = "";
      return rest ? lineEvents(rest) : [];
    }
  };
}

async function openUpstream(env, provider, messages) {
  if (provider.kind === "workers-ai") {
    const result = await env.AI.run(provider.model, {
      messages: messages,
      stream: true,
      max_tokens: INSTANT_MAX_TOKENS,
      temperature: INSTANT_TEMPERATURE
    });
    if (result && typeof result.getReader === "function") return { stream: result };
    const text = deltaOf(result);
    if (text) return { text: text };
    throw new Error("empty");
  }
  const res = await fetch(provider.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + String(env.LLM_API_KEY).trim()
    },
    body: JSON.stringify({
      model: provider.model,
      messages: messages,
      stream: true,
      max_tokens: INSTANT_MAX_TOKENS,
      temperature: INSTANT_TEMPERATURE
    }),
    redirect: "manual",
    signal: AbortSignal.timeout(INSTANT_UPSTREAM_TIMEOUT_MS)
  });
  if (!res.ok || !res.body) {
    if (res.body && typeof res.body.cancel === "function") {
      try { await res.body.cancel(); } catch (e) { /* status is what matters */ }
    }
    throw new Error("upstream " + res.status);
  }
  return { stream: res.body };
}

function sseLine(obj) {
  return "data: " + JSON.stringify(obj) + "\n\n";
}

export function clientStream(upstream) {
  const enc = new TextEncoder();
  if (!upstream.stream) {
    const text = String(upstream.text || "").slice(0, INSTANT_ANSWER_MAX);
    return new ReadableStream({
      start(controller) {
        controller.enqueue(enc.encode(sseLine({ delta: text }) + sseLine({ done: true })));
        controller.close();
      }
    });
  }
  const reader = upstream.stream.getReader();
  const decoder = new TextDecoder();
  const parser = sseParser();
  let sent = 0;
  let finished = false;
  function emit(controller, events) {
    for (let i = 0; i < events.length && !finished; i++) {
      const ev = events[i];
      if (ev.done) {
        finished = true;
        controller.enqueue(enc.encode(sseLine({ done: true })));
        return;
      }
      let delta = ev.delta;
      if (sent + delta.length > INSTANT_ANSWER_MAX) delta = delta.slice(0, INSTANT_ANSWER_MAX - sent);
      if (delta) {
        sent += delta.length;
        controller.enqueue(enc.encode(sseLine({ delta: delta })));
      }
      if (sent >= INSTANT_ANSWER_MAX) {
        finished = true;
        controller.enqueue(enc.encode(sseLine({ done: true })));
      }
    }
  }
  return new ReadableStream({
    async pull(controller) {
      try {
        /* Keep reading until something is sent: a pull that enqueues nothing is not called again. */
        for (;;) {
          const step = await reader.read();
          if (step.done) {
            emit(controller, parser.flush());
            if (!finished) {
              finished = true;
              controller.enqueue(enc.encode(sseLine(sent ? { done: true } : { error: "empty" })));
            }
            controller.close();
            return;
          }
          const before = sent;
          emit(controller, parser.push(decoder.decode(step.value, { stream: true })));
          if (finished) {
            try { await reader.cancel(); } catch (e) { /* already closed */ }
            controller.close();
            return;
          }
          if (sent > before) return;
        }
      } catch (e) {
        if (!finished) {
          finished = true;
          controller.enqueue(enc.encode(sseLine({ error: "upstream" })));
        }
        controller.close();
      }
    },
    async cancel() {
      try { await reader.cancel(); } catch (e) { /* browser went away */ }
    }
  });
}

export async function handleInstant(context) {
  const env = (context && context.env) || {};
  const request = context && context.request;
  const auth = await requireUser(context);
  if (auth.error) return auth.error;
  const user = auth.user;
  const provider = instantProvider(env);
  /* 200, not 503: the page asks on every question and a quiet JSON reply keeps the browser console clean. */
  if (!provider) return json(200, { connected: false, error: INSTANT_NOT_CONFIGURED });
  let data;
  try {
    const text = await request.text();
    if (!text || text.length > BODY_MAX) throw new Error("body");
    data = JSON.parse(text);
  } catch (e) {
    return json(400, { error: "invalid_request" });
  }
  const question = sanitizeQuestion(data && data.question);
  if (!question) return json(400, { error: "invalid_request" });
  const slot = await takeInstantSlot(env, user, Date.now());
  if (!slot.ok) {
    const res = json(429, { error: "rate_limited", retryAfter: slot.retryAfter });
    res.headers.set("retry-after", String(slot.retryAfter));
    return res;
  }
  const history = sanitizeHistory(data && data.history);
  const results = await Promise.all([
    searchLibrary(env.NETA_LIBRARY, question).catch(function () { return []; }),
    instantProgress(env, user, data && data.progress)
  ]);
  const messages = buildInstantMessages({ question: question, history: history, excerpts: results[0], progress: results[1] });
  let upstream;
  try { upstream = await openUpstream(env, provider, messages); }
  catch (e) { return json(502, { error: "instant_failed" }); }
  return new Response(clientStream(upstream), {
    status: 200,
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "x-tutor-provider": provider.kind
    }
  });
}

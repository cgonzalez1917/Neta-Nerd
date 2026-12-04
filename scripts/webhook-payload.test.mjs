import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EXCERPT_MAX,
  HISTORY_MAX_TURNS,
  HISTORY_MSG_MAX,
  WEBHOOK_EXCERPT_CHARS_MAX,
  WEBHOOK_EXCERPTS_MAX,
  WEBHOOK_MAX_BYTES,
  buildWebhookPayload
} from "../functions/api/tutor/_lib.js";

const enc = new TextEncoder();
const ellipsis = "…";

function bytesOf(value) {
  return enc.encode(JSON.stringify(value)).length;
}

function chars(text) {
  return Array.from(text).length;
}

function identity() {
  return {
    type: "neta_tutor_question",
    jobId: "11111111-1111-4111-8111-111111111111",
    user: "angelo",
    callbackUrl: "https://neta-nerd.test/api/tutor/callback"
  };
}

function emptyProgress() {
  return { recentMisses: [], recentQuizzes: [], weakTopics: [] };
}

function oversizedInput() {
  const history = [];
  for (let i = 0; i < 50; i++) {
    const tag = String(i).padStart(2, "0");
    history.push({
      role: i % 2 ? "assistant" : "user",
      content: "turn-" + tag + "-µΩ😀-" + "x".repeat(10 * 1024)
    });
  }
  const excerpts = [];
  for (let rank = 1; rank <= 30; rank++) {
    excerpts.push({
      book: rank === 1 ? "B".repeat(400) : "Book " + rank,
      edition: "public",
      section: "Sec " + rank,
      page: rank,
      excerpt: "µΩ😀-rank-" + String(rank).padStart(2, "0") + "-" + "e".repeat(2000)
    });
  }
  const recentMisses = [];
  for (let i = 0; i < 40; i++) {
    recentMisses.push({
      questionId: "miss-" + String(i).padStart(2, "0"),
      question: (i === 0 ? "µΩ😀 " : "") + "Q".repeat(4000),
      userAnswer: "A".repeat(2000),
      correctAnswer: "C".repeat(2000),
      topic: "Insulation",
      table: "ATS 7.15.1",
      timestamp: 1710000000000 + i,
      mode: "practice"
    });
  }
  const recentQuizzes = [];
  for (let i = 0; i < 20; i++) {
    recentQuizzes.push({
      id: "quiz-" + i,
      date: "2026-01-02T03:04:05.000Z",
      score: 7,
      total: 10,
      mode: "timed-" + "m".repeat(200)
    });
  }
  const weakTopics = [];
  for (let i = 0; i < 20; i++) {
    weakTopics.push({
      topic: "Weak " + i + " " + "w".repeat(200),
      correct: 1,
      total: 8,
      accuracy: 0.125
    });
  }
  return Object.assign(identity(), {
    question: "µΩ😀 " + "How should the feeder be tested? ".repeat(70),
    progress: { recentMisses: recentMisses, recentQuizzes: recentQuizzes, weakTopics: weakTopics },
    history: history,
    excerpts: excerpts
  });
}

function assertValidBudget(out) {
  const encoded = enc.encode(JSON.stringify(out));
  assert.ok(encoded.length <= WEBHOOK_MAX_BYTES, String(encoded.length));
  const parsed = JSON.parse(new TextDecoder().decode(encoded));
  assert.deepEqual(parsed, out);
  assert.equal(typeof parsed.callbackUrl, "string");
  assert.ok(parsed.callbackUrl.length > 0);
  assert.deepEqual(Object.keys(out).slice(0, 5), ["type", "jobId", "user", "callbackUrl", "question"]);
  assert.deepEqual(Object.keys(out), [
    "type", "jobId", "user", "callbackUrl", "question", "progress", "history", "excerpts"
  ]);
}

test("webhook budget constants stay fixed", () => {
  assert.equal(WEBHOOK_MAX_BYTES, 16384);
  assert.equal(HISTORY_MAX_TURNS, 6);
  assert.equal(HISTORY_MSG_MAX, 1200);
  assert.equal(WEBHOOK_EXCERPTS_MAX, 6);
  assert.equal(WEBHOOK_EXCERPT_CHARS_MAX, 6000);
  assert.equal(EXCERPT_MAX, 600);
});

test("a small webhook payload is passed through unchanged", () => {
  const small = Object.assign(identity(), {
    question: "What does µ mean next to Ω? 😀",
    progress: {
      recentMisses: [{
        questionId: "ir-001",
        question: "short stem",
        userAnswer: "their choice",
        correctAnswer: "the right choice",
        topic: "Insulation Resistance",
        table: "ATS 7.15.1",
        timestamp: 1710000000000,
        mode: "practice"
      }],
      recentQuizzes: [{ date: "2026-01-02T03:04:05.000Z", score: 7, total: 10, mode: "practice" }],
      weakTopics: [{ topic: "Insulation Resistance", correct: 1, total: 4, accuracy: 0.25 }]
    },
    history: [
      { role: "user", content: "earlier turn" },
      { role: "assistant", content: "earlier answer" }
    ],
    excerpts: [{
      book: "NETA Study Guide",
      edition: "public",
      section: "Insulation",
      page: 4,
      excerpt: "short quote"
    }]
  });
  const out = buildWebhookPayload(small);
  assert.deepEqual(out, small);
  assert.equal(JSON.stringify(out), JSON.stringify(small));
  const exact = Object.assign(identity(), {
    question: "at the cap",
    progress: emptyProgress(),
    history: [{ role: "user", content: "m".repeat(HISTORY_MSG_MAX) }],
    excerpts: [{ book: "B", edition: "e", section: "s", page: 1, excerpt: "e".repeat(EXCERPT_MAX) }]
  });
  const capped = buildWebhookPayload(exact);
  assert.equal(capped.history[0].content, exact.history[0].content);
  assert.equal(capped.excerpts[0].excerpt, exact.excerpts[0].excerpt);
  assert.equal(capped.history[0].content.includes(ellipsis), false);
});

test("an oversized webhook payload stays valid JSON inside the byte budget", () => {
  const input = oversizedInput();
  const before = bytesOf(input);
  const snapshot = JSON.stringify(input);
  const out = buildWebhookPayload(input);
  const after = bytesOf(out);
  console.log("oversized webhook payload bytes before=" + before + " after=" + after);
  assert.ok(before > WEBHOOK_MAX_BYTES);
  assert.equal(JSON.stringify(input), snapshot);
  assertValidBudget(out);
  assert.equal(out.type, input.type);
  assert.equal(out.jobId, input.jobId);
  assert.equal(out.user, input.user);
  assert.equal(out.callbackUrl, input.callbackUrl);
  assert.equal(out.question, input.question);
  assert.ok(chars(out.question) > 2000);
  assert.ok(out.question.startsWith("µΩ😀"));

  const pages = out.excerpts.map(function (row) { return row.page; });
  assert.ok(pages.length >= 2);
  assert.ok(pages.length <= WEBHOOK_EXCERPTS_MAX);
  assert.deepEqual(pages, Array.from({ length: pages.length }, function (_v, i) { return i + 1; }));
  assert.equal(out.excerpts[0].book, "B".repeat(400));
  assert.equal(out.excerpts[0].edition, "public");
  assert.equal(out.excerpts[0].section, "Sec 1");
  let excerptChars = 0;
  out.excerpts.forEach(function (row) {
    assert.ok(chars(row.excerpt) <= EXCERPT_MAX);
    assert.ok(row.excerpt.startsWith("µΩ😀-rank-"));
    assert.equal(row.excerpt.endsWith(ellipsis), true);
    excerptChars += chars(row.excerpt);
  });
  assert.ok(excerptChars <= WEBHOOK_EXCERPT_CHARS_MAX);

  assert.equal(out.history.length, HISTORY_MAX_TURNS);
  out.history.forEach(function (turn, index) {
    const id = 50 - HISTORY_MAX_TURNS + index;
    assert.equal(turn.content.slice(0, 12), "turn-" + String(id).padStart(2, "0") + "-µΩ😀");
    assert.equal(turn.role, id % 2 ? "assistant" : "user");
    assert.equal(chars(turn.content), HISTORY_MSG_MAX);
    assert.equal(turn.content.endsWith(ellipsis), true);
  });

  assert.equal(out.progress.recentMisses.length, 4);
  assert.equal(out.progress.recentQuizzes.length, 5);
  assert.equal(out.progress.weakTopics.length, 6);
  const miss = out.progress.recentMisses[0];
  assert.equal(miss.questionId, "miss-00");
  assert.equal(miss.timestamp, 1710000000000);
  assert.ok(miss.question.startsWith("µΩ😀"));
  assert.equal(chars(miss.question), 180);
  assert.equal(miss.question.endsWith(ellipsis), true);
  assert.equal(chars(miss.userAnswer), 80);
  assert.equal(chars(miss.correctAnswer), 80);
  assert.equal("id" in out.progress.recentQuizzes[0], false);
  assert.equal(out.progress.recentQuizzes[0].score, 7);
  assert.equal(chars(out.progress.recentQuizzes[0].mode) <= 40, true);
  assert.equal(out.progress.weakTopics[0].accuracy, 0.125);
  assert.ok(chars(out.progress.weakTopics[0].topic) <= 80);
});

test("a question longer than the budget is shortened without cutting the JSON", () => {
  const input = oversizedInput();
  input.question = "µΩ😀" + "Z".repeat(80000);
  const out = buildWebhookPayload(input);
  assertValidBudget(out);
  assert.equal(out.callbackUrl, input.callbackUrl);
  assert.equal(out.jobId, input.jobId);
  assert.equal(out.user, input.user);
  assert.equal(out.excerpts.length, 0);
  assert.equal(out.history.length, 0);
  assert.ok(chars(out.question) < chars(input.question));
  assert.ok(chars(out.question) > 0);
  assert.deepEqual(Array.from(out.question), Array.from(input.question).slice(0, chars(out.question)));
  assert.ok(out.question.startsWith("µΩ😀"));
});

test("emoji history is capped by UTF-8 bytes, not JavaScript string length", () => {
  const history = [];
  for (let i = 0; i < 8; i++) {
    history.push({ role: "user", content: String(i) + "😀".repeat(HISTORY_MSG_MAX - 1) });
  }
  const input = Object.assign(identity(), {
    question: "µ?",
    progress: emptyProgress(),
    history: history,
    excerpts: []
  });
  const charCapped = Object.assign(identity(), {
    question: input.question,
    progress: emptyProgress(),
    history: history.slice(-HISTORY_MAX_TURNS),
    excerpts: []
  });
  assert.ok(JSON.stringify(charCapped).length <= WEBHOOK_MAX_BYTES);
  assert.ok(bytesOf(charCapped) > WEBHOOK_MAX_BYTES);
  const out = buildWebhookPayload(input);
  assertValidBudget(out);
  assert.ok(out.history.length < HISTORY_MAX_TURNS);
  assert.ok(out.history.length >= 1);
  const ids = out.history.map(function (turn) { return turn.content[0]; });
  assert.equal(ids[ids.length - 1], "7");
  assert.deepEqual(ids, Array.from({ length: ids.length }, function (_v, i) {
    return String(8 - ids.length + i);
  }));
  out.history.forEach(function (turn) {
    assert.equal(chars(turn.content), HISTORY_MSG_MAX);
    assert.equal(turn.content.includes(ellipsis), false);
  });
});

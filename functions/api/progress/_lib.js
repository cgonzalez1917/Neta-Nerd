/* Cross-device study progress.
   KV: env.PROGRESS_KV when it is bound, otherwise env.TUTOR_JOBS.
   Key: progress:<session user>. No expiration.
   The user id comes from the session cookie, never from the body. */

export const QUIZ_CAP = 50;
export const MISS_CAP = 200;
export const RECENT_MISSES = 20;
export const RECENT_QUIZZES = 5;
export const WEAK_CAP = 8;
export const BODY_MAX = 400000;

const QUESTION_LEN = 500;
const ANSWER_LEN = 300;
const TOPIC_LEN = 80;
const TABLE_LEN = 160;
const ID_LEN = 80;
const MODE_LEN = 40;
const TOPIC_CAP = 80;
const QUIZ_TOPICS = 12;
const REMOVED_CAP = 300;
const SCAN_QUIZZES = 400;
const SCAN_MISSES = 1000;
const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function clip(value, max) {
  return String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, max);
}

function timeOf(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    if (value > 1e12 && value < 1e14) return Math.floor(value);
    if (value > 1e9 && value < 1e11) return Math.floor(value * 1000);
    return 0;
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Date.parse(value.trim());
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

function dateValue(value) {
  const ms = timeOf(value);
  if (!ms) return "";
  try { return new Date(ms).toISOString(); }
  catch (e) { return ""; }
}

function nonNegInt(value, max) {
  const n = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(max, Math.floor(n));
}

function safeKey(value, max) {
  const text = clip(value, max);
  if (!text || BLOCKED_KEYS.has(text)) return "";
  return text;
}

export function emptyProgress() {
  return {
    updatedAt: null,
    quizzes: [],
    missed: [],
    topicStats: {},
    removed: {},
    clearedAt: 0
  };
}

export function progressBinding(env) {
  const kv = env && (env.PROGRESS_KV || env.TUTOR_JOBS);
  if (!kv || typeof kv.get !== "function" || typeof kv.put !== "function") return null;
  return kv;
}

export function progressKey(user) {
  if (user !== "angelo" && user !== "cristian") return "";
  return "progress:" + user;
}

function sanitizeQuiz(raw, index) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const date = dateValue(raw.date) || new Date(0).toISOString();
  const id = safeKey(raw.id, ID_LEN) || ("quiz-" + date + "-" + index);
  const total = nonNegInt(raw.total, 500);
  const score = Math.min(total, nonNegInt(raw.score, 500));
  const quiz = {
    id: id,
    date: date,
    score: score,
    total: total,
    mode: safeKey(raw.mode, MODE_LEN) || "practice"
  };
  if (Array.isArray(raw.topics)) {
    const topics = [];
    for (let i = 0; i < raw.topics.length && topics.length < QUIZ_TOPICS; i++) {
      const topic = safeKey(raw.topics[i], TOPIC_LEN);
      if (topic && topics.indexOf(topic) < 0) topics.push(topic);
    }
    if (topics.length) quiz.topics = topics;
  }
  return quiz;
}

function sanitizeMiss(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const questionId = safeKey(raw.questionId || raw.id, ID_LEN);
  if (!questionId) return null;
  return {
    questionId: questionId,
    question: clip(raw.question, QUESTION_LEN),
    topic: safeKey(raw.topic, TOPIC_LEN),
    table: clip(raw.table || raw.reference, TABLE_LEN),
    userAnswer: clip(raw.userAnswer, ANSWER_LEN),
    correctAnswer: clip(raw.correctAnswer, ANSWER_LEN),
    timestamp: timeOf(raw.timestamp || raw.lastMissed),
    mode: safeKey(raw.mode, MODE_LEN) || "practice",
    misses: Math.max(1, nonNegInt(raw.misses, 10000)),
    resolved: raw.resolved === true
  };
}

function preferMiss(prev, row) {
  if (!prev) return row;
  const newer = (row.timestamp || 0) >= (prev.timestamp || 0) ? row : prev;
  const older = newer === row ? prev : row;
  const sameTime = (row.timestamp || 0) === (prev.timestamp || 0);
  return {
    questionId: newer.questionId,
    question: newer.question || older.question,
    topic: newer.topic || older.topic,
    table: newer.table || older.table,
    userAnswer: newer.userAnswer || older.userAnswer,
    correctAnswer: newer.correctAnswer || older.correctAnswer,
    timestamp: newer.timestamp || older.timestamp || 0,
    mode: newer.mode || older.mode,
    misses: Math.max(prev.misses || 0, row.misses || 0) || 1,
    resolved: sameTime ? !!(prev.resolved || row.resolved) : !!newer.resolved
  };
}

function sanitizeQuizzes(raw) {
  const rows = raw && Array.isArray(raw.quizzes) ? raw.quizzes : [];
  const byId = new Map();
  const scan = Math.min(rows.length, SCAN_QUIZZES);
  for (let i = 0; i < scan; i++) {
    const quiz = sanitizeQuiz(rows[i], i);
    if (!quiz) continue;
    const prev = byId.get(quiz.id);
    if (!prev || timeOf(quiz.date) >= timeOf(prev.date)) byId.set(quiz.id, quiz);
  }
  return Array.from(byId.values()).sort(function (a, b) {
    return timeOf(b.date) - timeOf(a.date) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  }).slice(0, QUIZ_CAP);
}

function sanitizeMisses(raw) {
  const rows = raw && Array.isArray(raw.missed) ? raw.missed : [];
  const byId = new Map();
  const scan = Math.min(rows.length, SCAN_MISSES);
  for (let i = 0; i < scan; i++) {
    const row = sanitizeMiss(rows[i]);
    if (!row) continue;
    byId.set(row.questionId, preferMiss(byId.get(row.questionId), row));
  }
  return Array.from(byId.values()).sort(function (a, b) {
    return (b.timestamp || 0) - (a.timestamp || 0) || (a.questionId < b.questionId ? -1 : a.questionId > b.questionId ? 1 : 0);
  }).slice(0, MISS_CAP);
}

function sanitizeTopics(raw) {
  const stats = raw && raw.topicStats && typeof raw.topicStats === "object" && !Array.isArray(raw.topicStats)
    ? raw.topicStats
    : {};
  const rows = [];
  Object.keys(stats).forEach(function (key) {
    const topic = safeKey(key, TOPIC_LEN);
    if (!topic) return;
    const cell = stats[key];
    if (!cell || typeof cell !== "object" || Array.isArray(cell)) return;
    const total = nonNegInt(cell.total, 100000);
    const correct = Math.min(total, nonNegInt(cell.correct, 100000));
    if (!total && !correct) return;
    rows.push({ topic: topic, correct: correct, total: total });
  });
  rows.sort(function (a, b) { return b.total - a.total || (a.topic < b.topic ? -1 : 1); });
  const topicStats = {};
  for (let i = 0; i < rows.length && i < TOPIC_CAP; i++) {
    topicStats[rows[i].topic] = { correct: rows[i].correct, total: rows[i].total };
  }
  return topicStats;
}

function sanitizeRemoved(raw) {
  const source = raw && raw.removed && typeof raw.removed === "object" && !Array.isArray(raw.removed) ? raw.removed : {};
  const rows = [];
  Object.keys(source).forEach(function (key) {
    const id = safeKey(key, ID_LEN);
    const at = timeOf(source[key]);
    if (!id || !at) return;
    rows.push({ id: id, at: at });
  });
  rows.sort(function (a, b) { return b.at - a.at || (a.id < b.id ? -1 : 1); });
  const removed = {};
  for (let i = 0; i < rows.length && i < REMOVED_CAP; i++) removed[rows[i].id] = rows[i].at;
  return removed;
}

function hiddenMiss(row, removed, clearedAt) {
  const at = removed[row.questionId] || 0;
  if (at && (row.timestamp || 0) <= at) return true;
  if (clearedAt && (row.timestamp || 0) <= clearedAt) return true;
  return false;
}

export function sanitizeProgress(raw) {
  const removed = sanitizeRemoved(raw);
  const clearedAt = timeOf(raw && raw.clearedAt);
  const missed = sanitizeMisses(raw).filter(function (row) {
    return !hiddenMiss(row, removed, clearedAt);
  });
  return {
    updatedAt: dateValue(raw && raw.updatedAt) || null,
    quizzes: sanitizeQuizzes(raw),
    missed: missed,
    topicStats: sanitizeTopics(raw),
    removed: removed,
    clearedAt: clearedAt
  };
}

function foldTopics(target, stats) {
  Object.keys(stats || {}).forEach(function (topic) {
    const cell = stats[topic];
    if (!cell) return;
    const prev = target[topic] || { correct: 0, total: 0 };
    const total = Math.max(prev.total, cell.total || 0);
    const correct = Math.min(total, Math.max(prev.correct, cell.correct || 0));
    if (total) target[topic] = { correct: correct, total: total };
  });
}

export function mergeProgress(stored, incoming) {
  const local = sanitizeProgress(stored);
  const remote = sanitizeProgress(incoming);
  const clearedAt = Math.max(local.clearedAt || 0, remote.clearedAt || 0);
  const removed = {};
  Object.keys(local.removed).forEach(function (id) {
    removed[id] = Math.max(removed[id] || 0, local.removed[id] || 0);
  });
  Object.keys(remote.removed).forEach(function (id) {
    removed[id] = Math.max(removed[id] || 0, remote.removed[id] || 0);
  });
  const quizzes = new Map();
  local.quizzes.concat(remote.quizzes).forEach(function (quiz) {
    const prev = quizzes.get(quiz.id);
    if (!prev || timeOf(quiz.date) >= timeOf(prev.date)) quizzes.set(quiz.id, quiz);
  });
  const misses = new Map();
  local.missed.concat(remote.missed).forEach(function (row) {
    if (hiddenMiss(row, removed, clearedAt)) return;
    misses.set(row.questionId, preferMiss(misses.get(row.questionId), row));
  });
  const topicStats = {};
  foldTopics(topicStats, local.topicStats);
  foldTopics(topicStats, remote.topicStats);
  return sanitizeProgress({
    updatedAt: dateValue(local.updatedAt) && dateValue(remote.updatedAt)
      ? (timeOf(local.updatedAt) >= timeOf(remote.updatedAt) ? local.updatedAt : remote.updatedAt)
      : (local.updatedAt || remote.updatedAt),
    quizzes: Array.from(quizzes.values()),
    missed: Array.from(misses.values()).filter(function (row) {
      return !hiddenMiss(row, removed, clearedAt);
    }),
    topicStats: topicStats,
    removed: removed,
    clearedAt: clearedAt
  });
}

export function publicProgress(record) {
  const clean = sanitizeProgress(record);
  return {
    updatedAt: clean.updatedAt,
    quizzes: clean.quizzes,
    missed: clean.missed,
    topicStats: clean.topicStats,
    removed: clean.removed,
    clearedAt: clean.clearedAt
  };
}

function accuracyOf(correct, total) {
  if (!total) return 0;
  return Math.round((correct / total) * 1000) / 1000;
}

export function tutorProgress(record) {
  const clean = sanitizeProgress(record || {});
  return {
    recentMisses: clean.missed.slice(0, RECENT_MISSES).map(function (row) {
      return {
        questionId: row.questionId,
        question: row.question,
        userAnswer: row.userAnswer,
        correctAnswer: row.correctAnswer,
        topic: row.topic,
        table: row.table,
        timestamp: row.timestamp,
        mode: row.mode
      };
    }),
    recentQuizzes: clean.quizzes.slice(0, RECENT_QUIZZES).map(function (row) {
      return { date: row.date, score: row.score, total: row.total, mode: row.mode };
    }),
    weakTopics: Object.keys(clean.topicStats).map(function (topic) {
      const cell = clean.topicStats[topic];
      return {
        topic: topic,
        correct: cell.correct,
        total: cell.total,
        accuracy: accuracyOf(cell.correct, cell.total)
      };
    }).filter(function (row) { return row.total > 0; }).sort(function (a, b) {
      return a.accuracy - b.accuracy || b.total - a.total || (a.topic < b.topic ? -1 : a.topic > b.topic ? 1 : 0);
    }).slice(0, WEAK_CAP)
  };
}

async function readRaw(kv, key) {
  const value = await kv.get(key, "json");
  if (value == null) return null;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (e) {
      return null;
    }
  }
  return typeof value === "object" ? value : null;
}

export async function readProgress(env, user) {
  const kv = progressBinding(env);
  const key = progressKey(user);
  if (!kv || !key) throw new Error("progress");
  const raw = await readRaw(kv, key);
  if (!raw) return emptyProgress();
  return sanitizeProgress(raw);
}

export async function writeProgress(env, user, record) {
  const kv = progressBinding(env);
  const key = progressKey(user);
  if (!kv || !key) throw new Error("progress");
  const clean = sanitizeProgress(record);
  clean.updatedAt = new Date().toISOString();
  await kv.put(key, JSON.stringify(clean));
  return clean;
}

export async function progressForAsk(env, user, clientProgress) {
  const blank = { recentMisses: [], recentQuizzes: [], weakTopics: [] };
  try {
    let stored = emptyProgress();
    if (progressBinding(env) && progressKey(user)) stored = await readProgress(env, user);
    const supplied = clientProgress && typeof clientProgress === "object" && !Array.isArray(clientProgress)
      ? clientProgress
      : null;
    const merged = supplied ? mergeProgress(stored, supplied) : stored;
    if (supplied && progressBinding(env)) {
      try { await writeProgress(env, user, merged); }
      catch (e) { /* the question still goes out */ }
    }
    return tutorProgress(merged);
  } catch (e) {
    return blank;
  }
}

export async function readJsonBody(request, limit) {
  const text = await request.text();
  if (!text || text.length > limit) throw new Error("body");
  const data = JSON.parse(text);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("body");
  return data;
}

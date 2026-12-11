/* Header sign-in, session cookie client, and the per-user study log.
   localStorage key: neta_progress_v1:<user>
   Shape: { v: 1, items: { [id]: { id, misses, lastMissed, level, domain, topic, resolved } },
     quizzes, missed, topicStats, removed, clearedAt, updatedAt,
     seen, seenRemoved, seenClearedAt }
   items stays compatible with the original missed-question log.
   seen is the new-question tracker (id -> timestamp). It is separate from missed questions.
   Signed-in browsers merge that record with /api/progress. Signed-out browsers never call it.
   Angelo and Cristian never share a key. No PIN is stored here. */
(function () {
  "use strict";

  var PEOPLE = {
    angelo: { label: "Angelo", badge: "ANGELO", cls: "angelo" },
    cristian: { label: "Cristian", badge: "CRISTIAN", cls: "cristian" }
  };
  var PROGRESS_PREFIX = "neta_progress_v1:";
  var current = "";
  var known = false;
  var epoch = 0;
  var listeners = [];
  var progressListeners = [];
  var syncing = Promise.resolve();
  var pushQueued = false;
  var who = "";
  var pin = "";
  var busy = false;
  var lastFocus = null;
  var layer = null;
  var pinInput = null;
  var errorEl = null;
  var whoButtons = [];
  var pinCells = [];

  function el(tag, props) {
    var node = document.createElement(tag);
    var kids = Array.prototype.slice.call(arguments, 2);
    Object.keys(props || {}).forEach(function (key) {
      var value = props[key];
      if (key === "class") node.className = value;
      else if (key.slice(0, 2) === "on" && typeof value === "function") node.addEventListener(key.slice(2), value);
      else if (value === false || value == null) return;
      else node.setAttribute(key, value);
    });
    kids.flat().forEach(function (kid) {
      if (kid == null || kid === false) return;
      node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    });
    return node;
  }

  function measureHeader() {
    var header = document.querySelector(".site-header");
    if (header) document.documentElement.style.setProperty("--header-stack", header.offsetHeight + "px");
  }

  function paintHeader() {
    var slot = document.getElementById("header-auth");
    if (!slot) return;
    slot.replaceChildren();
    if (current && PEOPLE[current]) {
      var person = PEOPLE[current];
      slot.append(
        el("span", { class: "user-badge " + person.cls, "data-auth": "badge" }, person.badge),
        el("button", { type: "button", class: "btn ghost small", "data-auth": "sign-out", onclick: signOut }, "Sign out")
      );
    } else {
      slot.append(el("button", {
        type: "button",
        class: "btn ghost small",
        "data-auth": "sign-in",
        onclick: open
      }, "Sign in"));
    }
    measureHeader();
  }

  function paintNav() {
    var signed = !!current;
    document.body.classList.toggle("is-signed-in", signed);
    var extras = document.querySelectorAll(".nav-extra");
    for (var i = 0; i < extras.length; i++) extras[i].hidden = !signed;
    measureHeader();
  }

  function paint() {
    paintNav();
    paintHeader();
  }

  function applyUser(next) {
    var prev = current;
    var first = !known;
    known = true;
    current = next === "angelo" || next === "cristian" ? next : "";
    paint();
    if (current && (first || prev !== current)) pullProgress();
    if (!first && prev === current) return;
    listeners.slice().forEach(function (fn) {
      try { fn(current); } catch (e) { /* a view error should not break sign-in */ }
    });
  }

  function refresh() {
    var ticket = ++epoch;
    return fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("me");
      return res.json();
    }).then(function (data) {
      if (ticket !== epoch) return;
      applyUser(data && data.authenticated ? data.user : "");
    }).catch(function () {
      if (ticket !== epoch) return;
      applyUser("");
    });
  }

  function showError(message) {
    if (!errorEl) return;
    errorEl.textContent = message || "";
  }

  function paintWho() {
    whoButtons.forEach(function (button) {
      var on = button.getAttribute("data-user") === who;
      button.classList.toggle("is-on", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function paintDots() {
    pinCells.forEach(function (cell, index) {
      cell.classList.toggle("is-filled", index < pin.length);
    });
  }

  function setPin(next) {
    pin = String(next || "").replace(/\D/g, "").slice(0, 6);
    if (pinInput && pinInput.value !== pin) pinInput.value = pin;
    paintDots();
  }

  function paintBusy() {
    if (!layer) return;
    var controls = layer.querySelectorAll("button");
    for (var i = 0; i < controls.length; i++) {
      if (controls[i].classList.contains("who-card") || controls[i].type === "submit" || controls[i].getAttribute("data-pad")) {
        controls[i].disabled = busy;
      }
    }
  }

  function close() {
    if (!layer || layer.hidden) return;
    layer.hidden = true;
    document.body.classList.remove("auth-open");
    busy = false;
    who = "";
    setPin("");
    showError("");
    paintWho();
    paintBusy();
    var back = lastFocus;
    lastFocus = null;
    if (back && document.contains(back) && back.focus) back.focus();
  }

  function open() {
    if (current || !layer) return;
    lastFocus = document.activeElement;
    busy = false;
    who = "";
    setPin("");
    showError("");
    paintWho();
    paintBusy();
    layer.hidden = false;
    document.body.classList.add("auth-open");
    var first = layer.querySelector(".who-card");
    if (first) first.focus();
  }

  function submit(ev) {
    if (ev) ev.preventDefault();
    if (busy) return;
    if (who !== "angelo" && who !== "cristian") {
      showError("Choose Angelo or Cristian.");
      return;
    }
    if (!/^\d{4,6}$/.test(pin)) {
      showError("Enter a 4 to 6 digit PIN.");
      return;
    }
    busy = true;
    paintBusy();
    showError("");
    var sentWho = who;
    var sentPin = pin;
    fetch("/api/auth/login", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ user: sentWho, pin: sentPin })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        return { status: res.status, body: body || {} };
      });
    }).then(function (result) {
      busy = false;
      paintBusy();
      if (result.status === 200 && result.body.authenticated && PEOPLE[result.body.user]) {
        setPin("");
        close();
        epoch += 1;
        applyUser(result.body.user);
        return;
      }
      if (result.status === 429 || result.status === 503 || result.status === 401) {
        showError(result.body.message || "Sign-in did not go through.");
        return;
      }
      showError(result.body.message || "Sign-in did not go through.");
    }).catch(function () {
      busy = false;
      paintBusy();
      showError("Sign-in could not reach the server.");
    });
  }

  function signOut() {
    var ticket = ++epoch;
    fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store"
    }).catch(function () { return null; }).then(function () {
      if (ticket !== epoch) return;
      applyUser("");
    });
  }

  function onKey(ev) {
    if (!layer || layer.hidden) return;
    if (ev.key === "Escape") {
      ev.preventDefault();
      close();
      return;
    }
    if (ev.key === "Tab") {
      var nodes = layer.querySelectorAll("button, input, textarea");
      var list = [];
      for (var i = 0; i < nodes.length; i++) {
        if (!nodes[i].disabled && !nodes[i].hidden) list.push(nodes[i]);
      }
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
      return;
    }
    if (ev.key === "Enter") {
      if (ev.target && ev.target.closest && ev.target.closest("button")) return;
      ev.preventDefault();
      submit();
      return;
    }
    if (ev.target === pinInput) return;
    if (/^[0-9]$/.test(ev.key)) {
      ev.preventDefault();
      setPin(pin + ev.key);
      showError("");
    } else if (ev.key === "Backspace") {
      ev.preventDefault();
      setPin(pin.slice(0, -1));
      showError("");
    }
  }

  function buildModal() {
    var angelo = el("button", {
      type: "button",
      class: "who-card is-angelo",
      "data-user": "angelo",
      "aria-pressed": "false"
    }, el("span", { class: "avatar", "aria-hidden": "true" }), "Angelo");
    var cristian = el("button", {
      type: "button",
      class: "who-card is-cristian",
      "data-user": "cristian",
      "aria-pressed": "false"
    }, el("span", { class: "avatar", "aria-hidden": "true" }), "Cristian");
    whoButtons = [angelo, cristian];
    whoButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        who = button.getAttribute("data-user");
        paintWho();
        showError("");
      });
    });
    pinCells = [0, 1, 2, 3, 4, 5].map(function () {
      return el("span", { class: "pin-cell", "aria-hidden": "true" });
    });
    pinInput = el("input", {
      class: "pin-capture",
      type: "password",
      inputmode: "numeric",
      maxlength: "6",
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false",
      "aria-label": "PIN, 4 to 6 digits"
    });
    pinInput.addEventListener("input", function () {
      setPin(pinInput.value);
      showError("");
    });
    var pads = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", ""].map(function (key) {
      if (!key) return el("span", { class: "pin-gap", "aria-hidden": "true" });
      var label = key === "del" ? "DEL" : key;
      return el("button", {
        type: "button",
        class: key === "del" ? "key-del" : "",
        "data-pad": key,
        "aria-label": key === "del" ? "Delete digit" : "Digit " + key,
        onclick: function () {
          if (key === "del") setPin(pin.slice(0, -1));
          else setPin(pin + key);
          showError("");
        }
      }, label);
    });
    errorEl = el("p", { class: "auth-error", "aria-live": "polite" });
    var form = el("form", {
      class: "auth-sheet panel",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "auth-title",
      onsubmit: submit
    },
      el("div", { class: "hazard", "aria-hidden": "true" }),
      el("div", { class: "auth-body" },
        el("p", { class: "kicker" }, "Sign in"),
        el("h2", { id: "auth-title" }, "Who's signing in?"),
        el("p", { class: "meta" }, "4 to 6 digits."),
        el("div", { class: "who-grid", role: "group", "aria-label": "Who's signing in?" }, angelo, cristian),
        el("div", { class: "pin-row" }, pinCells, pinInput),
        errorEl,
        el("div", { class: "pin-pad", "aria-label": "PIN keypad" }, pads),
        el("div", { class: "auth-actions" },
          el("button", { type: "submit", class: "btn primary" }, "Sign in"),
          el("button", { type: "button", class: "btn", onclick: close }, "Cancel")
        )
      )
    );
    var backdrop = el("div", { class: "auth-backdrop" });
    backdrop.addEventListener("click", close);
    layer = el("div", { class: "auth-layer", hidden: "hidden" }, backdrop, form);
    document.body.append(layer);
  }

  function emptyLog() {
    return {
      v: 1,
      items: {},
      quizzes: [],
      missed: [],
      topicStats: {},
      removed: {},
      clearedAt: 0,
      updatedAt: null,
      seen: {},
      seenRemoved: {},
      seenClearedAt: 0
    };
  }

  /* Miss logs store plain text. Bank strings carry \( \) math, and a clip must never cut inside a span. */
  function plainMath(value) {
    var api = typeof window !== "undefined" ? window.NetaMath : null;
    return api && typeof api.toPlain === "function" ? api.toPlain(value) : String(value == null ? "" : value);
  }

  function clipText(value, max) {
    return String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, max);
  }

  function loadLog(user) {
    if (user !== "angelo" && user !== "cristian") return emptyLog();
    try {
      var raw = JSON.parse(localStorage.getItem(PROGRESS_PREFIX + user) || "null");
      if (!raw || raw.v !== 1 || !raw.items || typeof raw.items !== "object" || Array.isArray(raw.items)) return emptyLog();
      raw.quizzes = Array.isArray(raw.quizzes) ? raw.quizzes : [];
      raw.missed = Array.isArray(raw.missed) ? raw.missed : [];
      raw.topicStats = raw.topicStats && typeof raw.topicStats === "object" && !Array.isArray(raw.topicStats) ? raw.topicStats : {};
      raw.removed = raw.removed && typeof raw.removed === "object" && !Array.isArray(raw.removed) ? raw.removed : {};
      raw.clearedAt = Number(raw.clearedAt) || 0;
      raw.updatedAt = raw.updatedAt || null;
      raw.seen = raw.seen && typeof raw.seen === "object" && !Array.isArray(raw.seen) ? raw.seen : {};
      raw.seenRemoved = raw.seenRemoved && typeof raw.seenRemoved === "object" && !Array.isArray(raw.seenRemoved) ? raw.seenRemoved : {};
      raw.seenClearedAt = Number(raw.seenClearedAt) || 0;
      return raw;
    } catch (e) {
      return emptyLog();
    }
  }

  function saveLog(user, log) {
    try { localStorage.setItem(PROGRESS_PREFIX + user, JSON.stringify(log)); }
    catch (e) { /* private mode */ }
  }

  function signedInUser() {
    return current === "angelo" || current === "cristian" ? current : "";
  }

  function notifyProgress() {
    progressListeners.slice().forEach(function (fn) {
      try { fn(); } catch (e) { /* a view error should not break sync */ }
    });
  }

  function enqueue(step) {
    syncing = syncing.then(step, step);
    return syncing;
  }

  function payloadFromLog(log) {
    var missed = (log.missed || []).map(function (row) { return Object.assign({}, row); });
    var seen = {};
    missed.forEach(function (row) { if (row && row.questionId) seen[row.questionId] = row; });
    Object.keys(log.items || {}).forEach(function (id) {
      var item = log.items[id];
      if (!item || typeof item.id !== "string") return;
      var ts = Number(item.lastMissed) || 0;
      if (log.removed && log.removed[id] && ts <= log.removed[id]) return;
      if (log.clearedAt && ts <= log.clearedAt) return;
      if (seen[id]) {
        seen[id].misses = Math.max(Number(seen[id].misses) || 0, Number(item.misses) || 0) || 1;
        if ((Number(item.lastMissed) || 0) > (Number(seen[id].timestamp) || 0)) seen[id].resolved = !!item.resolved;
        else if (item.resolved) seen[id].resolved = true;
        return;
      }
      missed.push({
        questionId: id,
        question: "",
        topic: item.topic || "",
        table: "",
        userAnswer: "",
        correctAnswer: "",
        timestamp: ts,
        mode: "practice",
        misses: Number(item.misses) || 1,
        resolved: !!item.resolved
      });
    });
    var tracker = {
      seen: log.seen || {},
      seenRemoved: log.seenRemoved || {},
      seenClearedAt: log.seenClearedAt || 0
    };
    if (window.NetaSeen && typeof window.NetaSeen.mergeSeen === "function" && typeof window.NetaSeen.snapshot === "function") {
      tracker = window.NetaSeen.mergeSeen(tracker, window.NetaSeen.snapshot());
    }
    var payload = {
      quizzes: log.quizzes || [],
      missed: missed,
      topicStats: log.topicStats || {},
      removed: log.removed || {},
      clearedAt: log.clearedAt || 0,
      updatedAt: log.updatedAt || null,
      seen: tracker.seen,
      seenRemoved: tracker.seenRemoved,
      seenClearedAt: tracker.seenClearedAt
    };
    if (window.NetaSeen && typeof window.NetaSeen.trimSeenPayload === "function") {
      payload = window.NetaSeen.trimSeenPayload(payload);
    }
    return payload;
  }

  function canon(payload) {
    payload = payload || {};
    var quizzes = (payload.quizzes || []).map(function (quiz) {
      return [quiz.id, quiz.date, quiz.score, quiz.total, quiz.mode].join("|");
    }).sort();
    var missed = (payload.missed || []).map(function (row) {
      return [row.questionId, row.timestamp, row.userAnswer, row.correctAnswer, row.resolved ? 1 : 0, row.misses || 0, row.question, row.topic].join("|");
    }).sort();
    var topics = Object.keys(payload.topicStats || {}).sort().map(function (topic) {
      var cell = payload.topicStats[topic] || {};
      return topic + "|" + (cell.correct || 0) + "|" + (cell.total || 0);
    });
    var removed = Object.keys(payload.removed || {}).sort().map(function (id) {
      return id + "|" + payload.removed[id];
    });
    var seenIds = Object.keys(payload.seen || {}).sort().map(function (id) {
      return id + "|" + (payload.seen[id] || 0);
    });
    var seenGone = Object.keys(payload.seenRemoved || {}).sort().map(function (id) {
      return id + "|" + (payload.seenRemoved[id] || 0);
    });
    return JSON.stringify({
      quizzes: quizzes,
      missed: missed,
      topics: topics,
      removed: removed,
      clearedAt: payload.clearedAt || 0,
      seen: seenIds,
      seenRemoved: seenGone,
      seenClearedAt: payload.seenClearedAt || 0
    });
  }

  function mergeCloud(local, remote) {
    local = local || {};
    remote = remote || {};
    var clearedAt = Math.max(Number(local.clearedAt) || 0, Number(remote.clearedAt) || 0);
    var removed = {};
    function takeRemoved(src) {
      if (!src || typeof src !== "object" || Array.isArray(src)) return;
      Object.keys(src).forEach(function (id) {
        var at = Number(src[id]) || 0;
        if (!id || !at) return;
        if (!removed[id] || at > removed[id]) removed[id] = at;
      });
    }
    takeRemoved(local.removed);
    takeRemoved(remote.removed);
    function hidden(id, ts) {
      if (removed[id] && ts <= removed[id]) return true;
      if (clearedAt && ts <= clearedAt) return true;
      return false;
    }
    var quizzes = {};
    (local.quizzes || []).concat(remote.quizzes || []).forEach(function (quiz) {
      if (!quiz || !quiz.id) return;
      var prev = quizzes[quiz.id];
      if (!prev || String(quiz.date || "") >= String(prev.date || "")) quizzes[quiz.id] = quiz;
    });
    var quizList = Object.keys(quizzes).map(function (id) { return quizzes[id]; });
    quizList.sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
    var misses = {};
    (local.missed || []).concat(remote.missed || []).forEach(function (row) {
      if (!row || !row.questionId) return;
      var ts = Number(row.timestamp) || 0;
      if (hidden(row.questionId, ts)) return;
      var prev = misses[row.questionId];
      if (!prev) {
        var first = Object.assign({}, row);
        first.misses = Number(row.misses) || 1;
        misses[row.questionId] = first;
        return;
      }
      var prevTs = Number(prev.timestamp) || 0;
      if (ts > prevTs) {
        var copy = Object.assign({}, row);
        copy.misses = Math.max(Number(prev.misses) || 0, Number(row.misses) || 0) || 1;
        if (!copy.question) copy.question = prev.question || "";
        if (!copy.userAnswer) copy.userAnswer = prev.userAnswer || "";
        if (!copy.correctAnswer) copy.correctAnswer = prev.correctAnswer || "";
        if (!copy.table) copy.table = prev.table || "";
        if (!copy.topic) copy.topic = prev.topic || "";
        misses[row.questionId] = copy;
        return;
      }
      if (ts === prevTs && row.resolved) prev.resolved = true;
      prev.misses = Math.max(Number(prev.misses) || 0, Number(row.misses) || 0) || 1;
      if (!prev.question) prev.question = row.question || "";
      if (!prev.userAnswer) prev.userAnswer = row.userAnswer || "";
      if (!prev.correctAnswer) prev.correctAnswer = row.correctAnswer || "";
      if (!prev.table) prev.table = row.table || "";
      if (!prev.topic) prev.topic = row.topic || "";
    });
    var missList = Object.keys(misses).map(function (id) { return misses[id]; });
    missList.sort(function (a, b) { return (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0); });
    var topicStats = {};
    function fold(stats) {
      if (!stats || typeof stats !== "object" || Array.isArray(stats)) return;
      Object.keys(stats).forEach(function (topic) {
        if (!topic || topic === "__proto__" || topic === "constructor" || topic === "prototype") return;
        var cell = stats[topic];
        if (!cell || typeof cell !== "object") return;
        var prev = topicStats[topic] || { correct: 0, total: 0 };
        var total = Math.max(Number(prev.total) || 0, Number(cell.total) || 0);
        var correct = Math.min(total, Math.max(Number(prev.correct) || 0, Number(cell.correct) || 0));
        if (total) topicStats[topic] = { correct: correct, total: total };
      });
    }
    fold(local.topicStats);
    fold(remote.topicStats);
    var updatedAt = remote.updatedAt || local.updatedAt || null;
    var tracker = {
      seen: {},
      seenRemoved: {},
      seenClearedAt: Math.max(Number(local.seenClearedAt) || 0, Number(remote.seenClearedAt) || 0)
    };
    if (window.NetaSeen && typeof window.NetaSeen.mergeSeen === "function") {
      tracker = window.NetaSeen.mergeSeen(local, remote);
    }
    return {
      updatedAt: updatedAt,
      quizzes: quizList.slice(0, 50),
      missed: missList.slice(0, 200),
      topicStats: topicStats,
      removed: removed,
      clearedAt: clearedAt,
      seen: tracker.seen,
      seenRemoved: tracker.seenRemoved,
      seenClearedAt: tracker.seenClearedAt
    };
  }

  function applyRemote(user, remote) {
    if (signedInUser() !== user || !remote) return;
    var log = loadLog(user);
    var merged = mergeCloud(payloadFromLog(log), remote);
    if (signedInUser() !== user) return;
    log.quizzes = merged.quizzes;
    log.missed = merged.missed;
    log.topicStats = merged.topicStats;
    log.removed = merged.removed;
    log.clearedAt = merged.clearedAt;
    log.updatedAt = merged.updatedAt;
    log.seen = merged.seen || {};
    log.seenRemoved = merged.seenRemoved || {};
    log.seenClearedAt = merged.seenClearedAt || 0;
    var items = {};
    Object.keys(log.items || {}).forEach(function (id) {
      var item = log.items[id];
      if (!item || typeof item.id !== "string") return;
      var ts = Number(item.lastMissed) || 0;
      if (merged.removed[id] && ts <= merged.removed[id]) return;
      if (merged.clearedAt && ts <= merged.clearedAt) return;
      items[id] = item;
    });
    merged.missed.forEach(function (row) {
      if (!row || !row.questionId) return;
      var prev = items[row.questionId];
      items[row.questionId] = {
        id: row.questionId,
        misses: Math.max(Number(prev && prev.misses) || 0, Number(row.misses) || 1),
        lastMissed: Math.max(Number(prev && prev.lastMissed) || 0, Number(row.timestamp) || 0),
        level: (prev && prev.level) || "",
        domain: (prev && prev.domain) || "",
        topic: (prev && prev.topic) || row.topic || "",
        resolved: row.resolved === true
      };
    });
    log.items = items;
    saveLog(user, log);
    if (window.NetaSeen && typeof window.NetaSeen.applyRemote === "function") {
      window.NetaSeen.applyRemote({
        seen: log.seen,
        seenRemoved: log.seenRemoved,
        seenClearedAt: log.seenClearedAt
      });
    }
  }

  function readBody(res) {
    return res.json().catch(function () { return null; }).then(function (body) {
      if (!res.ok || !body || typeof body !== "object") return null;
      return body;
    });
  }

  function getProgress() {
    if (!signedInUser()) return Promise.resolve(null);
    return fetch("/api/progress", { credentials: "same-origin", cache: "no-store" }).then(readBody).catch(function () { return null; });
  }

  function postProgress(payload) {
    if (!signedInUser()) return Promise.resolve(null);
    return fetch("/api/progress", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    }).then(readBody).catch(function () { return null; });
  }

  function pullProgress() {
    var user = signedInUser();
    if (!user) return Promise.resolve();
    var ticket = epoch;
    return enqueue(function () {
      if (signedInUser() !== user || ticket !== epoch) return;
      return getProgress().then(function (remote) {
        if (signedInUser() !== user || ticket !== epoch || !remote) return;
        applyRemote(user, remote);
        var payload = payloadFromLog(loadLog(user));
        if (canon(payload) === canon(remote)) {
          notifyProgress();
          return;
        }
        return postProgress(payload).then(function (saved) {
          if (signedInUser() !== user || ticket !== epoch) return;
          if (saved) applyRemote(user, saved);
          notifyProgress();
        });
      });
    });
  }

  function pushProgress() {
    var user = signedInUser();
    if (!user) return Promise.resolve();
    if (pushQueued) return syncing;
    pushQueued = true;
    var ticket = epoch;
    return enqueue(function () {
      pushQueued = false;
      if (signedInUser() !== user || ticket !== epoch) return;
      return postProgress(payloadFromLog(loadLog(user))).then(function (saved) {
        if (signedInUser() !== user || ticket !== epoch || !saved) return;
        applyRemote(user, saved);
        notifyProgress();
      });
    });
  }

  function upsertMiss(log, row) {
    var list = Array.isArray(log.missed) ? log.missed : [];
    var found = false;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].questionId === row.questionId) {
        list[i] = row;
        found = true;
        break;
      }
    }
    if (!found) list.push(row);
    list.sort(function (a, b) { return (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0); });
    log.missed = list.slice(0, 200);
  }

  function logMiss(q, detail) {
    if (!signedInUser() || !q || typeof q.id !== "string" || !q.id) return;
    detail = detail || {};
    var log = loadLog(current);
    var prev = log.items[q.id] || {};
    var now = Date.now();
    var misses = (Number(prev.misses) || 0) + 1;
    log.items[q.id] = {
      id: q.id,
      misses: misses,
      lastMissed: now,
      level: q.level || prev.level || "",
      domain: q.domain || prev.domain || "",
      topic: q.topic || prev.topic || "",
      resolved: false
    };
    upsertMiss(log, {
      questionId: q.id,
      question: clipText(plainMath(detail.question || q.question || ""), 500),
      topic: clipText(detail.topic || q.topic || "", 80),
      table: clipText(plainMath(detail.table || ""), 160),
      userAnswer: clipText(plainMath(detail.userAnswer || ""), 300),
      correctAnswer: clipText(plainMath(detail.correctAnswer || ""), 300),
      timestamp: now,
      mode: clipText(detail.mode || "practice", 40) || "practice",
      misses: misses,
      resolved: false
    });
    if (log.removed) delete log.removed[q.id];
    saveLog(current, log);
    pushProgress();
  }

  function noteAnswer(topic, correct) {
    if (!signedInUser()) return;
    var name = clipText(topic, 80);
    if (!name || name === "__proto__" || name === "constructor" || name === "prototype") return;
    var log = loadLog(current);
    var cell = log.topicStats[name] || { correct: 0, total: 0 };
    cell.total = (Number(cell.total) || 0) + 1;
    if (correct) cell.correct = (Number(cell.correct) || 0) + 1;
    if (cell.correct > cell.total) cell.correct = cell.total;
    log.topicStats[name] = { correct: cell.correct, total: cell.total };
    saveLog(current, log);
  }

  function recordQuiz(summary) {
    if (!signedInUser() || !summary) return Promise.resolve();
    var log = loadLog(current);
    var row = {
      id: clipText(summary.id || ("quiz-" + Date.now()), 80),
      date: summary.date || new Date().toISOString(),
      score: Math.max(0, Number(summary.score) || 0),
      total: Math.max(0, Number(summary.total) || 0),
      mode: clipText(summary.mode || "practice", 40) || "practice"
    };
    if (row.score > row.total) row.score = row.total;
    if (Array.isArray(summary.topics) && summary.topics.length) {
      var topics = [];
      summary.topics.forEach(function (topic) {
        var name = clipText(topic, 80);
        if (name && topics.indexOf(name) < 0 && topics.length < 12) topics.push(name);
      });
      if (topics.length) row.topics = topics;
    }
    var quizzes = (log.quizzes || []).filter(function (quiz) { return quiz && quiz.id !== row.id; });
    quizzes.unshift(row);
    log.quizzes = quizzes.slice(0, 50);
    saveLog(current, log);
    return pushProgress();
  }

  function listMisses() {
    var log = loadLog(current);
    return Object.keys(log.items).map(function (id) { return log.items[id]; }).filter(function (row) {
      return row && typeof row.id === "string";
    }).sort(function (a, b) { return (b.lastMissed || 0) - (a.lastMissed || 0); });
  }

  function resolveMiss(id) {
    if (!signedInUser()) return;
    var log = loadLog(current);
    if (!log.items[id]) return;
    log.items[id].resolved = true;
    var found = false;
    (log.missed || []).forEach(function (row) {
      if (row && row.questionId === id) {
        row.resolved = true;
        found = true;
      }
    });
    if (!found) {
      upsertMiss(log, {
        questionId: id,
        question: "",
        topic: log.items[id].topic || "",
        table: "",
        userAnswer: "",
        correctAnswer: "",
        timestamp: log.items[id].lastMissed || Date.now(),
        mode: "practice",
        misses: log.items[id].misses || 1,
        resolved: true
      });
    }
    saveLog(current, log);
    pushProgress();
  }

  function removeMiss(id) {
    if (!signedInUser()) return;
    var log = loadLog(current);
    delete log.items[id];
    log.missed = (log.missed || []).filter(function (row) { return row && row.questionId !== id; });
    log.removed = log.removed || {};
    log.removed[id] = Date.now();
    saveLog(current, log);
    pushProgress();
  }

  function clearMisses() {
    if (!signedInUser()) return;
    var log = loadLog(current);
    log.items = {};
    log.missed = [];
    log.removed = {};
    log.clearedAt = Date.now();
    saveLog(current, log);
    pushProgress();
  }

  function progressSummary() {
    if (!signedInUser()) return null;
    var payload = payloadFromLog(loadLog(current));
    var missed = payload.missed.slice().sort(function (a, b) {
      return (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0);
    }).slice(0, 20);
    var quizzes = payload.quizzes.slice().sort(function (a, b) {
      return String(b.date || "").localeCompare(String(a.date || ""));
    }).slice(0, 5);
    return { quizzes: quizzes, missed: missed, topicStats: payload.topicStats };
  }

  function noteTracker(snapshot) {
    if (!signedInUser() || !snapshot) return Promise.resolve();
    var log = loadLog(current);
    var merged = window.NetaSeen && typeof window.NetaSeen.mergeSeen === "function"
      ? window.NetaSeen.mergeSeen({
        seen: log.seen || {},
        seenRemoved: log.seenRemoved || {},
        seenClearedAt: log.seenClearedAt || 0
      }, snapshot)
      : snapshot;
    log.seen = merged.seen || {};
    log.seenRemoved = merged.seenRemoved || {};
    log.seenClearedAt = merged.seenClearedAt || 0;
    saveLog(current, log);
    return pushProgress();
  }

  function cloudProgress() {
    var log = loadLog(current);
    return {
      quizzes: log.quizzes || [],
      missed: log.missed || [],
      topicStats: log.topicStats || {}
    };
  }

  buildModal();
  paint();
  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", measureHeader);
  refresh();

  window.NetaAuth = {
    user: function () { return current; },
    ready: function () { return known; },
    open: open,
    onChange: function (fn) { if (typeof fn === "function") listeners.push(fn); },
    onProgress: function (fn) { if (typeof fn === "function") progressListeners.push(fn); },
    logMiss: logMiss,
    listMisses: listMisses,
    resolveMiss: resolveMiss,
    removeMiss: removeMiss,
    clearMisses: clearMisses,
    noteAnswer: noteAnswer,
    recordQuiz: recordQuiz,
    noteTracker: noteTracker,
    pushProgress: pushProgress,
    progressSummary: progressSummary,
    cloudProgress: cloudProgress
  };
})();

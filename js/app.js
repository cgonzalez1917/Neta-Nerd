/* Neta Nerd — static drill runner. No build step. */
(function () {
  "use strict";
  var LEVELS = ["II", "III", "IV"];
  var DOMAINS = [
    { id: "safety", label: "Safety" },
    { id: "theory", label: "Theory" },
    { id: "component", label: "Component" },
    { id: "systems", label: "Systems" }
  ];
  var DCO = {
    II: { safety: "15%", theory: "25%", component: "55%", systems: "5%" },
    III: { safety: "13%", theory: "23%", component: "47%", systems: "17%" },
    IV: { safety: "10%", theory: "15%", component: "55%", systems: "20%" }
  };
  var PROGRESS_KEY = "netanerd-progress-v1";
  var NEW_ONLY_KEY = "netanerd-new-only-v1";
  var SESSION_KEY = "netanerd-session-v1";
  var LIVE_KEY = "netanerd-live-v1";
  var ACTIVE_KEY = "netanerd-live-active-v1";
  var FORMULA_KEY = "netanerd-formulas-v1";
  var FORMULA_DOC = {
    ohms: "formulas-level-2.md/f2-ohm",
    ac: "formulas-level-2.md/f2-ac",
    triangle: "formulas-level-2.md/f2-power-triangle",
    three: "formulas-level-2.md/f2-three-phase",
    xfmr: "formulas-level-2.md/f2-xfmr",
    ir: "formulas-level-2.md/f2-ir",
    percent: "formulas-level-2.md/f2-percent",
    pickup: "formulas-level-2.md/f2-pickup",
    curve: "formulas-level-3.md/f3-c37112",
    trip: "formulas-level-3.md/f3-lt-st",
    ct: "formulas-level-3.md/f3-ct",
    ground: "formulas-level-3.md/f3-ground",
    pf: "formulas-level-3.md/f3-pf",
    seq: "formulas-level-3.md/f3-seq",
    pu: "formulas-level-3.md/f3-per-unit",
    diff: "formulas-level-3.md/f3-diff",
    coord: "formulas-level-4.md/f4-coord",
    xr: "formulas-level-4.md/f4-xr"
  };
  // Labels for the formula slugs on questions. A slug with no entry shows its words. doc is the study section, when there is one.
  var FORMULA_INFO = {
    "ac-peak-rms": { label: "Peak and rms voltage", doc: "ac" },
    "ac-reactance-impedance": { label: "Reactance, impedance and resonance", doc: "ac" },
    "battery-calcs": { label: "Battery capacity, gravity and connections" },
    "c37112-inverse-time": { label: "Inverse-time relay curves", doc: "curve" },
    "cable-test-math": { label: "Cable test math" },
    "capacitor-kvar": { label: "Capacitor kvar and capacitance" },
    "coordination-time-dial": { label: "Coordination margins and time dial", doc: "coord" },
    "ct-burden-saturation": { label: "CT burden and saturation", doc: "ct" },
    "ct-ratio": { label: "CT ratio and referral", doc: "pickup" },
    "differential-slope": { label: "Differential-relay slope", doc: "diff" },
    "full-load-current": { label: "Full-load current", doc: "xfmr" },
    "generator-protection-settings": { label: "Generator protection settings" },
    "ground-fault-current": { label: "Ground-fault current", doc: "ground" },
    "ground-testing": { label: "Ground testing math" },
    "i2r-heating-scaling": { label: "I\u00b2R heating and thermography" },
    "i2t-trip-timing": { label: "Trip-unit I\u00b2t timing", doc: "trip" },
    "ir-temperature-correction": { label: "Insulation resistance temperature correction", doc: "ir" },
    "meter-multiplier": { label: "Meter multipliers and Kh" },
    "motor-speed": { label: "Motor speed, slip and torque" },
    "multiple-of-pickup": { label: "Multiple of pickup and pickup settings", doc: "pickup" },
    "ohms-law": { label: "Ohm's law and Kirchhoff", doc: "ohms" },
    "paralleling-phasing": { label: "Phasing and paralleling" },
    "per-length-normalization": { label: "Per-length normalization" },
    "per-unit-system": { label: "Per-unit system and base change", doc: "pu" },
    "percent-difference": { label: "Percent difference", doc: "percent" },
    "percent-error": { label: "Percent error", doc: "percent" },
    "percent-impedance-fault-current": { label: "Percent impedance and fault current", doc: "xfmr" },
    "point-to-point-fault-current": { label: "Fault current down a cable run", doc: "xfmr" },
    "motor-contribution": { label: "Motor contribution to fault current", doc: "xfmr" },
    "percent-of-limit": { label: "Percent of a rating, limit or factor" },
    "pi-dar": { label: "PI and DAR", doc: "ir" },
    "power-triangle": { label: "Power triangle and power factor", doc: "triangle" },
    "resistance-temperature": { label: "Winding resistance and temperature" },
    "series-parallel-circuits": { label: "Series and parallel circuits", doc: "ohms" },
    "symmetrical-components": { label: "Symmetrical components and faults", doc: "seq" },
    "tan-delta-power-factor": { label: "Insulation power factor and tan \u03b4", doc: "pf" },
    "three-phase-power": { label: "Three-phase power and current", doc: "three" },
    "transformer-load-and-losses": { label: "Transformer load sharing and losses" },
    "unit-conversion": { label: "Unit and scale conversions" },
    "voltage-drop": { label: "Voltage drop" },
    "voltage-unbalance": { label: "Voltage and current unbalance" },
    "volts-per-hertz": { label: "Volts per hertz" },
    "xfmr-turns-ratio": { label: "Transformer ratio and polarity", doc: "xfmr" },
    "xr-offset": { label: "X/R and dc offset", doc: "xr" }
  };
  var app = document.getElementById("app");
  var state = {
    bank: null,
    docs: [],
    error: "",
    filters: { levels: ["II"], domains: DOMAINS.map(function (d) { return d.id; }), topics: [] },
    practiceCount: "25",
    newOnly: false
  };

  function h(tag, props) {
    var el = document.createElement(tag);
    var kids = Array.prototype.slice.call(arguments, 2);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.slice(0, 2) === "on" && typeof v === "function") el.addEventListener(k.slice(2), v);
      else if (v === false || v == null) return;
      else el.setAttribute(k, v);
    });
    kids.flat().forEach(function (kid) {
      if (kid == null || kid === false) return;
      el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    });
    return el;
  }

  function openSiteCalculator() {
    if (window.NetaCalc && typeof window.NetaCalc.toggle === "function") window.NetaCalc.toggle();
  }

  function calculatorButton(className) {
    var open = window.NetaCalc && window.NetaCalc.isOpen && window.NetaCalc.isOpen();
    return h("button", {
      type: "button",
      class: className || "btn",
      "data-calc-open": "true",
      "aria-expanded": open ? "true" : "false",
      "aria-controls": "calc-panel",
      "aria-haspopup": "dialog",
      onclick: openSiteCalculator
    }, "Calculator");
  }

  function openFormulaSheet() {
    if (window.NetaFormulas && typeof window.NetaFormulas.toggle === "function") window.NetaFormulas.toggle();
  }

  function formulasButton(className) {
    var open = window.NetaFormulas && window.NetaFormulas.isOpen && window.NetaFormulas.isOpen();
    return h("button", {
      type: "button",
      class: className || "btn",
      "data-formula-open": "true",
      "aria-expanded": open ? "true" : "false",
      "aria-controls": "formula-panel",
      "aria-haspopup": "dialog",
      onclick: openFormulaSheet
    }, "Formulas");
  }

  function loadJSON(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + " (" + r.status + ")");
      return r.json();
    });
  }

  function storageGet(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); }
    catch (e) { return null; }
  }
  function storageSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); }
    catch (e) { /* private mode */ }
  }
  state.newOnly = storageGet(NEW_ONLY_KEY) === true;
  function progress() {
    var p = storageGet(PROGRESS_KEY) || { seen: {}, sessions: [] };
    if (window.NetaSeen && typeof window.NetaSeen.ensure === "function" && window.NetaSeen.ensure(p)) saveProgress(p);
    return p;
  }
  function saveProgress(p) { storageSet(PROGRESS_KEY, p); }
  function recordAnswer(id, correct, choice) {
    var p = progress();
    var at = Date.now();
    p.seen[id] = { correct: !!correct, choice: choice, at: at };
    if (choice != null) {
      if (!p.seenSync || typeof p.seenSync !== "object") p.seenSync = {};
      p.seenSync[id] = at;
    }
    saveProgress(p);
    if (choice != null) {
      recordFormula(id, correct);
      syncTracker();
    }
  }
  function activeTracker() {
    var p = progress();
    var sync = p.seenSync && typeof p.seenSync === "object" ? p.seenSync : {};
    if (!window.NetaSeen) return sync;
    return window.NetaSeen.activeMap(sync, p.seenRemoved || {}, p.seenClearedAt || 0);
  }
  function trackerSnapshot() {
    if (window.NetaSeen && typeof window.NetaSeen.snapshot === "function") return window.NetaSeen.snapshot();
    var p = progress();
    return { seen: p.seenSync || {}, seenRemoved: p.seenRemoved || {}, seenClearedAt: p.seenClearedAt || 0 };
  }
  function syncTracker() {
    if (!authUser() || !window.NetaAuth || typeof window.NetaAuth.noteTracker !== "function") return;
    window.NetaAuth.noteTracker(trackerSnapshot());
  }
  function resetSeenSelection(questions) {
    var active = activeTracker();
    var ids = [];
    (questions || []).forEach(function (q) {
      if (q && active[q.id]) ids.push(q.id);
    });
    if (!ids.length) return;
    var noun = ids.length === 1 ? "question" : "questions";
    if (!window.confirm("Clear seen history for this selection? " + ids.length + " " + noun + " will count as new. Missed questions and quiz scores stay.")) return;
    var p = progress();
    var now = Date.now();
    if (!p.seenRemoved || typeof p.seenRemoved !== "object") p.seenRemoved = {};
    if (!p.seenSync || typeof p.seenSync !== "object") p.seenSync = {};
    ids.forEach(function (id) {
      p.seenRemoved[id] = now;
      delete p.seenSync[id];
    });
    saveProgress(p);
    syncTracker();
    render();
  }
  function startTrackerOver() {
    var signed = !!authUser();
    var where = signed ? "on this device and your other signed-in devices" : "on this device";
    if (!window.confirm("Start the new-question tracker over? This clears every seen question " + where + ". Missed questions and quiz scores stay.")) return;
    var p = progress();
    p.seenSync = {};
    p.seenRemoved = {};
    p.seenClearedAt = Date.now();
    saveProgress(p);
    syncTracker();
    render();
  }

  /* Weak formulas. Right and wrong counts per formula slug, kept on this device. */
  function formulaStats() {
    var raw = storageGet(FORMULA_KEY);
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  }
  function recordFormula(id, correct) {
    var q = state.bank && state.bank.byId[id];
    if (!q || !q.formula) return;
    var stats = formulaStats();
    var row = stats[q.formula];
    if (!row || typeof row !== "object") row = { right: 0, wrong: 0 };
    if (correct) row.right = (Number(row.right) || 0) + 1;
    else row.wrong = (Number(row.wrong) || 0) + 1;
    row.at = Date.now();
    stats[q.formula] = row;
    storageSet(FORMULA_KEY, stats);
  }
  function formulaLabel(slug) {
    var info = FORMULA_INFO[slug];
    if (info && info.label) return info.label;
    var words = String(slug).replace(/-/g, " ");
    return words.charAt(0).toUpperCase() + words.slice(1);
  }
  function formulaHref(slug) {
    var info = FORMULA_INFO[slug];
    return info && info.doc && FORMULA_DOC[info.doc] ? "#/study/" + FORMULA_DOC[info.doc] : "";
  }
  function formulaRows() {
    var stats = formulaStats();
    return Object.keys(stats).map(function (slug) {
      var right = Number(stats[slug].right) || 0;
      var wrong = Number(stats[slug].wrong) || 0;
      return { slug: slug, right: right, wrong: wrong, total: right + wrong, rate: right + wrong ? wrong / (right + wrong) : 0 };
    }).filter(function (r) { return r.total > 0; }).sort(function (a, b) {
      return b.rate - a.rate || b.wrong - a.wrong || b.total - a.total || (a.slug < b.slug ? -1 : 1);
    });
  }
  function weakPool() {
    var f = state.filters;
    var all = state.bank.questions.filter(function (q) { return q.formula; });
    var fit = all.filter(function (q) { return f.levels.indexOf(q.level) >= 0 && f.domains.indexOf(q.domain) >= 0; });
    return fit.length ? fit : all;
  }
  function weakFormulaDrill() {
    var tagged = weakPool();
    if (!tagged.length) return;
    var stats = formulaStats();
    var seen = progress().seen;
    var size = state.practiceCount === "all" ? 25 : (Number(state.practiceCount) || 10);
    size = Math.min(size, tagged.length);
    var keyed = tagged.map(function (q) {
      var st = stats[q.formula] || { right: 0, wrong: 0 };
      var total = (Number(st.right) || 0) + (Number(st.wrong) || 0);
      var weight = 0.1 + 4 * ((Number(st.wrong) || 0) + 0.25) / (total + 1);
      var last = seen[q.id];
      if (last) weight *= last.correct ? 0.6 : 2;
      return { q: q, key: Math.pow(Math.random(), 1 / weight) };
    }).sort(function (a, b) { return b.key - a.key; });
    var cap = Math.max(2, Math.ceil(size * 0.4));
    var perFormula = {};
    var picked = [];
    var spill = [];
    keyed.forEach(function (row) {
      if (picked.length >= size) return;
      var n = perFormula[row.q.formula] || 0;
      if (n >= cap) { spill.push(row.q); return; }
      perFormula[row.q.formula] = n + 1;
      picked.push(row.q);
    });
    while (picked.length < size && spill.length) picked.push(spill.shift());
    startDrill("practice", shuffle(picked), { ordered: true, focus: "formulas" });
  }
  function weakFormulasPanel(limit) {
    var rows = formulaRows();
    var taggedN = weakPool().length;
    var shown = rows.slice(0, limit || 6);
    return h("div", { class: "panel weak-formulas", style: "margin-top:14px" },
      h("h2", {}, "Weak formulas"),
      h("p", { class: "meta" }, rows.length
        ? "Your most-missed formulas first, from practice, timed, and mock answers on this device. " + taggedN + " formula-tagged questions fit the current Level and Domain chips."
        : "Answer calculation questions in practice, timed, or mock mode and the formulas you miss most are listed here. " + taggedN + " formula-tagged questions fit the current Level and Domain chips."),
      shown.length ? h("ul", { class: "miss-list weak-list" }, shown.map(function (r) {
        var href = formulaHref(r.slug);
        var pct = Math.round(r.rate * 100);
        return h("li", {},
          h("div", { class: "row", style: "justify-content:space-between" },
            href ? h("a", { href: href }, formulaLabel(r.slug)) : h("strong", {}, formulaLabel(r.slug)),
            h("span", { class: "tag " + (r.rate >= 0.5 ? "bad" : r.rate > 0 ? "" : "ok") }, pct + "% missed")
          ),
          h("div", { class: "progress", "aria-hidden": "true" }, h("i", { style: "width:" + pct + "%" })),
          h("p", { class: "meta" }, r.wrong + " missed, " + r.right + " right")
        );
      })) : null,
      h("div", { class: "actions" },
        h("button", { type: "button", class: "btn primary", disabled: taggedN ? null : true, onclick: weakFormulaDrill },
          rows.length ? "Practice weak formulas" : "Start formula practice"),
        rows.length ? h("button", { type: "button", class: "btn ghost small", onclick: function () {
          if (!window.confirm("Clear the formula miss rates on this device?")) return;
          storageSet(FORMULA_KEY, {});
          render();
        } }, "Reset formula stats") : null
      ),
      h("p", { class: "meta" }, "Practice sets lean toward the formulas you miss most. They follow the Level and Domain chips and the Length setting on the drills page (All means 25).")
    );
  }
  /* Calculation explanations use labeled lines (see CONTRIBUTING.md, "Step-by-step math explanations").
     Labels get bold text, formula tags get the same GIVEN / NOT GIVEN badges as the formula sheet,
     numbered lines indent, and the Answer value is bold. Other explanations render as before. */
  var EXPL_LINE = /^(Given|Formula \(on the NETA sheet\)|Formula \(not given \u2014 memorize\)|Rearrange|Plug in|Answer|Watch out|Source):\s*/;
  function explanationLine(line) {
    var m = EXPL_LINE.exec(line);
    if (!m) return h("div", { class: /^\d+\.\s/.test(line) ? "expl-line expl-num" : "expl-line" }, line);
    var label = m[1], rest = line.slice(m[0].length);
    if (label.indexOf("Formula") === 0) {
      var given = label.indexOf("NETA sheet") > 0;
      return h("div", { class: "expl-line expl-formula " + (given ? "is-given" : "is-memorize") },
        h("strong", { class: "expl-label" }, "Formula"), " ",
        h("span", { class: "fs-badge " + (given ? "fs-badge-given" : "fs-badge-memorize") }, given ? "Given" : "Not given \u2014 memorize"),
        " ", h("span", { class: "expl-math" }, rest));
    }
    var key = label.toLowerCase().replace(/\s+/g, "-");
    return h("div", { class: "expl-line expl-" + key },
      h("strong", { class: "expl-label" }, label + ":"),
      rest ? " " : null,
      rest ? (label === "Answer" ? h("strong", null, rest) : rest) : null);
  }
  function explanationEl(q) {
    var text = String(q.explanation || "");
    if (!/^Given:/m.test(text)) return h("p", { class: "expl" }, text);
    return h("div", { class: "expl expl-steps" }, text.split("\n").map(explanationLine));
  }
  function authUser() {
    if (!window.NetaAuth || typeof window.NetaAuth.user !== "function") return "";
    return window.NetaAuth.user() || "";
  }
  /* Bank strings carry \( \) math. Anything that leaves the page (logs, prompts, payloads, issue text) goes out as plain text. */
  function plainText(text) {
    if (window.NetaMath && typeof window.NetaMath.toPlain === "function") return window.NetaMath.toPlain(text);
    return String(text == null ? "" : text);
  }
  function answerText(q, choice) {
    if (!q || choice == null || !q.choices) return "No answer";
    return q.choices[choice] || "No answer";
  }
  function trackOutcome(q, correct, choice, mode) {
    if (!q || !authUser() || !window.NetaAuth) return;
    if (typeof window.NetaAuth.noteAnswer === "function") {
      window.NetaAuth.noteAnswer(topicTitle(q.topic), !!correct);
    }
    if (correct || choice == null || typeof window.NetaAuth.logMiss !== "function") return;
    window.NetaAuth.logMiss(q, {
      question: plainText(q.question || ""),
      topic: topicTitle(q.topic),
      table: plainText(q.reference || ""),
      userAnswer: plainText(answerText(q, choice)),
      correctAnswer: plainText((q.choices && q.choices[q.answer]) || ""),
      mode: mode || "practice"
    });
  }
  function publishQuiz(result, rows) {
    if (!result || !authUser() || !window.NetaAuth || typeof window.NetaAuth.recordQuiz !== "function") return;
    var seen = {};
    var topics = [];
    (rows || []).forEach(function (row) {
      var q = state.bank && state.bank.byId[row.id];
      if (!q) return;
      var title = topicTitle(q.topic);
      if (!title || seen[title]) return;
      seen[title] = true;
      topics.push(title);
    });
    window.NetaAuth.recordQuiz({
      id: String(result.mode || "quiz") + "-" + String(result.at),
      date: new Date(result.at).toISOString(),
      score: result.correct,
      total: result.total,
      mode: result.mode || "practice",
      topics: topics.slice(0, 12)
    });
  }
  function quizReviewPrompt(result) {
    var misses = ((result && result.rows) || []).filter(function (row) {
      return row && !row.correct && row.choice != null;
    });
    var lines = [];
    misses.slice(0, 6).forEach(function (row) {
      var q = state.bank && state.bank.byId[row.id];
      if (!q) return;
      lines.push(lines.length + 1 + ". " + plainText(q.question) + " I answered \"" + plainText(answerText(q, row.choice)) + "\" and the correct answer was \"" + plainText(q.choices[q.answer] || "") + "\" (" + topicTitle(q.topic) + ").");
    });
    var mode = (result && result.mode) || "quiz";
    var text = lines.length
      ? "Review the questions I missed on this " + mode + " and spot patterns. What should I study next?\n\n" + lines.join("\n")
      : "I just finished a " + mode + " and did not miss a question. Look at my recent quizzes and weak topics and tell me what to study next.";
    return text.length > 2000 ? text.slice(0, 2000) : text;
  }
  function missesReviewPrompt() {
    var rows = [];
    if (window.NetaAuth && typeof window.NetaAuth.cloudProgress === "function") {
      var cloud = window.NetaAuth.cloudProgress() || {};
      rows = (cloud.missed || []).filter(function (row) { return row && row.questionId && !row.resolved; });
      rows.sort(function (a, b) { return (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0); });
    }
    if (!rows.length) {
      return "I don't have any missed questions logged yet. Look at my recent quizzes and weak topics and tell me what to study next.";
    }
    var lines = rows.slice(0, 6).map(function (row, i) {
      var stem = plainText(row.question || row.questionId);
      return (i + 1) + ". " + stem + " I answered \"" + plainText(row.userAnswer || "No answer") + "\" and the correct answer was \"" + plainText(row.correctAnswer || "") + "\" (" + (row.topic || "general") + ").";
    });
    var text = "Review my newest missed questions and spot patterns. What should I study next?\n\n" + lines.join("\n");
    return text.length > 2000 ? text.slice(0, 2000) : text;
  }
  function missesFromResult(result) {
    return ((result && result.rows) || []).filter(function (row) {
      return row && !row.correct && row.choice != null;
    }).map(function (row) {
      var q = state.bank && state.bank.byId[row.id];
      return {
        qid: row.id,
        stem: q ? plainText(q.question) : row.id,
        picked: q ? plainText(answerText(q, row.choice)) : "",
        correct: q ? plainText((q.choices && q.choices[q.answer]) || "") : "",
        topic: q ? topicTitle(q.topic) : ""
      };
    });
  }
  function reviewKey(user, session, misses, lead) {
    var ids = [];
    (misses || []).forEach(function (miss) {
      var id = miss && (miss.qid || miss.questionId);
      if (id) ids.push(String(id));
    });
    ids.sort();
    return String(user || "") + "\n" + String(session || "") + "\n" + ids.join(",") + "\n" + String(lead || "");
  }
  function heldReview(user, key) {
    if (!key) return false;
    var rows = loadTutorChat(user);
    for (var i = 0; i < rows.length; i++) {
      if (rows[i] && rows[i].reviewKey === key) return true;
    }
    return false;
  }
  function claimReview(button) {
    if (state.reviewFlight) return false;
    var resolve;
    var flight = new Promise(function (done) { resolve = done; });
    state.reviewFlight = flight;
    state.reviewDone = function () {
      if (state.reviewFlight !== flight) return;
      state.reviewFlight = null;
      state.reviewDone = null;
      resolve();
    };
    if (button) button.disabled = true;
    return true;
  }
  function settleReview() {
    if (typeof state.reviewDone === "function") state.reviewDone();
  }
  function openTutorForQuiz(result, button) {
    if (!authUser()) return;
    if (!claimReview(button)) return;
    state.tutorAutoAsk = "";
    reviewPickRows = result && Array.isArray(result.rows) ? result.rows.slice() : null;
    state.tutorReview = {
      session: (result && result.tutorSession) || "",
      misses: missesFromResult(result),
      mode: (result && result.mode) || "quiz"
    };
    var opened = false;
    var go = function () {
      if (opened) return;
      opened = true;
      if (parseHash() === "/tutor") render();
      else location.hash = "#/tutor";
    };
    var pending = window.NetaAuth && typeof window.NetaAuth.pushProgress === "function"
      ? window.NetaAuth.pushProgress()
      : Promise.resolve();
    Promise.resolve(pending).then(go, go);
  }
  function reviewTutorButton(result) {
    if (!authUser()) return null;
    return h("button", {
      type: "button",
      class: "btn",
      "data-tutor": "review-quiz",
      onclick: function (ev) { openTutorForQuiz(result, ev.currentTarget); }
    }, "Review with Tutor");
  }
  function missedIds() {
    var seen = progress().seen;
    return Object.keys(seen).filter(function (id) { return seen[id] && !seen[id].correct; });
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pool() {
    var f = state.filters;
    return state.bank.questions.filter(function (q) {
      return f.levels.indexOf(q.level) >= 0 && f.domains.indexOf(q.domain) >= 0 && f.topics.indexOf(q.topic) >= 0;
    });
  }

  function levelLabel(level) {
    if (!level) return "NETA level missing";
    return "NETA Level " + level;
  }

  function domainLabel(id) {
    var d = DOMAINS.find(function (x) { return x.id === id; });
    return d ? d.label : id;
  }

  function questionTags(q) {
    return h("div", { class: "tags" },
      h("span", { class: "tag level" }, levelLabel(q.level)),
      h("span", { class: "tag domain" }, domainLabel(q.domain)),
      h("span", { class: "tag topic" }, topicTitle(q.topic)),
      h("span", { class: "meta id" }, q.id)
    );
  }

  function topicTitle(id) {
    var t = state.bank.topics.find(function (x) { return x.id === id; });
    return t ? t.title : id;
  }

  function safeHttps(url) {
    try {
      var u = new URL(url);
      return u.protocol === "https:" ? u.href : "";
    } catch (e) { return ""; }
  }

  function issueLink(q) {
    var base = state.bank.issuesUrl;
    var body = [
      "Question ID: " + q.id,
      "Level: " + q.level,
      "Domain: " + q.domain,
      "Topic: " + q.topic,
      "",
      "Question:",
      plainText(q.question),
      "",
      "Choices:",
      q.choices.map(function (c, i) { return i + ". " + plainText(c); }).join("\n"),
      "",
      "What looks wrong:",
      ""
    ].join("\n");
    return base + "?title=" + encodeURIComponent("Question " + q.id) + "&body=" + encodeURIComponent(body);
  }

  function studyHref(kb) {
    if (!kb) return "";
    var parts = String(kb).split("#");
    return "#/study/" + parts[0] + (parts[1] ? "/" + parts[1] : "");
  }

  function questionImageSrc(q) {
    var src = q && q.image;
    if (typeof src !== "string" || !src || src.indexOf("..") >= 0 || src.indexOf("://") >= 0 || src.charAt(0) === "/") return "";
    return src;
  }
  function questionFigure(q, cls) {
    var src = questionImageSrc(q);
    if (!src) return null;
    var diagram = /\.svg$/i.test(src);
    return h("figure", { class: diagram ? cls + " q-figure-diagram" : cls },
      h("img", {
        src: src,
        alt: q.image_alt || "",
        width: q.image_width,
        height: q.image_height,
        decoding: "async"
      }),
      q.image_credit ? h("figcaption", {}, q.image_credit) : null
    );
  }

  function present(q) {
    var order = shuffle(q.choices.map(function (_, i) { return i; }));
    return { id: q.id, order: order, picked: null, revealed: false, recorded: false };
  }

  function sourceQuestion(item) {
    return state.bank.byId[item.id];
  }
  function shownChoices(item) {
    var q = sourceQuestion(item);
    return item.order.map(function (i) { return q.choices[i]; });
  }
  function pickedOriginal(item) {
    if (item.picked == null) return null;
    return item.order[item.picked];
  }
  function isCorrect(item) {
    var q = sourceQuestion(item);
    return pickedOriginal(item) === q.answer;
  }

  function liveMap() {
    var map = storageGet(LIVE_KEY);
    if (!map || typeof map !== "object" || Array.isArray(map)) return {};
    return map;
  }
  function itemFits(item) {
    if (!item || !state.bank) return false;
    var q = state.bank.byId[item.id];
    if (!q || !Array.isArray(item.order) || item.order.length !== q.choices.length) return false;
    for (var i = 0; i < item.order.length; i++) {
      if (!Number.isInteger(item.order[i]) || item.order[i] < 0 || item.order[i] >= q.choices.length) return false;
    }
    return true;
  }
  function sessionUsable(session) {
    if (!session || !session.mode || !Array.isArray(session.items) || !session.items.length) return false;
    if (!Number.isInteger(session.index) || session.index < 0 || session.index >= session.items.length) return false;
    if (!state.bank) return true;
    for (var i = 0; i < session.items.length; i++) {
      if (!itemFits(session.items[i])) return false;
    }
    return true;
  }
  function saveLive(session) {
    if (!session || !session.mode) return;
    var map = liveMap();
    map[session.mode] = session;
    storageSet(LIVE_KEY, map);
  }
  function clearLive(mode) {
    if (!mode) return;
    var map = liveMap();
    if (map[mode]) {
      delete map[mode];
      storageSet(LIVE_KEY, map);
    }
    if (storageGet(ACTIVE_KEY) === mode) {
      try { localStorage.removeItem(ACTIVE_KEY); } catch (e) {}
    }
  }
  function loadLive(mode) {
    var session = liveMap()[mode];
    if (!session) return null;
    if (session.mode !== mode || !sessionUsable(session)) {
      clearLive(mode);
      return null;
    }
    return session;
  }
  function rememberActive(mode) {
    if (mode && mode !== "mock") storageSet(ACTIVE_KEY, mode);
  }
  function saveSession(session) {
    saveLive(session);
    if (session && session.mode) rememberActive(session.mode);
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  }
  function loadSession() {
    var mode = storageGet(ACTIVE_KEY);
    if (!mode || mode === "mock") return null;
    return loadLive(mode);
  }
  function clearSession(session) {
    var mode = session && session.mode;
    if (!mode) mode = storageGet(ACTIVE_KEY);
    clearLive(mode);
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  }
  function clockText(ms) {
    var s = Math.ceil(Math.max(0, ms) / 1000);
    var h = Math.floor(s / 3600);
    var m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    var sec = String(s % 60).padStart(2, "0");
    return h + ":" + m + ":" + sec;
  }
  function answeredCount(session) {
    return session.items.filter(function (item) { return item.picked != null; }).length;
  }
  function resumeTitle(mode) {
    if (mode === "timed") return "Timed exam";
    if (mode === "mock") return "Mock exam";
    if (mode === "missed") return "Missed review";
    return "Practice";
  }
  function resumeButton(mode) {
    if (mode === "timed" || mode === "mock") return "Resume exam";
    if (mode === "missed") return "Resume review";
    return "Resume practice";
  }
  function resumeSession(mode) {
    if (mode === "mock") {
      location.hash = "#/mock/run";
      return;
    }
    rememberActive(mode);
    if ((location.hash || "#/") === "#/run") render();
    else location.hash = "#/run";
  }
  function resumeBanner(session) {
    var title = resumeTitle(session.mode);
    var low = session.mode === "mock" ? "300" : "60";
    return h("div", { class: "resume-banner panel" },
      h("p", { class: "resume-copy" },
        h("b", {}, title + " in progress"),
        " · " + answeredCount(session) + " of " + session.items.length + " answered",
        session.endsAt ? " · " : null,
        session.endsAt ? h("span", {
          class: "timer",
          "data-ends": String(session.endsAt),
          "data-mode": session.mode,
          "data-low": low
        }, clockText(session.endsAt - Date.now())) : null,
        session.endsAt ? " left" : null
      ),
      h("div", { class: "actions" },
        h("button", {
          type: "button",
          class: "btn ghost small",
          onclick: function () { clearLive(session.mode); render(); }
        }, "Discard"),
        h("button", {
          type: "button",
          class: "btn primary small",
          onclick: function () { resumeSession(session.mode); }
        }, resumeButton(session.mode))
      )
    );
  }
  function appendResumeBanners(modes) {
    modes.forEach(function (mode) {
      var session = loadLive(mode);
      if (!session || (session.endsAt && session.endsAt <= Date.now())) return;
      app.append(resumeBanner(session));
    });
  }
  function armBannerClocks() {
    var nodes = [].slice.call(app.querySelectorAll("[data-ends]"));
    if (!nodes.length) return;
    var tick = function () {
      var expired = null;
      nodes.forEach(function (el) {
        if (expired) return;
        var left = Number(el.getAttribute("data-ends")) - Date.now();
        var lowAt = Number(el.getAttribute("data-low")) || 60;
        if (left <= 0) {
          el.textContent = "0:00:00";
          el.className = "timer low";
          expired = el.getAttribute("data-mode");
          return;
        }
        el.textContent = clockText(left);
        el.className = "timer" + (Math.ceil(left / 1000) < lowAt ? " low" : "");
      });
      if (!expired) return;
      if (state._timer) { clearInterval(state._timer); state._timer = null; }
      var session = loadLive(expired);
      if (!session) return;
      if (expired === "mock") finishMock(session, "time");
      else finish(session, "time");
    };
    tick();
    state._timer = setInterval(tick, 250);
  }
  function claimExpired(mode) {
    var session = loadLive(mode);
    if (!session || !session.endsAt || session.endsAt > Date.now()) return false;
    if (mode === "mock") finishMock(session, "time");
    else finish(session, "time");
    return !loadLive(mode);
  }
  function migrateSessions() {
    var old = null;
    var oldMock = null;
    try { old = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch (e) {}
    try { oldMock = JSON.parse(sessionStorage.getItem(MOCK_SESSION) || "null"); } catch (e) {}
    if (old && old.mode && old.mode !== "mock" && !liveMap()[old.mode] && sessionUsable(old)) {
      saveLive(old);
      if (!storageGet(ACTIVE_KEY)) rememberActive(old.mode);
    }
    if (oldMock && oldMock.mode === "mock" && !liveMap().mock && sessionUsable(oldMock)) saveLive(oldMock);
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
    try { sessionStorage.removeItem(MOCK_SESSION); } catch (e) {}
  }

  var MOCK_FRACTIONS = {
    II: { safety: 0.15, theory: 0.25, component: 0.55, systems: 0.05 },
    III: { safety: 0.13, theory: 0.23, component: 0.47, systems: 0.17 },
    IV: { safety: 0.10, theory: 0.15, component: 0.55, systems: 0.20 }
  };
  function mockFormats(level) {
    if (level === "IV") {
      return [
        { id: "full", label: "Full", count: 65, minutes: 120 },
        { id: "half", label: "Half", count: 33, minutes: 60 }
      ];
    }
    return [
      { id: "full", label: "Full", count: 100, minutes: 120 },
      { id: "half", label: "Half", count: 50, minutes: 60 }
    ];
  }
  var MOCK_KEY = "netanerd-mock-v1";
  var MOCK_SESSION = "netanerd-mock-session-v1";
  var MOCK_RESULT = "netanerd-mock-result-v1";
  var LEVEL2_SCORE_NOTE = "The real NETA Level 2 exam requires a scaled score of 410 (200–500 scale). NETA does not publish how raw scores convert, so this practice score is not a scaled score or a pass/fail result.";
  var CERT_URL = "https://www.netaworld.org/technician-certification";
  var SCORE_FAQ_URL = "https://www.netaworld.org/accreditation/exam-score-faqs";

  function examDomainName(id) {
    if (id === "component") return "Component Testing";
    if (id === "systems") return "Systems and Commissioning";
    return domainLabel(id);
  }
  function officialWeightText(level) {
    var w = DCO[level] || DCO.II;
    return DOMAINS.map(function (d) { return examDomainName(d.id) + " " + w[d.id]; }).join(", ") + ".";
  }
  function officialLevelName(level) {
    if (level === "IV") return "Level IV";
    if (level === "III") return "Level III";
    return "Level II";
  }
  function practiceScoreNote(level) {
    if (level === "IV") {
      return "The real NETA Level 4 exam requires a scaled score of 410 (200–500 scale). NETA does not publish how raw scores convert, so this practice score is not a scaled score or a pass/fail result.";
    }
    if (level === "III") {
      return "The real NETA Level 3 exam requires a scaled score of 410 (200–500 scale). NETA does not publish how raw scores convert, so this practice score is not a scaled score or a pass/fail result.";
    }
    return LEVEL2_SCORE_NOTE;
  }
  function scoreSourceLine() {
    return h("p", { class: "meta" },
      "Sources: ",
      h("a", { href: CERT_URL, target: "_blank", rel: "noopener noreferrer" }, "NETA technician certification"),
      " (item count, time, scaled 410 on a 200–500 scale, and domain weights). ",
      h("a", { href: SCORE_FAQ_URL, target: "_blank", rel: "noopener noreferrer" }, "NETA exam score FAQs"),
      " (no published conversion from a raw score to the scaled score)."
    );
  }
  function practiceExamTitle(level) {
    if (level === "IV") return "Level 4 Practice Exam";
    if (level === "III") return "Level 3 Practice Exam";
    return "Level 2 Practice Exam";
  }
  /* Test hook only. Set window.__netaMockDevSeconds to a positive number
     before Next on Welcome to shorten that attempt. Not a user setting. */
  function mockAllottedMs(minutes) {
    var dev = window.__netaMockDevSeconds;
    if (typeof dev === "number" && isFinite(dev) && dev > 0 && dev <= 7200) return Math.round(dev * 1000);
    return minutes * 60 * 1000;
  }
  function examClock(ms) {
    return window.NetaExamMarks.formatClock(ms);
  }
  function mockScreen(session) {
    var name = session.screen;
    if (name === "welcome" || name === "rules" || name === "tutorial" || name === "item" || name === "review" || name === "thanks") return name;
    return session.endsAt ? "item" : "welcome";
  }
  function usedText(seconds) {
    var s = Math.max(0, seconds | 0);
    return Math.floor(s / 60) + " min " + (s % 60) + " sec";
  }
  function clockSvg() {
    return '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7.5V12l3 2" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  }
  function flagSvg(filled) {
    var fill = filled ? "#FFE14A" : "none";
    var stroke = filled ? "#8A6500" : "currentColor";
    return '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 3v18" fill="none" stroke="' + stroke + '" stroke-width="2"/><path d="M6 4h11l-2.2 4 2.2 4H6z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/></svg>';
  }

  function mockQuotas(level, total) {
    var weights = MOCK_FRACTIONS[level];
    var parts = DOMAINS.map(function (d) {
      var exact = weights[d.id] * total;
      return { id: d.id, n: Math.floor(exact), frac: exact - Math.floor(exact) };
    });
    var used = parts.reduce(function (sum, p) { return sum + p.n; }, 0);
    var order = parts.slice().sort(function (a, b) { return b.frac - a.frac || b.n - a.n; });
    var i = 0;
    while (used < total) {
      order[i].n += 1;
      used += 1;
      i += 1;
    }
    var out = {};
    parts.forEach(function (p) { out[p.id] = p.n; });
    return out;
  }

  function domainPool(level, domain) {
    return state.bank.questions.filter(function (q) { return q.level === level && q.domain === domain; });
  }

  function canFillMock(level, total) {
    var quotas = mockQuotas(level, total);
    return DOMAINS.every(function (d) { return domainPool(level, d.id).length >= quotas[d.id]; });
  }

  function drawMock(level, total) {
    var quotas = mockQuotas(level, total);
    var picked = [];
    var short = false;
    DOMAINS.forEach(function (d) {
      var all = domainPool(level, d.id);
      var verified = shuffle(all.filter(function (q) { return q.verified; }));
      var rest = shuffle(all.filter(function (q) { return !q.verified; }));
      var take = verified.slice(0, quotas[d.id]);
      if (take.length < quotas[d.id]) take = take.concat(rest.slice(0, quotas[d.id] - take.length));
      if (take.length < quotas[d.id]) short = true;
      picked = picked.concat(take);
    });
    if (short || picked.length !== total) return null;
    return shuffle(picked);
  }

  function loadMockSession() { return loadLive("mock"); }
  function saveMockSession(session) {
    saveLive(session);
    try { sessionStorage.removeItem(MOCK_SESSION); } catch (e) {}
  }
  function clearMockSession() {
    clearLive("mock");
    try { sessionStorage.removeItem(MOCK_SESSION); } catch (e) {}
  }
  function mockHistory() {
    return storageGet(MOCK_KEY) || [];
  }
  function saveMockHistory(list) { storageSet(MOCK_KEY, list); }

  function startMock(level, formatId) {
    var existing = loadMockSession();
    if (existing && !window.confirm("A practice exam is already in progress on this device. Start a new one and discard it?")) return;
    var format = mockFormats(level).filter(function (f) { return f.id === formatId; })[0];
    if (!format || !canFillMock(level, format.count)) return;
    var list = drawMock(level, format.count);
    if (!list) return;
    var session = {
      mode: "mock",
      level: level,
      format: format.id,
      minutes: format.minutes,
      settings: {
        level: level,
        domains: DOMAINS.map(function (d) { return d.id; }),
        topics: state.bank.topics.map(function (t) { return t.id; }),
        length: format.count,
        format: format.id
      },
      items: list.map(function (q) {
        var item = present(q);
        item.flagged = false;
        return item;
      }),
      index: 0,
      startedAt: null,
      endsAt: null,
      screen: "welcome",
      fromReview: false,
      reviewFilter: "all",
      sectionOpen: true,
      hideClock: false,
      hideCount: false,
      scratch: "",
      agreed: false,
      tutorialStep: 0,
      fiveWarned: false,
      fiveShow: false,
      demo: { flagged: false, picked: null, eliminated: [], marks: [], comment: "" },
      tutorSession: (window.NetaTutorReview && window.NetaTutorReview.acceptPrefire(authUser())) ? draftSessionNew() : ""
    };
    state.examDialog = null;
    saveMockSession(session);
    location.hash = "#/mock/run";
  }

  function beginMockExam(session) {
    session.screen = "item";
    session.index = 0;
    session.fromReview = false;
    session.startedAt = Date.now();
    session.endsAt = session.startedAt + mockAllottedMs(session.minutes);
    session.fiveWarned = false;
    session.fiveShow = false;
    state.examDialog = null;
    state.strikeMode = false;
    state.highlightMenu = false;
    state.pendingSel = null;
    saveMockSession(session);
    render();
  }

  function discardMockAttempt() {
    state.examDialog = null;
    clearMockSession();
    location.hash = "#/mock";
  }

  function domainTallies(rows) {
    var out = {};
    DOMAINS.forEach(function (d) { out[d.id] = { correct: 0, total: 0 }; });
    rows.forEach(function (row) {
      var q = state.bank.byId[row.id];
      if (!q || !out[q.domain]) return;
      out[q.domain].total += 1;
      if (row.correct) out[q.domain].correct += 1;
    });
    return out;
  }

  function finishMock(session, reason) {
    if (!session || session._done || state._finishing) return;
    state._finishing = true;
    session._done = true;
    if (!sessionUsable(session)) {
      clearMockSession();
      location.hash = "#/mock";
      state._finishing = false;
      return;
    }
    var rows = session.items.map(function (item) {
      var q = sourceQuestion(item);
      var choice = pickedOriginal(item);
      var ok = choice === q.answer;
      return {
        id: q.id,
        choice: choice,
        correct: !!ok && choice != null,
        flagged: !!item.flagged,
        comment: typeof item.comment === "string" ? item.comment : ""
      };
    });
    var correct = rows.filter(function (r) { return r.correct; }).length;
    rows.forEach(function (row) {
      recordAnswer(row.id, row.correct, row.choice);
      var q = state.bank.byId[row.id];
      if (q) trackOutcome(q, row.correct, row.choice, "mock");
    });
    var allotted = session.minutes * 60;
    var elapsed = session.startedAt ? Math.max(0, Math.round((Date.now() - session.startedAt) / 1000)) : 0;
    var result = {
      mode: "mock",
      reason: reason || "submitted",
      level: session.level,
      format: session.format,
      minutes: session.minutes,
      rows: rows,
      correct: correct,
      total: rows.length,
      seconds: Math.min(allotted, elapsed),
      pct: rows.length ? Math.round(100 * correct / rows.length) : 0,
      domains: domainTallies(rows),
      at: Date.now()
    };
    var history = [result].concat(mockHistory()).slice(0, 8);
    saveMockHistory(history);
    publishQuiz(result, rows);
    result.tutorSession = session.tutorSession || "";
    try { sessionStorage.setItem(MOCK_RESULT, JSON.stringify(result)); } catch (e) {}
    queueSessionMisses(session, rows);
    state.examDialog = null;
    clearMockSession();
    location.hash = "#/mock/results";
    state._finishing = false;
  }

  function startDrill(mode, questions, opts) {
    var list = questions.slice();
    var count = list.length;
    var ordered = !!(opts && opts.ordered);
    var seenNote = "";
    var fresh = state.newOnly && window.NetaSeen && (mode === "timed" || (mode === "practice" && !ordered));
    if (fresh) {
      var want = mode === "timed"
        ? Math.min(25, list.length)
        : (state.practiceCount === "all" ? list.length : Math.min(Number(state.practiceCount) || list.length, list.length));
      var picked = window.NetaSeen.pickUnseenFirst(list, activeTracker(), want);
      list = shuffle(picked.questions);
      count = list.length;
      seenNote = picked.note || "";
    } else if (mode === "timed") {
      var n = Math.min(25, list.length);
      list = shuffle(list).slice(0, n);
      count = list.length;
    } else if (mode === "practice" && !ordered) {
      list = shuffle(list);
      if (state.practiceCount !== "all") {
        list = list.slice(0, Math.min(Number(state.practiceCount) || list.length, list.length));
      }
      count = list.length;
    }
    if (!count) return;
    var seconds = count * 72;
    var session = {
      mode: mode,
      items: list.map(function (q) {
        var item = present(q);
        item.flagged = false;
        return item;
      }),
      index: 0,
      startedAt: Date.now(),
      endsAt: mode === "timed" ? Date.now() + seconds * 1000 : null,
      focus: opts && opts.focus ? opts.focus : null,
      seenNote: seenNote,
      tutorSession: (window.NetaTutorReview && window.NetaTutorReview.acceptPrefire(authUser())) ? draftSessionNew() : "",
      filters: JSON.parse(JSON.stringify(state.filters)),
      settings: {
        levels: state.filters.levels.slice(),
        domains: state.filters.domains.slice(),
        topics: state.filters.topics.slice(),
        length: mode === "practice" ? (ordered ? String(count) : state.practiceCount) : (mode === "timed" ? String(count) : "missed")
      }
    };
    saveSession(session);
    if ((location.hash || "#/") === "#/run") render();
    else location.hash = "#/run";
  }

  function finish(session, reason) {
    if (!session || session._done || state._finishing) return;
    state._finishing = true;
    session._done = true;
    if (!sessionUsable(session)) {
      clearSession(session);
      location.hash = "#/drills";
      state._finishing = false;
      return;
    }
    var rows = session.items.map(function (item) {
      var q = sourceQuestion(item);
      var choice = pickedOriginal(item);
      var ok = choice === q.answer;
      var answered = choice != null;
      if (!item.recorded) {
        recordAnswer(q.id, ok && answered, choice);
        trackOutcome(q, ok && answered, choice, session.mode);
      }
      return { id: q.id, choice: choice, correct: ok && answered, answered: answered };
    });
    var correct = rows.filter(function (r) { return r.correct; }).length;
    var elapsed = Math.max(0, Math.round((Date.now() - session.startedAt) / 1000));
    if (session.endsAt) {
      var allotted = Math.max(0, Math.round((session.endsAt - session.startedAt) / 1000));
      elapsed = Math.min(elapsed, allotted);
    }
    var result = {
      mode: session.mode,
      reason: reason || "submitted",
      rows: rows,
      correct: correct,
      total: rows.length,
      seconds: elapsed,
      at: Date.now()
    };
    var p = progress();
    p.sessions = [{ mode: result.mode, correct: correct, total: result.total, at: result.at, seconds: result.seconds }].concat(p.sessions || []).slice(0, 8);
    saveProgress(p);
    publishQuiz(result, rows);
    result.tutorSession = session.tutorSession || "";
    try { sessionStorage.setItem("netanerd-result-v1", JSON.stringify(result)); } catch (e) {}
    queueSessionMisses(session, rows);
    clearSession(session);
    location.hash = "#/results";
    state._finishing = false;
  }

  function parseHash() {
    var raw = (location.hash || "#/").replace(/^#/, "") || "/";
    var path = raw.split("?")[0];
    return path.charAt(0) === "/" ? path : "/" + path;
  }

  function toggle(list, id) {
    var i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1);
    else list.push(id);
  }

  function chipRow(label, items, selected, onToggle) {
    return h("div", { class: "row", style: "margin: 8px 0" },
      h("div", { class: "filter-label" }, label),
      items.map(function (item) {
        var id = item.id || item;
        var on = selected.indexOf(id) >= 0;
        return h("button", {
          type: "button", class: "chip" + (label === "Domain" ? " domain" : ""),
          "aria-pressed": on ? "true" : "false",
          onclick: function () { onToggle(id); render(); }
        }, item.label || item);
      })
    );
  }

  function placeholderData() {
    return window.NETA_PLACEHOLDERS || null;
  }

  function exampleTag(on) {
    return on ? h("span", { class: "tag" }, "EXAMPLE") : null;
  }

  function safeArt(svg) {
    return typeof svg === "string" && svg.indexOf("<svg") === 0 ? svg : "";
  }

  var newsToken = 0;
  var toolsState = { person: "all", data: null, error: "", token: 0 };
  var TOOL_DISTRIBUTORS = [
    { name: "Newark", href: "https://www.newark.com/" },
    { name: "Digi-Key", href: "https://www.digikey.com/" },
    { name: "Mouser", href: "https://www.mouser.com/" },
    { name: "Allied Electronics", href: "https://us.rs-online.com/" },
    { name: "Grainger", href: "https://www.grainger.com/" },
    { name: "Pomona (where to buy)", href: "https://www.pomonaelectronics.com/where-to-buy/distributors" },
    { name: "Fluke", href: "https://www.fluke.com/" },
    { name: "Project 96 Workwear", href: "https://www.project96workwear.com/" }
  ];
  /* Publisher photos on the home news list. Set false to show the blue
     wave on every headline instead. One switch, in this file. */
  var NEWS_THUMBS = true;
  var NEWS_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function formatNewsDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return NEWS_MONTHS[d.getUTCMonth()] + " " + d.getUTCDate() + ", " + d.getUTCFullYear();
  }

  function newsItemOk(item) {
    if (!item) return false;
    if (typeof item.title !== "string" || !item.title.trim()) return false;
    if (typeof item.href !== "string" || item.href.indexOf("https://") !== 0 || /\s/.test(item.href)) return false;
    if (typeof item.source !== "string" || !item.source.trim()) return false;
    if (typeof item.date !== "string" || isNaN(new Date(item.date).getTime())) return false;
    return true;
  }

  function newsImageUrl(item) {
    if (!NEWS_THUMBS) return "";
    var url = item && item.image;
    if (typeof url !== "string") return "";
    if (url.indexOf("https://") !== 0 || /\s/.test(url) || url.length > 2000) return "";
    return url;
  }

  function newsWave() {
    return '<svg viewBox="0 0 64 48" width="64" height="48" aria-hidden="true">' +
      '<rect width="64" height="48" fill="#0b0d0f"/>' +
      '<path d="M4 26 C12 26 12 12 20 12 S28 40 36 40 44 26 52 26 60 26 60 26" fill="none" stroke="#00e5ff" stroke-width="1.6"/>' +
      "</svg>";
  }

  function newsThumb(item) {
    var wave = newsWave();
    var box = h("span", { class: "news-thumb" });
    var url = newsImageUrl(item);
    if (!url) {
      box.innerHTML = wave;
      return box;
    }
    var img = h("img", {
      src: url,
      alt: "",
      width: "64",
      height: "48",
      loading: "lazy",
      decoding: "async",
      referrerpolicy: "no-referrer"
    });
    img.addEventListener("error", function () {
      if (img.parentNode) img.parentNode.innerHTML = wave;
    });
    box.append(img);
    return box;
  }

  function newsList(items) {
    return h("ul", { class: "news-list" }, items.map(function (item) {
      var when = formatNewsDate(item.date);
      var meta = item.source;
      if (when) meta = meta + " · " + when;
      return h("li", {},
        h("a", {
          class: "news-hit",
          href: item.href,
          target: "_blank",
          rel: "noopener noreferrer"
        },
          newsThumb(item),
          h("span", { class: "news-copy" },
            h("span", { class: "news-title" }, item.title),
            h("span", { class: "news-src" }, meta)
          )
        )
      );
    }));
  }

  function fillNews(slot, token) {
    function paint(payload, saved) {
      if (token !== newsToken) return;
      var items = ((payload && payload.items) || []).filter(newsItemOk).slice(0, 8);
      slot.replaceChildren();
      if (!items.length) {
        slot.append(h("p", { class: "news-empty" }, "Headlines are not available right now. Check back later."));
        return;
      }
      slot.append(newsList(items));
      if (saved) slot.append(h("p", { class: "news-empty" }, "Showing saved headlines."));
    }
    function saved() {
      return fetch("data/news.json").then(function (r) {
        if (!r.ok) throw new Error("saved");
        return r.json();
      }).then(function (data) {
        paint(data, true);
      }).catch(function () {
        paint(null, false);
      });
    }
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    fetch("api/news", ctrl ? { signal: ctrl.signal } : undefined).then(function (r) {
      if (!r.ok) throw new Error("news");
      return r.json();
    }).then(function (data) {
      if (!((data && data.items) || []).some(newsItemOk)) throw new Error("empty");
      clearTimeout(timer);
      paint(data, false);
    }).catch(function () {
      clearTimeout(timer);
      return saved();
    });
  }

  function newsPanel() {
    var token = ++newsToken;
    var slot = h("div", { "aria-live": "polite" },
      h("p", { class: "news-empty" }, "Loading headlines…")
    );
    fillNews(slot, token);
    return h("section", { class: "panel news", "aria-labelledby": "news-h" },
      h("header", { class: "panel-h" },
        h("h2", { id: "news-h" }, "NETA News")
      ),
      slot
    );
  }

  function renderFieldDesk() {
    document.title = "Home · Neta Nerd";
    appendResumeBanners(["timed", "mock", "practice", "missed"]);
    var data = placeholderData();
    if (!data || !data.deck) {
      app.append(h("h1", {}, "Field desk"), h("p", {}, "The placeholder file did not load."));
      return;
    }
    var slides = data.deck.slides || [];
    var index = 0;
    var figs = slides.map(function (slide, idx) {
      return h("figure", {
        class: "slide" + (idx === 0 ? " is-on" : ""),
        "aria-hidden": idx === 0 ? "false" : "true"
      },
        h("div", { class: "art-frame", html: safeArt(slide.svg) }),
        h("figcaption", {}, slide.caption || "")
      );
    });
    var dots = slides.map(function (slide, idx) {
      return h("button", {
        type: "button",
        class: "deck-dot" + (idx === 0 ? " is-on" : ""),
        role: "tab",
        "aria-label": slide.caption || ("Example image " + (idx + 1)),
        "aria-selected": idx === 0 ? "true" : "false"
      });
    });
    function show(next) {
      if (!slides.length) return;
      index = (next % slides.length + slides.length) % slides.length;
      figs.forEach(function (fig, idx) {
        var on = idx === index;
        fig.classList.toggle("is-on", on);
        fig.setAttribute("aria-hidden", on ? "false" : "true");
      });
      dots.forEach(function (dot, idx) {
        var on = idx === index;
        dot.classList.toggle("is-on", on);
        dot.setAttribute("aria-selected", on ? "true" : "false");
      });
    }
    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function () { show(idx); });
    });
    var deck = h("section", { class: "panel deck", "aria-labelledby": "deck-h" },
      h("header", { class: "panel-h" },
        h("h2", { id: "deck-h" }, data.deck.heading || "Electrical construction"),
        exampleTag(data.deck.example)
      ),
      h("div", { class: "slides" }, figs),
      h("div", { class: "deck-bar" },
        h("div", { class: "deck-dots", role: "tablist", "aria-label": "Example images" }, dots),
        h("div", { class: "deck-btns" },
          h("button", {
            type: "button", class: "btn ghost small",
            "aria-label": "Previous example image",
            onclick: function () { show(index - 1); }
          }, "Prev"),
          h("button", {
            type: "button", class: "btn ghost small",
            "aria-label": "Next example image",
            onclick: function () { show(index + 1); }
          }, "Next")
        )
      )
    );
    deck.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft") { show(index - 1); ev.preventDefault(); }
      if (ev.key === "ArrowRight") { show(index + 1); ev.preventDefault(); }
    });
    app.append(
      h("p", { class: "kicker" }, "Home"),
      h("div", { class: "title-row" },
        h("h1", {}, "Field desk")
      ),
      h("a", { class: "study-entry panel", href: "#/study" },
        h("span", { class: "study-copy" },
          h("strong", {}, "Studying"),
          h("span", {}, "Open the current study pages and practice drills.")
        ),
        h("span", { class: "btn primary" }, "Open Studying")
      )
    );
    var signedHome = signedInHome();
    if (signedHome) app.append(signedHome);
    app.append(h("div", { class: "desk" }, newsPanel(), deck));
  }

  function httpsUrl(url) {
    return typeof url === "string" && url.indexOf("https://") === 0 && !/\s/.test(url) ? url : "";
  }

  function toolAnchor(name) {
    return "tools-" + String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function toolSubId(name) {
    return toolAnchor("sub-" + name);
  }

  function toolScrollTo(id) {
    var node = document.getElementById(id);
    if (node) node.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function toolTopButton() {
    return h("button", {
      type: "button",
      class: "btn ghost back-top",
      onclick: function () { window.scrollTo({ top: 0, behavior: "smooth" }); }
    }, "Back to top");
  }

  function toolMoney(n) {
    return "$" + Number(n).toFixed(2);
  }

  function toolBuyerLine(item, buyer) {
    var unit = item.unit ? " " + item.unit : "";
    return buyer.name + " · Qty " + buyer.qty + unit + " · " + toolMoney(buyer.unit_price_paid) + " each";
  }

  function toolPersonClass(name) {
    if (name === "Angelo") return " person-angelo";
    if (name === "Cristian") return " person-cristian";
    return "";
  }

  function toolPersonRow() {
    var choices = [
      { id: "all", label: "All" },
      { id: "Angelo", label: "Angelo" },
      { id: "Cristian", label: "Cristian" }
    ];
    return h("div", { class: "row gear-filters", role: "group", "aria-label": "Bought by" },
      h("div", { class: "filter-label" }, "Bought by"),
      choices.map(function (choice) {
        var on = toolsState.person === choice.id;
        return h("button", {
          type: "button",
          class: "chip" + toolPersonClass(choice.id),
          "aria-pressed": on ? "true" : "false",
          onclick: function () {
            toolsState.person = choice.id;
            render();
          }
        }, choice.label);
      })
    );
  }

  function toolJumpLink(id, label) {
    return h("a", {
      class: "jump",
      href: "#/tools",
      onclick: function (ev) {
        ev.preventDefault();
        toolScrollTo(id);
      }
    }, label);
  }

  function toolJump(groups) {
    if (!groups.length) return null;
    return h("nav", { class: "jump-row", "aria-label": "Gear categories" },
      h("div", { class: "filter-label" }, "Jump to"),
      groups.map(function (group) {
        return toolJumpLink(toolAnchor(group.category), group.category);
      })
    );
  }

  function toolSubJump(groups) {
    var names = [];
    groups.forEach(function (group) {
      group.groups.forEach(function (sub) {
        if (names.indexOf(sub.name) < 0) names.push(sub.name);
      });
    });
    if (!names.length) return null;
    return h("nav", { class: "jump-row", "aria-label": "Gear subcategories" },
      h("div", { class: "filter-label" }, "Subcategory"),
      names.map(function (name) { return toolJumpLink(toolSubId(name), name); })
    );
  }

  function toolGroups(data, items) {
    var cats = ((data && data.categories) || []).slice();
    items.forEach(function (item) {
      if (item.category && cats.indexOf(item.category) < 0) cats.push(item.category);
    });
    return cats.map(function (cat) {
      var inCat = items.filter(function (item) { return item.category === cat; });
      var order = [];
      var map = {};
      inCat.forEach(function (item) {
        var sub = item.subcategory || "Other";
        if (!map[sub]) { map[sub] = []; order.push(sub); }
        map[sub].push(item);
      });
      return {
        category: cat,
        groups: order.map(function (sub) { return { name: sub, items: map[sub] }; })
      };
    }).filter(function (group) { return group.groups.length; });
  }

  function toolCard(item) {
    var official = httpsUrl(item.official_url);
    var distributor = httpsUrl(item.distributor_url);
    var shop = httpsUrl(item.shop_url);
    var shopHome = httpsUrl(item.shop_home_url);
    var buyers = Array.isArray(item.buyers) ? item.buyers : [];
    var notes = Array.isArray(item.field_notes) ? item.field_notes.filter(function (note) {
      return typeof note === "string" && note.trim();
    }) : [];
    var src = typeof item.image === "string" && item.image.indexOf("..") < 0 && item.image.indexOf("://") < 0 ? item.image : "";
    return h("article", { class: "panel tool-card" },
      src ? h("div", { class: "tool-photo" },
        h("img", {
          src: src,
          alt: item.name || "",
          width: item.image_width,
          height: item.image_height,
          loading: "lazy",
          decoding: "async"
        })
      ) : null,
      (item.image_credit || item.image_note) ? h("p", { class: "tool-credit" },
        item.image_credit || null,
        item.image_note ? h("span", { class: "tool-image-note" }, item.image_note) : null
      ) : null,
      h("h3", {}, item.name || ""),
      h("p", { class: "tool-maker" }, [item.maker, item.model].filter(Boolean).join(" ")),
      buyers.map(function (buyer) {
        return h("p", { class: "tool-buyer" + toolPersonClass(buyer.name) }, toolBuyerLine(item, buyer));
      }),
      item.material ? [
        h("p", { class: "tool-k" }, "Material"),
        h("p", { class: "tool-material" }, item.material)
      ] : null,
      h("p", { class: "tool-k" }, "Use"),
      h("p", { class: "tool-use" }, item.use || ""),
      h("p", { class: "tool-k" }, "Rating"),
      h("p", { class: "tool-rating" }, item.rating || ""),
      h("div", { class: "tool-links" },
        official ? [
          h("a", {
            class: "btn ghost small",
            href: official,
            target: "_blank",
            rel: "noopener"
          }, item.link_label || "Official page"),
          distributor ? h("a", {
            class: "btn ghost small",
            href: distributor,
            target: "_blank",
            rel: "noopener"
          }, item.distributor_name || "Distributor") : null
        ] : (shop && shopHome ? [
          h("a", {
            class: "btn ghost small",
            href: shop,
            target: "_blank",
            rel: "noopener"
          }, (item.shop_name || "Shop") + " page"),
          h("a", {
            class: "btn ghost small",
            href: shopHome,
            target: "_blank",
            rel: "noopener"
          }, (item.shop_name || "Shop") + " shop")
        ] : null)
      ),
      item.notes ? h("p", { class: "tool-note" }, item.notes) : null,
      notes.length ? h("details", { class: "tool-field" },
        h("summary", {}, "Field notes"),
        h("ul", {}, notes.map(function (note) { return h("li", {}, note); }))
      ) : null
    );
  }

  function paintTools(data) {
    var items = ((data && data.items) || []).filter(function (item) {
      if (toolsState.person === "all") return true;
      return item && (item.buyers || []).some(function (buyer) {
        return buyer && buyer.name === toolsState.person;
      });
    });
    var groups = toolGroups(data, items);
    var jumps = toolJump(groups);
    if (jumps) app.append(jumps);
    var subJumps = toolSubJump(groups);
    if (subJumps) app.append(subJumps);
    if (!items.length) {
      var empty = toolsState.person === "all"
        ? "No items yet."
        : "No items from " + toolsState.person + " yet.";
      app.append(h("p", { class: "gear-empty" }, empty));
      return;
    }
    groups.forEach(function (group) {
      app.append(h("section", { class: "gear-section", id: toolAnchor(group.category) },
        h("h2", { class: "gear-cat" }, group.category),
        group.groups.map(function (sub, index) {
          var last = index === group.groups.length - 1;
          return h("div", { class: "gear-sub", id: toolSubId(sub.name) },
            h("h3", {}, sub.name),
            h("div", { class: "tool-grid" }, sub.items.map(toolCard)),
            last ? null : toolTopButton()
          );
        }),
        toolTopButton()
      ));
    });
  }

  function renderTools() {
    document.title = "Tools · Neta Nerd";
    app.append(
      h("p", { class: "kicker" }, "Tools"),
      h("h1", {}, "Field tools"),
      h("p", { class: "lede" }, "Tools and materials Angelo and Cristian have bought, in one place. Tap a category to jump to it."),
      h("nav", { class: "dist-strip", "aria-label": "Distributors" },
        h("div", { class: "filter-label" }, "Distributors"),
        TOOL_DISTRIBUTORS.map(function (link) {
          return h("a", { href: link.href, target: "_blank", rel: "noopener" }, link.name);
        })
      ),
      toolPersonRow()
    );
    if (toolsState.error) {
      app.append(h("p", { class: "gear-empty" }, toolsState.error));
      return;
    }
    if (!toolsState.data) {
      var token = ++toolsState.token;
      app.append(h("p", { class: "gear-empty" }, "Loading the gear list…"));
      loadJSON("data/tools.json").then(function (data) {
        if (token !== toolsState.token) return;
        toolsState.data = data;
        if (parseHash() === "/tools") render();
      }).catch(function () {
        if (token !== toolsState.token) return;
        toolsState.error = "The gear list did not load.";
        if (parseHash() === "/tools") render();
      });
      return;
    }
    paintTools(toolsState.data);
  }

  var JOB_EXAMPLES = [
    { no: "24-1048", name: "Example Substation" },
    { no: "24-1102", name: "Example Switchgear Shop" },
    { no: "25-0031", name: "Example Campus Service" }
  ];
  var TUTOR_PROMPTS = [
    "Walk through the setup for an insulation-resistance test on a feeder, and name the book I should check the limit in.",
    "What should I look at before a contact-resistance test on a breaker?",
    "Quiz me on approach boundaries and tell me which of my own books to open for the number."
  ];

  function personName(user) {
    return user === "cristian" ? "Cristian" : "Angelo";
  }

  function deskLink(title, copy, href, label) {
    return h("article", { class: "desk-link" },
      h("strong", {}, title),
      h("p", {}, copy),
      h("a", { class: "btn ghost small", href: href }, label)
    );
  }

  function signedInHome() {
    var user = authUser();
    if (!user) return null;
    var name = personName(user);
    return h("section", { class: "panel signed-desk", "aria-label": name + " desk" },
      h("header", { class: "panel-h" },
        h("h2", {}, name + "'s desk")
      ),
      h("div", { class: "desk-links" },
        deskLink("Manuals", "Shared job numbers for Angelo and Cristian.", "#/manuals", "Open Manuals"),
        deskLink("Tutor", "Ask a study question. The reply stays in this browser for " + name + ".", "#/tutor", "Open Tutor"),
        deskLink("Progress", "Missed questions for " + name + ", synced across devices.", "#/progress", "Open Progress")
      )
    );
  }

  function renderManuals() {
    document.title = "Manuals · Neta Nerd";
    var user = authUser();
    app.append(
      h("p", { class: "kicker" }, "Manuals"),
      h("h1", {}, "Manuals"),
      h("div", { class: "panel soon" },
        h("h2", {}, "Open library"),
        h("p", {}, "Public equipment manuals and guides. Coming soon.")
      )
    );
    if (!user) return;
    app.append(h("div", { class: "panel", style: "margin-top:14px" },
      h("h2", {}, "Job numbers"),
      h("p", {}, "Shared by Angelo and Cristian."),
      h("p", { class: "meta" }, "Example entries only. Not a client record."),
      h("ul", { class: "job-list" }, JOB_EXAMPLES.map(function (job) {
        return h("li", {},
          h("span", { class: "job-no" }, "#" + job.no),
          h("span", {}, job.name)
        );
      }))
    ));
  }

  var TUTOR_CHAT_PREFIX = "neta_tutor_chat_v1:";
  var TUTOR_POLL_MS = 1800;
  var TUTOR_GIVE_UP_MS = 90000;

  function tutorChatKey(user) {
    return TUTOR_CHAT_PREFIX + user;
  }

  function tutorRowKept(row) {
    if (!row || (row.role !== "user" && row.role !== "assistant")) return false;
    if (typeof row.content !== "string") return false;
    if (row.content) return true;
    if (row.role !== "assistant") return false;
    if (Array.isArray(row.breakdown) && row.breakdown.length) return true;
    if (row.summary || row.studyNext || row.quickDrill) return true;
    return false;
  }

  function loadTutorChat(user) {
    if (user !== "angelo" && user !== "cristian") return [];
    var raw = storageGet(tutorChatKey(user));
    if (!raw || raw.v !== 1 || !Array.isArray(raw.messages)) return [];
    return raw.messages.filter(tutorRowKept).slice(-40);
  }

  function saveTutorChat(user, messages) {
    storageSet(tutorChatKey(user), { v: 1, messages: messages.slice(-40) });
  }

  function clearTutorChat(user) {
    try { localStorage.removeItem(tutorChatKey(user)); }
    catch (e) { /* private mode */ }
  }

  function stopTutorPoll() {
    state.tutorGen = (state.tutorGen || 0) + 1;
    if (state.tutorPoll) {
      clearTimeout(state.tutorPoll);
      state.tutorPoll = null;
    }
  }

  function tutorWaitingCopy(user) {
    return user === "angelo" ? "Asking Field Tech..." : "Thinking...";
  }

  function citeChipText(cite) {
    if (!cite || typeof cite !== "object") return "";
    var parts = [];
    if (cite.book) parts.push(String(cite.book));
    if (cite.edition) parts.push(String(cite.edition));
    if (cite.section) parts.push(String(cite.section));
    if (cite.page !== "" && cite.page != null) parts.push("p. " + cite.page);
    return parts.join(" · ");
  }

  function citeForStore(cite) {
    var label = citeChipText(cite);
    if (!label) return null;
    return {
      book: cite.book || "",
      edition: cite.edition || "",
      section: cite.section || "",
      page: cite.page == null ? "" : cite.page
    };
  }

  function tutorHistory(messages) {
    return messages.slice(-10).map(function (row) {
      return { role: row.role, content: String(row.content).slice(0, 2000) };
    });
  }

  function fillTutorMarkdown(node, text) {
    var html = "";
    try {
      if (window.NetaTutorMd && typeof window.NetaTutorMd.render === "function") html = window.NetaTutorMd.render(text);
    } catch (e) { html = ""; }
    if (!html) {
      node.textContent = String(text || "");
      return;
    }
    node.innerHTML = html;
    if (typeof window.NetaTutorMd.scrub === "function") window.NetaTutorMd.scrub(node);
  }

  var DRAFT_STORE = "neta_tutor_drafts_v1";
  var draftQueue = [];
  var draftTimer = null;
  var draftSending = false;
  var reviewPickRows = null;

  function draftSessionNew() {
    if (window.crypto && typeof crypto.randomUUID === "function") return crypto.randomUUID();
    var text = "s";
    for (var i = 0; i < 20; i++) text += Math.floor(Math.random() * 16).toString(16);
    return text;
  }
  function readDraftIndex() {
    var raw = null;
    try { raw = JSON.parse(sessionStorage.getItem(DRAFT_STORE) || "null"); }
    catch (e) { raw = null; }
    if (!raw || typeof raw !== "object") raw = {};
    if (!raw.sessions || typeof raw.sessions !== "object") raw.sessions = {};
    if (!raw.qids || typeof raw.qids !== "object") raw.qids = {};
    return raw;
  }
  function writeDraftIndex(index) {
    try { sessionStorage.setItem(DRAFT_STORE, JSON.stringify(index)); }
    catch (e) { /* private mode */ }
  }
  function rememberDraft(session, qid, row) {
    if (!session || !qid || !row) return;
    var index = readDraftIndex();
    if (!index.sessions[session]) index.sessions[session] = {};
    index.sessions[session][qid] = { status: row.status || "pending", jobId: row.jobId || "" };
    index.qids[qid] = { session: session, status: row.status || "pending", jobId: row.jobId || "" };
    writeDraftIndex(index);
  }
  function knownDraft(qid, session) {
    var index = readDraftIndex();
    var row = session && index.sessions[session] ? index.sessions[session][qid] : null;
    if (row && (row.status === "pending" || row.status === "done" || row.status === "queued")) return row;
    return null;
  }
  function markDraftsTimedOut(session, qids) {
    if (!session) return;
    (qids || []).forEach(function (qid) {
      if (!qid) return;
      var row = knownDraft(qid, session);
      if (row && row.status === "done") return;
      rememberDraft(session, qid, { status: "error", jobId: row && row.jobId ? row.jobId : "" });
    });
  }
  function prefireOn() {
    return !!(window.NetaTutorReview && window.NetaTutorReview.acceptPrefire(authUser()));
  }
  function sessionTutorId(session) {
    if (!session || !prefireOn()) return "";
    if (!session.tutorSession) {
      session.tutorSession = draftSessionNew();
      if (session.mode === "mock") saveMockSession(session);
      else saveSession(session);
    }
    return session.tutorSession;
  }
  function missPayload(q, choice) {
    return {
      qid: q.id,
      stem: plainText(q.question || "").slice(0, 500),
      picked: plainText(answerText(q, choice)).slice(0, 200),
      correct: plainText((q.choices && q.choices[q.answer]) || "").slice(0, 200),
      topic: String(topicTitle(q.topic) || "").slice(0, 80)
    };
  }
  function enqueueMissDraft(sessionId, miss) {
    if (!prefireOn() || !sessionId || !miss || !miss.qid) return;
    if (knownDraft(miss.qid, sessionId)) return;
    if (draftQueue.some(function (row) { return row.session === sessionId && row.miss.qid === miss.qid; })) return;
    rememberDraft(sessionId, miss.qid, { status: "queued", jobId: "" });
    draftQueue.push({ session: sessionId, miss: miss });
    var pending = draftQueue.filter(function (row) { return row.session === sessionId; }).length;
    if (pending >= 3) flushDraftsNow();
    else armDraftTimer();
  }
  function armDraftTimer() {
    if (draftTimer) return;
    draftTimer = setTimeout(function () {
      draftTimer = null;
      flushDraftsNow();
    }, 4000);
  }
  function flushDraftsNow() {
    if (draftTimer) { clearTimeout(draftTimer); draftTimer = null; }
    pumpDrafts();
  }
  function queueSessionMisses(session, rows) {
    if (!prefireOn() || !session) return;
    var id = sessionTutorId(session);
    (rows || []).forEach(function (row) {
      if (!row || row.correct || row.choice == null) return;
      var q = state.bank && state.bank.byId[row.id];
      if (!q) return;
      enqueueMissDraft(id, missPayload(q, row.choice));
    });
    flushDraftsNow();
  }
  function pumpDrafts() {
    if (!prefireOn()) { draftQueue = []; return; }
    if (draftSending || !draftQueue.length) return;
    var sessionId = draftQueue[0].session;
    var batch = [];
    var rest = [];
    draftQueue.forEach(function (row) {
      if (row.session === sessionId && batch.length < 3) batch.push(row);
      else rest.push(row);
    });
    draftQueue = rest;
    draftSending = true;
    var payload = {
      type: "neta_tutor_miss_draft",
      session: sessionId,
      misses: batch.map(function (row) { return row.miss; })
    };
    if (window.NetaAuth && typeof window.NetaAuth.progressSummary === "function") {
      var summary = window.NetaAuth.progressSummary();
      if (summary) payload.progress = summary;
    }
    fetch("/api/tutor/ask", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        return { status: res.status, body: body && typeof body === "object" ? body : {} };
      });
    }).then(function (result) {
      draftSending = false;
      if (!prefireOn()) return;
      if (result.status === 429 && result.body.error === "draft_inflight") {
        draftQueue = batch.concat(draftQueue);
        if (!draftTimer) {
          draftTimer = setTimeout(function () { draftTimer = null; flushDraftsNow(); }, 4000);
        }
        return;
      }
      var drafts = Array.isArray(result.body.drafts) ? result.body.drafts : [];
      drafts.forEach(function (row) {
        if (row && row.qid) rememberDraft(sessionId, row.qid, row);
      });
      (result.body.accepted || []).forEach(function (qid) {
        rememberDraft(sessionId, qid, { status: "pending", jobId: result.body.jobId || "" });
      });
      if (result.status !== 200) {
        batch.forEach(function (row) { rememberDraft(sessionId, row.miss.qid, { status: "error", jobId: "" }); });
      }
      pumpDrafts();
    }).catch(function () {
      draftSending = false;
      batch.forEach(function (row) { rememberDraft(sessionId, row.miss.qid, { status: "error", jobId: "" }); });
    });
  }
  function localDraftRows(session, misses) {
    var index = readDraftIndex();
    var book = session && index.sessions[session] ? index.sessions[session] : {};
    return (misses || []).map(function (miss) {
      var row = book[miss.qid] || index.qids[miss.qid];
      if (!row) return null;
      return { qid: miss.qid, status: row.status, jobId: row.jobId || "" };
    }).filter(Boolean);
  }
  function mergeDraftLists(server, local) {
    var byId = {};
    (local || []).forEach(function (row) { if (row && row.qid) byId[row.qid] = row; });
    (server || []).forEach(function (row) { if (row && row.qid) byId[row.qid] = row; });
    return Object.keys(byId).map(function (qid) { return byId[qid]; });
  }
  function mergeShown(show) {
    var summary = [];
    var breakdown = [];
    var studyNext = "";
    var quickDrill = "";
    var citations = [];
    var answers = [];
    var drafting = [];
    (show || []).forEach(function (row) {
      var draft = row.draft || {};
      var miss = row.miss || {};
      if (draft.status === "pending" || draft.status === "queued" || !draft.status) {
        if (miss.qid) drafting.push(miss.qid);
        return;
      }
      if (draft.status !== "done") return;
      if (draft.summary) summary.push(draft.summary);
      var items = Array.isArray(draft.breakdown) ? draft.breakdown : [];
      items.forEach(function (item) {
        if (!item || (item.qid && miss.qid && item.qid !== miss.qid)) return;
        breakdown.push(item);
      });
      if (!items.length && draft.answer) answers.push(draft.answer);
      if (draft.studyNext) studyNext = draft.studyNext;
      if (draft.quickDrill) quickDrill = draft.quickDrill;
      (draft.citations || []).forEach(function (cite) {
        var stored = citeForStore(cite);
        if (stored) citations.push(stored);
      });
    });
    return {
      summary: summary.join("\n\n"),
      breakdown: breakdown,
      studyNext: studyNext,
      quickDrill: quickDrill,
      citations: citations,
      content: answers.join("\n\n"),
      drafting: drafting
    };
  }
  function wireTutorReview(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll(".tutor-miss-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") === "true";
        var miss = btn.closest(".tutor-miss");
        var panel = miss ? miss.querySelector(".tutor-miss-panel") : null;
        btn.setAttribute("aria-expanded", open ? "false" : "true");
        if (panel) panel.hidden = open;
      });
    });
    root.querySelectorAll("[role=tablist]").forEach(function (list) {
      var tabs = Array.prototype.slice.call(list.querySelectorAll("[role=tab]"));
      function select(index) {
        tabs.forEach(function (tab, i) {
          var on = i === index;
          tab.setAttribute("aria-selected", on ? "true" : "false");
          tab.tabIndex = on ? 0 : -1;
          var host = tab.closest(".tutor-miss-panel");
          var panel = host ? host.querySelector("#" + tab.getAttribute("aria-controls")) : null;
          if (panel) panel.hidden = !on;
        });
      }
      tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () { select(i); });
      });
      list.addEventListener("keydown", function (ev) {
        var current = tabs.indexOf(document.activeElement);
        if (current < 0) return;
        var next = current;
        if (ev.key === "ArrowRight" || ev.key === "ArrowDown") next = (current + 1) % tabs.length;
        else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") next = (current - 1 + tabs.length) % tabs.length;
        else if (ev.key === "Home") next = 0;
        else if (ev.key === "End") next = tabs.length - 1;
        else return;
        ev.preventDefault();
        select(next);
        tabs[next].focus();
      });
    });
  }
  /* Saved rows may hold a choice from before or after the math conversion ("XC = 1/(2πfC)" or its \( \) form).
     Compare the plain-text skeleton so both match. */
  function normChoice(text) {
    return plainText(text).replace(/[\s_{}()]/g, "").replace(/[\u00d7\u00b7*]/g, "x").replace(/\u2212/g, "-");
  }
  function choiceFromRow(q, row) {
    if (Number.isInteger(row.choice) && row.choice >= 0 && row.choice < q.choices.length) return row.choice;
    var raw = row.picked != null && row.picked !== "" ? row.picked : row.userAnswer;
    var want = normChoice(raw);
    if (!want || want === normChoice("No answer")) return null;
    for (var i = 0; i < q.choices.length; i++) {
      if (normChoice(q.choices[i]) === want) return i;
    }
    return null;
  }
  function pickInList(q, qid, list) {
    if (!Array.isArray(list)) return undefined;
    for (var i = 0; i < list.length; i++) {
      var row = list[i];
      if (!row || (row.qid || row.id || row.questionId) !== qid) continue;
      return choiceFromRow(q, row);
    }
    return undefined;
  }
  function storedQuizRows() {
    var found = [];
    ["netanerd-result-v1", "netanerd-mock-result-v1"].forEach(function (key) {
      try {
        var result = JSON.parse(sessionStorage.getItem(key) || "null");
        if (result && Array.isArray(result.rows)) found.push({ at: Number(result.at) || 0, rows: result.rows });
      } catch (e) {}
    });
    found.sort(function (a, b) { return b.at - a.at; });
    var rows = [];
    found.forEach(function (result) { rows = rows.concat(result.rows); });
    return rows;
  }
  function cloudMissRows() {
    if (!window.NetaAuth || typeof window.NetaAuth.cloudProgress !== "function") return [];
    var cloud = null;
    try { cloud = window.NetaAuth.cloudProgress(); }
    catch (e) { cloud = null; }
    return cloud && Array.isArray(cloud.missed) ? cloud.missed : [];
  }
  /* Stem and choices come from the question bank. The picked choice comes from this session's quiz result or the misses log. */
  function reviewQuestion(qid, rows) {
    var q = state.bank && state.bank.byId ? state.bank.byId[qid] : null;
    if (!q || typeof q.question !== "string" || !q.question || !Array.isArray(q.choices) || !q.choices.length) return null;
    var lists = [];
    if (Array.isArray(rows)) lists.push(rows);
    if (Array.isArray(reviewPickRows)) lists.push(reviewPickRows);
    lists.push(storedQuizRows());
    lists.push(cloudMissRows());
    var picked = null;
    for (var i = 0; i < lists.length; i++) {
      var found = pickInList(q, qid, lists[i]);
      if (found === undefined) continue;
      picked = found;
      break;
    }
    var image = null;
    var src = questionImageSrc(q);
    if (src) {
      image = {
        src: src,
        alt: typeof q.image_alt === "string" ? q.image_alt : "",
        credit: typeof q.image_credit === "string" ? q.image_credit : "",
        width: q.image_width,
        height: q.image_height
      };
    }
    return { stem: q.question, choices: q.choices, answer: q.answer, picked: picked, image: image };
  }
  var reviewSyncSig = new WeakMap();

  function reviewSig(el, kind) {
    var bag = el ? reviewSyncSig.get(el) : null;
    return bag && bag[kind] ? bag[kind] : "";
  }
  function setReviewSig(el, kind, sig) {
    if (!el) return;
    var bag = reviewSyncSig.get(el);
    if (!bag) {
      bag = {};
      reviewSyncSig.set(el, bag);
    }
    bag[kind] = sig;
  }
  function reviewMd(text) {
    return window.NetaTutorMd && window.NetaTutorMd.render ? window.NetaTutorMd.render(text) : "";
  }
  function scrubTutorMd(root) {
    if (!root || !window.NetaTutorMd || typeof window.NetaTutorMd.scrub !== "function") return;
    root.querySelectorAll(".tutor-md").forEach(function (el) { window.NetaTutorMd.scrub(el); });
  }
  function missByKey(list, key) {
    var nodes = list.querySelectorAll(":scope > .tutor-miss");
    for (var i = 0; i < nodes.length; i++) {
      if ((nodes[i].getAttribute("data-qid") || "") === key) return nodes[i];
    }
    return null;
  }
  function summarySig(message) {
    return JSON.stringify({
      who: message && message.who ? String(message.who) : "",
      summary: message && message.summary ? String(message.summary) : "",
      citations: message && message.citations ? message.citations : []
    });
  }
  function tailSig(message) {
    return JSON.stringify({
      studyNext: message && message.studyNext ? String(message.studyNext) : "",
      quickDrill: message && message.quickDrill ? String(message.quickDrill) : "",
      drafting: message && message.drafting ? message.drafting : []
    });
  }
  function markReviewSigs(node, message) {
    var summary = node.querySelector(".tutor-summary");
    var review = node.querySelector(".tutor-review");
    if (summary) setReviewSig(summary, "summary", summarySig(message));
    if (review) setReviewSig(review, "tail", tailSig(message));
  }
  /* Draft and status polls add misses by qid. Rows already on screen are left alone. */
  function syncReviewNode(node, message, rows) {
    var review = node.querySelector(".tutor-review");
    var list = node.querySelector(".tutor-breakdown");
    if (!review || !list || !window.NetaTutorReview.planBreakdownPatch) return false;
    var lookup = function (qid) { return reviewQuestion(qid, rows); };
    var summary = review.querySelector(".tutor-summary");
    var sumSig = summarySig(message);
    if (summary && reviewSig(summary, "summary") !== sumSig) {
      summary.innerHTML = window.NetaTutorReview.summaryInnerHtml(message, reviewMd);
      scrubTutorMd(summary);
      setReviewSig(summary, "summary", sumSig);
    }
    var items = Array.isArray(message.breakdown) ? message.breakdown : [];
    var existing = [];
    var have = list.querySelectorAll(":scope > .tutor-miss");
    for (var i = 0; i < have.length; i++) existing.push(have[i].getAttribute("data-qid") || "");
    var plan = window.NetaTutorReview.planBreakdownPatch(existing, items);
    plan.remove.forEach(function (key) {
      var gone = missByKey(list, key);
      if (gone) gone.remove();
    });
    plan.add.forEach(function (row) {
      var holder = document.createElement("div");
      holder.innerHTML = window.NetaTutorReview.renderMissHtml(items[row.index], reviewMd, lookup, row.index);
      var el = holder.firstElementChild;
      if (!el) return;
      list.insertBefore(el, row.beforeKey ? missByKey(list, row.beforeKey) : null);
      scrubTutorMd(el);
      wireTutorReview(el);
    });
    var nextTail = tailSig(message);
    if (reviewSig(review, "tail") !== nextTail) {
      while (list.nextSibling) list.nextSibling.remove();
      var tailHolder = document.createElement("div");
      tailHolder.innerHTML = window.NetaTutorReview.tailHtml(message, reviewMd);
      var added = [];
      while (tailHolder.firstChild) {
        added.push(tailHolder.firstChild);
        review.appendChild(tailHolder.firstChild);
      }
      added.forEach(scrubTutorMd);
      setReviewSig(review, "tail", nextTail);
    }
    return true;
  }
  function fillReviewNode(node, message, rows) {
    if (!node || !window.NetaTutorReview) return;
    if (node.querySelector(".tutor-breakdown") && syncReviewNode(node, message, rows)) return;
    node.innerHTML = window.NetaTutorReview.renderAnswerHtml(message, reviewMd, function (qid) {
      return reviewQuestion(qid, rows);
    });
    scrubTutorMd(node);
    wireTutorReview(node);
    markReviewSigs(node, message);
  }
  function stopDraftWatch() {
    state.draftWatch = (state.draftWatch || 0) + 1;
    if (state.draftPoll) {
      clearTimeout(state.draftPoll);
      state.draftPoll = null;
    }
  }
  function mountTutorDrafts(result) {
    if (!prefireOn() || !result || !result.tutorSession) return;
    var misses = (result.rows || []).filter(function (row) { return row && !row.correct && row.choice != null; });
    if (!misses.length) return;
    var box = h("div", { class: "panel tutor-drafts", "data-tutor": "drafts", style: "margin-top:14px" },
      h("h2", {}, "Tutor drafts"),
      h("div", { "data-tutor": "draft-body" }, h("p", { class: "tutor-drafting" }, "drafting…"))
    );
    app.append(box);
    var token = state.draftWatch || 0;
    var session = result.tutorSession;
    var started = Date.now();
    function paint(drafts, timedOut) {
      var body = box.querySelector("[data-tutor=draft-body]");
      if (!body || token !== state.draftWatch) return;
      body.replaceChildren();
      var byId = {};
      (drafts || []).forEach(function (row) { if (row && row.qid) byId[row.qid] = row; });
      var waiting = false;
      misses.forEach(function (row) {
        var draft = byId[row.id];
        if (draft && draft.status === "done" && Array.isArray(draft.breakdown) && draft.breakdown.length) {
          var node = h("div", { class: "tutor-answer" });
          var items = draft.breakdown.filter(function (item) { return !item.qid || item.qid === row.id; });
          fillReviewNode(node, {
            who: authUser() === "angelo" ? "Field tech" : "Tutor",
            summary: draft.summary || "",
            breakdown: items.length ? items : draft.breakdown,
            studyNext: draft.studyNext || "",
            quickDrill: draft.quickDrill || "",
            citations: draft.citations || [],
            content: draft.answer || ""
          }, result.rows);
          body.append(node);
        } else if (draft && draft.status === "done" && draft.answer) {
          var md = h("div", { class: "tutor-md" });
          fillTutorMarkdown(md, draft.answer);
          body.append(md);
        } else if (timedOut || (draft && draft.status === "error")) {
          body.append(h("p", { class: "tutor-drafting", "data-qid": row.id }, (row.id || "Miss") + " — draft timed out — ask tutor directly"));
        } else {
          waiting = true;
          body.append(h("p", { class: "tutor-drafting", "data-qid": row.id }, (row.id || "Miss") + " — drafting…"));
        }
      });
      return waiting;
    }
    function poll() {
      if (token !== state.draftWatch) return;
      var timedOut = Date.now() - started >= TUTOR_GIVE_UP_MS;
      fetch("/api/tutor/drafts?session=" + encodeURIComponent(session), {
        credentials: "same-origin",
        cache: "no-store"
      }).then(function (res) { return res.json().catch(function () { return {}; }); }).then(function (body) {
        if (token !== state.draftWatch) return;
        var drafts = body && Array.isArray(body.drafts) ? body.drafts : [];
        drafts.forEach(function (row) { if (row && row.qid) rememberDraft(session, row.qid, row); });
        if (timedOut) {
          markDraftsTimedOut(session, misses.map(function (row) { return row.id; }));
          paint(drafts, true);
          return;
        }
        if (paint(drafts, false)) state.draftPoll = setTimeout(poll, TUTOR_POLL_MS);
      }).catch(function () {
        if (token !== state.draftWatch) return;
        if (Date.now() - started >= TUTOR_GIVE_UP_MS) {
          markDraftsTimedOut(session, misses.map(function (row) { return row.id; }));
          paint([], true);
          return;
        }
        state.draftPoll = setTimeout(poll, TUTOR_POLL_MS);
      });
    }
    poll();
  }

  function renderTutor() {
    var user = authUser();
    if (!user) {
      state.tutorAutoAsk = "";
      state.tutorReview = null;
      return;
    }
    document.title = "Tutor · Neta Nerd";
    var messages = loadTutorChat(user);
    var busy = false;
    var box = h("textarea", {
      "aria-label": "Study question",
      placeholder: "Ask a study question",
      maxlength: "2000",
      rows: "1"
    });
    function growBox() {
      box.style.height = "auto";
      var next = Math.min(box.scrollHeight, 140);
      box.style.height = Math.max(next, 24) + "px";
    }
    if (state.tutorDraft) box.value = state.tutorDraft;
    box.addEventListener("input", function () { state.tutorDraft = box.value; growBox(); });
    var status = h("p", { class: "tutor-status", "data-tutor": "status", "aria-live": "polite" });
    var thinking = h("div", { class: "tutor-thinking", "data-tutor": "thinking", hidden: true, "aria-hidden": "true" },
      h("i"), h("i"), h("i")
    );
    var retry = h("button", { type: "button", class: "btn", "data-tutor": "retry" }, "Retry");
    retry.hidden = true;
    var askBtn = h("button", { type: "button", class: "tutor-send", "data-tutor": "ask", "aria-label": "Send" }, "Send");
    var reviewMisses = h("button", {
      type: "button",
      class: "btn small tutor-head-btn",
      "data-tutor": "review-misses",
      "aria-label": "Review my misses"
    }, h("span", { class: "tutor-btn-full" }, "Review my misses"), h("span", { class: "tutor-btn-short" }, "Misses"));
    var log = h("div", { class: "tutor-thread", "data-tutor": "log", role: "log", "aria-label": "Tutor chat" });
    var jump = h("button", {
      type: "button",
      class: "tutor-jump",
      "data-tutor": "jump",
      hidden: true
    }, "Jump to latest ↓");
    var NEAR_BOTTOM = 80;
    var userGesture = false;
    var gestureTimer = null;
    var jumpLock = false;

    function setStatus(text, mode) {
      status.textContent = text || "";
      status.classList.toggle("is-pending", mode === "pending");
      status.classList.toggle("is-warn", mode === "warn");
      status.setAttribute("aria-busy", mode === "pending" ? "true" : "false");
      thinking.hidden = mode !== "pending";
      retry.hidden = mode !== "retry";
    }

    function messageEl(row, index, total) {
      var mine = row.role === "user";
      var older = index < total - 3;
      var cls = "tutor-msg is-" + (mine ? "user" : "bot") + (older ? " is-older" : "");
      if (mine) return h("article", { class: cls }, h("div", { class: "tutor-body" }, row.content));
      var drafting = Array.isArray(row.drafting) ? row.drafting.filter(Boolean) : [];
      var structured = Array.isArray(row.breakdown) && row.breakdown.length;
      var body = null;
      if (structured) {
        body = h("div", { class: "tutor-answer" });
        fillReviewNode(body, {
          who: user === "angelo" ? "Field tech" : "Tutor",
          summary: row.summary || "",
          breakdown: row.breakdown,
          studyNext: row.studyNext || "",
          quickDrill: row.quickDrill || "",
          citations: row.citations || [],
          content: row.content || "",
          drafting: row.drafting || []
        });
      } else if (!(drafting.length && row.content === "drafting…")) {
        body = h("div", { class: "tutor-md" });
        fillTutorMarkdown(body, row.content);
      }
      var cites = !structured && Array.isArray(row.citations) ? row.citations.map(citeChipText).filter(Boolean) : [];
      return h("article", { class: cls },
        body,
        cites.length ? h("ul", { class: "tutor-cites" }, cites.map(function (text) {
          return h("li", { class: "tutor-cite" }, text);
        })) : null,
        !structured && drafting.length ? drafting.map(function (qid) {
          return h("p", { class: "tutor-drafting" }, qid + " — drafting…");
        }) : null
      );
    }

    function threadGap() {
      return log.scrollHeight - log.scrollTop - log.clientHeight;
    }

    function syncThreadChrome() {
      var overflows = log.scrollHeight > log.clientHeight + 4;
      var distance = threadGap();
      log.classList.toggle("is-overflow", overflows);
      var pinned = !overflows || distance <= NEAR_BOTTOM;
      log.classList.toggle("is-pinned", pinned);
      if (distance <= 2) jumpLock = false;
      jump.hidden = pinned;
    }

    function armGesture() {
      userGesture = true;
      clearTimeout(gestureTimer);
      gestureTimer = setTimeout(function () { userGesture = false; }, 700);
    }

    function capturePlace() {
      var nodes = log.querySelectorAll(".tutor-msg");
      var threadTop = log.getBoundingClientRect().top;
      var anchor = null;
      for (var i = 0; i < nodes.length; i++) {
        var rel = nodes[i].getBoundingClientRect().top - threadTop;
        if (rel + nodes[i].offsetHeight > 8) {
          anchor = { index: i, rel: rel };
          break;
        }
      }
      return { near: threadGap() <= NEAR_BOTTOM, top: log.scrollTop, anchor: anchor };
    }

    function restorePlace(place) {
      var nodes = log.querySelectorAll(".tutor-msg");
      var node = place && place.anchor ? nodes[place.anchor.index] : null;
      if (node) {
        var relNow = node.getBoundingClientRect().top - log.getBoundingClientRect().top;
        log.scrollTop += relNow - place.anchor.rel;
      } else if (place) {
        log.scrollTop = place.top;
      }
    }

    function stickBottom() {
      log.scrollTop = log.scrollHeight;
      syncThreadChrome();
    }

    function canPatchMessage(el, row) {
      if (!el || !row || !el.classList.contains("tutor-msg")) return false;
      if (row.role === "user") return el.classList.contains("is-user");
      if (row.role !== "assistant" || !el.classList.contains("is-bot")) return false;
      var structured = Array.isArray(row.breakdown) && row.breakdown.length;
      var hasBreak = !!el.querySelector(".tutor-breakdown");
      if (structured) return hasBreak;
      if (hasBreak) return false;
      var drafting = Array.isArray(row.drafting) ? row.drafting.filter(Boolean) : [];
      if (drafting.length && row.content === "drafting…") return false;
      return !!el.querySelector(":scope > .tutor-md");
    }

    function applyPatch(el, row) {
      if (row.role !== "assistant" || !Array.isArray(row.breakdown) || !row.breakdown.length) return;
      var answer = el.querySelector(":scope > .tutor-answer");
      if (!answer) return;
      fillReviewNode(answer, {
        who: user === "angelo" ? "Field tech" : "Tutor",
        summary: row.summary || "",
        breakdown: row.breakdown,
        studyNext: row.studyNext || "",
        quickDrill: row.quickDrill || "",
        citations: row.citations || [],
        content: row.content || "",
        drafting: row.drafting || []
      });
    }

    function patchLog() {
      if (!messages.length) return false;
      var kids = Array.prototype.slice.call(log.children);
      for (var i = 0; i < kids.length; i++) {
        if (!kids[i].classList || !kids[i].classList.contains("tutor-msg")) return false;
      }
      if (kids.length > messages.length) return false;
      for (var n = 0; n < kids.length; n++) {
        if (!canPatchMessage(kids[n], messages[n])) return false;
      }
      for (var p = 0; p < kids.length; p++) applyPatch(kids[p], messages[p]);
      for (var j = kids.length; j < messages.length; j++) {
        log.append(messageEl(messages[j], j, messages.length));
      }
      var nodes = log.querySelectorAll(":scope > .tutor-msg");
      for (var k = 0; k < nodes.length; k++) {
        nodes[k].classList.toggle("is-older", k < messages.length - 3);
      }
      return true;
    }

    function paintEmpty() {
      log.append(h("p", { class: "meta tutor-empty" }, "No questions in this chat yet."));
      log.append(h("div", { class: "prompt-list" }, TUTOR_PROMPTS.map(function (prompt) {
        return h("button", {
          type: "button",
          class: "prompt",
          onclick: function () {
            state.tutorDraft = prompt;
            box.value = prompt;
            growBox();
            box.focus();
          }
        }, prompt);
      })));
    }

    function paintLog(mode) {
      var place = capturePlace();
      var pageX = window.scrollX;
      var pageY = window.scrollY;
      var force = mode === "force" || jumpLock;
      var follow = force || (mode !== "hold" && place.near && !userGesture);
      if (!patchLog()) {
        log.replaceChildren();
        if (!messages.length) paintEmpty();
        else messages.forEach(function (row, index) { log.append(messageEl(row, index, messages.length)); });
        if (follow) log.scrollTop = log.scrollHeight;
        else restorePlace(place);
      } else if (follow) {
        log.scrollTop = log.scrollHeight;
      }
      if (mode === "hold" && !follow) {
        if (Math.abs(log.scrollTop - place.top) > 1) log.scrollTop = place.top;
        if (Math.abs(window.scrollX - pageX) > 1 || Math.abs(window.scrollY - pageY) > 1) window.scrollTo(pageX, pageY);
      }
      syncThreadChrome();
    }

    var mountGen = state.tutorGen || 0;
    function live() { return mountGen === state.tutorGen; }

    function readJsonResponse(res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        return { status: res.status, body: body && typeof body === "object" ? body : {} };
      });
    }

    function answerRow(body) {
      var row = {
        role: "assistant",
        content: String((body && body.answer) || ""),
        citations: ((body && body.citations) || []).map(citeForStore).filter(Boolean),
        summary: (body && body.summary) || "",
        breakdown: body && Array.isArray(body.breakdown) ? body.breakdown : [],
        studyNext: (body && body.studyNext) || "",
        quickDrill: (body && body.quickDrill) || "",
        at: Date.now()
      };
      if (state.reviewStamp) row.reviewKey = state.reviewStamp;
      return row;
    }

    function watchDrafted(session, misses, index) {
      var token = state.draftWatch || 0;
      var started = Date.now();
      function finishDraftTimeout(next) {
        var leftover = (next && next.drafting) || [];
        markDraftsTimedOut(session, leftover);
        var pending = misses.filter(function (miss) { return leftover.indexOf(miss.qid) !== -1; });
        if (messages[index]) {
          messages[index].drafting = [];
          if (next) {
            messages[index].content = next.content || "";
            messages[index].summary = next.summary;
            messages[index].breakdown = next.breakdown;
            messages[index].studyNext = next.studyNext;
            messages[index].quickDrill = next.quickDrill;
            messages[index].citations = next.citations;
          }
          if (!pending.length && !messages[index].content && !(messages[index].breakdown && messages[index].breakdown.length)) {
            messages[index].content = "Draft timed out — ask tutor directly.";
          }
          saveTutorChat(user, messages);
          paintLog("hold");
        }
        if (!pending.length) return;
        var text = "Review the questions I missed that are not already drafted and spot patterns. What should I study next?\n\n" + promptLines(pending);
        sendQuestion(text.length > 2000 ? text.slice(0, 2000) : text);
      }
      function tick() {
        if (token !== state.draftWatch || !live()) return;
        var timedOut = Date.now() - started >= TUTOR_GIVE_UP_MS;
        fetch("/api/tutor/drafts?session=" + encodeURIComponent(session), {
          credentials: "same-origin",
          cache: "no-store"
        }).then(function (res) { return res.json().catch(function () { return {}; }); }).then(function (body) {
          if (token !== state.draftWatch || !live() || !messages[index]) return;
          var rows = body && Array.isArray(body.drafts) ? body.drafts : [];
          rows.forEach(function (row) { if (row && row.qid) rememberDraft(session, row.qid, row); });
          var next = mergeShown(window.NetaTutorReview.planReview(misses, mergeDraftLists(rows, localDraftRows(session, misses))).show);
          messages[index].content = next.content || (next.drafting.length ? "drafting…" : "");
          messages[index].summary = next.summary;
          messages[index].breakdown = next.breakdown;
          messages[index].studyNext = next.studyNext;
          messages[index].quickDrill = next.quickDrill;
          messages[index].citations = next.citations;
          messages[index].drafting = next.drafting;
          saveTutorChat(user, messages);
          paintLog("hold");
          if (next.drafting.length && !timedOut) state.draftPoll = setTimeout(tick, TUTOR_POLL_MS);
          else if (next.drafting.length) finishDraftTimeout(next);
        }).catch(function () {
          if (token !== state.draftWatch || !live()) return;
          if (Date.now() - started >= TUTOR_GIVE_UP_MS) {
            var current = messages[index] || {};
            finishDraftTimeout({
              content: current.content,
              summary: current.summary,
              breakdown: current.breakdown,
              studyNext: current.studyNext,
              quickDrill: current.quickDrill,
              citations: current.citations,
              drafting: current.drafting || []
            });
            return;
          }
          state.draftPoll = setTimeout(tick, TUTOR_POLL_MS);
        });
      }
      tick();
    }

    function revealStored() {
      if (!live()) return;
      messages = loadTutorChat(user);
      busy = false;
      askBtn.disabled = false;
      reviewMisses.disabled = false;
      var last = messages[messages.length - 1];
      var drafting = last && Array.isArray(last.drafting) && last.drafting.length;
      if (messages.length && !drafting) setStatus("Answer ready.", "plain");
      paintLog("follow");
      var watch = state.reviewDraftWatch;
      if (!watch || !watch.session || !drafting) return;
      state.reviewDraftWatch = null;
      watchDrafted(watch.session, watch.misses, messages.length - 1);
    }
    state.tutorReveal = revealStored;

    function finishAnswer(gen, body, reviewAsk) {
      var row = answerRow(body);
      state.reviewStamp = "";
      if (gen !== state.tutorGen || !live()) {
        if (reviewAsk) {
          var stored = loadTutorChat(user);
          stored.push(row);
          saveTutorChat(user, stored);
          settleReview();
          if (typeof state.tutorReveal === "function") state.tutorReveal();
        }
        return;
      }
      messages.push(row);
      saveTutorChat(user, messages);
      busy = false;
      askBtn.disabled = false; reviewMisses.disabled = false;
      setStatus("Answer ready.", "plain");
      paintLog("follow");
      if (reviewAsk) settleReview();
    }

    function releaseAsk(reviewAsk) {
      state.reviewStamp = "";
      busy = false;
      if (live()) {
        askBtn.disabled = false;
        reviewMisses.disabled = false;
      }
      if (reviewAsk) settleReview();
    }

    function watchJob(gen, jobId, started, reviewAsk) {
      var current = gen === state.tutorGen && live();
      if (!current && !reviewAsk) return;
      fetch("/api/tutor/status?jobId=" + encodeURIComponent(jobId), {
        credentials: "same-origin",
        cache: "no-store"
      }).then(readJsonResponse).then(function (result) {
        current = gen === state.tutorGen && live();
        if (!current && !reviewAsk) return;
        if (!current && reviewAsk && !state.reviewFlight) return;
        if (result.status === 200 && result.body.status === "done") {
          finishAnswer(gen, result.body, reviewAsk);
          return;
        }
        if (result.status === 200 && result.body.status === "error") {
          if (current) setStatus("The tutor could not answer that. Try again.", "retry");
          releaseAsk(reviewAsk);
          return;
        }
        if (result.status === 401 || result.status === 403 || result.status === 404) {
          if (current) {
            setStatus(result.status === 403
              ? "That question belongs to the other account."
              : "That question expired. Ask it again.", "retry");
          }
          releaseAsk(reviewAsk);
          return;
        }
        if (Date.now() - started >= TUTOR_GIVE_UP_MS) {
          if (current) setStatus("This is taking longer than usual.", "retry");
          releaseAsk(reviewAsk);
          return;
        }
        var again = function () { watchJob(gen, jobId, started, reviewAsk); };
        if (current) state.tutorPoll = setTimeout(again, TUTOR_POLL_MS);
        else setTimeout(again, TUTOR_POLL_MS);
      }).catch(function () {
        current = gen === state.tutorGen && live();
        if (!current && !reviewAsk) return;
        if (!current && reviewAsk && !state.reviewFlight) return;
        if (Date.now() - started >= TUTOR_GIVE_UP_MS) {
          if (current) setStatus("This is taking longer than usual.", "retry");
          releaseAsk(reviewAsk);
          return;
        }
        var again = function () { watchJob(gen, jobId, started, reviewAsk); };
        if (current) state.tutorPoll = setTimeout(again, TUTOR_POLL_MS);
        else setTimeout(again, TUTOR_POLL_MS);
      });
    }

    function sendQuestion(text, fromReview, key) {
      if (fromReview && key && heldReview(user, key)) {
        focusReview(key);
        return;
      }
      if (state.reviewFlight && !fromReview) return;
      if (!live() && !fromReview) return;
      if (busy && live()) return;
      var question = String(text || "").trim();
      if (!question) {
        if (live()) setStatus("Write a question first.", "plain");
        if (fromReview) settleReview();
        return;
      }
      if (question.length > 2000) question = question.slice(0, 2000);
      var gen = mountGen;
      var reviewAsk = !!fromReview;
      state.tutorRetry = question;
      state.reviewStamp = reviewAsk && key ? key : "";
      if (live()) {
        busy = true;
        askBtn.disabled = true; reviewMisses.disabled = true;
        setStatus(tutorWaitingCopy(user), "pending");
      }
      var payload = { question: question, history: tutorHistory(live() ? messages : loadTutorChat(user)) };
      if (window.NetaAuth && typeof window.NetaAuth.progressSummary === "function") {
        var summary = window.NetaAuth.progressSummary();
        if (summary) payload.progress = summary;
      }
      fetch("/api/tutor/ask", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      }).then(readJsonResponse).then(function (result) {
        var current = gen === state.tutorGen && live();
        if (!current && !reviewAsk) return;
        if (!current && reviewAsk && !state.reviewFlight) return;
        if (result.status === 503 && result.body.error === "tutor_not_configured") {
          if (current) setStatus("Tutor isn't connected for this account yet.", "warn");
          releaseAsk(reviewAsk);
          return;
        }
        if (result.status !== 200 || !result.body.jobId) {
          if (current) setStatus("The question did not go through. Try again.", "retry");
          releaseAsk(reviewAsk);
          return;
        }
        var stored = current ? messages : loadTutorChat(user);
        var mine = { role: "user", content: question, at: Date.now() };
        if (state.reviewStamp) mine.reviewKey = state.reviewStamp;
        stored.push(mine);
        saveTutorChat(user, stored);
        if (current) {
          state.tutorDraft = "";
          box.value = "";
          growBox();
          paintLog(reviewAsk ? "follow" : "force");
        }
        watchJob(gen, result.body.jobId, Date.now(), reviewAsk);
      }).catch(function () {
        var current = gen === state.tutorGen && live();
        if (!current && !reviewAsk) return;
        if (!current && reviewAsk && !state.reviewFlight) return;
        if (current) setStatus("The question did not go through. Try again.", "retry");
        releaseAsk(reviewAsk);
      });
    }

    function newChat() {
      stopTutorPoll();
      state.reviewEpoch = (state.reviewEpoch || 0) + 1;
      state.reviewDraftWatch = null;
      settleReview();
      messages = [];
      clearTutorChat(user);
      state.tutorDraft = "";
      state.tutorRetry = "";
      state.tutorReview = null;
      reviewPickRows = null;
      box.value = "";
      growBox();
      busy = false;
      askBtn.disabled = false; reviewMisses.disabled = false;
      setStatus("", "plain");
      paintLog("follow");
    }

    function promptLines(list) {
      return list.map(function (miss, i) {
        return (i + 1) + ". " + plainText(miss.stem) + " I answered \"" + plainText(miss.picked || "No answer") + "\" and the correct answer was \"" + plainText(miss.correct || "") + "\" (" + (miss.topic || "general") + ").";
      }).join("\n");
    }

    function focusReview(key) {
      messages = loadTutorChat(user);
      var idx = -1;
      for (var i = 0; i < messages.length; i++) {
        if (messages[i] && messages[i].reviewKey === key) idx = i;
      }
      paintLog("hold");
      var node = idx >= 0 ? log.querySelectorAll(".tutor-msg")[idx] : null;
      if (node) {
        var rel = node.getBoundingClientRect().top - log.getBoundingClientRect().top;
        log.scrollTop += rel - 12;
        node.setAttribute("tabindex", "-1");
        try { node.focus({ preventScroll: true }); }
        catch (e) { node.focus(); }
      }
      busy = false;
      askBtn.disabled = false;
      reviewMisses.disabled = false;
      settleReview();
    }

    function showReuse(userText, misses, session, drafts, key) {
      if (key && heldReview(user, key)) {
        focusReview(key);
        return;
      }
      var plan = window.NetaTutorReview.planReview(misses, drafts);
      var merged = mergeShown(plan.show);
      var stored = loadTutorChat(user);
      stored.push({ role: "user", content: userText, reviewKey: key || "", at: Date.now() });
      stored.push({
        role: "assistant",
        content: merged.content || (merged.drafting.length ? "drafting…" : ""),
        summary: merged.summary,
        breakdown: merged.breakdown,
        studyNext: merged.studyNext,
        quickDrill: merged.quickDrill,
        citations: merged.citations,
        drafting: merged.drafting,
        reviewKey: key || "",
        at: Date.now()
      });
      saveTutorChat(user, stored);
      state.reviewDraftWatch = merged.drafting.length && session ? { session: session, misses: misses } : null;
      settleReview();
      if (typeof state.tutorReveal === "function") state.tutorReveal();
    }

    function beginReview(review) {
      var misses = review.misses || [];
      var epoch = state.reviewEpoch || 0;
      var lead = review.lead || ("Review the questions I missed on this " + (review.mode || "quiz") + ".");
      var key = review.reviewKey || reviewKey(user, review.session || "", misses, lead);
      function go(serverDrafts) {
        if ((state.reviewEpoch || 0) !== epoch) {
          settleReview();
          return;
        }
        if (heldReview(user, key)) {
          focusReview(key);
          return;
        }
        var drafts = mergeDraftLists(serverDrafts, localDraftRows(review.session, misses));
        var plan = window.NetaTutorReview.planReview(misses, drafts);
        if (plan.show.length && !plan.ask.length) {
          showReuse(lead, misses, review.session, drafts, key);
          return;
        }
        if (!plan.ask.length) {
          sendQuestion("I just finished a " + (review.mode || "quiz") + " and did not miss a question. Look at my recent quizzes and weak topics and tell me what to study next.", true, key);
          return;
        }
        var text = "Review the questions I missed on this " + (review.mode || "quiz") + " that are not already drafted and spot patterns. What should I study next?\n\n" + promptLines(plan.ask);
        sendQuestion(text.length > 2000 ? text.slice(0, 2000) : text, true, key);
      }
      if (!review.session) { go([]); return; }
      fetch("/api/tutor/drafts?session=" + encodeURIComponent(review.session), {
        credentials: "same-origin",
        cache: "no-store"
      }).then(function (res) { return res.json().catch(function () { return {}; }); }).then(function (body) {
        if ((state.reviewEpoch || 0) !== epoch) {
          settleReview();
          return;
        }
        var rows = body && Array.isArray(body.drafts) ? body.drafts : [];
        rows.forEach(function (row) { if (row && row.qid) rememberDraft(review.session, row.qid, row); });
        go(rows);
      }).catch(function () {
        if ((state.reviewEpoch || 0) !== epoch) {
          settleReview();
          return;
        }
        go([]);
      });
    }

    function reviewMissesNow() {
      var rows = [];
      if (window.NetaAuth && typeof window.NetaAuth.cloudProgress === "function") {
        var cloud = window.NetaAuth.cloudProgress() || {};
        rows = (cloud.missed || []).filter(function (row) { return row && row.questionId && !row.resolved; });
        rows.sort(function (a, b) { return (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0); });
      }
      rows = rows.slice(0, 6);
      reviewPickRows = rows.slice();
      if (!rows.length) {
        var emptyLead = missesReviewPrompt();
        var emptyKey = reviewKey(user, "", [], emptyLead);
        if (heldReview(user, emptyKey)) {
          focusReview(emptyKey);
          return;
        }
        sendQuestion(emptyLead, true, emptyKey);
        return;
      }
      var index = readDraftIndex();
      var drafted = [];
      var fresh = [];
      rows.forEach(function (row) {
        var known = index.qids[row.questionId];
        var miss = {
          qid: row.questionId,
          stem: row.question || row.questionId,
          picked: row.userAnswer || "No answer",
          correct: row.correctAnswer || "",
          topic: row.topic || "general"
        };
        if (known && (known.status === "pending" || known.status === "done" || known.status === "queued")) drafted.push(miss);
        else fresh.push(miss);
      });
      var session = "";
      drafted.forEach(function (miss) {
        var known = index.qids[miss.qid];
        if (known && known.session) session = known.session;
      });
      var lead = drafted.length
        ? "Review my newest missed questions and spot patterns. What should I study next?"
        : "Review my newest missed questions and spot patterns. What should I study next?\n\n" + promptLines(fresh);
      var misses = drafted.concat(fresh);
      var key = reviewKey(user, session, drafted.length ? misses : fresh, lead);
      if (heldReview(user, key)) {
        focusReview(key);
        return;
      }
      if (drafted.length) {
        beginReview({
          session: session,
          misses: misses,
          mode: "practice",
          lead: "Review my newest missed questions and spot patterns. What should I study next?",
          reviewKey: reviewKey(user, session, misses, "Review my newest missed questions and spot patterns. What should I study next?")
        });
        return;
      }
      if (fresh.length) {
        var text = lead.length > 2000 ? lead.slice(0, 2000) : lead;
        sendQuestion(text, true, key);
        return;
      }
      sendQuestion(missesReviewPrompt(), true, reviewKey(user, "", [], missesReviewPrompt()));
    }

    log.addEventListener("wheel", armGesture, { passive: true });
    log.addEventListener("touchstart", armGesture, { passive: true });
    log.addEventListener("touchmove", armGesture, { passive: true });
    log.addEventListener("pointerdown", armGesture, { passive: true });
    log.addEventListener("scroll", function () { syncThreadChrome(); }, { passive: true });
    log.addEventListener("scrollend", function () {
      userGesture = false;
      clearTimeout(gestureTimer);
      syncThreadChrome();
    }, { passive: true });
    jump.addEventListener("click", function () {
      userGesture = false;
      clearTimeout(gestureTimer);
      jumpLock = true;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      log.scrollTo({ top: log.scrollHeight, behavior: reduce ? "auto" : "smooth" });
    });
    box.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) {
        ev.preventDefault();
        sendQuestion(box.value);
      }
    });
    askBtn.addEventListener("click", function () { sendQuestion(box.value); });
    reviewMisses.addEventListener("click", function () {
      if (busy || state.reviewFlight) return;
      if (!claimReview(reviewMisses)) return;
      reviewMissesNow();
    });
    retry.addEventListener("click", function () { sendQuestion(state.tutorRetry || box.value); });
    if (state.reviewFlight) {
      askBtn.disabled = true;
      reviewMisses.disabled = true;
    }
    paintLog("force");
    growBox();
    setStatus("", "plain");
    var review = state.tutorReview || null;
    state.tutorReview = null;
    var autoAsk = state.tutorAutoAsk || "";
    state.tutorAutoAsk = "";
    if (review) beginReview(review);
    else if (autoAsk) sendQuestion(autoAsk);

    app.append(
      h("div", { class: "tutor-shell is-" + user },
        h("div", { class: "tutor-head" },
          h("h1", {}, "Study tutor"),
          h("p", { class: "tutor-part" }, "Part 2 of the study desk for " + personName(user) + "."),
          h("div", { class: "actions tutor-quick" },
            reviewMisses,
            h("button", {
              type: "button",
              class: "btn ghost small tutor-head-btn",
              "data-tutor": "new",
              "aria-label": "New chat",
              onclick: newChat
            }, h("span", { class: "tutor-btn-full" }, "New chat"), h("span", { class: "tutor-btn-short" }, "New"))
          )
        ),
        h("div", { class: "tutor-thread-wrap" }, log, jump),
        thinking,
        status,
        h("div", { class: "tutor-compose" }, box, askBtn),
        retry
      )
    );
    stickBottom();
    growBox();
  }

  function renderProgress() {
    var user = authUser();
    if (!user) return;
    document.title = "Progress · Neta Nerd";
    app.append(
      h("p", { class: "kicker" }, "Progress"),
      h("h1", {}, personName(user) + "'s progress")
    );
    var rows = window.NetaAuth.listMisses();
    var openRows = rows.filter(function (row) { return !row.resolved && state.bank.byId[row.id]; });
    app.append(
      h("p", { class: "lede" }, "Missed questions for " + personName(user) + ". This list syncs across devices. " + (user === "cristian" ? "Angelo" : "Cristian") + "'s log stays separate."),
      h("div", { class: "panel", style: "margin-top:14px", "data-tracker": "reset" },
        h("h2", {}, "New-question tracker"),
        h("p", {}, "Practice and timed drills can skip questions you have already answered. Starting over clears that list here and on your other signed-in devices. Missed questions and quiz scores stay."),
        h("div", { class: "actions" },
          h("button", {
            type: "button",
            class: "btn",
            "data-start-over": "progress",
            onclick: startTrackerOver
          }, "Start tracker over")
        )
      ),
      h("div", { class: "actions" },
        h("button", {
          type: "button",
          class: "btn primary",
          disabled: openRows.length ? null : true,
          onclick: function () {
            var qs = openRows.map(function (row) { return state.bank.byId[row.id]; }).filter(Boolean);
            if (qs.length) startDrill("missed", qs);
          }
        }, "Re-drill missed"),
        rows.length ? h("button", {
          type: "button",
          class: "btn",
          onclick: function () {
            if (!state.progressConfirm) {
              state.progressConfirm = true;
              render();
              return;
            }
            window.NetaAuth.clearMisses();
            state.progressConfirm = false;
            render();
          }
        }, state.progressConfirm ? "Confirm clear" : "Clear all") : null
      ),
      rows.length ? h("div", { class: "panel", style: "margin-top:14px" },
        h("h2", {}, "Missed questions"),
        h("ul", { class: "miss-list" }, rows.map(function (row) {
          var q = state.bank.byId[row.id];
          var times = row.misses === 1 ? "1 time" : String(row.misses || 0) + " times";
          return h("li", { class: "progress-item" },
            row.resolved ? h("span", { class: "tag ok" }, "Resolved") : h("span", { class: "tag bad" }, "Missed " + times),
            q ? questionTags(q) : h("div", { class: "tags" },
              row.level ? h("span", { class: "tag level" }, levelLabel(row.level)) : null,
              row.domain ? h("span", { class: "tag domain" }, domainLabel(row.domain)) : null,
              h("span", { class: "meta id" }, row.id)
            ),
            h("p", {}, q ? q.question : "Question " + row.id),
            h("div", { class: "actions" },
              row.resolved ? null : h("button", {
                type: "button",
                class: "btn small",
                onclick: function () {
                  window.NetaAuth.resolveMiss(row.id);
                  render();
                }
              }, "Mark resolved"),
              h("button", {
                type: "button",
                class: "btn ghost small",
                onclick: function () {
                  window.NetaAuth.removeMiss(row.id);
                  render();
                }
              }, "Remove")
            )
          );
        }))
      ) : h("div", { class: "panel", style: "margin-top:14px" },
        h("p", {}, "No missed questions yet. When you miss one in a drill, it is saved here for you.")
      )
    );
    var cloud = window.NetaAuth && typeof window.NetaAuth.cloudProgress === "function"
      ? window.NetaAuth.cloudProgress()
      : { quizzes: [], topicStats: {} };
    var quizzes = (cloud && cloud.quizzes) || [];
    var topicNames = Object.keys((cloud && cloud.topicStats) || {});
    app.append(
      h("div", { class: "panel quiz-sync", "data-progress": "quizzes", style: "margin-top:14px" },
        h("h2", {}, "Recent quizzes"),
        quizzes.length ? h("ul", { class: "miss-list" }, quizzes.slice(0, 10).map(function (quiz) {
          var when = "";
          var parsed = Date.parse(quiz.date || "");
          if (Number.isFinite(parsed)) {
            try { when = new Date(parsed).toLocaleString(); }
            catch (e) { when = ""; }
          }
          return h("li", {},
            h("b", {}, (quiz.score || 0) + " / " + (quiz.total || 0)),
            " · " + (quiz.mode || "quiz"),
            when ? h("p", { class: "meta" }, when) : null
          );
        })) : h("p", {}, "No quizzes saved yet."),
        topicNames.length ? h("p", { class: "meta" }, topicNames.slice(0, 6).map(function (topic) {
          var cell = cloud.topicStats[topic] || {};
          return topic + " " + (cell.correct || 0) + "/" + (cell.total || 0);
        }).join(" · ")) : null
      )
    );
  }

  function renderDrills() {
    document.title = "Drills · Neta Nerd";
    var b = state.bank;
    var match = pool();
    var byLevel = {};
    LEVELS.forEach(function (l) { byLevel[l] = b.questions.filter(function (q) { return q.level === l; }).length; });
    var seen = progress().seen;
    var seenN = Object.keys(seen).length;
    var correctN = Object.keys(seen).filter(function (id) { return seen[id].correct; }).length;
    var tracker = activeTracker();
    var seenIn = window.NetaSeen ? window.NetaSeen.countSeen(match, tracker) : 0;
    var missed = missedIds().filter(function (id) { return b.byId[id]; });
    var onlyII = state.filters.levels.length === 1 && state.filters.levels[0] === "II";
    var dco = DCO.II;
    var iiCounts = { safety: 0, theory: 0, component: 0, systems: 0 };
    b.questions.forEach(function (q) { if (q.level === "II") iiCounts[q.domain] = (iiCounts[q.domain] || 0) + 1; });

    appendResumeBanners(["timed", "mock", "practice", "missed"]);
    app.append(
      h("p", { class: "kicker" }, "Field drills · Level II first"),
      h("h1", {}, "Practice the test, not a leaked paper."),
      h("p", { class: "lede" }, "Original questions for NETA acceptance and maintenance testing. Level II is selected by default. Instant feedback in practice, a timed 25-question drill, and missed questions saved on this device."),
      h("div", { class: "panel stack" },
        h("h2", {}, "Build a drill"),
        h("p", { class: "meta" }, onlyII
          ? "Level II bank by domain (study-guide targets " + dco.safety + " / " + dco.theory + " / " + dco.component + " / " + dco.systems + "): Safety " + iiCounts.safety + ", Theory " + iiCounts.theory + ", Component " + iiCounts.component + ", Systems " + iiCounts.systems + "."
          : match.length + " questions match the filters."),
        chipRow("Level", LEVELS.map(function (id) { return { id: id, label: "Level " + id }; }), state.filters.levels, function (id) { toggle(state.filters.levels, id); }),
        chipRow("Domain", DOMAINS, state.filters.domains, function (id) { toggle(state.filters.domains, id); }),
        chipRow("Length", [{ id: "10", label: "10" }, { id: "25", label: "25" }, { id: "50", label: "50" }, { id: "all", label: "All matching" }], [state.practiceCount], function (id) { state.practiceCount = id; }),
        h("div", { class: "row", style: "margin:8px 0" },
          h("div", { class: "filter-label" }, "New questions"),
          h("button", {
            type: "button",
            class: "chip",
            "data-new-only": "true",
            "aria-pressed": state.newOnly ? "true" : "false",
            onclick: function () {
              state.newOnly = !state.newOnly;
              storageSet(NEW_ONLY_KEY, state.newOnly);
              render();
            }
          }, "New questions only")
        ),
        h("p", { class: "meta", "data-seen-count": String(seenIn) },
          seenIn + " of " + match.length + " seen. " +
          (state.newOnly
            ? "Practice and timed drills skip questions you have already answered. If this set runs out, the oldest ones fill in."
            : "Practice and timed drills can include questions you have already answered.")
        ),
        h("div", { class: "actions" },
          h("button", {
            type: "button",
            class: "btn ghost small",
            "data-reset-seen": "true",
            disabled: seenIn ? null : true,
            onclick: function () { resetSeenSelection(match); }
          }, "Reset seen"),
          h("button", {
            type: "button",
            class: "btn ghost small",
            "data-start-over": "drills",
            onclick: startTrackerOver
          }, "Start tracker over")
        ),
        h("p", { class: "meta" }, match.length + " questions available with these filters. Practice lengths (10, 25, 50, or all) are untimed and show the explanation after each answer. Timed quiz always takes up to 25 and allows 72 seconds each (30:00 at 25)."),
        h("div", { class: "actions" },
          calculatorButton("btn"),
          formulasButton("btn"),
          h("button", { class: "btn primary", disabled: match.length ? null : true, onclick: function () { startDrill("practice", match); } }, "Start practice"),
          h("button", { class: "btn ghost", disabled: match.length ? null : true, onclick: function () { startDrill("timed", match); } }, "Timed quiz"),
          h("button", { class: "btn", disabled: missed.length ? null : true, onclick: function () {
            var qs = missed.map(function (id) { return b.byId[id]; }).filter(Boolean);
            startDrill("missed", qs);
          } }, "Review missed (" + missed.length + ")"),
          h("a", { class: "btn ghost", href: "#/mock" }, "Mock exam")
        )
      ),
      weakFormulasPanel(6),
      h("div", { class: "stats", style: "margin-top:14px" },
        h("div", { class: "stat" }, h("b", {}, String(b.questions.length)), h("span", {}, "Questions in the bank")),
        h("div", { class: "stat" }, h("b", {}, seenN ? Math.round(100 * correctN / seenN) + "%" : "—"), h("span", {}, seenN + " answered on this device")),
        h("div", { class: "stat" }, h("b", {}, String(missed.length)), h("span", {}, "Missed, waiting for review"))
      ),
      h("div", { class: "panel", style: "margin-top:14px" },
        h("h2", {}, "Topics"),
        h("div", { class: "topics" }, b.topics.map(function (t) {
          var n = b.questions.filter(function (q) { return q.topic === t.id; }).length;
          return h("a", { class: "topic-card", href: "#/drills", onclick: function (ev) {
            ev.preventDefault();
            state.filters.topics = [t.id];
            render();
            window.scrollTo(0, 0);
          } }, h("strong", {}, t.title), h("span", {}, n + " questions"));
        })),
        h("p", { class: "meta", style: "margin-top:8px" }, "Choosing a topic clears the others. "),
        h("button", { class: "btn small", onclick: function () {
          state.filters.topics = b.topics.map(function (t) { return t.id; });
          render();
        } }, "All topics")
      ),
      h("div", { class: "panel", style: "margin-top:14px" },
        h("h2", {}, "Study"),
        h("p", {}, "The knowledge base is the source for these drills: procedures, the checked ATS-2025 / MTS-2023 / 70E-2024 numbers, and the math that is not on the NETA formula sheet."),
        h("div", { class: "actions" },
          h("a", { class: "btn primary", href: "#/study" }, "Open study pages"),
          h("a", { class: "btn ghost", href: "#/math" }, "Math Cheat Sheet"),
          h("a", { class: "btn ghost", href: "#/study/level-2.md/exam-format" }, "Level II exam format"),
          h("a", { class: "btn ghost", href: "#/study/level-3.md/exam-format" }, "Level III exam format"),
          h("a", { class: "btn", href: "#/mock" }, "Mock exam")
        )
      )
    );
  }

  function renderMockSetup() {
    document.title = "Mock exam · Neta Nerd";
    var levels = ["II", "III", "IV"].map(function (level) {
      var formats = mockFormats(level);
      var half = formats.filter(function (f) { return f.id === "half"; })[0];
      var full = formats.filter(function (f) { return f.id === "full"; })[0];
      return {
        id: level,
        label: "Level " + level,
        half: canFillMock(level, half.count),
        full: canFillMock(level, full.count)
      };
    }).filter(function (level) { return level.half || level.full; });
    if (!state.mockLevel || !levels.some(function (level) { return level.id === state.mockLevel; })) {
      state.mockLevel = levels.length ? levels[0].id : "II";
    }
    var current = levels.filter(function (level) { return level.id === state.mockLevel; })[0];
    if (!state.mockFormat) state.mockFormat = "full";
    if (current && state.mockFormat === "full" && !current.full) state.mockFormat = "half";
    if (current && state.mockFormat === "half" && !current.half) state.mockFormat = "full";
    var history = mockHistory();
    var formats = current ? mockFormats(current.id) : mockFormats("II");
    var selected = formats.filter(function (f) { return f.id === state.mockFormat; })[0] || formats[0];
    var quotas = current ? mockQuotas(current.id, selected.count) : null;
    var weightName = current ? officialLevelName(current.id) : "Level II";
    appendResumeBanners(["mock"]);
    app.append(
      h("p", { class: "kicker" }, "Practice simulation"),
      h("h1", {}, "Mock exam"),
      h("p", { class: "lede" }, "A closed-book practice exam. Level II and Level III: a full exam is 100 questions and 2 hours, and a half exam is 50 questions and 60 minutes. Level IV: a full exam is 65 questions and 2 hours, and a half exam is 33 questions and 60 minutes. You can change answers until you end the exam. The on-screen calculator mirrors the exam's TI-30XS MultiView in CLASSIC and DEG. The Formulas button opens our own formula sheet. During the exam it shows the given formulas only and leaves your memorize-only preference unchanged. It is not NETA's sheet. Before the clock starts you get a practice agreement and a short tutorial for highlight, strikethrough, the scratch pad, and review. This is not an official NETA exam."),
      h("div", { class: "panel stack" },
        levels.length ? null : h("p", {}, "None of the levels has enough questions for a mock exam yet."),
        h("div", { class: "filter-label" }, "Level"),
        h("div", { class: "row" }, levels.map(function (level) {
          return h("button", {
            type: "button",
            class: "chip" + (state.mockLevel === level.id ? " on" : ""),
            "aria-pressed": state.mockLevel === level.id ? "true" : "false",
            onclick: function () { state.mockLevel = level.id; render(); }
          }, level.label);
        })),
        h("div", { class: "filter-label" }, "Format"),
        h("div", { class: "row" }, formats.map(function (format) {
          var ok = current && (format.id === "full" ? current.full : current.half);
          return h("button", {
            type: "button",
            class: "chip" + (state.mockFormat === format.id ? " on" : ""),
            "aria-pressed": state.mockFormat === format.id ? "true" : "false",
            disabled: ok ? null : true,
            onclick: function () { if (!ok) return; state.mockFormat = format.id; render(); }
          }, format.label + " · " + format.count + " questions · " + format.minutes + " min");
        })),
        quotas ? h("h2", {}, "This practice draw") : null,
        quotas ? h("p", {}, "Questions asked this sitting: " + DOMAINS.map(function (d) {
          return examDomainName(d.id) + " " + quotas[d.id];
        }).join(", ") + ". Verified questions are used first.") : null,
        current ? h("h2", {}, "Official " + weightName + " exam domain weights") : null,
        current ? h("p", {}, "These percentages are the official exam's mix of questions. They are not your percent correct on this practice exam.") : null,
        current ? h("p", { class: "meta" }, officialWeightText(current.id)) : null,
        h("h2", {}, "Scoring"),
        h("p", {}, practiceScoreNote(current ? current.id : "II")),
        scoreSourceLine(),
        h("div", { class: "actions" },
          h("button", {
            class: "btn primary",
            disabled: current ? null : true,
            onclick: function () { startMock(state.mockLevel, state.mockFormat); }
          }, "Start practice exam"),
          h("a", { class: "btn", href: "#/drills" }, "Back to practice")
        )
      )
    );
    if (history.length) app.append(
      h("div", { class: "panel", style: "margin-top:14px" },
        h("h2", {}, "Saved on this device"),
        h("ul", { class: "miss-list" }, history.map(function (item) {
          var score = item.pct + "%";
          if (item.correct != null && item.total != null) score = item.correct + "/" + item.total + " · " + score;
          return h("li", {},
            h("button", { class: "btn small", onclick: function () {
              try { sessionStorage.setItem(MOCK_RESULT, JSON.stringify(item)); } catch (e) {}
              location.hash = "#/mock/results";
            } }, "Open"),
            " ",
            h("span", { class: "tag level" }, levelLabel(item.level)),
            h("span", { class: "tag" }, item.format === "half" ? "Half" : "Full"),
            h("span", { class: "tag" }, score),
            h("span", { class: "meta" }, new Date(item.at).toLocaleString())
          );
        }))
      )
    );
  }

  function ico(name) {
    var paths = {
      clock: '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.2V12l3 2" fill="none" stroke="currentColor" stroke-width="1.6"/>',
      list: '<path d="M8 7h12M8 12h12M8 17h12" stroke="currentColor" stroke-width="1.6"/><circle cx="4.2" cy="7" r="1.15" fill="currentColor"/><circle cx="4.2" cy="12" r="1.15" fill="currentColor"/><circle cx="4.2" cy="17" r="1.15" fill="currentColor"/>',
      help: '<circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.4 9.6a2.6 2.6 0 1 1 3.3 2.5c-.8.4-1.2.9-1.2 1.7V15" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="17.2" r="0.9" fill="currentColor"/>',
      gear: '<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 3.2v2.3M12 18.5v2.3M3.2 12h2.3M18.5 12h2.3M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6 5.8 18.2" stroke="currentColor" stroke-width="1.5"/>',
      next: '<path d="M5 12h12M13 6.5 18.5 12 13 17.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
      prev: '<path d="M19 12H7M11 6.5 5.5 12 11 17.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
      pencil: '<path d="M14 4l4 4-9 9H5v-4z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M12.5 5.5l4 4" stroke="currentColor" stroke-width="1.4"/>',
      calc: '<rect x="5" y="3" width="14" height="18" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M8 18h2" stroke="currentColor" stroke-width="1.4"/>',
      formula: '<path d="M7 3h8l3 3v15H7z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 9h5M12.5 9v8M10 17h5" stroke="currentColor" stroke-width="1.3"/>',
      pad: '<path d="M7 3h8l3 3v15H7z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 10h6M10 13h6M10 16h4" stroke="currentColor" stroke-width="1.3"/>',
      flag: '<path d="M7 3v18" stroke="currentColor" stroke-width="1.7"/><path d="M7 4.2h10l-2.2 3.4L17 11H7z" fill="currentColor" stroke="currentColor" stroke-width="1"/>',
      marker: '<path d="M4.2 15.2 9.4 10l4.3 4.3-5.2 5.2H4.2v-4.3z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.4 10 13.6 5.8l4.3 4.3-4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.6"/>',
      markerOn: '<path d="M4.2 15.2 9.4 10l4.3 4.3-5.2 5.2H4.2v-4.3z" fill="currentColor" stroke="currentColor" stroke-width="1.2"/><path d="M9.4 10 13.6 5.8l4.3 4.3-4.2 4.2" fill="currentColor" stroke="currentColor" stroke-width="1.2"/>',
      flagblue: '<path d="M7 3v18" stroke="#2b6d8c" stroke-width="1.7"/><path d="M7 4.2h10l-2.2 3.4L17 11H7z" fill="#5aa4c4" stroke="#2b6d8c" stroke-width="1"/>',
      exit: '<path d="M10 4H5v16h5M10 12h9M15.5 8 20 12l-4.5 4" fill="none" stroke="currentColor" stroke-width="1.6"/>',
      info: '<circle cx="12" cy="12" r="9" fill="#2f7de1"/><path d="M12 10.2V17" stroke="#fff" stroke-width="2"/><circle cx="12" cy="7.4" r="1.15" fill="#fff"/>',
      warn: '<path d="M12 3.2 21.5 20H2.5z" fill="#f5c400" stroke="#222" stroke-width="1"/><path d="M12 9v5.2" stroke="#222" stroke-width="1.8"/><circle cx="12" cy="16.8" r="1" fill="#222"/>',
      caret: '<path d="M3 6.5 8 12 3 17.5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
      book: '<path d="M4 5h7a3 3 0 0 1 3 3v12H7a3 3 0 0 0-3 3V5zm16 0h-7a3 3 0 0 0-3 3v12h7a3 3 0 0 1 3 3V5z" fill="none" stroke="currentColor" stroke-width="1.3"/>',
      x: '<path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.7"/>',
      comment: '<path d="M5 5h14v9H9l-4 3.5V5z" fill="none" stroke="currentColor" stroke-width="1.5"/>',
      into: '<path d="M5 7h8v10H5M13 12h6M16 9l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.6"/>'
    };
    return h("span", { class: "td-ico", html: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">' + (paths[name] || "") + "</svg>" });
  }

  function k(ch) {
    return h("span", { class: "td-key" }, ch);
  }

  function markerIcon(on) {
    var fill = on ? "currentColor" : "none";
    return h("span", { class: "td-ico td-marker", html: '<svg viewBox="0 0 25 20" width="38" height="20" aria-hidden="true"><path d="M1.6 13.2 11.2 3.6l5.2 5.2L6.8 18.4H1.6v-5.2z" fill="' + fill + '" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/><path d="M11.2 3.6 14.2 1.4 21.6 8.6 18.2 11.2" fill="' + fill + '" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>' });
  }

  function closeExamDialog() {
    state.examDialog = null;
    render();
  }

  function examOverlay(dialog) {
    return h("div", {
      class: "td-overlay",
      onclick: function (ev) { if (ev.target === ev.currentTarget) closeExamDialog(); }
    }, dialog);
  }

  function footBtn(label, icon, onclick, split, extra) {
    return h("button", {
      type: "button",
      class: "td-foot" + (split ? " td-split" : "") + (extra ? " " + extra : ""),
      onclick: onclick
    }, icon ? ico(icon) : null, label);
  }

  /* Practice-exam tools. Wording here is original and is not a testing-vendor agreement. */
  var DEMO_STEM = "This tutorial line is here so you can highlight it, strike words, and try the tools. It is not a scored question.";
  var DEMO_CHOICES = [
    "Flag it and move on",
    "Cross this choice out",
    "Keep it as the answer",
    "Come back from review"
  ];
  var TUTORIAL = [
    { id: "nav", target: "next", title: "Navigation", body: "Next moves you forward and Previous moves you back. Navigator opens the item list. On this tutorial, Next and Previous move through these tips. During the exam, Alt+N is Next and Alt+P is Previous." },
    { id: "status", target: "status", title: "Timer and counter", body: "The clock reads hours, minutes, and seconds. Select the time to hide it, then select Show time to bring it back. Select the counter to hide or show which item you are on. Hiding either one does not stop the clock. The clock starts only after you confirm you are ready." },
    { id: "mark", target: "mark", title: "Mark for Review", body: "Mark for Review flags this item so you can find it later. It does not answer the item. Select it again to clear the flag. Alt+M does the same thing. Try the flag on this sample." },
    { id: "highlight", target: "highlight", title: "Highlight", body: "Select words in the question or in an answer, then select Highlight. The chip is the color that will be used. Open the menu for yellow, pink, or Remove highlight. Highlights stay on that item for this attempt. Alt+J applies the color. Try it on the sample line." },
    { id: "strike", target: "strike", title: "Strikethrough", body: "Select words and select Strikethrough to cross them out. Select those words again to remove the line. To drop a whole answer, use the crossed ab control, right-click the answer, or turn Strikethrough on and then select the answer. A crossed-out answer is not chosen. Alt+W strikes selected words, or turns answer cross-out on when nothing is selected." },
    { id: "pad", target: "pad", title: "Scratch Pad", body: "Scratch Pad is a typed notepad for the whole attempt. The same notes stay with you on every item. They are saved while the attempt is in progress and cleared when you end the attempt or start a new one. Alt+D opens it." },
    { id: "calc", target: "calc", title: "Calculator", body: "Calculator opens the on-screen TI-30XS MultiView in CLASSIC and DEG. Closing it clears the entry. Alt+C opens it, and Alt+C closes it again. Other shortcuts wait while it is open." },
    { id: "formula", target: "formula", title: "Formulas", body: "Formulas opens the given formulas for this practice exam. Memorize-only formulas stay hidden here, and the preference you saved for study is left as it is. Alt+F opens the sheet." },
    { id: "review", target: "next", title: "Item Review", body: "After the last item, Next opens the Item Review screen. Navigator opens it too. Filter All, Incomplete, or Flagged, then select Review to reopen one item. The footer says End Review when you are ready to finish. Comment, on a real item, saves an optional note on your practice result. Alt+H opens Help. Select Next for the ready check. That confirmation starts the clock." }
  ];

  function tutorialIndex(session) {
    var n = session.tutorialStep || 0;
    if (n < 0) n = 0;
    if (n > TUTORIAL.length - 1) n = TUTORIAL.length - 1;
    return n;
  }
  function coachClass(session, id) {
    if (mockScreen(session) !== "tutorial") return "";
    var step = TUTORIAL[tutorialIndex(session)];
    return step && step.target === id ? "is-coached" : "";
  }
  function coachSuffix(session, id) {
    var cls = coachClass(session, id);
    return cls ? " " + cls : "";
  }
  function ensureDemo(session) {
    if (!session.demo || typeof session.demo !== "object") {
      session.demo = { flagged: false, picked: null, eliminated: [], marks: [], comment: "" };
    }
    return session.demo;
  }
  function keepSelection(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
  }
  function typingTarget(el) {
    if (!el || !el.tagName) return false;
    if (el.isContentEditable) return true;
    var tag = el.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT") return true;
    if (tag !== "INPUT") return false;
    var type = (el.getAttribute("type") || "text").toLowerCase();
    return type !== "button" && type !== "checkbox" && type !== "radio" && type !== "submit" && type !== "reset" && type !== "file";
  }
  function offsetWithin(root, node, offset) {
    if (!root || !node) return 0;
    if (node.nodeType === 1) {
      var countEl = 0;
      var kids = node.childNodes;
      var last = offset < kids.length ? offset : kids.length;
      for (var i = 0; i < last; i++) countEl += kids[i].textContent.length;
      return countEl;
    }
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var count = 0;
    var cur;
    while ((cur = walker.nextNode())) {
      if (cur === node) return count + offset;
      count += cur.textContent.length;
    }
    return count;
  }
  function readSelection() {
    var sel = window.getSelection ? window.getSelection() : null;
    if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    var range = sel.getRangeAt(0);
    var startNode = range.startContainer;
    var el = startNode.nodeType === 1 ? startNode : startNode.parentElement;
    if (!el || !el.closest) return null;
    var region = el.closest(".td-stem, .td-choice-text");
    if (!region || !region.contains(range.startContainer) || !region.contains(range.endContainer)) return null;
    var start = offsetWithin(region, range.startContainer, range.startOffset);
    var end = offsetWithin(region, range.endContainer, range.endOffset);
    if (end < start) {
      var swap = start;
      start = end;
      end = swap;
    }
    if (end <= start) return null;
    var where = region.classList.contains("td-stem") ? "stem" : "choice";
    var choice = where === "choice" ? parseInt(region.getAttribute("data-choice") || "0", 10) : 0;
    if (!isFinite(choice)) choice = 0;
    return { where: where, choice: choice, start: start, end: end, length: region.textContent.length };
  }
  function currentSel() {
    return readSelection() || state.pendingSel;
  }
  function marksFor(item, where, choice) {
    var list = item && Array.isArray(item.marks) ? item.marks : [];
    return list.filter(function (m) {
      return m && m.where === where && (where !== "choice" || m.choice === choice);
    });
  }
  function markedChildren(text, marks) {
    var src = text == null ? "" : String(text);
    var segs = window.NetaExamMarks.segments(src, marks || []);
    if (!segs.length) return src;
    return segs.map(function (seg) {
      var node = seg.strike ? h("s", { class: "td-strike" }, seg.text) : seg.text;
      if (!seg.hl) return node;
      return h("mark", { class: "td-hl td-hl-" + seg.hl }, node);
    });
  }
  function eliminateChoice(item, index) {
    item.eliminated = window.NetaExamMarks.toggleEliminated(item.eliminated, index);
    if (window.NetaExamMarks.isEliminated(item.eliminated, index) && item.picked === index) item.picked = null;
  }
  function choiceClick(session, item, index) {
    var sel = readSelection();
    if (sel && sel.where === "choice" && sel.choice === index) return;
    if (state.strikeMode || window.NetaExamMarks.isEliminated(item.eliminated, index)) eliminateChoice(item, index);
    else item.picked = index;
    state.highlightMenu = false;
    saveMockSession(session);
    render();
  }
  function choiceRow(session, item, text, index) {
    var eliminated = window.NetaExamMarks.isEliminated(item.eliminated, index);
    var on = item.picked === index;
    var letter = String.fromCharCode(65 + index);
    return h("div", {
      class: "td-choice-row",
      oncontextmenu: function (ev) {
        ev.preventDefault();
        eliminateChoice(item, index);
        saveMockSession(session);
        render();
      }
    },
      h("button", {
        type: "button",
        class: "td-elim" + (eliminated ? " is-out" : ""),
        "aria-pressed": eliminated ? "true" : "false",
        "aria-label": (eliminated ? "Restore choice " : "Cross out choice ") + letter,
        title: eliminated ? "Restore this answer" : "Cross out this answer",
        onclick: function () {
          eliminateChoice(item, index);
          saveMockSession(session);
          render();
        }
      }, "ab"),
      h("div", {
        class: "td-choice" + (eliminated ? " is-out" : ""),
        role: "radio",
        tabindex: "0",
        "aria-checked": on ? "true" : "false",
        onclick: function () { choiceClick(session, item, index); },
        onkeydown: function (ev) {
          if (ev.key !== "Enter" && ev.key !== " ") return;
          ev.preventDefault();
          choiceClick(session, item, index);
        }
      },
        h("span", { class: "td-radio", "aria-hidden": "true" }),
        h("span", { class: "td-letter" }, letter + "."),
        h("span", { class: "td-choice-text", "data-choice": String(index) }, markedChildren(text, marksFor(item, "choice", index)))
      )
    );
  }
  function paintHighlight(item, sel, color) {
    item.marks = window.NetaExamMarks.addMark(item.marks || [], {
      where: sel.where,
      choice: sel.choice || 0,
      start: sel.start,
      end: sel.end,
      kind: "hl",
      color: color || "yellow"
    }, sel.length);
  }
  function applyHighlight(session, item) {
    var sel = currentSel();
    state.pendingSel = null;
    var color = state.highlightColor || "yellow";
    if (!sel) {
      state.highlightMenu = !state.highlightMenu;
      render();
      return;
    }
    state.highlightMenu = false;
    paintHighlight(item, sel, color);
    saveMockSession(session);
    render();
  }
  function chooseColor(session, item, color) {
    var sel = currentSel();
    state.highlightColor = color;
    state.highlightMenu = false;
    state.pendingSel = null;
    if (sel) paintHighlight(item, sel, color);
    saveMockSession(session);
    render();
  }
  function clearHighlight(session, item) {
    var sel = currentSel();
    state.pendingSel = null;
    state.highlightMenu = false;
    if (sel) {
      item.marks = window.NetaExamMarks.removeOverlaps(item.marks || [], {
        where: sel.where,
        choice: sel.choice || 0,
        start: sel.start,
        end: sel.end,
        kind: "hl",
        color: ""
      }, sel.length);
    } else {
      item.marks = (item.marks || []).filter(function (m) { return !m || m.kind !== "hl"; });
    }
    saveMockSession(session);
    render();
  }
  function applyStrike(session, item) {
    var sel = currentSel();
    state.pendingSel = null;
    if (sel) {
      var area = { where: sel.where, choice: sel.choice || 0, start: sel.start, end: sel.end, kind: "strike" };
      if (window.NetaExamMarks.covered(item.marks || [], area, sel.length)) {
        item.marks = window.NetaExamMarks.removeOverlaps(item.marks || [], area, sel.length);
      } else {
        item.marks = window.NetaExamMarks.addMark(item.marks || [], area, sel.length);
      }
      state.strikeMode = false;
    } else {
      state.strikeMode = !state.strikeMode;
    }
    saveMockSession(session);
    render();
  }
  function snapshotSel(ev) {
    keepSelection(ev);
    var sel = readSelection();
    if (sel) state.pendingSel = sel;
  }
  function highlightControl(session, item) {
    var color = state.highlightColor || "yellow";
    var menu = null;
    if (state.highlightMenu) {
      menu = h("div", { class: "td-hlmenu", role: "menu", "aria-label": "Highlight colors" },
        ["yellow", "pink"].map(function (id) {
          var label = id === "yellow" ? "Yellow" : "Pink";
          return h("button", {
            type: "button",
            class: "td-hlpick" + (color === id ? " is-on" : ""),
            role: "menuitemradio",
            "aria-checked": color === id ? "true" : "false",
            onmousedown: snapshotSel,
            onclick: function () { chooseColor(session, item, id); }
          }, h("span", { class: "td-swatch td-swatch-" + id, "aria-hidden": "true" }), label);
        }),
        h("button", {
          type: "button",
          class: "td-hlpick",
          role: "menuitem",
          onmousedown: snapshotSel,
          onclick: function () { clearHighlight(session, item); }
        }, "Remove highlight")
      );
    }
    return h("span", { class: "td-toolsplit" + coachSuffix(session, "highlight") },
      h("button", {
        type: "button",
        class: "td-tool",
        "data-exam-tool": "highlight",
        onmousedown: snapshotSel,
        onclick: function () { applyHighlight(session, item); }
      }, h("span", { class: "td-swatch td-swatch-" + color, "aria-hidden": "true" }), h("span", { class: "td-label" }, "Highlight (", k("J"), ")")),
      h("button", {
        type: "button",
        class: "td-tool td-caretbtn",
        "aria-label": "Highlight colors",
        "aria-expanded": state.highlightMenu ? "true" : "false",
        "aria-haspopup": "menu",
        onmousedown: snapshotSel,
        onclick: function () { state.highlightMenu = !state.highlightMenu; render(); }
      }, h("span", { class: "td-caret", "aria-hidden": "true" })),
      menu
    );
  }
  function strikeControl(session, item) {
    return h("button", {
      type: "button",
      class: "td-tool" + (state.strikeMode ? " is-on" : "") + coachSuffix(session, "strike"),
      "data-exam-tool": "strike",
      "aria-pressed": state.strikeMode ? "true" : "false",
      onmousedown: snapshotSel,
      onclick: function () { applyStrike(session, item); }
    }, ico("pencil"), h("span", { class: "td-label" }, "Strikethrough (", k("W"), ")"));
  }
  function closeScratchPad() {
    state.scratchOpen = false;
    state.scratchFocus = false;
    var pad = document.getElementById("scratch-pad");
    if (pad) pad.remove();
  }
  function placeScratch(pad) {
    if (!pad || !pad.classList.contains("is-moved")) return;
    if (window.innerWidth <= 700) {
      pad.classList.remove("is-moved");
      pad.style.left = "";
      pad.style.top = "";
      pad.style.right = "";
      pad.style.bottom = "";
    }
  }
  function scratchDrag(ev) {
    if (ev.target.closest && ev.target.closest("button")) return;
    if (window.innerWidth <= 700) return;
    var pad = document.getElementById("scratch-pad");
    if (!pad) return;
    var originX = ev.clientX;
    var originY = ev.clientY;
    var rect = pad.getBoundingClientRect();
    function move(e) {
      var x = rect.left + (e.clientX - originX);
      var y = rect.top + (e.clientY - originY);
      x = Math.min(Math.max(8, x), Math.max(8, window.innerWidth - rect.width - 8));
      y = Math.min(Math.max(8, y), Math.max(8, window.innerHeight - rect.height - 8));
      pad.classList.add("is-moved");
      pad.style.left = x + "px";
      pad.style.top = y + "px";
      pad.style.right = "auto";
      pad.style.bottom = "auto";
    }
    function up() {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", up);
    }
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", up);
    ev.preventDefault();
  }
  function toggleScratch() {
    if (state.scratchOpen) closeScratchPad();
    else {
      state.scratchOpen = true;
      state.scratchFocus = true;
    }
    render();
  }
  function syncScratchPad(session) {
    if (!state.scratchOpen || !session) {
      var old = document.getElementById("scratch-pad");
      if (old && !state.scratchOpen) old.remove();
      return;
    }
    var pad = document.getElementById("scratch-pad");
    var created = !pad;
    if (!pad) {
      pad = h("div", { id: "scratch-pad", class: "scratch-pad", role: "dialog", "aria-label": "Scratch Pad" },
        h("div", { class: "scratch-bar", "data-scratch-drag": "true" },
          h("span", {}, "Scratch Pad"),
          h("button", {
            type: "button",
            "aria-label": "Close scratch pad",
            onclick: function () { closeScratchPad(); render(); }
          }, "Close")
        ),
        h("p", { class: "scratch-note" }, "Notes for this whole attempt. Cleared when you end it or start a new one."),
        h("textarea", {
          id: "scratch-pad-text",
          maxlength: "8000",
          "aria-label": "Scratch pad notes",
          oninput: function (ev) {
            var live = state.liveMock;
            if (!live) return;
            live.scratch = String(ev.target.value || "").slice(0, 8000);
            saveMockSession(live);
          }
        })
      );
      document.documentElement.appendChild(pad);
      pad.querySelector("[data-scratch-drag]").addEventListener("pointerdown", scratchDrag);
      if (!state._scratchResize) {
        state._scratchResize = function () { placeScratch(document.getElementById("scratch-pad")); };
        window.addEventListener("resize", state._scratchResize);
      }
    }
    placeScratch(pad);
    var box = pad.querySelector("textarea");
    var text = session.scratch || "";
    if (document.activeElement !== box && box.value !== text) box.value = text;
    if (created && state.scratchFocus) {
      state.scratchFocus = false;
      box.focus();
    }
  }
  function itemTools(session, item, real) {
    var comment = "";
    if (real && item.comment && String(item.comment).trim()) comment = " has-note";
    var tools = [
      highlightControl(session, item),
      strikeControl(session, item),
      h("button", {
        type: "button",
        class: "td-tool" + coachSuffix(session, "calc"),
        "data-exam-tool": "calc",
        "data-calc-open": "true",
        "aria-expanded": window.NetaCalc && window.NetaCalc.isOpen && window.NetaCalc.isOpen() ? "true" : "false",
        "aria-controls": "calc-panel",
        "aria-haspopup": "dialog",
        onclick: openSiteCalculator
      }, ico("calc"), h("span", { class: "td-label" }, k("C"), "alculator")),
      h("button", {
        type: "button",
        class: "td-tool" + coachSuffix(session, "formula"),
        "data-exam-tool": "formula",
        "data-formula-open": "true",
        "aria-expanded": window.NetaFormulas && window.NetaFormulas.isOpen && window.NetaFormulas.isOpen() ? "true" : "false",
        "aria-controls": "formula-panel",
        "aria-haspopup": "dialog",
        onclick: openFormulaSheet
      }, ico("formula"), h("span", { class: "td-label" }, k("F"), "ormulas")),
      h("button", {
        type: "button",
        class: "td-tool" + coachSuffix(session, "pad"),
        "data-exam-tool": "scratch",
        "data-scratch-open": "true",
        "aria-expanded": state.scratchOpen ? "true" : "false",
        "aria-controls": "scratch-pad",
        onclick: toggleScratch
      }, ico("pad"), h("span", { class: "td-label" }, "Scratch Pa", k("d"))),
      real ? h("button", {
        type: "button",
        class: "td-tool" + comment,
        "data-exam-tool": "comment",
        onclick: function () { state.examDialog = "comment"; render(); }
      }, ico("comment"), h("span", { class: "td-label" }, "C", k("o"), "mment")) : null,
      h("button", {
        type: "button",
        class: "td-tool td-mark" + (item.flagged ? " is-marked" : "") + coachSuffix(session, "mark"),
        "data-exam-tool": "mark",
        "aria-pressed": item.flagged ? "true" : "false",
        onclick: function () {
          item.flagged = !item.flagged;
          saveMockSession(session);
          render();
        }
      }, markerIcon(item.flagged), h("span", { class: "td-label" }, k("M"), "ark for Review"))
    ];
    return h("div", { class: "td-tools" }, tools);
  }
  function strikeHint() {
    if (!state.strikeMode) return null;
    return h("p", { class: "td-hint" }, "Cross-out is on. Select an answer to cross it out. Select a crossed-out answer to restore it without choosing it. Select Strikethrough to turn cross-out off.");
  }
  function dismissFive(session) {
    var live = session || state.liveMock;
    if (live) {
      live.fiveShow = false;
      saveMockSession(live);
    }
    var node = document.getElementById("td-five");
    if (node) node.remove();
  }
  function fiveBanner(session) {
    if (!session || !session.fiveShow) return null;
    return h("div", { id: "td-five", class: "td-five", role: "status" },
      h("p", {}, "5 minutes remaining."),
      h("button", { type: "button", onclick: function () { dismissFive(session); } }, "Dismiss")
    );
  }
  function showFiveBanner() {
    if (document.getElementById("td-five")) return;
    var host = document.querySelector(".td");
    var live = state.liveMock;
    if (!host || !live) return;
    var bar = fiveBanner(live);
    if (!bar) return;
    var title = host.querySelector(".td-title");
    if (title && title.nextSibling) host.insertBefore(bar, title.nextSibling);
    else host.insertBefore(bar, host.firstChild);
  }
  function examChrome(session, parts) {
    return h("div", { class: "td" + (parts.review ? " is-review" : "") },
      h("header", { class: "td-title" },
        h("span", { class: "td-title-text" }, "NETA Nerd Practice Exam"),
        parts.status || null
      ),
      fiveBanner(session),
      parts.tools || h("div", { class: "td-tools" }),
      parts.strip || null,
      parts.hint ? strikeHint() : null,
      parts.main,
      h("footer", { class: "td-nav" },
        h("div", { class: "td-nav-left" }, parts.left || []),
        h("div", { class: "td-nav-right" }, parts.right || [])
      )
    );
  }
  function endExamBtn(session) {
    return footBtn("End Exam", "exit", function () { openMockEnd(session); }, false);
  }
  function helpDialog() {
    return examOverlay(h("div", { class: "td-help", role: "dialog", "aria-modal": "true", "aria-label": "Help" },
      h("div", { class: "td-help-bar" },
        h("span", {}, ico("help"), " Help"),
        h("button", { type: "button", "aria-label": "Close", onclick: closeExamDialog }, ico("x"))
      ),
      h("div", { class: "td-help-body" },
        h("h3", {}, "Answering"),
        h("p", {}, "Each item is one multiple-choice question. Select one answer with the pointer, or press A, B, C, or D. You can change it until you end the practice exam."),
        h("p", {}, "A crossed-out answer is not selected by a click or by its letter. Restore it with the ab control, a right-click, or another click, then select it if you want it."),
        h("h3", {}, "Highlight"),
        h("p", {}, "Select text in the question or an answer, then select Highlight or press Alt+J. Open the color menu for yellow, pink, or Remove highlight. With text selected, Remove clears that highlight. With nothing selected, Remove clears every highlight on the item."),
        h("h3", {}, "Strikethrough"),
        h("p", {}, "Select text and press Alt+W, or select Strikethrough, to cross those words out. Do it again to remove the line. With nothing selected, Alt+W turns answer cross-out on and off."),
        h("h3", {}, "Scratch Pad"),
        h("p", {}, "Alt+D opens a typed notepad shared by every item in this attempt. It is saved while the attempt is in progress and cleared when you end the attempt or start a new one."),
        h("h3", {}, "Calculator and formulas"),
        h("p", {}, "Alt+C opens the TI-30XS MultiView in CLASSIC and DEG, and closes it if it is already open. Alt+F opens the given formulas only. Your memorize-only study preference is not changed."),
        h("h3", {}, "Mark, comment, and review"),
        h("p", {}, "Alt+M flags the item for review. Alt+O opens an optional comment, saved with this attempt's practice result. Alt+V opens the Item Review screen. Alt+N is Next and Alt+P is Previous. Alt+H opens this Help. On the review screen, Alt+I opens Instructions."),
        h("h3", {}, "Timer"),
        h("p", {}, "The countdown is hours, minutes, and seconds, such as 02:00:00. Select the time or the counter to hide it. A note appears when 5 minutes remain. Shortcuts stay off while you are typing in the scratch pad or a comment.")
      )
    ));
  }
  function commentDialog(session) {
    var item = session.items && session.items[session.index];
    if (!item) return null;
    var box = h("textarea", {
      maxlength: "2000",
      "data-dialog-focus": "true",
      "aria-label": "Question comment",
      oninput: function (ev) {
        item.comment = String(ev.target.value || "").slice(0, 2000);
        saveMockSession(session);
      }
    }, item.comment || "");
    return examOverlay(h("div", { class: "td-help td-comment", role: "dialog", "aria-modal": "true", "aria-label": "Comment" },
      h("div", { class: "td-help-bar" },
        h("span", {}, "Comment"),
        h("button", { type: "button", "aria-label": "Close", onclick: closeExamDialog }, ico("x"))
      ),
      h("div", { class: "td-help-body" },
        h("p", {}, "Optional note for this question. It stays on your practice result on this device. It is not sent anywhere as an official comment."),
        box,
        h("div", { class: "td-note-actions" },
          h("button", { type: "button", class: "td-teal", onclick: closeExamDialog }, "Done")
        )
      )
    ));
  }

  function renderMockDialog(session) {
    var kind = state.examDialog;
    if (kind === "ready") {
      return examOverlay(h("div", { class: "td-endbox is-ready", role: "dialog", "aria-modal": "true", "aria-label": "Ready to Begin Exam" },
        h("h2", {}, "Ready to Begin Exam"),
        h("p", {}, "If you are ready to begin this practice exam, select Yes. The timer starts when you select Yes. Select No to return to the tutorial."),
        h("div", { class: "td-yesno" },
          h("button", { type: "button", onclick: function () { beginMockExam(session); } }, "Yes"),
          h("button", { type: "button", "data-dialog-focus": "true", onclick: closeExamDialog }, "No")
        )
      ));
    }
    if (kind === "help") return helpDialog();
    if (kind === "comment") return commentDialog(session);
    if (kind === "instructions") {
      return examOverlay(h("div", { class: "td-note", role: "dialog", "aria-modal": "true", "aria-label": "Instructions" },
        h("h2", {}, "Instructions"),
        h("p", {}, "This practice review is a summary of your answers. You can review your questions using the tabs."),
        h("ol", {},
          h("li", {}, "Review all your questions."),
          h("li", {}, "Review questions that are incomplete."),
          h("li", {}, "Review questions that are flagged for review.")
        ),
        h("p", {}, "Select a row’s Review link to open that question. End Review on the footer starts the end of this practice exam."),
        h("p", {}, "This is a Neta Nerd practice screen, not an official exam."),
        h("div", { class: "td-note-actions" },
          h("button", { type: "button", class: "td-teal", "data-dialog-focus": "true", onclick: closeExamDialog }, "Close")
        )
      ));
    }
    var title = "End practice exam";
    var body = [];
    var yes = closeExamDialog;
    if (kind === "leave") {
      body = [h("p", {}, "The timed section has not started. Leave and discard this attempt? Nothing will be scored.")];
      yes = function () { discardMockAttempt(); };
    } else if (kind === "end1") {
      title = "End Section";
      body = [
        h("p", {}, "You have chosen to end this practice exam. If you continue, you will not be able to change your answers."),
        h("p", {}, "Are you sure you want to end this practice exam?")
      ];
      yes = function () { state.examDialog = "end2"; render(); };
    } else if (kind === "end2") {
      title = "End Section Confirmation";
      body = [
        h("div", { class: "td-end-row" },
          ico("warn"),
          h("p", {}, "Please confirm that you want to end this practice exam. If you continue, your answers will be scored on Neta Nerd. This is not an official exam.")
        ),
        h("p", {}, "Are you sure you want to end this practice exam?")
      ];
      yes = function () {
        session.screen = "thanks";
        state.examDialog = null;
        saveMockSession(session);
        render();
      };
    } else if (kind === "endfinal") {
      title = "End Exam";
      body = [
        h("div", { class: "td-end-row" },
          ico("info"),
          h("p", {}, "You have chosen to end this practice exam.")
        ),
        h("p", {}, "Are you sure you want to end this practice exam?")
      ];
      yes = function () { finishMock(loadMockSession() || session, "submitted"); };
    } else {
      body = [h("p", {}, "End this practice exam?")];
      yes = function () { finishMock(loadMockSession() || session, "submitted"); };
    }
    return examOverlay(h("div", {
      class: "td-endbox",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": title
    },
      h("h2", {}, title),
      body,
      h("div", { class: "td-yesno" },
        h("button", { type: "button", onclick: yes }, "Yes"),
        h("button", { type: "button", "data-dialog-focus": "true", onclick: closeExamDialog }, "No")
      )
    ));
  }

  function mockStatus(session, showCount) {
    var clockBtn = h("button", {
      type: "button",
      class: "td-clock",
      onclick: function () {
        session.hideClock = !session.hideClock;
        saveMockSession(session);
        render();
      }
    },
      ico("clock"),
      session.hideClock
        ? "Show time"
        : h("span", {}, "Time Remaining ", h("span", { id: "td-clock-value" }, examClock(session.endsAt - Date.now())))
    );
    var countBtn = null;
    if (showCount) {
      countBtn = h("button", {
        type: "button",
        class: "td-count",
        onclick: function () {
          session.hideCount = !session.hideCount;
          saveMockSession(session);
          render();
        }
      }, ico("list"), session.hideCount ? "Show count" : ((session.index + 1) + " of " + session.items.length));
    }
    return h("div", { class: "td-status" }, clockBtn, countBtn);
  }
  function sampleStatus(session) {
    var mark = coachSuffix(session, "status");
    return h("div", { class: "td-status" },
      h("button", {
        type: "button",
        class: "td-clock" + mark,
        onclick: function () {
          session.hideClock = !session.hideClock;
          saveMockSession(session);
          render();
        }
      }, ico("clock"), session.hideClock ? "Show time" : h("span", {}, "Time Remaining 02:00:00")),
      h("button", {
        type: "button",
        class: "td-count" + mark,
        onclick: function () {
          session.hideCount = !session.hideCount;
          saveMockSession(session);
          render();
        }
      }, ico("list"), session.hideCount ? "Show count" : ("1 of " + session.items.length))
    );
  }

  function openMockEnd(session) {
    if (!session.endsAt) state.examDialog = "leave";
    else if (mockScreen(session) === "thanks") state.examDialog = "endfinal";
    else state.examDialog = "end1";
    render();
  }
  function goMockReview(session) {
    session.screen = "review";
    session.fromReview = false;
    state.examDialog = null;
    state.highlightMenu = false;
    saveMockSession(session);
    render();
  }
  function examNext(session) {
    state.examDialog = null;
    state.highlightMenu = false;
    state.pendingSel = null;
    if (session.index >= session.items.length - 1) {
      goMockReview(session);
      return;
    }
    session.index += 1;
    saveMockSession(session);
    render();
  }
  function examPrev(session) {
    if (session.index <= 0) return;
    state.examDialog = null;
    state.highlightMenu = false;
    state.pendingSel = null;
    session.index -= 1;
    saveMockSession(session);
    render();
  }
  function goRules(session) {
    session.screen = "rules";
    state.examDialog = null;
    saveMockSession(session);
    render();
  }
  function goTutorial(session) {
    if (!session.agreed) return;
    ensureDemo(session);
    session.screen = "tutorial";
    session.tutorialStep = tutorialIndex(session);
    state.examDialog = null;
    saveMockSession(session);
    render();
  }
  function tutorialNext(session) {
    var step = tutorialIndex(session);
    if (step >= TUTORIAL.length - 1) {
      state.examDialog = "ready";
      saveMockSession(session);
      render();
      return;
    }
    session.tutorialStep = step + 1;
    state.examDialog = null;
    state.highlightMenu = false;
    saveMockSession(session);
    render();
  }
  function tutorialPrev(session) {
    var step = tutorialIndex(session);
    if (step <= 0) return;
    session.tutorialStep = step - 1;
    state.examDialog = null;
    state.highlightMenu = false;
    saveMockSession(session);
    render();
  }
  function skipTutorial(session) {
    ensureDemo(session);
    state.examDialog = "ready";
    saveMockSession(session);
    render();
  }

  function renderMockWelcome(session) {
    app.append(examChrome(session, {
      main: h("div", { class: "td-main" },
        h("div", { class: "td-welcome" },
          h("div", { class: "td-wordmark" }, "Practice Exam"),
          h("h1", {}, "Welcome!"),
          h("p", {}, "This is a practice exam in a test-driver layout. It is not an official NETA exam."),
          h("p", {}, "Press ", h("span", { class: "td-ulink" }, "Next"), " to read the practice rules. The clock does not start yet.")
        )
      ),
      left: [endExamBtn(session)],
      right: [footBtn(h("span", { class: "td-label" }, k("N"), "ext"), "next", function () { goRules(session); }, true)]
    }));
  }
  function renderMockRules(session) {
    var box = h("input", {
      type: "checkbox",
      onchange: function (ev) {
        session.agreed = !!ev.target.checked;
        saveMockSession(session);
        render();
      }
    });
    box.checked = !!session.agreed;
    var next = h("button", {
      type: "button",
      class: "td-foot td-split",
      onclick: function () { goTutorial(session); }
    }, ico("next"), h("span", { class: "td-label" }, k("N"), "ext"));
    if (!session.agreed) next.disabled = true;
    app.append(examChrome(session, {
      main: h("div", { class: "td-main" },
        h("div", { class: "td-rules" },
          h("h1", {}, "Practice rules"),
          h("p", {}, "This is a Neta Nerd practice exam. It is not a certification exam, and finishing it does not earn a credential."),
          h("ol", {},
            h("li", {}, "Use this sitting only to practice. The percent at the end is a raw score on these questions. It is not a scaled score and it is not a pass or fail decision."),
            h("li", {}, "The questions are original. Do not pass them off as items from a real exam."),
            h("li", {}, "The timer, highlight, strikethrough, scratch pad, calculator, formula list, and item review are practice tools on this site."),
            h("li", {}, "Highlights, flags, and comments stay with each question for this attempt. The scratch pad is shared by every question and is deleted when you end the attempt or start another one. Comments are kept on the practice result."),
            h("li", {}, "You can change an answer until you end the exam. A blank answer is scored as not correct.")
          ),
          h("p", {}, "Next opens a short tutorial. The clock starts only after that, when you confirm you are ready."),
          h("label", { class: "td-agree" }, box, h("span", {}, "I have read these practice rules and I want to continue."))
        )
      ),
      left: [endExamBtn(session)],
      right: [next]
    }));
  }
  function renderMockTutorial(session) {
    var demo = ensureDemo(session);
    var step = tutorialIndex(session);
    var info = TUTORIAL[step];
    var right = [];
    if (step > 0) right.push(footBtn(h("span", { class: "td-label" }, k("P"), "revious"), "prev", function () { tutorialPrev(session); }, true));
    right.push(footBtn(h("span", { class: "td-label" }, k("N"), "ext"), "next", function () { tutorialNext(session); }, true, coachClass(session, "next")));
    app.append(examChrome(session, {
      status: sampleStatus(session),
      tools: itemTools(session, demo, false),
      strip: h("div", { class: "td-strip" }, "Tutorial"),
      hint: true,
      main: h("div", { class: "td-main" },
        h("div", { class: "td-coach", "data-tutorial-step": info.id },
          h("p", { class: "td-coach-k" }, "Tutorial " + (step + 1) + " of " + TUTORIAL.length),
          h("h2", {}, info.title),
          h("p", {}, info.body)
        ),
        h("div", { class: "td-item" },
          h("p", { class: "td-stem" }, markedChildren(DEMO_STEM, marksFor(demo, "stem"))),
          h("div", { class: "td-choices", role: "radiogroup", "aria-label": "Sample answers" },
            DEMO_CHOICES.map(function (text, i) { return choiceRow(session, demo, text, i); })
          )
        )
      ),
      left: [
        endExamBtn(session),
        footBtn(h("span", { class: "td-label" }, k("S"), "kip Tutorial"), null, skipTutorial.bind(null, session), true)
      ],
      right: right
    }));
  }
  function renderMockThanks(session) {
    app.append(examChrome(session, {
      main: h("div", { class: "td-main" },
        h("div", { class: "td-thanks" },
          h("div", { class: "td-logo-bar" }, "Practice Exam"),
          h("h1", {}, "Thank you!")
        )
      ),
      left: [endExamBtn(session)],
      right: []
    }));
  }

  function renderMockItem(session) {
    var item = session.items[session.index];
    var q = sourceQuestion(item);
    if (!q) { clearMockSession(); location.hash = "#/mock"; return false; }
    var choices = shownChoices(item);
    var left = [
      footBtn(h("span", { class: "td-label" }, k("H"), "elp"), "help", function () { state.examDialog = "help"; render(); }, false)
    ];
    if (session.fromReview) left.push(footBtn("Review Screen", "into", function () { goMockReview(session); }, true));
    var right = [];
    if (session.index > 0) {
      right.push(footBtn(h("span", { class: "td-label" }, k("P"), "revious"), "prev", function () { examPrev(session); }, true));
    }
    if (!session.fromReview) {
      right.push(footBtn(h("span", { class: "td-label" }, "Na", k("v"), "igator"), "gear", function () { goMockReview(session); }, true));
    }
    right.push(footBtn(h("span", { class: "td-label" }, k("N"), "ext"), "next", function () { examNext(session); }, true));
    app.append(examChrome(session, {
      status: mockStatus(session, true),
      tools: itemTools(session, item, true),
      strip: h("div", { class: "td-strip" }, "Multiple Choice Item - Single Select"),
      hint: true,
      main: h("div", { class: "td-main" },
        h("div", { class: "td-item" },
          questionFigure(q, "td-figure"),
          h("p", { class: "td-stem" }, markedChildren(q.question, marksFor(item, "stem"))),
          h("div", { class: "td-choices", role: "radiogroup", "aria-label": "Answer choices" },
            choices.map(function (text, i) { return choiceRow(session, item, text, i); })
          )
        )
      ),
      left: left,
      right: right
    }));
    return true;
  }

  function renderMockReview(session) {
    var filter = session.reviewFilter || "all";
    var incompleteN = session.items.filter(function (item) { return item.picked == null; }).length;
    var flaggedN = session.items.filter(function (item) { return !!item.flagged; }).length;
    var total = session.items.length;
    var rows = session.items.map(function (item, idx) {
      return { item: item, idx: idx };
    }).filter(function (row) {
      if (filter === "incomplete") return row.item.picked == null;
      if (filter === "flagged") return !!row.item.flagged;
      return true;
    });
    var action = filter === "incomplete" ? "Review Incomplete" : filter === "flagged" ? "Review Flagged" : "Review All";
    function tab(id, label, tip) {
      return h("button", {
        type: "button",
        class: "td-tab" + (filter === id ? " is-on" : ""),
        "aria-pressed": filter === id ? "true" : "false",
        onclick: function () {
          session.reviewFilter = id;
          saveMockSession(session);
          render();
        }
      }, label, tip ? h("i", { class: "td-info", title: tip }, "i") : null);
    }
    app.append(examChrome(session, {
      review: true,
      status: mockStatus(session, false),
      tools: h("div", { class: "td-tools" },
        h("button", {
          type: "button",
          class: "td-tool",
          onclick: function () { state.examDialog = "instructions"; render(); }
        }, ico("book"), h("span", { class: "td-label" }, k("I"), "nstructions"))
      ),
      main: h("div", { class: "td-main" },
        h("div", { class: "td-review" },
          h("div", { class: "td-rev-head" },
            h("h1", {}, "Item Review Screen"),
            h("button", { type: "button", class: "td-teal", onclick: function () { session.reviewFilter = filter; saveMockSession(session); render(); } }, action)
          ),
          h("div", { class: "td-tabs" },
            tab("all", "All (" + total + ")", ""),
            tab("incomplete", "Incomplete (" + incompleteN + ")", "Review questions that are incomplete"),
            tab("flagged", "Flagged (" + flaggedN + ")", "Review questions that are flagged for review")
          ),
          h("div", { class: "td-table-wrap" },
            h("table", { class: "td-table" },
              h("thead", {},
                h("tr", {},
                  h("th", {}, "QUESTION"),
                  h("th", {}, "TITLE"),
                  h("th", {}, "STATUS"),
                  h("th", {}, "FLAGGED"),
                  h("th", {})
                )
              ),
              h("tbody", {},
                rows.length ? rows.map(function (row) {
                  var done = row.item.picked != null;
                  return h("tr", {},
                    h("td", {}, String(row.idx + 1)),
                    h("td", {}, "Multiple Choice"),
                    h("td", {}, h("span", { class: "td-pill " + (done ? "ok" : "no") }, done ? "Complete" : "Incomplete")),
                    h("td", {}, h("span", { class: "td-flagcell" },
                      row.item.flagged ? "Yes" : "No",
                      row.item.flagged ? ico("flagblue") : null
                    )),
                    h("td", {}, h("button", {
                      type: "button",
                      class: "td-review-link",
                      onclick: function () {
                        session.index = row.idx;
                        session.screen = "item";
                        session.fromReview = true;
                        state.examDialog = null;
                        saveMockSession(session);
                        render();
                      }
                    }, "Review"))
                  );
                }) : h("tr", {}, h("td", { colspan: "5" }, "No questions in this list."))
              )
            )
          )
        )
      ),
      left: [footBtn("End Review", "exit", function () { openMockEnd(session); }, false)],
      right: []
    }));
  }

  function armMockClock(session) {
    if (!session.endsAt) return;
    var tick = function () {
      var live = state.liveMock && state.liveMock.mode === "mock" ? state.liveMock : loadMockSession();
      if (!live || !live.endsAt) return;
      var left = live.endsAt - Date.now();
      var el = document.getElementById("td-clock-value");
      if (el) el.textContent = examClock(left);
      if (left > 0 && left <= 5 * 60 * 1000 && !live.fiveWarned) {
        live.fiveWarned = true;
        live.fiveShow = true;
        saveMockSession(live);
        showFiveBanner();
      }
      if (left <= 0) {
        if (state._timer) { clearInterval(state._timer); state._timer = null; }
        finishMock(live, "time");
      }
    };
    tick();
    state._timer = setInterval(tick, 250);
  }

  function examAlt(ev) {
    if (!ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.repeat) return "";
    if (!ev.code || ev.code.indexOf("Key") !== 0 || ev.code.length !== 4) return "";
    return ev.code.charAt(3).toLowerCase();
  }
  function runExamShortcut(session, letter) {
    var screen = mockScreen(session);
    var item = screen === "tutorial" ? ensureDemo(session) : (screen === "item" ? session.items[session.index] : null);
    if (letter === "n") {
      if (screen === "welcome") { goRules(session); return true; }
      if (screen === "rules") { goTutorial(session); return true; }
      if (screen === "tutorial") { tutorialNext(session); return true; }
      if (screen === "item") { examNext(session); return true; }
      return false;
    }
    if (letter === "p") {
      if (screen === "tutorial") { tutorialPrev(session); return true; }
      if (screen === "item") { examPrev(session); return true; }
      return false;
    }
    if (letter === "s" && screen === "tutorial") { skipTutorial(session); return true; }
    if (letter === "i" && screen === "review") { state.examDialog = "instructions"; render(); return true; }
    if (screen !== "item" && screen !== "tutorial") return false;
    if (letter === "j") { applyHighlight(session, item); return true; }
    if (letter === "w") { applyStrike(session, item); return true; }
    if (letter === "c") { openSiteCalculator(); return true; }
    if (letter === "f") { openFormulaSheet(); return true; }
    if (letter === "d") { toggleScratch(); return true; }
    if (letter === "m") {
      item.flagged = !item.flagged;
      saveMockSession(session);
      render();
      return true;
    }
    if (letter === "h") { state.examDialog = "help"; render(); return true; }
    if (letter === "v" && screen === "item") { goMockReview(session); return true; }
    if (letter === "o" && screen === "item") { state.examDialog = "comment"; render(); return true; }
    return false;
  }
  function bindExamKeys(session) {
    state._key = function (ev) {
      if (typingTarget(ev.target)) {
        if (ev.key === "Escape") {
          if (state.examDialog) closeExamDialog();
          else if (ev.target.closest && ev.target.closest("#scratch-pad")) {
            closeScratchPad();
            render();
          }
        }
        return;
      }
      if (window.NetaCalc && window.NetaCalc.isOpen && window.NetaCalc.isOpen()) {
        if (examAlt(ev) === "c") {
          ev.preventDefault();
          openSiteCalculator();
        }
        return;
      }
      if (state.examDialog) {
        if (ev.key === "Escape") {
          ev.preventDefault();
          closeExamDialog();
        }
        return;
      }
      if (state.highlightMenu && ev.key === "Escape") {
        state.highlightMenu = false;
        state.pendingSel = null;
        render();
        return;
      }
      var letter = examAlt(ev);
      if (letter && runExamShortcut(session, letter)) {
        ev.preventDefault();
        return;
      }
      if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.repeat) return;
      if (!ev.key || ev.key.length !== 1) return;
      var screen = mockScreen(session);
      if (screen !== "item" && screen !== "tutorial") return;
      var item = screen === "tutorial" ? ensureDemo(session) : session.items[session.index];
      var count = screen === "tutorial" ? DEMO_CHOICES.length : shownChoices(item).length;
      var idx = ev.key.toUpperCase().charCodeAt(0) - 65;
      if (idx < 0 || idx >= count) return;
      if (state.strikeMode) eliminateChoice(item, idx);
      else if (window.NetaExamMarks.isEliminated(item.eliminated, idx)) return;
      else item.picked = idx;
      saveMockSession(session);
      render();
    };
    document.addEventListener("keydown", state._key);
  }

  function renderMockRun() {
    var session = loadMockSession();
    if (!session || session.mode !== "mock") { location.hash = "#/mock"; return; }
    state.liveMock = session;
    if (session.endsAt && session.endsAt <= Date.now()) { finishMock(session, "time"); return; }
    document.title = "NETA Nerd Practice Exam";
    var screen = mockScreen(session);
    var ok = true;
    if (screen === "welcome") renderMockWelcome(session);
    else if (screen === "rules") renderMockRules(session);
    else if (screen === "tutorial") renderMockTutorial(session);
    else if (screen === "review") renderMockReview(session);
    else if (screen === "thanks") renderMockThanks(session);
    else ok = renderMockItem(session);
    if (ok === false) return;
    if (state.examDialog) {
      var dialog = renderMockDialog(session);
      if (dialog) app.append(dialog);
    }
    bindExamKeys(session);
    var focus = app.querySelector("[data-dialog-focus]");
    if (focus) focus.focus();
    syncScratchPad(session);
    armMockClock(session);
  }

  function renderMockResults() {
    document.title = "Practice results · Neta Nerd";
    var result = null;
    try { result = JSON.parse(sessionStorage.getItem(MOCK_RESULT) || "null"); }
    catch (e) {}
    if (!result || result.mode !== "mock") {
      app.append(h("h1", {}, "No mock result"), h("p", {}, "Finish a mock exam to see the review."), h("a", { class: "btn primary", href: "#/mock" }, "Mock exam"));
      return;
    }
    var ranOut = result.reason === "time";
    var weightName = officialLevelName(result.level);
    var entries = (result.rows || []).map(function (row, idx) {
      return { row: row, n: idx + 1 };
    });
    var missed = entries.filter(function (entry) { return !entry.row.correct; });
    var view = state.mockResultView === "all" ? "all" : "missed";
    var shown = view === "all" ? entries : missed;
    function viewBtn(id, label) {
      var on = view === id;
      return h("button", {
        type: "button",
        class: "btn small" + (on ? " primary" : ""),
        "aria-pressed": on ? "true" : "false",
        onclick: function () { state.mockResultView = id; render(); }
      }, label);
    }
    function card(entry) {
      var row = entry.row;
      var q = state.bank.byId[row.id];
      if (!q) return null;
      var yours = row.choice == null ? "No answer" : q.choices[row.choice];
      var link = safeHttps(q.link || "");
      var note = row.comment && String(row.comment).trim();
      return h("li", {},
        h("p", { class: "meta" }, "Question " + entry.n),
        h("span", { class: row.correct ? "tag" : "tag bad" }, row.correct ? "Correct" : "Missed"),
        row.flagged ? h("span", { class: "tag" }, "Flagged for review") : null,
        questionTags(q),
        questionFigure(q, "q-figure q-figure-sm"),
        h("p", {}, q.question),
        note ? h("p", { class: "ref" }, "Your comment: " + note) : null,
        h("p", {}, "Your answer: " + yours),
        h("p", {}, "Correct answer: " + q.choices[q.answer]),
        explanationEl(q),
        h("p", { class: "ref" }, q.reference),
        q.kb ? h("p", {}, h("a", { href: studyHref(q.kb) }, "Study this section")) : null,
        link ? h("p", {}, h("a", { href: link, target: "_blank", rel: "noopener noreferrer" }, "Learn more")) : null
      );
    }
    app.append(
      h("p", { class: "kicker" }, "Mock exam · " + levelLabel(result.level) + " · " + (result.format === "half" ? "Half" : "Full") + " · Standard"),
      h("h1", {}, "Practice results"),
      h("p", { class: "score-num" }, result.correct + " / " + result.total),
      h("p", {}, "Raw percent: " + result.pct + "%"),
      h("p", {}, "Time used: " + usedText(result.seconds) + "."),
      h("p", {}, ranOut ? "Time ran out. Unanswered questions were scored as not correct." : "Time did not run out."),
      h("div", { class: "actions" },
        h("a", { class: "btn primary", href: "#/mock" }, "New mock exam"),
        h("a", { class: "btn", href: "#/" }, "Home"),
        h("a", { class: "btn", href: "#/drills" }, "Drills"),
        reviewTutorButton(result)
      ),
      h("div", { class: "panel", style: "margin-top:14px" },
        h("h2", {}, "Your percent correct by domain"),
        h("p", { class: "meta" }, "Correct answers divided by the questions this practice exam asked. This is not the official domain weight."),
        h("ul", { class: "miss-list" }, DOMAINS.map(function (d) {
          var cell = (result.domains && result.domains[d.id]) || { correct: 0, total: 0 };
          var pct = cell.total ? Math.round(100 * cell.correct / cell.total) : 0;
          return h("li", {},
            h("b", {}, examDomainName(d.id)),
            " — " + cell.correct + " / " + cell.total + " correct — " + (cell.total ? pct + "%" : "—")
          );
        }))
      ),
      h("div", { class: "panel", style: "margin-top:14px" },
        h("h2", {}, "Official " + weightName + " exam domain weights"),
        h("p", {}, "These percentages are the official exam's mix of questions. They are not your percent correct."),
        h("p", { class: "meta" }, officialWeightText(result.level))
      ),
      h("div", { class: "panel estimate", style: "margin-top:14px" },
        h("p", {}, practiceScoreNote(result.level)),
        scoreSourceLine()
      ),
      h("div", { class: "panel", style: "margin-top:14px", "data-review-view": view },
        h("h2", {}, view === "all" ? "Review all questions" : "Review the questions you missed"),
        h("div", { class: "actions" }, viewBtn("missed", "Missed only"), viewBtn("all", "All questions")),
        h("p", {}, view === "all"
          ? "Every question on this practice exam, including ones you got right. Flags and comments from the attempt are shown on the question."
          : (missed.length
            ? "These are the questions you missed on this practice exam. Flags and comments from the attempt are shown on the question."
            : "You answered every question correctly.")),
        missed.length ? h("div", { class: "actions" },
          h("button", {
            class: "btn ghost",
            onclick: function () {
              var qs = missed.map(function (entry) { return state.bank.byId[entry.row.id]; }).filter(Boolean);
              if (qs.length) startDrill("missed", qs);
            }
          }, "Drill these in practice")
        ) : null,
        shown.length ? h("ul", { class: "miss-list" }, shown.map(card)) : null
      )
    );
    mountTutorDrafts(result);
  }
  function renderRun() {
    var session = loadSession();
    if (!session) { location.hash = "#/drills"; return; }
    var item = session.items[session.index];
    var q = sourceQuestion(item);
    if (!q) { clearSession(session); location.hash = "#/drills"; return; }
    var choices = shownChoices(item);
    var revealed = session.mode !== "timed" && item.revealed;
    var total = session.items.length;

    function persist() { saveSession(session); render(); }
    function pick(i) {
      if (revealed) return;
      item.picked = i;
      persist();
    }
    function check() {
      if (item.picked == null) return;
      item.revealed = true;
      if (!item.recorded) {
        var correct = isCorrect(item);
        recordAnswer(q.id, correct, pickedOriginal(item));
        item.recorded = true;
        trackOutcome(q, correct, pickedOriginal(item), session.mode);
        if (!correct) enqueueMissDraft(sessionTutorId(session), missPayload(q, pickedOriginal(item)));
      }
      persist();
    }
    function go(delta) {
      var next = session.index + delta;
      if (next < 0 || next >= total) return;
      session.index = next;
      persist();
    }
    function next() {
      if (session.index >= total - 1) finish(session, "complete");
      else go(1);
    }

    var bar = h("div", { class: "progress" }, h("i", { style: "width:" + Math.round((session.index + (revealed ? 1 : 0)) / total * 100) + "%" }));
    var head = h("div", { class: "q-top" },
      h("div", { class: "row", style: "justify-content:space-between" },
        h("span", { class: "meta" }, (session.mode === "timed" ? "Timed" : session.mode === "missed" ? "Missed review" : session.focus === "formulas" ? "Weak formulas" : "Practice") + " · " + (session.index + 1) + " / " + total),
        h("span", { class: "row" },
          session.endsAt ? h("span", { class: "timer", id: "timer" }, "—") : null,
          calculatorButton("btn small"),
          formulasButton("btn small")
        )
      ),
      bar
    );
    var dots = h("div", { class: "dots" }, session.items.map(function (it, idx) {
      return h("button", {
        type: "button", class: "dot" + (it.picked != null ? " on" : "") + (idx === session.index ? " here" : ""),
        onclick: function () { session.index = idx; persist(); }
      }, String(idx + 1));
    }));

    var choiceEls = choices.map(function (text, i) {
      var cls = "choice";
      var checked = item.picked === i;
      if (revealed) {
        if (item.order[i] === q.answer) cls += " good";
        else if (checked) cls += " bad";
      }
      return h("button", {
        type: "button", class: cls, role: "radio",
        "aria-checked": checked ? "true" : "false",
        onclick: function () { pick(i); }
      }, h("span", { class: "key" }, String.fromCharCode(65 + i)), h("span", {}, text));
    });

    var feedback = null;
    if (revealed) {
      var ok = isCorrect(item);
      var link = safeHttps(q.link || "");
      feedback = h("div", { class: "feedback " + (ok ? "good" : "bad"), role: "status" },
        h("div", { class: "tags" },
          h("span", { class: "tag level" }, levelLabel(q.level)),
          h("span", { class: "tag domain" }, domainLabel(q.domain)),
          h("span", { class: "tag topic" }, topicTitle(q.topic)),
          q.formula ? h("span", { class: "tag topic" }, "Formula: " + formulaLabel(q.formula)) : null
        ),
        h("h3", {}, ok ? "Correct" : "Not quite"),
        explanationEl(q),
        h("p", { class: "ref" }, "Reference: " + q.reference),
        q.kb ? h("p", {}, h("a", { href: studyHref(q.kb) }, "Study this section")) : null,
        link ? h("p", {}, h("a", { href: link, target: "_blank", rel: "noopener noreferrer" }, "Learn more")) : null,
        h("p", {}, h("a", { href: issueLink(q), target: "_blank", rel: "noopener noreferrer" }, "Report a problem"))
      );
    }

    if (session.seenNote) {
      app.append(h("p", { class: "seen-note", role: "status", "data-seen-note": "true" }, session.seenNote));
    }
    app.append(
      head,
      dots,
      h("div", { class: "panel" },
        questionTags(q),
        questionFigure(q, "q-figure"),
        h("h2", { class: "stem" }, q.question),
        h("div", { role: "radiogroup", "aria-label": "Answer choices" }, choiceEls),
        feedback,
        h("div", { class: "actions" },
          session.mode === "timed"
            ? [
              h("button", { class: "btn", onclick: function () { go(-1); } }, "Back"),
              h("button", { class: "btn primary", onclick: function () { next(); } }, session.index === total - 1 ? "Submit quiz" : "Next"),
              h("button", { class: "btn ghost", onclick: function () { finish(session, "submitted"); } }, "Submit now")
            ]
            : [
              !revealed ? h("button", { class: "btn primary", disabled: item.picked == null, onclick: check }, "Check answer") : null,
              revealed ? h("button", { class: "btn primary", onclick: next }, session.index === total - 1 ? "See results" : "Next") : null,
              h("a", { class: "btn", href: issueLink(q), target: "_blank", rel: "noopener noreferrer" }, "Report a problem")
            ]
        )
      )
    );

    if (session.endsAt) {
      var timerEl = document.getElementById("timer");
      var tick = function () {
        var left = Math.max(0, session.endsAt - Date.now());
        var s = Math.ceil(left / 1000);
        var mm = String(Math.floor(s / 60)).padStart(2, "0");
        var ss = String(s % 60).padStart(2, "0");
        if (timerEl) {
          timerEl.textContent = mm + ":" + ss;
          timerEl.className = "timer" + (s < 60 ? " low" : "");
        }
        if (left <= 0) {
          if (state._timer) { clearInterval(state._timer); state._timer = null; }
          finish(loadSession() || session, "time");
        }
      };
      tick();
      state._timer = setInterval(tick, 250);
    }

    function onKey(ev) {
      if (window.NetaCalc && window.NetaCalc.isOpen && window.NetaCalc.isOpen()) return;
      if (ev.target && (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA")) return;
      var n = Number(ev.key);
      if (n >= 1 && n <= choices.length) pick(n - 1);
      if (ev.key === "Enter") {
        if (session.mode === "timed") next();
        else if (!item.revealed) check();
        else next();
      }
    }
    state._key = onKey;
    document.addEventListener("keydown", onKey);
  }

  function renderResults() {
    var result = null;
    try { result = JSON.parse(sessionStorage.getItem("netanerd-result-v1") || "null"); }
    catch (e) {}
    if (!result) {
      app.append(h("h1", {}, "No score yet"), h("p", {}, "Finish a drill to see a summary."), h("a", { class: "btn primary", href: "#/drills" }, "Drills"));
      return;
    }
    var pct = Math.round(100 * result.correct / result.total);
    app.append(
      h("p", { class: "kicker" }, result.mode === "timed" ? "Timed quiz" : "Practice"),
      h("h1", {}, "Score"),
      h("p", { class: "score-num" }, result.correct + " / " + result.total),
      h("p", {}, pct + "% · " + Math.floor(result.seconds / 60) + "m " + (result.seconds % 60) + "s" + (result.reason === "time" ? " · time expired" : "")),
      h("div", { class: "actions" },
        h("a", { class: "btn primary", href: "#/drills" }, "Drills"),
        h("button", { type: "button", class: "btn ghost", onclick: function () {
          var ids = result.rows.filter(function (r) { return !r.correct; }).map(function (r) { return r.id; });
          var qs = ids.map(function (id) { return state.bank.byId[id]; }).filter(Boolean);
          if (qs.length) startDrill("missed", qs);
        } }, "Review missed"),
        reviewTutorButton(result)
      ),
      h("div", { class: "panel", style: "margin-top:14px" },
        h("h2", {}, "Question review"),
        h("ul", { class: "miss-list" }, result.rows.map(function (row) {
          var q = state.bank.byId[row.id];
          if (!q) return null;
          var yours = row.choice == null ? "No answer" : q.choices[row.choice];
          return h("li", {},
            h("span", { class: "tag " + (row.correct ? "ok" : "bad") }, row.correct ? "Correct" : "Missed"),
            h("span", { class: "tag level" }, levelLabel(q.level)),
            h("span", { class: "tag domain" }, domainLabel(q.domain)),
            h("span", { class: "tag topic" }, topicTitle(q.topic)),
            h("span", { class: "meta" }, q.id),
            questionFigure(q, "q-figure q-figure-sm"),
            h("p", {}, q.question),
            h("p", {}, "Your answer: " + yours),
            h("p", {}, "Answer: " + q.choices[q.answer]),
            explanationEl(q),
            h("p", { class: "ref" }, q.reference),
            q.kb ? h("p", {}, h("a", { href: studyHref(q.kb) }, "Study")) : null
          );
        }))
      )
    );
    mountTutorDrafts(result);
  }

  function renderAbout() {
    document.title = "About · Neta Nerd";
    app.append(
      h("p", { class: "kicker" }, "How the exams are run"),
      h("h1", {}, "About these drills"),
      h("p", { class: "lede" }, "Neta Nerd is an independent practice site. It is not a NETA exam and it is not affiliated with NETA. The questions are original. Nothing here is a recalled exam item."),
      h("div", { class: "panel" },
        h("h2", {}, "Exam format"),
        h("p", {}, "NETA’s published description of the administered certification exams: closed book, proctored at Pearson VUE, with an on-screen calculator and a formula sheet. You do not bring your own. The pass mark is a scaled 410 or higher on a 200 to 500 scale. The on-screen sheet is the official NETA Electrical Formulae Sheet updated June 29, 2017. An older PDF from a previous exam-preparation page is an incomplete excerpt."),
        h("ul", {},
          h("li", {}, "Level II and Level III: 100 questions, 2 hours."),
          h("li", {}, "Level IV: 65 questions, 2 hours.")
        ),
        h("p", {}, "Confirm the current rules on NETA’s own pages before test day."),
        h("p", {},
          h("a", { href: "https://www.netaworld.org/certification-exam/technician-certification671", target: "_blank", rel: "noopener noreferrer" }, "NETA technician certification"),
          " · ",
          h("a", { href: "https://www.netaworld.org/certification-exam/exam-preparation686", target: "_blank", rel: "noopener noreferrer" }, "NETA exam preparation")
        ),
        h("p", { class: "meta" }, "Format and the 410 scaled score are from those NETA pages, as checked against the association’s public exam-preparation material. Domain weights in this bank follow the December 2022 detailed content outline as summarized in the study notes.")
      ),
      h("p", { style: "margin-top:14px" }, h("a", { href: "#/study/level-2.md/exam-format" }, "Level II study note"), " · ", h("a", { href: "#/study/level-3.md/exam-format" }, "Level III study note"))
    );
  }

  function renderStudyIndex() {
    app.append(
      h("p", { class: "kicker" }, "Knowledge base"),
      h("h1", {}, "Study"),
      h("p", { class: "lede" }, "Written for the people adding questions. Procedures, checked numbers, and worked math. Standards text is not copied here."),
      h("p", {}, "These notes are split by exam level. The exams build on each other and come back to the same equipment with more depth at the higher levels, so a Level III candidate should also study the Level II sections, and a Level IV candidate should study the Level II and Level III sections as well."),
      h("p", {}, h("a", { href: "#/math" }, "Math Cheat Sheet")),
      h("div", { class: "actions" }, calculatorButton("btn"), formulasButton("btn")),
      h("div", { class: "topics" }, state.docs.map(function (d) {
        return h("a", { class: "topic-card", href: "#/study/" + d.file },
          h("strong", {}, d.title),
          h("span", {}, d.level ? "Level " + d.level : "Reference"));
      }))
    );
  }

  function wrapQrefCards(article) {
    var nodes = Array.prototype.slice.call(article.childNodes);
    var card = null;
    var i, node, cards, c, ps, p, t;
    for (i = 0; i < nodes.length; i++) {
      node = nodes[i];
      if (node.nodeType === 1 && node.tagName === "H2") {
        card = document.createElement("section");
        card.className = "qref-card";
        article.insertBefore(card, node);
        card.appendChild(node);
      } else if (card) {
        card.appendChild(node);
      }
    }
    cards = article.querySelectorAll(".qref-card");
    for (c = 0; c < cards.length; c++) {
      ps = cards[c].querySelectorAll("p");
      for (p = 0; p < ps.length; p++) {
        t = (ps[p].textContent || "").trim();
        if (/^Memory\./.test(t)) ps[p].classList.add("trick");
        if (/^Source\./.test(t)) ps[p].classList.add("src");
      }
    }
  }

  /* Field-vocab page: a small filter over the entries. Each "##" heading starts
     one entry, and the entry's text includes its NETA name, its field name, and
     its definition, so typing "megger" finds insulation resistance. The
     "pairs at a glance" table rows are filtered the same way. */
  function mountVocabFilter(article) {
    var entries = [];
    var tableRows = [];
    var entry = null;
    Array.prototype.slice.call(article.children).forEach(function (node) {
      var tag = node.tagName;
      if (tag === "H1") return;
      if (tag === "H2") {
        entry = { nodes: [node] };
        entries.push(entry);
        return;
      }
      if (tag === "TABLE") {
        Array.prototype.forEach.call(node.tBodies[0] ? node.tBodies[0].rows : [], function (row) {
          tableRows.push(row);
        });
      }
      if (entry) entry.nodes.push(node);
    });
    if (!entries.length) return;

    /* textContent glues table cells together ("testMegger"), so join text
       nodes with spaces before matching. */
    function spacedText(nodes) {
      var parts = [];
      function walk(n) {
        if (n.nodeType === 3) { parts.push(n.nodeValue); return; }
        Array.prototype.forEach.call(n.childNodes, walk);
      }
      nodes.forEach(walk);
      return parts.join(" ");
    }

    entries.forEach(function (e) {
      e.text = spacedText(e.nodes).toLowerCase();
    });
    tableRows.forEach(function (r) { r._fvText = spacedText([r]).toLowerCase(); });

    var input = h("input", {
      type: "search",
      id: "fv-filter",
      placeholder: "e.g. megger, ductor, hipot",
      autocomplete: "off",
      "aria-controls": "fv-results"
    });
    var count = h("span", { class: "fv-count", role: "status", "aria-live": "polite" });
    var bar = h("div", { class: "fv-filter" },
      h("label", { for: "fv-filter" }, "Find a test"),
      input,
      count
    );
    article.insertBefore(bar, article.children[1] || null);
    article.id = "fv-results";

    /* A query word matches at the start of a word, so "meg" finds megger and
       "ductor" does not match "conductor". */
    function matches(text, words) {
      return words.every(function (w) {
        var safe = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return new RegExp("(^|[^a-z0-9])" + safe).test(text);
      });
    }

    function apply() {
      var words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;
      entries.forEach(function (e) {
        var on = matches(e.text, words);
        if (on) shown++;
        e.nodes.forEach(function (n) { n.hidden = !on; });
      });
      tableRows.forEach(function (r) { r.hidden = !matches(r._fvText, words); });
      count.textContent = words.length ? shown + " of " + entries.length + " entries" : entries.length + " entries";
    }
    input.addEventListener("input", apply);
    apply();
  }

  function renderStudyDoc(file, anchor) {
    var doc = state.docs.find(function (d) { return d.file === file; });
    app.append(h("p", {}, h("a", { href: "#/study" }, "All study pages"), doc ? " · " + doc.title : ""));
    app.append(h("div", { class: "actions" }, calculatorButton("btn small"), formulasButton("btn small")));
    app.append(h("p", { class: "meta" }, "These notes are split by exam level. The exams build on each other and come back to the same equipment with more depth at the higher levels, so a Level III candidate should also study the Level II sections, and a Level IV candidate should study the Level II and Level III sections as well."));
    fetch("knowledge/" + file).then(function (r) {
      if (!r.ok) throw new Error("missing");
      return r.text();
    }).then(function (text) {
      var article = h("article", { class: "study panel" });
      article.innerHTML = window.NetaMd.render(text);
      if (file === "formula-sheet.md" && window.NetaDerived) window.NetaDerived.enhance(article);
      if (/^quick-reference-level-/.test(file)) {
        article.className = "study panel qref";
        wrapQrefCards(article);
      }
      app.append(article);
      if (file === "field-vocab.md") {
        article.classList.add("fv-page");
        mountVocabFilter(article);
      }
      if (/^formulas-level-/.test(file) && state.bank) app.append(weakFormulasPanel(5));
      if (anchor) {
        var node = document.getElementById(anchor);
        if (node) node.scrollIntoView();
      }
    }).catch(function () {
      app.append(h("p", {}, "That study page is not in the knowledge folder."));
    });
  }

  function renderMath() {
    document.title = "Math Cheat Sheet · Neta Nerd";
    window.scrollTo(0, 0);
    if (window.NetaMath && typeof window.NetaMath.mount === "function") {
      window.NetaMath.mount(app, h);
      return;
    }
    app.append(
      h("h1", {}, "Math cheat sheet"),
      h("p", {}, "The cheat sheet script did not load.")
    );
  }

  function markNav(path) {
    var key = "";
    var study = path === "/study" || path.indexOf("/study/") === 0;
    if (path === "/" || path === "") key = "home";
    else if (path === "/drills" || path.indexOf("/drills/") === 0) key = "drills";
    else if (study) key = "study";
    else if (path === "/manuals") key = "manuals";
    else if (path === "/tools") key = "tools";
    else if (path === "/tutor") key = "tutor";
    else if (path === "/progress") key = "progress";
    var links = document.querySelectorAll(".site-nav a");
    for (var i = 0; i < links.length; i++) {
      var on = links[i].getAttribute("data-nav") === key;
      links[i].classList.toggle("is-on", on);
      if (on) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
    document.body.classList.toggle("is-study", study);
    var nav = document.querySelector(".nav-bar");
    var shift = study && nav ? nav.offsetHeight : 0;
    document.documentElement.style.setProperty("--study-shift", shift + "px");
    var header = document.querySelector(".site-header");
    if (header) document.documentElement.style.setProperty("--header-stack", header.offsetHeight + "px");
  }

  function holdPrivate(path) {
    if (path !== "/tutor" && path !== "/progress") return false;
    var auth = window.NetaAuth;
    if (auth && typeof auth.ready === "function" && !auth.ready()) return true;
    if (!authUser()) {
      location.hash = "#/";
      return true;
    }
    return false;
  }

  function render() {
    if (state._timer) { clearInterval(state._timer); state._timer = null; }
    if (state._key) { document.removeEventListener("keydown", state._key); state._key = null; }
    stopTutorPoll();
    stopDraftWatch();
    var path = parseHash();
    if (holdPrivate(path)) {
      document.body.classList.remove("is-tutor");
      return;
    }
    document.body.classList.toggle("is-tutor", path === "/tutor");
    if (path !== "/progress") state.progressConfirm = false;
    document.body.classList.toggle("exam-driver", path === "/mock/run" && !state.error);
    state.liveMock = null;
    if (path !== "/mock/run") {
      state.examDialog = null;
      state.highlightMenu = false;
      state.strikeMode = false;
      state.pendingSel = null;
      closeScratchPad();
    }
    if (window.NetaFormulas && typeof window.NetaFormulas.setExamMode === "function") {
      window.NetaFormulas.setExamMode(path === "/mock/run" && !state.error);
    }
    markNav(path);
    app.innerHTML = "";
    if (state.error) {
      app.append(h("h1", {}, "Question bank did not load"), h("p", {}, state.error),
        h("p", {}, "Serve this folder over HTTP. Opening the file directly blocks fetch. From the repo root: python3 -m http.server 8080"));
      return;
    }
    if (!state.bank) {
      app.append(h("p", {}, "Loading the question bank…"));
      return;
    }
    if (path === "/" || path === "" || path === "/drills") {
      if (claimExpired("timed") || claimExpired("mock")) return;
    } else if (path === "/run" && storageGet(ACTIVE_KEY) === "timed") {
      if (claimExpired("timed")) return;
    } else if (path === "/mock" || path === "/mock/run") {
      if (claimExpired("mock")) return;
    }
    var study = /^\/study\/(.+\.md)(?:\/([a-z0-9-]+))?$/.exec(path);
    document.title = "Neta Nerd";
    if (path === "/" || path === "") renderFieldDesk();
    else if (path === "/drills") renderDrills();
    else if (path === "/tools") renderTools();
    else if (path === "/manuals") renderManuals();
    else if (path === "/tutor") renderTutor();
    else if (path === "/progress") renderProgress();
    else if (path === "/run") renderRun();
    else if (path === "/results") renderResults();
    else if (path === "/mock") renderMockSetup();
    else if (path === "/mock/run") renderMockRun();
    else if (path === "/mock/results") renderMockResults();
    else if (path === "/about") renderAbout();
    else if (path === "/math") renderMath();
    else if (path === "/study") renderStudyIndex();
    else if (study) renderStudyDoc(study[1], study[2]);
    else renderFieldDesk();
    armBannerClocks();
  }

  if (window.NetaAuth && typeof window.NetaAuth.onChange === "function") {
    window.NetaAuth.onChange(function () { render(); });
  }
  if (window.NetaAuth && typeof window.NetaAuth.onProgress === "function") {
    window.NetaAuth.onProgress(function () {
      if (parseHash() === "/progress") render();
    });
  }
  if (window.NetaSeen && typeof window.NetaSeen.setOnApplied === "function") {
    window.NetaSeen.setOnApplied(function () {
      var path = parseHash();
      if (path === "/drills" || path === "/progress") render();
    });
  }

  window.addEventListener("hashchange", render);
  window.addEventListener("resize", function () { markNav(parseHash()); });
  document.body.classList.toggle("exam-driver", parseHash() === "/mock/run");
  markNav(parseHash());

  Promise.all([
    loadJSON("questions/index.json"),
    loadJSON("knowledge/index.json")
  ]).then(function (pair) {
    var index = pair[0];
    state.docs = pair[1].docs || [];
    return Promise.all(index.topics.map(function (t) {
      return loadJSON("questions/" + t.file).then(function (rows) {
        return rows.map(function (q) { q.topic = q.topic || t.id; return q; });
      });
    })).then(function (groups) {
      var questions = groups.flat();
      var byId = {};
      questions.forEach(function (q) { byId[q.id] = q; });
      state.bank = { topics: index.topics, questions: questions, byId: byId, issuesUrl: index.issuesUrl };
      if (!state.filters.topics.length) state.filters.topics = index.topics.map(function (t) { return t.id; });
      migrateSessions();
      render();
    });
  }).catch(function (err) {
    state.error = err.message || String(err);
    render();
  });
})();

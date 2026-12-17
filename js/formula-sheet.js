/* On-screen formula sheet panel. Own layout and wording; rows come from knowledge/formula-sheet.md.
   Each row is tagged GIVEN (printed on the NETA formulae sheet) or NOT GIVEN (memorize).
   Same pattern as the calculator: a floating panel (bottom sheet on phones), Close button, Esc closes. */
var NetaFormulas = (function () {
  "use strict";

  var SOURCE = "knowledge/formula-sheet.md";
  var STORE_KEY = "netanerd-formulas-memorize-v1";
  var NARROW = 600;

  var panel = null;
  var body = null;
  var opener = null;
  var rows = null;
  var loadState = "idle";
  var onKeyDown = null;
  var onResize = null;
  var obs = null;
  var showMemorize = readPref();
  var examLock = false;
  var tools = null;

  /* Rows the panel lists. Exam lock shows given formulas only and does not read or write the study preference. */
  function listedRows(sections, memorize, locked) {
    var show = !locked && !!memorize;
    var out = [];
    (sections || []).forEach(function (section) {
      (section.rows || []).forEach(function (row) {
        if (show || row.given) out.push(row);
      });
    });
    return out;
  }

  function readPref() {
    try { return window.localStorage.getItem(STORE_KEY) === "1"; } catch (e) { return false; }
  }

  function savePref(on) {
    try { window.localStorage.setItem(STORE_KEY, on ? "1" : "0"); } catch (e) { /* private mode */ }
  }

  function el(tag, attrs) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === false || v == null) return;
      node.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var kid = arguments[i];
      if (kid == null || kid === false) continue;
      node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return node;
  }

  function inline(text) {
    if (window.NetaMd && typeof window.NetaMd.inline === "function") return window.NetaMd.inline(text);
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }

  /* Parse "## Section {#id}" headings, "- G | name | formula | note" rows, and the indented
     "  - ↳ | name | formula | steps | note" derived forms that follow a row (see js/formula-derived.js). */
  function parse(src) {
    var sections = [];
    var current = null;
    String(src).replace(/\r\n/g, "\n").split("\n").forEach(function (line) {
      var h = /^##\s+(.+?)(?:\s*\{#[a-z0-9-]+\})?\s*$/.exec(line);
      if (h) {
        current = { title: h[1], rows: [] };
        sections.push(current);
        return;
      }
      var sub = window.NetaDerived && window.NetaDerived.parseSub(line);
      if (sub) {
        /* An indented "  - ↳ | name | formula | steps | note" line is a derived form of the row above it. */
        var base = current && current.rows[current.rows.length - 1];
        if (base) base.derived.push(sub);
        return;
      }
      var r = /^-\s+([GM])\s+\|\s+(.*)$/.exec(line);
      if (!r || !current) return;
      var parts = r[2].split(" | ");
      if (parts.length < 2) return;
      current.rows.push({
        given: r[1] === "G",
        name: parts[0],
        formula: parts[1],
        note: parts.slice(2).join(" | "),
        derived: []
      });
    });
    return sections.filter(function (s) { return s.rows.length; });
  }

  function load(done) {
    if (rows) { done(); return; }
    if (loadState === "loading") return;
    loadState = "loading";
    fetch(SOURCE).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      return r.text();
    }).then(function (text) {
      rows = parse(text);
      loadState = "ready";
      done();
    }).catch(function () {
      loadState = "error";
      done();
    });
  }

  function countRows(sections, given) {
    var n = 0;
    sections.forEach(function (s) {
      s.rows.forEach(function (r) { if (r.given === given) n += 1; });
    });
    return n;
  }

  function countDerived(sections) {
    var n = 0;
    sections.forEach(function (s) {
      s.rows.forEach(function (r) { n += r.derived.length; });
    });
    return n;
  }

  function renderRow(row, withDerived) {
    var item = el("li", { class: "fs-row " + (row.given ? "is-given" : "is-memorize") });
    var head = el("div", { class: "fs-row-head" },
      el("span", { class: "fs-name" }, row.name),
      row.given
        ? el("span", { class: "fs-badge fs-badge-given" }, "Given")
        : el("span", { class: "fs-badge fs-badge-memorize" }, "NOT GIVEN \u2014 MEMORIZE")
    );
    var formula = el("div", { class: "fs-formula" });
    formula.innerHTML = inline(row.formula);
    item.append(head, formula);
    if (row.note) {
      var note = el("p", { class: "fs-note" });
      note.innerHTML = inline(row.note);
      item.append(note);
    }
    if (withDerived && row.derived.length && window.NetaDerived) {
      item.append(window.NetaDerived.group(row.derived.map(function (d) {
        return { name: inline(d.name), formula: inline(d.formula), steps: d.steps.map(inline), note: d.note ? inline(d.note) : "" };
      })));
    }
    return item;
  }

  function paint() {
    if (!panel || !body) return;
    body.textContent = "";
    if (loadState === "error") {
      body.append(el("p", { class: "fs-msg" }, "The formula sheet did not load. Close this panel and open it again."));
      return;
    }
    if (!rows) {
      body.append(el("p", { class: "fs-msg" }, "Loading the formula sheet\u2026"));
      return;
    }
    var givenN = countRows(rows, true);
    var memN = countRows(rows, false);
    var derN = countDerived(rows);
    var show = !examLock && showMemorize;
    body.append(el("p", { class: "fs-count" }, examLock
      ? givenN + " given \u00b7 exam formulas only"
      : givenN + " given" + (show ? " \u00b7 " + memN + " to memorize \u00b7 " + derN + " derived" : " \u00b7 " + memN + " more hidden")));
    rows.forEach(function (section) {
      var list = section.rows.filter(function (r) { return show || r.given; });
      if (!list.length) return;
      var wrap = el("section", { class: "fs-section" }, el("h3", {}, section.title));
      var ul = el("ul", { class: "fs-list" });
      list.forEach(function (r) { ul.append(renderRow(r, show)); });
      wrap.append(ul);
      body.append(wrap);
    });
    body.append(el("p", { class: "fs-foot" },
      "Our own study sheet, not NETA\u2019s. \u201cGiven\u201d marks relationships printed on the NETA Official Electrical Formulae Sheet (June 29, 2017). Check your own copy, and never trust a formula over a standard."));
    /* The panel sits outside <body>, so the page-wide math observer does not see it. */
    if (window.NetaMath && typeof window.NetaMath.render === "function") window.NetaMath.render(body);
    layout();
  }

  function layout() {
    if (!panel) return;
    var narrow = window.innerWidth <= NARROW;
    document.body.classList.toggle("formula-sheet-narrow", narrow);
    if (narrow) {
      panel.style.left = "";
      panel.style.top = "";
      panel.style.right = "";
      panel.classList.remove("is-moved");
    }
    var height = Math.ceil(panel.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--formula-pad", height + "px");
  }

  function syncButtons() {
    var open = !!panel;
    document.querySelectorAll("[data-formula-open]").forEach(function (btn) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function inPanel(target) {
    return !!(panel && target && panel.contains(target));
  }

  function onKey(ev) {
    if (!panel) return;
    var target = ev.target;
    var calcPanel = document.getElementById("calc-panel");
    if (calcPanel && target && calcPanel.contains(target)) return;
    if (!inPanel(target)) {
      /* Focus is on the page. Esc closes this sheet only when the calculator is not also open. */
      if (ev.key === "Escape" && !calcPanel && !(target && /^(INPUT|TEXTAREA)$/.test(target.tagName))) {
        ev.preventDefault();
        close(true);
      }
      return;
    }
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === "Escape") {
      ev.preventDefault();
      ev.stopPropagation();
      close(true);
      return;
    }
    /* Keep quiz and exam shortcuts (A to E, 1 to 5, Enter) from firing while you read or use the toggle. */
    ev.stopPropagation();
  }

  function buildTools() {
    var node = el("div", { class: "formula-tools" });
    if (examLock) {
      node.append(el("p", { class: "formula-legend" },
        "Exam formulas only. Memorize-only rows stay hidden, and your saved study preference is not changed."));
      return node;
    }
    var toggleId = "formula-memorize";
    var box = el("input", { type: "checkbox", id: toggleId });
    box.checked = showMemorize;
    box.addEventListener("change", function () {
      if (examLock) return;
      showMemorize = box.checked;
      savePref(showMemorize);
      paint();
    });
    node.append(
      el("label", { class: "formula-toggle", for: toggleId }, box,
        el("span", {}, "Show memorize-only formulas")),
      el("p", { class: "formula-legend" },
        el("span", { class: "fs-badge fs-badge-given" }, "Given"),
        " is on the NETA exam sheet. ",
        el("span", { class: "fs-badge fs-badge-memorize" }, "NOT GIVEN \u2014 MEMORIZE"),
        " is not.")
    );
    return node;
  }

  function setExamMode(on) {
    var next = !!on;
    if (next === examLock) return;
    examLock = next;
    if (typeof document === "undefined" || !panel || !tools) return;
    var fresh = buildTools();
    tools.replaceWith(fresh);
    tools = fresh;
    panel.classList.toggle("is-exam", examLock);
    paint();
  }

  function build() {
    panel = el("div", {
      id: "formula-panel",
      class: "formula-panel" + (examLock ? " is-exam" : ""),
      role: "dialog",
      "aria-modal": "false",
      "aria-labelledby": "formula-title",
      tabindex: "-1"
    });
    var bar = el("div", { class: "formula-title", "data-formula-drag": "true" },
      el("span", { id: "formula-title" }, "Formula sheet"),
      el("button", { type: "button", "data-formula-close": "true", "aria-label": "Close formula sheet" }, "Close")
    );
    tools = buildTools();
    body = el("div", { class: "formula-body" });
    panel.append(bar, tools, body);
    panel.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button");
      if (btn && panel.contains(btn) && btn.getAttribute("data-formula-close")) close(true);
    });
    bar.addEventListener("pointerdown", function (ev) {
      if (ev.target.closest("button") || window.innerWidth <= NARROW) return;
      var originX = ev.clientX;
      var originY = ev.clientY;
      var rect = panel.getBoundingClientRect();
      function move(e) {
        var x = rect.left + (e.clientX - originX);
        var y = rect.top + (e.clientY - originY);
        x = Math.min(Math.max(0, x), Math.max(0, window.innerWidth - rect.width));
        y = Math.min(Math.max(0, y), Math.max(0, window.innerHeight - rect.height));
        panel.classList.add("is-moved");
        panel.style.left = x + "px";
        panel.style.top = y + "px";
        panel.style.right = "auto";
      }
      function up() {
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
      }
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
      ev.preventDefault();
    });
    document.documentElement.appendChild(panel);
  }

  function open() {
    if (typeof document === "undefined") return;
    if (panel) { panel.focus(); return; }
    /* On a phone both sheets would stack on the same strip, so the calculator steps aside. */
    if (window.innerWidth <= NARROW && window.NetaCalc && window.NetaCalc.isOpen && window.NetaCalc.isOpen()) window.NetaCalc.close();
    opener = document.activeElement && document.activeElement.closest ? document.activeElement.closest("button") : null;
    build();
    document.body.classList.add("formula-open");
    onKeyDown = onKey;
    document.addEventListener("keydown", onKeyDown, true);
    onResize = layout;
    window.addEventListener("resize", onResize);
    var app = document.getElementById("app");
    if (app && typeof MutationObserver === "function") {
      obs = new MutationObserver(syncButtons);
      obs.observe(app, { childList: true, subtree: true });
    }
    paint();
    load(paint);
    layout();
    syncButtons();
    panel.focus();
  }

  function close(restoreFocus) {
    if (!panel) return;
    if (onKeyDown) document.removeEventListener("keydown", onKeyDown, true);
    if (onResize) window.removeEventListener("resize", onResize);
    if (obs) { obs.disconnect(); obs = null; }
    panel.remove();
    panel = null;
    body = null;
    tools = null;
    onKeyDown = null;
    onResize = null;
    document.body.classList.remove("formula-open");
    document.body.classList.remove("formula-sheet-narrow");
    document.documentElement.style.removeProperty("--formula-pad");
    syncButtons();
    if (restoreFocus && opener && opener.isConnected) {
      try { opener.focus(); } catch (e) { /* ignore */ }
    }
    opener = null;
  }

  function toggle() {
    if (panel) close(true);
    else open();
  }

  function isOpen() { return !!panel; }

  return {
    open: open,
    close: close,
    toggle: toggle,
    isOpen: isOpen,
    parse: parse,
    listedRows: listedRows,
    setExamMode: setExamMode,
    examMode: function () { return examLock; }
  };
})();

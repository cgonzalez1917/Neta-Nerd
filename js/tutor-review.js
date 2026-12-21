/* Tutor review markup and draft reuse. Markdown goes through tutor-md.js. */
(function (root) {
  "use strict";

  var TABS = [
    { id: "where", label: "Where" },
    { id: "why", label: "Why" },
    { id: "wrongFrom", label: "Where your answer came from" },
    { id: "memoryHook", label: "Memory hook" },
    { id: "eli5", label: "ELI5" }
  ];
  var panelSerial = 0;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function acceptPrefire(user) {
    return user === "angelo" || user === "cristian";
  }

  function kept(draft) {
    return draft && (draft.status === "pending" || draft.status === "done" || draft.status === "queued");
  }

  function planReview(misses, drafts) {
    var byId = {};
    (drafts || []).forEach(function (row) {
      if (row && row.qid) byId[row.qid] = row;
    });
    var show = [];
    var ask = [];
    (misses || []).forEach(function (miss) {
      if (!miss || !miss.qid) return;
      var draft = byId[miss.qid];
      if (kept(draft)) show.push({ miss: miss, draft: draft });
      else ask.push(miss);
    });
    return { show: show, ask: ask };
  }

  function md(renderMd, text) {
    var html = "";
    try {
      if (typeof renderMd === "function") html = renderMd(text || "") || "";
    } catch (e) { html = ""; }
    return html;
  }

  function citeText(cite) {
    if (!cite || typeof cite !== "object") return "";
    var parts = [];
    if (cite.book) parts.push(String(cite.book));
    if (cite.edition) parts.push(String(cite.edition));
    if (cite.section) parts.push(String(cite.section));
    if (cite.page !== "" && cite.page != null) parts.push("p. " + cite.page);
    return parts.join(" · ");
  }

  function safeReviewSrc(src) {
    if (typeof src !== "string" || !src || src.indexOf("..") >= 0) return "";
    if (!/^[\w./-]+$/.test(src) || src.charAt(0) === "/" || src.charAt(0) === ".") return "";
    return src;
  }

  function reviewFigureHtml(image) {
    if (!image || typeof image !== "object") return "";
    var src = safeReviewSrc(image.src);
    if (!src) return "";
    var diagram = /\.svg$/i.test(src);
    var html = '<figure class="tutor-q-figure' + (diagram ? " q-figure-diagram" : "") + '"><img src="' + esc(src) + '" alt="' + esc(image.alt || "") + '" loading="lazy" decoding="async"';
    if (Number.isInteger(image.width) && image.width > 0 && image.width < 10000) html += ' width="' + image.width + '"';
    if (Number.isInteger(image.height) && image.height > 0 && image.height < 10000) html += ' height="' + image.height + '"';
    html += ">";
    if (image.credit) html += "<figcaption>" + esc(image.credit) + "</figcaption>";
    html += "</figure>";
    return html;
  }

  function originalQuestionHtml(item, lookup) {
    if (!item || !item.qid || typeof lookup !== "function") return "";
    var q = null;
    try { q = lookup(item.qid); }
    catch (e) { return ""; }
    if (!q || typeof q !== "object") return "";
    var stem = typeof q.stem === "string" ? q.stem : "";
    var choices = Array.isArray(q.choices) ? q.choices : [];
    var figure = reviewFigureHtml(q.image);
    if (!stem && !choices.length && !figure) return "";
    var answer = Number.isInteger(q.answer) && q.answer >= 0 && q.answer < choices.length ? q.answer : null;
    var picked = Number.isInteger(q.picked) && q.picked >= 0 && q.picked < choices.length ? q.picked : null;
    var html = '<div class="tutor-q">';
    html += figure;
    if (stem) html += '<p class="tutor-q-stem">' + esc(stem) + "</p>";
    if (choices.length) {
      html += '<ol class="tutor-q-choices">';
      choices.forEach(function (choice, i) {
        var cls = "tutor-q-choice";
        var marks = "";
        if (picked != null && i === picked && picked !== answer) {
          cls += " is-yours";
          marks += '<span class="tutor-q-mark is-wrong">✗ YOUR ANSWER</span>';
        }
        if (answer != null && i === answer) {
          cls += " is-correct";
          marks += '<span class="tutor-q-mark is-right">✓ CORRECT</span>';
        }
        html += '<li class="' + cls + '">' + marks + '<span class="tutor-q-text">' + esc(choice) + "</span></li>";
      });
      html += "</ol>";
    }
    html += "</div>";
    return html;
  }

  function missKey(item, index) {
    if (item && item.qid) return String(item.qid);
    var title = item && item.title ? String(item.title) : "";
    return "i:" + index + ":" + title;
  }

  /* Existing rows stay. Remove qids that left, then insert the new ones
     where they belong without moving the rows that are already on screen. */
  function planBreakdownPatch(existingKeys, items) {
    var next = [];
    (items || []).forEach(function (item, index) { next.push(missKey(item, index)); });
    var want = {};
    next.forEach(function (key) { want[key] = true; });
    var remove = [];
    var seen = {};
    (existingKeys || []).forEach(function (key) {
      if (seen[key]) return;
      seen[key] = true;
      if (!want[key]) remove.push(key);
    });
    var have = {};
    (existingKeys || []).forEach(function (key) {
      if (want[key]) have[key] = true;
    });
    var add = [];
    next.forEach(function (key, index) {
      if (have[key]) return;
      var beforeKey = "";
      for (var j = index + 1; j < next.length; j++) {
        if (have[next[j]]) { beforeKey = next[j]; break; }
      }
      add.push({ key: key, index: index, beforeKey: beforeKey });
      have[key] = true;
    });
    return { remove: remove, add: add };
  }

  function summaryInnerHtml(row, renderMd) {
    var who = esc(row && row.who ? row.who : "Field tech");
    var html = '<p class="kicker">' + who + "</p>";
    if (row && row.summary) html += '<div class="tutor-md">' + md(renderMd, row.summary) + "</div>";
    var cites = Array.isArray(row && row.citations) ? row.citations.map(citeText).filter(Boolean) : [];
    if (cites.length) {
      html += '<ul class="tutor-cites">';
      cites.forEach(function (text) {
        html += '<li class="tutor-cite">' + esc(text) + "</li>";
      });
      html += "</ul>";
    }
    return html;
  }

  function renderMissHtml(item, renderMd, lookup, index) {
    var key = missKey(item, index);
    var title = item && item.title ? item.title : "Missed question";
    var panelId = "tutor-miss-" + (panelSerial++);
    var html = '<div class="tutor-miss" data-qid="' + esc(key) + '">';
    html += '<button type="button" class="tutor-miss-toggle" aria-expanded="false" aria-controls="' + panelId + '">' + esc(title) + "</button>";
    html += '<div id="' + panelId + '" class="tutor-miss-panel" hidden>';
    html += originalQuestionHtml(item, lookup);
    html += '<div role="tablist" class="tutor-tabs" aria-label="' + esc(title) + '">';
    TABS.forEach(function (tab, tabIndex) {
      var tabId = panelId + "-" + tab.id;
      var selected = tabIndex === 0;
      html += '<button type="button" role="tab" id="' + tabId + '-tab" class="tutor-tab" aria-selected="' + (selected ? "true" : "false") + '" aria-controls="' + tabId + '" tabindex="' + (selected ? "0" : "-1") + '">' + esc(tab.label) + "</button>";
    });
    html += "</div>";
    TABS.forEach(function (tab, tabIndex) {
      var tabId = panelId + "-" + tab.id;
      var text = item && item[tab.id] ? item[tab.id] : "";
      html += '<div role="tabpanel" id="' + tabId + '" class="tutor-md tutor-tabpanel" aria-labelledby="' + tabId + '-tab"' + (tabIndex === 0 ? "" : " hidden") + ">" + md(renderMd, text) + "</div>";
    });
    html += "</div></div>";
    return html;
  }

  function tailHtml(row, renderMd) {
    var html = "";
    if (row && row.studyNext) {
      html += '<section class="tutor-next"><h3>Study next</h3><div class="tutor-md">' + md(renderMd, row.studyNext) + "</div></section>";
    }
    if (row && row.quickDrill) {
      html += '<section class="tutor-drill"><h3>Quick drill</h3><div class="tutor-md">' + md(renderMd, row.quickDrill) + "</div></section>";
    }
    var drafting = Array.isArray(row && row.drafting) ? row.drafting : [];
    drafting.forEach(function (qid) {
      if (qid) html += '<p class="tutor-drafting">' + esc(qid) + " — drafting…</p>";
    });
    return html;
  }

  function renderAnswerHtml(message, renderMd, lookup) {
    var row = message || {};
    var items = Array.isArray(row.breakdown) ? row.breakdown : [];
    if (!items.length) return md(renderMd, row.content || "");
    var html = '<div class="tutor-review">';
    html += '<section class="tutor-summary">' + summaryInnerHtml(row, renderMd) + "</section>";
    html += '<div class="tutor-breakdown">';
    items.forEach(function (item, index) {
      html += renderMissHtml(item, renderMd, lookup, index);
    });
    html += "</div>";
    html += tailHtml(row, renderMd);
    html += "</div>";
    return html;
  }

  root.NetaTutorReview = {
    tabs: TABS,
    acceptPrefire: acceptPrefire,
    planReview: planReview,
    planBreakdownPatch: planBreakdownPatch,
    summaryInnerHtml: summaryInnerHtml,
    renderMissHtml: renderMissHtml,
    tailHtml: tailHtml,
    renderAnswerHtml: renderAnswerHtml
  };
})(typeof window !== "undefined" ? window : globalThis);

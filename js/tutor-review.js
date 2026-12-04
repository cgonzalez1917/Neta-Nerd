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

  function renderAnswerHtml(message, renderMd) {
    var row = message || {};
    var items = Array.isArray(row.breakdown) ? row.breakdown : [];
    if (!items.length) return md(renderMd, row.content || "");
    var who = esc(row.who || "Field tech");
    var html = '<div class="tutor-review">';
    html += '<section class="tutor-summary">';
    html += '<p class="kicker">' + who + "</p>";
    if (row.summary) html += '<div class="tutor-md">' + md(renderMd, row.summary) + "</div>";
    var cites = Array.isArray(row.citations) ? row.citations.map(citeText).filter(Boolean) : [];
    if (cites.length) {
      html += '<ul class="tutor-cites">';
      cites.forEach(function (text) {
        html += '<li class="tutor-cite">' + esc(text) + "</li>";
      });
      html += "</ul>";
    }
    html += "</section>";
    html += '<div class="tutor-breakdown">';
    items.forEach(function (item, index) {
      var title = item && item.title ? item.title : "Missed question";
      var panelId = "tutor-miss-" + index;
      html += '<div class="tutor-miss">';
      html += '<button type="button" class="tutor-miss-toggle" aria-expanded="false" aria-controls="' + panelId + '">' + esc(title) + "</button>";
      html += '<div id="' + panelId + '" class="tutor-miss-panel" hidden>';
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
    });
    html += "</div>";
    if (row.studyNext) {
      html += '<section class="tutor-next"><h3>Study next</h3><div class="tutor-md">' + md(renderMd, row.studyNext) + "</div></section>";
    }
    if (row.quickDrill) {
      html += '<section class="tutor-drill"><h3>Quick drill</h3><div class="tutor-md">' + md(renderMd, row.quickDrill) + "</div></section>";
    }
    var drafting = Array.isArray(row.drafting) ? row.drafting : [];
    drafting.forEach(function (qid) {
      if (qid) html += '<p class="tutor-drafting">' + esc(qid) + " — drafting…</p>";
    });
    html += "</div>";
    return html;
  }

  root.NetaTutorReview = {
    tabs: TABS,
    acceptPrefire: acceptPrefire,
    planReview: planReview,
    renderAnswerHtml: renderAnswerHtml
  };
})(typeof window !== "undefined" ? window : globalThis);

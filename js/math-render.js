/* Renders \( ... \) and $$ ... $$ math with the vendored KaTeX (vendor/katex).
   A single $ is never a delimiter, so dollar amounts stay text.
   Watches the page, so any view that shows question text gets math without its own hook. */
(function (global) {
  "use strict";
  var OPTIONS = {
    delimiters: [
      { left: "$$", right: "$$", display: true },
      { left: "\\(", right: "\\)", display: false }
    ],
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option", "input", "select"],
    ignoredClasses: ["katex", "no-math"],
    throwOnError: false,
    strict: "ignore"
  };
  var MARK = /\\\(|\$\$/;

  function hasMath(text) { return MARK.test(String(text || "")); }

  function renderIn(root) {
    if (!root || typeof global.renderMathInElement !== "function") return;
    if (root.nodeType === 3) root = root.parentNode;
    if (!root || root.nodeType !== 1) return;
    if (root.closest && root.closest(".katex, .no-math, textarea, pre, code, script, style")) return;
    if (!hasMath(root.textContent)) return;
    try { global.renderMathInElement(root, OPTIONS); } catch (e) { /* leave the TeX source visible */ }
  }

  function start() {
    if (typeof global.MutationObserver !== "function" || !global.document || !document.body) return;
    renderIn(document.body);
    var observer = new MutationObserver(function (records) {
      var roots = [];
      records.forEach(function (r) {
        if (r.type === "characterData") roots.push(r.target);
        else for (var i = 0; i < r.addedNodes.length; i++) roots.push(r.addedNodes[i]);
      });
      observer.disconnect();
      roots.forEach(function (n) { if (n.isConnected !== false) renderIn(n); });
      observer.takeRecords();
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  global.NetaMath = { render: renderIn, hasMath: hasMath, options: OPTIONS };
  if (global.document) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})(typeof window !== "undefined" ? window : globalThis);

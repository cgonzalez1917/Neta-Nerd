/* Renders \( ... \) and $$ ... $$ math with the vendored KaTeX (vendor/katex).
   A single $ is never a delimiter, so dollar amounts stay text.
   Watches the page, so any view that shows question text gets math without its own hook.
   NetaMath.toPlain turns the same strings into readable plain text (X_d', a/b, √3, I²) for
   anything that leaves the page: tutor payloads, miss logs, prompts, issue bodies. */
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
    strict: "warn"
  };
  var MARK = /\\\(|\$\$/;

  function hasMath(text) { return MARK.test(String(text || "")); }

  var SYM = {
    times: "\u00d7", div: "\u00f7", cdot: "\u00b7", pm: "\u00b1", mp: "\u2213", approx: "\u2248", le: "\u2264", leq: "\u2264",
    ge: "\u2265", geq: "\u2265", ne: "\u2260", neq: "\u2260", lt: "<", gt: ">", parallel: "\u2225", angle: "\u2220", infty: "\u221e",
    circ: "\u00b0", degree: "\u00b0", to: "\u2192", rightarrow: "\u2192", leftarrow: "\u2190", ldots: "\u2026", cdots: "\u22ef", dots: "\u2026",
    lvert: "|", rvert: "|", vert: "|", mid: "|", lbrace: "{", rbrace: "}", langle: "\u27e8", rangle: "\u27e9", prime: "\u2032",
    alpha: "\u03b1", beta: "\u03b2", gamma: "\u03b3", delta: "\u03b4", epsilon: "\u03b5", varepsilon: "\u03b5", eta: "\u03b7",
    theta: "\u03b8", lambda: "\u03bb", mu: "\u00b5", pi: "\u03c0", rho: "\u03c1", sigma: "\u03c3", tau: "\u03c4", phi: "\u03c6",
    varphi: "\u03c6", omega: "\u03c9", Delta: "\u0394", Theta: "\u0398", Phi: "\u03a6", Omega: "\u03a9", Sigma: "\u03a3", Pi: "\u03a0",
    cos: "cos", sin: "sin", tan: "tan", ln: "ln", log: "log", exp: "exp", arccos: "arccos", arctan: "arctan", max: "max", min: "min"
  };
  var SUPS = { "0": "\u2070", "1": "\u00b9", "2": "\u00b2", "3": "\u00b3", "4": "\u2074", "5": "\u2075", "6": "\u2076", "7": "\u2077", "8": "\u2078", "9": "\u2079", "-": "\u207b", "+": "\u207a" };
  var SPACES = { ",": " ", ":": " ", ";": " ", " ": " ", "!": "", quad: " ", qquad: " " };
  var TEXTY = { text: 1, mathrm: 1, mathit: 1, mathbf: 1, textrm: 1, operatorname: 1, mathsf: 1, boldsymbol: 1 };

  /* Small recursive reader for the TeX this app writes. Unknown commands drop the backslash. */
  function texToPlain(src) {
    var i = 0, s = String(src);
    function group() {
      while (s[i] === " ") i++;
      if (s[i] === "{") {
        i++;
        var out = seq("}");
        i++;
        return out;
      }
      if (s[i] === "\\") return command();
      return s[i++] || "";
    }
    function wrap(x) {
      x = x.trim();
      return /^[\w.,\u00b0\u0370-\u03ff\u00b5'\u2032]+$/.test(x) || /^\(.*\)$/.test(x) ? x : "(" + x + ")";
    }
    function command() {
      i++;
      var m = /^[A-Za-z]+/.exec(s.slice(i));
      if (!m) { var ch = s[i++] || ""; return ch in SPACES ? SPACES[ch] : ch; }
      var name = m[0];
      i += name.length;
      if (name in SPACES) return SPACES[name];
      if (name === "frac" || name === "dfrac" || name === "tfrac") { var a = group(), b = group(); return wrap(a) + "/" + wrap(b); }
      if (name === "sqrt") { return "\u221a" + wrap(group()); }
      if (name === "left" || name === "right" || name === "big" || name === "Big" || name === "bigl" || name === "bigr") {
        while (s[i] === " ") i++;
        if (s[i] === "\\") { var d = command(); return d === "." ? "" : d; }
        var c = s[i++]; return c === "." ? "" : c;
      }
      if (TEXTY[name]) return group();
      if (name in SYM) return SYM[name];
      return name;
    }
    function script(kind) {
      var body = group();
      if (kind === "^") {
        if (body === "\u00b0" || body === "\u2032") return body;
        if (/^[-+]?\d+$/.test(body)) return body.split("").map(function (c) { return SUPS[c]; }).join("");
        return "^" + wrap(body);
      }
      return "_" + (/^[\w,.']+$/.test(body) ? body : wrap(body));
    }
    function seq(stop) {
      var out = "";
      while (i < s.length && s[i] !== stop) {
        var c = s[i];
        if (c === "\\") out += command();
        else if (c === "{") out += group();
        else if (c === "^" || c === "_") { i++; out += script(c); }
        else { out += c; i++; }
      }
      return out;
    }
    var out = seq(null);
    return out.replace(/\s+/g, " ").replace(/ ([,.;:)])/g, "$1").replace(/\( /g, "(").trim();
  }

  var SPAN_RE = /\\\(([\s\S]*?)\\\)|\$\$([\s\S]+?)\$\$/g;
  function toPlain(text) {
    return String(text == null ? "" : text).replace(SPAN_RE, function (_, a, b) { return texToPlain(a != null ? a : b); });
  }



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

  var api = global.NetaMath || {};
  api.render = renderIn;
  api.hasMath = hasMath;
  api.toPlain = toPlain;
  api.options = OPTIONS;
  global.NetaMath = api;
  if (global.document) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})(typeof window !== "undefined" ? window : globalThis);

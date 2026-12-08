/* Safe markdown for tutor answers. Escapes HTML first. Links are http(s) only. */
(function (root) {
  "use strict";

  var ALLOWED = { p: 1, h2: 1, h3: 1, h4: 1, ul: 1, ol: 1, li: 1, strong: 1, em: 1, code: 1, pre: 1, a: 1, br: 1 };

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeHref(raw) {
    var href = String(raw || "").trim();
    if (!/^https?:\/\//i.test(href)) return "";
    try {
      var url = new URL(href);
      if (url.protocol !== "http:" && url.protocol !== "https:") return "";
      if (url.username || url.password) return "";
      return url.href;
    } catch (e) {
      return "";
    }
  }

  /* Fallback for plain-text formulas. The bot is told to write \( \) LaTeX (docs/tutor-bot-setup.md),
     but an older bot or a slip still sends "Z = √(R² + (X_L − X_C)²)". Text outside code, links and
     existing math is scanned for three things, and everything else is left alone:
       1. an equation, "V = I×R", whose right side is only variables, numbers, operators, √ and ² ³
       2. a lone subscript symbol, X_L
       3. a lone squared single letter, R², or a lone √(...)
     Output is the same \( \) text the bot would send, so KaTeX draws it. */
  var WORDS = /^(?:sin|cos|tan|ln|log|kVAR|kVA|kW|kV|kA|VA|PF|HP|FLA|FLC)(?![A-Za-z0-9_])/;
  /* One operand: a number and/or up to four one-letter symbols written together, 2πfL, I²R, X_C. */
  var OPERAND = /^(?:\d+(?:[.,]\d+)*[²³]?)?(?:[πA-Za-z](?:_(?:[A-Za-z0-9]{1,4}|\{[A-Za-z0-9]{1,6}\}))?[²³]?){0,4}(?![A-Za-z0-9_])/;
  var OPERATORS = "+−-×·*/^()√=²³";

  /* An all-lowercase run such as "the" or "and" is a word, not a product of symbols. */
  function isSymbolRun(run) {
    return !!run && !(/^[a-z]+$/.test(run) && run.length > 1);
  }

  function sub(text) {
    var m = /^([A-Za-z]+)_(?:\{([A-Za-z0-9]{1,6})\}|([A-Za-z0-9]{1,4}))$/.exec(text);
    return m ? m[1] + "_{" + (m[2] || m[3]) + "}" : text;
  }

  /* One right-hand side. Returns { end, tex } or null when it is not safely a formula. */
  function scanRhs(src, from) {
    var i = from, depth = 0, last = from, kind = "", interesting = false, tex = "", pending = "";
    var needOperand = true;
    function take(re) {
      var m = re.exec(src.slice(i));
      return m && m.index === 0 ? m[0] : "";
    }
    while (i < src.length) {
      var ch = src.charAt(i);
      if (ch === " ") { pending += " "; i += 1; continue; }
      var tok = "";
      if (OPERATORS.indexOf(ch) >= 0) {
        if (ch === ")" && depth === 0) break;
        if (ch === "(") { depth += 1; needOperand = true; }
        else if (ch === ")") { depth -= 1; needOperand = false; }
        else if (ch === "²" || ch === "³") { if (needOperand) break; interesting = true; }
        else if (ch === "√") { interesting = true; needOperand = true; }
        else needOperand = true;
        if ("+−-×·*/=".indexOf(ch) >= 0) interesting = true;
        tex += pending + ch;
        pending = "";
        i += 1;
        last = i;
        kind = "op";
        continue;
      }
      if (!needOperand) break;
      var word = take(WORDS);
      if (word) {
        tok = word;
        interesting = true;
      } else {
        tok = take(OPERAND);
        if (!isSymbolRun(tok)) { kind = "word"; break; }
        if (/[_²³π]/.test(tok) || /\d[A-Za-z]/.test(tok) || /[A-Za-z][A-Za-z]/.test(tok.replace(/_[A-Za-z0-9]+/g, ""))) interesting = true;
      }
      tex += pending + tok;
      pending = "";
      i += tok.length;
      last = i;
      needOperand = false;
      kind = "operand";
    }
    var body = src.slice(from, last).replace(/[\s+−\-×·*/^(=]+$/, "");
    if (kind === "word" && needOperand && body.length !== last - from) {
      /* A dangling operator before a real word is prose ("I×R - the basic law"); before a short symbol it is a formula we cannot finish. */
      if (!/^[a-z]{3,}/.test(src.slice(i).replace(/^\s+/, ""))) return null;
    }
    if (!interesting || depth > 0) return null;
    return { end: from + body.length, body: body };
  }

  function sqrtBody(src, at) {
    /* src[at] is "√". Returns { tex, end } with a balanced (...) or one number/variable. */
    var i = at + 1;
    if (src.charAt(i) === "(") {
      var depth = 0, j = i;
      for (; j < src.length; j++) {
        if (src.charAt(j) === "(") depth += 1;
        else if (src.charAt(j) === ")") { depth -= 1; if (depth === 0) break; }
      }
      if (depth !== 0) return null;
      return { inner: src.slice(i + 1, j), end: j + 1 };
    }
    var m = /^(?:\d+(?:\.\d+)?|[A-Za-z](?:_[A-Za-z0-9]{1,4})?)/.exec(src.slice(i));
    return m ? { inner: m[0], end: i + m[0].length } : null;
  }

  function toTex(expr) {
    var out = "";
    var i = 0;
    while (i < expr.length) {
      var ch = expr.charAt(i);
      if (ch === "√") {
        var root = sqrtBody(expr, i);
        if (root) { out += "\\sqrt{" + toTex(root.inner) + "}"; i = root.end; continue; }
        out += "\\surd ";
        i += 1;
        continue;
      }
      var m;
      if ((m = /^[A-Za-z]+_(?:\{[A-Za-z0-9]{1,6}\}|[A-Za-z0-9]{1,4})/.exec(expr.slice(i)))) { out += sub(m[0]); i += m[0].length; continue; }
      if ((m = WORDS.exec(expr.slice(i)))) {
        out += /^(?:sin|cos|tan|ln|log)$/.test(m[0]) ? "\\" + m[0] + " " : "\\text{" + m[0] + "}";
        i += m[0].length;
        continue;
      }
      if (ch === "²" || ch === "³") out += ch === "²" ? "^{2}" : "^{3}";
      else if (ch === "−") out += "-";
      else if (ch === "×" || ch === "*") out += "\\times ";
      else if (ch === "·") out += "\\cdot ";
      else if (ch === "π") out += "\\pi ";
      else if (ch === "^") {
        var p = /^\^(-?[A-Za-z0-9]+)/.exec(expr.slice(i));
        if (p) { out += "^{" + p[1] + "}"; i += p[0].length; continue; }
        out += "\\^{}";
      } else out += ch;
      i += 1;
    }
    return out.replace(/\s+/g, " ").trim();
  }

  function span(tex) { return "\\(" + tex + "\\)"; }

  function lone(text) {
    /* Pieces that are not inside an equation. */
    return text
      .replace(/√(?:\([^()\n]*(?:\([^()\n]*\)[^()\n]*)*\)|\d+(?:\.\d+)?|[A-Za-z](?:_[A-Za-z0-9]{1,4})?)/g, function (m) { return span(toTex(m)); })
      .replace(/(^|[^\w\\])([A-Za-z])(?:_(\{[A-Za-z0-9]{1,6}\}|[A-Za-z0-9]{1,4}))(?![A-Za-z0-9_])([²³]?)/g, function (all, pre, base, subs, sup) {
        return pre + span(toTex(base + "_" + subs + sup));
      })
      .replace(/(^|[^\w\\])([A-Za-z])([²³])([A-Za-z](?![A-Za-z]))?/g, function (all, pre, base, sup, tail, offset, whole) {
        var before = whole.slice(0, offset + pre.length);
        if (/[a-z]/.test(base) && /\d\s*$/.test(before)) return all;
        return pre + span(base + (sup === "²" ? "^{2}" : "^{3}") + (tail || ""));
      });
  }

  function texifyPlain(raw) {
    var src = String(raw == null ? "" : raw);
    if (!/[_²³√=×]/.test(src)) return src;
    var out = "", i = 0, last = 0;
    var lhs = /(^|[^\w\\.])((?:[A-Za-z](?:_(?:[A-Za-z0-9]{1,4}|\{[A-Za-z0-9]{1,6}\}))?|[A-Z]{2,3}|kVA|kW|kVAR))\s*=\s*/g;
    var m;
    while ((m = lhs.exec(src))) {
      var start = m.index + m[1].length;
      if (start < i) continue;
      var rhs = scanRhs(src, lhs.lastIndex);
      if (!rhs) continue;
      out += lone(src.slice(last, start));
      out += span(toTex(src.slice(start, rhs.end)));
      last = rhs.end;
      i = rhs.end;
      lhs.lastIndex = rhs.end;
    }
    return out + lone(src.slice(last));
  }

  function inline(raw) {
    var src = String(raw);
    var re = /`([^`\n]+)`|\*\*([^*\n]+)\*\*|(^|[\s(])\*([^*\n]+)\*|\[([^\]]+)\]\(([^)\s]+)\)|(\\\([^\n]*?\\\)|\$\$[^\n]+?\$\$)/g;
    var out = "";
    var last = 0;
    var match;
    while ((match = re.exec(src))) {
      out += esc(texifyPlain(src.slice(last, match.index)));
      if (match[7] != null) out += esc(match[7]);
      else if (match[1] != null) out += "<code>" + esc(match[1]) + "</code>";
      else if (match[2] != null) out += "<strong>" + esc(match[2]) + "</strong>";
      else if (match[4] != null) out += esc(match[3]) + "<em>" + esc(match[4]) + "</em>";
      else {
        var href = safeHref(match[6]);
        if (!href) out += esc(match[0]);
        else out += '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(match[5]) + "</a>";
      }
      last = match.index + match[0].length;
    }
    out += esc(texifyPlain(src.slice(last)));
    return out;
  }

  function render(src) {
    var text = String(src == null ? "" : src).replace(/\r\n/g, "\n");
    if (text.length > 20000) text = text.slice(0, 20000);
    var lines = text.split("\n");
    var out = [];
    var i = 0;
    while (i < lines.length) {
      var line = lines[i];
      if (line.trim().indexOf("```") === 0) {
        var buf = [];
        i += 1;
        while (i < lines.length && lines[i].trim().indexOf("```") !== 0) {
          buf.push(esc(lines[i]));
          i += 1;
        }
        out.push("<pre><code>" + buf.join("\n") + "</code></pre>");
        if (i < lines.length) i += 1;
        continue;
      }
      var heading = /^(#{1,3})\s+(.+)$/.exec(line);
      if (heading) {
        var tag = "h" + (heading[1].length + 1);
        out.push("<" + tag + ">" + inline(heading[2]) + "</" + tag + ">");
        i += 1;
        continue;
      }
      if (/^\s*[-*]\s+/.test(line)) {
        var items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push("<li>" + inline(lines[i].replace(/^\s*[-*]\s+/, "")) + "</li>");
          i += 1;
        }
        out.push("<ul>" + items.join("") + "</ul>");
        continue;
      }
      if (/^\s*\d+\.\s+/.test(line)) {
        var ordered = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          ordered.push("<li>" + inline(lines[i].replace(/^\s*\d+\.\s+/, "")) + "</li>");
          i += 1;
        }
        out.push("<ol>" + ordered.join("") + "</ol>");
        continue;
      }
      if (line.trim() === "") {
        i += 1;
        continue;
      }
      var para = [line];
      i += 1;
      while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|```|\s*[-*]\s|\s*\d+\.\s)/.test(lines[i])) {
        para.push(lines[i]);
        i += 1;
      }
      out.push("<p>" + inline(para.join(" ")) + "</p>");
    }
    return out.join("\n");
  }

  function scrub(node) {
    if (!node || !node.querySelectorAll) return;
    var drop = node.querySelectorAll("script, iframe, object, embed, img, link, style, svg, math, form, video, audio, source");
    for (var i = drop.length - 1; i >= 0; i--) drop[i].remove();
    var all = node.querySelectorAll("*");
    for (var j = all.length - 1; j >= 0; j--) {
      var el = all[j];
      if (!el.parentNode) continue;
      var tag = el.tagName.toLowerCase();
      if (!ALLOWED[tag]) {
        while (el.firstChild) el.parentNode.insertBefore(el.firstChild, el);
        el.remove();
        continue;
      }
      var attrs = el.attributes;
      for (var a = attrs.length - 1; a >= 0; a--) {
        var name = attrs[a].name.toLowerCase();
        var value = attrs[a].value || "";
        if (name.indexOf("on") === 0) el.removeAttribute(attrs[a].name);
        else if (name === "href" || name === "src") {
          if (!/^https?:\/\//i.test(value.trim())) el.removeAttribute(attrs[a].name);
        } else if (tag === "a" && name !== "href" && name !== "target" && name !== "rel") {
          el.removeAttribute(attrs[a].name);
        } else if (tag !== "a") {
          el.removeAttribute(attrs[a].name);
        }
      }
    }
  }

  root.NetaTutorMd = { render: render, scrub: scrub, texifyPlain: texifyPlain };
})(typeof window !== "undefined" ? window : globalThis);

/* Small markdown renderer for the study pages. Escapes HTML first.
   Math spans, \( ... \) and $$ ... $$, are set aside before the markdown rules run,
   so underscores, asterisks, pipes and backslashes inside them reach KaTeX unchanged. */
(function (global) {
  var MATH_RE = /\\\([\s\S]*?\\\)|\$\$[\s\S]+?\$\$/g;
  var SLOT_RE = /\u0000(\d+)\u0000/g;
  function stashMath(s) {
    var math = [];
    var text = String(s).replace(SLOT_RE, "").replace(MATH_RE, function (m) {
      math.push(m);
      return "\u0000" + (math.length - 1) + "\u0000";
    });
    return { text: text, math: math };
  }
  function restoreMath(s, math, fn) {
    return s.replace(SLOT_RE, function (_, n) { return fn(math[Number(n)]); });
  }
  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  /* Relative study/site images only. No protocols, query strings, or parent paths. */
  function isSafeStudyImage(src) {
    return typeof src === "string" && /^(?:knowledge|img)\/[a-zA-Z0-9][a-zA-Z0-9/_-]*\.(?:svg|png|webp|jpe?g)$/.test(src);
  }
  function imageTag(alt, src) {
    if (!isSafeStudyImage(src)) return "";
    return '<img src="' + src + '" alt="' + esc(alt) + '">';
  }
  /* Optional caption: ![alt](src "caption"). The caption goes through inline(), so HTML stays escaped. */
  function figureTag(alt, src, caption) {
    var img = imageTag(alt, src);
    if (!img) return "";
    var cap = caption ? '<figcaption style="margin-top:6px;color:var(--text-dim);font-size:0.88rem">' + inline(caption) + "</figcaption>" : "";
    return '<figure class="study-fig">' + img + cap + "</figure>";
  }
  function inline(s) {
    var held = stashMath(s);
    var html = esc(held.text)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[\s(])\*([^*]+)\*/g, "$1<em>$2</em>")
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, function (m, alt, src) {
        return isSafeStudyImage(src) ? '<img src="' + src + '" alt="' + alt + '">' : m;
      })
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
      .replace(/\[([^\]]+)\]\(#\/([^)]+)\)/g, '<a href="#/$2">$1</a>');
    return restoreMath(html, held.math, esc);
  }
  function slugOf(text, explicit) {
    if (explicit) return explicit;
    return text.toLowerCase().replace(/[`*_]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }
  function splitCells(line) {
    var held = stashMath(String(line).trim());
    var s = held.text;
    if (!s) return [];
    if (s.charAt(0) === "|") s = s.slice(1);
    if (s.charAt(s.length - 1) === "|") s = s.slice(0, -1);
    return s.split("|").map(function (c) {
      return restoreMath(c.trim(), held.math, function (m) { return m; });
    });
  }
  function isDivider(line) {
    if (String(line).indexOf("|") === -1) return false;
    var cells = splitCells(line);
    if (!cells.length) return false;
    return cells.every(function (c) { return /^:?-{3,}:?$/.test(c); });
  }
  function isTableStart(lines, i) {
    return i + 1 < lines.length && String(lines[i]).indexOf("|") !== -1 && isDivider(lines[i + 1]);
  }
  function alignOf(cell) {
    var left = cell.charAt(0) === ":";
    var right = cell.charAt(cell.length - 1) === ":";
    if (left && right) return "center";
    if (right) return "right";
    if (left) return "left";
    return "";
  }
  function cellHtml(tag, text, align) {
    return "<" + tag + (align ? ' style="text-align:' + align + '"' : "") + ">" + inline(text) + "</" + tag + ">";
  }
  function renderTable(lines, i) {
    var header = splitCells(lines[i]);
    var aligns = splitCells(lines[i + 1]).map(alignOf);
    var cols = header.length;
    var html = ["<table>", "<thead>", "<tr>"];
    var c;
    for (c = 0; c < cols; c++) html.push(cellHtml("th", header[c] || "", aligns[c] || ""));
    html.push("</tr>", "</thead>", "<tbody>");
    i += 2;
    while (i < lines.length && lines[i].trim() && String(lines[i]).indexOf("|") !== -1 && !isDivider(lines[i])) {
      var cells = splitCells(lines[i]);
      html.push("<tr>");
      for (c = 0; c < cols; c++) html.push(cellHtml("td", cells[c] || "", aligns[c] || ""));
      html.push("</tr>");
      i++;
    }
    html.push("</tbody>", "</table>");
    return { html: html.join(""), next: i };
  }
  function renderMarkdown(src) {
    var lines = String(src).replace(/\r\n/g, "\n").split("\n");
    var out = [];
    var i = 0;
    while (i < lines.length) {
      var line = lines[i];
      if (line.trim().startsWith("```")) {
        var buf = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) { buf.push(esc(lines[i])); i++; }
        out.push("<pre><code>" + buf.join("\n") + "</code></pre>");
        i++;
        continue;
      }
      var h = /^(#{1,3})\s+(.+)$/.exec(line);
      if (h) {
        var raw = h[2];
        var idm = /\{#([a-z0-9-]+)\}\s*$/.exec(raw);
        var explicit = idm ? idm[1] : "";
        var text = idm ? raw.slice(0, idm.index).trim() : raw;
        var tag = "h" + h[1].length;
        out.push("<" + tag + ' id="' + slugOf(text, explicit) + '">' + inline(text) + "</" + tag + ">");
        i++;
        continue;
      }
      if (/^\s*---\s*$/.test(line)) { out.push("<hr>"); i++; continue; }
      if (isTableStart(lines, i)) {
        var table = renderTable(lines, i);
        out.push(table.html);
        i = table.next;
        continue;
      }
      if (/^\s*>\s?/.test(line)) {
        var q = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          q.push(lines[i].replace(/^\s*>\s?/, ""));
          i++;
        }
        out.push("<blockquote><p>" + inline(q.join(" ")) + "</p></blockquote>");
        continue;
      }
      if (/^\s*[-*]\s+/.test(line)) {
        var items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
          items.push("<li>" + inline(lines[i].replace(/^\s*[-*]\s+/, "")) + "</li>");
          i++;
        }
        out.push("<ul>" + items.join("") + "</ul>");
        continue;
      }
      if (/^\s*\d+\.\s+/.test(line)) {
        var ol = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
          ol.push("<li>" + inline(lines[i].replace(/^\s*\d+\.\s+/, "")) + "</li>");
          i++;
        }
        out.push("<ol>" + ol.join("") + "</ol>");
        continue;
      }
      if (line.trim() === "") { i++; continue; }
      var im = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/.exec(line.trim());
      if (im && isSafeStudyImage(im[2])) {
        out.push(figureTag(im[1], im[2], im[3]));
        i++;
        continue;
      }
      var para = [line];
      i++;
      while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|```|\s*[-*]\s|\s*\d+\.\s|\s*>|\s*---)/.test(lines[i]) && !isTableStart(lines, i)) {
        para.push(lines[i]); i++;
      }
      out.push("<p>" + inline(para.join(" ")) + "</p>");
    }
    return out.join("\n");
  }
  global.NetaMd = { render: renderMarkdown, inline: inline };
})(typeof window !== "undefined" ? window : globalThis);

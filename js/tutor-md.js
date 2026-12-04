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

  function inline(raw) {
    var src = String(raw);
    var re = /`([^`\n]+)`|\*\*([^*\n]+)\*\*|(^|[\s(])\*([^*\n]+)\*|\[([^\]]+)\]\(([^)\s]+)\)|(\\\([^\n]*?\\\)|\$\$[^\n]+?\$\$)/g;
    var out = "";
    var last = 0;
    var match;
    while ((match = re.exec(src))) {
      out += esc(src.slice(last, match.index));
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
    out += esc(src.slice(last));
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

  root.NetaTutorMd = { render: render, scrub: scrub };
})(typeof window !== "undefined" ? window : globalThis);

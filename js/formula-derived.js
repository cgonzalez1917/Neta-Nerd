/* Derived forms on the formula sheet.
   In knowledge/formula-sheet.md a base row can be followed by indented sub-rows:
     - M | Power triangle | formula | note
       - ↳ | name | formula | step → step → step | optional note
   A sub-row is a rearranged, squared or rooted form (or a combination) of the base row above it.
   It is shown inside a closed <details> under that base row, not as a row of its own.
   Used by the Formulas panel (js/formula-sheet.js) and the study page for the sheet (js/app.js). */
var NetaDerived = (function () {
  "use strict";

  var SUB = /^\s+-\s+\u21b3\s+\|\s+(.*)$/;
  var ARROW = " \u2192 ";

  /* Parse one sub-row line into { name, formula, steps[], note }, or null if the line is not a sub-row. */
  function parseSub(line) {
    var m = SUB.exec(String(line));
    if (!m) return null;
    var parts = m[1].split(" | ");
    if (parts.length < 3 || !parts[0] || !parts[1]) return null;
    return {
      name: parts[0],
      formula: parts[1],
      steps: parts[2] ? parts[2].split(ARROW) : [],
      note: parts.slice(3).join(" | ")
    };
  }

  function label(n) { return "derived forms (" + n + ") \u00b7 memorize"; }

  function node(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* Build a closed <details> for a list of derived forms.
     Each item holds HTML-ready strings: { name, formula, steps[], note } (math still as \( \) spans). */
  function group(items) {
    var d = node("details", "fd-group");
    d.append(node("summary", "fd-summary", label(items.length)));
    var ul = node("ul", "fd-list");
    items.forEach(function (it) {
      var li = node("li", "fd-item");
      li.append(node("div", "fd-name", it.name), node("div", "fd-formula", it.formula));
      if (it.steps && it.steps.length) {
        var steps = node("div", "fd-steps");
        it.steps.forEach(function (s) { steps.append(node("div", "fd-step", s)); });
        li.append(steps);
      }
      if (it.note) li.append(node("p", "fd-note", it.note));
      ul.append(li);
    });
    d.append(ul);
    return d;
  }

  /* Study page: md.js turns every "- " line into a flat <li>, so a sub-row arrives as an <li> whose text starts
     with "↳ |". Fold each run of them into one closed <details> inside the base row's <li>. */
  function enhance(article) {
    article.querySelectorAll("ul").forEach(function (ul) {
      var kids = Array.prototype.slice.call(ul.children);
      var base = null;
      var run = [];
      function flush() {
        if (base && run.length) {
          base.append(group(run.map(function (li) { return li.__fd; })));
          run.forEach(function (li) { li.remove(); });
        }
        run = [];
      }
      kids.forEach(function (li) {
        var html = li.innerHTML;
        if (html.indexOf("\u21b3 | ") === 0) {
          var p = html.slice(4).split(" | ");
          if (p.length >= 3) {
            li.__fd = { name: p[0], formula: p[1], steps: p[2] ? p[2].split(ARROW) : [], note: p.slice(3).join(" | ") };
            run.push(li);
            return;
          }
        }
        flush();
        base = li;
      });
      flush();
    });
  }

  return { parseSub: parseSub, group: group, enhance: enhance, label: label };
})();
if (typeof window !== "undefined") window.NetaDerived = NetaDerived;

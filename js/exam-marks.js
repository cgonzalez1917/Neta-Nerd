/* Highlight, strikethrough, and countdown helpers for the practice exam.
   Pure data: the exam screen turns these ranges into marks. No DOM. */
var NetaExamMarks = (function () {
  "use strict";

  var COLORS = ["yellow", "pink"];

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  /* Remaining time as HH:MM:SS. Partial seconds round up so the clock hits 00:00:00 only at zero. */
  function formatClock(ms) {
    var s = Math.ceil(Math.max(0, Number(ms) || 0) / 1000);
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    return pad(h) + ":" + pad(m) + ":" + pad(s % 60);
  }

  function cmp(a, b) {
    if (a.where !== b.where) return a.where < b.where ? -1 : 1;
    if (a.choice !== b.choice) return a.choice - b.choice;
    if (a.start !== b.start) return a.start - b.start;
    if (a.end !== b.end) return a.end - b.end;
    if (a.kind !== b.kind) return a.kind < b.kind ? -1 : 1;
    if (a.color !== b.color) return a.color < b.color ? -1 : 1;
    return 0;
  }

  function normalize(mark, len) {
    if (!mark || (mark.kind !== "hl" && mark.kind !== "strike")) return null;
    if (mark.where !== "stem" && mark.where !== "choice") return null;
    var start = mark.start | 0;
    var end = mark.end | 0;
    if (end < start) {
      var swap = start;
      start = end;
      end = swap;
    }
    if (start < 0) start = 0;
    if (end > len) end = len;
    if (end <= start) return null;
    var color = "";
    if (mark.kind === "hl") color = COLORS.indexOf(mark.color) >= 0 ? mark.color : "yellow";
    return {
      where: mark.where,
      choice: mark.where === "choice" ? (mark.choice | 0) : 0,
      start: start,
      end: end,
      kind: mark.kind,
      color: color
    };
  }

  function sameSpan(a, b) {
    return a.kind === b.kind && a.color === b.color;
  }

  function sameRegion(raw, where, choice) {
    return !!raw && raw.where === where && (raw.choice | 0) === choice;
  }

  /* Merge a new range into marks. Other regions are left alone so a stem length cannot clip a choice. */
  function addMark(marks, mark, len) {
    var next = normalize(mark, len);
    var src = Array.isArray(marks) ? marks : [];
    if (!next) return src.slice();
    var out = [];
    src.forEach(function (raw) {
      if (!sameRegion(raw, next.where, next.choice)) {
        out.push(raw);
        return;
      }
      var m = normalize(raw, len);
      if (!m) return;
      if (!sameSpan(m, next) || m.end < next.start || m.start > next.end) {
        out.push(m);
        return;
      }
      next = {
        where: next.where,
        choice: next.choice,
        start: Math.min(m.start, next.start),
        end: Math.max(m.end, next.end),
        kind: next.kind,
        color: next.color
      };
    });
    out.push(next);
    out.sort(cmp);
    return out;
  }

  /* Drop or split marks of one kind that overlap [start, end). Empty color removes every highlight color. */
  function removeOverlaps(marks, target, len) {
    var start = target.start | 0;
    var end = target.end | 0;
    if (end < start) {
      var swap = start;
      start = end;
      end = swap;
    }
    var where = target.where;
    var choice = where === "choice" ? (target.choice | 0) : 0;
    var kind = target.kind;
    var src = Array.isArray(marks) ? marks : [];
    var out = [];
    src.forEach(function (raw) {
      if (!sameRegion(raw, where, choice) || !raw || raw.kind !== kind) {
        if (raw) out.push(raw);
        return;
      }
      if (kind === "hl" && target.color && raw.color !== target.color) {
        out.push(raw);
        return;
      }
      var m = normalize(raw, len);
      if (!m) return;
      if (m.end <= start || m.start >= end) {
        out.push(m);
        return;
      }
      if (m.start < start) {
        out.push({
          where: m.where, choice: m.choice, start: m.start, end: start, kind: m.kind, color: m.color
        });
      }
      if (m.end > end) {
        out.push({
          where: m.where, choice: m.choice, start: end, end: m.end, kind: m.kind, color: m.color
        });
      }
    });
    out.sort(cmp);
    return out;
  }

  function covered(marks, area, len) {
    var start = area.start | 0;
    var end = area.end | 0;
    if (end <= start) return false;
    var kind = area.kind || "strike";
    var where = area.where;
    var choice = where === "choice" ? (area.choice | 0) : 0;
    var list = [];
    (Array.isArray(marks) ? marks : []).forEach(function (raw) {
      if (!sameRegion(raw, where, choice) || raw.kind !== kind) return;
      if (kind === "hl" && area.color && raw.color !== area.color) return;
      var m = normalize(raw, len);
      if (m) list.push(m);
    });
    for (var i = start; i < end; i++) {
      var hit = false;
      for (var j = 0; j < list.length; j++) {
        if (list[j].start <= i && i < list[j].end) {
          hit = true;
          break;
        }
      }
      if (!hit) return false;
    }
    return true;
  }

  /* Split plain text into pieces the screen can wrap. Marks are already limited to this string. */
  function segments(text, marks) {
    var src = text == null ? "" : String(text);
    var len = src.length;
    if (!len) return [];
    var list = [];
    (Array.isArray(marks) ? marks : []).forEach(function (raw) {
      var m = normalize({
        where: raw && raw.where ? raw.where : "stem",
        choice: raw && raw.choice,
        start: raw && raw.start,
        end: raw && raw.end,
        kind: raw && raw.kind,
        color: raw && raw.color
      }, len);
      if (m) list.push(m);
    });
    var points = [0, len];
    list.forEach(function (m) {
      points.push(m.start, m.end);
    });
    points = points.filter(function (n, i, arr) {
      return n >= 0 && n <= len && arr.indexOf(n) === i;
    }).sort(function (a, b) { return a - b; });
    var out = [];
    for (var i = 0; i < points.length - 1; i++) {
      var a = points[i];
      var b = points[i + 1];
      if (b <= a) continue;
      var hl = "";
      var strike = false;
      list.forEach(function (m) {
        if (m.start <= a && m.end >= b) {
          if (m.kind === "strike") strike = true;
          if (m.kind === "hl") hl = m.color;
        }
      });
      out.push({ text: src.slice(a, b), hl: hl, strike: strike });
    }
    return out;
  }

  function isEliminated(list, index) {
    return Array.isArray(list) && list.indexOf(index) >= 0;
  }

  function toggleEliminated(list, index) {
    var n = index | 0;
    var src = Array.isArray(list) ? list : [];
    var has = src.indexOf(n) >= 0;
    var next = src.filter(function (v) { return v !== n; });
    if (!has) next.push(n);
    next.sort(function (a, b) { return a - b; });
    return next;
  }

  return {
    COLORS: COLORS,
    formatClock: formatClock,
    addMark: addMark,
    removeOverlaps: removeOverlaps,
    covered: covered,
    segments: segments,
    isEliminated: isEliminated,
    toggleEliminated: toggleEliminated
  };
})();

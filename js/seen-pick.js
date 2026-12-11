/* New-question tracker and the unseen-first drill picker.
   Logged-out progress stays in localStorage (netanerd-progress-v1).
   seenSync is id -> timestamp. seenRemoved is a per-question reset.
   seenClearedAt clears every older timestamp (Start tracker over).
   The bank is about 1725 questions; the maps cap at 2000. */
var NetaSeen = (function () {
  "use strict";

  var PROGRESS_KEY = "netanerd-progress-v1";
  var SEEN_CAP = 2000;
  var SEEN_REMOVED_CAP = 2000;
  var BODY_BUDGET = 380000;
  var BLOCKED = { __proto__: true, constructor: true, prototype: true };
  var onApplied = null;

  function stamp(value) {
    if (value && typeof value === "object") {
      if (typeof value.at === "number" || typeof value.at === "string") return stamp(value.at);
      if (typeof value.timestamp === "number" || typeof value.timestamp === "string") return stamp(value.timestamp);
      return 0;
    }
    var n = typeof value === "number" ? value : (typeof value === "string" && String(value).trim() ? Number(value) : NaN);
    if (!isFinite(n) || n <= 0) return 0;
    if (n > 1e9 && n < 1e11) n = Math.floor(n * 1000);
    else if (n > 1e12 && n < 1e14) n = Math.floor(n);
    else return 0;
    var ceiling = Date.now() + 86400000;
    if (n > ceiling) n = ceiling;
    return n;
  }

  function okId(id) {
    return typeof id === "string" && !!id && id.length <= 80 && !BLOCKED[id];
  }

  function capNewest(map, cap) {
    var rows = [];
    Object.keys(map).forEach(function (id) {
      rows.push({ id: id, at: map[id] });
    });
    if (rows.length <= cap) return map;
    rows.sort(function (a, b) {
      return b.at - a.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    });
    var out = {};
    for (var i = 0; i < cap; i++) out[rows[i].id] = rows[i].at;
    return out;
  }

  function ensure(p) {
    if (!p || typeof p !== "object" || Array.isArray(p)) return false;
    if (!p.seen || typeof p.seen !== "object" || Array.isArray(p.seen)) p.seen = {};
    var dirty = false;
    if (!p.seenSync || typeof p.seenSync !== "object" || Array.isArray(p.seenSync)) {
      p.seenSync = {};
      Object.keys(p.seen).forEach(function (id) {
        if (!okId(id)) return;
        var row = p.seen[id];
        var at = row && typeof row === "object" ? stamp(row.at) : 0;
        if (at) p.seenSync[id] = at;
      });
      dirty = true;
    }
    if (!p.seenRemoved || typeof p.seenRemoved !== "object" || Array.isArray(p.seenRemoved)) {
      p.seenRemoved = {};
      dirty = true;
    }
    if (typeof p.seenClearedAt !== "number" || !isFinite(p.seenClearedAt) || p.seenClearedAt < 0) {
      p.seenClearedAt = stamp(p.seenClearedAt) || 0;
      dirty = true;
    }
    return dirty;
  }

  function mergeSeen(a, b) {
    a = a || {};
    b = b || {};
    var clearedAt = Math.max(stamp(a.seenClearedAt), stamp(b.seenClearedAt));
    var removed = {};
    function takeRemoved(src) {
      if (!src || typeof src !== "object" || Array.isArray(src)) return;
      Object.keys(src).forEach(function (id) {
        if (!okId(id)) return;
        var at = stamp(src[id]);
        if (!at || at <= clearedAt) return;
        if (!removed[id] || at > removed[id]) removed[id] = at;
      });
    }
    takeRemoved(a.seenRemoved);
    takeRemoved(b.seenRemoved);
    var seen = {};
    function takeSeen(src) {
      if (!src || typeof src !== "object" || Array.isArray(src)) return;
      Object.keys(src).forEach(function (id) {
        if (!okId(id)) return;
        var at = stamp(src[id]);
        if (!at || at <= clearedAt) return;
        if (removed[id] && at <= removed[id]) return;
        if (!seen[id] || at > seen[id]) seen[id] = at;
      });
    }
    takeSeen(a.seen);
    takeSeen(b.seen);
    return {
      seen: capNewest(seen, SEEN_CAP),
      seenRemoved: capNewest(removed, SEEN_REMOVED_CAP),
      seenClearedAt: clearedAt
    };
  }

  function activeMap(seen, removed, clearedAt) {
    return mergeSeen({ seen: {}, seenRemoved: {}, seenClearedAt: 0 }, {
      seen: seen,
      seenRemoved: removed,
      seenClearedAt: clearedAt
    }).seen;
  }

  function countSeen(questions, seen) {
    var n = 0;
    var list = Array.isArray(questions) ? questions : [];
    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      if (q && stamp(seen && seen[q.id])) n++;
    }
    return n;
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = copy[i];
      copy[i] = copy[j];
      copy[j] = t;
    }
    return copy;
  }

  function pickUnseenFirst(questions, seen, count, shuffleFn) {
    var list = Array.isArray(questions) ? questions : [];
    var unseen = [];
    var old = [];
    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      if (!q || q.id == null || q.id === "") continue;
      var at = stamp(seen && seen[q.id]);
      if (at) old.push({ q: q, at: at });
      else unseen.push(q);
    }
    old.sort(function (a, b) {
      return a.at - b.at || (String(a.q.id) < String(b.q.id) ? -1 : String(a.q.id) > String(b.q.id) ? 1 : 0);
    });
    var need = list.length;
    if (typeof count === "number" && isFinite(count) && count >= 0 && count < need) need = Math.floor(count);
    var mix = typeof shuffleFn === "function" ? shuffleFn : shuffle;
    var fresh = mix(unseen.slice()).slice(0, need);
    var note = "";
    if (fresh.length < need) {
      var fill = [];
      for (var j = 0; j < old.length && fresh.length + fill.length < need; j++) fill.push(old[j].q);
      if (!unseen.length && list.length && need > 0) {
        note = "You've seen all " + list.length + " in this set, so these are your oldest ones.";
      }
      fresh = fresh.concat(fill);
    }
    return {
      questions: fresh,
      seenCount: old.length,
      total: list.length,
      exhausted: !unseen.length && list.length > 0,
      note: note
    };
  }

  function trimSeenPayload(payload, budget) {
    budget = budget || BODY_BUDGET;
    var copy = {};
    Object.keys(payload || {}).forEach(function (key) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") return;
      copy[key] = payload[key];
    });
    copy.seen = Object.assign({}, copy.seen || {});
    copy.seenRemoved = Object.assign({}, copy.seenRemoved || {});
    function size() { return JSON.stringify(copy).length; }
    function dropOldest(map) {
      var rows = Object.keys(map).map(function (id) {
        return { id: id, at: Number(map[id]) || 0 };
      });
      rows.sort(function (a, b) {
        return a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
      });
      var i = 0;
      while (i < rows.length && size() > budget) {
        delete map[rows[i].id];
        i++;
      }
    }
    if (size() > budget) dropOldest(copy.seenRemoved);
    if (size() > budget) dropOldest(copy.seen);
    return copy;
  }

  function browserStorage() {
    try {
      if (typeof localStorage === "undefined" || !localStorage) return null;
      return localStorage;
    } catch (e) {
      return null;
    }
  }

  function readProgress() {
    var store = browserStorage();
    if (!store) return null;
    try { return JSON.parse(store.getItem(PROGRESS_KEY) || "null"); }
    catch (e) { return null; }
  }

  function writeProgress(p) {
    var store = browserStorage();
    if (!store) return;
    try { store.setItem(PROGRESS_KEY, JSON.stringify(p)); }
    catch (e) { /* private mode */ }
  }

  function snapshot() {
    var p = readProgress();
    if (!p || typeof p !== "object" || Array.isArray(p)) p = { seen: {}, sessions: [] };
    if (ensure(p)) writeProgress(p);
    return {
      seen: p.seenSync || {},
      seenRemoved: p.seenRemoved || {},
      seenClearedAt: p.seenClearedAt || 0
    };
  }

  function applyRemote(remote) {
    var p = readProgress();
    if (!p || typeof p !== "object" || Array.isArray(p)) p = { seen: {}, sessions: [] };
    ensure(p);
    var merged = mergeSeen({
      seen: p.seenSync,
      seenRemoved: p.seenRemoved,
      seenClearedAt: p.seenClearedAt
    }, remote || {});
    p.seenSync = merged.seen;
    p.seenRemoved = merged.seenRemoved;
    p.seenClearedAt = merged.seenClearedAt;
    writeProgress(p);
    if (typeof onApplied === "function") {
      try { onApplied(); } catch (e) { /* a view error should not break sync */ }
    }
    return merged;
  }

  return {
    SEEN_CAP: SEEN_CAP,
    SEEN_REMOVED_CAP: SEEN_REMOVED_CAP,
    BODY_BUDGET: BODY_BUDGET,
    seenStamp: stamp,
    ensure: ensure,
    activeMap: activeMap,
    mergeSeen: mergeSeen,
    countSeen: countSeen,
    pickUnseenFirst: pickUnseenFirst,
    trimSeenPayload: trimSeenPayload,
    snapshot: snapshot,
    applyRemote: applyRemote,
    setOnApplied: function (fn) { onApplied = typeof fn === "function" ? fn : null; }
  };
})();

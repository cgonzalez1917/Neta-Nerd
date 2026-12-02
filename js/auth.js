/* Header sign-in, session cookie client, and the per-user missed-question log.
   Part 3 can copy neta_progress_v1:<user> into Cloudflare KV.
   Shape: { v: 1, items: { [id]: { id, misses, lastMissed, level, domain, topic, resolved } } }
   Angelo and Cristian never share a key. No PIN is stored here. */
(function () {
  "use strict";

  var PEOPLE = {
    angelo: { label: "Angelo", badge: "ANGELO", cls: "angelo" },
    cristian: { label: "Cristian", badge: "CRISTIAN", cls: "cristian" }
  };
  var PROGRESS_PREFIX = "neta_progress_v1:";
  var current = "";
  var epoch = 0;
  var listeners = [];
  var who = "";
  var pin = "";
  var busy = false;
  var lastFocus = null;
  var layer = null;
  var pinInput = null;
  var errorEl = null;
  var whoButtons = [];
  var pinCells = [];

  function el(tag, props) {
    var node = document.createElement(tag);
    var kids = Array.prototype.slice.call(arguments, 2);
    Object.keys(props || {}).forEach(function (key) {
      var value = props[key];
      if (key === "class") node.className = value;
      else if (key.slice(0, 2) === "on" && typeof value === "function") node.addEventListener(key.slice(2), value);
      else if (value === false || value == null) return;
      else node.setAttribute(key, value);
    });
    kids.flat().forEach(function (kid) {
      if (kid == null || kid === false) return;
      node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    });
    return node;
  }

  function measureHeader() {
    var header = document.querySelector(".site-header");
    if (header) document.documentElement.style.setProperty("--header-stack", header.offsetHeight + "px");
  }

  function paintHeader() {
    var slot = document.getElementById("header-auth");
    if (!slot) return;
    slot.replaceChildren();
    if (current && PEOPLE[current]) {
      var person = PEOPLE[current];
      slot.append(
        el("span", { class: "user-badge " + person.cls, "data-auth": "badge" }, person.badge),
        el("button", { type: "button", class: "btn ghost small", "data-auth": "sign-out", onclick: signOut }, "Sign out")
      );
    } else {
      slot.append(el("button", {
        type: "button",
        class: "btn ghost small",
        "data-auth": "sign-in",
        onclick: open
      }, "Sign in"));
    }
    measureHeader();
  }

  function setHidden(node, hide) {
    if (!node) return;
    if (hide) node.setAttribute("hidden", "");
    else node.removeAttribute("hidden");
  }

  function paintNav() {
    var signed = !!current;
    document.body.classList.toggle("is-signed-in", signed);
    var extras = document.querySelectorAll(".nav-extra");
    for (var i = 0; i < extras.length; i++) extras[i].hidden = !signed;
    /* SVG has no HTML hidden property, so the attribute has to be set by hand. */
    setHidden(document.querySelector(".lock-closed"), signed);
    setHidden(document.querySelector(".lock-open"), !signed);
    measureHeader();
  }

  function paint() {
    paintNav();
    paintHeader();
  }

  function applyUser(next) {
    var prev = current;
    current = next === "angelo" || next === "cristian" ? next : "";
    paint();
    if (prev === current) return;
    listeners.slice().forEach(function (fn) {
      try { fn(current); } catch (e) { /* a view error should not break sign-in */ }
    });
  }

  function refresh() {
    var ticket = ++epoch;
    return fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("me");
      return res.json();
    }).then(function (data) {
      if (ticket !== epoch) return;
      applyUser(data && data.authenticated ? data.user : "");
    }).catch(function () {
      if (ticket !== epoch) return;
      applyUser("");
    });
  }

  function showError(message) {
    if (!errorEl) return;
    errorEl.textContent = message || "";
  }

  function paintWho() {
    whoButtons.forEach(function (button) {
      var on = button.getAttribute("data-user") === who;
      button.classList.toggle("is-on", on);
      button.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function paintDots() {
    pinCells.forEach(function (cell, index) {
      cell.classList.toggle("is-filled", index < pin.length);
    });
  }

  function setPin(next) {
    pin = String(next || "").replace(/\D/g, "").slice(0, 6);
    if (pinInput && pinInput.value !== pin) pinInput.value = pin;
    paintDots();
  }

  function paintBusy() {
    if (!layer) return;
    var controls = layer.querySelectorAll("button");
    for (var i = 0; i < controls.length; i++) {
      if (controls[i].classList.contains("who-card") || controls[i].type === "submit" || controls[i].getAttribute("data-pad")) {
        controls[i].disabled = busy;
      }
    }
  }

  function close() {
    if (!layer || layer.hidden) return;
    layer.hidden = true;
    document.body.classList.remove("auth-open");
    busy = false;
    who = "";
    setPin("");
    showError("");
    paintWho();
    paintBusy();
    var back = lastFocus;
    lastFocus = null;
    if (back && document.contains(back) && back.focus) back.focus();
  }

  function open() {
    if (current || !layer) return;
    lastFocus = document.activeElement;
    busy = false;
    who = "";
    setPin("");
    showError("");
    paintWho();
    paintBusy();
    layer.hidden = false;
    document.body.classList.add("auth-open");
    var first = layer.querySelector(".who-card");
    if (first) first.focus();
  }

  function submit(ev) {
    if (ev) ev.preventDefault();
    if (busy) return;
    if (who !== "angelo" && who !== "cristian") {
      showError("Choose Angelo or Cristian.");
      return;
    }
    if (!/^\d{4,6}$/.test(pin)) {
      showError("Enter a 4 to 6 digit PIN.");
      return;
    }
    busy = true;
    paintBusy();
    showError("");
    var sentWho = who;
    var sentPin = pin;
    fetch("/api/auth/login", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ user: sentWho, pin: sentPin })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        return { status: res.status, body: body || {} };
      });
    }).then(function (result) {
      busy = false;
      paintBusy();
      if (result.status === 200 && result.body.authenticated && PEOPLE[result.body.user]) {
        setPin("");
        close();
        epoch += 1;
        applyUser(result.body.user);
        return;
      }
      if (result.status === 429 || result.status === 503 || result.status === 401) {
        showError(result.body.message || "Sign-in did not go through.");
        return;
      }
      showError(result.body.message || "Sign-in did not go through.");
    }).catch(function () {
      busy = false;
      paintBusy();
      showError("Sign-in could not reach the server.");
    });
  }

  function signOut() {
    var ticket = ++epoch;
    fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store"
    }).catch(function () { return null; }).then(function () {
      if (ticket !== epoch) return;
      applyUser("");
    });
  }

  function onKey(ev) {
    if (!layer || layer.hidden) return;
    if (ev.key === "Escape") {
      ev.preventDefault();
      close();
      return;
    }
    if (ev.key === "Tab") {
      var nodes = layer.querySelectorAll("button, input, textarea");
      var list = [];
      for (var i = 0; i < nodes.length; i++) {
        if (!nodes[i].disabled && !nodes[i].hidden) list.push(nodes[i]);
      }
      if (!list.length) return;
      var first = list[0];
      var last = list[list.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
      return;
    }
    if (ev.key === "Enter") {
      if (ev.target && ev.target.closest && ev.target.closest("button")) return;
      ev.preventDefault();
      submit();
      return;
    }
    if (ev.target === pinInput) return;
    if (/^[0-9]$/.test(ev.key)) {
      ev.preventDefault();
      setPin(pin + ev.key);
      showError("");
    } else if (ev.key === "Backspace") {
      ev.preventDefault();
      setPin(pin.slice(0, -1));
      showError("");
    }
  }

  function buildModal() {
    var angelo = el("button", {
      type: "button",
      class: "who-card is-angelo",
      "data-user": "angelo",
      "aria-pressed": "false"
    }, el("span", { class: "avatar", "aria-hidden": "true" }), "Angelo");
    var cristian = el("button", {
      type: "button",
      class: "who-card is-cristian",
      "data-user": "cristian",
      "aria-pressed": "false"
    }, el("span", { class: "avatar", "aria-hidden": "true" }), "Cristian");
    whoButtons = [angelo, cristian];
    whoButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        who = button.getAttribute("data-user");
        paintWho();
        showError("");
      });
    });
    pinCells = [0, 1, 2, 3, 4, 5].map(function () {
      return el("span", { class: "pin-cell", "aria-hidden": "true" });
    });
    pinInput = el("input", {
      class: "pin-capture",
      type: "password",
      inputmode: "numeric",
      maxlength: "6",
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false",
      "aria-label": "PIN, 4 to 6 digits"
    });
    pinInput.addEventListener("input", function () {
      setPin(pinInput.value);
      showError("");
    });
    var pads = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "del", "0", ""].map(function (key) {
      if (!key) return el("span", { class: "pin-gap", "aria-hidden": "true" });
      var label = key === "del" ? "DEL" : key;
      return el("button", {
        type: "button",
        class: key === "del" ? "key-del" : "",
        "data-pad": key,
        "aria-label": key === "del" ? "Delete digit" : "Digit " + key,
        onclick: function () {
          if (key === "del") setPin(pin.slice(0, -1));
          else setPin(pin + key);
          showError("");
        }
      }, label);
    });
    errorEl = el("p", { class: "auth-error", "aria-live": "polite" });
    var form = el("form", {
      class: "auth-sheet panel",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "auth-title",
      onsubmit: submit
    },
      el("div", { class: "hazard", "aria-hidden": "true" }),
      el("div", { class: "auth-body" },
        el("p", { class: "kicker" }, "Sign in"),
        el("h2", { id: "auth-title" }, "Who's signing in?"),
        el("p", { class: "meta" }, "4 to 6 digits."),
        el("div", { class: "who-grid", role: "group", "aria-label": "Who's signing in?" }, angelo, cristian),
        el("div", { class: "pin-row" }, pinCells, pinInput),
        errorEl,
        el("div", { class: "pin-pad", "aria-label": "PIN keypad" }, pads),
        el("div", { class: "auth-actions" },
          el("button", { type: "submit", class: "btn primary" }, "Sign in"),
          el("button", { type: "button", class: "btn", onclick: close }, "Cancel")
        )
      )
    );
    var backdrop = el("div", { class: "auth-backdrop" });
    backdrop.addEventListener("click", close);
    layer = el("div", { class: "auth-layer", hidden: "hidden" }, backdrop, form);
    document.body.append(layer);
  }

  function emptyLog() {
    return { v: 1, items: {} };
  }

  function loadLog(user) {
    if (user !== "angelo" && user !== "cristian") return emptyLog();
    try {
      var raw = JSON.parse(localStorage.getItem(PROGRESS_PREFIX + user) || "null");
      if (!raw || raw.v !== 1 || !raw.items || typeof raw.items !== "object" || Array.isArray(raw.items)) return emptyLog();
      return raw;
    } catch (e) {
      return emptyLog();
    }
  }

  function saveLog(user, log) {
    try { localStorage.setItem(PROGRESS_PREFIX + user, JSON.stringify(log)); }
    catch (e) { /* private mode */ }
  }

  function logMiss(q) {
    if (!current || !q || typeof q.id !== "string" || !q.id) return;
    var log = loadLog(current);
    var prev = log.items[q.id] || {};
    log.items[q.id] = {
      id: q.id,
      misses: (Number(prev.misses) || 0) + 1,
      lastMissed: Date.now(),
      level: q.level || prev.level || "",
      domain: q.domain || prev.domain || "",
      topic: q.topic || prev.topic || "",
      resolved: false
    };
    saveLog(current, log);
  }

  function listMisses() {
    var log = loadLog(current);
    return Object.keys(log.items).map(function (id) { return log.items[id]; }).filter(function (row) {
      return row && typeof row.id === "string";
    }).sort(function (a, b) { return (b.lastMissed || 0) - (a.lastMissed || 0); });
  }

  function resolveMiss(id) {
    if (!current) return;
    var log = loadLog(current);
    if (!log.items[id]) return;
    log.items[id].resolved = true;
    saveLog(current, log);
  }

  function removeMiss(id) {
    if (!current) return;
    var log = loadLog(current);
    delete log.items[id];
    saveLog(current, log);
  }

  function clearMisses() {
    if (!current) return;
    saveLog(current, emptyLog());
  }

  buildModal();
  paint();
  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", measureHeader);
  refresh();

  window.NetaAuth = {
    user: function () { return current; },
    open: open,
    onChange: function (fn) { if (typeof fn === "function") listeners.push(fn); },
    logMiss: logMiss,
    listMisses: listMisses,
    resolveMiss: resolveMiss,
    removeMiss: removeMiss,
    clearMisses: clearMisses
  };
})();

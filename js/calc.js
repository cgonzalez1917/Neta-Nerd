/* Scientific calculator in the style of the TI-30XS MultiView, CLASSIC + DEG.
   Behaviour follows the TI-30XS MultiView guidebook (education.ti.com), not a copy of it.
   Order of operations: Equation Operating System, Classic exponentiation left to right.
   No eval of typed text: tokens, then a small parser. */
var NetaCalc = (function () {
  "use strict";

  var MINUS = "\u2212";
  var TIMES = "\u00d7";
  var DIVI = "\u00f7";
  var SUP = "\u207b\u00b9";
  var SQ = "\u00b2";
  var PI_CHAR = "\u03c0";
  var PI_VALUE = 3.141592654;
  var MAX_LEN = 88;

  function create() {
    return {
      text: "",
      cursor: 0,
      result: "",
      error: "",
      ans: null,
      angle: "DEG",
      notation: "NORM",
      fix: null,
      classic: true,
      second: false,
      mode: false,
      modeRow: 0,
      modeCol: 0,
      history: [],
      hist: -1,
      fresh: false
    };
  }

  function calcFail(message) {
    var err = new Error(message);
    err.calc = message;
    throw err;
  }

  function makePattern(re, build) {
    return { re: re, build: build };
  }

  var PATTERNS = [
    makePattern(/^sin⁻¹\(/, function () { return { k: "fn", name: "asin" }; }),
    makePattern(/^cos⁻¹\(/, function () { return { k: "fn", name: "acos" }; }),
    makePattern(/^tan⁻¹\(/, function () { return { k: "fn", name: "atan" }; }),
    makePattern(/^10\^\(/, function () { return { k: "fn", name: "exp10" }; }),
    makePattern(/^e\^\(/, function () { return { k: "fn", name: "exp" }; }),
    makePattern(/^log\(/, function () { return { k: "fn", name: "log" }; }),
    makePattern(/^ln\(/, function () { return { k: "fn", name: "ln" }; }),
    makePattern(/^sin\(/, function () { return { k: "fn", name: "sin" }; }),
    makePattern(/^cos\(/, function () { return { k: "fn", name: "cos" }; }),
    makePattern(/^tan\(/, function () { return { k: "fn", name: "tan" }; }),
    makePattern(/^√\(/, function () { return { k: "sqrt" }; }),
    makePattern(/^Ans/, function () { return { k: "ans" }; }),
    makePattern(/^\(-\)/, function () { return { k: "neg" }; }),
    makePattern(/^⁻¹/, function () { return { k: "inv" }; }),
    makePattern(/^²/, function () { return { k: "sq" }; }),
    makePattern(/^π/, function () { return { k: "pi" }; }),
    makePattern(/^(?:\d+\.?\d*|\.\d*)(?:E-?\d*)?/, function (raw) { return { k: "num", raw: raw }; }),
    makePattern(/^\+/, function () { return { k: "add" }; }),
    makePattern(/^−/, function () { return { k: "sub" }; }),
    makePattern(/^×/, function () { return { k: "mul" }; }),
    makePattern(/^÷/, function () { return { k: "div" }; }),
    makePattern(/^\^/, function () { return { k: "pow" }; }),
    makePattern(/^\(/, function () { return { k: "lparen" }; }),
    makePattern(/^\)/, function () { return { k: "rparen" }; })
  ];

  function tokenSpans(text) {
    var spans = [];
    var i = 0;
    while (i < text.length) {
      var rest = text.slice(i);
      var found = null;
      var p;
      for (p = 0; p < PATTERNS.length; p++) {
        var match = PATTERNS[p].re.exec(rest);
        if (match && match[0].length) {
          found = { tok: PATTERNS[p].build(match[0]), len: match[0].length };
          break;
        }
      }
      if (!found) {
        spans.push({ start: i, end: i + 1, tok: { k: "bad", raw: text.charAt(i) } });
        i += 1;
        continue;
      }
      spans.push({ start: i, end: i + found.len, tok: found.tok });
      i += found.len;
    }
    return spans;
  }

  function balance(text) {
    var spans = tokenSpans(text);
    var open = 0;
    var i;
    for (i = 0; i < spans.length; i++) {
      var k = spans[i].tok.k;
      if (k === "fn" || k === "sqrt" || k === "lparen") open += 1;
      else if (k === "rparen" && open > 0) open -= 1;
    }
    return open > 0 ? text + new Array(open + 1).join(")") : text;
  }

  function checkRange(n) {
    if (!Number.isFinite(n) || Math.abs(n) >= 1e100) calcFail("OVERFLOW");
    return n;
  }

  function numberValue(raw) {
    if (!/^(?:\d+\.?\d*|\.\d+)(?:E-?\d+)?$/.test(raw)) calcFail("SYNTAX");
    var n = Number(raw);
    if (!Number.isFinite(n)) calcFail("SYNTAX");
    return n;
  }

  function toRad(state, x) {
    if (Math.abs(x) >= 1e10) calcFail("OVERFLOW");
    if (state.angle === "RAD") return x;
    if (state.angle === "GRAD") return x * Math.PI / 200;
    return x * Math.PI / 180;
  }

  function fromRad(state, x) {
    if (state.angle === "RAD") return x;
    if (state.angle === "GRAD") return x * 200 / Math.PI;
    return x * 180 / Math.PI;
  }

  function evalLog(name, x) {
    if (!(x > 0)) calcFail("DOMAIN");
    return checkRange(name === "log" ? Math.log10(x) : Math.log(x));
  }

  function evalAntilog(name, x) {
    return checkRange(name === "exp10" ? Math.pow(10, x) : Math.exp(x));
  }

  function evalTrig(state, name, x) {
    var rad = toRad(state, x);
    var s = Math.sin(rad);
    var c = Math.cos(rad);
    var r;
    if (name === "sin") r = s;
    else if (name === "cos") r = c;
    else {
      if (Math.abs(c) < 1e-12) calcFail("DOMAIN");
      r = s / c;
    }
    return checkRange(r);
  }

  function evalInv(state, name, x) {
    if ((name === "asin" || name === "acos") && (x < -1 || x > 1)) calcFail("DOMAIN");
    var rad = name === "asin" ? Math.asin(x) : name === "acos" ? Math.acos(x) : Math.atan(x);
    if (!Number.isFinite(rad)) calcFail("DOMAIN");
    return checkRange(fromRad(state, rad));
  }

  function evalPow(base, exp) {
    if (base === 0 && exp === 0) calcFail("DOMAIN");
    if (base < 0 && Math.abs(exp - Math.round(exp)) > 1e-9) calcFail("DOMAIN");
    var r = Math.pow(base, base < 0 ? Math.round(exp) : exp);
    return checkRange(r);
  }

  function evaluateExpr(state, text) {
    var tokens = tokenSpans(text).map(function (span) { return span.tok; });
    var pos = 0;

    function peek() { return tokens[pos]; }

    function parseExpr(minBp) {
      var left = parsePrefix();
      for (;;) {
        var t = peek();
        if (!t || t.k === "rparen" || t.k === "bad") break;
        if (t.k === "sq" || t.k === "inv") {
          if (80 < minBp) break;
          pos += 1;
          left = { k: t.k, a: left };
          continue;
        }
        if (t.k === "pow") {
          if (70 < minBp) break;
          pos += 1;
          left = { k: "pow", a: left, b: parseExpr(state.classic ? 71 : 70) };
          continue;
        }
        if (t.k === "mul" || t.k === "div") {
          if (40 < minBp) break;
          var op = t.k;
          pos += 1;
          left = { k: op, a: left, b: parseExpr(41) };
          continue;
        }
        if (t.k === "add" || t.k === "sub") {
          if (20 < minBp) break;
          var low = t.k;
          pos += 1;
          left = { k: low, a: left, b: parseExpr(21) };
          continue;
        }
        if (startsValue(t)) {
          if (40 < minBp) break;
          left = { k: "mul", a: left, b: parseExpr(41) };
          continue;
        }
        break;
      }
      return left;
    }

    function startsValue(t) {
      return t.k === "num" || t.k === "pi" || t.k === "ans" || t.k === "lparen" || t.k === "fn" || t.k === "sqrt" || t.k === "neg";
    }

    function parsePrefix() {
      var t = peek();
      if (!t || t.k === "bad" || t.k === "rparen") calcFail("SYNTAX");
      if (t.k === "neg") {
        pos += 1;
        return { k: "neg", a: parseExpr(61) };
      }
      if (t.k === "fn" || t.k === "sqrt") {
        var kind = t.k;
        var name = t.name;
        pos += 1;
        if (!peek() || peek().k === "rparen") calcFail("SYNTAX");
        var arg = parseExpr(0);
        if (peek() && peek().k === "rparen") pos += 1;
        return { k: kind, name: name, a: arg };
      }
      if (t.k === "lparen") {
        pos += 1;
        if (!peek() || peek().k === "rparen") calcFail("SYNTAX");
        var inner = parseExpr(0);
        if (peek() && peek().k === "rparen") pos += 1;
        return inner;
      }
      if (t.k === "num") {
        pos += 1;
        return { k: "num", raw: t.raw };
      }
      if (t.k === "pi" || t.k === "ans") {
        pos += 1;
        return { k: t.k };
      }
      calcFail("SYNTAX");
    }

    function evalNode(node) {
      if (node.k === "num") return checkRange(numberValue(node.raw));
      if (node.k === "pi") return PI_VALUE;
      if (node.k === "ans") {
        if (state.ans == null) calcFail("SYNTAX");
        return state.ans;
      }
      if (node.k === "neg") return checkRange(-evalNode(node.a));
      if (node.k === "sq") return checkRange(Math.pow(evalNode(node.a), 2));
      if (node.k === "inv") {
        var inv = evalNode(node.a);
        if (inv === 0) calcFail("DIVIDE BY 0");
        return checkRange(1 / inv);
      }
      if (node.k === "pow") return evalPow(evalNode(node.a), evalNode(node.b));
      if (node.k === "mul") return checkRange(evalNode(node.a) * evalNode(node.b));
      if (node.k === "div") {
        var denom = evalNode(node.b);
        if (denom === 0) calcFail("DIVIDE BY 0");
        return checkRange(evalNode(node.a) / denom);
      }
      if (node.k === "add") return checkRange(evalNode(node.a) + evalNode(node.b));
      if (node.k === "sub") return checkRange(evalNode(node.a) - evalNode(node.b));
      if (node.k === "sqrt") {
        var radicand = evalNode(node.a);
        if (radicand < 0) calcFail("DOMAIN");
        return checkRange(Math.sqrt(radicand));
      }
      if (node.k === "fn") {
        var argn = evalNode(node.a);
        if (node.name === "sin" || node.name === "cos" || node.name === "tan") return evalTrig(state, node.name, argn);
        if (node.name === "log" || node.name === "ln") return evalLog(node.name, argn);
        if (node.name === "exp10" || node.name === "exp") return evalAntilog(node.name, argn);
        return evalInv(state, node.name, argn);
      }
      calcFail("SYNTAX");
    }

    if (!tokens.length) calcFail("SYNTAX");
    var node = parseExpr(0);
    if (pos < tokens.length) calcFail("SYNTAX");
    return evalNode(node);
  }

  function sigParts(abs) {
    var sci = abs.toPrecision(10);
    var exp;
    var digits;
    var parts = /^(\d)(?:\.(\d+))?[eE]([+-]?\d+)$/.exec(sci);
    if (parts) {
      exp = Number(parts[3]);
      digits = (parts[1] + (parts[2] || "")).replace(/0+$/, "") || "0";
    } else {
      var rounded = Number(sci);
      if (rounded === 0) return { exp: 0, digits: "0", rounded: 0 };
      exp = Math.floor(Math.log10(rounded));
      var norm = rounded / Math.pow(10, exp);
      if (norm >= 10) { norm /= 10; exp += 1; }
      if (norm < 1) { norm *= 10; exp -= 1; }
      var mant = norm.toPrecision(10);
      var bits = /^(\d)(?:\.(\d+))?/.exec(mant);
      digits = (bits[1] + (bits[2] || "")).replace(/0+$/, "") || "0";
      return { exp: exp, digits: digits, rounded: rounded };
    }
    var roundedSci = Number(sci);
    return { exp: exp, digits: digits, rounded: roundedSci };
  }

  function expText(exp) {
    return (exp < 0 ? MINUS : "") + String(Math.abs(exp));
  }

  function powerText(body, exp) {
    return body + TIMES + "10^" + expText(exp);
  }

  function trimPlain(text) {
    if (text.indexOf(".") < 0) return text;
    return text.replace(/0+$/, "").replace(/\.$/, "");
  }

  function floatNorm(exp, digits) {
    if (exp >= 0) {
      var intLen = exp + 1;
      if (digits.length <= intLen) return digits + new Array(intLen - digits.length + 1).join("0");
      return digits.slice(0, intLen) + "." + digits.slice(intLen);
    }
    return "0." + new Array(-exp).join("0") + digits;
  }

  function formatSci(rounded, exp, fix) {
    var mantissa = rounded / Math.pow(10, exp);
    var body;
    if (fix == null) body = trimPlain(Number(mantissa.toPrecision(10)).toPrecision(10));
    else body = mantissa.toFixed(fix);
    if (Number(body) >= 10) {
      body = fix == null ? "1" : (1).toFixed(fix);
      exp += 1;
    }
    return powerText(body, exp);
  }

  function formatEng(rounded, exp, fix) {
    var shift = ((exp % 3) + 3) % 3;
    var engExp = exp - shift;
    var mantissa = rounded / Math.pow(10, engExp);
    var body;
    if (fix == null) body = trimPlain(Number(mantissa.toPrecision(10)).toPrecision(10));
    else body = mantissa.toFixed(fix);
    if (Number(body) >= 1000) {
      body = fix == null ? trimPlain((Number(body) / 1000).toPrecision(10)) : (Number(body) / 1000).toFixed(fix);
      engExp += 3;
    }
    return powerText(body, engExp);
  }

  function formatResult(value, state) {
    var notation = state && state.notation ? state.notation : "NORM";
    var fix = state && state.fix != null ? state.fix : null;
    if (!Number.isFinite(value) || Object.is(value, -0) || value === 0) {
      return fix == null ? "0" : (0).toFixed(fix);
    }
    var sign = value < 0 ? MINUS : "";
    var parts = sigParts(Math.abs(value));
    if (!parts.rounded) return fix == null ? "0" : sign + (0).toFixed(fix);
    var overflow = parts.exp >= 10 || parts.exp <= -10;
    if (notation === "ENG") return sign + formatEng(parts.rounded, parts.exp, fix);
    if (notation === "SCI" || overflow) return sign + formatSci(parts.rounded, parts.exp, fix);
    if (fix == null) return sign + floatNorm(parts.exp, parts.digits);
    return sign + parts.rounded.toFixed(fix);
  }

  function view(state) {
    var shown = state.hist >= 0 && state.history[state.hist]
      ? state.history[state.hist]
      : null;
    return {
      entry: shown ? shown.text : state.text,
      result: shown ? shown.result : (state.error ? "" : state.result),
      error: shown ? "" : state.error,
      angle: state.angle,
      notation: state.notation,
      fix: state.fix,
      classic: state.classic,
      second: state.second,
      mode: state.mode,
      modeRow: state.modeRow,
      modeCol: state.modeCol,
      ans: state.ans
    };
  }

  function splice(state, chunk) {
    if (state.text.length + chunk.length > MAX_LEN) return;
    state.text = state.text.slice(0, state.cursor) + chunk + state.text.slice(state.cursor);
    state.cursor += chunk.length;
  }

  function numberEnding(state) {
    var spans = tokenSpans(state.text);
    var i;
    for (i = 0; i < spans.length; i++) {
      if (spans[i].tok.k === "num" && spans[i].end === state.cursor) return spans[i];
    }
    return null;
  }

  function numberAround(state) {
    var spans = tokenSpans(state.text);
    var i;
    for (i = 0; i < spans.length; i++) {
      var span = spans[i];
      if (span.tok.k === "num" && span.start < state.cursor && state.cursor < span.end) return span;
    }
    return numberEnding(state);
  }

  function prime(state, mode) {
    if (state.error) {
      state.error = "";
      state.fresh = false;
      return "keep";
    }
    if (mode === "ans" && (state.fresh || state.hist >= 0 || !state.text)) {
      state.hist = -1;
      state.fresh = false;
      state.result = "";
      return "ans";
    }
    if (mode === "replace" && (state.fresh || state.hist >= 0)) {
      state.text = "";
      state.cursor = 0;
      state.hist = -1;
      state.fresh = false;
      state.result = "";
      return "keep";
    }
    if (state.fresh) {
      state.fresh = false;
      state.result = "";
    }
    state.hist = -1;
    state.error = "";
    return "keep";
  }

  var MODE_ROWS = [
    ["deg", "rad", "grad"],
    ["norm", "sci", "eng"],
    ["float", "fix0", "fix1", "fix2", "fix3", "fix4", "fix5", "fix6", "fix7", "fix8", "fix9"],
    ["classic", "mathprint"]
  ];

  function clampMode(state) {
    if (state.modeRow < 0) state.modeRow = 0;
    if (state.modeRow >= MODE_ROWS.length) state.modeRow = MODE_ROWS.length - 1;
    var width = MODE_ROWS[state.modeRow].length;
    if (state.modeCol < 0) state.modeCol = 0;
    if (state.modeCol >= width) state.modeCol = width - 1;
  }

  function redisplay(state) {
    if (state.fresh && state.ans != null && !state.error && state.hist < 0) {
      state.result = formatResult(state.ans, state);
    }
  }

  function setAngle(state, angle) {
    state.angle = angle;
    state.modeRow = 0;
    state.modeCol = angle === "RAD" ? 1 : angle === "GRAD" ? 2 : 0;
  }

  function setNotation(state, notation) {
    state.notation = notation;
    state.modeRow = 1;
    state.modeCol = notation === "SCI" ? 1 : notation === "ENG" ? 2 : 0;
    redisplay(state);
  }

  function setFix(state, fix) {
    state.fix = fix;
    state.modeRow = 2;
    state.modeCol = fix == null ? 0 : fix + 1;
    redisplay(state);
  }

  function setClassic(state, classic) {
    if (classic !== state.classic) {
      state.classic = classic;
      state.history = [];
      state.hist = -1;
    }
    state.modeRow = 3;
    state.modeCol = classic ? 0 : 1;
  }

  function applyHighlighted(state) {
    var key = MODE_ROWS[state.modeRow][state.modeCol];
    if (key === "deg" || key === "rad" || key === "grad") setAngle(state, key.toUpperCase());
    else if (key === "norm" || key === "sci" || key === "eng") setNotation(state, key.toUpperCase());
    else if (key === "float") setFix(state, null);
    else if (/^fix[0-9]$/.test(key)) setFix(state, Number(key.charAt(3)));
    else if (key === "classic") setClassic(state, true);
    else if (key === "mathprint") setClassic(state, false);
  }

  function deleteBefore(state) {
    if (state.cursor <= 0) return;
    var spans = tokenSpans(state.text);
    var i;
    for (i = 0; i < spans.length; i++) {
      var span = spans[i];
      if (span.start < state.cursor && state.cursor <= span.end) {
        if (span.tok.k === "num") {
          state.text = state.text.slice(0, state.cursor - 1) + state.text.slice(state.cursor);
          state.cursor -= 1;
          return;
        }
        state.text = state.text.slice(0, span.start) + state.text.slice(span.end);
        state.cursor = span.start;
        return;
      }
    }
  }

  function moveLeft(state) {
    if (state.cursor <= 0) return;
    var spans = tokenSpans(state.text);
    var i;
    for (i = 0; i < spans.length; i++) {
      var span = spans[i];
      if (span.start < state.cursor && state.cursor <= span.end) {
        state.cursor = span.tok.k === "num" && state.cursor > span.start ? state.cursor - 1 : span.start;
        return;
      }
    }
  }

  function moveRight(state) {
    if (state.cursor >= state.text.length) return;
    var spans = tokenSpans(state.text);
    var i;
    for (i = 0; i < spans.length; i++) {
      var span = spans[i];
      if (span.start <= state.cursor && state.cursor < span.end) {
        state.cursor = span.tok.k === "num" ? state.cursor + 1 : span.end;
        return;
      }
    }
  }

  function historyUp(state) {
    var n = state.history.length;
    if (!n) return;
    if (state.hist < 0) {
      var start = state.fresh ? n - 2 : n - 1;
      state.hist = start < 0 ? 0 : start;
      return;
    }
    if (state.hist > 0) state.hist -= 1;
  }

  function historyDown(state) {
    if (state.hist < 0) return;
    var n = state.history.length;
    var next = state.hist + 1;
    if (next >= n || (state.fresh && next === n - 1)) state.hist = -1;
    else state.hist = next;
  }

  function commit(state) {
    if (state.hist >= 0) {
      var item = state.history[state.hist];
      state.text = item.text;
      state.cursor = state.text.length;
      state.hist = -1;
      state.fresh = false;
      state.result = "";
      state.error = "";
      return;
    }
    if (!state.text) return;
    var balanced = balance(state.text);
    state.text = balanced;
    state.cursor = balanced.length;
    state.second = false;
    try {
      var value = evaluateExpr(state, balanced);
      var shown = formatResult(value, state);
      state.ans = value;
      state.result = shown;
      state.error = "";
      state.fresh = true;
      state.history.push({ text: balanced, result: shown, value: value });
      if (state.history.length > 40) state.history.shift();
    } catch (err) {
      state.error = (err && err.calc) || "SYNTAX";
      state.result = "";
      state.fresh = false;
    }
  }

  var SECOND = { sin: "asin", cos: "acos", tan: "atan", x2: "sqrt", neg: "ans", log: "exp10", ln: "exp" };
  var FN_TEXT = {
    sin: "sin(",
    cos: "cos(",
    tan: "tan(",
    asin: "sin" + SUP + "(",
    acos: "cos" + SUP + "(",
    atan: "tan" + SUP + "(",
    log: "log(",
    ln: "ln(",
    exp10: "10^(",
    exp: "e^("
  };

  function canonical(raw) {
    var key = String(raw == null ? "" : raw);
    var map = {
      ".": "dot", dot: "dot",
      "+": "add", add: "add",
      "-": "sub", sub: "sub", "−": "sub",
      "*": "mul", mul: "mul", "×": "mul",
      "/": "div", div: "div", "÷": "div",
      "^": "pow", pow: "pow",
      "(": "lparen", lparen: "lparen",
      ")": "rparen", rparen: "rparen",
      enter: "enter", "=": "enter",
      del: "del", delete: "del", backspace: "del",
      neg: "neg", "(-)": "neg",
      ee: "ee", EE: "ee",
      pi: "pi", "π": "pi",
      x2: "x2", sq: "x2",
      inv: "inv",
      sqrt: "sqrt",
      sin: "sin", cos: "cos", tan: "tan",
      asin: "asin", acos: "acos", atan: "atan",
      log: "log", ln: "ln", exp10: "exp10", exp: "exp",
      ans: "ans",
      "2nd": "2nd",
      mode: "mode", clear: "clear",
      left: "left", right: "right", up: "up", down: "down",
      deg: "deg", rad: "rad", grad: "grad",
      norm: "norm", sci: "sci", eng: "eng",
      float: "float",
      classic: "classic", mathprint: "mathprint"
    };
    if (map[key]) return map[key];
    if (/^fix[0-9]$/.test(key)) return key;
    if (/^[0-9]$/.test(key)) return key;
    return "";
  }

  function press(state, raw) {
    var key = canonical(raw);
    if (!key) return state;
    if (key === "2nd") {
      state.second = !state.second;
      return state;
    }
    if (state.second) {
      state.second = false;
      if (SECOND[key]) key = SECOND[key];
    }
    if (key === "mode") {
      state.mode = !state.mode;
      if (state.mode) {
        state.modeRow = 0;
        state.modeCol = state.angle === "RAD" ? 1 : state.angle === "GRAD" ? 2 : 0;
      }
      return state;
    }
    if (key === "deg" || key === "rad" || key === "grad") { setAngle(state, key.toUpperCase()); return state; }
    if (key === "norm" || key === "sci" || key === "eng") { setNotation(state, key.toUpperCase()); return state; }
    if (key === "float") { setFix(state, null); return state; }
    if (/^fix[0-9]$/.test(key)) { setFix(state, Number(key.charAt(3))); return state; }
    if (key === "classic") { setClassic(state, true); return state; }
    if (key === "mathprint") { setClassic(state, false); return state; }
    if (state.mode) {
      if (key === "left") state.modeCol -= 1;
      else if (key === "right") state.modeCol += 1;
      else if (key === "up") state.modeRow -= 1;
      else if (key === "down") state.modeRow += 1;
      else if (key === "enter") {
        clampMode(state);
        applyHighlighted(state);
        state.mode = false;
        return state;
      } else if (key === "clear") state.mode = false;
      if (key === "left" || key === "right" || key === "up" || key === "down") clampMode(state);
      return state;
    }
    if (key === "clear") {
      state.error = "";
      state.text = "";
      state.cursor = 0;
      state.result = "";
      state.fresh = false;
      state.hist = -1;
      return state;
    }
    if (key === "enter") { commit(state); return state; }
    if (key === "up") { historyUp(state); return state; }
    if (key === "down") { historyDown(state); return state; }
    if (key === "left" || key === "right") {
      if (state.hist >= 0) {
        var item = state.history[state.hist];
        state.text = item.text;
        state.cursor = state.text.length;
        state.hist = -1;
      }
      state.fresh = false;
      state.result = "";
      state.error = "";
      if (key === "left") moveLeft(state);
      else moveRight(state);
      return state;
    }
    if (key === "del") {
      if (state.hist >= 0) {
        var shown = state.history[state.hist];
        state.text = shown.text;
        state.cursor = state.text.length;
        state.hist = -1;
      }
      state.fresh = false;
      state.result = "";
      state.error = "";
      deleteBefore(state);
      return state;
    }
    if (/^[0-9]$/.test(key)) {
      prime(state, "replace");
      splice(state, key);
      return state;
    }
    if (key === "dot") {
      prime(state, "replace");
      var around = numberAround(state);
      if (around) {
        var raw = state.text.slice(around.start, around.end);
        var rel = state.cursor - around.start;
        var eAt = raw.indexOf("E");
        if (eAt >= 0 && rel > eAt) return state;
        var man = eAt >= 0 ? raw.slice(0, eAt) : raw;
        if (man.indexOf(".") >= 0) return state;
      }
      splice(state, ".");
      return state;
    }
    if (key === "ee") {
      prime(state, "replace");
      var ended = numberEnding(state);
      if (!ended) return state;
      var body = state.text.slice(ended.start, ended.end);
      if (body.indexOf("E") >= 0 || !/\d/.test(body)) return state;
      splice(state, "E");
      return state;
    }
    if (key === "neg") {
      if (!state.error && !state.fresh && state.hist < 0) {
        var exp = numberEnding(state);
        if (exp && /E$/.test(state.text.slice(exp.start, exp.end))) {
          splice(state, "-");
          return state;
        }
      }
      prime(state, "replace");
      splice(state, "(-)");
      return state;
    }
    if (key === "add" || key === "sub" || key === "mul" || key === "div" || key === "pow") {
      var symbol = key === "add" ? "+" : key === "sub" ? MINUS : key === "mul" ? TIMES : key === "div" ? DIVI : "^";
      if (prime(state, "ans") === "ans") {
        state.text = "Ans" + symbol;
        state.cursor = state.text.length;
        return state;
      }
      splice(state, symbol);
      return state;
    }
    if (key === "x2" || key === "inv") {
      var post = key === "x2" ? SQ : SUP;
      if (prime(state, "ans") === "ans") {
        state.text = "Ans" + post;
        state.cursor = state.text.length;
        return state;
      }
      splice(state, post);
      return state;
    }
    if (FN_TEXT[key]) {
      prime(state, "replace");
      splice(state, FN_TEXT[key]);
      return state;
    }
    if (key === "sqrt") {
      prime(state, "replace");
      splice(state, "\u221a(");
      return state;
    }
    if (key === "pi") {
      prime(state, "replace");
      splice(state, PI_CHAR);
      return state;
    }
    if (key === "ans") {
      prime(state, "replace");
      splice(state, "Ans");
      return state;
    }
    if (key === "lparen" || key === "rparen") {
      prime(state, "replace");
      splice(state, key === "lparen" ? "(" : ")");
      return state;
    }
    return state;
  }

  var ui = null;
  var panel = null;
  var obs = null;
  var onKeyDown = null;
  var onResize = null;

  var PAD = [
    ["2nd", "mode", "del", "clear"],
    ["log", "ln"],
    ["pi", "sin", "cos", "tan"],
    ["x2", "inv", "lparen", "rparen"],
    ["pow", "div", "mul", "sub"],
    ["ee", "7", "8", "9"],
    ["neg", "4", "5", "6"],
    ["add", "1", "2", "3"],
    ["enter", "0", "dot"]
  ];

  var KEY_META = {
    "2nd": { label: "2nd", aria: "Second function", cls: "calc-shift" },
    mode: { label: "mode", aria: "Mode" },
    del: { label: "delete", aria: "Delete" },
    clear: { label: "clear", aria: "Clear" },
    log: { label: "log", alt: "10\u02e3", aria: "Common log", aria2: "10 to the power" },
    ln: { label: "ln", alt: "e\u02e3", aria: "Natural log", aria2: "e to the power" },
    pi: { label: PI_CHAR, aria: "Pi" },
    sin: { label: "sin", alt: "sin" + SUP, aria: "Sine", aria2: "Inverse sine" },
    cos: { label: "cos", alt: "cos" + SUP, aria: "Cosine", aria2: "Inverse cosine" },
    tan: { label: "tan", alt: "tan" + SUP, aria: "Tangent", aria2: "Inverse tangent" },
    x2: { label: "x" + SQ, alt: "\u221a", aria: "Square", aria2: "Square root" },
    inv: { label: "x" + SUP, aria: "Reciprocal" },
    lparen: { label: "(", aria: "Left parenthesis" },
    rparen: { label: ")", aria: "Right parenthesis" },
    pow: { label: "^", aria: "Power" },
    div: { label: DIVI, aria: "Divide" },
    mul: { label: TIMES, aria: "Multiply" },
    sub: { label: MINUS, aria: "Subtract" },
    ee: { label: TIMES + "10\u207f", aria: "Times 10 to the n" },
    neg: { label: "(\u2212)", alt: "ans", aria: "Negation", aria2: "Last answer" },
    add: { label: "+", aria: "Add" },
    enter: { label: "enter", aria: "Enter", cls: "calc-enter" },
    dot: { label: ".", aria: "Decimal point" },
    up: { label: "\u25b2", aria: "Previous entry" },
    down: { label: "\u25bc", aria: "Next entry" },
    left: { label: "\u25c4", aria: "Cursor left" },
    right: { label: "\u25ba", aria: "Cursor right" }
  };

  function keyMeta(name) {
    if (KEY_META[name]) return KEY_META[name];
    return { label: name, aria: name };
  }

  function el(tag, attrs) {
    var node = document.createElement(tag);
    var kids = Array.prototype.slice.call(arguments, 2);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value == null || value === false) return;
      if (key === "class") node.className = value;
      else node.setAttribute(key, value);
    });
    kids.forEach(function (kid) {
      if (kid == null) return;
      node.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    });
    return node;
  }

  function paint() {
    if (!panel || !ui) return;
    var face = view(ui);
    var status = panel.querySelector(".calc-status");
    status.replaceChildren();
    panel.classList.toggle("is-mode", !!ui.mode);
    if (ui.second) status.append(el("span", { class: "is-2nd" }, "2nd"));
    status.append(el("span", {}, ui.angle));
    status.append(el("span", {}, ui.notation || "NORM"));
    status.append(el("span", {}, ui.fix == null ? "FLOAT" : "FIX " + ui.fix));
    status.append(el("span", {}, ui.classic ? "CLASSIC" : "MATHPRINT"));
    var entry = panel.querySelector(".calc-entry");
    entry.replaceChildren();
    var caretOn = ui.hist < 0 && !ui.mode;
    var text = face.entry || "";
    var cursor = caretOn ? Math.max(0, Math.min(ui.cursor, text.length)) : text.length;
    entry.append(document.createTextNode(text.slice(0, cursor)));
    if (caretOn) entry.append(el("span", { class: "calc-caret", "aria-hidden": "true" }));
    entry.append(document.createTextNode(text.slice(cursor)));
    entry.scrollLeft = entry.scrollWidth;
    var result = panel.querySelector(".calc-result");
    result.textContent = face.error || face.result || "";
    result.classList.toggle("is-error", !!face.error);
    var keys = panel.querySelector(".calc-keys");
    keys.replaceChildren();
    if (ui.mode) paintMode(keys);
    else paintPad(keys);
    var arrows = panel.querySelectorAll("[data-calc-key='left'], [data-calc-key='right'], [data-calc-key='up'], [data-calc-key='down']");
    Array.prototype.forEach.call(arrows, function (btn) {
      var name = btn.getAttribute("data-calc-key");
      btn.setAttribute("aria-label", ui.mode
        ? (name === "up" || name === "down" ? "Change mode row" : "Change mode column")
        : keyMeta(name).aria);
    });
  }

  function paintPad(keys) {
    PAD.forEach(function (row) {
      var line = el("div", { class: "calc-key-row" });
      row.forEach(function (name) {
        if (!name) return;
        line.append(keyButton(name));
      });
      keys.append(line);
    });
  }

  function keyButton(name) {
    var meta = keyMeta(name);
    var armed = !!(ui.second && meta.alt);
    var cls = "calc-key" + (meta.cls ? " " + meta.cls : "") + (armed ? " is-armed" : "") + (name === "2nd" && ui.second ? " is-on" : "");
    var btn = el("button", {
      type: "button",
      class: cls,
      "data-calc-key": name,
      "aria-label": armed ? meta.aria2 : meta.aria,
      "aria-pressed": name === "2nd" ? (ui.second ? "true" : "false") : null
    });
    if (meta.alt) btn.append(el("span", { class: "calc-alt" }, meta.alt));
    btn.append(el("span", { class: "calc-face" }, armed ? meta.alt : meta.label));
    return btn;
  }

  var MODE_LABELS = [
    [["deg", "DEG"], ["rad", "RAD"], ["grad", "GRAD"]],
    [["norm", "NORM"], ["sci", "SCI"], ["eng", "ENG"]],
    [["float", "FLOAT"], ["fix0", "0"], ["fix1", "1"], ["fix2", "2"], ["fix3", "3"], ["fix4", "4"], ["fix5", "5"], ["fix6", "6"], ["fix7", "7"], ["fix8", "8"], ["fix9", "9"]],
    [["classic", "CLASSIC"], ["mathprint", "MATHPRINT"]]
  ];

  function modeSelected(key) {
    if (key === "deg" || key === "rad" || key === "grad") return ui.angle === key.toUpperCase();
    if (key === "norm" || key === "sci" || key === "eng") return ui.notation === key.toUpperCase();
    if (key === "float") return ui.fix == null;
    if (/^fix[0-9]$/.test(key)) return ui.fix === Number(key.charAt(3));
    if (key === "classic") return !!ui.classic;
    if (key === "mathprint") return !ui.classic;
    return false;
  }

  function paintMode(keys) {
    var box = el("div", { class: "calc-mode", role: "group", "aria-label": "Mode" });
    MODE_LABELS.forEach(function (cells, row) {
      var line = el("div", { class: "calc-mode-row" + (row === 2 ? " is-fix" : "") });
      cells.forEach(function (cell, col) {
        var on = modeSelected(cell[0]);
        var point = ui.modeRow === row && ui.modeCol === col;
        var aria = cell[1];
        if (/^fix[0-9]$/.test(cell[0])) aria = cell[1] + " decimal places";
        if (cell[0] === "float") aria = "Floating decimal";
        line.append(el("button", {
          type: "button",
          class: "calc-key" + (on ? " is-on" : "") + (point ? " is-point" : ""),
          "data-calc-key": cell[0],
          "aria-pressed": on ? "true" : "false",
          "aria-label": aria
        }, cell[1]));
      });
      box.append(line);
    });
    box.append(el("p", { class: "calc-note" }, "One-line entry either way. CLASSIC evaluates 2^3^2 left to right. MATHPRINT evaluates it right to left. Switching those clears history."));
    box.append(el("button", { type: "button", class: "calc-key calc-enter", "data-calc-key": "enter", "aria-label": "Done" }, "Done"));
    keys.append(box);
  }

  function syncButtons() {
    var open = !!panel;
    document.querySelectorAll("[data-calc-open]").forEach(function (btn) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function revealChoices() {
    if (!panel || window.innerWidth > 600) return;
    var limit = panel.getBoundingClientRect().top - 8;
    var nodes = document.querySelectorAll("#app .choice, #app .td-choice");
    if (!nodes.length) return;
    var last = nodes[nodes.length - 1];
    var box = last.getBoundingClientRect();
    if (box.bottom <= limit) return;
    var delta = box.bottom - limit;
    var scroller = last.closest(".td-main");
    if (scroller) scroller.scrollTop += delta;
    else window.scrollBy(0, delta);
  }

  function layoutPanel() {
    if (!panel) return;
    var narrow = window.innerWidth <= 600;
    document.body.classList.toggle("calc-sheet", narrow);
    if (narrow) {
      panel.style.left = "";
      panel.style.top = "";
      panel.style.right = "";
      panel.style.width = "";
    } else if (panel.style.left) {
      var rect = panel.getBoundingClientRect();
      var x = Math.min(Math.max(0, rect.left), Math.max(0, window.innerWidth - rect.width));
      var y = Math.min(Math.max(0, rect.top), Math.max(0, window.innerHeight - rect.height));
      panel.style.left = x + "px";
      panel.style.top = y + "px";
      panel.style.right = "auto";
    }
    var height = Math.ceil(panel.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--calc-pad", height + "px");
    revealChoices();
  }

  function focusables() {
    return Array.prototype.filter.call(panel.querySelectorAll("button"), function (btn) {
      return !btn.disabled;
    });
  }

  function onKey(ev) {
    if (!panel || !ui) return;
    var target = ev.target;
    var sheet = document.getElementById("formula-panel");
    if (sheet && target && sheet.contains(target)) return;
    if (target && !panel.contains(target)) {
      var tag = target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable) return;
    }
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === "Escape") {
      ev.preventDefault();
      ev.stopPropagation();
      close();
      return;
    }
    if (ev.key === "Tab") {
      ev.stopPropagation();
      var items = focusables();
      if (!items.length) { ev.preventDefault(); return; }
      var idx = items.indexOf(document.activeElement);
      if (idx === -1) {
        ev.preventDefault();
        (ev.shiftKey ? items[items.length - 1] : items[0]).focus();
        return;
      }
      if (ev.shiftKey && idx === 0) { ev.preventDefault(); items[items.length - 1].focus(); }
      else if (!ev.shiftKey && idx === items.length - 1) { ev.preventDefault(); items[0].focus(); }
      return;
    }
    var keyMap = {
      Enter: "enter",
      Backspace: "del",
      Delete: "del",
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down",
      "+": "add",
      "-": "sub",
      "*": "mul",
      "/": "div",
      "^": "pow",
      ".": "dot",
      "(": "lparen",
      ")": "rparen",
      _: "neg",
      e: "ee",
      E: "ee",
      p: "pi",
      P: "pi",
      a: "ans",
      A: "ans",
      s: "sin",
      S: "asin",
      c: "cos",
      C: "acos",
      t: "tan",
      T: "atan",
      x: "x2",
      X: "sqrt",
      i: "inv",
      I: "inv",
      m: "mode",
      M: "mode"
    };
    var mapped = keyMap[ev.key];
    if (!mapped && /^[0-9]$/.test(ev.key)) mapped = ev.key;
    ev.stopPropagation();
    if (!mapped) return;
    ev.preventDefault();
    if (mapped === "enter" && target && target.getAttribute && target.getAttribute("data-calc-key") === "close") {
      close();
      return;
    }
    press(ui, mapped);
    paint();
    layoutPanel();
    if (!panel.contains(document.activeElement)) panel.focus();
  }

  function watchPage() {
    var app = document.getElementById("app");
    if (!app) return;
    if (obs) obs.disconnect();
    obs = new MutationObserver(function () {
      if (!panel) return;
      syncButtons();
      revealChoices();
    });
    obs.observe(app, { childList: true, subtree: true });
  }

  function build() {
    panel = el("div", {
      id: "calc-panel",
      class: "calc-panel",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "calc-title",
      tabindex: "-1"
    });
    var bar = el("div", { class: "calc-title", "data-calc-drag": "true" },
      el("span", { id: "calc-title" }, "Scientific calculator (TI-30XS-style)"),
      el("button", { type: "button", "data-calc-key": "close", "aria-label": "Close calculator" }, "Close")
    );
    var screen = el("div", { class: "calc-screen", role: "group", "aria-label": "Calculator display" },
      el("div", { class: "calc-status" }),
      el("div", { class: "calc-entry" }),
      el("div", { class: "calc-result", "aria-live": "polite" })
    );
    var arrows = el("div", { class: "calc-arrows" });
    ["left", "up", "down", "right"].forEach(function (name) { arrows.append(keyButton(name)); });
    var keys = el("div", { class: "calc-keys" });
    panel.append(bar, screen, arrows, keys);
    panel.addEventListener("click", function (ev) {
      var btn = ev.target.closest("button");
      if (!btn || !panel.contains(btn)) return;
      var name = btn.getAttribute("data-calc-key");
      if (name === "close") { close(); return; }
      if (!name || !ui) return;
      press(ui, name);
      paint();
      layoutPanel();
      panel.focus();
    });
    bar.addEventListener("pointerdown", function (ev) {
      if (ev.target.closest("button") || window.innerWidth <= 600) return;
      var originX = ev.clientX;
      var originY = ev.clientY;
      var rect = panel.getBoundingClientRect();
      function move(e) {
        var x = rect.left + (e.clientX - originX);
        var y = rect.top + (e.clientY - originY);
        x = Math.min(Math.max(0, x), Math.max(0, window.innerWidth - rect.width));
        y = Math.min(Math.max(0, y), Math.max(0, window.innerHeight - rect.height));
        panel.style.left = x + "px";
        panel.style.top = y + "px";
        panel.style.right = "auto";
      }
      function up() {
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", up);
      }
      document.addEventListener("pointermove", move);
      document.addEventListener("pointerup", up);
      ev.preventDefault();
    });
    document.documentElement.appendChild(panel);
    paint();
  }

  function open() {
    if (typeof document === "undefined") return;
    if (panel) { panel.focus(); return; }
    if (window.innerWidth <= 600 && window.NetaFormulas && window.NetaFormulas.isOpen && window.NetaFormulas.isOpen()) window.NetaFormulas.close();
    ui = create();
    build();
    document.body.classList.add("calc-open");
    onKeyDown = onKey;
    document.addEventListener("keydown", onKeyDown, true);
    onResize = layoutPanel;
    window.addEventListener("resize", onResize);
    watchPage();
    layoutPanel();
    requestAnimationFrame(function () {
      layoutPanel();
      revealChoices();
    });
    panel.focus();
    syncButtons();
  }

  function close() {
    if (!panel) return;
    if (onKeyDown) document.removeEventListener("keydown", onKeyDown, true);
    if (onResize) window.removeEventListener("resize", onResize);
    if (obs) { obs.disconnect(); obs = null; }
    panel.remove();
    panel = null;
    ui = null;
    onKeyDown = null;
    onResize = null;
    if (typeof document !== "undefined") {
      document.body.classList.remove("calc-open");
      document.body.classList.remove("calc-sheet");
      document.documentElement.style.removeProperty("--calc-pad");
    }
    syncButtons();
  }

  function toggle() {
    if (panel) close();
    else open();
  }

  function isOpen() { return !!panel; }

  return {
    create: create,
    press: press,
    view: view,
    formatResult: formatResult,
    open: open,
    close: close,
    toggle: toggle,
    isOpen: isOpen
  };
})();

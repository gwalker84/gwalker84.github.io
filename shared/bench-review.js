/* Benchmark Review: before a 9 Weeks or Semester test, each student practices the test's standards they are weakest on.
   Used by the student page (/labs/benchmark-review/), the card on Labs home and My Progress (/shared/bench-review-banner.js),
   and the teacher page (/tests/teacher/bench-review/).
   Settings are one saved doc, key "unit:bench-review" (read by anyone with docGet, so it holds no student names):
   { v:1, hours: { "6th": { on, bid, title, area, grade, stds:[...], date:"YYYY-MM-DD", n, since, skip:[hashes] } }, at }
   skip = short hashes of the real test's questions, so review never shows a question that is on the test.
   Scores save like the Practice tab: one row per standard, id "pr:<standard>:<day>", so XP and mastery work with no server change. */
(function () {
  var KEY = "unit:bench-review", CK = "mwBRcfg";
  var HOURS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
  var CTX = /\b(the class|the passage|the students?|in the model|3d model|the model|trial \d|table \d|evidence \d|situation \d|layer [a-e]\b|wave [ab]\b|the cup|the egg|study \d|example \d|choice \d|generation \d|the graph|the data|this passage|the reading|the diagram|the picture|the map below|shown above|shown below)\b/i;

  function url() { return window.RESULTS_URL || ""; }
  function post(d) { return fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) }).then(function (r) { return r.json(); }); }
  function day(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  /* short hash of a question's text (FNV-1a), the same on every page */
  function hash(t) {
    t = String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  }
  function stds(s) { return String(s || "").split(/[,;]\s*|\s+(?=[5-8A-Z]{1,3}\.)/).map(function (x) { return x.trim(); }).filter(Boolean); }

  /* settings: cached for 5 minutes in this tab so pages don't ask the server on every load */
  function cfg(fresh) {
    if (!fresh) { try { var c = JSON.parse(sessionStorage.getItem(CK) || "null"); if (c && Date.now() - c.t < 3e5) return Promise.resolve(c.doc); } catch (e) {} }
    if (!url()) return Promise.resolve(null);
    return post({ action: "docGet", key: KEY }).then(function (j) {
      var doc = j && j.ok ? j.doc : null; try { sessionStorage.setItem(CK, JSON.stringify({ t: Date.now(), doc: doc })); } catch (e) {} return doc;
    });
  }
  /* the review for an hour, or null when it is off, has no standards, or the test day has passed */
  function forHour(doc, hour) {
    var h = doc && doc.hours && doc.hours[hour]; if (!h || !h.on || !h.stds || !h.stds.length) return null;
    if (h.date && h.date < day()) return null;
    return h;
  }
  function daysLeft(date) { if (!date) return null; var a = new Date(date + "T12:00:00"), b = new Date(); b.setHours(12, 0, 0, 0); return Math.round((a - b) / 864e5); }
  function when(date) {
    if (!date) return ""; var n = daysLeft(date), d = new Date(date + "T12:00:00");
    var s = d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    return n === 0 ? "today" : n === 1 ? "tomorrow (" + s + ")" : s + " (" + n + " days)";
  }

  /* question banks: the unit review banks plus the worksheet questions for the test's subject and grades */
  var LOADED = {};
  function files(area, g) {
    if (area === "ss") return ["/tests/data/" + ({ 5: "us5", 6: "geo6", 7: "east7", 8: "us8" })[g] + ".js", "/geography/worksheets/data/g" + g + ".js"];
    if (area === "ela") return ["/tests/data/ela.js", "/ela/worksheets/data/g" + g + ".js"];
    if (area === "math") return ["/tests/data/math.js", "/math/worksheets/data/g" + g + ".js"];
    return ["/tests/data/g" + g + ".js", "/virtual-labs/worksheets/data/g" + g + ".js"];
  }
  function script(src) {
    if (LOADED[src]) return LOADED[src];
    return LOADED[src] = new Promise(function (ok) { var s = document.createElement("script"); s.src = src; s.onload = s.onerror = function () { ok(); }; document.head.appendChild(s); });
  }
  function loadBank(area, list, grade) {
    var gs = []; [String(grade || "")].concat(list.map(function (s) { return String(s).charAt(0); })).forEach(function (g) { if (/^[5-8]$/.test(g) && gs.indexOf(g) < 0) gs.push(g); });
    if (!gs.length) gs = ["6"];
    var srcs = []; gs.forEach(function (g) { files(area, g).forEach(function (f) { if (srcs.indexOf(f) < 0) srcs.push(f); }); });
    return Promise.all(srcs.map(script));
  }
  /* every usable question for one standard: { t, ch:[correct, wrong...], why, h, exact } (correct answer first) */
  function pool(std, skip) {
    var out = [], seen = {}, sk = {}; (skip || []).forEach(function (h) { sk[h] = 1; });
    function add(m, why, exact) {
      if (!m || m.length < 4 || !m[0] || !m[1]) return; var h = hash(m[0]); if (seen[h] || sk[h] || CTX.test(m[0])) return; seen[h] = 1;
      out.push({ t: String(m[0]), ch: m.slice(1, 5).map(String), why: why || "", h: h, exact: exact });
    }
    (window.WS || []).forEach(function (w) { if (w.std === std) (w.mc || []).forEach(function (m) { add(m, "", 2); }); });
    (window.UNITS || []).forEach(function (u) {
      var ss = stds(u.s); if (ss.indexOf(std) < 0) return;
      (u.mc || []).concat(u.bonus ? [u.bonus] : []).forEach(function (m) { if (m && m.length >= 5) add(m, m[5] || "", ss.length === 1 ? 1 : 0); });
    });
    return out;
  }

  /* order the test's standards: scored below 70% (lowest first), then not started, then proficient, then mastered */
  function order(list, mm) {
    var rank = function (s) { var m = mm && mm[s]; if (!m) return [1, 0]; if (m.pct < 70) return [0, m.pct]; if (m.pct < 85) return [2, m.pct]; return [3, m.pct]; };
    return list.slice().sort(function (a, b) { var x = rank(a), y = rank(b); return x[0] - y[0] || x[1] - y[1] || list.indexOf(a) - list.indexOf(b); });
  }
  function ready(list, mm) { return list.filter(function (s) { return mm && mm[s] && mm[s].pct >= 70; }).length; }

  /* questions seen before on this device (per student), so new rounds show new questions first */
  function seenKey(name) { return "mwBRSeen|" + String(name || "").toLowerCase(); }
  function seen(name) { try { return JSON.parse(localStorage.getItem(seenKey(name)) || "[]"); } catch (e) { return []; } }
  function markSeen(name, hs) { try { var s = seen(name).concat(hs); localStorage.setItem(seenKey(name), JSON.stringify(s.slice(-600))); } catch (e) {} }

  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* one round: n questions spread over the weakest standards (about 5 per standard) */
  /* avoid: standards the student just did, moved to the back so rounds take turns */
  function round(h, mm, name, avoid) {
    var n = Math.max(5, Math.min(30, Number(h.n) || 15)), per = 5, k = Math.max(1, Math.round(n / per));
    var ord = order(h.stds, mm), old = {};
    if (avoid && avoid.length && ord.length > k) ord = ord.filter(function (s) { return avoid.indexOf(s) < 0; }).concat(ord.filter(function (s) { return avoid.indexOf(s) >= 0; })); seen(name).forEach(function (x) { old[x] = 1; });
    var pools = {}; ord.forEach(function (s) {
      var p = shuf(pool(s, h.skip)); p.sort(function (a, b) { return (old[a.h] ? 1 : 0) - (old[b.h] ? 1 : 0) || b.exact - a.exact; }); pools[s] = p; });
    var pick = ord.filter(function (s) { return pools[s].length; }).slice(0, k);
    var qs = [], i = 0, guard = 0;
    while (qs.length < n && pick.length && guard < n * 10) { var s = pick[i % pick.length], q = pools[s].shift(); if (q) qs.push(Object.assign({ std: s }, q)); i++; guard++;
      if (i % pick.length === 0 && pick.every(function (x) { return !pools[x].length; })) { var more = ord.filter(function (x) { return pick.indexOf(x) < 0 && pools[x].length; })[0]; if (!more) break; pick.push(more); } }
    return shuf(qs).map(function (q) { var o = shuf([0, 1, 2, 3].slice(0, q.ch.length)); return { std: q.std, t: q.t, ch: o.map(function (j) { return q.ch[j]; }), ok: o.indexOf(0), why: q.why, h: q.h }; });
  }

  window.MW_BR = { KEY: KEY, HOURS: HOURS, cfg: cfg, forHour: forHour, day: day, daysLeft: daysLeft, when: when, hash: hash, loadBank: loadBank, pool: pool,
    order: order, ready: ready, round: round, markSeen: markSeen, post: post, clear: function () { try { sessionStorage.removeItem(CK); } catch (e) {} } };
})();

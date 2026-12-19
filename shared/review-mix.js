/* Walker Labs daily review mix: picks each student's Daily Dive questions from what they missed before.
   Order: up to 3 questions they got wrong (on unit tests, or saved by a game or practice on this device) that are due again,
   then their weakest standards, then one "keep it sharp" question on a standard they have mastered, then fill.
   Needs /shared/explain.js (MWExplain). Everything here runs in the browser; the server only gets the dive's score as before. */
(function () {
  if (window.MWReview) return;
  var E = function () { return window.MWExplain; };
  /* unit tests whose questions can be asked again alone (science and social studies unit tests) */
  var FILES = { g5: "g5", g6: "g6", g7: "g7", g8: "g8", geo6: "geo6", east7: "east7", us5: "us5", us8: "us8" };
  var loaded = {};
  function fileFor(id) { var m = String(id || "").match(/^(g[5-8]|geo6|east7|us5|us8)-/); return m ? FILES[m[1]] : ""; }
  function load(f) {
    if (loaded[f]) return loaded[f];
    return loaded[f] = new Promise(function (res) {
      if ((window.UNITS || []).some(function (u) { return fileFor(u.id) === f; })) return res();
      var x = document.createElement("script"); x.src = "/tests/data/" + f + ".js"; x.onload = x.onerror = function () { res(); }; document.head.appendChild(x);
    });
  }
  function unit(id) { return (window.UNITS || []).filter(function (u) { return u.id === id; })[0] || null; }
  function day(at) { var d = new Date(at); return isNaN(d) ? "" : d.toLocaleDateString(undefined, { month: "short", day: "numeric" }); }
  function shuf(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* questions missed on the best try of each unit test, rebuilt from "#3, #12" in the results */
  async function testMisses(its) {
    var out = [], want = [];
    Object.keys(its || {}).forEach(function (k) {
      var it = its[k], f = fileFor(it.id); if (!f || it.excused || it.pending || !/#\d/.test(it.missed || "")) return;
      want.push(it); load(f);
    });
    await Promise.all(want.map(function (it) { return load(fileFor(it.id)); }));
    want.forEach(function (it) {
      var U = unit(it.id); if (!U) return;
      var nums = (String(it.missed).split(";")[0].match(/#(\d+)/g) || []).map(function (x) { return +x.slice(1); });
      var fibA = (U.fib || []).map(function (f) { return String(f[1]).split("|")[0]; });
      nums.forEach(function (n) {
        var t, ch, why = "";
        if (n >= 1 && n <= Math.min(10, (U.mc || []).length)) { var m = U.mc[n - 1]; t = m[0]; ch = m.slice(1, 5); why = m[5] || ""; }
        else if (n >= 11 && U.fib && U.fib[n - 11]) { /* fill in the blank becomes a choice between this unit's fill-in answers */
          var fb = U.fib[n - 11], a = fibA[n - 11], others = fibA.filter(function (x) { return x && x.toLowerCase() !== a.toLowerCase(); });
          if (others.length < 3) return;
          var r = seeded(U.id + n); t = "Fill in the blank: " + String(fb[0]).replace(/_{2,}/g, "______"); ch = [a].concat(shuf(others, r).slice(0, 3)); why = "";
        } else return;
        if (E().CTX.test(t)) return;
        out.push({ h: E().hash(t), t: t, ch: ch, why: why, std: U.s, from: U.t + " test", at: it.last, tag: "🔁 You missed this on the " + U.t + " test" + (day(it.last) ? " (" + day(it.last) + ")" : "") });
      });
    });
    return out;
  }
  function seeded(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = (h + 0x6D2B79F5) | 0; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* o: { s: student, its, mm: mastery, pool: dive questions [{id, std:[], m:[q, correct, w, w, w, why], from}], n, seed, title(std) }
     returns [{id, std, t, ch:[correct...], why, from, tag, rv}] with the right answer first (the dive shuffles the choices) */
  async function pick(o) {
    var n = o.n || 5, r = seeded(o.seed || Date.now()), Ex = E(), s = o.s, bx = Ex.boxes(s), used = {}, out = [];
    var add = function (q) { var h = q.h || Ex.hash(q.t); if (used[h] || out.length >= n) return false; used[h] = 1; out.push(q); return true; };
    /* 1. missed questions that are due: oldest box first, then oldest miss */
    var missed = [];
    try { missed = (await testMisses(o.its)).filter(function (q) { return Ex.due(q.h, s, bx); }); } catch (e) {}
    Ex.list(s).forEach(function (q) { if (Ex.due(q.h, s, bx) && !missed.some(function (x) { return x.h === q.h; })) missed.push({ h: q.h, t: q.t, ch: q.ch, why: q.why, std: q.std, from: q.from, at: q.at, tag: "🔁 You missed this in " + q.from + (day(q.at + "T12:00") ? " (" + day(q.at + "T12:00") + ")" : "") }); });
    missed = shuf(missed, r).sort(function (a, b) { return ((bx[a.h] || {}).b | 0) - ((bx[b.h] || {}).b | 0) || String(a.at).localeCompare(String(b.at)); });
    var cap = Math.min(3, n - 2);
    missed.forEach(function (q) { if (out.length < cap) add({ h: q.h, id: "rv:" + q.h, std: q.std, t: q.t, ch: q.ch, why: q.why, from: q.from, tag: q.tag, rv: q.h }); });
    /* 2. weakest standards this student has scores on, one question each */
    var pool = shuf(o.pool || [], r), mm = o.mm || {}, title = o.title || function (c) { return c; };
    var inPool = function (c) { return pool.some(function (q) { return q.std.indexOf(c) >= 0; }); };
    var weak = Object.keys(mm).filter(function (c) { return mm[c].pct < 85 && inPool(c); }).sort(function (a, b) { return mm[a].pct - mm[b].pct; });
    var fromStd = function (c, tag) { var q = pool.filter(function (x) { return x.std.indexOf(c) >= 0 && !used[Ex.hash(x.m[0])]; })[0]; if (!q) return false;
      return add({ id: q.id, std: q.std.join(", "), t: q.m[0], ch: q.m.slice(1, 5), why: q.m[5] || "", from: q.from, tag: tag }); };
    weak.forEach(function (c) { if (out.length < n - 1) fromStd(c, "🎯 Weak spot: " + c + (title(c) && title(c) !== c ? " " + title(c) : "") + " (" + mm[c].pct + "%)"); });
    /* 3. one question on something mastered, so it stays sharp */
    var strong = shuf(Object.keys(mm).filter(function (c) { return mm[c].pct >= 85 && inPool(c); }), r);
    for (var i = 0; i < strong.length && out.length < n; i++) if (fromStd(strong[i], "✨ Keep it sharp: you've mastered " + strong[i])) break;
    /* 4. more missed questions if there are lots, then new questions on standards they've worked on, then anything */
    missed.forEach(function (q) { if (out.length < n) add({ h: q.h, id: "rv:" + q.h, std: q.std, t: q.t, ch: q.ch, why: q.why, from: q.from, tag: q.tag, rv: q.h }); });
    var worked = pool.filter(function (q) { return q.std.some(function (c) { return mm[c]; }); });
    worked.concat(pool).forEach(function (q) { if (out.length < n) add({ id: q.id, std: q.std.join(", "), t: q.m[0], ch: q.m.slice(1, 5), why: q.m[5] || "", from: q.from, tag: "🧭 Something new to try" }); });
    return out.map(function (q) { delete q.h; return q; });
  }
  window.MWReview = { pick: pick, testMisses: testMisses, fileFor: fileFor };
})();

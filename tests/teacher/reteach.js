/* Auto reteach: students who score under your cutoff on a quiz get practice on the standards they missed, assigned for you.
   No server update needed. Needs tt.js (signed in). Loads /shared/xp.js and /shared/catalog.js itself when a page doesn't have them.
   Settings are saved with docSave as "unit:reteach-cfg". Student quiz pages read them (docGet), so they hold no names:
   cfg = {v:1, on, cut, kinds:{qb,test,bench,lq,et}, max, days, since, done:{hash: "YYYY-MM-DD"}}
   Reteach assignments are normal assignments for named students, with a note that starts "Reteach practice on ".
   RT.cfg(), RT.save(cfg), RT.scan(), RT.assign(list), RT.check({assign}), RT.log(), RT.auto() */
(function () {
  var KEY = "unit:reteach-cfg", NOTE = "Reteach practice on ", LAST = "mwReteachLast";
  var DEF = { v: 1, on: false, cut: 70, kinds: { qb: true, test: false, bench: false, lq: false, et: false }, max: 2, days: 3, since: "", done: {} };
  var KINDS = [["qb", "Quiz Builder quizzes (weekly and vocab quizzes)"], ["test", "Unit tests and vocab tests"], ["bench", "9 Weeks tests"], ["lq", "Live Class Quiz games"], ["et", "Exit tickets"]];
  var TYPE = { "Unit test": "Unit test", "Vocab test": "Vocab test", "Worksheet": "Worksheet", "Vocab sheet": "Vocab sheet", "Escape room": "Escape room", "Lab": "Lab", "Explorer": "Explorer", "Review": "Review" };
  var CFG = null;

  function nk(n) { var p = String(n || "").toLowerCase().replace(/[^a-z' -]/g, " ").trim().split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1] : p[0] || ""; }
  function gOf(v) { return (String(v || "").match(/[5-8]/) || [""])[0]; }
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function schoolDaysAhead(n) { var d = new Date(); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() > 0 && d.getDay() < 6) n--; } return ymd(d); }
  function hash(s) { var h = 5381; s = String(s); for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function itemKey(r) { return r.area + "|" + (r.id || r.test) + "|" + nk(r.name) + "|" + r.hour; }
  function blank(v) { return v === "" || v == null; }
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { no(new Error("Could not load " + src)); }; document.head.appendChild(s); }); }
  async function deps() {
    if (!window.MW_XP) await script("/shared/xp.js");
    if (!window.MW_CAT) await script("/shared/catalog.js");
  }
  function kindOf(id) {
    id = String(id || "");
    if (/^(wq|vocabq)-/.test(id)) return "qb";
    var t = window.MW_XP.typeOf(id);
    return t === "Test" || t === "Vocab test" ? "test" : t === "9 Weeks test" ? "bench" : t === "Live quiz" ? "lq" : t === "Exit ticket" ? "et" : "";
  }
  function clean(c) {
    c = Object.assign({}, DEF, c || {}); c.kinds = Object.assign({}, DEF.kinds, c.kinds || {}); c.done = c.done && typeof c.done === "object" ? c.done : {};
    c.cut = Math.max(1, Math.min(100, Math.round(Number(c.cut)) || 70)); c.max = Math.max(1, Math.min(4, Math.round(Number(c.max)) || 2)); c.days = Math.max(0, Math.min(10, Math.round(Number(c.days)) || 0));
    return c;
  }
  async function cfg(fresh) {
    if (CFG && !fresh) return CFG;
    var j = await TT.api({ action: "docGet", key: KEY });
    CFG = clean(j && j.ok ? j.doc : null); return CFG;
  }
  async function save(c) {
    c = clean(c);
    /* keep the done list small: drop marks older than 75 days */
    var old = ymd(new Date(Date.now() - 75 * 864e5)); Object.keys(c.done).forEach(function (k) { if (c.done[k] < old) delete c.done[k]; });
    var j = await TT.api({ action: "docSave", key: KEY, title: "Auto reteach settings", doc: c });
    if (!j.ok) throw new Error(j.error === "action" ? "the server needs an update" : j.error);
    CFG = c; return c;
  }

  /* question numbers on a Quiz Builder quiz -> standard (same numbering as /shared/quiz.js) */
  var QD = {};
  async function quizMap(id) {
    if (QD[id] !== undefined) return QD[id];
    var j = await TT.api({ action: "docGet", key: "unit:" + id }).catch(function () { return null; }), Q = j && j.ok && j.doc && Array.isArray(j.doc.q) ? j.doc : null;
    if (!Q) return (QD[id] = null);
    var MC = [], MA = [], FB = [], map = {}, n = 0;
    Q.q.forEach(function (x) {
      if (x.t === "mc" && Array.isArray(x.c) && x.c.length >= 2) MC.push(x.s || "");
      else if (x.t === "fib" && x.a) FB.push(x.s || "");
      else if (x.t === "match" && Array.isArray(x.p) && x.p.length >= 2) MA.push({ s: x.s || "", n: x.p.filter(function (r) { return r && r[0] && r[1]; }).length });
    });
    MC.forEach(function (s) { map[++n] = s; });
    MA.forEach(function (g) { for (var i = 0; i < g.n; i++) map[++n] = g.s; });
    FB.forEach(function (s) { map[++n] = s; });
    return (QD[id] = { map: map, s: Q.s || "", t: Q.t || "" });
  }

  /* find students under the cutoff who haven't had reteach for that quiz yet */
  async function scan(opt) {
    opt = opt || {}; await deps();
    var X = window.MW_XP, c = await cfg(true);
    var areas = TT.areas(), calls = areas.map(function (a) { return TT.api({ action: "gb", area: a }); });
    calls.push(TT.api({ action: "assignments" }));
    var r = await Promise.all(calls), rows = [];
    areas.forEach(function (a, i) { if (!r[i].ok) throw new Error(r[i].error); rows = rows.concat(r[i].rows); });
    var asg = r[areas.length].ok ? r[areas.length].items : [];
    var since = opt.since || c.since || "", floor = new Date(Date.now() - 30 * 864e5).toISOString();
    if (since < floor) since = floor;
    /* every student's rows, for "already did it" checks */
    var byStu = {}; rows.forEach(function (x) { var k = nk(x.name) + "|" + x.hour; (byStu[k] = byStu[k] || []).push(x); });
    /* each quiz a student turned in, all tries together */
    var G = {};
    rows.forEach(function (x) { if (!x.name || !c.kinds[kindOf(x.id)]) return; var k = itemKey(x); (G[k] = G[k] || []).push(x); });
    var out = [], under = 0;
    for (var k in G) {
      var rs = G[k].sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); }), first = rs[0], L = rs[rs.length - 1];
      if (String(first.at) < since) continue;
      if (c.done[hash(k)] && !opt.all) continue;
      var best = null, wait = false;
      rs.forEach(function (x) { if (X.pending(x)) { wait = true; return; } var s = X.scoreOf(x); if (s === null) return; if (best === null || s > best) best = s; });
      if (best === null || best >= c.cut) continue;
      under++;
      /* which standards: the missed questions on a Quiz Builder quiz, otherwise the test's standards (weakest first for this student) */
      var stds = {}, kind = kindOf(first.id), Lw = rs.filter(function (x) { return !X.pending(x); }).sort(function (a, b) { return X.scoreOf(b) - X.scoreOf(a); })[0] || L;
      if (kind === "qb") {
        var qm = await quizMap(first.id);
        if (qm) (String(Lw.missed || "").match(/#\d+/g) || []).forEach(function (m) { var s = X.codes(qm.map[m.slice(1)])[0]; if (s) stds[s] = (stds[s] || 0) + 1; });
      }
      var skey = nk(first.name) + "|" + first.hour, mine = byStu[skey] || [], its = X.items(mine), mm = X.mastery(its);
      if (!Object.keys(stds).length) X.codes(first.standards).forEach(function (s) { stds[s] = 1 + (mm[s] ? (100 - mm[s].pct) / 100 : 0.5); });
      var grade = gOf(first.grade), list = Object.keys(stds).sort(function (a, b) { return stds[b] - stds[a] || ((mm[a] || {}).pct || 0) - ((mm[b] || {}).pct || 0); });
      var picks = [];
      list.forEach(function (s) {
        if (picks.length >= c.max) return;
        var prac = X.practice(s, grade).filter(function (p) { return (p.a || "sci") === first.area && p.k && p.h; });
        if (!prac.length) return;
        /* already practiced this standard after the quiz (from the quiz page's links or on their own): skip it */
        if (mine.some(function (x) { return String(x.at) > String(first.at) && prac.some(function (p) { return p.k === x.id; }); })) return;
        var given = function (p) { return asg.some(function (a) { return a.key === p.k && (a.students && a.students.length ? a.students.some(function (n) { return nk(n) === nk(first.name); }) : (a.hours || []).indexOf(first.hour) >= 0); }); };
        var pick = prac.find(function (p) { return !its[p.k] && !given(p); }) || prac.find(function (p) { return !its[p.k]; }) || null;
        if (pick) picks.push({ s: s, item: pick });
      });
      out.push({ key: k, name: first.name, hour: first.hour, grade: grade, area: first.area, id: first.id, title: first.test || first.id, score: Math.round(best), at: first.at, wait: wait, picks: picks });
    }
    out.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
    return { list: out, under: under, cfg: c };
  }
  function shortTitle(t) { t = String(t || "your quiz").replace(/\s+/g, " ").trim(); return t.length > 80 ? t.slice(0, 77) + "…" : t; }

  /* make the assignments: one per practice item, for every student who needs it after the same quiz */
  async function assign(list) {
    var c = await cfg(true), today = ymd(new Date()), due = c.days ? schoolDaysAhead(c.days) : "", groups = {}, marks = [];
    list.forEach(function (x) {
      if (!x.picks.length) return;
      x.picks.forEach(function (p) {
        var gk = x.id + "|" + p.s + "|" + p.item.k;
        var g = groups[gk] || (groups[gk] = { title: p.item.t, type: TYPE[p.item.y] || "Link", area: p.item.a || "sci", link: p.item.h, key: p.item.k, grade: String(p.item.g || x.grade), hours: [], students: [], start: today, due: due,
          note: NOTE + p.s + " after " + shortTitle(x.title) + "." });
        if (g.students.indexOf(x.name) < 0) g.students.push(x.name);
        if (g.hours.indexOf(x.hour) < 0) g.hours.push(x.hour);
      });
      marks.push(x.key);
    });
    var items = Object.keys(groups).map(function (k) { return groups[k]; });
    for (var i = 0; i < items.length; i += 100) {
      var j = await TT.api({ action: "addAssignments", items: items.slice(i, i + 100) });
      if (!j.ok) throw new Error(j.error);
    }
    if (marks.length) { var c2 = await cfg(true); marks.forEach(function (k) { c2.done[hash(k)] = today; }); await save(c2); }
    return { assignments: items.length, students: list.filter(function (x) { return x.picks.length; }).length };
  }
  /* scan and (when asked) assign; students with nothing left to practice are marked so they aren't checked again */
  async function check(o) {
    o = o || {};
    var s = await scan(o), ready = s.list.filter(function (x) { return x.picks.length && !x.wait; }), none = s.list.filter(function (x) { return !x.picks.length && !x.wait; });
    var res = { found: s.list, assigned: null };
    if (o.assign && ready.length) res.assigned = await assign(ready);
    if (o.assign && none.length) { var c = await cfg(true); none.forEach(function (x) { c.done[hash(x.key)] = ymd(new Date()); }); await save(c); }
    try { localStorage.setItem(LAST, String(Date.now())); } catch (e) {}
    return res;
  }
  /* everything auto reteach assigned (from the assignment list) */
  async function log() {
    var j = await TT.api({ action: "assignments" }); if (!j.ok) throw new Error(j.error);
    return j.items.filter(function (a) { return String(a.note || "").indexOf(NOTE) === 0; }).sort(function (a, b) { return String(b.created).localeCompare(String(a.created)); });
  }

  /* runs quietly on teacher pages: at most every 15 minutes, only when auto reteach is on */
  async function auto() {
    try {
      var last = Number(localStorage.getItem(LAST) || 0); if (Date.now() - last < 15 * 60 * 1000) return null;
      var c = await cfg(true); if (!c.on) return null;
      try { localStorage.setItem(LAST, String(Date.now())); } catch (e) {}
      var r = await check({ assign: true });
      if (r.assigned && r.assigned.students) toast("🎯 Auto reteach gave practice to " + r.assigned.students + " student" + (r.assigned.students === 1 ? "" : "s") + " who scored under " + c.cut + "%.", "/tests/teacher/reteach/");
      return r;
    } catch (e) { return null; }
  }
  function toast(txt, link) {
    var t = document.createElement("div"); t.setAttribute("role", "status");
    t.style.cssText = "position:fixed;right:16px;bottom:80px;z-index:60;max-width:min(420px,calc(100vw - 32px));background:#1f2a44;color:#fff;border-radius:14px;padding:12px 16px;box-shadow:0 10px 30px #0005;font:600 15px/1.4 Lexend,system-ui,sans-serif;display:flex;gap:12px;align-items:center;flex-wrap:wrap";
    t.innerHTML = '<span style="flex:1;min-width:200px"></span><a style="color:#ffd86b;font-weight:700" href="' + link + '">See who →</a><button type="button" aria-label="Close" style="background:none;border:0;color:#fff;font-size:20px;min-height:0;padding:0 4px;cursor:pointer">×</button>';
    t.querySelector("span").textContent = txt; t.querySelector("button").onclick = function () { t.remove(); };
    document.body.appendChild(t); setTimeout(function () { if (t.isConnected) t.remove(); }, 20000);
  }
  window.RT = { cfg: cfg, save: save, scan: scan, assign: assign, check: check, log: log, auto: auto, KINDS: KINDS, NOTE: NOTE, nk: nk, deps: deps, hash: hash };
})();

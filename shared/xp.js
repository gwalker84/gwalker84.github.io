/* Walker Labs XP, levels, badges, and standard mastery.
   Used by My Progress (/labs/progress/), the teacher Mastery page and the Gradebook.
   The XP rules match xpItem_ in the Apps Script (tests/teacher/apps-script.txt), which ranks the class leaderboards. */
(function () {
  var STD_RE = /\b[5-8]\.(?:[A-Z]{2,4}\d\.\d+|\d+(?:\.\d+)?)\b/g;
  function codes(s) { return (String(s || "").match(STD_RE) || []).filter(function (c, i, a) { return a.indexOf(c) === i; }); }

  /* The score that counts: the teacher's score when there is one. null = excused. */
  function scoreOf(r) {
    var a = r.adj; if (a === "EX" || a === "ex") return null;
    var n = Number(a !== "" && a != null ? a : (r.score !== "" && r.score != null ? r.score : r.total));
    return isFinite(n) ? Math.max(0, Math.min(110, n)) : 0;
  }
  /* turned in, waiting for the teacher's grade: a Question of the Day answer or a written-only exit ticket with no score yet */
  function pending(r) { return (r.adj === "" || r.adj == null) && (r.score === "" || r.score == null) && (r.total === "" || r.total == null) && /^(qotd|et|cb|sf):/.test(String(r.id || "")); }
  function typeOf(id) {
    id = String(id || "");
    if (id.indexOf("lab:/explorers/") === 0) return "Explorer";
    var P = [["lab:", "Lab"], ["esc:", "Escape room"], ["ws:", "Worksheet"], ["sheet:", "Vocab sheet"], ["qotdq:", "QOTD quiz"], ["qotd:", "Question of the Day"], ["lq:", "Live quiz"], ["bench:", "9 Weeks test"], ["ls:", "Lesson sheet"], ["gb:", "Grade"], ["pr:", "Practice"], ["et:", "Exit ticket"], ["cb:", "Choice board"], ["sf:", "Science fair"]];
    for (var i = 0; i < P.length; i++) if (id.indexOf(P[i][0]) === 0) return P[i][1];
    return /vocab/i.test(id) ? "Vocab test" : "Test";
  }
  function xpItem(id, sc, r) {
    id = String(id || "");
    if (id.indexOf("lab:") === 0) return 10 + Math.min(20, 2 * (Number(r.mc) || 0));
    if (id.indexOf("esc:") === 0) return 50;
    if (id.indexOf("ws:") === 0) return 15 + Math.round(sc * 0.25);
    if (id.indexOf("sheet:") === 0) return 20;
    if (id.indexOf("qotdq:") === 0) return 10 + Math.round(sc * 0.3);
    if (id.indexOf("qotd:") === 0) return 15;
    if (id.indexOf("lq:") === 0) return 10 + Math.round(sc * 0.4);
    if (id.indexOf("bench:") === 0) return 30 + Math.round(sc * 0.7);
    if (id.indexOf("ls:") === 0) return 15 + Math.round(sc * 0.15);
    if (id.indexOf("gb:") === 0) return 10 + Math.round(sc * 0.3);
    if (id.indexOf("pr:") === 0) return 5 + Math.round(sc * 0.15);
    if (id.indexOf("et:") === 0) return 10 + Math.round(sc * 0.15);
    return 20 + Math.round(sc * 0.6);
  }
  /* one entry per item: { key: {id, title, type, best, xp, tries, first, last, scores[], std[], adj } }
     The item's score is the best try (a worksheet's is its first scored turn-in), unless the teacher entered a score in the Gradebook: then the teacher's score counts. */
  function items(rows) {
    var cat = catMap(), g = {};
    rows.slice().sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); }).forEach(function (r) { var k = r.id || r.test; (g[k] = g[k] || []).push(r); });
    var m = {};
    Object.keys(g).forEach(function (k) {
      var rs = g[k], r0 = rs[rs.length - 1];
      var it = m[k] = { id: r0.id, title: String(r0.test || ""), type: typeOf(r0.id), best: null, xp: 0, tries: rs.length, first: rs[0].at, last: r0.at, scores: [], std: [], missed: "", excused: false, area: r0.area, adj: "", note: "" };
      rs.forEach(function (r) {
        var c = codes(r.standards); if (!c.length && cat[r.id]) c = codes(cat[r.id].s);
        c.forEach(function (s) { if (it.std.indexOf(s) < 0) it.std.push(s); });
        var sc = pending(r) ? null : scoreOf(r); if (sc !== null && (r.adj === "" || r.adj == null)) it.scores.push(sc);
      });
      var t = null; rs.forEach(function (r) { if (r.adj !== "" && r.adj != null) t = r; });
      if (t) { it.adj = t.adj; it.note = t.note || ""; var sc = scoreOf(t); if (sc === null) { it.excused = true; return; } it.best = sc; it.xp = xpItem(t.id, sc, t); it.missed = t.missed || ""; return; }
      var wait = false, first1 = it.type === "Worksheet";
      rs.forEach(function (r) { if (pending(r)) { wait = true; var x0 = xpItem(r.id, 0, r); if (x0 > it.xp) it.xp = x0; return; } /* same XP as the server gives it */
        var sc = scoreOf(r); if (sc === null) return;
        if (first1 && it.best !== null) return; /* worksheets: the first scored turn-in is the grade (Dec 2026) */
        var x = xpItem(r.id, sc, r); if (x > it.xp) it.xp = x; if (it.best === null || sc >= it.best) { it.best = sc; it.missed = r.missed || ""; } });
      if (wait && it.best === null) it.pending = true; /* turned in, not graded yet: no score, counts in no average */
    });
    return m;
  }
  function totalXP(its) { var t = 0; for (var k in its) t += its[k].xp; return t; }
  function need(L) { return 50 * L * (L - 1); } /* XP needed to reach level L */
  function level(xp) { var L = 1; while (need(L + 1) <= xp) L++; return L; }
  var TITLES = ["Lab Rookie", "Curious Explorer", "Lab Assistant", "Junior Scientist", "Field Researcher", "Scientist", "Senior Scientist", "Lead Investigator", "Lab Director", "Walker Labs Legend"];
  function title(L) { return TITLES[Math.min(L, TITLES.length) - 1]; }

  /* ---------- mastery ---------- */
  /* Each item tagged with a standard counts once (its best score). Tests and 9 Weeks tests count double.
     Labs and explorers count only when they have checks; completion-only sheets do not count. */
  var WEIGHT = { "Test": 2, "Vocab test": 1, "9 Weeks test": 2, "Worksheet": 1, "Live quiz": 1, "Lab": 0.5, "Explorer": 0.5, "Grade": 1, "QOTD quiz": 0.5, "Practice": 0.5, "Exit ticket": 1 };
  function mastery(its) {
    var m = {};
    for (var k in its) {
      var it = its[k], w = WEIGHT[it.type]; if (!w || it.best === null || !it.std.length) continue;
      if ((it.type === "Lab" || it.type === "Explorer") && !/checks correct/.test(it.missed) ) continue;
      if ((it.type === "Lab" || it.type === "Explorer") && /No checks answered/.test(it.missed)) continue;
      it.std.forEach(function (s) { var x = m[s] || (m[s] = { sum: 0, w: 0, n: 0, items: [] }); x.sum += it.best * w; x.w += w; x.n++; x.items.push(it); });
    }
    for (var s in m) m[s].pct = Math.round(m[s].sum / m[s].w);
    return m;
  }
  function band(p) {
    if (p == null) return { k: "none", t: "Not started", c: "#94a3b8" };
    if (p >= 85) return { k: "m", t: "Mastered", c: "#1a9850" };
    if (p >= 70) return { k: "p", t: "Proficient", c: "#66bd63" };
    if (p >= 50) return { k: "d", t: "Developing", c: "#f2b632" };
    return { k: "b", t: "Beginning", c: "#e8603c" };
  }

  /* ---------- catalog helpers (needs /shared/catalog.js) ---------- */
  var CM = null;
  function catMap() { if (CM) return CM; CM = {}; (window.MW_CAT || []).forEach(function (c) { if (c.k) CM[c.k] = c; }); return CM; }
  /* the standards a grade works on, in pacing-guide order when we have it */
  function gradeStandards(grade, area) {
    var out = [], add = function (s) { if (s && out.indexOf(s) < 0 && s.charAt(0) === String(grade)) out.push(s); };
    var P = window.MW_PACE || {}, keys = area === "ss" ? ["ss" + grade] : ["sci" + grade];
    keys.forEach(function (k) { (P[k] && P[k].weeks || []).forEach(function (w) { (w.s || []).forEach(function (s) { codes(s).forEach(add); }); }); });
    (window.MW_CAT || []).forEach(function (c) { if (String(c.g) === String(grade) && (c.a || "sci") === area && c.y !== "Review") codes(c.s).forEach(add); });
    return out;
  }
  function stdTitle(s) {
    var T = window.MW_STDT || {}; if (T[s]) return T[s];
    var c = (window.MW_CAT || []).find(function (x) { return x.y === "Unit test" && codes(x.s).indexOf(s) >= 0; });
    if (c) return c.ut || String(c.t).replace(/ — Unit Test$/, "");
    var w = (window.MW_CAT || []).find(function (x) { return x.y === "Worksheet" && x.s === s; });
    return w ? String(w.t).replace(/^.*?Worksheet \d+:\s*/, "") : "";
  }
  /* practice links for a standard: worksheets 1-4, explorer, lab, review */
  function practice(s, grade) {
    var order = { "Worksheet": 1, "Explorer": 2, "Lab": 3, "Review": 4, "Escape room": 5 };
    return (window.MW_CAT || []).filter(function (c) { return order[c.y] && codes(c.s).indexOf(s) >= 0 && (!grade || String(c.g) === String(grade)); })
      .sort(function (a, b) { return order[a.y] - order[b.y] || String(a.t).localeCompare(String(b.t), undefined, { numeric: true }); });
  }

  /* ---------- badges ---------- */
  function wk(iso) { var d = new Date(iso); return isNaN(d) ? "" : d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function bestStreak(its) {
    var days = {}; for (var k in its) [its[k].first, its[k].last].forEach(function (a) { var d = new Date(a); if (!isNaN(d) && d.getDay() > 0 && d.getDay() < 6) { d.setHours(12, 0, 0, 0); days[d.getTime()] = 1; } });
    var ts = Object.keys(days).map(Number).sort(function (a, b) { return a - b; }), best = 0, run = 0, prev = 0;
    ts.forEach(function (t) { var d = new Date(prev), gap = prev ? Math.round((t - prev) / 864e5) : 0; var next = prev ? (d.getDay() === 5 ? 3 : 1) : 0; run = prev && gap === next ? run + 1 : 1; if (run > best) best = run; prev = t; });
    return best;
  }
  /* ex (optional): Daily Dive and aquarium numbers from My Progress:
     { dives, diveStreak, diveBest, perfectDives, fish, fishKinds, legendary, decos }.
     Other features add their own badges with MW_XP.addBadges(fn): fn(ctx) returns [{icon, name, how, got, group}],
     where ctx = { its, rows, ex }. Then fire window "mwbadges" so open pages count them again. */
  var HOOKS = [];
  function addBadges(fn) { if (typeof fn === "function" && HOOKS.indexOf(fn) < 0) HOOKS.push(fn); }
  function badges(its, rows, classPts, goalsDone, siteStreak, ex) { /* siteStreak: best daily streak from /shared/tracker.js (named so it does not hide bestStreak() above) */
    var list = [], arr = Object.keys(its).map(function (k) { return its[k]; });
    var cnt = function (f) { return arr.filter(f).length; };
    var tests = cnt(function (i) { return /^(Test|Vocab test|9 Weeks test)$/.test(i.type) && i.best !== null; });
    var aces = cnt(function (i) { return /^(Test|Vocab test|9 Weeks test)$/.test(i.type) && i.best >= 100; });
    var honor = cnt(function (i) { return /^(Test|Vocab test|9 Weeks test)$/.test(i.type) && i.best >= 90; });
    var esc = cnt(function (i) { return i.type === "Escape room"; });
    var labs = cnt(function (i) { return i.type === "Lab" || i.type === "Explorer"; });
    var ws = cnt(function (i) { return i.type === "Worksheet"; });
    var vs = cnt(function (i) { return i.type === "Vocab sheet"; });
    var qd = cnt(function (i) { return i.type === "Question of the Day"; });
    var lqWin = (rows || []).some(function (r) { return /^lq:/.test(r.id) && /^Place 1 of ([2-9]|\d\d)/.test(r.missed || ""); });
    var lqTop3 = (rows || []).some(function (r) { return /^lq:/.test(r.id) && /^Place [123] of ([4-9]|\d\d)/.test(r.missed || ""); });
    var comeback = arr.some(function (i) { return i.scores.length > 1 && Math.max.apply(null, i.scores.slice(1)) - i.scores[0] >= 20; });
    var mm = mastery(its), mastered = Object.keys(mm).filter(function (s) { return mm[s].pct >= 85; }).length;
    var streak = bestStreak(its), all = arr.length;
    var B = [
      ["🚀", "First Steps", "Turn in your first piece of work.", all >= 1],
      ["📝", "Test Taker", "Finish 5 tests.", tests >= 5],
      ["💯", "Perfect Score", "Score 100 on a test.", aces >= 1],
      ["🏅", "Honor Roll", "Score 90 or higher on 5 tests.", honor >= 5],
      ["🔐", "Escape Artist", "Escape your first escape room.", esc >= 1],
      ["🗝️", "Master Escapist", "Escape 5 different escape rooms.", esc >= 5],
      ["🔬", "Lab Rat", "Work in 10 different labs or explorers.", labs >= 10],
      ["🧪", "Mad Scientist", "Work in 25 different labs or explorers.", labs >= 25],
      ["📄", "Worksheet Warrior", "Turn in 10 worksheets.", ws >= 10],
      ["📖", "Word Wizard", "Turn in 5 vocab sheets.", vs >= 5],
      ["❓", "Daily Thinker", "Answer 5 Questions of the Day.", qd >= 5],
      ["🎯", "Standard Setter", "Master 3 standards (85% or higher).", mastered >= 3],
      ["👑", "Standards Champion", "Master 10 standards.", mastered >= 10],
      ["🔥", "On a Roll", "Turn in work 5 school days in a row.", streak >= 5],
      ["📈", "Comeback Kid", "Retake something and raise your score by 20 points.", comeback],
      ["🥉", "Podium", "Finish top 3 in a live class quiz (4 or more players).", lqTop3],
      ["🏆", "Quiz Champion", "Win a live class quiz.", lqWin],
      ["🙌", "Team Player", "Earn 10 class points from Mr. Walker.", (classPts || 0) >= 10],
      ["🌟", "Class Hero", "Earn 50 class points from Mr. Walker.", (classPts || 0) >= 50],
      ["🏁", "Goal Getter", "Finish a goal you set on My Progress.", (goalsDone || 0) >= 1],
      ["🚀", "Unstoppable", "Finish 5 goals.", (goalsDone || 0) >= 5],
      ["🔥", "Streak Master", "Use Walker Labs 10 school days in a row.", (siteStreak || 0) >= 10],
      ["☄️", "Unbreakable", "Use Walker Labs 20 school days in a row.", (siteStreak || 0) >= 20]
    ];
    B.forEach(function (b) { list.push({ icon: b[0], name: b[1], how: b[2], got: !!b[3], group: "Work & tests" }); });
    var E = ex || {}, n = function (v) { return Number(v) || 0; }, dBest = Math.max(n(E.diveBest), n(E.diveStreak));
    [
      ["🤿", "First Dive", "Finish your first Daily Dive.", n(E.dives) >= 1],
      ["🌊", "Deep Diver", "Finish 25 Daily Dives.", n(E.dives) >= 25],
      ["🐋", "Ocean Explorer", "Finish 75 Daily Dives.", n(E.dives) >= 75],
      ["💎", "Perfect Dive", "Get 5 out of 5 on a Daily Dive.", n(E.perfectDives) >= 1],
      ["🌟", "Sharp Shooter", "Get 5 out of 5 on 10 Daily Dives.", n(E.perfectDives) >= 10],
      ["🔥", "Hot Streak", "Do the Daily Dive 3 school days in a row.", dBest >= 3],
      ["🔥", "On Fire", "Do the Daily Dive 5 school days in a row.", dBest >= 5],
      ["☄️", "Blazing Diver", "Do the Daily Dive 10 school days in a row.", dBest >= 10],
      ["🌋", "Unstoppable Diver", "Do the Daily Dive 20 school days in a row.", dBest >= 20],
      ["🎣", "First Catch", "Catch your first fish.", n(E.fish) >= 1],
      ["🐠", "Fish Collector", "Catch 10 different kinds of fish. It unlocks a frog for your tank.", n(E.fishKinds) >= 10],
      ["🦈", "Legendary Angler", "Catch a legendary fish.", n(E.legendary) >= 1],
      ["🪸", "Tank Decorator", "Win 5 tank decorations.", n(E.decos) >= 5]
    ].forEach(function (b) { list.push({ icon: b[0], name: b[1], how: b[2], got: !!b[3], group: "Daily Dive & aquarium" }); });
    var ctx = { its: its, rows: rows || [], ex: E };
    HOOKS.forEach(function (fn) { try { (fn(ctx) || []).forEach(function (b) { if (b && b.name && !list.some(function (x) { return x.name === b.name; })) list.push({ icon: b.icon || "🏅", name: String(b.name), how: String(b.how || ""), got: !!b.got, group: b.group || "Collections" }); }); } catch (e) {} });
    return list;
  }

  window.MW_XP = { codes: codes, scoreOf: scoreOf, pending: pending, typeOf: typeOf, xpItem: xpItem, items: items, totalXP: totalXP, need: need, level: level, title: title,
    mastery: mastery, band: band, gradeStandards: gradeStandards, stdTitle: stdTitle, practice: practice, badges: badges, addBadges: addBadges, catMap: catMap };
})();

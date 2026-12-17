/* Class data for the Missing Work board and Progress Reports (needs tt.js, /shared/xp.js, /shared/catalog.js).
   CD.load() gets results (both subjects the teacher can see), rosters, assignments, and class points.
   A tracked assignment is missing when it is due before today, the student is in its hour (or named on it),
   and there is no result with its ID (an excused score in the Gradebook counts as done). */
(function () {
  var X = window.MW_XP;
  var HOURS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
  var GM = window.MW_GRADED; /* graded.js: default graded types + the assignments he moved in the Gradebook */
  var GRADED = GM ? GM.TYPES : ["Test", "Vocab test", "9 Weeks test", "Worksheet", "Vocab sheet", "Live quiz", "Grade", "Lesson sheet", "Question of the Day", "QOTD quiz", "Exit ticket", "Choice board"];
  function isGraded(it) { return GM ? GM.itemGraded(it) : GRADED.indexOf(it.type) >= 0; }
  function nk(n) { var p = String(n || "").toLowerCase().replace(/[^a-z' -]/g, " ").trim().split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1] : p[0] || ""; }
  function gOf(v) { return (String(v || "").match(/[5-8]/) || [""])[0]; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  var D = null;
  async function load() {
    var areas = TT.areas(), calls = areas.map(function (a) { return TT.api({ action: "gb", area: a }); });
    calls.push(TT.api({ action: "roster" }), TT.api({ action: "assignments" }), TT.api({ action: "ptList" }).catch(function () { return { ok: false }; }), GM ? GM.load().catch(function () { return null; }) : null);
    var r = await Promise.all(calls), rows = [];
    areas.forEach(function (a, i) { if (!r[i].ok) throw new Error(r[i].error); rows = rows.concat(r[i].rows); });
    var ro = r[areas.length], as = r[areas.length + 1], pt = r[areas.length + 2];
    if (!as.ok) throw new Error(as.error);
    D = { areas: areas, rows: rows, roster: ro.ok ? ro.roster : [], asg: as.items, pts: pt && pt.ok ? pt.rows : [], eq: pt && pt.ok ? pt.eq : {}, coinsPer: pt && pt.ok ? pt.coinsPer : 10, ptOn: !!(pt && pt.ok) };
    D.eqK = {}; Object.keys(D.eq).forEach(function (k) { var i = k.lastIndexOf("|"); D.eqK[nk(k.slice(0, i)) + "|" + k.slice(i + 1)] = D.eq[k]; });
    /* index results by student */
    D.byStu = {}; rows.forEach(function (x) { var k = nk(x.name) + "|" + x.hour; (D.byStu[k] = D.byStu[k] || []).push(x); });
    return D;
  }
  /* students for an hour ("" = all) and grade ("" = all) from the roster plus anyone with work */
  function students(hour, grade) {
    var S = {};
    function add(name, h, g) { var k = nk(name) + "|" + h; if (!S[k]) S[k] = { k: k, name: name, hour: h, grade: gOf(g) }; else if (!S[k].grade) S[k].grade = gOf(g); return S[k]; }
    D.roster.forEach(function (s) { if ((!hour || s.hour === hour) && (!grade || gOf(s.grade) === grade)) add(s.name, s.hour, s.grade); });
    D.rows.forEach(function (x) { if ((!hour || x.hour === hour) && (!grade || gOf(x.grade) === grade)) add(x.name, x.hour, x.grade); });
    return Object.keys(S).map(function (k) { return S[k]; }).sort(function (a, b) { return HOURS.indexOf(a.hour) - HOURS.indexOf(b.hour) || last(a.name).localeCompare(last(b.name)) || a.name.localeCompare(b.name); });
  }
  function last(n) { var p = String(n).trim().split(/\s+/); return p[p.length - 1]; }
  function rowsOf(s) { return D.byStu[s.k] || []; }
  function sameName(a, b) { return nk(a) === nk(b); }
  /* assignments this student was given, that are tracked and due before today (or by `until`) */
  function dueFor(s, until) {
    var t = until || today();
    return D.asg.filter(function (a) {
      if (!a.key || !a.due || a.due >= t) return false;
      if (a.start && a.start > t) return false;
      return a.students && a.students.length ? a.students.some(function (n) { return sameName(n, s.name); }) : (a.hours || []).indexOf(s.hour) >= 0;
    });
  }
  function missing(s, until) {
    var its = X.items(rowsOf(s));
    return dueFor(s, until).filter(function (a) { return !its[a.key]; });
  }
  function points(s) { var list = D.pts.filter(function (p) { return nk(p.name) + "|" + p.hour === s.k; }); return { total: list.reduce(function (t, p) { return t + p.pts; }, 0), list: list }; }
  window.CD = { eq: function (s) { return D && D.eqK[s.k] || null; }, load: load, students: students, rowsOf: rowsOf, missing: missing, dueFor: dueFor, points: points, nk: nk, gOf: gOf, today: today, HOURS: HOURS, GRADED: GRADED, isGraded: isGraded, data: function () { return D; } };
})();

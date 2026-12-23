/* Walker Labs Comeback Questions: a daily warm-up made of the questions each student missed before.
   Where the questions come from (every subject):
     - unit tests: the questions missed on the best try (from the student's results, so it follows them to any device)
     - worksheets: the multiple choice, fill in the blank and vocabulary questions missed on the first turn-in (also from the results)
     - games, practice and the Daily Dive: the questions they saved on this device (MWExplain list)
   How a question comes back: a few days after the miss (setting "first", 2 by default). Right on the first try: back in 3 days,
   then in 7 days, then it is retired (3 right in a row). Wrong, or right only on the second try: back the next day.
   The answer is never shown (worksheet and test answer keys stay private). A wrong pick is crossed out and they get one more try.
   Saving: one results row a day, id "pr:comeback:YYYY-MM-DD", updated in place as they answer (sid starts with "lab-").
     Practice = Not graded; standards "Comeback Questions" has no code, so it never changes mastery. XP and Lab Coins come from the
     usual pr: rule (5 + 15% of the score, up to 20 a day). Its "missed" column holds the answers: "+abc" right, "~abc" right on the
     second try, "-abc" wrong (abc = question code), so the comeback schedule is the same on every device.
   Mr. Walker's settings: doc "unit:comeback" {v:1, off, n (questions a day), first (days before the first comeback)} (no server file).
   window.MWComeback = { KEY, DEF, clean, load, setCfg, cfg, build, record, pickToday, add, summary, ymd, addDays, parseRow } */
(function () {
  if (window.MWComeback) return;
  var KEY = "unit:comeback", CK = "mwCbCfg", DEF = { v: 1, off: false, n: 5, first: 2 }, GAP = [1, 3, 7], RETIRE = 3;
  var CFG = clean(null);
  function clean(d) {
    d = d && typeof d === "object" ? d : {};
    var n = Math.round(+d.n), f = Math.round(+d.first);
    return { v: 1, off: !!d.off, n: n >= 3 && n <= 10 ? n : DEF.n, first: f >= 1 && f <= 7 ? f : DEF.first };
  }
  function ymd(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function pd(s) { var p = String(s).slice(0, 10).split("-"); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1, 12); }
  function addDays(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return ymd(d); }
  function dayOf(at) { if (!at) return ""; if (/^\d{4}-\d\d-\d\d$/.test(at)) return at; var d = new Date(at); return isNaN(d) ? "" : ymd(d); }
  function nice(s) { try { return pd(s).toLocaleDateString(undefined, { month: "short", day: "numeric" }); } catch (e) { return s; } }
  function ls(k, v) { try { if (v === undefined) { var x = localStorage.getItem(k); return x == null ? null : JSON.parse(x); } if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }
  function who() { var s = ls("mwStudent"); return s && s.name && s.hour ? s : null; }
  function sk(s) { return String(s.name).toLowerCase().replace(/\s+/g, " ").trim() + "|" + s.hour; }
  function strip(t) { return String(t == null ? "" : t).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim(); }
  function hash(t) { if (window.MWExplain) return MWExplain.hash(t); t = String(t || "").toLowerCase().replace(/\s+/g, " ").trim(); var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  var CTX = /\b(the|this|these) (diagram|picture|graph|table|chart|map below|map above|image|photo|story|poem|data table|model shown)\b|\b(shown (above|below)|above\?|below\?|in the (box|figure))\b/i;
  function seeded(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h = (h + 0x6D2B79F5) | 0; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuf(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(a) { var seen = {}; return a.filter(function (x) { x = String(x); var k = x.toLowerCase(); if (!x || seen[k]) return false; seen[k] = 1; return true; }); }

  /* ---------- settings ---------- */
  function load(fresh) {
    var c = ls(CK); if (!fresh && c && Date.now() - c.t < 3e5) { CFG = clean(c.doc); return Promise.resolve(CFG); }
    var u = window.RESULTS_URL; if (!u || !window.fetch) return Promise.resolve(CFG);
    return fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "docGet", key: KEY }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.ok) { CFG = clean(j.doc); ls(CK, { t: Date.now(), doc: CFG }); } return CFG; })
      .catch(function () { return CFG; });
  }
  function setCfg(d) { CFG = clean(d); ls(CK, { t: Date.now(), doc: CFG }); return CFG; }

  /* ---------- data files ---------- */
  var got = {};
  function script(src) {
    if (got[src]) return got[src];
    return got[src] = new Promise(function (res) { var x = document.createElement("script"); x.src = src; var t = setTimeout(res, 12000); x.onload = x.onerror = function () { clearTimeout(t); res(); }; document.head.appendChild(x); });
  }
  function testFile(id) {
    id = String(id || ""); var m = id.match(/^(g[5-8]|geo6|east7|us5|us8)-/); if (m) return m[1];
    if (/^math[5-8]-/.test(id)) return "math"; if (/^ela[5-8]-/.test(id)) return "ela"; return "";
  }
  function unit(id) { return (window.UNITS || []).filter(function (u) { return u.id === id; })[0] || null; }
  /* worksheet id -> [data file, edit area, subject label] */
  function sheetInfo(id) {
    id = String(id || ""); var m;
    if ((m = id.match(/^ss-([5-8])-/))) return ["/geography/worksheets/data/g" + m[1] + ".js", "ss", "/geography/worksheets/ws/?id="];
    if ((m = id.match(/^ma-([5-8])-/))) return ["/math/worksheets/data/g" + m[1] + ".js", "math", "/math/worksheets/ws/?id="];
    if ((m = id.match(/^ela-([5-8])-/))) return ["/ela/worksheets/data/g" + m[1] + ".js", "ela", "/ela/worksheets/ws/?id="];
    if ((m = id.match(/^([5-8])-[a-z]/))) return ["/virtual-labs/worksheets/data/g" + m[1] + ".js", "sci", "/virtual-labs/worksheets/ws/?id="];
    return null;
  }
  function sheet(id) { return (window.WS || []).filter(function (w) { return w.id === id; })[0] || null; }

  /* ---------- where missed questions come from ---------- */
  function q(t, ch, o) {
    t = strip(t); ch = uniq((ch || []).map(strip)).slice(0, 4);
    if (!t || ch.length < 2 || CTX.test(t)) return null;
    return { h: hash(t), t: t.slice(0, 400), ch: ch, std: o.std || "", from: o.from || "", at: o.at || "", kind: o.kind || "", link: o.link || "", area: o.area || "", wid: o.wid || "" };
  }
  async function fromTests(its) {
    var want = [], out = [];
    Object.keys(its || {}).forEach(function (k) { var it = its[k], f = testFile(it.id); if (f && !it.excused && !it.pending && /#\d/.test(it.missed || "")) want.push([it, f]); });
    await Promise.all(want.map(function (w) { return script("/tests/data/" + w[1] + ".js"); }));
    want.forEach(function (w) {
      var it = w[0], U = unit(it.id); if (!U) return;
      var nums = (String(it.missed).split(";")[0].match(/#(\d+)/g) || []).map(function (x) { return +x.slice(1); });
      var fibA = (U.fib || []).map(function (f) { return String(f[1]).split("|")[0]; }), at = dayOf(it.last);
      var o = { std: U.s, from: "the " + U.t + " test", at: at, kind: "test", link: "" };
      nums.forEach(function (n) {
        var x = null;
        if (n >= 1 && n <= Math.min(10, (U.mc || []).length)) { var m = U.mc[n - 1]; x = q(m[0], m.slice(1, 5), o); }
        else if (n >= 11 && U.fib && U.fib[n - 11]) {
          var a = fibA[n - 11], others = uniq(fibA.filter(function (y) { return y && y.toLowerCase() !== String(a).toLowerCase(); }));
          if (others.length >= 2) x = q("Fill in the blank: " + String(U.fib[n - 11][0]).replace(/_{2,}/g, "______"), [a].concat(shuf(others, seeded(U.id + n)).slice(0, 3)), o);
        }
        if (x) out.push(x);
      });
    });
    return out;
  }
  async function fromSheets(its) {
    var want = [], out = [];
    Object.keys(its || {}).forEach(function (k) { var it = its[k], id = String(it.id || ""); if (!/^ws:/.test(id) || it.excused || it.pending) return;
      var inf = sheetInfo(id.slice(3)), m = /Missed:\s*(.*)$/.exec(it.missed || ""); if (inf && m && !/^none/.test(m[1])) want.push([it, inf, m[1]]); });
    await Promise.all(want.map(function (w) { return script(w[1][0]); }));
    want.forEach(function (w) {
      var it = w[0], id = String(it.id).slice(3), W = sheet(id); if (!W) return;
      var miss = w[2], at = dayOf(it.first || it.last);
      var o = { std: W.std, from: "Worksheet " + W.n + ": " + strip(W.t), at: at, kind: "ws", link: w[1][2] + encodeURIComponent(id), area: w[1][1], wid: id };
      var mcN = ((/MC ([\d,]+)/.exec(miss) || [])[1] || "").split(",").map(Number).filter(Boolean);
      var fbN = ((/Blanks ([\d,]+)/.exec(miss) || [])[1] || "").split(",").map(Number).filter(Boolean);
      var vW = /Vocab: (.*)$/.exec(miss); vW = vW ? vW[1].split(/\s*·\s*/)[0] : "";
      var r = seeded(id);
      mcN.forEach(function (n) { var m = (W.mc || [])[n - 1]; if (m) { var x = q(m[0], m.slice(1, 5), o); if (x) { x.wq = ["mc", n - 1]; out.push(x); } } });
      var bank = uniq((W.fib || []).map(function (f) { return f[1]; }).concat(W.bk || []));
      fbN.forEach(function (n) { var f = (W.fib || [])[n - 1]; if (!f) return; var others = bank.filter(function (b) { return String(b).toLowerCase() !== String(f[1]).toLowerCase(); });
        if (others.length < 2) return; var x = q("Fill in the blank: " + String(f[0]).replace(/_{2,}/g, "______"), [f[1]].concat(shuf(others, r).slice(0, 3)), o); if (x) { x.wq = ["fib", n - 1]; out.push(x); } });
      (W.v || []).forEach(function (v, k) {
        if (!vW || !new RegExp("(^|,\\s*)" + String(v[0]).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\s*,|$)", "i").test(vW)) return;
        var others = (W.v || []).filter(function (x, j) { return j !== k; }).map(function (x) { return x[1]; });
        if (others.length < 2) return; var x = q("What does “" + strip(v[0]) + "” mean?", [v[1]].concat(shuf(others, r).slice(0, 3)), o); if (x) { x.wq = ["v", k]; out.push(x); }
      });
    });
    return out;
  }
  function fromDevice(s) {
    var E = window.MWExplain; if (!E) return [];
    return E.list(s).map(function (x) { var y = q(x.t, x.ch, { std: x.std, from: x.from, at: x.at, kind: "dev" }); if (y) y.h = x.h; return y; }).filter(Boolean);
  }

  /* ---------- the schedule ---------- */
  function parseRow(r) { var m = /^pr:comeback:(\d{4}-\d\d-\d\d)$/.exec(String(r.id || "")); if (!m) return null;
    var ev = {}; (String(r.missed || "").match(/[+~-][0-9a-z]+/g) || []).forEach(function (t) { ev[t.slice(1)] = t.charAt(0); }); return { d: m[1], ev: ev }; }
  function logKey(s) { return "mwCbLog|" + sk(s); }
  function events(s, rows) {
    var by = {};
    (rows || []).forEach(function (r) { var p = parseRow(r); if (!p) return; var d = by[p.d] || (by[p.d] = {}); Object.keys(p.ev).forEach(function (h) { d[h] = p.ev[h]; }); });
    var L = ls(logKey(s)) || {}; Object.keys(L).forEach(function (d) { var x = by[d] || (by[d] = {}); Object.keys(L[d] || {}).forEach(function (h) { x[h] = L[d][h]; }); });
    return by;
  }
  function stateOf(h, start, evs) {
    var x = { b: 0, due: start, done: "", last: "", fixes: 0, n: 0 };
    Object.keys(evs).sort().forEach(function (d) { var e = evs[d][h]; if (!e) return;
      x.n++; x.last = d;
      if (e === "+") { x.b++; x.fixes++; if (x.b >= RETIRE) { x.done = d; x.due = ""; } else x.due = addDays(d, GAP[x.b]); }
      else { x.b = 0; x.done = ""; x.due = addDays(d, 1); }
    });
    return x;
  }
  /* everything about one student's comeback questions. o = { s, rows (from "mine"), its (MW_XP.items(rows)) } */
  async function build(o) {
    var s = o.s, cfg = CFG, today = ymd(), evs = events(s, o.rows), all = [], seen = {};
    var parts = await Promise.all([fromTests(o.its).catch(function () { return []; }), fromSheets(o.its).catch(function () { return []; })]);
    var E = window.MWExplain, bx = E ? E.boxes(s) : {};
    parts[0].concat(parts[1]).forEach(function (x) { if (seen[x.h]) return; seen[x.h] = 1;
      var st = stateOf(x.h, addDays(x.at || today, cfg.first), evs), b = bx[x.h];
      if (b && b.done && !st.done) { st.done = b.done; st.due = ""; } else if (b && !b.done && b.due && st.due && b.due > st.due && !st.done) st.due = b.due;
      x.st = st; all.push(x); });
    fromDevice(s).forEach(function (x) { if (seen[x.h]) return; seen[x.h] = 1; var b = bx[x.h] || { b: 0 };
      var st = stateOf(x.h, b.due || addDays(x.at || today, 1), {}); st.b = b.b | 0; st.done = b.done || ""; st.due = b.done ? "" : (b.due || st.due);
      Object.keys(evs).forEach(function (d) { if (evs[d][x.h]) st.n++; });
      x.st = st; all.push(x); });
    /* Mr. Walker's worksheet edits, for the worksheets in today's questions (the question keeps its place in the schedule) */
    if (window.MWEDIT) {
      var top = all.filter(function (x) { return x.kind === "ws" && !x.st.done && x.st.due && x.st.due <= today; }).slice(0, 12), ws = {};
      top.forEach(function (x) { ws[x.wid] = x.area; });
      await Promise.all(Object.keys(ws).map(function (id) { return MWEDIT.ws(ws[id], id).catch(function () {}); }));
      top.forEach(function (x) { var W = sheet(x.wid); if (!W || !W._edited || !x.wq) return; var y = null, r = seeded(x.wid), k = x.wq[1];
        if (x.wq[0] === "mc" && W.mc && W.mc[k]) y = q(W.mc[k][0], W.mc[k].slice(1, 5), x);
        else if (x.wq[0] === "fib" && W.fib && W.fib[k]) { var bank = uniq(W.fib.map(function (f) { return f[1]; }).concat(W.bk || [])).filter(function (b) { return String(b).toLowerCase() !== String(W.fib[k][1]).toLowerCase(); });
          if (bank.length >= 2) y = q("Fill in the blank: " + String(W.fib[k][0]).replace(/_{2,}/g, "______"), [W.fib[k][1]].concat(shuf(bank, r).slice(0, 3)), x); }
        else if (x.wq[0] === "v" && W.v && W.v[k]) { var ot = W.v.filter(function (z, j) { return j !== k; }).map(function (z) { return z[1]; }); if (ot.length >= 2) y = q("What does “" + strip(W.v[k][0]) + "” mean?", [W.v[k][1]].concat(shuf(ot, r).slice(0, 3)), x); }
        if (y) { x.t = y.t; x.ch = y.ch; } });
    }
    var answeredToday = Object.keys(evs[today] || {}).length;
    var due = all.filter(function (x) { return !x.st.done && x.st.due && x.st.due <= today && !(evs[today] || {})[x.h]; })
      .sort(function (a, b) { return a.st.b - b.st.b || String(a.st.due).localeCompare(String(b.st.due)) || String(a.at).localeCompare(String(b.at)); });
    var waiting = all.filter(function (x) { return !x.st.done && x.st.due > today; });
    var res = { today: today, cfg: cfg, all: all, due: due, waiting: waiting, answeredToday: answeredToday,
      retired: all.filter(function (x) { return x.st.done; }).length,
      fixes: Object.keys(evs).reduce(function (n, d) { return n + Object.keys(evs[d]).filter(function (h) { return evs[d][h] === "+"; }).length; }, 0),
      next: waiting.map(function (x) { return x.st.due; }).sort()[0] || "" };
    summary(s, res);
    return res;
  }
  /* what the home page needs: how many are ready today, kept on this device */
  function summary(s, res) {
    var k = "mwCbSum|" + sk(s);
    if (!res) return ls(k);
    var v = { d: res.today, ready: Math.min(res.cfg.n, res.due.length), left: res.due.length, done: res.answeredToday > 0 && (res.answeredToday >= res.cfg.n || !res.due.length), answered: res.answeredToday,
      dues: res.waiting.map(function (x) { return x.st.due; }).sort().slice(0, 60), off: res.cfg.off, at: Date.now() };
    ls(k, v); return v;
  }
  /* today's set: the same questions all day on this device (choices shuffled once) */
  function pickToday(s, res) {
    var k = "mwCbDay|" + sk(s), cur = ls(k);
    if (cur && cur.d === res.today && Array.isArray(cur.qs) && cur.qs.length) return cur;
    var n = Math.max(0, res.cfg.n - res.answeredToday), r = seeded(res.today + "|" + sk(s));
    var qs = res.due.slice(0, n).map(function (x) { var o = shuf(x.ch.map(function (c, i) { return i; }), r), ch = o.map(function (i) { return x.ch[i]; });
      if (window.MWACC && MWACC.s && MWACC.s.choices && MWACC.trimOpts) ch = MWACC.trimOpts(ch, x.ch[0]);
      return { h: x.h, t: x.t, ch: ch, ok: ch.indexOf(x.ch[0]), std: x.std, from: x.from, at: x.at, kind: x.kind, link: x.link, b: x.st.b, tries: [], res: "" }; });
    cur = { d: res.today, qs: qs, i: 0 }; ls(k, cur); return cur;
  }
  function saveDay(s, day) { ls("mwCbDay|" + sk(s), day); }
  /* save one answer: on this device right away, and in the day's results row */
  function record(s, day) {
    var L = ls(logKey(s)) || {}, d = L[day.d] || (L[day.d] = {});
    day.qs.forEach(function (x) { if (x.res) d[x.h] = x.res; });
    Object.keys(L).sort().slice(0, -30).forEach(function (k) { delete L[k]; }); ls(logKey(s), L); saveDay(s, day);
    var E = window.MWExplain; day.qs.forEach(function (x) { if (x.res && !x.marked && E) { E.mark(x.h, x.res === "+", s); x.marked = 1; } }); saveDay(s, day);
    var done = day.qs.filter(function (x) { return x.res; });
    if (done.length === day.qs.length) { var sm = summary(s) || {}; sm.d = day.d; sm.done = true; sm.ready = 0; sm.answered = Object.keys(d).length; sm.at = Date.now(); ls("mwCbSum|" + sk(s), sm); }
    var u = window.RESULTS_URL; if (!u || !done.length) return Promise.resolve("off");
    var nm = String(s.name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);
    var all = Object.keys(d).map(function (h) { return d[h] + h; });
    var rr = all.filter(function (t) { return t.charAt(0) === "+"; }).length, pct = Math.round(100 * rr / all.length);
    var row = { id: "pr:comeback:" + day.d, sid: "lab-cb-" + day.d + "-" + nm + "-" + String(s.hour || "").replace(/\W/g, ""), name: s.name, hour: s.hour, grade: s.grade,
      test: "🔁 Comeback Questions warm-up", standards: "Comeback Questions", mc: rr, fib: all.length, score: pct, total: pct, bonus: "",
      missed: (rr + " of " + all.length + " right · " + all.join(" ")).slice(0, 200), written: "", area: "sci" };
    return fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(row), keepalive: true })
      .then(function (r) { return r.json().catch(function () { return {}; }); }).then(function (j) { return j && j.queued ? "queued" : "saved"; }).catch(function () { return "queued"; });
  }

  /* ---------- the warm-up row on the home page's Today's assignments ---------- */
  function add(items, s) {
    items = (items || []).slice(); s = s || who(); if (!s || CFG.off) return items;
    var v = summary(s), today = ymd(), wd = new Date().getDay(), school = wd > 0 && wd < 6;
    var ready = null, done = false;
    if (v && v.d === today) { ready = v.done ? 0 : v.ready; done = !!v.done; }
    else if (v) { ready = Math.min(CFG.n, (v.dues || []).filter(function (d) { return d <= today; }).length + (v.left || 0)); }
    if (done || ready === 0 || (!school && !ready)) return items;
    items.push({ title: "Comeback Questions warm-up" + (ready ? " (" + ready + " ready)" : ""), type: "Warm-up", link: "/labs/comeback/", due: today, tracked: false, cb: true });
    return items;
  }

  window.MWComeback = { KEY: KEY, DEF: DEF, GAP: GAP, RETIRE: RETIRE, clean: clean, load: load, setCfg: setCfg, cfg: function () { return CFG; }, build: build, pickToday: pickToday, saveDay: saveDay,
    record: record, add: add, summary: summary, ymd: ymd, addDays: addDays, nice: nice, parseRow: parseRow, strip: strip, who: who };
})();

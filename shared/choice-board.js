/* Weekly choice boards: 9 activities for the week's standards, students pick 3 and turn in one board for a grade.
   No server update needed. Uses /shared/catalog.js and /shared/pacing-data.js (loads them itself when a page doesn't have them).
   - A week's board is built from Mr. Walker's pacing guide week (MW_PACE_WEEKS) and the site's catalog (explorer, lab, escape room, vocab sheet)
     plus four make-it-yourself squares (draw, write, teach, real world). Edits he saves for a week are a doc: docSave "unit:cb-26-<class>-w<n>".
   - Settings doc "unit:cb-cfg" (students read it too, so it holds no names):
     {v:1, on, hours:{sci5:["6th"],...}, shift:{sci5:0,...}, pick:3, due:"last"|"mon", from:"YYYY-MM-DD", made:{key:["1st",...]}}
   - Turned-in board = one results row: id "cb:26-<class>-w<n>", blank score (waits for his grade), written answers joined with " | ".
   - Weekly assignment = a normal assignment with the same key, so My Assignments marks it done when the board is turned in.
   window.CBRD = { CLS, cls, cal, weekNow, board, def, doc, saveDoc, delDoc, cfg, saveCfg, key, link, plan, assign, auto } */
(function () {
  var YR = "26"; /* 2026–2027 school year: part of every key, so next year's boards don't mix with this year's */
  var CFG_KEY = "unit:cb-cfg", LAST = "mwCBAuto";
  /* his classes (same as Assign a Pacing Guide Week), default hour from his lesson plan sheet */
  var CLS = [
    { k: "sci5", name: "5th Grade Science", short: "5th Science", area: "sci", grades: ["5"], hour: "6th", c: "#2d6a4f" },
    { k: "sci6", name: "6th Grade Science", short: "6th Science", area: "sci", grades: ["6"], hour: "1st", c: "#0b6e7a" },
    { k: "sci78", name: "7th & 8th Grade Science", short: "7th & 8th Science", area: "sci", grades: ["7", "8"], hour: "3rd", c: "#5b2a86" },
    { k: "ss6", name: "6th Grade Geography", short: "6th Geography", area: "ss", grades: ["6"], hour: "5th", c: "#a5521b" }];
  var HOURS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
  /* 2026–2027 school calendar (same as the pacing guide builder): Week 1 = Aug 10, winter break not numbered, single days off */
  var CAL = { start: "2026-08-10", weeks: 36, off: ["2026-12-21", "2026-12-28"], dOff: { "2026-08-31": [0, 0, 0, 0, 1], "2026-09-07": [1, 0, 0, 0, 0], "2026-09-14": [0, 0, 0, 0, 1], "2026-10-12": [0, 0, 0, 0, 1], "2026-10-19": [1, 0, 0, 0, 1], "2026-11-02": [0, 1, 1, 0, 0], "2026-11-23": [0, 0, 1, 1, 1] } };

  function pd(s) { var p = String(s).split("-"); return new Date(+p[0], p[1] - 1, +p[2], 12); }
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function add(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return ymd(d); }
  function monOf(s) { var d = pd(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); }
  function today() { return ymd(new Date()); }
  /* calendar week number of a Monday (null on a break week or outside the year) */
  /* School Calendar: use the saved copy now, and the fresh one when it loads */
  try { var sc0 = JSON.parse(localStorage.getItem("mwSchoolCal") || "null"); if (sc0 && Array.isArray(sc0.off)) { CAL.off = sc0.off.slice(); var od = {}; Object.keys(sc0.days || {}).forEach(function (d) { var x = pd(d), k = (x.getDay() + 6) % 7; if (k > 4) return; x.setDate(x.getDate() - k); var m = ymd(x); (od[m] = od[m] || [0, 0, 0, 0, 0])[k] = 1; }); CAL.dOff = od; } } catch (e) {}
  if (window.MWCAL) MWCAL.bind(CAL); else if (typeof document !== "undefined") { var scs = document.createElement("script"); scs.src = "/shared/school-cal.js?v=1"; scs.onload = function () { MWCAL.bind(CAL); }; document.head.appendChild(scs); }
  function calWeek(m) { if (m < CAL.start || CAL.off.indexOf(m) >= 0) return null; var n = 0; for (var s = CAL.start; s <= m; s = add(s, 7)) if (CAL.off.indexOf(s) < 0) n++; return n <= CAL.weeks ? n : null; }
  /* the Monday of calendar week n */
  function monOfWeek(n) { var c = 0; for (var s = CAL.start, g = 0; g < 60; s = add(s, 7), g++) { if (CAL.off.indexOf(s) >= 0) continue; if (++c === n) return s; } return null; }
  function dOff(m) { return CAL.dOff[m] || [0, 0, 0, 0, 0]; }
  function lastDay(m) { var o = dOff(m), f = [0, 1, 2, 3, 4].filter(function (i) { return !o[i]; }); return add(m, f.length ? f[f.length - 1] : 4); }
  function firstDay(m) { var o = dOff(m), f = [0, 1, 2, 3, 4].filter(function (i) { return !o[i]; }); return add(m, f.length ? f[0] : 0); }
  /* the next school-week Monday on or after a date (skips winter break) */
  function nextMon(s) { var m = monOf(s); if (pd(s).getDay() !== 1) m = add(m, 7); var g = 0; while (CAL.off.indexOf(m) >= 0 && g++ < 10) m = add(m, 7); return m; }
  function curMon() { var m = monOf(today()), g = 0; while (CAL.off.indexOf(m) >= 0 && g++ < 10) m = add(m, 7); if (pd(today()).getDay() === 6 || pd(today()).getDay() === 0) m = nextMon(today()); return m; }

  function cls(k) { return CLS.find(function (c) { return c.k === k; }) || null; }
  function clamp(n) { return Math.max(1, Math.min(CAL.weeks, n)); }
  /* the guide week a class is on during the school week of Monday m (calendar week + his shift for that class) */
  function weekFor(k, m, c) { var cw = calWeek(m); if (!cw) return null; var sh = c && c.shift && Number(c.shift[k]) || 0; var n = cw + sh; return n >= 1 && n <= CAL.weeks ? n : null; }
  function key(k, n) { return "cb:" + YR + "-" + k + "-w" + n; }
  function docKey(k, n) { return "unit:cb-" + YR + "-" + k + "-w" + n; }
  function link(k, n) { return "/labs/choice-board/?c=" + encodeURIComponent(k) + "&w=" + n; }
  function parseKey(id) { var m = String(id || "").match(/^cb:(\d+)-([a-z0-9]+)-w(\d+)$/); return m ? { yr: m[1], k: m[2], n: +m[3] } : null; }

  /* ---------- the default board for a class and week ---------- */
  function CAT() { return window.MW_CAT || []; }
  function weeks(k) { return (window.MW_PACE_WEEKS && window.MW_PACE_WEEKS(k)) || []; }
  function inG(x, C) { return C.grades.indexOf(String(x.g)) >= 0 && (x.a || "sci") === C.area; }
  function codesOf(s) { return String(s || "").split(/,\s*/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function parentCode(c) { return String(c).replace(/^(\d\.\d+)\.\d+$/, "$1"); }
  function oldCode(c) { return (window.MW_PACE_SITE || {})[c] || parentCode(c); }
  function has(c, C) { return CAT().some(function (x) { return (x.y === "Worksheet" || x.y === "Explorer") && codesOf(x.s).indexOf(c) >= 0 && inG(x, C); }); }
  function siteCode(c, C) { return has(c, C) ? c : has(oldCode(c), C) ? oldCode(c) : c; }
  function wsNum(x) { var m = String(x.t || "").match(/Worksheet (\d+)/); return m ? +m[1] : 0; }
  function week(k, n) { return weeks(k).find(function (w) { return w.n === n; }) || null; }
  /* the unit for each grade that best matches the week's standards (same rule as Assign a Pacing Guide Week) */
  function units(C, codes) {
    var here = {}; codes.forEach(function (c) { here[c] = 1; });
    var best = {};
    CAT().filter(function (x) { return x.y === "Unit test" && x.u && inG(x, C); }).forEach(function (u) {
      var uc = codesOf(u.s), hit = uc.filter(function (c) { return here[c]; }).length; if (!hit) return;
      var sc = hit / uc.length + hit / Math.max(1, codes.length), g = String(u.g);
      if (!best[g] || sc > best[g].sc) best[g] = { u: u, sc: sc };
    });
    return C.grades.map(function (g) { return best[g] && best[g].u; }).filter(Boolean);
  }
  /* 6th geography: the site's unit numbers don't line up with the state codes, so match the unit by the week's topic */
  var SSU = [[/south america/i, "geo6-south"], [/mexico|central america|caribbean/i, "geo6-mexico-ca"], [/canada|united states/i, "geo6-canada-us"], [/govern|citizen|democra/i, "geo6-gov"],
    [/econom|trade|resource|interdepend|globaliz/i, "geo6-econ"], [/climate|vegetation|environment|ecosystem|biome/i, "geo6-climate"], [/landform|physical|water|river|mountain/i, "geo6-land"],
    [/population|migration|culture|religion|language|urban/i, "geo6-people"], [/histor|colon|indigenous|oklahoma/i, "geo6-history"], [/map|region|location|place|geograph/i, "geo6-maps"]];
  function ssUnit(w) { var t = String(w.t || "") + " " + String(w.u || ""); for (var i = 0; i < SSU.length; i++) if (SSU[i][0].test(String(w.t || ""))) return CAT().filter(function (x) { return x.y === "Unit test" && x.u === SSU[i][1]; });
    for (i = 0; i < SSU.length; i++) if (SSU[i][0].test(t)) return CAT().filter(function (x) { return x.y === "Unit test" && x.u === SSU[i][1]; }); return []; }
  function clean(t) { return String(t || "").replace(/\s+—\s+(Unit Test|Escape Room|Vocab Sheet|Review \(practice\))$/, "").replace(/^[0-9A-Z.]+ Explorer:\s*/, "").trim(); }
  function sq(id, o) { return Object.assign({ id: id, kind: "write", icon: "✏️", t: "", how: "", h: "", k: "" }, o); }
  function site(x, icon, label, how) { return { kind: "site", icon: icon, t: label + ": " + clean(x.t), how: how, h: x.h, k: x.k || "" }; }
  /* topic words for the make-it-yourself squares */
  function topicOf(w) { return String(w && w.t || "this week's topic").replace(/\s*\/\s*/g, " and "); }
  function def(k, n) {
    var C = cls(k), w = week(k, n); if (!C || !w) return null;
    var codes = []; (w.s || []).forEach(function (c) { var s = siteCode(c, C); if (codes.indexOf(s) < 0) codes.push(s); });
    var wide = codes.slice(); codes.forEach(function (c) { [oldCode(c), parentCode(c)].forEach(function (x) { if (wide.indexOf(x) < 0) wide.push(x); }); });
    var mid = codes.slice(); codes.forEach(function (c) { var x = oldCode(c); if (mid.indexOf(x) < 0) mid.push(x); });
    var us = C.area === "ss" ? ssUnit(w) : []; if (!us.length) us = units(C, codes); if (!us.length) us = units(C, mid); if (!us.length) us = units(C, wide);
    var uk = us.map(function (u) { return u.u; }), topic = topicOf(w), ss = C.area === "ss";
    var find = function (y, ok) { return CAT().filter(function (x) { return x.y === y && inG(x, C) && ok(x); }); };
    var byStd = function (y) { var out = []; (find(y, function (x) { return codesOf(x.s).some(function (c) { return codes.indexOf(c) >= 0; }); }).length ? codes : wide).forEach(function (c) { find(y, function (x) { return codesOf(x.s).indexOf(c) >= 0; }).forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); }); return out; };
    var byUnit = function (y) { return find(y, function (x) { return uk.indexOf(x.u) >= 0 || (x.us || []).some(function (u) { return uk.indexOf(u) >= 0; }); }); };
    var exp = byStd("Explorer")[0], lab = byUnit("Lab")[0], esc = byUnit("Escape room")[0], voc = byUnit("Vocab sheet")[0], rev = byUnit("Review")[0];
    var ws4 = byStd("Worksheet").filter(function (x) { return wsNum(x) === 4; })[0];
    var b = [];
    /* row 1: explore it on the site */
    b.push(sq("a", exp ? site(exp, "🔭", "Explorer", "Work through the explorer and answer its checks.")
      : ws4 ? site(ws4, "📄", "Challenge", "Do the challenge worksheet (Worksheet 4) and turn it in.")
      : { kind: "write", icon: "🔎", t: "Investigate: " + topic, how: "Look up 3 facts about " + topic + " in your notes or on Walker Labs. Write each fact and where you found it." }));
    b.push(sq("b", lab ? site(lab, ss ? "🗺️" : "🔬", ss ? "Lab" : "Virtual lab", "Do the lab. Write down one thing you tested or found out.")
      : { kind: "draw", icon: "🧪", t: ss ? "Build a map model" : "Build a model", how: "Make a model of " + topic + " out of paper or things at home. Show it to Mr. Walker and describe it here." }));
    b.push(sq("c", esc ? site(esc, "🔐", "Escape room", "Break out of the escape room. Write which lock was hardest and why.")
      : rev ? site(rev, "🔁", "Review game", "Play the review practice until you score 80% or better.")
      : { kind: "teach", icon: "🎲", t: "Make a game", how: "Write 3 game questions about " + topic + " with the answers, ready for a class review game." }));
    /* row 2: show what you know */
    b.push(sq("d", { kind: "draw", icon: "🎨", t: ss ? "Draw and label a map" : "Draw and label a diagram", how: (ss ? "Draw a map that shows " : "Draw a diagram that shows ") + topic + ". Add at least 5 labels. Show your drawing to Mr. Walker, then list your labels here." }));
    b.push(sq("e", { kind: "write", icon: "✍️", t: "Explain it in writing", how: "Explain " + topic + " in 5 or more sentences. Use at least 3 vocabulary words from this week and underline them in your head." }));
    b.push(sq("f", { kind: "teach", icon: "🧑‍🏫", t: "Teach it: write a quiz", how: "Write 3 quiz questions about " + topic + " and the right answer to each. The best ones may show up in class." }));
    /* row 3: practice and connect */
    b.push(sq("g", voc ? site(voc, "📝", "Vocab", "Finish the vocab sheet. Pick your 2 hardest words and use each in a sentence.")
      : { kind: "write", icon: "📝", t: "Vocab sentences", how: "Pick 5 vocabulary words from this week. Write what each means in your own words and use it in a sentence." }));
    b.push(sq("h", { kind: "write", icon: "🌎", t: ss ? "Real world: in the news" : "Real world: Oklahoma and home", how: ss ? "Find a place or event today that connects to " + topic + ". Tell what it is and how it connects." : "Where do you see " + topic + " at home or in Oklahoma? Describe 2 real examples and explain the science." }));
    b.push(sq("i", { kind: "draw", icon: "💬", t: "Comic strip", how: "Make a 4-panel comic that teaches " + topic + ". Show it to Mr. Walker, then write what each panel says here." }));
    return { v: 1, k: k, n: n, title: "Week " + n + ": " + (w.t || ""), topic: w.t || "", unit: w.u || "", s: (w.s || []).join(", "), pick: 0, sq: b, auto: true };
  }

  /* ---------- server ---------- */
  function url() { return window.RESULTS_URL || ""; }
  async function call(d) {
    if (window.TT && TT.me && TT.me()) return TT.api(d);
    var r = await fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) });
    return r.json();
  }
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { no(new Error("Could not load " + src)); }; document.head.appendChild(s); }); }
  async function deps() { if (!window.MW_CAT) await script("/shared/catalog.js"); if (!window.MW_PACE) await script("/shared/pacing-data.js"); }
  var DEF_CFG = { v: 1, on: false, hours: {}, shift: {}, pick: 3, due: "last", from: "", made: {} };
  function cleanCfg(c) {
    c = Object.assign({}, DEF_CFG, c || {});
    ["hours", "shift", "made"].forEach(function (f) { c[f] = c[f] && typeof c[f] === "object" ? c[f] : {}; });
    c.pick = Math.max(1, Math.min(9, Math.round(Number(c.pick)) || 3)); c.due = c.due === "mon" ? "mon" : "last";
    CLS.forEach(function (C) { var h = c.hours[C.k]; c.hours[C.k] = Array.isArray(h) ? h.filter(function (x) { return HOURS.indexOf(x) >= 0; }) : []; c.shift[C.k] = Math.max(-20, Math.min(20, Math.round(Number(c.shift[C.k])) || 0)); });
    return c;
  }
  var CF = null;
  async function cfg(fresh) { if (CF && !fresh) return CF; var j = await call({ action: "docGet", key: CFG_KEY }).catch(function () { return null; }); CF = cleanCfg(j && j.ok ? j.doc : null); return CF; }
  async function saveCfg(c) {
    c = cleanCfg(c);
    /* keep the made list small: only this school year's weeks are in it, so nothing to trim but junk keys */
    Object.keys(c.made).forEach(function (k) { if (!parseKey(k)) delete c.made[k]; });
    var j = await TT.api({ action: "docSave", key: CFG_KEY, title: "Choice board settings", doc: c });
    if (!j.ok) throw new Error(j.error === "action" ? "the server needs an update" : j.error);
    CF = c; return c;
  }
  async function doc(k, n) { var j = await call({ action: "docGet", key: docKey(k, n) }).catch(function () { return null; }); return j && j.ok && j.doc && Array.isArray(j.doc.sq) ? j.doc : null; }
  /* the board students see: his saved version of the week, otherwise the default */
  async function board(k, n) { await deps(); var d = await doc(k, n); if (d) { d.k = k; d.n = n; d.auto = false; return d; } return def(k, n); }
  function cleanSq(s, i) {
    var t = function (v, m) { return String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, m); };
    var kind = ["site", "write", "draw", "teach"].indexOf(s.kind) >= 0 ? s.kind : "write", h = t(s.h, 300);
    if (h && !/^\//.test(h) && !/^https:\/\//.test(h)) h = "";
    return { id: "abcdefghi".charAt(i), kind: h ? kind : kind === "site" ? "write" : kind, icon: t(s.icon, 8) || "✏️", t: t(s.t, 90) || "Activity " + (i + 1), how: t(s.how, 400), h: h, k: t(s.k, 120) };
  }
  async function saveDoc(k, n, d) {
    var o = { v: 1, title: String(d.title || "").slice(0, 120), topic: String(d.topic || "").slice(0, 120), unit: String(d.unit || "").slice(0, 120), s: String(d.s || "").slice(0, 120), pick: Math.max(0, Math.min(9, Math.round(Number(d.pick)) || 0)), note: String(d.note || "").slice(0, 300), sq: (d.sq || []).slice(0, 9).map(cleanSq) };
    while (o.sq.length < 9) o.sq.push(cleanSq({ t: "Activity " + (o.sq.length + 1) }, o.sq.length));
    var j = await TT.api({ action: "docSave", key: docKey(k, n), title: "Choice board " + cls(k).short + " week " + n, doc: o });
    if (!j.ok) throw new Error(j.error); return o;
  }
  async function delDoc(k, n) { var j = await TT.api({ action: "docDel", key: docKey(k, n) }); if (!j.ok) throw new Error(j.error); }

  /* ---------- weekly assignments ---------- */
  function dueOf(m, c) { return c.due === "mon" ? nextMon(add(m, 1)) : lastDay(m); }
  /* the assignments the settings call for: this school week (if it isn't over) and next school week, from "from" on */
  function plan(c, asg) {
    var out = [], t = today(), m0 = curMon(), mons = [m0, nextMon(add(m0, 1))];
    mons.forEach(function (m) {
      if (c.from && m < c.from) return; if (lastDay(m) < t) return;
      CLS.forEach(function (C) {
        var hrs = c.hours[C.k] || []; if (!hrs.length) return;
        var n = weekFor(C.k, m, c); if (!n || !week(C.k, n)) return;
        var kk = key(C.k, n), made = c.made[kk] || [];
        var have = (asg || []).filter(function (a) { return a.key === kk && !(a.students || []).length; }).reduce(function (s, a) { return s.concat(a.hours || []); }, []);
        var need = hrs.filter(function (h) { return made.indexOf(h) < 0 && have.indexOf(h) < 0; });
        if (!need.length) return;
        var w = week(C.k, n);
        out.push({ k: C.k, n: n, mon: m, item: { title: "Choice Board: Week " + n + " · " + (w.t || C.short), type: "Choice board", area: C.area, link: link(C.k, n), key: kk, grade: C.grades.length > 1 ? "" : C.grades[0], hours: need, students: [], start: firstDay(m), due: dueOf(m, c),
          note: "Pick " + c.pick + " of the 9 activities, finish them, and turn in your board. It counts as a grade." } });
      });
    });
    return out;
  }
  async function assign(list) {
    if (!list.length) return 0;
    var j = await TT.api({ action: "addAssignments", items: list.map(function (x) { return x.item; }) }); if (!j.ok) throw new Error(j.error);
    var c = await cfg(true); list.forEach(function (x) { var m = c.made[x.item.key] || (c.made[x.item.key] = []); x.item.hours.forEach(function (h) { if (m.indexOf(h) < 0) m.push(h); }); });
    await saveCfg(c); return list.length;
  }
  /* runs quietly on teacher pages: at most every 30 minutes, only when weekly boards are on */
  async function auto(force) {
    try {
      var last = Number(localStorage.getItem(LAST) || 0); if (!force && Date.now() - last < 30 * 60 * 1000) return null;
      await deps(); var c = await cfg(true); if (!c.on) return null;
      try { localStorage.setItem(LAST, String(Date.now())); } catch (e) {}
      var a = await TT.api({ action: "assignments" }); if (!a.ok) return null;
      var p = plan(c, a.items || []); if (!p.length) return { made: 0 };
      var n = await assign(p);
      if (n && !force) toast("🧩 This week's choice boards are in My Assignments (" + p.map(function (x) { return cls(x.k).short + " Week " + x.n; }).join(", ") + ").", "/tests/teacher/choice-boards/");
      return { made: n, list: p };
    } catch (e) { return null; }
  }
  function toast(txt, href) {
    var t = document.createElement("div"); t.setAttribute("role", "status");
    t.style.cssText = "position:fixed;right:16px;bottom:80px;z-index:60;max-width:min(420px,calc(100vw - 32px));background:#1f2a44;color:#fff;border-radius:14px;padding:12px 16px;box-shadow:0 10px 30px #0005;font:600 15px/1.4 Lexend,system-ui,sans-serif;display:flex;gap:12px;align-items:center;flex-wrap:wrap";
    t.innerHTML = '<span style="flex:1;min-width:200px"></span><a style="color:#ffd86b;font-weight:700" href="' + href + '">See boards →</a><button type="button" aria-label="Close" style="background:none;border:0;color:#fff;font-size:20px;min-height:0;padding:0 4px;cursor:pointer">×</button>';
    t.querySelector("span").textContent = txt; t.querySelector("button").onclick = function () { t.remove(); };
    document.body.appendChild(t); setTimeout(function () { if (t.isConnected) t.remove(); }, 20000);
  }
  window.CBRD = { CLS: CLS, HOURS: HOURS, CAL: CAL, YR: YR, cls: cls, week: week, weekFor: weekFor, calWeek: calWeek, monOfWeek: monOfWeek, curMon: curMon, nextMon: nextMon, lastDay: lastDay, firstDay: firstDay, add: add, pd: pd, ymd: ymd, today: today,
    key: key, docKey: docKey, link: link, parseKey: parseKey, def: def, board: board, doc: doc, saveDoc: saveDoc, delDoc: delDoc, cfg: cfg, saveCfg: saveCfg, cleanCfg: cleanCfg, plan: plan, assign: assign, auto: auto, deps: deps, dueOf: dueOf };
})();

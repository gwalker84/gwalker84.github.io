/* Random Question of the Day (no server update needed).
   On a school day when a student has assigned work due, they get a random Question of the Day for their class:
   - 5th Science: #1–180 (science for every grade) + #181–216; 6th Science: #1–180 + #217–252;
     7th & 8th Science: #1–180 + #253–288; 6th Geography: #289–324 (6th graders in his geography hour, the 5th by default).
   - Everyone in a class gets the same question that day (a shuffled order per class and school year, one step per school day),
     so the class wall, the answer unlock and grading all line up. Answers turn in the usual way (qotdSubmit + a results row "qotd:N").
   - If he assigned a Question of the Day himself that is due today, his pick is used and no random one is added.
   - Setting: doc "unit:qotd-rand" {v:1, on}. No doc means ON. Docs are per teacher (server v33), so each teacher's switch
     covers their own students. Teacher Home → Setup checklist has the switch.
   window.MWQOTD = { KEY, CLS, cfg, saveCfg, classFor, pick, picks, today, add, refresh, onChange } */
(function () {
  if (window.MWQOTD) return;
  var KEY = "unit:qotd-rand", YR = "26", START = "2026-08-10", CK = "mwQRCfg", MK = "mwQRMine";
  var CLS = [
    { k: "sci5", name: "5th Science", from: [[1, 180], [181, 216]] },
    { k: "sci6", name: "6th Science", from: [[1, 180], [217, 252]] },
    { k: "sci78", name: "7th & 8th Science", from: [[1, 180], [253, 288]] },
    { k: "ss6", name: "6th Geography", from: [[289, 324]] }];
  function cls(k) { for (var i = 0; i < CLS.length; i++) if (CLS[i].k === k) return CLS[i]; return null; }
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function todayS() { return ymd(new Date()); }
  function pd(s) { var p = String(s).split("-"); return new Date(+p[0], p[1] - 1, +p[2], 12); }
  function ls(k, v) { try { if (v === undefined) { var x = localStorage.getItem(k); return x == null ? null : JSON.parse(x); } if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }
  function tch() { try { return window.MWTch ? (MWTch.view && MWTch.view() ? MWTch.view().code : MWTch.tch()) || "" : ""; } catch (e) { return ""; } }

  /* ---------- which question ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var ORDER = {};
  function order(k) {
    if (ORDER[k]) return ORDER[k]; var C = cls(k); if (!C) return [];
    var a = []; C.from.forEach(function (r) { for (var n = r[0]; n <= r[1]; n++) a.push(n); });
    var r = rng(hash("qotd-rand|" + YR + "|" + k));
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return (ORDER[k] = a);
  }
  /* school days (Mon–Fri) since the first day of school: one step a day */
  function step(s) { var a = pd(START), b = pd(s), n = 0; if (b < a) return 0; for (var d = new Date(a); d < b; d.setDate(d.getDate() + 1)) { var w = d.getDay(); if (w > 0 && w < 6) n++; } return n; }
  function pick(k, s) { var o = order(k); return o.length ? o[step(s || todayS()) % o.length] : 0; }
  function picks(s) { return CLS.map(function (C) { return { k: C.k, name: C.name, day: pick(C.k, s) }; }); }
  /* geography hour(s): the choice board setting if he set one, else 5th hour for Mr. Walker's own classes */
  function classFor(st, geo) {
    var g = String(st && st.grade || ""), h = String(st && st.hour || "");
    if (g === "5") return "sci5"; if (g === "7" || g === "8") return "sci78";
    if (g === "6") return (geo || []).indexOf(h) >= 0 ? "ss6" : "sci6";
    return "";
  }

  /* ---------- the switch ---------- */
  function url() { return window.RESULTS_URL || ""; }
  function post(d) { if (window.TT && TT.me && TT.me()) return TT.api(d); return fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) }).then(function (r) { return r.json(); }); }
  function clean(c, g) { c = c && typeof c === "object" ? c : {}; return { v: 1, on: c.on !== false, geo: Array.isArray(g) ? g : null }; }
  var LOADING = null, subs = [];
  function onChange(f) { subs.push(f); }
  function fire() { subs.forEach(function (f) { try { f(); } catch (e) {} }); try { dispatchEvent(new Event("mwqotd")); } catch (e) {} }
  function cached() { var c = ls(CK); return c && c.t === tch() && Date.now() - c.at < 10 * 60000 ? c.c : null; }
  function cfg(fresh) {
    var c = !fresh && cached(); if (c) return Promise.resolve(c);
    if (LOADING && !fresh) return LOADING;
    if (!url()) return Promise.resolve(clean(null, null));
    LOADING = Promise.all([post({ action: "docGet", key: KEY }).catch(function () { return null; }), post({ action: "docGet", key: "unit:cb-cfg" }).catch(function () { return null; })]).then(function (r) {
      if (!r[0] || !r[0].ok) { LOADING = null; return clean(null, null); }
      var cb = r[1] && r[1].ok && r[1].doc && r[1].doc.hours && Array.isArray(r[1].doc.hours.ss6) ? r[1].doc.hours.ss6 : [];
      var geo = cb.length ? cb : (tch() ? [] : ["5th"]);
      var c2 = clean(r[0].doc, geo); ls(CK, { t: tch(), at: Date.now(), c: c2 }); LOADING = null; return c2;
    });
    return LOADING;
  }
  async function saveCfg(on) {
    var j = await TT.api({ action: "docSave", key: KEY, title: "Random Question of the Day", doc: { v: 1, on: !!on } });
    if (!j.ok) throw new Error(j.error === "action" ? "the server needs an update" : j.error);
    ls(CK, null); return clean({ on: !!on }, null);
  }

  /* ---------- today for one student ---------- */
  function isQ(a) { return /bell-ringers/.test(String(a && a.link || "")) || /^Question of the Day/i.test(String(a && a.type || "")); }
  /* items = the student's assignments (action "my"); null when today has no assigned work, no class, or he turned it off */
  function today(st, items, c) {
    c = c || cached(); if (!c || !c.on || !st || !st.name) return null;
    var t = todayS(), due = (items || []).filter(function (a) { return a && a.due === t && !a.qr; });
    if (!due.length || due.some(isQ)) return null;
    var k = classFor(st, c.geo || []); if (!k) return null;
    return { day: pick(k, t), k: k, name: cls(k).name, date: t };
  }
  /* turned in today: this device, or the server's list of their answers (cached a few minutes) */
  function sentToday(n) { var v = ls("bellSent" + n); return !!(v && ymd(new Date(v)) === todayS()) ? new Date(v).toISOString() : ""; }
  function mineDone(st, n) { var m = ls(MK); if (!m || m.n !== st.name || !Array.isArray(m.items)) return ""; var x = m.items.find(function (i) { return i.day === n && i.t && ymd(new Date(i.t)) === todayS(); }); return x ? x.t : ""; }
  var MB = 0;
  function loadMine(st) {
    var m = ls(MK); if (MB || !url() || (m && m.n === st.name && Date.now() - m.at < 3 * 60000)) return;
    MB = 1; post({ action: "qotdMine", name: st.name }).then(function (j) { MB = 0; if (j && j.ok) { ls(MK, { n: st.name, at: Date.now(), items: (j.items || []).map(function (x) { return { day: x.day, t: x.t }; }) }); fire(); } }).catch(function () { MB = 0; });
  }
  /* My Assignments / dashboard: the student's list plus today's random question when it applies */
  function add(items, st) {
    if (!cached()) refresh();
    var q = today(st, items); if (!q) return items;
    var done = sentToday(q.day) || mineDone(st, q.day); if (!done) loadMine(st);
    return items.concat([{ id: "qr-" + q.date, qr: 1, title: "Question of the Day #" + q.day, type: "Question of the Day", area: q.k === "ss6" ? "ss" : "sci", link: "/virtual-labs/bell-ringers/?d=" + q.day,
      key: "", due: q.date, note: "", tracked: false, done: done }]);
  }
  /* ask once for the switch; pages redraw when it arrives */
  var asked = false;
  function refresh() { if (asked || cached()) return; asked = true; cfg().then(fire, function () {}); }
  window.MWQOTD = { KEY: KEY, CLS: CLS, cfg: cfg, saveCfg: saveCfg, classFor: classFor, pick: pick, picks: picks, today: today, add: add, refresh: refresh, onChange: onChange, cached: cached, sentToday: sentToday };
})();

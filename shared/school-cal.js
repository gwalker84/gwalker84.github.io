/* School Calendar (window.MWCAL): the days with no school or no lessons (breaks, holidays, snow days, testing days).
   Set on /tests/teacher/school-calendar/ and saved as the doc "unit:school-cal". Pacing guides, Push Back, Snow Day,
   choice boards, Assign a Week, Pacing Check and My Assignments read it. A copy is kept in this browser (localStorage)
   so pages can use it right away; it refreshes from the server in the background. */
(function () {
  "use strict";
  if (window.MWCAL) return;
  var KEY = "unit:school-cal", LS = "mwSchoolCal";
  /* the 2026-2027 calendar the site started with (same as the pacing guide builder) */
  var BASE = { start: "2026-08-10", weeks: 36,
    off: ["2026-12-21", "2026-12-28"],
    weekLabels: { "2026-12-21": "Winter break", "2026-12-28": "Winter break" },
    days: { "2026-09-04": "No school", "2026-09-07": "Labor Day", "2026-09-18": "No school", "2026-10-16": "No school", "2026-10-19": "No school", "2026-10-23": "No school", "2026-11-03": "No school", "2026-11-04": "No school", "2026-11-25": "Thanksgiving break", "2026-11-26": "Thanksgiving", "2026-11-27": "Thanksgiving break" },
    snow: null };
  function pd(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function add(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return ymd(d); }
  function dow(s) { return (pd(s).getDay() + 6) % 7; }
  function monday(s) { return add(s, -dow(s)); }
  function isDate(s) { return /^\d{4}-\d\d-\d\d$/.test(String(s || "")); }
  function clean(c) {
    c = c && typeof c === "object" ? c : {};
    var o = { v: 1, start: isDate(c.start) ? c.start : BASE.start, weeks: Math.max(30, Math.min(40, +c.weeks || BASE.weeks)), off: [], weekLabels: {}, days: {}, snow: null, updated: c.updated || "" };
    (Array.isArray(c.off) ? c.off : BASE.off).forEach(function (m) { if (isDate(m) && o.off.indexOf(monday(m)) < 0) o.off.push(monday(m)); });
    o.off.sort();
    var wl = c.weekLabels && typeof c.weekLabels === "object" ? c.weekLabels : BASE.weekLabels; Object.keys(wl).forEach(function (m) { if (o.off.indexOf(m) >= 0) o.weekLabels[m] = String(wl[m] || "").slice(0, 40); });
    var dd = c.days && typeof c.days === "object" ? c.days : BASE.days; Object.keys(dd).forEach(function (d) { if (isDate(d) && dow(d) < 5) o.days[d] = String(dd[d] || "No school").slice(0, 40); });
    if (c.snow && isDate(c.snow.date)) o.snow = { date: c.snow.date, n: +c.snow.n || 1, note: String(c.snow.note || "").slice(0, 200) };
    return o;
  }
  var CUR = (function () { try { var s = JSON.parse(localStorage.getItem(LS) || "null"); if (s) return clean(s); } catch (e) {} return clean(BASE); })();
  var bound = [], waiters = [], loading = null;
  function dOff() { var o = {}; Object.keys(CUR.days).forEach(function (d) { var m = monday(d); (o[m] = o[m] || [0, 0, 0, 0, 0])[dow(d)] = 1; }); return o; }
  /* fill an older calendar object ({start, weeks, off, dOff}) in place so the code that holds it sees the School Calendar */
  function fill(C) { if (!C) return; C.off = CUR.off.slice(); C.dOff = dOff(); if (C.offWeeks) C.offWeeks = CUR.off.slice(); }
  function bind(C, cb) { fill(C); bound.push({ C: C, cb: cb }); }
  function set(c) { CUR = clean(c); try { localStorage.setItem(LS, JSON.stringify(CUR)); } catch (e) {} bound.forEach(function (b) { fill(b.C); if (b.cb) try { b.cb(CUR); } catch (e) {} }); }
  function url() { return window.RESULTS_URL || ""; }
  function load(force) {
    if (loading && !force) return loading;
    if (!url()) return Promise.resolve(CUR);
    loading = fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "docGet", key: KEY }) })
      .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok && j.doc) set(j.doc); return CUR; }).catch(function () { return CUR; });
    return loading;
  }
  function get() { return CUR; }
  function isOff(d) { return dow(d) > 4 || CUR.off.indexOf(monday(d)) >= 0 || !!CUR.days[d]; }
  function label(d) { return CUR.off.indexOf(monday(d)) >= 0 ? (CUR.weekLabels[monday(d)] || "Break") : CUR.days[d] || ""; }
  /* school week number (Week 1 = start, break weeks not counted); null on a break week */
  function weekOf(d) { var m = monday(d); if (m < CUR.start || CUR.off.indexOf(m) >= 0) return null; var n = 0; for (var s = CUR.start, g = 0; s <= m && g < 80; s = add(s, 7), g++) if (CUR.off.indexOf(s) < 0) n++; return n; }
  function mondayOfWeek(n) { var c = 0; for (var s = CUR.start, g = 0; g < 80; s = add(s, 7), g++) { if (CUR.off.indexOf(s) >= 0) continue; if (++c === n) return s; } return null; }
  /* save (teacher pages only: TT.api or the Teacher Page api) */
  function save(c, api) { var o = clean(c); o.updated = new Date().toISOString(); return api({ action: "docSave", key: KEY, title: "School Calendar", doc: o }).then(function (j) { if (j && j.ok) set(o); return j; }); }
  window.MWCAL = { KEY: KEY, BASE: BASE, get: get, set: set, load: load, save: save, bind: bind, fill: fill, isOff: isOff, label: label, weekOf: weekOf, mondayOfWeek: mondayOfWeek, dOff: dOff, clean: clean, add: add, monday: monday, dow: dow, pd: pd, ymd: ymd };
  /* refresh in the background at most every 10 minutes */
  function later(f) { if (document.readyState === "complete") setTimeout(f, 0); else window.addEventListener("load", f); }
  try { var last = +localStorage.getItem(LS + "_at") || 0; if (Date.now() - last > 6e5) later(function () { if (!url()) return; try { localStorage.setItem(LS + "_at", String(Date.now())); } catch (e) {} load(); }); } catch (e) { later(function () { load(); }); }
})();

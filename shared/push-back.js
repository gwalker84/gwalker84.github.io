/* Push Back helpers (window.MWPB). Used by /tests/teacher/push-back/.
   Pure date and text work: school days, shifting a class's lesson plan cells, shifting a saved pacing guide,
   and moving one assignment's lines between lesson plan cells. No server calls in here. */
(function (root) {
  "use strict";
  var SITE = "https://gwalker84.github.io";
  /* the school calendar the pacing guides start from (same as tests/teacher/app.js CAL_2026) */
  var CAL = { offWeeks: ["2026-12-21", "2026-12-28"],
    dOff: { "2026-08-31": [0, 0, 0, 0, 1], "2026-09-07": [1, 0, 0, 0, 0], "2026-09-14": [0, 0, 0, 0, 1], "2026-10-12": [0, 0, 0, 0, 1], "2026-10-19": [1, 0, 0, 0, 1], "2026-11-02": [0, 1, 1, 0, 0], "2026-11-23": [0, 0, 1, 1, 1] } };

  function pd(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function addD(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return ymd(d); }
  function dow(s) { return (pd(s).getDay() + 6) % 7; } /* 0 = Monday … 6 = Sunday */
  function monday(s) { return addD(s, -dow(s)); }
  function isDate(s) { return /^\d{4}-\d\d-\d\d$/.test(String(s || "")); }
  function blank(t) { return !String(t == null ? "" : t).trim(); }
  function noSchool(t) { return /^\s*no school\b/i.test(String(t || "")); }

  /* Which days are not school days for a class.
     guides: saved pacing guides (parsed data) for this class; extra: { "2027-03-15": 1 } days found off in the lesson plan sheet. */
  function makeOff(guides, extra) {
    var weeks = {}, days = {};
    CAL.offWeeks.forEach(function (m) { weeks[m] = 1; });
    Object.keys(CAL.dOff).forEach(function (m) { CAL.dOff[m].forEach(function (v, i) { if (v) days[addD(m, i)] = 1; }); });
    (guides || []).forEach(function (g) {
      (g.off || []).forEach(function (m) { if (isDate(m)) weeks[monday(m)] = 1; });
      var dd = g.dOff || {}; Object.keys(dd).forEach(function (m) { (dd[m] || []).forEach(function (v, i) { if (v) days[addD(m, i)] = 1; }); });
      (g.weeks || []).forEach(function (w) { if (!w || !isDate(w.start)) return; if (w.off) weeks[w.start] = 1; (w.dOff || []).forEach(function (v, i) { if (v) days[addD(w.start, i)] = 1; }); });
    });
    Object.keys(extra || {}).forEach(function (d) { days[d] = 1; });
    if (root.MWCAL) { var sc = root.MWCAL.get(); (sc.off || []).forEach(function (m) { weeks[m] = 1; }); Object.keys(sc.days || {}).forEach(function (d) { days[d] = 1; }); }
    var f = function (d) { var k = dow(d); return k > 4 || !!weeks[monday(d)] || !!days[d]; };
    f.weeks = weeks; f.days = days; return f;
  }
  /* move k school days from d (k > 0 later, k < 0 earlier). A day that is not a school day counts from the school day before it. */
  function shiftDay(d, k, off) {
    if (!isDate(d) || !k) return d;
    var s = d, step = k > 0 ? 1 : -1, left = Math.abs(k), g = 0;
    while (left > 0 && g++ < 800) { s = addD(s, step); if (!off(s)) left--; }
    return s;
  }
  /* school days from a to b (positive when b is later) */
  function schoolBetween(a, b, off) {
    if (!isDate(a) || !isDate(b) || a === b) return 0;
    var step = b > a ? 1 : -1, n = 0, s = a, g = 0;
    while (s !== b && g++ < 800) { s = addD(s, step); if (!off(s)) n += step; }
    return n;
  }
  function nextSchool(d, off) { var s = d, g = 0; while (off(s) && g++ < 60) s = addD(s, 1); return s; }

  /* lesson plan weeks from lpRead for one class, one per Monday, in order */
  function cleanWeeks(weeks) {
    var seen = {}, out = [];
    (weeks || []).forEach(function (w) { if (!w || !isDate(w.start) || seen[w.start]) return; seen[w.start] = 1; out.push({ start: w.start, tab: w.tab || "", days: [0, 1, 2, 3, 4].map(function (i) { return String((w.days || [])[i] == null ? "" : w.days[i]); }), objective: w.objective || "", standard: w.standard || "" }); });
    out.sort(function (a, b) { return a.start < b.start ? -1 : 1; });
    return out;
  }
  /* days the sheet shows as no school: "No School" cells, and a week left blank between planned weeks (like spring break) */
  function sheetOff(weeks) {
    var W = cleanWeeks(weeks), out = {};
    W.forEach(function (w, i) {
      w.days.forEach(function (t, k) { if (noSchool(t)) out[addD(w.start, k)] = 1; });
      if (w.days.every(blank) && W.slice(i + 1).some(function (x) { return x.days.some(function (t) { return !blank(t) && !noSchool(t); }); })) for (var k = 0; k < 5; k++) out[addD(w.start, k)] = 1;
    });
    return out;
  }
  /* the school days with a cell, from `from` on */
  function slotsFrom(weeks, from, off) {
    var W = cleanWeeks(weeks), out = [];
    W.forEach(function (w) { if (addD(w.start, 4) < from) return; w.days.forEach(function (t, k) { var d = addD(w.start, k); if (d < from || off(d) || noSchool(t)) return; out.push({ date: d, text: t }); }); });
    return { slots: out, last: W.length ? W[W.length - 1].start : "" };
  }
  /* Push a class's plans back n school days from `from`. The first n school days get `fill`.
     Returns { changes: [{date, old, text}], slots: [dates used], extra: n days added after the last week tab } */
  function pushPlan(weeks, from, n, fill, off) {
    var S = slotsFrom(weeks, from, off), slots = S.slots.map(function (x) { return x.date; }), texts = S.slots.map(function (x) { return x.text; });
    var end = texts.length; while (end > 0 && blank(texts[end - 1])) end--;
    var need = end + n, extra = 0;
    var d = S.last ? addD(S.last, 6) : addD(from, -1);
    while (slots.length < need && extra < 400) { d = addD(d, 1); if (off(d)) continue; slots.push(d); texts.push(""); extra++; }
    var nt = slots.map(function (x, i) { return i < n ? (fill || "") : (i - n < end ? texts[i - n] : ""); });
    var changes = [];
    slots.forEach(function (x, i) { if (String(nt[i]).trim() !== String(texts[i]).trim()) changes.push({ date: x, old: texts[i], text: nt[i] }); });
    return { changes: changes, slots: slots, extra: extra, moved: Math.max(0, end) };
  }
  /* Undo a push: each saved slot gets the text n slots later; the last n get emptied */
  function pullPlan(weeks, slotDates, n) {
    var cur = {}; cleanWeeks(weeks).forEach(function (w) { w.days.forEach(function (t, k) { cur[addD(w.start, k)] = t; }); });
    var changes = [];
    slotDates.forEach(function (d, i) { var t = i + n < slotDates.length ? (cur[slotDates[i + n]] || "") : "", o = cur[d] || ""; if (String(t).trim() !== String(o).trim()) changes.push({ date: d, old: o, text: t }); });
    return changes;
  }
  /* turn cell changes into lpWrite weeks. Unchanged days are "" (lpWrite leaves them); a cell to empty gets one space. */
  function toWrite(changes, weeks) {
    var by = {}, names = {};
    cleanWeeks(weeks).forEach(function (w) { names[w.start] = w.tab; });
    changes.forEach(function (c) { var m = monday(c.date); (by[m] = by[m] || ["", "", "", "", ""])[dow(c.date)] = blank(c.text) ? " " : String(c.text).slice(0, 4000); });
    var starts = Object.keys(by).sort(), lastNum = 0;
    cleanWeeks(weeks).forEach(function (w) { var m = String(w.tab).match(/week\s*(\d+)/i); if (m) lastNum = +m[1]; });
    var add = 0;
    return starts.map(function (s) { var o = { start: s, days: by[s] }; if (!names[s]) { add++; if (lastNum) o.wk = lastNum + add; } return o; });
  }

  /* ---------- one assignment's lines in a cell ---------- */
  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
  function urlOf(link) { link = String(link || ""); return /^https?:\/\//.test(link) ? link : SITE + link; }
  /* find the lines for an assignment in a cell: its web address line and the title line above it */
  function findLines(text, link, title) {
    var L = String(text || "").split("\n"), u = urlOf(link), i = -1;
    for (var k = 0; k < L.length; k++) if (L[k].trim() === u) { i = k; break; }
    if (i < 0) return null;
    var from = i, t = i > 0 ? L[i - 1] : "", a = norm(title).replace(/^\d+ [a-z0-9 ]*?(?= worksheet| explorer)/, ""), b = norm(t);
    if (i > 0 && !/^https?:\/\//.test(t.trim()) && b && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0 || norm(title).indexOf(b) >= 0)) from = i - 1;
    return { from: from, to: i, lines: L.slice(from, i + 1) };
  }
  function removeLines(text, hit) { var L = String(text || "").split("\n"); L.splice(hit.from, hit.to - hit.from + 1); return L.join("\n").replace(/^\s+$/, ""); }
  function addLines(text, lines) { var t = String(text || ""); return (blank(t) ? "" : t.replace(/\s+$/, "") + "\n") + lines.join("\n"); }
  /* where an assignment sits in a class's plan: the cell nearest `near` that has its web address */
  function locate(weeks, link, title, near) {
    var best = null;
    cleanWeeks(weeks).forEach(function (w) { w.days.forEach(function (t, k) { var h = findLines(t, link, title); if (!h) return; var d = addD(w.start, k), gap = near ? Math.abs(pd(d) - pd(near)) : 0; if (!best || gap < best.gap) best = { date: d, hit: h, text: t, gap: gap }; }); });
    return best;
  }
  /* move one assignment's lines from one day to another */
  function moveLines(weeks, link, title, fromDate, toDate) {
    var cur = {}; cleanWeeks(weeks).forEach(function (w) { w.days.forEach(function (t, k) { cur[addD(w.start, k)] = t; }); });
    var h = findLines(cur[fromDate], link, title); if (!h) return null;
    var a = removeLines(cur[fromDate], h), b = addLines(fromDate === toDate ? a : cur[toDate] || "", h.lines);
    if (fromDate === toDate) return [];
    return [{ date: fromDate, old: cur[fromDate] || "", text: a }, { date: toDate, old: cur[toDate] || "", text: b }];
  }

  /* ---------- saved pacing guides (the packed JSON the Teacher Page saves) ---------- */
  function itemDate(w, x) { var d = +x.d; return addD(w.start, d >= 0 && d <= 4 ? d : 0); }
  function placeItem(G, x, date) {
    var m = monday(date), w = G.weeks.filter(function (y) { return y.start === m && !y.off; })[0];
    if (!w) { var live = G.weeks.filter(function (y) { return !y.off; }); w = live[live.length - 1]; if (!w) return false; x.d = 4; } else x.d = dow(date);
    w.items = w.items || []; w.items.push(x); w.lock = 1; return true;
  }
  /* every guide item on or after `from` moves n school days later; returns {data, moved} */
  function guidePush(dataStr, from, n, off) {
    var G; try { G = JSON.parse(dataStr || "{}"); } catch (e) { return { data: dataStr, moved: 0 }; }
    if (!Array.isArray(G.weeks)) return { data: dataStr, moved: 0 };
    var move = [];
    G.weeks.forEach(function (w) { if (w.off || w.taught || !Array.isArray(w.items)) return; w.items = w.items.filter(function (x) { var d = itemDate(w, x); if (d < from) return true; move.push({ x: x, d: d }); w.lock = 1; return false; }); });
    move.forEach(function (m) { if (m.x.du && m.x.du >= from) m.x.du = shiftDay(m.x.du, n, off); placeItem(G, m.x, shiftDay(m.d, n, off)); });
    return { data: JSON.stringify(G), moved: move.length };
  }
  /* one item (by link) moves to a new day, and gets a new due date if one is given */
  function guideMove(dataStr, link, near, toDate, due) {
    var G; try { G = JSON.parse(dataStr || "{}"); } catch (e) { return { data: dataStr, moved: 0 }; }
    if (!Array.isArray(G.weeks)) return { data: dataStr, moved: 0 };
    var best = null;
    G.weeks.forEach(function (w) { (w.items || []).forEach(function (x, j) { if (x.h !== link) return; var d = itemDate(w, x), gap = near ? Math.abs(pd(d) - pd(near)) : 0; if (!best || gap < best.gap) best = { w: w, j: j, x: x, gap: gap }; }); });
    if (!best) return { data: dataStr, moved: 0 };
    best.w.items.splice(best.j, 1); best.w.lock = 1;
    if (due !== undefined) { if (due) best.x.du = due; else delete best.x.du; }
    placeItem(G, best.x, toDate);
    return { data: JSON.stringify(G), moved: 1 };
  }

  /* ---------- catch up: drop days, or join a day with the one before, and pull the rest earlier ---------- */
  /* ops: { "2027-01-12": "drop" | "join" }. Returns { changes, slots, removed: [dates], map(date) } */
  function catchUp(weeks, from, ops, off) {
    var S = slotsFrom(weeks, from, off), slots = S.slots.map(function (x) { return x.date; }), texts = S.slots.map(function (x) { return x.text; });
    var keep = [], removed = [];
    slots.forEach(function (d, i) { var op = ops[d]; if (op === "join" && keep.length) { var k = keep.length - 1; keep[k] = blank(keep[k]) ? texts[i] : blank(texts[i]) ? keep[k] : String(keep[k]).replace(/\s+$/, "") + "\n" + texts[i]; removed.push(d); } else if (op === "drop") removed.push(d); else keep.push(texts[i]); });
    var changes = [];
    slots.forEach(function (d, i) { var t = i < keep.length ? keep[i] : ""; if (String(t).trim() !== String(texts[i]).trim()) changes.push({ date: d, old: texts[i], text: t }); });
    removed.sort();
    var map = function (d) { if (!isDate(d) || d < from) return d; var n = 0; removed.forEach(function (r) { if (r <= d) n++; }); return n ? shiftDay(d, -n, off) : d; };
    return { changes: changes, slots: slots, removed: removed, map: map };
  }
  /* move every guide item on or after `from` with a date function */
  function guideMap(dataStr, from, fn) {
    var G; try { G = JSON.parse(dataStr || "{}"); } catch (e) { return { data: dataStr, moved: 0 }; }
    if (!Array.isArray(G.weeks)) return { data: dataStr, moved: 0 };
    var move = [];
    G.weeks.forEach(function (w) { if (w.off || w.taught || !Array.isArray(w.items)) return; w.items = w.items.filter(function (x) { var d = itemDate(w, x); if (d < from) return true; var nd = fn(d); if (nd === d && !(x.du && fn(x.du) !== x.du)) return true; move.push({ x: x, d: nd }); w.lock = 1; return false; }); });
    move.forEach(function (m) { if (m.x.du && m.x.du >= from) m.x.du = fn(m.x.du); placeItem(G, m.x, m.d); });
    return { data: JSON.stringify(G), moved: move.length };
  }

  /* class names on the lesson plan sheet carry the hour, like "6th Grade Science 1st hour" */
  function hourOf(cls) { var m = String(cls || "").match(/(\d)(st|nd|rd|th)\s+hour/i); return m ? m[1] + m[2].toLowerCase() : ""; }
  function areaOf(cls) { var c = String(cls || ""); return /histor|geograph|social/i.test(c) ? "ss" : /\bela\b|reading|english|language arts/i.test(c) ? "ela" : /\bmath/i.test(c) ? "math" : "sci"; }

  root.MWPB = { SITE: SITE, CAL: CAL, pd: pd, ymd: ymd, addD: addD, dow: dow, monday: monday, isDate: isDate, blank: blank, noSchool: noSchool,
    makeOff: makeOff, shiftDay: shiftDay, schoolBetween: schoolBetween, nextSchool: nextSchool, cleanWeeks: cleanWeeks, sheetOff: sheetOff,
    slotsFrom: slotsFrom, pushPlan: pushPlan, pullPlan: pullPlan, toWrite: toWrite, urlOf: urlOf, findLines: findLines, locate: locate, moveLines: moveLines,
    guidePush: guidePush, guideMove: guideMove, catchUp: catchUp, guideMap: guideMap, hourOf: hourOf, areaOf: areaOf };
})(typeof window !== "undefined" ? window : globalThis);

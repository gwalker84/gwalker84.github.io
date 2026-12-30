/* Walker Labs Hall Pass: shared helpers for the student page (/labs/hall-pass/), the teacher board
   (/tests/teacher/hall-pass/) and the quiet background save on teacher pages (wl-teacher.js).
   No server update: a student's trip is sent as "live" updates (the same ones the Live monitor uses), one session per trip,
   with page "HALL PASS: <place>". The teacher board reads them back, and keeps every trip in a week log
   (doc unit:hp-<Monday yyyy-mm-dd>) so the history lasts after the Live tab's 24 hours.
   Settings: doc unit:hall-pass. What students may read about the board: doc unit:hall-pass-now
   (how many are out in each hour, each student's passes this week under a scrambled key, trips the teacher marked back). */
(function () {
  if (window.MWHP) return;
  var DEF = { on: true, places: ["Restroom", "Water", "Nurse", "Office", "Locker", "Counselor"], max: 8, atOnce: 1, perWeek: 0, area: "sci" };
  function settings(doc) {
    var s = Object.assign({}, DEF, doc && typeof doc === "object" ? doc : {});
    s.places = (Array.isArray(s.places) ? s.places : DEF.places).map(function (p) { return String(p || "").trim().slice(0, 30); }).filter(Boolean).slice(0, 12);
    if (!s.places.length) s.places = DEF.places.slice();
    s.max = Math.max(1, Math.min(60, Number(s.max) || DEF.max));
    s.atOnce = Math.max(0, Math.min(10, Math.round(Number(s.atOnce)))); if (!isFinite(s.atOnce)) s.atOnce = 1;
    s.perWeek = Math.max(0, Math.min(50, Math.round(Number(s.perWeek) || 0)));
    s.area = /^(sci|ss|ela|math)$/.test(s.area) ? s.area : "sci";
    s.on = s.on !== false;
    return s;
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function ymd(d) { d = new Date(d); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function monday(d) { var x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function weekKey(d) { return "unit:hp-" + ymd(monday(d)); }
  function nk(n) { var p = String(n || "").toLowerCase().replace(/[^a-z' -]/g, " ").trim().split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1] : p[0] || ""; }
  function skey(name, hour) { return nk(name) + "|" + String(hour || ""); }
  /* a short scrambled key, so the public "now" doc never lists names */
  function hash(name, hour) {
    var txt = "wl-hp|" + skey(name, hour);
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b).slice(0, 6), function (x) { return x.toString(16).padStart(2, "0"); }).join("");
      }).catch(function () { return small(txt); });
    }
    return Promise.resolve(small(txt));
  }
  function small(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return "f" + (h >>> 0).toString(16); }
  function isTrip(r) { return r && (/^HALL PASS/.test(String(r.page || "")) || /^\/labs\/hall-pass\//.test(String(r.path || ""))); }
  function placeOf(page) { var m = /^HALL PASS:\s*(.+)$/.exec(String(page || "")); return m ? m[1].trim().slice(0, 30) : "Hall"; }
  /* one trip from one live session row. Back time = the last update when the student tapped I'm back. */
  function tripFromRow(r) {
    var at = Number(r.at) || 0, st = Number(r.started) || 0, back = r.status === "done";
    var m = /out at (\d+)/.exec(String(r.prog || "")); var out = m ? Number(m[1]) : st || at;
    var b2 = /back at (\d+)/.exec(String(r.prog || "")); var bk = back ? (b2 ? Number(b2[1]) : at) : 0;
    return { s: String(r.sid || ""), n: String(r.name || "").replace(/\s*\(no PIN\)$/, ""), h: String(r.hour || ""), g: String(r.grade || ""), p: placeOf(r.page), o: out, b: bk, l: at };
  }
  function trips(rows) { var out = {}; (rows || []).forEach(function (r) { if (!isTrip(r)) return; var t = tripFromRow(r); if (!t.s) return; var o = out[t.s]; if (!o || t.l >= o.l) out[t.s] = t; }); return out; }
  /* merge new trips into a week log; returns true if anything changed. The teacher's "marked back" (m) always wins. */
  function merge(log, list) {
    log.t = log.t || {}; var ch = false;
    list.forEach(function (t) {
      var k = t.s, o = log.t[k];
      if (!o) { log.t[k] = { n: t.n, h: t.h, p: t.p, o: t.o, b: t.b || 0 }; if (t.by) log.t[k].by = t.by; ch = true; return; }
      if (o.m) return;
      if (t.b && !o.b) { o.b = t.b; ch = true; }
      if (t.m && !o.m) { o.m = 1; o.b = t.b || Date.now(); ch = true; }
    });
    return ch;
  }
  /* keep a week log under the server's size limit: oldest finished trips get shorter names first */
  function trim(log) { var s = JSON.stringify(log); if (s.length < 43000) return log; var ks = Object.keys(log.t).sort(function (a, b) { return log.t[a].o - log.t[b].o; }); while (JSON.stringify(log).length > 43000 && ks.length > 50) delete log.t[ks.shift()]; return log; }
  function mins(ms) { return Math.max(0, Math.round(ms / 60000)); }
  function clock(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ":" + pad(s % 60); }
  function time(ms) { return new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
  window.MWHP = { DEF: DEF, settings: settings, ymd: ymd, monday: monday, weekKey: weekKey, nk: nk, skey: skey, hash: hash, isTrip: isTrip, placeOf: placeOf, tripFromRow: tripFromRow, trips: trips, merge: merge, trim: trim, mins: mins, clock: clock, time: time };
})();

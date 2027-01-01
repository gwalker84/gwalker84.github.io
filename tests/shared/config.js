/* Web app address from Google Apps Script (Deploy > Web app). Leave empty to turn off automatic score saving. */
window.RESULTS_URL = "https://script.google.com/macros/s/AKfycbw6iV9Dlg_DQlH2wE8epfaoYe8ZSAUmy1uBvjI_jKA7gBZbH5wGelH8N1lKiFn1x50WKA/exec";

/* Student preview (Teacher Home → See it as a student): while it's on, nothing a "student" does is saved.
   Reads still work; anything that would save to the Google Sheet gets a pretend "saved" answer. Teacher pages are never affected. */
(function () {
  var P = null; try { P = JSON.parse(localStorage.getItem("mwPreview") || "null"); } catch (e) {}
  if (!P || window.__mwPreviewGuard || /\/teacher(\/|$)/.test(location.pathname)) return;
  window.__mwPreviewGuard = 1; window.MW_PREVIEW = P;
  var READ = /^(my|mine|absentDay|docGet|npGet|xpBoard|ptMine|goalList|lqState|ver|accGet|lpInfo|lpRead|qotdState|qotdWall|qotdMine|qotdQuiz|qotdCheck|qotdList|etGet|wcMine|avMine|avClass)$/;
  function isWrite(u, body) {
    if (!/script\.google\.com/.test(String(u))) return false;
    try { var d = JSON.parse(typeof body === "string" ? body : ""); return !READ.test(d.action || ""); } catch (e) { return true; }
  }
  var f = window.fetch && window.fetch.bind(window);
  if (f) window.fetch = function (u, o) {
    if (o && o.method === "POST" && isWrite(u, o.body)) return Promise.resolve(new Response(JSON.stringify({ ok: true, preview: true, saved: 0, items: [], rows: [], goals: [] }), { headers: { "Content-Type": "application/json" } }));
    return f(u, o);
  };
  if (navigator.sendBeacon) { var sb = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = function (u, d) { return /script\.google\.com/.test(String(u)) ? true : sb(u, d); }; }
  function banner() {
    if (document.getElementById("mw-preview")) return;
    var b = document.createElement("div"); b.id = "mw-preview"; b.setAttribute("role", "status");
    b.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#3a2f5c;color:#fff;padding:8px 14px;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;font:600 15px Lexend,system-ui,sans-serif;box-shadow:0 -4px 16px #0004";
    b.innerHTML = '👀 Student preview (' + (P.grade || "") + 'th grade, ' + (P.hour || "") + ' hour). Nothing you do is saved. <button id="mw-prev-x" style="font:inherit;background:#f2b632;color:#231a00;border:0;border-radius:10px;padding:6px 14px;cursor:pointer">Exit preview</button>';
    document.body.appendChild(b);
    document.getElementById("mw-prev-x").onclick = function () {
      try { localStorage.removeItem("mwPreview"); if (P.prev) localStorage.setItem("mwStudent", P.prev); else localStorage.removeItem("mwStudent");
        ["mwXP", "mwMiss", "mwStreak"].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
      location.href = "/teacher/";
    };
  }
  if (document.body) banner(); else document.addEventListener("DOMContentLoaded", banner);
})();

/* Wi-Fi drop safety net ("outbox"): turned-in work and scores that can't reach the results server right now are kept on
   this device (localStorage "mwOutbox") and sent by themselves when the connection comes back: on the next page load, when
   the browser says it's back online, and every 30 seconds while anything is waiting. Kept: result rows (labs, games,
   worksheets, tests, quizzes) and student turn-ins (exit tickets, Question of the Day, weekly quiz, Daily Dive).
   Not kept: live monitor pings, reads, teacher pages, student preview. The server already ignores repeats (same Submission
   ID, or one answer per student per day/ticket), so a resend never makes a second row. A small note near the bottom (above the Home and Menu
   buttons; clicks go through it) tells the student what's happening. */
(function () {
  if (window.__mwOutbox || window.MW_PREVIEW || /\/teacher(\/|$)/.test(location.pathname)) return;
  window.__mwOutbox = 1;
  var K = "mwOutbox", LOCK = "mwOutboxLock", SHAKY = "mwOutboxShaky", MAXAGE = 10 * 864e5;
  var TURNIN = /^(etSubmit|qotdSubmit|qotdCheckSubmit|qotdQuizSubmit|diveSubmit|wcSubmit)$/;
  var f = window.fetch && window.fetch.bind(window); if (!f) return;
  function api(u) { return /script\.google\.com/.test(String(u)); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function read() { var q; try { q = JSON.parse(ls(K) || "[]"); } catch (e) { q = []; } if (!Array.isArray(q)) q = []; var old = Date.now() - MAXAGE; return q.filter(function (x) { return x && x.b && x.t > old; }); }
  function write(q) {
    q = q.slice(-200); if (!q.length) return ls(K, null);
    try { localStorage.setItem(K, JSON.stringify(q)); return; } catch (e) {}
    /* out of room on this device: drop the writing replays (then the work counts) from waiting work, never the work itself */
    ["rp", "sig"].some(function (f) { q.forEach(function (x) { try { var d = JSON.parse(x.b); if (d && d[f] !== undefined) { delete d[f]; x.b = JSON.stringify(d); } } catch (e) {} });
      try { localStorage.setItem(K, JSON.stringify(q)); return true; } catch (e) { return false; } });
  }
  function put(it) { var q = read().filter(function (x) { return x.k !== it.k; }); q.push(it); write(q); }
  function drop(it) { write(read().filter(function (x) { return !(x.k === it.k && x.t === it.t); })); }
  function shaky() { return Date.now() - (+ls(SHAKY) || 0) < 180000; }
  function bad() { ls(SHAKY, String(Date.now())); }
  function online() { return navigator.onLine !== false; }
  /* what kind of send this is: null = not kept */
  function kind(body) {
    var d; try { d = JSON.parse(body); } catch (e) { return null; }
    if (!d || typeof d !== "object" || Array.isArray(d) || d.live || d.token) return null;
    if (d.action) return TURNIN.test(d.action) && d.name ? { d: d, t: 1, k: [d.action, d.name, d.hour, d.day, d.week, d.code].join("|") } : null;
    if (typeof d.name !== "string" || !d.name.trim()) return null;
    if (!d.sid) d.sid = "ob-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); /* so a resend is spotted as a repeat */
    return { d: d, t: 0, k: "r|" + d.sid };
  }
  function fake(t) { return new Response(JSON.stringify(t ? { ok: false, error: "offline", queued: true } : { ok: true, queued: true }), { headers: { "Content-Type": "application/json" } }); }

  window.fetch = function (u, o) {
    if (!(o && o.method === "POST" && typeof o.body === "string" && api(u))) return f(u, o);
    var k = kind(o.body);
    if (!k) return online() ? f(u, o).catch(function (e) { bad(); throw e; }) : f(u, o);
    var body = JSON.stringify(k.d), it = { k: k.k, t: Date.now(), b: body, u: String(u), n: 0 };
    if (!online()) { put(it); paint(); return Promise.resolve(fake(k.t)); }
    var early = shaky(); if (early) put(it); /* the connection has been failing: keep a copy first, in case the page closes mid-send */
    return f(u, Object.assign({}, o, { body: body })).then(function (r) {
      if (r.status >= 500) { if (!early) put(it); bad(); later(); return fake(k.t); }
      ls(SHAKY, null); if (early) drop(it); if (read().length) later(); return r;
    }, function () { if (!early) put(it); bad(); paint(); later(); return fake(k.t); });
  };
  /* a beacon can't be kept (its body can't be read back), so while offline the page's own fetch fallback is used instead */
  if (navigator.sendBeacon) { var sb = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = function (u, x) { if (api(u) && (!online() || shaky())) return false; return sb(u, x); }; }

  var busy = false, sent = 0, timer = null;
  function later(ms) { clearTimeout(timer); timer = setTimeout(flush, ms || 20000); }
  function flush() {
    if (busy || !online()) return paint();
    var q = read(); if (!q.length) return paint();
    if (Date.now() - (+ls(LOCK) || 0) < 25000) { later(30000); return; } /* another tab is sending */
    busy = true; ls(LOCK, String(Date.now())); paint();
    var i = 0;
    (function next() {
      if (i >= q.length) return done(true);
      var it = q[i++]; ls(LOCK, String(Date.now()));
      f(it.u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: it.b }).then(function (r) {
        if (r.status >= 500) throw new Error("server " + r.status);
        return r.text().then(function (txt) { var j = null; try { j = JSON.parse(txt); } catch (e) {}
          if (j && j.error === "busy") throw new Error("busy");
          drop(it); sent++; ls(SHAKY, null); paint(); next(); });
      }).catch(function () {
        var cur = read().filter(function (x) { return x.k === it.k && x.t === it.t; })[0];
        if (cur) { cur.n = (cur.n || 0) + 1; if (cur.n >= 12) drop(cur); else put(cur); }
        bad(); done(false);
      });
    })();
    function done(ok) { busy = false; ls(LOCK, null); if (read().length) later(ok ? 3000 : 20000); paint(); }
  }

  /* ---------- the note for students ---------- */
  var hideT = null;
  function paint() {
    if (!document.body) return;
    var el = document.getElementById("mw-outbox"), n = read().length, txt = "", bg = "#1f3a44";
    if (!online()) txt = n ? "📶 No Wi-Fi. Your work is saved on this device (" + n + " waiting). It will send to Mr. Walker by itself when the Wi-Fi is back." : "📶 No Wi-Fi right now. Keep working. Anything you turn in waits on this device and sends when the Wi-Fi is back.";
    else if (n && busy) txt = "📶 Sending your saved work to Mr. Walker (" + n + " left)…";
    else if (n) txt = "📶 Your work is saved on this device (" + n + " waiting). It will send by itself when the connection works again.";
    else if (sent) { txt = "✓ Back online. Your saved work was sent to Mr. Walker."; bg = "#1b7a3a"; }
    if (!txt) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("div"); el.id = "mw-outbox"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); document.body.appendChild(el); }
    el.style.cssText = "position:fixed;left:50%;bottom:70px;transform:translateX(-50%);pointer-events:none;z-index:99998;width:max-content;max-width:min(460px,calc(100vw - 24px));box-sizing:border-box;padding:10px 14px;border-radius:14px;background:" + bg + ";color:#fff;font:600 14px/1.4 Lexend,system-ui,sans-serif;box-shadow:0 8px 24px #0005";
    el.textContent = txt;
    clearTimeout(hideT); if (!n && online() && sent) hideT = setTimeout(function () { sent = 0; paint(); }, 6000);
  }
  window.mwOutbox = { count: function () { return read().length; }, flush: flush };
  addEventListener("online", function () { paint(); setTimeout(flush, 1500); });
  addEventListener("offline", paint);
  addEventListener("storage", function (e) { if (e.key === K) paint(); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") flush(); });
  setInterval(function () { if (!busy && read().length) flush(); }, 30000);
  function start() { paint(); setTimeout(flush, 2000); }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();

/* Student PINs (results server version 24): adds the student's sign-in key ("stok") to what a page sends about
   the signed-in student, so the server knows it's really them. Pages send beacons through fetch instead while a key
   is saved (a beacon can't carry it). In student preview, the teacher's sign-in goes along instead. Also loads the
   PIN sign-in box (/shared/signin.js) on student pages. */
(function () {
  if (window.__mwStok) return; window.__mwStok = 1;
  function me() { try { return JSON.parse(localStorage.getItem("mwStudent") || "null"); } catch (e) { return null; } }
  function nm(v) { return String(v || "").toLowerCase().replace(/[^a-z' -]/g, " ").replace(/\s+/g, " ").trim(); }
  function same(a, b) { a = nm(a); b = nm(b); if (!a || !b) return false; if (a === b) return true; var A = a.split(" "), B = b.split(" "); return A.length > 1 && B.length > 1 && A[0] === B[0] && A[A.length - 1] === B[B.length - 1]; }
  function teacher() { try { return sessionStorage.getItem("mwTeacherToken") || (JSON.parse(localStorage.getItem("mwTeacherRemember") || "null") || {}).token || ""; } catch (e) { return ""; } }
  function add(body) {
    var d; try { d = JSON.parse(body); } catch (e) { return body; }
    if (!d || typeof d !== "object" || Array.isArray(d) || d.stok || d.token) return body;
    if (window.MW_PREVIEW) { var t = teacher(); if (!t) return body; d.token = t; return JSON.stringify(d); }
    var s = me(); if (!s || !s.stok || typeof d.name !== "string" || !same(d.name, s.name) || (d.hour && String(d.hour) !== String(s.hour))) return body;
    d.stok = s.stok; return JSON.stringify(d);
  }
  var f = window.fetch && window.fetch.bind(window);
  if (f) window.fetch = function (u, o) {
    if (o && o.method === "POST" && typeof o.body === "string" && /script\.google\.com/.test(String(u))) o = Object.assign({}, o, { body: add(o.body) });
    return f(u, o);
  };
  if (navigator.sendBeacon) { var sb = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = function (u, x) { var s = me(); if (s && s.stok && /script\.google\.com/.test(String(u))) return false; return sb(u, x); }; }
  if (!/\/teacher(\/|$)/.test(location.pathname) && !window.MWSignIn && !document.querySelector('script[src="/shared/signin.js"]')) {
    var sc = document.createElement("script"); sc.src = "/shared/signin.js"; sc.async = true; (document.head || document.documentElement).appendChild(sc);
  }
})();

/* Separate teachers (results server version 33): a student from another teacher's classes sends "tch" (their teacher
   group) so they only ever see their own classmates; Mr. Walker's master sign-in sends "view" while he looks at
   another teacher's students, with a bar on teacher pages to switch back. ?school=CODE on any page picks the teacher. */
(function () {
  if (window.__mwTch) return; window.__mwTch = 1;
  var ok = function (c) { return /^[a-z0-9]{2,20}$/.test(c || ""); };
  try { var q = new URLSearchParams(location.search).get("school"); if (q != null) { q = q.toLowerCase().replace(/[^a-z0-9]/g, ""); if (ok(q) && q !== "walker" && q !== "mrwalker") localStorage.setItem("mwTch", q); else localStorage.setItem("mwTch", ""); } } catch (e) {}
  function tch() { try { var t = localStorage.getItem("mwTch"); if (ok(t)) return t; var s = JSON.parse(localStorage.getItem("mwStudent") || "null"); return s && ok(s.tch) ? s.tch : ""; } catch (e) { return ""; } }
  function view() { try { var v = JSON.parse(localStorage.getItem("mwView") || "null"); return v && ok(v.code) ? v : null; } catch (e) { return null; } }
  function admin() { try { var m = JSON.parse(sessionStorage.getItem("mwTeacherToken_me") || "null") || (JSON.parse(localStorage.getItem("mwTeacherRemember") || "null") || {}).me; return !!(m && m.admin); } catch (e) { return false; } }
  window.MWTch = { tch: tch, view: view, admin: admin, set: function (c) { try { localStorage.setItem("mwTch", ok(c) ? c : ""); } catch (e) {} },
    setView: function (v) { try { if (v && ok(v.code)) localStorage.setItem("mwView", JSON.stringify({ code: v.code, label: String(v.label || v.code).slice(0, 60) })); else localStorage.removeItem("mwView"); sessionStorage.removeItem("wlOverview"); sessionStorage.removeItem("mwLQ"); } catch (e) {} } };
  function add(body) {
    var d; try { d = JSON.parse(body); } catch (e) { return body; }
    if (!d || typeof d !== "object" || Array.isArray(d)) return body;
    if (d.token) { var v = view(); if (!v || d.view !== undefined) return body; d.view = v.code; return JSON.stringify(d); }
    if (window.MW_PREVIEW) { var pv = view(); if (pv && d.view === undefined) { d.view = pv.code; return JSON.stringify(d); } return body; } /* preview: the teacher's sign-in goes along */
    var t = tch(); if (!t || d.tch !== undefined) return body; d.tch = t; return JSON.stringify(d);
  }
  var f = window.fetch && window.fetch.bind(window);
  if (f) window.fetch = function (u, o) {
    if (o && o.method === "POST" && typeof o.body === "string" && /script\.google\.com/.test(String(u))) o = Object.assign({}, o, { body: add(o.body) });
    return f(u, o);
  };
  /* a beacon can't be changed, so pages send it through fetch instead while a teacher group is picked */
  if (navigator.sendBeacon) { var sb = navigator.sendBeacon.bind(navigator); navigator.sendBeacon = function (u, x) { if (tch() && /script\.google\.com/.test(String(u))) return false; return sb(u, x); }; }
  /* teacher pages: say whose students these are while looking at another teacher's */
  function bar() {
    var v = view(); if (!v || !admin() || !/\/teacher(\/|$)/.test(location.pathname) || document.getElementById("mw-view-bar")) return;
    var b = document.createElement("div"); b.id = "mw-view-bar"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Whose students");
    b.style.cssText = "display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;padding:8px 14px;background:#5b2a86;color:#fff;font:600 15px/1.4 Lexend,system-ui,sans-serif;position:sticky;top:0;z-index:1000;overflow-anchor:none";
    var s = document.createElement("span"); s.textContent = "👀 You're looking at " + v.label + "'s students.";
    var x = document.createElement("button"); x.type = "button"; x.textContent = "Back to my students";
    x.style.cssText = "font:600 14px Lexend,sans-serif;min-height:36px;padding:4px 14px;border-radius:10px;border:2px solid #f2b632;background:#f2b632;color:#231a00;cursor:pointer";
    x.onclick = function () { window.MWTch.setView(null); location.reload(); };
    b.appendChild(s); b.appendChild(x); document.documentElement.style.overflowAnchor = "none"; document.body.insertBefore(b, document.body.firstChild);
  }
  if (document.body) bar(); else document.addEventListener("DOMContentLoaded", bar);
})();

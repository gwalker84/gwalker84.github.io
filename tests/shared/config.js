/* Web app address from Google Apps Script (Deploy > Web app). Leave empty to turn off automatic score saving. */
window.RESULTS_URL = "https://script.google.com/macros/s/AKfycbw6iV9Dlg_DQlH2wE8epfaoYe8ZSAUmy1uBvjI_jKA7gBZbH5wGelH8N1lKiFn1x50WKA/exec";

/* Student preview (Teacher Home → See it as a student): while it's on, nothing a "student" does is saved.
   Reads still work; anything that would save to the Google Sheet gets a pretend "saved" answer. Teacher pages are never affected. */
(function () {
  var P = null; try { P = JSON.parse(localStorage.getItem("mwPreview") || "null"); } catch (e) {}
  if (!P || window.__mwPreviewGuard || /\/teacher(\/|$)/.test(location.pathname)) return;
  window.__mwPreviewGuard = 1; window.MW_PREVIEW = P;
  var READ = /^(my|mine|absentDay|docGet|npGet|xpBoard|ptMine|goalList|lqState|ver|accGet|lpInfo|lpRead|qotdState|qotdWall|qotdMine|qotdQuiz|qotdCheck|qotdList|etGet)$/;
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

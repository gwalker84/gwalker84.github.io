/* Sub mode: on a day Mr. Walker turns it on (Teacher Home → 🧑‍🏫 Sub mode), game pages show a
   "Sub day: go to My Assignments" screen instead of the game, and the Walker Labs home page marks the games as closed.
   Loaded by /shared/tracker.js. Asks the server once every few minutes ("smState"); before server version 29 it does nothing.
   A teacher signed in on this device (Teacher Page) is never locked out. */
(function () {
  if (window.__mwSub) return; window.__mwSub = true;
  var path = location.pathname;
  if (/^\/(teacher|tests\/teacher|sub)\//.test(path)) return;
  var GAMES = [/^\/virtual-labs\/science-dash\//, /^\/labs\/vocab-wordle\//, /^\/hidden-treasure\//, /^\/geography\/trade-game\//];
  var kind = GAMES.some(function (r) { return r.test(path); }) ? "g" : /escape/.test(path) ? "e" : /^\/labs\/?$/.test(path) || path === "/" || path === "/index.html" ? "hub" : "";
  if (!kind) return;
  function teacher() { try { if (sessionStorage.getItem("mwTeacherToken")) return true; var r = JSON.parse(localStorage.getItem("mwTeacherRemember") || "null"); return !!(r && r.token && r.exp > Date.now()); } catch (e) { return false; } }
  if (teacher()) return;
  var K = "mwSubMode";
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function cached() { try { var c = JSON.parse(localStorage.getItem(K) || "null"); if (c && c.day === today() && Date.now() - c.t < 4 * 60000) return c.sub; } catch (e) {} return undefined; }
  function apply(sub) {
    if (!sub || !sub.on) return;
    if (kind === "hub") { mark(sub); return; }
    if ((kind === "g" && sub.g) || (kind === "e" && sub.e)) lock(kind);
  }
  function lock(k) {
    if (document.getElementById("mwSubLock")) return;
    var d = document.createElement("div"); d.id = "mwSubLock"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-labelledby", "mwSubT");
    d.style.cssText = "position:fixed;inset:0;z-index:2147483646;background:#1d1537;color:#fff;display:flex;align-items:center;justify-content:center;padding:20px;font:18px/1.5 Lexend,system-ui,sans-serif;text-align:center";
    d.innerHTML = '<div style="max-width:520px"><div style="font-size:64px" aria-hidden="true">📋</div>' +
      '<h1 id="mwSubT" style="font:700 32px Fredoka,Lexend,sans-serif;margin:8px 0">Sub day</h1>' +
      '<p style="margin:0 0 20px">Mr. Walker is out today, so ' + (k === "e" ? "escape rooms are" : "games are") + ' closed. Your work for today is on My Assignments.</p>' +
      '<p style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:0"><a href="/assignments/" style="background:#f2b632;color:#231a00;font:700 20px Fredoka,sans-serif;padding:14px 26px;border-radius:14px;text-decoration:none">📋 My Assignments</a>' +
      '<a href="/labs/" style="background:#ffffff22;color:#fff;font:600 18px Fredoka,sans-serif;padding:14px 22px;border-radius:14px;text-decoration:none">← Walker Labs</a></p></div>';
    (document.body || document.documentElement).appendChild(d);
    try { document.documentElement.style.overflow = "hidden"; } catch (e) {}
    var a = d.querySelector("a"); if (a) try { a.focus(); } catch (e) {}
    /* stop game sounds and timers that already started */
    try { document.querySelectorAll("audio,video").forEach(function (m) { m.pause(); }); } catch (e) {}
    try { if (window.AudioContext && window.__mwAudio) window.__mwAudio.suspend(); } catch (e) {}
  }
  function mark(sub) {
    var shut = [];
    if (sub.g) shut.push('a[href="/hidden-treasure/"]', 'a[href="/virtual-labs/science-dash/"]', 'a[href="/labs/vocab-wordle/"]');
    if (sub.e) shut.push('a[href="/virtual-labs/escape-rooms/"]', 'a[href="/geography/escape-rooms/"]', 'a[href="/math/escape-rooms/"]');
    document.querySelectorAll(shut.join(",")).forEach(function (a) {
      a.style.opacity = ".45"; a.setAttribute("aria-disabled", "true"); a.title = "Closed on sub days";
      var s = a.querySelector("small"); if (s) s.textContent = "Closed today (sub day). Do My Assignments first.";
      a.addEventListener("click", function (e) { e.preventDefault(); location.href = "/assignments/"; });
    });
    var big = document.querySelector('a.big[href="/assignments/"] small'); if (big && sub.g) big.textContent = "Sub day: your work for today is here. Games are closed today.";
  }
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  var c = cached(); if (c !== undefined) { ready(function () { apply(c); }); return; }
  function ask(url) {
    fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "smState" }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { var sub = j && j.ok && j.sub ? j.sub : { on: false }; try { localStorage.setItem(K, JSON.stringify({ day: today(), t: Date.now(), sub: sub })); } catch (e) {} ready(function () { apply(sub); }); })
      .catch(function () {});
  }
  if (window.RESULTS_URL) ask(window.RESULTS_URL);
  else { var s = document.createElement("script"); s.src = "/tests/shared/config.js"; s.onload = function () { if (window.RESULTS_URL) ask(window.RESULTS_URL); }; document.head.appendChild(s); }
})();

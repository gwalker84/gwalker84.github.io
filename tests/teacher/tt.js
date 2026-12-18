/* Shared sign-in for the extra teacher pages (Gradebook, Mastery, Live Quiz, Sub Day).
   Uses the same teacher sign-in as the Teacher Page (same browser tab stays signed in).
   Page calls TT.start(onReady). Then TT.api({...}) sends an action with the teacher token. */
(function () {
  var TK = "mwTeacherToken";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  var ME = null;
  function url() { return window.RESULTS_URL || ""; }
  async function raw(d) { var r = await fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) }); return r.json(); }
  async function api(d) {
    var j = await raw(Object.assign({ token: ME && ME.token || "" }, d));
    if (!j.ok && j.error === "signin") { signOut("Your sign-in expired. Please sign in again."); throw new Error("signin"); }
    if (!j.ok && j.error === "action") j.error = "the results server needs its version 21 update (see the Teacher Page)";
    return j;
  }
  function gate(msg, ready) {
    var g = $("tt-gate"), app = $("tt-app"); app.hidden = true; g.hidden = false;
    g.innerHTML = '<section class="card" style="max-width:440px;margin:30px auto"><h2>Teacher sign in</h2><p class="sub">Use your Teacher Page username and password.</p>' +
      '<form id="tt-f" style="display:grid;gap:10px"><label style="font-weight:600">Username<input id="tt-u" autocomplete="username" autocapitalize="off" spellcheck="false" required></label>' +
      '<label style="font-weight:600">Password<input id="tt-p" type="password" autocomplete="current-password" required></label>' + (window.MWREM ? MWREM.box("tt-rem") : "") + '<button class="pri" type="submit">Sign in</button>' +
      '<p id="tt-e" style="color:var(--bad);font-weight:600;min-height:1.4em;margin:0" aria-live="polite">' + esc(msg || "") + '</p></form><p class="sub" style="margin:10px 0 0">New to Walker Labs? <a href="/teacher/welcome/">Read the new teacher guide</a>.</p></section>';
    $("tt-u").focus();
    $("tt-f").onsubmit = async function (e) {
      e.preventDefault(); $("tt-e").textContent = "Signing in…";
      try {
        var j = await raw({ action: "login", user: $("tt-u").value, pw: $("tt-p").value });
        if (!j.ok) { $("tt-e").textContent = j.error === "locked" ? "Too many tries. Wait 15 minutes." : "That username or password is not right."; return; }
        ME = { token: j.token, name: j.name, access: j.access, admin: j.admin };
        try { sessionStorage.setItem(TK, j.token); sessionStorage.setItem(TK + "_me", JSON.stringify({ name: j.name, access: j.access, admin: j.admin })); } catch (x) {}
        var rb = document.getElementById("tt-rem"); if (window.MWREM && rb) { MWREM.pref(rb.checked); if (rb.checked) { await MWREM.renew(j.token, { name: j.name, access: j.access, admin: j.admin }); try { ME.token = sessionStorage.getItem(TK) || ME.token; } catch (x) {} } }
        show(ready);
      } catch (x) { $("tt-e").textContent = "Could not reach your Google Sheet. Check the internet and try again."; }
    };
  }
  var READY = null;
  function show(ready) { $("tt-gate").hidden = true; $("tt-app").hidden = false; var w = $("tt-who"); if (w) w.innerHTML = "Signed in as <b>" + esc(ME.name) + '</b> · <a href="#" id="tt-out">Sign out</a>'; var o = $("tt-out"); if (o) o.onclick = function (e) { e.preventDefault(); signOut(""); }; ready(ME); }
  function signOut(msg) { try { if (window.MWREM) MWREM.forget(); sessionStorage.removeItem(TK); sessionStorage.removeItem(TK + "_me"); } catch (x) {} ME = null; gate(msg, READY); }
  function start(ready) {
    READY = ready;
    if (!url()) { $("tt-gate").innerHTML = '<section class="card"><h2>Not connected</h2><p>Score saving is not set up on this site yet.</p></section>'; return; }
    try { var t = sessionStorage.getItem(TK), m = JSON.parse(sessionStorage.getItem(TK + "_me") || "null"); if (t && m) { ME = Object.assign({ token: t }, m); setTimeout(function () { show(ready); }, 0); return; } } catch (x) {}
    gate("", ready);
  }
  /* area helper: teachers with both can switch */
  function areas() { return !ME ? [] : ME.admin || ME.access === "both" ? ["sci", "ss", "ela", "math"] : [["ss", "ela", "math"].indexOf(ME.access) >= 0 ? ME.access : "sci"]; }
  window.TT = { start: start, api: api, esc: esc, me: function () { return ME; }, areas: areas };
})();

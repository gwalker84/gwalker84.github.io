/* "Remember me on this computer": keeps a teacher signed in for 7 days in this browser, across tabs.
   Used by the Teacher Page (app.js) and every teacher tool page (tt.js). Load it before those. */
(function () {
  var TK = "mwTeacherToken", RK = "mwTeacherRemember";
  function get() { try { var r = JSON.parse(localStorage.getItem(RK) || "null"); if (r && r.token && r.exp > Date.now() + 60000) return r; localStorage.removeItem(RK); } catch (e) {} return null; }
  /* restore into this tab before the page reads its sign-in */
  try { var r = get(); if (r && !sessionStorage.getItem(TK)) { sessionStorage.setItem(TK, r.token); sessionStorage.setItem(TK + "_me", JSON.stringify(r.me)); } } catch (e) {}
  function url() { return window.RESULTS_URL || ""; }
  function renew(token, me) {
    if (!url()) return Promise.resolve(false);
    return fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "renew", token: token, remember: true }) })
      .then(function (x) { return x.json(); }).then(function (j) {
        if (!j.ok || !j.token) return false;
        try { localStorage.setItem(RK, JSON.stringify({ token: j.token, exp: j.exp, me: me })); sessionStorage.setItem(TK, j.token); } catch (e) {}
        return true;
      }).catch(function () { return false; });
  }
  function forget() { try { localStorage.removeItem(RK); } catch (e) {} }
  function box(id) { return '<label style="display:flex;align-items:center;gap:8px;font-weight:600;font-size:15px;margin:4px 0"><input type="checkbox" id="' + id + '" style="width:20px;height:20px;min-height:0;margin:0"' + (localStorage.getItem("mwRememberPref") === "1" ? " checked" : "") + '> Remember me on this computer (7 days)</label><p style="margin:0 0 6px;font-size:13px;opacity:.75">Only on your own computer, not a shared one.</p>'; }
  function pref(on) { try { localStorage.setItem("mwRememberPref", on ? "1" : "0"); } catch (e) {} }
  /* slide the 7 days forward once a day while you keep using it */
  function refresh() { var r = get(); if (r && r.exp - Date.now() < 6 * 864e5) renew(r.token, r.me); }
  window.MWREM = { get: get, renew: renew, forget: forget, box: box, pref: pref, refresh: refresh };
  /* main Teacher Page: add the box to its sign-in form and remember after signing in */
  document.addEventListener("DOMContentLoaded", function () {
    var go = document.getElementById("go"), f = document.getElementById("f");
    if (go && f && document.getElementById("gate") && !document.getElementById("remTP")) {
      go.insertAdjacentHTML("beforebegin", box("remTP"));
      document.getElementById("remTP").onchange = function (e) { pref(e.target.checked); };
      var last = "";
      setInterval(function () {
        var t = "", me = null; try { t = sessionStorage.getItem(TK) || ""; me = JSON.parse(sessionStorage.getItem(TK + "_me") || "null"); } catch (e) {}
        if (!t) { last = ""; return; }
        if (t === last) return; last = t;
        var cb = document.getElementById("remTP"), r = get();
        if (r && r.token === t) return;
        if (cb && cb.checked && me) renew(t, me).then(function (ok) { if (ok) last = sessionStorage.getItem(TK) || ""; });
      }, 1000);
    }
    setTimeout(refresh, 3000);
  });
})();

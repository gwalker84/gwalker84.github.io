/* Walker Labs Test Lock Mode (student side). Loaded by the Test Center test page (/tests/take/) and the 9 Weeks and
   Semester test page (/tests/benchmark/). Off unless the teacher turns it on (Teacher Home → Test Lock, doc unit:test-lock).
   While it is on, a test starts full screen. Leaving the test (another tab, another app or window, or out of full screen)
   is counted, shows on the teacher's Live monitor, and goes on the student's results as a note.
   In "lock" mode the test is covered until the teacher types the unlock code on the student's device.
   The code is never sent to students: only a scrambled copy (SHA-256 with a random salt) is in the settings.
   Not used in Review or Vocab Sheet mode, in student preview, or for students the teacher left out. */
(function () {
  if (window.MW_TESTLOCK) return;
  var P = new URLSearchParams(location.search), path = location.pathname;
  var isBench = /^\/tests\/benchmark\/?/.test(path), isTake = /^\/tests\/take\/?/.test(path);
  if (!isBench && !isTake) return;
  if (isBench && !(P.get("b") && P.get("m") === "test")) return;
  if (isTake && (P.get("m") === "review" || P.get("m") === "sheet")) return;
  var KEY = "mwTL:" + path + location.search, ST = load(), SET = null, gateEl = null, lockEl = null, started = false, done = false, fails = 0, waitTo = 0;
  function load() { try { var x = JSON.parse(localStorage.getItem(KEY) || "null"); if (x && Date.now() - x.t < 4 * 36e5) return x; } catch (e) {} return { t: Date.now(), lv: 0, lk: 0, un: 0, locked: false, ev: [] }; }
  function save() { ST.t = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  function stamp() { return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
  function stu() { try { return JSON.parse(localStorage.getItem("mwStudent") || "null") || {}; } catch (e) { return {}; } }
  function tw() { return stu().tch ? "your teacher" : "Mr. Walker"; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function nk(n) { var p = String(n || "").toLowerCase().replace(/[^a-z' -]/g, " ").trim().split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1] : p[0] || ""; }
  function sha(t) {
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve("");
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, "0"); }).join(""); });
  }
  function note(txt) { ST.ev.push(stamp() + " " + txt); ST.ev = ST.ev.slice(-12); save(); try { if (window.mwLive && window.mwLive.note) window.mwLive.note("Test Lock: " + txt); } catch (e) {} }
  function finished() {
    if (done) return true;
    try { if (window.mwLiveDone && window.mwLiveDone()) return (done = true); } catch (e) {}
    var r = document.getElementById("results"); if (r && !r.hidden && r.innerHTML.trim()) return (done = true);
    return false;
  }
  function inTestMode() { if (isBench) return true; var t = document.getElementById("mTest"); return !!(t && t.classList.contains("on")); }
  function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function canFs() { var d = document.documentElement; return !!(d.requestFullscreen || d.webkitRequestFullscreen); }
  function goFs() { if (!SET.fs || !canFs() || fsOn()) return; var d = document.documentElement; try { var r = (d.requestFullscreen || d.webkitRequestFullscreen).call(d); if (r && r.catch) r.catch(function () {}); } catch (e) {} }
  function exitFs() { try { if (fsOn()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} }

  /* ---------- the screens ---------- */
  function css() {
    if (document.getElementById("tl-css")) return;
    var s = document.createElement("style"); s.id = "tl-css";
    s.textContent = ".tl-over{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;padding:16px;background:rgba(9,18,34,.94);font-family:Lexend,system-ui,sans-serif}" +
      ".tl-box{max-width:520px;width:100%;background:#fff;color:#14203a;border-radius:20px;padding:24px 22px;box-shadow:0 20px 60px #0008;text-align:center}" +
      ".tl-box h2{font:700 26px Fredoka,Lexend,sans-serif;margin:0 0 10px;color:#14203a}.tl-box p{font-size:17px;line-height:1.55;margin:0 0 12px}" +
      ".tl-box ul{text-align:left;font-size:16px;line-height:1.5;margin:0 0 14px;padding-left:22px}" +
      ".tl-btn{min-height:52px;width:100%;border:0;border-radius:14px;background:#2f6fde;color:#fff;font:700 19px Lexend,system-ui,sans-serif;cursor:pointer;margin-top:6px}" +
      ".tl-btn:focus-visible,.tl-in:focus-visible{outline:3px solid #f2b632;outline-offset:3px}.tl-btn:disabled{opacity:.55;cursor:default}" +
      ".tl-in{width:100%;min-height:52px;font:700 26px Lexend,monospace;letter-spacing:.3em;text-align:center;border:2px solid #b9c6dd;border-radius:14px;padding:6px 10px;box-sizing:border-box;margin:4px 0 8px}" +
      ".tl-msg{min-height:1.4em;font-weight:700;color:#b42318}.tl-lock h2{color:#b42318}.tl-small{font-size:14px!important;color:#4a5874}" +
      "@media print{.tl-over{display:none!important}}";
    document.head.appendChild(s);
  }
  function gate() {
    css(); gateEl = document.createElement("div"); gateEl.className = "tl-over"; gateEl.setAttribute("role", "dialog"); gateEl.setAttribute("aria-modal", "true"); gateEl.setAttribute("aria-labelledby", "tlG");
    var lock = SET.act === "lock";
    gateEl.innerHTML = '<div class="tl-box"><h2 id="tlG">🔒 Test Lock is on</h2><p>This test uses Test Lock. Before you start:</p><ul>' +
      (SET.fs && canFs() ? "<li>The test opens full screen. Stay in full screen until you turn it in.</li>" : "") +
      "<li>Don't leave the test: no other tabs, apps or windows.</li>" +
      (lock ? "<li>If you leave, the test locks, and only " + tw() + " can unlock it.</li>" : "<li>If you leave, " + tw() + " is told, and it goes on your results.</li>") +
      '</ul><button type="button" class="tl-btn" id="tlStart">Start the test</button><p class="tl-small" style="margin-top:10px">' + (ST.lv ? "You have left this test " + ST.lv + " time" + (ST.lv === 1 ? "" : "s") + " so far." : "") + "</p></div>";
    document.body.appendChild(gateEl);
    var b = document.getElementById("tlStart"); b.focus();
    b.onclick = function () { goFs(); started = true; gateEl.remove(); gateEl = null; note("started the test" + (SET.fs && canFs() ? " in full screen" : "")); if (ST.locked) showLock(); };
  }
  function showLock() {
    if (lockEl || done) return; css();
    lockEl = document.createElement("div"); lockEl.className = "tl-over tl-lock"; lockEl.setAttribute("role", "alertdialog"); lockEl.setAttribute("aria-modal", "true"); lockEl.setAttribute("aria-labelledby", "tlL");
    lockEl.innerHTML = '<div class="tl-box"><h2 id="tlL">🔒 Test locked</h2><p>You left the test, so it locked. Your answers are safe. Raise your hand: ' + tw() + " will type the unlock code.</p>" +
      '<form id="tlF"><label for="tlC" style="font-weight:700;display:block">Unlock code (for ' + tw() + ')</label><input class="tl-in" id="tlC" type="password" inputmode="numeric" autocomplete="off" maxlength="8"><p class="tl-msg" id="tlM" aria-live="assertive"></p><button class="tl-btn" type="submit">Unlock</button></form>' +
      '<p class="tl-small" style="margin-top:10px">Left the test ' + ST.lv + " time" + (ST.lv === 1 ? "" : "s") + ".</p></div>";
    document.body.appendChild(lockEl);
    var inp = document.getElementById("tlC"); inp.focus();
    document.getElementById("tlF").onsubmit = function (e) {
      e.preventDefault(); var m = document.getElementById("tlM"), code = inp.value.replace(/\D/g, "");
      if (Date.now() < waitTo) { m.textContent = "Too many tries. Wait a minute."; return; }
      if (!code) { m.textContent = "Type the code."; return; }
      sha((SET.salt || "") + code).then(function (h) {
        if (h && h === SET.h) { fails = 0; ST.locked = false; ST.un++; save(); note("unlocked by " + tw()); lockEl.remove(); lockEl = null; goFs(); return; }
        fails++; inp.value = ""; if (fails >= 5) { waitTo = Date.now() + 60000; fails = 0; m.textContent = "Too many tries. Wait a minute, then try again."; note("5 wrong unlock codes"); } else m.textContent = "That code isn't right.";
      });
    };
  }
  /* ---------- leaving the test ---------- */
  var away = false;
  function left(why) {
    if (!started || done || finished() || away) return;
    away = true; ST.lv++;
    var lock = SET.act === "lock" && SET.h;
    if (lock && !ST.locked) { ST.locked = true; ST.lk++; }
    save(); note("left the test (" + why + ")" + (lock ? ", locked" : ""));
    if (lock) showLock();
  }
  function back() { away = false; }
  function watch() {
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") left("switched tab"); else back(); });
    window.addEventListener("blur", function () { setTimeout(function () { if (!document.hasFocus() && document.visibilityState === "visible" && !(document.activeElement && document.activeElement.tagName === "IFRAME")) left("other window"); }, 400); });
    window.addEventListener("focus", back);
    var fsc = function () { if (!fsOn() && SET.fs && canFs() && started && !done) { left("left full screen"); setTimeout(back, 300); } };
    document.addEventListener("fullscreenchange", fsc); document.addEventListener("webkitfullscreenchange", fsc);
    setInterval(function () { if (!done && finished()) { exitFs(); if (lockEl) { lockEl.remove(); lockEl = null; } } }, 1000);
  }
  function setOk(s) {
    if (!s || !s.on) return false;
    if (isBench ? s.bench === false : s.unit === false) return false;
    return true;
  }
  function begin(s) {
    SET = s; if (!setOk(SET) || window.MW_PREVIEW) return;
    var me = stu();
    var go = function () { if (!inTestMode() || finished()) return; watch(); gate(); };
    var skip = Array.isArray(SET.skip) && SET.skip.length && me.name ? sha("wl-tl|" + nk(me.name) + "|" + String(me.hour || "")).then(function (h) { return SET.skip.indexOf(h.slice(0, 12)) >= 0; }) : Promise.resolve(false);
    skip.then(function (sk) { if (sk) return; var n = 0, t = setInterval(function () { n++; if (inTestMode() || n > 40) { clearInterval(t); go(); } }, 250); });
  }
  /* the note that goes on the student's results */
  window.MW_TESTLOCK = {
    on: function () { return !!(SET && setOk(SET) && started); },
    note: function () { if (!SET || !started) return ""; if (!ST.lv) return "Test Lock: stayed in the test"; return "Test Lock: left the test " + ST.lv + " time" + (ST.lv === 1 ? "" : "s") + (ST.lk ? " (locked " + ST.lk + ", unlocked " + ST.un + ")" : ""); },
    clear: function () { done = true; try { localStorage.removeItem(KEY); } catch (e) {} exitFs(); }
  };
  function url() { return window.RESULTS_URL || ""; }
  var cached = null; try { cached = JSON.parse(localStorage.getItem("mwTLset") || "null"); } catch (e) {}
  function fetchSet() {
    if (!url()) return Promise.resolve(cached);
    return fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "docGet", key: "unit:test-lock" }) })
      .then(function (r) { return r.json(); }).then(function (j) { var d = j && j.ok ? j.doc : cached; try { localStorage.setItem("mwTLset", JSON.stringify(d || null)); } catch (e) {} return d; })
      .catch(function () { return cached; });
  }
  function boot() { fetchSet().then(begin); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();

/* Lab Safety Certification lock (no server update needed).
   Unless the teacher turns it off (Teacher Home → 🥽 Lab Safety), hands-on science labs and dissections ask a signed-in student
   to pass the Lab Safety Certification (/virtual-labs/lab-safety/) first. Games, review pages and worksheets stay open.
   - Setting: doc "unit:lab-safety" {v:1, req, ok:{"first last|hour": "YYYY-MM-DD"}}. No doc means ON (he asked for it on by default). Docs are per teacher (server v33).
     "ok" holds students the teacher marked certified by hand (for example, a paper safety test).
   - Certified: this device's "mwLabSafe" (saved when they pass), the teacher's "ok" list, or a passing results row (action "mine").
   - A teacher signed in on this device is never locked out (student preview still sees the lock). If the server can't be
     reached, nothing is locked. Loaded by /shared/tracker.js. */
(function () {
  if (window.__mwLabSafe || window.MW_LAB_SAFETY_PAGE) return; window.__mwLabSafe = true;
  var m = location.pathname.match(/^\/virtual-labs\/([a-z0-9-]+)\/(index\.html)?$/); if (!m) return;
  var LABS = ["cell-explorer", "microscope", "food-web", "photosynthesis", "heredity", "natural-selection", "plant-growth", "chemical-reactions",
    "waves", "forces-motion", "energy-skate-park", "thermal-energy", "solar-cooker", "states-of-matter", "atom-builder", "magnet-lab", "gravity-orbits",
    "moon-phases", "water-cycle", "rock-cycle", "weather-climate", "earth-systems", "eco-town", "plate-tectonics", "plate-sandbox", "3d-models",
    "scale-explorer", "data-detective", "predict-test", "mystery-pond", "egg-drop", "global-winds", "front-builder", "shadow-tracker", "water-drop",
    "graph-detective", "dissections"];
  if (LABS.indexOf(m[1]) < 0 && !/^dissect-/.test(m[1])) return;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  var KEY = "unit:lab-safety", CK = "mwLSCfg", PASS = 80;
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }
  function teacher() { try { if (sessionStorage.getItem("mwTeacherToken")) return true; var r = JSON.parse(localStorage.getItem("mwTeacherRemember") || "null"); return !!(r && r.token && r.exp > Date.now()); } catch (e) { return false; } }
  function nk(n) { var p = String(n || "").toLowerCase().replace(/[^a-z' -]/g, " ").trim().split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1] : p[0] || ""; }
  function stu() { var s = ls("mwStudent"); return s && s.name ? s : null; }
  function tch() { try { return window.MWTch ? MWTch.tch() : (localStorage.getItem("mwTch") || ""); } catch (e) { return ""; } }
  function who() { return tch() ? "your teacher" : "Mr. Walker"; }
  function url() { return window.RESULTS_URL || ""; }
  function post(d) { return fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) }).then(function (r) { return r.json(); }); }
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  function withUrl(fn) { if (window.RESULTS_URL !== undefined) return fn(); var s = document.createElement("script"); s.src = "/tests/shared/config.js"; s.onload = fn; s.onerror = function () {}; document.head.appendChild(s); }

  /* the switch, cached 10 minutes per teacher group */
  function cfg(cb) {
    var c = ls(CK); if (c && c.t === tch() && Date.now() - c.at < 10 * 60000) return cb(c.c);
    if (!url()) return;
    post({ action: "docGet", key: KEY }).then(function (j) {
      if (!j || !j.ok) return; /* old server or error: never lock */
      var d = j.doc && typeof j.doc === "object" ? j.doc : {}, cc = { req: d.req !== false, ok: d.ok && typeof d.ok === "object" ? d.ok : {} };
      ls(CK, { t: tch(), at: Date.now(), c: cc }); cb(cc);
    }).catch(function () {});
  }
  function certifiedHere(s, c) { var k = nk(s.name) + "|" + s.hour, mine = ls("mwLabSafe") || {}; return !!(mine[k] || (c.ok && c.ok[k])); }
  /* passed on another device? look for a passing results row */
  function certifiedServer(s, cb) {
    var mk = "mwLSMine", m = ls(mk), k = nk(s.name) + "|" + s.hour;
    if (m && m.k === k && Date.now() - m.at < 5 * 60000) return cb(m.v);
    post({ action: "mine", name: s.name, hour: s.hour }).then(function (j) {
      if (!j || !j.ok) return cb(true); /* can't tell: don't lock */
      var best = (j.rows || []).filter(function (r) { return r.id === "lab:/virtual-labs/lab-safety/"; }).map(function (r) { return { at: r.at, p: Number(r.adj !== "" && r.adj != null ? r.adj : r.score) }; })
        .filter(function (r) { return r.p >= PASS; }).sort(function (a, b) { return b.p - a.p; })[0];
      if (best) { var mine = ls("mwLabSafe") || {}; mine[k] = { at: best.at, pct: best.p, code: "" }; ls("mwLabSafe", mine); }
      ls(mk, { k: k, at: Date.now(), v: !!best }); cb(!!best);
    }).catch(function () { cb(true); });
  }

  var box = null;
  function lock(kind) {
    var s = stu(), next = encodeURIComponent("/virtual-labs/" + m[1] + "/");
    if (!box) {
      box = document.createElement("div"); box.id = "mwLabSafeLock"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "mwLST");
      box.style.cssText = "position:fixed;inset:0;z-index:99990;background:rgba(9,32,29,.94);color:#fff;display:flex;align-items:center;justify-content:center;padding:20px;font:18px/1.5 Lexend,system-ui,sans-serif;text-align:center;overflow:auto";
      (document.body || document.documentElement).appendChild(box);
      try { document.documentElement.style.overflow = "hidden"; } catch (e) {}
    }
    var btn = "font:700 19px Fredoka,Lexend,sans-serif;padding:13px 24px;border-radius:14px;text-decoration:none;border:0;cursor:pointer;display:inline-block";
    if (kind === "check") { box.innerHTML = '<div style="max-width:520px"><div style="font-size:60px" aria-hidden="true">🥽</div><h1 id="mwLST" style="font:700 28px Fredoka,Lexend,sans-serif;margin:8px 0">Checking your Lab Safety Certificate…</h1></div>'; return; }
    box.innerHTML = '<div style="max-width:540px"><div style="font-size:64px" aria-hidden="true">🥽</div>' +
      '<h1 id="mwLST" style="font:700 30px Fredoka,Lexend,sans-serif;margin:8px 0">Lab Safety Certificate needed</h1>' +
      (kind === "signin"
        ? '<p style="margin:0 0 20px">' + who() + ' wants everyone Lab Safety Certified before using the virtual labs. Sign in first so we can check yours.</p>' +
          '<p style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:0"><button type="button" id="mwLSIn" style="' + btn + ';background:#f2b632;color:#231a00">Sign in</button>'
        : '<p style="margin:0 0 20px">' + who() + ' wants everyone to pass the Lab Safety Certification before using the virtual labs. It takes about 20 minutes, and you come right back here when you pass.</p>' +
          '<p style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin:0"><a id="mwLSGo" href="/virtual-labs/lab-safety/?next=' + next + '" style="' + btn + ';background:#f2b632;color:#231a00">🥽 Start Lab Safety</a>') +
      '<a href="/labs/" style="' + btn + ';background:#ffffff22;color:#fff">← Walker Labs</a></p>' +
      (s ? '<p style="font-size:14px;opacity:.8;margin:18px 0 0">Signed in as ' + String(s.name).replace(/[<>&"]/g, "") + ', ' + String(s.hour).replace(/[<>&"]/g, "") + ' hour.</p>' : "") + '</div>';
    var f = box.querySelector("#mwLSIn, #mwLSGo"); if (f) { try { f.focus(); } catch (e) {} }
    var si = box.querySelector("#mwLSIn"); if (si) si.onclick = function () { if (window.mwStudent) mwStudent.signIn(); };
  }
  function unlock() { if (box) { box.remove(); box = null; try { document.documentElement.style.overflow = ""; } catch (e) {} } }

  function run() {
    if (teacher() && !window.MW_PREVIEW) return unlock();
    cfg(function (c) {
      if (!c.req) return unlock();
      var s = stu();
      if (!s) return ready(function () { lock("signin"); });
      if (certifiedHere(s, c)) return unlock();
      ready(function () { lock("check"); });
      certifiedServer(s, function (ok) { ready(function () { if (ok) unlock(); else lock("need"); }); });
    });
  }
  addEventListener("mwstudent", function () { if (box || stu()) run(); });
  withUrl(run);
  window.MWLabSafe = { KEY: KEY, LABS: LABS, refresh: function () { ls(CK, null); run(); } };
})();

/* Walker Labs reading levels: Easier, On level and Harder versions of a reading.
   Used by Science in Real Life, Geography in Real Life and Lesson Sheets. Easier is the same story in shorter sentences and
   simpler words (the questions still work), and Harder is the on-level story plus a "Go deeper" paragraph and a Think deeper question.
   The student picks a level with three buttons; the choice is kept on the device for that student.
   The teacher (Teacher Home → Reading Levels, doc unit:reading-levels) can set a starting level for any student and can turn
   switching off. Student names never go in that doc, only a scrambled key. */
(function () {
  if (window.MWRL) return;
  var NAMES = { e: "Easier", o: "On level", x: "Harder" }, K = "mwReadLevel", SET = null, READY = null, MINE = {};
  function stu() { try { var s = window.mwStudent && window.mwStudent.get ? window.mwStudent.get() : JSON.parse(localStorage.getItem("mwStudent") || "null"); return s && s.name ? s : null; } catch (e) { return null; } }
  function nk(n) { var p = String(n || "").toLowerCase().replace(/[^a-z' -]/g, " ").trim().split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1] : p[0] || ""; }
  function who() { var s = stu(); return s ? nk(s.name) + "|" + String(s.hour || "") : "anon"; }
  function sha(t) { if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve(""); return crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b).slice(0, 6), function (x) { return x.toString(16).padStart(2, "0"); }).join(""); }).catch(function () { return ""; }); }
  function own() { try { var a = JSON.parse(localStorage.getItem(K) || "{}") || {}; return a[who()] || ""; } catch (e) { return ""; } }
  function setOwn(v) { try { var a = JSON.parse(localStorage.getItem(K) || "{}") || {}; a[who()] = v; localStorage.setItem(K, JSON.stringify(a)); } catch (e) {} }
  function load() {
    if (READY) return READY;
    try { SET = JSON.parse(localStorage.getItem("mwRLset") || "null"); } catch (e) {}
    var u = window.RESULTS_URL;
    var get = function () {
      u = window.RESULTS_URL; if (!u || window.MW_PREVIEW_NOFETCH) return Promise.resolve(SET);
      return fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "docGet", key: "unit:reading-levels" }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (j && j.ok) { SET = j.doc || null; try { localStorage.setItem("mwRLset", JSON.stringify(SET)); } catch (e) {} } return SET; }).catch(function () { return SET; });
    };
    READY = (u ? get() : new Promise(function (ok) { setTimeout(function () { get().then(ok); }, 1200); })).then(teacherLevel);
    return READY;
  }
  var TL = "", TLWHO = "";
  function teacherLevel() { var w = who(); TLWHO = w; if (!SET || !SET.lv || w === "anon") { TL = ""; return Promise.resolve(); } return sha("wl-rl|" + w).then(function (h) { TL = SET.lv[h] || ""; }); }
  function canSwitch() { return !(SET && SET.swap === false); }
  function level() {
    if (TLWHO !== who()) { teacherLevel(); }
    if (!canSwitch()) return TL || "o";
    return own() || TL || "o";
  }
  /* the three buttons; onChange(level) runs after a pick */
  function chips(onChange) {
    var lv = level(), d = document.createElement("div"); d.className = "mwrl"; d.setAttribute("role", "group"); d.setAttribute("aria-label", "Reading level");
    if (!document.getElementById("mwrl-css")) { var s = document.createElement("style"); s.id = "mwrl-css";
      s.textContent = ".mwrl{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 12px}.mwrl .lb{font-weight:600;font-size:15px;margin-right:2px}" +
        ".mwrl button{min-height:40px;padding:4px 14px;border-radius:999px;border:2px solid var(--wl-line,#c9d3e3);background:var(--wl-card,#fff);color:var(--wl-ink,#14203a);font:600 15px var(--wl-font,Lexend,system-ui,sans-serif);cursor:pointer}" +
        ".mwrl button[aria-pressed=true]{border-color:var(--wl-primary,#2f6fde);background:var(--wl-blue-bg,#e6eefc);color:var(--wl-primary,#2f6fde)}.mwrl button:focus-visible{outline:3px solid var(--wl-gold,#f2b632);outline-offset:2px}" +
        ".mwrl .fx{font-size:14px;color:var(--wl-mut,#5a6782)}" +
        ".mwrl-deep{border-left:4px solid var(--wl-purple,#6b4bd6);background:var(--wl-purple-bg,#efeafd);border-radius:10px;padding:12px 14px;margin:4px 0 14px;max-width:72ch}" +
        ".mwrl-deep h3{margin:0 0 6px;font:700 18px var(--wl-head,Fredoka,sans-serif)}.mwrl-deep p{margin:0 0 8px;font-size:17px;line-height:1.6}.mwrl-deep p:last-child{margin-bottom:0}" +
        "@media print{.mwrl{display:none!important}}";
      document.head.appendChild(s); }
    if (!canSwitch()) { d.innerHTML = '<span class="fx">Reading level: <b>' + NAMES[lv] + "</b></span>"; return d; }
    d.innerHTML = '<span class="lb">Reading level</span>' + ["e", "o", "x"].map(function (k) { return '<button type="button" data-lv="' + k + '" aria-pressed="' + (k === lv) + '">' + NAMES[k] + "</button>"; }).join("");
    d.addEventListener("click", function (e) { var b = e.target.closest("button[data-lv]"); if (!b) return; setOwn(b.dataset.lv); onChange(b.dataset.lv); });
    return d;
  }
  /* the Go deeper box for Harder */
  function deep(lvData, esc) {
    if (!lvData || !lvData.x) return "";
    return '<div class="mwrl-deep"><h3>🔭 Go deeper</h3><p>' + esc(lvData.x) + "</p>" + (lvData.xq ? "<p><b>Think deeper:</b> " + esc(lvData.xq) + ' <span style="color:var(--wl-mut,#5a6782);font-size:15px">(Talk it over or write it in your notebook.)</span></p>' : "") + "</div>";
  }
  window.MWRL = { NAMES: NAMES, load: load, level: level, chips: chips, deep: deep, canSwitch: canSwitch, refresh: teacherLevel };
})();

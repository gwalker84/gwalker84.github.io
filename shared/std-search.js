/* Standards search for the teacher pages.
   Type a code (6.PS4.2, 6ps42, PA.A.2, 6.3.5, CR.4) or a topic (waves, fractions, Jamestown) and see each matching standard:
   subject, grade, title, what it says, the pacing-guide weeks it is taught, and the Walker Labs items made for it.
   Client only: it reads the site's own data files (loading any the page hasn't loaded yet).

   A page can set, before or after loading this file:
     window.MW_STDSEARCH = { subject:"sci"|"ss"|"ela"|"math"|"cr"|"", grade:"5".."8"|"",
                             actions:[{ label:"Use on this ticket", run:function(rec){...}, show:function(rec){return true} }] }
   Any element with a data-std-search attribute opens the search (data-std-search="waves" starts with that text).
   With no such element, a floating "Standards" button is added. Also: MWStdSearch.open("waves"). */
(function () {
  if (window.MWStdSearch) return;
  var D = document, LOADED = null, IDX = null, ST = { q: "", subj: null, grade: null, open: false, n: 30 };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var SUBJ = { sci: "Science", ss: "Social Studies", ela: "ELA", math: "Math", cr: "Careers" };
  var SCOL = { sci: "#0b6e7a", ss: "#8a4b14", ela: "#7b2d8e", math: "#1f6f3a", cr: "#5b3a8c" };
  var PACE = { sci5: "5th Science", sci6: "6th Science", sci7: "7th Science", sci8: "8th Science", ss6: "6th Geography", careers: "7th & 8th Careers" };
  var TYPES = ["Explorer", "Slides", "Lab", "Worksheet", "Vocab sheet", "Vocab test", "Review", "Real Life", "Unit test", "Escape room"];
  var STOP = { the: 1, and: 1, of: 1, a: 1, an: 1, to: 1, in: 1, on: 1, for: 1, with: 1, about: 1, how: 1, what: 1, is: 1, are: 1, standard: 1, standards: 1, grade: 1, th: 1 };

  function cfg() { return window.MW_STDSEARCH || {}; }
  function load(src) { return new Promise(function (ok) { var s = D.createElement("script"); s.src = src; s.onload = ok; s.onerror = ok; D.head.appendChild(s); }); }
  function ensureData() {
    if (LOADED) return LOADED;
    var W = window, steps = [];
    if (!W.MW_CAT) steps.push("/shared/catalog.js");
    LOADED = (async function () {
      for (var i = 0; i < steps.length; i++) await load(steps[i]);
      var C = W.MW_CAT || [];
      if (!C.some(function (x) { return x.y === "Slides"; })) await load("/shared/catalog-slides.js");
      if (!(W.MW_CAT || []).some(function (x) { return /^CR\./.test(x.s || ""); })) await load("/shared/catalog-careers.js");
      if (!(W.MW_CAT || []).some(function (x) { return x.y === "Real Life"; })) await load("/shared/catalog-reallife.js");
      if (!(W.MW_CAT || []).some(function (x) { return x.y === "Real Life" && x.a === "ss"; })) await load("/shared/catalog-georeallife.js");
      if (!W.MW_STDT) await load("/shared/std-titles.js");
      if (!W.MW_OBJ) await load("/shared/objectives.js");
      if (!W.MW_PACE) await load("/shared/pacing-data.js");
      if (!(W.MW_PACE && W.MW_PACE.careers) || !(W.MW_OBJ && W.MW_OBJ["CR.1"])) await load("/shared/careers-pace.js");
      if (!W.MW_STDX) await load("/shared/std-text.js");
      if (!W.MW_STDW) await load("/shared/std-words.js");
      IDX = build();
    })();
    return LOADED;
  }

  function subjOf(c) {
    if (/^CR\.\d+$/.test(c)) return "cr";
    if (/^\d\.\d\.[RW]\.\d+$/.test(c)) return "ela";
    if (/^PA\./.test(c) || /^\d\.(N|A|GM|D)\.\d+$/.test(c)) return "math";
    if (/^\d\.(PS|LS|ESS|ETS)\d+\.\d+$/.test(c)) return "sci";
    if (/^\d\.\d+(\.\d+)?$/.test(c)) return "ss";
    return "";
  }
  function gradeOf(c) { if (/^PA\./.test(c)) return 8; if (/^CR\./.test(c)) return 7; return +c.charAt(0) || 0; }
  function gradeTxt(r) { return r.subj === "cr" ? "7th & 8th" : r.g + "th"; }
  function flat(c) { return String(c).toUpperCase().replace(/[^0-9A-Z]/g, ""); }
  function stem(w) { w = w.toLowerCase(); if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + "y"; if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3); if (w.length > 4 && /es$/.test(w) && !/(ss|us)es$/.test(w)) return w.slice(0, -2); if (w.length > 3 && /s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.slice(0, -1); if (w.length > 5 && /ed$/.test(w)) return w.slice(0, -2); return w; }
  function words(s) { return String(s || "").toLowerCase().replace(/[’']/g, "").split(/[^a-z0-9]+/).filter(Boolean); }
  function codeOrd(c) { var s = { sci: 1, ss: 2, ela: 3, math: 4, cr: 5 }[subjOf(c)] || 9; return s + "|" + gradeOf(c) + "|" + c.replace(/\d+/g, function (n) { return ("000" + n).slice(-3); }); }

  function build() {
    var W = window, T = W.MW_STDT || {}, O = W.MW_OBJ || {}, X = W.MW_STDX || {}, WD = W.MW_STDW || {}, P = W.MW_PACE || {}, C = W.MW_CAT || [];
    var codes = {};
    [T, O, X].forEach(function (m) { Object.keys(m).forEach(function (k) { if (subjOf(k)) codes[k] = 1; }); });
    Object.keys(P).forEach(function (k) { (P[k].weeks || []).forEach(function (w) { (w.s || []).forEach(function (s) { if (subjOf(s)) codes[s] = 1; }); }); });
    var recs = {};
    Object.keys(codes).forEach(function (c) {
      var o = O[c] && O[c].o, x = X[c];
      recs[c] = { c: c, subj: subjOf(c), g: gradeOf(c), t: T[c] || "", o: o || (x && x.o) || "", src: o ? "guide" : x ? x.src : "", voc: (WD[c] && WD[c].v) || [], kw: (WD[c] && WD[c].k) || "", items: [], pace: [], kids: [], par: "" };
    });
    Object.keys(recs).forEach(function (c) { var m = /^(\d\.\d+)\.\d+$/.exec(c); if (m && recs[c].subj === "ss" && recs[m[1]]) { recs[c].par = m[1]; recs[m[1]].kids.push(c); if (!recs[c].t) recs[c].t = recs[m[1]].t; } });
    var seen = {};
    C.forEach(function (it) {
      String(it.s || "").split(/\s*,\s*/).forEach(function (s) {
        var r = recs[s]; if (!r) return; var k = s + "|" + it.h; if (seen[k]) return; seen[k] = 1; r.items.push(it);
      });
    });
    Object.keys(P).forEach(function (k) {
      (P[k].weeks || []).forEach(function (w) {
        (w.s || []).forEach(function (s) { var r = recs[s]; if (!r) return; var p = r.pace.find(function (x) { return x.k === k; }); if (!p) { p = { k: k, wk: [], u: {} }; r.pace.push(p); } p.wk.push(w.n); if (w.u) p.u[w.u] = 1; if (w.t) p.u[w.t] = 1; });
      });
    });
    var list = Object.keys(recs).map(function (c) {
      var r = recs[c];
      r.f = flat(c);
      var hayT = words(r.t), hayO = words(r.o), hayP = [], hayI = [];
      r.pace.forEach(function (p) { Object.keys(p.u).forEach(function (u) { hayP = hayP.concat(words(u)); }); });
      r.items.forEach(function (it) { hayI = hayI.concat(words(it.t)); });
      r.h = { t: hayT.map(stem), o: hayO.map(stem), p: hayP.map(stem), i: hayI.map(stem), w: words(r.kw + " " + r.voc.join(" ")).map(stem), s: words(SUBJ[r.subj]).map(stem) };
      return r;
    });
    list.sort(function (a, b) { var x = codeOrd(a.c), y = codeOrd(b.c); return x < y ? -1 : x > y ? 1 : 0; });
    return { list: list, by: recs };
  }

  function hit(arr, w) { for (var i = 0; i < arr.length; i++) { var a = arr[i]; if (a === w || (w.length >= 3 && a.indexOf(w) === 0)) return true; } return false; }
  function isCodeQ(q) { var k = q.trim().toUpperCase().replace(/\s+/g, ""); return /^(\d|PA|CR)[0-9A-Z.\-]*$/.test(k) && k.length <= 12 && !/^\d+$/.test(k) || /^\d$/.test(k); }
  function search(q) {
    var L = IDX ? IDX.list : [], sj = ST.subj, gr = ST.grade;
    var pool = L.filter(function (r) { return (!sj || r.subj === sj) && (!gr || String(r.g) === gr || (r.subj === "cr" && (gr === "7" || gr === "8"))); });
    q = String(q || "").trim();
    if (!q) return { codeQ: false, res: pool };
    if (isCodeQ(q)) {
      var k = flat(q), dotted = q.toUpperCase().replace(/\s+/g, "");
      var res = pool.filter(function (r) { return r.f.indexOf(k) === 0 || r.c.indexOf(dotted) === 0; });
      res.sort(function (a, b) { return (b.f === k) - (a.f === k) || (b.c === dotted) - (a.c === dotted); });
      if (res.length) return { codeQ: true, res: res };
    }
    var toks = words(q).filter(function (w) { return !STOP[w]; });
    if (!toks.length) return { codeQ: false, res: [] };
    var out = [];
    pool.forEach(function (r) {
      var score = 0, all = true;
      toks.forEach(function (w0) {
        var w = stem(w0), s = 0, W = w0.toUpperCase();
        if (/\d/.test(w0) && r.f.indexOf(W) >= 0) s += 8;
        if (/^(ps|ls|ess|ets)\d*$/i.test(w0) && r.f.indexOf(W) >= 0) s += 6;
        if (hit(r.h.t, w)) s += 6;
        if (hit(r.h.o, w)) s += 4;
        if (hit(r.h.p, w)) s += 2;
        if (hit(r.h.w, w)) s += 2;
        if (hit(r.h.i, w)) s += 1;
        if (hit(r.h.s, w)) s += 1;
        if (!s) all = false; score += s;
      });
      if (all) out.push({ r: r, s: score });
    });
    out.sort(function (a, b) { return b.s - a.s; });
    return { codeQ: false, res: out.map(function (x) { return x.r; }) };
  }

  function weeksTxt(a) {
    a = a.slice().sort(function (x, y) { return x - y; }); var out = [], i = 0;
    while (i < a.length) { var j = i; while (j + 1 < a.length && a[j + 1] <= a[j] + 1) j++; out.push(a[i] === a[j] ? String(a[i]) : a[i] + "–" + a[j]); i = j + 1; }
    return (a.length > 1 ? "Weeks " : "Week ") + out.join(", ");
  }
  function srcTxt(r) { return r.src === "guide" ? "From your pacing guide" : r.src === "oas" ? "Summary of the Oklahoma standard" : r.src === "site" ? "Walker Labs unit description" : ""; }

  function itemsHtml(r) {
    var g = {}; r.items.forEach(function (it) { (g[it.y] = g[it.y] || []).push(it); });
    var keys = Object.keys(g).sort(function (a, b) { var x = TYPES.indexOf(a), y = TYPES.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
    if (!keys.length) { var pr = r.par && IDX.by[r.par]; return pr && pr.items.length ? '<p class="ss-mut">Nothing on the site lists ' + esc(r.c) + ' by itself. These items are for ' + esc(r.par) + ':</p>' + itemsHtml(pr) : '<p class="ss-mut">No Walker Labs items list this standard yet.</p>'; }
    return keys.map(function (k) {
      var L = g[k].slice().sort(function (a, b) { return a.t.localeCompare(b.t, undefined, { numeric: true }); });
      return '<div class="ss-grp"><b>' + esc(k === "Worksheet" ? "Worksheets" : k === "Lab" ? "Labs & games" : k) + '</b> ' + L.map(function (it) {
        var nm = it.t.replace(new RegExp("^" + r.c.replace(/\./g, "\\.") + "\\s*"), "").replace(/ — (Unit Test|Escape Room|Review \(practice\))$/, "");
        return '<a href="' + esc(it.h) + '" target="_blank" rel="noopener">' + esc(nm || it.t) + '</a>';
      }).join(" · ") + '</div>';
    }).join("");
  }

  function cardHtml(r, i, open) {
    var A = (cfg().actions || []).filter(function (a) { return !a.show || a.show(r); });
    var pace = r.pace.map(function (p) { return '<span class="ss-chip">' + esc(PACE[p.k] || p.k) + ': ' + esc(weeksTxt(p.wk)) + '</span>'; }).join(" ");
    var fam = r.par ? '<p class="ss-mut">Part of <button class="ss-lnk" data-go="' + esc(r.par) + '">' + esc(r.par) + (IDX.by[r.par] && IDX.by[r.par].t ? " " + esc(IDX.by[r.par].t) : "") + '</button></p>' : r.kids.length ? '<p class="ss-mut">Objectives: ' + r.kids.sort(function (a, b) { return codeOrd(a) < codeOrd(b) ? -1 : 1; }).map(function (k) { return '<button class="ss-lnk" data-go="' + esc(k) + '">' + esc(k) + '</button>'; }).join(" ") + '</p>' : "";
    return '<article class="ss-card" data-i="' + i + '">' +
      '<div class="ss-top"><span class="ss-code" style="background:' + (SCOL[r.subj] || "#444") + '">' + esc(r.c) + '</span><span class="ss-meta">' + esc(SUBJ[r.subj] || "") + ' · ' + esc(gradeTxt(r)) + ' grade</span></div>' +
      (r.t ? '<h3 class="ss-t">' + esc(r.t) + '</h3>' : "") +
      (r.o ? '<p class="ss-o">' + esc(r.o) + (srcTxt(r) ? ' <span class="ss-src">' + esc(srcTxt(r)) + '</span>' : "") + '</p>' : '<p class="ss-mut">No standard text on the site yet.</p>') +
      fam +
      (r.voc.length ? '<p class="ss-mut">Key vocabulary: ' + esc(r.voc.slice(0, 10).join(", ")) + (r.voc.length > 10 ? ", …" : "") + '</p>' : "") +
      (pace ? '<p class="ss-pace">Taught: ' + pace + '</p>' : "") +
      '<details' + (open ? " open" : "") + '><summary>Walker Labs items (' + (r.items.length || (r.par && IDX.by[r.par] ? IDX.by[r.par].items.length + " for " + r.par : 0)) + ')</summary>' + itemsHtml(r) + '</details>' +
      '<div class="ss-act">' + A.map(function (a, k) { return '<button class="ss-btn ss-pri" data-a="' + k + '">' + esc(a.label) + '</button>'; }).join("") +
      '<button class="ss-btn" data-copy="c">Copy code</button><button class="ss-btn" data-copy="o">Copy code + text</button></div>' +
      '</article>';
  }

  var CSS = '.ss-fab{position:fixed;right:16px;bottom:16px;z-index:9000;border:0;border-radius:999px;padding:10px 16px;font:600 15px/1.2 Lexend,system-ui,sans-serif;background:#3a2f5c;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}' +
    '.ss-bg{position:fixed;inset:0;z-index:9500;background:rgba(20,16,35,.45);display:flex;justify-content:flex-end}.ss-bg[hidden]{display:none!important}' +
    '.ss-pan{background:#fff;color:#1d1a26;width:min(600px,100vw);height:100%;display:flex;flex-direction:column;box-shadow:-6px 0 24px rgba(0,0,0,.25);font:15px/1.45 Lexend,system-ui,sans-serif}' +
    '.ss-hd{padding:14px 16px 10px;border-bottom:1px solid #e3dff0}.ss-hd h2{margin:0 0 8px;font:700 20px/1.2 Fredoka,Lexend,system-ui,sans-serif;display:flex;justify-content:space-between;align-items:center;gap:8px}' +
    '.ss-x{border:1px solid #cfc8e6;background:#fff;border-radius:10px;font-size:18px;min-width:40px;min-height:40px;cursor:pointer;color:inherit}' +
    '.ss-in{width:100%;box-sizing:border-box;font:inherit;font-size:17px;padding:10px 12px;border:2px solid #b9b0d9;border-radius:12px}.ss-in:focus{outline:none;border-color:#5b3a8c}' +
    '.ss-f{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.ss-f button{font:inherit;font-size:13px;border:1px solid #cfc8e6;background:#f6f4fb;border-radius:999px;padding:4px 10px;cursor:pointer;color:inherit}.ss-f button.on{background:#3a2f5c;border-color:#3a2f5c;color:#fff}' +
    '.ss-hint{margin:8px 0 0;font-size:13px;color:#6b6580}.ss-body{overflow:auto;padding:12px 16px 24px;flex:1}' +
    '.ss-card{border:1px solid #e3dff0;border-radius:14px;padding:12px 14px;margin-bottom:12px;background:#fdfcff}' +
    '.ss-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ss-code{color:#fff;font-weight:700;border-radius:8px;padding:2px 8px;font-size:15px}.ss-meta{font-size:13px;color:#6b6580}' +
    '.ss-t{margin:6px 0 2px;font:600 17px/1.3 Fredoka,Lexend,system-ui,sans-serif}.ss-o{margin:4px 0}.ss-src{display:inline-block;font-size:12px;color:#6b6580;background:#f0edf7;border-radius:6px;padding:0 6px}' +
    '.ss-mut{margin:4px 0;font-size:13px;color:#6b6580}.ss-pace{margin:6px 0;font-size:13px}.ss-chip{display:inline-block;background:#eef6ef;border-radius:8px;padding:1px 7px;margin:2px 2px 0 0}' +
    '.ss-card details{margin:6px 0}.ss-card summary{cursor:pointer;font-weight:600;font-size:14px}.ss-grp{font-size:14px;margin:6px 0}.ss-grp a{color:#3d2a7a}' +
    '.ss-act{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.ss-btn{font:inherit;font-size:13px;border:1px solid #cfc8e6;background:#fff;border-radius:10px;padding:6px 10px;cursor:pointer;color:inherit;min-height:34px}.ss-pri{background:#5b3a8c;border-color:#5b3a8c;color:#fff}' +
    '.ss-lnk{border:0;background:none;padding:0 2px;color:#3d2a7a;text-decoration:underline;cursor:pointer;font:inherit}.ss-more{display:block;margin:6px auto 0}' +
    '.ss-msg{position:sticky;bottom:0;background:#3a2f5c;color:#fff;border-radius:10px;padding:8px 12px;margin-top:8px;font-size:14px}' +
    '@media(prefers-color-scheme:dark){.ss-pan{background:#1d1a26;color:#eee}.ss-card{background:#25212f;border-color:#3a3450}.ss-hd{border-color:#3a3450}.ss-in,.ss-x,.ss-btn{background:#25212f;color:#eee;border-color:#4a4366}.ss-f button{background:#2b2738;border-color:#4a4366}.ss-src{background:#332d45;color:#cfc8e6}.ss-chip{background:#203527}.ss-grp a,.ss-lnk{color:#c9b8ff}.ss-meta,.ss-mut,.ss-hint{color:#b0a9c6}}' +
    '@media print{.ss-fab,.ss-bg{display:none!important}}';

  var EL = null;
  function ui() {
    if (EL) return EL;
    var st = D.createElement("style"); st.textContent = CSS; D.head.appendChild(st);
    EL = D.createElement("div"); EL.className = "ss-bg"; EL.hidden = true; EL.setAttribute("role", "dialog"); EL.setAttribute("aria-modal", "true"); EL.setAttribute("aria-label", "Standards search");
    EL.innerHTML = '<div class="ss-pan"><div class="ss-hd"><h2>🔎 Standards search <button class="ss-x" title="Close" aria-label="Close">✕</button></h2>' +
      '<input class="ss-in" type="search" placeholder="Code or topic: 6.PS4.2, PA.A.2, waves, fractions" aria-label="Standard code or topic" autocomplete="off" spellcheck="false">' +
      '<div class="ss-f" data-f="subj"></div><div class="ss-f" data-f="grade"></div><p class="ss-hint"></p></div><div class="ss-body"></div></div>';
    D.body.appendChild(EL);
    var inp = EL.querySelector(".ss-in"), body = EL.querySelector(".ss-body"), t = 0;
    inp.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { ST.q = inp.value; ST.n = 30; draw(); }, 120); });
    EL.addEventListener("click", function (e) {
      if (e.target === EL || e.target.closest(".ss-x")) { close(); return; }
      var f = e.target.closest(".ss-f button"); if (f) { var k = f.parentNode.dataset.f; ST[k] = f.dataset.v || null; draw(); return; }
      var go = e.target.closest("[data-go]"); if (go) { inp.value = go.dataset.go; ST.q = inp.value; draw(); body.scrollTop = 0; return; }
      if (e.target.closest(".ss-more")) { ST.n += 30; draw(); return; }
      var card = e.target.closest(".ss-card"); if (!card) return; var r = CUR[+card.dataset.i]; if (!r) return;
      var cp = e.target.closest("[data-copy]"); if (cp) { copy(cp.dataset.copy === "c" ? r.c : r.c + (r.t ? " " + r.t : "") + (r.o ? ": " + r.o : "")); return; }
      var ab = e.target.closest("[data-a]"); if (ab) { var A = (cfg().actions || []).filter(function (a) { return !a.show || a.show(r); })[+ab.dataset.a]; if (A) { var m; try { m = A.run(r); } catch (x) { m = "That didn't work: " + x.message; } if (m === false) return; if (typeof m === "string") msg(m); else close(); } }
    });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && ST.open) close(); });
    return EL;
  }
  var CUR = [];
  function msg(s) { var b = EL.querySelector(".ss-body"), m = b.querySelector(".ss-msg"); if (!m) { m = D.createElement("div"); m.className = "ss-msg"; m.setAttribute("role", "status"); b.appendChild(m); } m.textContent = s; clearTimeout(msg.t); msg.t = setTimeout(function () { if (m.parentNode) m.remove(); }, 4000); }
  function copy(s) {
    var done = function () { msg("Copied: " + (s.length > 60 ? s.slice(0, 60) + "…" : s)); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(done, fall); else fall();
    function fall() { var ta = D.createElement("textarea"); ta.value = s; ta.style.position = "fixed"; ta.style.opacity = "0"; D.body.appendChild(ta); ta.select(); try { D.execCommand("copy"); done(); } catch (x) { msg("Couldn't copy. Select the text instead."); } ta.remove(); }
  }
  function chips() {
    var s = EL.querySelector('[data-f="subj"]'), g = EL.querySelector('[data-f="grade"]');
    s.innerHTML = [["", "All subjects"], ["sci", "Science"], ["ss", "Social Studies"], ["ela", "ELA"], ["math", "Math"], ["cr", "Careers"]].map(function (x) { return '<button data-v="' + x[0] + '" class="' + ((ST.subj || "") === x[0] ? "on" : "") + '">' + x[1] + '</button>'; }).join("");
    g.innerHTML = [["", "All grades"], ["5", "5th"], ["6", "6th"], ["7", "7th"], ["8", "8th"]].map(function (x) { return '<button data-v="' + x[0] + '" class="' + ((ST.grade || "") === x[0] ? "on" : "") + '">' + x[1] + '</button>'; }).join("");
  }
  function draw() {
    if (!EL) return; chips();
    var body = EL.querySelector(".ss-body"), hint = EL.querySelector(".ss-hint");
    if (!IDX) { body.innerHTML = '<p class="ss-mut">Loading the standards…</p>'; return; }
    var R = search(ST.q), res = R.res; CUR = res.slice(0, ST.n);
    var filt = (ST.subj ? SUBJ[ST.subj] : "") + (ST.grade ? (ST.subj ? ", " : "") + ST.grade + "th grade" : "");
    hint.textContent = !ST.q.trim() ? (filt ? "Showing every " + filt + " standard. " : "Showing every standard. ") + "Type a code or a topic to narrow it." :
      res.length ? res.length + " match" + (res.length === 1 ? "" : "es") + (filt ? " in " + filt : "") + "." : "";
    if (!res.length) {
      var other = (ST.subj || ST.grade) && ST.q.trim() ? (function () { var s0 = ST.subj, g0 = ST.grade; ST.subj = null; ST.grade = null; var n = search(ST.q).res.length; ST.subj = s0; ST.grade = g0; return n; })() : 0;
      body.innerHTML = '<p class="ss-mut">No standards match “' + esc(ST.q) + '”' + (filt ? " in " + esc(filt) : "") + '.' + (other ? ' <button class="ss-lnk" data-all="1">Show ' + other + ' in all subjects and grades</button>' : " Try a shorter word or part of a code, like 6.PS or wave.") + '</p>';
      var b = body.querySelector("[data-all]"); if (b) b.onclick = function () { ST.subj = null; ST.grade = null; draw(); };
      return;
    }
    var one = res.length === 1 || (R.codeQ && res[0].f === flat(ST.q));
    body.innerHTML = CUR.map(function (r, i) { return cardHtml(r, i, one && i === 0); }).join("") + (res.length > CUR.length ? '<button class="ss-btn ss-more">Show more (' + (res.length - CUR.length) + ' left)</button>' : "");
  }
  var lastFocus = null;
  function open(q) {
    ui(); var c = cfg();
    if (ST.subj === null && c.subject != null) ST.subj = c.subject || null;
    if (ST.grade === null && c.grade != null) ST.grade = c.grade ? String(c.grade) : null;
    if (typeof q === "string") ST.q = q;
    lastFocus = D.activeElement; EL.hidden = false; ST.open = true;
    var inp = EL.querySelector(".ss-in"); inp.value = ST.q; draw();
    ensureData().then(draw);
    setTimeout(function () { inp.focus(); inp.select(); }, 30);
  }
  function close() { if (!EL) return; EL.hidden = true; ST.open = false; if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (x) { } }
  function wire() {
    var openers = D.querySelectorAll("[data-std-search]");
    openers.forEach(function (b) { if (b._ss) return; b._ss = 1; b.addEventListener("click", function (e) { e.preventDefault(); var v = b.getAttribute("data-std-search"); var src = b.getAttribute("data-std-input"); var inp = src && D.getElementById(src); open(inp ? inp.value : v || undefined); }); });
    if (!openers.length && !cfg().noFab && !D.querySelector(".ss-fab")) { var f = D.createElement("button"); f.className = "ss-fab"; f.type = "button"; f.textContent = "🔎 Standards"; f.title = "Search standards by code or topic"; f.onclick = function () { open(); }; ui(); D.body.appendChild(f); }
  }
  window.MWStdSearch = { open: open, close: close, wire: wire, ready: function () { return ensureData().then(function () { return IDX; }); }, search: function (q) { return ensureData().then(function () { return search(q).res; }); } };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", wire); else wire();
})();

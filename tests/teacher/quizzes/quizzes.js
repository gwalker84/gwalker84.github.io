/* Quiz Builder (Teacher Home → Quiz Builder).
   Weekly quiz: the week's assignments for one hour → their standards → questions from the review pools (tests/data/review)
   and, for science, Science Dash questions in the Daily Dive banks. Unit test questions are never used.
   Vocab quiz: any unit with a word list (vocab tests and vocab sheets) → matching, multiple choice and fill in the word.
   Saved on the results server with docSave as "unit:wq-…" or "unit:vocabq-…" (no server update needed). Students take it at /tests/quiz/?q=<id>. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, esc = TT.esc;
  var HOURS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"], AN = { sci: "Science", ss: "Social Studies", ela: "ELA", math: "Math" };
  var ICON = { "Slides": "🖼️", "Lesson sheet": "🗒️", "Worksheet": "📄", "Explorer": "🔭", "Lab": "🔬", "Review": "🔁", "Vocab sheet": "📝", "Vocab test": "📖", "Escape room": "🔐", "Unit test": "✅", "Weekly quiz": "📝", "Vocab quiz": "📖", "Link": "🔗" };
  var STD_RE = /\b(?:[5-8]\.(?:[A-Z]{2,4}\d\.\d+|\d+\.[A-Z]\.\d+|[A-Z]{1,2}\.\d+|\d+(?:\.\d+)?)|PA\.[A-Z]{1,2}\.\d+|CR\.\d+)\b/g;
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var ymd = function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var mon = function (d) { var x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  var codes = function (s) { return String(s || "").split(/\s*[,;]\s*/).map(function (x) { return x.trim(); }).filter(Boolean); };
  var stdMatch = function (a, b) { return a === b || a.indexOf(b + ".") === 0 || b.indexOf(a + ".") === 0; };
  var areaOf = function (u) { var s = u.subj || ""; return /^(geo|ush|ssvocab)$/.test(s) ? "ss" : /^ela/.test(s) ? "ela" : /^math/.test(s) ? "math" : "sci"; };
  var UNITS = window.UNITS || [], CAT = window.MW_CAT || [];
  var CAT_K = {}, CAT_H = {}; CAT.forEach(function (c) { if (c.k) CAT_K[c.k] = c; if (c.h) CAT_H[c.h] = c; });
  var newId = function (p) { return p + "-" + ymd(new Date()).replace(/-/g, "") + "-" + Math.random().toString(36).slice(2, 7); };
  function loadJs(src) { return new Promise(function (r) { var s = document.createElement("script"); s.src = src; s.onload = s.onerror = function () { r(); }; document.head.appendChild(s); }); }
  var LOADED = {};
  function need(src) { return LOADED[src] || (LOADED[src] = loadJs(src)); }

  var PREF = {}; try { PREF = JSON.parse(localStorage.getItem("mwQB") || "{}") || {}; } catch (e) {}
  var savePref = function () { try { localStorage.setItem("mwQB", JSON.stringify(PREF)); } catch (e) {} };

  /* ---------- tabs ---------- */
  var TAB = "W";
  function tab(t) { TAB = t; ["W", "V", "M"].forEach(function (k) { $("t" + k).classList.toggle("on", k === t); $("p" + k).hidden = k !== t; }); $("pE").hidden = true; if (t === "M") listQuizzes(); }
  $("tW").onclick = function () { tab("W"); }; $("tV").onclick = function () { tab("V"); }; $("tM").onclick = function () { tab("M"); };

  /* ---------- question pools ---------- */
  /* all questions for one standard: review pool questions of the units that teach it, plus Science Dash questions */
  async function poolFor(std, grades, area) {
    var units = UNITS.filter(function (u) { return !/vocab/.test(u.subj || "") && (!area || areaOf(u) === area) && (!grades || !grades.length || grades.indexOf(String(u.g)) >= 0) && codes(u.s).some(function (c) { return stdMatch(c, std); }); });
    var files = {}; units.forEach(function (u) { var f = window.REVIEW_FILES && REVIEW_FILES[u.id]; if (f) files[f] = 1; });
    await Promise.all(Object.keys(files).map(function (f) { return need("../../data/review/" + f + ".js"); }));
    var out = [], seen = {};
    var add = function (q) { var k = String(q.q).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 80); if (seen[k]) return; seen[k] = 1; out.push(q); };
    units.forEach(function (u) {
      var R = window.REVIEW && REVIEW[u.id]; if (!R) return;
      (R.mc || []).forEach(function (m) { if (m && m.length >= 5) add({ t: "mc", q: m[0], c: m.slice(1, 5), s: std }); });
      (R.fib || []).forEach(function (f) { if (f && /_{3,}/.test(f[0])) add({ t: "fib", q: f[0], a: f[1], s: std }); });
    });
    var g = /^[5-8]\./.test(std) ? std[0] : "";
    if ((!area || area === "sci") && g && /^[5-8]\.(PS|LS|ESS|ETS)/.test(std)) {
      await need("/labs/progress/dive/g" + g + ".js");
      ((window.DIVE_BANK || {})[g] || []).forEach(function (d) { if (d.s === std && d.src === "Science Dash" && d.c && d.c.length >= 4 && !/all of (the|these)/i.test(d.c.join(" "))) add({ t: "mc", q: d.q, c: d.c.slice(0, 4), s: std }); });
    }
    return out;
  }
  var POOLS = {};
  async function pool(std, grades, area) { var k = std + "|" + (grades || []).join("") + "|" + (area || ""); if (!POOLS[k]) POOLS[k] = await poolFor(std, grades, area); return POOLS[k]; }

  /* ---------- vocab question makers ---------- */
  var stripP = function (w) { return String(w).replace(/\s*\(.*?\)\s*/g, " ").trim(); };
  function vMcWord(w, all) { var o = shuffle(all.filter(function (x) { return x.w !== w.w; })).slice(0, 3).map(function (x) { return x.w; }); return { t: "mc", q: 'Which word means: "' + w.d + '"', c: [w.w].concat(o), s: w.s, vw: w.w }; }
  function vMcDef(w, all) { var o = shuffle(all.filter(function (x) { return x.w !== w.w; })).slice(0, 3).map(function (x) { return x.d; }); return { t: "mc", q: 'What does "' + w.w + '" mean?', c: [w.d].concat(o), s: w.s, vw: w.w }; }
  function vFib(w) { var a = [w.w]; var b = stripP(w.w); if (b && b !== w.w) a.push(b); return { t: "fib", q: 'The word that means "' + String(w.d).replace(/\.$/, "") + '" is ___.', a: a.join("|"), s: w.s, vw: w.w }; }
  function vMatch(ws) { return { t: "match", p: ws.map(function (w) { return [w.w, w.d]; }), s: ws[0] ? ws[0].s : "" }; }
  function matchGroups(ws) { var g = [], i = 0; var sz = ws.length <= 6 ? ws.length : ws.length % 5 === 1 ? 6 : 5; while (i < ws.length) { g.push(ws.slice(i, i + sz)); i += sz; } var last = g[g.length - 1]; if (g.length > 1 && last.length < 3) { g.pop(); g[g.length - 1] = g[g.length - 1].concat(last); } return g; }

  /* ---------- editor state ---------- */
  var ED = null; /* {id, kind, t, a, g, s, show, bank, q:[], stds:[], gr:[], hour, week, words:[]} */
  function openEditor(doc, from) {
    ED = doc; ED.from = from || TAB;
    $("pW").hidden = $("pV").hidden = $("pM").hidden = true; $("pE").hidden = false;
    $("eH").textContent = doc.saved ? "Edit your quiz" : "Check your quiz";
    $("eT").value = doc.t || ""; $("eShow").checked = !!doc.show; $("eBank").checked = doc.bank !== false;
    $("eAddBank").hidden = !(doc.kind === "weekly" && doc.stds && doc.stds.length);
    $("eMsg").textContent = ""; drawQ(); scrollTo(0, 0);
  }
  $("eBack").onclick = function () { tab(ED && ED.from || "W"); };
  $("eT").oninput = function () { ED.t = this.value; }; $("eShow").onchange = function () { ED.show = this.checked; }; $("eBank").onchange = function () { ED.bank = this.checked; };
  var TY = { mc: "Multiple choice", fib: "Fill in the blank", match: "Matching" };
  function drawQ() {
    var n = 0;
    $("eQ").innerHTML = ED.q.length ? ED.q.map(function (q, i) {
      var num = q.t === "match" ? (n + 1) + "–" + (n += q.p.length) : String(++n);
      var body = "";
      if (q.t === "mc") body = '<label style="font-weight:600;font-size:14px">Question<textarea data-i="' + i + '" data-f="q">' + esc(q.q) + '</textarea></label><div class="ch">' +
        [0, 1, 2, 3].map(function (k) { return '<span class="' + (k ? "" : "ok") + '">' + (k ? "Wrong answer" : "✓ Right answer") + '</span><input data-i="' + i + '" data-f="c' + k + '" value="' + esc(q.c[k] || "") + '"' + (k ? ' placeholder="(optional)"' : "") + '>'; }).join("") + '</div>';
      else if (q.t === "fib") body = '<label style="font-weight:600;font-size:14px">Sentence (put ___ where the answer goes)<textarea data-i="' + i + '" data-f="q">' + esc(q.q) + '</textarea></label><label style="font-weight:600;font-size:14px">Answer <small style="font-weight:400;color:var(--mut)">(other spellings that count go after a |, like color|colour)</small><input data-i="' + i + '" data-f="a" value="' + esc(q.a) + '"></label>';
      else body = '<div style="display:grid;gap:6px"><div class="pr" style="font-size:13px;font-weight:600;color:var(--mut)"><span>Word</span><span>Meaning</span><span></span></div>' + q.p.map(function (r, k) { return '<div class="pr"><input data-i="' + i + '" data-f="w' + k + '" value="' + esc(r[0]) + '" aria-label="Word ' + (k + 1) + '"><input data-i="' + i + '" data-f="d' + k + '" value="' + esc(r[1]) + '" aria-label="Meaning ' + (k + 1) + '"><button data-i="' + i + '" data-x="del' + k + '" aria-label="Remove row ' + (k + 1) + '" title="Remove row">✕</button></div>'; }).join("") + '<div><button data-i="' + i + '" data-x="row">＋ Add a row</button></div></div>';
      return '<div class="q"><div class="qh"><b>' + num + '.</b><span class="ty">' + TY[q.t] + '</span>' + (q.s ? '<span class="sd">' + esc(q.s) + '</span>' : "") + '<span class="sp"></span>' +
        (i ? '<button data-i="' + i + '" data-x="up" aria-label="Move up" title="Move up">↑</button>' : "") + (i < ED.q.length - 1 ? '<button data-i="' + i + '" data-x="dn" aria-label="Move down" title="Move down">↓</button>' : "") +
        (canSwap(q) ? '<button data-i="' + i + '" data-x="sw" title="Swap for a different question">🔄 Swap</button>' : "") + '<button data-i="' + i + '" data-x="rm" title="Delete this question">🗑 Delete</button></div>' + body + '</div>';
    }).join("") : '<p class="sub">No questions yet. Add one below.</p>';
    var total = ED.q.reduce(function (a, q) { return a + (q.t === "match" ? q.p.length : 1); }, 0);
    $("eMsg").textContent = total + " question" + (total === 1 ? "" : "s");
  }
  function canSwap(q) { return ED.kind === "weekly" ? !!(q.s && ED.stds && !q.vw && q.t !== "match") || !!q.vw : !!q.vw; }
  $("eQ").addEventListener("input", function (e) {
    var el = e.target, i = +el.dataset.i, f = el.dataset.f; if (!f || !ED.q[i]) return; var q = ED.q[i], v = el.value;
    if (f === "q" || f === "a") q[f] = v; else if (/^c\d$/.test(f)) q.c[+f[1]] = v; else if (/^[wd]\d+$/.test(f)) q.p[+f.slice(1)][f[0] === "w" ? 0 : 1] = v;
    q.edited = true;
  });
  $("eQ").addEventListener("click", async function (e) {
    var b = e.target.closest("button[data-x]"); if (!b) return; var i = +b.dataset.i, x = b.dataset.x, q = ED.q[i];
    if (x === "up" && i) { ED.q.splice(i - 1, 0, ED.q.splice(i, 1)[0]); }
    else if (x === "dn") { ED.q.splice(i + 1, 0, ED.q.splice(i, 1)[0]); }
    else if (x === "rm") { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to delete"; setTimeout(function () { if (b.isConnected) { delete b.dataset.sure; b.textContent = "🗑 Delete"; } }, 3000); return; } ED.q.splice(i, 1); }
    else if (x === "row") { q.p.push(["", ""]); }
    else if (/^del\d+$/.test(x)) { if (q.p.length <= 2) { $("eMsg").textContent = "A matching question needs at least 2 rows."; return; } q.p.splice(+x.slice(3), 1); }
    else if (x === "sw") { var nq = await swapFor(q); if (!nq) { $("eMsg").textContent = "No other questions left for " + (q.s || "this one") + ". You can type over this one instead."; return; } ED.q[i] = nq; }
    drawQ();
  });
  async function swapFor(q) {
    var used = {}; ED.q.forEach(function (x) { used[String(x.q).toLowerCase()] = 1; if (x.vw) used["w:" + x.vw] = 1; });
    if (q.vw) {
      var W = ED.words || [], free = shuffle(W.filter(function (w) { return !used["w:" + w.w]; }));
      if (!free.length) return null; var w = free[0];
      if (q.t === "fib") return vFib(w); return /^What does/.test(q.q) ? vMcDef(w, W) : vMcWord(w, W);
    }
    var P = await pool(q.s, ED.gr, ED.a); var c = shuffle(P.filter(function (x) { return !used[String(x.q).toLowerCase()]; }));
    return c.length ? JSON.parse(JSON.stringify(c[0])) : null;
  }
  $("eAddMc").onclick = function () { ED.q.push({ t: "mc", q: "", c: ["", "", "", ""], s: "" }); drawQ(); focusLast(); };
  $("eAddFb").onclick = function () { ED.q.push({ t: "fib", q: "___", a: "", s: "" }); drawQ(); focusLast(); };
  $("eAddMa").onclick = function () { ED.q.push({ t: "match", p: [["", ""], ["", ""], ["", ""]], s: "" }); drawQ(); focusLast(); };
  $("eAddBank").onclick = async function () {
    var used = {}; ED.q.forEach(function (x) { used[String(x.q).toLowerCase()] = 1; });
    var cnt = {}; ED.q.forEach(function (x) { if (x.s) cnt[x.s] = (cnt[x.s] || 0) + 1; });
    var order = ED.stds.slice().sort(function (a, b) { return (cnt[a] || 0) - (cnt[b] || 0); });
    for (var k = 0; k < order.length; k++) { var P = await pool(order[k], ED.gr, ED.a), c = shuffle(P.filter(function (x) { return !used[String(x.q).toLowerCase()]; })); if (c.length) { ED.q.push(JSON.parse(JSON.stringify(c[0]))); drawQ(); focusLast(); return; } }
    $("eMsg").textContent = "The question bank has no more questions for these standards.";
  };
  function focusLast() { var a = $("eQ").querySelectorAll(".q"), l = a[a.length - 1]; if (l) { l.scrollIntoView({ behavior: "smooth", block: "center" }); var t = l.querySelector("textarea,input"); if (t) t.focus({ preventScroll: true }); } }

  /* ---------- save, preview, assign ---------- */
  function clean() {
    var bad = [], n = 0, out = [];
    ED.q.forEach(function (q) {
      if (q.t === "mc") { n++; var c = q.c.map(function (x) { return String(x || "").trim(); }); var w = c.slice(1).filter(Boolean); if (!String(q.q).trim() || !c[0] || !w.length) bad.push(n); else out.push({ t: "mc", q: String(q.q).trim(), c: [c[0]].concat(w), s: q.s || "" }); }
      else if (q.t === "fib") { n++; var s = String(q.q).trim(); if (s && !/_{3,}/.test(s)) s += " ___"; if (!s.replace(/_+/g, "").trim() || !String(q.a).trim()) bad.push(n); else out.push({ t: "fib", q: s, a: String(q.a).trim(), s: q.s || "" }); }
      else { var p = q.p.map(function (r) { return [String(r[0] || "").trim(), String(r[1] || "").trim()]; }).filter(function (r) { return r[0] || r[1]; }); var st = n + 1; n += Math.max(1, p.length);
        if (p.length < 2 || p.some(function (r) { return !r[0] || !r[1]; })) bad.push(st); else out.push({ t: "match", p: p, s: q.s || "" }); }
    });
    var ord = { mc: 0, match: 1, fib: 2 }; out.sort(function (a, b) { return ord[a.t] - ord[b.t]; });
    return { bad: bad, q: out };
  }
  async function save() {
    var t = $("eT").value.trim(); if (!t) { $("eMsg").textContent = "Give the quiz a title first."; $("eT").focus(); return null; }
    var c = clean(); if (c.bad.length) { $("eMsg").textContent = "Finish or delete question" + (c.bad.length > 1 ? "s " : " ") + c.bad.join(", ") + ": each needs its text and answers."; return null; }
    if (!c.q.length) { $("eMsg").textContent = "Add at least one question."; return null; }
    var all = {}; c.q.forEach(function (q) { codes(q.s).forEach(function (x) { all[x] = 1; }); });
    var doc = { v: 1, kind: ED.kind, t: t, a: ED.a || "sci", g: String(ED.g || ""), s: Object.keys(all).join(", "), show: !!$("eShow").checked, bank: !!$("eBank").checked, q: c.q,
      stds: ED.stds || [], gr: ED.gr || [], hour: ED.hour || "", week: ED.week || "", units: ED.units || [], made: ymd(new Date()) };
    var txt = JSON.stringify(doc); if (txt.length > 44000) { $("eMsg").textContent = "This quiz is too long to save. Take out a few questions."; return null; }
    ED.id = ED.id || newId(ED.kind === "vocab" ? "vocabq" : "wq");
    $("eMsg").textContent = "Saving…";
    try { var j = await TT.api({ action: "docSave", key: "unit:" + ED.id, title: t, doc: doc }); if (!j.ok) throw new Error(j.error === "big" ? "the quiz is too long" : j.error);
      ED.saved = true; ED.t = t; ED.s = doc.s; $("eH").textContent = "Edit your quiz"; $("eMsg").textContent = "✓ Saved."; return doc;
    } catch (e) { if (e.message !== "signin") $("eMsg").textContent = "Could not save: " + e.message; return null; }
  }
  var link = function (id) { return "/tests/quiz/?q=" + encodeURIComponent(id); };
  function assign(id, doc) {
    var y = doc.kind === "vocab" ? "Vocab quiz" : "Weekly quiz";
    TA.open({ choices: [{ t: doc.t, y: y, a: doc.a, g: doc.g, k: id, h: link(id) }], hours: doc.hour ? [doc.hour] : [], heading: "Assign this quiz" });
  }
  $("eSave").onclick = function () { save(); };
  $("eAssign").onclick = async function () { var d = await save(); if (d) assign(ED.id, d); };
  $("ePrev").onclick = async function () { var w = window.open("about:blank", "_blank"); var d = await save(); if (d && w) w.location = link(ED.id) + "&preview=1"; else if (w) w.close(); };

  /* ---------- weekly quiz ---------- */
  var WK = mon(new Date()), ASG = null, WSTD = [], WVOC = [], WEXTRA = [];
  var wSpan = function () { var a = ymd(WK), e = new Date(WK); e.setDate(e.getDate() + 6); return [a, ymd(e)]; };
  function catOf(a) { return (a.key && CAT_K[a.key]) || (a.link && CAT_H[a.link]) || null; }
  function asgStds(a) { var c = catOf(a), s = c ? codes(c.s) : []; if (!s.length) s = (String(a.title).match(STD_RE) || []); return s.filter(function (x, i, l) { return l.indexOf(x) === i; }); }
  function asgVocab(a) { var c = catOf(a); if (!c || !/^(Vocab sheet|Vocab test)$/.test(c.y) || !c.u) return null; var m = /[?&]u=([^&]+)/.exec(c.h || ""), ids = [m && decodeURIComponent(m[1]), "v-" + c.u, c.u]; var u = null; ids.some(function (id) { u = id && UNITS.find(function (x) { return x.id === id && x.words && x.words.length; }); return !!u; }); return u || null; }
  function weekRows() { var sp = wSpan(), h = $("wH").value; return (ASG || []).filter(function (x) { var d = x.start || x.due || String(x.created || "").slice(0, 10); return d >= sp[0] && d <= sp[1] && (x.hours || []).indexOf(h) >= 0 && !/^(wq|vocabq)-/.test(x.key || ""); }).sort(function (x, y) { return String(x.start || x.due).localeCompare(String(y.start || y.due)) || x.title.localeCompare(y.title); }); }
  var OFF = {};
  function drawWeek() {
    var sp = wSpan(), e = new Date(WK); e.setDate(e.getDate() + 4);
    $("wT").textContent = "Week of " + WK.toLocaleDateString(undefined, { month: "short", day: "numeric" }) + " – " + e.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    if (!ASG) return;
    var all = ASG.filter(function (x) { var d = x.start || x.due || String(x.created || "").slice(0, 10); return d >= sp[0] && d <= sp[1]; });
    var cur = $("wH").value;
    $("wH").innerHTML = HOURS.map(function (h) { var k = all.filter(function (x) { return (x.hours || []).indexOf(h) >= 0; }).length; return '<option value="' + h + '">' + h + " hour" + (k ? " (" + k + ")" : "") + "</option>"; }).join("");
    $("wH").value = cur || PREF.h || "1st";
    var rows = weekRows();
    $("wList").innerHTML = rows.length ? rows.map(function (a) {
      var s = asgStds(a), v = asgVocab(a), d = a.due ? "due " + new Date(a.due + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) : "";
      return '<label class="li"><input type="checkbox" data-a="' + esc(a.id) + '"' + (OFF[a.id] ? "" : " checked") + '><div><div class="t">' + (ICON[a.type] || "📌") + " " + esc(a.title) + '</div><div class="m">' + esc([a.type, d].filter(Boolean).join(" · ")) +
        (s.length ? " · " + esc(s.join(", ")) : " · no standard found") + (v ? " · " + v.words.length + " vocab words" : "") + "</div></div></label>";
    }).join("") : '<p class="sub">Nothing is assigned to ' + esc($("wH").value) + " hour that week. Pick another week or hour, or add standards below.</p>";
    collect();
  }
  function collect() {
    var on = weekRows().filter(function (a) { return !OFF[a.id]; });
    var st = []; on.forEach(function (a) { asgStds(a).forEach(function (s) { if (st.indexOf(s) < 0) st.push(s); }); });
    WEXTRA.forEach(function (s) { if (st.indexOf(s) < 0) st.push(s); });
    WSTD = st; WVOC = []; on.forEach(function (a) { var u = asgVocab(a); if (u && WVOC.indexOf(u) < 0) WVOC.push(u); });
    var gr = gradesOf(on); var area = areaOfRows(on);
    $("wStd").innerHTML = st.length ? st.map(function (s) { return '<label class="sc" data-s="' + esc(s) + '"><input type="checkbox" data-std="' + esc(s) + '"' + (OFF["s:" + s] ? "" : " checked") + '> <b>' + esc(s) + '</b>' + (window.MW_STDT && MW_STDT[s] ? " " + esc(MW_STDT[s]) : "") + ' <small data-n="' + esc(s) + '">…</small></label>'; }).join("") : '<p class="sub">No standards yet.</p>';
    var nw = WVOC.reduce(function (a, u) { return a + u.words.length; }, 0);
    $("wVL").hidden = !nw; $("wVN").textContent = nw ? "Vocab questions come from the " + nw + " words on this week's vocab " + (WVOC.length > 1 ? "lists" : "list") + " (" + WVOC.map(function (u) { return u.t; }).join(", ") + ")." : "";
    st.forEach(async function (s) { var P = await pool(s, gr, area), el = document.querySelector('small[data-n="' + CSS.escape(s) + '"]'); if (el) { el.textContent = P.length; el.closest(".sc").classList.toggle("none", !P.length); } });
  }
  function gradesOf(rows) { var g = []; rows.forEach(function (a) { var c = catOf(a), x = String(a.grade || (c && c.g) || ""); if (/^[5-8]$/.test(x) && g.indexOf(x) < 0) g.push(x); }); return g; }
  function areaOfRows(rows) { var c = {}; rows.forEach(function (a) { c[a.area || "sci"] = (c[a.area || "sci"] || 0) + 1; }); var best = "", n = 0; Object.keys(c).forEach(function (k) { if (c[k] > n) { n = c[k]; best = k; } }); return best || (TT.areas()[0] || "sci"); }
  $("wList").addEventListener("change", function (e) { var id = e.target.dataset.a; if (!id) return; if (e.target.checked) delete OFF[id]; else OFF[id] = 1; collect(); });
  $("wStd").addEventListener("change", function (e) { var s = e.target.dataset.std; if (!s) return; if (e.target.checked) delete OFF["s:" + s]; else OFF["s:" + s] = 1; });
  $("wAddB").onclick = function () {
    var v = $("wAdd").value.trim().toUpperCase().replace(/\s+/g, ""); if (!v) return;
    var known = UNITS.some(function (u) { return codes(u.s).some(function (c) { return stdMatch(c.toUpperCase(), v); }); }) || (window.MW_STDT && MW_STDT[v]);
    if (!known) { $("wMsg").textContent = "I couldn't find " + v + " in the site's standards. Check the code (like 6.PS1.4 or 6.2)."; return; }
    var real = Object.keys(window.MW_STDT || {}).find(function (k) { return k.toUpperCase() === v; }) || v;
    if (WEXTRA.indexOf(real) < 0) WEXTRA.push(real); delete OFF["s:" + real]; $("wAdd").value = ""; $("wMsg").textContent = ""; collect();
  };
  $("wAdd").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("wAddB").click(); } });
  (function () { var s = {}; UNITS.forEach(function (u) { if (!/vocab/.test(u.subj || "")) codes(u.s).forEach(function (c) { s[c] = 1; }); }); $("stdList").innerHTML = Object.keys(s).sort().map(function (c) { return '<option value="' + esc(c) + '">' + esc((window.MW_STDT && MW_STDT[c]) || "") + "</option>"; }).join(""); })();
  $("wH").onchange = function () { PREF.h = this.value; savePref(); OFF = {}; WEXTRA = []; drawWeek(); };
  $("wPrev").onclick = function () { WK.setDate(WK.getDate() - 7); OFF = {}; WEXTRA = []; drawWeek(); };
  $("wNext").onclick = function () { WK.setDate(WK.getDate() + 7); OFF = {}; WEXTRA = []; drawWeek(); };
  $("wThis").onclick = function () { WK = mon(new Date()); OFF = {}; WEXTRA = []; drawWeek(); };
  $("wGo").onclick = async function () {
    var on = weekRows().filter(function (a) { return !OFF[a.id]; }), stds = WSTD.filter(function (s) { return !OFF["s:" + s]; });
    var N = +$("wN").value, V = $("wVL").hidden ? 0 : +$("wV").value, gr = gradesOf(on), area = areaOfRows(on);
    if (!stds.length && !V) { $("wMsg").textContent = "Check at least one standard, or add one."; return; }
    $("wMsg").textContent = "Building…";
    var P = {}; for (var i = 0; i < stds.length; i++) P[stds[i]] = shuffle(await pool(stds[i], gr, area));
    var live = stds.filter(function (s) { return P[s].length; }), q = [], k = 0, guard = 0;
    while (q.length < N && live.length && guard++ < 500) {
      var s = live[k % live.length], p = P[s], nx = p.shift();
      if (!nx) { live.splice(k % live.length, 1); continue; }
      if (nx.t === "fib" && q.filter(function (x) { return x.t === "fib"; }).length >= Math.ceil(N * 0.3)) { p.push(nx); if (p.every(function (x) { return x.t === "fib"; })) live.splice(k % live.length, 1); else k++; continue; }
      q.push(JSON.parse(JSON.stringify(nx))); k++;
    }
    var W = []; WVOC.forEach(function (u) { u.words.forEach(function (w) { if (!W.some(function (x) { return x.w === w[0]; })) W.push({ w: w[0], d: w[1], s: codes(u.s)[0] || "" }); }); });
    if (V && W.length >= 2) { var pick = shuffle(W).slice(0, Math.min(V, W.length)); if (pick.length >= 4) q.push(vMatch(pick)); else pick.forEach(function (w) { q.push(vMcWord(w, W)); }); }
    if (!q.length) { $("wMsg").textContent = "The question banks have no questions for those standards yet. Add a standard that has a number after it, or build a quiz from scratch on the next screen."; }
    else $("wMsg").textContent = q.length < N && !V ? "Only " + q.length + " questions were in the banks for these standards." : "";
    var short = stds.filter(function (s) { return !P[s] || (!q.some(function (x) { return x.s === s; })); });
    var g = gr.length === 1 ? gr[0] : gr.sort()[0] || "";
    var dLabel = WK.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    openEditor({ kind: "weekly", t: $("wH").value + " Hour Weekly Quiz: Week of " + dLabel, a: area, g: g, show: false, bank: true, q: q, stds: stds, gr: gr, hour: $("wH").value, week: ymd(WK), words: W }, "W");
    if (short.length && q.length) $("eMsg").textContent += " · No bank questions for " + short.join(", ") + ". Add your own with the buttons below.";
  };

  /* ---------- vocab quiz ---------- */
  var VL = (function () { var seen = {}, out = []; UNITS.filter(function (u) { return u.words && u.words.length >= 2; }).sort(function (a, b) { return (/vocab/.test(b.subj || "") ? 1 : 0) - (/vocab/.test(a.subj || "") ? 1 : 0); })
    .forEach(function (u) { var sig = areaOf(u) + u.g + u.words.map(function (w) { return String(w[0]).toLowerCase(); }).sort().join("|"); if (seen[sig]) return; seen[sig] = 1; out.push(u); }); return out; })();
  var VSEL = {}, VWOFF = {};
  function vUnits() { var a = $("vA").value, g = $("vG").value; return VL.filter(function (u) { return areaOf(u) === a && String(u.g) === g; }); }
  function drawVU() {
    var L = vUnits();
    $("vU").innerHTML = L.length ? L.map(function (u) { return '<label class="li"><input type="checkbox" data-u="' + esc(u.id) + '"' + (VSEL[u.id] ? " checked" : "") + '><div><div class="t">' + esc(u.t.replace(/ Vocabulary$/, "")) + '</div><div class="m">' + u.words.length + " words · " + esc(u.s) + "</div></div></label>"; }).join("") : '<p class="sub">No vocab lists for that subject and grade.</p>';
    drawVW();
  }
  function vWords() { var W = []; VL.filter(function (u) { return VSEL[u.id]; }).forEach(function (u) { u.words.forEach(function (w) { if (!W.some(function (x) { return x.w.toLowerCase() === String(w[0]).toLowerCase(); })) W.push({ w: w[0], d: w[1], s: codes(u.s)[0] || "", u: u.id }); }); }); return W; }
  function drawVW() {
    var W = vWords(), on = W.filter(function (w) { return !VWOFF[w.w]; }).length;
    $("vWN").textContent = W.length ? on + " of " + W.length + " words checked." : "Pick a list above.";
    $("vW").innerHTML = W.map(function (w) { return '<label class="sc" title="' + esc(w.d) + '"><input type="checkbox" data-w="' + esc(w.w) + '"' + (VWOFF[w.w] ? "" : " checked") + "> " + esc(w.w) + "</label>"; }).join("");
  }
  $("vU").addEventListener("change", function (e) { var id = e.target.dataset.u; if (!id) return; if (e.target.checked) VSEL[id] = 1; else delete VSEL[id]; drawVW(); });
  $("vW").addEventListener("change", function (e) { var w = e.target.dataset.w; if (w == null) return; if (e.target.checked) delete VWOFF[w]; else VWOFF[w] = 1; drawVW(); });
  $("vAll").onclick = function () { VWOFF = {}; drawVW(); }; $("vNone").onclick = function () { vWords().forEach(function (w) { VWOFF[w.w] = 1; }); drawVW(); };
  $("vA").onchange = $("vG").onchange = function () { PREF.va = $("vA").value; PREF.vg = $("vG").value; savePref(); drawVU(); };
  $("vGo").onclick = function () {
    var all = vWords(), W = all.filter(function (w) { return !VWOFF[w.w]; });
    var kinds = [["kMa", "ma"], ["kMw", "mw"], ["kMd", "md"], ["kFb", "fb"]].filter(function (k) { return $(k[0]).checked; }).map(function (k) { return k[1]; });
    if (W.length < 2) { $("vMsg").textContent = "Check at least 2 words."; return; }
    if (!kinds.length) { $("vMsg").textContent = "Check at least one kind of question."; return; }
    var dis = all.length >= 4 ? all : W, q = [], by = { ma: [], mw: [], md: [], fb: [] };
    if ($("vMode").value === "all") kinds.forEach(function (k) { by[k] = shuffle(W); });
    else shuffle(W).forEach(function (w, i) { by[kinds[i % kinds.length]].push(w); });
    if (by.ma.length && by.ma.length < 3) { var alt = kinds.filter(function (k) { return k !== "ma"; })[0] || "mw"; by[alt] = by[alt].concat(by.ma); by.ma = []; }
    by.mw.forEach(function (w) { q.push(vMcWord(w, dis)); }); by.md.forEach(function (w) { q.push(vMcDef(w, dis)); });
    if (by.ma.length) matchGroups(by.ma).forEach(function (g) { q.push(vMatch(g)); });
    by.fb.forEach(function (w) { q.push(vFib(w)); });
    var units = VL.filter(function (u) { return VSEL[u.id]; });
    var t = units.length === 1 ? units[0].t.replace(/ Vocabulary$/, "") + " Vocab Quiz" : AN[$("vA").value] + " Vocab Quiz";
    $("vMsg").textContent = "";
    openEditor({ kind: "vocab", t: t, a: $("vA").value, g: $("vG").value, show: false, bank: true, q: q, words: dis, units: units.map(function (u) { return u.id; }) }, "V");
  };

  /* ---------- my quizzes ---------- */
  async function listQuizzes() {
    $("mL").innerHTML = '<p class="sub">Loading…</p>';
    try { var j = await TT.api({ action: "docList" }); if (!j.ok) throw new Error(j.error);
      var L = j.items.filter(function (x) { return /^unit:(wq|vocabq)-/.test(x.key); }).sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
      $("mL").innerHTML = L.length ? L.map(function (x) { var id = x.key.slice(5), v = /^vocabq-/.test(id);
        return '<div class="qz"><span class="t">' + (v ? "📖 " : "📝 ") + esc(x.title || id) + '<br><small style="color:var(--mut);font-weight:400">' + (v ? "Vocab quiz" : "Weekly quiz") + " · saved " + esc(new Date(x.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })) + '</small></span>' +
          '<button data-e="' + esc(id) + '">✏️ Edit</button><a class="btnlike" href="' + link(id) + '&preview=1" target="_blank" rel="noopener">👀 Preview</a><button data-as="' + esc(id) + '">📋 Assign</button><button data-cp="' + esc(id) + '">🔗 Copy link</button><button data-del="' + esc(id) + '">🗑 Delete</button></div>'; }).join("")
        : '<p class="sub">No quizzes yet. Make one on the Weekly quiz or Vocab quiz tab.</p>';
    } catch (e) { if (e.message !== "signin") $("mL").innerHTML = '<p class="sub">Could not load: ' + esc(e.message) + "</p>"; }
  }
  async function getDoc(id) { var j = await TT.api({ action: "docGet", key: "unit:" + id }); if (!j.ok || !j.doc) throw new Error("That quiz could not be found."); return j.doc; }
  $("mL").addEventListener("click", async function (e) {
    var b = e.target.closest("button"); if (!b) return;
    try {
      if (b.dataset.e) { var d = await getDoc(b.dataset.e); var W = []; (d.units || []).forEach(function (uid) { var u = UNITS.find(function (x) { return x.id === uid; }); if (u) u.words.forEach(function (w) { W.push({ w: w[0], d: w[1], s: codes(u.s)[0] || "" }); }); });
        openEditor(Object.assign({}, d, { id: b.dataset.e, saved: true, words: W, q: d.q.map(function (q) { return Object.assign({}, q, q.t === "mc" ? { c: q.c.concat(["", "", ""]).slice(0, Math.max(4, q.c.length)) } : {}); }) }), "M"); }
      else if (b.dataset.as) { var d2 = await getDoc(b.dataset.as); assign(b.dataset.as, d2); }
      else if (b.dataset.cp) { var u = location.origin + link(b.dataset.cp); try { await navigator.clipboard.writeText(u); b.textContent = "✓ Copied"; } catch (x) { prompt("Copy this link:", u); } }
      else if (b.dataset.del) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to delete"; return; } var j = await TT.api({ action: "docDel", key: "unit:" + b.dataset.del }); if (!j.ok) throw new Error(j.error); listQuizzes(); }
    } catch (x) { if (x.message !== "signin") alert(x.message); }
  });

  /* ---------- start ---------- */
  TT.start(async function () {
    var ar = TT.areas(); if (!ar.length) ar = ["sci"];
    $("vA").innerHTML = ar.map(function (a) { return '<option value="' + a + '">' + AN[a] + "</option>"; }).join("");
    if (PREF.va && ar.indexOf(PREF.va) >= 0) $("vA").value = PREF.va; if (PREF.vg) $("vG").value = PREF.vg;
    drawVU(); drawWeek();
    if (/[?&]tab=vocab/.test(location.search)) tab("V"); else if (/[?&]tab=mine/.test(location.search)) tab("M");
    try { var j = await TT.api({ action: "assignments" }); if (!j.ok) throw new Error(j.error); ASG = j.items || []; drawWeek(); }
    catch (e) { if (e.message !== "signin") $("wList").innerHTML = '<p class="sub">Could not load your assignments: ' + esc(e.message) + "</p>"; }
  });
})();

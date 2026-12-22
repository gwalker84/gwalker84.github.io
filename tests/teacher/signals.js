/* AI Use Signals: the teacher-side logic, shared by the AI Use Signals page and Turned-In Work.
   Everything here is a sign to look into, never proof. A flag never changes a score, and students never see one.
   SIG.flags(item, ctx)   reasons a piece of work may be worth a second look, in plain words
   SIG.groups(items)      answers that are nearly the same across students, grouped
   SIG.style(text)        writing measures (words per sentence, long words, slips) for comparing with a student's usual
   SIG.replay(item)       plays back how an answer was typed, with snapshots over time (needs server file v36)
   SIG.checkIn(item, ...) sends the student two quick questions about their own answer (needs server file v36)
   SIG.dismissed(sid) / SIG.dismiss(sid, on)  "I looked, it's fine" — saved with docSave as unit:sig-dismiss.
     Only submission IDs are saved there, never names or answers, because docGet is public. */
(function () {
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  var api = function (d) { return window.TT.api(d); };
  var nk = function (n) { var p = String(n || "").toLowerCase().replace(/[^a-z' -]/g, " ").trim().split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1] : p[0] || ""; };
  var hk = function (h) { return String(h || "").replace(/@.*$/, ""); };
  var who = function (name, hour) { return nk(name) + "|" + hk(hour); };
  var med = function (a) { a = a.filter(function (x) { return isFinite(x); }).sort(function (x, y) { return x - y; }); if (!a.length) return null; var m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
  var mins = function (s) { s = Math.round(s || 0); if (s < 60) return s + " sec"; var m = Math.round(s / 60); return m + " min"; };
  var plural = function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); };

  /* ---------- sensitivity (kept on this computer) ---------- */
  var SENS = { fewer: 3, normal: 2, more: 1 };
  function sens() { try { var s = localStorage.getItem("mwSigSens"); return SENS[s] ? s : "normal"; } catch (e) { return "normal"; } }
  function setSens(s) { try { localStorage.setItem("mwSigSens", SENS[s] ? s : "normal"); } catch (e) {} }

  /* ---------- written answers: "1. question\n→ answer" (worksheets) or "Q1: answer | Q2: answer" (exit tickets) ---------- */
  function parse(w) {
    w = String(w || "").trim(); if (!w) return [];
    var parts = /\n→ /.test(w) ? w.split(/\n\n(?=\d+\. )/) : w.split(/\s\|\s/);
    return parts.map(function (p, i) {
      var m = /^\s*(\d+)\.\s*([\s\S]*?)\n→\s?([\s\S]*)$/.exec(p);
      if (m) return { n: +m[1], q: m[2].trim(), a: m[3].trim() };
      var m2 = /^\s*Q(\d+):\s*([\s\S]*)$/.exec(p); if (m2) return { n: +m2[1], q: "", a: m2[2].trim() };
      return { n: i + 1, q: "", a: p.trim() };
    }).filter(function (x) { return x.a && x.a !== "(blank)"; });
  }
  function norm(s) { return String(s || "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
  function grams(s) { var w = norm(s).split(" "), g = {}; for (var i = 0; i + 2 < w.length; i++) g[w[i] + " " + w[i + 1] + " " + w[i + 2]] = 1; return g; }
  function sim(a, b) { var A = grams(a), B = grams(b), n = 0, u = 0, k; for (k in A) { u++; if (B[k]) n++; } for (k in B) if (!A[k]) u++; return u ? n / u : 0; }

  /* ---------- writing measures ---------- */
  var COMMON = {}; "because between different important information something sometimes understand everything together without another example probably remember question interesting beautiful favorite actually anything anymore yourself themselves everyone happened tomorrow yesterday whatever outside consequently therefore however additionally furthermore moreover especially basically definitely instead although".split(" ").forEach(function (w) { COMMON[w] = 1; });
  function style(t) {
    t = String(t || "").trim(); var words = t.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
    if (words.length < 25) return null;
    var sents = t.split(/[.!?]+(?:\s|$)/).filter(function (s) { return /[A-Za-z]/.test(s); });
    var long = words.filter(function (w) { return w.replace(/['’-]/g, "").length >= 8 && !COMMON[w.toLowerCase()]; }).length;
    var slips = 0;
    sents.forEach(function (s) { var f = s.trim()[0]; if (f && f >= "a" && f <= "z") slips++; });
    slips += (t.match(/(^|\s)i(\s|'|’|$)/g) || []).length;
    slips += (t.match(/\b(dont|cant|wont|didnt|doesnt|isnt|im|ive|thats|theyre|its a|alot|becuase|beacuse|thier|freind|realy|wich|untill|definately|probly|gonna|wanna)\b/gi) || []).length;
    if (!/[.!?]["”']?\s*$/.test(t)) slips++;
    return { w: words.length, wps: words.length / Math.max(1, sents.length), lw: long / words.length, sl: slips * 100 / words.length };
  }
  function avgStyle(list) {
    list = list.filter(Boolean); if (!list.length) return null;
    return { n: list.length, w: med(list.map(function (s) { return s.w; })), wps: med(list.map(function (s) { return s.wps; })), lw: med(list.map(function (s) { return s.lw; })), sl: med(list.map(function (s) { return s.sl; })) };
  }
  function allText(w) { return parse(w).map(function (x) { return x.a; }).join("\n"); }

  /* ---------- the flags ----------
     item: { sid, name, hour, id, title, at, score, written, sig, type }
     ctx:  { peers: {id: [act seconds of others]}, scores: {who: [scores]}, base: {who: {sample, usual}}, groups: {sid: [{n, other}]} } */
  function flags(it, ctx) {
    var R = [], s = it.sig, wtext = allText(it.written), wlen = wtext.length;
    var add = function (code, strong, text) { R.push({ code: code, strong: strong, text: text }); };
    if (s) {
      var wc = Math.max(s.wc || 0, wlen), act = s.act || 0;
      /* pasted */
      if (s.pch >= 30) add("paste", s.pch >= 100 || (wc && s.pch >= 0.4 * wc), "Pasted " + s.pch.toLocaleString() + " letters into the answers (" + plural(s.pc, "paste") + ").");
      /* appeared without typing */
      if (s.ins >= 60) add("appear", s.ins >= 150, "About " + s.ins.toLocaleString() + " letters showed up in a box without being typed" + (s.big > 20 ? " (the biggest piece was " + s.big + " letters at once)" : "") + ". Speech-to-text and autofill can do this too.");
      /* too fast for the length */
      var fresh = (s.rs || 0) < 0.5 * wc;
      if (fresh && wc >= 200 && act > 0 && act < wc / 4) add("speed", true, "Wrote about " + wc.toLocaleString() + " letters in " + mins(act) + " on the page, faster than most adults type.");
      /* much faster than the class */
      var pe = (ctx.peers && ctx.peers[it.id]) || [], m = pe.length >= 4 ? med(pe) : null;
      if (m && m >= 180 && act > 0 && act < 0.33 * m && act < m - 120) add("fast", true, "Finished in " + mins(act) + "; most of the class took about " + mins(m) + ".");
      /* typed in one go with no fixing */
      if (wc >= 300 && (s.dl || 0) === 0 && s.ks >= 0.8 * wc) add("noedit", false, "Typed " + wc.toLocaleString() + " letters without deleting anything, which can happen when copying from another screen.");
      /* left the page */
      if (s.lv >= 3 && s.away >= 60) add("away", s.lv >= 6 && s.away >= Math.max(180, 0.5 * act), "Left the page " + plural(s.lv, "time") + " (" + mins(s.away) + " away in all).");
      if (s.cp >= 1 && s.lv >= 1 && (s.pch >= 30 || s.ins >= 60)) add("copy", false, "Copied text from the page " + plural(s.cp, "time") + " before leaving it.");
    }
    /* same as a classmate */
    var g = ctx.groups && ctx.groups[it.sid];
    if (g && g.length) { var o = g[0]; add("match", true, (o.n ? "Answer " + o.n + " " : "An answer ") + "is nearly the same as " + esc(o.other) + "'s" + (g.length > 1 ? " (and " + plural(g.length - 1, "more match") + ")" : "") + "."); }
    /* writing very different from their usual */
    var b = ctx.base && ctx.base[who(it.name, it.hour)], st = style(wtext);
    if (b && st) {
      var u = b.sample || b.usual;
      if (u) {
        var jumps = [];
        if (st.wps >= 1.7 * u.wps && st.wps - u.wps >= 6) jumps.push("much longer sentences");
        if (st.lw >= 2 * u.lw && st.lw - u.lw >= 0.07) jumps.push("many more long words");
        if (u.sl >= 3 && st.sl <= 0.25 * u.sl) jumps.push("almost none of their usual spelling and capital-letter slips");
        if (jumps.length) add("style", jumps.length >= 2, "Writing is very different from their " + (b.sample ? "in-class Writing Sample" : "usual answers") + ": " + jumps.join(", ") + ".");
      }
    }
    /* score jump (only counts alongside another sign) */
    var sc = Number(it.score), hist = ((ctx.scores && ctx.scores[who(it.name, it.hour)]) || []).filter(function (x) { return x.sid !== it.sid; }).map(function (x) { return x.v; });
    if (R.length && isFinite(sc) && sc >= 90 && hist.length >= 3) { var hm = med(hist); if (hm !== null && hm <= 60) add("jump", false, "Scored " + Math.round(sc) + "%; their usual is about " + Math.round(hm) + "%."); }
    var pts = R.reduce(function (n, r) { return n + (r.strong ? 2 : 1); }, 0);
    return { list: R, pts: pts, level: pts >= 4 ? "several" : pts >= SENS[sens()] ? "look" : "" };
  }
  function compareRows(it, ctx) {
    var b = ctx.base && ctx.base[who(it.name, it.hour)], st = style(allText(it.written)); if (!b || !st) return null;
    var u = b.sample || b.usual; if (!u) return null;
    return { from: b.sample ? "Writing Sample" : "Usual (" + u.n + " answers)", rows: [["Words per sentence", u.wps.toFixed(0), st.wps.toFixed(0)], ["Long words", Math.round(u.lw * 100) + "%", Math.round(st.lw * 100) + "%"], ["Spelling and capital slips per 100 words", u.sl.toFixed(0), st.sl.toFixed(0)]] };
  }
  function compareHtml(c) { if (!c) return ""; return '<table class="sig-cmp"><caption>Compared with their ' + esc(c.from) + '</caption><thead><tr><th></th><th>Usual</th><th>This work</th></tr></thead><tbody>' + c.rows.map(function (r) { return "<tr><th scope=row>" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td></tr>"; }).join("") + "</tbody></table>"; }

  /* ---------- matching answers ---------- */
  function groups(items) {
    var byId = {}; items.forEach(function (it) { if (it.written) (byId[it.id || it.title] = byId[it.id || it.title] || []).push(it); });
    var out = [], bySid = {};
    Object.keys(byId).forEach(function (id) {
      var list = byId[id], ans = [];
      var latest = {}; list.forEach(function (it) { var k = who(it.name, it.hour); if (!latest[k] || String(it.at) > String(latest[k].at)) latest[k] = it; });
      Object.keys(latest).forEach(function (k) { var it = latest[k]; parse(it.written).forEach(function (x) {
        var nw = norm(x.a).split(" ").length; if (x.a.length < 40 || nw < 8) return;
        if (x.q && sim(x.a, x.q) >= 0.5) return; /* just copied the question */
        ans.push({ it: it, n: x.n, a: x.a, k: k }); }); });
      var par = ans.map(function (_, i) { return i; }), find = function (i) { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
      for (var i = 0; i < ans.length; i++) for (var j = i + 1; j < ans.length; j++) {
        if (ans[i].k === ans[j].k) continue;
        var same = norm(ans[i].a) === norm(ans[j].a), s = same ? 1 : sim(ans[i].a, ans[j].a);
        if (s >= 0.6) { par[find(i)] = find(j); }
      }
      var G = {}; ans.forEach(function (x, i) { (G[find(i)] = G[find(i)] || []).push(x); });
      Object.keys(G).forEach(function (r) { var g = G[r], who2 = {}; g.forEach(function (x) { who2[x.k] = 1; }); if (Object.keys(who2).length < 2) return;
        out.push({ id: id, title: g[0].it.title, members: g });
        g.forEach(function (x) { var others = g.filter(function (y) { return y.k !== x.k; }); if (!others.length) return;
          (bySid[x.it.sid] = bySid[x.it.sid] || []).push({ n: x.n, other: others[0].it.name }); }); });
    });
    out.sort(function (a, b) { return b.members.length - a.members.length; });
    return { list: out, bySid: bySid };
  }

  /* ---------- dismissed ("I looked, it's fine") ---------- */
  var DK = "unit:sig-dismiss", DIS = {}, DLOADED = false;
  function loadDismissed() {
    return api({ action: "docGet", key: DK }).then(function (j) { DIS = {}; var l = j && j.ok && j.doc && Array.isArray(j.doc.list) ? j.doc.list : []; l.forEach(function (x) { if (Array.isArray(x) && x[0]) DIS[String(x[0])] = x[1] || 0; }); DLOADED = true; return DIS; }, function () { return DIS; });
  }
  function dismissed(sid) { return !!(sid && DIS[sid] !== undefined); }
  function dismiss(sid, on) {
    return api({ action: "docGet", key: DK }).then(function (j) {
      var cur = {}; (j && j.ok && j.doc && Array.isArray(j.doc.list) ? j.doc.list : []).forEach(function (x) { if (Array.isArray(x) && x[0]) cur[String(x[0])] = x[1] || 0; });
      if (on) cur[sid] = Math.floor(Date.now() / 864e5); else delete cur[sid];
      var list = Object.keys(cur).map(function (k) { return [k, cur[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 2500);
      return api({ action: "docSave", key: DK, title: "AI Use Signals: dismissed flags", doc: { v: 1, list: list } }).then(function (r) {
        if (!r || !r.ok) throw new Error((r && r.error) || "not saved"); DIS = {}; list.forEach(function (x) { DIS[x[0]] = x[1]; }); return true; });
    });
  }

  /* ---------- styles for the parts below ---------- */
  function css() {
    if (document.getElementById("sig-css")) return;
    var s = document.createElement("style"); s.id = "sig-css";
    s.textContent = ".sig-pill{display:inline-block;border-radius:999px;padding:2px 10px;font-size:13px;font-weight:700;white-space:nowrap}.sig-pill.look{background:#f2b63255;color:var(--ink)}.sig-pill.several{background:#e8701a;color:#fff}.sig-pill.ok{background:var(--soft);color:var(--mut)}" +
      ".sig-why{margin:0;padding-left:20px;display:grid;gap:4px;font-size:15px}.sig-why li.st::marker{color:#e8701a}" +
      ".sig-cmp{border-collapse:collapse;font-size:14px;margin-top:4px;width:min(100%,560px)!important}.sig-cmp caption{text-align:left;font-weight:600;padding:0 0 4px;color:var(--mut)}.sig-cmp th,.sig-cmp td{padding:4px 10px;border-bottom:1px solid var(--line);text-align:left}.sig-cmp td{text-align:right;font-variant-numeric:tabular-nums}" +
      ".sig-dlg{border:0;border-radius:18px;padding:0;width:min(860px,96vw);max-height:92vh;background:var(--card);color:var(--ink);box-shadow:0 20px 60px #0007}.sig-dlg::backdrop{background:#0008}" +
      ".sig-dlg .in{padding:18px 20px;display:grid;gap:12px;max-height:92vh;overflow:auto;box-sizing:border-box}.sig-dlg h2{margin:0;font:600 24px Fredoka,Lexend,sans-serif}.sig-dlg .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}" +
      ".sig-dlg button{min-height:44px}.sig-box{border:1px solid var(--line);border-radius:12px;padding:10px 12px}.sig-box h3{margin:0 0 6px;font-size:15px}.sig-txt{white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.55;min-height:1.5em}" +
      ".sig-txt .p{background:#e8701a40;outline:1px solid #e8701a;border-radius:3px}.sig-txt .x{background:#6b4bd640;outline:1px solid #6b4bd6;border-radius:3px}.sig-txt .r{color:var(--mut)}.sig-txt .cur{border-right:2px solid var(--acc,#2f6fde);margin-right:-2px}" +
      ".sig-key{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--mut)}.sig-key i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:4px}" +
      ".sig-dlg .row label{display:flex;flex-direction:row;align-items:center;gap:6px;font-weight:600}.sig-dlg input[type=checkbox]{width:22px;height:22px;min-height:0;margin:0}.sig-dlg select{width:auto;min-height:44px}" +
      ".sig-dlg input[type=range]{flex:1 1 220px;min-height:44px}.sig-snap{display:grid;gap:8px}.sig-snap details summary{cursor:pointer;min-height:36px;display:flex;align-items:center;gap:8px;font-weight:600}" +
      ".sig-chart{width:100%;height:120px;display:block}.sig-dlg textarea{display:block;width:100%;box-sizing:border-box;min-height:110px;font:15px Lexend,sans-serif;padding:8px;border-radius:10px;border:2px solid var(--line);background:inherit;color:inherit}" +
      "@media(max-width:600px){.sig-dlg .in{padding:14px}.sig-cmp th,.sig-cmp td{padding:4px 6px}}";
    document.head.appendChild(s);
  }
  function dialog(html) {
    css(); var d = document.createElement("dialog"); d.className = "sig-dlg"; d.innerHTML = '<div class="in">' + html + "</div>";
    document.body.appendChild(d); d.addEventListener("close", function () { d.remove(); }); d.showModal(); return d;
  }

  /* ---------- writing replay ---------- */
  var KIND = { "": "typed", p: "pasted", x: "showed up without typing", r: "already there" };
  function build(B, T, partial) { /* the box's text at time T, letter by letter with how each letter got there */
    var a = [];
    for (var i = 0; i < B.o.length; i++) {
      var op = B.o[i]; if (op[0] > T) break;
      var ins = op[3], del = op[2];
      if (partial && op[4] === "" && op[5] > T && op[5] > op[0]) { var f = (T - op[0]) / (op[5] - op[0]); ins = ins.slice(0, Math.max(0, Math.round(ins.length * f))); del = Math.round(del * f); }
      var pos = Math.min(op[1], a.length); a.splice(pos, del);
      var add = []; for (var k = 0; k < ins.length; k++) add.push([ins[k], op[4]]);
      Array.prototype.splice.apply(a, [pos, 0].concat(add));
    }
    return a;
  }
  function paint(a, cur) {
    var h = "", run = "", rk = null;
    function flush() { if (run) h += rk ? '<span class="' + rk + '">' + esc(run) + "</span>" : esc(run); run = ""; }
    a.forEach(function (c) { if (c[1] !== rk) { flush(); rk = c[1]; } run += c[0]; }); flush();
    return h + (cur ? '<span class="cur"></span>' : "");
  }
  function clock(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function summary(R) {
    var t = 0, p = 0, x = 0, d = 0, pn = 0;
    R.b.forEach(function (B) { B.o.forEach(function (op) { d += op[2]; if (op[4] === "p") { p += op[3].length; pn++; } else if (op[4] === "x") x += op[3].length; else if (op[4] === "") t += op[3].length; }); });
    return { t: t, p: p, pn: pn, x: x, d: d };
  }
  function replay(it) {
    var d = dialog('<h2>▶ Writing replay</h2><p class="sub" style="margin:0">' + esc(it.name) + " · " + esc(it.title) + '</p><p id="sig-rl">Loading the replay…</p>');
    api({ action: "rpGet", area: it.area, sid: it.rsid || it.sid }).then(function (j) {
      var R = null; try { R = j.ok ? JSON.parse(j.item.rp) : null; } catch (e) {}
      if (!R || !Array.isArray(R.b)) { d.querySelector("#sig-rl").textContent = j.ok || j.error === "missing" ? "No replay was saved for this work. Replays start with work turned in after server file v36 is installed." : "Couldn't load the replay: " + (j.error || "error"); return; }
      show(d, R, it);
    }, function (e) { if (e.message !== "signin") d.querySelector("#sig-rl").textContent = "Couldn't reach your Google Sheet."; });
  }
  function show(d, R, it) {
    var end = 0; R.b.forEach(function (B) { B.o.forEach(function (op) { end = Math.max(end, op[5], op[0]); }); });
    /* real time, or with long pauses squeezed to 2 seconds */
    var times = []; R.b.forEach(function (B) { B.o.forEach(function (op) { times.push(op[0], op[5]); }); }); times.sort(function (a, b) { return a - b; });
    var sm = summary(R);
    var pasteAt = []; R.b.forEach(function (B) { B.o.forEach(function (op) { if (op[4] === "p" || op[4] === "x") pasteAt.push({ t: op[0], n: op[3].length, k: op[4], q: B.q }); }); });
    var snapN = Math.min(12, Math.max(3, Math.ceil(end / 60))), snaps = []; for (var i = 1; i <= snapN; i++) snaps.push(end * i / snapN);
    var h = '<h2>▶ Writing replay</h2><p class="sub" style="margin:0">' + esc(it.name) + " · " + esc(it.title) + " · " + clock(end) + " from opening the page to the last change</p>" +
      '<p style="margin:0">Typed <b>' + sm.t.toLocaleString() + "</b> letters · Pasted <b>" + sm.p.toLocaleString() + "</b>" + (sm.pn ? " (" + plural(sm.pn, "paste") + ")" : "") + " · Showed up without typing <b>" + sm.x.toLocaleString() + "</b> · Deleted <b>" + sm.d.toLocaleString() + "</b></p>" +
      (pasteAt.length ? '<ul class="sig-why">' + pasteAt.slice(0, 8).map(function (x) { return "<li>" + clock(x.t) + ": " + x.n + " letters " + KIND[x.k] + " in “" + esc(x.q.slice(0, 50)) + "”</li>"; }).join("") + "</ul>" : "") +
      '<div class="sig-key"><span><i style="background:var(--soft);outline:1px solid var(--line)"></i>Typed</span><span><i style="background:#e8701a80"></i>Pasted</span><span><i style="background:#6b4bd680"></i>Showed up without typing</span><span><i style="background:transparent;outline:1px dashed var(--line)"></i><span class="r" style="color:var(--mut)">Gray</span> = already there from an earlier visit</span></div>' +
      chart(R, end) +
      '<div class="row"><button type="button" class="pri" id="sig-pp">▶ Play</button><input type="range" id="sig-sl" min="0" max="1000" value="1000" aria-label="Replay time"><span id="sig-tm" style="font-variant-numeric:tabular-nums;min-width:100px">' + clock(end) + " / " + clock(end) + '</span>' +
      '<label class="row" style="gap:4px;font-size:14px">Speed<select id="sig-sp"><option value="1">1×</option><option value="4" selected>4×</option><option value="15">15×</option><option value="60">60×</option></select></label><label class="row" style="gap:4px;font-size:14px"><input type="checkbox" id="sig-sk" checked> Skip pauses</label></div>' +
      (R.cut ? '<p class="sub" style="margin:0">This answer was very long, so the replay stops partway; the turned-in answer is complete in Turned-In Work.</p>' : "") +
      '<div id="sig-bx" style="display:grid;gap:10px"></div>' +
      '<h3 style="margin:6px 0 0">Snapshots</h3><p class="sub" style="margin:0">The answers as they stood at each point. Steady growth means it was written over time; a big jump means it arrived all at once.</p><div class="sig-snap" id="sig-sn"></div>' +
      '<div class="row"><button type="button" id="sig-x">Close</button></div>';
    d.querySelector(".in").innerHTML = h;
    var bx = d.querySelector("#sig-bx"), sl = d.querySelector("#sig-sl"), tm = d.querySelector("#sig-tm");
    bx.innerHTML = R.b.map(function (B, k) { return '<div class="sig-box"><h3>' + esc(B.q) + '</h3><div class="sig-txt" id="sig-t' + k + '"></div></div>'; }).join("");
    function at(T, playing) { R.b.forEach(function (B, k) { d.querySelector("#sig-t" + k).innerHTML = paint(build(B, T, true), playing); }); tm.textContent = clock(T) + " / " + clock(end); }
    function len(B, T) { return build(B, T, false).length; }
    d.querySelector("#sig-sn").innerHTML = snaps.map(function (T, i) {
      var tot = R.b.reduce(function (n, B) { return n + len(B, T); }, 0);
      return '<details data-t="' + T + '"><summary>' + clock(T) + " · " + plural(tot, "letter") + '</summary><div class="sig-txt"></div></details>';
    }).join("");
    d.querySelectorAll("#sig-sn details").forEach(function (el) { el.addEventListener("toggle", function () { if (!el.open) return; var T = +el.dataset.t; el.querySelector(".sig-txt").innerHTML = R.b.map(function (B) { return "<b>" + esc(B.q.slice(0, 60)) + "</b>\n" + paint(build(B, T, false)); }).join("\n\n"); }); });
    var T = end, timer = null, last = 0;
    at(end, false);
    sl.oninput = function () { stop(); T = end * sl.value / 1000; at(T, false); };
    function next(dt) { /* move forward, squeezing gaps longer than 2 s when Skip pauses is on */
      var sp = +d.querySelector("#sig-sp").value, step = dt * sp;
      if (d.querySelector("#sig-sk").checked) { var nx = times.find(function (x) { return x > T + 0.05; });
        var inOp = R.b.some(function (B) { return B.o.some(function (op) { return op[0] <= T && op[5] > T; }); });
        if (!inOp && nx !== undefined && nx - T > 2) { T = nx - 0.5; return; } }
      T = Math.min(end, T + step);
    }
    function stop() { if (timer) cancelAnimationFrame(timer); timer = null; d.querySelector("#sig-pp").textContent = "▶ Play"; }
    function frame(ts) { if (!last) last = ts; var dt = (ts - last) / 1000; last = ts; next(dt); sl.value = Math.round(1000 * T / Math.max(end, 0.1)); at(T, true); if (T >= end) { stop(); at(end, false); return; } timer = requestAnimationFrame(frame); }
    d.querySelector("#sig-pp").onclick = function () { if (timer) return stop(); if (T >= end) T = 0; last = 0; this.textContent = "⏸ Pause"; timer = requestAnimationFrame(frame); };
    d.querySelector("#sig-x").onclick = function () { stop(); d.close(); };
    d.addEventListener("close", stop);
  }
  function chart(R, end) { /* letters over time, with pastes marked */
    var N = 60, W = 600, H = 110, pts = [], mx = 1;
    for (var i = 0; i <= N; i++) { var T = end * i / N, n = R.b.reduce(function (s, B) { return s + build(B, T, false).length; }, 0); pts.push(n); if (n > mx) mx = n; }
    var path = pts.map(function (n, i) { return (i ? "L" : "M") + (i * W / N).toFixed(1) + " " + (H - 4 - (H - 14) * n / mx).toFixed(1); }).join(" ");
    var marks = []; R.b.forEach(function (B) { B.o.forEach(function (op) { if ((op[4] === "p" || op[4] === "x") && op[3].length) marks.push('<circle cx="' + (W * op[0] / Math.max(end, 0.1)).toFixed(1) + '" cy="10" r="5" fill="' + (op[4] === "p" ? "#e8701a" : "#6b4bd6") + '"><title>' + clock(op[0]) + ": " + op[3].length + " letters " + KIND[op[4]] + "</title></circle>"); }); });
    return '<svg class="sig-chart" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Letters in the answers over time, ' + mx + ' at most' + (marks.length ? ", with " + marks.length + " pasted or sudden pieces marked" : "") + '"><line x1="0" y1="' + (H - 4) + '" x2="' + W + '" y2="' + (H - 4) + '" stroke="currentColor" stroke-opacity=".25"/><path d="' + path + '" fill="none" stroke="#2f6fde" stroke-width="2.5" vector-effect="non-scaling-stroke"/>' + marks.join("") + "</svg>";
  }

  /* ---------- check-in: two questions about their own answer ---------- */
  function suggest(it) {
    var ans = parse(it.written).sort(function (a, b) { return b.a.length - a.a.length; }), top = ans[0];
    var qs = [];
    if (top) {
      var sents = top.a.split(/(?<=[.!?])\s+/).filter(function (s) { return s.split(/\s+/).length >= 6; });
      var best = sents.map(function (s) { var st = style(s + " " + s + " " + s + " " + s + " " + s); return { s: s, lw: st ? st.lw : 0 }; }).sort(function (a, b) { return b.lw - a.lw; })[0];
      var quote = best ? best.s : top.a; if (quote.length > 160) quote = quote.slice(0, 157).replace(/\s+\S*$/, "") + "…";
      qs.push("In your answer" + (top.n ? " to question " + top.n : "") + " you wrote: “" + quote + "” Explain what that means in your own words, like you're telling a friend.");
      var words = (top.a.match(/[A-Za-z]{8,}/g) || []).filter(function (w) { return !COMMON[w.toLowerCase()] && (!top.q || top.q.toLowerCase().indexOf(w.toLowerCase()) < 0); });
      var w = words.sort(function (a, b) { return b.length - a.length; })[0];
      qs.push(w ? "What does the word “" + w + "” mean? Use it in a new sentence of your own about this topic." : "Give one example that backs up your answer, and tell how you know it.");
    } else qs.push("Tell me how you got your answers on this assignment. Pick one question and explain how you worked it out.", "What is one thing you learned from this assignment, in your own words?");
    return qs;
  }
  function checkIn(it, done) {
    var qs = suggest(it);
    var d = dialog('<h2>📝 Send a check-in</h2><p style="margin:0">' + esc(it.name) + " gets two quick questions about their own answer on <b>" + esc(it.title) + "</b>, on My Assignments and at Walker Labs → Check-in. It's worded as a friendly check-in, never as an accusation, and it isn't graded. Students who wrote their answer can usually explain it easily.</p>" +
      '<label style="font-weight:600">Question 1<textarea id="sig-q1" maxlength="500">' + esc(qs[0]) + '</textarea></label><label style="font-weight:600">Question 2<textarea id="sig-q2" maxlength="500">' + esc(qs[1]) + "</textarea></label>" +
      '<p class="sub" style="margin:0">Tip: you can also ask these out loud. Their typing on the check-in is recorded too, so you can replay it.</p><p id="sig-cm" style="margin:0;font-weight:600" aria-live="polite"></p><div class="row"><button type="button" class="pri" id="sig-go">Send to ' + esc(String(it.name).split(" ")[0]) + '</button><button type="button" id="sig-x">Cancel</button></div>');
    d.querySelector("#sig-x").onclick = function () { d.close(); };
    d.querySelector("#sig-go").onclick = function () {
      var b = this, q = [d.querySelector("#sig-q1").value.trim(), d.querySelector("#sig-q2").value.trim()].filter(Boolean), m = d.querySelector("#sig-cm");
      if (!q.length) { m.textContent = "Type at least one question."; return; }
      b.disabled = true; m.textContent = "Sending…";
      api({ action: "wcAsk", area: it.area, name: it.name, hour: hk(it.hour), grade: it.grade || "", title: it.title, ref: it.sid || "", qs: q }).then(function (j) {
        if (!j.ok) { b.disabled = false; m.textContent = j.error === "action" || /version/.test(j.error || "") ? "Check-ins need server file v36 (Teacher Home → Server update)." : "Couldn't send: " + j.error; return; }
        m.textContent = "✓ Sent. It's on " + String(it.name).split(" ")[0] + "'s My Assignments now."; setTimeout(function () { d.close(); if (done) done(j.id); }, 1200);
      }, function (e) { b.disabled = false; if (e.message !== "signin") m.textContent = "Couldn't reach your Google Sheet."; });
    };
  }


  /* ---------- from the sheet's rows to flagged items ----------
     per area: { a, gb: gb rows (with sid), res: results rows (with written), sig: sigList rows, rps: replay index, wc: wcList items } */
  var SKIPT = { "Lab": 1, "Explorer": 1, "Escape room": 1, "Practice": 1, "Live quiz": 1, "Grade": 1, "Question of the Day": 1 };
  function prepare(areas) {
    try { css(); } catch (e) {}
    var X = window.MW_XP, items = [], scores = {}, base = {}, samples = {}, usualL = {}, asks = {};
    areas.forEach(function (A) {
      var W = {}; (A.res || []).forEach(function (x) { W[String(x.at) + "|" + String(x.name) + "|" + String(x.id)] = String(x.written || ""); });
      var SG = {}; (A.sig || []).forEach(function (x) { if (x.sid) SG[x.sid] = x.sig; });
      var RP = {}; (A.rps || []).forEach(function (x) { RP[x.sid] = 1; });
      var grp = {};
      (A.gb || []).forEach(function (r) {
        var ty = X ? X.typeOf(r.id) : "Test", k = who(r.name, r.hour);
        var sc = X && !X.pending(r) ? X.scoreOf(r) : null; if (sc !== null && sc !== undefined && !SKIPT[ty]) (scores[k] = scores[k] || []).push({ sid: r.sid, v: sc });
        if (SKIPT[ty] || /^qotd:/.test(String(r.id))) return;
        var g = k + "|" + (r.id || r.test); (grp[g] = grp[g] || []).push(r);
      });
      Object.keys(grp).forEach(function (g) {
        var rs = grp[g].sort(function (p, q) { return String(p.at).localeCompare(String(q.at)); }), L = rs[rs.length - 1];
        var w = (W[String(L.at) + "|" + String(L.name) + "|" + String(L.id)] || "").trim();
        var adj = L.adj !== "" && L.adj != null && String(L.adj).toUpperCase() !== "EX" ? Number(L.adj) : null;
        var it = { area: A.a, sid: L.sid, name: L.name, hour: L.hour, grade: String(L.grade || "").replace(/\D/g, "").slice(0, 1), id: L.id, title: L.test || "(no title)", type: X ? X.typeOf(L.id) : "", at: L.at,
          score: adj !== null ? adj : L.score !== "" && L.score != null ? Number(L.score) : L.total !== "" && L.total != null ? Number(L.total) : null, written: w, sig: SG[L.sid] || null, rsid: RP[L.sid] ? L.sid : "", tries: rs.length };
        items.push(it);
        var st = style(allText(w)); if (st) (usualL[who(it.name, it.hour)] = usualL[who(it.name, it.hour)] || []).push(st);
      });
      (A.wc || []).forEach(function (c) {
        var k = who(c.name, c.hour);
        if (c.kind === "sample" && c.ans) { var st = style((c.ans || []).join("\n")); if (st) (samples[k] = samples[k] || []).push(st); }
        if (c.kind === "ask") (asks[c.ref || ("x" + c.id)] = asks[c.ref || ("x" + c.id)] || []).push(c);
      });
    });
    Object.keys(usualL).concat(Object.keys(samples)).forEach(function (k) {
      if (base[k]) return; var u = usualL[k] && usualL[k].length >= 4 ? avgStyle(usualL[k]) : null, s = samples[k] ? avgStyle(samples[k]) : null;
      if (u || s) base[k] = { usual: u, sample: s };
    });
    var peers = {};
    items.forEach(function (it) { if (it.sig && it.sig.act) (peers[it.id] = peers[it.id] || []).push(it.sig.act); });
    var G = groups(items);
    var ctx = { peers: peers, scores: scores, base: base, groups: G.bySid };
    items.forEach(function (it) {
      var pe = peers[it.id]; if (pe && it.sig) { var mine = pe.indexOf(it.sig.act); var copy = pe.slice(); if (mine >= 0) copy.splice(mine, 1); ctx.peers = Object.assign({}, peers); ctx.peers[it.id] = copy; }
      it.f = flags(it, ctx); ctx.peers = peers; it.asks = asks[it.sid] || [];
    });
    return { items: items, groups: G.list, ctx: ctx, asks: asks };
  }

  window.SIG = { flags: flags, groups: groups, style: style, avgStyle: avgStyle, allText: allText, parse: parse, compareRows: compareRows, compareHtml: compareHtml,
    replay: replay, checkIn: checkIn, suggest: suggest, loadDismissed: loadDismissed, dismissed: dismissed, dismiss: dismiss, sens: sens, setSens: setSens,
    prepare: prepare, who: who, med: med, mins: mins, css: css, esc: esc, dialog: dialog, _build: build };
})();

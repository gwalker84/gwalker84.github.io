/* Walker Labs quizzes made on Teacher Home → Quiz Builder (weekly quizzes and vocab quizzes).
   Page: /tests/quiz/?q=<quiz id>  (add &preview=1 for the teacher's preview: nothing is saved).
   The quiz is saved on the results server as doc "unit:<quiz id>":
   {v:1, kind:"weekly"|"vocab", t:title, a:"sci|ss|ela|math", g:"5".."8", s:"codes", show:bool, bank:bool,
    q:[{t:"mc", q, c:[CORRECT, wrong, wrong, wrong], s}, {t:"fib", q:"sentence with ___", a:"answer|alternate", s}, {t:"match", p:[[word, meaning], …], s}]}
   Scores go to the results sheet like a unit test: id = quiz id ("wq-…" counts as a Test, "vocabq-…" as a Vocab test). */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var norm = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim().replace(/^(the|a|an) /, ""); };
  function lev(a, b) { var m = []; for (var i = 0; i <= a.length; i++) { m[i] = [i]; for (var j = 1; j <= b.length; j++) m[i][j] = i ? Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; } return m[a.length][b.length]; }
  function fibOk(v, acc) { var n = norm(v); if (!n) return false; return acc.some(function (x) { var a = norm(x); if (!a) return false; if (n === a) return true; var k = lev(n, a); return a.length >= 9 ? k <= 2 : a.length >= 5 ? k <= 1 : false; }); }
  var blankHtml = function (s) { var h = esc(s); return /_{3,}/.test(h) ? h.replace(/_{3,}/, '<span class="blank"></span>') : h; };
  var GR = { "5": "5th Grade", "6": "6th Grade", "7": "7th Grade", "8": "8th Grade" };
  var AN = { sci: "Science", ss: "Social Studies", ela: "ELA", math: "Math" };
  var HOURS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
  var P = new URLSearchParams(location.search), ID = P.get("q") || "", PREVIEW = P.get("preview") === "1";
  var app = $("app");

  function fail(msg) { app.innerHTML = '<div class="card"><h2>Quiz not found</h2><p>' + esc(msg) + '</p><p><a href="/assignments/">Go to My Assignments</a></p></div>'; }
  if (!/^(wq|vocabq)-[A-Za-z0-9._-]{1,50}$/.test(ID)) { fail("This link is missing its quiz. Open the quiz from My Assignments."); return; }
  if (PREVIEW) $("pv").hidden = false;

  function load() {
    if (!window.RESULTS_URL) return Promise.resolve(null);
    return fetch(window.RESULTS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "docGet", key: "unit:" + ID }) })
      .then(function (r) { return r.json(); }).then(function (j) { return j && j.ok && j.doc && Array.isArray(j.doc.q) ? j.doc : null; });
  }
  var accReady = window.MWACC && MWACC.ready ? Promise.race([MWACC.ready, new Promise(function (r) { setTimeout(r, 2500); })]) : Promise.resolve();
  Promise.all([load(), accReady]).then(function (x) { return x[0]; }).then(function (Q) { if (!Q) return fail("Mr. Walker may have deleted this quiz, or the link is wrong."); start(Q); })
    .catch(function () { fail("Could not reach the quiz right now. Check the internet and try again."); });

  function start(Q) {
    var KEY = "mwQuiz-" + ID, done = false;
    var vocab = Q.kind === "vocab";
    document.title = Q.t || "Quiz";
    $("title").textContent = Q.t || "Quiz";
    $("meta").textContent = [GR[Q.g] || "", AN[Q.a] || "", vocab ? "Vocab Quiz" : "Weekly Quiz", Q.s || ""].filter(Boolean).join(" · ");
    var MC = [], MA = [], FB = [];
    Q.q.forEach(function (x) {
      if (x.t === "mc" && Array.isArray(x.c) && x.c.length >= 2) MC.push({ q: x.q, o: x.c.slice(0, 5), s: x.s || "" });
      else if (x.t === "fib" && x.a) FB.push({ q: x.q, a: String(x.a).split("|").map(function (v) { return v.trim(); }).filter(Boolean), s: x.s || "" });
      else if (x.t === "match" && Array.isArray(x.p) && x.p.length >= 2) MA.push({ p: x.p.filter(function (r) { return r && r[0] && r[1]; }), s: x.s || "" });
    });
    var ACN = window.MWACC && MWACC.s && MWACC.s.choices; /* fewer answer choices for students who have that accommodation */
    if (ACN) MC.forEach(function (m) { m.o = [m.o[0]].concat(shuffle(m.o.slice(1)).slice(0, ACN - 1)); });
    var n = 0, NUM = { mc: [], ma: [], fb: [] };
    MC.forEach(function (m, i) { NUM.mc[i] = ++n; });
    MA.forEach(function (g, i) { NUM.ma[i] = g.p.map(function () { return ++n; }); });
    FB.forEach(function (f, i) { NUM.fb[i] = ++n; });
    var TOTAL = n;
    if (!TOTAL) return fail("This quiz has no questions yet.");
    var bank = Q.bank !== false && FB.length ? shuffle(FB.map(function (f) { return f.a[0]; })) : [];
    var today = new Date().toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" });
    var optsHtml = function (name, opts) { return shuffle(opts.map(function (t, i) { return { t: t, i: i }; })).map(function (o) { return '<label class="opt"><input type="radio" name="' + name + '" value="' + o.i + '"><span>' + esc(o.t) + '</span></label>'; }).join(""); };
    var h = '<section class="card res" id="results" hidden aria-live="polite"></section>' +
      '<section class="card"><div class="who"><label>Your name<input id="name" type="text" autocomplete="name" placeholder="First and last name"></label>' +
      '<label>Class hour<select id="hour"><option value="">Choose…</option>' + HOURS.map(function (x) { return "<option>" + x + "</option>"; }).join("") + '</select></label>' +
      '<label>Date<input type="text" value="' + esc(today) + '" readonly></label></div>' +
      '<p class="sub" style="margin:12px 0 0">' + TOTAL + ' question' + (TOTAL > 1 ? "s" : "") + '. Each one is worth the same. Your score is the percent you get right.</p></section>';
    if (MC.length) h += '<section class="card"><h2>Multiple choice</h2><p class="sub">Pick the best answer.</p>' + MC.map(function (m, i) {
      return '<fieldset id="mcf' + i + '"><legend><span class="q">' + NUM.mc[i] + '.</span><span>' + esc(m.q) + '</span></legend><div class="opts">' + optsHtml("mc" + i, m.o) + '</div><p class="right" id="mcr' + i + '" hidden></p></fieldset>';
    }).join("") + '</section>';
    if (MA.length) h += '<section class="card"><h2>Matching</h2><p class="sub">Pick the word that matches each meaning. Each word is used once in its group.</p>' + MA.map(function (g, gi) {
      var words = shuffle(g.p.map(function (r) { return r[0]; })), rows = shuffle(g.p.map(function (r, i) { return { d: r[1], i: i }; }));
      g.order = rows.map(function (r) { return r.i; });
      return '<div class="mblock">' + (MA.length > 1 ? '<h3>Group ' + (gi + 1) + '</h3>' : "") + rows.map(function (r, k) {
        return '<div class="mrow" id="mar' + gi + '_' + r.i + '"><span class="n">' + NUM.ma[gi][k] + '.</span><label for="ma' + gi + '_' + r.i + '">' + esc(r.d) + '</label><select id="ma' + gi + '_' + r.i + '"><option value="">Choose a word…</option>' +
          words.map(function (w) { return '<option>' + esc(w) + '</option>'; }).join("") + '</select><span class="mk" aria-hidden="true"></span></div>';
      }).join("") + '</div>';
    }).join("") + '</section>';
    if (FB.length) h += '<section class="card"><h2>Fill in the blank</h2><p class="sub">' + (bank.length ? "Use the word bank. Each word is used once. " : "") + 'Small spelling mistakes are forgiven.</p>' +
      (bank.length ? '<div class="bank" id="bank"><b>Word bank</b>' + bank.map(function (w) { return '<span class="chip" data-w="' + esc(norm(w)) + '">' + esc(w) + '</span>'; }).join("") + '</div>' : "") +
      FB.map(function (f, i) { return '<div class="fib" id="fr' + i + '"><label for="fb' + i + '"><b>' + NUM.fb[i] + '.</b> ' + blankHtml(f.q) + '</label><div class="r"><input type="text" id="fb' + i + '" autocomplete="off" spellcheck="false"><span class="mk" aria-hidden="true"></span></div><p class="right" id="fbr' + i + '" hidden></p></div>'; }).join("") + '</section>';
    app.innerHTML = h;
    $("bar").hidden = false;
    var radio = function (nm) { var r = document.querySelector('input[name="' + nm + '"]:checked'); return r ? r.value : ""; };
    var maSel = function (gi, i) { var e = $("ma" + gi + "_" + i); return e ? e.value : ""; };
    function answered() {
      var k = 0; MC.forEach(function (m, i) { if (radio("mc" + i)) k++; });
      MA.forEach(function (g, gi) { g.p.forEach(function (r, i) { if (maSel(gi, i)) k++; }); });
      FB.forEach(function (f, i) { if ($("fb" + i).value.trim()) k++; }); return k;
    }
    function update() {
      if (bank.length) { var used = {}; FB.forEach(function (f, i) { var v = norm($("fb" + i).value); if (v) used[v] = 1; }); document.querySelectorAll("#bank .chip").forEach(function (c) { c.classList.toggle("used", !!used[c.dataset.w]); }); }
      var k = answered(); $("count").textContent = k + " of " + TOTAL + " answered"; $("fill").style.width = (k / TOTAL * 100) + "%"; return TOTAL - k;
    }
    function save() {
      if (done) return;
      try { var o = { name: $("name").value, hour: $("hour").value, r: {}, f: {}, m: {} };
        document.querySelectorAll("input[type=radio]:checked").forEach(function (r) { o.r[r.name] = r.value; });
        FB.forEach(function (f, i) { o.f[i] = $("fb" + i).value; });
        MA.forEach(function (g, gi) { g.p.forEach(function (r, i) { o.m[gi + "_" + i] = maSel(gi, i); }); });
        localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
    }
    try { var o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) {
      $("name").value = o.name || ""; $("hour").value = o.hour || "";
      Object.keys(o.r || {}).forEach(function (nm) { var r = document.querySelector('input[name="' + nm + '"][value="' + o.r[nm] + '"]'); if (r) r.checked = true; });
      Object.keys(o.f || {}).forEach(function (i) { var e = $("fb" + i); if (e) e.value = o.f[i]; });
      Object.keys(o.m || {}).forEach(function (k) { var e = $("ma" + k); if (e) e.value = o.m[k]; });
    } } catch (e) {}
    try { var ms = JSON.parse(localStorage.getItem("mwStudent") || "null"); if (ms) { if (!$("name").value) $("name").value = ms.name || ""; if (!$("hour").value) $("hour").value = ms.hour || ""; } } catch (e) {}
    update();
    app.addEventListener("input", function () { update(); save(); }); app.addEventListener("change", function () { update(); save(); });

    function grade() {
      done = true; var right = 0, rc = 0, miss = [], stdMiss = {};
      MC.forEach(function (m, i) { var ok = radio("mc" + i) === "0"; if (ok) { right++; rc++; } else { miss.push(NUM.mc[i]); if (m.s) stdMiss[m.s] = (stdMiss[m.s] || 0) + 1; }
        $("mcf" + i).classList.add(ok ? "ok" : "no"); if (!ok && Q.show) { var e = $("mcr" + i); e.hidden = false; e.innerHTML = "Right answer: <b>" + esc(m.o[0]) + "</b>"; } });
      MA.forEach(function (g, gi) { g.order.forEach(function (i, k) { var ok = norm(maSel(gi, i)) === norm(g.p[i][0]); if (ok) { right++; rc++; } else { miss.push(NUM.ma[gi][k]); if (g.s) stdMiss[g.s] = (stdMiss[g.s] || 0) + 1; }
        var row = $("mar" + gi + "_" + i); row.classList.add(ok ? "ok" : "no"); if (!ok && Q.show) row.insertAdjacentHTML("beforeend", '<p class="right" style="grid-column:2/-1">Right answer: <b>' + esc(g.p[i][0]) + '</b></p>'); }); });
      FB.forEach(function (f, i) { var ok = fibOk($("fb" + i).value, f.a); if (ok) right++; else { miss.push(NUM.fb[i]); if (f.s) stdMiss[f.s] = (stdMiss[f.s] || 0) + 1; }
        $("fr" + i).classList.add(ok ? "ok" : "no"); if (!ok && Q.show) { var e = $("fbr" + i); e.hidden = false; e.innerHTML = "Right answer: <b>" + esc(f.a[0]) + "</b>"; } });
      app.querySelectorAll("input,select").forEach(function (e) { e.disabled = true; });
      var score = Math.round(100 * right / TOTAL), mcPts = Math.round(100 * rc / TOTAL), fbPts = score - mcPts;
      var nm = $("name").value.trim(), hr = $("hour").value;
      try { var ss = JSON.parse(localStorage.getItem("mwStudent") || "null"), keep = ss && ss.stok && window.MWSignIn && MWSignIn.same(ss.name, nm) && ss.hour === hr; if (!PREVIEW) localStorage.setItem("mwStudent", JSON.stringify(keep ? ss : { name: nm, hour: hr, grade: Q.g })); } catch (e) {}
      var when = new Date().toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
      var txt = (GR[Q.g] || "") + " " + (AN[Q.a] || "") + ": " + Q.t + " (" + (Q.s || "") + ") | " + nm + " | " + hr + " hour | Score: " + right + " of " + TOTAL + " right = " + score + "% | Submitted " + when;
      var r = $("results"); r.hidden = false;
      r.innerHTML = '<h2>' + esc(nm) + ', your quiz is graded</h2><p class="sub">' + esc(hr) + ' hour · ' + esc(Q.t) + ' · turned in ' + esc(when) + '</p>' +
        '<div class="big">' + score + '%<small> (' + right + ' of ' + TOTAL + ' right)</small></div>' +
        '<p>Green ✓ marks are correct and red ✗ marks are wrong.' + (Q.show ? " The right answer shows under each one you missed." : "") + '</p>' +
        (Object.keys(stdMiss).length ? '<p>Standards to practice: <b>' + Object.keys(stdMiss).map(esc).join(", ") + '</b></p>' : "") +
        '<div id="rtBox"></div>' +
        '<div class="row"><button class="pri" id="copy">Copy my results</button><a href="/assignments/">Back to My Assignments</a></div>' +
        '<p class="msg" id="smsg" style="font-size:16px;font-weight:600"></p><p class="msg" id="cmsg"></p><textarea id="ctext" rows="3" readonly>' + esc(txt) + '</textarea>';
      $("copy").addEventListener("click", function () { navigator.clipboard.writeText(txt).then(function () { $("cmsg").className = "msg ok"; $("cmsg").textContent = "Copied! Paste it where your teacher asked."; }).catch(function () { $("ctext").style.display = "block"; $("ctext").select(); $("cmsg").textContent = "Copy did not work here. Select the text below and copy it."; }); });
      $("submit").disabled = true; $("submit").textContent = "Turned in";
      try { localStorage.removeItem(KEY); } catch (e) {}
      if (PREVIEW) { $("smsg").textContent = "Preview: this score was not saved."; }
      else if (window.sendResult) {
        $("smsg").textContent = window.RESULTS_URL ? "Saving your score…" : "";
        var sfx = { sci: vocab ? " Vocab" : "", ss: vocab ? " SS Vocab" : " Geography", ela: vocab ? " ELA Vocab" : " ELA", math: vocab ? " Math Vocab" : " Math" }[Q.a] || "";
        window.sendResult({ id: ID, area: Q.a || "sci", grade: String(Q.g || "") + sfx, test: Q.t, standards: Q.s || "", name: nm, hour: hr, mc: mcPts, fib: fbPts, bonus: 0, score: score, total: score,
          missed: (miss.length ? "#" + miss.join(", #") : "none") + " (" + right + " of " + TOTAL + " right)" })
          .then(function (st) { var e = $("smsg"); e.textContent = window.resultStatusText(st); e.className = "msg " + (st === "saved" ? "ok" : ""); });
      }
      r.scrollIntoView({ behavior: "smooth" });
      if (!PREVIEW) reteach(score, stdMiss);
    }
    /* Auto reteach (Teacher Home → Auto Reteach): under the cutoff, tell the student practice is coming and let them start now */
    function reteach(score, miss) {
      if (!window.RESULTS_URL || !Object.keys(miss).length) return;
      fetch(window.RESULTS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "docGet", key: "unit:reteach-cfg" }) })
        .then(function (x) { return x.json(); }).then(function (j) {
          var c = j && j.ok && j.doc; if (!c || !c.on || !(c.kinds && c.kinds.qb) || !(score < Number(c.cut || 70))) return;
          var list = Object.keys(miss).sort(function (a, b) { return miss[b] - miss[a]; }).slice(0, Math.max(1, Math.min(3, Number(c.max) || 2)));
          var ready = window.MW_CAT ? Promise.resolve() : new Promise(function (ok, no) { var sc = document.createElement("script"); sc.src = "/shared/catalog.js"; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
          return ready.then(function () {
            var order = { "Worksheet": 1, "Explorer": 2, "Lab": 3, "Review": 4, "Escape room": 5 };
            var links = list.map(function (s) {
              var p = (window.MW_CAT || []).filter(function (x) { return order[x.y] && x.h && String(x.g) === String(Q.g) && (x.a || "sci") === (Q.a || "sci") && String(x.s || "").split(/,\s*/).indexOf(s) >= 0; })
                .sort(function (a, b) { return order[a.y] - order[b.y] || String(a.t).localeCompare(String(b.t), undefined, { numeric: true }); })[0];
              return p ? '<li><b>' + esc(s) + '</b>: <a href="' + esc(p.h) + '">' + esc(p.t) + '</a></li>' : "";
            }).join("");
            var box = $("rtBox"); if (!box) return;
            box.innerHTML = '<div style="border:2px solid var(--gold);background:var(--gold2);border-radius:14px;padding:12px 16px;margin:10px 0">' +
              '<p style="margin:0;font-weight:700">🎯 Let\'s practice ' + esc(list.join(" and ")) + '</p>' +
              '<p style="margin:6px 0 0">Mr. Walker will add practice on ' + (list.length > 1 ? "these standards" : "this standard") + ' to My Assignments.' + (links ? " You can start now:" : "") + '</p>' +
              (links ? '<ul style="margin:6px 0 0;padding-left:20px">' + links + '</ul>' : "") + '</div>';
          });
        }).catch(function () {});
    }
    var ov = $("over");
    $("submit").addEventListener("click", function () {
      if (done) return;
      if (!$("name").value.trim() || !$("hour").value) { $("ovT").textContent = "Add your name and hour"; $("ovMsg").textContent = "Type your name and pick your class hour at the top before you turn it in."; $("yes").style.display = "none"; $("no").textContent = "OK"; ov.style.display = "grid"; return; }
      var left = update(); $("ovT").textContent = "Turn in your quiz?"; $("yes").style.display = ""; $("no").textContent = "Keep working";
      $("ovMsg").textContent = (left ? "You still have " + left + " unanswered question" + (left > 1 ? "s" : "") + ". Blank answers are marked wrong. " : "") + "Once you turn it in, you cannot change your answers.";
      ov.style.display = "grid"; $("yes").focus();
    });
    $("no").addEventListener("click", function () { ov.style.display = "none"; if (!$("name").value.trim()) $("name").focus(); });
    $("yes").addEventListener("click", function () { ov.style.display = "none"; grade(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") ov.style.display = "none"; });
  }
})();

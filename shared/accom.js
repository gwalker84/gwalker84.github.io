/* Individual accommodations (set by Mr. Walker on Teacher Page → Accommodations).
   Loaded by tracker.js on every page. Uses the signed-in student (localStorage mwStudent), keeps a copy in localStorage,
   and applies: read aloud buttons, fewer answer choices, larger text, extra spacing, sentence starters, extra-time note, calculator. */
(function () {
  if (window.MWACC) return;
  var K = "mwAcc";
  function stu() { try { return JSON.parse(localStorage.getItem("mwStudent") || "{}") || {}; } catch (e) { return {}; } }
  function key(s) { return String(s.name || "").trim().toLowerCase().replace(/\s+/g, " ") + "|" + String(s.hour || ""); }
  function cached() { try { var c = JSON.parse(localStorage.getItem(K) || "null"); if (c && c.k === key(stu())) return c; } catch (e) {} return null; }
  var c = cached(), A = { s: c ? c.s || {} : {} };
  A.has = function (k) { return !!A.s[k]; };
  /* keep the right answer plus the first wrong ones (options are already shuffled) */
  A.trimOpts = function (opts, right) {
    var n = A.s.choices; if (!n || !opts || opts.length <= n) return opts;
    var out = [], w = 0; opts.forEach(function (o) { if (o === right) out.push(o); else if (w < n - 1) { out.push(o); w++; } }); return out;
  };
  A.trim = function (mc) { if (A.s.choices) (mc || []).forEach(function (m) { if (m.opts) m.opts = A.trimOpts(m.opts, m.right); else if (m.o) m.o = m.o.slice(0, A.s.choices); }); return mc; };
  function say(t) { try { var u = new SpeechSynthesisUtterance(String(t).replace(/\s+/g, " ").trim()); u.rate = 0.92; u.onend = u.onerror = function () { var f = document.getElementById("accRead"); if (f) f.classList.remove("talk"); }; speechSynthesis.cancel(); speechSynthesis.speak(u); var f = document.getElementById("accRead"); if (f) f.classList.add("talk"); } catch (e) {} }
  /* Read aloud for everyone: the 🔊 button at the bottom of the page. Tap it to put 🔊 next to every question (and tap again to hide them);
     select some text first and it reads that. Students with the read-aloud accommodation always have the 🔊 next to questions. */
  var RK = "mwReadAll", CAN = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
  function readAll() { try { return localStorage.getItem(RK) === "1"; } catch (e) { return false; } }
  var SEL = ".qt span, legend, h2.q, .cq, .prompt, .qtext, #pass p, .read p, .passage p";
  var OPTS = "label span, .opts label, .choices button, button[data-c], button.opt";
  function targets() {
    var list = Array.prototype.slice.call(document.querySelectorAll(SEL));
    document.querySelectorAll(".card").forEach(function (c) { /* a question card: a heading plus answer buttons */
      if (!c.querySelector("button[data-c], button.opt, input[type=radio]")) return;
      var h = c.querySelector("h2, h3"); if (h && list.indexOf(h) < 0) list.push(h);
    });
    return list.filter(function (el) { return !el.closest(".accSt, #accRead, #mwSubLock, nav, header, footer"); });
  }
  function floatBtn() {
    if (!CAN || document.getElementById("accRead") || /science-dash|vocab-wordle|\/play\//.test(location.pathname)) return;
    if (!targets().length) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "accRead";
    function look() { var on = A.has("read") || readAll(); b.className = on ? "on" : ""; b.setAttribute("aria-pressed", on ? "true" : "false"); b.title = on ? "Read aloud is on. Tap 🔊 next to a question, or select text and tap here. Tap here again to turn it off." : "Read aloud: tap to put 🔊 next to every question. Or select text and tap here."; b.setAttribute("aria-label", b.title); }
    b.textContent = "🔊"; look();
    b.onmousedown = function (e) { e.preventDefault(); }; /* keep the text selection */
    b.onclick = function () {
      var sel = ""; try { sel = String(window.getSelection() || "").trim(); } catch (e) {}
      if (sel) { say(sel); return; }
      if (b.classList.contains("talk")) { try { speechSynthesis.cancel(); } catch (e) {} b.classList.remove("talk"); return; }
      if (A.has("read")) { tip("🔊 Tap the speaker next to a question to hear it."); return; }
      var on = !readAll(); try { localStorage.setItem(RK, on ? "1" : "0"); } catch (e) {}
      if (!on) document.querySelectorAll(".accSay").forEach(function (x) { if (x.parentNode && x.parentNode.dataset) delete x.parentNode.dataset.accSay; x.remove(); });
      look(); A.apply(); tip(on ? "🔊 Read aloud is on. Tap the speaker next to a question to hear it." : "Read aloud is off.");
    };
    document.body.appendChild(b);
  }
  function tip(t) { var n = document.getElementById("accTip"); if (!n) { n = document.createElement("div"); n.id = "accTip"; n.setAttribute("role", "status"); document.body.appendChild(n); } n.textContent = t; n.hidden = false; clearTimeout(n._t); n._t = setTimeout(function () { n.hidden = true; }, 3500); }
  var STARTERS = ["I think ___ because ___.", "The text says ___.", "This shows that ___.", "For example, ___.", "One reason is ___."];
  var CSS = "body.acc-big{font-size:118%}body.acc-big input,body.acc-big select,body.acc-big textarea,body.acc-big button{font-size:1.05em}" +
    "body.acc-space p,body.acc-space li,body.acc-space label,body.acc-space .qt,body.acc-space legend{line-height:1.9!important;letter-spacing:.03em;word-spacing:.12em}" +
    ".accSay{all:unset;cursor:pointer;margin-left:6px;font-size:1.05em;padding:0 4px;border-radius:6px}.accSay:hover,.accSay:focus-visible{background:#f2b63255;outline:2px solid #f2b632}" +
    "#accRead{position:fixed;right:12px;bottom:12px;z-index:49;width:54px;height:54px;border-radius:50%;padding:0;font-size:24px;border:2px solid #f2b632;background:#fff8e1;color:#3a2a00;cursor:pointer;box-shadow:0 4px 14px #0003}" +
    "#accRead.on{background:#f2b632}#accRead.talk{animation:accPulse 1s infinite}#accRead:focus-visible{outline:3px solid #0b6e7a;outline-offset:2px}@keyframes accPulse{50%{transform:scale(1.1)}}" +
    "body:has(#accCalc) #accRead{bottom:76px}#accTip{position:fixed;right:12px;bottom:74px;z-index:49;max-width:min(320px,80vw);background:#1d1537;color:#fff;border-radius:12px;padding:8px 12px;font:600 14px system-ui;box-shadow:0 4px 14px #0003}body:has(#accCalc) #accTip{bottom:138px}" +
    "@media print{#accRead,#accTip,.accSay{display:none!important}}" +
    ".accSt{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.accSt button{font-size:13px;min-height:30px;padding:2px 10px;border-radius:99px}" +
    ".accNote{position:fixed;left:12px;bottom:12px;z-index:50;background:#fff8e1;border:2px solid #f2b632;color:#3a2a00;border-radius:12px;padding:6px 12px;font:600 14px system-ui;box-shadow:0 4px 14px #0002}" +
    ".accCalc{position:fixed;right:12px;bottom:12px;z-index:51}.accCalc>button{font-size:22px;border-radius:50%;width:54px;height:54px;padding:0}.accCalc .pad{position:absolute;right:0;bottom:62px;background:#fff;border:2px solid #ccc;border-radius:14px;padding:10px;width:220px;box-shadow:0 6px 20px #0003}" +
    ".accCalc .scr{width:100%;box-sizing:border-box;font:600 20px monospace;text-align:right;padding:6px;margin-bottom:6px}.accCalc .keys{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}.accCalc .keys button{min-height:40px;padding:0;font-size:17px}";
  function addCss() { if (document.getElementById("accCss")) return; var st = document.createElement("style"); st.id = "accCss"; st.textContent = CSS; document.head.appendChild(st); }
  var busy = false;
  A.apply = function () {
    if (busy || !document.body) return; busy = true;
    try {
      addCss();
      document.body.classList.toggle("acc-big", A.has("big"));
      document.body.classList.toggle("acc-space", A.has("space"));
      if (A.has("read") || (CAN && readAll())) targets().forEach(function (el) {
        if (el.dataset.accSay || el.closest(".accSt")) return; el.dataset.accSay = "1";
        var b = document.createElement("button"); b.type = "button"; b.className = "accSay"; b.textContent = "🔊"; b.setAttribute("aria-label", "Read this aloud");
        b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); var box = el.closest("fieldset,.q,.card") || el; var opts = box.querySelectorAll(OPTS); var extra = []; opts.forEach(function (o, i) { if (i < 6) extra.push(o.textContent); }); say(el.textContent.replace(/🔊/g, "") + (extra.length ? ". Choices: " + extra.join(". ") : "")); };
        el.appendChild(b);
      });
      if (A.has("starters")) document.querySelectorAll("textarea").forEach(function (ta) {
        if (ta.dataset.accSt || (ta.parentNode && ta.parentNode.querySelector(".starters"))) return; ta.dataset.accSt = "1";
        var d = document.createElement("div"); d.className = "accSt"; d.setAttribute("aria-label", "Sentence starters");
        STARTERS.forEach(function (t) { var b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = function () { ta.value = (ta.value ? ta.value.replace(/\s*$/, " ") : "") + t; ta.focus(); ta.dispatchEvent(new Event("input", { bubbles: true })); }; d.appendChild(b); });
        ta.parentNode.insertBefore(d, ta);
      });
      if (A.has("short")) document.querySelectorAll("textarea[id^=w]").forEach(function (ta) {
        if (!/^w[1-9]$/.test(ta.id) || ta.dataset.accShort) return; ta.dataset.accShort = "1";
        var q = ta.parentNode && ta.parentNode.querySelector(".qt span"); if (q && q.textContent.indexOf("(optional)") < 0) q.insertAdjacentHTML("beforeend", ' <i class="sub">(optional)</i>');
      });
      if (A.has("time") && !document.getElementById("accNote")) { var n = document.createElement("div"); n.id = "accNote"; n.className = "accNote"; n.textContent = "⏱ Take all the time you need."; document.body.appendChild(n); }
      floatBtn();
      if (A.has("calc") && !document.getElementById("accCalc") && /\/math\/|\/tests\/take|\/tests\/benchmark/.test(location.pathname)) calc();
    } finally { busy = false; }
  };
  function calc() {
    var w = document.createElement("div"); w.className = "accCalc"; w.id = "accCalc";
    w.innerHTML = '<div class="pad" hidden><input class="scr" aria-label="Calculator" readonly value="0"><div class="keys">' + ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "=", "+", "C", "(", ")", "⌫"].map(function (k) { return "<button type=button>" + k + "</button>"; }).join("") + '</div></div><button type="button" aria-label="Calculator">🧮</button>';
    document.body.appendChild(w);
    var pad = w.querySelector(".pad"), scr = w.querySelector(".scr"), ex = "";
    w.lastChild.onclick = function () { pad.hidden = !pad.hidden; };
    w.querySelectorAll(".keys button").forEach(function (b) { b.onclick = function () { var k = b.textContent;
      if (k === "C") ex = ""; else if (k === "⌫") ex = ex.slice(0, -1);
      else if (k === "=") { try { var v = Function('"use strict";return (' + ex.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-") + ")")(); ex = String(Math.round(v * 1e8) / 1e8); } catch (e) { ex = "Error"; } }
      else { if (ex === "Error") ex = ""; ex += k; }
      if (!/^[0-9+\-−×÷*/(). ]*$|^Error$/.test(ex)) ex = ""; scr.value = ex || "0"; }; });
  }
  var t = null;
  function watch() { A.apply(); try { new MutationObserver(function () { clearTimeout(t); t = setTimeout(A.apply, 120); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  A.ready = new Promise(function (done) {
    function go() {
      var s = stu(), url = window.RESULTS_URL;
      if (!s.name || !url) { if (!s.name) A.s = {}; return done(A.s); }
      var fresh = c && Date.now() - (c.t || 0) < 10 * 60 * 1000;
      if (fresh) return done(A.s);
      var finished = false, timer = setTimeout(function () { if (!finished) { finished = true; done(A.s); } }, 2500);
      fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "accGet", name: s.name, hour: s.hour || "" }) })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.ok) { A.s = j.s || {}; try { localStorage.setItem(K, JSON.stringify({ k: key(s), s: A.s, t: Date.now() })); } catch (e) {} A.apply(); }
        }).catch(function () {}).then(function () { clearTimeout(timer); if (!finished) { finished = true; done(A.s); } });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch); else watch();
  addEventListener("mwstudent", function () { c = null; A.s = {}; try { localStorage.removeItem(K); } catch (e) {} A.apply(); });
  window.MWACC = A;
})();

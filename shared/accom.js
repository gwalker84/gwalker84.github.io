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
  function say(t) { try { var u = new SpeechSynthesisUtterance(String(t).replace(/\s+/g, " ").trim()); u.rate = 0.92; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }
  var STARTERS = ["I think ___ because ___.", "The text says ___.", "This shows that ___.", "For example, ___.", "One reason is ___."];
  var CSS = "body.acc-big{font-size:118%}body.acc-big input,body.acc-big select,body.acc-big textarea,body.acc-big button{font-size:1.05em}" +
    "body.acc-space p,body.acc-space li,body.acc-space label,body.acc-space .qt,body.acc-space legend{line-height:1.9!important;letter-spacing:.03em;word-spacing:.12em}" +
    ".accSay{all:unset;cursor:pointer;margin-left:6px;font-size:1.05em;padding:0 4px;border-radius:6px}.accSay:hover,.accSay:focus-visible{background:#f2b63255;outline:2px solid #f2b632}" +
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
      if (A.has("read")) document.querySelectorAll(".qt span, legend, h2.q, .cq, .prompt, .qtext, #pass p, .read p, .passage p").forEach(function (el) {
        if (el.dataset.accSay || el.closest(".accSt")) return; el.dataset.accSay = "1";
        var b = document.createElement("button"); b.type = "button"; b.className = "accSay"; b.textContent = "🔊"; b.setAttribute("aria-label", "Read this aloud");
        b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); var box = el.closest("fieldset,.q,.card") || el; var opts = box.querySelectorAll("label span, .opts label, .choices button"); var extra = []; opts.forEach(function (o, i) { if (i < 6) extra.push(o.textContent); }); say(el.textContent.replace("🔊", "") + (extra.length ? ". Choices: " + extra.join(". ") : "")); };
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

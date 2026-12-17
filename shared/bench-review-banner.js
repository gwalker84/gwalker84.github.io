/* Benchmark Review card on Walker Labs home and My Progress: shows only when Mr. Walker has turned the review on
   for the signed-in student's hour, until test day. Needs /tests/shared/config.js; loads /shared/bench-review.js itself. */
(function () {
  if (window.__mwBRBanner) return; window.__mwBRBanner = 1;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  function me() { try { var s = JSON.parse(localStorage.getItem("mwStudent") || "null"); return s && s.name ? s : null; } catch (e) { return null; } }
  function need(cb) {
    if (window.MW_BR) return cb();
    var s = document.createElement("script"); s.src = "/shared/bench-review.js?v=1"; s.onload = cb; document.head.appendChild(s);
  }
  function css() {
    if (document.getElementById("mw-br-css")) return;
    var st = document.createElement("style"); st.id = "mw-br-css";
    st.textContent = ".mw-br{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:light-dark(#efeaff,#241d47);border:2px solid light-dark(#b9a8f5,#5a4aa0);border-radius:18px;padding:14px 18px;margin:0 0 16px;color:light-dark(#20164a,#ece6ff);font-family:Lexend,system-ui,sans-serif;box-shadow:0 6px 18px rgba(16,24,48,.08)}" +
      ".mw-br .e{font-size:34px;line-height:1}.mw-br .g{flex:1;min-width:200px}.mw-br b{display:block;font:700 19px Fredoka,Lexend,sans-serif}.mw-br span{font-size:15px}" +
      ".mw-br a{display:inline-flex;align-items:center;min-height:44px;padding:8px 18px;border-radius:12px;background:#6b4bd6;color:#fff !important;font-weight:600;text-decoration:none}" +
      ".mw-br a:focus-visible{outline:3px solid #f2b632;outline-offset:3px}@media print{.mw-br{display:none}}";
    document.head.appendChild(st);
  }
  function slot() {
    var side = document.querySelector(".wl-main .dash .side"); if (side) return { el: side, first: true };
    var out = document.querySelector("body > main #out"); if (out) return { el: out.parentNode, before: out };
    return null;
  }
  function show() {
    var old = document.getElementById("mw-br"); if (old) old.remove();
    var s = me(); if (!s || !window.RESULTS_URL || /\/benchmark-review\//.test(location.pathname)) return;
    need(function () {
      MW_BR.cfg().then(function (doc) {
        var h = MW_BR.forHour(doc, s.hour), at = slot(); if (!h || !at || document.getElementById("mw-br")) return;
        css();
        var d = document.createElement("div"); d.id = "mw-br"; d.className = "mw-br"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Benchmark review");
        d.innerHTML = '<div class="e" aria-hidden="true">🎯</div><div class="g"><b>' + esc(h.title || "9 Weeks test") + ' review</b><span>' +
          (h.date ? "Test day: " + esc(MW_BR.when(h.date)) + ". " : "") + 'Practice the standards you need most.</span></div><a href="/labs/benchmark-review/">Start my review</a>';
        if (at.first) at.el.insertBefore(d, at.el.firstChild); else at.el.insertBefore(d, at.before);
      }).catch(function () {});
    });
  }
  addEventListener("mwstudent", show);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show); else show();
})();

/* Daily review card on Walker Labs home and My Progress: points signed-in students to today's Daily Dive,
   which now picks questions they missed before. Hides once today's dive is done on this device. */
(function () {
  if (window.__mwRVBanner) return; window.__mwRVBanner = 1;
  function me() { try { var s = JSON.parse(localStorage.getItem("mwStudent") || "null"); return s && s.name && s.hour ? s : null; } catch (e) { return null; } }
  function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function doneToday(s) { try { var a = JSON.parse(localStorage.getItem("mwDiveLog|" + String(s.name).toLowerCase() + "|" + s.hour) || "[]"), t = ymd(new Date()); return a.some(function (x) { return String(x).slice(0, 10) === t; }); } catch (e) { return false; } }
  function waiting(s) { try { var k = String(s.name).toLowerCase().trim() + "|" + s.hour, q = JSON.parse(localStorage.getItem("mwReviewQ|" + k) || "[]"), b = JSON.parse(localStorage.getItem("mwReviewBox|" + k) || "{}"), t = ymd(new Date());
    return q.filter(function (x) { var y = b[x.h]; return !y || (!y.done && (!y.due || y.due <= t)); }).length; } catch (e) { return 0; } }
  function css() {
    if (document.getElementById("mw-rv-css")) return;
    var st = document.createElement("style"); st.id = "mw-rv-css";
    st.textContent = ".mw-rv{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:light-dark(#e8f1ff,#182640);border:2px solid light-dark(#9dbdf3,#3a5a9a);border-radius:18px;padding:14px 18px;margin:0 0 16px;color:light-dark(#122a55,#e3ecff);font-family:Lexend,system-ui,sans-serif;box-shadow:0 6px 18px rgba(16,24,48,.08)}" +
      ".mw-rv .e{font-size:34px;line-height:1}.mw-rv .g{flex:1;min-width:200px}.mw-rv b{display:block;font:700 19px Fredoka,Lexend,sans-serif}.mw-rv span{font-size:15px}" +
      ".mw-rv a{display:inline-flex;align-items:center;min-height:44px;padding:8px 18px;border-radius:12px;background:#2f6fde;color:#fff !important;font-weight:600;text-decoration:none}" +
      ".mw-rv a:focus-visible{outline:3px solid #f2b632;outline-offset:3px}@media print{.mw-rv{display:none}}";
    document.head.appendChild(st);
  }
  function slot() {
    var side = document.querySelector(".wl-main .dash .side"); if (side) return { el: side, first: true };
    var out = document.querySelector("body > main #out"); if (out) return { el: out.parentNode, before: out };
    return null;
  }
  function show() {
    var old = document.getElementById("mw-rv"); if (old) old.remove();
    var s = me(), at = slot(); if (!s || !at || doneToday(s) || (/\/labs\/progress\//.test(location.pathname) && /[?&]tab=aq/.test(location.search))) return;
    var w = waiting(s); css();
    var d = document.createElement("div"); d.id = "mw-rv"; d.className = "mw-rv"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Daily review");
    d.innerHTML = '<div class="e" aria-hidden="true">🔁</div><div class="g"><b>Daily review</b><span>' + (w ? w + " question" + (w === 1 ? "" : "s") + " you missed " + (w === 1 ? "is" : "are") + " ready to try again. " : "") +
      "Today's Daily Dive picks 5 quick questions from what you missed before.</span></div><a href=\"/labs/progress/?tab=aq&amp;dive\">🤿 Start my dive</a>";
    var br = document.getElementById("mw-br");
    if (br && br.parentNode === at.el) at.el.insertBefore(d, br.nextSibling); else if (at.first) at.el.insertBefore(d, at.el.firstChild); else at.el.insertBefore(d, at.before);
  }
  addEventListener("mwstudent", show);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show); else show();
})();

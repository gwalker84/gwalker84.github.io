/* Standards search on the Science, Social Studies, ELA, Math and Careers teacher pages (load after app.js and /shared/std-search.js).
   Adds a "Standards" button beside the teacher tools, and two actions on each standard:
   Assign this (opens Assignments filtered to that standard) and Add to a week (adds it to a week of the pacing guide that's open). */
(function () {
  var D = document, $ = function (id) { return D.getElementById(id); };
  var subj = TP.focus === "cr" ? "cr" : TP.area;
  var mine = function (r) { return TP.area === "sci" ? r.subj === "sci" || r.subj === "cr" : r.subj === TP.area; };
  var signedIn = function () { return $("app") && !$("app").hidden; };
  var NAME = { sci: "Science", ss: "Social Studies", ela: "ELA", math: "Math", cr: "Careers" };
  var PAGE = { sci: "/tests/teacher/", ss: "/geography/teacher/", ela: "/ela/teacher/", math: "/math/teacher/", cr: "/careers/teacher/" };
  function guideWeeks() { var G = typeof PG !== "undefined" && PG.cur; if (!G || !$("pac") || $("pac").hidden) return null; return G; }
  window.MW_STDSEARCH = {
    subject: subj,
    actions: [
      { label: "Assign this", show: function (r) { return signedIn() && mine(r); },
        run: function (r) { AF.q = r.c; AF.y = ""; if (TP.focus === "cr") AF.g = "cr"; else AF.g = ""; view("asg");
          setTimeout(function () { var q = $("cQ"); if (q) { q.scrollIntoView({ block: "center" }); q.focus(); } }, 400); } },
      { label: "Add to a week of this guide", show: function (r) { return signedIn() && mine(r) && !!guideWeeks(); },
        run: function (r) {
          var G = guideWeeks(); if (!G) return "Open a pacing guide first.";
          var card = D.querySelector('.ss-card .ss-wk[data-c="' + r.c + '"]');
          if (card) return false;
          var hasOpt = D.querySelector('.pw .pAddS option[value="' + r.c + '"]');
          if (!hasOpt) return "This guide's grade doesn't list " + r.c + ", or you crossed it out. Pick a guide for its grade.";
          var opts = G.weeks.map(function (w, k) { return w.off || w.taught ? "" : '<option value="' + k + '">Week ' + w.wk + (w.label ? " · " + w.label : "") + "</option>"; }).join("");
          var box = D.createElement("div"); box.className = "ss-wk"; box.dataset.c = r.c; box.style.cssText = "display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px";
          box.innerHTML = '<label style="font-size:14px">Add ' + r.c + ' to <select style="font:inherit;padding:4px 6px;border-radius:8px">' + opts + '</select></label><button class="ss-btn ss-pri" type="button">Add</button>';
          var art = [].find.call(D.querySelectorAll(".ss-card"), function (a) { return a.querySelector(".ss-code").textContent === r.c; });
          if (!art) return "Couldn't find that card.";
          art.appendChild(box);
          box.querySelector("button").onclick = function () {
            var k = box.querySelector("select").value, wk = D.querySelector('.pw[data-i="' + k + '"]'), sel = wk && wk.querySelector(".pAddS");
            if (!sel || !sel.querySelector('option[value="' + r.c + '"]')) { box.innerHTML = '<span class="ss-mut">That week can\'t take ' + r.c + '. Pick another week.</span>'; return; }
            sel.value = r.c; sel.dispatchEvent(new Event("change", { bubbles: true }));
            MWStdSearch.close();
            setTimeout(function () { var w2 = D.querySelector('.pw[data-i="' + k + '"]'); if (w2) w2.scrollIntoView({ block: "center" }); }, 100);
          };
          return false;
        } },
      { label: "Open its teacher page", show: function (r) { return !mine(r); },
        run: function (r) { location.href = PAGE[r.subj] + "?std=" + encodeURIComponent(r.c); return "Opening the " + NAME[r.subj] + " teacher page…"; } }
    ]
  };
  function addBtn() {
    var nav = D.querySelector(".tt-more"); if (!nav || nav.querySelector("[data-std-search]")) return;
    var b = D.createElement("button"); b.type = "button"; b.className = "btnlike"; b.setAttribute("data-std-search", ""); b.textContent = "🔎 Standards";
    b.title = "Search standards by code or topic"; b.style.cssText = "background:#5b3a8c;border-color:#5b3a8c;color:#fff;cursor:pointer;font:inherit";
    nav.insertBefore(b, nav.children[1] || null);
    if (window.MWStdSearch) MWStdSearch.wire();
  }
  addBtn();
  var q = new URLSearchParams(location.search).get("std");
  if (q && window.MWStdSearch) { var t = setInterval(function () { if (signedIn()) { clearInterval(t); MWStdSearch.open(q); } }, 500); setTimeout(function () { clearInterval(t); }, 120000); }
})();

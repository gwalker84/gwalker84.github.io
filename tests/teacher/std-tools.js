/* Standards search on the single-tool teacher pages (Exit Tickets, Edit, QOTD editor, Mastery).
   Load after /shared/std-search.js. Adds a "Look up" button beside the page's standard box and
   an action that puts the standard the teacher picks into that page. */
(function () {
  var D = document, $ = function (id) { return D.getElementById(id); };
  var C = window.MW_STDSEARCH = window.MW_STDSEARCH || {};
  function fire(el, ev) { el.dispatchEvent(new Event(ev, { bubbles: true })); }
  function has(sel, v) { return [].some.call(sel.options, function (o) { return o.value === String(v); }); }
  function btn(afterEl, inputId, text) {
    if (!afterEl) return;
    var b = D.createElement("button");
    b.type = "button"; b.setAttribute("data-std-search", ""); if (inputId) b.setAttribute("data-std-input", inputId);
    b.textContent = text || "🔎 Look up a standard";
    b.title = "Search standards by code or topic";
    b.style.cssText = "font:inherit;font-size:13px;margin:6px 0 0;padding:4px 10px;border:1px solid #b9b0d9;border-radius:999px;background:#f6f4fb;color:#3d2a7a;cursor:pointer;display:inline-block;width:auto";
    afterEl.insertAdjacentElement("afterend", b);
  }
  var p = location.pathname;

  if (/exit-ticket/.test(p) && $("st")) {
    C.subject = C.subject || "sci";
    btn($("st"), "st");
    C.actions = [{
      label: "Use on this ticket",
      show: function (r) { return has($("ar"), r.subj) && has($("gr"), r.g); },
      run: function (r) {
        var ar = $("ar"), gr = $("gr"), st = $("st");
        if (ar.value !== r.subj) { ar.value = r.subj; fire(ar, "change"); }
        if (gr.value !== String(r.g)) { gr.value = String(r.g); fire(gr, "change"); }
        st.value = r.c; fire(st, "input"); fire(st, "change");
        setTimeout(function () { st.scrollIntoView({ block: "center", behavior: "smooth" }); st.focus(); }, 50);
      }
    }];
  } else if (/\/edit\//.test(p) && $("fQ")) {
    btn($("fQ"), "fQ");
    C.actions = [{
      label: "Show what uses it",
      show: function (r) { return !$("fQ").disabled; },
      run: function (r) {
        var s = $("fS"), g = $("fG"), q = $("fQ");
        if (!s.disabled && has(s, r.subj) && s.value !== r.subj) { s.value = r.subj; fire(s, "change"); }
        if (!g.disabled && g.value) { g.value = ""; fire(g, "change"); }
        q.value = r.c; fire(q, "input");
        setTimeout(function () { q.scrollIntoView({ block: "start", behavior: "smooth" }); }, 50);
      }
    }];
  } else if (/qotd-editor/.test(p) && $("sF")) {
    C.subject = C.subject || "sci";
    btn($("fS"), "fS", "🔎 Look up");
    btn($("qF"), "qF");
    C.actions = [{
      label: "Put in this question",
      show: function (r) { return r.subj === "sci" && $("ed") && !$("ed").hidden; },
      run: function (r) { var f = $("fS"); f.value = r.c; fire(f, "input"); f.focus(); }
    }, {
      label: "Show its questions",
      show: function (r) { return r.subj === "sci" && !($("ed") && !$("ed").hidden); },
      run: function (r) {
        var cF = $("cF"), sF = $("sF");
        if (cF.value) { cF.value = ""; fire(cF, "change"); }
        if (!has(sF, r.c)) return "No Question of the Day uses " + r.c + " yet. Open one and type it in its Standard box to add it.";
        sF.value = r.c; fire(sF, "change");
        setTimeout(function () { sF.scrollIntoView({ block: "start", behavior: "smooth" }); }, 50);
      }
    }];
  }
  /* Mastery and anything else: the floating Standards button, look-up only. */
})();

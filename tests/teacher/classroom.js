/* Post Walker Labs work to Google Classroom.
   WLGC.open([{ title, link, note, due }]) shows one row per item with Google's own "Share to Classroom" button
   (https://developers.google.com/workspace/classroom/guides/sharebutton). No API key, server file or Classroom
   setup: the teacher picks the class and due date in Google's window. If Google's button can't load (a school
   filter, no internet to apis.google.com), each row falls back to a plain link to classroom.google.com/share. */
(function () {
  if (window.WLGC) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  var GAPI = null;

  function abs(link) { try { return new URL(link || "/", location.origin).href; } catch (e) { return location.origin + "/"; } }
  function dueLabel(d) { if (!d) return ""; var p = String(d).split("-").map(Number); if (p.length < 3) return ""; return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); }
  function body(it) {
    var lines = [];
    if (it.note) lines.push(it.note);
    lines.push("Open the link and turn it in on Walker Labs. Sign in with your Walker Labs name so it counts.");
    if (it.due) lines.push("Due " + dueLabel(it.due) + ".");
    return lines.join("\n\n");
  }
  function shareUrl(it) { return "https://classroom.google.com/share?url=" + encodeURIComponent(abs(it.link)); }

  /* Load Google's button script once. Resolves with gapi.sharetoclassroom, or null if it can't load. */
  function loadGapi() {
    if (GAPI) return GAPI;
    GAPI = new Promise(function (res) {
      var done = false, finish = function (v) { if (!done) { done = true; res(v); } };
      var ready = function () { return window.gapi && gapi.sharetoclassroom && typeof gapi.sharetoclassroom.render === "function" ? gapi.sharetoclassroom : null; };
      if (ready()) return finish(ready());
      window.___gcfg = Object.assign(window.___gcfg || {}, { parsetags: "explicit" });
      var s = document.createElement("script"); s.src = "https://apis.google.com/js/platform.js";
      s.onerror = function () { finish(null); };
      s.onload = function () { var n = 0, t = setInterval(function () { var g = ready(); if (g || ++n > 40) { clearInterval(t); finish(g); } }, 150); };
      document.head.appendChild(s);
      setTimeout(function () { finish(ready()); }, 9000);
    });
    GAPI.then(function (g) { if (!g) GAPI = null; });  /* try again next time if it failed */
    return GAPI;
  }

  function css() {
    if (document.getElementById("wlgc-css")) return;
    var st = document.createElement("style"); st.id = "wlgc-css";
    st.textContent =
      "#wlgc{border:0;padding:0;width:min(600px,94vw);max-height:min(86vh,720px);background:var(--wl-card,#fff);color:var(--wl-ink,#13213a);box-shadow:0 24px 70px rgba(8,14,30,.45);font-family:var(--wl-font,system-ui)}" +
      "#wlgc .in{padding:20px 22px 18px;display:grid;gap:12px}" +
      "#wlgc h2{margin:0;font:700 22px/1.2 var(--wl-head,system-ui);display:flex;align-items:center;gap:10px}" +
      "#wlgc .gc-ic{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:light-dark(#e6f4ea,#173a26);color:light-dark(#137333,#7fd49b)}" +
      "#wlgc p.lead{margin:0;color:var(--wl-mut,#55627a);font-size:15px;line-height:1.5}" +
      "#wlgc ul{list-style:none;margin:0;padding:0;display:grid;gap:8px;max-height:min(46vh,380px);overflow:auto}" +
      "#wlgc li{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--wl-line,#dde3ee);border-radius:14px}" +
      "#wlgc li .t{flex:1;min-width:0}#wlgc li b{display:block;font-weight:600;overflow-wrap:anywhere}" +
      "#wlgc li small{display:block;color:var(--wl-mut,#55627a);font-size:13px;margin-top:2px}" +
      "#wlgc .act{flex:none;display:flex;align-items:center;gap:8px}" +
      "#wlgc .gbtn{min-width:32px;min-height:32px;display:flex;align-items:center}" +
      "#wlgc .gbtn .wait{font-size:13px;color:var(--wl-mut,#55627a)}" +
      "#wlgc a.open,#wlgc button.cp{display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:4px 12px;border-radius:999px;border:2px solid var(--wl-line,#dde3ee);background:transparent;color:var(--wl-ink,#13213a);font:600 14px var(--wl-font,system-ui);text-decoration:none;cursor:pointer;white-space:nowrap}" +
      "#wlgc a.open{border-color:light-dark(#1e8e3e,#5bb974);color:light-dark(#137333,#8fdba8)}" +
      "#wlgc a.open:hover,#wlgc button.cp:hover{background:light-dark(#f1f5fb,#1d2b4b)}" +
      "#wlgc .ft{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}" +
      "#wlgc .ft small{color:var(--wl-mut,#55627a);font-size:13px;flex:1;min-width:200px}" +
      "@media (max-width:520px){#wlgc li{flex-wrap:wrap}#wlgc .act{width:100%;justify-content:flex-end}}";
    document.head.appendChild(st);
  }

  function icon() {
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>';
  }

  function fallback(el, it) {
    el.innerHTML = '<a class="open" href="' + esc(shareUrl(it)) + '" target="_blank" rel="noopener">Open in Classroom ↗</a>';
  }

  function open(items) {
    items = (items || []).filter(function (x) { return x && x.link; });
    if (!items.length) return;
    css();
    var D = document.getElementById("wlgc");
    if (!D) { D = document.createElement("dialog"); D.id = "wlgc"; D.setAttribute("aria-labelledby", "wlgc-h"); document.body.appendChild(D); }
    D.innerHTML = '<div class="in">' +
      '<h2 id="wlgc-h"><span class="gc-ic">' + icon() + '</span>Post to Google Classroom</h2>' +
      '<p class="lead">Use the green button to pick your class in Google Classroom and set the due date there. Students open the link from Classroom and turn it in on Walker Labs, so it still checks off here.</p>' +
      '<ul>' + items.map(function (it, i) {
        return '<li><div class="t"><b>' + esc(it.title) + '</b><small>' + (it.due ? "Due " + esc(dueLabel(it.due)) + " on Walker Labs" : "No due date on Walker Labs") + '</small></div>' +
          '<div class="act"><div class="gbtn" id="wlgc-b' + i + '"><span class="wait">Loading…</span></div>' +
          '<button type="button" class="cp" data-i="' + i + '" aria-label="Copy the link for ' + esc(it.title) + '">Copy link</button></div></li>';
      }).join("") + '</ul>' +
      '<div class="ft"><small id="wlgc-m" aria-live="polite">Google asks you to sign in with your school account the first time.</small><button type="button" class="pri" id="wlgc-x">Done</button></div></div>';
    D.querySelector("#wlgc-x").onclick = function () { D.close(); };
    D.onclick = function (e) { if (e.target === D) D.close(); };
    [].forEach.call(D.querySelectorAll("button.cp"), function (b) {
      b.onclick = function () {
        var u = abs(items[+b.dataset.i].link), m = D.querySelector("#wlgc-m");
        var ok = function () { b.textContent = "✓ Copied"; m.textContent = "Link copied. In Classroom, choose Add, then Link, and paste it."; setTimeout(function () { b.textContent = "Copy link"; }, 1800); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function () { prompt("Copy this link:", u); });
        else prompt("Copy this link:", u);
      };
    });
    if (!D.open) D.showModal();
    loadGapi().then(function (g) {
      items.forEach(function (it, i) {
        var el = document.getElementById("wlgc-b" + i); if (!el) return;
        if (!g) return fallback(el, it);
        el.innerHTML = "";
        try {
          g.render(el, { url: abs(it.link), title: it.title || "", body: body(it), itemtype: "assignment", size: "32", theme: "classic" });
          setTimeout(function () { if (el.isConnected && !el.querySelector("iframe,div,a,img")) fallback(el, it); }, 6000);
        } catch (e) { fallback(el, it); }
      });
    });
  }

  window.WLGC = { open: open, shareUrl: shareUrl, body: body };
})();

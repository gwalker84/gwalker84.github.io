/* Comment bank: one-tap feedback while grading (Turned-In Work).
   CB.attach(input) puts a row of comment chips under a feedback box. Tapping a chip adds that comment to the box
   (or takes it out if it's already there) and fires "change", so the page saves it the way it always does.
   CB.edit() opens the editor: add, change, reorder, delete, reset. The bank is kept in this browser (localStorage "mwCommentBank")
   and on the results server as doc "unit:cbank-<teacher>" (docSave, no server update), so it follows you to other computers.
   Needs tt.js (signed in). */
(function () {
  var LS = "mwCommentBank", MAXN = 30, MAXL = 120;
  var START = ["Add evidence", "Check units", "Explain your thinking", "Use your vocab words", "Answer in a complete sentence", "Reread the question",
    "Show your work", "Use details from the reading", "Great reasoning!", "Nice improvement!", "Great job!"];
  var B = null, SYNC = null;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  function slug() { var m = window.TT && TT.me && TT.me(); return String(m && m.name || "teacher").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "teacher"; }
  function key() { return "unit:cbank-" + slug(); }
  function cleanList(l) { var out = []; (Array.isArray(l) ? l : []).forEach(function (x) { x = String(x || "").replace(/\s+/g, " ").trim().slice(0, MAXL); if (x && out.indexOf(x) < 0 && out.length < MAXN) out.push(x); }); return out; }
  function local() { try { var o = JSON.parse(localStorage.getItem(LS) || "null"); if (o && Array.isArray(o.list)) return { list: cleanList(o.list), at: Number(o.at) || 0, who: o.who || "" }; } catch (e) {} return null; }
  function keep(b) { try { localStorage.setItem(LS, JSON.stringify({ list: b.list, at: b.at, who: slug() })); } catch (e) {} }
  function bank() { if (!B) { var l = local(); B = l && (!l.who || l.who === slug()) ? l : { list: START.slice(), at: 0 }; } return B; }
  /* get the saved bank from the server once; the newer copy wins */
  function sync() {
    if (SYNC) return SYNC;
    SYNC = TT.api({ action: "docGet", key: key() }).then(function (j) {
      var d = j && j.ok && j.doc; if (!d || !Array.isArray(d.list)) return;
      var b = bank(); if ((Number(d.at) || 0) > b.at) { B = { list: cleanList(d.list), at: Number(d.at) || 0 }; keep(B); redraw(); }
    }).catch(function () {});
    return SYNC;
  }
  function store(list) {
    B = { list: cleanList(list), at: Date.now() }; keep(B); redraw();
    return TT.api({ action: "docSave", key: key(), title: "Comment bank", doc: { v: 1, list: B.list, at: B.at } }).then(function (j) { return !!(j && j.ok); }).catch(function () { return false; });
  }

  /* is this comment already in the box? (whole words, any case) */
  function has(v, c) { var a = " " + String(v).toLowerCase().replace(/\s+/g, " ") + " ", b = String(c).toLowerCase(); return a.indexOf(" " + b + " ") >= 0 || a.indexOf(" " + b.replace(/[.!?]$/, "") + ". ") >= 0; }
  function withEnd(c) { return /[.!?]$/.test(c) ? c : c + "."; }
  function add(v, c) { v = String(v).trim(); if (!v) return withEnd(c); return (/[.!?]$/.test(v) ? v : v + ".") + " " + withEnd(c); }
  function take(v, c) {
    var base = c.replace(/[.!?]$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return String(v).replace(new RegExp("(^|\\s)" + base + "[.!?]?(?=\\s|$)", "i"), " ").replace(/\s+/g, " ").trim();
  }

  var ROWS = [];
  function chipsHtml(inp) {
    var v = inp.value;
    return bank().list.map(function (c, i) { return '<button type="button" class="cb-chip" data-i="' + i + '" aria-pressed="' + has(v, c) + '">' + esc(c) + '</button>'; }).join("") +
      '<button type="button" class="cb-ed" title="Add or change your comments">✏️ Edit comments</button>';
  }
  function draw(row) { row.el.innerHTML = chipsHtml(row.inp); }
  function redraw() { ROWS = ROWS.filter(function (r) { return r.el.isConnected; }); ROWS.forEach(draw); }
  function attach(inp, o) {
    if (!inp || inp.dataset.cb) return; inp.dataset.cb = "1"; o = o || {};
    var el = document.createElement("div"); el.className = "cb-row"; el.setAttribute("role", "group"); el.setAttribute("aria-label", "Comment bank: tap to add a comment");
    inp.insertAdjacentElement(o.where || "afterend", el);
    var row = { el: el, inp: inp }; ROWS.push(row); draw(row);
    el.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("cb-ed")) { edit(); return; }
      var c = bank().list[Number(b.dataset.i)]; if (!c) return;
      var v = has(inp.value, c) ? take(inp.value, c) : add(inp.value, c), max = Number(inp.maxLength) > 0 ? Number(inp.maxLength) : 500;
      if (v.length > max) { if (o.tooLong) o.tooLong(max); return; }
      inp.value = v; draw(row);
      inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
    });
    inp.addEventListener("input", function () { el.querySelectorAll(".cb-chip").forEach(function (b) { b.setAttribute("aria-pressed", String(has(inp.value, bank().list[Number(b.dataset.i)] || ""))); }); });
    sync();
  }

  /* the editor */
  function dlg() {
    var d = document.getElementById("cb-dlg"); if (d) return d;
    d = document.createElement("dialog"); d.id = "cb-dlg"; d.setAttribute("aria-labelledby", "cb-h");
    d.style.cssText = "border:0;border-radius:18px;padding:0;max-width:min(560px,94vw);width:100%;background:var(--card,#fff);color:var(--ink,#122326);box-shadow:0 20px 60px #0006";
    document.body.appendChild(d); return d;
  }
  function edit() {
    var D = dlg(), L = bank().list.slice();
    function render(msg) {
      D.innerHTML = '<form method="dialog" style="padding:20px;display:grid;gap:12px"><h2 id="cb-h" style="margin:0">💬 Comment bank</h2>' +
        '<p style="margin:0;opacity:.8">Tap a comment while grading to add it to the feedback. Students see it with their work. Up to ' + MAXN + ' comments.</p>' +
        '<ol id="cb-l" style="margin:0;padding:0;list-style:none;display:grid;gap:6px;max-height:min(46vh,420px);overflow:auto">' + L.map(function (c, i) {
          return '<li style="display:grid;grid-template-columns:minmax(0,1fr) auto auto auto;gap:6px;align-items:center"><input data-i="' + i + '" value="' + esc(c) + '" maxlength="' + MAXL + '" aria-label="Comment ' + (i + 1) + '" style="min-height:42px;font-size:15px;padding:6px 10px;width:100%;box-sizing:border-box">' +
            '<button type="button" data-up="' + i + '" aria-label="Move up"' + (i ? "" : " disabled") + ' style="min-height:42px;min-width:42px;padding:0">↑</button>' +
            '<button type="button" data-dn="' + i + '" aria-label="Move down"' + (i < L.length - 1 ? "" : " disabled") + ' style="min-height:42px;min-width:42px;padding:0">↓</button>' +
            '<button type="button" data-rm="' + i + '" aria-label="Delete ' + esc(c) + '" style="min-height:42px;min-width:42px;padding:0">✕</button></li>';
        }).join("") + '</ol>' +
        '<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px"><input id="cb-new" maxlength="' + MAXL + '" placeholder="New comment, like “Cite the text”" aria-label="New comment" style="min-height:44px;font-size:15px;padding:6px 10px;width:100%;box-sizing:border-box"><button type="button" id="cb-add">Add</button></div>' +
        '<p id="cb-m" aria-live="polite" style="margin:0;font-weight:600;min-height:1.3em">' + esc(msg || "") + '</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="pri" type="button" id="cb-sv">Save</button><button type="button" id="cb-rs">Use the starter comments</button><button value="x">Cancel</button></div></form>';
      var read = function () { D.querySelectorAll("#cb-l input").forEach(function (x) { L[Number(x.dataset.i)] = x.value; }); };
      D.querySelectorAll("[data-up]").forEach(function (b) { b.onclick = function () { read(); var i = Number(b.dataset.up); L.splice(i - 1, 0, L.splice(i, 1)[0]); render(); D.querySelector('[data-up="' + (i - 1) + '"]') ? D.querySelector('[data-up="' + (i - 1) + '"]').focus() : 0; }; });
      D.querySelectorAll("[data-dn]").forEach(function (b) { b.onclick = function () { read(); var i = Number(b.dataset.dn); L.splice(i + 1, 0, L.splice(i, 1)[0]); render(); var n = D.querySelector('[data-dn="' + (i + 1) + '"]'); if (n && !n.disabled) n.focus(); }; });
      D.querySelectorAll("[data-rm]").forEach(function (b) { b.onclick = function () { read(); L.splice(Number(b.dataset.rm), 1); render("Deleted. Click Save to keep this change."); }; });
      var addIt = function () { read(); var v = D.querySelector("#cb-new").value.replace(/\s+/g, " ").trim(); if (!v) { D.querySelector("#cb-new").focus(); return; }
        if (L.length >= MAXN) { D.querySelector("#cb-m").textContent = "The bank holds " + MAXN + " comments. Delete one first."; return; }
        if (L.some(function (x) { return x.trim().toLowerCase() === v.toLowerCase(); })) { D.querySelector("#cb-m").textContent = "That comment is already in the bank."; return; }
        L.push(v); render("Added. Click Save to keep it."); D.querySelector("#cb-new").focus(); };
      D.querySelector("#cb-add").onclick = addIt;
      D.querySelector("#cb-new").onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); addIt(); } };
      D.querySelector("#cb-rs").onclick = function () { if (!confirm("Replace your comments with the starter comments?")) return; L = START.slice(); render("Starter comments are back. Click Save to keep them."); };
      D.querySelector("#cb-sv").onclick = function () {
        read(); var l = cleanList(L); if (!l.length) { D.querySelector("#cb-m").textContent = "Keep at least one comment."; return; }
        D.querySelector("#cb-m").textContent = "Saving…"; this.disabled = true; var btn = this;
        store(l).then(function (ok) { btn.disabled = false; D.querySelector("#cb-m").textContent = ok ? "✓ Saved." : "✓ Saved on this computer. It couldn't be saved to your Google Sheet right now, so other computers won't have it yet."; if (ok) setTimeout(function () { D.close(); }, 700); });
      };
    }
    render(); D.showModal(); sync();
  }
  if (!document.getElementById("cb-css")) {
    var st = document.createElement("style"); st.id = "cb-css";
    st.textContent = ".cb-row{display:flex;flex-wrap:wrap;gap:6px;width:100%}" +
      ".cb-row button{min-height:36px;padding:3px 12px;border-radius:999px;font-size:14px;font-weight:600;border:1px solid var(--line,#ccd);background:var(--soft,#eef);color:var(--ink,#122);cursor:pointer;white-space:nowrap;flex:0 0 auto;width:auto;margin:0}" +
      ".cb-row .cb-chip[aria-pressed=true]{background:var(--acc,#0f6b7a);border-color:var(--acc,#0f6b7a);color:light-dark(#fff,#08191c)}" +
      ".cb-row .cb-chip[aria-pressed=true]::before{content:\"✓ \"}" +
      ".cb-row .cb-ed{background:transparent;border-style:dashed}" +
      "@media(max-width:600px){.cb-row{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}}";
    document.head.appendChild(st);
  }
  window.CB = { attach: attach, edit: edit, list: function () { return bank().list.slice(); } };
})();

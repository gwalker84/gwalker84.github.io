/* Walker Labs mistake explainers + the review list.
   MWExplain.card({q, answer, why, std, area, added}) -> HTML for a "Why?" box: a picture of the idea, the right answer and the reason.
   MWExplain.miss({t, ch:[correct, wrong...], why, std, from}) -> saves a missed question on this device for the student's Daily Dive (true when saved).
   Needs /shared/explain-pics.js loaded first (MW_PICS). Works without it: the box then shows the words only. */
(function () {
  if (window.MWExplain) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  function hash(t) { t = String(t || "").toLowerCase().replace(/\s+/g, " ").trim(); var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function ymd(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function who() { try { var s = JSON.parse(localStorage.getItem("mwStudent") || "null"); return s && s.name && s.hour ? s : null; } catch (e) { return null; } }
  function qKey(s) { s = s || who(); return s ? "mwReviewQ|" + String(s.name).toLowerCase().trim() + "|" + s.hour : ""; }
  function bKey(s) { s = s || who(); return s ? "mwReviewBox|" + String(s.name).toLowerCase().trim() + "|" + s.hour : ""; }
  function read(k, d) { try { return k ? JSON.parse(localStorage.getItem(k) || "null") || d : d; } catch (e) { return d; } }
  function write(k, v) { try { if (k) localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- review list (this device, per student) ---------- */
  function list(s) { return read(qKey(s), []); }
  function boxes(s) { return read(bKey(s), {}); }
  /* questions that only make sense next to a picture, passage or table can't be asked again alone */
  var CTX = /\b(the|this|these) (diagram|picture|graph|table|chart|map below|map above|passage|image|photo|story|poem|data table|model shown)\b|\b(shown (above|below)|above\?|below\?|in the (box|figure))\b/i;
  function miss(o, s) {
    s = s || who(); if (!s || !o || !o.t || !o.ch || o.ch.length < 2 || CTX.test(o.t)) return false;
    var ch = o.ch.map(String).filter(function (x, i, a) { return x && a.indexOf(x) === i; }).slice(0, 4); if (ch.length < 2) return false;
    var h = hash(o.t), q = list(s).filter(function (x) { return x.h !== h; }), bx = boxes(s);
    q.push({ h: h, t: String(o.t).slice(0, 400), ch: ch.map(function (x) { return x.slice(0, 200); }), why: String(o.why || "").slice(0, 500), std: String(o.std || ""), from: String(o.from || document.title || "Walker Labs").slice(0, 80), at: ymd() });
    write(qKey(s), q.slice(-200));
    bx[h] = { b: 0, due: ymd(new Date(Date.now() + 864e5)) }; write(bKey(s), bx); /* comes back from tomorrow */
    return true;
  }
  /* after a review question: right moves it up a box (back in 3, then 7 days, then done); wrong starts it over tomorrow */
  var GAP = [1, 3, 7];
  function mark(h, ok, s) {
    s = s || who(); if (!s || !h) return; var bx = boxes(s), x = bx[h] || { b: 0 };
    if (ok) { x.b = (x.b | 0) + 1; if (x.b >= 3) { x.done = ymd(); delete x.due; } else x.due = ymd(new Date(Date.now() + GAP[x.b] * 864e5)); }
    else { x.b = 0; delete x.done; x.due = ymd(new Date(Date.now() + 864e5)); }
    bx[h] = x; write(bKey(s), bx);
    if (ok && x.done) write(qKey(s), list(s).filter(function (q) { return q.h !== h; }));
  }
  function due(h, s, bx) { bx = bx || boxes(s); var x = bx[h]; return !x || (!x.done && (!x.due || x.due <= ymd())); }
  function count(s) { var bx = boxes(s); return list(s).filter(function (q) { return due(q.h, s, bx); }).length; }

  /* ---------- the Why? box ---------- */
  var CSS = ".mw-ex{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;margin:12px 0 0;padding:12px;border-radius:14px;border:2px solid var(--wl-amber,#e8a317);" +
    "background:light-dark(#fffaf0,#2a2416);color:light-dark(#2a2210,#f3ead6);font-weight:400;text-align:left;font-size:16px;line-height:1.45}" +
    ".mw-ex .mw-exp{flex:0 1 240px;min-width:180px;margin:0}.mw-ex .mw-exp svg{display:block;width:100%;height:auto;border-radius:12px;box-shadow:0 1px 3px #0002}" +
    ".mw-ex .mw-exp figcaption{font-size:13px;opacity:.85;margin-top:4px;text-align:center}" +
    ".mw-ex .mw-ext{flex:1 1 220px;min-width:0}.mw-ex .mw-exh{font-weight:700;font-size:17px;margin:0 0 4px}.mw-ex .mw-exa{margin:0 0 6px}.mw-ex .mw-exw{margin:0}" +
    ".mw-ex .mw-exn{margin:8px 0 0;font-size:14px;opacity:.9}" +
    ".mw-ex b{display:inline;margin:0;font-weight:700}" +
    "@media (max-width:520px){.mw-ex .mw-exp{flex:1 1 100%;max-width:340px;margin:0 auto}}";
  function css() { if (document.getElementById("mw-ex-css")) return; var st = document.createElement("style"); st.id = "mw-ex-css"; st.textContent = CSS; (document.head || document.documentElement).appendChild(st); }
  function card(o) {
    o = o || {}; css();
    var P = window.MW_PICS, pic = P ? P.pick({ q: o.q, answer: o.answer, why: o.why, std: o.std, area: o.area }) : null;
    return '<div class="mw-ex" role="note">' + (pic ? '<figure class="mw-exp">' + P.svg(pic) + "<figcaption>" + esc(pic.t) + "</figcaption></figure>" : "") +
      '<div class="mw-ext"><p class="mw-exh">💡 Why?</p>' + (o.answer != null && o.answer !== "" ? '<p class="mw-exa">The answer is <b>' + esc(o.answer) + "</b>.</p>" : "") +
      (o.why ? '<p class="mw-exw">' + esc(o.why) + "</p>" : "") + (o.added ? '<p class="mw-exn">🔁 Added to your Daily Dive so you can try it again.</p>' : "") + "</div></div>";
  }
  /* one call for games: save the miss (when signed in) and give back the box */
  function wrong(o) { var added = miss({ t: o.q, ch: o.ch || [o.answer].concat(o.wrong || []), why: o.why, std: o.std, from: o.from }); return card({ q: o.q, answer: o.answer, why: o.why, std: o.std, area: o.area, added: added }); }

  window.MWExplain = { card: card, wrong: wrong, miss: miss, mark: mark, due: due, list: list, boxes: boxes, count: count, hash: hash, ymd: ymd, who: who, esc: esc, CTX: CTX };
})();

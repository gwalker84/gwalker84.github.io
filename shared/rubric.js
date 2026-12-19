/* Rubrics: make a rubric once, then score student work with clicks.
   Saved with docSave, so no server update is needed:
     "unit:rubrics"      = { v:1, list:[{ id, t, max, n, g, at }], use:{ "<area>|<assignment key>": { id, t } } }
     "unit:rubric-<id>"  = { v:1, id, t, g, lv:[{ n, f }], cr:[{ n, p, d:[one line per level] }], at }
   lv = the levels (columns), f = percent of a part's points. cr = the parts (rows), p = points.
   docGet is public (students read rubrics on My Assignments and /labs/rubric/), so these never hold student names.
   A student's rubric score is saved the way every grade is: the score (percent) and the feedback note on their row,
   which students already see as Feedback on My Assignments, e.g. "Rubric 41/50: Profile 10/10, Properties 12/15. Great job!"
   RB.parse() reads that note back (to fill the rubric in again, and to draw it for students).
   Teacher pages (tt.js signed in) also get RB.score(), the scoring window. */
(function () {
  if (window.RB) return;
  var IDX = "unit:rubrics", MAXC = 8, MINL = 2, MAXL = 6, NOTE = 200;
  var LV = [{ n: "Excellent", f: 100 }, { n: "Good", f: 75 }, { n: "Getting there", f: 50 }, { n: "Not yet", f: 25 }];
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); };
  var one = function (s, n) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n); };
  function signedIn() { return !!(window.TT && TT.me && TT.me()); }
  function api(d) {
    if (signedIn()) return TT.api(d);
    return fetch(window.RESULTS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) }).then(function (r) { return r.json(); });
  }
  /* points: half points at most */
  function half(x) { return Math.round(Number(x) * 2) / 2; }
  function fmt(x) { x = half(x); return String(x); }
  function pts(c, l) { return half(Number(c.p) * Number(l.f) / 100); }
  function max(r) { return half((r.cr || []).reduce(function (t, c) { return t + (Number(c.p) || 0); }, 0)); }

  /* ---------- clean what we save or read ---------- */
  function cleanIdx(d) {
    var o = { v: 1, list: [], use: {} };
    if (d && Array.isArray(d.list)) d.list.forEach(function (x) { if (x && /^[a-z0-9]{4,12}$/.test(String(x.id))) o.list.push({ id: String(x.id), t: one(x.t, 80) || "Rubric", max: Number(x.max) || 0, n: Number(x.n) || 0, g: /^[5-8]$/.test(String(x.g)) ? String(x.g) : "", at: Number(x.at) || 0 }); });
    if (d && d.use && typeof d.use === "object") Object.keys(d.use).forEach(function (k) { var u = d.use[k]; if (u && /^[a-z0-9]{4,12}$/.test(String(u.id)) && k.length <= 140) o.use[k] = { id: String(u.id), t: one(u.t, 120) }; });
    return o;
  }
  function clean(r) {
    r = r || {};
    var lv = (Array.isArray(r.lv) ? r.lv : LV).slice(0, MAXL).map(function (l) { var f = Math.round(Number(l && l.f)); return { n: one(l && l.n, 24) || "Level", f: isFinite(f) ? Math.max(0, Math.min(100, f)) : 0 }; });
    while (lv.length < MINL) lv.push({ n: "Level", f: 0 });
    var cr = (Array.isArray(r.cr) ? r.cr : []).slice(0, MAXC).map(function (c) {
      var p = half(c && c.p); if (!isFinite(p) || p <= 0) p = 1; p = Math.min(100, p);
      var d = lv.map(function (_, i) { return one(c && c.d && c.d[i], 200); });
      return { n: one(c && c.n, 40).replace(/[.,:]/g, "") || "Part", p: p, d: d };
    });
    return { v: 1, id: typeof r.id === "string" && /^[a-z0-9]{4,12}$/.test(r.id) && r.id !== "undefined" ? r.id : newId(), t: one(r.t, 80) || "Rubric", g: /^[5-8]$/.test(String(r.g)) ? String(r.g) : "", lv: lv, cr: cr, at: Number(r.at) || 0 };
  }
  function newId() { var s = ""; while (s.length < 6) s += "abcdefghjkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 31)]; return s; }

  /* ---------- saved rubrics ---------- */
  var IDXP = null, CACHE = {};
  function index(fresh) {
    if (!fresh && IDXP) return IDXP;
    IDXP = api({ action: "docGet", key: IDX }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.error) || "Couldn't read your rubrics"); return cleanIdx(j.doc); });
    IDXP.catch(function () { IDXP = null; });
    return IDXP;
  }
  function get(id) {
    if (!/^[a-z0-9]{4,12}$/.test(String(id))) return Promise.resolve(null);
    if (CACHE[id]) return CACHE[id];
    CACHE[id] = api({ action: "docGet", key: "unit:rubric-" + id }).then(function (j) { if (!j || !j.ok) throw new Error((j && j.error) || "Couldn't read the rubric"); return j.doc ? clean(Object.assign({}, j.doc, { id: id })) : null; });
    CACHE[id].catch(function () { delete CACHE[id]; });
    return CACHE[id];
  }
  async function saveIdx(change) {
    var x = await index(true); change(x);
    var j = await api({ action: "docSave", key: IDX, title: "Rubrics (list)", doc: x });
    if (!j || !j.ok) throw new Error(j && j.error === "big" ? "Too many rubrics to keep in one list. Delete one first." : (j && j.error) || "Couldn't save");
    IDXP = Promise.resolve(x); return x;
  }
  async function save(r) {
    r = clean(r); r.at = Date.now();
    if (!r.cr.length) throw new Error("Add at least one part.");
    var j = await api({ action: "docSave", key: "unit:rubric-" + r.id, title: "Rubric: " + r.t, doc: r });
    if (!j || !j.ok) throw new Error(j && j.error === "big" ? "This rubric is too long to save. Shorten some descriptions." : (j && j.error) || "Couldn't save");
    CACHE[r.id] = Promise.resolve(r);
    await saveIdx(function (x) { var e = { id: r.id, t: r.t, max: max(r), n: r.cr.length, g: r.g, at: r.at }, i = x.list.findIndex(function (y) { return y.id === r.id; }); if (i >= 0) x.list[i] = e; else x.list.push(e); });
    return r;
  }
  async function remove(id) {
    await saveIdx(function (x) { x.list = x.list.filter(function (y) { return y.id !== id; }); Object.keys(x.use).forEach(function (k) { if (x.use[k].id === id) delete x.use[k]; }); });
    delete CACHE[id];
    try { await api({ action: "docDel", key: "unit:rubric-" + id }); } catch (e) {}
  }
  function useKey(area, key) { return String(area || "sci") + "|" + String(key || "").slice(0, 120); }
  function link(area, key, id, title) { return saveIdx(function (x) { var k = useKey(area, key); if (id) x.use[k] = { id: id, t: one(title, 120) }; else delete x.use[k]; }); }
  function linked(x, area, key) { var u = x && x.use[useKey(area, key)]; return u && x.list.some(function (y) { return y.id === u.id; }) ? u.id : ""; }

  /* ---------- the note students see ---------- */
  function lab(n, short) { n = String(n).replace(/[.,:/]/g, "").trim(); if (!short) return n; var w = n.split(/\s+/), s = w[0]; if (w[1] && (s + " " + w[1]).length <= 14) s += " " + w[1]; return s.slice(0, 14); }
  function total(r, picks) { return half(r.cr.reduce(function (t, c, i) { var p = picks[i]; return t + (p == null || p < 0 ? 0 : pts(c, r.lv[p])); }, 0)); }
  /* picks[i] = level index, or -1 for "not done" (0 points) */
  function note(r, picks, comment) {
    comment = one(comment, NOTE); var T = total(r, picks), M = max(r), head = "Rubric " + fmt(T) + "/" + fmt(M) + ": ";
    var part = function (mode) { return r.cr.map(function (c, i) { var p = picks[i], g = p == null || p < 0 ? 0 : pts(c, r.lv[p]); return (mode === 2 ? "" : lab(c.n, mode === 1) + " ") + fmt(g) + "/" + fmt(c.p); }).join(", ") + "."; };
    for (var m = 0; m < 3; m++) { var s = head + part(m); if ((s + (comment ? " " + comment : "")).length <= NOTE) return { text: s + (comment ? " " + comment : ""), cut: false }; }
    var base = head + part(2), room = NOTE - base.length - 1;
    return { text: room > 3 ? base + " " + comment.slice(0, room - 1).trim() + "…" : base.slice(0, NOTE), cut: true };
  }
  var NUM = "\\d+(?:\\.\\d+)?", ITEM = "(?:[^,]*? )?" + NUM + "\\/" + NUM;
  var RX = new RegExp("^Rubric (" + NUM + ")\\/(" + NUM + "): (" + ITEM + "(?:, " + ITEM + ")*)\\.(?: ([\\s\\S]*))?$");
  function parse(s) {
    var m = RX.exec(String(s || "").trim()); if (!m) return null;
    var items = m[3].split(", ").map(function (x) { var k = /^(?:(.*?) )?(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(x); return k ? { l: k[1] || "", g: Number(k[2]), o: Number(k[3]) } : null; });
    if (items.some(function (x) { return !x; })) return null;
    return { got: Number(m[1]), of: Number(m[2]), items: items, c: (m[4] || "").trim() };
  }
  function picksFrom(r, p) {
    if (!p || !r || p.items.length !== r.cr.length) return null;
    return r.cr.map(function (c, i) { var it = p.items[i]; if (Number(it.o) !== Number(c.p)) return null; var k = r.lv.findIndex(function (l) { return pts(c, l) === half(it.g); }); return k >= 0 ? k : it.g === 0 ? -1 : null; });
  }

  /* ---------- the rubric as a table (print, students, preview) ---------- */
  function table(r, picks, o) {
    o = o || {}; picks = picks || [];
    var h = '<table class="rb-tbl"><caption class="rb-cap">' + esc(r.t) + ' <span>' + fmt(max(r)) + ' points</span></caption><thead><tr><th scope="col">Part</th>' +
      r.lv.map(function (l) { return '<th scope="col">' + esc(l.n) + '</th>'; }).join("") + (o.sc ? '<th scope="col">Score</th>' : "") + '</tr></thead><tbody>';
    r.cr.forEach(function (c, i) {
      h += '<tr><th scope="row">' + esc(c.n) + '<small>' + fmt(c.p) + ' pts</small></th>' + r.lv.map(function (l, k) {
        var on = picks[i] === k; return '<td' + (on ? ' class="on"' : "") + ' data-l="' + esc(l.n) + '"><b>' + (on ? "✓ " : "") + fmt(pts(c, l)) + '</b>' + (c.d[k] ? '<span>' + esc(c.d[k]) + '</span>' : "") + '</td>';
      }).join("") + (o.sc ? '<td class="rb-sc" data-l="Score">' + (picks[i] == null ? "____" : fmt(picks[i] < 0 ? 0 : pts(c, r.lv[picks[i]]))) + ' / ' + fmt(c.p) + '</td>' : "") + '</tr>';
    });
    return h + '</tbody>' + (o.sc ? '<tfoot><tr><th scope="row" colspan="' + (r.lv.length + 1) + '">Total</th><td class="rb-sc" data-l="Total">' + (picks.length ? fmt(total(r, picks)) : "____") + ' / ' + fmt(max(r)) + '</td></tr></tfoot>' : "") + '</table>';
  }

  /* ---------- starter rubrics ---------- */
  var L4 = function (a, b, c, d) { return [a, b, c, d]; };
  var TEMPLATES = [
    { k: "element", i: "⚛️", t: "Adopt an Element", cr: [
      { n: "Element profile", p: 10, d: L4("Name, symbol, atomic number, mass, group and period all correct", "Most profile facts correct", "Some facts missing or wrong", "Few profile facts") },
      { n: "Properties and uses", p: 15, d: L4("3 or more properties and real uses, explained", "Properties and uses listed, a little explained", "One property or use", "Not shown") },
      { n: "Atomic model", p: 10, d: L4("Bohr model correct: protons, neutrons, electrons in shells", "Model has one small mistake", "Model has several mistakes", "No model") },
      { n: "Organization", p: 10, d: L4("Neat, easy to follow, every slide or section has a purpose", "Mostly neat and in order", "Hard to follow in places", "Messy or unfinished") },
      { n: "Vocabulary and sources", p: 5, d: L4("Uses science words correctly and lists 2 or more sources", "Some vocab, 1 source", "Little vocab, no sources", "Missing") }] },
    { k: "slides", i: "🖥️", t: "Slideshow project", cr: [
      { n: "Science content", p: 15, d: L4("Every slide explains the science correctly", "Mostly correct", "Some mistakes or very short", "Little science") },
      { n: "Examples and pictures", p: 10, d: L4("All examples asked for, each with a clear picture", "Most examples and pictures", "A few examples", "Missing") },
      { n: "Vocabulary", p: 5, d: L4("Uses unit words correctly", "Uses some unit words", "Few unit words", "None") },
      { n: "Design", p: 5, d: L4("Easy to read, neat, not crowded", "Mostly easy to read", "Hard to read in places", "Hard to read") },
      { n: "Presenting", p: 5, d: L4("Clear, loud enough, knows the topic", "Mostly clear", "Reads every word", "Did not present") }] },
    { k: "fair", i: "🔬", t: "Science fair step", cr: [
      { n: "Every part done", p: 10, d: L4("Every box filled in with care", "Most boxes done", "Several boxes empty", "Barely started") },
      { n: "Scientific thinking", p: 10, d: L4("Testable, uses evidence, makes sense", "Mostly makes sense", "Some parts don't fit the question", "Not yet scientific") },
      { n: "Clear writing", p: 5, d: L4("Complete sentences, easy to understand", "Mostly clear", "Hard to follow", "Unclear") }] },
    { k: "cer", i: "✍️", t: "Claim, evidence, reasoning", lv: [{ n: "4", f: 100 }, { n: "3", f: 75 }, { n: "2", f: 50 }, { n: "1", f: 25 }], cr: [
      { n: "Claim", p: 4, d: L4("Clear, correct, answers the question", "Correct but not clear", "Partly correct", "Missing or wrong") },
      { n: "Evidence", p: 4, d: L4("2 or more pieces of data that support the claim", "1 good piece of data", "Data doesn't fully support it", "No evidence") },
      { n: "Reasoning", p: 4, d: L4("Uses science ideas to connect evidence to the claim", "Connects, but science idea is thin", "Restates the evidence", "No reasoning") }] },
    { k: "poster", i: "🖼️", t: "Poster", cr: [
      { n: "Content", p: 10, d: L4("All facts asked for, correct", "Most facts, correct", "Some facts or mistakes", "Little content") },
      { n: "Pictures and diagrams", p: 10, d: L4("Clear, labeled, help explain", "Mostly clear and labeled", "Few or unlabeled", "None") },
      { n: "Labels and captions", p: 5, d: L4("Every picture has a caption", "Most have captions", "A few captions", "None") },
      { n: "Neatness", p: 5, d: L4("Neat, colorful, easy to read", "Mostly neat", "Hard to read in places", "Messy") }] },
    { k: "lab", i: "🧪", t: "Lab report", cr: [
      { n: "Question and hypothesis", p: 5, d: L4("Testable question and an if/then hypothesis", "Both, one is unclear", "One is missing", "Missing") },
      { n: "Procedure", p: 5, d: L4("Steps someone else could repeat", "Most steps", "Steps are unclear", "Missing") },
      { n: "Data", p: 10, d: L4("Neat table and correct graph with labels and units", "Table and graph, small mistakes", "Table or graph missing", "No data") },
      { n: "Conclusion", p: 10, d: L4("Answers the question with data and explains why", "Uses data, little explaining", "No data used", "Missing") }] }
  ];
  function fromTemplate(k) { var t = TEMPLATES.find(function (x) { return x.k === k; }); var r = clean({ t: t ? t.t : "", lv: t && t.lv || LV, cr: t ? t.cr : [{ n: "Part 1", p: 10, d: [] }] }); return r; }

  /* ---------- styles ---------- */
  function css() {
    if (document.getElementById("rb-css")) return;
    var st = document.createElement("style"); st.id = "rb-css";
    st.textContent =
      ".rb-tbl{border-collapse:collapse;width:100%;font-size:14px;background:var(--wl-card,#fff);color:var(--wl-ink,#14203a)}" +
      ".rb-cap{text-align:left;font:700 20px var(--wl-head,Fredoka,sans-serif);padding:0 0 8px}.rb-cap span{font:600 14px var(--wl-font,sans-serif);color:var(--wl-mut,#526078)}" +
      ".rb-tbl th,.rb-tbl td{border:1px solid var(--wl-line,#dbe2ee);padding:8px 10px;vertical-align:top;text-align:left}" +
      ".rb-tbl thead th{background:var(--wl-gray-bg,#eef1f6);font-weight:700}" +
      ".rb-tbl tbody th small{display:block;font-weight:500;color:var(--wl-mut,#526078)}" +
      ".rb-tbl td b{display:block}.rb-tbl td span{display:block;color:var(--wl-mut,#526078);font-size:13.5px;line-height:1.4}" +
      ".rb-tbl td.on{background:var(--wl-green-bg,#e4f5ea);outline:2px solid var(--wl-green,#2e8b57);outline-offset:-2px}.rb-tbl td.on span{color:var(--wl-ink,#14203a)}" +
      ".rb-tbl .rb-sc{white-space:nowrap;font-weight:700}" +
      "@media(max-width:640px){.rb-tbl thead{display:none}.rb-tbl,.rb-tbl tbody,.rb-tbl tr,.rb-tbl th,.rb-tbl td{display:block;width:auto}.rb-tbl tr{margin:0 0 12px;border:1px solid var(--wl-line,#dbe2ee);border-radius:12px;overflow:hidden}" +
      ".rb-tbl th,.rb-tbl td{border:0;border-top:1px solid var(--wl-line,#dbe2ee)}.rb-tbl tbody th{border-top:0;background:var(--wl-gray-bg,#eef1f6)}.rb-tbl td::before{content:attr(data-l);display:block;font-weight:700;font-size:12.5px;color:var(--wl-mut,#526078)}.rb-tbl tfoot th{display:none}}" +
      "@media print{.rb-tbl{font-size:12px}.rb-tbl td.on{outline:2px solid #000;background:#eee}}" +
      /* the scoring window */
      ".rb-dlg{border:0;border-radius:18px;padding:0;width:min(980px,96vw);max-width:96vw;max-height:94vh;background:var(--wl-card,#fff);color:var(--wl-ink,#14203a);box-shadow:0 20px 60px #0006;overflow:hidden}" +
      ".rb-dlg[open]{display:flex;flex-direction:column}.rb-dlg::backdrop{background:rgba(8,14,30,.55)}" +
      ".rb-dlg form{display:flex;flex-direction:column;min-height:0;margin:0;flex:1}" +
      ".rb-top{display:flex;gap:12px;align-items:flex-start;padding:16px 20px 10px;border-bottom:1px solid var(--wl-line,#dbe2ee)}" +
      ".rb-top h2{margin:0;font-size:21px;line-height:1.2}.rb-top p{margin:2px 0 0;color:var(--wl-mut,#526078);font-size:14px;overflow-wrap:anywhere}" +
      ".rb-top .rb-x{margin-left:auto;min-width:44px;min-height:44px;padding:0;font-size:18px;flex:none}" +
      ".rb-mid{overflow:auto;padding:12px 20px;display:grid;gap:12px;min-height:0;flex:1}" +
      ".rb-cr{border:1px solid var(--wl-line,#dbe2ee);border-radius:14px;padding:8px 12px 12px;margin:0;min-width:0}" +
      ".rb-cr legend{font-weight:700;padding:0 6px;font-size:16px}.rb-cr legend span{font-weight:500;color:var(--wl-mut,#526078);font-size:14px}" +
      ".rb-cr.miss{border-color:#c92a2a}" +
      ".rb-ops{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr)) minmax(64px,.45fr);gap:8px}" +
      ".rb-op{position:relative;display:flex;flex-direction:column;gap:2px;border:2px solid var(--wl-line,#dbe2ee);border-radius:12px;padding:8px 10px;cursor:pointer;background:var(--wl-card,#fff);min-height:44px;font-size:13.5px;line-height:1.35}" +
      ".rb-op input{position:absolute;opacity:0;width:1px;height:1px;margin:0}" +
      ".rb-op .rb-p{font:700 18px var(--wl-head,Fredoka,sans-serif)}.rb-op b{font-size:14px}.rb-op small{color:var(--wl-mut,#526078);font-size:13px}" +
      ".rb-op:hover{border-color:var(--wl-primary,#2f6fde)}" +
      ".rb-op:has(input:focus-visible){outline:3px solid var(--wl-focus,#f2b632);outline-offset:2px}" +
      ".rb-op.on{border-color:var(--wl-primary,#2f6fde);background:var(--wl-blue-bg,#e6efff)}.rb-op.on small{color:var(--wl-ink,#14203a)}" +
      ".rb-op.on .rb-p::after{content:\" ✓\"}" +
      ".rb-op.z{justify-content:center;align-items:center;text-align:center}.rb-op.z.on{border-color:#c92a2a;background:var(--wl-red-bg,#fde8e8)}" +
      ".rb-bot{border-top:1px solid var(--wl-line,#dbe2ee);padding:12px 20px 16px;display:grid;gap:8px;background:var(--wl-card-2,#f7f9fd)}" +
      ".rb-sum{display:flex;gap:12px;align-items:baseline;flex-wrap:wrap}.rb-sum output{font:700 24px var(--wl-head,Fredoka,sans-serif)}.rb-sum span{color:var(--wl-mut,#526078);font-size:14px}" +
      ".rb-bot input.rb-cm{width:100%;box-sizing:border-box;min-height:44px;font-size:15px;padding:6px 10px}" +
      ".rb-btns{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.rb-btns button{min-height:44px;padding:4px 16px}.rb-btns .rb-ch{margin-left:auto}" +
      ".rb-msg{margin:0;font-weight:600;font-size:14px}.rb-msg:empty{display:none}" +
      ".rb-lk{all:unset;cursor:pointer;color:var(--wl-link,#1f56b8);text-decoration:underline;font-weight:600;white-space:nowrap}.rb-lk:focus-visible{outline:3px solid var(--wl-focus,#f2b632)}" +
      ".rb-bot .cb-row{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px;scrollbar-width:thin}" +
      ".rb-pick{display:grid;gap:8px;margin:0;padding:0;list-style:none}.rb-pick button{width:100%;text-align:left;min-height:52px;padding:8px 14px;display:flex;flex-direction:column;gap:0}.rb-pick button small{color:var(--wl-mut,#526078)}" +
      "@media(max-width:700px){.rb-dlg{width:100vw;max-width:100vw;max-height:100dvh;height:100dvh;border-radius:0}.rb-ops{grid-template-columns:1fr 1fr}.rb-op.z{grid-column:1/-1;min-height:40px;flex-direction:row;gap:8px}.rb-top,.rb-mid,.rb-bot{padding-left:14px;padding-right:14px}.rb-btns .rb-ch{margin-left:0}}";
    document.head.appendChild(st);
  }

  /* ---------- the scoring window (teacher pages) ---------- */
  function dialogEl() {
    var d = document.getElementById("rb-dlg");
    if (!d) { d = document.createElement("dialog"); d.id = "rb-dlg"; d.className = "rb-dlg"; d.setAttribute("aria-labelledby", "rb-h"); document.body.appendChild(d); }
    return d;
  }
  /* o = { area, key, title, who, note, onSave(scorePercent, noteText, r) -> Promise|void } */
  async function score(o) {
    css(); var D = dialogEl();
    D.innerHTML = '<form method="dialog"><div class="rb-top"><div><h2 id="rb-h">📋 Rubric</h2><p>Loading your rubrics…</p></div><button class="rb-x" value="x" aria-label="Close">✕</button></div></form>';
    if (!D.open) D.showModal();
    var x, id;
    try { x = await index(); id = linked(x, o.area, o.key); } catch (e) { return fail(D, e); }
    if (!id) return pick(o, x);
    var r; try { r = await get(id); } catch (e) { return fail(D, e); }
    if (!r) return pick(o, x);
    draw(o, r);
  }
  function fail(D, e) { if (e && e.message === "signin") { D.close(); return; } D.querySelector(".rb-top p").textContent = "Couldn't load your rubrics: " + (e && e.message || e) + ". Close this and try again."; }
  function pick(o, x, cur) {
    var D = dialogEl(), list = x.list.slice().sort(function (a, b) { return b.at - a.at; });
    D.innerHTML = '<form method="dialog"><div class="rb-top"><div><h2 id="rb-h">📋 Which rubric?</h2><p>For <b>' + esc(o.title) + '</b>. You pick once: every student\'s work on this assignment uses it.</p></div><button class="rb-x" value="x" aria-label="Close">✕</button></div>' +
      '<div class="rb-mid">' + (list.length ? '<ul class="rb-pick">' + list.map(function (r) { return '<li><button type="button" data-id="' + r.id + '"' + (r.id === cur ? ' aria-current="true"' : "") + '><b>' + esc(r.t) + (r.id === cur ? " (now)" : "") + '</b><small>' + r.n + ' part' + (r.n === 1 ? "" : "s") + ' · ' + fmt(r.max) + ' points' + (r.g ? " · " + r.g + "th grade" : "") + '</small></button></li>'; }).join("") + '</ul>'
        : '<p style="margin:0">You don\'t have a rubric yet. Make one on the Rubrics page (a template gets you started in a minute), then come back and click 📋 Rubric again.</p>') +
      '</div><div class="rb-bot"><p class="rb-msg" aria-live="polite"></p><div class="rb-btns"><a class="rb-new" href="/tests/teacher/rubrics/?new=1" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;min-height:44px;font-weight:600">＋ Make a new rubric ↗</a>' +
      (list.length ? "" : '<button type="button" class="rb-again">I made one, look again</button>') + '<button value="x" class="rb-ch">Cancel</button></div></div></form>';
    if (!D.open) D.showModal();
    var msg = D.querySelector(".rb-msg");
    D.querySelectorAll(".rb-pick button").forEach(function (b) {
      b.onclick = async function () {
        msg.textContent = "Saving…"; D.querySelectorAll(".rb-pick button").forEach(function (y) { y.disabled = true; });
        try { await link(o.area, o.key, b.dataset.id, o.title); var r = await get(b.dataset.id); if (!r) throw new Error("That rubric was deleted."); draw(o, r); }
        catch (e) { if (e.message === "signin") { D.close(); return; } msg.textContent = "Couldn't save: " + e.message; D.querySelectorAll(".rb-pick button").forEach(function (y) { y.disabled = false; }); }
      };
    });
    var ag = D.querySelector(".rb-again"); if (ag) ag.onclick = async function () { msg.textContent = "Looking…"; try { pick(o, await index(true)); } catch (e) { msg.textContent = "Couldn't load: " + e.message; } };
    var f = D.querySelector(".rb-pick button,.rb-new"); if (f) f.focus();
  }
  function draw(o, r) {
    var D = dialogEl(), parsed = parse(o.note), picks = picksFrom(r, parsed) || r.cr.map(function () { return null; });
    var comment = parsed ? parsed.c : String(o.note || "").trim();
    if (/^✓ Checked$|^Filled in$/.test(comment)) comment = "";
    var M = max(r);
    D.innerHTML = '<form method="dialog"><div class="rb-top"><div><h2 id="rb-h">📋 ' + esc(r.t) + '</h2><p><b>' + esc(o.who || "") + '</b>' + (o.title ? ' · ' + esc(o.title) : "") + ' · <button type="button" class="rb-lk" id="rb-ch">Change rubric</button></p></div><button class="rb-x" value="x" aria-label="Close">✕</button></div>' +
      '<div class="rb-mid">' + r.cr.map(function (c, i) {
        return '<fieldset class="rb-cr" data-i="' + i + '"><legend>' + esc(c.n) + ' <span>· ' + fmt(c.p) + ' pts</span></legend><div class="rb-ops" style="--n:' + r.lv.length + '">' +
          r.lv.map(function (l, k) { return '<label class="rb-op' + (picks[i] === k ? " on" : "") + '"><input type="radio" name="rb' + i + '" value="' + k + '"' + (picks[i] === k ? " checked" : "") + '><span class="rb-p">' + fmt(pts(c, l)) + '</span><b>' + esc(l.n) + '</b>' + (c.d[k] ? '<small>' + esc(c.d[k]) + '</small>' : "") + '</label>'; }).join("") +
          '<label class="rb-op z' + (picks[i] === -1 ? " on" : "") + '"><input type="radio" name="rb' + i + '" value="-1"' + (picks[i] === -1 ? " checked" : "") + '><span class="rb-p">0</span><b>Not done</b></label></div></fieldset>';
      }).join("") + '</div>' +
      '<div class="rb-bot"><div class="rb-sum"><output id="rb-t" aria-live="polite"></output><span id="rb-ts"></span></div>' +
      '<input class="rb-cm" id="rb-cm" maxlength="160" placeholder="Comment for the student (optional)" aria-label="Comment for ' + esc(o.who || "the student") + '" value="' + esc(comment) + '">' +
      '<p class="rb-msg" id="rb-m" aria-live="polite"></p>' +
      '<div class="rb-btns"><button type="button" class="pri" id="rb-sv">Save score</button><button value="x">Cancel</button></div></div></form>';
    var sum = function () {
      var T = total(r, picks), left = picks.filter(function (p) { return p == null; }).length;
      D.querySelector("#rb-t").textContent = fmt(T) + " / " + fmt(M) + " · " + (M ? Math.round(T / M * 100) : 0) + "%";
      D.querySelector("#rb-ts").textContent = left ? left + " part" + (left === 1 ? "" : "s") + " left to score" : "All parts scored";
    };
    var cm = D.querySelector("#rb-cm"), msg = D.querySelector("#rb-m");
    D.querySelectorAll(".rb-cr").forEach(function (fs) {
      var i = Number(fs.dataset.i);
      fs.addEventListener("change", function (e) { picks[i] = Number(e.target.value); fs.classList.remove("miss"); if (!D.querySelector(".rb-cr.miss")) msg.textContent = ""; fs.querySelectorAll(".rb-op").forEach(function (l) { l.classList.toggle("on", l.querySelector("input").checked); }); sum(); });
    });
    sum();
    if (window.CB) CB.attach(cm, { tooLong: function () { msg.textContent = "That comment is getting long. Take a comment out first."; } });
    D.querySelector("#rb-ch").onclick = async function () { try { pick(o, await index(), r.id); } catch (e) { msg.textContent = "Couldn't load: " + e.message; } };
    D.querySelector("#rb-sv").onclick = async function () {
      var miss = []; picks.forEach(function (p, i) { if (p == null) miss.push(i); });
      if (miss.length) { D.querySelectorAll(".rb-cr").forEach(function (fs) { fs.classList.toggle("miss", miss.indexOf(Number(fs.dataset.i)) >= 0); });
        msg.textContent = "Pick a level for " + miss.map(function (i) { return r.cr[i].n; }).join(", ") + " (or Not done)."; var f = D.querySelector(".rb-cr.miss input"); if (f) f.focus(); return; }
      var n = note(r, picks, cm.value), pct = M ? Math.round(total(r, picks) / M * 100) : 0, btn = this;
      btn.disabled = true; msg.textContent = "Saving…";
      try { await o.onSave(pct, n.text, r); if (D.open) D.close(); }
      catch (e) { msg.textContent = e && e.message === "signin" ? "" : "Couldn't save: " + (e && e.message || e); btn.disabled = false; }
    };
    var first = D.querySelector(".rb-cr input:checked") ? null : D.querySelector(".rb-cr input");
    (first || D.querySelector("#rb-sv")).focus();
  }

  css();
  window.RB = { LV: LV, TEMPLATES: TEMPLATES, MAXC: MAXC, MAXL: MAXL, MINL: MINL, index: index, get: get, save: save, remove: remove, link: link, linked: linked, useKey: useKey,
    clean: clean, fromTemplate: fromTemplate, newId: newId, pts: pts, max: max, total: total, fmt: fmt, note: note, parse: parse, picksFrom: picksFrom, table: table, score: score, esc: esc };
})();

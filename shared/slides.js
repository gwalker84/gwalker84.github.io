/* Mr. Walker's standard slides. Each page sets window.SLIDE={std,area,g} and loads this file.
   The deck is built from that standard's worksheets: goal, vocabulary, readings, quick checks, review, and an exit ticket.
   Students click through to review; on the board, use Present (full screen) and the arrow keys. */
(function () {
  const S = window.SLIDE || {}, $ = id => document.getElementById(id);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SUBJ = { cr: { 7: "Careers", 8: "Careers" }, ela: { 5: "ELA", 6: "ELA", 7: "ELA", 8: "ELA" }, math: { 5: "Math", 6: "Math", 7: "Math", 8: "Pre-Algebra" }, sci: { 5: "Science", 6: "Science", 7: "Science", 8: "Science" }, ss: { 5: "U.S. History", 6: "Geography", 7: "Geography", 8: "U.S. History" } };
  const COL = S.area === "ela" ? ["#7b2d8e", "#f1e4f6", "#3a1d5c", "#dcaef0"] : S.area === "math" ? ["#1f6f3a", "#e0f2e6", "#0f3a20", "#8fdba8"] : S.area === "cr" ? ["#5b3a8c", "#ece4f7", "#2a1745", "#cbb3f3"] : S.area === "ss" ? ["#8a4b14", "#f5e6d6", "#3b2208", "#f2b27c"] : ["#0b6e7a", "#dff1f2", "#08353a", "#7fd6df"];
  const load = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  function rng(seed) { let h = 1779033703 ^ seed.length; for (const c of seed) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
  const shuf = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const css = `
  :root{color-scheme:light dark;--k:${COL[0]};--kt:light-dark(${COL[0]},${COL[3]});--soft:light-dark(${COL[1]},#1a2b2e);--ink:light-dark(#14212a,#e8f0ef);--bg:light-dark(#eef3f3,#0c1517);--card:light-dark(#fff,#14232a);--line:light-dark(#d3dfdd,#2a3e43);--mut:light-dark(#53666a,#9fb4b6)}
  *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Lexend,system-ui,sans-serif}
  .top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:10px max(3vw,12px);background:var(--k);color:#fff}
  .top a{color:#fff;font-weight:600}.top h1{font:700 clamp(18px,2.4vw,26px) Fredoka,Lexend,sans-serif;margin:0}
  .tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  button{font:600 15px Lexend,sans-serif;min-height:42px;padding:6px 14px;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}
  button.pri{background:#f2b632;border-color:#f2b632;color:#231a00}button:disabled{opacity:.45;cursor:default}
  button:focus-visible,a:focus-visible{outline:3px solid #f2b632;outline-offset:2px}
  .top button{border-color:#ffffff66;background:#ffffff1f;color:#fff}.top button.pri{background:#f2b632;color:#231a00;border-color:#f2b632}
  .cnt{font-weight:700;min-width:70px;text-align:center}
  .wrap{padding:14px max(3vw,12px) 30px;max-width:1300px;margin:auto}
  .stage{container-type:inline-size;aspect-ratio:16/9;width:100%;background:var(--card);border-radius:20px;border:1px solid var(--line);box-shadow:0 8px 30px #0002;position:relative;overflow:hidden}
  .sl{position:absolute;inset:0;padding:5.5cqw 6cqw 6cqw;display:flex;flex-direction:column;gap:1.6cqw;overflow:hidden}
  .sl h2{font:700 4.2cqw/1.12 Fredoka,Lexend,sans-serif;margin:0;color:var(--kt)}
  .sl h3{font:600 2.2cqw/1.25 Lexend,sans-serif;margin:0;color:var(--mut)}
  .sl p,.sl li{font-size:2.35cqw;line-height:1.45;margin:0}
  .sl ul,.sl ol{margin:0;padding-left:3cqw;display:grid;gap:1cqw}
  .tag{display:inline-block;background:var(--k);color:#fff;border-radius:99px;padding:.4cqw 1.6cqw;font:700 1.7cqw Lexend,sans-serif;width:max-content}
  .title{justify-content:center;background:linear-gradient(135deg,var(--k),${COL[2]});color:#fff}.title h2{color:#fff;font-size:6cqw}.title h3{color:#ffffffd0;font-size:2.6cqw}.title .tag{background:#f2b632;color:#231a00}
  .goal{font:600 3.1cqw/1.35 Lexend,sans-serif!important;background:var(--soft);border-left:1.2cqw solid var(--k);border-radius:1.4cqw;padding:2.4cqw 3cqw}
  .voc{display:grid;grid-template-columns:repeat(auto-fit,minmax(24cqw,1fr));gap:1.4cqw}
  .vc{border:.25cqw solid var(--line);border-radius:1.6cqw;padding:1.4cqw 1.8cqw;background:var(--soft);cursor:pointer;text-align:left;min-height:0;font:inherit;color:inherit}
  .vc b{display:block;font:700 2.6cqw Fredoka,Lexend,sans-serif;color:var(--kt)}.vc span{font-size:1.9cqw;line-height:1.35}
  .hid{visibility:hidden}.vc .hid{visibility:hidden}
  .read{display:grid;gap:1.3cqw}.read p{font-size:2.25cqw;line-height:1.55}.read b{color:var(--kt)}
  .opts{display:grid;grid-template-columns:1fr 1fr;gap:1.4cqw}
  .op{border:.3cqw solid var(--line);border-radius:1.4cqw;padding:1.3cqw 1.8cqw;font-size:2.3cqw;background:var(--card)}
  .op.ok.show{border-color:#2e7d4f;background:#2e7d4f;color:#fff;font-weight:700}
  .q{font:600 3cqw/1.3 Lexend,sans-serif!important}
  .fb li{font-size:2.5cqw}.blank{display:inline-block;min-width:14cqw;border-bottom:.3cqw solid currentColor;text-align:center;font-weight:700;color:var(--kt)}
  .num{position:absolute;right:2.4cqw;bottom:1.6cqw;font-size:1.5cqw;color:var(--mut)}
  .bar{height:.7cqw;background:var(--soft);position:absolute;left:0;right:0;bottom:0}.bar i{display:block;height:100%;background:var(--k)}
  .hint{color:var(--mut);font-size:14px;margin:10px 2px 0}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-top:14px}
  .th{border:2px solid var(--line);border-radius:12px;padding:8px 10px;text-align:left;background:var(--card);min-height:70px;font-weight:400}
  .th b{color:var(--kt)}.th.on{border-color:#f2b632}
  .links{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.links a{font-weight:600;color:var(--kt)}
  body.present .top,body.present .hint,body.present .links,body.present #mw-bar,body.present .grid{display:none}
  body.present .wrap{max-width:none;padding:0;height:100vh;display:grid;place-items:center;background:#000}
  body.present .stage{width:min(100vw,177.78vh);border-radius:0;border:0}
  body.present .pctl{display:flex}
  .pctl{display:none;position:fixed;right:12px;bottom:12px;gap:6px;opacity:.25;z-index:5}.pctl:hover{opacity:1}
  @media(prefers-reduced-motion:no-preference){.sl{animation:in .25s ease-out}@keyframes in{from{opacity:0;transform:translateX(1.5%)}}}
  @media print{.top,.hint,.links,.grid,#mw-bar,.pctl{display:none}.stage{break-after:page;box-shadow:none}}`;
  document.head.insertAdjacentHTML("beforeend", `<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Lexend:wght@400;600&display=swap" rel="stylesheet"><style>${css}</style>`);
  document.body.insertAdjacentHTML("afterbegin", `<header class="top"><div><a href="../">← All slides</a><h1 id="ttl">Slides</h1></div>
   <div class="tools"><button id="prev" aria-label="Previous slide">◀</button><span class="cnt" id="cnt" aria-live="polite"></span><button id="next" aria-label="Next slide">▶</button>
   <button id="rev">👁 Reveal</button><button id="ovw">▦ All slides</button><button class="pri" id="pres">📽 Present</button></div></header>
   <main class="wrap"><div class="stage" id="stage" role="region" aria-roledescription="slide deck" aria-label="Slides"></div>
   <p class="hint">Use ◀ ▶ or the arrow keys to move. 👁 Reveal (or the space bar) shows answers and definitions. 📽 Present fills the screen for the board.</p>
   <div class="grid" id="grid" hidden></div><div class="links" id="links"></div></main>
   <div class="pctl"><button id="pp" aria-label="Previous">◀</button><button id="pr">👁</button><button id="pn" aria-label="Next">▶</button><button id="px" aria-label="Exit full screen">✖</button></div>`);

  const DATA = S.area === "cr" ? "/careers/lessons/data/all.js" : (S.area === "ela" || S.area === "math") ? "/" + S.area + "/worksheets/data/g" + S.g + ".js" : (S.area === "ss" ? "/geography/worksheets/data/g" : "/virtual-labs/worksheets/data/g") + S.g + ".js";
  Promise.all([load(DATA), load("/shared/objectives.js").catch(() => 0), load("/shared/std-titles.js").catch(() => 0)]).then(build).catch(() => { $("stage").innerHTML = `<div class="sl"><h2>Could not load these slides</h2><p>Check your internet and refresh the page.</p></div>`; });

  function build() {
    const W = (window.WS || []).filter(w => w.std === S.std).sort((a, b) => a.n - b.n), r = rng(S.std);
    const theme = (window.MW_STDT || {})[S.std] || (W[0] && (W[0].title || W[0].t)) || S.std, ob = (window.MW_OBJ || {})[S.std], subj = SUBJ[S.area][S.g];
    document.title = `${S.std} ${theme} · Slides`; $("ttl").textContent = `${S.std} ${theme}`;
    const terms = []; W.forEach(w => (w.v || []).forEach(v => { if (!terms.some(t => t[0].toLowerCase() === v[0].toLowerCase())) terms.push(v); }));
    const bold = (txt, vs) => { let h = esc(txt); vs.slice().sort((a, b) => b[0].length - a[0].length).forEach(v => { const re = new RegExp("(?<![\\w>])(" + v[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")\\b", "i"); h = h.replace(re, "<b>$1</b>"); }); return h; };
    const D = [];
    D.push({ cls: "title", h: `<span class="tag">${esc(S.std)}</span><h2>${esc(theme)}</h2><h3>${S.area === "cr" ? "7th & 8th Grade Careers" : S.g + "th Grade " + esc(subj)} · Mr. Walker</h3>` });
    D.push({ h: `<span class="tag">Learning goal</span><h2>What we're learning</h2><p class="goal">${esc(ob ? ob.o : "Students will learn about " + theme + ".")}</p>${W.length ? `<h3>Today's topics</h3><ol>${W.map(w => `<li><b>${esc(w.t)}</b>: ${esc(w.topic || "")}</li>`).join("")}</ol>` : ""}` });
    for (let i = 0; i < terms.length; i += 6) { const part = terms.slice(i, i + 6);
      D.push({ rv: 1, h: `<span class="tag">Vocabulary${terms.length > 6 ? ` ${i / 6 + 1} of ${Math.ceil(terms.length / 6)}` : ""}</span><h2>Key words</h2><div class="voc">${part.map(v => `<button class="vc" type="button"><b>${esc(v[0])}</b><span class="hid r">${esc(v[1])}</span></button>`).join("")}</div><h3>Think: what does each word mean? Tap a card or press 👁 Reveal.</h3>` }); }
    W.forEach((w, wi) => {
      const ps = w.p || [], per = ps.join(" ").length > 900 ? 2 : 3;
      for (let i = 0; i < ps.length; i += per) D.push({ h: `<span class="tag">Part ${wi + 1}${ps.length > per ? ` · ${i / per + 1} of ${Math.ceil(ps.length / per)}` : ""}</span><h2>${esc(w.t)}</h2>${i ? "" : `<h3>${esc(w.topic || "")}</h3>`}<div class="read">${ps.slice(i, i + per).map(p => `<p>${bold(p, w.v || [])}</p>`).join("")}</div>` });
      const q = (w.mc || [])[0]; if (q) { const o = shuf(q.slice(1), r);
        D.push({ rv: 1, h: `<span class="tag">Quick check</span><p class="q">${esc(q[0])}</p><div class="opts">${o.map((x, k) => `<div class="op${x === q[1] ? " ok r2" : ""}"><b>${"ABCD"[k] || ""}.</b> ${esc(x)}</div>`).join("")}</div><h3>Pick your answer, then press 👁 Reveal.</h3>` }); }
    });
    const fb = shuf(W.flatMap(w => w.fib || []), r).slice(0, 5);
    if (fb.length) D.push({ rv: 1, h: `<span class="tag">Review</span><h2>Fill in the blank</h2><ol class="fb">${fb.map(f => { const p = esc(f[0]).split("___"); return `<li>${p[0]}<span class="blank"><span class="hid r">${esc(f[1])}</span></span>${p[1] || ""}</li>`; }).join("")}</ol><h3>Word bank: ${shuf(fb.map(f => f[1]), r).map(esc).join(" · ")}</h3>` });
    const wr = W.flatMap(w => w.w || []).slice(0, 3);
    if (wr.length) D.push({ h: `<span class="tag">Think &amp; write</span><h2>Explain it</h2><ol>${wr.map(x => `<li>${esc(x)}</li>`).join("")}</ol><h3>Use at least one key word in each answer.</h3>` });
    const ex = W.length ? (W[W.length - 1].mc || [])[1] || (W[0].mc || [])[1] : null;
    if (ex) { const o = shuf(ex.slice(1), r); D.push({ rv: 1, h: `<span class="tag">Exit ticket</span><p class="q">${esc(ex[0])}</p><div class="opts">${o.map((x, k) => `<div class="op${x === ex[1] ? " ok r2" : ""}"><b>${"ABCD"[k] || ""}.</b> ${esc(x)}</div>`).join("")}</div><h3>Write your answer and one reason why.</h3>` }); }
    D.push({ cls: "title", h: `<span class="tag">${esc(S.std)}</span><h2>Great work!</h2><h3>Next: practice with the ${esc(theme)} worksheets.</h3>` });
    if (!W.length) D.splice(1, 0, { h: `<h2>More slides coming soon</h2><p>The readings for ${esc(S.std)} aren't ready yet.</p>` });

    let cur = Math.min(D.length - 1, Math.max(0, (+location.hash.slice(1) || 1) - 1)), shown = false;
    const stage = $("stage");
    function draw() {
      const s = D[cur]; shown = false;
      stage.innerHTML = `<section class="sl ${s.cls || ""}" aria-label="Slide ${cur + 1} of ${D.length}">${s.h}</section><span class="num">${cur + 1} / ${D.length}</span><div class="bar"><i style="width:${(cur + 1) / D.length * 100}%"></i></div>`;
      $("cnt").textContent = `${cur + 1} / ${D.length}`; $("prev").disabled = cur === 0; $("next").disabled = cur === D.length - 1;
      $("rev").disabled = !s.rv; $("rev").textContent = "👁 Reveal";
      stage.querySelectorAll(".vc").forEach(c => c.onclick = () => c.querySelector(".r").classList.toggle("hid"));
      history.replaceState(null, "", "#" + (cur + 1));
      if (!$("grid").hidden) thumbs();
    }
    function reveal() { const s = D[cur]; if (!s.rv) return false; shown = !shown;
      stage.querySelectorAll(".r").forEach(x => x.classList.toggle("hid", !shown)); stage.querySelectorAll(".r2").forEach(x => x.classList.toggle("show", shown));
      $("rev").textContent = shown ? "🙈 Hide" : "👁 Reveal"; return true; }
    const go = n => { cur = Math.max(0, Math.min(D.length - 1, n)); draw(); };
    const fwd = () => { if (D[cur].rv && !shown) { reveal(); return; } go(cur + 1); };
    $("prev").onclick = $("pp").onclick = () => go(cur - 1); $("next").onclick = $("pn").onclick = () => go(cur + 1);
    $("rev").onclick = $("pr").onclick = reveal;
    function thumbs() { $("grid").innerHTML = D.map((s, i) => { const t = document.createElement("div"); t.innerHTML = s.h; const h = (t.querySelector("h2,.q") || t).textContent.trim().slice(0, 70); const g = (t.querySelector(".tag") || {}).textContent || ""; return `<button class="th${i === cur ? " on" : ""}" data-i="${i}"><b>${i + 1}.</b> ${esc(g)}<br>${esc(h)}</button>`; }).join("");
      $("grid").querySelectorAll(".th").forEach(b => b.onclick = () => go(+b.dataset.i)); }
    $("ovw").onclick = () => { $("grid").hidden = !$("grid").hidden; if (!$("grid").hidden) thumbs(); };
    const present = on => { document.body.classList.toggle("present", on); $("pres").textContent = on ? "✖ Exit" : "📽 Present";
      try { if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch (e) {} };
    $("pres").onclick = () => present(!document.body.classList.contains("present")); $("px").onclick = () => present(false);
    document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && document.body.classList.contains("present")) present(false); });
    document.addEventListener("keydown", e => { if (e.target.matches("input,textarea,select")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(cur + 1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(cur - 1); }
      else if (e.key === " ") { e.preventDefault(); fwd(); }
      else if (e.key === "Home") go(0); else if (e.key === "End") go(D.length - 1);
      else if (e.key === "f" || e.key === "F") present(!document.body.classList.contains("present"));
      else if (e.key === "Escape" && document.body.classList.contains("present")) present(false); });
    let tx = null; stage.addEventListener("touchstart", e => { tx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", e => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) go(cur + (d < 0 ? 1 : -1)); tx = null; });
    stage.addEventListener("click", e => { if (e.target.closest(".vc,button,a")) return; if (document.body.classList.contains("present")) fwd(); });
    const wsBase = S.area === "cr" ? "/careers/lessons/" : (S.area === "ela" || S.area === "math") ? "/" + S.area + "/worksheets/" : S.area === "ss" ? "/geography/worksheets/" : "/virtual-labs/worksheets/";
    $("links").innerHTML = W.length ? `<span>Practice:</span>${W.map(w => `<a href="${wsBase}ws/?id=${encodeURIComponent(w.id)}">📄 ${esc(w.t)}</a>`).join("")}` : "";
    window.mwLiveProgress = () => `slide ${cur + 1} of ${D.length}`;
    draw();
  }
})();

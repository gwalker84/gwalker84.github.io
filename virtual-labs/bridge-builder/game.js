/* Bridge Builder game. Data in data.js, the force solver in truss.js, drawings in draw.js. */
"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const say = t => { $("say").textContent = ""; setTimeout(() => { $("say").textContent = t; }, 30); };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ST_ = s => "★".repeat(s) + "☆".repeat(3 - s);
const money = v => "$" + Math.round(v).toLocaleString();
const kn = f => { f = Math.abs(f); return (f < 10 ? f.toFixed(1) : Math.round(f)) + " kN"; };
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const fmtL = L => (Math.round(L * 10) / 10) + " m";
const KEY = p => p[0] + "," + p[1];
const same = (p, q) => p[0] === q[0] && p[1] === q[1];
const LEAN = 0.85;

let P = { stars: {}, designs: {}, logs: {}, done: {} };
try { P = Object.assign(P, JSON.parse(localStorage.getItem("bridgeBuilder1")) || {}); } catch (e) {}
function saveP() { try { localStorage.setItem("bridgeBuilder1", JSON.stringify(P)); } catch (e) {} }
let cur = null, anim = null;
const GS = MWGame({ name: "Bridge Builder", key: "bridge", area: "sci", site: "Science Lab",
  where: () => cur ? `${cur.title}, ${cur.phase}` : "Mission menu",
  notes: () => Object.keys(P.logs).filter(k => P.logs[k]).map(k => { const M = MISSIONS.find(x => x.id === k); return `Engineer's log, ${M ? M.t : k}: ${P.logs[k]}`; }).join("\n") });
GS.box($("save"));
const totalStars = () => Object.values(P.stars).reduce((a, b) => a + b, 0);
function stopAnim() { if (anim) { cancelAnimationFrame(anim); anim = null; } }

/* ---------- questions ---------- */
function grade(tag, ok, std) { if (cur.first[tag] !== undefined) return; cur.first[tag] = ok; GS.answer(std || "", ok); cur.qn++; if (ok) cur.qc++; }
function qUI(q, tag, onDone, head) {
  const order = shuffle(q.o.map((_, i) => i));
  $("stage").innerHTML = hud() + (head || "") + `<p><b>${esc(q.q)}</b></p><div class="opts" id="opts">${order.map(i => `<button type="button" data-o="${i}">${esc(q.o[i])}</button>`).join("")}</div><div id="qfb"></div>`;
  $("opts").onclick = e => {
    const b = e.target.closest("button[data-o]"); if (!b || b.disabled) return; const i = +b.dataset.o, ok = i === q.a;
    grade(tag, ok, q.s);
    if (!ok) { b.classList.add("no"); if (!RM) b.classList.add("shake"); b.disabled = true; $("qfb").innerHTML = `<div class="fb no"><b class="not">Not quite.</b> Think about the forces and try another answer.</div>`; say("Not quite. Try another answer."); return; }
    b.classList.add("ok"); $("opts").querySelectorAll("button").forEach(x => x.disabled = true);
    $("qfb").innerHTML = `<div class="fb ok"><b class="okt">Yes!</b> ${esc(q.w)}</div><div class="row end"><button type="button" id="nq">Next →</button></div>`;
    say("Correct. " + q.w); $("nq").onclick = onDone; $("nq").focus();
  };
  side();
  const f = $("opts").querySelector("button"); if (f) f.focus();
}
function askAll(list, pre, then) {
  let i = 0; const nx = () => { if (i >= list.length) return then(); const q = list[i], tag = pre + i; i++;
    qUI(q, tag, nx, `<h2>👷 Engineer's question</h2><p class="k">Question ${i} of ${list.length}</p>`); }; nx();
}

/* ---------- HUD + side panel ---------- */
function cost() { return BB.cost(cur.D, MATS); }
function hud() {
  if (!cur) return "";
  const c = cost(), over = cur.budget && c > cur.budget;
  let h = `<div class="hud"><span class="pill">${cur.e} ${esc(cur.title)}</span><span class="pill">${cur.L.e} ${esc(cur.L.n)}: ${cur.L.kn} kN</span>`;
  h += cur.budget ? `<span class="pill${over ? " warn" : ""}">💰 ${money(c)} of ${money(cur.budget)}${over ? " (over budget)" : ""}</span>` : `<span class="pill">💰 ${money(c)}</span>`;
  h += `<span class="pill">🧪 Tests: ${cur.tests.length}</span>`;
  if (cur.won) h += `<span class="pill good">✅ Mission passed</span>`;
  return h + `</div>`;
}
function matTable() {
  return `<table><tr><th>Piece</th><th>$ per m</th><th>Pull</th><th>Push (2 m)</th><th>Push (4 m)</th></tr>${MAT_ORDER.map(k => { const M = MATS[k], c2 = BB.caps(M, 2).c, c4 = BB.caps(M, 4).c;
    return `<tr><td>${M.e} ${esc(M.n)}</td><td>$${M.cost}</td><td>${M.t} kN</td><td>${c2 ? c2 + " kN" : "none"}</td><td>${c4 ? c4 + " kN" : "none"}</td></tr>`; }).join("")}</table>
<p class="k">Pull = tension, push = compression. Long pieces buckle, so they can take less push.</p>`;
}
function goalList() {
  if (!cur.M) return `<ul class="goals"><li>🎯 Free Build: no budget. Test any bridge with any load.</li></ul>`;
  const t = cur.tests.length ? cur.tests[cur.tests.length - 1] : null;
  const g1 = t ? (t.ok ? "ok" : "no") : "", g2 = t ? (t.cost <= cur.budget ? "ok" : "no") : "";
  return `<ul class="goals"><li class="${g1}">${g1 === "ok" ? "✅" : g1 ? "❌" : "🎯"} Hold ${esc(cur.L.sn)} (${cur.L.kn} kN) all the way across</li>
<li class="${g2}">${g2 === "ok" ? "✅" : g2 ? "❌" : "🎯"} Spend ${money(cur.budget)} or less</li>
<li>⭐ Lean design: pass for ${money(cur.budget * LEAN)} or less</li></ul>`;
}
function side() {
  const s = $("side");
  if (!cur) {
    s.innerHTML = `<h3>How a mission works</h3><ul><li><b>Read</b> the job and answer the engineer's questions.</li><li><b>Build</b>: tap a joint or dot, then tap where the piece ends.</li><li><b>Test</b>: the load drives across. Watch which pieces are pulled and squeezed.</li><li><b>Improve</b> the weak spots and test again.</li></ul>
<p>⭐ Hold the load within budget<br>⭐ Lean design: pass using 85% of the budget or less<br>⭐ Get 70% of the questions right the first time</p>
<p class="k">Stars earned: <b>${totalStars()} of ${MISSIONS.length * 3}</b></p>
<details><summary>Tension and compression</summary><p>Every piece in a bridge is either <b>pulled</b> (tension) or <b>squeezed</b> (compression). In a force test, pulled pieces turn <b style="color:#1d4fd8">blue</b> and squeezed pieces turn <b style="color:#e8590c">orange</b>. The darker the color, the closer that piece is to breaking.</p></details>
<details><summary>Balanced forces</summary><p>A bridge that stands still has balanced forces at every joint: the pulls and pushes add up to zero. When a piece breaks, the forces at its joints are no longer balanced, and the bridge starts to move.</p></details>
<details><summary>For teachers</summary><p><b>8.PS2.2:</b> balanced forces at every joint keep the bridge still; when a piece breaks the forces become unbalanced and the bridge moves. Students read the push or pull on every piece and the sum of forces at any joint. <b>8.PS2.1:</b> the bridge pushes down on the banks, piers and towers and they push back up with equal force (shown after each test); cables and the road pull on each other. <b>5.PS2.1:</b> gravity pulls every load and every piece down. <b>Engineering design:</b> each mission has criteria (hold the load) and a constraint (budget), and students test, find the failure point and improve.</p>
<p>The forces come from a real truss calculation: pin joints, straight pieces, and long pieces buckling at a lower push. Loads ride on two sets of wheels. Scores save to your results sheet when students are signed in, and the engineer's log goes in the written column.</p></details>`;
    return;
  }
  s.innerHTML = `<h3>${cur.e} ${esc(cur.title)}</h3><h3>Goals</h3>${goalList()}
<h3>Materials</h3>${matTable()}
${cur.M ? `<details${cur.tests.length ? "" : " open"}><summary>Hint</summary><p>${esc(cur.M.hint)}</p></details>` : ""}
<details><summary>Shapes engineers use</summary><ul><li><b>Triangles</b> can't change shape, so a truss of triangles is stiff.</li><li><b>Taller</b> trusses squeeze and pull the top and bottom less, but their pieces are longer.</li><li><b>Arches</b> push out into solid ground.</li><li><b>Cables</b> hang the road from towers. They only pull.</li></ul></details>
<details><summary>How to build</summary><ul><li>Pick a material, tap a joint or dot, then tap where the piece ends. Keep tapping to keep building from there.</li><li>Tap the same spot again to stop.</li><li>Tap a piece to change its material or remove it.</li><li>Orange squares are solid ground (banks, rock, towers, piers).</li></ul></details>`;
}

/* ---------- menu ---------- */
function menu() {
  stopAnim(); cur = null;
  const next = MISSIONS.findIndex(m => !P.stars[m.id]);
  $("stage").innerHTML = `<h2>Bridge Office</h2>
<p>Six jobs, from a footbridge over a creek to a school bus over a river. Each bridge has to <b>hold its load</b> and stay <b>within budget</b>. When you test it, you'll see which pieces are pulled and which are squeezed, and exactly where it breaks.</p>
<div class="chaps" id="chaps">${MISSIONS.map((m, i) => `<button type="button" data-m="${i}" class="${i === next ? "next" : ""}"><span class="e">${m.e}</span><b>${i + 1}. ${esc(m.t)}</b><small>${esc(m.sub)}</small><span class="stars" aria-label="${P.stars[m.id] || 0} of 3 stars">${ST_(P.stars[m.id] || 0)}</span></button>`).join("")}
<button type="button" data-m="free"><span class="e">🛠️</span><b>Free Build</b><small>Any site, any load, no budget. Try wild ideas and see what holds.</small></button></div>`;
  $("chaps").onclick = e => { const b = e.target.closest("[data-m]"); if (!b) return; if (b.dataset.m === "free") freeMenu(); else start(+b.dataset.m); };
  side();
}
function freeMenu() {
  stopAnim(); cur = null;
  const fs = P.freeSite || "creek", fl = P.freeLoad || "pickup";
  $("stage").innerHTML = `<h2>🛠️ Free Build</h2><p>Pick a place and a load. There's no budget, so try anything: tall trusses, arches, cables, or the fewest pieces that still hold.</p>
<div class="free"><label>Place<select id="fsite">${MISSIONS.map(m => `<option value="${m.id}"${m.id === fs ? " selected" : ""}>${m.e} ${esc(m.t)} (${m.site.span} m)</option>`).join("")}</select></label>
<label>Load<select id="fload">${Object.keys(LOADS).map(k => `<option value="${k}"${k === fl ? " selected" : ""}>${LOADS[k].e} ${esc(LOADS[k].n)} (${LOADS[k].kn} kN)</option>`).join("")}</select></label></div>
<div class="row end"><button type="button" class="g" id="mm">Missions</button><button type="button" id="go">Start building →</button></div>`;
  $("mm").onclick = menu;
  $("go").onclick = () => { P.freeSite = $("fsite").value; P.freeLoad = $("fload").value; saveP(); startFree(P.freeSite, P.freeLoad); };
  side(); $("go").focus();
}
function roadOf(site, m) { const D = []; for (let x = 0; x < site.span; x += site.g) D.push({ a: [x, 0], b: [x + site.g, 0], m: m || "wood", road: true }); return D; }
function newCur(o) {
  const site = Object.assign({}, o.site);
  const saved = P.designs[o.key];
  return Object.assign({ phase: "briefing", site, G: geom(site), D: saved ? JSON.parse(JSON.stringify(saved)) : roadOf(site), undo: [], tool: o.tool || "wood", pend: null, sel: null, hover: null,
    cursor: [0, 0], tests: [], first: {}, qn: 0, qc: 0, won: false }, o);
}
function start(i) {
  stopAnim(); const M = MISSIONS[i];
  cur = newCur({ M, i, key: M.id, title: M.t, e: M.e, site: M.site, L: LOADS[M.load], budget: M.budget, tool: M.start });
  $("stage").innerHTML = hud() + `<h2>${M.e} ${esc(M.t)}</h2><p>${esc(M.brief)}</p><h3>Goals</h3>${goalList()}
<div class="row end"><button type="button" class="g" id="mm">Missions</button><button type="button" id="go">Start →</button></div>`;
  $("mm").onclick = menu; $("go").onclick = () => { cur.phase = "questions"; askAll(M.pre, "pre", build); };
  side(); $("go").focus(); say(M.t + ". " + M.brief);
}
function startFree(siteId, loadId) {
  const M = MISSIONS.find(m => m.id === siteId);
  cur = newCur({ M: null, key: "free-" + siteId, title: "Free Build: " + M.t, e: "🛠️", site: M.site, L: LOADS[loadId], budget: 0, tool: "wood" });
  build();
}

/* ---------- building ---------- */
function saveDesign() { P.designs[cur.key] = cur.D; saveP(); }
function pushUndo() { cur.undo.push(JSON.stringify(cur.D)); if (cur.undo.length > 60) cur.undo.shift(); }
function pieceAt(p, tol) {
  let best = -1, bd = tol;
  cur.D.forEach((m, q) => {
    const ax = m.a[0], ay = m.a[1], bx = m.b[0], by = m.b[1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    const t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / L2));
    const d = Math.hypot(p[0] - ax - t * dx, p[1] - ay - t * dy);
    if (t > .12 && t < .88 && d < bd) { bd = d; best = q; }
  });
  return best;
}
function snap(p) { const g = cur.site.g; return [Math.round(p[0] / g) * g, Math.round(p[1] / g) * g]; }
function where(m) {
  const cx = (m.a[0] + m.b[0]) / 2, cy = (m.a[1] + m.b[1]) / 2, s = cur.site.span;
  const lr = cx < s * .2 ? "near the left bank" : cx > s * .8 ? "near the right bank" : cx < s * .4 ? "on the left side" : cx > s * .6 ? "on the right side" : "in the middle";
  const ud = m.road ? "road piece" : Math.abs(m.a[0] - m.b[0]) < 1e-9 ? "post" : Math.abs(m.a[1] - m.b[1]) < 1e-9 ? (cy > 0 ? "top piece" : "bottom piece") : "slanted piece";
  return `${ud} ${lr}`;
}
function pieceInfo(q) {
  const m = cur.D[q], M = MATS[m.m], L = len(m.a, m.b), c = BB.caps(M, L);
  return `<b>${M.e} ${esc(M.n)}</b>, ${fmtL(L)} long, ${money(M.cost * L)}. It can take ${M.t} kN of pull${c.c ? ` and ${Math.round(c.c)} kN of push` : " and no push at all"}.${m.road ? " This is a road piece." : ""}`;
}
function tryPlace(a, b) {
  const s = cur.site, M = MATS[cur.tool], L = len(a, b);
  if (same(a, b)) return "stop";
  if (!allowedPt(s, b)) return "You can't attach a piece there. Use a dot, a joint or an orange square.";
  if (isAnchor(s, a) && isAnchor(s, b)) return "Both ends are on solid ground already. Connect to a joint over the gap.";
  if (L > M.maxL + 1e-9) return `A ${M.n.toLowerCase()} can be at most ${M.maxL} m long. This one would be ${fmtL(L)}. Pick a closer spot${cur.tool === "wood" ? ", or use steel or a cable" : ""}.`;
  if (cur.D.some(m => (same(m.a, a) && same(m.b, b)) || (same(m.a, b) && same(m.b, a)))) return "There's already a piece there. Tap it to change it.";
  if (a[1] === 0 && b[1] === 0 && a[1] === b[1]) return "That's the road. Tap a road piece to change its material.";
  pushUndo(); cur.D.push({ a: a.slice(), b: b.slice(), m: cur.tool }); saveDesign();
  return "ok";
}
function build() {
  stopAnim(); cur.phase = "building"; cur.pend = null; cur.view = null;
  const G = cur.G;
  $("stage").innerHTML = hud() + `<div class="tools" role="group" aria-label="Materials">${MAT_ORDER.map(k => `<button type="button" class="mat" data-t="${k}" aria-pressed="${cur.tool === k}">${MATS[k].e} ${esc(MATS[k].n)} <small>$${MATS[k].cost}/m</small></button>`).join("")}
<span class="sp"></span><button type="button" class="g" id="undo">↩ Undo</button><button type="button" class="g" id="clr">Clear</button></div>
<div class="scenebox"><svg class="scene" id="scene" viewBox="0 0 ${G.W} ${G.H}" tabindex="0" role="application" aria-label="Bridge building area. Use the arrow keys to move, Enter to place a piece, N to pick a piece, Delete to remove it."><g>${drawSite(cur.site, G)}</g><g id="dyn"></g></svg></div>
<p class="status" id="status" aria-live="polite"></p><div id="selbox"></div>
<p class="keys">Keys: arrows move the gold ring, Enter starts or ends a piece, Esc stops, N picks a piece, Delete removes it, 1 2 3 pick wood, steel or cable.</p>
<div class="row end"><button type="button" class="g" id="mm">${cur.M ? "Missions" : "Free Build menu"}</button><button type="button" id="test">🚚 Test with ${esc(cur.L.sn)}</button></div>
${logTable()}`;
  document.querySelectorAll(".tools .mat").forEach(b => b.onclick = () => setTool(b.dataset.t));
  $("undo").onclick = () => { if (!cur.undo.length) return say("Nothing to undo."); cur.D = JSON.parse(cur.undo.pop()); cur.sel = null; saveDesign(); refresh("Undone."); };
  $("clr").onclick = () => { if (cur.D.every(m => m.road)) return; pushUndo(); cur.D = cur.D.filter(m => m.road); cur.sel = null; cur.pend = null; saveDesign(); refresh("Cleared. The road is still there. Undo brings your pieces back."); };
  $("mm").onclick = () => cur.M ? menu() : freeMenu();
  $("test").onclick = runTest;
  const sv = $("scene");
  sv.addEventListener("pointerdown", onDown); sv.addEventListener("pointermove", onMove); sv.addEventListener("pointerup", onUp);
  sv.addEventListener("pointerleave", () => { cur.hover = null; drawBuild(); });
  sv.addEventListener("keydown", onKey);
  refresh(statusIdle());
  side();
}
function setTool(k) { cur.tool = k; document.querySelectorAll(".tools .mat").forEach(b => b.setAttribute("aria-pressed", b.dataset.t === k)); refresh(`${MATS[k].n}: ${MATS[k].tip}`); }
function statusIdle() { return `Tap a joint, dot or orange square to start a <b>${esc(MATS[cur.tool].n.toLowerCase())}</b>. Tap a piece to change or remove it.`; }
function refresh(msg) {
  if (msg !== undefined) $("status").innerHTML = msg;
  const h = document.querySelector(".hud"); if (h) h.outerHTML = hud();
  drawBuild(); selPanel(); side();
}
function drawBuild() {
  const G = cur.G, s = cur.site; let g = drawGrid(s, G) + drawAnchors(s, G);
  cur.D.forEach((m, q) => { g += drawPiece(G, m, m.a, m.b, { sel: cur.sel === q }); });
  const J = {}; cur.D.forEach(m => [m.a, m.b].forEach(p => { if (!isAnchor(s, p)) J[KEY(p)] = p; }));
  Object.values(J).forEach(p => { g += drawJoint(G, p); });
  if (cur.pend) {
    const t = cur.hover || cur.cursor, L = len(cur.pend, t), ok = L <= MATS[cur.tool].maxL + 1e-9 && allowedPt(s, t);
    if (!same(t, cur.pend)) g += `<line x1="${G.px(cur.pend[0])}" y1="${G.py(cur.pend[1])}" x2="${G.px(t[0])}" y2="${G.py(t[1])}" stroke="${ok ? "#2e9d52" : "#d01f1f"}" stroke-width="${SC * .14}" stroke-dasharray="6 5" stroke-linecap="round"/>
<text x="${(G.px(cur.pend[0]) + G.px(t[0])) / 2}" y="${(G.py(cur.pend[1]) + G.py(t[1])) / 2 - 8}" text-anchor="middle" font-size="${SC * .6}" font-family="Lexend,sans-serif" font-weight="600" fill="${ok ? "#14501d" : "#8a1010"}" stroke="#fff" stroke-width="3" paint-order="stroke">${fmtL(L)}</text>`;
    g += `<circle cx="${G.px(cur.pend[0])}" cy="${G.py(cur.pend[1])}" r="${SC * .34}" fill="#f2b632" stroke="#7a5600" stroke-width="2"/>`;
  }
  const hv = cur.hover; if (hv && allowedPt(s, hv)) g += `<circle cx="${G.px(hv[0])}" cy="${G.py(hv[1])}" r="${SC * .3}" fill="none" stroke="#2e9d52" stroke-width="2.5"/>`;
  if (cur.kb) g += `<circle cx="${G.px(cur.cursor[0])}" cy="${G.py(cur.cursor[1])}" r="${SC * .42}" fill="none" stroke="#f2b632" stroke-width="4"/>`;
  $("dyn").innerHTML = g;
}
function selPanel() {
  const box = $("selbox"); if (!box) return;
  if (cur.sel === null || !cur.D[cur.sel]) { box.innerHTML = ""; cur.sel = null; return; }
  const q = cur.sel, m = cur.D[q];
  box.innerHTML = `<div class="selbox"><p>${pieceInfo(q)}</p><div class="row">${MAT_ORDER.filter(k => k !== m.m && !(m.road && k === "cable")).map(k => `<button type="button" class="g" data-sw="${k}">Change to ${MATS[k].e} ${esc(MATS[k].n.toLowerCase())}</button>`).join("")}
${m.road ? "" : `<button type="button" class="g" id="rm">🗑 Remove</button>`}<button type="button" class="g" id="cl">Close</button></div></div>`;
  box.querySelectorAll("[data-sw]").forEach(b => b.onclick = () => {
    const k = b.dataset.sw, L = len(m.a, m.b);
    if (L > MATS[k].maxL + 1e-9) return say(`Too long for a ${MATS[k].n.toLowerCase()}: at most ${MATS[k].maxL} m.`), $("status").innerHTML = `A ${esc(MATS[k].n.toLowerCase())} can be at most ${MATS[k].maxL} m long.`;
    pushUndo(); m.m = k; saveDesign(); refresh(`Changed to ${esc(MATS[k].n.toLowerCase())}.`); say("Changed to " + MATS[k].n);
  });
  if ($("rm")) $("rm").onclick = () => removeSel();
  $("cl").onclick = () => { cur.sel = null; refresh(statusIdle()); };
}
function removeSel() {
  if (cur.sel === null) return; const m = cur.D[cur.sel];
  if (m.road) { $("status").innerHTML = "The road has to stay. You can change it to steel."; return; }
  pushUndo(); cur.D.splice(cur.sel, 1); cur.sel = null; saveDesign(); refresh("Piece removed."); say("Piece removed.");
}
function worldOf(e) {
  const sv = $("scene"), pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const q = pt.matrixTransform(sv.getScreenCTM().inverse()), G = cur.G;
  return [q.x / SC + G.X0, G.Ytop - q.y / SC];
}
function nearPt(w) {
  const s = cur.site, p = snap(w);
  if (allowedPt(s, p) && len(p, w) < s.g * .75) return p;
  /* try neighbours (for orange squares on walls and towers) */
  let best = null, bd = s.g * .75;
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const c = [p[0] + dx * s.g, p[1] + dy * s.g]; const d = len(c, w); if (allowedPt(s, c) && d < bd) { bd = d; best = c; } }
  return best;
}
let down = null;
function onDown(e) {
  if (cur.phase !== "building") return;
  cur.kb = false; e.preventDefault();
  try { $("scene").setPointerCapture(e.pointerId); } catch (x) {}
  const w = worldOf(e), p = nearPt(w);
  const pq = cur.pend ? -1 : pieceAt(w, .45);
  const jointClose = p && len(p, w) < .55;
  if (!cur.pend && pq >= 0 && !jointClose) { cur.sel = pq; down = null; refresh(`Picked a ${where(cur.D[pq])}.`); say("Picked a " + where(cur.D[pq])); return; }
  down = { p, w, moved: false, started: false };
  if (!cur.pend && p) { cur.pend = p; cur.sel = null; down.started = true; refresh(`Now tap or drag to where the piece ends (up to ${MATS[cur.tool].maxL} m).`); }
}
function onMove(e) {
  if (cur.phase !== "building") return;
  const w = worldOf(e), p = nearPt(w);
  if (down && len(w, down.w) > .6) down.moved = true;
  if (!cur.hover || !p || !same(cur.hover, p)) { cur.hover = p; drawBuild(); }
}
function onUp(e) {
  if (cur.phase !== "building" || !down) return;
  const w = worldOf(e), p = nearPt(w), d = down; down = null;
  if (!cur.pend) return;
  if (d.started && !d.moved) return; /* first tap of tap-tap */
  if (!p) { refresh("Pick a dot, joint or orange square for the other end."); return; }
  place(p);
}
function place(p) {
  const r = tryPlace(cur.pend, p);
  if (r === "stop") { cur.pend = null; refresh(statusIdle()); say("Stopped."); return; }
  if (r !== "ok") { refresh(r); say(r); return; }
  const m = cur.D[cur.D.length - 1];
  cur.pend = p;
  refresh(`Added a ${fmtL(len(m.a, m.b))} ${esc(MATS[m.m].n.toLowerCase())} (${money(MATS[m.m].cost * len(m.a, m.b))}). Keep tapping to build from here, or tap this joint again to stop.`);
  say(`Added a ${fmtL(len(m.a, m.b))} ${MATS[m.m].n}.`);
}
function onKey(e) {
  if (cur.phase !== "building") return;
  const s = cur.site, k = e.key; let used = true;
  if (k.startsWith("Arrow")) {
    cur.kb = true; const c = cur.cursor.slice();
    if (k === "ArrowLeft") c[0] -= s.g; if (k === "ArrowRight") c[0] += s.g; if (k === "ArrowUp") c[1] += s.g; if (k === "ArrowDown") c[1] -= s.g;
    c[0] = Math.max(0, Math.min(s.span, c[0])); c[1] = Math.max(s.ymin, Math.min(s.ymax, c[1]));
    cur.cursor = c; cur.hover = null;
    const ok = allowedPt(s, c), txt = `${c[0]} meters across, ${c[1] === 0 ? "at road level" : Math.abs(c[1]) + " meters " + (c[1] > 0 ? "above" : "below") + " the road"}${isAnchor(s, c) ? ", solid ground" : ok ? "" : ", can't build here"}`;
    drawBuild(); $("status").innerHTML = esc(txt) + (cur.pend ? `. Piece length ${fmtL(len(cur.pend, c))}.` : "."); say(txt);
  } else if (k === "Enter" || k === " ") {
    cur.kb = true; const c = cur.cursor;
    if (!cur.pend) { if (!allowedPt(s, c)) { say("You can't start a piece here."); $("status").textContent = "You can't start a piece here."; } else { cur.pend = c.slice(); cur.sel = null; refresh("Piece started. Move the gold ring to where it ends and press Enter."); say("Piece started."); } }
    else place(c.slice());
  } else if (k === "Escape") { cur.pend = null; cur.sel = null; refresh(statusIdle()); say("Stopped."); }
  else if (k === "n" || k === "N" || k === "p" || k === "P") {
    if (!cur.D.length) return; const dir = (k === "p" || k === "P") ? -1 : 1;
    cur.sel = cur.sel === null ? (dir > 0 ? 0 : cur.D.length - 1) : (cur.sel + dir + cur.D.length) % cur.D.length;
    const m = cur.D[cur.sel]; refresh(`Picked a ${where(m)}.`); say(`Picked a ${where(m)}: ${MATS[m.m].n}, ${fmtL(len(m.a, m.b))}. Press Delete to remove it.`);
  } else if (k === "Delete" || k === "Backspace") removeSel();
  else if (k === "1" || k === "2" || k === "3") setTool(MAT_ORDER[+k - 1]);
  else used = false;
  if (used) e.preventDefault();
}

/* ---------- the load test ---------- */
function logTable() {
  if (!cur.tests.length) return "";
  return `<h3>Test log</h3><div class="logw"><table class="log"><tr><th>#</th><th>Cost</th><th>Result</th><th>Busiest piece</th></tr>${cur.tests.map((t, i) => `<tr><td>${i + 1}</td><td>${money(t.cost)}</td><td>${t.ok ? (t.cost <= (cur.budget || Infinity) ? "✅ Held" : "⚠ Held, over budget") : t.fold ? "❌ Folded" : "❌ Broke"}</td><td>${t.peak ? Math.round(t.peak * 100) + "%" : ""}</td></tr>`).join("")}</table></div>`;
}
function runTest() {
  const s = cur.site, D = cur.D, V = cur.L;
  const R = BB.test(s, D, MATS, V);
  const c = cost();
  const fold = R.events.some(e => e.type === "collapse" && !e.road && !R.events.some(b => b.type === "break"));
  cur.tests.push({ ok: R.ok, cost: c, peak: R.ok ? R.peak.r : null, fold });
  cur.R = R; cur.phase = "testing"; cur.sel = null; cur.pend = null;
  testScreen();
}
/* timeline: frames by front-wheel position (self-weight at 0 and at the far end) */
function timeline(R) {
  const T = []; R.frames.forEach(f => T.push(Object.assign({}, f, { x: f.x === null ? 0 : f.x })));
  if (!R.events.some(e => e.type === "collapse") && T.length) T.push(Object.assign({}, T[T.length - 1], { x: cur.site.span + cur.L.wb }));
  return T;
}
function frameAt(T, x) {
  if (!T.length) return null;
  if (x <= T[0].x) return T[0];
  for (let i = 0; i < T.length - 1; i++) if (x <= T[i + 1].x) {
    const A = T[i], B = T[i + 1], t = (x - A.x) / ((B.x - A.x) || 1);
    if (Object.keys(B.broken).length !== Object.keys(A.broken).length) return t < 1 ? A : B;
    const F = {}, r = {}, d = {};
    Object.keys(A.F).forEach(q => { F[q] = A.F[q] + ((B.F[q] ?? A.F[q]) - A.F[q]) * t; const m = cur.D[q], cp = BB.caps(MATS[m.m], len(m.a, m.b)); r[q] = BB.ratioOf({ cap: cp, cable: m.m === "cable" }, F[q]); });
    Object.keys(A.d).forEach(k => { const a = A.d[k], b = B.d[k] || a; d[k] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; });
    return { x, F, r, d, slack: t < .5 ? A.slack : B.slack, broken: A.broken, R: t < .5 ? A.R : B.R };
  }
  return T[T.length - 1];
}
function dispScale(T) {
  let mx = 0; T.forEach(f => Object.values(f.d).forEach(v => { mx = Math.max(mx, Math.hypot(v[0], v[1])); }));
  return mx > 1e-6 ? Math.min(80, .6 / mx) : 1;
}
/* where the deck is under road position x, using drawn joint spots */
function roadY(pos, x) {
  const s = cur.site; if (x <= 0 || x >= s.span) return [x, 0];
  const x0 = Math.min(s.span - s.g, Math.floor(x / s.g) * s.g), t = (x - x0) / s.g;
  const A = pos(KEY([x0, 0])), B = pos(KEY([x0 + s.g, 0]));
  return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
}
function drawTest(st) {
  /* st: {fr, pos(k), xf, broken, falling:[], hl, splash, veh:[R,F] | null, wob:[]} */
  const G = cur.G, s = cur.site; let g = drawAnchors(s, G);
  const one = (m, q) => {
    if (st.broken && st.broken[q]) { if (st.hl === q) g += `<line x1="${G.px(m.a[0])}" y1="${G.py(m.a[1])}" x2="${G.px(m.b[0])}" y2="${G.py(m.b[1])}" stroke="#ff2d2d" stroke-width="${SC * .2}" stroke-dasharray="8 6" opacity=".8"/>`; return; }
    const f = st.fr && st.fr.F[q] !== undefined ? { f: st.fr.F[q], r: st.fr.r[q] || 0, slack: st.fr.slack && st.fr.slack[q] } : null;
    g += drawPiece(G, m, st.pos(KEY(m.a)), st.pos(KEY(m.b)), { force: st.force === false ? null : f, hl: st.hl === q, sel: st.sel === q });
  };
  cur.D.forEach((m, q) => { if (m.road) one(m, q); });
  if (st.veh) g += drawLoad(G, cur.L.kind, st.veh[0], st.veh[1], cur.L.wb);
  cur.D.forEach((m, q) => { if (!m.road) one(m, q); });
  (st.falling || []).forEach(fp => { g += drawPiece(G, cur.D[fp.q], fp.A, fp.B, { hl: true }); });
  const J = {}; cur.D.forEach((m, q) => { if (st.broken && st.broken[q]) return; [m.a, m.b].forEach(p => { if (!isAnchor(s, p)) J[KEY(p)] = p; }); });
  const wob = {}; (st.wob || []).forEach(p => { wob[KEY(p)] = 1; });
  Object.keys(J).forEach(k => { g += drawJoint(G, st.pos(k), { bad: wob[k], big: st.joint === k }); });
  if (st.arrows) g += st.arrows;
  if (st.splash) g += drawSplash(G, st.splash[0], st.splash[1], st.splash[2]);
  $("dyn").innerHTML = g;
}
function testScreen() {
  stopAnim(); const G = cur.G, R = cur.R;
  $("stage").innerHTML = hud() + `<h2>🚚 Load test: ${esc(cur.L.n)}</h2>
<div class="legend" aria-hidden="true"><span><i style="background:#1d4fd8"></i>Pulled (tension)</span><span><i style="background:#e8590c"></i>Squeezed (compression)</span><span><i style="background:#c92a2a"></i>Over 90% of its strength</span><span><i style="background:repeating-linear-gradient(90deg,#888 0 4px,transparent 4px 8px)"></i>Slack cable</span></div>
<div class="scenebox"><svg class="scene view" id="scene" viewBox="0 0 ${G.W} ${G.H}" role="img" aria-label="The load test"><g>${drawSite(cur.site, G)}</g><g id="dyn"></g></svg></div>
<p class="status" id="status" aria-live="polite">Here comes ${esc(cur.L.sn)}…</p>
<div id="after"></div>`;
  side();
  const T = timeline(R), sc = dispScale(T); cur.T = T; cur.sc = sc;
  const posOf = fr => k => { const [x, y] = k.split(",").map(Number), d = fr && fr.d[k]; return d ? [x + d[0] * sc, y + d[1] * sc] : [x, y]; };
  const ev = R.events.slice(), V = cur.L, s = cur.site;
  const colE = ev.find(e => e.type === "collapse");
  let xf = -1.5, stopAt = !colE ? s.span + V.wb + 1.5 : (colE.x === null ? -1.5 : colE.x);
  const speed = Math.max(3, (s.span + V.wb + 3) / 5.5);
  let last = performance.now(), pause = 0, falling = [], doneBreaks = {};
  const vehAt = (pos, x) => [roadY(pos, x - V.wb), roadY(pos, x)];
  const step = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (pause > 0) pause -= dt; else xf = Math.min(stopAt, xf + speed * dt);
    /* breaks that happen at or before this spot */
    ev.forEach((e, i) => {
      if (e.type !== "break" || doneBreaks[i]) return;
      const ex = e.x === null ? -1.5 : e.x;
      if (xf >= ex - 1e-9) { doneBreaks[i] = 1; pause = .7; const m = cur.D[e.q]; falling.push({ q: e.q, A: m.a.slice(), B: m.b.slice(), v: 0 });
        $("status").innerHTML = `💥 A ${esc(where(m))} broke!`; say("A piece broke!"); }
    });
    falling.forEach(f => { f.v += 9.8 * dt; f.A[1] -= f.v * dt; f.B[1] -= f.v * dt; });
    falling = falling.filter(f => f.A[1] > cur.G.Ybot - 2);
    const fr = frameAt(T, Math.max(0, xf)), broken = {};
    Object.keys(doneBreaks).forEach(i => { broken[ev[i].q] = 1; });
    const pos = posOf(fr);
    drawTest({ fr, pos, broken, falling, veh: xf > -V.wb - 9 ? vehAt(pos, xf) : null });
    if (xf >= stopAt - 1e-9 && pause <= 0) {
      const col = ev.find(e => e.type === "collapse");
      if (col) return collapse(col, fr, pos, xf, broken);
      return results();
    }
    anim = requestAnimationFrame(step);
  };
  if (RM) {
    const col = ev.find(e => e.type === "collapse");
    if (col) { const fr = frameAt(T, Math.max(0, col.x || 0)); return collapse(col, fr, posOf(fr), col.x === null ? -1.5 : col.x, col.broken, true); }
    return results();
  }
  anim = requestAnimationFrame(step);
}
/* The bridge has stopped holding: let gravity pull it down (pieces keep their lengths; cables only pull). */
function collapse(ev, fr, pos, xf, broken, instant) {
  const s = cur.site, V = cur.L, G = cur.G;
  const N = {}, keys = [];
  cur.D.forEach((m, q) => { if (broken[q]) return; [m.a, m.b].forEach(p => { const k = KEY(p); if (!N[k]) { const P0 = pos(k); N[k] = { p: P0.slice(), o: P0.slice(), fix: isAnchor(s, p) }; keys.push(k); } }); });
  const C = []; cur.D.forEach((m, q) => { if (broken[q]) return; C.push({ a: KEY(m.a), b: KEY(m.b), L: len(m.a, m.b), cab: m.m === "cable", road: m.road, q }); });
  /* the load: each set of wheels rides its road piece, or falls on its own */
  const W = [xf - V.wb, xf].map(x => {
    if (x <= 0 || x >= s.span) return { bank: true, p: [Math.min(Math.max(x, -6), s.span + 6), 0] };
    const x0 = Math.min(s.span - s.g, Math.floor(x / s.g) * s.g), c = C.find(c => c.road && c.a === KEY([x0, 0]) && c.b === KEY([x0 + s.g, 0]));
    const p = roadY(pos, x);
    return c ? { c, t: (x - x0) / s.g, p } : { p: p.slice(), o: p.slice() };
  });
  W.forEach(w => { if (!w.bank && !w.c) w.o = w.p.slice(); });
  const wob = ev.wob || [];
  const gdt = 1 / 60, gy = 9.8 * gdt * gdt;
  let t = 0, splash = null; const fall = []; broken = Object.assign({}, broken);
  /* a joint held only by two pieces in a straight line can't be held up at all: one of them pulls loose */
  (ev.wob || []).forEach(p => {
    const k = KEY(p), at = C.filter(c => !c.gone && (c.a === k || c.b === k));
    if (at.length !== 2) return;
    const o = at.map(c => (c.a === k ? c.b : c.a).split(",").map(Number)), u = [o[0][0] - p[0], o[0][1] - p[1]], v = [o[1][0] - p[0], o[1][1] - p[1]];
    if (Math.abs(u[0] * v[1] - u[1] * v[0]) > 1e-6) return;
    const c = at[0]; c.gone = true; broken[c.q] = 1;
  });
  const hadBreak = Object.keys(broken).length > 0;
  $("status").innerHTML = ev.road ? "💥 A road piece broke, so the road has a gap!" : hadBreak ? "💥 Without the broken piece, the rest of the bridge can't hold up." : ev.wob && ev.wob.length ? "⚠ The bridge folded: some joints can move without stretching or squeezing any piece." : "⚠ The bridge can't hold itself up anymore.";
  say($("status").textContent);
  const tick = () => {
    keys.forEach(k => { const n = N[k]; if (n.fix) return; const vx = (n.p[0] - n.o[0]) * .99, vy = (n.p[1] - n.o[1]) * .99; n.o = n.p.slice(); n.p[0] += vx; n.p[1] += vy - gy; });
    /* the load presses its road piece down */
    W.forEach(w => { if (!w.c) return; const A = N[w.c.a], B = N[w.c.b]; if (!A.fix) A.p[1] -= gy * 2.5 * (1 - w.t); if (!B.fix) B.p[1] -= gy * 2.5 * w.t; });
    W.forEach(w => { if (w.bank || w.c) return; const vx = (w.p[0] - w.o[0]) * .99, vy = (w.p[1] - w.o[1]) * .99; w.o = w.p.slice(); w.p[0] += vx; w.p[1] += vy - gy; });
    for (let it = 0; it < 8; it++) {
      C.forEach(c => {
        if (c.gone) return;
        const A = N[c.a], B = N[c.b], dx = B.p[0] - A.p[0], dy = B.p[1] - A.p[1], d = Math.hypot(dx, dy) || 1e-6, e = (d - c.L) / d * .45;
        if (c.cab && e < 0) return;
        const wa = A.fix ? 0 : 1, wb = B.fix ? 0 : 1, tw = wa + wb; if (!tw) return;
        A.p[0] += dx * e * wa / tw; A.p[1] += dy * e * wa / tw; B.p[0] -= dx * e * wb / tw; B.p[1] -= dy * e * wb / tw;
      });
      const free = W.filter(w => !w.bank && !w.c);
      if (free.length) {
        const A = W[0], B = W[1], pa = A.c ? lerpC(A) : A.p, pb = B.c ? lerpC(B) : B.p;
        const dx = pb[0] - pa[0], dy = pb[1] - pa[1], d = Math.hypot(dx, dy) || 1e-6, e = (d - V.wb) / d;
        const wa = free.includes(A) ? 1 : 0, wb2 = free.includes(B) ? 1 : 0, tw = wa + wb2;
        if (wa) { A.p[0] += dx * e * wa / tw; A.p[1] += dy * e * wa / tw; }
        if (wb2) { B.p[0] -= dx * e * wb2 / tw; B.p[1] -= dy * e * wb2 / tw; }
      }
      const floor = p => { if (p[1] < G.bed) p[1] = G.bed; if (p[1] < -0.05) { if (p[0] < .1) p[0] = .1; if (p[0] > s.span - .1) p[0] = s.span - .1; } };
      keys.forEach(k => { if (!N[k].fix) floor(N[k].p); });
      W.forEach(w => { if (!w.bank && !w.c) floor(w.p); });
    }
    /* pieces stretched too far tear loose and fall */
    C.forEach(c => {
      if (c.gone) return; const A = N[c.a].p, B = N[c.b].p, d = len(A, B);
      if (d > c.L * 1.02) { c.gone = true; broken[c.q] = 1; fall.push({ q: c.q, A: A.slice(), B: B.slice(), v: 0 });
        W.forEach(w => { if (w.c === c) { const p = lerpC(w); w.c = null; w.p = p.slice(); w.o = p.slice(); } }); }
    });
    fall.forEach(f => { f.v += 9.8 * gdt; f.A[1] = Math.max(G.bed, f.A[1] - f.v * gdt); f.B[1] = Math.max(G.bed, f.B[1] - f.v * gdt); });
    t += gdt;
    const wp = W.map(w => w.c ? lerpC(w) : w.p);
    if (!splash && wp.some(p => p[1] < s.water)) splash = [wp[1][0], s.water, 0];
    if (splash) splash[2] = Math.min(1, splash[2] + gdt * .9);
  };
  function lerpC(w) { const A = N[w.c.a].p, B = N[w.c.b].p; return [A[0] + (B[0] - A[0]) * w.t, A[1] + (B[1] - A[1]) * w.t]; }
  const posN = k => N[k] ? N[k].p : k.split(",").map(Number);
  const frame = () => { drawTest({ fr: null, force: false, pos: posN, broken, falling: fall, veh: W.map(w => w.c ? lerpC(w) : w.p), splash, wob }); };
  if (instant) { for (let i = 0; i < 150; i++) tick(); frame(); return results(); }
  let lastT = performance.now(), acc = 0;
  const loop = now => { acc += Math.min(.05, (now - lastT) / 1000); lastT = now; while (acc >= gdt) { tick(); acc -= gdt; } frame(); if (t < 2.6) anim = requestAnimationFrame(loop); else { anim = null; results(); } };
  anim = requestAnimationFrame(loop);
}
function busiest(R) {
  if (!R.peak || R.peak.q < 0) return null;
  const m = cur.D[R.peak.q];
  return { m, q: R.peak.q, f: R.peak.f, r: R.peak.r };
}
function thirdLaw(T) {
  if (!T.length) return "";
  const mid = (cur.site.span + cur.L.wb) / 2, fr = frameAt(T, mid), s = cur.site;
  if (!fr || !fr.R) return "";
  const list = [];
  Object.keys(fr.R).forEach(k => { const v = fr.R[k]; if (Math.abs(v[1]) > .5 || Math.abs(v[0]) > .5) list.push([k, v]); });
  const nm = k => { const [x, y] = k.split(",").map(Number); return x === 0 ? (y > 0 ? "left tower" : y < 0 ? "left rock wall" : "left bank") : x === s.span ? (y > 0 ? "right tower" : y < 0 ? "right rock wall" : "right bank") : "middle pier"; };
  const groups = {}; list.forEach(([k, v]) => { const n = nm(k); groups[n] = groups[n] || [0, 0]; groups[n][0] += v[0]; groups[n][1] += v[1]; });
  const parts = Object.keys(groups).map(n => { const v = groups[n], up = v[1], side = v[0], vb = n.includes("tower") ? "pulls" : "pushes";
    return `<li><b>${n[0].toUpperCase() + n.slice(1)}:</b> the bridge ${vb} ${up >= 0 ? "down" : "up"} on it with ${kn(up)}, and it ${vb} ${up >= 0 ? "up" : "down"} on the bridge with ${kn(up)}${Math.abs(side) > 1 ? `, plus ${kn(side)} sideways` : ""}.</li>`; });
  return `<p class="k" style="margin-bottom:0">🤝 Newton's third law, with the load in the middle (equal and opposite):</p><ul class="k" style="margin-top:2px">${parts.join("")}</ul>`;
}
function results() {
  stopAnim();
  const R = cur.R, t = cur.tests[cur.tests.length - 1], s = cur.site, T = cur.T;
  const over = cur.budget && t.cost > cur.budget, pass = R.ok && !over;
  let html = "";
  if (R.ok) {
    const b = busiest(R);
    html += `<div class="fb ${pass ? "ok" : "no"}"><p class="big">${pass ? "✅ It held!" : "⚠ It held, but it's over budget"}</p><p>${esc(cur.L.sn[0].toUpperCase() + cur.L.sn.slice(1))} made it across. Cost: <b>${money(t.cost)}</b>${cur.budget ? ` of ${money(cur.budget)}` : ""}.</p>
${b ? `<p>Busiest piece: a ${esc(MATS[b.m.m].n.toLowerCase())} (${esc(where(b.m))}), ${b.f >= 0 ? "pulled" : "squeezed"} with ${kn(b.f)}. That's <b>${Math.round(b.r * 100)}%</b> of what it can take.</p>` : ""}
${over ? `<p>Find pieces that are barely working (light colors) and make them wood or remove them, then test again.</p>` : ""}</div>`;
  } else {
    const br = R.events.find(e => e.type === "break"), col = R.events.find(e => e.type === "collapse");
    if (br) {
      const m = cur.D[br.q], squeezed = br.f < 0, L = len(m.a, m.b);
      const why = squeezed ? (MATS[m.m].c && BB.caps(MATS[m.m], L).c < MATS[m.m].c - .5 ? ` A ${fmtL(L)} piece buckles easily: shorter pieces or steel can take more push.` : " Steel, a shorter piece, or a taller truss would spread the push.") : " Steel, a cable, or a taller truss would help.";
      html += `<div class="fb no"><p class="big">❌ It broke</p><p>${br.x === null ? "Before the load even rolled on, the bridge's own weight broke" : `When the front wheels were ${br.x} m across, the force broke`} a <b>${esc(MATS[m.m].n.toLowerCase())}</b> (${esc(where(m))}). It was ${squeezed ? "squeezed" : "pulled"} with <b>${kn(br.f)}</b>, but it can take only ${kn(br.cap)} of ${squeezed ? "push" : "pull"}.${esc(why)}</p>
<p>Once a piece breaks, the forces at its joints are unbalanced, so the bridge moves. The red piece shows where it broke.</p></div>`;
      cur.hlq = br.q;
      if (R.events.some(e => e.type === "collapse")) { const G = cur.G; $("dyn").insertAdjacentHTML("beforeend", `<line x1="${G.px(m.a[0])}" y1="${G.py(m.a[1])}" x2="${G.px(m.b[0])}" y2="${G.py(m.b[1])}" stroke="#ff2d2d" stroke-width="${SC * .2}" stroke-dasharray="8 6" opacity=".85"/>`); }
    } else if (col) {
      html += `<div class="fb no"><p class="big">❌ It folded</p><p>${col.wob && col.wob.length ? "The red circles are joints that can move without stretching or squeezing any piece. Nothing pushes back on them, so the forces there are unbalanced and they move." : "Some joints are not held in place."} Add pieces so every joint is part of a triangle, and connect it to solid ground.</p></div>`;
      cur.hlq = null;
    }
  }
  const scrub = T.length > 1 ? `<div class="scrub"><label for="scr">Load position</label><input type="range" id="scr" min="0" max="${T.length - 1}" step="1" value="${Math.min(T.length - 1, Math.round((T.length - 1) / 2))}"><span id="scrl"></span></div>` : "";
  html += `${R.ok ? thirdLaw(T) : ""}${scrub}<p class="k">${T.length ? `Bending is shown ${Math.round(cur.sc)}× bigger so you can see it. ` : ""}${T.length > 1 ? "Slide to move the load. Tap a piece to read its force, or tap a joint to see that its forces add up to zero." : ""}</p>
<div id="insp"></div><div class="row end"><button type="button" class="g" id="again">▶ Watch again</button><button type="button" id="back">🔧 Back to building</button>${pass && cur.M ? `<button type="button" id="fin">Finish mission ⭐</button>` : ""}</div>`;
  $("after").innerHTML = html;
  const firstHeld = R.ok;
  $("again").onclick = testScreen; $("back").onclick = build;
  if ($("fin")) $("fin").onclick = finish;
  if (R.ok) say(pass ? "It held! Cost " + money(t.cost) : "It held, but it's over budget.");
  else say($("after").querySelector(".fb").textContent.slice(0, 220));
  cur.insp = null;
  if (T.length > 1 && $("scr")) {
    const show = () => { const fr = T[+$("scr").value]; $("scrl").textContent = fr.x === 0 ? "No load (own weight only)" : `Front wheels ${fr.x} m across`; viewFrame(fr); };
    $("scr").oninput = show; if (R.ok || !R.events.some(e => e.type === "collapse")) show(); else $("scrl").textContent = "Slide to see the forces before it fell";
    const sv = $("scene"); sv.onpointerdown = e => inspect(e);
  } else if (T.length === 1 && !R.events.some(e => e.type === "collapse")) viewFrame(T[0]);
  if (!R.ok && R.events.some(e => e.type === "collapse") && T.length <= 1) { /* keep the fallen picture */ }
  side();
  const fb = $("back"); if (fb) fb.focus({ preventScroll: true });
  if (cur.M) { const h = document.querySelector(".hud"); if (h) h.outerHTML = hud(); }
  void firstHeld;
}
function viewFrame(fr) {
  const sc = cur.sc, pos = k => { const [x, y] = k.split(",").map(Number), d = fr.d[k]; return d ? [x + d[0] * sc, y + d[1] * sc] : [x, y]; };
  const V = cur.L, xf = fr.x === 0 ? -1.5 : fr.x;
  cur.vfr = fr; cur.vpos = pos;
  let arrows = "";
  if (cur.insp && cur.insp.joint) arrows = jointArrows(fr, pos, cur.insp.joint);
  drawTest({ fr, pos, broken: fr.broken, hl: cur.hlq, sel: cur.insp && cur.insp.q, joint: cur.insp && cur.insp.joint, arrows,
    veh: fr.x === 0 ? null : [roadY(pos, xf - V.wb), roadY(pos, xf)] });
}
function inspect(e) {
  const fr = cur.vfr; if (!fr) return;
  const w = worldOf(e), s = cur.site;
  let jk = null, bd = .6;
  cur.D.forEach((m, q) => { if (fr.broken[q]) return; [m.a, m.b].forEach(p => { const d = len(cur.vpos(KEY(p)), w); if (d < bd && !isAnchor(s, p)) { bd = d; jk = KEY(p); } }); });
  if (jk) { cur.insp = { joint: jk }; viewFrame(fr); jointText(fr, jk); return; }
  let q = -1; bd = .5;
  cur.D.forEach((m, i) => { if (fr.broken[i]) return; const A = cur.vpos(KEY(m.a)), B = cur.vpos(KEY(m.b)), dx = B[0] - A[0], dy = B[1] - A[1], L2 = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((w[0] - A[0]) * dx + (w[1] - A[1]) * dy) / L2)), d = Math.hypot(w[0] - A[0] - t * dx, w[1] - A[1] - t * dy); if (d < bd) { bd = d; q = i; } });
  if (q < 0) { cur.insp = null; $("insp").innerHTML = ""; viewFrame(fr); return; }
  cur.insp = { q }; viewFrame(fr);
  const m = cur.D[q], f = fr.F[q], sl = fr.slack && fr.slack[q];
  $("insp").innerHTML = `<div class="selbox"><p>${pieceInfo(q)}</p><p>${sl ? "Right now this cable is <b>slack</b>: something is trying to push it, and cables can't push." : `Right now it is <b>${f >= 0 ? "pulled (tension)" : "squeezed (compression)"}</b> with <b>${kn(f)}</b>: ${Math.round((fr.r[q] || 0) * 100)}% of what it can take.`}</p></div>`;
  say($("insp").textContent);
}
/* forces on one joint: each piece pulls the joint toward it (tension) or pushes it away (compression), plus the weight on the joint */
function jointForces(fr, jk) {
  const out = [], [x, y] = jk.split(",").map(Number);
  cur.D.forEach((m, q) => {
    if (fr.broken[q] || fr.F[q] === undefined || (fr.slack && fr.slack[q])) return;
    let o = null; if (KEY(m.a) === jk) o = m.b; else if (KEY(m.b) === jk) o = m.a; if (!o) return;
    const L = len(m.a, m.b), ux = (o[0] - x) / L, uy = (o[1] - y) / L, f = fr.F[q];
    out.push({ fx: ux * f, fy: uy * f, n: `${MATS[m.m].n.toLowerCase()} (${f >= 0 ? "pulls" : "pushes"})`, f });
  });
  let sx = 0, sy = 0; out.forEach(v => { sx += v.fx; sy += v.fy; });
  /* the rest is the weight pressing down on this joint (the load's wheels and the pieces' own weight) */
  out.push({ fx: -sx, fy: -sy, n: "weight on this joint (load and pieces)", w: true });
  return out;
}
function jointArrows(fr, pos, jk) {
  const G = cur.G, P0 = pos(jk), list = jointForces(fr, jk), mx = Math.max(1, ...list.map(v => Math.hypot(v.fx, v.fy)));
  return `<defs><marker id="bbHead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="context-stroke"/></marker></defs>` +
    list.filter(v => Math.hypot(v.fx, v.fy) > .05).map(v => { const k = 2.2 / mx, ex = P0[0] + v.fx * k, ey = P0[1] + v.fy * k, col = v.w ? "#6b4bd6" : v.f >= 0 ? "#1d4fd8" : "#e8590c";
      return `<line x1="${G.px(P0[0])}" y1="${G.py(P0[1])}" x2="${G.px(ex)}" y2="${G.py(ey)}" stroke="${col}" stroke-width="4" marker-end="url(#bbHead)"/>`; }).join("");
}
function jointText(fr, jk) {
  const list = jointForces(fr, jk); let sx = 0, sy = 0; list.forEach(v => { sx += v.fx; sy += v.fy; });
  const up = list.filter(v => v.fy > .05).reduce((a, v) => a + v.fy, 0), dn = -list.filter(v => v.fy < -.05).reduce((a, v) => a + v.fy, 0);
  const rt = list.filter(v => v.fx > .05).reduce((a, v) => a + v.fx, 0), lf = -list.filter(v => v.fx < -.05).reduce((a, v) => a + v.fx, 0);
  $("insp").innerHTML = `<div class="selbox"><p><b>Forces on this joint</b> (arrows): blue pulls, orange pushes, purple is the weight pressing down.</p>
<p>Up ${kn(up)} and down ${kn(dn)}. Right ${kn(rt)} and left ${kn(lf)}. They add up to <b>${kn(Math.hypot(sx, sy))}</b>: the forces are <b>balanced</b>, so this joint stays still.</p></div>`;
  say($("insp").textContent);
}

/* ---------- finishing a mission ---------- */
function finish() {
  const M = cur.M, t = cur.tests.filter(x => x.ok && x.cost <= cur.budget);
  const bestCost = Math.min(...t.map(x => x.cost));
  const qs = cur.qn ? cur.qc / cur.qn : 1;
  const st = 1 + (bestCost <= cur.budget * LEAN ? 1 : 0) + (qs >= .7 ? 1 : 0);
  const was = P.stars[M.id] || 0;
  P.stars[M.id] = Math.max(was, st); P.done[M.id] = Math.min(P.done[M.id] || Infinity, Math.round(bestCost)); saveP();
  if (!cur.won) GS.run(`${M.t}: held for ${money(bestCost)} of ${money(cur.budget)}, ${cur.tests.length} tests, ${st} stars`);
  cur.won = true; cur.phase = "done";
  const nx = cur.i + 1 < MISSIONS.length ? cur.i + 1 : null;
  $("stage").innerHTML = hud() + `<h2>⭐ ${esc(M.t)}: mission passed!</h2><p class="big stars" aria-label="${st} of 3 stars">${ST_(st)}</p>
<ul class="goals"><li class="ok">✅ Held ${esc(cur.L.sn)} within budget</li>
<li class="${bestCost <= cur.budget * LEAN ? "ok" : "no"}">${bestCost <= cur.budget * LEAN ? "✅" : "☆"} Lean design: ${money(bestCost)} ${bestCost <= cur.budget * LEAN ? "is" : "is not"} under ${money(cur.budget * LEAN)}</li>
<li class="${qs >= .7 ? "ok" : "no"}">${qs >= .7 ? "✅" : "☆"} Questions right the first time: ${cur.qc} of ${cur.qn}</li></ul>
<h3>📓 Engineer's log</h3><p class="k">What broke or almost broke, and what did you change to fix it? (Mr. Walker can read this.)</p>
<textarea id="log" aria-label="Engineer's log">${esc(P.logs[M.id] || "")}</textarea>
${logTable()}
<div class="row end"><button type="button" class="g" id="mm">Missions</button><button type="button" class="g" id="imp">Keep improving</button>${nx !== null ? `<button type="button" id="nx">Next: ${esc(MISSIONS[nx].t)} →</button>` : `<button type="button" id="fr">Try Free Build →</button>`}</div>`;
  const sv = () => { P.logs[M.id] = $("log").value.slice(0, 600); saveP(); };
  $("log").oninput = sv;
  $("mm").onclick = () => { sv(); if (P.logs[M.id]) GS.run(`${M.t}: log written`); menu(); };
  $("imp").onclick = () => { sv(); build(); };
  if ($("nx")) $("nx").onclick = () => { sv(); if (P.logs[M.id]) GS.run(`${M.t}: log written`); start(nx); };
  if ($("fr")) $("fr").onclick = () => { sv(); freeMenu(); };
  say(`Mission passed with ${st} stars.`);
  side();
}

menu();

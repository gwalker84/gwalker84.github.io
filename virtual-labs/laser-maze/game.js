/* Laser Maze: menu, board drawing, placing pieces, questions and saving. Light tracing lives in engine.js, levels in data.js. */
(function () {
"use strict";
const E = LME, D = LM_DATA, LV = D.LEVELS, PC = D.PIECES;
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = id => document.getElementById(id);
const app = $("app"), live = $("live");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fancy = () => !window.WLGfx || WLGfx.q.fancy;
let cur = null; // level being played
const GS = MWGame({ name: "Laser Maze", key: "lmaze", area: "sci", site: "Science Lab",
  where: () => !cur ? "Menu" : cur.lab ? "Light Lab" : "Level " + cur.L.n + ": " + cur.L.t });
GS.box($("save"));

/* ---------- saved progress ---------- */
let P = { lv: {} };
try { const s = JSON.parse(localStorage.getItem("laserMaze1")); if (s) P = Object.assign(P, s); } catch (e) {}
function saveP() { try { localStorage.setItem("laserMaze1", JSON.stringify(P)); } catch (e) {} }
function lp(id) { return P.lv[id] || (P.lv[id] = { stars: [0, 0, 0] }); }
function teacherHere() { try { if (sessionStorage.getItem("mwTeacherToken")) return true; const r = JSON.parse(localStorage.getItem("mwTeacherRemember") || "null"); return !!(r && r.token && r.exp > Date.now()); } catch (e) { return false; } }
function isOpen(i) { return i === 0 || teacherHere() || !!lp(LV[i - 1].id).done; }
function labOpen() { return teacherHere() || !!lp("L6").done; }
const nStars = st => st.filter(Boolean).length;
const starStr = st => "★".repeat(nStars(st)) + "☆".repeat(3 - nStars(st));

/* ---------- colors ---------- */
const BEAM = { 7: "#ffffff", 1: "#ff4040", 2: "#3dff7a", 4: "#4a8dff", 3: "#ffe14a", 5: "#e060ff", 6: "#40f0ff" };
const GLOW = { 7: "#9fd8ff", 1: "#ff2a2a", 2: "#20e060", 4: "#2f6fff", 3: "#ffcc00", 5: "#c040ff", 6: "#00d8ff" };
const GEM = { 7: ["#e8f6ff", "#9cc9e8"], 1: ["#ff8a8a", "#c01e1e"], 2: ["#8dffb0", "#14a048"], 4: ["#9cc0ff", "#1f4fd0"] };
const FILT = { 1: "#ff3030", 2: "#22dd66", 4: "#3070ff" };

/* ---------- drawing pieces ---------- */
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function glowAt(g, cx, cy, r, col, a) { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(cx - r, cy - r, r * 2, r * 2); g.globalAlpha = 1; }
function hexPath(g, cx, cy, r) { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g[i ? "lineTo" : "moveTo"](cx + r * Math.cos(a), cy + r * Math.sin(a)); } g.closePath(); }

/* st: { lit, woke, warm, through, bounce, wrong, t, sel, ghost } */
function drawPiece(g, c, x, y, s, st) {
  st = st || {}; const cx = x + s / 2, cy = y + s / 2, t = st.t || 0, F = fancy();
  switch (c.t) {
    case "wall": {
      g.fillStyle = "#7a3b22"; rr(g, x + 1, y + 1, s - 2, s - 2, s * .08); g.fill();
      g.fillStyle = "#b65a33"; const bh = (s - 4) / 4;
      for (let r = 0; r < 4; r++) { const off = r % 2 ? -s * .22 : 0; for (let b = -1; b < 3; b++) { const bx = x + 2 + off + b * s * .45, by = y + 2 + r * bh; const l = Math.max(bx, x + 2), rgt = Math.min(bx + s * .45 - 2, x + s - 2); if (rgt > l) { g.fillRect(l, by + 1, rgt - l, bh - 2); } } }
      if (st.warm) glowAt(g, cx, cy, s * .7, "#ff7a1a", .55 + (F ? .15 * Math.sin(t * 5) : 0));
      break; }
    case "block": g.fillStyle = "#1d1838"; g.fillRect(x + 2, y + 2, s - 4, s - 4); break;
    case "glass": {
      g.fillStyle = "rgba(160,225,255,.22)"; rr(g, x + s * .08, y + s * .08, s * .84, s * .84, s * .1); g.fill();
      g.strokeStyle = "rgba(190,240,255,.85)"; g.lineWidth = Math.max(1.5, s * .04); g.stroke();
      g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = Math.max(1, s * .035); g.beginPath(); g.moveTo(x + s * .25, y + s * .62); g.lineTo(x + s * .5, y + s * .25); g.moveTo(x + s * .42, y + s * .72); g.lineTo(x + s * .62, y + s * .42); g.stroke();
      if (c.fixed && st.board) { g.fillStyle = "rgba(190,240,255,.9)"; [[.14, .14], [.86, .14], [.14, .86], [.86, .86]].forEach(p => { g.beginPath(); g.arc(x + s * p[0], y + s * p[1], s * .035, 0, 7); g.fill(); }); }
      if (st.through && F) glowAt(g, cx, cy, s * .55, "#bff4ff", .35);
      break; }
    case "panel": {
      g.fillStyle = "#0b0b10"; rr(g, x + s * .1, y + s * .1, s * .8, s * .8, s * .1); g.fill();
      g.strokeStyle = "#3a3a4a"; g.lineWidth = Math.max(1.5, s * .04); g.stroke();
      g.strokeStyle = "#1c1c26"; g.lineWidth = 1; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x + s * .16, y + s * (.1 + i * .2)); g.lineTo(x + s * .84, y + s * (.1 + i * .2)); g.stroke(); }
      if (st.warm) glowAt(g, cx, cy, s * .6, "#ff6a10", .55 + (F ? .15 * Math.sin(t * 5) : 0));
      break; }
    case "filter": {
      const col = FILT[c.c] || "#fff";
      g.globalAlpha = .45; g.fillStyle = col; rr(g, x + s * .1, y + s * .1, s * .8, s * .8, s * .12); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = col; g.lineWidth = Math.max(2, s * .06); g.stroke();
      g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = Math.max(1, s * .035); g.beginPath(); g.moveTo(x + s * .26, y + s * .6); g.lineTo(x + s * .48, y + s * .28); g.stroke();
      if (st.warm) glowAt(g, cx, cy, s * .45, "#ff8a30", .35);
      break; }
    case "mirror": case "splitter": {
      const sp = c.t === "splitter", o = c.o, a = s * .36;
      const x1 = cx - a, x2 = cx + a, y1 = o ? cy - a : cy + a, y2 = o ? cy + a : cy - a;
      if (st.bounce && F) glowAt(g, cx, cy, s * .5, "#ffffff", .25);
      g.lineCap = "round";
      g.strokeStyle = sp ? "#2a5b6e" : "#3b3f57"; g.lineWidth = s * .2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      if (sp) { g.strokeStyle = "rgba(170,240,255,.9)"; g.lineWidth = s * .1; g.setLineDash([s * .09, s * .07]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); }
      else { const gr = g.createLinearGradient(x1, y1, x2, y2); gr.addColorStop(0, "#d8e2f0"); gr.addColorStop(.5, "#ffffff"); gr.addColorStop(1, "#aab7cc"); g.strokeStyle = gr; g.lineWidth = s * .11; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
      g.lineCap = "butt";
      if (c.fixed && st.board) { g.fillStyle = "#f4c542"; g.strokeStyle = "#7a5a00"; g.lineWidth = 1; [[x1, y1], [x2, y2]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], s * .07, 0, 7); g.fill(); g.stroke(); }); }
      break; }
    case "laser": {
      const d = c.d, col = BEAM[c.c] || "#fff";
      g.save(); g.translate(cx, cy); g.rotate(d * Math.PI / 2);
      g.fillStyle = "#4b5168"; rr(g, -s * .36, -s * .2, s * .58, s * .4, s * .08); g.fill();
      g.fillStyle = "#6d7591"; rr(g, -s * .36, -s * .2, s * .58, s * .12, s * .06); g.fill();
      g.fillStyle = "#2c3044"; g.fillRect(s * .18, -s * .14, s * .14, s * .28);
      g.fillStyle = col; g.beginPath(); g.arc(s * .33, 0, s * .09, 0, 7); g.fill();
      g.fillStyle = "#ffffff99"; g.fillRect(-s * .28, -s * .05, s * .08, s * .1); g.fillRect(-s * .16, -s * .05, s * .08, s * .1);
      g.restore();
      if (F) glowAt(g, cx + E.DX[d] * s * .33, cy + E.DY[d] * s * .33, s * .3, GLOW[c.c] || "#fff", .6);
      break; }
    case "target": {
      const gc = GEM[c.c] || GEM[7], lit = !!st.lit, r = s * .3;
      if (lit) glowAt(g, cx, cy, s * (.75 + (F && !RM ? .06 * Math.sin(t * 4) : 0)), GLOW[c.c] || "#cfefff", .9);
      g.fillStyle = "#2a2440"; hexPath(g, cx, cy + s * .02, r * 1.18); g.fill();
      const gr = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gr.addColorStop(0, lit ? "#ffffff" : gc[0]); gr.addColorStop(1, gc[1]);
      g.globalAlpha = lit ? 1 : .5; g.fillStyle = gr; hexPath(g, cx, cy, r); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = lit ? "#ffffff" : gc[0]; g.lineWidth = Math.max(1.5, s * .035); hexPath(g, cx, cy, r); g.stroke();
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - r * .5, cy - r * .2); g.lineTo(cx, cy - r * .7); g.lineTo(cx + r * .5, cy - r * .2); g.stroke();
      if (c.c !== 7 && st.board) { g.fillStyle = "#fff"; g.font = `700 ${Math.round(s * .17)}px Lexend,sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText({ 1: "R", 2: "G", 4: "B" }[c.c], cx, cy + r * .15); }
      if (lit && F && !RM) { g.fillStyle = "#fff"; for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1, rad = s * .4; const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a * 1.3) * rad * .8; g.globalAlpha = .5 + .5 * Math.sin(t * 6 + i); g.fillRect(px - 1.5, py - 1.5, 3, 3); } g.globalAlpha = 1; }
      if (st.wrong && !lit) { g.strokeStyle = "#ffb020"; g.lineWidth = 2; g.setLineDash([3, 3]); hexPath(g, cx, cy, r * 1.35); g.stroke(); g.setLineDash([]); }
      break; }
    case "bat": {
      const awake = !!st.woke, fl = awake && !RM ? Math.sin(t * 18) * .35 : 0;
      g.save(); g.translate(cx, cy);
      if (awake) glowAt(g, 0, 0, s * .6, "#ff3030", .45);
      g.fillStyle = awake ? "#4b2a5e" : "#3a2f4f"; g.strokeStyle = "#160f22"; g.lineWidth = 1.5;
      if (awake) {
        [-1, 1].forEach(side => { g.save(); g.scale(side, 1); g.rotate(-fl); g.beginPath(); g.moveTo(s * .06, -s * .02); g.quadraticCurveTo(s * .3, -s * .32, s * .44, -s * .12); g.quadraticCurveTo(s * .36, -s * .02, s * .32, s * .06); g.quadraticCurveTo(s * .24, 0, s * .2, s * .1); g.quadraticCurveTo(s * .12, s * .04, s * .06, s * .1); g.closePath(); g.fill(); g.stroke(); g.restore(); });
      } else {
        // wings wrapped around the body like a cape, with pointed wing tips at the shoulders
        g.beginPath(); g.moveTo(-s * .12, -s * .12); g.lineTo(-s * .3, -s * .3); g.quadraticCurveTo(-s * .32, 0, -s * .22, s * .16);
        g.quadraticCurveTo(-s * .16, s * .12, -s * .12, s * .24); g.quadraticCurveTo(-s * .05, s * .2, 0, s * .32); g.quadraticCurveTo(s * .05, s * .2, s * .12, s * .24);
        g.quadraticCurveTo(s * .16, s * .12, s * .22, s * .16); g.quadraticCurveTo(s * .32, 0, s * .3, -s * .3); g.lineTo(s * .12, -s * .12); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = "#5c4c7a"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-s * .2, -s * .18); g.quadraticCurveTo(-s * .12, s * .05, -s * .12, s * .22); g.moveTo(s * .2, -s * .18); g.quadraticCurveTo(s * .12, s * .05, s * .12, s * .22); g.stroke();
      }
      g.fillStyle = awake ? "#5e3a72" : "#4a3d63"; g.beginPath(); g.arc(0, -s * .12, s * .12, 0, 7); g.fill();
      g.beginPath(); g.moveTo(-s * .1, -s * .18); g.lineTo(-s * .06, -s * .3); g.lineTo(-s * .02, -s * .2); g.moveTo(s * .1, -s * .18); g.lineTo(s * .06, -s * .3); g.lineTo(s * .02, -s * .2); g.fill();
      if (awake) { g.fillStyle = "#fff"; [-1, 1].forEach(k => { g.beginPath(); g.arc(k * s * .045, -s * .13, s * .035, 0, 7); g.fill(); }); g.fillStyle = "#111"; [-1, 1].forEach(k => { g.beginPath(); g.arc(k * s * .045, -s * .125, s * .016, 0, 7); g.fill(); }); }
      else { g.strokeStyle = "#d8d0ea"; g.lineWidth = 1.5; [-1, 1].forEach(k => { g.beginPath(); g.arc(k * s * .045, -s * .14, s * .025, .2, Math.PI - .2); g.stroke(); }); }
      g.restore();
      if (!awake && st.board) { g.fillStyle = "#c9c0ff"; g.font = `600 ${Math.round(s * .16)}px Fredoka,sans-serif`; g.textAlign = "left"; g.fillText("z", x + s * .7, y + s * .28 + (F && !RM ? Math.sin(t * 2) * 2 : 0)); g.font = `600 ${Math.round(s * .12)}px Fredoka,sans-serif`; g.fillText("z", x + s * .8, y + s * .16); }
      if (awake && st.board) { g.fillStyle = "#ffd24a"; g.font = `700 ${Math.round(s * .26)}px Fredoka,sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("!", x + s * .82, y + s * .2); }
      break; }
  }
}

/* ---------- menu art ---------- */
const ART = `<svg class="art" viewBox="0 0 400 240" role="img" aria-label="A laser beam bounces off a mirror, passes through glass and lights a glowing crystal while a bat sleeps behind a brick wall">
<defs><radialGradient id="cg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#cfefff"/><stop offset="1" stop-color="#cfefff" stop-opacity="0"/></radialGradient>
<filter id="gl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<pattern id="gd" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#120e26"/><rect x="2" y="2" width="36" height="36" rx="5" fill="#19143a"/></pattern></defs>
<rect width="400" height="240" fill="url(#gd)"/>
<rect x="18" y="52" width="44" height="30" rx="6" fill="#4b5168"/><rect x="58" y="58" width="10" height="18" fill="#2c3044"/><circle cx="70" cy="67" r="6" fill="#fff"/>
<path d="M70 67 H180 V178 H312" stroke="#9fd8ff" stroke-width="10" fill="none" opacity=".5" filter="url(#gl)"/>
<path d="M70 67 H180 V178 H312" stroke="#fff" stroke-width="3.5" fill="none"/>
<line x1="164" y1="51" x2="196" y2="83" stroke="#3b3f57" stroke-width="9" stroke-linecap="round"/><line x1="164" y1="51" x2="196" y2="83" stroke="#f1f5fb" stroke-width="5" stroke-linecap="round"/>
<line x1="164" y1="162" x2="196" y2="194" stroke="#3b3f57" stroke-width="9" stroke-linecap="round"/><line x1="164" y1="162" x2="196" y2="194" stroke="#f1f5fb" stroke-width="5" stroke-linecap="round"/>
<rect x="234" y="160" width="36" height="36" rx="5" fill="#a0e1ff" fill-opacity=".25" stroke="#bef0ff" stroke-width="2"/><line x1="243" y1="186" x2="255" y2="168" stroke="#fff" stroke-width="2"/>
<circle cx="330" cy="178" r="40" fill="url(#cg)"/><polygon points="330,156 349,167 349,189 330,200 311,189 311,167" fill="#e8f6ff" stroke="#fff" stroke-width="2.5"/>
<rect x="290" y="36" width="40" height="40" rx="4" fill="#7a3b22"/><rect x="293" y="40" width="16" height="7" fill="#b65a33"/><rect x="312" y="40" width="15" height="7" fill="#b65a33"/><rect x="293" y="50" width="8" height="7" fill="#b65a33"/><rect x="304" y="50" width="16" height="7" fill="#b65a33"/><rect x="293" y="60" width="16" height="7" fill="#b65a33"/><rect x="312" y="60" width="15" height="7" fill="#b65a33"/>
<path d="M356 52 L348 42 Q346 58 352 66 Q356 64 358 70 Q362 66 366 70 Q368 64 372 66 Q378 58 376 42 L368 52Z" fill="#3a2f4f" stroke="#160f22"/><circle cx="362" cy="50" r="7" fill="#4a3d63"/><path d="M356 47 L357 40 L360 45 M368 47 L367 40 L364 45" fill="#4a3d63" stroke="#4a3d63" stroke-width="2"/><text x="374" y="40" fill="#c9c0ff" font-family="Fredoka,sans-serif" font-size="13">z z</text>
<g font-family="Fredoka,sans-serif" font-weight="700" font-size="15" fill="#fff"><text x="114" y="48">reflect</text><text x="226" y="152">transmit</text><text x="286" y="100" fill="#ffb27a">absorb</text></g>
</svg>`;

/* ---------- menu ---------- */
function menu() {
  stopLoop(); cur = null;
  let next = LV.findIndex(L => !lp(L.id).done); if (next < 0) next = LV.length;
  const total = LV.reduce((a, L) => a + nStars(lp(L.id).stars), 0);
  app.innerHTML = `<section class="hero card"><div><h2>Bend the beam</h2>
  <p>Place mirrors, glass and dark panels to steer laser light into every crystal. But be careful: light wakes up the sleeping bats!</p>
  <div class="rat"><div><b>🪞 Reflect</b><span>Light bounces off. Mirrors do this best.</span></div><div><b>🪟 Transmit</b><span>Light passes through, like through clear glass.</span></div><div><b>⬛ Absorb</b><span>Light is soaked up and turns into heat.</span></div></div>
  <p class="k">Stars: ${total} of ${LV.length * 3}</p></div>${ART}</section>
  ${D.CH.map((C, ci) => `<section class="chap"><h2>${C.e} Lab ${C.n}: ${esc(C.t)}</h2><p class="k">${esc(C.blurb)}</p>
   <div class="lvls">${LV.map((L, i) => L.ch !== ci ? "" : (() => { const o = isOpen(i), s = lp(L.id); return `<button type="button" data-i="${i}" class="${i === next ? "next" : ""}" ${o ? "" : "disabled"} aria-label="Level ${L.n}: ${esc(L.t)}. ${o ? (s.done ? "Done, " + nStars(s.stars) + " stars" : "Open") : "Locked"}">
    <span class="e" aria-hidden="true">${o ? L.e : "🔒"}</span><b>${L.n}. ${esc(L.t)}</b><span class="stars" aria-hidden="true">${s.done ? starStr(s.stars) : "&nbsp;"}</span></button>`; })()).join("")}</div></section>`).join("")}
  <button type="button" class="lab-tile" id="labBtn" ${labOpen() ? "" : "disabled"}><span class="e" aria-hidden="true">${labOpen() ? "🧪" : "🔒"}</span><span><b>Light Lab</b><small>${labOpen() ? "Build your own laser puzzles with every piece, then test them." : "Finish level 6 to open the Light Lab."}</small></span></button>
  <details class="teach card"><summary>For teachers</summary>
  <p>Laser Maze covers 6.PS4.2: light is reflected, absorbed or transmitted depending on the material. Mirrors reflect, clear glass transmits, bricks and dark panels absorb (and warm up), colored glass transmits only its own color, and half mirrors reflect part of the light and transmit the rest.</p>
  <ul>${D.CH.map(C => `<li><b>Lab ${C.n}: ${esc(C.t)}</b> (levels ${LV.filter(L => L.ch === C.n - 1).map(L => L.n).join(", ")}): ${esc(C.idea)}</li>`).join("")}</ul>
  <p>Stars: light every crystal, finish with the fewest pieces and no hint, and answer the question after the level right on the first try. Every level ends with one question, saved to your results sheet as "Laser Maze" and tagged 6.PS4.2. Levels open in order (all open when you are signed in as the teacher). The Light Lab opens after level 6.</p></details>`;
  app.querySelectorAll(".lvls button").forEach(b => b.onclick = () => play(+b.dataset.i));
  $("labBtn").onclick = () => play(-1);
  scrollTo(0, 0);
}

/* ---------- play ---------- */
let raf = 0, cv = null, g = null, S = 48, DPR = 1;
function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; window.removeEventListener("resize", onResize); }
function play(i) {
  stopLoop();
  const lab = i < 0, L = lab ? D.SANDBOX : LV[i];
  cur = { i, lab, L, B: E.build(L), inv: Object.assign({}, L.inv), pick: null, sel: null, cursor: null, hintN: 0, tipShown: false,
    R: null, done: false, phase: "play", qFirst: null, ghost: [], drag: null, t0: performance.now() };
  if (!lab) { const keys = Object.keys(cur.inv); cur.pick = keys[0]; }
  else cur.pick = "laser";
  renderPlay();
}
function usedCount() { let n = 0; for (const c of cur.B.cells) if (c && !c.fixed) n++; return n; }
function renderPlay() {
  const L = cur.L, lab = cur.lab, C = lab ? null : D.CH[L.ch];
  app.innerHTML = `<div class="hud"><button type="button" class="g" id="back">← Levels</button>
   <span class="pill"><b>${lab ? "🧪 Light Lab" : L.e + " Level " + L.n + ": " + esc(L.t)}</b></span>
   <span class="pill" id="pLit"></span><span class="pill" id="pBat"></span><span class="pill" id="pUsed"></span><span class="sp"></span>
   ${lab ? `<button type="button" class="g" id="clear">Clear board</button>` : `<button type="button" class="g" id="hint">💡 Hint</button><button type="button" class="g" id="reset">↺ Start over</button>`}</div>
  ${lab ? `<div class="goal"><b>Light Lab.</b> Place lasers, crystals, bats and any piece you like. Tap a placed piece to turn it. Build a puzzle for a friend!</div>`
        : `<div class="goal"><b>${esc(C.t)}:</b> ${esc(L.goal)}</div>`}
  <div class="playgrid"><div><div class="boardwrap"><canvas id="cv" tabindex="0" aria-label="Laser Maze board. Use arrow keys to move, Enter to place or turn a piece, Delete to take it back."></canvas></div>
   <p class="keys">Keyboard: arrows move the box, Enter places or turns, Delete takes back, number keys pick a piece.</p>
   <div id="tipArea"></div><div id="endArea"></div></div>
  <div class="side"><div class="card tray"><h3>Your pieces</h3><div class="pieces" id="pieces"></div>
   <div class="act" id="act" style="margin-top:8px"></div></div>
   <div class="card"><h3>On this board</h3><div class="legend" id="legend"></div></div>
   ${lab ? `<div class="card"><h3>What the light did</h3><div class="stats" id="stats"></div></div>` : ""}</div></div>`;
  $("back").onclick = menu;
  if (lab) $("clear").onclick = () => { for (let k = 0; k < cur.B.cells.length; k++) if (cur.B.cells[k] && !cur.B.cells[k].fixed) cur.B.cells[k] = null; cur.sel = null; changed("Board cleared."); };
  else { $("hint").onclick = hint; $("reset").onclick = () => { if (cur.done) return; cur.B = E.build(L); cur.inv = Object.assign({}, L.inv); cur.sel = null; cur.ghost = []; changed("Started over. Every piece is back."); }; }
  cv = $("cv"); g = cv.getContext("2d");
  sizeBoard(); window.addEventListener("resize", onResize);
  bindBoard(); trayUI(); legendUI(); update(true);
  loop();
  scrollTo(0, 0);
}
function onResize() { if (!cur) return; sizeBoard(); draw(); }
function sizeBoard() {
  const col = cv.parentElement.parentElement, avail = Math.max(200, col.clientWidth - 18);
  const maxH = Math.max(260, innerHeight * .62);
  S = Math.floor(Math.min(avail / cur.B.w, maxH / cur.B.h, 78)); S = Math.max(S, 28);
  DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = cur.B.w * S * DPR; cv.height = cur.B.h * S * DPR; cv.style.width = cur.B.w * S + "px"; cv.style.height = cur.B.h * S + "px";
}

/* tray */
function iconCanvas(key, c) {
  const k = document.createElement("canvas"), dp = Math.min(2, window.devicePixelRatio || 1); k.width = 42 * dp; k.height = 42 * dp;
  const x = k.getContext("2d"); x.scale(dp, dp); x.fillStyle = "#141031"; x.fillRect(0, 0, 42, 42);
  const p = c || Object.assign({}, E.PIECE[key]); if (p.t === "mirror" || p.t === "splitter") p.o = 0;
  drawPiece(x, p, 0, 0, 42, { t: 0, lit: p.t === "target" }); return k;
}
function trayUI() {
  const box = $("pieces"), keys = Object.keys(cur.inv);
  box.innerHTML = "";
  keys.forEach((k, idx) => {
    const b = document.createElement("button"); b.type = "button"; b.dataset.k = k;
    const n = cur.inv[k], inf = n > 50;
    b.setAttribute("aria-pressed", cur.pick === k ? "true" : "false");
    b.setAttribute("aria-label", `${PC[k].name}: ${PC[k].does}. ${inf ? "" : n + " left."} Key ${idx + 1}`);
    b.title = PC[k].does;
    b.appendChild(iconCanvas(k));
    const nm = document.createElement("span"); nm.textContent = PC[k].name; b.appendChild(nm);
    if (!inf) { const c = document.createElement("span"); c.className = "n"; c.textContent = "× " + n; b.appendChild(c); }
    b.disabled = !inf && n <= 0 || cur.done;
    b.onclick = () => { cur.pick = k; cur.sel = null; trayUI(); actUI(); say(PC[k].name + " picked. Tap a square on the board."); };
    box.appendChild(b);
  });
  actUI();
}
function actUI() {
  const a = $("act"); if (!a) return;
  const s = cur.sel ? E.at(cur.B, cur.sel[0], cur.sel[1]) : null;
  if (!s || s.fixed || cur.done) { a.innerHTML = `<p class="k" style="margin:0">${cur.done ? "" : cur.pick ? "Tap an empty square to place the " + PC[cur.pick].name.toLowerCase() + "." : "Pick a piece."}</p>`; return; }
  const turn = s.t === "mirror" || s.t === "splitter" || s.t === "laser";
  const colr = cur.lab && (s.t === "laser" || s.t === "target" || s.t === "filter");
  a.innerHTML = `${turn ? `<button type="button" id="aTurn">↻ Turn</button>` : ""}${colr ? `<button type="button" class="g" id="aCol">🎨 Color</button>` : ""}<button type="button" class="g" id="aBack">✕ Take back</button>`;
  if (turn) $("aTurn").onclick = () => rotateAt(cur.sel[0], cur.sel[1]);
  if (colr) $("aCol").onclick = () => colorAt(cur.sel[0], cur.sel[1]);
  $("aBack").onclick = () => takeBack(cur.sel[0], cur.sel[1]);
}
function legendUI() {
  const have = {}; cur.B.cells.forEach(c => { if (c) have[c.t === "target" && c.c !== 7 ? "ctarget" : c.t] = 1; });
  Object.keys(cur.inv).forEach(k => { const t = E.PIECE[k].t; have[t] = 1; });
  const rows = [["laser", "🔦 <b>Laser</b> shines a beam"], ["target", "💎 <b>Crystal</b> glows in any light"], ["ctarget", "💎 <b>Colored crystal</b> glows only in its own color"],
    ["bat", "🦇 <b>Bat</b> wakes up if light hits it"], ["mirror", "🪞 <b>Mirror</b> reflects"], ["splitter", "◩ <b>Half mirror</b> reflects some, transmits the rest"],
    ["glass", "🪟 <b>Glass</b> transmits"], ["wall", "🧱 <b>Brick</b> absorbs"], ["panel", "⬛ <b>Dark panel</b> absorbs"], ["filter", "🟥 <b>Colored glass</b> transmits only its color"]];
  $("legend").innerHTML = rows.filter(r => have[r[0]]).map(r => `<span>${r[1]}</span>`).join("") + (cur.B.cells.some(c => c && c.fixed && (c.t === "mirror" || c.t === "splitter")) ? `<span>🔩 Gold bolts mean a piece can't move</span>` : "");
}

/* ---------- actions ---------- */
function cellName(x, y) { return `row ${y + 1}, column ${x + 1}`; }
function placeAt(x, y) {
  const k = cur.pick; if (!k) { say("Pick a piece first."); return; }
  if (cur.inv[k] <= 0) { say("No " + PC[k].name.toLowerCase() + " left. Take one back first."); return; }
  let o = 0;
  if (k === "mirror" || k === "splitter") o = guessTurn(x, y);
  if (!E.place(cur.B, k, x, y, o)) return;
  if (cur.inv[k] < 50) cur.inv[k]--;
  cur.sel = [x, y];
  if (cur.inv[k] <= 0) { const nk = Object.keys(cur.inv).find(q => cur.inv[q] > 0); cur.pick = nk || null; }
  changed(PC[k].name + " placed at " + cellName(x, y) + ".");
}
/* Choose a starting turn that catches a beam coming into this square, so a first tap often just works. */
function guessTurn(x, y) {
  const R = cur.R; if (!R) return 0;
  for (const sg of R.segs) {
    if (Math.abs(sg[2] - (x + .5)) < .01 && Math.abs(sg[3] - (y + .5)) < .01) {
      const dx = Math.sign(sg[2] - sg[0]), dy = Math.sign(sg[3] - sg[1]), d = dx > 0 ? 0 : dx < 0 ? 2 : dy > 0 ? 1 : 3;
      // prefer the turn that sends light toward an unlit crystal
      let best = 0, bestScore = -1;
      for (const o of [0, 1]) { const nd = E.REF[o][d]; let sc = 0, cx = x, cy = y;
        for (let s = 0; s < 20; s++) { cx += E.DX[nd]; cy += E.DY[nd]; const c = E.at(cur.B, cx, cy); if (c === undefined) break; if (c && c.t === "target") { sc = 2; break; } if (c && c.t === "bat") { sc = -1; break; } if (c && c.t !== "glass") { sc = 0.5; break; } }
        if (sc > bestScore) { bestScore = sc; best = o; } }
      return best; } }
  return 0;
}
function rotateAt(x, y) {
  const c = E.at(cur.B, x, y); if (!c || c.fixed || cur.done) return;
  if (c.t === "mirror" || c.t === "splitter") c.o = c.o ? 0 : 1;
  else if (c.t === "laser") c.d = (c.d + 1) % 4;
  else return;
  cur.sel = [x, y]; changed(PC[c.key || c.t].name + " turned.");
}
function colorAt(x, y) {
  const c = E.at(cur.B, x, y); if (!c || c.fixed) return;
  const seq = c.t === "filter" ? [1, 2, 4] : [7, 1, 2, 4], i = seq.indexOf(c.c); c.c = seq[(i + 1) % seq.length];
  if (c.t === "filter") c.key = { 1: "fr", 2: "fg", 4: "fb" }[c.c];
  changed("Color changed to " + E.COLNAME[c.c] + ".");
}
function takeBack(x, y) {
  const c = E.remove(cur.B, x, y); if (!c) return;
  const k = c.key || "mirror"; if (cur.inv[k] != null && cur.inv[k] < 50) cur.inv[k]++;
  if (cur.sel && cur.sel[0] === x && cur.sel[1] === y) cur.sel = null;
  if (!cur.pick || cur.inv[cur.pick] <= 0) cur.pick = k;
  changed(PC[k].name + " taken back.");
}
function moveTo(fx, fy, tx, ty) {
  const c = E.at(cur.B, fx, fy); if (!c || c.fixed || !E.canPlace(cur.B, tx, ty)) return false;
  cur.B.cells[ty * cur.B.w + tx] = c; cur.B.cells[fy * cur.B.w + fx] = null; cur.sel = [tx, ty];
  changed(PC[c.key || c.t].name + " moved to " + cellName(tx, ty) + "."); return true;
}
function changed(msg) { update(false, msg); trayUI(); }
function update(first, msg) {
  cur.R = E.trace(cur.B);
  const R = cur.R;
  const pl = $("pLit"), pb = $("pBat"), pu = $("pUsed");
  if (pl) { pl.textContent = `💎 ${R.litN} of ${R.targets} lit`; pl.className = "pill" + (R.targets && R.litN === R.targets ? " good" : ""); }
  if (pb) { pb.hidden = !R.bats; pb.textContent = R.wokeN ? `🦇 ${R.wokeN} awake!` : `🦇 bats asleep`; pb.className = "pill" + (R.wokeN ? " bad" : " good"); }
  if (pu) { if (cur.lab) pu.hidden = true; else { const u = usedCount(); pu.textContent = `🧩 ${u} used · best ${cur.L.par}`; } }
  if (cur.lab) statsUI();
  if (msg) say(msg + " " + R.litN + " of " + R.targets + " crystals lit." + (R.wokeN ? " " + R.wokeN + " bat awake." : ""));
  if (!first && !cur.lab && !cur.done && R.solved) win();
  draw();
}
function statsUI() {
  const R = cur.R, el = $("stats"); if (!el) return;
  const n = o => Object.keys(o).length;
  el.innerHTML = `<span>🪞 Reflected at ${n(R.bounce)} ${n(R.bounce) === 1 ? "place" : "places"}</span><span>🪟 Transmitted through ${n(R.through)}</span><span>🔥 Absorbed (warming up) at ${n(R.warm)}</span><span>💎 Crystals lit: ${R.litN} of ${R.targets}</span>${R.bats ? `<span>🦇 Bats awake: ${R.wokeN} of ${R.bats}</span>` : ""}`;
}
function say(m) { live.textContent = ""; setTimeout(() => live.textContent = m, 30); }

/* ---------- hints ---------- */
function hint() {
  if (cur.done) return;
  const L = cur.L, area = $("tipArea");
  if (!cur.tipShown) { cur.tipShown = true; area.innerHTML = `<div class="tipbox">💡 ${esc(L.tip)} <button type="button" class="g" id="more" style="min-height:36px;margin-left:6px">Show me a spot</button></div>`; $("more").onclick = hint; return; }
  // show the next answer piece that isn't on the board yet
  const need = L.sol.find(p => { const c = E.at(cur.B, p[1], p[2]); return !(c && !c.fixed && (c.key === p[0]) && (p[3] == null || c.o === p[3])); });
  if (!need) { area.innerHTML = `<div class="tipbox">💡 Every answer piece is already in place. Look for an extra piece that blocks the light.</div>`; return; }
  cur.hintN++; cur.ghost = [need];
  const blocker = E.at(cur.B, need[1], need[2]);
  area.innerHTML = `<div class="tipbox">💡 Try a ${esc(PC[need[0]].name.toLowerCase())} at ${cellName(need[1], need[2])} (the dashed outline).${blocker && !blocker.fixed ? " Take back the piece on that square first." : ""} Using a spot hint means no ⭐ for fewest pieces on this try.</div>`;
  draw();
}

/* ---------- board input ---------- */
function cellAt(ev) { const r = cv.getBoundingClientRect(); const x = Math.floor((ev.clientX - r.left) / S), y = Math.floor((ev.clientY - r.top) / S); return (x >= 0 && y >= 0 && x < cur.B.w && y < cur.B.h) ? [x, y] : null; }
function bindBoard() {
  let down = null;
  cv.addEventListener("pointerdown", ev => { if (cur.done) return; const p = cellAt(ev); if (!p) return; cv.setPointerCapture(ev.pointerId);
    down = { p, x: ev.clientX, y: ev.clientY, moved: false }; const c = E.at(cur.B, p[0], p[1]); if (c && !c.fixed) cur.drag = { from: p, piece: c, at: null }; });
  cv.addEventListener("pointermove", ev => { if (!down) { const p = cellAt(ev); cur.hover = p; return; }
    if (Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 8) down.moved = true;
    if (cur.drag && down.moved) { const r = cv.getBoundingClientRect(); cur.drag.at = [ev.clientX - r.left, ev.clientY - r.top]; } });
  cv.addEventListener("pointerleave", () => { cur.hover = null; });
  const end = ev => { if (!down) return; const p = cellAt(ev), d = cur.drag; cur.drag = null;
    if (d && down.moved) { if (!p) takeBack(d.from[0], d.from[1]); else if (!(p[0] === d.from[0] && p[1] === d.from[1])) { if (!moveTo(d.from[0], d.from[1], p[0], p[1])) say("That square is taken."); } down = null; draw(); return; }
    if (p && !down.moved) tapCell(p[0], p[1]);
    down = null; };
  cv.addEventListener("pointerup", end);
  cv.addEventListener("pointercancel", () => { down = null; cur.drag = null; });
  cv.addEventListener("keydown", ev => {
    if (cur.done) return;
    const k = ev.key; if (!cur.cursor) cur.cursor = [0, 0];
    const mv = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[k];
    if (mv) { ev.preventDefault(); cur.cursor = [Math.max(0, Math.min(cur.B.w - 1, cur.cursor[0] + mv[0])), Math.max(0, Math.min(cur.B.h - 1, cur.cursor[1] + mv[1]))]; describe(cur.cursor); draw(); return; }
    if (k === "Enter" || k === " ") { ev.preventDefault(); tapCell(cur.cursor[0], cur.cursor[1]); return; }
    if (k === "Delete" || k === "Backspace") { ev.preventDefault(); takeBack(cur.cursor[0], cur.cursor[1]); return; }
    if (k === "r" || k === "R") { rotateAt(cur.cursor[0], cur.cursor[1]); return; }
    if (/^[1-9]$/.test(k)) { const keys = Object.keys(cur.inv), kk = keys[+k - 1]; if (kk) { cur.pick = kk; trayUI(); say(PC[kk].name + " picked."); } }
  });
  cv.addEventListener("focus", () => { if (!cur.cursor) { cur.cursor = [0, 0]; describe(cur.cursor); draw(); } });
}
function describe(p) {
  const c = E.at(cur.B, p[0], p[1]), k = p[0] + "," + p[1], R = cur.R;
  let t = c === null ? "empty" : c.t === "target" ? (R.lit[k] ? "lit crystal" : "dark crystal") + (c.c !== 7 ? ", " + E.COLNAME[c.c] : "") :
    c.t === "bat" ? (R.woke[k] ? "awake bat" : "sleeping bat") : c.t === "filter" ? E.COLNAME[c.c] + " glass" : c.t === "laser" ? E.COLNAME[c.c] + " laser pointing " + ["right", "down", "left", "up"][c.d] :
    c.t === "mirror" || c.t === "splitter" ? (c.t === "mirror" ? "mirror " : "half mirror ") + (c.o ? "tilted like a backslash" : "tilted like a slash") : ({ wall: "brick", glass: "glass window", panel: "dark panel", block: "blocked" }[c.t] || c.t);
  if (c && c.fixed && c.t !== "wall") t += ", can't move";
  const lightHere = R.segs.some(s => Math.abs(s[2] - p[0] - .5) < .01 && Math.abs(s[3] - p[1] - .5) < .01);
  say(cellName(p[0], p[1]) + ": " + t + (lightHere && c === null ? ", light passes here" : ""));
}
function tapCell(x, y) {
  const c = E.at(cur.B, x, y);
  if (c === null) { placeAt(x, y); return; }
  if (c === undefined) return;
  if (c.fixed) { describe([x, y]); return; }
  const sel = cur.sel && cur.sel[0] === x && cur.sel[1] === y;
  if (c.t === "mirror" || c.t === "splitter" || (c.t === "laser" && sel)) { rotateAt(x, y); return; }
  if (cur.lab && sel && (c.t === "target" || c.t === "filter")) { colorAt(x, y); return; }
  cur.sel = [x, y]; actUI(); describe([x, y]); draw();
}

/* ---------- drawing the board ---------- */
function draw() {
  if (!cur || !g) return;
  const B = cur.B, R = cur.R, t = (performance.now() - cur.t0) / 1000, F = fancy();
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  g.fillStyle = "#0d0a1f"; g.fillRect(0, 0, B.w * S, B.h * S);
  for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
    const c = B.cells[y * B.w + x];
    g.fillStyle = c === null ? ((x + y) % 2 ? "#1a1540" : "#1d1846") : "#15112f"; rr(g, x * S + 1.5, y * S + 1.5, S - 3, S - 3, S * .12); g.fill();
    if (c === null && F) { g.fillStyle = "rgba(255,255,255,.035)"; g.fillRect(x * S + 3, y * S + 3, S - 6, S * .12); }
  }
  // hover / selection under pieces
  const hv = cur.hover;
  if (hv && !cur.done && E.at(B, hv[0], hv[1]) === null && cur.pick) { g.strokeStyle = "rgba(34,211,238,.55)"; g.lineWidth = 2; rr(g, hv[0] * S + 3, hv[1] * S + 3, S - 6, S - 6, S * .12); g.stroke(); }
  // beams (under pieces so the pieces sit on top of the light)
  drawBeams(R.segs, t, F);
  for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
    const c = B.cells[y * B.w + x]; if (!c) continue; const k = x + "," + y;
    if (cur.drag && cur.drag.at && cur.drag.from[0] === x && cur.drag.from[1] === y) { g.globalAlpha = .3; }
    drawPiece(g, c, x * S, y * S, S, { board: 1, t, lit: R.lit[k], woke: R.woke[k], warm: R.warm[k], through: R.through[k], bounce: R.bounce[k], wrong: R.wrong[k] });
    g.globalAlpha = 1;
  }
  // light on top of glass and half mirrors so it reads as passing through
  for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
    const c = B.cells[y * B.w + x]; if (!c || !(c.t === "glass" || c.t === "splitter" || c.t === "filter") || !R.through[x + "," + y]) continue;
    g.save(); g.beginPath(); g.rect(x * S, y * S, S, S); g.clip(); g.globalAlpha = .7; drawBeams(R.segs, t, false, true); g.restore(); }
  // hint ghost
  cur.ghost.forEach(p => { g.save(); g.globalAlpha = .55; drawPiece(g, Object.assign({}, E.PIECE[p[0]], { o: p[3] || 0 }), p[1] * S, p[2] * S, S, { t }); g.restore();
    g.strokeStyle = "#ffe14a"; g.lineWidth = 2.5; g.setLineDash([6, 5]); rr(g, p[1] * S + 3, p[2] * S + 3, S - 6, S - 6, S * .12); g.stroke(); g.setLineDash([]); });
  if (cur.sel && !cur.done) { g.strokeStyle = "#22d3ee"; g.lineWidth = 3; rr(g, cur.sel[0] * S + 2, cur.sel[1] * S + 2, S - 4, S - 4, S * .12); g.stroke(); }
  if (cur.cursor && document.activeElement === cv) { g.strokeStyle = "#f0abfc"; g.lineWidth = 3; g.setLineDash([5, 4]); rr(g, cur.cursor[0] * S + 4, cur.cursor[1] * S + 4, S - 8, S - 8, S * .12); g.stroke(); g.setLineDash([]); }
  if (cur.drag && cur.drag.at) { g.globalAlpha = .85; drawPiece(g, cur.drag.piece, cur.drag.at[0] - S / 2, cur.drag.at[1] - S / 2, S, { t }); g.globalAlpha = 1; }
}
function drawBeams(segs, t, F, thin) {
  g.lineCap = "round";
  if (F) { g.globalCompositeOperation = "lighter";
    for (const s of segs) { g.strokeStyle = GLOW[s[4]] || "#fff"; g.globalAlpha = .22; g.lineWidth = S * .34; line(s); g.globalAlpha = .35; g.lineWidth = S * .16; line(s); }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
  for (const s of segs) { g.strokeStyle = BEAM[s[4]] || "#fff"; g.lineWidth = thin ? Math.max(1.5, S * .045) : Math.max(2.5, S * .075); line(s); }
  if (F && !RM && !thin) { // moving light dots
    g.fillStyle = "#fff";
    for (const s of segs) { const len = Math.hypot(s[2] - s[0], s[3] - s[1]); if (len < .2) continue; const ph = (t * 2.2) % 1; const px = s[0] + (s[2] - s[0]) * ph, py = s[1] + (s[3] - s[1]) * ph; g.globalAlpha = .8; g.beginPath(); g.arc(px * S, py * S, Math.max(1.5, S * .045), 0, 7); g.fill(); }
    g.globalAlpha = 1; }
  g.lineCap = "butt";
}
function line(s) { g.beginPath(); g.moveTo(s[0] * S, s[1] * S); g.lineTo(s[2] * S, s[3] * S); g.stroke(); }
function loop() {
  let last = 0;
  const step = now => { if (!cur) return; raf = requestAnimationFrame(step); if (document.hidden) return;
    if (window.WLGfx && WLGfx.frame) try { WLGfx.frame(now); } catch (e) {}
    if (!fancy() || RM) { if (now - last < 250) return; } else if (now - last < 33) return; last = now; draw(); };
  raf = requestAnimationFrame(step);
}
window.LM_REDRAW = () => { if (cur) draw(); };

/* ---------- winning, question, stars ---------- */
function win() {
  cur.done = true; cur.sel = null; trayUI();
  const L = cur.L, used = usedCount();
  cur.eff = used <= L.par && cur.hintN === 0; cur.used = used;
  $("tipArea").innerHTML = "";
  say("All crystals lit! " + L.learn);
  setTimeout(() => { if (!cur || cur.L !== L) return; endPanel(); }, RM ? 0 : 650);
}
function endPanel() {
  const L = cur.L, q = L.q;
  const opts = q.a.map((a, j) => [a, j]).sort(() => Math.random() - .5);
  $("endArea").innerHTML = `<div class="res"><h3>💎 All crystals lit!</h3><p style="margin:4px 0">${esc(L.learn)}</p>
   <p class="k" style="margin:0">You used ${cur.used} ${cur.used === 1 ? "piece" : "pieces"}. The fewest that works is ${L.par}.</p></div>
   <div class="q" id="qbox"><div class="lead">Check question</div><h3>${esc(q.q)}</h3><div class="opts">${opts.map(o => `<button type="button" data-j="${o[1]}">${esc(o[0])}</button>`).join("")}</div><div id="qfb"></div></div>`;
  const box = $("qbox");
  box.querySelectorAll(".opts button").forEach(b => b.onclick = () => {
    const ok = +b.dataset.j === 0;
    if (cur.qFirst === null) { cur.qFirst = ok; GS.answer(q.s, ok); }
    b.classList.add(ok ? "ok" : "no"); b.disabled = true;
    if (ok) { box.querySelectorAll(".opts button").forEach(x => x.disabled = true); $("qfb").innerHTML = `<div class="fb ok">✅ Right! ${esc(q.why)}</div>`; finish(); }
    else $("qfb").innerHTML = `<div class="fb no">Not quite. Try again.</div>`;
  });
  $("endArea").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "nearest" });
  const first = box.querySelector(".opts button"); if (first) first.focus({ preventScroll: true });
}
function finish() {
  const L = cur.L, s = lp(L.id), got = [1, cur.eff ? 1 : 0, cur.qFirst ? 1 : 0];
  s.stars = s.stars.map((v, j) => v || got[j] ? 1 : 0); s.done = true; saveP();
  GS.run(`Level ${L.n} ${L.t}: ${nStars(got)} stars`);
  const i = cur.i, nextI = i + 1 < LV.length ? i + 1 : -2;
  const div = document.createElement("div"); div.className = "card"; div.style.marginTop = "12px";
  div.innerHTML = `<div class="starsbig" aria-label="${nStars(got)} of 3 stars">${starStr(got)}</div>
   <ul class="starlist"><li>${got[0] ? "⭐" : "☆"} Lit every crystal${L.ch > 0 ? " and kept the bats asleep" : ""}</li><li>${got[1] ? "⭐" : "☆"} Used ${L.par} ${L.par === 1 ? "piece" : "pieces"} or fewer with no spot hint</li><li>${got[2] ? "⭐" : "☆"} Answered the question right the first time</li></ul>
   <div class="row">${nextI >= 0 ? `<button type="button" id="nx">Next: Level ${LV[nextI].n} →</button>` : `<button type="button" id="nx">${labOpen() ? "Go to the Light Lab 🧪" : "Back to levels"}</button>`}
   <button type="button" class="g" id="again">↺ Play again</button><button type="button" class="g" id="menuB">All levels</button></div>
   ${L.n === 6 ? `<p class="k">🧪 The Light Lab is open! Build your own puzzles from the level list.</p>` : ""}
   ${nextI >= 0 && LV[nextI].ch !== L.ch ? `<p class="k">Next up: ${D.CH[LV[nextI].ch].e} Lab ${LV[nextI].ch + 1}, ${esc(D.CH[LV[nextI].ch].t)}. ${esc(D.CH[LV[nextI].ch].blurb)}</p>` : ""}
   ${nextI < 0 ? `<p>🏆 You beat every level! Stars: ${LV.reduce((a, l) => a + nStars(lp(l.id).stars), 0)} of ${LV.length * 3}.</p>` : ""}`;
  $("endArea").appendChild(div);
  $("nx").onclick = () => nextI >= 0 ? play(nextI) : (labOpen() ? play(-1) : menu());
  $("again").onclick = () => play(i); $("menuB").onclick = menu;
  $("nx").focus({ preventScroll: true }); div.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "nearest" });
}

window.LM_T = { get cur() { return cur; }, play, menu, get S() { return S; } };
/* start: ?lvl=N opens a level directly (teachers can share a level) */
const qs = new URLSearchParams(location.search), ql = +qs.get("lvl");
if (ql >= 1 && ql <= LV.length && isOpen(ql - 1)) play(ql - 1); else if (qs.get("lab") && labOpen()) play(-1); else menu();
})();

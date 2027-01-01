/* Magnet Maze game screens. Physics is in engine.js (MM), levels and questions in levels.js. */
"use strict";
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const say = t => { $("say").textContent = ""; setTimeout(() => { $("say").textContent = t; }, 30); };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const ST_ = s => "★".repeat(s) + "☆".repeat(3 - s);
const CH = Object.fromEntries(MM_CH.map(c => [c.id, c]));
const LI = Object.fromEntries(MM_L.map((l, i) => [l.id, i]));

let P = { stars: {}, quiz: {}, pred: {}, field: false };
try { P = Object.assign(P, JSON.parse(localStorage.getItem("magnetMaze1")) || {}); } catch (e) {}
function saveP() { try { localStorage.setItem("magnetMaze1", JSON.stringify(P)); } catch (e) {} }
let cur = null; /* { li, w, first } */
const GS = MWGame({ name: "Magnet Maze", key: "mmaze", area: "sci", site: "Science Lab",
  where: () => cur ? `Level ${cur.li + 1}: ${MM_L[cur.li].n}` : "Level menu" });
GS.box($("save"));
const totalStars = () => Object.values(P.stars).reduce((a, b) => a + b, 0);
const nextLevel = () => { for (let i = 0; i < MM_L.length; i++) if (!P.stars[MM_L[i].id]) return i; return -1; };
const stage = $("stage");

/* ---------- menu ---------- */
function menu() {
  stopLoop(); cur = null;
  const nx = nextLevel(), all = MM_L.length * 3;
  let h = `<h2>Magnet Maze</h2>
  <p>Magnets can push and pull without touching. Use that force at a distance to steer a ball into the green dock. Switch electromagnets on and off, change their current, and flip their poles.</p>
  <div class="row"><span class="pill">⭐ ${totalStars()} of ${all} stars</span><span class="pill">✅ ${MM_CH.filter(c => P.quiz[c.id]).length} of 4 checks done</span>
  ${nx >= 0 ? `<button id="go">${nx === 0 ? "▶ Start" : "▶ Continue: " + esc(MM_L[nx].n)}</button>` : `<button id="go">🏆 See your Magnet Master card</button>`}</div>
  <p class="k">Each level has 3 stars: reach the dock, collect every bolt 🔩, and use no more than the target energy 🔋. Take your time. There is no timer.</p>
  <div class="chs">`;
  for (const c of MM_CH) {
    h += `<div class="ch"><h3><span class="e" aria-hidden="true">${c.i}</span>${esc(c.n)} <span class="k">· ${c.std}</span></h3><div class="lvs">`;
    MM_L.forEach((l, i) => {
      if (l.ch !== c.id) return;
      const s = P.stars[l.id] || 0;
      h += `<button data-l="${i}" class="${i === nx ? "next" : ""}"><b>${i + 1}. ${esc(l.n)}</b><span class="stars" aria-label="${s} of 3 stars">${ST_(s)}</span></button>`;
    });
    h += `</div><div class="row"><button class="g" data-intro="${c.id}">📖 About this chapter</button>${P.stars[MM_L.filter(l => l.ch === c.id).slice(-1)[0].id] ? `<button class="g" data-q="${c.id}">${P.quiz[c.id] ? "✅ Check questions again" : "❓ Check questions"}</button>` : ""}</div></div>`;
  }
  h += `</div>`;
  stage.innerHTML = h;
  $("go").onclick = () => nx >= 0 ? startLevel(nx) : master();
  stage.querySelectorAll("[data-l]").forEach(b => b.onclick = () => startLevel(+b.dataset.l));
  stage.querySelectorAll("[data-intro]").forEach(b => b.onclick = () => chapterIntro(b.dataset.intro, null));
  stage.querySelectorAll("[data-q]").forEach(b => b.onclick = () => quiz(b.dataset.q, 0, null));
}

function chapterIntro(cid, then) {
  stopLoop();
  const c = CH[cid];
  stage.innerHTML = `<h2>${c.i} Chapter ${MM_CH.indexOf(c) + 1}: ${esc(c.n)}</h2>
  <p>${esc(c.intro)}</p><div class="tipbox"><b>How to play:</b> ${esc(c.how)}</div>
  <div class="row"><button id="ok">${then ? "▶ Let's go" : "Back to levels"}</button>${then ? `<button class="g" id="back">☰ Levels</button>` : ""}</div>`;
  $("ok").onclick = () => then ? then() : menu();
  if (then) $("back").onclick = menu;
  $("ok").focus();
}

/* ---------- prediction before a level ---------- */
function predict(li) {
  const lv = MM_L[li], q = lv.predict;
  stage.innerHTML = `<h2>Predict first</h2><p class="k">Level ${li + 1}: ${esc(lv.n)}</p><p><b>${esc(q.q)}</b></p><div class="opts" id="opts"></div><div id="fb"></div>`;
  const order = q.o.map((t, i) => i).sort(() => Math.random() - .5);
  let first = true;
  order.forEach(i => {
    const b = document.createElement("button"); b.textContent = q.o[i];
    b.onclick = () => {
      const ok = i === q.a;
      if (first) { GS.answer(CH[lv.ch].std, ok); first = false; }
      b.classList.add(ok ? "ok" : "no");
      if (!ok) { $("fb").innerHTML = `<div class="fb no">Not quite. Think about it and try another answer.</div>`; return; }
      stage.querySelectorAll("#opts button").forEach(x => x.disabled = true);
      $("fb").innerHTML = `<div class="fb ok"><b>Right!</b> ${esc(q.why)} Now test it in the maze.</div><div class="row"><button id="play">▶ Play</button></div>`;
      P.pred[lv.id] = true; saveP(); $("play").onclick = () => play(li); $("play").focus();
    };
    $("opts").appendChild(b);
  });
}

function startLevel(li) {
  const lv = MM_L[li], firstOfCh = MM_L.findIndex(l => l.ch === lv.ch) === li;
  const go = () => lv.predict && !P.pred[lv.id] ? predict(li) : play(li);
  if (firstOfCh && !P.stars[lv.id]) chapterIntro(lv.ch, go); else go();
}

/* ---------- play ---------- */
let cv, cx, raf = 0, last = 0, acc = 0, pal = null, hoverFx = [];
function stopLoop() { cancelAnimationFrame(raf); raf = 0; }
function play(li) {
  stopLoop();
  const lv = MM_L[li], c = CH[lv.ch];
  const w = MM.make(lv); w.status = "play";
  cur = { li, w, tipShown: false, fx: [] };
  const ems = lv.mags.filter(m => !m.perm), perms = lv.mags.filter(m => m.perm);
  stage.innerHTML = `<div class="hud">
    <b style="font:600 19px Fredoka,Lexend,sans-serif">${li + 1}. ${esc(lv.n)}</b>
    <span class="pill" title="Battery energy used. Stay left of the line for the energy star.">🔋 <span class="ebar" id="ebar"><i id="efill"></i><u id="epar"></u></span><span id="etxt"></span></span>
    <span class="pill">🔩 <span id="btxt"></span></span>
    <span style="flex:1"></span>
    <button class="g" id="bField" aria-pressed="${P.field ? "true" : "false"}">🧭 Field</button>
    <button class="g" id="bTip">💡 Tip</button>
    <button class="g" id="bReset">↺ Reset</button>
    <button class="g" id="bMenu">☰ Levels</button></div>
  <div class="play"><div class="bcol"><div class="boardwrap" id="bw"><canvas id="cv" width="800" height="500" tabindex="0" role="img" aria-label="${esc(boardLabel(lv))}"></canvas></div>
  <div class="legend">${lv.ball === "puck" ? `<span><i class="sw" style="background:var(--n)"></i>N up (pushes the puck)</span><span><i class="sw" style="background:var(--s)"></i>S up (pulls the puck)</span>` : `<span><i class="sw" style="background:#f08c00"></i>Magnet on</span>`}
    <span><i class="sw" style="background:#f2b632;border-radius:2px"></i>Yellow arrow: magnetic force on the ball</span><span class="keys">Keys: letters switch magnets, R resets${lv.mags.some(m => m.id === "F") ? "" : ", F shows the field"}</span></div></div>
  <div class="pcol"><div class="mags" id="mags"></div>
  ${perms.length ? `<p class="perm">Gray-ring magnets are permanent magnets: always on, poles never change (${perms.map(m => m.id + ": " + m.pole + " up").join(", ")}).</p>` : ""}
  <div class="tipbox" id="tip" hidden></div>
  <details class="sci"><summary>📖 The science: ${esc(c.n)}</summary><p>${esc(c.intro)}</p><p>${esc(c.how)}</p></details></div></div>`;
  $("bField").onclick = () => { P.field = !P.field; saveP(); $("bField").setAttribute("aria-pressed", P.field ? "true" : "false"); say(P.field ? "Field view on. Compass needles point away from north and toward south." : "Field view off."); };
  $("bTip").onclick = () => { $("tip").hidden = false; $("tip").innerHTML = `<b>Tip:</b> ${esc(lv.tip)}`; };
  $("bReset").onclick = () => play(li);
  $("bMenu").onclick = menu;
  const mg = $("mags");
  ems.forEach(m => {
    const i = lv.mags.indexOf(m), d = document.createElement("div");
    d.className = "mag"; d.id = "mag" + m.id;
    d.innerHTML = `<h4><span class="dot" aria-hidden="true">${m.id}</span>Magnet ${m.id} <span class="k">· ${m.turns} turns</span></h4>
      <div class="row"><button class="pw g" data-a="pw" aria-pressed="false"></button>
      ${lv.dial ? `<button class="g" data-a="dn" aria-label="Fewer batteries for magnet ${m.id}">−</button><span class="bat" data-a="bt"></span><button class="g" data-a="up" aria-label="More batteries for magnet ${m.id}">+</button>` : ""}
      ${lv.flip ? `<button class="pole" data-a="pl"></button>` : ""}</div>`;
    d.querySelector('[data-a="pw"]').onclick = () => toggle(i);
    if (lv.dial) { d.querySelector('[data-a="dn"]').onclick = () => setBat(i, -1); d.querySelector('[data-a="up"]').onclick = () => setBat(i, 1); }
    if (lv.flip) d.querySelector('[data-a="pl"]').onclick = () => flip(i);
    mg.appendChild(d);
  });
  cv = $("cv"); cx = cv.getContext("2d");
  sizeCanvas();
  cv.onpointerdown = e => {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * MM.W, y = (e.clientY - r.top) / r.height * MM.H;
    const slop = e.pointerType === "touch" ? 60 : 42;
    let best = -1, bd = 1e9;
    lv.mags.forEach((m, i) => { const d = Math.hypot(m.x - x, m.y - y); if (d < bd) { bd = d; best = i; } });
    if (best < 0 || bd > slop) return;
    if (lv.mags[best].perm) { say("Magnet " + lv.mags[best].id + " is a permanent magnet. It is always on."); flash("Permanent magnets are always on."); return; }
    toggle(best);
  };
  cv.onkeydown = keys;
  paintMags(); hud();
  pal = palette();
  last = performance.now(); acc = 0; raf = requestAnimationFrame(loop);
  say(`Level ${li + 1}, ${lv.n}. ${lv.tip}`);
  if (!P.stars[lv.id] && li < 2) { $("tip").hidden = false; $("tip").innerHTML = `<b>Tip:</b> ${esc(lv.tip)}`; }
}
function boardLabel(lv) {
  return `Maze board. ${lv.ball === "puck" ? "Magnet puck with north up" : "Steel ball"}, ${lv.mags.length} magnets (${lv.mags.map(m => m.id).join(", ")}), ${lv.bolts.length} bolts, ${lv.pits.length} pits${lv.doors ? ", steel doors" : ""}${lv.ice ? ", ice" : ""}. Goal: the green dock.`;
}
function keys(e) {
  if (!cur) return;
  const k = e.key.toUpperCase(), lv = MM_L[cur.li];
  if (k === "R" && !e.ctrlKey && !e.metaKey) { e.preventDefault(); play(cur.li); return; }
  if (k === "F" && !e.ctrlKey && !e.metaKey && !lv.mags.some(m => m.id === "F")) { e.preventDefault(); $("bField").click(); return; }
  const i = lv.mags.findIndex(m => m.id === k && !m.perm);
  if (i >= 0 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); toggle(i); }
}
document.addEventListener("keydown", e => { if (cur && e.target === document.body) keys(e); });

function toggle(i) {
  const w = cur.w, m = w.lv.mags[i];
  if (w.status !== "play") return;
  if (w.empty) { say("The battery is empty. Press Reset to try again."); flash("Battery empty. Press Reset."); return; }
  w.mags[i].on = !w.mags[i].on;
  say(`Magnet ${m.id} ${w.mags[i].on ? "on" : "off"}.`);
  paintMags();
}
function setBat(i, d) { const st = cur.w.mags[i]; st.bat = Math.max(1, Math.min(3, st.bat + d)); say(`Magnet ${cur.w.lv.mags[i].id}: ${st.bat} batter${st.bat > 1 ? "ies" : "y"}.`); paintMags(); }
function flip(i) { const st = cur.w.mags[i]; st.pole = st.pole === "N" ? "S" : "N"; say(`Magnet ${cur.w.lv.mags[i].id} current reversed: ${st.pole === "N" ? "north" : "south"} pole up.`); paintMags(); }
function paintMags() {
  const w = cur.w, lv = w.lv;
  lv.mags.forEach((m, i) => {
    if (m.perm) return;
    const d = $("mag" + m.id), st = w.mags[i]; if (!d) return;
    d.classList.toggle("on", st.on);
    const pw = d.querySelector('[data-a="pw"]'); pw.textContent = st.on ? "⚡ On" : "Off"; pw.setAttribute("aria-pressed", st.on ? "true" : "false");
    pw.setAttribute("aria-label", `Magnet ${m.id} is ${st.on ? "on" : "off"}. Switch it ${st.on ? "off" : "on"}.`);
    const bt = d.querySelector('[data-a="bt"]'); if (bt) bt.textContent = "🔋".repeat(st.bat);
    if (bt) bt.setAttribute("aria-label", st.bat + " batteries");
    const pl = d.querySelector('[data-a="pl"]'); if (pl) { pl.className = "pole " + st.pole; pl.textContent = st.pole + " up ⇅"; pl.setAttribute("aria-label", `Magnet ${m.id} has ${st.pole === "N" ? "north" : "south"} up. Reverse the current.`); }
    const dot = d.querySelector(".dot"); dot.style.background = lv.ball === "puck" ? (st.pole === "N" ? "var(--n)" : "var(--s)") : (st.on ? "#f08c00" : "#8a5a2b");
  });
}
function hud() {
  const w = cur.w, lv = w.lv, E = lv.energy;
  $("efill").style.width = Math.min(100, 100 * w.used / E.max) + "%";
  $("epar").style.left = (100 * E.par / E.max) + "%";
  $("ebar").classList.toggle("over", w.used > E.par);
  $("etxt").textContent = `${w.used.toFixed(1)} / ${E.par}`;
  $("btxt").textContent = `${w.got.filter(Boolean).length} / ${lv.bolts.length}`;
}
let flashMsg = null;
function flash(t) { flashMsg = { t, until: performance.now() + 2200 }; }
function sizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1), r = cv.getBoundingClientRect();
  const W = Math.max(320, Math.round(r.width * dpr)), H = Math.round(W * 5 / 8);
  if (cv.width !== W) { cv.width = W; cv.height = H; }
}
addEventListener("resize", () => { if (cv && cur) { sizeCanvas(); pal = palette(); } });

function loop(now) {
  if (!cur) return;
  let dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt;
  const w = cur.w;
  let ev = [];
  while (acc >= 1 / 240) { acc -= 1 / 240; const e = MM.step(w, 1 / 240); if (e) ev.push(e); if (w.status !== "play") break; }
  for (const e of ev) {
    if (e === "bolt") { say("Bolt collected."); cur.fx.push({ k: "ring", x: w.ball.x, y: w.ball.y, t: now }); }
    if (e === "empty") { say("The battery is empty. All magnets are off. Press Reset to try again."); flash("Battery empty! Press Reset."); paintMags(); }
  }
  hud();
  draw(now);
  if (w.status === "win") { cur.fx.push({ k: "ring", x: w.ball.x, y: w.ball.y, t: now }); setTimeout(() => win(), RM ? 200 : 700); drawLoopUntil(now + 700); return; }
  if (w.status === "fall") { cur.fallT = now; fallAnim(); return; }
  raf = requestAnimationFrame(loop);
}
function drawLoopUntil(t) { const f = n => { if (!cur) return; draw(n); if (n < t) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
function fallAnim() {
  say("Oh no, the ball fell into a pit!");
  const f = n => { if (!cur) return; draw(n); if (n - cur.fallT < (RM ? 50 : 650)) raf = requestAnimationFrame(f); else fallCard(); };
  raf = requestAnimationFrame(f);
}
function fallCard() {
  const ov = document.createElement("div"); ov.className = "ov";
  ov.innerHTML = `<div class="card"><h3>🕳️ Into the pit!</h3><p>The ball rolls in a straight line toward the magnet pulling it. Check the path before you switch a magnet on.</p><div class="row"><button id="again">↺ Try again</button><button class="g" id="ovm">☰ Levels</button></div></div>`;
  $("bw").appendChild(ov); $("again").onclick = () => play(cur.li); $("ovm").onclick = menu; $("again").focus();
}

/* ---------- drawing ---------- */
function palette() {
  const bg = getComputedStyle(document.body).backgroundColor.match(/\d+/g) || [240, 240, 240];
  const dark = (+bg[0] + +bg[1] + +bg[2]) / 3 < 100;
  return dark ? { floor: "#18203a", grid: "#232d4d", wall: "#7a4e24", wall2: "#5c3716", grain: "#8f6030", ice: "#1f4a66", ice2: "#2f6a8c", ink: "#e6e9f5", mut: "#a3abc6", dock: "#3ccf7a", shadow: "rgba(0,0,0,.5)", dark }
    : { floor: "#eef1f6", grid: "#dfe4ee", wall: "#b07a45", wall2: "#8a5a2b", grain: "#c48c55", ice: "#d4f1ff", ice2: "#a8dcf5", ink: "#141a2e", mut: "#525b75", dock: "#2e9d52", shadow: "rgba(0,0,0,.25)", dark };
}
function draw(now) {
  const w = cur.w, lv = w.lv, s = cv.width / MM.W, g = cx;
  g.setTransform(s, 0, 0, s, 0, 0);
  g.fillStyle = pal.floor; g.fillRect(0, 0, MM.W, MM.H);
  g.strokeStyle = pal.grid; g.lineWidth = 1;
  g.beginPath(); for (let x = 50; x < MM.W; x += 50) { g.moveTo(x, 0); g.lineTo(x, MM.H); } for (let y = 50; y < MM.H; y += 50) { g.moveTo(0, y); g.lineTo(MM.W, y); } g.stroke();
  for (const z of lv.ice || []) {
    g.fillStyle = pal.ice; g.fillRect(z[0], z[1], z[2], z[3]);
    g.strokeStyle = pal.ice2; g.lineWidth = 2; g.beginPath();
    for (let x = z[0] + 20; x < z[0] + z[2] - 10; x += 60) for (let y = z[1] + 24; y < z[1] + z[3] - 10; y += 50) { g.moveTo(x, y); g.lineTo(x + 18, y - 8); }
    g.stroke(); g.fillStyle = pal.mut; g.font = "600 13px Lexend,sans-serif"; g.fillText("ICE", z[0] + 8, z[1] + 18);
  }
  /* field needles */
  if (P.field) {
    for (let x = 30; x < MM.W; x += 40) for (let y = 30; y < MM.H; y += 40) {
      const B = MM.field(w, x, y), m = Math.hypot(B[0], B[1]); if (m < 1e-9) continue;
      const a = Math.min(1, Math.max(0.15, (Math.log10(m) + 7.2) / 2.5)), ux = B[0] / m, uy = B[1] / m, L = 11;
      g.globalAlpha = a; g.lineWidth = 3; g.lineCap = "round";
      g.strokeStyle = "#e03131"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + ux * L, y + uy * L); g.stroke();
      g.strokeStyle = pal.dark ? "#cfd6ea" : "#7c869e"; g.beginPath(); g.moveTo(x, y); g.lineTo(x - ux * L, y - uy * L); g.stroke();
      g.globalAlpha = 1;
    }
  }
  /* pits */
  for (const p of lv.pits) { if (!p[2]) continue; const gr = g.createRadialGradient(p[0], p[1], 2, p[0], p[1], p[2]); gr.addColorStop(0, "#000"); gr.addColorStop(.75, "#111"); gr.addColorStop(1, pal.dark ? "#3a405a" : "#6b7285"); g.fillStyle = gr; g.beginPath(); g.arc(p[0], p[1], p[2], 0, 7); g.fill(); }
  /* dock */
  const pulse = RM ? 0 : Math.sin(now / 300) * 2;
  g.strokeStyle = pal.dock; g.lineWidth = 6; g.beginPath(); g.arc(lv.dock[0], lv.dock[1], 27 + pulse, 0, 7); g.stroke();
  g.fillStyle = pal.dock + "33"; g.beginPath(); g.arc(lv.dock[0], lv.dock[1], 24, 0, 7); g.fill();
  /* walls */
  for (const r of w.walls) {
    g.fillStyle = pal.wall; g.fillRect(r[0], r[1], r[2], r[3]);
    g.strokeStyle = pal.grain; g.lineWidth = 1.5; g.beginPath();
    if (r[2] >= r[3]) for (let y = r[1] + 8; y < r[1] + r[3]; y += 12) { g.moveTo(r[0] + 2, y); g.lineTo(r[0] + r[2] - 2, y); }
    else for (let x = r[0] + 8; x < r[0] + r[2]; x += 12) { g.moveTo(x, r[1] + 2); g.lineTo(x, r[1] + r[3] - 2); }
    g.stroke(); g.strokeStyle = pal.wall2; g.lineWidth = 2; g.strokeRect(r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2);
  }
  /* steel doors */
  (lv.doors || []).forEach((d, i) => {
    const r = MM.doorRect(w, i); if (r[2] < 1 || r[3] < 1) return;
    const gr = g.createLinearGradient(r[0], r[1], r[0] + r[2], r[1] + r[3]); gr.addColorStop(0, "#c5ccd8"); gr.addColorStop(1, "#7d8799");
    g.fillStyle = gr; g.fillRect(r[0], r[1], r[2], r[3]); g.strokeStyle = "#4a5263"; g.lineWidth = 2; g.strokeRect(r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2);
    g.fillStyle = "#4a5263"; for (let k = 0; k < 3; k++) { const px = r[2] >= r[3] ? r[0] + (k + .5) * r[2] / 3 : r[0] + r[2] / 2, py = r[2] >= r[3] ? r[1] + r[3] / 2 : r[1] + (k + .5) * r[3] / 3; g.beginPath(); g.arc(px, py, 2.5, 0, 7); g.fill(); }
    g.fillStyle = "#231a00"; g.font = "700 11px Lexend,sans-serif"; g.textAlign = "center"; if (r[3] > 40) g.fillText(d.m, r[0] + r[2] / 2, r[1] + 14);
  });
  /* magnets */
  lv.mags.forEach((m, i) => drawMag(m, w.mags[i], lv, now));
  /* bolts */
  lv.bolts.forEach((b, i) => { if (!w.got[i]) drawBolt(b[0], b[1], now); });
  /* fx */
  cur.fx = cur.fx.filter(f => now - f.t < 600);
  for (const f of cur.fx) { const k = (now - f.t) / 600; g.strokeStyle = `rgba(242,182,50,${1 - k})`; g.lineWidth = 4; g.beginPath(); g.arc(f.x, f.y, 14 + k * 30, 0, 7); g.stroke(); }
  /* ball */
  let bx = w.ball.x, by = w.ball.y, br = MM.BR;
  if (w.status === "fall" && cur.fallT) { const k = Math.min(1, (now - cur.fallT) / 650); bx += (w.fallAt[0] - bx) * k; by += (w.fallAt[1] - by) * k; br *= 1 - .85 * k; }
  g.fillStyle = pal.shadow; g.beginPath(); g.ellipse(bx + 3, by + 5, br, br * .8, 0, 0, 7); g.fill();
  if (lv.ball === "puck") {
    g.fillStyle = "#fff"; g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill();
    g.fillStyle = "#e03131"; g.beginPath(); g.arc(bx, by, br - 3, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.font = `700 ${Math.round(br)}px Fredoka,Lexend,sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("N", bx, by + 1); g.textBaseline = "alphabetic";
  } else {
    const gr = g.createRadialGradient(bx - br * .35, by - br * .4, 1, bx, by, br); gr.addColorStop(0, "#ffffff"); gr.addColorStop(.35, "#c9d0db"); gr.addColorStop(1, "#5a6272");
    g.fillStyle = gr; g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill();
  }
  /* force arrow */
  if (w.status === "play") {
    const a = MM.accel(w, w.ball.x, w.ball.y), am = Math.hypot(a[0], a[1]);
    if (am > 8) {
      const L = Math.min(90, 10 + 26 * Math.log10(1 + am / 20)), ux = a[0] / am, uy = a[1] / am, x0 = w.ball.x + ux * (br + 3), y0 = w.ball.y + uy * (br + 3), x1 = x0 + ux * L, y1 = y0 + uy * L;
      g.strokeStyle = am >= MM.STATIC * MM.fric(w, w.ball.x, w.ball.y) || Math.hypot(w.ball.vx, w.ball.vy) > 5 ? "#f2b632" : "#f2b63288";
      g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(x1 + ux * 8, y1 + uy * 8); g.lineTo(x1 - uy * 7, y1 + ux * 7); g.lineTo(x1 + uy * 7, y1 - ux * 7); g.closePath(); g.fill();
    }
  }
  if (flashMsg && now < flashMsg.until) {
    g.font = "600 18px Lexend,sans-serif"; g.textAlign = "center"; const tw = g.measureText(flashMsg.t).width + 30;
    g.fillStyle = "rgba(20,26,46,.85)"; roundRect(g, 400 - tw / 2, 20, tw, 36, 12); g.fill(); g.fillStyle = "#fff"; g.fillText(flashMsg.t, 400, 44);
  }
  g.textAlign = "left";
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawMag(m, st, lv, now) {
  const g = cx, on = m.perm || st.on, pole = m.perm ? m.pole : st.pole, puck = lv.ball === "puck";
  const col = puck ? (pole === "N" ? "#e03131" : "#1c7ed6") : (m.perm ? (pole === "N" ? "#e03131" : "#1c7ed6") : "#f08c00");
  const s = MM.strength(m, st);
  if (on && !m.perm) {
    const R = MM.reach(s);
    g.setLineDash([6, 8]); g.strokeStyle = col + "66"; g.lineWidth = 2; g.beginPath(); g.arc(m.x, m.y, R, 0, 7); g.stroke(); g.setLineDash([]);
    const gr = g.createRadialGradient(m.x, m.y, 10, m.x, m.y, 48 + (RM ? 0 : Math.sin(now / 180) * 3));
    gr.addColorStop(0, col + "aa"); gr.addColorStop(1, col + "00"); g.fillStyle = gr; g.beginPath(); g.arc(m.x, m.y, 52, 0, 7); g.fill();
  }
  if (m.perm) {
    g.fillStyle = "#8b93a5"; g.beginPath(); g.arc(m.x, m.y, 22, 0, 7); g.fill();
    g.fillStyle = col; g.beginPath(); g.arc(m.x, m.y, 15, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.font = "700 15px Fredoka,Lexend,sans-serif"; g.textAlign = "center"; g.fillText(pole, m.x, m.y + 5);
    return;
  }
  /* coil: one ring for every 10 turns */
  const rings = Math.max(1, Math.round(m.turns / 10)), R0 = 12 + rings * 3;
  g.fillStyle = pal.dark ? "#3a2a1a" : "#5c4027"; g.beginPath(); g.arc(m.x, m.y, R0 + 3, 0, 7); g.fill();
  for (let k = 0; k < rings; k++) { g.strokeStyle = k % 2 ? "#c77b30" : "#e0954a"; g.lineWidth = 3; g.beginPath(); g.arc(m.x, m.y, R0 - k * 3, 0, 7); g.stroke(); }
  g.fillStyle = on ? col : (puck ? col + "77" : "#6b7285"); g.beginPath(); g.arc(m.x, m.y, 11, 0, 7); g.fill();
  g.fillStyle = "#fff"; g.font = "700 14px Fredoka,Lexend,sans-serif"; g.textAlign = "center"; g.fillText(m.id, m.x, m.y + 5);
  if (puck) { g.fillStyle = col; g.font = "700 12px Lexend,sans-serif"; g.fillText(pole + " up", m.x, m.y + R0 + 17); }
  if (on && lv.dial) { g.fillStyle = pal.ink; g.font = "600 11px Lexend,sans-serif"; g.fillText("🔋".repeat(st.bat), m.x, m.y - R0 - 8); }
}
function drawBolt(x, y, now) {
  const g = cx, r = 9, a0 = RM ? 0 : now / 900;
  g.fillStyle = "#f2b632"; g.strokeStyle = "#8a6500"; g.lineWidth = 2; g.beginPath();
  for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3; g[k ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.closePath(); g.fill(); g.stroke(); g.fillStyle = pal.floor; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill();
}

/* ---------- win ---------- */
function win() {
  stopLoop();
  const w = cur.w, lv = w.lv, li = cur.li, sl = MM.starList(w), n = MM.stars(w), old = P.stars[lv.id] || 0;
  if (n > old) { P.stars[lv.id] = n; saveP(); }
  GS.run(`${lv.n}: ${n} of 3 stars (energy ${w.used.toFixed(1)} of ${lv.energy.par})`);
  const nxt = li + 1 < MM_L.length ? li + 1 : -1, chEnd = nxt < 0 || MM_L[nxt].ch !== lv.ch;
  const ov = document.createElement("div"); ov.className = "ov";
  ov.innerHTML = `<div class="card"><h3>🎉 Docked!</h3><p class="big stars" aria-label="${n} of 3 stars">${ST_(n)}</p>
    <ul class="ck"><li>${sl.dock ? "✅" : "⬜"} Reached the dock</li><li>${sl.bolts ? "✅" : "⬜"} Collected all bolts (${w.got.filter(Boolean).length} of ${lv.bolts.length})</li>
    <li>${sl.energy ? "✅" : "⬜"} Energy used: ${w.used.toFixed(1)} (target ${lv.energy.par} or less)</li></ul>
    <p><b>What you learned:</b> ${esc(lv.lesson)}</p>
    ${n < 3 ? `<p class="k">${!sl.bolts ? "Tip: bolts off the main path need an extra magnet hop." : "Tip: switch magnets off as soon as the ball arrives, and use fewer batteries when you can."}</p>` : ""}
    <div class="row"><button id="nx">${chEnd && !P.quiz[lv.ch] ? "❓ Chapter check" : nxt >= 0 ? "▶ Next level" : "🏆 Finish"}</button><button class="g" id="rp">↺ Replay</button><button class="g" id="ovm">☰ Levels</button></div></div>`;
  $("bw").appendChild(ov);
  say(`Docked! ${n} of 3 stars. ${lv.lesson}`);
  $("nx").onclick = () => chEnd && !P.quiz[lv.ch] ? quiz(lv.ch, 0, nxt) : nxt >= 0 ? startLevel(nxt) : master();
  $("rp").onclick = () => play(li); $("ovm").onclick = menu; $("nx").focus();
}

/* ---------- chapter check questions ---------- */
function quiz(cid, qi, nxt, tally) {
  stopLoop(); cur = null;
  tally = tally || { c: 0 };
  const Q = MM_Q[cid], q = Q[qi], c = CH[cid];
  stage.innerHTML = `<h2>${c.i} Chapter check: ${esc(c.n)}</h2><p class="k">Question ${qi + 1} of ${Q.length}</p><p><b>${esc(q[0])}</b></p><div class="opts" id="opts"></div><div id="fb"></div>`;
  const order = q[1].map((t, i) => i).sort(() => Math.random() - .5);
  let first = true;
  order.forEach(i => {
    const b = document.createElement("button"); b.textContent = q[1][i];
    b.onclick = () => {
      const ok = i === q[2];
      if (first) { GS.answer(q[4], ok); if (ok) tally.c++; first = false; }
      b.classList.add(ok ? "ok" : "no");
      if (!ok) { $("fb").innerHTML = `<div class="fb no">Not quite. Try another answer.</div>`; say("Not quite. Try another answer."); return; }
      stage.querySelectorAll("#opts button").forEach(x => x.disabled = true);
      const more = qi + 1 < Q.length;
      $("fb").innerHTML = `<div class="fb ok"><b>Right!</b> ${esc(q[3])}</div><div class="row"><button id="qn">${more ? "Next question" : "Finish check"}</button></div>`;
      say("Right! " + q[3]);
      $("qn").onclick = () => more ? quiz(cid, qi + 1, nxt, tally) : quizDone(cid, nxt, tally); $("qn").focus();
    };
    $("opts").appendChild(b);
  });
}
function quizDone(cid, nxt, tally) {
  const n = MM_Q[cid].length; P.quiz[cid] = true; saveP();
  GS.run(`Chapter check ${CH[cid].n}: ${tally.c} of ${n} right on the first try`);
  stage.innerHTML = `<h2>✅ Chapter check done</h2><p>You got <b>${tally.c} of ${n}</b> right on the first try.</p>
    <div class="row">${nxt >= 0 ? `<button id="go">▶ Next chapter</button>` : `<button id="go">🏆 Finish</button>`}<button class="g" id="m">☰ Levels</button></div>`;
  $("go").onclick = () => nxt >= 0 ? startLevel(nxt) : master(); $("m").onclick = menu; $("go").focus();
}

/* ---------- Magnet Master card ---------- */
function master() {
  stopLoop(); cur = null;
  const won = MM_L.filter(l => P.stars[l.id]).length, st = totalStars(), all = won === MM_L.length;
  stage.innerHTML = `<h2>${all ? "🏆 Magnet Master" : "🧲 Your Magnet Maze progress"}</h2>
  <p class="big">${st} <span class="stars">★</span> <span class="k">of ${MM_L.length * 3}</span></p>
  <p>${won} of ${MM_L.length} levels finished · ${MM_CH.filter(c => P.quiz[c.id]).length} of 4 chapter checks done.</p>
  <h3>What you can now explain</h3>
  <ul><li>Magnets push and pull at a distance through an invisible field.</li>
  <li>Magnetic force gets weaker as distance grows.</li>
  <li>More current and more coil turns make an electromagnet stronger.</li>
  <li>Like poles repel, unlike poles attract, and reversing the current swaps an electromagnet's poles.</li>
  <li>Compass needles show a field's direction: away from north, toward south.</li></ul>
  ${all && st < MM_L.length * 3 ? `<p class="k">Go back for the missing stars: every level can be finished with all 3.</p>` : ""}
  <div class="row"><button id="m">☰ Levels</button></div>`;
  $("m").onclick = menu;
}

menu();

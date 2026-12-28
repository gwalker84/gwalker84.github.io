/* Cart Crash Canyon: menu, garage, questions and drawing. Physics lives in engine.js, levels in data.js. */
(function () {
"use strict";
const E = CCE, LV = CC_LEVELS;
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = id => document.getElementById(id);
const app = $("app"), live = $("live");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = n => Math.round(n).toLocaleString();
let cur = null; // the level being played
const GS = MWGame({ name: "Cart Crash Canyon", key: "ccrash", area: "sci", site: "Science Lab", where: () => !cur ? "Menu" : cur.free ? "Free Crash" : "Level " + cur.L.n + ": " + cur.L.t });
GS.box($("save"));

/* ---------- saved progress ---------- */
let P = { lv: {}, log: {} };
try { const s = JSON.parse(localStorage.getItem("cartCrash1")); if (s) P = Object.assign(P, s); } catch (e) {}
function saveP() { try { localStorage.setItem("cartCrash1", JSON.stringify(P)); } catch (e) {} }
function lp(id) { return P.lv[id] || (P.lv[id] = { stars: [0, 0, 0] }); }
function teacherHere() { try { if (sessionStorage.getItem("mwTeacherToken")) return true; const r = JSON.parse(localStorage.getItem("mwTeacherRemember") || "null"); return !!(r && r.token && r.exp > Date.now()); } catch (e) { return false; } }
function isOpen(i) { return i === 0 || teacherHere() || (lp(LV[i - 1].id).done); }
function freeOpen() { return teacherHere() || !!lp("L3").done; }
const starStr = st => "★".repeat(st.filter(Boolean).length) + "☆".repeat(3 - st.filter(Boolean).length);

/* ---------- Bumper picture for the menu ---------- */
const BUMPER_SVG = `<svg class="bumper" viewBox="0 0 360 230" role="img" aria-label="Bumper the test buddy riding an orange cart down a red canyon hill">
<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc6f0"/><stop offset="1" stop-color="#fbe0b5"/></linearGradient></defs>
<rect width="360" height="230" rx="22" fill="url(#sk)"/>
<path d="M0 150 L40 120 L70 128 L95 96 L140 104 L160 90 L210 98 L235 80 L290 92 L320 76 L360 88 L360 230 L0 230Z" fill="#d0794a" opacity=".55"/>
<path d="M0 70 C90 75 150 150 360 170 L360 230 L0 230Z" fill="#b5502c"/><path d="M0 70 C90 75 150 150 360 170" stroke="#6b3418" stroke-width="6" fill="none"/>
<g transform="translate(176 130) rotate(18)">
<rect x="-44" y="-38" width="88" height="34" rx="8" fill="#e8701a" stroke="#7a3410" stroke-width="3"/>
<rect x="44" y="-32" width="10" height="22" rx="3" fill="#f39bb4"/>
<circle cx="-26" cy="-2" r="11" fill="#333"/><circle cx="-26" cy="-2" r="4" fill="#ccc"/><circle cx="26" cy="-2" r="11" fill="#333"/><circle cx="26" cy="-2" r="4" fill="#ccc"/>
<rect x="-14" y="-82" width="30" height="46" rx="10" fill="#3a7bd5" stroke="#1d3f73" stroke-width="3"/>
<circle cx="1" cy="-98" r="17" fill="#ffe2b8" stroke="#8a5a2b" stroke-width="3"/>
<rect x="-14" y="-106" width="30" height="10" rx="5" fill="#f2b632" stroke="#8a5a2b" stroke-width="2"/><circle cx="-5" cy="-101" r="3" fill="#333"/><circle cx="8" cy="-101" r="3" fill="#333"/>
<path d="M-5 -90 Q2 -85 9 -90" stroke="#8a5a2b" stroke-width="2.5" fill="none"/>
<path d="M14 -70 L40 -86" stroke="#1d3f73" stroke-width="7" stroke-linecap="round"/>
</g>
<g font-family="Fredoka,sans-serif" font-weight="700"><text x="22" y="44" font-size="30" fill="#fff" stroke="#b5431f" stroke-width="5" paint-order="stroke">WHEE!</text></g>
</svg>`;

/* ---------- menu ---------- */
function menu() {
  stopLoop(); cur = null;
  let next = LV.findIndex(L => !lp(L.id).done); if (next < 0) next = LV.length;
  const total = LV.reduce((a, L) => a + lp(L.id).stars.filter(Boolean).length, 0);
  app.innerHTML = `<section class="hero card"><div><h2>Ready to crash?</h2>
  <p>Bumper the test buddy rides a cart down the hills of a red rock canyon. You pick the starting height, the load, the wheels and the bumper. Predict what will happen, launch, and watch the crash.</p>
  <p>Every level teaches a big idea about forces and energy: gravity, potential and kinetic energy, friction, and Newton's laws.</p>
  <p class="k">Stars: ${total} of ${LV.length * 3}</p></div>${BUMPER_SVG}</section>
  <h2 style="margin:18px 0 0;font-size:24px">Levels</h2>
  <div class="lvls" id="lvls">${LV.map((L, i) => { const o = isOpen(i), s = lp(L.id); return `<button type="button" data-i="${i}" class="${i === next ? "next" : ""}" ${o ? "" : "disabled"} aria-label="Level ${L.n}: ${esc(L.t)}. ${o ? (s.done ? "Done, " + s.stars.filter(Boolean).length + " stars" : "Open") : "Locked"}">
   <span class="e" aria-hidden="true">${o ? L.e : "🔒"}</span><b>${L.n}. ${esc(L.t)}</b><small>${esc(L.blurb)}</small>
   <span class="row" style="margin-top:4px"><span class="tag">${esc(L.std)}</span><span class="stars" aria-hidden="true">${s.done ? starStr(s.stars) : ""}</span></span></button>`; }).join("")}
   <button type="button" data-free="1" ${freeOpen() ? "" : "disabled"} aria-label="Free Crash: ${freeOpen() ? "open" : "locked until you finish level 3"}"><span class="e" aria-hidden="true">${freeOpen() ? "🧪" : "🔒"}</span><b>Free Crash</b><small>${freeOpen() ? "Any track, every part. Test your own ideas and keep a data log." : "Finish level 3 to open."}</small></button>
  </div>
  <details class="teach card"><summary>For teachers</summary>
  <p>Students change one thing at a time (height, mass, wheels, bumper, seat belt), predict before the first launch, then answer two questions after they meet each goal. Every run is saved in a run log on the page so students can compare data.</p>
  <ul>${LV.map(L => `<li><b>${L.n}. ${esc(L.t)}</b> (${esc(L.std)}): ${esc(L.goalText)}</li>`).join("")}</ul>
  <p>Stars: meet the goal, predict right on the first try, and answer both questions right on the first try. Scores go to your results sheet as "Cart Crash Canyon" with each question tagged by standard. Levels open in order (all open when you are signed in as the teacher).</p>
  <p class="k">The physics: g = 9.8 m/s², cart 20 kg, sandbags 10 kg each. Kinetic energy = ½mv², potential energy = mgh. Bumper force = Bumper's mass × v² ÷ (2 × stopping distance).</p></details>`;
  app.querySelectorAll("#lvls button").forEach(b => b.onclick = () => b.dataset.free ? play(-1) : play(+b.dataset.i));
  scrollTo(0, 0);
}

/* ---------- play ---------- */
function defOf(L) { return Object.assign({}, L.track, { crates: L.crates, ice: L.ice, park: L.park, wall: L.wall, goal: L.goal, line: L.line, zone: L.zone }); }
function play(i, freeTrack) {
  stopLoop();
  const free = i < 0;
  const L = free ? LV[freeTrack == null ? (P.freeTrack || 0) : freeTrack] : LV[i];
  const s0 = (P.setup || {})[free ? "free" : L.id] || {};
  cur = { i, free, L, def: defOf(L), phase: "ready", R: null, slow: false, fx: [], shake: 0,
    setup: Object.assign({ h: L.h0, bags: 0, wheels: L.wheels, bumper: "none", belt: false }, s0) };
  if (free) { cur.def.goal = R => ({ ok: true, msg: freeSummary(R) }); cur.heights = []; for (let h = 1; h <= 12; h++) cur.heights.push(h); }
  else cur.heights = L.heights;
  if (cur.heights.indexOf(cur.setup.h) < 0) cur.setup.h = cur.heights.includes(L.h0) ? L.h0 : cur.heights[Math.floor(cur.heights.length / 2)];
  if (!free) { if (!L.parts.wheels) cur.setup.wheels = L.wheels; if (!L.parts.bags) cur.setup.bags = 0; if (!L.parts.bumper) cur.setup.bumper = "none"; }
  const S = lp(L.id);
  if (!free && !S.preDone) cur.phase = "pre";
  app.innerHTML = `<div class="hud"><button type="button" class="g" id="back">← Levels</button>
   <span class="pill">${free ? "🧪 Free Crash" : L.e + " Level " + L.n + ": " + esc(L.t)}</span>${free ? "" : `<span class="pill">${esc(L.std)}</span><span class="pill stars" id="hstars" aria-label="Stars">${starStr(S.stars)}</span>`}<span class="sp"></span>
   ${free ? `<label class="k" for="trk">Track</label><select id="trk">${LV.map((x, j) => `<option value="${j}" ${x === L ? "selected" : ""}>${x.e} ${esc(x.t)}</option>`).join("")}</select>` : ""}</div>
   <div class="goal" id="goalbox">${free ? `<b>Free Crash.</b> Every part is unlocked. Change one thing at a time and compare runs in the log.` : `<b>Goal:</b> ${esc(L.goalText)}<br><span class="k">${esc(L.intro)}</span>${L.newPart && !S.done ? `<br><span class="k">🆕 New part: ${esc(L.newPart)}</span>` : ""}`}</div>
   <div id="qbox"></div>
   <div class="stage"><canvas id="cv" tabindex="0" aria-label="Canyon view. Press Space to launch the cart."></canvas></div>
   <div class="meters" aria-hidden="true"><span class="pill" id="mSp">Speed 0.0 m/s</span><span class="pill" id="mH">Height 0.0 m</span><span class="pill pe" id="mPE">Potential 0 J</span><span class="pill ke" id="mKE">Kinetic 0 J</span><span class="pill ht" id="mHT">Heat 0 J</span><span class="pill cr" id="mCR">Crash 0 J</span></div>
   <div class="panel"><div class="card garage" id="garage"></div><div id="side"></div></div>
   <div class="card" style="margin-top:12px"><h3 style="margin:0">📋 Run log</h3><div class="logwrap" id="log"></div></div>`;
  $("back").onclick = menu;
  if (free) $("trk").onchange = e => { P.freeTrack = +e.target.value; saveP(); play(-1, +e.target.value); };
  const cv = $("cv");
  cv.onclick = () => { if (cur && (cur.phase === "ready" || (cur.phase === "result" && !cur.postOpen))) launch(); };
  garage(); side(); logTable(); preview();
  if (cur.phase === "pre") askPre();
  sizeCanvas(); startLoop();
  scrollTo(0, 0);
}
function freeSummary(R) {
  const bits = [];
  if (R.impactV != null) bits.push("Hit at " + R.impactV.toFixed(1) + " m/s with " + fmt(R.impactKE) + " J");
  if (R.crates.length) bits.push(R.knocked + " of " + R.crates.length + " boxes knocked");
  if (R.ice) bits.push(R.ice.broken ? "ice smashed" : "ice held");
  if (R.park && R.park.hit) bits.push("parked cart rolled to " + R.park.x.toFixed(1) + " m");
  if (R.wall && R.dummyF) bits.push("Bumper felt " + fmt(R.dummyF) + " N");
  if (R.fell) bits.push("splashed into the river");
  if (R.wrecked) bits.push("hard landing");
  return bits.join(", ") || "The cart rolled to a stop.";
}

/* ---------- garage (the controls) ---------- */
function partOn(k) { if (cur.free) return true; if (k === "belt") return true; return !!cur.L.parts[k]; }
function garage() {
  const st = cur.setup, busy = cur.phase === "run" || cur.phase === "pre";
  const mass = E.CART + E.BAG * st.bags;
  const choice = (k, obj) => `<div class="choice" role="group" aria-label="${k}">${Object.keys(obj).map(id => `<button type="button" data-k="${k}" data-v="${id}" aria-pressed="${st[k] === id}" ${busy ? "disabled" : ""}><span aria-hidden="true">${obj[id].e}</span> ${esc(obj[id].t)}</button>`).join("")}</div>`;
  const fixed = [];
  if (!partOn("bags")) fixed.push("Empty cart (20 kg)"); if (!partOn("wheels")) fixed.push(E.WHEELS[st.wheels].t); if (!partOn("bumper")) fixed.push("Bare metal bumper");
  $("garage").innerHTML = `<h3 style="margin:0">🔧 Garage</h3>
   <div class="part"><span id="lbH">Start height</span><div class="step"><button type="button" class="g" id="hDn" aria-label="Lower start" ${busy ? "disabled" : ""}>−</button><output id="hOut" aria-labelledby="lbH">${st.h} m</output><button type="button" class="g" id="hUp" aria-label="Higher start" ${busy ? "disabled" : ""}>+</button></div></div>
   ${partOn("bags") ? `<div class="part"><span id="lbB">Sandbags</span><div class="step"><button type="button" class="g" id="bDn" aria-label="Fewer sandbags" ${busy ? "disabled" : ""}>−</button><output id="bOut" aria-labelledby="lbB">${st.bags} · ${mass} kg</output><button type="button" class="g" id="bUp" aria-label="More sandbags" ${busy ? "disabled" : ""}>+</button></div></div>` : ""}
   ${partOn("wheels") ? `<div class="part"><span>Wheels</span>${choice("wheels", E.WHEELS)}</div>` : ""}
   ${partOn("bumper") ? `<div class="part"><span>Bumper</span>${choice("bumper", E.BUMPERS)}</div>` : ""}
   <div class="part"><span>Seat belt</span><div class="choice"><button type="button" id="belt" aria-pressed="${st.belt}" ${busy ? "disabled" : ""}>${st.belt ? "🔒 Buckled" : "🔓 Not buckled"}</button></div></div>
   ${fixed.length ? `<p class="fixed" style="margin:0">Set for this level: ${fixed.map(esc).join(", ")}.</p>` : ""}
   <div class="go"><button type="button" class="launch" id="launch" ${cur.phase !== "ready" && cur.phase !== "result" ? "disabled" : ""}>🚀 Launch</button><button type="button" class="g" id="reset" ${cur.phase === "pre" ? "disabled" : ""}>↺ Reset</button><button type="button" class="g" id="slow" aria-pressed="${cur.slow}">${cur.slow ? "🐢 Slow motion on" : "🐢 Slow motion"}</button></div>
   <p class="keys">Keys: ↑ ↓ change height, Space launches, R resets.</p>`;
  const H = cur.heights;
  const setH = d => { const j = Math.max(0, Math.min(H.length - 1, H.indexOf(st.h) + d)); st.h = H[j]; changed(); };
  $("hDn").onclick = () => setH(-1); $("hUp").onclick = () => setH(1);
  if ($("bDn")) { $("bDn").onclick = () => { st.bags = Math.max(0, st.bags - 1); changed(); }; $("bUp").onclick = () => { st.bags = Math.min(3, st.bags + 1); changed(); }; }
  $("garage").querySelectorAll("[data-k]").forEach(b => b.onclick = () => { st[b.dataset.k] = b.dataset.v; changed(b); });
  $("belt").onclick = () => { st.belt = !st.belt; changed($("belt")); };
  $("launch").onclick = launch; $("reset").onclick = reset;
  $("slow").onclick = () => { cur.slow = !cur.slow; const b = $("slow"); b.setAttribute("aria-pressed", cur.slow); b.textContent = cur.slow ? "🐢 Slow motion on" : "🐢 Slow motion"; };
}
function changed(focusEl) {
  const id = focusEl && (focusEl.id || (focusEl.dataset.k + ":" + focusEl.dataset.v));
  const act = document.activeElement && document.activeElement.id;
  P.setup = P.setup || {}; P.setup[cur.free ? "free" : cur.L.id] = Object.assign({}, cur.setup); saveP();
  if (cur.phase === "result") { cur.phase = "ready"; side(); }
  garage(); preview();
  const back = act && $(act) ? $(act) : id && id.indexOf(":") > 0 ? $("garage").querySelector(`[data-k="${id.split(":")[0]}"][data-v="${id.split(":")[1]}"]`) : null;
  if (back) back.focus();
  live.textContent = "Start height " + cur.setup.h + " m, cart " + (E.CART + E.BAG * cur.setup.bags) + " kg, " + E.WHEELS[cur.setup.wheels].t + ", " + E.BUMPERS[cur.setup.bumper].t + " bumper, seat belt " + (cur.setup.belt ? "on" : "off") + ".";
}
function preview() { cur.R = E.makeRun(cur.def, cur.setup); cur.fx = []; cur.cam = null; cur.dirty = true; meters(); }
function reset() { if (!cur || cur.phase === "pre") return; cur.phase = "ready"; preview(); garage(); side(); $("cv").focus(); }

/* ---------- side panel: result + questions ---------- */
function side() {
  const el = $("side"); if (!el) return;
  const R = cur.R;
  if (cur.phase === "result" && R && R.done) {
    const g = R.goal, rows = [];
    rows.push("Top speed: " + R.maxV.toFixed(1) + " m/s");
    if (R.impactV != null) rows.push("Speed at the crash: " + R.impactV.toFixed(1) + " m/s (" + fmt(R.impactKE) + " J of kinetic energy)");
    rows.push("Heat from friction: " + fmt(R.heat) + " J");
    if (R.park && R.park.hit) rows.push("Force on each cart: " + fmt(R.parkF) + " N (equal and opposite)");
    if (R.wall && R.wall.hit) rows.push("Force on Bumper: " + fmt(R.dummyF) + " N" + (R.belt ? " with the belt" : " (no belt)"));
    if (R.dummy.flew > 0.3) rows.push("Bumper flew " + R.dummy.flew.toFixed(1) + " m out of the cart!");
    el.innerHTML = `<div class="res ${g.ok && !cur.free ? "ok" : cur.free ? "" : "no"}" id="resbox" tabindex="-1"><h3>${cur.free ? "📊 Run results" : g.ok ? "✅ Goal met!" : "🔁 Not yet"}</h3><p style="margin:0">${esc(g.msg)}</p><ul>${rows.map(r => `<li>${esc(r)}</li>`).join("")}</ul>
     <div class="row"><button type="button" id="again">↺ Try again</button>${!cur.free && lp(cur.L.id).done && cur.i < LV.length - 1 && !cur.postOpen ? `<button type="button" class="g" id="nextL">Next level →</button>` : ""}</div></div>`;
    $("again").onclick = reset;
    if ($("nextL")) $("nextL").onclick = () => play(cur.i + 1);
  } else if (cur.phase === "run") {
    el.innerHTML = `<div class="res"><h3>💨 Rolling...</h3><p style="margin:0" class="k">Watch the energy bars in the corner: blue is potential energy, orange is kinetic, red is heat from friction, purple went into the crash.</p></div>`;
  } else {
    const W = E.WHEELS[cur.setup.wheels], B = E.BUMPERS[cur.setup.bumper], m = E.CART + E.BAG * cur.setup.bags, pe = m * E.g * cur.setup.h;
    el.innerHTML = `<div class="res"><h3>📐 Before you launch</h3><ul style="margin-top:0">
     <li>Cart mass: ${m} kg</li><li>Potential energy at ${cur.setup.h} m: ${fmt(pe)} J (m × g × h)</li><li>${esc(W.t)}: ${esc(W.d.toLowerCase())}</li>${partOn("bumper") ? `<li>${esc(B.t)} bumper: ${esc(B.note.toLowerCase())}</li>` : ""}</ul></div>`;
  }
}

/* ---------- questions ---------- */
function qCard(Q, lead, onDone, allowRetry) {
  const box = $("qbox"); let tries = 0, okFirst = null;
  const order = Q.o.map((t, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd(Q.q.length * 31 + i) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  box.innerHTML = `<div class="q" role="group" aria-labelledby="qh"><div class="lead">${esc(lead)}</div><h3 id="qh">${esc(Q.q)}</h3><div class="opts">${order.map(i => `<button type="button" data-i="${i}">${esc(Q.o[i])}</button>`).join("")}</div><div id="qfb"></div></div>`;
  const btns = box.querySelectorAll(".opts button");
  btns[0].focus({ preventScroll: true }); box.scrollIntoView({ block: "nearest", behavior: RM ? "auto" : "smooth" });
  btns.forEach(b => b.onclick = () => {
    const i = +b.dataset.i, ok = i === Q.a; tries++;
    if (okFirst === null) { okFirst = ok; GS.answer(Q.std, ok); }
    b.classList.add(ok ? "ok" : "no");
    if (ok || !allowRetry) {
      btns.forEach(x => { x.disabled = true; if (+x.dataset.i === Q.a) x.classList.add("ok"); });
      $("qfb").innerHTML = `<div class="fb ${ok ? "ok" : "no"}">${ok ? "✅ Right!" : "❌ Not quite."} ${esc(Q.why)}</div><div class="row"><button type="button" id="qgo">${esc(lead.indexOf("Predict") === 0 ? "Let's find out →" : "Continue →")}</button></div>`;
      live.textContent = (ok ? "Right. " : "Not quite. ") + Q.why;
      $("qgo").focus(); $("qgo").onclick = () => { box.innerHTML = ""; onDone(okFirst); };
    } else { b.disabled = true; $("qfb").innerHTML = `<div class="fb no">❌ Not quite. Try another answer.</div>`; live.textContent = "Not quite. Try another answer."; }
  });
}
function rnd(seed) { const x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); }
function askPre() {
  const L = cur.L;
  qCard(L.pre, "Predict first", ok => {
    const S = lp(L.id); S.preDone = true; S.stars[1] = ok ? 1 : 0; saveP();
    cur.phase = "ready"; garage(); side(); stars(); $("launch").focus();
  }, false);
}
function askPost() {
  const L = cur.L, S = lp(L.id); cur.postOpen = true; let allFirst = true;
  qCard(L.post[0], "Crash report · question 1 of 2", ok1 => {
    allFirst = allFirst && ok1;
    qCard(L.post[1], "Crash report · question 2 of 2", ok2 => {
      allFirst = allFirst && ok2;
      if (!S.postDone) { S.postDone = true; S.stars[2] = allFirst ? 1 : 0; }
      S.done = true; saveP(); cur.postOpen = false; stars();
      GS.run("Level " + L.n + " " + L.t + ": " + S.stars.filter(Boolean).length + " stars");
      levelDone();
    }, true);
  }, true);
}
function levelDone() {
  const L = cur.L, S = lp(L.id), last = cur.i >= LV.length - 1;
  $("qbox").innerHTML = `<div class="q done-card"><div class="lead">Level ${L.n} complete</div><div class="big stars" aria-label="${S.stars.filter(Boolean).length} of 3 stars">${starStr(S.stars)}</div>
   <p style="margin:4px 0">${S.stars[0] ? "★ Goal met" : ""}${S.stars[1] ? " · ★ Predicted right" : " · ☆ Prediction"}${S.stars[2] ? " · ★ Crash report first try" : " · ☆ Crash report"}</p>
   <div class="row" style="justify-content:center">${last ? `<button type="button" id="dn">🏆 Back to levels</button>` : `<button type="button" id="dn">Next level →</button>`}<button type="button" class="g" id="stay">Keep crashing here</button></div>
   ${last ? `<p class="k">You finished every level! Free Crash is open for your own experiments.</p>` : ""}</div>`;
  $("dn").focus(); $("dn").onclick = () => last ? menu() : play(cur.i + 1);
  $("stay").onclick = () => { $("qbox").innerHTML = ""; side(); };
  side();
}
function stars() { const h = $("hstars"); if (h && !cur.free) h.textContent = starStr(lp(cur.L.id).stars); }

/* ---------- launching and finishing ---------- */
function launch() {
  if (cur && cur.phase === "result") cur.phase = "ready";
  if (!cur || cur.phase !== "ready") return;
  preview(); cur.phase = "run"; cur.runT0 = performance.now(); garage(); side();
  live.textContent = "Launched from " + cur.setup.h + " meters.";
  const cv = $("cv"), r = cv.getBoundingClientRect();
  if (r.top < 0 || r.bottom > innerHeight) cv.scrollIntoView({ block: r.height < innerHeight - 40 ? "center" : "start", behavior: RM ? "auto" : "smooth" });
  cv.focus({ preventScroll: true });
}
function finished() {
  const R = cur.R, L = cur.L, g = R.goal;
  cur.phase = "result";
  const log = P.log[cur.free ? "free" : L.id] || (P.log[cur.free ? "free" : L.id] = []);
  log.push({ h: cur.setup.h, m: R.m, w: cur.setup.wheels, b: cur.setup.bumper, belt: cur.setup.belt, top: +R.maxV.toFixed(1), hit: R.impactV == null ? null : +R.impactV.toFixed(1), ke: R.impactKE == null ? null : Math.round(R.impactKE), heat: Math.round(R.heat), ok: !!g.ok, r: shortRes(R), trk: cur.free ? L.t : undefined });
  while (log.length > 12) log.shift();
  saveP(); logTable();
  if (!cur.free) GS.run("Level " + L.n + " run: " + (g.ok ? "goal met" : "not yet") + " (" + cur.setup.h + " m, " + R.m + " kg)");
  live.textContent = (cur.free ? "" : g.ok ? "Goal met! " : "Not yet. ") + g.msg;
  garage(); side();
  if (!cur.free && g.ok) {
    const S = lp(L.id);
    if (!S.stars[0]) { S.stars[0] = 1; saveP(); stars(); }
    if (!cur.postOpen && (!S.postDone || !S.done)) askPost();
  }
  const rb = $("resbox"); if (rb && !$("qbox").innerHTML) rb.focus({ preventScroll: true });
}
function shortRes(R) {
  if (R.fell) return "Splash"; if (R.wrecked) return "Hard landing";
  if (R.wall && R.wall.hit) return fmt(R.dummyF) + " N on Bumper";
  if (R.park && R.park.hit) return "Parked cart to " + R.park.x.toFixed(1) + " m";
  if (R.ice && R.ice.hitKE) return R.ice.broken ? "Ice smashed" : "Ice held";
  if (R.def.line != null) return R.past + " past line";
  if (R.crates.length) return R.knocked + " knocked";
  return "Stopped at " + R.cart.x.toFixed(0) + " m";
}
function logTable() {
  const el = $("log"); if (!el) return;
  const log = (P.log[cur.free ? "free" : cur.L.id] || []).slice().reverse();
  if (!log.length) { el.innerHTML = `<p class="k" style="margin:4px 0">Your runs will show up here so you can compare them.</p>`; return; }
  const n = (P.log[cur.free ? "free" : cur.L.id] || []).length;
  el.innerHTML = `<table class="log"><thead><tr><th>#</th>${cur.free ? "<th>Track</th>" : ""}<th>Height</th><th>Mass</th><th>Wheels</th><th>Bumper</th><th>Belt</th><th>Top speed</th><th>Crash speed</th><th>Kinetic energy at crash</th><th>Heat</th><th>Result</th></tr></thead><tbody>${log.map((r, j) => `<tr><td>${n - j}</td>${cur.free ? `<td>${esc(r.trk || "")}</td>` : ""}<td>${r.h} m</td><td>${r.m} kg</td><td>${esc(E.WHEELS[r.w].t)}</td><td>${esc(E.BUMPERS[r.b].t)}</td><td>${r.belt ? "Yes" : "No"}</td><td>${r.top} m/s</td><td>${r.hit == null ? "–" : r.hit + " m/s"}</td><td>${r.ke == null ? "–" : fmt(r.ke) + " J"}</td><td>${fmt(r.heat)} J</td><td>${r.ok && !cur.free ? "✅ " : ""}${esc(r.r)}</td></tr>`).join("")}</tbody></table>`;
}

/* ---------- drawing ---------- */
let raf = 0, last = 0, ctx = null, CW = 0, CH = 0, DPR = 1, mTimer = 0;
function sizeCanvas() {
  const cv = $("cv"); if (!cv) return;
  const w = cv.clientWidth || 600, h = Math.round(Math.max(230, Math.min(430, w * 0.48, innerHeight * 0.56)));
  DPR = Math.min(2, devicePixelRatio || 1);
  cv.style.height = h + "px"; cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
  CW = w; CH = h; ctx = cv.getContext("2d"); if (cur) cur.dirty = true;
}
addEventListener("resize", () => { if (cur) sizeCanvas(); });
function startLoop() { stopLoop(); last = performance.now(); raf = requestAnimationFrame(frame); }
function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
function frame(now) {
  raf = requestAnimationFrame(frame);
  if (!cur || !$("cv")) { stopLoop(); return; }
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const R = cur.R;
  if (cur.phase === "run" && R) {
    E.step(R, dt * (cur.slow ? 0.3 : 1) * (window.__ccMult || 1));
    for (const e of R.events) addFx(e); R.events.length = 0;
    if (R.done) finished();
    cur.dirty = true;
  }
  if (cur.fx.length || cur.shake > 0) cur.dirty = true;
  if (cur.dirty && document.visibilityState !== "hidden") { draw(dt); cur.dirty = false; }
  if (now - mTimer > 120) { mTimer = now; meters(); }
}
function meters() {
  if (!cur || !cur.R || !$("mSp")) return;
  const e = E.energy(cur.R);
  $("mSp").textContent = "Speed " + e.sp.toFixed(1) + " m/s"; $("mH").textContent = "Height " + Math.max(0, e.h).toFixed(1) + " m";
  $("mPE").textContent = "Potential " + fmt(e.pe) + " J"; $("mKE").textContent = "Kinetic " + fmt(e.ke) + " J"; $("mHT").textContent = "Heat " + fmt(e.heat) + " J"; $("mCR").textContent = "Crash " + fmt(e.crash) + " J";
}
function addFx(e) {
  const F = cur.fx;
  if (e.type === "bam") { F.push({ k: "word", x: e.x, y: e.y, w: e.word, big: e.big, t: 0, life: 1.1 }); if (e.big && !RM) cur.shake = 0.35; }
  else if (e.type === "puff" || e.type === "dust") { if (F.filter(f => f.k === "dust").length > 40) return; for (let i = 0; i < (e.big ? 7 : 3); i++) F.push({ k: "dust", x: e.x + (Math.random() - .5) * .6, y: e.y + Math.random() * .3, vx: (Math.random() - .5) * 2, vy: Math.random() * 1.2, r: .07 + Math.random() * .12, t: 0, life: .6 + Math.random() * .4 }); }
  else if (e.type === "splash") { for (let i = 0; i < 26; i++) F.push({ k: "drop", x: e.x + (Math.random() - .5), y: e.y, vx: (Math.random() - .5) * 5, vy: 3 + Math.random() * 6, t: 0, life: 1.4 }); F.push({ k: "word", x: e.x, y: e.y + 2, w: "SPLASH", big: true, t: 0, life: 1.4 }); if (!RM) cur.shake = .3; }
  else if (e.type === "eject") F.push({ k: "word", x: e.x, y: e.y + 1.2, w: "WHOA!", t: 0, life: 1.2 });
  else if (e.type === "jump") F.push({ k: "word", x: e.x, y: e.y + 1.6, w: "AIR!", t: 0, life: .9 });
}
/* ---------- Graphics: Fancy art (only changes how the canyon looks) ---------- */
const ccFancy = () => !!(window.WLGfx && WLGfx.q.fancy);
const CCA = {};
function ccCv(w, h) { const c = document.createElement("canvas"); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); return c; }
/* rock texture tile: speckles and short strata streaks */
function ccRock() {
  if (CCA.rock) return CCA.rock;
  const S = 160, c = ccCv(S, S), x = c.getContext("2d");
  for (let i = 0; i < 260; i++) { const r = rnd(i * 3.1), px = rnd(i * 7.7) * S, py = rnd(i * 5.3) * S, s = .6 + r * 2.2; x.fillStyle = r < .5 ? `rgba(60,20,5,${.08 + r * .12})` : `rgba(255,220,180,${.05 + r * .1})`; x.beginPath(); x.ellipse(px, py, s * 1.5, s, 0, 0, 7); x.fill(); }
  x.lineCap = "round";
  for (let i = 0; i < 18; i++) { const px = rnd(i * 11.3) * S, py = rnd(i * 13.7) * S, w = 10 + rnd(i * 2.9) * 30; x.strokeStyle = `rgba(70,25,8,${.08 + rnd(i) * .1})`; x.lineWidth = 1 + rnd(i * 4.1) * 2; for (const ox of [0, -S, S]) { x.beginPath(); x.moveTo(px + ox, py); x.lineTo(px + ox + w, py + (rnd(i * 6.6) - .5) * 3); x.stroke(); } }
  return CCA.rock = c;
}
function ccCloud(seed) {
  const k = "c" + seed; if (CCA[k]) return CCA[k];
  const c = ccCv(220, 90), x = c.getContext("2d");
  for (let i = 0; i < 7; i++) { const cx = 40 + rnd(seed * 9 + i) * 140, cy = 50 - rnd(seed * 5 + i) * 20, r = 18 + rnd(seed * 3 + i) * 18; const g = x.createRadialGradient(cx, cy - r * .3, r * .2, cx, cy, r); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  return CCA[k] = c;
}
function ccSky(cx, S) {
  /* sun glow */
  const sx = CW * 0.72, g = ctx.createRadialGradient(sx, 54, 8, sx, 54, 90); g.addColorStop(0, "rgba(255,246,210,.85)"); g.addColorStop(.3, "rgba(255,236,180,.35)"); g.addColorStop(1, "rgba(255,236,180,0)");
  ctx.fillStyle = g; ctx.fillRect(sx - 90, 0, 180, 150);
  /* slow clouds */
  const t = RM ? 0 : performance.now() / 1000;
  for (let i = 0; i < 4; i++) { const w = 220 * (.7 + rnd(i * 4.4) * .6), span = CW + w * 2, px = ((rnd(i * 2.2) * span - cx * S * (.08 + i * .02) - t * (3 + i)) % span + span) % span - w, py = 18 + rnd(i * 8.8) * CH * .22;
    ctx.globalAlpha = .75; ctx.drawImage(ccCloud(i), px, py, w, w * .41); }
  ctx.globalAlpha = 1;
  if (!RM) cur.dirty = true;
}
/* haze between the mesa layers */
function ccHaze(y0, y1, a) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(255,226,190,0)`); g.addColorStop(1, `rgba(255,226,190,${a})`); ctx.fillStyle = g; ctx.fillRect(0, y0, CW, y1 - y0); }
function ccGroundTex(P, X, Y, cx, cy, S) {
  const pat = ctx.createPattern(ccRock(), "repeat");
  if (pat.setTransform) pat.setTransform(new DOMMatrix().translate(-cx * S % 160, (cy * S) % 160));
  ctx.save(); ctx.beginPath(); ctx.moveTo(X(P.x0), CH + 10); for (const q of P.pts) ctx.lineTo(X(q[0]), Y(q[1])); ctx.lineTo(X(P.x1), CH + 10); ctx.closePath(); ctx.clip();
  ctx.fillStyle = pat; ctx.fillRect(0, 0, CW, CH);
  /* sun-lit top edge and darker depth */
  ctx.beginPath(); P.pts.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1])));
  ctx.strokeStyle = "rgba(255,210,160,.45)"; ctx.lineWidth = Math.max(4, S * .5); ctx.stroke();
  ctx.strokeStyle = "rgba(120,140,60,.55)"; ctx.lineWidth = Math.max(2, S * .14); ctx.stroke();
  ctx.restore();
  /* small desert bushes along the top */
  for (let x = Math.ceil(P.x0 / 3) * 3 + 1; x < P.x1 - .5; x += 3) { const r = rnd(x * 1.7); if (r < .45) continue; const y = E.yAt(P, x); const bx = X(x + (r - .5)), by = Y(y) + 2, s = S * (.18 + r * .16);
    ctx.fillStyle = "#6b7d3a"; ctx.beginPath(); ctx.ellipse(bx, by + s * .2, s * 1.2, s * .7, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#8fa352"; ctx.beginPath(); ctx.ellipse(bx - s * .3, by, s * .6, s * .4, 0, Math.PI, 0); ctx.fill(); }
}
function ccShadow(c, X, Y, S) {
  if (c.mode && c.mode !== "track") return;
  const T = cur.R.T, gy = E.groundAt ? E.groundAt(T, c.x) : null; if (gy == null || !isFinite(gy)) return;
  const h = Math.max(0, c.y - gy), a = Math.max(0, .3 - h * .05); if (a <= 0) return;
  ctx.fillStyle = `rgba(40,10,0,${a})`; ctx.beginPath(); ctx.ellipse(X(c.x), Y(gy) + 2, S * .7, S * .12, 0, 0, 7); ctx.fill();
}
// colors
const COL = { sky1: "#6fbbe9", sky2: "#fbe2b8", far: "#d99a6c", mid: "#c4673d", dirt: "#b5502c", dirt2: "#9a4224", rail: "#5b3416", tie: "#7c4a24", water: "#2f86c9", water2: "#5fb0e8" };
function draw(dt) {
  const R = cur.R, T = R.T, c = R.cart, d = R.dummy;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  // camera: ~15 m of height on screen, follow the cart (or Bumper while flying)
  const viewH = CW < 560 ? 10.5 : 11.5, S = CH / viewH, viewW = CW / S;
  let fx = c.x, fy = c.y;
  if (d.mode === "fly" && (c.mode !== "track" || Math.abs(c.v) < 1)) { fx = d.x; fy = d.y; }
  let tx = fx - viewW * 0.38;
  tx = Math.max(-2, Math.min(T.xmax + 2 - viewW, tx));
  let ty = fy - viewH * 0.38; ty = Math.max(T.ymin - 2.6, Math.min(T.ymax + 2.5 - viewH, ty));
  if (T.water && T.gaps.length && fx > T.gaps[0][0] - 9 && fx < T.gaps[0][1] + 3) ty = Math.min(ty, T.floor - 0.4);
  if (!cur.cam) cur.cam = { x: tx, y: ty };
  const k = cur.phase === "run" ? Math.min(1, dt * 6) : 1;
  cur.cam.x += (tx - cur.cam.x) * k; cur.cam.y += (ty - cur.cam.y) * k;
  let ox = 0, oy = 0;
  if (cur.shake > 0) { cur.shake -= dt; ox = (Math.random() - .5) * 8 * cur.shake / .35; oy = (Math.random() - .5) * 8 * cur.shake / .35; }
  const cx = cur.cam.x, cy = cur.cam.y;
  const X = x => (x - cx) * S + ox, Y = y => CH - (y - cy) * S + oy;
  // sky
  const gr = ctx.createLinearGradient(0, 0, 0, CH); gr.addColorStop(0, COL.sky1); gr.addColorStop(1, COL.sky2);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, CW, CH);
  const FZ = ccFancy();
  if (FZ) ccSky(cx, S);
  // sun
  ctx.fillStyle = "#fff3c4"; ctx.beginPath(); ctx.arc(CW * 0.72, 54, 20, 0, 7); ctx.fill();
  // far mesas (parallax)
  if (FZ) { mesas(cx * S * 0.12, CH * 0.5, "#e7b48e", 0.7, 3); ccHaze(CH * 0.3, CH * 0.55, .35); }
  mesas(cx * S * 0.25, CH * 0.62, COL.far, 0.9, 1);
  if (FZ) ccHaze(CH * 0.4, CH * 0.66, .3);
  mesas(cx * S * 0.5, CH * 0.78, COL.mid, 1.25, 2);
  if (FZ) ccHaze(CH * 0.55, CH * 0.8, .22);
  // water / canyon floor
  if (T.water) {
    ctx.fillStyle = COL.water; ctx.fillRect(0, Y(T.floor + 0.6), CW, CH);
    ctx.strokeStyle = COL.water2; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); for (let x = 0; x <= CW; x += 12) ctx.lineTo(x, Y(T.floor + 0.3 - i * 0.6) + Math.sin((x + performance.now() / 15 + i * 40) / 20) * 2); ctx.stroke(); }
    cur.dirty = true;
  }
  // ground under each piece of track
  for (const P of T.pieces) {
    ctx.beginPath(); ctx.moveTo(X(P.x0), CH + 10);
    for (const q of P.pts) ctx.lineTo(X(q[0]), Y(q[1]));
    ctx.lineTo(X(P.x1), CH + 10); ctx.closePath();
    const g2 = ctx.createLinearGradient(0, Y(T.ymax), 0, CH); g2.addColorStop(0, COL.dirt); g2.addColorStop(1, COL.dirt2);
    ctx.fillStyle = g2; ctx.fill();
    // rock bands
    ctx.save(); ctx.clip(); ctx.strokeStyle = "#0000001a"; ctx.lineWidth = Math.max(2, S * 0.25);
    for (let b = -10; b < 14; b += 1.6) { ctx.beginPath(); ctx.moveTo(0, Y(b) ); ctx.lineTo(CW, Y(b + 0.2)); ctx.stroke(); }
    ctx.restore();
    if (FZ) ccGroundTex(P, X, Y, cx, cy, S);
  }
  // markers that belong to the level
  markers(R, X, Y, S);
  // rails with ties
  for (const P of T.pieces) {
    ctx.strokeStyle = COL.tie; ctx.lineWidth = Math.max(2, S * 0.12);
    for (let s = 0; s < P.len; s += 1.2) { const q = E.posAt(P, s); const nx = -q.ty, ny = q.tx; ctx.beginPath(); ctx.moveTo(X(q.x - q.tx * .25), Y(q.y - q.ty * .25)); ctx.lineTo(X(q.x + q.tx * .25 - nx * .25), Y(q.y + q.ty * .25 - ny * .25)); ctx.stroke(); }
    ctx.strokeStyle = COL.rail; ctx.lineWidth = Math.max(3, S * 0.16); ctx.lineJoin = "round"; ctx.beginPath();
    P.pts.forEach((q, i) => i ? ctx.lineTo(X(q[0]), Y(q[1])) : ctx.moveTo(X(q[0]), Y(q[1]))); ctx.stroke();
    if (P.lip) { const q = P.pts[P.pts.length - 1]; ctx.fillStyle = "#f2b632"; ctx.fillRect(X(q[0]) - 3, Y(q[1]) - 3, 6, 6); }
  }
  // start pole on the hill
  startPole(R, X, Y, S);
  // ice wall
  if (R.ice && !R.ice.broken) { const I = R.ice, gy = E.groundAt(T, I.x); ctx.fillStyle = "rgba(180,228,255,.85)"; ctx.strokeStyle = "#5fa8d8"; ctx.lineWidth = 2; rr(X(I.x - I.w / 2), Y(gy + I.h), I.w * S, I.h * S, 4); ctx.fill(); ctx.stroke(); ctx.strokeStyle = "#ffffffaa"; ctx.beginPath(); ctx.moveTo(X(I.x - .15), Y(gy + I.h * .8)); ctx.lineTo(X(I.x + .1), Y(gy + I.h * .55)); ctx.lineTo(X(I.x - .05), Y(gy + I.h * .3)); ctx.stroke(); label(X(I.x), Y(gy + I.h) - 10, I.need.toLocaleString() + " J", S); }
  for (const s of R.shards) { ctx.save(); ctx.translate(X(s.x), Y(s.y)); ctx.rotate(-s.a); ctx.fillStyle = "rgba(190,232,255,.9)"; ctx.beginPath(); ctx.moveTo(0, -s.s * S); ctx.lineTo(s.s * S * .8, s.s * S * .6); ctx.lineTo(-s.s * S * .7, s.s * S * .4); ctx.closePath(); ctx.fill(); ctx.restore(); }
  // concrete wall
  if (R.wall) { const W = R.wall, gy = E.groundAt(T, W.x); ctx.fillStyle = "#9aa0a6"; ctx.fillRect(X(W.x), Y(gy + 3), 1.4 * S, 3 * S); ctx.fillStyle = "#f2b632"; for (let i = 0; i < 3; i++) { ctx.save(); ctx.beginPath(); ctx.rect(X(W.x), Y(gy + 3), 1.4 * S, 3 * S); ctx.clip(); ctx.translate(X(W.x), Y(gy + 2.6 - i * 1)); ctx.rotate(-0.6); ctx.fillRect(-S, 0, 4 * S, 0.25 * S); ctx.restore(); } ctx.strokeStyle = "#5f6368"; ctx.lineWidth = 2; ctx.strokeRect(X(W.x), Y(gy + 3), 1.4 * S, 3 * S); }
  // crates
  for (const kx of R.crates) { if (kx.gone) continue; drawCrate(kx, X, Y, S); }
  // parked cart
  if (R.park) drawCart({ x: R.park.x, y: R.park.y, ang: R.park.ang, rot: R.park.rot }, S, X, Y, { body: "#0b8a8f", edge: "#06474a", bags: 0, bumper: "none" });
  // cart + Bumper
  if (FZ) ccShadow(c, X, Y, S);
  const squish = R.wall && R.wall.hit && cur.setup.bumper === "foam" ? 0.35 : 0;
  drawCart(c, S, X, Y, { body: "#e8701a", edge: "#7a3410", bags: cur.setup.bags, bumper: cur.setup.bumper, squish });
  drawDummy(d, S, X, Y, d.mode === "seat" && R.belt);
  // effects
  fxDraw(dt, X, Y, S);
  // HUD on the canvas
  hud(R, S);
}
function mesas(shift, base, color, scale, seed) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, CH);
  const w = 260 * scale; const off = ((shift % w) + w) % w;
  for (let x = -off - w; x < CW + w; x += w) {
    const r = rnd(Math.floor((x + off) / w) + seed * 17);
    const h = (40 + r * 60) * scale, top = base - h;
    ctx.lineTo(x, base); ctx.lineTo(x + w * .18, top + 6); ctx.lineTo(x + w * .22, top); ctx.lineTo(x + w * (.5 + r * .2), top); ctx.lineTo(x + w * (.55 + r * .2), top + 8); ctx.lineTo(x + w * .8, base - h * .3); ctx.lineTo(x + w, base);
  }
  ctx.lineTo(CW, CH); ctx.closePath(); ctx.fill();
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function label(x, y, t, S, col) {
  ctx.font = "600 13px Lexend, sans-serif"; const w = ctx.measureText(t).width + 12;
  ctx.fillStyle = col || "#000000aa"; rr(x - w / 2, y - 18, w, 20, 8); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(t, x, y - 4); ctx.textAlign = "left";
}
function markers(R, X, Y, S) {
  const L = R.def;
  if (L.line != null) { ctx.strokeStyle = "#e0262b"; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(X(L.line), Y(0)); ctx.lineTo(X(L.line), Y(3.5)); ctx.stroke(); ctx.setLineDash([]); label(X(L.line), Y(3.5) - 4, "Red line", S, "#b3202ad0"); }
  if (L.zone) { ctx.fillStyle = "rgba(46,157,82,.35)"; ctx.fillRect(X(L.zone[0]), Y(1.8), (L.zone[1] - L.zone[0]) * S, 1.8 * S); ctx.strokeStyle = "#2e9d52"; ctx.lineWidth = 2; ctx.strokeRect(X(L.zone[0]), Y(1.8), (L.zone[1] - L.zone[0]) * S, 1.8 * S); label(X((L.zone[0] + L.zone[1]) / 2), Y(1.8) - 4, "Green zone", S, "#1f7a3dd0"); }
  // distance marks every 10 m on long flat tracks
  ctx.fillStyle = "#ffffffcc"; ctx.font = "600 11px Lexend, sans-serif"; ctx.textAlign = "center";
  for (let x = 10; x < R.T.xmax; x += 10) { const P = R.T.pieces.find(p => x >= p.x0 && x <= p.x1); if (!P) continue; const y = E.yAt(P, x); ctx.fillText(x + " m", X(x), Y(y) + 16); }
  ctx.textAlign = "left";
}
function startPole(R, X, Y, S) {
  const P = R.T.pieces[0], top = P.pts[0][1];
  ctx.strokeStyle = "#ffffffcc"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(-1), Y(0)); ctx.lineTo(X(-1), Y(top)); ctx.stroke();
  ctx.font = "600 11px Lexend, sans-serif"; ctx.fillStyle = "#fff";
  for (let h = 0; h <= top + 0.01; h += (top > 8 ? 2 : 1)) { ctx.beginPath(); ctx.moveTo(X(-1) - 5, Y(h)); ctx.lineTo(X(-1) + 5, Y(h)); ctx.stroke(); ctx.fillText(h + " m", X(-1) + 7, Y(h) + 4); }
  // flag at the start height
  const h = cur.setup.h, s = E.sAtHeight(P, h), q = E.posAt(P, s);
  ctx.strokeStyle = "#f2b632"; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(-1), Y(h)); ctx.lineTo(X(q.x), Y(h)); ctx.stroke(); ctx.setLineDash([]);
}
function drawCrate(k, X, Y, S) {
  ctx.save(); ctx.translate(X(k.x), Y(k.y)); ctx.rotate(-k.ang);
  const w = k.w * S, h = k.h * S;
  if (k.kind === "hay") {
    ctx.fillStyle = "#e3c25a"; rr(-w / 2, -h / 2, w, h, 6); ctx.fill(); ctx.strokeStyle = "#a8862a"; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = "#c9a23e"; ctx.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-w / 2 + 3, i * h / 6); ctx.lineTo(w / 2 - 3, i * h / 6 + 2); ctx.stroke(); }
    ctx.strokeStyle = "#7a5a1a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w / 4, -h / 2); ctx.lineTo(-w / 4, h / 2); ctx.moveTo(w / 4, -h / 2); ctx.lineTo(w / 4, h / 2); ctx.stroke();
  } else {
    ctx.fillStyle = "#d9a066"; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = "#c48848"; ctx.fillRect(-w * .08, -h / 2, w * .16, h);
    if (w > 22) { ctx.fillStyle = "#8a5a2b"; ctx.font = `600 ${Math.max(8, w * .18)}px Lexend, sans-serif`; ctx.textAlign = "center"; ctx.fillText("↑↑", 0, h * .35); ctx.textAlign = "left"; }
  }
  ctx.restore();
}
function drawCart(c, S, X, Y, o) {
  ctx.save(); ctx.translate(X(c.x), Y(c.y)); ctx.rotate(-c.ang);
  const r = E.WHEEL_R * S, L = E.HALF_L * S, H = E.HALF_H * S;
  const by = -(r + 2 * H);
  // bags
  for (let i = 0; i < (o.bags || 0); i++) { ctx.fillStyle = "#c9a878"; ctx.strokeStyle = "#7a6038"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(-L * .55 + i * L * .32, by - H * .35, L * .2, H * .45, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  // body
  ctx.fillStyle = o.body; ctx.strokeStyle = o.edge; ctx.lineWidth = Math.max(1.5, S * .06);
  rr(-L, by, 2 * L, 2 * H, Math.min(8, H * .5)); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffffff33"; ctx.fillRect(-L * .85, by + H * .25, L * 1.7, H * .25);
  if (ccFancy()) { const sg = ctx.createLinearGradient(0, by, 0, by + 2 * H); sg.addColorStop(0, "rgba(255,255,255,.35)"); sg.addColorStop(.45, "rgba(255,255,255,0)"); sg.addColorStop(1, "rgba(0,0,0,.25)"); ctx.fillStyle = sg; rr(-L, by, 2 * L, 2 * H, Math.min(8, H * .5)); ctx.fill(); }
  // bumper on the front
  const fx = L, fy = by + H * .35;
  if (o.bumper === "spring") { ctx.strokeStyle = "#555"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, fy + H * .5); for (let i = 0; i <= 6; i++) ctx.lineTo(fx + i * S * .02, fy + (i % 2 ? 0 : H)); ctx.stroke(); ctx.fillStyle = "#777"; ctx.fillRect(fx + S * .12, fy - 2, 4, H + 4); }
  else if (o.bumper === "foam") { const fw = S * .3 * (1 - (o.squish || 0) * 2); ctx.fillStyle = "#f39bb4"; ctx.strokeStyle = "#b0466a"; ctx.lineWidth = 1.5; rr(fx, fy - 2, Math.max(3, fw), H + 4, 4); ctx.fill(); ctx.stroke(); }
  else if (o.bumper === "none") { ctx.fillStyle = "#8a8f94"; ctx.fillRect(fx, fy, 4, H); }
  // wheels
  for (const wx of [-L * .62, L * .62]) {
    ctx.fillStyle = "#2b2b2b"; ctx.beginPath(); ctx.arc(wx, -r, r, 0, 7); ctx.fill();
    ctx.strokeStyle = "#c9c9c9"; ctx.lineWidth = 1.5; ctx.beginPath();
    for (let i = 0; i < 3; i++) { const a = (c.rot || 0) + i * Math.PI / 3; ctx.moveTo(wx + Math.cos(a) * r * .75, -r + Math.sin(a) * r * .75); ctx.lineTo(wx - Math.cos(a) * r * .75, -r - Math.sin(a) * r * .75); }
    ctx.stroke();
  }
  ctx.restore();
}
function drawDummy(d, S, X, Y, belted) {
  ctx.save(); ctx.translate(X(d.x), Y(d.y)); ctx.rotate(-d.ang);
  const u = S;
  // body (sitting)
  ctx.fillStyle = "#3a7bd5"; ctx.strokeStyle = "#1d3f73"; ctx.lineWidth = Math.max(1.5, u * .05);
  rr(-u * .17, -u * .2, u * .34, u * .5, u * .1); ctx.fill(); ctx.stroke();
  // arm
  ctx.strokeStyle = "#1d3f73"; ctx.lineWidth = Math.max(3, u * .1); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(u * .08, -u * .1); ctx.lineTo(u * .35, -u * .02 + (d.mode === "fly" ? -u * .3 : 0)); ctx.stroke();
  // head
  ctx.fillStyle = "#ffe2b8"; ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = Math.max(1.5, u * .04);
  ctx.beginPath(); ctx.arc(0, -u * .38, u * .19, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#f2b632"; rr(-u * .16, -u * .47, u * .33, u * .1, u * .05); ctx.fill();
  ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(-u * .05, -u * .42, Math.max(1, u * .03), 0, 7); ctx.arc(u * .08, -u * .42, Math.max(1, u * .03), 0, 7); ctx.fill();
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = Math.max(1, u * .025); ctx.beginPath();
  if (d.mode === "fly") ctx.arc(u * .02, -u * .3, u * .05, 0, 7); else ctx.arc(u * .02, -u * .34, u * .06, 0.2, Math.PI - 0.2);
  ctx.stroke();
  if (belted) { ctx.strokeStyle = "#222"; ctx.lineWidth = Math.max(2, u * .07); ctx.beginPath(); ctx.moveTo(-u * .17, -u * .18); ctx.lineTo(u * .17, u * .22); ctx.stroke(); }
  ctx.restore();
}
function fxDraw(dt, X, Y, S) {
  const F = cur.fx;
  for (let i = F.length - 1; i >= 0; i--) {
    const f = F[i]; f.t += dt; if (f.t > f.life) { F.splice(i, 1); continue; }
    const a = 1 - f.t / f.life;
    if (f.k === "dust") { f.x += f.vx * dt; f.y += f.vy * dt; f.vy -= 1 * dt; ctx.fillStyle = `rgba(214,170,130,${a * .8})`; ctx.beginPath(); ctx.arc(X(f.x), Y(f.y), (f.r + f.t * .25) * S, 0, 7); ctx.fill(); }
    else if (f.k === "drop") { f.x += f.vx * dt; f.y += f.vy * dt; f.vy -= 9.8 * dt; ctx.fillStyle = `rgba(160,210,255,${a})`; ctx.beginPath(); ctx.arc(X(f.x), Y(f.y), Math.max(2, .1 * S), 0, 7); ctx.fill(); }
    else if (f.k === "word") {
      const sc = RM ? 1 : Math.min(1, .5 + f.t * 4);
      ctx.save(); ctx.translate(X(f.x), Y(f.y) - f.t * 18); ctx.scale(sc, sc); ctx.rotate(-.08);
      ctx.font = `700 ${f.big ? 30 : 22}px Fredoka, Lexend, sans-serif`; ctx.textAlign = "center"; ctx.lineJoin = "round";
      ctx.globalAlpha = Math.min(1, a * 1.6); ctx.strokeStyle = "#7a1f0a"; ctx.lineWidth = 6; ctx.strokeText(f.w, 0, 0); ctx.fillStyle = f.big ? "#ffd23f" : "#fff"; ctx.fillText(f.w, 0, 0);
      ctx.restore(); ctx.globalAlpha = 1; ctx.textAlign = "left";
    }
  }
}
function hud(R, S) {
  const e = E.energy(R), small = CW < 520;
  // speed box
  ctx.fillStyle = "#00000088"; rr(8, 8, small ? 112 : 132, small ? 44 : 50, 10); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = `700 ${small ? 18 : 21}px Fredoka, Lexend, sans-serif`; ctx.fillText(e.sp.toFixed(1) + " m/s", 16, small ? 30 : 33);
  ctx.font = "12px Lexend, sans-serif"; ctx.fillStyle = "#ffffffd0"; ctx.fillText("height " + Math.max(0, e.h).toFixed(1) + " m", 16, small ? 46 : 51);
  // energy bars
  const tot = Math.max(1, R.E0), bw = small ? 12 : 15, bh = small ? 54 : 70, x0 = CW - (bw + 6) * 4 - 12, y0 = 10;
  ctx.fillStyle = "#00000088"; rr(x0 - 6, y0 - 4, (bw + 6) * 4 + 8, bh + 26, 10); ctx.fill();
  [["P", e.pe, "#4f8ff0"], ["K", e.ke, "#f28c38"], ["H", e.heat, "#e04848"], ["C", e.crash, "#a77ff0"]].forEach((b, i) => {
    const x = x0 + i * (bw + 6), f = Math.max(0, Math.min(1, b[1] / tot));
    ctx.fillStyle = "#ffffff26"; ctx.fillRect(x, y0, bw, bh); ctx.fillStyle = b[2]; ctx.fillRect(x, y0 + bh * (1 - f), bw, bh * f);
    ctx.fillStyle = "#fff"; ctx.font = "600 11px Lexend, sans-serif"; ctx.textAlign = "center"; ctx.fillText(b[0], x + bw / 2, y0 + bh + 14); ctx.textAlign = "left";
  });
  // mini map of the whole level
  const T = R.T, mw = Math.min(220, CW * .34), mh = 22, mx = (CW - mw) / 2, my = 8, sx = mw / (T.xmax + 2), sy = mh / (T.ymax - T.ymin + 2);
  if (CW > 380) {
    ctx.fillStyle = "#00000066"; rr(mx - 4, my - 3, mw + 8, mh + 6, 8); ctx.fill();
    ctx.strokeStyle = "#ffd9b0"; ctx.lineWidth = 1.5;
    for (const P of T.pieces) { ctx.beginPath(); P.pts.forEach((q, i) => { const px = mx + (q[0] + 1) * sx, py = my + mh - (q[1] - T.ymin + 1) * sy; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.stroke(); }
    ctx.fillStyle = "#f2b632"; ctx.beginPath(); ctx.arc(mx + (R.cart.x + 1) * sx, my + mh - (R.cart.y - T.ymin + 1) * sy, 3.5, 0, 7); ctx.fill();
    if (R.dummy.mode !== "seat") { ctx.fillStyle = "#6fb6ff"; ctx.beginPath(); ctx.arc(mx + (R.dummy.x + 1) * sx, my + mh - (R.dummy.y - T.ymin + 1) * sy, 3, 0, 7); ctx.fill(); }
  }
  if (cur.phase === "result" && R.goal) {
    const ok = R.goal.ok, t = cur.free ? "Run finished" : ok ? "✅ Goal met!" : "🔁 Not yet. See the tip below.";
    ctx.font = "700 18px Fredoka, Lexend, sans-serif"; const w = ctx.measureText(t).width + 24;
    ctx.fillStyle = ok || cur.free ? "#1f7a3dde" : "#8a4b0ede"; rr(CW / 2 - w / 2, CH - 44, w, 32, 12); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(t, CW / 2, CH - 22); ctx.textAlign = "left";
  }
  if (cur.phase === "ready") {
    const t = (matchMedia("(hover:none)").matches ? "Tap" : "Press Space or tap") + " to launch";
    ctx.font = "700 18px Fredoka, Lexend, sans-serif"; const w = ctx.measureText(t).width + 24;
    ctx.fillStyle = "#000000a0"; rr(CW / 2 - w / 2, CH - 44, w, 32, 12); ctx.fill(); ctx.fillStyle = "#ffd23f"; ctx.textAlign = "center"; ctx.fillText(t, CW / 2, CH - 22); ctx.textAlign = "left";
  }
}

/* ---------- keyboard ---------- */
addEventListener("keydown", e => {
  if (!cur) return;
  const tag = (e.target && e.target.tagName) || "";
  if (tag === "SELECT" || tag === "INPUT" || tag === "TEXTAREA") return;
  if (cur.phase === "pre" || cur.postOpen) return;
  const onBtn = tag === "BUTTON";
  if ((e.key === " " || e.key === "Enter") && !onBtn) { e.preventDefault(); if (cur.phase === "ready") launch(); else if (cur.phase === "result") reset(); }
  else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && (cur.phase === "ready" || cur.phase === "result") && !onBtn) {
    e.preventDefault(); const H = cur.heights, j = Math.max(0, Math.min(H.length - 1, H.indexOf(cur.setup.h) + (e.key === "ArrowUp" ? 1 : -1))); cur.setup.h = H[j]; changed(); $("cv").focus({ preventScroll: true });
  } else if ((e.key === "r" || e.key === "R") && !e.ctrlKey && !e.metaKey && cur.phase !== "pre") { reset(); }
});

window.CCgame = { play, menu, get cur() { return cur; }, get P() { return P; } };
menu();
})();

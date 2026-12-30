/* Compound Island: menus, missions, Bonding Bench, Compound Journal, questions, saving. */
(function () {
'use strict';
var CI = window.CI, V = window.CIV, $ = function (s, r) { return (r || document).querySelector(s); };
var app = $('#app'), KEY = 'compoundIsland1', ATOMS_PER_TAP = 6;
var GS = window.MWGame ? MWGame({ name: 'Compound Island', key: 'cisle', area: 'sci', site: 'Science Lab',
  where: function () { return S.m ? S.m.n : (S.free ? 'Free Build' : 'Menu'); },
  notes: function () { var d = Object.keys(P.disc), r = CI.RX.filter(function (x) { return P.rx[x.id]; }).map(function (x) { return x.n; }), t = CI.ST.filter(function (x) { return P.st[x.id]; }).map(function (x) { return x.n; }); return (d.length ? 'Compounds and molecules discovered (' + d.length + '): ' + d.map(function (id) { return CI.RID[id].f; }).join(', ') : '') + (r.length ? '\nReactions seen: ' + r.join('; ') : '') + (t.length ? '\nState changes seen: ' + t.join('; ') : ''); } })
  : { answer: function () {}, run: function () {}, box: function () {} };
GS.box($('#save'));
var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- saved progress ---------- */
var P = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
P.stars = P.stars || {}; P.disc = P.disc || {}; P.cur = P.cur || {}; P.made = P.made || {}; P.first = P.first || {}; P.rx = P.rx || {}; P.st = P.st || {}; P.chw = P.chw || {};
function store() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
var saveT = null; function saveSoon() { clearTimeout(saveT); saveT = setTimeout(saveRun, 600); }

/* ---------- helpers ---------- */
var SUBD = '₀₁₂₃₄₅₆₇₈₉';
function subs(n) { return n === 1 ? '' : String(n).split('').map(function (d) { return SUBD[+d]; }).join(''); }
function akey(a) { return Object.keys(a).filter(function (e) { return a[e] > 0; }).sort().map(function (e) { return e + a[e]; }).join(''); }
var BYKEY = {}; CI.R.forEach(function (r) { BYKEY[akey(r.a)] = r; });
var SHOW_ORDER = ['Na', 'Ca', 'Ba', 'Al', 'Fe', 'Cu', 'Ti', 'Au', 'Si', 'C', 'N', 'H', 'S', 'Cl', 'O'];
function fmt(a) { var r = BYKEY[akey(a)]; if (r) return r.f; return SHOW_ORDER.filter(function (e) { return a[e] > 0; }).map(function (e) { return e + subs(a[e]); }).join('') || '—'; }
function total(a) { var t = 0; for (var e in a) t += a[e]; return t; }
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function dot(e, big) { var x = CI.EL[e]; return '<span class="dot" style="background:' + x.c + ';color:' + (x.ink === '#ffffff' ? '#fff' : x.ink) + '"' + (big ? ' aria-hidden="true"' : '') + '>' + e + '</span>'; }
function atomWords(a) { return Object.keys(a).map(function (e) { return a[e] + ' ' + CI.EL[e].n.toLowerCase() + (a[e] > 1 ? ' atoms' : ' atom'); }).join(', '); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function teacherHere() { try { if (sessionStorage.getItem('mwTeacherToken')) return true; var r = JSON.parse(localStorage.getItem('mwTeacherRemember') || 'null'); return !!(r && r.token && r.exp > Date.now()); } catch (e) { return false; } }
function missionsDone() { var n = 0; for (var i = 0; i < CI.M.length; i++) { if (P.stars[CI.M[i].id]) n = i + 1; } return n; }
function unlockedEls() { var d = teacherHere() ? 99 : missionsDone(), o = []; CI.UNLOCK.forEach(function (u) { if (u.after <= d) o = o.concat(u.els); }); return o; }
function unlockOf(e) { var u = CI.UNLOCK.find(function (x) { return x.els.indexOf(e) >= 0; }); return u ? u.after : 0; }
function missionOpen(i) { return i === 0 || teacherHere() || !!P.stars[CI.M[i].id] || !!P.cur[CI.M[i].id] || !!P.stars[CI.M[i - 1].id]; }
function ptable(small) {
  var ok = unlockedEls(), cells = '';
  CI.EL_ORDER.forEach(function (e) { var p = CI.POS[e], on = ok.indexOf(e) >= 0, x = CI.EL[e];
    cells += '<span class="pt' + (on ? '' : ' lock') + '" style="grid-row:' + (p[0] === 6 ? 5 : p[0]) + ';grid-column:' + p[1] + ';' + (on ? 'background:' + x.c + ';color:' + (x.ink === '#ffffff' ? '#fff' : x.ink) : '') + '" title="' + x.n + (on ? '' : ': unlocks after Mission ' + unlockOf(e)) + '"><b>' + e + '</b>' + (small ? '' : '<small>' + CI.ZNUM[e] + '</small>') + (on ? '' : '<i aria-hidden="true">🔒</i>') + '</span>'; });
  return '<div class="ptab" role="img" aria-label="Periodic table with ' + ok.length + ' of 15 game elements unlocked: ' + ok.join(', ') + '">' + cells + '</div>';
}
function isDark() { var t = document.documentElement.getAttribute('data-wl-theme'); return t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); }

/* ---------- run state ---------- */
var S = { m: null, free: false, w: null, atoms: {}, inv: {}, sel: null, tool: 'take', fails: {}, tfirst: {}, bonus: false, done: false, hover: null, ghost: null, cur: null, kbd: false };
var R = null, cam = null, dirty = true;

function saveRun() {
  if (!S.w || (CO.on && CO.role === 'client')) return;
  var o = { w: S.w.save(), atoms: S.atoms, inv: S.inv, nat: S.nat, fails: S.fails, tfirst: S.tfirst, bonus: S.bonus, done: S.done, cam: [cam.t, cam.yaw, cam.pitch, cam.dist], fp: [cam.p, cam.yaw, cam.look, !!S.fly] };
  if (S.ch) P.chw[S.ch.code] = o; else if (S.free) P.free = o; else P.cur[S.m.id] = o;
  store();
}

/* ---------- menu ---------- */
function menu() {
  coLeave(); stopLoop(); stopTick(); stopCh(); R = null; S.m = null; S.free = false; S.ch = null; S.w = null;
  var next = CI.M.find(function (m) { return !P.stars[m.id]; });
  var nd = Object.keys(P.disc).length;
  app.innerHTML = '<div class="card hero"><div><h2>Build an island out of real chemistry</h2>' +
    '<p>Every block on Compound Island is made of atoms. Tap atom crystals to collect atoms. Take them to the <b>Bonding Bench</b> and join them into real compounds like water (H₂O), salt (NaCl) and limestone (CaCO₃). Then build with the blocks you made.</p>' +
    '<p class="k">Explore a big island with a forest, swamp, desert, red rock mesas, granite mountains and a volcano. Walk in first person: W A S D or the arrow keys walk, Space jumps, F flies. Click to look with the mouse, left click uses your tool, right click puts down a block. On a touchscreen, the stick walks and you drag to look. The 🗺️ button shows the island from above. Press 👫 Build with friends to build on one island with up to 3 friends.</p>' +
    '<div class="row"><button type="button" id="bookB" class="g">📓 Compound Journal (' + nd + ' of ' + CI.R.length + ')</button><button type="button" id="freeB" class="g">🏗️ Free Build</button><button type="button" id="coB" class="g">👫 Build with friends</button><button type="button" id="chB" class="g">🏆 Class Build Challenge</button></div></div>' +
    '<canvas class="heropic" id="heroCv" aria-label="A small block island with a lighthouse"></canvas></div>' +
    '<h2 style="margin-top:18px">Missions</h2><div class="chaps">' + CI.M.map(function (m, i) {
      var st = P.stars[m.id] || 0, has = !!P.cur[m.id], open = missionOpen(i);
      if (!open) return '<button type="button" disabled data-lock="' + i + '"><span class="e" aria-hidden="true">🔒</span><b>' + (i + 1) + '. ' + m.n + '</b><small>Finish Mission ' + i + ' to open this one.</small></button>';
      return '<button type="button" data-m="' + i + '"' + (next === m ? ' class="next"' : '') + '><span class="e" aria-hidden="true">' + m.e + '</span><b>' + (i + 1) + '. ' + m.n + '</b><small>' + esc(m.goal) + '</small>' +
        '<span class="stars" aria-label="' + st + ' of 3 stars">' + '★'.repeat(st) + '<span style="opacity:.3">' + '★'.repeat(3 - st) + '</span></span>' + (has && !st ? '<small>In progress</small>' : '') + '</button>';
    }).join('') + '</div>' +
    '<div class="card" style="margin-top:14px"><h2>🔓 Element unlocks</h2><p class="k" style="margin:4px 0 8px">New rows of the periodic table open as you finish missions. Unlocked elements are yours to use in Free Build.' + (teacherHere() ? ' You are signed in as a teacher, so everything is open on this device.' : '') + '</p>' + ptable() +
    '<p class="k" style="margin:8px 0 0">' + CI.UNLOCK.map(function (u) { return (u.after ? 'After Mission ' + u.after : 'From the start') + ': ' + u.row + ' (' + u.els.join(', ') + ')'; }).join(' · ') + '</p></div>' +
    '<div class="safe">🧪 In the game you snap atoms together at the bench. Real chemists join elements with reactions in a lab, with safety gear. Never mix chemicals at home.</div>';
  app.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { intro(CI.M[+b.dataset.m]); }; });
  $('#bookB').onclick = function () { openBook(); };
  $('#freeB').onclick = function () { startFree(); };
  $('#coB').onclick = function () { coScreen(); };
  $('#chB').onclick = function () { chJoinScreen(); };
  heroPic();
}
function heroPic() {
  var c = $('#heroCv'); if (!c) return;
  try {
    var r2 = new V.Renderer(c); r2.dark = isDark(); var w = V.makeIsland(CI.M[2], 31);
    var z = CI.M[2].zone, cx = z[0] + 1, cz = z[1] + 1;
    for (var y = V.GROUND + 1; y <= V.GROUND + 6; y++) for (var dx = 0; dx < 3; dx++) for (var dz = 0; dz < 3; dz++) {
      if (y < V.GROUND + 5 && dx === 1 && dz === 1) continue;
      w.set(z[0] + dx, y, z[1] + dz, V.recId(y >= V.GROUND + 5 ? 'sio2' : 'caco3'));
    }
    w.set(cx, V.GROUND + 7, cz, V.recId('au'));
    r2.setWorld(w); var c2 = new V.Camera(); c2.t = [cx + 0.5, V.GROUND + 3, cz + 0.5]; c2.dist = 24; c2.pitch = 0.5; c2.yaw = 0.9;
    r2.draw(c2, []);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { r2.uploadAtlas(); r2.draw(c2, []); });
  } catch (e) { c.style.display = 'none'; }
}

/* ---------- mission intro ---------- */
function intro(m) {
  stopLoop();
  var has = P.cur[m.id], st = P.stars[m.id] || 0, i = CI.M.indexOf(m);
  app.innerHTML = '<div class="card" style="max-width:820px"><p class="k">Mission ' + (i + 1) + ' of ' + CI.M.length + ' · ' + m.std.join(', ') + '</p><h2 style="font-size:30px">' + m.e + ' ' + m.n + '</h2>' +
    '<p>' + esc(m.story) + '</p><div class="note"><b>Goal:</b> ' + esc(m.goal) + '</div>' +
    '<p class="k">⭐ Finish the build. ⭐ Get the mission questions right on the first try. ⭐ Bonus: ' + esc(m.bonusHint) + '</p>' +
    (st ? '<p class="stars" aria-label="Best: ' + st + ' of 3 stars">Best: ' + '★'.repeat(st) + '</p>' : '') +
    '<div class="row">' + (has ? '<button type="button" id="cont">▶ Keep going</button><button type="button" id="fresh" class="g">Start over</button>' : '<button type="button" id="fresh">▶ Start</button>') +
    '<button type="button" id="back" class="g">← Missions</button></div></div>';
  if (has) $('#cont').onclick = function () { play(m, has); };
  $('#fresh').onclick = function () { delete P.cur[m.id]; store(); play(m, null); };
  $('#back').onclick = menu;
}
function startFree() { play(null, P.free || null); }

/* ---------- play screen ---------- */
function play(m, saved, ch) {
  stopTick(); S.m = m; S.free = !m; S.ch = ch || null; S.sel = null; S.hover = null; S.ghost = null; S.kbd = false; S.fx = []; S.rustT = {};
  S.w = ch ? V.challengeWorld() : V.makeIsland(m, m ? 11 + CI.M.indexOf(m) * 7 : 99);
  S.atoms = {}; S.inv = {}; S.nat = {}; S.fails = {}; S.tfirst = {}; S.bonus = false; S.done = false;
  var sameSize = !!(saved && saved.w && saved.w.s === V.SIZE);
  if (saved) { if (sameSize) { try { S.w.load(saved.w); } catch (e) {} } S.atoms = saved.atoms || {}; S.inv = saved.inv || {}; S.nat = saved.nat || {}; S.fails = saved.fails || {}; S.tfirst = saved.tfirst || {}; S.bonus = !!saved.bonus; S.done = !!saved.done; }
  S.tool = S.free ? 'build' : 'take';
  if (CO.on) coHookWorld(S.w);
  app.innerHTML = '<div class="play"><div id="playL"><div class="view" id="view"><canvas id="cv" tabindex="0" role="application" aria-label="3D view of Compound Island. In first person, W A S D or the arrow keys walk, Space jumps, and Enter uses your tool on the block in the middle. Press V for the overview." aria-describedby="kbhelp"></canvas>' +
    '<div class="hud"><div class="tag" id="tag"></div><div class="topbtns"><button type="button" id="benchB" aria-label="Open the Bonding Bench">⚗️ Bench</button><button type="button" id="bookB2" aria-label="Open the Compound Journal">📓</button><button type="button" id="viewB" aria-pressed="false"></button><button type="button" id="fsB" aria-pressed="false" aria-label="Full screen" title="Full screen">⛶</button><button type="button" id="helpB" aria-label="How to play">?</button><button type="button" id="menuB" aria-label="Back to missions">☰</button></div></div>' +
    '<div class="xh" aria-hidden="true"></div><div class="fphint" id="fphint"></div>' +
    '<div class="joy" id="joy" aria-hidden="true"><i></i></div>' +
    '<div class="pad fppad" role="group" aria-label="Moving"><button type="button" data-f="up" aria-label="Jump, or fly up">⤒</button><button type="button" data-f="fly" aria-pressed="false" aria-label="Fly on or off">🕊️</button><button type="button" data-f="dn" aria-label="Fly down">⤓</button>' +
    '<button type="button" data-f="tl" aria-label="Turn left">⟲</button><button type="button" data-f="home" aria-label="Go back to the building area">⌂</button><button type="button" data-f="tr" aria-label="Turn right">⟳</button></div>' +
    '<div class="pad orbpad" role="group" aria-label="Camera"><button type="button" data-c="rl" aria-label="Turn left">⟲</button><button type="button" data-c="up" aria-label="Slide away">▲</button><button type="button" data-c="rr" aria-label="Turn right">⟳</button>' +
    '<button type="button" data-c="lf" aria-label="Slide left">◀</button><button type="button" data-c="dn" aria-label="Slide closer">▼</button><button type="button" data-c="rt" aria-label="Slide right">▶</button>' +
    '<button type="button" data-c="zi" aria-label="Zoom in">＋</button><button type="button" data-c="ho" aria-label="Back to the building area">⌂</button><button type="button" data-c="zo" aria-label="Zoom out">－</button></div>' +
    '<div class="cotags" id="coTags" aria-hidden="true"></div><div class="toast" id="toast" role="status" aria-live="polite"></div></div>' +
    '<div class="tools" role="group" aria-label="Tool"><button type="button" data-t="take" aria-pressed="false">🖐 Collect / pick up</button><button type="button" data-t="build" aria-pressed="false">🧱 Build</button><button type="button" data-t="look" aria-pressed="false">🔍 Look</button></div>' +
    '<div class="hot" id="hot" role="group" aria-label="Your blocks"></div>' +
    '<p class="sr" id="kbhelp">First person: W A S D or arrow keys walk, Q and E turn, Page Up and Page Down look up and down, Space jumps, F flies, Enter uses your tool on the block in the middle, B puts down your block, Delete picks up, 1 to 9 pick a block. V switches to the overview, where arrow keys move a gold box and Enter uses your tool there.</p></div>' +
    '<div class="side"><div class="card goal" id="goal"></div><div class="card"><h3>Your atoms</h3><div class="atoms" id="atoms" style="margin-top:6px"></div>' +
    '<div class="row"><button type="button" id="benchB2">⚗️ Open the Bonding Bench</button>' + (m ? '<button type="button" class="g" id="findB">📍 Find an atom crystal</button>' : '') + '</div></div><div class="card" id="info" aria-live="polite"><h3>Try this</h3><p class="k">Put a Water block next to a ❄️ Cooler or 🔥 Heater. Put Baking soda next to Vinegar. The 📓 journal lists every reaction to find.</p></div></div></div>' +
    dialogs();
  try { R = new V.Renderer($('#cv')); } catch (e) { $('#view').innerHTML = '<div class="nogl"><h3>3D is turned off on this device</h3><p>This game needs WebGL, which this browser has turned off. Try it in Chrome on a school Chromebook, or ask Mr. Walker to check the device settings.</p></div>'; wirePanel(); refreshAll(); return; }
  R.dark = isDark();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (R) { R.uploadAtlas(); dirty = true; } refreshHot(); });
  cam = new V.Camera(); homeCam(); if (sameSize && saved.cam) { cam.t = saved.cam[0]; cam.yaw = saved.cam[1]; cam.pitch = saved.cam[2]; cam.dist = saved.cam[3]; cam.clamp(); }
  S.fly = false; S.keys = {}; S.joy = [0, 0]; S.vy = 0;
  if (sameSize && saved.fp && saved.fp[0]) { S.fpSaved = saved.fp; } else S.fpSaved = null;
  S.bioNow = null; S.bioCand = null;
  if (saved && !sameSize) setTimeout(function () { toast('🏝️ The island grew! Your atoms and blocks are still here, but builds from the small island did not carry over.'); }, 400);
  setView(P.view === 'orbit' ? 'orbit' : 'fp', true);
  var z = zone(); S.cur = { x: z[0] + (z[2] >> 1), z: z[1] + (z[3] >> 1) };
  wireView(); wirePanel();
  setTool(S.tool); refreshAll(); startLoop(); startTick();
  if (!saved && !ch) setTimeout(function () { help(true); }, 50);
}
function zone() { return S.ch ? V.CZ : S.m ? S.m.zone : V.FREEZ; }
/* ---------- first person ---------- */
var TOUCH = ('ontouchstart' in window) || navigator.maxTouchPoints > 0, REACH = 7;
function spawn() {
  var z = zone(), cx = Math.floor(z[0] + z[2] / 2), best = null;
  for (var d = 2; d < 12 && !best; d++) {
    [[cx, z[1] + z[3] + d - 1], [cx, z[1] - d], [z[0] + z[2] + d - 1, Math.floor(z[1] + z[3] / 2)], [z[0] - d, Math.floor(z[1] + z[3] / 2)]].forEach(function (c) {
      if (best || c[0] < 1 || c[1] < 1 || c[0] >= V.W - 1 || c[1] >= V.D - 1) return; var t = S.w.top(c[0], c[1]), tv = S.w.get(c[0], t, c[1]); if (t >= V.GROUND - 1 && tv !== 7 && tv !== 6 && !V.boxHits(S.w, c[0] + 0.5, t + 1, c[1] + 0.5)) best = [c[0] + 0.5, t + 1, c[1] + 0.5]; });
  }
  best = best || [V.W / 2, V.H - 3, V.D / 2];
  cam.p = best; var tx = z[0] + z[2] / 2 - best[0], tz = z[1] + z[3] / 2 - best[2]; cam.yaw = Math.atan2(-tx, -tz); cam.look = -0.32; S.vy = 0; cam.clamp(); dirty = true;
}
function setView(v, quiet) {
  var fp = v === 'fp', vw = $('#view');
  if (!fp && document.pointerLockElement) document.exitPointerLock();
  if (fp) {
    var oy = cam.yaw; cam.fp = true;
    if (S.fpSaved) { cam.p = S.fpSaved[0]; cam.yaw = S.fpSaved[1]; cam.look = S.fpSaved[2]; S.fly = !!S.fpSaved[3]; S.fpSaved = null; cam.clamp(); } else if (!cam.p || quiet !== 'keep') spawn();
  } else {
    if (cam.fp) { cam.t = [cam.p[0], cam.p[1], cam.p[2]]; cam.dist = 18; cam.pitch = 0.8; } cam.fp = false; cam.clamp();
  }
  P.view = fp ? 'fp' : 'orbit'; store();
  if (vw) { vw.classList.toggle('fp', fp); vw.classList.toggle('touch', TOUCH); }
  var b = $('#viewB'); if (b) { b.textContent = fp ? '🗺️' : '🚶'; b.setAttribute('aria-label', fp ? 'Switch to the overview from above' : 'Switch to first person and walk around'); b.title = b.getAttribute('aria-label'); }
  fpHint(); S.hover = null; S.ghost = null; dirty = true;
  if (!quiet) toast(fp ? '🚶 First person: walk with W A S D or the arrow keys.' : '🗺️ Overview: drag to turn the island.');
}
var hintT = 0;
function fpHint() {
  var h = $('#fphint'); if (!h) return; h.classList.remove('gone'); clearTimeout(hintT); hintT = setTimeout(function () { h.classList.add('gone'); }, document.pointerLockElement ? 4000 : 9000);
  h.textContent = !cam.fp ? '' : document.pointerLockElement ? 'Esc gives you your mouse back' : TOUCH ? 'Left stick walks · drag to look · tap a block to use your tool' : 'Click the island to look with the mouse · W A S D or arrows to walk · Space to jump';
}
function fpReach(h) { if (!h) return null; var e = cam.eye(), dx = h.x + 0.5 - e[0], dy = h.y + 0.5 - e[1], dz = h.z + 0.5 - e[2]; if (dx * dx + dy * dy + dz * dz > REACH * REACH) { toast('Walk closer. You can reach blocks up to ' + REACH + ' steps away.'); return null; } return h; }
function actCenter(tool) { var h0 = pickAt(0.5, 0.5); if (!h0) { toast('Point the + in the middle at a block.'); return; } var h = fpReach(h0); if (!h) return; var t0 = S.tool; if (tool) S.tool = tool; act(h); S.tool = t0; }
function fpStep(dt) {
  var k = S.keys, w = S.w, p = cam.p, f = 0, r = 0;
  if (k.w || k.arrowup) f += 1; if (k.s || k.arrowdown) f -= 1; if (k.d || k.arrowright) r += 1; if (k.a || k.arrowleft) r -= 1;
  f -= S.joy[1]; r += S.joy[0];
  if (k.q) cam.yaw += 2.2 * dt; if (k.e) cam.yaw -= 2.2 * dt; if (k.pageup) cam.look += 1.6 * dt; if (k.pagedown) cam.look -= 1.6 * dt;
  var len = Math.hypot(f, r); if (len > 1) { f /= len; r /= len; }
  var water = V.inWater(w, p[0], p[1], p[2]), sp = S.fly ? 7 : water ? 2.6 : 4.3;
  var sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw), dx = (-sy * f + cy * r) * sp * dt, dz = (-cy * f - sy * r) * sp * dt;
  var up = k[' '] || S.btnUp, down = k.shift || k.c || S.btnDn;
  if (S.fly) S.vy = (up ? 6 : 0) - (down ? 6 : 0);
  else if (water) { S.vy += -6 * dt; if (up) S.vy = 3; S.vy = Math.max(S.vy, -3); }
  else { S.vy -= 24 * dt; if (up && S.ground) { S.vy = 7.6; S.ground = false; } S.vy = Math.max(S.vy, -30); }
  var moved = !!(dx || dz || S.vy);
  function tryMove(ax, d) {
    if (!d) return; var n = p.slice(); n[ax] += d;
    if (ax !== 1) { n[ax] = Math.max(0.35, Math.min((ax === 0 ? V.W : V.D) - 0.35, n[ax])); }
    if (!V.boxHits(w, n[0], n[1], n[2])) { p[ax] = n[ax]; return; }
    if (ax !== 1 && S.ground && !S.fly) { var st = n.slice(); st[1] = Math.floor(p[1] + 1.001) + 0.001; if (st[1] - p[1] <= 1.05 && !V.boxHits(w, st[0], st[1], st[2]) && !V.boxHits(w, p[0], st[1], p[2])) { p[0] = st[0]; p[1] = st[1]; p[2] = st[2]; return; } }
    if (ax === 1) { if (d < 0) { S.ground = true; p[1] = Math.floor(p[1] + d + 1) + 0.0001; if (V.boxHits(w, p[0], p[1], p[2])) p[1] = Math.ceil(p[1]); } S.vy = 0; }
  }
  tryMove(0, dx); tryMove(2, dz);
  var wasG = S.ground; S.ground = false; tryMove(1, S.vy * dt); if (!S.ground && S.vy === 0 && wasG) S.ground = true;
  if (!S.fly && !water && !S.ground && V.boxHits(w, p[0], p[1] - 0.05, p[2])) S.ground = true;
  if (p[1] < -4) { toast('You fell off the island! Back to the building area.'); spawn(); }
  if (p[1] > V.H + 4) p[1] = V.H + 4;
  if (k.q || k.e || k.pageup || k.pagedown) moved = true;
  if (moved) { cam.clamp(); dirty = true; }
  return moved;
}
function fpLookAt(x, y, z) { var e = cam.eye(), dx = x - e[0], dy = y - e[1], dz = z - e[2]; cam.yaw = Math.atan2(-dx, -dz); cam.look = Math.atan2(dy, Math.hypot(dx, dz)); cam.clamp(); dirty = true; return Math.round(Math.hypot(dx, dz)); }
function homeCam() { if (cam.fp) { spawn(); return; } var z = zone(); cam.t = [z[0] + z[2] / 2, V.GROUND + 1, z[1] + z[3] / 2]; cam.dist = S.m && S.m.feature === 'river' ? 24 : 22; cam.pitch = 0.8; cam.yaw = 0.7; cam.clamp(); dirty = true; }

function dialogs() {
  return '<dialog id="dBench" aria-labelledby="dBenchH"><div class="dh"><h2 id="dBenchH">⚗️ Bonding Bench</h2><button type="button" class="g" data-close>Close</button></div><div class="db" id="benchBody"></div></dialog>' +
    '<dialog id="dBook" aria-labelledby="dBookH"><div class="dh"><h2 id="dBookH">📓 Compound Journal</h2><button type="button" class="g" data-close>Close</button></div><div class="db" id="bookBody"></div></dialog>' +
    '<dialog id="dQ" aria-labelledby="dQH"><div class="dh"><h2 id="dQH">Mission check</h2><button type="button" class="g" data-close>Not yet</button></div><div class="db" id="qBody"></div></dialog>' +
    '<dialog id="dHelp" aria-labelledby="dHelpH"><div class="dh"><h2 id="dHelpH">How to play</h2><button type="button" class="g" data-close>Got it</button></div><div class="db" id="helpBody"></div></dialog>';
}
function openD(id) { var d = $('#' + id); if (!d) return; d.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = function () { d.close(); }; }); if (!d.open) d.showModal(); }

function wirePanel() {
  app.querySelectorAll('[data-t]').forEach(function (b) { b.onclick = function () { setTool(b.dataset.t); }; });
  $('#benchB').onclick = $('#benchB2').onclick = function () { openBench(); };
  $('#bookB2').onclick = function () { openBook(); };
  var fb = $('#findB'); if (fb) fb.onclick = findCrystal;
  $('#helpB').onclick = function () { help(false); };
  $('#menuB').onclick = function () { saveRun(); menu(); };
  if (S.ch) $('#menuB').setAttribute('aria-label', 'Leave the challenge');
  app.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { camBtn(b.dataset.c); }; });
  var vb = $('#viewB'); if (vb) vb.onclick = function () { setView(cam.fp ? 'orbit' : 'fp'); };
  var fsb = $('#fsB'); if (fsb) fsb.onclick = function () { setFs(!document.body.classList.contains('cifs')); };
  app.querySelectorAll('[data-f]').forEach(function (b) {
    var f = b.dataset.f;
    if (f === 'up' || f === 'dn') {
      var on = function (v) { return function (e) { e.preventDefault(); if (f === 'up') S.btnUp = v; else S.btnDn = v; }; };
      b.addEventListener('pointerdown', on(true)); b.addEventListener('pointerup', on(false)); b.addEventListener('pointerleave', on(false)); b.addEventListener('pointercancel', on(false));
      b.onclick = function () { if (f === 'up' && S.ground && !S.fly) S.vy = 7.6; };
    } else b.onclick = function () { if (f === 'fly') { S.fly = !S.fly; b.setAttribute('aria-pressed', String(S.fly)); toast(S.fly ? '🕊️ Flying: hold ⤒ or Space to rise, ⤓ or Shift to sink.' : '🚶 Walking again.'); } else if (f === 'home') { spawn(); toast('⌂ Back at the building area.'); } else camBtn(f === 'tl' ? 'rl' : 'rr'); };
  });
  var joy = $('#joy');
  if (joy) {
    var jid = null, knob = joy.querySelector('i'), setJ = function (e) { var rc = joy.getBoundingClientRect(), r = rc.width / 2, x = (e.clientX - rc.left - r) / r, y = (e.clientY - rc.top - r) / r, l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } S.joy = [Math.abs(x) < 0.15 ? 0 : x, Math.abs(y) < 0.15 ? 0 : y]; knob.style.transform = 'translate(' + x * r * 0.55 + 'px,' + y * r * 0.55 + 'px)'; };
    joy.addEventListener('pointerdown', function (e) { e.preventDefault(); jid = e.pointerId; joy.setPointerCapture && joy.setPointerCapture(jid); setJ(e); });
    joy.addEventListener('pointermove', function (e) { if (e.pointerId === jid) setJ(e); });
    var endJ = function (e) { if (e.pointerId !== jid) return; jid = null; S.joy = [0, 0]; knob.style.transform = ''; };
    joy.addEventListener('pointerup', endJ); joy.addEventListener('pointercancel', endJ);
  }
}
var findI = 0;
function findCrystal() {
  var ks = Object.keys(S.w.dep);
  if (!ks.length) { toast('All the atom crystals are used up. You can pick up blocks you built to get them back.'); return; }
  var i = +ks[findI++ % ks.length], x = i % V.W, z = Math.floor(i / V.W) % V.D, y = Math.floor(i / (V.W * V.D)), id = S.w.get(x, y, z);
  if (cam.fp) {
    var best = null, bd = 1e9; ks.forEach(function (k2) { k2 = +k2; var xx = k2 % V.W, zz = Math.floor(k2 / V.W) % V.D, d2 = Math.hypot(xx - cam.p[0], zz - cam.p[2]); if (d2 < bd) { bd = d2; best = k2; } });
    if (best != null && findI % 2 === 1) { i = best; x = i % V.W; z = Math.floor(i / V.W) % V.D; y = Math.floor(i / (V.W * V.D)); id = S.w.get(x, y, z); }
    var bio = V.biomeAt(S.w, x, z);
    var dist = fpLookAt(x + 0.5, y + 0.5, z + 0.5);
    S.hover = { x: x, y: y, z: z }; if (S.tool === 'build') setTool('take');
    toast('📍 You are now facing a ' + V.BT[id].n + (bio.id === 'meadow' ? '' : ' in the ' + bio.e + ' ' + bio.n) + ', about ' + dist + ' steps away. Walk up to it and tap it with 🖐 Collect.'); return;
  }
  cam.t = [x + 0.5, y + 0.5, z + 0.5]; cam.dist = Math.min(cam.dist, 16); cam.pitch = Math.max(cam.pitch, 1.0); cam.clamp();
  /* turn until nothing blocks the view of it */
  var y0 = cam.yaw, seen = false;
  if (!cam.asp) cam.mvp(R.cv.width / R.cv.height);
  [1.0, 1.3].forEach(function (pt) { for (var k = 0; k < 8 && !seen; k++) { cam.pitch = Math.max(pt, cam.pitch); cam.yaw = y0 + k * Math.PI / 4; var hh = pickAt(0.5, 0.5); if (hh && hh.x === x && hh.y === y && hh.z === z) seen = true; } });
  if (!seen) cam.yaw = y0;
  S.hover = { x: x, y: y, z: z }; S.cur = { x: x, z: z }; dirty = true;
  if (S.tool === 'build') setTool('take');
  toast('📍 Here is a ' + V.BT[id].n + '. Tap it with 🖐 Collect.');
}
function camBtn(c) {
  if (cam.fp) { if (c === 'rl') cam.yaw += Math.PI / 8; else if (c === 'rr') cam.yaw -= Math.PI / 8; else if (c === 'ho') spawn(); cam.clamp(); dirty = true; return; }
  var st = Math.PI / 8;
  if (c === 'rl') cam.yaw -= st; else if (c === 'rr') cam.yaw += st; else if (c === 'zi') cam.dist /= 1.2; else if (c === 'zo') cam.dist *= 1.2;
  else if (c === 'up') cam.pan(0, -2); else if (c === 'dn') cam.pan(0, 2); else if (c === 'lf') cam.pan(-2, 0); else if (c === 'rt') cam.pan(2, 0); else if (c === 'ho') homeCam();
  cam.clamp(); dirty = true;
}
function setTool(t) {
  S.tool = t; app.querySelectorAll('[data-t]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.t === t)); });
  if (t === 'build' && !S.sel) { var first = Object.keys(S.inv).find(function (k) { return S.inv[k] > 0; }) || (S.free ? Object.keys(P.disc)[0] : null) || (function () { var k = Object.keys(S.nat || {}).find(function (k) { return S.nat[k] > 0; }); return k ? 'n' + k : null; })(); if (first) S.sel = first; refreshHot(); }
  S.ghost = null; dirty = true;
}

/* ---------- input on the 3D view ---------- */
function wireView() {
  var cv = $('#cv'), pts = {}, start = null, moved = false, last = null, pinch = null;
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('pointerlockchange', function () { fpHint(); if (!document.pointerLockElement) S.keys = {}; dirty = true; });
  document.addEventListener('mousemove', function (e) { if (cam && cam.fp && document.pointerLockElement === cv) { cam.yaw -= e.movementX * 0.0026; cam.look -= e.movementY * 0.0026; cam.clamp(); dirty = true; } });
  cv.addEventListener('mousedown', function (e) { if (cam.fp && document.pointerLockElement === cv) { e.preventDefault(); if (e.button === 2) actCenter('build'); else actCenter(e.button === 1 ? 'look' : null); } });
  cv.addEventListener('pointerdown', function (e) {
    if (cam.fp && document.pointerLockElement === cv) return;
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    pts[e.pointerId] = [e.clientX, e.clientY]; S.kbd = false;
    var ids = Object.keys(pts);
    if (ids.length === 1) { start = { x: e.clientX, y: e.clientY, t: Date.now(), b: e.button, sh: e.shiftKey }; moved = false; last = [e.clientX, e.clientY]; }
    else if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2 }; moved = true; }
  });
  cv.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId]) { if (e.pointerType === 'mouse' && !cam.fp) hoverAt(e); return; }
    pts[e.pointerId] = [e.clientX, e.clientY];
    var ids = Object.keys(pts);
    if (ids.length >= 2 && pinch && !cam.fp) {
      var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      if (d > 10) cam.dist *= pinch.d / d;
      cam.pan(-(mx - pinch.mx) * cam.dist / 500, -(my - pinch.my) * cam.dist / 500);
      pinch = { d: d, mx: mx, my: my }; cam.clamp(); dirty = true; return;
    }
    if (!start) return;
    var dx = e.clientX - last[0], dy = e.clientY - last[1];
    if (Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y) > 8) moved = true;
    if (moved && cam.fp) { cam.yaw -= dx * 0.006; cam.look -= dy * 0.006; cam.clamp(); dirty = true; last = [e.clientX, e.clientY]; return; }
    if (moved) {
      if (start.b === 2 || start.sh) cam.pan(-dx * cam.dist / 500, -dy * cam.dist / 500);
      else { cam.yaw -= dx * 0.008; cam.pitch += dy * 0.006; }
      cam.clamp(); dirty = true; S.hover = null; S.ghost = null;
    }
    last = [e.clientX, e.clientY];
  });
  function up(e) {
    var was = pts[e.pointerId]; delete pts[e.pointerId];
    if (Object.keys(pts).length < 2) pinch = null;
    if (was && start && !moved && Object.keys(pts).length === 0 && Date.now() - start.t < 700 && start.b !== 2) {
      var rc = cv.getBoundingClientRect(), h = pickAt((e.clientX - rc.left) / rc.width, (e.clientY - rc.top) / rc.height);
      if (cam.fp) { if (e.pointerType === 'mouse' && !TOUCH && cv.requestPointerLock && !S.noLock) { try { var pr = cv.requestPointerLock(); if (pr && pr.catch) pr.catch(function () { S.noLock = true; }); } catch (x) { S.noLock = true; } } h = fpReach(h); if (h) act(h); }
      else act(h);
    }
    if (!Object.keys(pts).length) start = null;
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function (e) { delete pts[e.pointerId]; start = null; pinch = null; });
  cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !pts[e.pointerId]) { S.hover = null; S.ghost = null; dirty = true; } });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); if (cam.fp) { hotStep(e.deltaY > 0 ? 1 : -1); return; } cam.dist *= e.deltaY > 0 ? 1.1 : 1 / 1.1; cam.clamp(); dirty = true; }, { passive: false });
  var FPK = { w: 1, a: 1, s: 1, d: 1, arrowup: 1, arrowdown: 1, arrowleft: 1, arrowright: 1, ' ': 1, shift: 1, c: 1, q: 1, e: 1, pageup: 1, pagedown: 1 };
  cv.addEventListener('keyup', function (e) { if (S.keys) { var k = e.key.toLowerCase(); delete S.keys[k]; if (k === 'shift') delete S.keys.shift; } });
  cv.addEventListener('blur', function () { S.keys = {}; S.joy = [0, 0]; });
  cv.addEventListener('keydown', function (e) {
    var k = e.key, used = true;
    if (k === 'Escape' && document.body.classList.contains('cifs') && !fsEl()) { setFs(false); e.preventDefault(); return; }
    if (cam.fp) {
      var kl = k.toLowerCase();
      if (FPK[kl]) { S.keys[kl] = 1; e.preventDefault(); dirty = true; return; }
      if (kl === 'enter' || kl === 'x') actCenter(); else if (k === 'Delete' || k === 'Backspace') actCenter('take'); else if (kl === 'b') actCenter('build');
      else if (kl === 'f') { S.fly = !S.fly; var fb = app.querySelector('[data-f="fly"]'); if (fb) fb.setAttribute('aria-pressed', String(S.fly)); toast(S.fly ? '🕊️ Flying: Space to rise, Shift to sink. F to stop.' : '🚶 Walking again.'); }
      else if (kl === 'v') setView('orbit'); else if (/^[1-9]$/.test(k)) hotPick(+k - 1);
      else used = false;
      if (used) { e.preventDefault(); dirty = true; } return;
    }
    if (k === 'v' || k === 'V') { setView('fp'); e.preventDefault(); return; }
    if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight') {
      var fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw), mx = 0, mz = 0;
      if (k === 'ArrowUp') { mx = fx; mz = fz; } else if (k === 'ArrowDown') { mx = -fx; mz = -fz; } else if (k === 'ArrowLeft') { mx = -rx; mz = -rz; } else { mx = rx; mz = rz; }
      if (Math.abs(mx) > Math.abs(mz)) { S.cur.x += mx > 0 ? 1 : -1; } else { S.cur.z += mz > 0 ? 1 : -1; }
      S.cur.x = Math.max(0, Math.min(V.W - 1, S.cur.x)); S.cur.z = Math.max(0, Math.min(V.D - 1, S.cur.z)); S.kbd = true; announceCur();
    } else if (k === 'Enter' || k === ' ') { S.kbd = true; act(curHit()); }
    else if (k === 'q' || k === 'Q') camBtn('rl'); else if (k === 'e' || k === 'E') camBtn('rr');
    else if (k === '+' || k === '=') camBtn('zi'); else if (k === '-' || k === '_') camBtn('zo');
    else if (k === 'Delete' || k === 'Backspace') { S.kbd = true; var t0 = S.tool; S.tool = 'take'; act(curHit()); S.tool = t0; }
    else used = false;
    if (used) { e.preventDefault(); dirty = true; }
  });
  cv.addEventListener('focus', function () { dirty = true; });
}
function pickAt(fx, fy) { var r = cam.ray(fx, fy); return V.pick(S.w, r.o, r.d); }
function curHit() {
  var x = S.cur.x, z = S.cur.z, y = S.w.top(x, z);
  if (y < 0) return null;
  return { x: x, y: y, z: z, px: x, py: y + 1, pz: z, id: S.w.get(x, y, z) };
}
function announceCur() {
  var h = curHit(); if (!h) return;
  toast('Gold box: ' + V.BT[h.id].n + ', row ' + (h.x + 1) + ', column ' + (h.z + 1) + (inZone(h.x, h.z) ? ', inside the building area' : ''));
}
function hoverAt(e) {
  var rc = $('#cv').getBoundingClientRect(), h = pickAt((e.clientX - rc.left) / rc.width, (e.clientY - rc.top) / rc.height);
  S.hover = h; S.ghost = h && S.tool === 'build' ? [h.px, h.py, h.pz] : null; dirty = true;
}
function inZone(x, z) { var q = zone(); return x >= q[0] && x < q[0] + q[2] && z >= q[1] && z < q[1] + q[3]; }

/* ---------- acting on a block ---------- */
var TOOLS = { heat: { id: 25, n: 'Heater', e: '🔥' }, cold: { id: 26, n: 'Cooler', e: '❄️' } };
/* island blocks students can collect and build with again */
var NAT = {
  1: { n: 'Grass', fact: 'Grass grows in soil, a mix of tiny bits of rock, water, air and rotted plants.' },
  2: { n: 'Red earth', fact: 'Oklahoma red dirt gets its color from iron oxide (Fe₂O₃), the same compound as rust.' },
  3: { n: 'Stone', fact: 'Rock is made of minerals. Two of the most common are quartz (SiO₂) and calcite (CaCO₃).' },
  4: { n: 'Sand', fact: 'Most sand is tiny grains of quartz, which is silicon dioxide (SiO₂).' },
  6: { n: 'Wood', fact: 'Wood is mostly cellulose, long chains of carbon, hydrogen and oxygen atoms that the tree made from sugar.' },
  7: { n: 'Leaves', fact: 'Leaves are green because of chlorophyll, which plants use for photosynthesis.' },
  64: { n: 'Sandstone', fact: 'Sandstone is sand grains, mostly quartz (SiO₂), pressed and cemented together over a very long time.' },
  65: { n: 'Cactus', fact: 'A cactus stores water in its thick stem. It is made mostly of water and cellulose.' },
  66: { n: 'Snow', fact: 'Snow is frozen water (H₂O) in tiny six-sided crystals.' },
  67: { n: 'Basalt', fact: 'Basalt is dark rock made when lava cools fast. It is full of minerals with iron, magnesium, silicon and oxygen.' },
  69: { n: 'Mud', fact: 'Mud is soil mixed with water. Swamp mud is full of rotting plants, so it has lots of carbon.' },
  70: { n: 'Clay', fact: 'Clay is made of tiny mineral grains with aluminum, silicon and oxygen. People bake it into bricks and pottery.' },
  71: { n: 'Gypsum', fact: 'Gypsum is calcium sulfate with water in it (CaSO₄·2H₂O). Oklahoma\'s Gloss Mountains are red rock capped with shiny gypsum.' },
  72: { n: 'Salt crust', fact: 'Salt crust is halite, sodium chloride (NaCl), left behind when salty water dries up, like at Oklahoma\'s Great Salt Plains.' },
  73: { n: 'Granite', fact: 'Granite is made of quartz, feldspar and mica crystals. The Wichita Mountains in southwest Oklahoma are granite.' }
};
function natOf(sel) { return typeof sel === 'string' && sel.charAt(0) === 'n' && NAT[+sel.slice(1)] ? +sel.slice(1) : 0; }
function collectNat(h) {
  if (S.ch) { toast('In the class challenge, build with compounds you make at the ⚗️ Bench.'); return; }
  if (h.y <= V.SEA) { toast('That is the bottom of the island. Dig somewhere higher.'); return; }
  var a = V.BT[S.w.get(h.x, h.y + 1, h.z)];
  if (a && a.kind === 'dep') { toast('An atom crystal sits on that block. Collect the crystal first.'); return; }
  S.w.set(h.x, h.y, h.z, 0); S.nat[h.id] = (S.nat[h.id] || 0) + 1; changed();
  toast('+1 ' + NAT[h.id].n + ' block. ' + NAT[h.id].fact);
}
function act(h) {
  if (!h) { toast('Tap a block on the island.'); return; }
  var b = V.BT[h.id];
  if (S.tool === 'look') { showInfo(h); return; }
  if (S.tool === 'take') {
    if (b.kind === 'dep') { collect(h, b); return; }
    if (b.kind === 'rec') {
      S.w.set(h.x, h.y, h.z, 0); S.inv[b.rid] = (S.inv[b.rid] || 0) + 1; changed();
      toast('Picked up 1 ' + b.n + ' block.'); return;
    }
    if (b.kind === 'tool') { S.w.set(h.x, h.y, h.z, 0); changed(); toast('Took away the ' + b.n + '. You always have more.'); return; }
    if (h.id === 27) { S.w.set(h.x, h.y, h.z, 0); S.inv.h2o = (S.inv.h2o || 0) + 1; changed(); toast('The ice melted in your hands. You got 1 Water block.'); return; }
    if (NAT[h.id]) { collectNat(h); return; }
    if (h.id === 68) { showInfo(h); toast('🌋 Too hot to touch! Lava is melted rock, about 1,100 °C (2,000 °F).'); return; }
    showInfo(h); toast(b.n + ' is part of the island. You can collect atom crystals and pick up blocks you built.'); return;
  }
  if (S.tool === 'build') {
    if (b.kind === 'dep' && !S.sel) { collect(h, b); return; }
    if (!S.sel) { toast('Make blocks at the Bonding Bench, or collect island blocks with 🖐 Collect, then pick one below.'); return; }
    var natId = natOf(S.sel);
    if (natId && !(S.nat[natId] > 0)) { toast('You are out of ' + NAT[natId].n + ' blocks. Collect more with 🖐 Collect.'); return; }
    if (!TOOLS[S.sel] && !natId && !S.free && !(S.inv[S.sel] > 0)) { toast('You are out of ' + CI.RID[S.sel].bn + ' blocks. Make more at the Bonding Bench.'); return; }
    var x = h.px, y = h.py, z = h.pz, cur = S.w.get(x, y, z);
    if (!S.w.inb(x, y, z)) { toast('That is past the edge of the island map.'); return; }
    if (cur && !V.BT[cur].sea) { toast('Something is already there.'); return; }
    if (y >= V.H - 1) { toast('That is as high as you can build.'); return; }
    if (cam && cam.fp && V.cellInBody(cam.p, x, y, z)) { toast('You are standing there. Step back to put a block there.'); return; }
    if (S.ch && (!inZone(x, z) || y > V.GROUND + V.CH)) { toast('Build inside the gold outline, up to ' + V.CH + ' blocks tall.'); return; }
    if (TOOLS[S.sel]) { S.w.set(x, y, z, TOOLS[S.sel].id); changed(); return; }
    if (natId) { S.w.set(x, y, z, natId); S.nat[natId]--; changed(); return; }
    S.w.set(x, y, z, V.recId(S.sel)); if (!S.free) S.inv[S.sel]--;
    changed();
  }
}
function collect(h, b) {
  if (S.free) { toast('In Free Build you have all the atoms you want.'); return; }
  var i = S.w.idx(h.x, h.y, h.z), left = S.w.dep[i] == null ? 3 : S.w.dep[i];
  S.atoms[b.el] = (S.atoms[b.el] || 0) + ATOMS_PER_TAP; left--;
  if (left <= 0) { S.w.set(h.x, h.y, h.z, 0); delete S.w.dep[i]; } else S.w.dep[i] = left;
  toast('+' + ATOMS_PER_TAP + ' ' + CI.EL[b.el].n.toLowerCase() + ' (' + b.el + ') atoms' + (left > 0 ? '. This crystal has ' + left + ' more.' : '. The crystal is used up.'));
  changed();
  if (!S.seenBenchTip) { S.seenBenchTip = 1; setTimeout(function () { toast('Now open the ⚗️ Bench to join your atoms.'); }, 1800); }
}
function changed() { S.w.ver++; dirty = true; refreshAll(); saveSoon(); }

/* ---------- info card ---------- */
function showInfo(h) {
  var b = V.BT[h.id], el = $('#info'), html = '';
  if (b.kind === 'dep') {
    var e = CI.EL[b.el], pt = (window.PT_EL || []).find(function (r) { return r[1] === b.el; }), left = S.w.dep[S.w.idx(h.x, h.y, h.z)];
    html = '<h3>' + dot(b.el) + ' ' + e.n + ' atom crystal</h3><p>Tap it with 🖐 Collect to get ' + ATOMS_PER_TAP + ' ' + e.n.toLowerCase() + ' atoms' + (left ? ' (' + left + ' taps left)' : '') + '.</p>' +
      '<p class="k">Atom crystals are a game idea. In real life, ' + e.n.toLowerCase() + ' is found ' + realWhere(b.el) + '</p>' + (pt ? '<p class="k">' + esc(pt[6]) + '</p>' : '');
  } else if (b.kind === 'rec') {
    var r = CI.RID[b.rid];
    html = '<h3>' + esc(r.bn) + ' · ' + r.f + '</h3><p class="k">' + esc(r.n) + ' · ' + (r.k === 'cmp' ? 'compound' : r.k === 'mol' ? 'molecule of one element' : 'element') + ' · ' + atomWords(r.a) + '</p><p>' + esc(r.fact) + '</p><p class="k">Real uses: ' + esc(r.use) + '</p>';
  } else if (b.kind === 'tool') html = '<h3>' + (h.id === 25 ? '🔥' : '❄️') + ' ' + b.n + '</h3><p>' + (h.id === 25 ? 'A Heater warms the blocks it touches. Ice melts into water, and water boils into steam.' : 'A Cooler chills the blocks it touches. Water freezes into ice, and steam condenses back into water.') + '</p>';
  else if (h.id === 27) html = '<h3>🧊 Ice · H₂O</h3><p>Ice is solid water. The molecules are locked in place, but each one is still 2 hydrogen atoms and 1 oxygen atom.</p>';
  else if (h.id === 68) html = '<h3>🌋 Lava</h3><p>Lava is melted rock that comes up from deep underground. It is about 1,100 °C (2,000 °F). When it cools fast it hardens into basalt.</p>';
  else if (NAT[h.id]) html = '<h3>' + NAT[h.id].n + '</h3><p>' + NAT[h.id].fact + '</p><p class="k">' + (S.ch ? 'Part of the island. Build on top of it.' : 'Collect it with 🖐 Collect to get a block you can build with somewhere else.') + '</p>';
  else html = '<h3>' + b.n + '</h3><p class="k">Part of the island. Build on top of it.</p>';
  el.innerHTML = html;
}
var WHERE = { H: 'in water and in natural gas.', C: 'in coal, oil, living things and limestone.', N: 'in the air. About 78% of air is nitrogen.', O: 'in the air, in water and in most rocks.', Na: 'in salt and seawater, joined with other elements.',
  Al: 'in rocks and clay, joined with oxygen.', Si: 'in sand and most rocks.', S: 'near volcanoes and hot springs.', Cl: 'in salt and seawater, joined with sodium.', Ca: 'in limestone, seashells and your bones.', Ti: 'in rocks, joined with oxygen.',
  Fe: 'in rocks called iron ore, and in Earth\'s core.', Cu: 'in rocks called copper ore.', Ba: 'in barite, the mineral in Oklahoma\'s rose rocks.', Au: 'in tiny bits in rock and riverbeds.' };
function realWhere(e) { return WHERE[e] || 'in rocks.'; }

/* ---------- panel refresh ---------- */
function refreshAll() { refreshAtoms(); refreshHot(); refreshGoal(); }
function refreshAtoms() {
  var el = $('#atoms'); if (!el) return;
  if (S.ch) { el.innerHTML = '<span class="k">Class challenge: you have every element. Join them into compounds at the Bonding Bench.</span>'; return; }
  if (S.free) { el.innerHTML = '<span class="k">Free Build: you have all the atoms you want of every element you have unlocked (' + unlockedEls().length + ' of 15). Make any compound you discover, then build as much as you like.</span>'; return; }
  var ks = CI.EL_ORDER.filter(function (e) { return S.atoms[e] > 0; });
  el.innerHTML = ks.length ? ks.map(function (e) { return '<span class="atom">' + dot(e) + '<b>' + S.atoms[e] + '</b><span class="sr"> ' + CI.EL[e].n + ' atoms</span></span>'; }).join('') : '<span class="k">None yet. Use 🖐 Collect and tap the glowing atom crystals on the island.</span>';
}
function hotPick(i) { var bs = app.querySelectorAll('#hot button'); if (bs[i]) bs[i].click(); }
function hotStep(d) { var bs = Array.prototype.slice.call(app.querySelectorAll('#hot button')); if (!bs.length) return; var i = bs.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; }); bs[(i + d + bs.length) % bs.length].click(); }
function refreshHot() {
  var el = $('#hot'); if (!el) return;
  var ids = S.free ? CI.R.filter(function (r) { return P.disc[r.id]; }).map(function (r) { return r.id; }) : CI.R.filter(function (r) { return S.inv[r.id] > 0 || r.id === S.sel; }).map(function (r) { return r.id; });
  el.innerHTML = '';
  Object.keys(TOOLS).forEach(function (k) {
    var t = TOOLS[k], b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(S.sel === k));
    b.appendChild(V.blockIcon(t.id, 34)); var sp = document.createElement('span'); sp.innerHTML = t.n + '<br><span class="n">∞</span>'; b.appendChild(sp);
    b.setAttribute('aria-label', t.n + ', always available. It ' + (k === 'heat' ? 'heats' : 'cools') + ' the blocks it touches.');
    b.onclick = function () { S.sel = k; setTool('build'); refreshHot(); }; el.appendChild(b);
  });
  Object.keys(NAT).forEach(function (k) {
    var c = (S.nat || {})[k] || 0, key = 'n' + k; if (!c && S.sel !== key) return;
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(S.sel === key));
    b.appendChild(V.blockIcon(+k, 34)); var sp = document.createElement('span'); sp.innerHTML = NAT[k].n + '<br><span class="n">×' + c + '</span>'; b.appendChild(sp);
    b.setAttribute('aria-label', NAT[k].n + ' island block, ' + c + ' blocks');
    b.onclick = function () { S.sel = key; setTool('build'); refreshHot(); }; el.appendChild(b); ids.nat = 1;
  });
  if (!ids.length && !ids.nat) { el.insertAdjacentHTML('beforeend', '<span class="k" style="padding:8px">Your blocks show up here after you make them at the ⚗️ Bonding Bench or collect island blocks.</span>'); return; }
  ids.forEach(function (id) {
    var r = CI.RID[id], b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(S.sel === id));
    b.appendChild(V.blockIcon(V.recId(id), 34));
    var s = document.createElement('span'); s.innerHTML = esc(r.bn) + '<br><span class="n">' + (S.free ? '∞' : '×' + (S.inv[id] || 0)) + '</span>'; b.appendChild(s);
    b.setAttribute('aria-label', r.bn + ' ' + r.f + ', ' + (S.free ? 'unlimited' : (S.inv[id] || 0) + ' blocks'));
    b.onclick = function () { S.sel = id; setTool('build'); refreshHot(); };
    el.appendChild(b);
  });
}
function check() {
  var m = S.m; if (!m) return null;
  var z = m.zone, cnt = {}, top = 0;
  for (var x = z[0]; x < z[0] + z[2]; x++) for (var zz = z[1]; zz < z[1] + z[3]; zz++) for (var y = 0; y < V.H; y++) {
    var b = V.BT[S.w.get(x, y, zz)]; if (b && b.kind === 'rec') { cnt[b.rid] = (cnt[b.rid] || 0) + 1; top = Math.max(top, y - V.GROUND); }
  }
  var res = m.req.map(function (q) { return { id: q[0], need: q[1], have: Math.min(q[1], cnt[q[0]] || 0), ok: (cnt[q[0]] || 0) >= q[1] }; });
  var hOk = !m.h || top >= m.h, span = true, gaps = 0;
  if (m.span) {
    for (x = V.RIVER[0]; x <= V.RIVER[1]; x++) {
      var any = false; for (zz = z[1]; zz < z[1] + z[3]; zz++) for (y = V.SEA + 1; y <= V.GROUND + 1; y++) { var bb = V.BT[S.w.get(x, y, zz)]; if (bb && bb.kind === 'rec') any = true; }
      if (!any) { span = false; gaps++; }
    }
  }
  return { res: res, top: Math.max(0, top), hOk: hOk, span: span, gaps: gaps, all: res.every(function (r) { return r.ok; }) && hOk && span };
}
function refreshGoal() {
  var el = $('#goal'), tag = $('#tag'); if (!el) return;
  if (S.ch) { chGoal(el, tag); return; }
  if (S.free && CO.on) { coGoal(el, tag); return; }
  if (S.free) {
    tag.innerHTML = '<b>🏗️ Free Build</b>';
    el.innerHTML = '<h3>Free Build</h3><p>Build anything you want. Every compound you discover in the Compound Journal becomes a block you can use as much as you like.</p><p class="k">' + Object.keys(P.disc).length + ' of ' + CI.R.length + ' discovered.</p>' +
      '<div class="row"><button type="button" class="g" id="clearFree">Start a fresh island</button></div>';
    $('#clearFree').onclick = function () { var bt = $('#clearFree'); if (bt.dataset.sure) { P.free = null; store(); play(null, null); } else { bt.dataset.sure = '1'; bt.textContent = 'Press again to clear your Free Build'; } };
    return;
  }
  var m = S.m, c = check();
  tag.innerHTML = '<b>' + m.e + ' ' + m.n + '</b><br>' + (c.all ? 'Build complete!' : esc(m.goal));
  el.innerHTML = '<h3>' + m.e + ' ' + m.n + '</h3><p class="k">' + esc(m.goal) + ' Build inside the gold outline.</p><ul>' +
    c.res.map(function (r) { var R0 = CI.RID[r.id]; return '<li class="' + (r.ok ? 'ok' : '') + '">' + (r.ok ? '✓ ' : '') + esc(R0.bn) + ' (' + R0.f + '): ' + r.have + ' of ' + r.need + '</li>'; }).join('') +
    (m.h ? '<li class="' + (c.hOk ? 'ok' : '') + '">' + (c.hOk ? '✓ ' : '') + 'Height: ' + Math.min(c.top, m.h) + ' of ' + m.h + ' blocks tall</li>' : '') +
    (m.span ? '<li class="' + (c.span ? 'ok' : '') + '">' + (c.span ? '✓ Reaches across the river' : 'Reaches across the river: ' + c.gaps + ' of 4 water rows still open') + '</li>' : '') + '</ul>' +
    '<p class="k">Bonus ⭐: ' + (S.bonus ? '✓ found ' + CI.RID[m.bonus].f : esc(m.bonusHint)) + '</p>' +
    '<div class="note" style="font-size:14px">' + esc(m.tip) + '</div>' +
    '<div class="row"><button type="button" id="checkB"' + (c.all ? '' : ' disabled') + '>' + (S.done ? '✅ Mission done · see stars' : '✔ Check my build') + '</button><button type="button" class="g" id="homeB">⌂ Find the building area</button></div>';
  $('#checkB').onclick = function () { if (S.done) results(); else startQs(); };
  $('#homeB').onclick = function () { homeCam(); };
  if (c.all && !S.allToasted && !S.done) { S.allToasted = true; toast('Build complete! Press ✔ Check my build.'); if (m.grow) grow(); }
  if (!c.all) S.allToasted = false;
}
function grow() {
  var z = S.m.zone, n = 0;
  for (var x = z[0]; x < z[0] + z[2]; x++) for (var zz = z[1]; zz < z[1] + z[3]; zz++) {
    var y = V.GROUND + 1; if (!S.w.get(x, y, zz) && S.w.get(x, V.GROUND, zz) === 1 && n < 6 && (x + zz) % 2 === 0) { S.w.set(x, y, zz, 7); n++; }
  }
  if (n) { S.w.ver++; dirty = true; setTimeout(function () { toast('🌱 Plants are growing in your greenhouse!'); }, 2200); }
}

/* ---------- toast ---------- */
var toastT = null;
function toast(t) { var fh = document.getElementById('fphint'); if (fh) fh.classList.add('gone'); var el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 3200); }

/* ---------- drawing loop ---------- */
var raf = 0, lastVer = -1;
function startLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; lastVer = -1; var f = function () { raf = requestAnimationFrame(f); frame(); }; raf = requestAnimationFrame(f); }
function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; setFs(false); }
/* ---------- full screen (browser full screen where allowed, and the game fills the screen either way) ---------- */
var realFs = false;
function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
function setFs(on) {
  var was = document.body.classList.contains('cifs');
  document.body.classList.toggle('cifs', !!on);
  var b = document.getElementById('fsB');
  if (b) { b.setAttribute('aria-pressed', String(!!on)); b.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); b.title = b.getAttribute('aria-label'); b.textContent = on ? '✕' : '⛶'; }
  if (on && !fsEl()) {
    var el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
    if (rq) { try { var pr = rq.call(el, { navigationUI: 'hide' }); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
  }
  if (!on && was && fsEl()) { var ex = document.exitFullscreen || document.webkitExitFullscreen; if (ex) { try { var p2 = ex.call(document); if (p2 && p2.catch) p2.catch(function () {}); } catch (e) {} } }
  if (!on) realFs = false;
  dirty = true; window.scrollTo(0, 0);
}
function onFsChange() { if (fsEl()) realFs = true; else if (realFs) { realFs = false; if (document.body.classList.contains('cifs')) setFs(false); } dirty = true; }
document.addEventListener('fullscreenchange', onFsChange); document.addEventListener('webkitfullscreenchange', onFsChange);
var lastSize = '';
var lastT = 0;
function frame() {
  if (!R || !S.w) return;
  var tnow = performance.now(), dt = Math.min(0.05, lastT ? (tnow - lastT) / 1000 : 0.016); lastT = tnow;
  if (cam.fp) {
    fpStep(dt);
    var bnow = V.biomeAt(S.w, cam.p[0], cam.p[2]);
    if (bnow !== S.bioNow) { if (S.bioCand !== bnow) { S.bioCand = bnow; S.bioT = tnow; } else if (tnow - S.bioT > 900) { var first = S.bioNow === null; S.bioNow = bnow; if (!first) toast(bnow.e + ' ' + bnow.n + ': ' + bnow.about); } }
    var under = S.w.get(Math.floor(cam.p[0]), Math.floor(cam.p[1] - 0.05), Math.floor(cam.p[2]));
    if (under === 68 && !S.fly) { toast('🌋 Ouch! Lava is about 1,100 °C. Back to the building area.'); spawn(); }
    if (dirty) { var hc = pickAt(0.5, 0.5); if (hc) { var e0 = cam.eye(), dd = Math.hypot(hc.x + 0.5 - e0[0], hc.y + 0.5 - e0[1], hc.z + 0.5 - e0[2]); if (dd > REACH) hc = null; } S.hover = hc; S.ghost = hc && S.tool === 'build' ? [hc.px, hc.py, hc.pz] : null; }
  }
  var cv = R.cv, sz = cv.clientWidth + 'x' + cv.clientHeight; if (sz !== lastSize) { lastSize = sz; dirty = true; }
  var dk = isDark(); if (dk !== R.dark) { R.dark = dk; dirty = true; }
  if (S.w.ver !== lastVer) { R.setWorld(S.w); lastVer = S.w.ver; dirty = true; }
  if (!dirty) return; dirty = false;
  var ex = [], z = zone();
  if (S.ch) { var cl = V.rectLines(z[0], z[1], z[2], z[3], V.GROUND + 1); [[z[0], z[1]], [z[0] + z[2], z[1]], [z[0], z[1] + z[3]], [z[0] + z[2], z[1] + z[3]]].forEach(function (c) { cl.push(c[0], V.GROUND + 1, c[1], c[0], V.GROUND + 1 + V.CH, c[1]); }); ex.push({ v: cl, c: [0.95, 0.71, 0.2, 1], top: true }); }
  if (S.fx && S.fx.length) {
    var now = performance.now(), fl = [];
    S.fx = S.fx.filter(function (f) { return now - f.t < 1800; });
    S.fx.forEach(function (f) { var a = (now - f.t) / 1800; for (var k = 0; k < 5; k++) { var px = f.x + 0.2 + ((k * 37) % 7) / 10, pz = f.z + 0.2 + ((k * 53) % 7) / 10, py = f.y + 1 + a * 1.8 + k * 0.15; fl = fl.concat(V.boxLines(px, py, pz, -0.42)); } });
    if (fl.length) ex.push({ v: fl, c: [1, 1, 1, 0.9] });
    if (S.fx.length) dirty = true;
  }
  if (S.m) {
    var zy = S.m.feature === 'pond' ? V.GROUND : V.GROUND + 1, zl = V.rectLines(z[0], z[1], z[2], z[3], zy).concat(V.rectLines(z[0] + 0.06, z[1] + 0.06, z[2] - 0.12, z[3] - 0.12, zy));
    [[z[0], z[1]], [z[0] + z[2], z[1]], [z[0], z[1] + z[3]], [z[0] + z[2], z[1] + z[3]]].forEach(function (c) { zl.push(c[0], zy, c[1], c[0], zy + 1.6, c[1]); });
    ex.push({ v: zl, c: [0.95, 0.71, 0.2, 1], top: true });
    var bl = [], bc = {};
    Object.keys(S.w.dep).forEach(function (i) { i = +i; var x = i % V.W, zz = Math.floor(i / V.W) % V.D, y = Math.floor(i / (V.W * V.D)); bl.push(x + 0.5, y + 1.05, zz + 0.5, x + 0.5, y + 2.6, zz + 0.5); });
    if (bl.length) ex.push({ v: bl, c: [1, 1, 1, 0.95] });
  }
  if (S.hover && S.w.get(S.hover.x, S.hover.y, S.hover.z)) ex.push({ v: V.boxLines(S.hover.x, S.hover.y, S.hover.z), c: [1, 1, 1, 0.9] });
  if (S.ghost) ex.push({ v: V.boxLines(S.ghost[0], S.ghost[1], S.ghost[2], 0.04), c: [0.95, 0.71, 0.2, 1] });
  if (!cam.fp && (S.kbd || document.activeElement === cv)) {
    var h = curHit(); if (h) { var g = S.tool === 'build' ? [h.px, h.py, h.pz] : [h.x, h.y, h.z]; ex.push({ v: V.boxLines(g[0], g[1], g[2], 0.06), c: [0.95, 0.71, 0.2, 1], top: true }); }
  }
  var figs = coFigs(); R.draw(cam, ex, figs); if (CO.on) coTags(figs);
}

/* ---------- reactions and states of matter (checked twice a second) ---------- */
var tickT = 0;
function startTick() { stopTick(); tickT = setInterval(tick, 550); }
function stopTick() { if (tickT) clearInterval(tickT); tickT = 0; }
var NB = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
function nbr(x, y, z, test) { for (var k = 0; k < 6; k++) { var a = x + NB[k][0], b = y + NB[k][1], c = z + NB[k][2], id = S.w.get(a, b, c); if (id && test(id)) return [a, b, c]; } return null; }
function tick() {
  if (!S.w || !R || document.hidden || (CO.on && CO.role === 'client')) return;
  var w = S.w, W = V.W, D = V.D, ID = { water: V.recId('h2o'), soda: V.recId('nahco3'), vin: V.recId('vinegar'), naac: V.recId('naac'), fe: V.recId('fe'), rust: V.recId('fe2o3'), co2: V.recId('co2'), sugar: V.recId('c6h12o6'), o2: V.recId('o2') };
  var ev = [], ch = [], moved = {};
  var heat = function (id) { return id === 25; }, cold = function (id) { return id === 26; };
  for (var y = 1; y < V.H; y++) for (var z = 0; z < D; z++) for (var x = 0; x < W; x++) {
    var i = x + z * W + y * W * D, id = w.c[i]; if (!id || moved[i]) continue;
    if (id === ID.water) {
      if (nbr(x, y, z, cold)) { ch.push([x, y, z, 27]); ev.push(['st', 'freeze', x, y, z]); }
      else if (nbr(x, y, z, heat)) { ch.push([x, y, z, 28]); ev.push(['st', 'boil', x, y, z]); }
      else { var fe = nbr(x, y, z, function (q) { return q === ID.fe; }); if (fe) { var k = fe.join(','); S.rustT[k] = (S.rustT[k] || 0) + 1; if (S.rustT[k] >= 6) { delete S.rustT[k]; ch.push([fe[0], fe[1], fe[2], ID.rust]); ev.push(['rx', 'rust', fe[0], fe[1], fe[2]]); } } }
    } else if (id === 27 || id === 66) {
      if (nbr(x, y, z, heat)) { ch.push([x, y, z, ID.water]); ev.push(['st', 'melt', x, y, z]); }
    } else if (id === 28) {
      if (nbr(x, y, z, cold)) { ch.push([x, y, z, ID.water]); ev.push(['st', 'condense', x, y, z]); }
      else if (y >= V.GROUND + 9 || w.get(x, y + 1, z)) { ch.push([x, y, z, 0]); if (!S.steamTold) { S.steamTold = 1; toast('♨️ The steam spread out into the air as water vapor. The water molecules are still there, just too spread out to see.'); } }
      else { ch.push([x, y, z, 0], [x, y + 1, z, 28]); moved[i + W * D] = 1; }
    } else if (id === ID.soda) {
      var v = nbr(x, y, z, function (q) { return q === ID.vin; });
      if (v) { ch.push([x, y, z, ID.naac], [v[0], v[1], v[2], ID.water]); moved[v[0] + v[2] * W + v[1] * W * D] = 1; S.inv.co2 = (S.inv.co2 || 0) + 1; ev.push(['rx', 'fizz', x, y, z], ['fx', '', v[0], v[1], v[2]]); P.disc.naac = 1; P.disc.co2 = 1; }
    } else if (id === 7) {
      var c2 = nbr(x, y, z, function (q) { return q === ID.co2; }), h2 = nbr(x, y, z, function (q) { return q === ID.water; });
      if (c2 && h2) { ch.push([c2[0], c2[1], c2[2], ID.sugar], [h2[0], h2[1], h2[2], ID.o2]); moved[c2[0] + c2[2] * W + c2[1] * W * D] = moved[h2[0] + h2[2] * W + h2[1] * W * D] = 1;
        var up = [[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].find(function (d) { return !w.get(x + d[0], y + d[1], z + d[2]) && w.inb(x + d[0], y + d[1], z + d[2]); });
        if (up) ch.push([x + up[0], y + up[1], z + up[2], 7]);
        P.disc.c6h12o6 = 1; P.disc.o2 = 1; ev.push(['rx', 'photo', x, y, z]); }
    }
  }
  if (!ch.length) return;
  ch.forEach(function (c) { w.set(c[0], c[1], c[2], c[3]); });
  if (CO.on && CO.role === 'host') ev.forEach(function (e) { if (e[0] !== 'fx') CO.ev.push(e); });
  var said = false;
  ev.forEach(function (e) {
    if (e[0] !== 'st' || !RM) S.fx.push({ x: e[2], y: e[3], z: e[4], t: performance.now() });
    if (e[0] === 'fx' || said) return;
    var list = e[0] === 'rx' ? CI.RX : CI.ST, it = list.find(function (q) { return q.id === e[1]; }), book = e[0] === 'rx' ? P.rx : P.st, isNew = !book[e[1]];
    book[e[1]] = 1; said = true;
    if (e[0] === 'rx') { toast(it.e + ' ' + (isNew ? 'New reaction! ' : '') + it.n + ': ' + it.sign.split('. ')[0] + '.'); showRx(it); }
    else { toast(it.e + ' ' + it.n + '. Still H₂O!'); if (isNew) showSt(it); }
  });
  store(); changed();
}
function showRx(it) {
  var el = $('#info'); if (!el) return;
  el.innerHTML = '<h3>' + it.e + ' Reaction: ' + esc(it.n) + '</h3><p class="big" style="font-size:20px">' + it.eq + '</p><p>' + esc(it.sign) + '</p><p class="k">Count the atoms. ' + esc(it.atoms) + '</p>' + (it.id === 'fizz' ? '<p class="k">The CO₂ gas went into your blocks as 1 CO₂ tank.</p>' : '');
}
function showSt(it) { var el = $('#info'); if (el) el.innerHTML = '<h3>' + it.e + ' ' + esc(it.n) + '</h3><p>' + esc(it.why) + '</p>'; }

/* ---------- Bonding Bench ---------- */
var B = { a: {}, n: 1, fb: '', ok: 0 };
function openBench() { B.fb = ''; renderBench(); openD('dBench'); }
function have(e) { return S.free ? Infinity : (S.atoms[e] || 0); }
function renderBench() {
  var m = S.m, body = $('#benchBody');
  var ul = S.ch ? CI.EL_ORDER : unlockedEls(), locked = S.free && !S.ch ? CI.EL_ORDER.filter(function (e) { return ul.indexOf(e) < 0; }) : [];
  var els = S.free ? CI.EL_ORDER.filter(function (e) { return ul.indexOf(e) >= 0; }) : CI.EL_ORDER.filter(function (e) { return S.atoms[e] > 0 || B.a[e]; });
  var tg = m ? m.targets.map(function (id) {
    var r = CI.RID[id];
    return '<div class="tcard"><b>' + r.f + '</b> ' + esc(r.bn) + (m.clue === 'full' ? '<br><span class="k">' + atomWords(r.a) + '</span>' : '<br><button type="button" class="g" style="min-height:34px;font-size:13px;padding:2px 8px" data-read="' + id + '">How do I read ' + r.f + '?</button><span class="k" id="rd-' + id + '"></span>') + '</div>';
  }).join('') : '';
  var need = {}, ok = true; for (var e in B.a) { need[e] = B.a[e] * B.n; if (need[e] > have(e)) ok = false; }
  var t = total(B.a);
  body.innerHTML = '<p class="k" style="margin-top:0">Put the atoms for <b>one</b> molecule on the bench. Then pick how many blocks to make. Each block stands for a giant pile of molecules.</p>' +
    (m ? '<h3>You need</h3><div class="targets">' + tg + '</div>' : '') +
    '<h3>Tap an atom to add it</h3>' + (els.length ? '<div class="pick">' + els.map(function (e) {
      var hv = have(e), left = hv === Infinity ? '∞' : Math.max(0, hv - (B.a[e] || 0) * B.n);
      return '<button type="button" data-add="' + e + '" aria-label="Add one ' + CI.EL[e].n + ' atom' + (hv === Infinity ? '' : ', you have ' + hv) + '">' + dot(e, 1) + '<span>' + CI.EL[e].n + '</span><span class="k">' + (hv === Infinity ? '∞' : hv) + '</span></button>';
    }).join('') + locked.map(function (e) { return '<button type="button" disabled aria-label="' + CI.EL[e].n + ' is locked until you finish Mission ' + unlockOf(e) + '"><span class="dot" style="width:34px;height:34px;background:#8894a8;color:#fff" aria-hidden="true">' + e + '</span><span>🔒 ' + CI.EL[e].n + '</span><span class="k">Mission ' + unlockOf(e) + '</span></button>'; }).join('') + '</div>' : '<p class="k">You have no atoms yet. Close the bench and tap atom crystals with 🖐 Collect.</p>') +
    '<div class="benchbox"><canvas id="mol" width="400" height="320" aria-hidden="true"></canvas><div>' +
    '<p class="big" aria-live="polite">' + (t ? fmt(B.a) : '—') + '</p><p class="k" style="margin:2px 0 8px">' + (t ? t + ' atoms: ' + atomWords(B.a) : 'The bench is empty.') + '</p>' +
    '<div class="chiprow">' + Object.keys(B.a).map(function (e) { return '<span class="chip">' + dot(e) + ' ×' + B.a[e] + ' <button type="button" data-rem="' + e + '" aria-label="Take off one ' + CI.EL[e].n + ' atom">−</button><button type="button" data-add="' + e + '" aria-label="Add one ' + CI.EL[e].n + ' atom">+</button></span>'; }).join('') + '</div>' +
    (t ? '<div class="row"><button type="button" class="g" id="clr">Clear bench</button></div>' : '') + '</div></div>' +
    '<div class="row"><span>How many blocks?</span><button type="button" class="g" id="nm" aria-label="Make fewer">−</button><b aria-live="polite" id="nv">' + B.n + '</b><button type="button" class="g" id="np" aria-label="Make more">＋</button>' +
    '<button type="button" id="bond"' + (t ? '' : ' disabled') + '>⚡ Bond ' + (t ? fmt(B.a) + ' ×' + B.n : '') + '</button></div>' +
    (t && !S.free ? '<p class="k">Uses ' + Object.keys(need).map(function (e) { return need[e] + ' ' + e; }).join(' + ') + (ok ? '.' : '. You don\'t have enough atoms for that many. Make fewer, or collect more.') + '</p>' : '') +
    '<div class="fb' + (B.ok === 1 ? ' ok' : B.ok === -1 ? ' no' : '') + '" role="status" aria-live="polite">' + (B.fb || 'Tip: no small number after a symbol means 1 atom.') + '</div>' +
    '<p class="safe" style="margin-bottom:0">In the game you snap atoms together. Real chemists use reactions in labs with safety gear. Never mix chemicals at home.</p>';
  drawMol($('#mol'), B.a);
  body.querySelectorAll('[data-add]').forEach(function (b) { b.onclick = function () { var e = b.dataset.add; if (total(B.a) >= 24) { B.fb = 'The bench holds up to 24 atoms.'; B.ok = -1; } else if (!S.free && ((B.a[e] || 0) + 1) > have(e)) { B.fb = 'You need more ' + CI.EL[e].n.toLowerCase() + ' atoms. Collect them from ' + e + ' crystals.'; B.ok = -1; } else { B.a[e] = (B.a[e] || 0) + 1; B.fb = ''; B.ok = 0; } renderBench(); focusAfter('[data-add="' + e + '"]'); }; });
  body.querySelectorAll('[data-rem]').forEach(function (b) { b.onclick = function () { var e = b.dataset.rem; B.a[e]--; if (B.a[e] <= 0) delete B.a[e]; B.fb = ''; B.ok = 0; renderBench(); focusAfter('[data-rem="' + e + '"]', '[data-add="' + e + '"]'); }; });
  body.querySelectorAll('[data-read]').forEach(function (b) { b.onclick = function () { var r = CI.RID[b.dataset.read]; $('#rd-' + r.id).textContent = ' ' + readIt(r); }; });
  var clr = $('#clr'); if (clr) clr.onclick = function () { B.a = {}; B.fb = ''; B.ok = 0; renderBench(); };
  $('#nm').onclick = function () { B.n = Math.max(1, B.n - 1); renderBench(); focusAfter('#nm'); };
  $('#np').onclick = function () { B.n = Math.min(20, B.n + 1); renderBench(); focusAfter('#np'); };
  $('#bond').onclick = bond;
}
function focusAfter(a, b) { var el = $('#benchBody ' + a) || (b && $('#benchBody ' + b)); if (el) el.focus(); }
function readIt(r) {
  return r.f + ' means ' + Object.keys(r.a).map(function (e) { return r.a[e] + ' ' + e + ' (' + CI.EL[e].n.toLowerCase() + ')'; }).join(' + ') + '. Each capital letter starts a new element. The small number after a symbol tells how many of that atom.';
}
function bond() {
  var a = B.a, k = akey(a), r = BYKEY[k], n = B.n, els = Object.keys(a);
  if (!els.length) return;
  if (r) {
    if (!S.free) { for (var e in a) if (a[e] * n > (S.atoms[e] || 0)) { B.fb = 'Not enough atoms to make ' + n + '. You need ' + a[e] * n + ' ' + e + ' and have ' + (S.atoms[e] || 0) + '. Try a smaller number.'; B.ok = -1; renderBench(); return; } }
    if (!S.free) for (e in a) S.atoms[e] -= a[e] * n;
    S.inv[r.id] = (S.inv[r.id] || 0) + n;
    var isNew = !P.disc[r.id]; P.disc[r.id] = 1; P.made[r.id] = (P.made[r.id] || 0) + n; if (!P.first[r.id]) P.first[r.id] = new Date().toISOString().slice(0, 10); store();
    if (S.m && S.m.targets.indexOf(r.id) >= 0 && !S.tfirst[r.id]) { S.tfirst[r.id] = 1; GS.answer('7.PS1.1', !S.fails[k2set(a)]); }
    if (S.m && r.id === S.m.bonus && !S.bonus) { S.bonus = true; }
    S.sel = r.id;
    var kind = r.k === 'cmp' ? 'a compound (' + els.length + ' kinds of atoms joined)' : r.k === 'mol' ? 'a molecule, but not a compound: only one kind of atom, so it is still an element' : 'an element block: all one kind of atom';
    B.fb = (isNew ? '🎉 New discovery! ' : '✅ ') + 'You made ' + n + ' ' + r.bn + ' block' + (n > 1 ? 's' : '') + ' (' + r.f + '). It is ' + kind + '. ' + r.fact + (S.m && r.id === S.m.bonus ? ' ⭐ Bonus found!' : '');
    B.ok = 1; B.a = {}; B.n = 1;
    refreshAll(); saveSoon(); renderBench();
    if (!S.free) setTool('build');
    return;
  }
  /* not a recipe: explain */
  S.fails[k2set(a)] = 1; B.ok = -1;
  var g = els.reduce(function (x, e) { return gcd(x, a[e]); }, 0), red = {};
  if (g > 1) { els.forEach(function (e) { red[e] = a[e] / g; }); var rr = BYKEY[akey(red)]; if (rr) { B.fb = 'That is ' + g + ' molecules\' worth of atoms! Put the atoms for ONE ' + rr.f + ' on the bench (' + atomWords(rr.a) + '), then choose ' + g + ' blocks.'; renderBench(); return; } }
  if (CI.KNOWN[k]) { B.fb = CI.KNOWN[k]; renderBench(); return; }
  if (els.length === 1 && REACT(els[0])) { B.fb = REACT(els[0]); renderBench(); return; }
  /* closest real recipe with the same elements */
  var same = CI.R.filter(function (x) { return akey(x.a).replace(/\d+/g, '') === k.replace(/\d+/g, ''); });
  if (same.length) {
    var x = same[0];
    B.fb = 'No real compound in this game has exactly ' + atomWords(a) + '. With these elements you can make ' + x.f + ' (' + x.bn + '): ' + atomWords(x.a) + ' in each molecule.';
  } else {
    var tgt = S.m ? S.m.targets.map(function (id) { return CI.RID[id].f; }).join(' or ') : '';
    B.fb = 'These atoms don\'t make a building block in this game. Check the formula' + (tgt ? ' (' + tgt + ')' : '') + ' and count each kind of atom. The 📓 Compound Journal has clues.';
  }
  renderBench();
}
function REACT(e) { return CI.REACTIVE[e] || null; }
function k2set(a) { return Object.keys(a).sort().join('+'); }
/* atom picture: atoms packed in a hex spiral, the rarest non-hydrogen atom in the middle */
function drawMol(c, a, mini) {
  if (!c) return; var g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); if (mini) g.setTransform(0.5, 0, 0, 0.5, 20, -20);
  var list = [], els = Object.keys(a).sort(function (x, y) { var hx = x === 'H' ? 1 : 0, hy = y === 'H' ? 1 : 0; return hx - hy || a[x] - a[y]; });
  els.forEach(function (e) { for (var i = 0; i < a[e]; i++) list.push(e); });
  if (!list.length) { g.fillStyle = '#8894a8'; g.font = '600 26px Lexend, sans-serif'; g.textAlign = 'center'; g.fillText('Add atoms', 200, 168); return; }
  var r = list.length > 12 ? 24 : list.length > 6 ? 32 : 40, pos = [[0, 0]], ring = 1;
  while (pos.length < list.length) { for (var s = 0; s < 6 && pos.length < 400; s++) for (var j = 0; j < ring; j++) { var a1 = s * Math.PI / 3, a2 = (s + 2) * Math.PI / 3; pos.push([ring * Math.cos(a1) + j * Math.cos(a2), ring * Math.sin(a1) + j * Math.sin(a2)]); } ring++; }
  var d = r * 1.62;
  for (var i = list.length - 1; i >= 0; i--) {
    var e = list[i], x = 200 + pos[i][0] * d, y = 160 + pos[i][1] * d, col = CI.EL[e].c;
    var gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.strokeStyle = '#0005'; g.lineWidth = 2; g.stroke();
    g.fillStyle = CI.EL[e].ink === '#ffffff' ? '#fff' : CI.EL[e].ink; g.font = '600 ' + Math.round(r * 0.75) + 'px Fredoka, Lexend, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, x, y + 1);
  }
}

/* ---------- Compound Journal ---------- */
var JT = 'cmp';
function openBook() {
  var b = $('#bookBody');
  if (!b) { app.insertAdjacentHTML('beforeend', dialogs()); b = $('#bookBody'); }
  renderBook(); openD('dBook');
}
function renderBook() {
  var b = $('#bookBody'), n = Object.keys(P.disc).length, nrx = CI.RX.filter(function (x) { return P.rx[x.id]; }).length, nst = CI.ST.filter(function (x) { return P.st[x.id]; }).length;
  var tabs = [['cmp', '🧪 Compounds (' + CI.R.filter(function (r) { return r.k === 'cmp' && P.disc[r.id]; }).length + ')'], ['mol', '🫧 Molecules & elements'], ['rx', '⚡ Reactions (' + nrx + ' of ' + CI.RX.length + ')'], ['st', '🧊 States (' + nst + ' of ' + CI.ST.length + ')'], ['el', '🔓 Elements']];
  var body = '';
  if (JT === 'cmp' || JT === 'mol') {
    body = '<div class="book">' + CI.R.filter(function (r) { return JT === 'cmp' ? r.k === 'cmp' : r.k !== 'cmp'; }).map(function (r) {
      if (!P.disc[r.id]) return '<div class="bk lock"><span class="dot" style="width:40px;height:40px;background:#8894a8;color:#fff" aria-hidden="true">?</span><div><b>??? Not found yet</b><small>Clue: ' + esc(r.clue) + '</small><small>' + Object.keys(r.a).length + ' kind' + (Object.keys(r.a).length > 1 ? 's' : '') + ' of atom' + (Object.keys(r.a).length > 1 ? 's' : '') + '.</small></div></div>';
      return '<div class="bk"><span id="bi-' + r.id + '"></span><div><b>' + r.f + '</b> · ' + esc(r.bn) + '<small>' + esc(r.n) + ' · ' + (r.k === 'cmp' ? 'compound' : r.k === 'mol' ? 'molecule of one element' : 'element') + '</small><canvas class="jmol" width="240" height="120" data-mol="' + r.id + '" aria-hidden="true"></canvas>' +
        '<small><b>Atoms:</b> ' + atomWords(r.a) + '</small><small><b>Where it is found:</b> ' + esc(r.where) + '</small><small><b>Uses:</b> ' + esc(r.use) + '</small><small>' + esc(r.fact) + '</small>' +
        '<small class="k">' + (P.made[r.id] ? 'You have made ' + P.made[r.id] + ' block' + (P.made[r.id] > 1 ? 's' : '') : 'Found') + (P.first[r.id] ? ' · first made ' + P.first[r.id] : '') + '</small></div></div>';
    }).join('') + '</div>';
  } else if (JT === 'rx') {
    body = '<p class="k">Reactions happen when the right blocks touch on the island. Every one keeps the same atoms on both sides.</p><div class="book">' + CI.RX.map(function (x) {
      if (!P.rx[x.id]) return '<div class="bk lock"><span class="dot" style="width:40px;height:40px;background:#8894a8;color:#fff" aria-hidden="true">?</span><div><b>' + x.e + ' ' + esc(x.n) + '</b><small>How to see it: ' + esc(x.how) + '</small></div></div>';
      return '<div class="bk"><span style="font-size:32px" aria-hidden="true">' + x.e + '</span><div><b>' + esc(x.n) + '</b><small style="font-size:15px;color:inherit">' + x.eq + '</small><small><b>What you saw:</b> ' + esc(x.sign) + '</small><small><b>Atom count:</b> ' + esc(x.atoms) + '</small></div></div>';
    }).join('') + '</div>';
  } else if (JT === 'st') {
    body = '<p class="k">Heating and cooling water changes its state, not what it is made of. It stays H₂O the whole time.</p><div class="book">' + CI.ST.map(function (x) {
      if (!P.st[x.id]) return '<div class="bk lock"><span class="dot" style="width:40px;height:40px;background:#8894a8;color:#fff" aria-hidden="true">?</span><div><b>' + x.e + ' ' + esc(x.n) + '</b><small>How to see it: ' + esc(x.how) + '</small></div></div>';
      return '<div class="bk"><span style="font-size:32px" aria-hidden="true">' + x.e + '</span><div><b>' + esc(x.n) + '</b><small>' + esc(x.why) + '</small></div></div>';
    }).join('') + '</div>';
  } else {
    body = '<p class="k">Finish missions to open new rows of the periodic table.</p>' + ptable() + '<ul>' + CI.UNLOCK.map(function (u) { var on = u.els.every(function (e) { return unlockedEls().indexOf(e) >= 0; }); return '<li>' + (on ? '✓ ' : '🔒 ') + (u.after ? 'After Mission ' + u.after : 'From the start') + ': ' + u.row + ' (' + u.els.map(function (e) { return CI.EL[e].n; }).join(', ') + ')</li>'; }).join('') + '</ul>';
  }
  b.innerHTML = '<p style="margin-top:0">You have discovered <b>' + n + ' of ' + CI.R.length + '</b> compounds and blocks, ' + nrx + ' reactions and ' + nst + ' changes of state.</p>' +
    '<div class="tools" role="tablist" aria-label="Journal pages">' + tabs.map(function (t) { return '<button type="button" role="tab" aria-selected="' + (JT === t[0]) + '" aria-pressed="' + (JT === t[0]) + '" data-jt="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '<button type="button" class="g" id="jPrint">🖨️ Print</button></div>' + body;
  b.querySelectorAll('[data-jt]').forEach(function (x) { x.onclick = function () { JT = x.dataset.jt; renderBook(); var f = $('#bookBody [data-jt="' + JT + '"]'); if (f) f.focus(); }; });
  $('#jPrint').onclick = function () { document.body.classList.add('printj'); window.print(); setTimeout(function () { document.body.classList.remove('printj'); }, 500); };
  CI.R.forEach(function (r) { var sp = $('#bi-' + r.id); if (sp) sp.appendChild(V.blockIcon(V.recId(r.id), 40)); });
  b.querySelectorAll('[data-mol]').forEach(function (c) { drawMol(c, CI.RID[c.dataset.mol].a, true); });
}

/* ---------- help ---------- */
function help(first) {
  $('#helpBody').innerHTML = (first && S.m ? '<div class="note"><b>' + S.m.e + ' ' + S.m.n + ':</b> ' + esc(S.m.goal) + '</div>' : '') + '<ol style="padding-left:20px;margin:0">' +
    (S.free ? '' : '<li><b>Collect atoms.</b> Pick 🖐 Collect, then tap the glowing atom crystals. Each tap gives 6 atoms.</li>') +
    '<li><b>Bond them.</b> Open ⚗️ Bench. Tap atoms to put ONE molecule\'s worth on the bench (water is 2 H and 1 O), pick how many blocks, and press ⚡ Bond.</li>' +
    '<li><b>Build.</b> Pick 🧱 Build and a block from your bar. Tap the top or side of any block to put your block next to it.' + (S.free ? '' : ' Build inside the gold outline.') + '</li>' +
    '<li><b>Fix mistakes.</b> 🖐 Pick up gives back a block you placed. 🔍 Look tells you about any block.</li>' +
    (S.ch ? '' : '<li><b>Explore.</b> Walk out of the meadow to find the forest, swamp, red rock mesas, desert, granite mountains and volcano. Each one has its own blocks and atom crystals. ⌂ brings you back to the building area.</li>') +
    (S.ch ? '' : '<li><b>Dig and move the island.</b> 🖐 Collect also picks up grass, sand, rock, snow, mud, clay, gypsum, salt crust, wood and more. They go in your bar so you can build with them, and each one tells you what it is made of.</li>') +
    '<li><b>Experiment.</b> Put Water next to a 🔥 Heater or ❄️ Cooler to change its state. Put Baking soda touching Vinegar, or Iron touching Water, to see a reaction. Your 📓 journal keeps track.</li></ol>' +
    '<p><b>First person (🚶):</b> walk with W A S D or the arrow keys, Space jumps, F turns flying on and off (Space rises, Shift sinks). On a computer, click the island to look with the mouse: left click uses your tool on the block in the middle (+), right click puts down your block, the mouse wheel or keys 1 to 9 pick a block, and Esc gives your mouse back. On a touchscreen, use the stick in the corner to walk, drag to look, and tap a block. Press 🗺️ (or V) for the overview from above, and ⛶ to play full screen.</p>' +
    '<p class="k">Overview (🗺️): drag to turn, pinch or scroll to zoom, two fingers or right-drag to slide, or use the arrow buttons. ⌂ goes back to the building area. Keyboard: click the island, then arrows move the gold box, Enter uses your tool, Delete picks up, Q and E turn, + and − zoom.</p>';
  openD('dHelp');
}

/* ---------- mission questions ---------- */
var Q = null;
function startQs() {
  var m = S.m; Q = { i: 0, first: 0, tried: false, list: m.qs.map(function (q) { return Object.assign({}, q, { opts: q.o ? shuffle(q.o) : null }); }) };
  renderQ(); openD('dQ');
}
function renderQ() {
  var q = Q.list[Q.i], body = $('#qBody');
  Q.tried = false;
  var head = '<p class="k" style="margin-top:0">Question ' + (Q.i + 1) + ' of ' + Q.list.length + ' · ' + q.std + '</p><h3 style="font-size:21px">' + esc(q.q) + '</h3>';
  if (!q.bal) {
    body.innerHTML = head + '<div class="opts">' + q.opts.map(function (o, i) { return '<button type="button" data-o="' + i + '">' + esc(o) + '</button>'; }).join('') + '</div><div class="fb" role="status" aria-live="polite" id="qfb"></div><div class="row" id="qnext"></div>';
    body.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { answerMc(b, q); }; });
    body.querySelector('[data-o]').focus();
  } else {
    var side = function (terms, blanks) {
      return terms.map(function (t, j) {
        var r = CI.RID[t[1]], f = r ? r.f : t[1];
        var co = t[0] == null ? '<select aria-label="Number in front of ' + f + '" data-b="' + blanks.push(j) + '">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (v) { return '<option>' + v + '</option>'; }).join('') + '</select>' : (t[0] > 1 ? t[0] : '');
        return co + ' ' + f;
      }).join(' <span>+</span> ');
    };
    var bl = [];
    body.innerHTML = head + '<div class="eq">' + side(q.L, bl) + ' <span aria-label="makes">→</span> ' + side(q.Rt, bl) + '</div>' +
      '<p class="k">The number in front tells how many molecules. Count the atoms on each side.</p><div id="tally"></div><div class="row"><button type="button" id="qchk">Check</button></div>' +
      '<div class="fb" role="status" aria-live="polite" id="qfb"></div><div class="row" id="qnext"></div>';
    body.querySelectorAll('select').forEach(function (s) { s.onchange = tally; });
    tally(); $('#qchk').onclick = function () { answerBal(q); };
    body.querySelector('select').focus();
  }
}
function termAtoms(t) { var r = CI.RID[t[1]]; return r ? r.a : t[2]; }
function coefs(q) {
  var sels = Array.prototype.slice.call(document.querySelectorAll('#qBody select')), k = 0;
  var f = function (terms) { return terms.map(function (t) { return t[0] == null ? +sels[k++].value : t[0]; }); };
  return { L: f(q.L), R: f(q.Rt) };
}
function sideCount(terms, cs) { var o = {}; terms.forEach(function (t, i) { var a = termAtoms(t); for (var e in a) o[e] = (o[e] || 0) + a[e] * cs[i]; }); return o; }
function tally() {
  var q = Q.list[Q.i], cs = coefs(q), l = sideCount(q.L, cs.L), r = sideCount(q.Rt, cs.R), els = CI.EL_ORDER.filter(function (e) { return l[e] || r[e]; });
  $('#tally').innerHTML = '<table class="t"><thead><tr><th scope="col">Atom</th><th scope="col">Left side</th><th scope="col">Right side</th><th scope="col">Match?</th></tr></thead><tbody>' + els.map(function (e) {
    var ok = (l[e] || 0) === (r[e] || 0); return '<tr><th scope="row">' + dot(e) + ' ' + CI.EL[e].n + '</th><td>' + (l[e] || 0) + '</td><td>' + (r[e] || 0) + '</td><td>' + (ok ? '✓ same' : '✗ not yet') + '</td></tr>';
  }).join('') + '</tbody></table>';
}
function answerMc(b, q) {
  var ok = b.textContent === q.o[0];
  qResult(ok, q, function () { b.classList.add(ok ? 'right' : 'wrong'); if (ok) document.querySelectorAll('#qBody [data-o]').forEach(function (x) { x.disabled = true; }); });
}
function answerBal(q) {
  var cs = coefs(q), got = [], k = 0;
  q.L.concat(q.Rt).forEach(function (t, i) { if (t[0] == null) got.push(i < q.L.length ? cs.L[i] : cs.R[i - q.L.length]); });
  var ok = got.every(function (v, i) { return v === q.ans[i]; });
  qResult(ok, q, function () { if (ok) { document.querySelectorAll('#qBody select').forEach(function (s) { s.disabled = true; }); $('#qchk').disabled = true; } });
}
function qResult(ok, q, ui) {
  if (!Q.tried) { Q.tried = true; GS.answer(q.std, ok); if (ok) Q.first++; }
  ui();
  var fb = $('#qfb'); fb.className = 'fb ' + (ok ? 'ok' : 'no');
  fb.textContent = ok ? '✅ Right! ' + q.why : 'Not quite. Try again. ' + (q.bal ? 'Make every row in the table say same.' : '');
  if (ok) {
    var last = Q.i === Q.list.length - 1;
    $('#qnext').innerHTML = '<button type="button" id="qn">' + (last ? 'See my stars' : 'Next question') + '</button>';
    $('#qn').onclick = function () { if (last) finish(); else { Q.i++; renderQ(); } };
    $('#qn').focus();
  }
}
function finish() {
  var m = S.m, st = 1 + (Q.first === Q.list.length ? 1 : 0) + (S.bonus ? 1 : 0), before = unlockedEls();
  S.newEls = null;
  S.done = true; S.stars = st; S.qfirst = Q.first; P.stars[m.id] = Math.max(P.stars[m.id] || 0, st); store(); saveRun();
  GS.run('Mission ' + (CI.M.indexOf(m) + 1) + ' ' + m.n + ': ' + st + ' stars');
  var after = unlockedEls().filter(function (e) { return before.indexOf(e) < 0; }); if (after.length) S.newEls = after;
  $('#dQ').close(); results(); refreshGoal();
}
function results() {
  var m = S.m, i = CI.M.indexOf(m), st = S.stars || P.stars[m.id] || 1, nx = CI.M[i + 1];
  $('#qBody').innerHTML = '<p class="stars" style="font-size:40px;margin:0" aria-label="' + st + ' of 3 stars">' + '★'.repeat(st) + '<span style="opacity:.25">' + '★'.repeat(3 - st) + '</span></p>' +
    '<h3>' + m.e + ' ' + m.n + ' complete!</h3><ul><li>✓ Build finished</li><li>' + (S.qfirst === m.qs.length ? '✓' : '○') + ' Questions right on the first try' + (S.qfirst != null ? ' (' + S.qfirst + ' of ' + m.qs.length + ')' : '') + '</li><li>' + (S.bonus ? '✓ Bonus found: ' + CI.RID[m.bonus].f : '○ Bonus: ' + esc(m.bonusHint)) + '</li></ul>' +
    (S.newEls ? '<div class="note"><b>🔓 New elements unlocked:</b> ' + S.newEls.map(function (e) { return dot(e) + ' ' + CI.EL[e].n; }).join(', ') + '. Use them in Free Build.</div>' + ptable(true) : '') +
    '<div class="row">' + (nx ? '<button type="button" id="rNext">Next: ' + nx.e + ' ' + nx.n + '</button>' : '<button type="button" id="rFree">🏗️ Try Free Build</button>') + '<button type="button" class="g" id="rStay">Keep building here</button><button type="button" class="g" id="rMenu">Missions</button></div>';
  $('#dQH').textContent = 'Mission complete';
  openD('dQ');
  if (nx) $('#rNext').onclick = function () { $('#dQ').close(); intro(nx); }; else $('#rFree').onclick = function () { $('#dQ').close(); startFree(); };
  $('#rStay').onclick = function () { $('#dQ').close(); };
  $('#rMenu').onclick = function () { $('#dQ').close(); saveRun(); menu(); };
}

/* ---------- Class Build Challenge (student side) ----------
   Mr. Walker opens a challenge on the projector (Teacher Home → Compound Island Build Challenge). It uses the Live Class Quiz
   join codes (lqJoin, lqState, lqAnswer): no extra server file. A turned-in build is a results row ("Compound Island Class
   Challenge") with the build packed into the written answers; the vote is one lqAnswer with the build's number. */
var CH = null, chPoll = 0, chClock = 0;
function api(body) {
  return new Promise(function (res) {
    var go = function (n) { var u = window.RESULTS_URL; if (!u) { if (n > 20) return res({ ok: false, error: 'offline' }); return setTimeout(function () { go(n + 1); }, 250); }
      fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }).then(res).catch(function () { res({ ok: false, error: 'net' }); }); };
    go(0);
  });
}
function stu() { try { var s = window.mwStudent && window.mwStudent.get(); return s && s.name ? s : null; } catch (e) { return null; } }
function stopCh() { clearInterval(chPoll); clearInterval(chClock); chPoll = chClock = 0; CH = null; if (VR) { VR.stop(); VR = null; } }
function chNow() { return Date.now() + (CH ? CH.off : 0); }
function chJoinScreen(msg) {
  stopLoop(); stopTick(); stopCh(); R = null; S.w = null; S.ch = null;
  var s = stu();
  app.innerHTML = '<div class="card" style="max-width:640px"><h2 style="font-size:28px">🏆 Class Build Challenge</h2><p>When Mr. Walker puts a Build Challenge on the board, type its code here. Everyone builds for the same theme, then the class votes on the builds.</p>' +
    (s ? '<p class="k">Joining as <b>' + esc(s.name) + '</b>' + (s.hour ? ', ' + esc(s.hour) + ' hour' : '') + '.</p>' : '<div class="note">Sign in first so Mr. Walker knows whose build is whose. <button type="button" id="chSign">Sign in</button></div>') +
    '<div class="row"><label for="chCode"><b>Code</b></label><input id="chCode" inputmode="numeric" maxlength="6" autocomplete="off" style="font:600 24px Lexend,sans-serif;width:8em;min-height:48px;border-radius:12px;border:2px solid var(--line);padding:4px 10px;background:var(--card);color:var(--ink)"><button type="button" id="chGo"' + (s ? '' : ' disabled') + '>Join</button><button type="button" class="g" id="chBack">← Back</button></div>' +
    '<p class="fb" role="status" aria-live="polite" id="chMsg">' + esc(msg || '') + '</p></div>';
  if ($('#chSign')) $('#chSign').onclick = function () { if (window.mwStudent) window.mwStudent.signIn(); };
  addEventListener('mwstudent', function once() { removeEventListener('mwstudent', once); if (!S.w && $('#chCode')) chJoinScreen(); });
  $('#chBack').onclick = menu;
  $('#chGo').onclick = function () { chJoin($('#chCode').value); };
  $('#chCode').onkeydown = function (e) { if (e.key === 'Enter' && !$('#chGo').disabled) chJoin($('#chCode').value); };
  if (s) $('#chCode').focus();
}
function chJoin(code) {
  code = String(code || '').replace(/\D/g, ''); var s = stu(), m = $('#chMsg');
  if (code.length < 4) { m.textContent = 'Type the 4-digit code from the board.'; return; }
  m.textContent = 'Joining…';
  api({ action: 'lqJoin', code: code, name: s.name, hour: s.hour, grade: s.grade }).then(function (r) {
    if (!r.ok) { m.textContent = r.error === 'nogame' ? 'No challenge has that code. Check the board and try again.' : r.error === 'full' ? 'That challenge is full.' : 'Could not join right now. Try again in a moment.'; return; }
    if (!r.state || r.state.kind !== 'cisle') { m.textContent = 'That code is for a different game. Check the board for the Build Challenge code.'; return; }
    P.chSent = P.chSent || {}; var ks = Object.keys(P.chw); while (ks.length > 3) { var old = ks.shift(); if (old !== code) { delete P.chw[old]; delete P.chSent[old]; } } store();
    CH = { code: code, slot: r.slot, st: r.state, off: (r.now || Date.now()) - Date.now(), stage: '', sent: P.chSent[code] || '', voted: -1 };
    chPoll = setInterval(chPollOnce, 3500); chClock = setInterval(chTick, 1000); chRoute();
  });
}
function chPollOnce() {
  if (!CH || CH.busy) return; CH.busy = true; var me = CH;
  api({ action: 'lqState', code: CH.code, slot: CH.slot }).then(function (r) {
    me.busy = false; if (CH !== me || !r.ok) { if (CH === me && r.error === 'nogame') { saveRun(); chJoinScreen('The challenge was closed.'); } return; }
    CH.st = r.state; if (r.now) CH.off = r.now - Date.now(); chRoute();
  });
}
function chStage() { var st = CH.st || {}, g = st.stage || (st.phase === 'end' ? 'end' : 'lobby'); return g === 'gallery' ? 'build' : g; }
function chLeft() { var st = CH.st; return st && st.opens ? Math.max(0, Math.ceil((st.opens + st.limit * 1000 - chNow()) / 1000)) : 0; }
function mmss(t) { return Math.floor(t / 60) + ':' + ('0' + (t % 60)).slice(-2); }
function chTick() { if (!CH) return; var el = $('#chTime'); if (el) { var t = chLeft(); el.textContent = t ? mmss(t) + ' left' : 'Time is up'; } }
function chRoute() {
  var stg = chStage(); if (stg === CH.stage && stg !== 'vote' && stg !== 'end') return;
  if (stg === CH.stage && (stg === 'vote' || stg === 'end') && CH.round === (CH.st.round || 0)) { return; }
  var prev = CH.stage; CH.stage = stg; CH.round = CH.st.round || 0;
  if (prev === 'build' && S.w) { saveRun(); stopLoop(); stopTick(); R = null; S.w = null; }
  if (VR) { VR.stop(); VR = null; }
  if (stg === 'lobby') { app.innerHTML = '<div class="card" style="max-width:700px"><h2>🏆 You\'re in! Code ' + esc(CH.code) + '</h2><p class="note"><b>Theme:</b> ' + esc(CH.st.theme || 'Wait for Mr. Walker') + '</p><p>Get ready. Building starts when Mr. Walker presses Start on the board.</p><div class="row"><button type="button" class="g" id="chLeave">Leave</button></div></div>'; $('#chLeave').onclick = menu; return; }
  if (stg === 'build') { var keep = CH; play(null, P.chw[CH.code] || null, keep); CH = keep; toast('🏆 Theme: ' + (CH.st.theme || '')); return; }
  if (stg === 'vote') { chVote(); return; }
  chEnd();
}
function chGoal(el, tag) {
  var st = CH.st || {}, n = V.encodeBuild(S.w).n, t = chLeft();
  tag.innerHTML = '<b>🏆 ' + esc(st.theme || 'Class Build Challenge') + '</b><br><span id="chTime">' + (t ? mmss(t) + ' left' : 'Time is up') + '</span>';
  el.innerHTML = '<h3>🏆 Class Build Challenge</h3><div class="note"><b>Theme:</b> ' + esc(st.theme || '') + '</div><p class="k">Build inside the gold outline, up to ' + V.CH + ' blocks tall. You have every element here. Make compounds at the Bonding Bench, then build. Your classmates will vote, and they won\'t see your name.</p>' +
    '<p><b>' + n + '</b> block' + (n === 1 ? '' : 's') + ' in your build.' + (CH.sent ? ' ✅ Turned in' + (CH.sent === V.encodeBuild(S.w).d ? '.' : ', but you changed it since. Turn it in again to send the new one.') : '') + '</p>' +
    '<div class="row"><button type="button" id="chTurn"' + (n ? '' : ' disabled') + '>📤 ' + (CH.sent ? 'Turn in again' : 'Turn in my build') + '</button><button type="button" class="g" id="homeB">⌂ Find the building area</button></div>';
  $('#chTurn').onclick = chTurnIn; $('#homeB').onclick = function () { homeCam(); };
}
function chTurnIn() {
  var s = stu(), e = V.encodeBuild(S.w), st = CH.st || {}; if (!s) { toast('Sign in first.'); return; }
  if (!e.n) { toast('Build something first.'); return; }
  var b = $('#chTurn'); if (b) { b.disabled = true; b.textContent = 'Sending…'; }
  var row = { name: s.name, hour: s.hour, grade: s.grade, test: 'Compound Island Class Challenge', standards: 'Science Lab', mc: e.n, fib: '', score: '', total: '',
    missed: ('Build turned in: ' + e.n + ' blocks · Theme: ' + (st.theme || '')).slice(0, 190), id: 'cisle-ch:' + CH.code, sid: 'lab-cisle-ch-' + CH.code + '-' + String(s.name + s.hour).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40), written: e.d, area: 'sci' };
  api(row).then(function (r) {
    if (r && r.ok === false && r.error) { toast('Could not send it. Try again.'); refreshGoal(); return; }
    CH.sent = e.d; P.chSent[CH.code] = e.d; store(); saveRun();
    api({ action: 'lqAnswer', code: CH.code, slot: CH.slot, n: st.n, c: e.n });
    toast('📤 Your build is turned in! You can keep building and turn it in again before time is up.'); refreshGoal();
  });
}
/* viewer for someone's build (vote and results) */
var VR = null;
function viewer(canvas) {
  var r; try { r = new V.Renderer(canvas); } catch (e) { return null; }
  var c = new V.Camera(); c.t = [V.CZ[0] + 5, V.GROUND + 3, V.CZ[1] + 5]; c.dist = 15; c.pitch = 0.62; c.yaw = 0.7;
  var o = { r: r, c: c, raf: 0, spin: !RM, show: function (d) { var w = V.challengeWorld(); V.decodeBuild(d, w); r.setWorld(w); r.dark = isDark(); r.draw(c, []); },
    stop: function () { cancelAnimationFrame(o.raf); } };
  var f = function () { o.raf = requestAnimationFrame(f); if (o.spin) { c.yaw += 0.006; r.draw(c, []); } }; o.raf = requestAnimationFrame(f);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { r.uploadAtlas(); r.draw(c, []); });
  return o;
}
function chVote() {
  var st = CH.st, bs = st.builds || [], i = CH.vi || 0;
  app.innerHTML = '<div class="card"><h2>🗳️ Vote for the best build</h2><p class="note"><b>Theme:</b> ' + esc(st.theme || '') + '</p><p class="k">Look at each build, then vote for the one that fits the theme best. You can\'t vote for your own. <span id="chTime"></span></p>' +
    '<div class="view" style="height:min(56vh,480px)"><canvas id="vcv" aria-label="3D picture of one classmate build"></canvas><div class="hud"><div class="tag"><b id="vLab"></b></div></div>' +
    '<div class="pad" style="grid-template-columns:repeat(2,44px)"><button type="button" id="vl" aria-label="Turn left">⟲</button><button type="button" id="vr" aria-label="Turn right">⟳</button></div></div>' +
    '<div class="row"><button type="button" class="g" id="vPrev">◀ Previous</button><button type="button" class="g" id="vNext">Next ▶</button><button type="button" id="vGo"></button></div><p class="fb" role="status" aria-live="polite" id="vMsg"></p>' +
    '<div class="row" id="vList"></div></div>';
  VR = viewer($('#vcv'));
  function show() {
    i = CH.vi = (i + bs.length) % bs.length; var b = bs[i]; if (!b) { $('#vMsg').textContent = 'No builds to vote on yet.'; return; }
    $('#vLab').textContent = 'Build ' + b.l + ' (' + (i + 1) + ' of ' + bs.length + ')'; if (VR) VR.show(b.d);
    var mine = CH.sent && b.d === CH.sent, g = $('#vGo');
    g.disabled = mine || CH.voted >= 0; g.textContent = CH.voted >= 0 ? '✅ You voted for Build ' + bs[CH.voted].l : mine ? 'This is your build' : '🗳️ Vote for Build ' + b.l;
    $('#vList').innerHTML = bs.map(function (x, k) { return '<button type="button" class="g" data-vb="' + k + '" aria-pressed="' + (k === i) + '">Build ' + x.l + '</button>'; }).join('');
    $('#vList').querySelectorAll('[data-vb]').forEach(function (x) { x.onclick = function () { i = +x.dataset.vb; show(); }; });
  }
  $('#vPrev').onclick = function () { i--; show(); }; $('#vNext').onclick = function () { i++; show(); };
  $('#vl').onclick = function () { if (VR) { VR.spin = false; VR.c.yaw -= 0.4; VR.r.draw(VR.c, []); } };
  $('#vr').onclick = function () { if (VR) { VR.spin = false; VR.c.yaw += 0.4; VR.r.draw(VR.c, []); } };
  $('#vGo').onclick = function () {
    var g = $('#vGo'); g.disabled = true;
    api({ action: 'lqAnswer', code: CH.code, slot: CH.slot, n: st.n, c: i }).then(function (r) {
      if (r.ok) { CH.voted = i; $('#vMsg').textContent = 'Thanks! Your vote for Build ' + bs[i].l + ' is in. Watch the board for the winner.'; }
      else { $('#vMsg').textContent = r.error === 'late' ? 'Voting is closed.' : 'Could not send your vote. Try again.'; g.disabled = false; }
      show();
    });
  };
  show(); chTick();
}
function chEnd() {
  var st = CH.st || {}, res = (st.res || []).slice(), bs = st.builds || [], top = res[0];
  var max = Math.max.apply(null, res.map(function (x) { return x.v; }).concat([1]));
  app.innerHTML = '<div class="card"><h2>🏆 Challenge results</h2><p class="note"><b>Theme:</b> ' + esc(st.theme || '') + '</p>' +
    (top ? '<p style="font-size:20px">The class picked <b>Build ' + esc(top.l) + '</b>' + (CH.sent && bs.some(function (b) { return b.l === top.l && b.d === CH.sent; }) ? ', and that\'s yours! 🎉' : '!') + '</p><div class="view" style="height:min(50vh,420px)"><canvas id="vcv" aria-label="3D picture of the winning build"></canvas></div>' : '<p>Thanks for building!</p>') +
    '<div style="margin-top:10px">' + res.map(function (x) { return '<div class="row" style="margin-top:4px"><b style="width:5.5em">Build ' + esc(x.l) + '</b><div class="meter" style="flex:1;height:16px;border-radius:9px;background:var(--soft);overflow:hidden"><i style="display:block;height:100%;width:' + Math.round(100 * x.v / max) + '%;background:#f2b632"></i></div><span>' + x.v + ' vote' + (x.v === 1 ? '' : 's') + '</span></div>'; }).join('') + '</div>' +
    '<div class="row"><button type="button" id="chDone">Back to Compound Island</button></div></div>';
  if (top) { VR = viewer($('#vcv')); var wb = bs.find(function (b) { return b.l === top.l; }); if (VR && wb) VR.show(wb.d); }
  $('#chDone').onclick = menu;
}

addEventListener('pagehide', function () { if (S.w) saveRun(); });
/* ---------- 👫 build with friends (up to 4 on one island) ----------
   The host's Free Build island is the real one. A friend who joins gets a copy of it, then every block anyone
   puts down or picks up goes to the host, and the host sends it to everyone. Reactions (rust, ice, steam, plants)
   run only on the host's device, so every island stays the same. Names and chat are picked from lists: nothing typed. */
var NET = window.CINET || {}, CO_VER = 1, CO_MAX = 4, CO_CHUNK = 40000, CODE_CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
var CO_NAMES = ['Captain Carbon', 'Hydro Hawk', 'Neon Nova', 'Oxy Otter', 'Iron Fox', 'Copper Cub', 'Sulfur Sam', 'Silicon Sky', 'Gold Rush', 'Calcium Kat', 'Nitro Nate', 'Titan Tess'];
var CO_COLS = ['#e8701a', '#2f6fde', '#2e8b57', '#c2255c'];
var CO_SAY = ['👋 Hi!', '🙌 Nice build!', '📍 Over here!', '🏗️ Let\'s build a tower', '🌉 Let\'s build a bridge', '🆘 Can you help me?', '⏳ Wait for me', '✅ Done!', '👍 Good idea', '😂 Ha ha'];
var CO = { on: false, role: '', code: '', peer: null, conns: {}, host: null, me: '', name: '', col: '', pl: {}, out: [], ev: [], pend: [], applying: false, t1: 0, t2: 0, lastPos: '' };
function coRoom(c) { return 'cisland-room-' + c; }
function coClean(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); }
function coErr(t) {
  return t === 'unavailable-id' ? 'That room code is in use.' : t === 'peer-unavailable' ? 'No room has that code. Check the code, and make sure your friend still has Compound Island open.' :
    t === 'fb-rules' ? 'The game server said no (F-RULES). Ask Mr. Walker to check the database rules.' : t === 'no-db' ? 'Building with friends isn\'t set up yet.' :
    'Couldn\'t reach the game server (F-NET). Check the internet, or open the game in Chrome instead of an app\'s built-in browser.';
}
function hexRGB(h) { var n = parseInt(String(h).slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }
function coPick() { try { var n = localStorage.getItem('ciFriendName'); return CO_NAMES.indexOf(n) >= 0 ? n : CO_NAMES[Math.floor(Math.random() * CO_NAMES.length)]; } catch (e) { return CO_NAMES[0]; } }

function coScreen(msg) {
  coLeave(); stopLoop(); stopTick(); R = null; S.w = null;
  var nm = coPick();
  app.innerHTML = '<div class="card" style="max-width:820px"><h2 style="font-size:30px">👫 Build with friends</h2>' +
    '<p>Build on the same island with up to 3 friends. One of you starts a room and the others join with its code. Everyone sees each other and every block anyone builds.</p>' +
    '<div class="co2"><div class="card"><h3>Start a room</h3><p class="k">Friends build on your Free Build island, and it stays saved on your device.' + (P.free ? '' : ' You don\'t have one yet, so you get a fresh island.') + '</p><button type="button" id="coHost">🏝️ Start a room</button></div>' +
    '<div class="card"><h3>Join a room</h3><label class="k" for="coCode">Room code from your friend</label><input id="coCode" class="coin" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE"><button type="button" id="coJoin" style="margin-top:8px">➡️ Join</button></div></div>' +
    '<label class="k" for="coName" style="display:block;margin-top:12px">Your player name</label><select id="coName" class="coin">' + CO_NAMES.map(function (n) { return '<option' + (n === nm ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>' +
    '<p class="err" id="coMsg" role="status" aria-live="polite">' + esc(msg || '') + '</p>' +
    '<div class="safe">👀 You can only send the friendly messages on the list, and names come from the list too. Play in Chrome on the same Wi-Fi works best. The host has to keep the game open.</div>' +
    '<div class="row"><button type="button" class="g" id="coBack">← Back</button></div></div>';
  var say = function (t) { $('#coMsg').textContent = t; };
  var nameOf = function () { var n = $('#coName').value; try { localStorage.setItem('ciFriendName', n); } catch (e) {} return n; };
  $('#coBack').onclick = menu;
  $('#coCode').addEventListener('input', function () { this.value = coClean(this.value); });
  $('#coCode').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#coJoin').click(); });
  $('#coHost').onclick = function () { this.disabled = true; say('Starting a room…'); coHost(nameOf(), 0, function (t) { $('#coHost').disabled = false; say(t); }); };
  $('#coJoin').onclick = function () {
    var c = coClean($('#coCode').value); if (c.length !== 5) { say('Room codes have 5 letters and numbers.'); $('#coCode').focus(); return; }
    this.disabled = true; say('Joining room ' + c + '…'); coJoin(c, nameOf(), function (t) { $('#coJoin').disabled = false; say(t); });
  };
}
function coHost(name, tries, onErr) {
  if (!NET.Peer) { onErr(coErr('no-db')); return; }
  var code = ''; for (var i = 0; i < 5; i++) code += CODE_CH[Math.floor(Math.random() * CODE_CH.length)];
  var p = new NET.Peer(coRoom(code)), started = false;
  CO.peer = p; CO.role = 'host'; CO.code = code; CO.conns = {}; CO.pl = {}; CO.me = 'host'; CO.name = name; CO.col = CO_COLS[0];
  p.on('open', function () { if (started) return; started = true; CO.on = true; play(null, P.free || null); coStartTimers(); toast('👫 Room ' + code + ' is open. Friends join with this code.'); });
  p.on('error', function (e) {
    if (e.type === 'unavailable-id' && tries < 4 && !started) { p.destroy(); coHost(name, tries + 1, onErr); return; }
    if (!started) { CO.peer = null; CO.role = ''; try { p.destroy(); } catch (x) {} onErr(coErr(e.type)); } else toast(coErr(e.type));
  });
  p.on('connection', function (c) {
    c.on('data', function (d) { coHostGot(c, d); });
    c.on('close', function () { var q = CO.pl[c.pid]; delete CO.conns[c.peer]; if (q) { delete CO.pl[c.pid]; toast(q.name + ' left.'); coBroadcast({ k: 'say', from: q.name, col: q.col, txt: 'left the island' }); coPlayers(); dirty = true; } });
  });
}
function coHostGot(c, d) {
  if (!d || typeof d !== 'object' || !S.w) return;
  if (d.k === 'hi') {
    if (d.v !== CO_VER) { c.send({ k: 'bye', why: 'old' }); return; }
    if (Object.keys(CO.pl).length + 1 >= CO_MAX) { c.send({ k: 'bye', why: 'full' }); return; }
    var used = {}; used[CO.col] = 1; Object.keys(CO.pl).forEach(function (k) { used[CO.pl[k].col] = 1; });
    var col = CO_COLS.filter(function (x) { return !used[x]; })[0] || CO_COLS[1], pid = 'p' + Math.random().toString(36).slice(2, 8);
    var name = CO_NAMES.indexOf(d.name) >= 0 ? d.name : 'Friend';
    var w = S.w.save(), chunks = []; for (var i = 0; i < w.r.length; i += CO_CHUNK) chunks.push(w.r.slice(i, i + CO_CHUNK));
    c.pid = pid; c.chunks = chunks; c.dep = w.d; CO.conns[c.peer] = c; c.full = true; /* changes from now on go to this friend too, after the copy */
    CO.pl[pid] = { name: name, col: col, p: null, yaw: 0, t: 0 };
    c.send({ k: 'welcome', pid: pid, col: col, n: chunks.length, code: CO.code, host: CO.name });
    c.send({ k: 'wc', i: 0, r: chunks[0] });
    return;
  }
  var q = c.pid && CO.pl[c.pid]; if (!q) return;
  if (d.k === 'ack' && typeof d.i === 'number') {
    var nx = d.i + 1;
    if (nx < c.chunks.length) c.send({ k: 'wc', i: nx, r: c.chunks[nx] });
    else if (!c.ready) { c.ready = true; c.send({ k: 'wd', d: c.dep }); c.chunks = null; toast('👋 ' + q.name + ' joined the island.'); coBroadcast({ k: 'say', from: q.name, col: q.col, txt: 'joined the island' }, c); coPlayers(); }
  } else if (d.k === 'b' && Array.isArray(d.c)) {
    for (var j = 0; j + 1 < d.c.length && j < 400; j += 2) { var ix = d.c[j], v = d.c[j + 1]; if (coOkCell(ix, v)) coSetIdx(ix, v); }
    dirty = true; saveSoon();
  } else if (d.k === 'me' && Array.isArray(d.p) && d.p.length === 3 && d.p.every(isFinite)) {
    q.p = [Math.max(-2, Math.min(V.W + 2, +d.p[0])), Math.max(-2, Math.min(V.H + 8, +d.p[1])), Math.max(-2, Math.min(V.D + 2, +d.p[2]))]; q.yaw = isFinite(d.y) ? +d.y : 0; q.t = performance.now(); dirty = true;
  } else if (d.k === 'say' && typeof d.i === 'number' && CO_SAY[d.i]) {
    var m = { k: 'say', from: q.name, col: q.col, txt: CO_SAY[d.i] }; coSay(m); coBroadcast(m, c);
  }
}
function coOkCell(ix, v) { return typeof ix === 'number' && ix >= 0 && ix < V.W * V.H * V.D && (ix | 0) === ix && typeof v === 'number' && (v | 0) === v && v >= 0 && (v === 0 || !!V.BT[v]) && v !== 68 && Math.floor(ix / (V.W * V.D)) > 0; }
function coSetIdx(ix, v) { var x = ix % V.W, z = Math.floor(ix / V.W) % V.D, y = Math.floor(ix / (V.W * V.D)); S.w.set(x, y, z, v); }
function coBroadcast(m, except) { for (var k in CO.conns) { var c = CO.conns[k]; if (c !== except && c.full) c.send(m); } }

function coJoin(code, name, onErr) {
  if (!NET.Peer) { onErr(coErr('no-db')); return; }
  var p = new NET.Peer(), done = false, got = [], info = null;
  CO.peer = p; CO.role = 'client'; CO.code = code; CO.name = name; CO.pend = []; CO.pl = {};
  var fail = setTimeout(function () { if (!done) { done = true; onErr('The room didn\'t answer. Check the code, and make sure your friend still has the game open.'); coLeave(); } }, 25000);
  var stop = function (t) { if (!done) { done = true; clearTimeout(fail); onErr(t); coLeave(); } };
  p.on('error', function (e) { stop(coErr(e.type)); });
  p.on('open', function () {
    var c = CO.host = p.connect(coRoom(code));
    c.on('open', function () { c.send({ k: 'hi', v: CO_VER, name: name }); });
    c.on('data', function (d) {
      if (!d || typeof d !== 'object') return;
      if (d.k === 'bye') { var t = d.why === 'full' ? 'That room is full (4 players).' : d.why === 'old' ? 'Your game is a different version. Reload the page and try again.' : 'Your friend closed the room.'; if (!done) stop(t); else coLost(t); return; }
      if (!done) {
        if (d.k === 'welcome') { info = d; CO.me = d.pid; CO.col = d.col; return; }
        if (d.k === 'wc' && info && typeof d.r === 'string') { got[d.i] = d.r; c.send({ k: 'ack', i: d.i }); return; }
        if (d.k === 'wd' && info) {
          done = true; clearTimeout(fail);
          var r = ''; for (var i = 0; i < info.n; i++) { if (typeof got[i] !== 'string') { onErr('The island copy didn\'t arrive. Try joining again.'); coLeave(); return; } r += got[i]; }
          CO.on = true; CO.hostName = info.host || 'Host';
          var mine = P.free || {};
          play(null, { w: { r: r, d: d.d || {}, s: V.SIZE }, atoms: {}, inv: mine.inv || {}, nat: {} });
          if (!S.w) { coLeave(); return; }
          CO.applying = true; CO.pend.forEach(coGot); CO.pend = []; CO.applying = false;
          coStartTimers(); toast('👫 You joined ' + (info.host || 'your friend') + '\'s island. Room ' + code + '.');
          return;
        }
        if (d.k === 'b' || d.k === 'ev') CO.pend.push(d);
        return;
      }
      coGot(d);
    });
    c.on('close', function () { if (done && CO.role === 'client') coLost('Your friend left, so the room closed.'); else stop('The room didn\'t answer.'); });
  });
  p.on('disconnected', function () { if (CO.role === 'client') coLost('Lost the connection to your friend.'); });
}
function coGot(d) {
  if (d.k === 'b' && Array.isArray(d.c) && S.w) {
    CO.applying = true; for (var j = 0; j + 1 < d.c.length; j += 2) if (coOkCell(d.c[j], d.c[j + 1]) || d.c[j + 1] === 68) coSetIdx(d.c[j], d.c[j + 1]); CO.applying = false; dirty = true;
  } else if (d.k === 'pl' && Array.isArray(d.l)) {
    var now = performance.now(), nw = {};
    d.l.forEach(function (a) { if (!Array.isArray(a) || a[0] === CO.me) return; var o = CO.pl[a[0]] || {}; o.name = String(a[1]).slice(0, 30); o.col = /^#[0-9a-f]{6}$/i.test(a[2]) ? a[2] : '#888888'; o.p = a[3] != null ? [+a[3], +a[4], +a[5]] : null; o.yaw = +a[6] || 0; o.t = now; nw[a[0]] = o; });
    var before = Object.keys(CO.pl).sort().join(), after = Object.keys(nw).sort().join(); CO.pl = nw; if (before !== after) coPlayers(); dirty = true;
  } else if (d.k === 'ev' && Array.isArray(d.l)) {
    var said = false;
    d.l.forEach(function (e) {
      if (!Array.isArray(e)) return; var list = e[0] === 'rx' ? CI.RX : CI.ST, it = list.find(function (q) { return q.id === e[1]; }); if (!it) return;
      var book = e[0] === 'rx' ? P.rx : P.st, isNew = !book[e[1]]; book[e[1]] = 1;
      if (e[0] === 'rx') { if (it.id === 'fizz') { P.disc.naac = 1; P.disc.co2 = 1; } if (it.id === 'photo') { P.disc.c6h12o6 = 1; P.disc.o2 = 1; } }
      if (S.fx && e.length > 4 && (e[0] !== 'st' || !RM)) S.fx.push({ x: e[2], y: e[3], z: e[4], t: performance.now() });
      if (said) return; said = true;
      toast(e[0] === 'rx' ? it.e + ' ' + (isNew ? 'New reaction! ' : '') + it.n + ': ' + it.sign.split('. ')[0] + '.' : it.e + ' ' + it.n + '. Still H₂O!');
    });
    store(); dirty = true;
  } else if (d.k === 'say') coSay(d);
}
/* every change to the island is noted, so it can be sent (the host sends it to everyone, a friend sends it to the host) */
function coHookWorld(w) {
  var raw = World0set; w.set = function (x, y, z, v) { raw.call(this, x, y, z, v); if (CO.on && !CO.applying && this.inb(x, y, z)) CO.out.push(this.idx(x, y, z), v); };
}
var World0set = V.World.prototype.set;
function coStartTimers() {
  clearInterval(CO.t1); clearInterval(CO.t2);
  CO.t1 = setInterval(function () {
    if (!CO.on) return;
    if (CO.out.length) { var out = CO.out.splice(0, 800); if (CO.role === 'host') coBroadcast({ k: 'b', c: out }); else if (CO.host) CO.host.send({ k: 'b', c: out }); }
    if (CO.role === 'host' && CO.ev.length) coBroadcast({ k: 'ev', l: CO.ev.splice(0, 20) });
  }, 150);
  CO.t2 = setInterval(function () {
    if (!CO.on || !cam) return;
    var p = [Math.round(cam.p[0] * 20) / 20, Math.round(cam.p[1] * 20) / 20, Math.round(cam.p[2] * 20) / 20], y = Math.round(cam.yaw * 100) / 100;
    if (CO.role === 'client') { var s = p.join() + y, now = Date.now(); if ((s !== CO.lastPos || now - (CO.lastSent || 0) > 3000) && CO.host) { CO.lastPos = s; CO.lastSent = now; CO.host.sendLatest('me', { k: 'me', p: p, y: y }); } return; }
    var l = [['host', CO.name, CO.col, p[0], p[1], p[2], y]];
    Object.keys(CO.pl).forEach(function (k) { var q = CO.pl[k]; l.push(q.p ? [k, q.name, q.col, q.p[0], q.p[1], q.p[2], q.yaw] : [k, q.name, q.col, null, null, null, 0]); });
    for (var k in CO.conns) { var c = CO.conns[k]; if (c.full && c.ready) c.sendLatest('pl', { k: 'pl', l: l }); }
  }, 200);
}
function coLeave() {
  clearInterval(CO.t1); clearInterval(CO.t2);
  var p = CO.peer, wasHost = CO.role === 'host';
  if (wasHost) coBroadcast({ k: 'bye', why: 'end' });
  CO.on = false; CO.role = ''; CO.peer = null; CO.chat = []; CO.conns = {}; CO.host = null; CO.pl = {}; CO.out = []; CO.ev = []; CO.pend = [];
  var tg = document.getElementById('coTags'); if (tg) tg.innerHTML = '';
  if (p) {
    var fl = function () { try { p._flush(); } catch (e) {} };
    if (wasHost) { fl(); setTimeout(fl, 200); setTimeout(fl, 450); }
    setTimeout(function () { try { p.destroy(); } catch (e) {} }, wasHost ? 700 : 0);
  }
}
function coLost(t) { if (!CO.on && CO.role !== 'client') return; coLeave(); coScreen('😢 ' + t + ' Your own islands are still saved on your device.'); }
function coSend(i) { if (!CO.on || !CO_SAY[i]) return; var m = { k: 'say', from: CO.name, col: CO.col, txt: CO_SAY[i], me: 1 }; coSay(m); if (CO.role === 'host') coBroadcast({ k: 'say', from: CO.name, col: CO.col, txt: CO_SAY[i] }); else if (CO.host) CO.host.send({ k: 'say', i: i }); }
function coSay(m) {
  var line = '<li><b style="color:' + (/^#[0-9a-f]{6}$/i.test(m.col) ? m.col : 'inherit') + '">' + esc(m.me ? 'You' : m.from) + '</b> ' + esc(m.txt) + '</li>';
  CO.chat = (CO.chat || []).concat(line).slice(-6);
  var box = document.getElementById('coChat'); if (box) box.innerHTML = CO.chat.join('');
  if (!m.me) toast(m.from + ': ' + m.txt);
}
function coPlayers() {
  var el = document.getElementById('coPl'); if (!el) return;
  var list = [{ name: CO.name + ' (you)', col: CO.col }];
  if (CO.role === 'client') list.push({ name: CO.hostName + ' (started the room)', col: CO_COLS[0] });
  Object.keys(CO.pl).forEach(function (k) { if (k !== 'host') list.push(CO.pl[k]); });
  el.innerHTML = list.map(function (q) { return '<li><i style="background:' + esc(q.col) + '"></i>' + esc(q.name) + '</li>'; }).join('');
  var n = document.getElementById('coN'); if (n) n.textContent = list.length;
}
function coGoal(el, tag) {
  if (el.dataset.co === CO.code + CO.role && el.querySelector('#coPl')) { coPlayers(); return; }
  el.dataset.co = CO.code + CO.role;
  tag.innerHTML = '<b>👫 Room ' + esc(CO.code) + '</b> · <span id="coN">1</span> on the island';
  el.innerHTML = '<h3>👫 Building with friends</h3>' +
    (CO.role === 'host' ? '<p>Room code: <b class="cocode">' + esc(CO.code) + '</b></p><p class="k">Friends open Compound Island → 👫 Build with friends → Join, then type this code. Keep this game open while they play: it\'s your island, and it saves on your device.</p>'
      : '<p>You\'re on <b>' + esc(CO.hostName) + '</b>\'s island (room <b>' + esc(CO.code) + '</b>). Blocks you build stay on their island.</p>') +
    '<ul class="copl" id="coPl"></ul><h3 style="margin-top:8px">Say something</h3><div class="cosay">' + CO_SAY.map(function (t, i) { return '<button type="button" class="g" data-say="' + i + '">' + esc(t) + '</button>'; }).join('') + '</div>' +
    '<ul class="cochat" id="coChat" aria-live="polite">' + (CO.chat || []).join('') + '</ul><div class="row"><button type="button" class="g" id="coLeaveB">🚪 Leave the room</button></div>';
  el.querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { coSend(+b.dataset.say); }; });
  $('#coLeaveB').onclick = function () { saveRun(); menu(); };
  coPlayers();
}
/* where everyone is: block people in the 3D view, with their name above them */
function coFigs() {
  if (!CO.on) return null;
  var out = [], now = performance.now();
  Object.keys(CO.pl).forEach(function (k) {
    var q = CO.pl[k]; if (!q.p) return;
    if (!q.s) q.s = q.p.slice(); var moving = false;
    for (var i = 0; i < 3; i++) { var d = q.p[i] - q.s[i]; if (Math.abs(d) > 6) q.s[i] = q.p[i]; else { q.s[i] += d * 0.25; if (Math.abs(d) > 0.01) moving = true; } }
    if (moving) dirty = true;
    q.sy = q.sy == null ? q.yaw : q.sy + (Math.atan2(Math.sin(q.yaw - q.sy), Math.cos(q.yaw - q.sy))) * 0.3;
    out.push({ k: k, p: q.s, yaw: q.sy, col: hexRGB(q.col), name: q.name, cs: q.col, bob: moving ? Math.abs(Math.sin(now / 120)) * 0.05 : 0 });
  });
  return out;
}
function coTags(figs) {
  var tg = document.getElementById('coTags'); if (!tg) return;
  if (!figs || !figs.length) { tg.innerHTML = ''; return; }
  var m = cam.mvp(R.cv.width / R.cv.height), w = R.cv.clientWidth, h = R.cv.clientHeight, e = cam.eye(), html = '';
  figs.forEach(function (f) {
    var v = [f.p[0], f.p[1] + 1.95, f.p[2], 1], o = [0, 0, 0, 0]; for (var j = 0; j < 4; j++) o[j] = m[j] * v[0] + m[4 + j] * v[1] + m[8 + j] * v[2] + m[12 + j] * v[3];
    if (o[3] <= 0.05) return; var x = (o[0] / o[3] * 0.5 + 0.5) * w, y = (0.5 - o[1] / o[3] * 0.5) * h; if (x < -40 || y < -20 || x > w + 40 || y > h + 20) return;
    var dist = Math.hypot(f.p[0] - e[0], f.p[1] - e[1], f.p[2] - e[2]); if (dist > 45) return;
    html += '<span style="left:' + Math.round(x) + 'px;top:' + Math.round(y) + 'px;border-color:' + f.cs + '">' + esc(f.name) + '</span>';
  });
  tg.innerHTML = html;
}
window.CIcoop = { CO: CO, screen: coScreen, send: coSend };
addEventListener('pagehide', function () { if (CO.on) coLeave(); });

function project(x, y, z) { var m = cam.mvp(R.cv.width / R.cv.height), v = [x, y, z, 1], o = [0, 0, 0, 0]; for (var j = 0; j < 4; j++) o[j] = m[j] * v[0] + m[4 + j] * v[1] + m[8 + j] * v[2] + m[12 + j]; var rc = R.cv.getBoundingClientRect(); return [rc.left + (o[0] / o[3] * 0.5 + 0.5) * rc.width, rc.top + (0.5 - o[1] / o[3] * 0.5) * rc.height]; }
window.CIgame = { redraw: function () { dirty = true; }, setView: function (v) { setView(v, true); }, fpStep: function (d) { return fpStep(d); }, actCenter: function (t) { actCenter(t); }, spawn: function () { spawn(); }, S: S, P: P, B: B, tick: function () { tick(); }, chState: function () { return CH; }, chJoin: function (c) { chJoin(c); }, renderBook: function () { renderBook(); }, act: act, bond: bond, check: check, project: project, pickAt: pickAt, findCrystal: findCrystal, cam: function () { return cam; }, menu: menu, play: play, intro: intro };
menu();
})();

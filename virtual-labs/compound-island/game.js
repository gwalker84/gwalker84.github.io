/* Compound Island: menus, missions, Bonding Bench, Compound Book, questions, saving. */
(function () {
'use strict';
var CI = window.CI, V = window.CIV, $ = function (s, r) { return (r || document).querySelector(s); };
var app = $('#app'), KEY = 'compoundIsland1', ATOMS_PER_TAP = 6;
var GS = window.MWGame ? MWGame({ name: 'Compound Island', key: 'cisle', area: 'sci', site: 'Science Lab',
  where: function () { return S.m ? S.m.n : (S.free ? 'Free Build' : 'Menu'); },
  notes: function () { var d = Object.keys(P.disc); return d.length ? 'Compounds and molecules discovered (' + d.length + '): ' + d.map(function (id) { return CI.RID[id].f; }).join(', ') : ''; } })
  : { answer: function () {}, run: function () {}, box: function () {} };
GS.box($('#save'));
var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- saved progress ---------- */
var P = (function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
P.stars = P.stars || {}; P.disc = P.disc || {}; P.cur = P.cur || {};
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
function isDark() { var t = document.documentElement.getAttribute('data-wl-theme'); return t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); }

/* ---------- run state ---------- */
var S = { m: null, free: false, w: null, atoms: {}, inv: {}, sel: null, tool: 'take', fails: {}, tfirst: {}, bonus: false, done: false, hover: null, ghost: null, cur: null, kbd: false };
var R = null, cam = null, dirty = true;

function saveRun() {
  if (!S.w) return;
  var o = { w: S.w.save(), atoms: S.atoms, inv: S.inv, fails: S.fails, tfirst: S.tfirst, bonus: S.bonus, done: S.done, cam: [cam.t, cam.yaw, cam.pitch, cam.dist] };
  if (S.free) P.free = o; else P.cur[S.m.id] = o;
  store();
}

/* ---------- menu ---------- */
function menu() {
  stopLoop(); R = null; S.m = null; S.free = false; S.w = null;
  var next = CI.M.find(function (m) { return !P.stars[m.id]; });
  var nd = Object.keys(P.disc).length;
  app.innerHTML = '<div class="card hero"><div><h2>Build an island out of real chemistry</h2>' +
    '<p>Every block on Compound Island is made of atoms. Tap atom crystals to collect atoms. Take them to the <b>Bonding Bench</b> and join them into real compounds like water (H₂O), salt (NaCl) and limestone (CaCO₃). Then build with the blocks you made.</p>' +
    '<p class="k">Drag to turn the island. Pinch or scroll to zoom. Two fingers or right-drag to slide. Keyboard: arrows move the gold box, Enter uses your tool, Q and E turn, + and − zoom.</p>' +
    '<div class="row"><button type="button" id="bookB" class="g">📖 Compound Book (' + nd + ' of ' + CI.R.length + ')</button><button type="button" id="freeB" class="g">🏗️ Free Build</button></div></div>' +
    '<canvas class="heropic" id="heroCv" aria-label="A small block island with a lighthouse"></canvas></div>' +
    '<h2 style="margin-top:18px">Missions</h2><div class="chaps">' + CI.M.map(function (m, i) {
      var st = P.stars[m.id] || 0, has = !!P.cur[m.id];
      return '<button type="button" data-m="' + i + '"' + (next === m ? ' class="next"' : '') + '><span class="e" aria-hidden="true">' + m.e + '</span><b>' + (i + 1) + '. ' + m.n + '</b><small>' + esc(m.goal) + '</small>' +
        '<span class="stars" aria-label="' + st + ' of 3 stars">' + '★'.repeat(st) + '<span style="opacity:.3">' + '★'.repeat(3 - st) + '</span></span>' + (has && !st ? '<small>In progress</small>' : '') + '</button>';
    }).join('') + '</div>' +
    '<div class="safe">🧪 In the game you snap atoms together at the bench. Real chemists join elements with reactions in a lab, with safety gear. Never mix chemicals at home.</div>';
  app.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { intro(CI.M[+b.dataset.m]); }; });
  $('#bookB').onclick = function () { openBook(); };
  $('#freeB').onclick = function () { startFree(); };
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
function play(m, saved) {
  S.m = m; S.free = !m; S.sel = null; S.hover = null; S.ghost = null; S.kbd = false;
  S.w = V.makeIsland(m, m ? 11 + CI.M.indexOf(m) * 7 : 99);
  S.atoms = {}; S.inv = {}; S.fails = {}; S.tfirst = {}; S.bonus = false; S.done = false;
  if (saved) { try { S.w.load(saved.w); } catch (e) {} S.atoms = saved.atoms || {}; S.inv = saved.inv || {}; S.fails = saved.fails || {}; S.tfirst = saved.tfirst || {}; S.bonus = !!saved.bonus; S.done = !!saved.done; }
  S.tool = S.free ? 'build' : 'take';
  app.innerHTML = '<div class="play"><div><div class="view" id="view"><canvas id="cv" tabindex="0" role="application" aria-label="3D view of Compound Island. Drag to turn. Use the arrow keys to move the gold box and Enter to use your tool." aria-describedby="kbhelp"></canvas>' +
    '<div class="hud"><div class="tag" id="tag"></div><div class="topbtns"><button type="button" id="benchB" aria-label="Open the Bonding Bench">⚗️ Bench</button><button type="button" id="bookB2" aria-label="Open the Compound Book">📖</button><button type="button" id="helpB" aria-label="How to play">?</button><button type="button" id="menuB" aria-label="Back to missions">☰</button></div></div>' +
    '<div class="pad" role="group" aria-label="Camera"><button type="button" data-c="rl" aria-label="Turn left">⟲</button><button type="button" data-c="up" aria-label="Slide away">▲</button><button type="button" data-c="rr" aria-label="Turn right">⟳</button>' +
    '<button type="button" data-c="lf" aria-label="Slide left">◀</button><button type="button" data-c="dn" aria-label="Slide closer">▼</button><button type="button" data-c="rt" aria-label="Slide right">▶</button>' +
    '<button type="button" data-c="zi" aria-label="Zoom in">＋</button><button type="button" data-c="ho" aria-label="Back to the building area">⌂</button><button type="button" data-c="zo" aria-label="Zoom out">－</button></div>' +
    '<div class="toast" id="toast" role="status" aria-live="polite"></div></div>' +
    '<div class="tools" role="group" aria-label="Tool"><button type="button" data-t="take" aria-pressed="false">🖐 Collect / pick up</button><button type="button" data-t="build" aria-pressed="false">🧱 Build</button><button type="button" data-t="look" aria-pressed="false">🔍 Look</button></div>' +
    '<div class="hot" id="hot" role="group" aria-label="Your blocks"></div>' +
    '<p class="sr" id="kbhelp">Arrow keys move the gold box. Enter uses your tool there. Q and E turn the island. Plus and minus zoom.</p></div>' +
    '<div class="side"><div class="card goal" id="goal"></div><div class="card"><h3>Your atoms</h3><div class="atoms" id="atoms" style="margin-top:6px"></div>' +
    '<div class="row"><button type="button" id="benchB2">⚗️ Open the Bonding Bench</button>' + (m ? '<button type="button" class="g" id="findB">📍 Find an atom crystal</button>' : '') + '</div></div><div class="card" id="info" aria-live="polite"></div></div></div>' +
    dialogs();
  try { R = new V.Renderer($('#cv')); } catch (e) { $('#view').innerHTML = '<div class="nogl"><h3>3D is turned off on this device</h3><p>This game needs WebGL. Try Chrome, or ask Mr. Walker to check the device settings.</p></div>'; return; }
  R.dark = isDark();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (R) { R.uploadAtlas(); dirty = true; } refreshHot(); });
  cam = new V.Camera(); homeCam(); if (saved && saved.cam) { cam.t = saved.cam[0]; cam.yaw = saved.cam[1]; cam.pitch = saved.cam[2]; cam.dist = saved.cam[3]; cam.clamp(); }
  var z = zone(); S.cur = { x: z[0] + (z[2] >> 1), z: z[1] + (z[3] >> 1) };
  wireView(); wirePanel();
  setTool(S.tool); refreshAll(); startLoop();
  if (!saved) setTimeout(function () { help(true); }, 50);
}
function zone() { return S.m ? S.m.zone : [12, 12, 12, 12]; }
function homeCam() { var z = zone(); cam.t = [z[0] + z[2] / 2, V.GROUND + 1, z[1] + z[3] / 2]; cam.dist = S.m && S.m.feature === 'river' ? 24 : 22; cam.pitch = 0.8; cam.yaw = 0.7; cam.clamp(); dirty = true; }

function dialogs() {
  return '<dialog id="dBench" aria-labelledby="dBenchH"><div class="dh"><h2 id="dBenchH">⚗️ Bonding Bench</h2><button type="button" class="g" data-close>Close</button></div><div class="db" id="benchBody"></div></dialog>' +
    '<dialog id="dBook" aria-labelledby="dBookH"><div class="dh"><h2 id="dBookH">📖 Compound Book</h2><button type="button" class="g" data-close>Close</button></div><div class="db" id="bookBody"></div></dialog>' +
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
  app.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { camBtn(b.dataset.c); }; });
}
var findI = 0;
function findCrystal() {
  var ks = Object.keys(S.w.dep);
  if (!ks.length) { toast('All the atom crystals are used up. You can pick up blocks you built to get them back.'); return; }
  var i = +ks[findI++ % ks.length], x = i % V.W, z = Math.floor(i / V.W) % V.D, y = Math.floor(i / (V.W * V.D)), id = S.w.get(x, y, z);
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
  var st = Math.PI / 8;
  if (c === 'rl') cam.yaw -= st; else if (c === 'rr') cam.yaw += st; else if (c === 'zi') cam.dist /= 1.2; else if (c === 'zo') cam.dist *= 1.2;
  else if (c === 'up') cam.pan(0, -2); else if (c === 'dn') cam.pan(0, 2); else if (c === 'lf') cam.pan(-2, 0); else if (c === 'rt') cam.pan(2, 0); else if (c === 'ho') homeCam();
  cam.clamp(); dirty = true;
}
function setTool(t) {
  S.tool = t; app.querySelectorAll('[data-t]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.t === t)); });
  if (t === 'build' && !S.sel) { var first = Object.keys(S.inv).find(function (k) { return S.inv[k] > 0; }) || (S.free ? Object.keys(P.disc)[0] : null); if (first) S.sel = first; refreshHot(); }
  S.ghost = null; dirty = true;
}

/* ---------- input on the 3D view ---------- */
function wireView() {
  var cv = $('#cv'), pts = {}, start = null, moved = false, last = null, pinch = null;
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  cv.addEventListener('pointerdown', function (e) {
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    pts[e.pointerId] = [e.clientX, e.clientY]; S.kbd = false;
    var ids = Object.keys(pts);
    if (ids.length === 1) { start = { x: e.clientX, y: e.clientY, t: Date.now(), b: e.button, sh: e.shiftKey }; moved = false; last = [e.clientX, e.clientY]; }
    else if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), mx: (a[0] + b[0]) / 2, my: (a[1] + b[1]) / 2 }; moved = true; }
  });
  cv.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId]) { if (e.pointerType === 'mouse') hoverAt(e); return; }
    pts[e.pointerId] = [e.clientX, e.clientY];
    var ids = Object.keys(pts);
    if (ids.length >= 2 && pinch) {
      var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      if (d > 10) cam.dist *= pinch.d / d;
      cam.pan(-(mx - pinch.mx) * cam.dist / 500, -(my - pinch.my) * cam.dist / 500);
      pinch = { d: d, mx: mx, my: my }; cam.clamp(); dirty = true; return;
    }
    if (!start) return;
    var dx = e.clientX - last[0], dy = e.clientY - last[1];
    if (Math.abs(e.clientX - start.x) + Math.abs(e.clientY - start.y) > 8) moved = true;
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
      var rc = cv.getBoundingClientRect(); act(pickAt((e.clientX - rc.left) / rc.width, (e.clientY - rc.top) / rc.height));
    }
    if (!Object.keys(pts).length) start = null;
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', function (e) { delete pts[e.pointerId]; start = null; pinch = null; });
  cv.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !pts[e.pointerId]) { S.hover = null; S.ghost = null; dirty = true; } });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); cam.dist *= e.deltaY > 0 ? 1.1 : 1 / 1.1; cam.clamp(); dirty = true; }, { passive: false });
  cv.addEventListener('keydown', function (e) {
    var k = e.key, used = true;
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
    showInfo(h); toast(b.n + ' is part of the island. You can collect atom crystals and pick up blocks you built.'); return;
  }
  if (S.tool === 'build') {
    if (b.kind === 'dep' && !S.sel) { collect(h, b); return; }
    if (!S.sel) { toast('Make blocks at the Bonding Bench first, then pick one below.'); return; }
    if (!S.free && !(S.inv[S.sel] > 0)) { toast('You are out of ' + CI.RID[S.sel].bn + ' blocks. Make more at the Bonding Bench.'); return; }
    var x = h.px, y = h.py, z = h.pz, cur = S.w.get(x, y, z);
    if (!S.w.inb(x, y, z)) { toast('That is past the edge of the island map.'); return; }
    if (cur && !V.BT[cur].sea) { toast('Something is already there.'); return; }
    if (y >= V.H - 1) { toast('That is as high as you can build.'); return; }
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
  } else html = '<h3>' + b.n + '</h3><p class="k">Part of the island. Build on top of it.</p>';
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
  if (S.free) { el.innerHTML = '<span class="k">Free Build: you have all the atoms you want. Make any compound you discover, then build as much as you like.</span>'; return; }
  var ks = CI.EL_ORDER.filter(function (e) { return S.atoms[e] > 0; });
  el.innerHTML = ks.length ? ks.map(function (e) { return '<span class="atom">' + dot(e) + '<b>' + S.atoms[e] + '</b><span class="sr"> ' + CI.EL[e].n + ' atoms</span></span>'; }).join('') : '<span class="k">None yet. Use 🖐 Collect and tap the glowing atom crystals on the island.</span>';
}
function refreshHot() {
  var el = $('#hot'); if (!el) return;
  var ids = S.free ? CI.R.filter(function (r) { return P.disc[r.id]; }).map(function (r) { return r.id; }) : CI.R.filter(function (r) { return S.inv[r.id] > 0 || r.id === S.sel; }).map(function (r) { return r.id; });
  el.innerHTML = '';
  if (!ids.length) { el.innerHTML = '<span class="k" style="padding:8px">Your blocks show up here after you make them at the ⚗️ Bonding Bench.</span>'; return; }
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
    for (x = 17; x <= 20; x++) {
      var any = false; for (zz = z[1]; zz < z[1] + z[3]; zz++) for (y = V.SEA + 1; y <= V.GROUND + 1; y++) { var bb = V.BT[S.w.get(x, y, zz)]; if (bb && bb.kind === 'rec') any = true; }
      if (!any) { span = false; gaps++; }
    }
  }
  return { res: res, top: Math.max(0, top), hOk: hOk, span: span, gaps: gaps, all: res.every(function (r) { return r.ok; }) && hOk && span };
}
function refreshGoal() {
  var el = $('#goal'), tag = $('#tag'); if (!el) return;
  if (S.free) {
    tag.innerHTML = '<b>🏗️ Free Build</b>';
    el.innerHTML = '<h3>Free Build</h3><p>Build anything you want. Every compound you discover in the Compound Book becomes a block you can use as much as you like.</p><p class="k">' + Object.keys(P.disc).length + ' of ' + CI.R.length + ' discovered.</p>' +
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
function toast(t) { var el = $('#toast'); if (!el) return; el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('on'); }, 3200); }

/* ---------- drawing loop ---------- */
var raf = 0, lastVer = -1;
function startLoop() { stopLoop(); lastVer = -1; var f = function () { raf = requestAnimationFrame(f); frame(); }; raf = requestAnimationFrame(f); }
function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
var lastSize = '';
function frame() {
  if (!R || !S.w) return;
  var cv = R.cv, sz = cv.clientWidth + 'x' + cv.clientHeight; if (sz !== lastSize) { lastSize = sz; dirty = true; }
  var dk = isDark(); if (dk !== R.dark) { R.dark = dk; dirty = true; }
  if (S.w.ver !== lastVer) { R.setWorld(S.w); lastVer = S.w.ver; dirty = true; }
  if (!dirty) return; dirty = false;
  var ex = [], z = zone();
  if (!S.free) {
    var zy = S.m.feature === 'pond' ? V.GROUND : V.GROUND + 1, zl = V.rectLines(z[0], z[1], z[2], z[3], zy).concat(V.rectLines(z[0] + 0.06, z[1] + 0.06, z[2] - 0.12, z[3] - 0.12, zy));
    [[z[0], z[1]], [z[0] + z[2], z[1]], [z[0], z[1] + z[3]], [z[0] + z[2], z[1] + z[3]]].forEach(function (c) { zl.push(c[0], zy, c[1], c[0], zy + 1.6, c[1]); });
    ex.push({ v: zl, c: [0.95, 0.71, 0.2, 1], top: true });
    var bl = [], bc = {};
    Object.keys(S.w.dep).forEach(function (i) { i = +i; var x = i % V.W, zz = Math.floor(i / V.W) % V.D, y = Math.floor(i / (V.W * V.D)); bl.push(x + 0.5, y + 1.05, zz + 0.5, x + 0.5, y + 2.6, zz + 0.5); });
    if (bl.length) ex.push({ v: bl, c: [1, 1, 1, 0.95] });
  }
  if (S.hover && S.w.get(S.hover.x, S.hover.y, S.hover.z)) ex.push({ v: V.boxLines(S.hover.x, S.hover.y, S.hover.z), c: [1, 1, 1, 0.9] });
  if (S.ghost) ex.push({ v: V.boxLines(S.ghost[0], S.ghost[1], S.ghost[2], 0.04), c: [0.95, 0.71, 0.2, 1] });
  if (S.kbd || document.activeElement === cv) {
    var h = curHit(); if (h) { var g = S.tool === 'build' ? [h.px, h.py, h.pz] : [h.x, h.y, h.z]; ex.push({ v: V.boxLines(g[0], g[1], g[2], 0.06), c: [0.95, 0.71, 0.2, 1], top: true }); }
  }
  R.draw(cam, ex);
}

/* ---------- Bonding Bench ---------- */
var B = { a: {}, n: 1, fb: '', ok: 0 };
function openBench() { B.fb = ''; renderBench(); openD('dBench'); }
function have(e) { return S.free ? Infinity : (S.atoms[e] || 0); }
function renderBench() {
  var m = S.m, body = $('#benchBody');
  var els = S.free ? CI.EL_ORDER : CI.EL_ORDER.filter(function (e) { return S.atoms[e] > 0 || B.a[e]; });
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
    }).join('') + '</div>' : '<p class="k">You have no atoms yet. Close the bench and tap atom crystals with 🖐 Collect.</p>') +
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
    var isNew = !P.disc[r.id]; P.disc[r.id] = 1; store();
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
    B.fb = 'These atoms don\'t make a building block in this game. Check the formula' + (tgt ? ' (' + tgt + ')' : '') + ' and count each kind of atom. The 📖 Compound Book has clues.';
  }
  renderBench();
}
function REACT(e) { return CI.REACTIVE[e] || null; }
function k2set(a) { return Object.keys(a).sort().join('+'); }
/* atom picture: atoms packed in a hex spiral, the rarest non-hydrogen atom in the middle */
function drawMol(c, a) {
  if (!c) return; var g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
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

/* ---------- Compound Book ---------- */
function openBook() {
  var b = $('#bookBody');
  if (!b) { app.insertAdjacentHTML('beforeend', dialogs()); b = $('#bookBody'); }
  var n = Object.keys(P.disc).length;
  var group = function (k, t) {
    return '<h3 style="margin:12px 0 6px">' + t + '</h3><div class="book">' + CI.R.filter(function (r) { return r.k === k; }).map(function (r) {
      if (!P.disc[r.id]) return '<div class="bk lock"><span class="dot" style="width:40px;height:40px;background:#8894a8;color:#fff">?</span><div><b>???</b><small>' + esc(r.clue) + '</small></div></div>';
      var ic = '<span id="bi-' + r.id + '"></span>';
      return '<div class="bk">' + ic + '<div><b>' + r.f + '</b> · ' + esc(r.bn) + '<small>' + esc(r.n) + '. ' + atomWords(r.a) + '.</small><small>' + esc(r.fact) + '</small><small>Uses: ' + esc(r.use) + '</small></div></div>';
    }).join('') + '</div>';
  };
  b.innerHTML = '<p style="margin-top:0">You have discovered <b>' + n + ' of ' + CI.R.length + '</b>. Locked ones show a clue. Try their atoms at the Bonding Bench!</p>' +
    group('cmp', 'Compounds: two or more kinds of atoms joined') + group('mol', 'Molecules of one element') + group('el', 'Element blocks: one kind of atom');
  CI.R.forEach(function (r) { var s = $('#bi-' + r.id); if (s) s.appendChild(V.blockIcon(V.recId(r.id), 40)); });
  openD('dBook');
}

/* ---------- help ---------- */
function help(first) {
  $('#helpBody').innerHTML = (first && S.m ? '<div class="note"><b>' + S.m.e + ' ' + S.m.n + ':</b> ' + esc(S.m.goal) + '</div>' : '') + '<ol style="padding-left:20px;margin:0">' +
    (S.free ? '' : '<li><b>Collect atoms.</b> Pick 🖐 Collect, then tap the glowing atom crystals. Each tap gives 6 atoms.</li>') +
    '<li><b>Bond them.</b> Open ⚗️ Bench. Tap atoms to put ONE molecule\'s worth on the bench (water is 2 H and 1 O), pick how many blocks, and press ⚡ Bond.</li>' +
    '<li><b>Build.</b> Pick 🧱 Build and a block from your bar. Tap the top or side of any block to put your block next to it.' + (S.free ? '' : ' Build inside the gold outline.') + '</li>' +
    '<li><b>Fix mistakes.</b> 🖐 Pick up gives back a block you placed. 🔍 Look tells you about any block.</li></ol>' +
    '<p class="k">Move: drag to turn, pinch or scroll to zoom, two fingers or right-drag to slide, or use the arrow buttons. ⌂ goes back to the building area. Keyboard: click the island, then arrows move the gold box, Enter uses your tool, Delete picks up, Q and E turn, + and − zoom.</p>';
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
  var m = S.m, st = 1 + (Q.first === Q.list.length ? 1 : 0) + (S.bonus ? 1 : 0);
  S.done = true; S.stars = st; S.qfirst = Q.first; P.stars[m.id] = Math.max(P.stars[m.id] || 0, st); store(); saveRun();
  GS.run('Mission ' + (CI.M.indexOf(m) + 1) + ' ' + m.n + ': ' + st + ' stars');
  $('#dQ').close(); results(); refreshGoal();
}
function results() {
  var m = S.m, i = CI.M.indexOf(m), st = S.stars || P.stars[m.id] || 1, nx = CI.M[i + 1];
  $('#qBody').innerHTML = '<p class="stars" style="font-size:40px;margin:0" aria-label="' + st + ' of 3 stars">' + '★'.repeat(st) + '<span style="opacity:.25">' + '★'.repeat(3 - st) + '</span></p>' +
    '<h3>' + m.e + ' ' + m.n + ' complete!</h3><ul><li>✓ Build finished</li><li>' + (S.qfirst === m.qs.length ? '✓' : '○') + ' Questions right on the first try' + (S.qfirst != null ? ' (' + S.qfirst + ' of ' + m.qs.length + ')' : '') + '</li><li>' + (S.bonus ? '✓ Bonus found: ' + CI.RID[m.bonus].f : '○ Bonus: ' + esc(m.bonusHint)) + '</li></ul>' +
    '<div class="row">' + (nx ? '<button type="button" id="rNext">Next: ' + nx.e + ' ' + nx.n + '</button>' : '<button type="button" id="rFree">🏗️ Try Free Build</button>') + '<button type="button" class="g" id="rStay">Keep building here</button><button type="button" class="g" id="rMenu">Missions</button></div>';
  $('#dQH').textContent = 'Mission complete';
  openD('dQ');
  if (nx) $('#rNext').onclick = function () { $('#dQ').close(); intro(nx); }; else $('#rFree').onclick = function () { $('#dQ').close(); startFree(); };
  $('#rStay').onclick = function () { $('#dQ').close(); };
  $('#rMenu').onclick = function () { $('#dQ').close(); saveRun(); menu(); };
}

addEventListener('pagehide', function () { if (S.w) saveRun(); });
function project(x, y, z) { var m = cam.mvp(R.cv.width / R.cv.height), v = [x, y, z, 1], o = [0, 0, 0, 0]; for (var j = 0; j < 4; j++) o[j] = m[j] * v[0] + m[4 + j] * v[1] + m[8 + j] * v[2] + m[12 + j]; var rc = R.cv.getBoundingClientRect(); return [rc.left + (o[0] / o[3] * 0.5 + 0.5) * rc.width, rc.top + (0.5 - o[1] / o[3] * 0.5) * rc.height]; }
window.CIgame = { S: S, P: P, B: B, act: act, bond: bond, check: check, project: project, pickAt: pickAt, findCrystal: findCrystal, cam: function () { return cam; }, menu: menu, play: play, intro: intro };
menu();
})();

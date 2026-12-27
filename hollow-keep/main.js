/* Hollow Keep: game loop, camera, drawing order, controls and sounds. */
(function () {
'use strict';
var HK = window.HK, A = HK.art, W = HK.W, H = HK.H;
var G = HK.G = { S: null, mode: '', me: 'p1', sel: null, selB: null, cam: { x: W / 2, y: H / 2, z: 40 }, follow: true, keys: {}, joy: { x: 0, y: 0 },
  walkTo: null, fxIn: [], netFx: [], shots: [], texts: [], rings: [], zaps: [], shake: 0, hover: null, paused: false, dark: 0, fast: false, t: 0, hq: true };
var cv, ctx, dpr = 1, cw = 0, ch = 0, groundImg = null, groundFor = null, lightCv, lc;
var reduce = matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
HK.reduce = reduce;

/* ---------- sounds, made in the browser ---------- */
var sfx = HK.sfx = { on: true, ac: null, last: {} };
sfx.unlock = function () { if (sfx.ac || !window.AudioContext && !window.webkitAudioContext) return; try { sfx.ac = new (window.AudioContext || window.webkitAudioContext)(); sfx.master = sfx.ac.createGain(); sfx.master.gain.value = 0.7; sfx.master.connect(sfx.ac.destination); } catch (e) {} };
function tone(type, f0, f1, dur, vol, delay) {
  var ac = sfx.ac, t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(sfx.master); o.start(t); o.stop(t + dur + 0.02);
}
var noiseBuf = null;
function noise(dur, vol, filt, freq, delay) {
  var ac = sfx.ac, t = ac.currentTime + (delay || 0);
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; f.type = filt || 'lowpass'; f.frequency.value = freq || 1000;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(sfx.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
var SND = {
  arrow: function () { tone('triangle', 700, 320, 0.07, 0.035); },
  shell: function () { tone('sine', 140, 70, 0.14, 0.08); noise(0.08, 0.04, 'lowpass', 600); },
  bolt: function () { tone('square', 900, 1500, 0.06, 0.015); },
  hex: function () { tone('sawtooth', 300, 180, 0.12, 0.02); },
  hit: function () { noise(0.04, 0.05, 'bandpass', 1400); },
  pop: function () { tone('sine', 420, 110, 0.12, 0.06); },
  coin: function () { tone('sine', 988, 0, 0.07, 0.03); tone('sine', 1319, 0, 0.1, 0.03, 0.06); },
  boom: function () { noise(0.45, 0.16, 'lowpass', 420); tone('sine', 70, 30, 0.35, 0.12); },
  frost: function () { tone('sine', 1500, 2100, 0.18, 0.015); tone('sine', 1900, 1200, 0.2, 0.01, 0.04); },
  zap: function () { noise(0.12, 0.06, 'highpass', 2500); tone('sawtooth', 1200, 300, 0.1, 0.02); },
  slam: function () { tone('sine', 90, 40, 0.3, 0.14); noise(0.2, 0.08, 'lowpass', 700); },
  heal: function () { tone('sine', 660, 990, 0.25, 0.04); tone('sine', 880, 1320, 0.25, 0.025, 0.05); },
  build: function () { noise(0.09, 0.07, 'lowpass', 900); tone('sine', 220, 160, 0.08, 0.04); },
  crash: function () { noise(0.35, 0.12, 'lowpass', 900); tone('sine', 120, 50, 0.25, 0.06); },
  horn: function () { tone('sawtooth', 110, 104, 1.1, 0.05); tone('sawtooth', 165, 156, 1.1, 0.035); },
  chime: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone('sine', f, 0, 0.35, 0.04, i * 0.09); }); },
  boss: function () { tone('sawtooth', 73, 65, 1.4, 0.07); tone('sawtooth', 110, 98, 1.4, 0.04, 0.2); noise(0.8, 0.05, 'lowpass', 300); },
  join: function () { tone('sine', 660, 0, 0.1, 0.04); tone('sine', 880, 0, 0.14, 0.04, 0.1); },
  win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone('triangle', f, 0, 0.4, 0.05, i * 0.12); }); },
  lose: function () { [392, 330, 262, 196].forEach(function (f, i) { tone('triangle', f, 0, 0.5, 0.05, i * 0.2); }); },
  click: function () { tone('sine', 800, 600, 0.04, 0.02); },
  no: function () { tone('square', 200, 150, 0.12, 0.025); },
  hdie: function () { tone('triangle', 400, 120, 0.5, 0.05); }
};
sfx.play = function (k) {
  if (!sfx.on || !sfx.ac || !SND[k]) return;
  var now = performance.now(); if (sfx.last[k] && now - sfx.last[k] < (k === 'hit' || k === 'arrow' ? 60 : 40)) return; sfx.last[k] = now;
  if (sfx.ac.state === 'suspended') sfx.ac.resume();
  try { SND[k](); } catch (e) {}
};

/* ---------- screen ---------- */
HK.initMain = function () {
  cv = document.getElementById('cv'); ctx = cv.getContext('2d');
  lightCv = document.createElement('canvas'); lc = lightCv.getContext('2d');
  addEventListener('resize', resize); resize();
  bindInput();
  var last = performance.now();
  function frame(now) {
    var raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; G.t += dt; perfWatch(raw);
    try { update(dt); render(dt); if (HK.ui && HK.ui.tick) HK.ui.tick(dt); } catch (e) { console.error(e); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
};
var pw = { n: 0, sum: 0, done: false };
function perfWatch(raw) { /* if the screen keeps stuttering, switch to simple graphics once */
  if (pw.done || !G.S || !G.hq || G.paused || HK.gfxChosen || document.hidden || raw > 0.5) return;
  pw.n++; pw.sum += raw;
  if (pw.n >= 240) { var avg = pw.sum / pw.n; pw.n = 0; pw.sum = 0; if (avg > 0.05) { pw.done = true; HK.setHq(false); if (HK.ui && HK.ui.autoSimple) HK.ui.autoSimple(); } }
}
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1); cw = innerWidth; ch = innerHeight;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  lightCv.width = Math.ceil(cw / 3); lightCv.height = Math.ceil(ch / 3);
  HK.bars(); fitZoom(false);
}
HK.bars = function () {
  var top = (document.getElementById('top') || {}).offsetHeight || 0, bot = (document.getElementById('bottom') || {}).offsetHeight || 0, r = document.documentElement.style;
  r.setProperty('--topH', top + 'px'); r.setProperty('--botH', bot + 'px');
};
function view() { /* the part of the screen the map shows in, between the top bar and the build bar */
  var top = (document.getElementById('top') || {}).offsetHeight || 0, bot = (document.getElementById('bottom') || {}).offsetHeight || 0;
  return { x: 0, y: top, w: cw, h: Math.max(100, ch - top - bot), cx: cw / 2, cy: top + Math.max(100, ch - top - bot) / 2 };
}
HK.view = view;
function zFit() { var v = view(); return Math.min(v.w / W, v.h / H); }
function fitZoom(force) {
  var f = zFit(), want = Math.max(f, Math.min(42, f * 2.2, 30 + 0 * f));
  if (force || !G.zSet) { G.cam.z = f >= 30 ? f : Math.max(f, 34); }
  G.cam.z = Math.max(f * 0.98, Math.min(84, G.cam.z));
  void want;
  clampCam();
}
HK.fitZoom = fitZoom;
HK.zoomBy = function (k, sx, sy) {
  var v = view(); if (sx === undefined) { sx = v.cx; sy = v.cy; }
  var before = toWorld(sx, sy);
  G.cam.z = Math.max(zFit() * 0.98, Math.min(84, G.cam.z * k)); G.zSet = true;
  var after = toWorld(sx, sy); G.cam.x += before.x - after.x; G.cam.y += before.y - after.y; clampCam();
};
HK.showAll = function () { G.cam.z = zFit(); G.zSet = true; G.follow = false; clampCam(); };
function clampCam() {
  var v = view(), z = G.cam.z, hw = v.w / 2 / z, hh = v.h / 2 / z;
  G.cam.x = W <= hw * 2 ? W / 2 : Math.max(hw, Math.min(W - hw, G.cam.x));
  G.cam.y = H <= hh * 2 ? H / 2 : Math.max(hh, Math.min(H - hh, G.cam.y));
}
function toWorld(sx, sy) { var v = view(); return { x: G.cam.x + (sx - v.cx) / G.cam.z, y: G.cam.y + (sy - v.cy) / G.cam.z }; }
HK.toWorld = toWorld;
HK.toScreen = function (x, y) { var v = view(); return { x: v.cx + (x - G.cam.x) * G.cam.z, y: v.cy + (y - G.cam.y) * G.cam.z }; };

/* ---------- starting games ---------- */
HK.begin = function (S, mode, me) {
  G.S = S; G.mode = mode; G.me = me; G.sel = null; G.selB = null; G.walkTo = null; G.fxIn = []; G.netFx = []; G.shots = []; G.texts = []; G.rings = []; G.zaps = []; A.parts.length = 0;
  G.paused = false; G.fast = false; G.acc = 0; G.dark = S.ph === 'night' ? 1 : 0; G.sendT = 0; G.zSet = false;
  groundImg = null; groundFor = null; G.born = {}; G.bornReady = false; G.decals = []; G.amb = []; G.coins = [];
  var h = S.h[me]; if (h) { G.cam.x = h.x; G.cam.y = h.y - 1; }
  G.follow = true; fitZoom(true);
  if (S.flowDirty && !S.mirror) HK.flow(S);
};
HK.doAct = function (a) {
  var S = G.S; if (!S) return;
  if (G.mode === 'client') {
    if (a.a === 'build') { var why0 = HK.canBuild(S, a.t, a.x, a.y); if (why0) { HK.ui.toast(why0); sfx.play('no'); return; } }
    if (a.a === 'night' || a.a === 'endless') { HK.ui.toast('Only the host can start the night.'); return; }
    HK.net.send({ k: 'act', a: a }); sfx.play('click'); return;
  }
  var why = HK.act(S, G.me, a);
  if (why) { HK.ui.toast(why); sfx.play('no'); }
};

/* ---------- each frame ---------- */
function update(dt) {
  var S = G.S; if (!S) return;
  if (G.mode === 'client') HK.client.tick(S, dt);
  moveMe(dt);
  if (G.mode !== 'client' && !G.paused) {
    var steps = G.fast ? 2 : 1;
    G.acc += dt * steps;
    var n = 0; while (G.acc >= 1 / 30 && n++ < 8) { HK.step(S, 1 / 30); G.acc -= 1 / 30; }
    if (S.fx.length) { var list = S.fx.splice(0); Array.prototype.push.apply(G.fxIn, list); if (G.mode === 'host') Array.prototype.push.apply(G.netFx, list); }
    if (G.mode === 'host') { G.sendT -= dt; if (G.sendT <= 0) { G.sendT = 0.14; HK.net.sendSnapshots(S, G.netFx.splice(0).filter(netFxOk).slice(-160)); } }
  } else if (G.mode !== 'client' && G.paused) { /* paused solo game: nothing moves */ }
  if (G.mode === 'client') {
    G.sendT -= dt; var me = S.h[G.me];
    if (G.sendT <= 0 && me) { G.sendT = 0.12; HK.net.sendIn({ k: 'in', x: Math.round(me.x * 100) / 100, y: Math.round(me.y * 100) / 100, f: me.face || 1, w: Math.round((me.walk || 0) * 10) / 10, tp: me.tp }); }
  }
  /* turn game events into sights and sounds */
  var fl = G.fxIn.splice(0); for (var i = 0; i < fl.length; i++) see(fl[i]);
  var target = S.ph === 'night' ? 1 : S.ph === 'day' && S.timer < 8 ? 0.45 * (1 - S.timer / 8) : S.ph === 'lost' ? 0.8 : 0;
  G.dark += (target - G.dark) * Math.min(1, dt * 1.5);
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt);
  /* camera follows your hero */
  var h = S.h[G.me];
  if (h && G.follow) { var zf = zFit(); if (G.cam.z > zf * 1.02) { G.cam.x += (h.x - G.cam.x) * Math.min(1, dt * 4); G.cam.y += (h.y - 0.5 - G.cam.y) * Math.min(1, dt * 4); } clampCam(); }
}
function netFx(f) { return f.k !== 'hit' || Math.random() < 0.5; }
function netFxOk(f) { return netFx(f); }
function moveMe(dt) {
  var S = G.S, h = S.h[G.me]; if (!h || h.dead || S.ph === 'lost' || G.paused && G.mode === 'solo') return;
  var C = HK.HERO[h.cls], mx = 0, my = 0, k = G.keys;
  if (k.ArrowLeft || k.KeyA) mx -= 1; if (k.ArrowRight || k.KeyD) mx += 1; if (k.ArrowUp || k.KeyW) my -= 1; if (k.ArrowDown || k.KeyS) my += 1;
  mx += G.joy.x; my += G.joy.y;
  if (mx || my) G.walkTo = null;
  else if (G.walkTo) { var dx = G.walkTo.x - h.x, dy = G.walkTo.y - h.y, dd = Math.sqrt(dx * dx + dy * dy); if (dd < 0.12) G.walkTo = null; else { mx = dx / dd; my = dy / dd; } }
  var l = Math.sqrt(mx * mx + my * my); if (l > 1) { mx /= l; my /= l; l = 1; }
  if (l > 0.05) {
    var ox = h.x, oy = h.y, sp = C.spd * dt;
    HK.moveBody(S, h, mx * sp, my * sp, 0.28);
    if (G.walkTo && Math.abs(h.x - ox) + Math.abs(h.y - oy) < sp * 0.15) G.walkTo = null; /* bumped into something */
    h.walk = (h.walk || 0) + dt; if (Math.abs(mx) > 0.1) h.face = mx < 0 ? -1 : 1;
    if (G.keys._moved || G.joy.x || G.joy.y) G.follow = true;
  }
}
function mPos(id) { var S = G.S; for (var i = 0; i < S.m.length; i++) if (S.m[i].id === id) return S.m[i]; return null; }
var MCOL = { gloom: '#5b4a8a', skitter: '#8a3d2e', thorn: '#4c6b2d', wisp: '#bfe9f5', hexer: '#7a2f6b', brute: '#3f5c55', bramble: '#3e5a22', mist: '#d0e8f2', hollowk: '#2a2140', heart: '#a0204a', def: '#c9c2b0' };
function see(f) {
  var me = G.S.h[G.me];
  switch (f.k) {
    case 'p': G.shots.push({ pk: f.pk, x1: f.x1, y1: f.y1, x2: f.x2, y2: f.y2, tid: f.tid, t: 0, dur: f.dur }); sfx.play(f.pk === 'shell' ? 'shell' : f.pk); break;
    case 'hit': A.puff(f.x, f.y - 0.2, f.s === 'keep' || f.s === 'wall' ? '#d8cbb0' : '#fff2c0', 2, 0.9); sfx.play('hit'); break;
    case 'die': A.puff(f.x, f.y - 0.2, MCOL[f.t] || '#777', reduce ? 4 : 11, 1.2); if (G.hq && !reduce) { A.soul(f.x, f.y - 0.3, f.t === 'def' ? '#fff7d0' : '#d9c8ff'); A.bits(f.x, f.y - 0.2, MCOL[f.t] || '#777', 5); } sfx.play('pop'); break;
    case 'gold': G.texts.push({ x: f.x, y: f.y, s: '+' + f.n, col: '#ffd84a', t: 0, life: 1.1 }); if (G.hq && !reduce && G.coins.length < 8) { var sp = HK.toScreen(f.x, f.y); if (sp.x > 0 && sp.y > 0 && sp.x < cw && sp.y < ch) G.coins.push({ x: sp.x, y: sp.y, t: -Math.random() * 0.1, dur: 0.7 }); } sfx.play('coin'); break;
    case 'boom': G.rings.push({ x: f.x, y: f.y, r: f.r, col: '#ffb347', t: 0, dur: 0.35 }); A.puff(f.x, f.y, '#4a4440', reduce ? 4 : 12, 1.6); A.puff(f.x, f.y, '#ff9a3a', 5, 1.2); if (G.hq) { G.decals.push({ x: f.x, y: f.y + 0.1, r: f.r * 0.7, t: 0, life: 7 }); if (G.decals.length > 30) G.decals.shift(); A.flash(f.x, f.y, f.r * 1.2); if (!reduce) A.bits(f.x, f.y, '#6b5a48', 7); } if (!reduce) G.shake = 0.15; sfx.play('boom'); break;
    case 'frost': G.rings.push({ x: f.x, y: f.y, r: f.r, col: '#bff0ff', t: 0, dur: 0.5 }); if (G.hq && !reduce) A.flakes(f.x, f.y, f.r); sfx.play('frost'); break;
    case 'zap': G.zaps.push({ pts: f.pts, t: 0, dur: 0.18 }); if (G.hq) f.pts.forEach(function (q, qi) { if (qi) A.flash(q[0], q[1], 0.5); }); sfx.play('zap'); break;
    case 'slam': G.rings.push({ x: f.x, y: f.y, r: f.r, col: '#ffe08a', t: 0, dur: 0.35 }); if (!reduce) G.shake = 0.2; sfx.play('slam'); break;
    case 'heal': G.rings.push({ x: f.x, y: f.y, r: f.r, col: '#8dff9a', t: 0, dur: 0.5 }); if (f.r > 1) sfx.play('heal'); break;
    case 'build': A.puff(f.x, f.y + 0.2, '#cdbb98', 8, 0.8); if (G.hq && !reduce) A.sparkle(f.x, f.y - 0.2); sfx.play('build'); break;
    case 'bdie': A.puff(f.x, f.y, '#8a7a66', 14, 1.4); sfx.play('crash'); HK.ui.toast('A ' + HK.B[f.t].n.toLowerCase() + ' was destroyed!'); break;
    case 'hdie': A.puff(f.x, f.y, '#e0e6f0', 10, 1); if (me && Math.abs(me.x - f.x) < 0.5 && Math.abs(me.y - f.y) < 0.5) { HK.ui.banner('You were knocked out', 'You\'ll be back at the keep soon.'); sfx.play('hdie'); } break;
    case 'night': HK.ui.banner('Night ' + f.w, f.boss ? 'A boss is coming: ' + HK.M[f.boss].n + '!' : gateLine(f.w)); sfx.play(f.boss ? 'boss' : 'horn'); break;
    case 'dawn': HK.ui.banner('Morning', '+' + f.bonus + ' gold for making it through' + (f.mines ? ', +' + f.mines + ' from your mines' : '') + '.'); sfx.play('chime'); HK.ui.dawn(); break;
    case 'boss': HK.ui.toast(HK.M[f.t].n + ' is here!'); break;
    case 'summon': A.puff(f.x, f.y, '#9b6bd6', 10, 1.2); break;
    case 'won': case 'lost': HK.ui.over(); sfx.play(f.k === 'won' ? 'win' : 'lose'); break;
    case 'sun': HK.ui.toast('The sun is coming up. The last monsters are getting weaker.'); break;
  }
}
function gateLine(w) {
  var g = HK.GATES.filter(function (x) { return x.open === w; })[0];
  if (g && w > 1) return 'A new gate opened in the ' + g.n + '!';
  var n = HK.activeGates(w).length; return n === 1 ? 'Monsters are coming from the west gate.' : 'Monsters are coming from ' + n + ' gates.';
}

/* ---------- drawing ---------- */
function render(dt) {
  var S = G.S;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!S) { ctx.fillStyle = '#16202e'; ctx.fillRect(0, 0, cv.width, cv.height); return; }
  if (!groundImg || groundFor !== S.map) { groundImg = A.ground(S, 48); groundFor = S.map; }
  var P = A.pal(S), v = view(), z = G.cam.z, t = G.t;
  ctx.fillStyle = S.map.pal === 'frost' ? '#c9d6e4' : S.map.pal === 'mire' ? '#2e4a32' : '#3f6e34'; ctx.fillRect(0, 0, cv.width, cv.height);
  var sx = 0, sy = 0; if (G.shake > 0) { sx = (Math.random() - 0.5) * 6; sy = (Math.random() - 0.5) * 6; }
  ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (v.cx - G.cam.x * z + sx), dpr * (v.cy - G.cam.y * z + sy));
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(groundImg, 0, 0, W, H);
  A.water(ctx, S, reduce ? 0 : t, G.hq);
  drawDecals(dt);
  HK.GATES.forEach(function (gt) { A.gate(ctx, gt, gt.open <= S.wave, t, gt.open === S.wave + 1); });
  /* next night's gates get an arrow in the day */
  if (S.ph === 'day') HK.activeGates(S.wave + 1).forEach(function (gt) { var a = 0.4 + Math.sin(t * 4) * 0.3; ctx.globalAlpha = a; ctx.fillStyle = '#c99bff'; var gx = gt.x + 0.5, gy = gt.y + 0.5, dx = Math.sign(15.5 - gx) * (Math.abs(15.5 - gx) > 2 ? 1 : 0), dy = Math.sign(10.5 - gy) * (Math.abs(10.5 - gy) > 2 ? 1 : 0); ctx.beginPath(); ctx.moveTo(gx + dx * 1.4 + dy * 0, gy + dy * 1.4); ctx.lineTo(gx + dx * 0.9 - dy * 0.3, gy + dy * 0.9 - dx * 0.3); ctx.lineTo(gx + dx * 0.9 + dy * 0.3, gy + dy * 0.9 + dx * 0.3); ctx.fill(); ctx.globalAlpha = 1; });
  /* ground buildings first */
  var k, b; for (k in S.b) { b = S.b[k]; if (b.t === 'spikes') A.building(ctx, S, b, t); }
  /* selected building: show its range */
  var sb = G.selB && S.b[G.selB];
  if (sb && HK.B[sb.t].rng) rangeRing(sb.x + 0.5, sb.y + 0.5, HK.B[sb.t].rng[sb.lv - 1], '#ffffff');
  if (sb && sb.t === 'barracks') rangeRing(sb.x + 0.5, sb.y + 0.5, 3.6, '#ffd36b');
  if (sb) { ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 0.05; A.rr(ctx, sb.x + 0.04, sb.y + 0.04, 0.92, 0.92, 0.1); ctx.stroke(); }
  /* placing preview */
  if (G.sel && G.hover) preview(G.sel, G.hover.x, G.hover.y);
  if (G.walkTo) { ctx.globalAlpha = 0.6; ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.ellipse(G.walkTo.x, G.walkTo.y + 0.1, 0.2, 0.09, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
  /* everything that stands up, back to front */
  var list = [];
  for (k in S.b) { b = S.b[k]; if (b.t !== 'spikes') list.push({ y: b.y + 0.9, b: b }); }
  var vx0 = G.cam.x - v.w / 2 / z - 1, vx1 = G.cam.x + v.w / 2 / z + 1, vy0 = G.cam.y - v.h / 2 / z - 1, vy1 = G.cam.y + v.h / 2 / z + 2;
  (S.map.trees || []).forEach(function (tr) { if (tr.x > vx0 && tr.x < vx1 && tr.y > vy0 && tr.y < vy1) list.push({ y: tr.y + 0.2, tree: tr }); });
  list.push({ y: HK.KEEP.y + 2.9, keep: 1 });
  S.m.forEach(function (m) { list.push({ y: m.y + (HK.M[m.t].fly ? 2 : 0), m: m }); });
  for (k in S.h) list.push({ y: S.h[k].y, h: S.h[k] });
  S.d.forEach(function (d) { list.push({ y: d.y, d: d }); });
  list.sort(function (a, b2) { return a.y - b2.y; });
  list.forEach(function (o) {
    if (o.tree) A.tree(ctx, o.tree, P, S.map.pal, t, G.hq && !reduce);
    else if (o.b) drawBuilding(o.b, t);
    else if (o.keep) A.keep(ctx, S, t);
    else if (o.m) A.monster(ctx, o.m, t, G.dark, G.hq);
    else if (o.h) { var h = o.h; A.person(ctx, { x: h.x, y: h.y, col: h.col, kind: h.cls, face: h.face, walk: h.walk, swing: h.swing, dead: h.dead, flash: h.flash > 0, fixing: h.fixing, s: 1.25, hero: 1, hq: G.hq }, t); if (h.id === G.me && !h.dead) { var pu = 1 + Math.sin(t * 4) * 0.06; ctx.strokeStyle = 'rgba(255,240,180,0.8)'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.ellipse(h.x, h.y + 0.25, 0.34 * pu, 0.13 * pu, 0, 0, Math.PI * 2); ctx.stroke(); } }
    else if (o.d) { var d = o.d, Dk = HK.D[d.k]; A.person(ctx, { x: d.x, y: d.y, col: d.k === 'foot' ? '#7d8796' : d.k === 'bow' ? '#6b8a4a' : '#e8e0c8', kind: d.k, face: d.face, walk: d.walk, swing: d.swing, flash: d.flash > 0, s: 0.9, hq: G.hq }, t); if (d.hp < d.max) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(d.x - 0.2, d.y - 0.68, 0.4, 0.06); ctx.fillStyle = '#5fd068'; ctx.fillRect(d.x - 0.2, d.y - 0.68, 0.4 * d.hp / d.max, 0.06); } void Dk; }
  });
  /* shots */
  for (var i = G.shots.length - 1; i >= 0; i--) {
    var s = G.shots[i]; s.t += dt; var m2 = s.tid && s.pk !== 'shell' ? mPos(s.tid) : null; if (m2) { s.x2 = m2.x; s.y2 = m2.y - 0.25; }
    var p = Math.min(1, s.t / s.dur); if (s.t >= s.dur) { G.shots.splice(i, 1); continue; }
    var px = s.x1 + (s.x2 - s.x1) * p, py = s.y1 + (s.y2 - s.y1) * p;
    if (G.hq && s.pk !== 'shell') { var p0 = Math.max(0, p - 0.18); ctx.globalAlpha = 0.35; ctx.strokeStyle = s.pk === 'arrow' ? '#ffffff' : s.pk === 'bolt' ? '#fff3a0' : '#e86bff'; ctx.lineWidth = s.pk === 'arrow' ? 0.025 : 0.07; ctx.beginPath(); ctx.moveTo(s.x1 + (s.x2 - s.x1) * p0, s.y1 + (s.y2 - s.y1) * p0); ctx.lineTo(px, py); ctx.stroke(); ctx.globalAlpha = 1; }
    if (s.pk === 'shell' && G.hq && Math.random() < 0.35) A.puff(px, py - Math.sin(p * Math.PI) * 1.2, 'rgba(200,200,200,0.8)', 1, 0.15);
    if (s.pk === 'arrow') { var an = Math.atan2(s.y2 - s.y1, s.x2 - s.x1); ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(px - Math.cos(an) * 0.22, py - Math.sin(an) * 0.22); ctx.lineTo(px, py); ctx.stroke(); A.circ(ctx, px, py, 0.03, '#d8d8d8'); }
    else if (s.pk === 'shell') { var hgt = Math.sin(p * Math.PI) * 1.2; A.circ(ctx, px, py + 0.1, 0.07, 'rgba(0,0,0,0.25)'); A.circ(ctx, px, py - hgt, 0.1, '#2a2a2e'); A.circ(ctx, px - 0.03, py - hgt - 0.03, 0.03, '#888'); }
    else if (s.pk === 'bolt') { ctx.globalAlpha = 0.5; A.circ(ctx, px, py, 0.13, '#fff3a0'); ctx.globalAlpha = 1; A.circ(ctx, px, py, 0.06, '#ffffff'); }
    else if (s.pk === 'hex') { ctx.globalAlpha = 0.6; A.circ(ctx, px, py, 0.12, '#e86bff'); ctx.globalAlpha = 1; A.circ(ctx, px, py, 0.05, '#fff'); }
  }
  /* rings and lightning */
  for (i = G.rings.length - 1; i >= 0; i--) { var r = G.rings[i]; r.t += dt; if (r.t > r.dur) { G.rings.splice(i, 1); continue; } var q = r.t / r.dur; ctx.globalAlpha = 1 - q; ctx.strokeStyle = r.col; ctx.lineWidth = 0.08 * (1 - q) + 0.02; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (0.3 + 0.7 * q), 0, Math.PI * 2); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (i = G.zaps.length - 1; i >= 0; i--) {
    var zz = G.zaps[i]; zz.t += dt; if (zz.t > zz.dur) { G.zaps.splice(i, 1); continue; }
    ctx.globalAlpha = 1 - zz.t / zz.dur; ctx.strokeStyle = '#fff6a8'; ctx.lineWidth = 0.06; ctx.shadowColor = G.hq ? '#ffe86b' : 'transparent'; ctx.shadowBlur = G.hq ? 12 : 0; ctx.beginPath(); ctx.moveTo(zz.pts[0][0], zz.pts[0][1]);
    for (var j = 1; j < zz.pts.length; j++) { var a0 = zz.pts[j - 1], a1 = zz.pts[j]; for (var sgm = 1; sgm <= 4; sgm++) { var u = sgm / 4; ctx.lineTo(a0[0] + (a1[0] - a0[0]) * u + (sgm < 4 ? (Math.random() - 0.5) * 0.25 : 0), a0[1] + (a1[1] - a0[1]) * u - 0.2 * (sgm === 4 ? 1 : 0) + (sgm < 4 ? (Math.random() - 0.5) * 0.25 : 0)); } }
    ctx.stroke(); ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  }
  A.drawParts(ctx, dt);
  if (G.hq && !reduce) ambient(S, dt, t, vx0, vx1, vy0, vy1);
  /* night */
  if (G.dark > 0.02) night(S, v);
  /* names and floating numbers stay bright */
  ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (v.cx - G.cam.x * z + sx), dpr * (v.cy - G.cam.y * z + sy));
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (k in S.h) { var hh = S.h[k]; if (hh.dead) continue; var fs = Math.max(0.24, 11 / z); ctx.font = '600 ' + fs + 'px Lexend, sans-serif'; var nm = hh.name; ctx.fillStyle = 'rgba(0,0,0,0.55)'; var tw = ctx.measureText(nm).width; A.rr(ctx, hh.x - tw / 2 - 0.08, hh.y - 1.15 - fs * 0.6, tw + 0.16, fs * 1.2, fs * 0.4); ctx.fill(); ctx.fillStyle = hh.col; ctx.fillText(nm, hh.x, hh.y - 1.15); if (hh.hp < hh.max) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(hh.x - 0.3, hh.y - 0.92, 0.6, 0.07); ctx.fillStyle = '#5fd068'; ctx.fillRect(hh.x - 0.3, hh.y - 0.92, 0.6 * hh.hp / hh.max, 0.07); } }
  for (i = G.texts.length - 1; i >= 0; i--) { var tx = G.texts[i]; tx.t += dt; if (tx.t > tx.life) { G.texts.splice(i, 1); continue; } ctx.globalAlpha = 1 - tx.t / tx.life; var fs2 = Math.max(0.32, 13 / z); ctx.font = '700 ' + fs2 + 'px Fredoka, Lexend, sans-serif'; ctx.lineWidth = fs2 * 0.18; ctx.strokeStyle = 'rgba(40,25,0,0.8)'; ctx.strokeText(tx.s, tx.x, tx.y - tx.t * 0.7); ctx.fillStyle = tx.col; ctx.fillText(tx.s, tx.x, tx.y - tx.t * 0.7); }
  ctx.globalAlpha = 1;
  screenFx(S, dt);
  G.bornReady = true;
  void P;
}
/* ---------- extra looks ---------- */
G.born = {}; G.decals = []; G.amb = []; G.coins = [];
function drawBuilding(b, t) {
  var S = G.S, bt = G.born[b.id];
  if (bt === undefined) { bt = G.born[b.id] = G.bornReady ? t : -9; }
  var age = t - bt, sc = age < 0.4 && !reduce ? 0.55 + 0.45 * Math.sin(Math.min(1, age / 0.4) * Math.PI / 2) + Math.sin(Math.min(1, age / 0.4) * Math.PI) * 0.12 : 1;
  if (sc !== 1) { ctx.save(); ctx.translate(b.x + 0.5, b.y + 0.9); ctx.scale(sc, sc); ctx.translate(-b.x - 0.5, -b.y - 0.9); }
  A.building(ctx, S, b, t, G.hq);
  if (sc !== 1) ctx.restore();
  if (G.hq && b.hp < b.max * 0.5 && Math.random() < 0.06) A.smoke(b.x + 0.3 + Math.random() * 0.4, b.y + 0.1);
}
function drawDecals(dt) {
  for (var i = G.decals.length - 1; i >= 0; i--) {
    var d = G.decals[i]; d.t += dt; if (d.t > d.life) { G.decals.splice(i, 1); continue; }
    ctx.globalAlpha = 0.45 * Math.min(1, (d.life - d.t) / 2);
    var g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r); g.addColorStop(0, 'rgba(30,20,10,0.9)'); g.addColorStop(0.6, 'rgba(40,30,20,0.5)'); g.addColorStop(1, 'rgba(40,30,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r, d.r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
var cloudSpr = null;
function ambient(S, dt, t, x0, x1, y0, y1) {
  var pal = S.map.pal, night = G.dark > 0.5, want = pal === 'frost' ? 40 : night ? (pal === 'mire' ? 30 : 18) : (pal === 'green' ? 10 : 8);
  while (G.amb.length < want) G.amb.push({ x: x0 + Math.random() * (x1 - x0), y: y0 + Math.random() * (y1 - y0), ph: Math.random() * 6, t: 0, life: 6 + Math.random() * 6 });
  if (G.amb.length > want) G.amb.length = want;
  G.amb.forEach(function (a) {
    a.t += dt; if (a.t > a.life || a.x < x0 - 1 || a.x > x1 + 1 || a.y > y1 + 1) { a.x = x0 + Math.random() * (x1 - x0); a.y = y0 + Math.random() * (y1 - y0); a.t = 0; }
    var fade = Math.min(1, a.t, a.life - a.t);
    if (pal === 'frost') { a.y += dt * 0.6; a.x += Math.sin(t + a.ph) * dt * 0.3; ctx.globalAlpha = 0.8 * fade; A.circ(ctx, a.x, a.y, 0.035, '#ffffff'); }
    else if (night) { a.x += Math.sin(t * 0.7 + a.ph) * dt * 0.3; a.y += Math.cos(t * 0.9 + a.ph) * dt * 0.25; ctx.globalAlpha = fade * (0.5 + 0.5 * Math.sin(t * 3 + a.ph)); A.circ(ctx, a.x, a.y, 0.09, 'rgba(220,255,120,0.25)'); A.circ(ctx, a.x, a.y, 0.03, '#f4ffb0'); }
    else { a.y += dt * 0.35; a.x += dt * 0.5 + Math.sin(t * 2 + a.ph) * dt * 0.4; ctx.globalAlpha = 0.85 * fade; ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(t * 2 + a.ph); ctx.fillStyle = pal === 'mire' ? '#8a7a3a' : '#9ccf5a'; ctx.beginPath(); ctx.ellipse(0, 0, 0.06, 0.03, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  });
  ctx.globalAlpha = 1;
  /* cloud shadows drift over the land in the day */
  if (G.dark < 0.6) {
    if (!cloudSpr) { cloudSpr = document.createElement('canvas'); cloudSpr.width = cloudSpr.height = 128; var cc = cloudSpr.getContext('2d'); [[64, 64, 44], [40, 70, 30], [90, 60, 34], [64, 48, 30]].forEach(function (b) { var g = cc.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]); g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cc.fillStyle = g; cc.fillRect(0, 0, 128, 128); }); }
    ctx.globalAlpha = 0.16 * (1 - G.dark);
    for (var i = 0; i < 4; i++) { var cx = ((t * 0.35 + i * 11) % (W + 12)) - 6, cy = (i * 5.3 + 2) % H; ctx.drawImage(cloudSpr, cx - 3.5, cy - 2.5, 7, 5); }
    ctx.globalAlpha = 1;
  }
}
var glowCache = {};
function glowSpr(col) {
  if (glowCache[col]) return glowCache[col];
  var c = document.createElement('canvas'); c.width = c.height = 64; var g2 = c.getContext('2d'), gr = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 64, 64);
  return (glowCache[col] = c);
}
function glowAt(x, y, r, col, a) {
  var p = HK.toScreen(x, y), rr = r * G.cam.z * dpr; if (p.x * dpr < -rr || p.y * dpr < -rr || p.x * dpr > cv.width + rr || p.y * dpr > cv.height + rr) return;
  ctx.globalAlpha = a; ctx.drawImage(glowSpr(col), p.x * dpr - rr, p.y * dpr - rr, rr * 2, rr * 2);
}
function colorLights(S) {
  var d = G.dark, t = G.t;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter';
  for (var k in S.b) {
    var b = S.b[k], fl = 0.85 + Math.sin(t * 9 + b.id * 3) * 0.1;
    if (b.t === 'frost') glowAt(b.x + 0.5, b.y, 1.6, 'rgba(110,200,255,1)', 0.35 * d);
    else if (b.t === 'storm') glowAt(b.x + 0.5, b.y - 0.4, 1.4, 'rgba(255,230,110,1)', 0.35 * d * fl);
    else if (b.t === 'archer' || b.t === 'barracks' || b.t === 'bomb' || b.t === 'mine') glowAt(b.x + 0.85, b.y + 0.2, 1.1, 'rgba(255,150,60,1)', 0.32 * d * fl);
  }
  HK.GATES.forEach(function (g) { if (g.open <= S.wave) glowAt(g.x + 0.5, g.y + 0.4, 1.8, 'rgba(170,90,255,1)', 0.45 * d * (0.8 + Math.sin(t * 3) * 0.2)); });
  S.m.forEach(function (m) { var M = HK.M[m.t]; if (M.fly) glowAt(m.x, m.y - 0.3, 0.9, 'rgba(170,230,255,1)', 0.4 * d); else if (M.boss) glowAt(m.x, m.y - 0.3, 1.6, 'rgba(200,60,255,1)', 0.3 * d); });
  G.shots.forEach(function (s) { if (s.pk === 'bolt' || s.pk === 'hex') { var p = Math.min(1, s.t / s.dur); glowAt(s.x1 + (s.x2 - s.x1) * p, s.y1 + (s.y2 - s.y1) * p, 0.6, s.pk === 'bolt' ? 'rgba(255,240,150,1)' : 'rgba(230,100,255,1)', 0.6 * d); } });
  G.rings.forEach(function (r) { glowAt(r.x, r.y, r.r, r.col === '#ffb347' ? 'rgba(255,160,60,1)' : 'rgba(150,220,255,1)', 0.35 * d * (1 - r.t / r.dur)); });
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
var vig = null, vigFor = '';
function screenFx(S, dt) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  /* sunset colors before night, a cool blue at night */
  if (S.ph === 'day' && S.timer < 10 && G.dark < 0.9) { ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = Math.min(1, (10 - S.timer) / 6) * 0.55; ctx.fillStyle = '#ff8a3a'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalCompositeOperation = 'source-over'; }
  if (G.hq) {
    var key = cv.width + 'x' + cv.height;
    if (!vig || vigFor !== key) { vig = document.createElement('canvas'); vig.width = Math.ceil(cv.width / 4); vig.height = Math.ceil(cv.height / 4); var vc = vig.getContext('2d'), g = vc.createRadialGradient(vig.width / 2, vig.height / 2, Math.min(vig.width, vig.height) * 0.35, vig.width / 2, vig.height / 2, Math.max(vig.width, vig.height) * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,10,0.5)'); vc.fillStyle = g; vc.fillRect(0, 0, vig.width, vig.height); vigFor = key; }
    ctx.globalAlpha = 0.55 + G.dark * 0.45; ctx.drawImage(vig, 0, 0, cv.width, cv.height); ctx.globalAlpha = 1;
  }
  /* coins fly up to the gold counter */
  if (G.coins.length) {
    var ge = document.getElementById('gold'), gr = ge && ge.getBoundingClientRect(), tx = gr ? gr.left + gr.width / 2 : 40, ty = gr ? gr.top + gr.height / 2 : 20;
    for (var i = G.coins.length - 1; i >= 0; i--) {
      var c = G.coins[i]; c.t += dt; var p = Math.min(1, c.t / c.dur); if (p >= 1) { G.coins.splice(i, 1); if (ge) { ge.classList.remove('bump'); void ge.offsetWidth; ge.classList.add('bump'); } continue; }
      var e = p * p * (3 - 2 * p), cx = c.x + (tx - c.x) * e, cy = c.y + (ty - c.y) * e - Math.sin(p * Math.PI) * 60;
      ctx.globalAlpha = 1; var rr = (7 - 2 * p) * dpr; A.circ(ctx, cx * dpr, cy * dpr, rr, '#b8860b'); A.circ(ctx, cx * dpr - rr * 0.1, cy * dpr - rr * 0.1, rr * 0.8, '#ffd84a'); A.circ(ctx, cx * dpr - rr * 0.3, cy * dpr - rr * 0.3, rr * 0.25, '#fff6c0');
    }
  }
}
HK.setHq = function (on) { G.hq = !!on; G.amb.length = 0; };
function rangeRing(x, y, r, col) { ctx.globalAlpha = 0.16; A.circ(ctx, x, y, r, col); ctx.globalAlpha = 0.55; ctx.strokeStyle = col; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
function preview(t, x, y) {
  var S = G.S, why = HK.canBuild(S, t, x, y), B = HK.B[t];
  if (!HK.inb(x, y)) return;
  if (B.rng) rangeRing(x + 0.5, y + 0.5, B.rng[0], why ? '#ff6b6b' : '#ffffff');
  ctx.globalAlpha = 0.6; A.building(ctx, S, { id: 0, t: t, x: x, y: y, lv: 1, hp: 1, max: 1 }, G.t); ctx.globalAlpha = 1;
  ctx.strokeStyle = why ? '#ff6b6b' : '#8dff9a'; ctx.lineWidth = 0.06; A.rr(ctx, x + 0.04, y + 0.04, 0.92, 0.92, 0.1); ctx.stroke();
}
function night(S, v) {
  var lw = lightCv.width, lh = lightCv.height, sc = lw / cw, z = G.cam.z * sc;
  lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, lw, lh);
  lc.fillStyle = A.pal(S).dark + (0.62 * G.dark).toFixed(3) + ')'; lc.fillRect(0, 0, lw, lh);
  lc.globalCompositeOperation = 'destination-out';
  function light(x, y, r, a) {
    var px = (v.cx + (x - G.cam.x) * G.cam.z) * sc, py = (v.cy + (y - G.cam.y) * G.cam.z) * sc, rr = r * z;
    if (px < -rr || py < -rr || px > lw + rr || py > lh + rr) return;
    var g = lc.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, 'rgba(0,0,0,' + (a || 1) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
    lc.fillStyle = g; lc.fillRect(px - rr, py - rr, rr * 2, rr * 2);
  }
  light(15.5, 10.5, 4.6, 0.95);
  for (var k in S.b) { var b = S.b[k]; if (b.t === 'spikes' || b.t === 'wall') continue; light(b.x + 0.5, b.y + 0.2, b.t === 'frost' || b.t === 'storm' ? 1.9 : 1.5, 0.8); }
  for (k in S.h) if (!S.h[k].dead) light(S.h[k].x, S.h[k].y - 0.3, 2.4, 0.9);
  S.d.forEach(function (d) { light(d.x, d.y, 1.2, 0.6); });
  S.m.forEach(function (m) { if (HK.M[m.t].fly) light(m.x, m.y - 0.3, 1.1, 0.7); });
  G.rings.forEach(function (r) { light(r.x, r.y, r.r, 0.5); });
  G.shots.forEach(function (s) { if (s.pk === 'bolt' || s.pk === 'hex') { var p = Math.min(1, s.t / s.dur); light(s.x1 + (s.x2 - s.x1) * p, s.y1 + (s.y2 - s.y1) * p, 0.7, 0.8); } });
  HK.GATES.forEach(function (gt) { if (gt.open <= S.wave) light(gt.x + 0.5, gt.y + 0.4, 1.4, 0.8); });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(lightCv, 0, 0, cv.width, cv.height);
  if (G.hq) colorLights(S);
  /* warm glow at the keep */
  var kp = HK.toScreen(15.5, 10.2);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12 * G.dark;
  var gg = ctx.createRadialGradient(kp.x * dpr, kp.y * dpr, 0, kp.x * dpr, kp.y * dpr, 3 * G.cam.z * dpr); gg.addColorStop(0, '#ffb35a'); gg.addColorStop(1, 'rgba(255,140,40,0)');
  var gr = 3 * G.cam.z * dpr; ctx.fillStyle = gg; ctx.fillRect(kp.x * dpr - gr, kp.y * dpr - gr, gr * 2, gr * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}

/* ---------- controls ---------- */
function bindInput() {
  addEventListener('keydown', function (e) {
    sfx.unlock();
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (!G.S || document.body.classList.contains('menu-open')) { if (e.code === 'Escape' && HK.ui) HK.ui.escape(); return; }
    G.keys[e.code] = true;
    if (/Arrow|Key[WASD]/.test(e.code)) { G.keys._moved = true; if (/Arrow/.test(e.code)) e.preventDefault(); }
    var n = /^Digit([1-8])$/.exec(e.code); if (n) { HK.ui.pick(HK.BORDER[+n[1] - 1]); e.preventDefault(); }
    if (e.code === 'Escape') { if (G.sel || G.selB) { G.sel = null; G.selB = null; HK.ui.refresh(); } else HK.ui.escape(); }
    if (e.code === 'Space') { e.preventDefault(); HK.doAct({ a: 'ability' }); }
    if (e.code === 'KeyN') HK.doAct({ a: 'night' });
    if (e.code === 'KeyU' && G.selB) HK.doAct({ a: 'upgrade', id: G.selB });
    if (e.code === 'KeyR' && G.selB) HK.doAct({ a: 'repair', id: G.selB });
    if (e.code === 'Equal' || e.code === 'NumpadAdd') HK.zoomBy(1.15);
    if (e.code === 'Minus' || e.code === 'NumpadSubtract') HK.zoomBy(1 / 1.15);
  });
  addEventListener('keyup', function (e) { G.keys[e.code] = false; });
  addEventListener('blur', function () { G.keys = {}; G.joy.x = G.joy.y = 0; });
  var pts = {}, start = null, moved = false, pinch = null, painted = {};
  cv.addEventListener('pointerdown', function (e) {
    sfx.unlock(); cv.setPointerCapture(e.pointerId);
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pts);
    if (ids.length === 1) { start = { x: e.clientX, y: e.clientY, cx: G.cam.x, cy: G.cam.y, btn: e.button, type: e.pointerType }; moved = false; painted = {}; }
    if (ids.length === 2) { var a = pts[ids[0]], b = pts[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: G.cam.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; moved = true; }
  });
  cv.addEventListener('pointermove', function (e) {
    if (!G.S) return;
    var w = toWorld(e.clientX, e.clientY);
    if (e.pointerType === 'mouse') G.hover = { x: Math.floor(w.x), y: Math.floor(w.y) };
    if (!pts[e.pointerId]) return;
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pts);
    if (ids.length >= 2 && pinch) {
      var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
      HK.zoomBy((pinch.z * d / pinch.d) / G.cam.z, (a.x + b.x) / 2, (a.y + b.y) / 2);
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; G.cam.x -= (mx - pinch.mx) / G.cam.z; G.cam.y -= (my - pinch.my) / G.cam.z; pinch.mx = mx; pinch.my = my; clampCam(); G.follow = false;
      return;
    }
    if (!start) return;
    if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) moved = true;
    if (!moved) return;
    if (G.sel && (G.sel === 'wall' || G.sel === 'spikes') && start.btn === 0) { /* drag to lay a line of walls */
      var tx = Math.floor(w.x), ty = Math.floor(w.y), key = tx + ',' + ty;
      if (!painted[key]) { painted[key] = 1; if (!HK.canBuild(G.S, G.sel, tx, ty)) HK.doAct({ a: 'build', t: G.sel, x: tx, y: ty }); }
      if (e.pointerType === 'mouse') G.hover = { x: tx, y: ty };
      return;
    }
    G.cam.x = start.cx - (e.clientX - start.x) / G.cam.z; G.cam.y = start.cy - (e.clientY - start.y) / G.cam.z; clampCam(); G.follow = false;
  });
  function end(e) {
    var was = pts[e.pointerId]; delete pts[e.pointerId];
    if (Object.keys(pts).length < 2) pinch = null;
    if (!was || !start || !G.S) return;
    if (!moved && Object.keys(pts).length === 0 && e.type === 'pointerup') {
      if (start.btn === 2) { G.sel = null; HK.ui.refresh(); }
      else if (start.btn === 0 || e.pointerType !== 'mouse') tap(toWorld(e.clientX, e.clientY));
    }
    if (Object.keys(pts).length === 0) start = null;
  }
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', function () { G.hover = null; });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  cv.addEventListener('wheel', function (e) { e.preventDefault(); HK.zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX, e.clientY); G.follow = false; }, { passive: false });
  /* joystick */
  var joy = document.getElementById('joy'), knob = document.getElementById('knob'), jid = null, jc = null;
  if (joy) {
    joy.addEventListener('pointerdown', function (e) { sfx.unlock(); jid = e.pointerId; joy.setPointerCapture(e.pointerId); var r = joy.getBoundingClientRect(); jc = { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; jmove(e); e.preventDefault(); });
    joy.addEventListener('pointermove', function (e) { if (e.pointerId === jid) jmove(e); });
    var jend = function (e) { if (e.pointerId !== jid) return; jid = null; G.joy.x = G.joy.y = 0; knob.style.transform = ''; };
    joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
  }
  function jmove(e) { var dx = e.clientX - jc.x, dy = e.clientY - jc.y, l = Math.hypot(dx, dy), m = jc.r * 0.8; if (l > m) { dx *= m / l; dy *= m / l; } G.joy.x = dx / m; G.joy.y = dy / m; if (Math.abs(G.joy.x) < 0.15 && Math.abs(G.joy.y) < 0.15) { G.joy.x = G.joy.y = 0; } else { G.follow = true; G.walkTo = null; } knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }
}
function tap(w) {
  var S = G.S, tx = Math.floor(w.x), ty = Math.floor(w.y);
  if (!HK.inb(tx, ty)) return;
  if (G.sel) { HK.doAct({ a: 'build', t: G.sel, x: tx, y: ty }); if (G.sel !== 'wall' && G.sel !== 'spikes' && !HK.canBuild(S, G.sel, tx, ty)) { /* keep the tool for the next one */ } return; }
  var o = S.occ[HK.idx(tx, ty)];
  if (o > 0 && S.b[o]) { G.selB = o; G.walkTo = null; HK.ui.refresh(); sfx.play('click'); return; }
  if (o === -1) { G.selB = 'keep'; HK.ui.refresh(); sfx.play('click'); return; }
  if (G.selB) { G.selB = null; HK.ui.refresh(); }
  var h = S.h[G.me]; if (h && !h.dead) { G.walkTo = { x: w.x, y: w.y }; G.follow = true; }
}
})();

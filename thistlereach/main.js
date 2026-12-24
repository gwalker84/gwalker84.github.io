/* Thistlereach: drawing the world, the main loop, and controls. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, T = TR.T, TS = TR.TS;
var cv, ctx, W = 0, H = 0, dpr = 1, cam = { x: 0, y: 0, z: 1 };
TR.cam = cam;

function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
}
function zoom() { return G.opts.zoom || TR.clamp(Math.min(W, H) / 560, 1, 1.5); }
TR.zoom = zoom;

function lookOf(p) {
  var e = p.eq, ch = e.chest, mat = ch && TR.matOf(ch);
  var o = { skin: p.look.skin, hair: p.look.hair, tunic: p.look.tunic, legs: '#4a3a2a', dir: p.dir, back: p.back, step: p.step, hurt: p.hurtT, swing: p.swing };
  if (ch && mat) { if (TR.GEAR[ch.g].kind === 'metal') o.armor = mat.col; else if (ch.g === 'robe') { o.tunic = mat.col === '#d9cfb8' ? p.look.tunic : mat.col; } else o.armor = mat.col; }
  if (e.legs) { var lm = TR.matOf(e.legs); if (lm) o.legs = lm.col; }
  if (e.feet) { var fm = TR.matOf(e.feet); if (fm) o.boots = fm.col; }
  if (e.head) { var hm = TR.matOf(e.head); if (TR.GEAR[e.head.g].kind === 'metal') o.helm = hm.col; else o.hat = hm ? hm.col : '#555'; }
  if (e.weapon) { o.weapon = e.weapon.g; var wm = TR.matOf(e.weapon); o.wcol = e.weapon.rar === 3 ? '#ffd34d' : wm ? wm.col : '#ccc'; }
  if (e.shield) { var sm = TR.matOf(e.shield); o.shield = e.shield.rar === 3 ? '#8a5cff' : sm ? sm.col : '#8a5e34'; }
  return o;
}

/* ---------------- ground chunks (tiles drawn once, with soft edges, shores and cliff shadows) ---------------- */
var CH = 16, chunks = new Map(), CHMAX = 36;
var RANK = {}; (function () { var r = { 0: 0, 1: 0, 2: 1, 10: 2, 5: 3, 15: 4, 7: 5, 27: 5, 3: 6, 22: 6, 4: 6, 21: 7, 26: 7, 8: 8, 9: 8 }; for (var k in r) RANK[k] = r[k]; })();
var BASECOL = { 2: '#e2cd8e', 10: '#b38c5c', 5: '#9a8a66', 15: '#58504d', 7: '#4f6b3c', 27: '#4f6b3c', 3: '#5c9a42', 22: '#5c9a42', 4: '#5c9a42', 21: '#3c6634', 26: '#3c6634', 8: '#eaf2f7', 9: '#eaf2f7' };
function isRock(t) { return t === T.MOUNT || t === T.SNOWMOUNT || t === T.BASALT; }
function isWater(t) { return t === T.DEEP || t === T.SHALLOW; }
function buildChunk(m, cx, cy) {
  var c = document.createElement('canvas'); c.width = c.height = CH * TS; var g = c.getContext('2d'), dung = m.kind !== 'world';
  var x0 = cx * CH, y0 = cy * CH;
  for (var y = y0; y < y0 + CH; y++) for (var x = x0; x < x0 + CH; x++) {
    var lx = (x - x0) * TS, ly = (y - y0) * TS, t;
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) { if (!dung) g.drawImage(TR.tileCanvas(T.DEEP, (x * 7 + y * 3) & 3, 'world'), lx, ly); continue; }
    t = m.t[y * m.w + x];
    if (dung && t === T.CWALL) { var open = false; for (var oy = -1; oy <= 1 && !open; oy++) for (var ox = -1; ox <= 1; ox++) if (TR.tileAt(m, x + ox, y + oy) !== T.CWALL) { open = true; break; } if (!open) continue; }
    g.drawImage(TR.tileCanvas(t, (TR.hash(x, y, 3) * 4) | 0, m.theme), lx, ly);
    var N = TR.tileAt(m, x, y - 1), S = TR.tileAt(m, x, y + 1), Wt = TR.tileAt(m, x - 1, y), E = TR.tileAt(m, x + 1, y);
    if (!dung) {
      // soft edges where one kind of ground meets another
      var r0 = RANK[t];
      if (r0 !== undefined && !isWater(t)) [[N, 0], [S, 1], [Wt, 2], [E, 3]].forEach(function (q) {
        var nt = q[0], rn = RANK[nt]; if (rn === undefined || rn <= r0 || isWater(nt) || !BASECOL[nt]) return;
        g.fillStyle = BASECOL[nt];
        for (var i = 0; i < TS; i += 2) { var len = 2 + TR.hash(x * 7 + i, y * 13 + q[1], 11) * 6; if (q[1] === 0) g.fillRect(lx + i, ly, 2, len); else if (q[1] === 1) g.fillRect(lx + i, ly + TS - len, 2, len); else if (q[1] === 2) g.fillRect(lx, ly + i, len, 2); else g.fillRect(lx + TS - len, ly + i, len, 2); }
      });
      // shores: lighter water and foam next to land
      if (isWater(t)) [[N, 0], [S, 1], [Wt, 2], [E, 3]].forEach(function (q) {
        var nt = q[0]; if (isWater(nt) || nt === T.BRIDGE) return;
        var grd; if (q[1] === 0) grd = g.createLinearGradient(0, ly, 0, ly + 10); else if (q[1] === 1) grd = g.createLinearGradient(0, ly + TS, 0, ly + TS - 10); else if (q[1] === 2) grd = g.createLinearGradient(lx, 0, lx + 10, 0); else grd = g.createLinearGradient(lx + TS, 0, lx + TS - 10, 0);
        grd.addColorStop(0, 'rgba(150,215,240,.55)'); grd.addColorStop(1, 'rgba(150,215,240,0)'); g.fillStyle = grd;
        if (q[1] < 2) g.fillRect(lx, q[1] ? ly + TS - 10 : ly, TS, 10); else g.fillRect(q[1] === 2 ? lx : lx + TS - 10, ly, 10, TS);
        g.fillStyle = 'rgba(255,255,255,.55)'; for (var i = 0; i < TS; i += 3) { var o2 = 1 + TR.hash(x * 5 + i, y * 3 + q[1], 17) * 2; if (q[1] === 0) g.fillRect(lx + i, ly + o2, 2, 1.5); else if (q[1] === 1) g.fillRect(lx + i, ly + TS - o2 - 1.5, 2, 1.5); else if (q[1] === 2) g.fillRect(lx + o2, ly + i, 1.5, 2); else g.fillRect(lx + TS - o2 - 1.5, ly + i, 1.5, 2); }
      });
      // cliffs: dark face at the foot of mountains and walls, a shadow on the ground below, a bright top edge
      if (isRock(t) || t === T.WALL) {
        if (!isRock(S) && S !== T.WALL) { var gf = g.createLinearGradient(0, ly + TS - 10, 0, ly + TS); gf.addColorStop(0, 'rgba(0,0,0,0)'); gf.addColorStop(1, 'rgba(0,0,0,.38)'); g.fillStyle = gf; g.fillRect(lx, ly + TS - 10, TS, 10); }
        if (!isRock(N) && N !== T.WALL) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(lx, ly, TS, 2); }
      } else if (isRock(N) || N === T.WALL) { var gs = g.createLinearGradient(0, ly, 0, ly + 9); gs.addColorStop(0, 'rgba(0,0,0,.32)'); gs.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gs; g.fillRect(lx, ly, TS, 9); }
    } else if (t !== T.CWALL) {
      // dungeon floors get darker next to walls
      [[N, 0], [S, 1], [Wt, 2], [E, 3]].forEach(function (q) {
        if (q[0] !== T.CWALL) return; var grd;
        if (q[1] === 0) grd = g.createLinearGradient(0, ly, 0, ly + 9); else if (q[1] === 1) grd = g.createLinearGradient(0, ly + TS, 0, ly + TS - 6); else if (q[1] === 2) grd = g.createLinearGradient(lx, 0, lx + 7, 0); else grd = g.createLinearGradient(lx + TS, 0, lx + TS - 7, 0);
        grd.addColorStop(0, 'rgba(0,0,0,.45)'); grd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = grd; g.fillRect(lx, ly, TS, TS);
      });
    } else if (TR.tileAt(m, x, y + 1) !== T.CWALL) { var gw = g.createLinearGradient(0, ly + TS - 9, 0, ly + TS); gw.addColorStop(0, 'rgba(0,0,0,0)'); gw.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = gw; g.fillRect(lx, ly + TS - 9, TS, 9); }
  }
  return c;
}
TR.clearChunks = function () { chunks.clear(); };
function chunk(m, cx, cy) {
  var k = m.id + ':' + cx + ':' + cy, c = chunks.get(k);
  if (c) { chunks.delete(k); chunks.set(k, c); return c; }
  c = buildChunk(m, cx, cy); chunks.set(k, c);
  if (chunks.size > CHMAX) chunks.delete(chunks.keys().next().value);
  return c;
}

/* ---------------- light, weather and day/night ---------------- */
var lc = null, lg = null, LS = 4, vig = null, vigKey = '';
var LIGHTS = { candle: [3, '#ffb040'], torch: [4.2, '#ff9a30'], lamp: [4.5, '#ffd880'], campfire: [5, '#ff8a20'], forge: [4.2, '#ff7a20'], oven: [3, '#ff9a30'], lavapit: [4, '#ff5a10'], crystal: [2.6, null], lostpack: [1.5, null] };
TR.nightAmount = function () { if (G.opts.daynight === false || G.opts.fx === 'simple') return 0; var t = ((G.time + 320) / 960) % 1, c = Math.cos(t * Math.PI * 2); return TR.clamp((c - 0.25) / 0.75, 0, 1); };
var amb = [];
function ambient(dt, m, z, ts) {
  if (G.opts.fx === 'simple') { amb.length = 0; return; }
  var p = G.p, kind = null, night = TR.nightAmount();
  if (m.kind === 'world') { var b = m.b[Math.floor(p.y) * m.w + Math.floor(p.x)]; kind = b === TR.B.SNOW ? 'snow' : b === TR.B.ASH ? 'ember' : (b === TR.B.FOREST || b === TR.B.GROVE) ? (night > 0.3 ? 'firefly' : 'leaf') : (b === TR.B.GRASS && night > 0.3) ? 'firefly' : null; }
  else kind = m.theme === 'frost' ? 'snow' : m.theme === 'ember' ? 'ember' : 'dust';
  var want = { snow: 70, ember: 40, leaf: 14, firefly: 22, dust: 26 }[kind] || 0, vw = W / ts, vh = H / ts;
  if (amb.length < want && Math.random() < 0.6) {
    var a = { k: kind, x: p.x + (Math.random() - 0.5) * vw * 1.2, y: p.y + (Math.random() - 0.5) * vh * 1.2, t: 0, life: 3 + Math.random() * 5, ph: Math.random() * 7 };
    if (kind === 'snow') a.y = p.y - vh * 0.6 + Math.random() * vh * 0.4; amb.push(a);
  }
  for (var i = amb.length - 1; i >= 0; i--) {
    var q = amb[i]; q.t += dt; q.ph += dt;
    if (q.k === 'snow') { q.y += dt * 1.1; q.x += Math.sin(q.ph * 1.7) * dt * 0.4; }
    else if (q.k === 'ember') { q.y -= dt * 0.7; q.x += Math.sin(q.ph * 2.3) * dt * 0.3; }
    else if (q.k === 'leaf') { q.y += dt * 0.6; q.x += dt * 0.5 + Math.sin(q.ph * 2) * dt * 0.5; }
    else if (q.k === 'firefly') { q.x += Math.sin(q.ph * 0.9) * dt * 0.4; q.y += Math.cos(q.ph * 1.3) * dt * 0.3; }
    else { q.x += Math.sin(q.ph * 0.5) * dt * 0.1; q.y -= dt * 0.08; }
    if (q.t > q.life || q.k !== kind || Math.abs(q.x - p.x) > vw || Math.abs(q.y - p.y) > vh) amb.splice(i, 1);
  }
}
function drawAmbient(ts, z) {
  amb.forEach(function (q) {
    var sx = q.x * ts - cam.x, sy = q.y * ts - cam.y, f = Math.min(1, q.t / 0.6, (q.life - q.t) / 0.8);
    ctx.globalAlpha = Math.max(0, f);
    if (q.k === 'snow') { ctx.fillStyle = '#fff'; ctx.fillRect(sx, sy, 2.2 * z, 2.2 * z); }
    else if (q.k === 'ember') { ctx.fillStyle = Math.sin(q.ph * 9) > 0 ? '#ffb040' : '#ff6a20'; ctx.fillRect(sx, sy, 2 * z, 2 * z); }
    else if (q.k === 'leaf') { ctx.save(); ctx.translate(sx, sy); ctx.rotate(q.ph * 2); ctx.fillStyle = q.ph % 2 > 1 ? '#c98a2a' : '#7aa04a'; ctx.fillRect(-2 * z, -1 * z, 4 * z, 2 * z); ctx.restore(); }
    else if (q.k === 'firefly') { ctx.globalAlpha = Math.max(0, f) * (0.5 + 0.5 * Math.sin(q.ph * 4)); ctx.fillStyle = '#fff59a'; ctx.beginPath(); ctx.arc(sx, sy, 1.6 * z, 0, 7); ctx.fill(); ctx.globalAlpha *= 0.3; ctx.beginPath(); ctx.arc(sx, sy, 5 * z, 0, 7); ctx.fill(); }
    else { ctx.globalAlpha = Math.max(0, f) * 0.5; ctx.fillStyle = '#d8d0b8'; ctx.fillRect(sx, sy, 1.5 * z, 1.5 * z); }
  });
  ctx.globalAlpha = 1;
}
function lighting(m, ts, z, x0, y0, x1, y1) {
  var dung = m.kind !== 'world', night = TR.nightAmount(), p = G.p;
  if (!dung && night < 0.02) return;
  if (G.opts.fx === 'simple') {
    if (dung) { var px0 = p.x * ts - cam.x, py0 = p.y * ts - cam.y, g0 = ctx.createRadialGradient(px0, py0, ts * 2.5, px0, py0, ts * 7.5); g0.addColorStop(0, 'rgba(0,0,0,0)'); g0.addColorStop(1, m.theme === 'ember' ? 'rgba(20,4,0,.86)' : 'rgba(0,0,0,.9)'); ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H); }
    return;
  }
  var lw = Math.ceil(W / LS), lh = Math.ceil(H / LS);
  if (!lc) { lc = document.createElement('canvas'); lg = lc.getContext('2d'); }
  if (lc.width !== lw || lc.height !== lh) { lc.width = lw; lc.height = lh; }
  lg.globalCompositeOperation = 'source-over'; lg.clearRect(0, 0, lw, lh);
  lg.fillStyle = dung ? (m.theme === 'ember' ? 'rgba(22,5,0,.88)' : m.theme === 'frost' ? 'rgba(2,8,18,.86)' : 'rgba(0,0,0,.92)') : 'rgba(8,14,42,' + (night * 0.55).toFixed(3) + ')';
  lg.fillRect(0, 0, lw, lh);
  lg.globalCompositeOperation = 'destination-out';
  var glows = [];
  function hole(wx, wy, r, col) {
    var sx = (wx * ts - cam.x) / LS, sy = (wy * ts - cam.y) / LS, rr = r * ts / LS, flick = col ? 1 + Math.sin(G.time * 9 + wx * 3) * 0.04 : 1;
    var gr = lg.createRadialGradient(sx, sy, 0, sx, sy, rr * flick); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    lg.fillStyle = gr; lg.fillRect(sx - rr * 1.1, sy - rr * 1.1, rr * 2.2, rr * 2.2);
    if (col) glows.push([wx, wy, r, col]);
  }
  hole(p.x, p.y - 0.2, dung ? (m.theme === 'frost' ? 8 : 7) : 4.5, null);
  var n = 0;
  for (var y = y0; y <= y1 && n < 40; y++) for (var x = x0; x <= x1 && n < 40; x++) {
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue;
    var o = m.objs[y * m.w + x], L = o && LIGHTS[o.k];
    if (L) { hole(x + 0.5, y + 0.4, L[0], L[1]); n++; }
    else if (m.t[y * m.w + x] === T.LAVA && ((x + y) & 1)) { hole(x + 0.5, y + 0.5, 1.8, '#ff5a10'); n++; }
  }
  G.proj.forEach(function (q) { if (q.kind !== 'arrow') hole(q.x, q.y, 2.2, q.c); });
  ctx.imageSmoothingEnabled = true; ctx.drawImage(lc, 0, 0, lw * LS, lh * LS); ctx.imageSmoothingEnabled = false;
  // warm glow around fires
  ctx.globalCompositeOperation = 'lighter';
  glows.forEach(function (q) { var sx = q[0] * ts - cam.x, sy = q[1] * ts - cam.y, r = q[2] * ts * 0.45, gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); gr.addColorStop(0, hexA(q[3], dung ? 0.22 : 0.18 * night + 0.05)); gr.addColorStop(1, hexA(q[3], 0)); ctx.fillStyle = gr; ctx.fillRect(sx - r, sy - r, r * 2, r * 2); });
  ctx.globalCompositeOperation = 'source-over';
}
function hexA(h, a) { var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
TR.dustAt = function (x, y) {
  if (G.opts.fx === 'simple') return; var t = TR.tileAt(G.map, Math.floor(x), Math.floor(y)), c = t === T.SAND ? '#e8d7a0' : t === T.SNOW ? '#ffffff' : t === T.ROAD || t === T.HILL ? '#c8a878' : t === T.ASH ? '#8a8280' : t === T.CFLOOR ? '#8a8a8a' : null;
  if (c) G.fx.push({ k: 'dust', x: x + (Math.random() - 0.5) * 0.3, y: y + 0.35, c: c, life: 0.5, max: 0.5 });
};

function render() {
  var p = G.p, m = G.map; if (!p || !m) return;
  var z = cam.z = zoom(), ts = TS * z, now = performance.now(), dt = Math.min(0.05, (now - (render.last || now)) / 1000); render.last = now;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = m.kind === 'world' ? '#1f4f80' : '#07080a'; ctx.fillRect(0, 0, W, H);
  cam.x = Math.round(p.x * ts - W / 2); cam.y = Math.round(p.y * ts - H / 2);
  var x0 = Math.floor(cam.x / ts) - 1, y0 = Math.floor(cam.y / ts) - 1, x1 = Math.ceil((cam.x + W) / ts) + 1, y1 = Math.ceil((cam.y + H) / ts) + 2;
  var theme = m.theme, dung = m.kind !== 'world', cs = CH * ts;
  // ground
  for (var cy = Math.floor(y0 / CH); cy <= Math.floor(y1 / CH); cy++) for (var cx = Math.floor(x0 / CH); cx <= Math.floor(x1 / CH); cx++) {
    if (dung && (cx < 0 || cy < 0 || cx * CH >= m.w || cy * CH >= m.h)) continue;
    ctx.drawImage(chunk(m, cx, cy), Math.floor(cx * cs - cam.x), Math.floor(cy * cs - cam.y), Math.ceil(cs), Math.ceil(cs));
  }
  // water shimmer
  if (!dung) { ctx.fillStyle = 'rgba(255,255,255,.08)'; for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; var tw = m.t[y * m.w + x]; if (tw !== T.SHALLOW && tw !== T.DEEP) continue; var ph = Math.sin(G.time * 1.6 + x * 0.9 + y * 1.3); if (ph > 0.7) ctx.fillRect(x * ts - cam.x + ts * 0.2, y * ts - cam.y + ts * (0.3 + (ph - 0.7)), ts * 0.35, 2 * z); } }
  // flat objects (drawn under creatures)
  var tall = [];
  for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; var o = m.objs[y * m.w + x]; if (!o || o.k === 'entrance' || o.k === 'stairs') continue;
    if (o.solid || o.k === 'torch') { tall.push([x, y, o]); continue; }
    ctx.save(); ctx.translate(Math.floor(x * ts - cam.x), Math.floor(y * ts - cam.y)); ctx.scale(z, z); TR.drawObj(ctx, o, 0, 0, G.time, theme); ctx.restore();
  }
  // dust and rings under creatures
  G.fx.forEach(function (f) {
    if (f.k === 'ring') { var a = f.life / f.max; ctx.fillStyle = f.c + (0.25 * a) + ')'; ctx.strokeStyle = f.c + (0.8 * a) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(f.x * ts - cam.x, f.y * ts - cam.y, f.r * ts, f.r * ts * 0.6, 0, 0, 7); ctx.fill(); ctx.stroke(); }
    else if (f.k === 'dust') { var a2 = f.life / f.max; ctx.globalAlpha = a2 * 0.6; ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x * ts - cam.x, f.y * ts - cam.y, (1 + (1 - a2) * 3) * z, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  });
  if (G.target && G.target.hp > 0) { var tg = G.target, r = (tg.M.size || 0.8) * 0.55 * ts; ctx.strokeStyle = TR.hostile(tg) ? '#ff5a4a' : '#ffe066'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(tg.x * ts - cam.x, (tg.y + 0.32) * ts - cam.y, r, r * 0.4, 0, 0, 7); ctx.stroke(); }
  // everything that stands up, sorted by depth: creatures, people, trees and tall objects
  var ents = [];
  m.mobs.forEach(function (e) { if (e.hp > 0 && e.x * ts > cam.x - ts * 3 && e.x * ts < cam.x + W + ts * 3 && e.y * ts > cam.y - ts * 3 && e.y * ts < cam.y + H + ts * 3) ents.push({ y: e.y, f: function () { drawMob(e, ts, z); } }); });
  (m.npcs || []).forEach(function (n) { ents.push({ y: n.y, f: function () { drawNpc(n, ts, z); } }); });
  if (!p.dead) ents.push({ y: p.y, f: function () { drawPlayer(p, ts, z); } });
  tall.forEach(function (q) { ents.push({ y: q[1] + 0.85, f: function () { ctx.save(); ctx.translate(Math.floor(q[0] * ts - cam.x), Math.floor(q[1] * ts - cam.y)); ctx.scale(z, z); TR.drawObj(ctx, q[2], 0, 0, G.time, theme); ctx.restore(); } }); });
  if (!dung) for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; var tt = m.t[y * m.w + x]; if (!TR.TILE[tt].tree) continue;
    (function (x, y) { var spr = TR.treeSprite(TR.treeKindAt(m, x, y), (TR.hash(x, y, 9) * 4) | 0); ents.push({ y: y + 0.9, f: function () { var behind = p.y < y + 0.6 && p.y > y - 1.3 && Math.abs(p.x - x - 0.5) < 0.9; if (behind) ctx.globalAlpha = 0.55; ctx.drawImage(spr, Math.floor(x * ts - cam.x - 4 * z), Math.floor(y * ts - cam.y - 24 * z), Math.ceil(40 * z), Math.ceil(56 * z)); ctx.globalAlpha = 1; } }); })(x, y);
  }
  ents.sort(function (a, b) { return a.y - b.y; }).forEach(function (e) { e.f(); });
  // projectiles glow
  ctx.globalCompositeOperation = 'lighter';
  G.proj.forEach(function (q) {
    var sx2 = q.x * ts - cam.x, sy2 = q.y * ts - cam.y;
    if (q.kind === 'arrow') return;
    var gr = ctx.createRadialGradient(sx2, sy2, 0, sx2, sy2, (q.big ? 16 : 11) * z); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, q.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx2, sy2, (q.big ? 16 : 11) * z, 0, 7); ctx.fill();
  });
  ctx.globalCompositeOperation = 'source-over';
  G.proj.forEach(function (q) { if (q.kind !== 'arrow') return; var sx2 = q.x * ts - cam.x, sy2 = q.y * ts - cam.y, a2 = Math.atan2(q.tx.y - q.y, q.tx.x - q.x); ctx.save(); ctx.translate(sx2, sy2); ctx.rotate(a2); ctx.fillStyle = '#e8d8b0'; ctx.fillRect(-8 * z, -1 * z, 14 * z, 2 * z); ctx.fillStyle = '#ccc'; ctx.fillRect(5 * z, -2 * z, 3 * z, 4 * z); ctx.fillStyle = '#c0392b'; ctx.fillRect(-9 * z, -2 * z, 3 * z, 4 * z); ctx.restore(); });
  ambient(dt, m, z, ts);
  lighting(m, ts, z, x0 - 4, y0 - 4, x1 + 4, y1 + 4);
  drawAmbient(ts, z);
  // floating text and sparks
  ctx.textAlign = 'center';
  G.fx.forEach(function (f) {
    var a = Math.max(0, f.life / f.max), sx3 = f.x * ts - cam.x, sy3 = f.y * ts - cam.y;
    if (f.k === 'pt') { ctx.globalAlpha = a; ctx.fillStyle = f.c; ctx.fillRect(sx3, sy3, 3 * z, 3 * z); }
    else if (f.k === 'txt') { ctx.globalAlpha = Math.min(1, a * 2); ctx.font = '700 ' + Math.max(8, Math.round(13 * z * (f.sc || 1))) + 'px Lexend, system-ui, sans-serif'; ctx.lineWidth = (f.sc || 1) < 0.8 ? 2 : 3; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(f.t, sx3, sy3); ctx.fillStyle = f.c; ctx.fillText(f.t, sx3, sy3); }
  });
  ctx.globalAlpha = 1;
  // soft dark edges around the screen
  if (G.opts.fx !== 'simple') { var vk = W + 'x' + H; if (vk !== vigKey) { vigKey = vk; vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.32)'); } ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H); }
  // action bar over the player
  if (p.act) { var pr = TR.clamp((G.now - p.act.start) / (p.act.until - p.act.start), 0, 1), bx = p.x * ts - cam.x - 16 * z, by = p.y * ts - cam.y - 30 * z; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx, by, 32 * z, 5 * z); ctx.fillStyle = p.act.kind === 'bandage' ? '#7dff9a' : '#ffd34d'; ctx.fillRect(bx + z, by + z, (30 * z) * pr, 3 * z); }
  if (TR.ui) TR.ui.frame();
}
function hpBar(x, y, w, frac, col) { ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(x - w / 2, y, w, 5); ctx.fillStyle = col; ctx.fillRect(x - w / 2 + 1, y + 1, (w - 2) * TR.clamp(frac, 0, 1), 3); }
function drawMob(e, ts, z) {
  var sx = e.x * ts - cam.x, sy = e.y * ts - cam.y, M = e.M;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); TR.drawMonster(ctx, 0, 0, M, { dir: e.dir, step: e.step, time: G.time, hurt: e.hurtT }); ctx.restore();
  if (e.pet) { var ly = sy - (M.size || 0.8) * 24 * z - 12 * z; hpBar(sx, ly, 30 * z, e.hp / e.max, '#5ad06a'); ctx.font = '600 ' + Math.round(10 * z) + 'px Lexend, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText('♥ ' + e.petName, sx, ly - 3 * z); ctx.fillStyle = '#ffb0c8'; ctx.fillText('♥ ' + e.petName, sx, ly - 3 * z); return; }
  if (e.hp < e.max || e === G.target) hpBar(sx, sy - (M.size || 0.8) * 24 * z - 10 * z, (M.boss || M.guard ? 60 : 30) * z, e.hp / e.max, M.ag === 0 ? '#ffe066' : '#ff5a4a');
  if (e.poisonT > 0) { ctx.fillStyle = '#9bff5a'; ctx.fillRect(sx - 2, sy - (M.size || 0.8) * 24 * z - 16 * z, 4, 4); }
}
function drawNpc(n, ts, z) {
  var sx = n.x * ts - cam.x, sy = n.y * ts - cam.y, d = n.def;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); TR.drawPerson(ctx, 0, 0, { skin: d.id === 'ilsa' ? '#b07a52' : d.id === 'morrow' ? '#8a5a3a' : '#d9a77a', hair: d.id === 'fenna' || d.id === 'morrow' ? '#d8d8d0' : d.id === 'tobin' ? '#c9702a' : '#5a3a24', tunic: d.col, hat: d.hat, dir: n.dir, step: n.step, bob: Math.sin(G.time * 2 + n.sx) * 0.5, scale: d.id === 'tobin' ? 0.82 : 1, helm: d.id === 'ilsa' ? '#9aa4ae' : undefined }); ctx.restore();
  if (Math.hypot(n.x - G.p.x, n.y - G.p.y) < 7) { ctx.font = '600 ' + Math.round(11 * z) + 'px Lexend, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(d.name, sx, sy - 26 * z); ctx.fillStyle = '#ffe9a8'; ctx.fillText(d.name, sx, sy - 26 * z); }
  var mk = d.role === 'folk' && TR.folkMark ? TR.folkMark(d.id) : ''; if (mk) { var by = sy - 40 * z + Math.sin(G.time * 4) * 2 * z; ctx.font = '700 ' + Math.round(20 * z) + 'px Fredoka, Lexend, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(mk, sx, by); ctx.fillStyle = mk === '?' ? '#7dff9a' : '#ffd34d'; ctx.fillText(mk, sx, by); }
}
function drawPlayer(p, ts, z) {
  var sx = p.x * ts - cam.x, sy = p.y * ts - cam.y;
  var lk = lookOf(p); if (!G.keyMoved && !p.path && !p.engage) lk.bob = Math.sin(G.time * 2.2) * 0.6;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); TR.drawPerson(ctx, 0, 0, lk); ctx.restore();
  if (p.swing > 0.05 && G.opts.fx !== 'simple' && !(p.eq.weapon && TR.GEAR[p.eq.weapon.g].bow)) { ctx.strokeStyle = 'rgba(255,255,255,' + (p.swing * 0.7).toFixed(2) + ')'; ctx.lineWidth = 3 * z; ctx.beginPath(); var d0 = p.dir > 0 ? 0 : Math.PI; ctx.arc(sx, sy - 4 * z, 17 * z, d0 - 1.1 + (1 - p.swing) * 0.8 * p.dir, d0 + 0.6 * p.dir, p.dir < 0); ctx.stroke(); }
  if (p.buffs.ward > G.now) { ctx.strokeStyle = 'rgba(200,180,130,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy - 4 * z, 16 * z, 0, 7); ctx.stroke(); }
}
TR.drawPreview = function (c, look) {
  var g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.save(); g.translate(c.width / 2, c.height * 0.62); g.scale(3, 3);
  TR.drawPerson(g, 0, 0, { skin: look.skin, hair: look.hair, tunic: look.tunic, dir: 1, step: 0, weapon: look.weapon, wcol: '#c8763a', armor: look.armor });
  g.restore();
};

/* ---------------- loop ---------------- */
var last = 0, running = false;
function loop(t) {
  if (!running) return;
  var dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  if (!G.paused) TR.update(dt);
  render();
  requestAnimationFrame(loop);
}
TR.run = function () { if (running) return; running = true; last = performance.now(); requestAnimationFrame(loop); };

/* ---------------- input ---------------- */
function screenToWorld(sx, sy) { var ts = TS * cam.z; return { x: (sx + cam.x) / ts, y: (sy + cam.y) / ts }; }
TR.screenToWorld = screenToWorld;
function walkTo(tx, ty, near, then) {
  var p = G.p, path = TR.findPath(G.map, p.x, p.y, tx, ty, 50, near || 0);
  p.engage = null; p.act = null;
  if (path === null) { TR.msg('You cannot get there from here.', 'info'); return false; }
  p.path = path; p.onArrive = then || null; if (!path.length && then) { p.path = null; p.onArrive = null; then(); }
  return true;
}
TR.walkTo = walkTo;
function tap(sx, sy) {
  var p = G.p, m = G.map; if (!p || p.dead || G.paused) return;
  TR.audio();
  var w = screenToWorld(sx, sy), best = null, bd = 9;
  m.mobs.forEach(function (e) { if (e.hp <= 0 || e.pet) return; var d = Math.hypot(e.x - w.x, e.y - 0.25 - w.y); if (d < 0.55 + (e.M.size || 0.8) * 0.45 && d < bd) { bd = d; best = e; } });
  if (best) { if (best.M.ag === 0 && G.target !== best) { G.target = best; TR.msg('Targeted ' + best.M.name + '. Tap it again to attack, or press Tame (T).', 'info'); return; } G.target = best; p.engage = best; p.path = null; p.act = null; return; }
  var npc = TR.npcAt(w.x, w.y, 0.9);
  if (npc) { if (Math.hypot(npc.x - p.x, npc.y - p.y) < 1.8) TR.ui.openNpc(npc.def); else walkTo(npc.x, npc.y, 1, function () { TR.ui.openNpc(npc.def); }); return; }
  var tx = Math.floor(w.x), ty = Math.floor(w.y), k = ty * m.w + tx, o = m.objs[k];
  var adj = Math.abs(tx + 0.5 - p.x) < 1.6 && Math.abs(ty + 0.5 - p.y) < 1.6;
  if (o && ['corpse', 'lostpack', 'chest', 'bankbox', 'board', 'entrance', 'stairs', 'forge', 'anvil', 'oven', 'campfire', 'plant', 'well', 'tchest', 'sign', 'homechest', 'bed', 'stand', 'planter', 'trophywall'].indexOf(o.k) >= 0) {
    var go = function () { TR.interactObj(o, k); };
    if (adj && (o.solid || o.k === 'plant')) go(); else if (!o.solid) walkTo(tx, ty, 0, go); else walkTo(tx, ty, 1, go);
    return;
  }
  var gk = TR.gatherKind(tx, ty);
  if (gk) {
    if (gk === 'fish') { var dd = Math.hypot(tx + 0.5 - p.x, ty + 0.5 - p.y); if (dd < 2.6) { TR.startGather(tx, ty); return; } walkTo(tx, ty, 1, function () { TR.startGather(tx, ty); }); return; }
    if (adj) { TR.startGather(tx, ty); return; }
    walkTo(tx, ty, 1, function () { TR.startGather(tx, ty); }); return;
  }
  if (TR.solidAt(m, tx, ty)) return;
  walkTo(tx, ty, 0);
  G.fx.push({ k: 'pt', x: tx + 0.5, y: ty + 0.5, vx: 0, vy: 0, c: '#fff', life: 0.4, max: 0.4 });
}
TR.tap = tap;

function keyDown(e) {
  var tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (!G.p || document.body.classList.contains('title')) return;
  TR.audio();
  var k = e.key;
  if (k === 'Escape') { if (TR.ui.closeTop()) e.preventDefault(); return; }
  if (TR.ui.isOpen() && TR.ui.modalKeys(e)) return;
  var used = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].indexOf(k) >= 0) { if (TR.ui.isOpen() && TR.ui.panelHasFocus()) { used = false; } else G.keys[k] = true; }
  else if (k === 'e' || k === 'E' || k === 'f' || k === 'F' || k === 'Enter') { if (TR.ui.panelHasFocus()) used = false; else TR.useKey(); }
  else if (k === ' ') { if (TR.ui.panelHasFocus()) used = false; else TR.attackKey(); }
  else if (k === 'Tab') { if (TR.ui.panelHasFocus()) used = false; else TR.cycleTarget(); }
  else if (k >= '1' && k <= '8') TR.useHot(+k - 1);
  else if (k === 'i' || k === 'I') TR.ui.toggle('pack');
  else if (k === 'c' || k === 'C') TR.ui.toggle('gear');
  else if (k === 'k' || k === 'K') TR.ui.toggle('skills');
  else if (k === 'r' || k === 'R') TR.ui.toggle('craft');
  else if (k === 'b' || k === 'B') TR.ui.toggle('spells');
  else if (k === 'm' || k === 'M') TR.ui.toggle('map');
  else if (k === 'j' || k === 'J') TR.ui.toggle('quests');
  else if (k === 'h' || k === 'H' || k === '?') TR.ui.toggle('help');
  else if (k === 't' || k === 'T') TR.tame();
  else if (k === '+' || k === '=') { G.opts.zoom = TR.clamp((G.opts.zoom || zoom()) + 0.25, 0.75, 2.5); TR.saveOpts(); }
  else if (k === '-' || k === '_') { G.opts.zoom = TR.clamp((G.opts.zoom || zoom()) - 0.25, 0.75, 2.5); TR.saveOpts(); }
  else used = false;
  if (used) e.preventDefault();
}
function keyUp(e) { delete G.keys[e.key]; if (e.key.length === 1) { delete G.keys[e.key.toLowerCase()]; delete G.keys[e.key.toUpperCase()]; } }

TR.initMain = function () {
  cv = document.getElementById('view'); ctx = cv.getContext('2d');
  resize(); addEventListener('resize', resize);
  addEventListener('keydown', keyDown); addEventListener('keyup', keyUp);
  addEventListener('blur', function () { G.keys = {}; G.joy.x = G.joy.y = 0; });
  var down = null;
  cv.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, t: performance.now() }; cv.focus({ preventScroll: true }); });
  cv.addEventListener('pointerup', function (e) { if (!down) return; var r = cv.getBoundingClientRect(); if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 14) tap(e.clientX - r.left, e.clientY - r.top); down = null; });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  // joystick
  var joy = document.getElementById('joy'), knob = joy.querySelector('i'), jid = null;
  function jmove(e) { var r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy, R = r.width / 2, d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; d = R; } knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; var v = d / R; if (v < 0.2) { G.joy.x = G.joy.y = 0; } else { G.joy.x = dx / R; G.joy.y = dy / R; } }
  joy.addEventListener('pointerdown', function (e) { jid = e.pointerId; joy.setPointerCapture(jid); TR.audio(); jmove(e); e.preventDefault(); });
  joy.addEventListener('pointermove', function (e) { if (e.pointerId === jid) jmove(e); });
  function jend(e) { if (e.pointerId !== jid) return; jid = null; G.joy.x = G.joy.y = 0; knob.style.transform = ''; }
  joy.addEventListener('pointerup', jend); joy.addEventListener('pointercancel', jend);
};
})();

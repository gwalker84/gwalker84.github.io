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

TR.lookOf = function (p) { return lookOf(p); };
function lookOf(p) {
  var e = p.eq, ch = e.chest, mat = ch && TR.matOf(ch);
  var o = { skin: p.look.skin, hair: p.look.hair, tunic: p.look.tunic, race: p.look.race, hs: p.look.hs, beard: p.look.beard, eye: p.look.eye, legs: '#4a3a2a', dir: p.dir, back: p.back, step: p.step, hurt: p.hurtT, swing: p.swing };
  if (ch && mat) { if (TR.GEAR[ch.g].kind === 'metal') o.armor = mat.col; else if (ch.g === 'robe') { o.tunic = ch.dye || (mat.col === '#d9cfb8' ? p.look.tunic : mat.col); } else o.armor = ch.dye || mat.col; }
  if (e.legs) { var lm = TR.matOf(e.legs); if (lm) o.legs = e.legs.dye || lm.col; }
  if (e.feet) { var fm = TR.matOf(e.feet); if (fm) o.boots = e.feet.dye || fm.col; }
  if (e.head) { var hm = TR.matOf(e.head); if (TR.GEAR[e.head.g].kind === 'metal') o.helm = hm.col; else o.hat = e.head.dye || (hm ? hm.col : '#555'); }
  if (e.back) { var bm = TR.matOf(e.back); o.cloak = e.back.dye || (bm ? bm.col : '#6a3a2a'); }
  if (e.weapon) { o.weapon = e.weapon.g; var wm = TR.matOf(e.weapon); o.wcol = e.weapon.rar === 3 ? '#ffd34d' : wm ? wm.col : '#ccc'; }
  if (e.shield) { var sm = TR.matOf(e.shield); o.shield = e.shield.rar === 3 ? '#8a5cff' : sm ? sm.col : '#8a5e34'; }
  return o;
}

/* ---------------- ground chunks (tiles drawn once, with soft edges, shores and cliff shadows) ---------------- */
var CH = 16, chunks = new Map(), CHMAX = 36;
var RANK = {}; (function () { var r = { 0: 0, 1: 0, 2: 1, 10: 2, 5: 3, 15: 4, 7: 5, 27: 5, 3: 6, 22: 6, 4: 6, 21: 7, 26: 7, 8: 8, 9: 8 }; for (var k in r) RANK[k] = r[k]; })();
var BASECOL = { 2: '#e2cd8e', 10: '#b38c5c', 5: '#9a8a66', 15: '#58504d', 7: '#4f6b3c', 27: '#4f6b3c', 3: '#5c9a42', 22: '#5c9a42', 4: '#5c9a42', 21: '#3c6634', 26: '#3c6634', 8: '#eaf2f7', 9: '#eaf2f7' };
function vnoise(x, y) { var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); var a = TR.hash(xi, yi, 51), b = TR.hash(xi + 1, yi, 51), c = TR.hash(xi, yi + 1, 51), d = TR.hash(xi + 1, yi + 1, 51); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
function isRock(t) { return t === T.MOUNT || t === T.SNOWMOUNT || t === T.BASALT || t === T.MESA || t === T.SHARD; }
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
      // big soft patches of lighter and darker ground so fields don't look like one flat color
      if (BASECOL[t] && t !== T.ROAD && m.b[y * m.w + x] !== TR.B.TOWN) { var pn = vnoise(x / 7, y / 7) - 0.5; g.fillStyle = pn > 0 ? 'rgba(255,236,150,' + (pn * 0.22).toFixed(3) + ')' : 'rgba(0,30,10,' + (-pn * 0.26).toFixed(3) + ')'; g.fillRect(lx, ly, TS, TS); }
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
var LIGHTS = { candle: [3, '#ffb040'], torch: [4.2, '#ff9a30'], lamp: [4.5, '#ffd880'], campfire: [5, '#ff8a20'], forge: [4.2, '#ff7a20'], oven: [3, '#ff9a30'], lavapit: [4, '#ff5a10'], crystal: [2.6, null], ftree: [4, '#ffd880'], decorlit: [3.2, '#ffd880'], moongate: [4, '#9ad8ff'], lostpack: [1.5, null] };
TR.nightAmount = function () { if (G.opts.daynight === false || G.opts.fx === 'simple') return 0; var t = ((G.time + 320) / 960) % 1, c = Math.cos(t * Math.PI * 2); return TR.clamp((c - 0.25) / 0.75, 0, 1); };
var amb = [];
function ambient(dt, m, z, ts) {
  if (G.opts.fx === 'simple') { amb.length = 0; return; }
  var p = G.p, kind = null, night = TR.nightAmount();
  if (m.kind === 'world') { var b = m.b[Math.floor(p.y) * m.w + Math.floor(p.x)]; kind = b === TR.B.SNOW || (b === TR.B.TOWN && TR.soc && TR.soc.townSnow()) || (TR.lands && TR.lands.seasonSnow() && (b === TR.B.TOWN || b === TR.B.GRASS || b === TR.B.FOREST)) ? 'snow' : b === TR.B.ASH ? 'ember' : (b === TR.B.FOREST || b === TR.B.GROVE) ? (night > 0.3 ? 'firefly' : 'leaf') : (b === TR.B.GRASS && night > 0.3) ? 'firefly' : null; }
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
  if (!dung && G.opts.fx !== 'simple') { var dusk = night * (1 - night) * 4; if (dusk > 0.02) { ctx.fillStyle = 'rgba(255,120,50,' + (dusk * 0.11).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); } }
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
  // a warm lantern glow around you at night and underground
  var lv = dung ? 0.12 : night * 0.14; if (lv > 0.01) { var lpx = p.x * ts - cam.x, lpy = (p.y - 0.3) * ts - cam.y, lr = ts * (dung ? 3.4 : 3) * (1 + Math.sin(G.time * 7) * 0.02), lgr = ctx.createRadialGradient(lpx, lpy, 0, lpx, lpy, lr); lgr.addColorStop(0, 'rgba(255,190,110,' + lv.toFixed(3) + ')'); lgr.addColorStop(1, 'rgba(255,190,110,0)'); ctx.fillStyle = lgr; ctx.fillRect(lpx - lr, lpy - lr, lr * 2, lr * 2); }
  ctx.globalCompositeOperation = 'source-over';
}
function hexA(h, a) { var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
TR.dustAt = function (x, y) {
  if (G.opts.fx === 'simple') return; var t = TR.tileAt(G.map, Math.floor(x), Math.floor(y)), c = t === T.SAND || t === T.DUNE ? '#e8d7a0' : t === T.SNOW ? '#ffffff' : t === T.ROAD || t === T.HILL ? '#c8a878' : t === T.ASH ? '#8a8280' : t === T.CFLOOR ? '#8a8a8a' : null;
  if (c) G.fx.push({ k: 'dust', x: x + (Math.random() - 0.5) * 0.3, y: y + 0.35, c: c, life: 0.5, max: 0.5 });
  if (t === T.SNOW || t === T.SAND || t === T.DUNE) { TR.dustAt.n = (TR.dustAt.n || 0) + 1; G.fx.push({ k: 'print', x: x + (TR.dustAt.n % 2 ? -0.08 : 0.08), y: y + 0.36, life: 6, max: 6, snow: t === T.SNOW }); }
};

/* ---------------- richer world: water, grass, clouds, weather, dungeon mood ---------------- */
function drawWater(m, ts, z, x0, y0, x1, y1) {
  var hq = G.opts.fx !== 'simple', night = TR.nightAmount(), tm = G.time;
  if (!hq) { ctx.fillStyle = 'rgba(255,255,255,.08)'; for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; var tw = m.t[y * m.w + x]; if (!isWater(tw)) continue; var ph = Math.sin(tm * 1.6 + x * 0.9 + y * 1.3); if (ph > 0.7) ctx.fillRect(x * ts - cam.x + ts * 0.2, y * ts - cam.y + ts * (0.3 + (ph - 0.7)), ts * 0.35, 2 * z); } return; }
  var waves = new Path2D(), deepW = new Path2D(), foam = new Path2D(), glint = new Path2D(), any = false;
  for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
    var tw2 = (x < 0 || y < 0 || x >= m.w || y >= m.h) ? T.DEEP : m.t[y * m.w + x]; if (!isWater(tw2)) continue; any = true;
    var px = x * ts - cam.x, py = y * ts - cam.y, hs = TR.hash(x, y, 23), P = tw2 === T.DEEP ? deepW : waves;
    for (var k = 0; k < 2; k++) { var wy = py + ts * (0.28 + 0.42 * k) + Math.sin(tm * 1.3 + x * 1.7 + k * 2.1) * 2.2 * z, wx = px + ((tm * 7 * z + hs * ts + k * ts * 0.5) % ts); P.moveTo(wx - 4.5 * z, wy); P.quadraticCurveTo(wx, wy - 2.2 * z, wx + 4.5 * z, wy); }
    if (hs > 0.55) { var gs = Math.sin(tm * 2.6 + hs * 40); if (gs > 0.86) { var gx = px + hs * ts * 0.8, gy = py + ((hs * 977) % 1) * ts * 0.8, gsz = (gs - 0.86) * 18 * z; glint.rect(gx - gsz, gy - 0.6 * z, gsz * 2, 1.2 * z); glint.rect(gx - 0.6 * z, gy - gsz * 0.6, 1.2 * z, gsz * 1.2); } }
    if (tw2 === T.SHALLOW) { var ft = (1.6 + Math.sin(tm * 2 + x * 0.8 + y * 0.6) * 1.1) * z, nb = [[0, -1], [0, 1], [-1, 0], [1, 0]];
      for (var q = 0; q < 4; q++) { var nx = x + nb[q][0], ny = y + nb[q][1]; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h) continue; var nt = m.t[ny * m.w + nx]; if (isWater(nt) || nt === T.BRIDGE) continue;
        var off = (2 + Math.sin(tm * 1.5 + x + y) * 1.5) * z;
        if (q === 0) foam.rect(px, py + off, ts, ft); else if (q === 1) foam.rect(px, py + ts - off - ft, ts, ft); else if (q === 2) foam.rect(px + off, py, ft, ts); else foam.rect(px + ts - off - ft, py, ft, ts); } }
  }
  if (!any) return;
  ctx.lineWidth = 1.2 * z; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(235,248,255,.26)'; ctx.stroke(waves); ctx.strokeStyle = 'rgba(160,205,255,.18)'; ctx.stroke(deepW);
  ctx.fillStyle = 'rgba(255,255,255,' + (0.32 + Math.sin(tm * 2) * 0.08).toFixed(3) + ')'; ctx.fill(foam);
  if (night < 0.6) { ctx.fillStyle = 'rgba(255,255,240,' + (0.85 * (1 - night) * (WX.k === 'clear' ? 1 : 0.4)).toFixed(3) + ')'; ctx.fill(glint); }
}
function drawTufts(m, ts, z, x0, y0, x1, y1) {
  var P1 = new Path2D(), P2 = new Path2D(), fl = new Path2D(), tm = G.time, wind = WX.wind;
  for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; var t = m.t[y * m.w + x]; if (t !== T.GRASS && t !== T.SWAMP) continue; if (m.objs[y * m.w + x] || m.b[y * m.w + x] === TR.B.TOWN) continue;
    var h = TR.hash(x, y, 41); if (h > 0.34) continue;
    var bx = x * ts - cam.x + (0.2 + h * 1.8) * ts, by = y * ts - cam.y + (0.35 + ((h * 131) % 1) * 0.55) * ts, sw = (Math.sin(tm * 1.8 + x * 0.6 + y * 0.4) * 1.6 + Math.sin(tm * 4.3 + x) * 0.5) * wind * z, P = h < 0.17 ? P1 : P2, bl = (4 + h * 10) * z;
    for (var i = -1; i <= 1; i++) { P.moveTo(bx + i * 2 * z, by); P.quadraticCurveTo(bx + i * 2.6 * z + sw * 0.4, by - bl * 0.6, bx + i * 3.2 * z + sw, by - bl * (i ? 0.8 : 1)); }
    if (h < 0.05 && t === T.GRASS) { fl.moveTo(bx + sw + 2.6 * z, by - bl); fl.arc(bx + sw + 1 * z, by - bl, 1.6 * z, 0, 7); }
  }
  ctx.lineWidth = 1.3 * z; ctx.lineCap = 'round'; ctx.strokeStyle = '#3f7a2e'; ctx.stroke(P1); ctx.strokeStyle = '#6fae4c'; ctx.stroke(P2);
  ctx.fillStyle = (Math.floor(G.time / 999) % 2) ? '#ffe066' : '#f4f0ff'; ctx.fill(fl);
}
function drawPrints(ts, z) {
  ctx.save(); G.fx.forEach(function (f) { if (f.k !== 'print') return; var a = f.life / f.max; ctx.globalAlpha = Math.min(1, a * 1.5) * (f.snow ? 0.35 : 0.25); ctx.fillStyle = f.snow ? '#6a88a8' : '#7a5a30'; ctx.beginPath(); ctx.ellipse(f.x * ts - cam.x, f.y * ts - cam.y, 1.6 * z, 2.4 * z, 0, 0, 7); ctx.fill(); }); ctx.restore();
}
var cloudImg = null, fogImg = null, fogTint = {};
function makeCloud() { var c = document.createElement('canvas'); c.width = 256; c.height = 160; var g = c.getContext('2d'), R = TR.rng(77); for (var i = 0; i < 14; i++) { var x = 50 + R() * 156, y = 40 + R() * 80, r = 26 + R() * 34, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } return c; }
function makeFog() { var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'), R = TR.rng(91); for (var i = 0; i < 40; i++) { var x = R() * 256, y = R() * 256, r = 20 + R() * 50; for (var ox = -256; ox <= 256; ox += 256) for (var oy = -256; oy <= 256; oy += 256) { var gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } } return c; }
function tintedFog(col) { if (fogTint[col]) return fogTint[col]; if (!fogImg) fogImg = makeFog(); var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'); g.drawImage(fogImg, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 256, 256); return (fogTint[col] = c); }
function fogLayer(img, alpha, sx, sy, scale) { var s = Math.round(256 * scale), ox = Math.floor(((sx % s) + s) % s), oy = Math.floor(((sy % s) + s) % s); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true; for (var y = -oy; y < H; y += s) for (var x = -ox; x < W; x += s) ctx.drawImage(img, x, y, s, s); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; }
function drawClouds(m, ts, z) {
  var night = TR.nightAmount(), a = (1 - night) * (WX.k === 'clear' ? 0.22 : 0.1); if (a < 0.02) return; if (!cloudImg) cloudImg = makeCloud();
  var span = m.w + 60; for (var i = 0; i < 9; i++) { var wx = ((i * 41.7 + G.time * 0.35 * (0.6 + WX.wind)) % span) - 30, wy = (i * 67.3) % m.h, cw = (12 + (i % 3) * 4) * ts, ch = cw * 0.62, sx = wx * ts - cam.x, sy = wy * ts - cam.y; if (sx > W || sy > H || sx + cw < 0 || sy + ch < 0) continue; ctx.globalAlpha = a; ctx.drawImage(cloudImg, sx, sy, cw, ch); }
  ctx.globalAlpha = 1;
}
/* weather: changes every few minutes and depends on where you are */
var WX = { k: 'clear', want: 'clear', a: 0, until: 40, wind: 0.6, drops: [], splash: [], flash: 0 };
TR.weather = WX;
function biomeHere(m) { var p = G.p; return m.kind === 'world' ? m.b[Math.floor(p.y) * m.w + Math.floor(p.x)] : -1; }
function updateWeather(dt, m) {
  var off = G.opts.fx === 'simple' || G.opts.weather === false;
  if (G.time > WX.until) {
    var b = biomeHere(m), r = Math.random(), next = 'clear';
    if (b === TR.B.SNOW) next = r < 0.35 ? 'snowstorm' : 'clear';
    else if (b === TR.B.ASH) next = r < 0.4 ? 'ashfall' : 'clear';
    else if (b === TR.B.SWAMP) next = r < 0.35 ? 'fog' : r < 0.6 ? 'rain' : 'clear';
    else if (b === TR.B.SAND) next = r < 0.12 ? 'rain' : 'clear';
    else if (b >= 0) next = r < 0.24 ? 'rain' : r < 0.32 ? 'storm' : r < 0.4 ? 'fog' : 'clear';
    WX.want = next; WX.until = G.time + 70 + Math.random() * 110;
  }
  if (off) { WX.a = 0; WX.k = 'clear'; WX.wind = 0.6; return; }
  var inside = m.kind !== 'world';
  if (WX.want !== WX.k || inside) { WX.a = Math.max(0, WX.a - dt * 0.35); if (WX.a <= 0 && !inside && WX.want !== WX.k) { WX.k = WX.want; var say = { rain: 'Rain starts to fall.', storm: 'Thunder rumbles. A storm is rolling in.', fog: 'A thick fog rolls in.', snowstorm: 'The wind picks up. A snowstorm is coming.', ashfall: 'Ash drifts down from the sky.' }[WX.k]; if (say) TR.msg(say, 'info'); } }
  else if (WX.k !== 'clear') WX.a = Math.min(1, WX.a + dt * 0.25);
  WX.wind = 0.6 + (WX.k === 'storm' ? 1.6 : WX.k === 'rain' || WX.k === 'snowstorm' ? 0.8 : 0) * WX.a;
}
function drawWeatherUnder(m, ts, z, dt) {
  if (m.kind !== 'world' || WX.a < 0.01) return; var k = WX.k, a = WX.a, b = biomeHere(m);
  if ((k === 'rain' || k === 'storm') && b === TR.B.SNOW) k = 'snowstorm';
  if (k === 'rain' || k === 'storm') {
    ctx.fillStyle = 'rgba(30,40,62,' + ((k === 'storm' ? 0.26 : 0.17) * a).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
    // ripples where drops land
    ctx.strokeStyle = 'rgba(210,225,245,.5)'; ctx.lineWidth = 1;
    for (var i = WX.splash.length - 1; i >= 0; i--) { var s = WX.splash[i]; s.t += dt; if (s.t > 0.35) { WX.splash.splice(i, 1); continue; } ctx.globalAlpha = (1 - s.t / 0.35) * a; ctx.beginPath(); ctx.ellipse(s.x, s.y, (1 + s.t * 14) * z, (0.5 + s.t * 6) * z, 0, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
  } else if (k === 'fog') { if (!fogImg) fogImg = makeFog(); ctx.fillStyle = 'rgba(200,210,215,' + (0.14 * a).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
  else if (k === 'snowstorm') { ctx.fillStyle = 'rgba(220,232,245,' + (0.16 * a).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
  else if (k === 'ashfall') { ctx.fillStyle = 'rgba(90,60,40,' + (0.14 * a).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
}
function drawWeatherOver(m, ts, z, dt) {
  if (m.kind !== 'world' || WX.a < 0.01) { WX.drops.length = 0; return; } var k = WX.k, a = WX.a, b = biomeHere(m);
  if ((k === 'rain' || k === 'storm') && b === TR.B.SNOW) k = 'snowstorm';
  var want = Math.round((k === 'storm' ? 220 : k === 'rain' ? 140 : k === 'snowstorm' ? 170 : k === 'ashfall' ? 70 : 0) * a), D = WX.drops, slant = WX.wind * 0.35;
  while (D.length < want) D.push({ x: Math.random() * (W + 200) - 100, y: Math.random() * H - H * 0.2, end: H * (0.1 + Math.random() * 0.95), v: 0.8 + Math.random() * 0.5, ph: Math.random() * 7 });
  if (D.length > want) D.length = want;
  if (k === 'rain' || k === 'storm') {
    var path = new Path2D(), sp = 900 * z, len = 14 * z;
    D.forEach(function (d) { d.y += sp * d.v * dt; d.x += sp * d.v * dt * slant; if (d.y > d.end) { if (WX.splash.length < 70) WX.splash.push({ x: d.x, y: d.y, t: 0 }); d.y = -20 - Math.random() * 60; d.x = Math.random() * (W + 200) - 100 - slant * 100; d.end = H * (0.1 + Math.random() * 0.95); } path.moveTo(d.x, d.y); path.lineTo(d.x - len * slant, d.y - len); });
    ctx.strokeStyle = 'rgba(190,210,235,' + (0.5 * a).toFixed(3) + ')'; ctx.lineWidth = 1.1 * z; ctx.stroke(path);
    if (k === 'storm') { if (Math.random() < dt * 0.06 * a && WX.flash <= 0) { WX.flash = 1; setTimeout(function () { TR.sfx('thunder'); }, 400 + Math.random() * 900); } if (WX.flash > 0) { ctx.fillStyle = 'rgba(235,240,255,' + (WX.flash * WX.flash * 0.55).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); WX.flash -= dt * 2.4; } }
  } else if (k === 'snowstorm' || k === 'ashfall') {
    var snow = k === 'snowstorm', spd = (snow ? 160 : 40) * z;
    ctx.fillStyle = snow ? '#ffffff' : '#9a8f88';
    D.forEach(function (d) { d.ph += dt; d.y += spd * d.v * dt; d.x += spd * d.v * dt * (snow ? slant * 2.2 : 0.3) + Math.sin(d.ph * 2) * 0.4; if (d.y > H + 10 || d.x > W + 110) { d.y = -10; d.x = Math.random() * (W + 200) - 200; } var sz = (snow ? 1.6 + d.v * 1.4 : 1.4 + d.v) * z; ctx.globalAlpha = a * (snow ? 0.85 : 0.7); ctx.fillRect(d.x, d.y, sz, sz); });
    ctx.globalAlpha = 1;
  }
  if (k === 'fog') { var fi = fogImg || (fogImg = makeFog()); fogLayer(fi, 0.55 * a, cam.x * 0.9 + G.time * 9, cam.y * 0.9, 2.2 * z); fogLayer(fi, 0.35 * a, cam.x * 1.1 - G.time * 5, cam.y * 1.1 + 80, 3 * z); }
}
var drips = [];
function drawDungeonMood(m, ts, z, dt, x0, y0, x1, y1) {
  var th = m.theme, col = th === 'frost' ? 'rgb(170,215,255)' : th === 'ember' ? 'rgb(255,110,50)' : th === 'hollow' ? 'rgb(150,200,120)' : 'rgb(170,175,195)';
  // low mist drifting over the floor
  fogLayer(tintedFog(col), th === 'ember' ? 0.12 : 0.18, cam.x + G.time * 6, cam.y - G.time * 2, 2.4 * z);
  if (th === 'ember') { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,60,10,' + (0.035 + Math.sin(G.time * 1.3) * 0.02).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  // water drips from the ceiling in the crypt and the hollow
  if ((th === 'crypt' || th === 'hollow') && drips.length < 6 && Math.random() < dt * 1.5) { var dx = x0 + Math.floor(Math.random() * (x1 - x0)), dy = y0 + Math.floor(Math.random() * (y1 - y0)); if (dx >= 0 && dy >= 0 && dx < m.w && dy < m.h && !TR.solidAt(m, dx, dy)) drips.push({ x: dx + 0.2 + Math.random() * 0.6, y: dy + 0.3 + Math.random() * 0.6, t: 0 }); }
  for (var i = drips.length - 1; i >= 0; i--) { var d = drips[i]; d.t += dt; var sx = d.x * ts - cam.x, sy = d.y * ts - cam.y; if (d.t < 0.45) { ctx.fillStyle = 'rgba(190,220,255,.8)'; ctx.fillRect(sx - 0.8 * z, sy - (1 - d.t / 0.45) * 40 * z, 1.6 * z, 3 * z); } else if (d.t < 1.1) { var rt = (d.t - 0.45) / 0.65; ctx.strokeStyle = 'rgba(190,220,255,' + (0.6 * (1 - rt)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(sx, sy, (1 + rt * 7) * z, (0.5 + rt * 3) * z, 0, 0, 7); ctx.stroke(); } else drips.splice(i, 1); }
}

function render() {
  var p = G.p, m = G.map; if (!p || !m) return;
  var z = cam.z = zoom(), ts = TS * z, now = performance.now(), dt = Math.min(0.05, (now - (render.last || now)) / 1000); render.last = now;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = m.kind === 'world' ? '#1f4f80' : '#07080a'; ctx.fillRect(0, 0, W, H);
  cam.x = Math.round(p.x * ts - W / 2); cam.y = Math.round(p.y * ts - H / 2);
  var x0 = Math.floor(cam.x / ts) - 1, y0 = Math.floor(cam.y / ts) - 1, x1 = Math.ceil((cam.x + W) / ts) + 1, y1 = Math.ceil((cam.y + H) / ts) + 2;
  var theme = m.theme, dung = m.kind !== 'world', cs = CH * ts, hq = G.opts.fx !== 'simple';
  TR.setArtHQ(hq); updateWeather(dt, m); var x, y;
  // ground
  for (var cy = Math.floor(y0 / CH); cy <= Math.floor(y1 / CH); cy++) for (var cx = Math.floor(x0 / CH); cx <= Math.floor(x1 / CH); cx++) {
    if (dung && (cx < 0 || cy < 0 || cx * CH >= m.w || cy * CH >= m.h)) continue;
    ctx.drawImage(chunk(m, cx, cy), Math.floor(cx * cs - cam.x), Math.floor(cy * cs - cam.y), Math.ceil(cs), Math.ceil(cs));
  }
  // water: moving ripples, sun glints and foam on the shore
  if (!dung) drawWater(m, ts, z, x0, y0, x1, y1);
  if (!dung && hq) drawTufts(m, ts, z, x0, y0, x1, y1);
  if (hq) drawPrints(ts, z);
  if (TR.groundFx) TR.groundFx(ctx, m, ts, z, cam, x0, y0, x1, y1);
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
  m.mobs.forEach(function (e) { if (e.hp > 0 && !e.duel && e.x * ts > cam.x - ts * 3 && e.x * ts < cam.x + W + ts * 3 && e.y * ts > cam.y - ts * 3 && e.y * ts < cam.y + H + ts * 3) ents.push({ y: e.y, f: function () { drawMob(e, ts, z); } }); });
  (m.npcs || []).forEach(function (n) { ents.push({ y: n.y, f: function () { drawNpc(n, ts, z); } }); });
  if (!p.dead) ents.push({ y: p.y, f: function () { drawPlayer(p, ts, z); } });
  if (TR.soc) TR.soc.ents(ents, ts, z, cam, ctx);
  if (TR.net && TR.net.on) TR.net.remotesOn(m.id).forEach(function (r) { ents.push({ y: r.y, f: function () { drawRemote(r, ts, z); } }); (r.pets || []).forEach(function (q) { ents.push({ y: q.y, f: function () { drawRemotePet(q, r, ts, z); } }); }); });
  tall.forEach(function (q) { ents.push({ y: q[1] + 0.85, f: function () { ctx.save(); ctx.translate(Math.floor(q[0] * ts - cam.x), Math.floor(q[1] * ts - cam.y)); ctx.scale(z, z); TR.drawObj(ctx, q[2], 0, 0, G.time, theme); ctx.restore(); } }); });
  if (!dung) for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) {
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; var tt = m.t[y * m.w + x]; if (!TR.TILE[tt].tree) continue;
    (function (x, y) { var spr = TR.treeSprite(TR.treeKindAt(m, x, y), (TR.hash(x, y, 9) * 4) | 0); ents.push({ y: y + 0.9, f: function () { var behind = p.y < y + 0.6 && p.y > y - 1.3 && Math.abs(p.x - x - 0.5) < 0.9; if (behind) ctx.globalAlpha = 0.55; if (hq) { var sw = Math.sin(G.time * 1.3 + x * 0.7 + y * 0.31) * 0.018 * WX.wind + Math.sin(G.time * 3.1 + x) * 0.006 * WX.wind; ctx.save(); ctx.translate(Math.floor(x * ts - cam.x + 16 * z), Math.floor(y * ts - cam.y + 32 * z)); ctx.transform(1, 0, sw, 1, 0, 0); ctx.drawImage(spr, -20 * z, -56 * z, Math.ceil(40 * z), Math.ceil(56 * z)); ctx.restore(); } else ctx.drawImage(spr, Math.floor(x * ts - cam.x - 4 * z), Math.floor(y * ts - cam.y - 24 * z), Math.ceil(40 * z), Math.ceil(56 * z)); ctx.globalAlpha = 1; } }); })(x, y);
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
  if (hq) { if (!dung) drawClouds(m, ts, z); drawWeatherUnder(m, ts, z, dt); if (dung) drawDungeonMood(m, ts, z, dt, x0, y0, x1, y1); }
  lighting(m, ts, z, x0 - 4, y0 - 4, x1 + 4, y1 + 4);
  drawAmbient(ts, z);
  if (hq) drawWeatherOver(m, ts, z, dt);
  // floating text and sparks
  ctx.textAlign = 'center';
  G.fx.forEach(function (f) {
    var a = Math.max(0, f.life / f.max), sx3 = f.x * ts - cam.x, sy3 = f.y * ts - cam.y;
    if (f.k === 'pt') { ctx.globalAlpha = a; ctx.fillStyle = f.c; ctx.fillRect(sx3, sy3, 3 * z, 3 * z); }
    else if (f.k === 'puff') { if (!hq) return; for (var pi = 0; pi < 6; pi++) { var pa = pi * 1.047 + f.r0, pd = (1 - a) * 0.6 * ts, pr2 = (3 + (1 - a) * 7) * z; ctx.globalAlpha = a * 0.55; ctx.fillStyle = pi % 2 ? f.c : '#e8e4dc'; ctx.beginPath(); ctx.arc(sx3 + Math.cos(pa) * pd, sy3 - 8 * z + Math.sin(pa) * pd * 0.6 - (1 - a) * 10 * z, pr2, 0, 7); ctx.fill(); } }
    else if (f.k === 'txt') { ctx.globalAlpha = Math.min(1, a * 2); ctx.font = '700 ' + Math.max(8, Math.round(13 * z * (f.sc || 1))) + 'px Lexend, system-ui, sans-serif'; ctx.lineWidth = (f.sc || 1) < 0.8 ? 2 : 3; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(f.t, sx3, sy3); ctx.fillStyle = f.c; ctx.fillText(f.t, sx3, sy3); }
  });
  ctx.globalAlpha = 1;
  // soft dark edges around the screen
  if (G.opts.fx !== 'simple') { var vk = W + 'x' + H; if (vk !== vigKey) { vigKey = vk; vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.32)'); } ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H); }
  // action bar over the player
  if (p.act) { var pr = p.act.kind === 'meditate' ? TR.clamp(p.mana / TR.maxMana(), 0, 1) : TR.clamp((G.now - p.act.start) / (p.act.until - p.act.start), 0, 1), bx = p.x * ts - cam.x - 16 * z, by = p.y * ts - cam.y - 30 * z; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx, by, 32 * z, 5 * z); ctx.fillStyle = p.act.kind === 'bandage' ? '#7dff9a' : p.act.kind === 'meditate' ? '#6fb6ff' : '#ffd34d'; ctx.fillRect(bx + z, by + z, (30 * z) * pr, 3 * z); }
  if (TR.ui) TR.ui.frame();
}
function hpBar(x, y, w, frac, col) { ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(x - w / 2, y, w, 5); ctx.fillStyle = col; ctx.fillRect(x - w / 2 + 1, y + 1, (w - 2) * TR.clamp(frac, 0, 1), 3); }
function drawMob(e, ts, z) {
  var sx = e.x * ts - cam.x, sy = e.y * ts - cam.y, M = e.M, mv = e.step !== e._ls; e._ls = e.step;
  if (M.glow) { var gr0 = (M.size || 0.8) * 30 * z * (1 + Math.sin(G.time * 3 + (e.sx || 0)) * 0.08), gg0 = ctx.createRadialGradient(sx, sy - 6 * z, 2, sx, sy - 6 * z, gr0); gg0.addColorStop(0, M.glow + 'aa'); gg0.addColorStop(1, M.glow + '00'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gg0; ctx.beginPath(); ctx.arc(sx, sy - 6 * z, gr0, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); TR.drawMonster(ctx, 0, 0, M, { dir: e.dir, step: e.step, time: G.time, hurt: e.hurtT, seed: (e.sx || 0) * 1.7 + (e.sy || 0), pet: e.pet, moving: mv, glow: G.map.kind !== 'world' || TR.nightAmount() > 0.35 }); ctx.restore();
  if (e.pet) { var ly = sy - (M.size || 0.8) * 24 * z - 12 * z; hpBar(sx, ly, 30 * z, e.hp / e.max, '#5ad06a'); ctx.font = '600 ' + Math.round(10 * z) + 'px Lexend, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText('♥ ' + e.petName, sx, ly - 3 * z); ctx.fillStyle = '#ffb0c8'; ctx.fillText('♥ ' + e.petName, sx, ly - 3 * z); return; }
  if (e.hp < e.max || e === G.target) hpBar(sx, sy - (M.size || 0.8) * 24 * z - 10 * z, (M.boss || M.guard ? 60 : 30) * z, e.hp / e.max, M.ag === 0 ? '#ffe066' : '#ff5a4a');
  if (e.poisonT > 0) { ctx.fillStyle = '#9bff5a'; ctx.fillRect(sx - 2, sy - (M.size || 0.8) * 24 * z - 16 * z, 4, 4); }
}
function drawNpc(n, ts, z) {
  var sx = n.x * ts - cam.x, sy = n.y * ts - cam.y, d = n.def, nls = n._ls; n._ls = n.step;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); TR.drawPerson(ctx, 0, 0, { skin: d.id === 'ilsa' ? '#b07a52' : d.id === 'morrow' ? '#8a5a3a' : '#d9a77a', hair: d.id === 'fenna' || d.id === 'morrow' ? '#d8d8d0' : d.id === 'tobin' ? '#c9702a' : '#5a3a24', tunic: d.col, hat: d.hat, dir: n.dir, step: n.step, time: G.time, seed: n.sx || 0, moving: n.step !== nls, bob: Math.sin(G.time * 2 + n.sx) * 0.5, scale: d.id === 'tobin' ? 0.82 : 1, helm: d.id === 'ilsa' ? '#9aa4ae' : undefined }); ctx.restore();
  if (Math.hypot(n.x - G.p.x, n.y - G.p.y) < 7) { ctx.font = '600 ' + Math.round(11 * z) + 'px Lexend, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(d.name, sx, sy - 26 * z); ctx.fillStyle = '#ffe9a8'; ctx.fillText(d.name, sx, sy - 26 * z); }
  var mk = d.role === 'folk' && TR.folkMark ? TR.folkMark(d.id) : ''; if (mk) { var by = sy - 40 * z + Math.sin(G.time * 4) * 2 * z; ctx.font = '700 ' + Math.round(20 * z) + 'px Fredoka, Lexend, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(mk, sx, by); ctx.fillStyle = mk === '?' ? '#7dff9a' : '#ffd34d'; ctx.fillText(mk, sx, by); }
}
function drawPlayer(p, ts, z) {
  var sx = p.x * ts - cam.x, sy = p.y * ts - cam.y;
  var lk = lookOf(p); lk.time = G.time; lk.moving = !!(G.keyMoved || p.path || (p.engage && Math.hypot(p.engage.x - p.x, p.engage.y - p.y) > 1.3)); if (!lk.moving) lk.bob = Math.sin(G.time * 2.2) * 0.6;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); TR.drawAvatar(ctx, lk, { ride: p.riding && p.mount, sail: p.sailing && p.boat ? p.boat.sail : 0, hidden: p.hidden, horse: p.mount, cart: TR.cartFx ? TR.cartFx() : 0 }); ctx.restore();
  if (p.swing > 0.05 && G.opts.fx !== 'simple' && !(p.eq.weapon && TR.GEAR[p.eq.weapon.g].bow)) { ctx.strokeStyle = 'rgba(255,255,255,' + (p.swing * 0.7).toFixed(2) + ')'; ctx.lineWidth = 3 * z; ctx.beginPath(); var d0 = p.dir > 0 ? 0 : Math.PI; ctx.arc(sx, sy - 4 * z, 17 * z, d0 - 1.1 + (1 - p.swing) * 0.8 * p.dir, d0 + 0.6 * p.dir, p.dir < 0); ctx.stroke(); }
  if (TR.net && TR.net.on && TR.net.mySay && G.now < TR.net.mySay.until) bubble(sx, sy - 34 * z, TR.net.mySay, z);
  if (p.buffs.ward > G.now) { ctx.strokeStyle = 'rgba(200,180,130,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy - 4 * z, 16 * z, 0, 7); ctx.stroke(); }
}
function bubble(x, y, s, z) {
  ctx.save(); var fs = Math.round((s.emo ? 20 : 12) * z); ctx.font = '600 ' + fs + 'px Lexend, system-ui, sans-serif'; ctx.textAlign = 'center';
  var w = ctx.measureText(s.t).width + 14 * z, h = fs + 10 * z, a = Math.min(1, (s.until - G.now) * 2);
  ctx.globalAlpha = a; ctx.fillStyle = 'rgba(255,252,240,.95)'; ctx.strokeStyle = 'rgba(60,40,20,.7)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h, w, h, 8 * z); else ctx.rect(x - w / 2, y - h, w, h); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 5 * z, y - 1); ctx.lineTo(x, y + 6 * z); ctx.lineTo(x + 5 * z, y - 1); ctx.fill();
  ctx.fillStyle = '#2a1a0a'; ctx.fillText(s.t, x, y - h / 2 + fs * 0.36); ctx.restore();
}
function drawRemote(r, ts, z) {
  var sx = r.x * ts - cam.x, sy = r.y * ts - cam.y, lk = r.lk || {};
  var o = { skin: lk.skin, hair: lk.hair, tunic: lk.tunic, race: lk.race, hs: lk.hs, beard: lk.beard, eye: lk.eye, legs: lk.legs, boots: lk.boots, armor: lk.armor, helm: lk.helm, hat: lk.hat, weapon: lk.weapon, wcol: lk.wcol, shield: lk.shield, dir: r.dir, back: r.back, step: r.step, moving: r.mv, swing: r.swing, hurt: r.hurtT, time: G.time, seed: r.x };
  ctx.save(); if (r.dead) ctx.globalAlpha = 0.35; ctx.translate(sx, sy); ctx.scale(z, z); TR.drawAvatar(ctx, o, { ride: r.rd, sail: r.sl, hidden: r.hd, horse: r.hc, cart: r.ct ? { lift: r.ct > 1 ? (r.ct - 1) : 0, spin: 0 } : 0 }); ctx.restore();
  ctx.font = '600 ' + Math.round(11 * z) + 'px Lexend, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)';
  var label = r.n + (r.dead ? ' (fallen)' : ''); ctx.strokeText(label, sx, sy - 30 * z); ctx.fillStyle = '#9fe0ff'; ctx.fillText(label, sx, sy - 30 * z);
  var tl = (r.gt ? '[' + r.gt + '] ' : '') + (r.ti || ''); if (tl) { var f0 = ctx.font; ctx.font = f0.replace(/\d+px/, function (m) { return Math.round(parseInt(m, 10) * 0.78) + 'px'; }); ctx.strokeText(tl, sx, sy - 40 * z); ctx.fillStyle = '#ffe29a'; ctx.fillText(tl, sx, sy - 40 * z); ctx.font = f0; }
  hpBar(sx, sy - 27 * z, 28 * z, r.hp / (r.mh || 1), '#5ad06a');
  if (r.swing > 0.05 && G.opts.fx !== 'simple' && !(lk.weapon && TR.GEAR[lk.weapon] && TR.GEAR[lk.weapon].bow)) { ctx.strokeStyle = 'rgba(255,255,255,' + (r.swing * 0.6).toFixed(2) + ')'; ctx.lineWidth = 3 * z; ctx.beginPath(); var d0 = r.dir > 0 ? 0 : Math.PI; ctx.arc(sx, sy - 4 * z, 17 * z, d0 - 1.1 + (1 - r.swing) * 0.8 * r.dir, d0 + 0.6 * r.dir, r.dir < 0); ctx.stroke(); }
  if (r.say && G.now < r.say.until) bubble(sx, sy - 40 * z, r.say, z);
}
function drawRemotePet(q, r, ts, z) {
  var sx = q.x * ts - cam.x, sy = q.y * ts - cam.y, M = TR.MONSTERS[q.id]; if (!M) return;
  ctx.save(); ctx.translate(sx, sy); ctx.scale(z, z); TR.drawMonster(ctx, 0, 0, M, { dir: q.dir, step: q.step, time: G.time, pet: true, seed: q.x }); ctx.restore();
  ctx.font = '600 ' + Math.round(10 * z) + 'px Lexend, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)';
  var ly = sy - (M.size || 0.8) * 24 * z - 8 * z; ctx.strokeText('♥ ' + q.name, sx, ly); ctx.fillStyle = '#ffb0c8'; ctx.fillText('♥ ' + q.name, sx, ly);
}
TR.drawPreview = function (c, look) {
  var g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.save(); g.translate(c.width / 2, c.height * 0.62); g.scale(3, 3);
  TR.setArtHQ(true); TR.drawPerson(g, 0, 0, { skin: look.skin, hair: look.hair, tunic: look.tunic, race: look.race, hs: look.hs, beard: look.beard, eye: look.eye, dir: 1, step: 0, moving: false, time: 0.5, weapon: look.weapon, wcol: '#c8763a', armor: look.armor });
  g.restore();
};

/* ---------------- loop ---------------- */
var last = 0, running = false;
function loop(t) {
  if (!running) return;
  var dt = Math.max(0, Math.min(0.05, (t - last) / 1000 || 0)); last = t;
  if (!G.paused) TR.update(dt);
  if (TR.net) TR.net.tick(dt);
  render();
  requestAnimationFrame(loop);
}
TR.run = function () { if (running) return; running = true; last = performance.now(); requestAnimationFrame(loop); };

/* ---------------- input ---------------- */
function screenToWorld(sx, sy) { var ts = TS * cam.z; return { x: (sx + cam.x) / ts, y: (sy + cam.y) / ts }; }
TR.screenToWorld = screenToWorld;
function walkTo(tx, ty, near, then) {
  var p = G.p; if (p.sailing) { p.engage = null; p.act = null; p.path = [{ x: tx + 0.5, y: ty + 0.5 }]; p.onArrive = null; return true; }
  var path = TR.findPath(G.map, p.x, p.y, tx, ty, 50, near || 0);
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
  else if (k === 'l' || k === 'L') TR.ui.toggle('journal');
  else if ((k === 'q' || k === 'Q') && TR.net && TR.net.on) TR.ui.toggle('say');
  else if (k === 'h' || k === 'H' || k === '?') TR.ui.toggle('help');
  else if (k === 't' || k === 'T') TR.tame();
  else if (k === 'g' || k === 'G') TR.meditate();
  else if (k === 'v' || k === 'V') TR.adv.ride();
  else if (k === 'n' || k === 'N') TR.adv.sail();
  else if (k === 'x' || k === 'X') TR.adv.hide();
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

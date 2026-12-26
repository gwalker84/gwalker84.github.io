/* Thistlereach: minecart rides. Four rail lines run out from Lanternhold through the tunnels of Undervale,
   with jumps over cracks and loop-the-loops. Each line ends at a set of diggings, and a deep line runs from
   each diggings up to a mine above (Frostfang Caverns, the Ember Deep, the Crystal Hollows and the Rootdeep
   Warren). The Deep Mine's top floor has a cart line straight down to Lanternhold. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, M = TR.MONSTERS, T = TR.T, X = TR.ex;
var RL = TR.rails = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function dun(id) { return TR.DUNGEONS.filter(function (d) { return d.id === id; })[0]; }
var UVID = 'deepmine-3', FARE = 15, LIFT = 10;
var LINES = [
  { id: 'n', name: 'North line', dig: 'North Diggings', d: [0, -1], mine: 'frost', feats: [['jump', 0.42], ['loop', 0.74]] },
  { id: 'e', name: 'East line', dig: 'East Diggings', d: [1, 0], mine: 'ember', feats: [['loop', 0.3], ['jump', 0.66]] },
  { id: 's', name: 'South line', dig: 'South Diggings', d: [0, 1], mine: 'crystal', feats: [['jump', 0.33], ['jump', 0.7]] },
  { id: 'w', name: 'West line', dig: 'West Diggings', d: [-1, 0], mine: 'rootdeep', feats: [['loop', 0.36], ['jump', 0.68]] }
].filter(function (L) { return !!dun(L.mine); });
RL.LINES = LINES;
function lineOf(id) { return LINES.filter(function (L) { return L.id === id; })[0]; }
function mineLine(dunId) { return LINES.filter(function (L) { return L.mine === dunId; })[0]; }
function mineName(L) { var D = dun(L.mine); return D ? D.name : L.mine; }

/* ---------------- building the rails in Undervale ---------------- */
function floorAt(m, x, y) { if (x < 1 || y < 1 || x >= m.w - 1 || y >= m.h - 1) return false; var t = m.t[y * m.w + x]; return t === T.CFLOOR || t === T.COBBLE; }
function clearOn(m, x, y) {
  var i = y * m.w + x, o = m.objs[i]; if (!o) return;
  if (o.k === 'stairs' || o.k === 'entrance') return;
  delete m.objs[i];
  if (o.k === 'chest') { for (var r = 2; r <= 4; r++) for (var yy = y - r; yy <= y + r; yy++) for (var xx = x - r; xx <= x + r; xx++) { var j = yy * m.w + xx; if (floorAt(m, xx, yy) && !m.objs[j] && !(m.railAt && m.railAt[j])) { m.objs[j] = o; return; } } }
}
function placeStop(m, cands, o) {
  for (var k = 0; k < cands.length; k++) { var c = cands[k], j = c[1] * m.w + c[0]; if (floorAt(m, c[0], c[1]) && !m.objs[j] && !m.railAt[j]) { m.objs[j] = o; return { x: c[0], y: c[1] }; } }
  return null;
}
function buildRails(m) {
  var C = m.city; if (!C || m.rails) return;
  var cx = C.x + 13, cy = C.y + 9;
  var gates = { n: [cx, C.y], s: [cx, C.y + C.h - 1], w: [C.x, cy], e: [C.x + C.w - 1, cy] };
  m.rails = []; m.railAt = {}; m.cartStops = {};
  LINES.forEach(function (L) {
    var g = gates[L.id], dx = L.d[0], dy = L.d[1], pts = [];
    for (var k = -3; k < 80; k++) { var x = g[0] + dx * k, y = g[1] + dy * k; if (!floorAt(m, x, y)) break; pts.push({ x: x, y: y }); }
    if (pts.length < 24) return;
    var n = pts.length - 1, out0 = 4, feats = [];
    L.feats.forEach(function (f) {
      var i = out0 + Math.round(f[1] * (n - out0 - 6));
      if (f[0] === 'jump') feats.push({ k: 'jump', i0: i, i1: i + 3 }); else feats.push({ k: 'loop', i: i });
    });
    var line = { id: L.id, pts: pts, feats: feats };
    pts.forEach(function (q, i) { m.railAt[q.y * m.w + q.x] = { line: L.id, i: i }; });
    pts.forEach(function (q) { clearOn(m, q.x, q.y); });
    var px = -dy, py = dx, s = pts[0], e = pts[n];
    var a = placeStop(m, [[s.x + px, s.y + py], [s.x - px, s.y - py], [pts[1].x + px, pts[1].y + py], [pts[1].x - px, pts[1].y - py]], { k: 'cartstop', solid: 1, line: L.id, end: 'a', name: 'Lanternhold Station: ' + L.name });
    var bc = []; for (var b = 0; b < 4; b++) { var q2 = pts[n - b]; bc.push([q2.x + px, q2.y + py], [q2.x - px, q2.y - py]); }
    var bb = placeStop(m, bc, { k: 'cartstop', solid: 1, line: L.id, end: 'b', name: L.dig + ' station' });
    if (!a || !bb) return;
    m.rails.push(line);
    m.cartStops[L.id] = { a: { x: s.x + 0.5, y: s.y + 0.5, sx: a.x, sy: a.y }, b: { x: e.x + 0.5, y: e.y + 0.5, sx: bb.x, sy: bb.y } };
  });
}
function addSurfaceStop(m, dunId) {
  if (!m || !m.start || m.cartSurf) return;
  var sx = Math.floor(m.start.x), sy = Math.floor(m.start.y), W = m.w;
  for (var r = 1; r <= 6; r++) for (var yy = sy - r; yy <= sy + r; yy++) for (var xx = sx - r; xx <= sx + r; xx++) {
    if (Math.max(Math.abs(xx - sx), Math.abs(yy - sy)) !== r) continue;
    if (xx < 1 || yy < 1 || xx >= W - 1 || yy >= m.h - 1) continue;
    var j = yy * W + xx; if (m.objs[j] || TR.solidAt(m, xx, yy) || TR.TILE[m.t[j]].stairs) continue;
    if (TR.solidAt(m, xx, yy + 1)) continue;
    m.objs[j] = { k: 'cartstop', solid: 1, surf: dunId, name: dunId === 'deepmine' ? 'Cart line down to Lanternhold' : 'Deep line down to Undervale' };
    m.cartSurf = { x: xx, y: yy, bx: xx + 0.5, by: yy + 1.5 };
    return;
  }
}
var baseMake = TR.makeDungeon;
TR.makeDungeon = function (id, floor) {
  var m = baseMake.apply(this, arguments);
  try {
    if (m && m.id === UVID) buildRails(m);
    else if (m && floor === 1 && (id === 'deepmine' || mineLine(id))) addSurfaceStop(m, id);
  } catch (x) { if (window.console) console.warn('rails', x); }
  return m;
};

/* ---------------- riding ---------------- */
var RIDE = null;   // { legs: [...], leg: {...}, fx: {...} }
TR.onCart = function () { return !!RIDE; };
TR.cartFx = function () { return RIDE && RIDE.fx && !RIDE.deep ? RIDE.fx : 0; };
RL.riding = function () { return RIDE; };
function railPath(m, lineId, dir) {
  var ln = (m.rails || []).filter(function (l) { return l.id === lineId; })[0]; if (!ln) return null;
  var n = ln.pts.length - 1, pts = ln.pts.map(function (q) { return { x: q.x + 0.5, y: q.y + 0.5 }; }), feats;
  if (dir > 0) feats = ln.feats.map(function (f) { return Object.assign({}, f); });
  else { pts.reverse(); feats = ln.feats.map(function (f) { return f.k === 'jump' ? { k: 'jump', i0: n - f.i1, i1: n - f.i0 } : { k: 'loop', i: n - f.i }; }); }
  return { pts: pts, feats: feats, n: n };
}
function posAt(P, s) { var i = Math.max(0, Math.min(P.n - 1, Math.floor(s))), f = Math.min(1, s - i), a = P.pts[i], b = P.pts[i + 1] || a; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, dx: b.x - a.x, dy: b.y - a.y }; }
function startRide(legs) {
  var p = G.p; if (RIDE || p.dead) return;
  if (p.riding) { p.riding = false; }
  p.hidden = false; p.path = null; p.engage = null; p.act = null; G.target = null;
  RIDE = { legs: legs.slice(), fx: { lift: 0, spin: 0, xoff: 0 } };
  p.cartRides = (p.cartRides || 0) + 1;
  TR.sfx && TR.sfx('door');
  nextLeg();
}
function nextLeg() {
  var leg = RIDE.legs.shift();
  if (!leg) { endRide(); return; }
  RIDE.leg = leg; RIDE.deep = leg.t === 'deep';
  if (leg.t === 'local') {
    var m = G.map, P = railPath(m, leg.line, leg.dir); if (!P) { endRide(); return; }
    leg.P = P; leg.s = 0; leg.v = 1.5; leg.loop = null; leg.done = {};
    G.p.x = P.pts[0].x; G.p.y = P.pts[0].y;
    var L = lineOf(leg.line); G.p.cartLines = G.p.cartLines || {}; G.p.cartLines[leg.line] = 1;
    msg('🚃 You climb into a cart on the ' + L.name + (leg.dir > 0 ? ' toward ' + L.dig : ' toward Lanternhold') + '. Hold on!', 'info');
  } else deepRide(leg);
}
function endRide() {
  var p = G.p; RIDE = null;
  if (TR.pets) TR.pets().forEach(function (e) { if (!e.mode || e.mode === 'follow') { e.x = p.x + (Math.random() - 0.5); e.y = p.y + 0.6; e.path = null; } });
  TR.ui && TR.ui.dirty && TR.ui.dirty(); TR.save && TR.save();
}
function stepOff(m, stop) {
  var p = G.p; if (!stop) return;
  var c = TR.clearSpot ? TR.clearSpot(m, stop.sx + 0.5, stop.sy + 1.5, 3) : null;
  // stay on the rail end, which is always open floor, unless a spot by the station is open
  if (c && Math.hypot(c.x - stop.x, c.y - stop.y) < 2.5) { p.x = c.x; p.y = c.y; }
}
function tickLocal(leg, dt) {
  var p = G.p, P = leg.P, fx = RIDE.fx, Lid = leg.line;
  if (leg.loop) {
    leg.loop.t += dt; var u = Math.min(1, leg.loop.t / 1.25), th = u * Math.PI * 2, R = 34;
    fx.lift = R * (1 - Math.cos(th)); fx.xoff = Math.sin(th) * R * 0.5; fx.spin = -th * (P.pts[1].x - P.pts[0].x < 0 ? -1 : 1);
    if (u >= 1) { leg.loop = null; fx.lift = 0; fx.xoff = 0; fx.spin = 0; leg.v = 7; G.p.cartLoops = (G.p.cartLoops || 0) + 1; TR.floatText(p.x, p.y - 1.4, 'Loop!', '#ffd34d'); }
    return;
  }
  var vmax = 9, n = P.n, s = leg.s;
  leg.v = Math.min(vmax, leg.v + dt * 5, 1.2 + (n - s) * 1.4);
  var s2 = Math.min(n, s + leg.v * dt);
  // features
  for (var k = 0; k < P.feats.length; k++) {
    var f = P.feats[k];
    if (f.k === 'loop' && !leg.done[k] && s < f.i && s2 >= f.i) { leg.done[k] = 1; s2 = f.i; leg.loop = { t: 0 }; TR.sfx && TR.sfx('spell'); }
  }
  leg.s = s2;
  var q = posAt(P, s2); p.x = q.x; p.y = q.y; if (Math.abs(q.dx) > 0.2) p.dir = q.dx > 0 ? 1 : -1; p.back = q.dy < -0.5; p.step += dt * 8;
  fx.lift = 0; fx.spin = 0; fx.xoff = 0;
  P.feats.forEach(function (f, k2) {
    if (f.k !== 'jump') return;
    if (s2 > f.i0 && s2 < f.i1) { var u = (s2 - f.i0) / (f.i1 - f.i0); fx.lift = 4 * 30 * u * (1 - u); fx.spin = (u - 0.5) * 0.5 * p.dir; if (!leg.done['j' + k2]) { leg.done['j' + k2] = 1; TR.sfx && TR.sfx('bow'); } }
    else if (s2 >= f.i1 && leg.done['j' + k2] === 1) { leg.done['j' + k2] = 2; G.p.cartJumps = (G.p.cartJumps || 0) + 1; TR.floatText(p.x, p.y - 1.2, 'Jump!', '#9fe0ff'); if (TR.dustAt) { TR.dustAt(p.x, p.y); TR.dustAt(p.x, p.y); } }
  });
  if (TR.dustAt && leg.v > 6 && Math.random() < dt * 6) TR.dustAt(p.x, p.y + 0.2);
  if (s2 >= n) {
    var st = G.map.cartStops && G.map.cartStops[Lid];
    var L = lineOf(Lid); msg('🚃 The cart rolls to a stop at ' + (leg.dir > 0 ? L.dig : 'Lanternhold') + '.', 'info');
    if (!RIDE.legs.length) stepOff(G.map, st && (leg.dir > 0 ? st.b : st.a));
    nextLeg();
  }
}
var baseUpd = TR.update;
TR.update = function (dt) {
  if (!RIDE) return baseUpd.apply(this, arguments);
  var p = G.p;
  if (p.dead) { RIDE = null; return baseUpd.apply(this, arguments); }
  if (RIDE.leg && RIDE.leg.t === 'local') tickLocal(RIDE.leg, dt);
  var K = G.keys, J = G.joy; G.keys = {}; G.joy = { x: 0, y: 0 }; p.path = null; p.engage = null;
  try { return baseUpd.apply(this, arguments); } finally { G.keys = K; G.joy = J; }
};

/* ---------------- the deep line: a short ride scene between maps ---------------- */
function arriveAt(dest) {
  var p = G.p;
  if (dest.map === UVID) {
    var m = TR.getMap(UVID), st = m.cartStops && m.cartStops[dest.line], e = st && st[dest.end];
    if (!e) { var d0 = m.start; TR.enterMap(UVID, d0.x, d0.y); return; }
    TR.enterMap(UVID, e.x, e.y);
  } else {
    var dm = TR.getMap(dest.map), s = dm.cartSurf;
    if (s) TR.enterMap(dest.map, s.bx, s.by); else TR.enterMap(dest.map, dm.start.x, dm.start.y);
  }
}
function deepRide(leg) {
  var p = G.p, cv = document.createElement('canvas'), simple = G.opts && G.opts.fx === 'simple';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:9999;pointer-events:none;background:#07060a';
  document.body.appendChild(cv);
  var dpr = Math.min(2, window.devicePixelRatio || 1), W, H;
  function fit() { W = window.innerWidth; H = window.innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  fit();
  var g = cv.getContext('2d'), t0 = performance.now(), DUR = simple ? 2200 : 5600, look = TR.lookOf ? TR.lookOf(p) : {};
  var live = document.getElementById('srlive') || document.querySelector('[aria-live]'); if (live) live.textContent = 'Riding the deep line to ' + leg.label + '.';
  msg('🚃 The cart drops into the deep line toward ' + leg.label + '...', 'info');
  // the track in scene units: flat, ramp, a jump over a gap, flat, a loop, then flat
  var GY = 0, R = 115;
  function course(d) {
    // d: distance along the course; returns {x, y, a} with y up as negative
    if (d < 420) return { x: d, y: GY, a: 0 };
    if (d < 520) { var u = (d - 420) / 100; return { x: d, y: GY - u * 36, a: -0.35 }; }
    if (d < 760) { var v = (d - 520) / 240; return { x: d, y: GY - 36 - 90 * v + 126 * v * v, a: Math.atan2(-90 + 252 * v, 240) }; }
    if (d < 1000) return { x: d, y: GY, a: 0 };
    var L = 2 * Math.PI * R;
    if (d < 1000 + L) { var th = (d - 1000) / R; return { x: 1000 + Math.sin(th) * R, y: GY - R + Math.cos(th) * R, a: -th }; }
    var d2 = d - L; return { x: d2, y: GY, a: 0 };
  }
  var TOTAL = 1000 + 2 * Math.PI * R + 700, jumped = false, looped = false;
  function frame(now) {
    var u = Math.min(1, (now - t0) / DUR);
    if (W !== window.innerWidth || H !== window.innerHeight) fit();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var sk = Math.max(0.55, Math.min(1.3, Math.min(W / 900, H / 520)));
    var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0b0a12'); bg.addColorStop(0.6, '#1a1520'); bg.addColorStop(1, '#0a080c'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    var eased = u;
    var d = simple ? u * 420 : Math.min(TOTAL, eased * TOTAL), c = course(d);
    var camx = c.x - W * 0.38 / sk, groundY = H * 0.68 / sk;
    g.save(); g.scale(sk, sk);
    // rock layers moving at different speeds
    for (var layer = 0; layer < 3; layer++) {
      var sp = 0.25 + layer * 0.25, col = ['#1e1a26', '#28212e', '#332936'][layer]; g.fillStyle = col; g.beginPath(); g.moveTo(-10, 0);
      for (var x = -40; x < W / sk + 80; x += 40) { var wx = x + camx * sp; g.lineTo(x - (wx % 40), 40 + layer * 30 + Math.sin(wx * 0.013 + layer) * 22 + Math.sin(wx * 0.041) * 9); }
      g.lineTo(W / sk + 80, 0); g.closePath(); g.fill();
    }
    // glowing crystals and lanterns going by
    for (var k = 0; k < 14; k++) { var lx = ((k * 173 - camx * 0.85) % (W / sk + 200) + (W / sk + 200)) % (W / sk + 200) - 100, ly = 90 + (k * 53) % 120; g.globalAlpha = 0.5 + 0.3 * Math.sin(now / 300 + k); g.fillStyle = k % 3 ? '#7fd8ff' : '#ffd27a'; g.beginPath(); g.moveTo(lx, ly - 7); g.lineTo(lx + 4, ly); g.lineTo(lx, ly + 7); g.lineTo(lx - 4, ly); g.fill(); }
    g.globalAlpha = 1;
    g.translate(-camx, groundY);
    // floor and the gap
    g.fillStyle = '#16121a'; g.fillRect(camx - 20, 4, W / sk + 60, 400);
    g.fillStyle = '#050407'; g.fillRect(560, 2, 170, 400);
    // rails
    g.strokeStyle = '#8a8f9a'; g.lineWidth = 3; g.beginPath();
    for (var dd = Math.max(0, d - 600); dd < Math.min(TOTAL, d + 1400); dd += 6) { if (dd > 525 && dd < 755) { g.stroke(); g.beginPath(); continue; } if (dd > 1000 && dd < 1000 + 2 * Math.PI * R) continue; var q = course(dd); g.lineTo(q.x, q.y + 1); }
    g.stroke();
    g.beginPath(); g.arc(1000, GY - R, R + 1, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#5a4030'; g.lineWidth = 3; for (var tx = Math.floor((camx - 20) / 24) * 24; tx < camx + W / sk + 40; tx += 24) { if (tx > 520 && tx < 760) continue; var tq = course(tx); if (tx < 420 || tx >= 760) { g.beginPath(); g.moveTo(tx - 6, GY + 4); g.lineTo(tx + 6, GY + 4); g.stroke(); } }
    g.fillStyle = '#4a3a2e'; g.fillRect(996, GY - 2 * R, 8, 2 * R + 4); g.fillRect(970, GY - 4, 60, 8);
    // the cart
    g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.scale(1.9, 1.9); g.translate(0, -13);
    if (TR.drawPerson) TR.drawPerson(g, 0, -9, Object.assign({}, look, { dir: 1, moving: false, time: now / 1000 }));
    drawCartBody(g, 1);
    g.restore();
    if (!jumped && d > 520) { jumped = true; TR.sfx && TR.sfx('bow'); }
    if (!looped && d > 1000) { looped = true; TR.sfx && TR.sfx('spell'); }
    g.restore();
    // title
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 18, W, 40); g.fillStyle = '#ffe29a'; g.font = '600 18px Lexend, system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('🚃 ' + leg.title, W / 2, 44);
    if (u > 0.85) { g.fillStyle = 'rgba(0,0,0,' + ((u - 0.85) / 0.15).toFixed(2) + ')'; g.fillRect(0, 0, W, H); }
    if (u < 1) { requestAnimationFrame(frame); return; }
    cv.remove();
    if (leg.mine) { G.p.cartDeep = G.p.cartDeep || {}; G.p.cartDeep[leg.mine] = 1; }
    arriveAt(leg.to);
    TR.sfx && TR.sfx('door');
    msg('🚃 The cart rolls out at ' + leg.label + '.', 'info');
    nextLeg();
  }
  requestAnimationFrame(frame);
}

/* ---------------- drawing ---------------- */
function drawCartBody(g, big) {
  g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(-13, -3); g.lineTo(13, -3); g.lineTo(11, 9); g.lineTo(-11, 9); g.closePath(); g.fill();
  g.fillStyle = '#7a5232'; g.fillRect(-13, -4, 26, 3);
  g.fillStyle = '#9aa0aa'; g.fillRect(-12, 1, 24, 1.5); g.fillRect(-11, 6, 22, 1.5); g.fillRect(-7, -3, 1.5, 12); g.fillRect(5.5, -3, 1.5, 12);
  g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(-7, 10, 3, 0, 7); g.arc(7, 10, 3, 0, 7); g.fill();
  g.fillStyle = '#8a8f9a'; g.beginPath(); g.arc(-7, 10, 1.2, 0, 7); g.arc(7, 10, 1.2, 0, 7); g.fill();
}
var baseAv = TR.drawAvatar;
TR.drawAvatar = function (g, o, st) {
  if (!st || !st.cart) return baseAv.apply(this, arguments);
  var c = st.cart, lift = c.lift || 0, a0 = g.globalAlpha;
  // shadow stays on the ground
  g.fillStyle = 'rgba(0,0,0,' + Math.max(0.12, 0.35 - lift / 200).toFixed(2) + ')'; g.beginPath(); g.ellipse(c.xoff || 0, 12, 13 - Math.min(6, lift / 10), 4, 0, 0, 7); g.fill();
  g.save(); g.translate(c.xoff || 0, -lift); g.translate(0, 4); g.rotate(c.spin || 0); g.translate(0, -4);
  TR.drawPerson(g, 0, -9, Object.assign({}, o, { moving: false, bob: 0 }));
  drawCartBody(g);
  g.restore(); g.globalAlpha = a0;
};
TR.groundFx = function (ctx, m, ts, z, cam, x0, y0, x1, y1) {
  if (!m.rails || !m.rails.length) return;
  var t = G.time;
  m.rails.forEach(function (ln) {
    var pts = ln.pts, n = pts.length - 1, gaps = {}, ramps = {};
    ln.feats.forEach(function (f) { if (f.k === 'jump') { gaps[f.i0 + 1] = gaps[f.i0 + 2] = 1; ramps[f.i0] = 1; ramps[f.i1] = -1; } });
    var horiz = pts[1].y === pts[0].y;
    for (var i = 0; i <= n; i++) {
      var q = pts[i]; if (q.x < x0 - 2 || q.x > x1 + 2 || q.y < y0 - 2 || q.y > y1 + 2) continue;
      var sx = q.x * ts - cam.x, sy = q.y * ts - cam.y, c = ts / 2;
      if (gaps[i]) {
        ctx.fillStyle = '#050407'; ctx.beginPath();
        if (horiz) ctx.ellipse(sx + c, sy + c, c * 1.05, c * 0.95, 0, 0, 7); else ctx.ellipse(sx + c, sy + c, c * 0.95, c * 1.05, 0, 0, 7);
        ctx.fill(); ctx.strokeStyle = 'rgba(255,120,60,.18)'; ctx.lineWidth = 1.5 * z; ctx.stroke(); continue;
      }
      // sleepers
      ctx.fillStyle = '#4a3424';
      for (var k = 0; k < 2; k++) { var o2 = (k + 0.25) * ts / 2; if (horiz) ctx.fillRect(sx + o2, sy + c - 10 * z, 4 * z, 20 * z); else ctx.fillRect(sx + c - 10 * z, sy + o2, 20 * z, 4 * z); }
      // rails
      ctx.fillStyle = '#9aa0aa';
      if (horiz) { ctx.fillRect(sx, sy + c - 7 * z, ts, 2 * z); ctx.fillRect(sx, sy + c + 5 * z, ts, 2 * z); }
      else { ctx.fillRect(sx + c - 7 * z, sy, 2 * z, ts); ctx.fillRect(sx + c + 5 * z, sy, 2 * z, ts); }
      if (ramps[i]) { ctx.fillStyle = 'rgba(122,82,50,.85)'; ctx.beginPath(); if (horiz) { ctx.moveTo(sx + 4 * z, sy + c - 9 * z); ctx.lineTo(sx + ts - 4 * z, sy + c - 9 * z); ctx.lineTo(sx + c, sy + c + 9 * z); } else { ctx.moveTo(sx + c - 9 * z, sy + 4 * z); ctx.lineTo(sx + c + 9 * z, sy + 4 * z); ctx.lineTo(sx + c, sy + ts - 4 * z); } ctx.closePath(); ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1; }
      if (i === 0 || i === n) { ctx.fillStyle = '#7a5232'; if (horiz) ctx.fillRect(sx + (i === 0 ? 0 : ts - 5 * z) + ((pts[1].x > pts[0].x) === (i === 0) ? 0 : 0), sy + c - 9 * z, 5 * z, 18 * z); else ctx.fillRect(sx + c - 9 * z, sy + (i === 0 ? 0 : ts - 5 * z), 18 * z, 5 * z); }
    }
    // loops stand up off the track
    ln.feats.forEach(function (f) {
      if (f.k !== 'loop') return; var q = pts[f.i]; if (q.x < x0 - 3 || q.x > x1 + 3 || q.y < y0 - 3 || q.y > y1 + 4) return;
      var sx = (q.x + 0.5) * ts - cam.x, sy = (q.y + 0.5) * ts - cam.y + 4 * z, R = 34 * z;
      ctx.strokeStyle = '#4a3424'; ctx.lineWidth = 3 * z; ctx.beginPath(); ctx.moveTo(sx - R * 0.5, sy); ctx.lineTo(sx - R * 0.55, sy - R); ctx.moveTo(sx + R * 0.5, sy); ctx.lineTo(sx + R * 0.55, sy - R); ctx.stroke();
      ctx.strokeStyle = '#9aa0aa'; ctx.lineWidth = 2.5 * z; ctx.beginPath(); ctx.ellipse(sx, sy - R, R * 0.5, R, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,154,' + (0.25 + 0.15 * Math.sin(t * 3)).toFixed(2) + ')'; ctx.lineWidth = 1 * z; ctx.beginPath(); ctx.ellipse(sx, sy - R, R * 0.5 - 3 * z, R - 3 * z, 0, 0, 7); ctx.stroke();
    });
  });
};
var baseDraw = TR.drawObj;
TR.drawObj = function (g, o, x, y, time) {
  if (!o || o.k !== 'cartstop') return baseDraw.apply(this, arguments);
  var gl = (Math.sin((time || 0) * 2.4) + 1) / 2;
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 16, y + 28, 12, 4, 0, 0, 7); g.fill();
  g.fillStyle = '#5a3a22'; g.fillRect(x + 14, y - 4, 4, 32);
  g.fillStyle = '#7a5232'; g.fillRect(x + 3, y - 4, 26, 14); g.strokeStyle = '#3a2414'; g.lineWidth = 1; g.strokeRect(x + 3.5, y - 3.5, 25, 13);
  g.save(); g.translate(x + 16, y + 3); g.scale(0.42, 0.42); drawCartBody(g); g.restore();
  g.fillStyle = '#2a2a30'; g.fillRect(x + 22, y - 12, 6, 7); g.fillStyle = 'rgba(255,210,120,' + (0.6 + gl * 0.4).toFixed(2) + ')'; g.fillRect(x + 23, y - 11, 4, 5);
  g.fillStyle = 'rgba(255,210,120,' + (0.08 + gl * 0.08).toFixed(2) + ')'; g.beginPath(); g.arc(x + 25, y - 8, 10, 0, 7); g.fill();
};

/* ---------------- stations: where you can go ---------------- */
var CUR = null;
function options(o) {
  var p = G.p, l = [], m = G.map;
  if (o.surf) {
    if (o.surf === 'deepmine') l.push({ label: 'Ride down to Lanternhold', fare: LIFT, legs: [{ t: 'deep', to: { map: UVID, line: 'n', end: 'a' }, label: 'Lanternhold', title: 'Down the cart line to Lanternhold' }] });
    else {
      var L = mineLine(o.surf); if (!L) return l;
      l.push({ label: 'Ride down to ' + L.dig + ' in Undervale', fare: FARE, legs: [{ t: 'deep', to: { map: UVID, line: L.id, end: 'b' }, label: L.dig, title: 'The deep line down to ' + L.dig, mine: L.mine }] });
      l.push({ label: 'Ride all the way to Lanternhold', fare: FARE, legs: [{ t: 'deep', to: { map: UVID, line: L.id, end: 'b' }, label: L.dig, title: 'The deep line down to ' + L.dig, mine: L.mine }, { t: 'local', line: L.id, dir: -1 }] });
    }
    return l;
  }
  var L2 = lineOf(o.line); if (!L2 || !m.cartStops || !m.cartStops[o.line]) return l;
  if (o.end === 'a') {
    l.push({ label: 'Ride the ' + L2.name + ' to ' + L2.dig, fare: 0, legs: [{ t: 'local', line: L2.id, dir: 1 }] });
    l.push({ label: 'Ride through to ' + mineName(L2), fare: FARE, legs: [{ t: 'local', line: L2.id, dir: 1 }, { t: 'deep', to: { map: L2.mine + '-1' }, label: mineName(L2), title: 'The deep line up to ' + mineName(L2), mine: L2.mine }] });
    l.push({ label: 'Ride up to The Deep Mine', fare: LIFT, legs: [{ t: 'deep', to: { map: 'deepmine-1' }, label: 'The Deep Mine', title: 'Up the cart line to The Deep Mine' }] });
  } else {
    l.push({ label: 'Ride back to Lanternhold', fare: 0, legs: [{ t: 'local', line: L2.id, dir: -1 }] });
    l.push({ label: 'Take the deep line up to ' + mineName(L2), fare: FARE, legs: [{ t: 'deep', to: { map: L2.mine + '-1' }, label: mineName(L2), title: 'The deep line up to ' + mineName(L2), mine: L2.mine }] });
  }
  return l;
}
function stationHtml() {
  var o = CUR, p = G.p; if (!o) return '<p class="mut">Walk up to a cart station to ride.</p>';
  var h = '<p class="small">' + esc(o.name) + '.</p>';
  if (o.surf && !p.uwSeen) return h + '<p>This cart line runs far down to Undervale, the cavern realm under the world. Find your way to the city of Lanternhold through the bottom of The Deep Mine first, and the line opens for you.</p>';
  var l = options(o);
  if (!l.length) return h + '<p class="mut">The line is closed for repairs.</p>';
  h += '<div class="list">' + l.map(function (q, i) { var can = !q.fare || p.gold >= q.fare; return '<div class="rec"><span class="ic">🚃</span><div class="grow"><b>' + esc(q.label) + '</b><br><small class="mut">' + (q.fare ? q.fare + ' gold' : 'Free') + '</small></div><button data-act="cartgo" data-v="' + i + '" data-fk="cg' + i + '"' + (can ? '' : ' disabled') + '>Ride</button></div>'; }).join('') + '</div>';
  h += '<p class="small mut">Carts are safe: nothing can hurt you while you ride. Hold on for the jumps and loops! Pets that follow you come along.</p>';
  var cl = Object.keys(p.cartLines || {}).length, cd = Object.keys(p.cartDeep || {}).length;
  h += '<p class="small mut">Undervale lines ridden: ' + cl + ' of ' + LINES.length + ' · Deep lines ridden: ' + cd + ' of ' + LINES.length + '.</p>';
  return h;
}
function go(i) {
  var o = CUR, p = G.p; if (!o || RIDE) return;
  if (o.surf && !p.uwSeen) return;
  var q = options(o)[i]; if (!q) return;
  if (q.fare && p.gold < q.fare) { msg('You need ' + q.fare + ' gold for that ride.', 'warn'); return; }
  if (q.fare) { p.gold -= q.fare; msg('You pay ' + q.fare + ' gold for the ride.', 'info'); }
  TR.ui && TR.ui.close && TR.ui.close();
  startRide(q.legs);
}
RL.go = go; RL.options = options; RL.setStop = function (o) { CUR = o; };
var baseInteract = TR.interactObj;
TR.interactObj = function (o) {
  if (o && o.k === 'cartstop') { CUR = o; TR.ui.open('cart'); return; }
  return baseInteract.apply(this, arguments);
};
(function () {
  var S = TR.soc; if (!S) return;
  var bp = S.panel; S.panel = function (c) { if (c === 'cart') return ['🚃 Minecart', stationHtml()]; return bp(c); };
  var ba = S.act; S.act = function (a, v, b) { if (a === 'cartgo') { go(+v); return 'stop'; } return ba(a, v, b); };
  var bm = S.mapMarks; S.mapMarks = function (m, label, leg) {
    bm(m, label, leg);
    if (m.cartStops) Object.keys(m.cartStops).forEach(function (k) { ['a', 'b'].forEach(function (e) { var s = m.cartStops[k][e]; if (TR.isExplored(m.id, m, s.sy * m.w + s.sx)) label(s.sx + 0.5, s.sy - 0.3, '🚃', '#ffe29a'); }); });
    if (m.cartSurf && TR.isExplored(m.id, m, m.cartSurf.y * m.w + m.cartSurf.x)) label(m.cartSurf.x + 0.5, m.cartSurf.y - 0.3, '🚃', '#ffe29a');
  };
})();

/* ---------------- titles and achievements ---------------- */
if (X && X.addTitle) X.addTitle({ id: 'railrider', name: 'Rail Rider', how: 'Ride all four cart lines in Undervale', ok: function (p) { return Object.keys(p.cartLines || {}).length >= LINES.length; } });
var ACH = TR.crafts && TR.crafts.ACH;
if (ACH) ACH.push(
  ['cart1', 'All Aboard!', 'Ride a minecart', function (p) { return (p.cartRides || 0) >= 1; }, 150],
  ['cartlines', 'Rail Rider', 'Ride all four cart lines in Undervale', function (p) { return Object.keys(p.cartLines || {}).length >= LINES.length; }, 500],
  ['cartdeep', 'Down the Deep Lines', 'Take the deep line to all four mines', function (p) { return Object.keys(p.cartDeep || {}).length >= LINES.length; }, 800],
  ['cartloop', 'Loop-de-Loop', 'Go around 25 cart loops', function (p) { return (p.cartLoops || 0) >= 25; }, 400]
);
})();

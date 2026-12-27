/* Hollow Keep: all the art, drawn in code (no image files). Units are tiles: 1 = one map square. */
(function () {
'use strict';
var HK = window.HK, W = HK.W, H = HK.H;
var A = HK.art = {};
var PAL = {
  green: { g1: '#74b153', g2: '#68a548', g3: '#5c9840', tuft: '#4f8a36', fl: ['#f4e27a', '#f7a8c4', '#ffffff'], path: '#cfae72', pathE: '#b8935a', water: '#3d7fa6', water2: '#5aa0c4', sand: '#d9c48e', tree: ['#2f6b2c', '#3d8236', '#4f9a3f'], trunk: '#6b4a2b', rock: ['#8d8f93', '#a7aaae', '#6e7176'], dark: 'rgba(14,20,48,' },
  mire:  { g1: '#57834a', g2: '#4f7a43', g3: '#466f3b', tuft: '#3c6331', fl: ['#d9d27a', '#b9a6e0', '#e8e8d0'], path: '#a48a62', pathE: '#86704d', water: '#2c5560', water2: '#3f7380', sand: '#9b8a62', tree: ['#1f4a2a', '#2a5c33', '#36703d'], trunk: '#4f3a26', rock: ['#7b7d78', '#949690', '#5e605c'], dark: 'rgba(10,18,30,' },
  frost: { g1: '#e9eff6', g2: '#dfe8f2', g3: '#d3dfec', tuft: '#c2d1e2', fl: ['#bcd7f2', '#ffffff', '#d5e5f7'], path: '#b9c3d0', pathE: '#9ca8b8', water: '#7fb2d6', water2: '#a9d0ea', sand: '#c9d3df', tree: ['#2c5545', '#3a6b56', '#4b8068'], trunk: '#5b4632', rock: ['#7e8a9c', '#9aa6b8', '#64707f'], dark: 'rgba(14,22,52,' }
};
A.pal = function (S) { return PAL[S.map.pal] || PAL.green; };
var TAU = Math.PI * 2;
function circ(c, x, y, r, f) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); }
function ell(c, x, y, rx, ry, f) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fillStyle = f; c.fill(); }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
A.circ = circ; A.rr = rr;
function shade(hex, f) { /* f < 0 darker, f > 0 lighter */
  var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
}
A.shade = shade;

/* ---------- the ground, drawn once per map ---------- */
/* smooth random value for soft color patches */
function noise2(seed) {
  var r = HK.rng(seed), g = [], GW = 12, GH = 9, i;
  for (i = 0; i < (GW + 1) * (GH + 1); i++) g.push(r());
  return function (x, y) {
    var fx = x / W * GW, fy = y / H * GH, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    function v(a, b) { return g[Math.min(GH, b) * (GW + 1) + Math.min(GW, a)]; }
    return (v(x0, y0) * (1 - tx) + v(x0 + 1, y0) * tx) * (1 - ty) + (v(x0, y0 + 1) * (1 - tx) + v(x0 + 1, y0 + 1) * tx) * ty;
  };
}
function mix(a, b, f) {
  var A1 = parseInt(a.slice(1), 16), B1 = parseInt(b.slice(1), 16);
  var r = (A1 >> 16) + ((B1 >> 16) - (A1 >> 16)) * f, g = ((A1 >> 8) & 255) + (((B1 >> 8) & 255) - ((A1 >> 8) & 255)) * f, bl = (A1 & 255) + ((B1 & 255) - (A1 & 255)) * f;
  return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (bl | 0) + ')';
}
A.mix = mix;
A.ground = function (S, px) {
  var P = A.pal(S), cv = document.createElement('canvas'); cv.width = W * px; cv.height = H * px;
  var c = cv.getContext('2d'), t = S.map.t, dc = S.map.deco, x, y, i, k;
  function T(x, y) { return HK.inb(x, y) ? t[HK.idx(x, y)] : 0; }
  function wet(x, y) { var g = T(x, y); return g === 4 || g === 5; }
  /* grass: a small picture of soft color patches, stretched smooth over the map */
  var n1 = noise2(t.length * 3 + 11), n2 = noise2(t.length * 7 + 5), sm = document.createElement('canvas'), SC = 4;
  sm.width = W * SC; sm.height = H * SC; var sc = sm.getContext('2d');
  for (y = 0; y < H * SC; y++) for (x = 0; x < W * SC; x++) {
    var a = n1(x / SC, y / SC), b = n2(x / SC, y / SC);
    sc.fillStyle = a < 0.5 ? mix(P.g3, P.g2, a * 2) : mix(P.g2, P.g1, (a - 0.5) * 2);
    sc.fillRect(x, y, 1, 1);
    if (b > 0.74) { sc.globalAlpha = (b - 0.74) * 0.8; sc.fillStyle = P.tuft; sc.fillRect(x, y, 1, 1); sc.globalAlpha = 1; }
  }
  c.imageSmoothingEnabled = true; c.drawImage(sm, 0, 0, W * px, H * px);
  c.scale(px, px);
  /* grass texture: little blades and light flecks */
  var r = HK.rng(t.length + 77);
  for (i = 0; i < W * H * 7; i++) {
    x = r() * W; y = r() * H; var g0 = T(Math.floor(x), Math.floor(y)); if (g0 !== 0 && g0 !== 2 && g0 !== 3) continue;
    if (r() < 0.6) { c.strokeStyle = r() < 0.5 ? P.tuft : P.g1; c.globalAlpha = 0.35 + r() * 0.3; c.lineWidth = 0.022; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 0.06, y - 0.06 - r() * 0.06); c.stroke(); }
    else { c.globalAlpha = 0.18; c.fillStyle = r() < 0.5 ? '#ffffff' : P.tuft; c.fillRect(x, y, 0.03, 0.03); }
  }
  c.globalAlpha = 1;
  /* water, drawn as smooth bands: sandy bank, light shore, water, deep middle */
  var wl = [];
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (wet(x, y)) wl.push([x, y]);
  function band(w, col) {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath();
    wl.forEach(function (q) {
      var qx = q[0] + 0.5, qy = q[1] + 0.5;
      c.moveTo(qx, qy); c.lineTo(qx + 0.0001, qy);
      if (wet(q[0] + 1, q[1])) { c.moveTo(qx, qy); c.lineTo(qx + 1, qy); }
      if (wet(q[0], q[1] + 1)) { c.moveTo(qx, qy); c.lineTo(qx, qy + 1); }
      if (q[1] === 0) { c.moveTo(qx, qy); c.lineTo(qx, qy - 1); }
      if (q[1] === H - 1) { c.moveTo(qx, qy); c.lineTo(qx, qy + 1); }
    });
    c.stroke(); c.lineCap = 'butt';
  }
  if (wl.length) {
    c.globalAlpha = 0.85; band(1.55, P.sand); c.globalAlpha = 1;
    band(1.12, shade(P.sand, -0.25)); band(1.04, P.water2); band(0.94, P.water);
  }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (wet(x, y)) {
    if (S.map.pal === 'mire' && dc[HK.idx(x, y)] % 9 === 0) { ell(c, x + 0.35, y + 0.4, 0.14, 0.09, '#3f7a3a'); c.fillStyle = shade(P.water, -0.1); c.beginPath(); c.moveTo(x + 0.35, y + 0.4); c.lineTo(x + 0.5, y + 0.34); c.lineTo(x + 0.5, y + 0.44); c.fill(); if (dc[HK.idx(x, y)] % 2) circ(c, x + 0.3, y + 0.37, 0.035, '#f2a8c8'); }
  }
  /* paths: soft dark edge, then dirt, then wheel ruts and pebbles */
  function pathAt(x, y) { var g = T(x, y); return g === 1; }
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (k = 0; k < 3; k++) {
    var rad = [0.6, 0.53, 0.47][k], col = k === 0 ? 'rgba(60,45,25,0.16)' : k === 1 ? P.pathE : P.path;
    c.strokeStyle = col; c.lineWidth = rad * 2; c.beginPath();
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (pathAt(x, y)) {
      var lone = true;
      if (pathAt(x + 1, y) || T(x + 1, y) === 5) { c.moveTo(x + 0.5, y + 0.5); c.lineTo(x + 1.5, y + 0.5); lone = false; }
      if (pathAt(x, y + 1) || T(x, y + 1) === 5) { c.moveTo(x + 0.5, y + 0.5); c.lineTo(x + 0.5, y + 1.5); lone = false; }
      if (T(x - 1, y) === 5) { c.moveTo(x + 0.5, y + 0.5); c.lineTo(x - 0.5, y + 0.5); lone = false; }
      if (T(x, y - 1) === 5) { c.moveTo(x + 0.5, y + 0.5); c.lineTo(x + 0.5, y - 0.5); lone = false; }
      if (lone || pathAt(x - 1, y) || pathAt(x, y - 1)) { c.moveTo(x + 0.5, y + 0.5); c.lineTo(x + 0.5001, y + 0.5); }
    }
    c.stroke();
  }
  c.lineCap = 'butt'; c.lineJoin = 'miter';
  c.strokeStyle = 'rgba(90,65,35,0.22)'; c.lineWidth = 0.035;
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (pathAt(x, y)) {
    if (pathAt(x + 1, y)) { c.beginPath(); c.moveTo(x + 0.5, y + 0.36); c.lineTo(x + 1.5, y + 0.36); c.moveTo(x + 0.5, y + 0.64); c.lineTo(x + 1.5, y + 0.64); c.stroke(); }
    if (pathAt(x, y + 1)) { c.beginPath(); c.moveTo(x + 0.36, y + 0.5); c.lineTo(x + 0.36, y + 1.5); c.moveTo(x + 0.64, y + 0.5); c.lineTo(x + 0.64, y + 1.5); c.stroke(); }
    var dv = dc[HK.idx(x, y)];
    for (k = 0; k < 3; k++) { var pxx = x + 0.2 + ((dv >> k) % 6) * 0.11, pyy = y + 0.25 + ((dv >> (k + 2)) % 5) * 0.12; circ(c, pxx, pyy + 0.012, 0.035, 'rgba(60,45,25,0.3)'); circ(c, pxx, pyy, 0.03, 'rgba(240,225,190,0.55)'); }
  }
  /* bridges */
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 5) {
    var horiz = !wet(x - 1, y) || !wet(x + 1, y) || T(x - 1, y) === 5 || T(x + 1, y) === 5;
    c.fillStyle = 'rgba(0,0,0,0.25)'; if (horiz) c.fillRect(x - 0.02, y + 0.9, 1.04, 0.1); else c.fillRect(x + 0.9, y - 0.02, 0.1, 1.04);
    c.fillStyle = '#93663a'; if (horiz) c.fillRect(x - 0.02, y + 0.1, 1.04, 0.8); else c.fillRect(x + 0.1, y - 0.02, 0.8, 1.04);
    for (k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#a3744a' : '#8a5f35'; if (horiz) c.fillRect(x + k * 0.2, y + 0.1, 0.18, 0.8); else c.fillRect(x + 0.1, y + k * 0.2, 0.8, 0.18); }
    c.fillStyle = '#5e3f20'; if (horiz) { c.fillRect(x - 0.02, y + 0.06, 1.04, 0.07); c.fillRect(x - 0.02, y + 0.87, 1.04, 0.07); } else { c.fillRect(x + 0.06, y - 0.02, 0.07, 1.04); c.fillRect(x + 0.87, y - 0.02, 0.07, 1.04); }
  }
  /* tufts and flowers */
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 0) {
    var dv2 = dc[HK.idx(x, y)];
    if (dv2 % 4 === 0) { c.strokeStyle = P.tuft; c.lineWidth = 0.035; var tx = x + 0.2 + (dv2 % 9) * 0.07, ty = y + 0.3 + (dv2 % 5) * 0.1; for (k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(tx, ty + 0.12); c.quadraticCurveTo(tx + k * 0.02, ty + 0.05, tx + k * 0.07, ty - 0.02); c.stroke(); } }
    if (dv2 % 11 === 0) { var fxp = x + 0.3 + (dv2 % 7) * 0.06, fyp = y + 0.7 - (dv2 % 3) * 0.1; for (k = 0; k < 5; k++) circ(c, fxp + Math.cos(k * 1.26) * 0.04, fyp + Math.sin(k * 1.26) * 0.04, 0.03, P.fl[dv2 % 3]); circ(c, fxp, fyp, 0.022, '#f5d04a'); }
  }
  /* tree shadows on the ground (the trees themselves are drawn later, standing up) */
  S.map.trees = [];
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 2) {
    ell(c, x + 0.62, y + 0.88, 0.5, 0.2, 'rgba(10,25,10,0.28)');
    S.map.trees.push({ x: x + 0.5, y: y + 0.62, v: dc[HK.idx(x, y)] });
  }
  /* rocks */
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 3) A.rock(c, x + 0.5, y + 0.55, dc[HK.idx(x, y)], P, S.map.pal === 'frost');
  /* darker rim around the edge of the land */
  [[0, 0, W, 0.9, 0, 0, 0, 0.9], [0, H - 0.9, W, 0.9, 0, H, 0, H - 0.9], [0, 0, 0.9, H, 0, 0, 0.9, 0], [W - 0.9, 0, 0.9, H, W, 0, W - 0.9, 0]].forEach(function (e) {
    var gr = c.createLinearGradient(e[4], e[5], e[6], e[7]); gr.addColorStop(0, 'rgba(0,10,0,0.35)'); gr.addColorStop(1, 'rgba(0,10,0,0)'); c.fillStyle = gr; c.fillRect(e[0], e[1], e[2], e[3]);
  });
  return cv;
};
A.rock = function (c, x, y, v, P, snow) {
  ell(c, x + 0.1, y + 0.27, 0.44, 0.15, 'rgba(0,0,0,0.25)');
  var s = 0.36 + (v % 5) * 0.025;
  c.beginPath(); c.moveTo(x - s, y + 0.2); c.lineTo(x - s * 0.8, y - 0.15); c.lineTo(x - s * 0.2, y - s * 0.95); c.lineTo(x + s * 0.55, y - s * 0.7); c.lineTo(x + s, y + 0.05); c.lineTo(x + s * 0.7, y + 0.25); c.closePath();
  var gr = c.createLinearGradient(x - s, y - s, x + s, y + 0.25); gr.addColorStop(0, P.rock[1]); gr.addColorStop(1, P.rock[2]);
  c.fillStyle = gr; c.fill(); c.strokeStyle = 'rgba(30,30,40,0.45)'; c.lineWidth = 0.03; c.stroke();
  c.beginPath(); c.moveTo(x - s * 0.8, y - 0.15); c.lineTo(x - s * 0.2, y - s * 0.95); c.lineTo(x + s * 0.55, y - s * 0.7); c.lineTo(x + s * 0.1, y - 0.05); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill();
  c.strokeStyle = P.rock[2]; c.lineWidth = 0.03; c.beginPath(); c.moveTo(x + s * 0.1, y - 0.05); c.lineTo(x + 0.05, y + 0.2); c.stroke();
  if (snow) { c.beginPath(); c.moveTo(x - s * 0.7, y - 0.13); c.lineTo(x - s * 0.2, y - s * 0.95); c.lineTo(x + s * 0.55, y - s * 0.7); c.quadraticCurveTo(x, y - s * 0.45, x - s * 0.7, y - 0.13); c.fillStyle = 'rgba(255,255,255,0.9)'; c.fill(); }
  else if (v % 3 === 0) { ell(c, x - s * 0.3, y + 0.12, 0.12, 0.05, 'rgba(80,130,60,0.6)'); }
};
/* trees are little pictures made once, then drawn standing up so people can walk behind them */
var treeCache = {};
function treeSprite(P, pal, kind) {
  var key = pal + kind; if (treeCache[key]) return treeCache[key];
  var PX = 72, cv = document.createElement('canvas'); cv.width = PX * 1.6; cv.height = PX * 2.0;
  var c = cv.getContext('2d'); c.scale(PX, PX); c.translate(0.8, 1.7);
  var s = 0.92 + (kind % 3) * 0.07, pine = pal === 'frost' || (pal === 'mire' && kind === 3);
  c.fillStyle = shade(P.trunk, -0.1); rr(c, -0.07, -0.12, 0.14, 0.38, 0.04); c.fill();
  c.fillStyle = shade(P.trunk, 0.15); c.fillRect(-0.07, -0.12, 0.04, 0.36);
  if (pine) {
    for (var k = 0; k < 4; k++) {
      var ty = -0.05 - k * 0.27 * s, w = (0.55 - k * 0.12) * s;
      c.beginPath(); c.moveTo(-w, ty + 0.12); c.quadraticCurveTo(-w * 0.4, ty - 0.05, 0, ty - 0.4 * s); c.quadraticCurveTo(w * 0.4, ty - 0.05, w, ty + 0.12); c.closePath();
      var g = c.createLinearGradient(-w, ty, w, ty); g.addColorStop(0, shade(P.tree[1], 0.1)); g.addColorStop(1, shade(P.tree[0], -0.25)); c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(10,25,20,0.4)'; c.lineWidth = 0.025; c.stroke();
      if (pal === 'frost') { c.beginPath(); c.moveTo(-w * 0.85, ty + 0.1); c.quadraticCurveTo(-w * 0.3, ty - 0.08, 0, ty - 0.33 * s); c.quadraticCurveTo(-w * 0.1, ty + 0.0, w * 0.4, ty + 0.1); c.closePath(); c.fillStyle = 'rgba(255,255,255,0.88)'; c.fill(); }
    }
  } else {
    var blobs = [[-0.24, -0.3, 0.3, 0], [0.24, -0.27, 0.3, 0], [0, -0.52, 0.36, 1], [-0.14, -0.66, 0.22, 2], [0.16, -0.6, 0.2, 1]];
    blobs.forEach(function (b) { circ(c, b[0] * s + 0.03, b[1] * s + 0.04, b[2] * s + 0.025, 'rgba(10,30,10,0.45)'); });
    blobs.forEach(function (b) {
      var g = c.createRadialGradient(b[0] * s - 0.08, b[1] * s - 0.1, 0.02, b[0] * s, b[1] * s, b[2] * s);
      g.addColorStop(0, shade(P.tree[2], 0.18)); g.addColorStop(0.6, P.tree[b[3]]); g.addColorStop(1, shade(P.tree[0], -0.2));
      circ(c, b[0] * s, b[1] * s, b[2] * s, g);
    });
    for (var j = 0; j < 9; j++) { var a = j * 2.4, rr0 = 0.1 + (j % 3) * 0.1; circ(c, Math.cos(a) * rr0 * s, -0.48 * s + Math.sin(a) * rr0 * 0.8 * s, 0.035, 'rgba(255,255,220,0.18)'); }
    if (kind === 1 && pal === 'green') { circ(c, 0.14 * s, -0.32 * s, 0.04, '#e0503f'); circ(c, -0.2 * s, -0.44 * s, 0.04, '#e0503f'); }
    if (pal === 'mire' && kind === 2) { c.strokeStyle = 'rgba(160,170,120,0.7)'; c.lineWidth = 0.025; for (var m = 0; m < 4; m++) { c.beginPath(); c.moveTo(-0.3 + m * 0.18, -0.2 * s); c.quadraticCurveTo(-0.28 + m * 0.18, 0, -0.32 + m * 0.18, 0.1); c.stroke(); } }
  }
  return (treeCache[key] = cv);
}
A.tree = function (c, tr, P, pal, t, sway) {
  var spr = treeSprite(P, pal, tr.v % 4), sw = sway ? Math.sin(t * 1.3 + tr.v) * 0.025 : 0;
  var hw = spr.height * 0.4; /* split at the trunk: the top sways */
  var Z = 1.18;
  if (!sway) { c.drawImage(spr, tr.x - 0.8 * Z, tr.y + 0.3 - 2.0 * Z, 1.6 * Z, 2.0 * Z); return; }
  c.drawImage(spr, 0, hw, spr.width, spr.height - hw, tr.x - 0.8 * Z, tr.y + 0.3 - 1.2 * Z, 1.6 * Z, 1.2 * Z);
  c.drawImage(spr, 0, 0, spr.width, hw + 1, tr.x - 0.8 * Z + sw, tr.y + 0.3 - 2.0 * Z, 1.6 * Z, (0.8 + 1 / 72) * Z);
};

/* ---------- gates the monsters come out of ---------- */
A.gate = function (c, g, open, t, soon) {
  var x = g.x + 0.5, y = g.y + 0.5;
  ell(c, x, y + 0.3, 0.55, 0.2, 'rgba(0,0,0,0.3)');
  rr(c, x - 0.55, y - 0.75, 1.1, 1.1, 0.12); var gg = c.createLinearGradient(x - 0.55, 0, x + 0.55, 0); gg.addColorStop(0, '#6a6274'); gg.addColorStop(1, '#3a3442'); c.fillStyle = gg; c.fill(); ol(c, 0.03);
  stoneRows(c, x - 0.55, y - 0.45, 1.1, 0.8, 3, 'rgba(20,15,30,0.35)');
  if (open) { c.fillStyle = 'rgba(120,255,120,0.5)'; circ(c, x - 0.42, y - 0.55, 0.035, '#9dff7a'); circ(c, x + 0.42, y - 0.55, 0.035, '#9dff7a'); }
  c.fillStyle = '#5f5868'; rr(c, x - 0.48, y - 0.7, 0.96, 0.25, 0.08); c.fill();
  c.beginPath(); c.moveTo(x - 0.32, y + 0.32); c.lineTo(x - 0.32, y - 0.25); c.quadraticCurveTo(x, y - 0.62, x + 0.32, y - 0.25); c.lineTo(x + 0.32, y + 0.32); c.closePath();
  if (open) {
    var gr = c.createRadialGradient(x, y - 0.05, 0.02, x, y - 0.05, 0.45);
    gr.addColorStop(0, '#e9d7ff'); gr.addColorStop(0.35, '#8a4fd6'); gr.addColorStop(1, '#1d0b33');
    c.fillStyle = gr; c.fill();
    c.strokeStyle = 'rgba(200,160,255,' + (0.4 + Math.sin(t * 4) * 0.25) + ')'; c.lineWidth = 0.05;
    c.beginPath(); c.arc(x, y - 0.05, 0.18 + (t * 0.3 % 0.2), 0, TAU); c.stroke();
  } else { c.fillStyle = soon ? '#3a2550' : '#2a2630'; c.fill(); c.strokeStyle = '#6b6274'; c.lineWidth = 0.04; for (var k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x + k * 0.15, y - 0.35); c.lineTo(x + k * 0.15, y + 0.32); c.stroke(); } }
};

/* ---------- the keep ---------- */
function ol(c, w) { c.strokeStyle = 'rgba(25,20,35,0.5)'; c.lineWidth = w || 0.028; c.stroke(); }
A.ol = ol;
A.flame = function (c, x, y, s, t) {
  var f = Math.sin(t * 14 + x * 7) * 0.15 + Math.sin(t * 23 + y * 3) * 0.1;
  c.beginPath(); c.moveTo(x - 0.07 * s, y); c.quadraticCurveTo(x - 0.08 * s, y - 0.12 * s, x + f * 0.05, y - (0.24 + f * 0.05) * s); c.quadraticCurveTo(x + 0.08 * s, y - 0.12 * s, x + 0.07 * s, y); c.closePath(); c.fillStyle = '#ff8a2a'; c.fill();
  c.beginPath(); c.moveTo(x - 0.035 * s, y); c.quadraticCurveTo(x - 0.04 * s, y - 0.07 * s, x + f * 0.03, y - 0.15 * s); c.quadraticCurveTo(x + 0.04 * s, y - 0.07 * s, x + 0.035 * s, y); c.closePath(); c.fillStyle = '#ffe27a'; c.fill();
};
function torch(c, x, y, t) { c.fillStyle = '#4a3420'; c.fillRect(x - 0.025, y - 0.02, 0.05, 0.16); c.fillStyle = '#2f2a28'; c.fillRect(x - 0.045, y - 0.05, 0.09, 0.05); A.flame(c, x, y - 0.05, 0.9, t); }
A.torch = torch;
function stoneRows(c, x, y, w, h, rows, col) {
  c.strokeStyle = col || 'rgba(60,55,50,0.35)'; c.lineWidth = 0.02; c.beginPath();
  var rh = h / rows;
  for (var r = 1; r < rows; r++) { c.moveTo(x, y + r * rh); c.lineTo(x + w, y + r * rh); }
  for (r = 0; r < rows; r++) { var off = r % 2 ? 0.15 : 0; for (var bx = x + off + 0.3; bx < x + w - 0.05; bx += 0.3) { c.moveTo(bx, y + r * rh); c.lineTo(bx, y + (r + 1) * rh); } }
  c.stroke();
}
/* the keep's stone parts are drawn once into a picture; flags and flames move on top */
var keepCache = {};
A.keep = function (c, S, t) {
  var k = HK.KEEP, hp = S.keep.hp / S.keep.max, fl = S.keep.flash > 0, night = S.ph === 'night';
  var key = (night ? 1 : 0) + '|' + (fl ? 1 : 0) + '|' + (hp < 0.33 ? 2 : hp < 0.66 ? 1 : 0), PX = 64;
  var cv = keepCache[key];
  if (!cv) {
    cv = keepCache[key] = document.createElement('canvas'); cv.width = 4.4 * PX; cv.height = 4.8 * PX;
    var kc = cv.getContext('2d'); kc.scale(PX, PX); kc.translate(-(k.x - 0.6), -(k.y - 1.6));
    keepDraw(kc, S, t, 'static', hp, fl, night);
  }
  c.drawImage(cv, k.x - 0.6, k.y - 1.6, 4.4, 4.8);
  keepDraw(c, S, t, 'anim', hp, fl, night);
};
function keepDraw(c, S, t, mode, hp, fl, night) {
  var k = HK.KEEP, x = k.x, y = k.y, i, st = mode === 'static';
  if (!st) {
    A.flame(c, x + 0.98, y + 2.35, 0.9, t); A.flame(c, x + 2.02, y + 2.35, 0.9, t + 1);
    [[0.25, 0.55], [2.75, 0.55], [0.25, 2.55], [2.75, 2.55]].forEach(function (p, j) {
      var tx = x + p[0], ty = y + p[1], wv = Math.sin(t * 6 + j) * 0.03;
      c.beginPath(); c.moveTo(tx, ty - 1.3); c.quadraticCurveTo(tx + 0.12, ty - 1.27 + wv, tx + 0.24, ty - 1.24 + wv * 1.5); c.lineTo(tx, ty - 1.18); c.closePath(); c.fillStyle = j % 2 ? '#d6a72c' : '#c0392b'; c.fill();
    });
    var fx0 = x + 1.5, fy0 = y - 0.38;
    c.beginPath(); c.moveTo(fx0, fy0 - 0.92);
    for (i = 0; i <= 8; i++) c.lineTo(fx0 + i * 0.085, fy0 - 0.92 + Math.sin(t * 5 + i * 0.8) * 0.05 * i / 8);
    for (i = 8; i >= 0; i--) c.lineTo(fx0 + i * 0.085, fy0 - 0.54 + Math.sin(t * 5 + i * 0.8) * 0.05 * i / 8);
    c.closePath(); var fg = c.createLinearGradient(fx0, 0, fx0 + 0.7, 0); fg.addColorStop(0, '#e8b73a'); fg.addColorStop(1, '#b8861c'); c.fillStyle = fg; c.fill(); ol(c, 0.02);
    c.save(); c.translate(fx0 + 0.32, fy0 - 0.73 + Math.sin(t * 5 + 3) * 0.02); c.fillStyle = '#7a2a2a';
    c.beginPath(); c.moveTo(-0.08, -0.08); c.lineTo(0.08, -0.08); c.lineTo(0.08, 0.02); c.quadraticCurveTo(0, 0.1, -0.08, 0.02); c.closePath(); c.fill(); c.restore();
    if (hp < 0.33 && Math.random() < 0.12) A.smoke(x + 0.4 + Math.random() * 2.2, y + 0.4);
    return;
  }
  var sh = c.createRadialGradient(x + 1.75, y + 2.95, 0.2, x + 1.75, y + 2.95, 1.9); sh.addColorStop(0, 'rgba(0,0,0,0.38)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sh; c.beginPath(); c.ellipse(x + 1.75, y + 2.95, 1.9, 0.5, 0, 0, TAU); c.fill();
  /* outer wall */
  var wg = c.createLinearGradient(x, y + 0.6, x, y + 2.9); wg.addColorStop(0, fl ? '#f0c0b8' : '#b3ada2'); wg.addColorStop(1, fl ? '#d89890' : '#8c867c');
  rr(c, x + 0.1, y + 0.6, 2.8, 2.3, 0.1); c.fillStyle = wg; c.fill(); ol(c, 0.035);
  stoneRows(c, x + 0.1, y + 0.62, 2.8, 1.78, 6);
  c.fillStyle = fl ? '#d08880' : '#6f6a62'; c.fillRect(x + 0.1, y + 2.4, 2.8, 0.5); c.strokeStyle = 'rgba(25,20,35,0.4)'; c.lineWidth = 0.02; c.strokeRect(x + 0.1, y + 2.4, 2.8, 0.5);
  stoneRows(c, x + 0.1, y + 2.4, 2.8, 0.5, 2, 'rgba(30,25,20,0.35)');
  for (i = 0; i < 9; i++) { rr(c, x + 0.15 + i * 0.31, y + 0.44, 0.2, 0.2, 0.02); c.fillStyle = '#c7c1b5'; c.fill(); ol(c, 0.02); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(x + 0.15 + i * 0.31, y + 0.58, 0.2, 0.06); }
  /* gate with stone arch, door and torches */
  c.beginPath(); c.moveTo(x + 1.08, y + 2.9); c.lineTo(x + 1.08, y + 2.32); c.quadraticCurveTo(x + 1.5, y + 1.88, x + 1.92, y + 2.32); c.lineTo(x + 1.92, y + 2.9); c.closePath(); c.fillStyle = '#d2ccc0'; c.fill(); ol(c);
  c.beginPath(); c.moveTo(x + 1.16, y + 2.9); c.lineTo(x + 1.16, y + 2.36); c.quadraticCurveTo(x + 1.5, y + 2.0, x + 1.84, y + 2.36); c.lineTo(x + 1.84, y + 2.9); c.closePath();
  var dg = c.createLinearGradient(x + 1.16, 0, x + 1.84, 0); dg.addColorStop(0, '#4d321c'); dg.addColorStop(0.5, '#6e4a2a'); dg.addColorStop(1, '#4d321c'); c.fillStyle = dg; c.fill();
  c.strokeStyle = '#3c2814'; c.lineWidth = 0.025; for (i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + 1.33 + i * 0.17, y + 2.12); c.lineTo(x + 1.33 + i * 0.17, y + 2.9); c.stroke(); }
  c.fillStyle = '#3a3a42'; c.fillRect(x + 1.16, y + 2.45, 0.68, 0.05); c.fillRect(x + 1.16, y + 2.72, 0.68, 0.05);
  circ(c, x + 1.6, y + 2.6, 0.03, '#c9a44a');
  [0.98, 2.02].forEach(function (tx0) { c.fillStyle = '#4a3420'; c.fillRect(x + tx0 - 0.025, y + 2.38, 0.05, 0.16); c.fillStyle = '#2f2a28'; c.fillRect(x + tx0 - 0.045, y + 2.35, 0.09, 0.05); });
  /* inner keep */
  var kg = c.createLinearGradient(x + 0.85, 0, x + 2.15, 0); kg.addColorStop(0, '#c2bcb0'); kg.addColorStop(0.6, '#aaa49a'); kg.addColorStop(1, '#8d877e');
  rr(c, x + 0.85, y - 0.2, 1.3, 1.7, 0.06); c.fillStyle = kg; c.fill(); ol(c, 0.035);
  stoneRows(c, x + 0.85, y - 0.18, 1.3, 1.36, 5);
  c.fillStyle = '#7f7a71'; c.fillRect(x + 0.85, y + 1.2, 1.3, 0.3);
  for (i = 0; i < 4; i++) { rr(c, x + 0.88 + i * 0.33, y - 0.38, 0.22, 0.22, 0.02); c.fillStyle = '#d0cabe'; c.fill(); ol(c, 0.02); }
  [[1.12, 0.25], [1.88, 0.25], [1.5, 0.3]].forEach(function (w, j) {
    var wx = x + w[0], wy = y + w[1], ww = j === 2 ? 0.13 : 0.09, wh = j === 2 ? 0.26 : 0.2;
    c.beginPath(); c.moveTo(wx - ww, wy + wh); c.lineTo(wx - ww, wy); c.arc(wx, wy, ww, Math.PI, 0); c.lineTo(wx + ww, wy + wh); c.closePath();
    c.fillStyle = night ? '#ffd36b' : '#2b2b3a'; c.fill(); ol(c, 0.02);
    if (night) { c.globalAlpha = 0.25; circ(c, wx, wy + wh / 2, 0.28, '#ffcc66'); c.globalAlpha = 1; }
  });
  /* corner towers: round, with cone roofs and pennants */
  [[0.25, 0.55], [2.75, 0.55], [0.25, 2.55], [2.75, 2.55]].forEach(function (p, j) {
    var tx = x + p[0], ty = y + p[1];
    var tg = c.createLinearGradient(tx - 0.3, 0, tx + 0.3, 0); tg.addColorStop(0, '#c7c1b5'); tg.addColorStop(0.55, '#a39d92'); tg.addColorStop(1, '#7a756d');
    c.beginPath(); c.moveTo(tx - 0.3, ty - 0.55); c.lineTo(tx - 0.3, ty + 0.12); c.quadraticCurveTo(tx, ty + 0.24, tx + 0.3, ty + 0.12); c.lineTo(tx + 0.3, ty - 0.55); c.closePath(); c.fillStyle = tg; c.fill(); ol(c);
    c.strokeStyle = 'rgba(60,55,50,0.3)'; c.lineWidth = 0.02; for (var r = 1; r < 4; r++) { c.beginPath(); c.moveTo(tx - 0.3, ty - 0.55 + r * 0.18); c.quadraticCurveTo(tx, ty - 0.48 + r * 0.18, tx + 0.3, ty - 0.55 + r * 0.18); c.stroke(); }
    c.beginPath(); c.moveTo(tx - 0.38, ty - 0.5); c.quadraticCurveTo(tx, ty - 0.42, tx + 0.38, ty - 0.5); c.lineTo(tx, ty - 1.08); c.closePath();
    var rg = c.createLinearGradient(tx - 0.38, 0, tx + 0.38, 0); rg.addColorStop(0, '#5a80cc'); rg.addColorStop(0.5, '#3d5fa8'); rg.addColorStop(1, '#283f78'); c.fillStyle = rg; c.fill(); ol(c);
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(tx - 0.15, ty - 0.47); c.lineTo(tx - 0.02, ty - 1.0); c.stroke();
    c.beginPath(); c.moveTo(tx - 0.05, ty - 0.32); c.lineTo(tx - 0.05, ty - 0.2); c.arc(tx, ty - 0.32, 0.05, Math.PI, 0); c.lineTo(tx + 0.05, ty - 0.2); c.fillStyle = night ? '#ffcf66' : '#2b2b3a'; c.fill();
    c.strokeStyle = '#4a3a2a'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(tx, ty - 1.06); c.lineTo(tx, ty - 1.3); c.stroke();
  });
  c.strokeStyle = '#4a3a2a'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(x + 1.5, y - 0.38); c.lineTo(x + 1.5, y - 1.33); c.stroke(); circ(c, x + 1.5, y - 1.35, 0.04, '#d6a72c');
  /* cracks when hurt */
  if (hp < 0.66) { c.strokeStyle = 'rgba(30,25,20,0.65)'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(x + 0.5, y + 1.0); c.lineTo(x + 0.7, y + 1.4); c.lineTo(x + 0.55, y + 1.8); c.lineTo(x + 0.68, y + 2.1); c.stroke(); }
  if (hp < 0.33) { c.beginPath(); c.moveTo(x + 2.4, y + 1.2); c.lineTo(x + 2.2, y + 1.6); c.lineTo(x + 2.45, y + 2.1); c.stroke(); }
}

/* ---------- buildings ---------- */
function isWallAt(S, x, y) { if (!HK.inb(x, y)) return false; var o = S.occ[HK.idx(x, y)]; if (o === -1) return true; var b = o > 0 && S.b[o]; return !!(b && (b.t === 'wall')); }
var bCache = {}, bCacheN = 0;
A.building = function (c, S, b, t, hq) {
  if (b.t === 'spikes') { buildingRaw(c, S, b, t, hq); return; }
  var night = S.ph === 'night', conn = 0;
  if (b.t === 'wall') conn = (isWallAt(S, b.x + 1, b.y) ? 1 : 0) | (isWallAt(S, b.x - 1, b.y) ? 2 : 0) | (isWallAt(S, b.x, b.y + 1) ? 4 : 0) | (isWallAt(S, b.x, b.y - 1) ? 8 : 0);
  var key = b.t + b.lv + (b.flash > 0 ? 'f' : '') + (night ? 'n' : '') + conn + (hq ? 'h' : '');
  var cv = bCache[key], PX = 64;
  if (!cv) {
    if (++bCacheN > 400) { bCache = {}; bCacheN = 0; }
    cv = bCache[key] = document.createElement('canvas'); cv.width = 1.8 * PX; cv.height = 2.1 * PX;
    var kc = cv.getContext('2d'); kc.scale(PX, PX); kc.translate(0.4, 1.0);
    var fake = { id: 0, t: b.t, x: 0, y: 0, lv: b.lv, hp: 1, max: 1, flash: b.flash, aim: b.aim };
    var save = S.occ; /* walls look at their neighbors through the real map */
    if (b.t === 'wall') { fake.x = b.x; fake.y = b.y; kc.translate(-b.x, -b.y); }
    buildingRaw(kc, S, fake, 0, hq, 'static'); void save;
  }
  c.drawImage(cv, b.x - 0.4, b.y - 1.0, 1.8, 2.1);
  buildingRaw(c, S, b, t, hq, 'anim');
};
function buildingRaw(c, S, b, t, hq, mode) {
  var x = b.x, y = b.y, cx = x + 0.5, cy = y + 0.5, L = b.lv, fl = b.flash > 0, i, j, g;
  var night = S.ph === 'night', st = mode !== 'anim', an = mode !== 'static';
  if (b.t === 'spikes') {
    if (!st) return;
    g = c.createRadialGradient(cx, cy, 0.05, cx, cy, 0.5); g.addColorStop(0, 'rgba(50,35,20,0.5)'); g.addColorStop(1, 'rgba(50,35,20,0)');
    c.fillStyle = g; c.fillRect(x, y, 1, 1);
    var col = L === 1 ? '#a4aab2' : L === 2 ? '#cdd3da' : '#ecd890';
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
      var sx = x + 0.25 + i * 0.25 + (j % 2) * 0.05, sy = y + 0.32 + j * 0.2;
      ell(c, sx + 0.02, sy + 0.06, 0.06, 0.025, 'rgba(0,0,0,0.3)');
      c.beginPath(); c.moveTo(sx - 0.055, sy + 0.06); c.lineTo(sx, sy - 0.11); c.lineTo(sx + 0.055, sy + 0.06); c.closePath(); c.fillStyle = fl ? '#fff' : col; c.fill();
      c.beginPath(); c.moveTo(sx, sy - 0.11); c.lineTo(sx + 0.055, sy + 0.06); c.lineTo(sx + 0.01, sy + 0.06); c.closePath(); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fill();
    }
    return;
  }
  if (st) {
  /* soft shadow, falling down and to the right */
  g = c.createRadialGradient(cx + 0.12, y + 0.9, 0.05, cx + 0.12, y + 0.9, 0.6); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.ellipse(cx + 0.12, y + 0.9, 0.6, 0.2, 0, 0, TAU); c.fill();
  }
  if (b.t === 'wall') {
    if (!st) { A.damage(c, b); return; }
    var cols = [['#a87444', '#7a5029', '#c79560'], ['#aaa69e', '#7a7770', '#cdc9c0'], ['#737a87', '#4f5560', '#98a0ae']][L - 1];
    if (fl) cols = ['#f0c0b0', '#d09080', '#ffe0d0'];
    var conn = [isWallAt(S, x + 1, y), isWallAt(S, x - 1, y), isWallAt(S, x, y + 1), isWallAt(S, x, y - 1)];
    function seg(px, py, w, h) {
      c.beginPath(); c.rect(px, py, w, h); var gg = c.createLinearGradient(0, py, 0, py + h); gg.addColorStop(0, cols[2]); gg.addColorStop(0.25, cols[0]); gg.addColorStop(1, shade(cols[0].charAt(0) === '#' ? cols[0] : '#a87444', -0.12)); c.fillStyle = gg; c.fill();
    }
    if (conn[0]) seg(cx, y + 0.22, 0.52, 0.52); if (conn[1]) seg(x - 0.02, y + 0.22, 0.52, 0.52);
    if (conn[2]) seg(x + 0.22, cy, 0.56, 0.52); if (conn[3]) seg(x + 0.22, y - 0.02, 0.56, 0.52);
    rr(c, x + 0.17, y + 0.12, 0.66, 0.66, 0.08);
    var wg = c.createLinearGradient(0, y + 0.12, 0, y + 0.78); wg.addColorStop(0, cols[2]); wg.addColorStop(0.25, cols[0]); wg.addColorStop(1, cols[1]); c.fillStyle = wg; c.fill(); ol(c);
    c.fillStyle = cols[1]; c.fillRect(x + 0.17, y + 0.64, 0.66, 0.14);
    if (conn[0]) c.fillRect(cx, y + 0.62, 0.52, 0.12); if (conn[1]) c.fillRect(x - 0.02, y + 0.62, 0.52, 0.12);
    /* top caps */
    c.fillStyle = cols[2]; rr(c, x + 0.21, y + 0.13, 0.58, 0.12, 0.04); c.fill();
    if (L === 1) { c.strokeStyle = 'rgba(70,40,15,0.6)'; c.lineWidth = 0.025; for (i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + 0.17 + i * 0.165, y + 0.26); c.lineTo(x + 0.17 + i * 0.165, y + 0.64); c.stroke(); } c.fillStyle = '#5a5f66'; c.fillRect(x + 0.17, y + 0.36, 0.66, 0.035); c.fillRect(x + 0.17, y + 0.54, 0.66, 0.035); for (i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + 0.22 + i * 0.165, y + 0.13); c.lineTo(x + 0.25 + i * 0.165, y + 0.03); c.lineTo(x + 0.28 + i * 0.165, y + 0.13); c.fillStyle = '#c79560'; c.fill(); } }
    else if (L === 2) { stoneRows(c, x + 0.17, y + 0.25, 0.66, 0.39, 3, 'rgba(50,45,40,0.4)'); for (i = 0; i < 3; i++) { rr(c, x + 0.19 + i * 0.22, y + 0.03, 0.15, 0.12, 0.02); c.fillStyle = cols[2]; c.fill(); ol(c, 0.018); } }
    else { stoneRows(c, x + 0.17, y + 0.25, 0.66, 0.39, 3, 'rgba(20,25,35,0.45)'); c.fillStyle = '#3a3f48'; c.fillRect(x + 0.17, y + 0.43, 0.66, 0.05); [[0.27, 0.35], [0.73, 0.35], [0.27, 0.56], [0.73, 0.56], [0.5, 0.455]].forEach(function (p) { circ(c, x + p[0], y + p[1], 0.03, '#d9b45a'); }); for (i = 0; i < 3; i++) { rr(c, x + 0.19 + i * 0.22, y + 0.03, 0.15, 0.12, 0.02); c.fillStyle = cols[2]; c.fill(); ol(c, 0.018); } }
    return;
  }
  /* stone or timber base */
  var wood = b.t === 'barracks' || b.t === 'mine';
  var base = fl ? '#f0c0b0' : wood ? '#9a7850' : '#b0aa9f', baseD = fl ? '#d09888' : wood ? '#6b4f31' : '#7d776e';
  if (st) {
  rr(c, x + 0.12, y + 0.3, 0.76, 0.58, 0.08); g = c.createLinearGradient(x + 0.12, 0, x + 0.88, 0); g.addColorStop(0, shade(base.charAt(0) === '#' ? base : '#b0aa9f', 0.12)); g.addColorStop(1, baseD); c.fillStyle = fl ? base : g; c.fill(); ol(c);
  if (!wood) stoneRows(c, x + 0.12, y + 0.32, 0.76, 0.4, 2); else { c.strokeStyle = 'rgba(60,40,20,0.4)'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(x + 0.12, y + 0.5); c.lineTo(x + 0.88, y + 0.5); c.stroke(); }
  c.fillStyle = baseD; c.fillRect(x + 0.12, y + 0.72, 0.76, 0.16);
  }
  if (b.t === 'archer') {
    var roof = L === 3 ? ['#d0453c', '#8f2520'] : L === 2 ? ['#3f82bf', '#22507a'] : ['#4f8f45', '#2d5a28'];
    if (st) {
    rr(c, x + 0.22, y - 0.05, 0.56, 0.5, 0.03); g = c.createLinearGradient(x + 0.22, 0, x + 0.78, 0); g.addColorStop(0, fl ? '#f5d0c0' : '#a7754a'); g.addColorStop(1, fl ? '#e5b0a0' : '#6e4726'); c.fillStyle = g; c.fill(); ol(c);
    c.strokeStyle = 'rgba(60,35,15,0.5)'; c.lineWidth = 0.02; for (i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + 0.22 + i * 0.14, y - 0.05); c.lineTo(x + 0.22 + i * 0.14, y + 0.45); c.stroke(); }
    c.fillStyle = '#5b3a1e'; c.fillRect(x + 0.16, y + 0.26, 0.68, 0.07); /* balcony rail */
    c.fillStyle = '#5b3a1e'; for (i = 0; i < 5; i++) c.fillRect(x + 0.18 + i * 0.15, y + 0.26, 0.03, 0.15);
    c.beginPath(); c.moveTo(cx - 0.05, y + 0.22); c.lineTo(cx - 0.05, y + 0.06); c.arc(cx, y + 0.06, 0.05, Math.PI, 0); c.lineTo(cx + 0.05, y + 0.22); c.fillStyle = night ? '#ffcf66' : '#2b2b3a'; c.fill();
    c.beginPath(); c.moveTo(x + 0.1, y); c.quadraticCurveTo(cx, y - 0.06, x + 0.9, y); c.lineTo(cx, y - 0.5 - L * 0.04); c.closePath();
    g = c.createLinearGradient(x + 0.1, 0, x + 0.9, 0); g.addColorStop(0, roof[0]); g.addColorStop(0.55, roof[0]); g.addColorStop(1, roof[1]); c.fillStyle = g; c.fill(); ol(c);
    c.strokeStyle = 'rgba(255,255,255,0.2)'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(x + 0.3, y - 0.04); c.lineTo(cx - 0.02, y - 0.45); c.stroke();
    if (L >= 2) { c.strokeStyle = '#4a3a2a'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(cx, y - 0.5 - L * 0.04); c.lineTo(cx, y - 0.72 - L * 0.04); c.stroke(); }
    if (hq) { c.fillStyle = '#4a3420'; c.fillRect(x + 0.835, y + 0.3, 0.05, 0.16); c.fillStyle = '#2f2a28'; c.fillRect(x + 0.815, y + 0.27, 0.09, 0.05); }
    }
    if (an) {
    if (L >= 2) { c.beginPath(); c.moveTo(cx, y - 0.72 - L * 0.04); c.lineTo(cx + 0.16, y - 0.67 - L * 0.04 + Math.sin(t * 6 + b.id) * 0.02); c.lineTo(cx, y - 0.62 - L * 0.04); c.fillStyle = roof[0]; c.fill(); }
    /* the archer */
    var ax = cx + Math.cos(b.aim || 0) * 0.13;
    circ(c, ax, y + 0.2, 0.08, '#4f7a3a'); circ(c, ax, y + 0.1, 0.065, '#f1c89a');
    c.strokeStyle = '#7a5029'; c.lineWidth = 0.02; c.beginPath(); c.arc(ax + Math.cos(b.aim || 0) * 0.06, y + 0.17, 0.07, (b.aim || 0) - 1.2, (b.aim || 0) + 1.2); c.stroke();
    if (hq) A.flame(c, x + 0.86, y + 0.27, 0.9, t + b.id);
    }
  } else if (b.t === 'bomb') {
    if (st) {
    rr(c, x + 0.15, y + 0.04, 0.7, 0.42, 0.08); g = c.createLinearGradient(0, y + 0.04, 0, y + 0.46); g.addColorStop(0, fl ? '#f0c0b0' : '#9a958c'); g.addColorStop(1, fl ? '#d09888' : '#6c675f'); c.fillStyle = g; c.fill(); ol(c);
    for (i = 0; i < 4; i++) { rr(c, x + 0.17 + i * 0.17, y - 0.04, 0.12, 0.1, 0.02); c.fillStyle = '#b5afa4'; c.fill(); ol(c, 0.018); }
    circ(c, x + 0.24, y + 0.8, 0.05, '#2a2a2e'); circ(c, x + 0.33, y + 0.8, 0.05, '#2a2a2e'); circ(c, x + 0.285, y + 0.73, 0.05, '#34343a');
    }
    if (an) {
    var a = b.aim === undefined ? 0.3 : b.aim;
    c.save(); c.translate(cx, y + 0.16); c.rotate(a);
    rr(c, -0.06, -0.1, 0.5 + L * 0.03, 0.2, 0.08); g = c.createLinearGradient(0, -0.1, 0, 0.1); g.addColorStop(0, '#5a5e68'); g.addColorStop(0.5, '#2f3136'); g.addColorStop(1, '#1d1e22'); c.fillStyle = g; c.fill(); ol(c, 0.02);
    rr(c, 0.36 + L * 0.03, -0.125, 0.08, 0.25, 0.03); c.fillStyle = L === 3 ? '#c9a44a' : '#4a4d55'; c.fill();
    c.restore();
    circ(c, cx, y + 0.16, 0.15, '#3c3f46'); circ(c, cx - 0.04, y + 0.12, 0.05, 'rgba(255,255,255,0.25)');
    if (L >= 2) circ(c, cx, y + 0.16, 0.06, L === 3 ? '#e8c24a' : '#9aa0a8');
    }
  } else if (b.t === 'frost') {
    var gl = 0.5 + Math.sin(t * 3 + b.id) * 0.2, top = y - 0.64 - L * 0.07;
    if (st) {
    c.beginPath(); c.moveTo(cx - 0.2, y + 0.4); c.lineTo(cx - 0.13, y - 0.3); c.lineTo(cx, top); c.lineTo(cx + 0.13, y - 0.3); c.lineTo(cx + 0.2, y + 0.4); c.closePath();
    g = c.createLinearGradient(cx - 0.2, 0, cx + 0.2, 0); g.addColorStop(0, fl ? '#fff' : '#d6f4ff'); g.addColorStop(0.5, fl ? '#fff' : '#8fd3f4'); g.addColorStop(1, fl ? '#fff' : '#4aa2d0'); c.fillStyle = g; c.fill(); ol(c);
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 0.02; c.beginPath(); c.moveTo(cx - 0.08, y + 0.3); c.lineTo(cx - 0.06, y - 0.28); c.lineTo(cx - 0.01, top + 0.1); c.stroke();
    var sp = [[-0.3, 0.02], [0.3, 0.02]]; if (L >= 2) sp.forEach(function (q) { c.beginPath(); c.moveTo(cx + q[0] - 0.06, y + 0.4); c.lineTo(cx + q[0], y + q[1]); c.lineTo(cx + q[0] + 0.06, y + 0.4); c.closePath(); c.fillStyle = '#bfe8fa'; c.fill(); ol(c, 0.02); });
    }
    if (an) {
    if (hq) { c.globalAlpha = 0.15 + gl * 0.15; circ(c, cx, y - 0.1, 0.42, '#bff0ff'); c.globalAlpha = 1; }
    c.globalAlpha = gl; circ(c, cx, y - 0.1, 0.12 + L * 0.02, '#f4feff'); c.globalAlpha = 1;
    if (L === 3) { for (i = 0; i < 3; i++) { var aa = t * 1.5 + i * 2.1; c.save(); c.translate(cx + Math.cos(aa) * 0.3, y - 0.25 + Math.sin(aa) * 0.1); c.rotate(aa); c.fillStyle = '#e8fbff'; c.fillRect(-0.035, -0.035, 0.07, 0.07); c.restore(); } }
    }
  } else if (b.t === 'storm') {
    if (st) {
    rr(c, cx - 0.06, y - 0.35, 0.12, 0.8, 0.03); g = c.createLinearGradient(cx - 0.06, 0, cx + 0.06, 0); g.addColorStop(0, '#8a92a2'); g.addColorStop(1, '#3f4550'); c.fillStyle = g; c.fill(); ol(c, 0.02);
    c.strokeStyle = '#d4943f'; c.lineWidth = 0.045; for (i = 0; i < 4 + L; i++) { c.beginPath(); c.ellipse(cx, y + 0.28 - i * 0.1, 0.15, 0.04, 0, 0, TAU); c.stroke(); }
    c.strokeStyle = 'rgba(255,230,160,0.6)'; c.lineWidth = 0.015; for (i = 0; i < 4 + L; i++) { c.beginPath(); c.ellipse(cx, y + 0.27 - i * 0.1, 0.13, 0.03, 0, Math.PI * 1.1, Math.PI * 1.6); c.stroke(); }
    }
    if (an) {
    var orr = 0.2 + L * 0.03, pulse = 1 + Math.sin(t * 7 + b.id) * 0.08;
    g = c.createRadialGradient(cx, y - 0.45, 0.01, cx, y - 0.45, orr * pulse); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#ffe86b'); g.addColorStop(1, 'rgba(120,120,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(cx, y - 0.45, orr * pulse, 0, TAU); c.fill();
    if (Math.random() < (hq ? 0.18 : 0.08)) { c.strokeStyle = '#fff6a8'; c.lineWidth = 0.022; c.beginPath(); c.moveTo(cx, y - 0.45); var lx = cx, ly = y - 0.45; for (i = 0; i < 3; i++) { lx += (Math.random() - 0.5) * 0.25; ly += 0.08 + Math.random() * 0.06; c.lineTo(lx, ly); } c.stroke(); }
    }
  } else if (b.t === 'barracks') {
    if (st) {
    var tent = fl ? '#fff' : L === 3 ? '#d8c69a' : '#cbb88e';
    c.beginPath(); c.moveTo(x + 0.04, y + 0.45); c.quadraticCurveTo(x + 0.25, y + 0.05, cx, y - 0.25); c.quadraticCurveTo(x + 0.75, y + 0.05, x + 0.96, y + 0.45); c.closePath();
    g = c.createLinearGradient(x, 0, x + 1, 0); g.addColorStop(0, shade('#cbb88e', 0.15)); g.addColorStop(0.5, tent); g.addColorStop(1, '#93805a'); c.fillStyle = fl ? tent : g; c.fill(); ol(c);
    c.strokeStyle = L === 3 ? '#c9a44a' : L === 2 ? '#3f7bd8' : '#b0392b'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(x + 0.12, y + 0.36); c.quadraticCurveTo(cx, y + 0.2, x + 0.88, y + 0.36); c.stroke();
    c.beginPath(); c.moveTo(cx - 0.13, y + 0.45); c.quadraticCurveTo(cx - 0.02, y + 0.25, cx, y + 0.1); c.quadraticCurveTo(cx + 0.02, y + 0.25, cx + 0.13, y + 0.45); c.closePath(); c.fillStyle = '#3b2a1a'; c.fill();
    if (night) { c.globalAlpha = 0.6; c.beginPath(); c.moveTo(cx - 0.08, y + 0.45); c.lineTo(cx, y + 0.2); c.lineTo(cx + 0.08, y + 0.45); c.fillStyle = '#ffb04a'; c.fill(); c.globalAlpha = 1; }
    c.strokeStyle = '#4a3a2a'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(x + 0.86, y + 0.55); c.lineTo(x + 0.86, y - 0.3); c.stroke();
    /* weapon rack */
    c.strokeStyle = '#6b4a2b'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(x + 0.1, y + 0.78); c.lineTo(x + 0.1, y + 0.55); c.moveTo(x + 0.24, y + 0.78); c.lineTo(x + 0.24, y + 0.55); c.stroke();
    c.strokeStyle = '#c9cfd6'; c.beginPath(); c.moveTo(x + 0.14, y + 0.78); c.lineTo(x + 0.17, y + 0.48); c.moveTo(x + 0.2, y + 0.78); c.lineTo(x + 0.2, y + 0.46); c.stroke();
    if (hq) { c.fillStyle = '#4a3420'; c.fillRect(x + 0.055, y + 0.38, 0.05, 0.16); c.fillStyle = '#2f2a28'; c.fillRect(x + 0.035, y + 0.35, 0.09, 0.05); }
    }
    if (an) {
    var fc = L === 3 ? '#d6a72c' : L === 2 ? '#3f7bd8' : '#c0392b', wv = Math.sin(t * 4 + b.id);
    c.beginPath(); c.moveTo(x + 0.86, y - 0.3); c.quadraticCurveTo(x + 0.98, y - 0.28 + wv * 0.03, x + 1.12, y - 0.22 + wv * 0.03); c.lineTo(x + 0.86, y - 0.1); c.closePath(); c.fillStyle = fc; c.fill(); ol(c, 0.018);
    if (hq) A.flame(c, x + 0.08, y + 0.35, 0.9, t + b.id);
    }
  } else if (b.t === 'mine') {
    if (st) {
    c.beginPath(); c.moveTo(x + 0.06, y + 0.62); c.quadraticCurveTo(x + 0.2, y - 0.15, cx, y - 0.22); c.quadraticCurveTo(x + 0.8, y - 0.15, x + 0.94, y + 0.62); c.closePath();
    g = c.createLinearGradient(x, 0, x + 1, 0); g.addColorStop(0, '#9a958c'); g.addColorStop(1, '#5e5a53'); c.fillStyle = g; c.fill(); ol(c);
    circ(c, x + 0.3, y + 0.05, 0.05, 'rgba(255,255,255,0.15)'); circ(c, x + 0.7, y + 0.2, 0.04, 'rgba(0,0,0,0.2)');
    c.beginPath(); c.moveTo(x + 0.3, y + 0.64); c.quadraticCurveTo(cx, y + 0.08, x + 0.7, y + 0.64); c.fillStyle = '#1e1a16'; c.fill();
    if (night) { c.globalAlpha = 0.5; circ(c, cx, y + 0.5, 0.08, '#ffb04a'); c.globalAlpha = 1; }
    c.strokeStyle = '#7a5029'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(x + 0.28, y + 0.66); c.lineTo(x + 0.28, y + 0.27); c.lineTo(x + 0.72, y + 0.27); c.lineTo(x + 0.72, y + 0.66); c.stroke();
    c.strokeStyle = '#6e6a63'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(x + 0.1, y + 0.86); c.lineTo(x + 0.95, y + 0.86); c.moveTo(x + 0.1, y + 0.8); c.lineTo(x + 0.95, y + 0.8); c.stroke();
    rr(c, x + 0.54, y + 0.6, 0.36, 0.2, 0.04); c.fillStyle = '#5a5f66'; c.fill(); ol(c, 0.02);
    circ(c, x + 0.6, y + 0.82, 0.035, '#2a2a2e'); circ(c, x + 0.84, y + 0.82, 0.035, '#2a2a2e');
    for (i = 0; i < L + 2; i++) { var gx = x + 0.6 + (i % 4) * 0.075, gy = y + 0.6 - Math.floor(i / 4) * 0.05; circ(c, gx, gy, 0.045, '#d9a62a'); circ(c, gx - 0.012, gy - 0.012, 0.022, '#fff1a8'); }
    }
    if (an && hq && Math.random() < 0.03) A.sparkle(x + 0.7, y + 0.55);
  }
  /* level stars */
  if (st) {
  for (i = 0; i < L; i++) { var stx = x + 0.2 + i * 0.15, sty = y + 0.8; c.beginPath(); for (j = 0; j < 10; j++) { var ra = j % 2 ? 0.025 : 0.055, an = -Math.PI / 2 + j * Math.PI / 5; c.lineTo(stx + Math.cos(an) * ra, sty + Math.sin(an) * ra); } c.closePath(); c.fillStyle = '#f2b632'; c.fill(); c.strokeStyle = 'rgba(80,50,0,0.6)'; c.lineWidth = 0.012; c.stroke(); }
  }
  if (an) A.damage(c, b);
}

A.damage = function (c, b) {
  if (b.hp >= b.max * 0.99) return;
  var p = Math.max(0, b.hp / b.max);
  c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(b.x + 0.1, b.y - 0.12, 0.8, 0.09);
  c.fillStyle = p > 0.5 ? '#5fd068' : p > 0.25 ? '#f2b632' : '#e5534b'; c.fillRect(b.x + 0.11, b.y - 0.11, 0.78 * p, 0.07);
};

/* ---------- monsters ---------- */
A.monster = function (c, m, t, dark, hq) {
  dark = dark || 0;
  var M = HK.M[m.t], r = M.r, x = m.x, y = m.y, wob = Math.sin((m.walk || 0) * 9 + m.id) * 0.04, fl = m.flash > 0, f = m.face || 1;
  var col = fl ? '#ffffff' : M.col, dark2 = fl ? '#ffdddd' : shade(M.col, -0.35);
  if (M.fly) {
    var hov = Math.sin(t * 3 + m.id) * 0.08;
    ell(c, x, y + r * 0.9, r * 0.7, r * 0.25, 'rgba(0,0,0,0.2)');
    c.globalAlpha = 0.35; circ(c, x - f * r * 0.6, y - 0.25 + hov + 0.06, r * 0.55, col); circ(c, x - f * r * 1.1, y - 0.2 + hov + 0.1, r * 0.35, col); c.globalAlpha = 1;
    var g = c.createRadialGradient(x, y - 0.3 + hov, r * 0.1, x, y - 0.3 + hov, r * 1.1);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, col); g.addColorStop(1, 'rgba(160,220,240,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y - 0.3 + hov, r * 1.1, 0, TAU); c.fill();
    if (M.boss) { c.globalAlpha = 0.5; for (var w = 0; w < 5; w++) { var aa = t + w * 1.25; circ(c, x + Math.cos(aa) * r * 1.3, y - 0.3 + hov + Math.sin(aa) * r * 0.6, 0.08, '#e8f8ff'); } c.globalAlpha = 1; }
    circ(c, x - r * 0.25 + f * 0.04, y - 0.33 + hov, r * 0.14, '#2a3a5a'); circ(c, x + r * 0.25 + f * 0.04, y - 0.33 + hov, r * 0.14, '#2a3a5a');
    A.mbar(c, m, x, y - 0.3 + hov - r * 1.2, r);
    return;
  }
  ell(c, x, y + r * 0.55, r * 1.05, r * 0.32, 'rgba(0,0,0,0.28)');
  if (M.boss && hq) { c.globalAlpha = 0.25 + Math.sin(t * 4) * 0.1; c.strokeStyle = '#c64bff'; c.lineWidth = 0.05; c.beginPath(); c.ellipse(x, y + r * 0.55, r * 1.3 + Math.sin(t * 4) * 0.05, r * 0.42, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  var by = y - r * 0.35 + wob, sq = 1 + wob * 1.5;
  if (m.t === 'skitter') {
    c.strokeStyle = dark2; c.lineWidth = 0.04;
    for (var i = 0; i < 3; i++) { var lp = Math.sin((m.walk || 0) * 18 + i * 2) * 0.06; c.beginPath(); c.moveTo(x - r * 0.3, by + i * 0.05); c.lineTo(x - r * 1.2, by + 0.1 + i * 0.07 + lp); c.moveTo(x + r * 0.3, by + i * 0.05); c.lineTo(x + r * 1.2, by + 0.1 + i * 0.07 - lp); c.stroke(); }
    ell(c, x, by, r * 0.8, r * 0.6, col); ol(c, 0.025);
    ell(c, x - r * 0.2, by - r * 0.25, r * 0.35, r * 0.15, 'rgba(255,255,255,0.18)');
    circ(c, x + f * r * 0.55, by - r * 0.05, r * 0.4, dark2);
    eyeGlow(c, x + f * r * 0.62, by - r * 0.16, '#ffdd55', dark); circ(c, x + f * r * 0.72, by - r * 0.15, 0.04, '#ffdd55'); circ(c, x + f * r * 0.5, by - r * 0.18, 0.04, '#ffdd55');
  } else if (m.t === 'thorn' || m.t === 'bramble') {
    ell(c, x, by, r * 1.0, r * 0.75 * sq, dark2); ol(c, 0.03);
    var tg = c.createRadialGradient(x - r * 0.3, by - r * 0.4, r * 0.1, x, by - r * 0.1, r); tg.addColorStop(0, shade(M.col, 0.35)); tg.addColorStop(1, col);
    ell(c, x, by - r * 0.1, r * 0.9, r * 0.65 * sq, fl ? col : tg);
    c.fillStyle = shade(M.col, 0.25);
    for (i = -2; i <= 2; i++) { var sx = x + i * r * 0.35; c.beginPath(); c.moveTo(sx - 0.05, by - r * 0.45); c.lineTo(sx, by - r * 0.95 - Math.abs(i) * -0.02); c.lineTo(sx + 0.05, by - r * 0.45); c.fill(); }
    circ(c, x + f * r * 0.75, by + r * 0.05, r * 0.32, dark2);
    eyeGlow(c, x + f * r * 0.85, by - r * 0.02, '#ff7a3a', dark); circ(c, x + f * r * 0.85, by - r * 0.02, 0.045, '#ff7a3a');
    if (m.t === 'bramble') { c.strokeStyle = '#6b8a2a'; c.lineWidth = 0.06; c.beginPath(); c.arc(x, by - r * 0.3, r * 0.8, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); circ(c, x - r * 0.4, by - r * 0.7, 0.07, '#d8443a'); circ(c, x + r * 0.3, by - r * 0.75, 0.07, '#d8443a'); }
  } else if (m.t === 'hexer') {
    c.beginPath(); c.moveTo(x - r * 0.75, y + r * 0.4); c.quadraticCurveTo(x - r * 0.6, by - r * 0.8, x, by - r * 1.3); c.quadraticCurveTo(x + r * 0.6, by - r * 0.8, x + r * 0.75, y + r * 0.4); c.closePath(); c.fillStyle = col; c.fill(); ol(c, 0.03);
    circ(c, x, by - r * 0.55, r * 0.38, '#1a0f1e'); eyeGlow(c, x, by - r * 0.55, '#ff5af0', dark);
    circ(c, x - 0.05, by - r * 0.55, 0.035, '#ff5af0'); circ(c, x + 0.06, by - r * 0.55, 0.035, '#ff5af0');
    c.strokeStyle = '#5a3a1a'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(x + f * r * 0.85, y + r * 0.4); c.lineTo(x + f * r * 0.85, by - r * 1.1); c.stroke();
    circ(c, x + f * r * 0.85, by - r * 1.15, 0.07 + (m.atk ? 0.04 : 0), '#e86bff');
  } else if (m.t === 'brute' || m.t === 'hollowk' || m.t === 'heart') {
    var sw = m.atk ? 0.15 : 0;
    ell(c, x - f * r * 0.85, by + r * 0.1 - sw, r * 0.3, r * 0.42, dark2);
    ell(c, x, by, r * 0.9, r * 0.8 * sq, col); ol(c, 0.035);
    eyeGlow(c, x + f * r * 0.15, by - r * 0.35, m.t === 'heart' ? '#ffcc33' : '#ff4a3a', dark);
    ell(c, x, by + r * 0.2, r * 0.55, r * 0.45, shade(M.col, 0.18));
    ell(c, x + f * r * 0.85, by + r * 0.1 - sw, r * 0.3, r * 0.42, dark2);
    circ(c, x + f * r * 0.15 - r * 0.2, by - r * 0.35, r * 0.1, m.t === 'heart' ? '#ffcc33' : '#ff4a3a');
    circ(c, x + f * r * 0.15 + r * 0.2, by - r * 0.35, r * 0.1, m.t === 'heart' ? '#ffcc33' : '#ff4a3a');
    if (m.t === 'hollowk') { c.fillStyle = '#c9a44a'; c.beginPath(); var cy0 = by - r * 0.7; c.moveTo(x - r * 0.4, cy0); for (i = 0; i <= 4; i++) c.lineTo(x - r * 0.4 + i * r * 0.2, cy0 - (i % 2 === 0 ? r * 0.4 : r * 0.15)); c.lineTo(x + r * 0.4, cy0); c.closePath(); c.fill(); }
    if (m.t === 'heart') { var pulse = 1 + Math.sin(t * 6) * 0.08; circ(c, x, by + r * 0.15, r * 0.22 * pulse, '#ff3366'); c.strokeStyle = '#2a0a14'; c.lineWidth = 0.05; for (i = 0; i < 6; i++) { var a2 = i / 6 * TAU + t * 0.5; c.beginPath(); c.moveTo(x + Math.cos(a2) * r * 0.8, by + Math.sin(a2) * r * 0.7); c.lineTo(x + Math.cos(a2) * r * 1.15, by + Math.sin(a2) * r * 1.0); c.stroke(); } }
  } else { /* gloomling */
    c.beginPath(); c.moveTo(x - r, y + r * 0.35);
    c.quadraticCurveTo(x - r * 1.05, by - r * 1.1 * sq, x, by - r * 1.05 * sq);
    c.quadraticCurveTo(x + r * 1.05, by - r * 1.1 * sq, x + r, y + r * 0.35);
    for (i = 0; i < 4; i++) c.quadraticCurveTo(x + r - (i + 0.5) * r * 0.5, y + r * 0.55 + Math.sin(t * 8 + i + m.id) * 0.03, x + r - (i + 1) * r * 0.5, y + r * 0.35);
    c.closePath(); c.fillStyle = col; c.fill(); ol(c, 0.028);
    eyeGlow(c, x + f * 0.05, by - r * 0.3, '#fff6c9', dark);
    c.globalAlpha = 0.3; ell(c, x - r * 0.3, by - r * 0.5, r * 0.25, r * 0.18, '#ffffff'); c.globalAlpha = 1;
    circ(c, x + f * 0.05 - r * 0.3, by - r * 0.3, r * 0.2, '#fff6c9'); circ(c, x + f * 0.05 + r * 0.3, by - r * 0.3, r * 0.2, '#fff6c9');
    circ(c, x + f * 0.08 - r * 0.3, by - r * 0.28, r * 0.09, '#1a1030'); circ(c, x + f * 0.08 + r * 0.3, by - r * 0.28, r * 0.09, '#1a1030');
  }
  if (m.slow) { c.globalAlpha = 0.45; ell(c, x, y + r * 0.2, r * 1.0, r * 0.55, '#bfefff'); c.globalAlpha = 1; }
  if (m.stun > 0) { for (i = 0; i < 3; i++) { var sa = t * 5 + i * 2.1; circ(c, x + Math.cos(sa) * r * 0.6, y - r * 1.3 + Math.sin(sa) * 0.06, 0.04, '#ffe86b'); } }
  A.mbar(c, m, x, y - r * 1.45 - 0.05, r);
};
function eyeGlow(c, x, y, col, dark) { if (dark < 0.3) return; c.globalAlpha = 0.35 * dark; circ(c, x, y, 0.09, col); c.globalAlpha = 1; }
A.mbar = function (c, m, x, y, r) {
  if (m.hp >= m.max) return;
  var w = Math.max(0.5, r * 1.8), p = Math.max(0, m.hp / m.max);
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(x - w / 2, y, w, 0.08);
  c.fillStyle = HK.M[m.t].boss ? '#c64bff' : '#e5534b'; c.fillRect(x - w / 2 + 0.01, y + 0.01, (w - 0.02) * p, 0.06);
};

/* ---------- people (heroes and defenders) ---------- */
A.person = function (c, o, t) {
  /* o: x, y, col, kind ('knight','ranger','mender','foot','bow','cleric'), face, walk, swing, dead, flash, s (scale), hero, hq */
  var s = o.s || 1, x = o.x, f = o.face || 1, wk = o.walk || 0, moving = Math.abs(Math.sin(wk * 12)) > 0.001;
  var step = Math.sin(wk * 12) * 0.06 * s, bob = Math.abs(Math.sin(wk * 12)) * 0.025 * s, sw = o.swing ? 0.5 : 0, y = o.y - bob;
  ell(c, x, o.y + 0.2 * s, 0.25 * s, 0.085 * s, 'rgba(0,0,0,0.32)');
  if (o.dead) { c.globalAlpha = 0.5 + Math.sin(t * 4) * 0.15; circ(c, x, y - 0.1, 0.16 * s, '#cfd6e0'); circ(c, x - 0.05, y - 0.13, 0.025, '#445'); circ(c, x + 0.05, y - 0.13, 0.025, '#445'); c.globalAlpha = 1; return; }
  var body = o.flash ? '#ffffff' : o.col, skin = '#f1c89a', k = o.kind, hq = o.hq;
  /* cape behind heroes */
  if (o.hero && (k === 'knight' || k === 'mender' || k === 'ranger')) {
    var flap = Math.sin(t * 5 + wk * 6) * 0.04 * s - (moving ? f * 0.05 * s : 0);
    c.beginPath(); c.moveTo(x - 0.13 * s, y - 0.24 * s); c.lineTo(x + 0.13 * s, y - 0.24 * s); c.quadraticCurveTo(x + 0.17 * s - f * 0.04 * s, y, x + 0.15 * s - f * 0.1 * s + flap, y + 0.12 * s); c.lineTo(x - 0.15 * s - f * 0.1 * s + flap, y + 0.12 * s); c.quadraticCurveTo(x - 0.17 * s - f * 0.04 * s, y, x - 0.13 * s, y - 0.24 * s); c.closePath();
    c.fillStyle = k === 'knight' ? '#8f2a2a' : k === 'ranger' ? '#2f5a2a' : '#6b4a2b'; c.fill(); ol(c, 0.022 * s);
  }
  /* legs and boots */
  c.strokeStyle = '#3a2a1e'; c.lineWidth = 0.065 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 0.07 * s, y + 0.02 * s); c.lineTo(x - 0.08 * s + step, o.y + 0.18 * s); c.moveTo(x + 0.07 * s, y + 0.02 * s); c.lineTo(x + 0.08 * s - step, o.y + 0.18 * s); c.stroke();
  c.lineCap = 'butt';
  ell(c, x - 0.08 * s + step + f * 0.02 * s, o.y + 0.19 * s, 0.05 * s, 0.03 * s, '#241812'); ell(c, x + 0.08 * s - step + f * 0.02 * s, o.y + 0.19 * s, 0.05 * s, 0.03 * s, '#241812');
  /* body */
  rr(c, x - 0.15 * s, y - 0.26 * s, 0.3 * s, 0.33 * s, 0.09 * s);
  if (hq && !o.flash) { var g = c.createLinearGradient(x - 0.15 * s, 0, x + 0.15 * s, 0); g.addColorStop(0, shade(body.charAt(0) === '#' ? body : '#888888', 0.25)); g.addColorStop(1, shade(body.charAt(0) === '#' ? body : '#888888', -0.25)); c.fillStyle = g; } else c.fillStyle = body;
  c.fill(); ol(c, 0.022 * s);
  c.fillStyle = '#4a3420'; c.fillRect(x - 0.15 * s, y - 0.03 * s, 0.3 * s, 0.055 * s); c.fillStyle = '#d6a72c'; c.fillRect(x - 0.025 * s, y - 0.03 * s, 0.05 * s, 0.055 * s);
  if (k === 'knight' || k === 'foot') { c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x - 0.1 * s, y - 0.22 * s, 0.05 * s, 0.15 * s); }
  /* arm on the back side */
  circ(c, x - f * 0.15 * s, y - 0.1 * s, 0.05 * s, skin);
  /* head */
  circ(c, x, y - 0.38 * s, 0.13 * s, skin); ol(c, 0.02 * s);
  circ(c, x + f * 0.05 * s, y - 0.385 * s, 0.022 * s, '#2a1a10');
  circ(c, x + f * 0.1 * s, y - 0.34 * s, 0.025 * s, 'rgba(230,120,110,0.45)');
  if (k === 'knight' || k === 'foot') {
    c.beginPath(); c.arc(x, y - 0.41 * s, 0.145 * s, Math.PI, 0); c.closePath(); g = c.createLinearGradient(x - 0.14 * s, 0, x + 0.14 * s, 0); g.addColorStop(0, '#e2e7ee'); g.addColorStop(1, '#8a929e'); c.fillStyle = hq ? g : '#b9c0ca'; c.fill(); ol(c, 0.02 * s);
    c.fillStyle = '#6b737e'; c.fillRect(x + (f > 0 ? 0.02 : -0.13) * s, y - 0.43 * s, 0.11 * s, 0.025 * s);
    if (k === 'knight') { c.beginPath(); c.moveTo(x, y - 0.55 * s); c.quadraticCurveTo(x - f * 0.12 * s, y - 0.7 * s, x - f * 0.22 * s, y - 0.6 * s + Math.sin(t * 6) * 0.015); c.lineTo(x - f * 0.05 * s, y - 0.53 * s); c.closePath(); c.fillStyle = o.col; c.fill(); }
    /* sword */
    c.save(); c.translate(x + f * 0.17 * s, y - 0.12 * s); c.rotate(f * (-0.9 + sw * 2.4));
    c.fillStyle = '#eef2f6'; c.beginPath(); c.moveTo(-0.022 * s, -0.04 * s); c.lineTo(-0.022 * s, -0.36 * s); c.lineTo(0, -0.41 * s); c.lineTo(0.022 * s, -0.36 * s); c.lineTo(0.022 * s, -0.04 * s); c.closePath(); c.fill(); ol(c, 0.012 * s);
    c.fillStyle = '#8a6a2a'; c.fillRect(-0.07 * s, -0.05 * s, 0.14 * s, 0.035 * s); c.fillStyle = '#5a3a1a'; c.fillRect(-0.018 * s, -0.02 * s, 0.036 * s, 0.07 * s);
    c.restore();
    if (sw && hq) { c.globalAlpha = 0.35; c.strokeStyle = '#ffffff'; c.lineWidth = 0.04 * s; c.beginPath(); c.arc(x + f * 0.17 * s, y - 0.12 * s, 0.36 * s, f > 0 ? -1.4 : Math.PI + 0.2, f > 0 ? -0.2 : Math.PI + 1.4); c.stroke(); c.globalAlpha = 1; }
    /* shield */
    c.beginPath(); var shx = x - f * 0.2 * s, shy = y - 0.2 * s; c.moveTo(shx - 0.09 * s, shy); c.lineTo(shx + 0.09 * s, shy); c.lineTo(shx + 0.09 * s, shy + 0.13 * s); c.quadraticCurveTo(shx, shy + 0.26 * s, shx - 0.09 * s, shy + 0.13 * s); c.closePath();
    c.fillStyle = k === 'knight' ? '#d6a72c' : '#8d6b3d'; c.fill(); ol(c, 0.02 * s);
    if (k === 'knight') { c.fillStyle = o.col; c.fillRect(shx - 0.02 * s, shy + 0.02 * s, 0.04 * s, 0.16 * s); c.fillRect(shx - 0.06 * s, shy + 0.06 * s, 0.12 * s, 0.04 * s); } else circ(c, shx, shy + 0.09 * s, 0.03 * s, '#c9cfd6');
  } else if (k === 'ranger' || k === 'bow') {
    /* quiver on the back */
    c.save(); c.translate(x - f * 0.1 * s, y - 0.2 * s); c.rotate(-f * 0.4); c.fillStyle = '#6b4a2b'; c.fillRect(-0.04 * s, -0.12 * s, 0.08 * s, 0.24 * s); c.fillStyle = '#e8e8e8'; for (var a = 0; a < 3; a++) c.fillRect((-0.03 + a * 0.025) * s, -0.18 * s, 0.015 * s, 0.07 * s); c.fillStyle = '#d8443a'; for (a = 0; a < 3; a++) c.fillRect((-0.035 + a * 0.025) * s, -0.2 * s, 0.025 * s, 0.03 * s); c.restore();
    c.beginPath(); c.moveTo(x - 0.16 * s, y - 0.37 * s); c.quadraticCurveTo(x - 0.05 * s, y - 0.66 * s, x + f * 0.06 * s, y - 0.66 * s); c.quadraticCurveTo(x + 0.12 * s, y - 0.52 * s, x + 0.16 * s, y - 0.37 * s); c.closePath(); c.fillStyle = k === 'ranger' ? '#2f6a2a' : '#5a4a2a'; c.fill(); ol(c, 0.02 * s);
    if (k === 'ranger') { c.strokeStyle = '#d8443a'; c.lineWidth = 0.015 * s; c.beginPath(); c.moveTo(x + f * 0.06 * s, y - 0.64 * s); c.quadraticCurveTo(x + f * 0.2 * s, y - 0.74 * s, x + f * 0.24 * s, y - 0.68 * s); c.stroke(); }
    c.strokeStyle = '#7a5029'; c.lineWidth = 0.035 * s; c.beginPath(); if (f > 0) c.arc(x + 0.16 * s, y - 0.15 * s, 0.19 * s, -1.2, 1.2); else c.arc(x - 0.16 * s, y - 0.15 * s, 0.19 * s, Math.PI - 1.2, Math.PI + 1.2); c.stroke();
    c.strokeStyle = '#e8e8e8'; c.lineWidth = 0.012 * s; c.beginPath(); c.moveTo(x + f * 0.226 * s, y - 0.33 * s); c.lineTo(x + f * (0.226 - sw * 0.2) * s, y - 0.15 * s); c.lineTo(x + f * 0.226 * s, y + 0.03 * s); c.stroke();
  } else if (k === 'mender' || k === 'cleric') {
    if (k === 'mender') {
      c.beginPath(); c.ellipse(x, y - 0.44 * s, 0.17 * s, 0.05 * s, 0, 0, TAU); c.fillStyle = '#8a5a2a'; c.fill(); ol(c, 0.018 * s);
      c.beginPath(); c.arc(x, y - 0.45 * s, 0.11 * s, Math.PI, 0); c.fillStyle = '#9a6a35'; c.fill(); ol(c, 0.018 * s);
      c.fillStyle = '#7a5029'; c.fillRect(x - 0.15 * s, y - 0.06 * s, 0.3 * s, 0.07 * s); for (var tb = 0; tb < 3; tb++) { c.fillStyle = ['#9aa0a8', '#d6a72c', '#c0392b'][tb]; c.fillRect(x + (-0.1 + tb * 0.08) * s, y - 0.1 * s, 0.03 * s, 0.06 * s); }
      c.save(); c.translate(x + f * 0.18 * s, y - 0.12 * s); c.rotate(f * (-0.6 + sw * 1.6));
      c.fillStyle = '#6b4a2b'; c.fillRect(-0.025 * s, -0.1 * s, 0.05 * s, 0.14 * s);
      c.fillStyle = '#a7adb5'; c.fillRect(-0.02 * s, -0.3 * s, 0.04 * s, 0.22 * s); c.beginPath(); c.arc(0, -0.32 * s, 0.07 * s, 0.4, Math.PI * 2 - 0.4); c.lineWidth = 0.04 * s; c.strokeStyle = '#a7adb5'; c.stroke(); c.restore();
      if (o.fixing) { circ(c, x + f * 0.3 * s, y - 0.3 * s, 0.04 + Math.random() * 0.03, '#ffe86b'); if (hq && Math.random() < 0.3) A.sparkle(x + f * 0.35 * s, y - 0.25 * s); }
    } else {
      c.beginPath(); c.moveTo(x - 0.15 * s, y - 0.3 * s); c.quadraticCurveTo(x, y - 0.62 * s, x + 0.15 * s, y - 0.3 * s); c.lineTo(x + 0.12 * s, y - 0.4 * s); c.quadraticCurveTo(x, y - 0.5 * s, x - 0.12 * s, y - 0.4 * s); c.closePath(); c.fillStyle = '#f4f0e0'; c.fill(); ol(c, 0.018 * s);
      c.strokeStyle = '#c9a44a'; c.lineWidth = 0.035 * s; c.beginPath(); c.moveTo(x + f * 0.2 * s, o.y + 0.15 * s); c.lineTo(x + f * 0.2 * s, y - 0.5 * s); c.stroke();
      c.globalAlpha = 0.5 + Math.sin(t * 4) * 0.2; circ(c, x + f * 0.2 * s, y - 0.53 * s, 0.1 * s, '#fff7c2'); c.globalAlpha = 1; circ(c, x + f * 0.2 * s, y - 0.53 * s, 0.05 * s, '#ffffff');
    }
  }
  /* arm on the front side */
  circ(c, x + f * 0.16 * s, y - 0.1 * s, 0.05 * s, skin);
};

/* ---------- little effects ---------- */
var parts = A.parts = [];
function add(o) { parts.push(o); if (parts.length > 900) parts.splice(0, parts.length - 900); }
A.puff = function (x, y, col, n, spd) { n = n || 1; for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = (spd || 0.6) * (0.4 + Math.random()); add({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.3, life: 0.5 + Math.random() * 0.4, t: 0, col: col, r: 0.05 + Math.random() * 0.06 }); } };
A.smoke = function (x, y) { add({ k: 'smoke', x: x, y: y, vx: 0.1 + Math.random() * 0.1, vy: -0.45, life: 1.4, t: 0, col: 'rgba(70,70,75,1)', r: 0.08 }); };
A.soul = function (x, y, col) { add({ k: 'soul', x: x, y: y, vx: (Math.random() - 0.5) * 0.2, vy: -0.7, life: 0.9, t: 0, col: col, r: 0.12 }); };
A.bits = function (x, y, col, n) { for (var i = 0; i < n; i++) { var a = -Math.PI * Math.random(), v = 1 + Math.random() * 1.5; add({ k: 'bit', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: 6, life: 0.6 + Math.random() * 0.3, t: 0, col: col, r: 0.04 + Math.random() * 0.04, rot: Math.random() * 6 }); } };
A.flash = function (x, y, r) { add({ k: 'flash', x: x, y: y, vx: 0, vy: 0, life: 0.18, t: 0, col: '#fff3c0', r: r }); };
A.flakes = function (x, y, r) { for (var i = 0; i < 8; i++) { var a = Math.random() * TAU, d = Math.random() * r; add({ k: 'flake', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.7, vx: 0, vy: 0.15, life: 0.7, t: 0, col: '#ffffff', r: 0.06, rot: Math.random() * 6 }); } };
A.sparkle = function (x, y) { for (var i = 0; i < 6; i++) { var a = Math.random() * TAU; add({ k: 'spark', x: x + Math.cos(a) * 0.4, y: y + Math.sin(a) * 0.3, vx: 0, vy: -0.4, life: 0.7, t: Math.random() * -0.2, col: '#ffe9a0', r: 0.07 }); } };
A.drawParts = function (c, dt) {
  for (var i = parts.length - 1; i >= 0; i--) {
    var p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; } if (p.t < 0) continue;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt;
    var q = p.t / p.life, al = Math.max(0, 1 - q);
    if (p.k === 'smoke') { c.globalAlpha = 0.35 * al; circ(c, p.x, p.y, p.r + q * 0.25, p.col); }
    else if (p.k === 'soul') { c.globalAlpha = 0.55 * al; circ(c, p.x + Math.sin(p.t * 8) * 0.05, p.y, p.r * (1 - q * 0.5), p.col); c.globalAlpha = 0.9 * al; circ(c, p.x + Math.sin(p.t * 8) * 0.05, p.y, p.r * 0.35, '#ffffff'); }
    else if (p.k === 'bit') { c.globalAlpha = al; c.save(); c.translate(p.x, p.y); c.rotate(p.rot + p.t * 9); c.fillStyle = p.col; c.fillRect(-p.r, -p.r, p.r * 2, p.r * 2); c.restore(); }
    else if (p.k === 'flash') { c.globalAlpha = 0.7 * al; circ(c, p.x, p.y, p.r * (0.5 + q), p.col); }
    else if (p.k === 'flake' || p.k === 'spark') { c.globalAlpha = al; c.strokeStyle = p.col; c.lineWidth = 0.02; var rr0 = p.r * (p.k === 'spark' ? Math.sin(q * Math.PI) : 1); c.beginPath(); for (var j = 0; j < 3; j++) { var an = (p.rot || 0) + j * Math.PI / 3; c.moveTo(p.x - Math.cos(an) * rr0, p.y - Math.sin(an) * rr0); c.lineTo(p.x + Math.cos(an) * rr0, p.y + Math.sin(an) * rr0); } c.stroke(); }
    else { c.globalAlpha = al; circ(c, p.x, p.y, p.r, p.col); }
  }
  c.globalAlpha = 1;
};
/* moving water: ripples and foam along the banks */
A.water = function (c, S, t, hq) {
  var P = A.pal(S), tt = S.map.t, dc = S.map.deco;
  function wet(x, y) { if (!HK.inb(x, y)) return true; var g = tt[HK.idx(x, y)]; return g === 4 || g === 5; }
  c.lineWidth = 0.035;
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    var i = HK.idx(x, y); if (tt[i] !== 4) continue;
    var v = dc[i];
    if (hq) {
      c.strokeStyle = P.water2; c.globalAlpha = 0.55;
      for (var k = 0; k < 2; k++) { var ph = (t * 0.25 + v * 0.01 + k * 0.5) % 1, wy = y + ph, wx = x + 0.2 + ((v >> k) % 5) * 0.08; c.globalAlpha = 0.5 * Math.sin(ph * Math.PI); c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 0.15, wy - 0.06, wx + 0.3, wy); c.stroke(); }
    }
    if ((v + Math.floor(t * 2)) % 9 === 0) { c.globalAlpha = 0.5; circ(c, x + 0.3 + (v % 5) * 0.1, y + 0.5, 0.045, '#e8f8ff'); }
  }
  c.globalAlpha = 1;
};
})();

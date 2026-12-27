/* Hollow Keep: all the art, drawn in code (no image files). Units are tiles: 1 = one map square. */
(function () {
'use strict';
var HK = window.HK, W = HK.W, H = HK.H;
var A = HK.art = {};
var PAL = {
  green: { g1: '#74b153', g2: '#68a548', g3: '#5c9840', tuft: '#4f8a36', fl: ['#f4e27a', '#f7a8c4', '#ffffff'], path: '#cfae72', pathE: '#b8935a', water: '#3d7fa6', water2: '#5aa0c4', tree: ['#2f6b2c', '#3d8236', '#4f9a3f'], trunk: '#6b4a2b', rock: ['#8d8f93', '#a7aaae', '#6e7176'], dark: 'rgba(14,20,48,' },
  mire:  { g1: '#57834a', g2: '#4f7a43', g3: '#466f3b', tuft: '#3c6331', fl: ['#d9d27a', '#b9a6e0', '#e8e8d0'], path: '#a48a62', pathE: '#86704d', water: '#2c5560', water2: '#3f7380', tree: ['#1f4a2a', '#2a5c33', '#36703d'], trunk: '#4f3a26', rock: ['#7b7d78', '#949690', '#5e605c'], dark: 'rgba(10,18,30,' },
  frost: { g1: '#e9eff6', g2: '#dfe8f2', g3: '#d3dfec', tuft: '#c2d1e2', fl: ['#bcd7f2', '#ffffff', '#d5e5f7'], path: '#b9c3d0', pathE: '#9ca8b8', water: '#7fb2d6', water2: '#a9d0ea', tree: ['#2c5545', '#3a6b56', '#4b8068'], trunk: '#5b4632', rock: ['#7e8a9c', '#9aa6b8', '#64707f'], dark: 'rgba(14,22,52,' }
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
A.ground = function (S, px) {
  var P = A.pal(S), cv = document.createElement('canvas'); cv.width = W * px; cv.height = H * px;
  var c = cv.getContext('2d'), t = S.map.t, dc = S.map.deco, x, y, i;
  c.scale(px, px);
  function T(x, y) { return HK.inb(x, y) ? t[HK.idx(x, y)] : 0; }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    i = HK.idx(x, y); var v = dc[i];
    c.fillStyle = v % 3 === 0 ? P.g1 : v % 3 === 1 ? P.g2 : P.g3; c.fillRect(x, y, 1.02, 1.02);
  }
  /* soft color patches */
  var r = HK.rng(S.map.t.length + 77);
  for (i = 0; i < 70; i++) { c.globalAlpha = 0.12; ell(c, r() * W, r() * H, 0.8 + r() * 1.6, 0.5 + r() * 1.2, r() < 0.5 ? P.g3 : P.g1); }
  c.globalAlpha = 1;
  /* water */
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 4 || T(x, y) === 5) {
    c.fillStyle = P.water; c.fillRect(x - 0.02, y - 0.02, 1.04, 1.04);
  }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 4 || T(x, y) === 5) {
    c.strokeStyle = P.water2; c.lineWidth = 0.05; c.globalAlpha = 0.7;
    for (var k = 0; k < 2; k++) { var wy = y + 0.3 + k * 0.4 + (dc[HK.idx(x, y)] % 7) * 0.02; c.beginPath(); c.moveTo(x + 0.15, wy); c.quadraticCurveTo(x + 0.4, wy - 0.08, x + 0.65, wy); c.stroke(); }
    c.globalAlpha = 1;
    /* banks */
    c.fillStyle = 'rgba(60,40,20,0.35)';
    if (T(x - 1, y) !== 4 && T(x - 1, y) !== 5) c.fillRect(x, y, 0.08, 1);
    if (T(x + 1, y) !== 4 && T(x + 1, y) !== 5) c.fillRect(x + 0.92, y, 0.08, 1);
  }
  /* paths */
  c.fillStyle = P.pathE;
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 1) { circ(c, x + 0.5, y + 0.5, 0.5, P.pathE); }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 1) {
    circ(c, x + 0.5, y + 0.5, 0.42, P.path);
    if (T(x + 1, y) === 1 || T(x + 1, y) === 5) c.fillRect(x + 0.5, y + 0.08, 1, 0.84);
    if (T(x, y + 1) === 1 || T(x, y + 1) === 5) c.fillRect(x + 0.08, y + 0.5, 0.84, 1);
    c.fillStyle = P.path;
  }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 1) { /* pebbles */
    var dv = dc[HK.idx(x, y)]; c.fillStyle = 'rgba(80,60,30,0.25)';
    for (k = 0; k < 3; k++) { c.beginPath(); c.arc(x + 0.2 + ((dv >> k) % 6) * 0.11, y + 0.25 + ((dv >> (k + 2)) % 5) * 0.12, 0.03, 0, TAU); c.fill(); }
  }
  /* bridges */
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 5) {
    var horiz = T(x - 1, y) !== 4 || T(x + 1, y) !== 4;
    c.fillStyle = '#8a5f35'; c.fillRect(x - 0.02, y + 0.08, 1.04, 0.84);
    c.strokeStyle = '#5e3f20'; c.lineWidth = 0.04;
    for (k = 0; k < 5; k++) { c.beginPath(); if (horiz) { c.moveTo(x + k * 0.2 + 0.1, y + 0.08); c.lineTo(x + k * 0.2 + 0.1, y + 0.92); } else { c.moveTo(x, y + k * 0.2 + 0.1); c.lineTo(x + 1, y + k * 0.2 + 0.1); } c.stroke(); }
    c.fillStyle = '#5e3f20'; c.fillRect(x - 0.02, y + 0.06, 1.04, 0.07); c.fillRect(x - 0.02, y + 0.87, 1.04, 0.07);
  }
  /* grass tufts and flowers */
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 0) {
    var dv2 = dc[HK.idx(x, y)];
    if (dv2 % 4 === 0) { c.strokeStyle = P.tuft; c.lineWidth = 0.035; var tx = x + 0.2 + (dv2 % 9) * 0.07, ty = y + 0.3 + (dv2 % 5) * 0.1; for (k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(tx, ty + 0.12); c.lineTo(tx + k * 0.06, ty); c.stroke(); } }
    if (dv2 % 11 === 0) circ(c, x + 0.3 + (dv2 % 7) * 0.06, y + 0.7 - (dv2 % 3) * 0.1, 0.045, P.fl[dv2 % 3]);
  }
  /* rocks */
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 3) A.rock(c, x + 0.5, y + 0.55, dc[HK.idx(x, y)], P);
  /* trees, top rows first so lower ones overlap */
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 2) A.tree(c, x + 0.5, y + 0.6, dc[HK.idx(x, y)], P, S.map.pal === 'frost');
  return cv;
};
A.rock = function (c, x, y, v, P) {
  ell(c, x + 0.05, y + 0.25, 0.42, 0.16, 'rgba(0,0,0,0.22)');
  var s = 0.36 + (v % 5) * 0.025;
  c.beginPath(); c.moveTo(x - s, y + 0.2); c.lineTo(x - s * 0.8, y - 0.15); c.lineTo(x - s * 0.2, y - s * 0.95); c.lineTo(x + s * 0.55, y - s * 0.7); c.lineTo(x + s, y + 0.05); c.lineTo(x + s * 0.7, y + 0.25); c.closePath();
  c.fillStyle = P.rock[0]; c.fill();
  c.beginPath(); c.moveTo(x - s * 0.8, y - 0.15); c.lineTo(x - s * 0.2, y - s * 0.95); c.lineTo(x + s * 0.55, y - s * 0.7); c.lineTo(x + s * 0.1, y - 0.05); c.closePath(); c.fillStyle = P.rock[1]; c.fill();
  c.strokeStyle = P.rock[2]; c.lineWidth = 0.03; c.beginPath(); c.moveTo(x + s * 0.1, y - 0.05); c.lineTo(x + 0.05, y + 0.2); c.stroke();
};
A.tree = function (c, x, y, v, P, pine) {
  ell(c, x + 0.08, y + 0.28, 0.42, 0.15, 'rgba(0,0,0,0.25)');
  c.fillStyle = P.trunk; c.fillRect(x - 0.06, y, 0.12, 0.3);
  var s = 0.9 + (v % 5) * 0.06;
  if (pine) {
    for (var k = 0; k < 3; k++) {
      var ty = y - 0.05 - k * 0.27 * s, w = (0.48 - k * 0.12) * s;
      c.beginPath(); c.moveTo(x - w, ty + 0.12); c.lineTo(x, ty - 0.38 * s); c.lineTo(x + w, ty + 0.12); c.closePath(); c.fillStyle = P.tree[k]; c.fill();
      c.beginPath(); c.moveTo(x - w * 0.8, ty + 0.1); c.lineTo(x - w * 0.1, ty - 0.1); c.lineTo(x + w * 0.3, ty + 0.1); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fill();
    }
    return;
  }
  circ(c, x - 0.2 * s, y - 0.25 * s, 0.3 * s, P.tree[0]);
  circ(c, x + 0.2 * s, y - 0.22 * s, 0.3 * s, P.tree[0]);
  circ(c, x, y - 0.45 * s, 0.34 * s, P.tree[1]);
  circ(c, x - 0.1 * s, y - 0.55 * s, 0.18 * s, P.tree[2]);
  if (v % 6 === 0) { circ(c, x + 0.12 * s, y - 0.3 * s, 0.04, '#d8443a'); circ(c, x - 0.18 * s, y - 0.4 * s, 0.04, '#d8443a'); }
};

/* ---------- gates the monsters come out of ---------- */
A.gate = function (c, g, open, t, soon) {
  var x = g.x + 0.5, y = g.y + 0.5;
  ell(c, x, y + 0.3, 0.55, 0.2, 'rgba(0,0,0,0.3)');
  c.fillStyle = '#4b4552'; rr(c, x - 0.55, y - 0.75, 1.1, 1.1, 0.12); c.fill();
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
A.keep = function (c, S, t) {
  var k = HK.KEEP, x = k.x, y = k.y, hp = S.keep.hp / S.keep.max, fl = S.keep.flash > 0;
  ell(c, x + 1.6, y + 3.0, 1.7, 0.35, 'rgba(0,0,0,0.3)');
  /* outer wall */
  c.fillStyle = fl ? '#e8b0a8' : '#9a958c'; rr(c, x + 0.1, y + 0.6, 2.8, 2.3, 0.1); c.fill();
  c.fillStyle = fl ? '#d89890' : '#7c776f'; c.fillRect(x + 0.1, y + 2.4, 2.8, 0.5);
  c.fillStyle = '#b8b2a7'; for (var i = 0; i < 9; i++) c.fillRect(x + 0.15 + i * 0.31, y + 0.45, 0.2, 0.18);
  /* stone lines */
  c.strokeStyle = 'rgba(60,55,50,0.35)'; c.lineWidth = 0.025;
  for (var r = 0; r < 4; r++) { c.beginPath(); c.moveTo(x + 0.1, y + 0.9 + r * 0.45); c.lineTo(x + 2.9, y + 0.9 + r * 0.45); c.stroke(); }
  /* gate door */
  c.fillStyle = '#5a3c22'; c.beginPath(); c.moveTo(x + 1.15, y + 2.9); c.lineTo(x + 1.15, y + 2.35); c.quadraticCurveTo(x + 1.5, y + 2.0, x + 1.85, y + 2.35); c.lineTo(x + 1.85, y + 2.9); c.fill();
  c.strokeStyle = '#3c2814'; c.lineWidth = 0.03; for (i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + 1.3 + i * 0.2, y + 2.25); c.lineTo(x + 1.3 + i * 0.2, y + 2.9); c.stroke(); }
  /* inner keep */
  c.fillStyle = '#aaa59b'; rr(c, x + 0.85, y - 0.2, 1.3, 1.7, 0.06); c.fill();
  c.fillStyle = '#8b867d'; c.fillRect(x + 0.85, y + 1.2, 1.3, 0.3);
  c.fillStyle = '#c4beb2'; for (i = 0; i < 4; i++) c.fillRect(x + 0.88 + i * 0.33, y - 0.36, 0.22, 0.2);
  c.fillStyle = '#2b2b3a'; rr(c, x + 1.38, y + 0.3, 0.24, 0.4, 0.1); c.fill();
  if (S.ph === 'night') { c.fillStyle = '#ffd36b'; rr(c, x + 1.42, y + 0.36, 0.16, 0.3, 0.07); c.fill(); }
  /* corner towers */
  [[0.25, 0.55], [2.75, 0.55], [0.25, 2.55], [2.75, 2.55]].forEach(function (p, j) {
    var tx = x + p[0], ty = y + p[1];
    c.fillStyle = '#a19c92'; c.fillRect(tx - 0.3, ty - 0.55, 0.6, 0.75);
    c.fillStyle = '#85807a'; c.fillRect(tx - 0.3, ty + 0.05, 0.6, 0.15);
    c.beginPath(); c.moveTo(tx - 0.38, ty - 0.5); c.lineTo(tx, ty - 1.05); c.lineTo(tx + 0.38, ty - 0.5); c.closePath(); c.fillStyle = j < 2 ? '#3d5fa8' : '#3a5596'; c.fill();
    c.beginPath(); c.moveTo(tx, ty - 1.05); c.lineTo(tx + 0.38, ty - 0.5); c.lineTo(tx + 0.05, ty - 0.5); c.closePath(); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fill();
    c.fillStyle = '#2b2b3a'; c.fillRect(tx - 0.05, ty - 0.35, 0.1, 0.2);
  });
  /* flag */
  var fx0 = x + 1.5, fy0 = y - 0.36;
  c.strokeStyle = '#4a3a2a'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(fx0, fy0); c.lineTo(fx0, fy0 - 0.9); c.stroke();
  c.beginPath(); c.moveTo(fx0, fy0 - 0.9);
  for (i = 0; i <= 6; i++) c.lineTo(fx0 + i * 0.1, fy0 - 0.9 + Math.sin(t * 5 + i * 0.9) * 0.04 * i / 6);
  for (i = 6; i >= 0; i--) c.lineTo(fx0 + i * 0.1, fy0 - 0.55 + Math.sin(t * 5 + i * 0.9) * 0.04 * i / 6);
  c.closePath(); c.fillStyle = '#d6a72c'; c.fill();
  circ(c, fx0 + 0.27, fy0 - 0.72, 0.07, '#7a2a2a');
  /* cracks when hurt */
  if (hp < 0.66) { c.strokeStyle = 'rgba(30,25,20,0.6)'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(x + 0.5, y + 1.0); c.lineTo(x + 0.7, y + 1.4); c.lineTo(x + 0.55, y + 1.8); c.stroke(); }
  if (hp < 0.33) { c.beginPath(); c.moveTo(x + 2.4, y + 1.2); c.lineTo(x + 2.2, y + 1.6); c.lineTo(x + 2.45, y + 2.1); c.stroke(); if (Math.random() < 0.15) A.puff(x + 0.4 + Math.random() * 2.2, y + 0.6, '#555'); }
};

/* ---------- buildings ---------- */
function isWallAt(S, x, y) { if (!HK.inb(x, y)) return false; var o = S.occ[HK.idx(x, y)]; if (o === -1) return true; var b = o > 0 && S.b[o]; return !!(b && (b.t === 'wall')); }
A.building = function (c, S, b, t) {
  var x = b.x, y = b.y, cx = x + 0.5, cy = y + 0.5, L = b.lv, fl = b.flash > 0;
  if (b.t === 'spikes') {
    c.fillStyle = 'rgba(60,45,30,0.35)'; rr(c, x + 0.1, y + 0.1, 0.8, 0.8, 0.1); c.fill();
    var col = L === 1 ? '#9aa0a8' : L === 2 ? '#c0c6ce' : '#e8d48a';
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) { var sx = x + 0.25 + i * 0.25, sy = y + 0.3 + j * 0.22; c.beginPath(); c.moveTo(sx - 0.06, sy + 0.06); c.lineTo(sx, sy - 0.1); c.lineTo(sx + 0.06, sy + 0.06); c.fillStyle = fl ? '#fff' : col; c.fill(); }
    return;
  }
  ell(c, cx + 0.05, y + 0.92, 0.48, 0.14, 'rgba(0,0,0,0.25)');
  if (b.t === 'wall') {
    var cols = [['#9c6b3c', '#7a5029', '#b98552'], ['#9d9a93', '#7a7770', '#bcb8b0'], ['#6e7480', '#4f5560', '#8e95a3']][L - 1];
    if (fl) cols = ['#f0c0b0', '#d09080', '#ffe0d0'];
    var conn = [isWallAt(S, x + 1, y), isWallAt(S, x - 1, y), isWallAt(S, x, y + 1), isWallAt(S, x, y - 1)];
    c.fillStyle = cols[0];
    if (conn[0]) c.fillRect(cx, y + 0.22, 0.52, 0.5);
    if (conn[1]) c.fillRect(x - 0.02, y + 0.22, 0.52, 0.5);
    if (conn[2]) c.fillRect(x + 0.22, cy, 0.56, 0.52);
    if (conn[3]) c.fillRect(x + 0.22, y - 0.02, 0.56, 0.52);
    rr(c, x + 0.18, y + 0.14, 0.64, 0.62, 0.08); c.fill();
    c.fillStyle = cols[1]; c.fillRect(x + 0.18, y + 0.62, 0.64, 0.16);
    if (conn[0]) c.fillRect(cx, y + 0.6, 0.52, 0.12); if (conn[1]) c.fillRect(x - 0.02, y + 0.6, 0.52, 0.12);
    c.fillStyle = cols[2]; rr(c, x + 0.24, y + 0.16, 0.52, 0.14, 0.05); c.fill();
    if (L === 1) { c.strokeStyle = cols[1]; c.lineWidth = 0.03; for (i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + 0.18 + i * 0.16, y + 0.3); c.lineTo(x + 0.18 + i * 0.16, y + 0.62); c.stroke(); } }
    else if (L === 2) { c.strokeStyle = cols[1]; c.lineWidth = 0.025; c.beginPath(); c.moveTo(x + 0.18, y + 0.46); c.lineTo(x + 0.82, y + 0.46); c.moveTo(cx, y + 0.3); c.lineTo(cx, y + 0.46); c.moveTo(x + 0.35, y + 0.46); c.lineTo(x + 0.35, y + 0.62); c.moveTo(x + 0.65, y + 0.46); c.lineTo(x + 0.65, y + 0.62); c.stroke(); }
    else { c.fillStyle = '#c9a44a'; [[0.3, 0.4], [0.7, 0.4], [0.3, 0.56], [0.7, 0.56]].forEach(function (p) { circ(c, x + p[0], y + p[1], 0.035, '#c9a44a'); }); c.fillStyle = '#3a3f48'; c.fillRect(x + 0.18, y + 0.47, 0.64, 0.04); }
    A.damage(c, b);
    return;
  }
  /* stone base for towers and buildings */
  var base = fl ? '#f0c0b0' : '#a39e94', baseD = fl ? '#d09888' : '#827d74';
  if (b.t === 'barracks' || b.t === 'mine') { base = fl ? '#f0c0b0' : '#8a6a46'; baseD = fl ? '#d09888' : '#6b4f31'; }
  c.fillStyle = base; rr(c, x + 0.12, y + 0.3, 0.76, 0.58, 0.08); c.fill();
  c.fillStyle = baseD; c.fillRect(x + 0.12, y + 0.72, 0.76, 0.16);
  if (b.t === 'archer') {
    c.fillStyle = fl ? '#f5d0c0' : '#8b5e34'; c.fillRect(x + 0.22, y - 0.05, 0.56, 0.5);
    c.fillStyle = '#6b4626'; c.fillRect(x + 0.22, y + 0.3, 0.56, 0.07);
    c.fillStyle = '#2b2b3a'; c.fillRect(cx - 0.05, y + 0.08, 0.1, 0.16);
    c.beginPath(); c.moveTo(x + 0.12, y - 0.02); c.lineTo(cx, y - 0.48 - L * 0.04); c.lineTo(x + 0.88, y - 0.02); c.closePath(); c.fillStyle = L === 3 ? '#b8322c' : L === 2 ? '#2f6a9e' : '#3f7a3a'; c.fill();
    c.beginPath(); c.moveTo(cx, y - 0.48 - L * 0.04); c.lineTo(x + 0.88, y - 0.02); c.lineTo(cx + 0.05, y - 0.02); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fill();
    /* little archer peeking */
    circ(c, cx + Math.cos(b.aim || 0) * 0.12, y - 0.05, 0.08, '#f1c89a');
  } else if (b.t === 'bomb') {
    c.fillStyle = fl ? '#f0c0b0' : '#7f7a72'; rr(c, x + 0.16, y + 0.05, 0.68, 0.4, 0.08); c.fill();
    var a = b.aim === undefined ? 0 : b.aim;
    c.save(); c.translate(cx, y + 0.18); c.rotate(a);
    c.fillStyle = '#2f3136'; rr(c, -0.06, -0.1, 0.48 + L * 0.03, 0.2, 0.08); c.fill(); c.fillStyle = '#4a4d55'; c.fillRect(0.34 + L * 0.03, -0.12, 0.07, 0.24);
    c.restore(); circ(c, cx, y + 0.18, 0.15, '#3c3f46');
    if (L >= 2) circ(c, cx, y + 0.18, 0.06, L === 3 ? '#e8c24a' : '#9aa0a8');
  } else if (b.t === 'frost') {
    var gl = 0.5 + Math.sin(t * 3 + b.id) * 0.2;
    c.beginPath(); c.moveTo(cx - 0.2, y + 0.4); c.lineTo(cx - 0.12, y - 0.3); c.lineTo(cx, y - 0.62 - L * 0.06); c.lineTo(cx + 0.12, y - 0.3); c.lineTo(cx + 0.2, y + 0.4); c.closePath();
    c.fillStyle = fl ? '#fff' : '#8fd3f4'; c.fill();
    c.beginPath(); c.moveTo(cx, y - 0.62 - L * 0.06); c.lineTo(cx + 0.12, y - 0.3); c.lineTo(cx + 0.2, y + 0.4); c.lineTo(cx, y + 0.4); c.closePath(); c.fillStyle = '#5eb4de'; c.fill();
    c.globalAlpha = gl; circ(c, cx, y - 0.1, 0.12 + L * 0.02, '#e8fbff'); c.globalAlpha = 1;
    if (L >= 2) { c.fillStyle = '#bfe8fa'; c.beginPath(); c.moveTo(cx - 0.32, y + 0.4); c.lineTo(cx - 0.26, y + 0.02); c.lineTo(cx - 0.18, y + 0.4); c.fill(); c.beginPath(); c.moveTo(cx + 0.32, y + 0.4); c.lineTo(cx + 0.26, y + 0.02); c.lineTo(cx + 0.18, y + 0.4); c.fill(); }
  } else if (b.t === 'storm') {
    c.fillStyle = '#5b6270'; c.fillRect(cx - 0.05, y - 0.35, 0.1, 0.8);
    c.strokeStyle = '#c98a3a'; c.lineWidth = 0.05; for (i = 0; i < 4; i++) { c.beginPath(); c.ellipse(cx, y + 0.25 - i * 0.12, 0.14, 0.04, 0, 0, TAU); c.stroke(); }
    var g2 = c.createRadialGradient(cx, y - 0.42, 0.01, cx, y - 0.42, 0.2 + L * 0.03); g2.addColorStop(0, '#ffffff'); g2.addColorStop(0.4, '#ffe86b'); g2.addColorStop(1, 'rgba(120,120,255,0)');
    c.fillStyle = g2; c.beginPath(); c.arc(cx, y - 0.42, 0.2 + L * 0.03, 0, TAU); c.fill();
    if (Math.random() < 0.08) { c.strokeStyle = '#fff6a8'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(cx, y - 0.42); c.lineTo(cx + (Math.random() - 0.5) * 0.5, y - 0.3 + Math.random() * 0.2); c.stroke(); }
  } else if (b.t === 'barracks') {
    c.beginPath(); c.moveTo(x + 0.06, y + 0.42); c.lineTo(cx, y - 0.22); c.lineTo(x + 0.94, y + 0.42); c.closePath(); c.fillStyle = fl ? '#fff' : '#c7b48a'; c.fill();
    c.beginPath(); c.moveTo(cx, y - 0.22); c.lineTo(x + 0.94, y + 0.42); c.lineTo(cx, y + 0.42); c.closePath(); c.fillStyle = '#a8946b'; c.fill();
    c.fillStyle = '#3b2a1a'; c.beginPath(); c.moveTo(cx - 0.12, y + 0.42); c.lineTo(cx, y + 0.12); c.lineTo(cx + 0.12, y + 0.42); c.fill();
    c.strokeStyle = '#4a3a2a'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(x + 0.85, y + 0.5); c.lineTo(x + 0.85, y - 0.25); c.stroke();
    c.fillStyle = L === 3 ? '#d6a72c' : L === 2 ? '#3f7bd8' : '#c0392b'; c.beginPath(); c.moveTo(x + 0.85, y - 0.25); c.lineTo(x + 0.85 + 0.25, y - 0.15 + Math.sin(t * 4) * 0.02); c.lineTo(x + 0.85, y - 0.05); c.fill();
  } else if (b.t === 'mine') {
    c.fillStyle = '#6e6a63'; c.beginPath(); c.moveTo(x + 0.1, y + 0.6); c.quadraticCurveTo(cx, y - 0.3, x + 0.9, y + 0.6); c.fill();
    c.fillStyle = '#1e1a16'; c.beginPath(); c.moveTo(x + 0.3, y + 0.62); c.quadraticCurveTo(cx, y + 0.05, x + 0.7, y + 0.62); c.fill();
    c.strokeStyle = '#7a5029'; c.lineWidth = 0.06; c.beginPath(); c.moveTo(x + 0.28, y + 0.64); c.lineTo(x + 0.28, y + 0.25); c.lineTo(x + 0.72, y + 0.25); c.lineTo(x + 0.72, y + 0.64); c.stroke();
    c.fillStyle = '#5a5f66'; rr(c, x + 0.56, y + 0.6, 0.34, 0.2, 0.04); c.fill();
    for (i = 0; i < L + 1; i++) circ(c, x + 0.62 + i * 0.08, y + 0.6, 0.05, '#f2c94c');
  }
  /* level pips */
  for (i = 0; i < L; i++) circ(c, x + 0.2 + i * 0.14, y + 0.8, 0.045, '#f2b632');
  A.damage(c, b);
};
A.damage = function (c, b) {
  if (b.hp >= b.max * 0.99) return;
  var p = Math.max(0, b.hp / b.max);
  c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(b.x + 0.1, b.y - 0.12, 0.8, 0.09);
  c.fillStyle = p > 0.5 ? '#5fd068' : p > 0.25 ? '#f2b632' : '#e5534b'; c.fillRect(b.x + 0.11, b.y - 0.11, 0.78 * p, 0.07);
};

/* ---------- monsters ---------- */
A.monster = function (c, m, t) {
  var M = HK.M[m.t], r = M.r, x = m.x, y = m.y, wob = Math.sin((m.walk || 0) * 9 + m.id) * 0.04, fl = m.flash > 0, f = m.face || 1;
  var col = fl ? '#ffffff' : M.col, dark = fl ? '#ffdddd' : shade(M.col, -0.35);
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
  var by = y - r * 0.35 + wob, sq = 1 + wob * 1.5;
  if (m.t === 'skitter') {
    c.strokeStyle = dark; c.lineWidth = 0.04;
    for (var i = 0; i < 3; i++) { var lp = Math.sin((m.walk || 0) * 18 + i * 2) * 0.06; c.beginPath(); c.moveTo(x - r * 0.3, by + i * 0.05); c.lineTo(x - r * 1.2, by + 0.1 + i * 0.07 + lp); c.moveTo(x + r * 0.3, by + i * 0.05); c.lineTo(x + r * 1.2, by + 0.1 + i * 0.07 - lp); c.stroke(); }
    ell(c, x, by, r * 0.8, r * 0.6, col);
    circ(c, x + f * r * 0.55, by - r * 0.05, r * 0.4, dark);
    circ(c, x + f * r * 0.72, by - r * 0.15, 0.04, '#ffdd55'); circ(c, x + f * r * 0.5, by - r * 0.18, 0.04, '#ffdd55');
  } else if (m.t === 'thorn' || m.t === 'bramble') {
    ell(c, x, by, r * 1.0, r * 0.75 * sq, dark);
    ell(c, x, by - r * 0.1, r * 0.9, r * 0.65 * sq, col);
    c.fillStyle = shade(M.col, 0.25);
    for (i = -2; i <= 2; i++) { var sx = x + i * r * 0.35; c.beginPath(); c.moveTo(sx - 0.05, by - r * 0.45); c.lineTo(sx, by - r * 0.95 - Math.abs(i) * -0.02); c.lineTo(sx + 0.05, by - r * 0.45); c.fill(); }
    circ(c, x + f * r * 0.75, by + r * 0.05, r * 0.32, dark);
    circ(c, x + f * r * 0.85, by - r * 0.02, 0.045, '#ff7a3a');
    if (m.t === 'bramble') { c.strokeStyle = '#6b8a2a'; c.lineWidth = 0.06; c.beginPath(); c.arc(x, by - r * 0.3, r * 0.8, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); circ(c, x - r * 0.4, by - r * 0.7, 0.07, '#d8443a'); circ(c, x + r * 0.3, by - r * 0.75, 0.07, '#d8443a'); }
  } else if (m.t === 'hexer') {
    c.beginPath(); c.moveTo(x - r * 0.75, y + r * 0.4); c.quadraticCurveTo(x - r * 0.6, by - r * 0.8, x, by - r * 1.3); c.quadraticCurveTo(x + r * 0.6, by - r * 0.8, x + r * 0.75, y + r * 0.4); c.closePath(); c.fillStyle = col; c.fill();
    circ(c, x, by - r * 0.55, r * 0.38, '#1a0f1e');
    circ(c, x - 0.05, by - r * 0.55, 0.035, '#ff5af0'); circ(c, x + 0.06, by - r * 0.55, 0.035, '#ff5af0');
    c.strokeStyle = '#5a3a1a'; c.lineWidth = 0.04; c.beginPath(); c.moveTo(x + f * r * 0.85, y + r * 0.4); c.lineTo(x + f * r * 0.85, by - r * 1.1); c.stroke();
    circ(c, x + f * r * 0.85, by - r * 1.15, 0.07 + (m.atk ? 0.04 : 0), '#e86bff');
  } else if (m.t === 'brute' || m.t === 'hollowk' || m.t === 'heart') {
    var sw = m.atk ? 0.15 : 0;
    ell(c, x - f * r * 0.85, by + r * 0.1 - sw, r * 0.3, r * 0.42, dark);
    ell(c, x, by, r * 0.9, r * 0.8 * sq, col);
    ell(c, x, by + r * 0.2, r * 0.55, r * 0.45, shade(M.col, 0.18));
    ell(c, x + f * r * 0.85, by + r * 0.1 - sw, r * 0.3, r * 0.42, dark);
    circ(c, x + f * r * 0.15 - r * 0.2, by - r * 0.35, r * 0.1, m.t === 'heart' ? '#ffcc33' : '#ff4a3a');
    circ(c, x + f * r * 0.15 + r * 0.2, by - r * 0.35, r * 0.1, m.t === 'heart' ? '#ffcc33' : '#ff4a3a');
    if (m.t === 'hollowk') { c.fillStyle = '#c9a44a'; c.beginPath(); var cy0 = by - r * 0.7; c.moveTo(x - r * 0.4, cy0); for (i = 0; i <= 4; i++) c.lineTo(x - r * 0.4 + i * r * 0.2, cy0 - (i % 2 === 0 ? r * 0.4 : r * 0.15)); c.lineTo(x + r * 0.4, cy0); c.closePath(); c.fill(); }
    if (m.t === 'heart') { var pulse = 1 + Math.sin(t * 6) * 0.08; circ(c, x, by + r * 0.15, r * 0.22 * pulse, '#ff3366'); c.strokeStyle = '#2a0a14'; c.lineWidth = 0.05; for (i = 0; i < 6; i++) { var a2 = i / 6 * TAU + t * 0.5; c.beginPath(); c.moveTo(x + Math.cos(a2) * r * 0.8, by + Math.sin(a2) * r * 0.7); c.lineTo(x + Math.cos(a2) * r * 1.15, by + Math.sin(a2) * r * 1.0); c.stroke(); } }
  } else { /* gloomling */
    c.beginPath(); c.moveTo(x - r, y + r * 0.35);
    c.quadraticCurveTo(x - r * 1.05, by - r * 1.1 * sq, x, by - r * 1.05 * sq);
    c.quadraticCurveTo(x + r * 1.05, by - r * 1.1 * sq, x + r, y + r * 0.35);
    for (i = 0; i < 4; i++) c.quadraticCurveTo(x + r - (i + 0.5) * r * 0.5, y + r * 0.55 + Math.sin(t * 8 + i + m.id) * 0.03, x + r - (i + 1) * r * 0.5, y + r * 0.35);
    c.closePath(); c.fillStyle = col; c.fill();
    c.globalAlpha = 0.3; ell(c, x - r * 0.3, by - r * 0.5, r * 0.25, r * 0.18, '#ffffff'); c.globalAlpha = 1;
    circ(c, x + f * 0.05 - r * 0.3, by - r * 0.3, r * 0.2, '#fff6c9'); circ(c, x + f * 0.05 + r * 0.3, by - r * 0.3, r * 0.2, '#fff6c9');
    circ(c, x + f * 0.08 - r * 0.3, by - r * 0.28, r * 0.09, '#1a1030'); circ(c, x + f * 0.08 + r * 0.3, by - r * 0.28, r * 0.09, '#1a1030');
  }
  if (m.slow) { c.globalAlpha = 0.45; ell(c, x, y + r * 0.2, r * 1.0, r * 0.55, '#bfefff'); c.globalAlpha = 1; }
  if (m.stun > 0) { for (i = 0; i < 3; i++) { var sa = t * 5 + i * 2.1; circ(c, x + Math.cos(sa) * r * 0.6, y - r * 1.3 + Math.sin(sa) * 0.06, 0.04, '#ffe86b'); } }
  A.mbar(c, m, x, y - r * 1.45 - 0.05, r);
};
A.mbar = function (c, m, x, y, r) {
  if (m.hp >= m.max) return;
  var w = Math.max(0.5, r * 1.8), p = Math.max(0, m.hp / m.max);
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(x - w / 2, y, w, 0.08);
  c.fillStyle = HK.M[m.t].boss ? '#c64bff' : '#e5534b'; c.fillRect(x - w / 2 + 0.01, y + 0.01, (w - 0.02) * p, 0.06);
};

/* ---------- people (heroes and defenders) ---------- */
A.person = function (c, o, t) {
  /* o: x, y, col, kind ('knight','ranger','mender','foot','bow','cleric'), face, walk, swing, dead, flash, s (scale) */
  var s = o.s || 1, x = o.x, y = o.y, f = o.face || 1, step = Math.sin((o.walk || 0) * 12) * 0.05 * s, sw = o.swing ? 0.5 : 0;
  ell(c, x, y + 0.2 * s, 0.24 * s, 0.08 * s, 'rgba(0,0,0,0.3)');
  if (o.dead) { c.globalAlpha = 0.5; circ(c, x, y, 0.15 * s, '#cfd6e0'); c.globalAlpha = 1; return; }
  var body = o.flash ? '#ffffff' : o.col, skin = '#f1c89a';
  c.strokeStyle = '#3a2a1e'; c.lineWidth = 0.06 * s;
  c.beginPath(); c.moveTo(x - 0.07 * s, y + 0.02 * s); c.lineTo(x - 0.08 * s + step, y + 0.2 * s); c.moveTo(x + 0.07 * s, y + 0.02 * s); c.lineTo(x + 0.08 * s - step, y + 0.2 * s); c.stroke();
  rr(c, x - 0.15 * s, y - 0.25 * s, 0.3 * s, 0.32 * s, 0.08 * s); c.fillStyle = body; c.fill();
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x - 0.15 * s, y - 0.02 * s, 0.3 * s, 0.05 * s);
  circ(c, x, y - 0.37 * s, 0.13 * s, skin);
  var k = o.kind;
  if (k === 'knight' || k === 'foot') {
    c.beginPath(); c.arc(x, y - 0.4 * s, 0.14 * s, Math.PI, 0); c.fillStyle = '#b9c0ca'; c.fill();
    if (k === 'knight') { c.fillStyle = o.col; c.fillRect(x - 0.02 * s, y - 0.6 * s, 0.04 * s, 0.1 * s); }
    c.save(); c.translate(x + f * 0.17 * s, y - 0.12 * s); c.rotate(f * (-0.9 + sw * 2.4));
    c.fillStyle = '#dfe5ec'; c.fillRect(-0.02 * s, -0.36 * s, 0.04 * s, 0.34 * s); c.fillStyle = '#8a6a2a'; c.fillRect(-0.06 * s, -0.04 * s, 0.12 * s, 0.03 * s); c.restore();
    rr(c, x - f * 0.27 * s - 0.08 * s, y - 0.22 * s, 0.16 * s, 0.22 * s, 0.05 * s); c.fillStyle = k === 'knight' ? '#d6a72c' : '#8d6b3d'; c.fill();
  } else if (k === 'ranger' || k === 'bow') {
    c.beginPath(); c.moveTo(x - 0.15 * s, y - 0.38 * s); c.lineTo(x, y - 0.62 * s); c.lineTo(x + 0.15 * s, y - 0.38 * s); c.fillStyle = k === 'ranger' ? '#2f5a2a' : '#5a4a2a'; c.fill();
    c.strokeStyle = '#7a5029'; c.lineWidth = 0.035 * s; c.beginPath(); c.arc(x + f * 0.16 * s, y - 0.15 * s, 0.18 * s, f > 0 ? -1.2 : Math.PI - 1.2 + 0.4, f > 0 ? 1.2 : Math.PI + 1.2 - 0.4 + 0.4); c.stroke();
    c.strokeStyle = '#e8e8e8'; c.lineWidth = 0.015 * s; c.beginPath(); c.moveTo(x + f * 0.22 * s, y - 0.32 * s); c.lineTo(x + f * (0.22 - sw * 0.2) * s, y - 0.15 * s); c.lineTo(x + f * 0.22 * s, y + 0.02 * s); c.stroke();
  } else if (k === 'mender' || k === 'cleric') {
    c.beginPath(); c.arc(x, y - 0.42 * s, 0.14 * s, Math.PI, 0); c.fillStyle = k === 'mender' ? '#8a5a2a' : '#f4f0e0'; c.fill();
    if (k === 'mender') { c.save(); c.translate(x + f * 0.18 * s, y - 0.12 * s); c.rotate(f * (-0.6 + sw * 1.6)); c.fillStyle = '#9aa0a8'; c.fillRect(-0.025 * s, -0.3 * s, 0.05 * s, 0.3 * s); c.beginPath(); c.arc(0, -0.32 * s, 0.07 * s, 0.4, Math.PI * 2 - 0.4); c.lineWidth = 0.04 * s; c.strokeStyle = '#9aa0a8'; c.stroke(); c.restore(); if (o.fixing) { circ(c, x + f * 0.3 * s, y - 0.3 * s, 0.04 + Math.random() * 0.03, '#ffe86b'); } }
    else { c.strokeStyle = '#c9a44a'; c.lineWidth = 0.035 * s; c.beginPath(); c.moveTo(x + f * 0.2 * s, y + 0.15 * s); c.lineTo(x + f * 0.2 * s, y - 0.5 * s); c.stroke(); circ(c, x + f * 0.2 * s, y - 0.52 * s, 0.06 * s, '#fff7c2'); }
  }
  circ(c, x + f * 0.05 * s, y - 0.37 * s, 0.022 * s, '#2a1a10');
};

/* ---------- little effects ---------- */
var parts = A.parts = [];
A.puff = function (x, y, col, n, spd) { n = n || 1; for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = (spd || 0.6) * (0.4 + Math.random()); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.3, life: 0.5 + Math.random() * 0.4, t: 0, col: col, r: 0.05 + Math.random() * 0.06 }); } };
A.drawParts = function (c, dt) {
  for (var i = parts.length - 1; i >= 0; i--) {
    var p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt;
    c.globalAlpha = Math.max(0, 1 - p.t / p.life); circ(c, p.x, p.y, p.r, p.col);
  }
  c.globalAlpha = 1;
  if (parts.length > 900) parts.splice(0, parts.length - 900);
};
})();

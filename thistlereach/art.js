/* Thistlereach: all art is drawn with code (no image files). */
(function () {
'use strict';
var TR = window.TR, T = TR.T;
var TS = TR.TS = 32;
var cache = {};

function speck(g, R, n, cols, sz) { for (var i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(R() * cols.length)]; var s = sz || (1 + Math.floor(R() * 2)); g.fillRect(Math.floor(R() * TS), Math.floor(R() * TS), s, s); } }
function base(g, c) { g.fillStyle = c; g.fillRect(0, 0, TS, TS); }
var THEMES = {
  crypt: { f: '#4a4f5c', f2: ['#555b69', '#3f444f', '#5d6372'], w: '#2a2d35', wt: '#6a7080', ore: '#c8763a' },
  hollow: { f: '#4d3c2c', f2: ['#5a4734', '#3f3124', '#634e38'], w: '#2a2018', wt: '#6e5840', ore: '#d9e2ea' },
  frost: { f: '#7fa6bf', f2: ['#8fb6cf', '#6f96af', '#a9cde0'], w: '#3a5a72', wt: '#cfe9f7', ore: '#9fb4c9' },
  ember: { f: '#3a2624', f2: ['#46302c', '#2e1e1c', '#5a2a1e'], w: '#1c1110', wt: '#6a3020', ore: '#ff6a3d' },
  world: { f: '#555', f2: ['#666'], w: '#333', wt: '#777', ore: '#c8763a' }
};
TR.THEMES = THEMES;

function grassBase(g, R, dark) {
  base(g, dark ? '#3c6634' : '#5c9a42');
  speck(g, R, 26, dark ? ['#2f5229', '#476f3a', '#335c2c'] : ['#4f8a38', '#6aab4c', '#558f3d', '#76b555']);
  for (var i = 0; i < 6; i++) { g.strokeStyle = dark ? '#2b4a25' : '#4a8233'; g.beginPath(); var x = R() * TS, y = R() * TS; g.moveTo(x, y); g.lineTo(x + 1, y - 3); g.stroke(); }
}
function drawTree(g, R, kind) {
  if (kind === 'snow') {
    base(g, '#eef4f8'); speck(g, R, 10, ['#dfe8ef', '#ffffff']);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(17, 28, 10, 3, 0, 0, 7); g.fill();
    g.fillStyle = '#5a3d24'; g.fillRect(14, 22, 4, 7);
    [[16, 3, 8, 12], [16, 8, 11, 18], [16, 13, 13, 24]].forEach(function (p) { g.fillStyle = '#245a3c'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] - p[2], p[3]); g.lineTo(p[0] + p[2], p[3]); g.closePath(); g.fill(); g.fillStyle = '#f4fbff'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] - p[2] * 0.45, p[1] + (p[3] - p[1]) * 0.45); g.lineTo(p[0] + p[2] * 0.45, p[1] + (p[3] - p[1]) * 0.45); g.closePath(); g.fill(); });
    return;
  }
  if (kind === 'swamp') { base(g, '#4f6b3c'); speck(g, R, 18, ['#445d34', '#5b7a45', '#3d5a40']); }
  else grassBase(g, R, kind === 'dark');
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(17, 28, 11, 3.5, 0, 0, 7); g.fill();
  g.fillStyle = kind === 'dark' ? '#3a2a20' : kind === 'swamp' ? '#4a3a2a' : '#6b4a2c'; g.fillRect(13, 18, 6, 11);
  var cs = kind === 'dark' ? ['#1f3d24', '#2a4f2c', '#183220'] : kind === 'swamp' ? ['#56703a', '#6a8446', '#4a6232'] : ['#2f7a34', '#3f9640', '#27682c'];
  var blobs = [[16, 11, 10], [9, 15, 7], [23, 15, 7], [16, 6, 7]];
  blobs.forEach(function (b, i) { g.fillStyle = cs[i % 3]; g.beginPath(); g.arc(b[0], b[1], b[2], 0, 7); g.fill(); });
  g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.arc(13, 7, 4, 0, 7); g.fill();
  if (kind === 'swamp') { g.strokeStyle = '#7e9a52'; for (var i = 0; i < 5; i++) { g.beginPath(); var x = 8 + i * 4; g.moveTo(x, 14); g.lineTo(x + R() * 2 - 1, 22 + R() * 4); g.stroke(); } }
}
function rock(g, R, c1, c2, c3, snow) {
  base(g, c1);
  for (var i = 0; i < 7; i++) { g.fillStyle = [c2, c3][i % 2]; g.beginPath(); var x = R() * TS, y = R() * TS, r = 5 + R() * 8; g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x + r * 0.3, y + r); g.lineTo(x - r, y + r * 0.4); g.closePath(); g.fill(); }
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(R() * TS, R() * TS); g.lineTo(R() * TS, R() * TS); g.stroke(); }
  if (snow) { g.fillStyle = '#f4fbff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(TS, 0); g.lineTo(TS, 8 + R() * 4); g.lineTo(TS * 0.6, 12); g.lineTo(TS * 0.3, 7); g.lineTo(0, 11); g.closePath(); g.fill(); }
}
function water(g, R, deep) {
  base(g, deep ? '#25588f' : '#3a87c2');
  speck(g, R, 10, deep ? ['#2a62a0', '#204d80'] : ['#4593cc', '#3279b0']);
  g.strokeStyle = deep ? 'rgba(160,200,255,.25)' : 'rgba(220,240,255,.35)'; g.lineWidth = 1.5;
  for (var i = 0; i < 3; i++) { var x = R() * 24, y = 4 + R() * 24; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - 2, x + 6, y); g.stroke(); }
}
function planks(g, R, c, horiz) {
  base(g, c); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1;
  for (var i = 0; i < 4; i++) { g.beginPath(); if (horiz) { g.moveTo(0, i * 8 + 0.5); g.lineTo(TS, i * 8 + 0.5); } else { g.moveTo(i * 8 + 0.5, 0); g.lineTo(i * 8 + 0.5, TS); } g.stroke(); }
  speck(g, R, 8, ['rgba(0,0,0,.12)', 'rgba(255,255,255,.08)']);
  for (i = 0; i < 3; i++) { g.fillStyle = 'rgba(0,0,0,.3)'; var a = Math.floor(R() * 4) * 8 + 4; if (horiz) g.fillRect(Math.floor(R() * TS), a - 4, 1, 8); else g.fillRect(a - 4, Math.floor(R() * TS), 8, 1); }
}
function stones(g, R, c, mortar) {
  base(g, mortar);
  for (var y = 0; y < 4; y++) for (var x = 0; x < 4; x++) {
    var ox = (y % 2) * 4; g.fillStyle = c[Math.floor(R() * c.length)];
    g.beginPath(); g.roundRect ? g.roundRect(x * 8 + ox - 3, y * 8 + 1, 7, 6, 2) : g.rect(x * 8 + ox - 3, y * 8 + 1, 7, 6); g.fill();
  }
}

function drawTile(g, t, v, theme) {
  var R = TR.rng(t * 131 + v * 977 + (theme ? theme.length * 31 : 0));
  var th = THEMES[theme] || THEMES.crypt;
  switch (t) {
    case T.GRASS: grassBase(g, R); break;
    case T.FLOWERS: grassBase(g, R); for (var i = 0; i < 6; i++) { g.fillStyle = ['#ffe066', '#ff8fb1', '#ffffff', '#b38cff'][Math.floor(R() * 4)]; var x = 2 + R() * 28, y = 2 + R() * 28; g.fillRect(x, y, 2, 2); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x + 1, y - 1, 1, 1); } break;
    case T.DARK: grassBase(g, R, 1); break;
    case T.SAND: base(g, '#e2cd8e'); speck(g, R, 30, ['#d6bf7c', '#ecd9a2', '#cbb26e']); break;
    case T.SHALLOW: water(g, R, 0); break;
    case T.DEEP: water(g, R, 1); break;
    case T.HILL: base(g, '#9a8a66'); speck(g, R, 30, ['#8a7a58', '#aa9a74', '#7c6e50']); for (i = 0; i < 3; i++) { g.fillStyle = '#7d7468'; g.beginPath(); g.arc(R() * TS, R() * TS, 1.5 + R() * 2, 0, 7); g.fill(); } break;
    case T.MOUNT: rock(g, R, '#6e665a', '#7f776a', '#5a5348'); break;
    case T.SNOWMOUNT: rock(g, R, '#7d8790', '#8f99a2', '#68737d', 1); break;
    case T.BASALT: rock(g, R, '#2e2828', '#3c3434', '#241f1f'); g.strokeStyle = '#c24a1e'; g.beginPath(); g.moveTo(R() * TS, 0); g.lineTo(R() * TS, TS); g.stroke(); break;
    case T.SWAMP: base(g, '#4f6b3c'); speck(g, R, 22, ['#445d34', '#5b7a45', '#3d5a40']); g.fillStyle = 'rgba(60,90,80,.7)'; g.beginPath(); g.ellipse(8 + R() * 16, 8 + R() * 16, 6, 3, 0, 0, 7); g.fill(); break;
    case T.SNOW: base(g, '#eaf2f7'); speck(g, R, 16, ['#d9e5ee', '#ffffff', '#cfdde8']); break;
    case T.TREE: grassBase(g, R); break;
    case T.SNOWTREE: base(g, '#eaf2f7'); speck(g, R, 16, ['#d9e5ee', '#ffffff', '#cfdde8']); break;
    case T.DARKTREE: grassBase(g, R, 1); break;
    case T.SWAMPTREE: base(g, '#4f6b3c'); speck(g, R, 22, ['#445d34', '#5b7a45', '#3d5a40']); break;
    case T.ROAD: base(g, '#b38c5c'); speck(g, R, 26, ['#a37c4e', '#c29b6a', '#97724a']); break;
    case T.COBBLE: stones(g, R, ['#9a9a94', '#8a8a84', '#a8a8a0'], '#6b6b66'); break;
    case T.WALL: base(g, '#5e5a55'); for (var yy = 0; yy < 4; yy++) for (var xx = 0; xx < 3; xx++) { g.fillStyle = ['#8a847a', '#7a756c', '#948e84'][Math.floor(R() * 3)]; g.fillRect(xx * 11 + (yy % 2) * 5 - 4, yy * 8 + 1, 10, 6); } g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, TS, 2); break;
    case T.WOOD: planks(g, R, '#a0703f', 1); break;
    case T.BRIDGE: water(g, R, 0); planks(g, R, '#8a5e34', 0); g.fillStyle = '#5a3a20'; g.fillRect(0, 0, TS, 2); g.fillRect(0, 30, TS, 2); break;
    case T.ASH: base(g, '#58504d'); speck(g, R, 30, ['#4a4340', '#665d59', '#3e3836', '#6e3a2a']); break;
    case T.LAVA: base(g, '#c43a12'); for (i = 0; i < 8; i++) { g.fillStyle = ['#ff7a1a', '#ffb02e', '#e85a14'][i % 3]; g.beginPath(); g.arc(R() * TS, R() * TS, 2 + R() * 4, 0, 7); g.fill(); } g.fillStyle = 'rgba(40,10,0,.35)'; g.beginPath(); g.ellipse(R() * TS, R() * TS, 6, 3, 0, 0, 7); g.fill(); break;
    case T.CFLOOR: base(g, th.f); speck(g, R, 30, th.f2); break;
    case T.CWALL: base(g, th.w); for (i = 0; i < 5; i++) { g.fillStyle = i % 2 ? th.wt : th.w; g.globalAlpha = 0.5; g.beginPath(); var cx = R() * TS, cy = R() * TS, r = 4 + R() * 6; g.moveTo(cx, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx, cy + r * 0.7); g.lineTo(cx - r, cy); g.closePath(); g.fill(); } g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 0, TS, 3); break;
    case T.DOWN: case T.UP:
      base(g, theme === 'world' ? '#8a7a5a' : th.f);
      g.fillStyle = '#111'; g.fillRect(4, 4, 24, 24);
      for (i = 0; i < 4; i++) { g.fillStyle = t === T.DOWN ? 'rgb(' + (110 - i * 25) + ',' + (100 - i * 22) + ',' + (90 - i * 20) + ')' : 'rgb(' + (60 + i * 25) + ',' + (55 + i * 22) + ',' + (50 + i * 20) + ')'; g.fillRect(5, 5 + i * 6, 22, 5); }
      g.strokeStyle = '#000'; g.strokeRect(4.5, 4.5, 23, 23); break;
    case T.DOOR: base(g, '#5e5a55'); g.fillStyle = '#7a4a24'; g.fillRect(5, 2, 22, 30); g.fillStyle = '#5a3418'; g.fillRect(15, 2, 2, 30); g.fillStyle = '#e8c34a'; g.fillRect(20, 16, 3, 3); break;
    case T.FENCE: stones(g, R, ['#9a9a94', '#8a8a84'], '#6b6b66'); g.fillStyle = '#7a5530'; g.fillRect(0, 12, TS, 4); g.fillRect(0, 20, TS, 4); g.fillStyle = '#5e3e20'; g.fillRect(4, 6, 5, 24); g.fillRect(22, 6, 5, 24); break;
    case T.LEAVES: grassBase(g, R); for (i = 0; i < 9; i++) { g.fillStyle = ['#d8752a', '#e8a33a', '#b8442a', '#c9902e'][Math.floor(R() * 4)]; g.beginPath(); g.ellipse(2 + R() * 28, 2 + R() * 28, 2.2, 1.2, R() * 3, 0, 7); g.fill(); } break;
    case T.AMBERTREE: grassBase(g, R); for (i = 0; i < 6; i++) { g.fillStyle = ['#d8752a', '#e8a33a', '#b8442a'][Math.floor(R() * 3)]; g.fillRect(2 + R() * 28, 2 + R() * 28, 2, 2); } break;
    case T.DUNE: base(g, '#e6c27e'); speck(g, R, 24, ['#d8b26c', '#f0d496', '#cfa45e']); g.strokeStyle = 'rgba(160,110,50,.35)'; g.lineWidth = 1.2; for (i = 0; i < 3; i++) { var dy = 6 + i * 9 + R() * 3; g.beginPath(); g.moveTo(0, dy); g.quadraticCurveTo(16, dy - 4, 32, dy); g.stroke(); } break;
    case T.CACTUS: base(g, '#e6c27e'); speck(g, R, 24, ['#d8b26c', '#f0d496', '#cfa45e']); break;
    case T.MESA: rock(g, R, '#a5553a', '#b8684a', '#8a432c'); g.fillStyle = 'rgba(255,220,180,.18)'; g.fillRect(0, 10, TS, 2); g.fillRect(0, 21, TS, 2); break;
    case T.HEATH: base(g, '#6f7a52'); speck(g, R, 30, ['#7d6a8a', '#8a7298', '#5e6a48', '#9a7aa8', '#66704c']); break;
    case T.GLASS: base(g, '#3a3050'); speck(g, R, 26, ['#4a3e66', '#2e2640', '#5a4a80']); for (i = 0; i < 4; i++) { g.fillStyle = 'rgba(200,170,255,.7)'; g.fillRect(R() * TS, R() * TS, 1.5, 1.5); } break;
    case T.SHARD: base(g, '#3a3050'); for (i = 0; i < 4; i++) { var sx = 4 + R() * 22, sh = 14 + R() * 14; g.fillStyle = ['#8a5cff', '#b48aff', '#6a3cd8'][i % 3]; g.beginPath(); g.moveTo(sx, 31); g.lineTo(sx + 3, 31 - sh); g.lineTo(sx + 7, 31); g.closePath(); g.fill(); } g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(8, 6, 2, 8); break;
    default: base(g, '#f0f');
  }
}
TR.tileCanvas = function (t, v, theme) {
  var key = t + ':' + v + ':' + theme;
  var c = cache[key]; if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = TS;
  drawTile(c.getContext('2d'), t, v, theme); cache[key] = c; return c;
};

/* ---------- trees (drawn taller than a tile, sorted with creatures) ---------- */
var treeCache = {};
TR.TREE_KINDS = ['oak', 'pine', 'ash', 'yew', 'ironwood', 'swamp', 'snowpine', 'amber', 'cactus'];
TR.treeSprite = function (kind, v) {
  var key = kind + v; if (treeCache[key]) return treeCache[key];
  var c = document.createElement('canvas'); c.width = 40; c.height = 56; var g = c.getContext('2d'), R = TR.rng(kind.length * 97 + v * 13);
  g.translate(4, 8); // tile area is x 0..32, y 16..48 of the 32x48 box
  var sc = 0.9 + v * 0.06, shift = (v - 1.5) * 8;
  function tone(hex, d) { var n = parseInt(hex.slice(1), 16), r = Math.max(0, Math.min(255, (n >> 16) + d)), gg = Math.max(0, Math.min(255, ((n >> 8) & 255) + d)), b = Math.max(0, Math.min(255, (n & 255) + d)); return '#' + ((1 << 24) + (r << 16) + (gg << 8) + b).toString(16).slice(1); }
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(17, 45, 12, 4, 0, 0, 7); g.fill();
  function trunk(col, w, h) { g.fillStyle = col; g.fillRect(16 - w / 2, 46 - h, w, h); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(16, 46 - h, w / 2, h); g.fillStyle = col; g.beginPath(); g.moveTo(16 - w / 2 - 2, 46); g.lineTo(16 - w / 2, 42); g.lineTo(16 + w / 2, 42); g.lineTo(16 + w / 2 + 2, 46); g.fill(); }
  function blob(x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function cone(cy, w, h, col, snow) { g.fillStyle = tone(col, -18); g.beginPath(); g.moveTo(16, cy - h); g.lineTo(16 - w, cy); g.lineTo(16 + w, cy); g.closePath(); g.fill(); g.fillStyle = col; g.beginPath(); g.moveTo(16, cy - h); g.lineTo(16 - w, cy); g.lineTo(17, cy - 1); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(16 - w, cy); g.lineTo(16, cy - h); g.lineTo(16 + w, cy); g.stroke(); if (snow) { g.fillStyle = '#f4fbff'; g.beginPath(); g.moveTo(16, cy - h); g.lineTo(16 - w * 0.5, cy - h * 0.5); g.lineTo(16 - w * 0.15, cy - h * 0.42); g.lineTo(16 + w * 0.2, cy - h * 0.5); g.lineTo(16 + w * 0.5, cy - h * 0.48); g.closePath(); g.fill(); } }
  if (kind === 'pine' || kind === 'snowpine') {
    trunk('#5a3d24', 4, 10); var col = kind === 'snowpine' ? '#245a3c' : tone('#2f6a3a', shift);
    cone(42 * 1, 13 * sc, 14, col, kind === 'snowpine'); cone(33, 11 * sc, 14, tone(col, 6), kind === 'snowpine'); cone(24, 8 * sc, 13, tone(col, 12), kind === 'snowpine'); cone(15, 5 * sc, 10, tone(col, 18), kind === 'snowpine');
  } else if (kind === 'cactus') {
    var cc0 = tone('#4f8a3a', shift / 2); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(17, 45, 9, 3, 0, 0, 7); g.fill();
    function arm(x, y, w, h) { g.fillStyle = cc0; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, w / 2) : g.rect(x, y, w, h); g.fill(); g.fillStyle = tone(cc0, 22); g.fillRect(x + 1, y + 2, 1.5, h - 4); }
    arm(12.5, 14 + v * 2, 8, 32 - v * 2); arm(5, 22, 6, 12); g.fillStyle = cc0; g.fillRect(8, 30, 6, 4); arm(22, 18 + v, 6, 11); g.fillStyle = cc0; g.fillRect(19, 25 + v, 5, 4);
    g.fillStyle = 'rgba(255,255,230,.7)'; for (var ci2 = 0; ci2 < 10; ci2++) g.fillRect(6 + R() * 22, 16 + R() * 28, 1, 1);
    if (v === 2) { g.fillStyle = '#ff7ab0'; g.beginPath(); g.arc(16.5, 14, 2.2, 0, 7); g.fill(); }
  } else if (kind === 'swamp') {
    trunk('#4a3a2a', 5, 18); var sc2 = ['#56703a', '#6a8446', '#4a6232'];
    [[16, 18, 11], [8, 22, 7], [24, 22, 7]].forEach(function (b, i) { blob(b[0], b[1], b[2] * sc, sc2[i % 3]); });
    g.strokeStyle = '#7e9a52'; g.lineWidth = 1.5; for (var i = 0; i < 9; i++) { var x = 5 + i * 2.8; g.beginPath(); g.moveTo(x, 20); g.quadraticCurveTo(x + 1, 30, x + R() * 2 - 1, 34 + R() * 6); g.stroke(); }
  } else {
    var P = { amber: ['#d8752a', '#e8a33a', '#b8442a', '#5a3a24', 15, 11], oak: ['#2f7a34', '#3f9640', '#27682c', '#6b4a2c', 15, 11], ash: ['#7aa04a', '#93b85a', '#668a3c', '#cfc0a0', 17, 9], yew: ['#1f4f2c', '#2c6338', '#173f22', '#7a3a2a', 13, 10], ironwood: ['#214a4a', '#2d5f5c', '#163838', '#3a3a42', 21, 9] }[kind];
    trunk(P[3], kind === 'ironwood' ? 6 : 5, P[4]);
    var cy = 46 - P[4] - P[5] + 4, r = P[5] * sc;
    blob(16, cy + 3, r + 1, 'rgba(0,0,0,.28)');
    [[16, cy, r], [16 - r * 0.75, cy + r * 0.35, r * 0.72], [16 + r * 0.75, cy + r * 0.35, r * 0.72], [16, cy - r * 0.55, r * 0.75]].forEach(function (b, i) { blob(b[0], b[1], b[2], tone([P[2], P[0], P[0], P[1]][i], shift / 2)); });
    g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); g.arc(16, cy, r, 0.2, Math.PI - 0.2); g.stroke();
    for (var k = 0; k < 7; k++) { blob(16 + (R() - 0.6) * r * 1.4, cy - r * 0.2 + (R() - 0.6) * r, 1.6 + R() * 1.6, 'rgba(255,255,255,.14)'); }
    if (kind === 'yew') for (k = 0; k < 6; k++) blob(16 + (R() - 0.5) * r * 1.6, cy + (R() - 0.3) * r, 1.1, '#d0303a');
    if (kind === 'ash') for (k = 0; k < 4; k++) blob(16 + (R() - 0.5) * r * 1.6, cy + (R() - 0.3) * r, 1.3, '#e8d060');
  }
  treeCache[key] = c; return c;
};

/* ---------- objects ---------- */
function shadow(g, x, y, w) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y, w, w * 0.35, 0, 0, 7); g.fill(); }
TR.drawObj = function (g, o, x, y, time, theme) {
  var cx = x + 16, cy = y + 16;
  switch (o.k) {
    case 'forge':
      shadow(g, cx, y + 29, 14); g.fillStyle = '#5a554e'; g.fillRect(x + 3, y + 8, 26, 21); g.fillStyle = '#3a3632'; g.fillRect(x + 7, y + 14, 18, 10);
      var f = Math.sin(time * 9) * 2; g.fillStyle = '#ff8a1a'; g.beginPath(); g.moveTo(x + 9, y + 24); g.quadraticCurveTo(cx, y + 8 + f, x + 23, y + 24); g.fill(); g.fillStyle = '#ffd34d'; g.beginPath(); g.moveTo(x + 12, y + 24); g.quadraticCurveTo(cx, y + 14 - f, x + 20, y + 24); g.fill();
      g.fillStyle = '#4a4540'; g.fillRect(x + 11, y + 1, 10, 8); break;
    case 'anvil':
      shadow(g, cx, y + 28, 12); g.fillStyle = '#5c4630'; g.fillRect(x + 11, y + 18, 10, 10); g.fillStyle = '#3d4248'; g.beginPath(); g.moveTo(x + 4, y + 10); g.lineTo(x + 28, y + 10); g.lineTo(x + 24, y + 18); g.lineTo(x + 8, y + 18); g.closePath(); g.fill(); g.fillStyle = '#6b737c'; g.fillRect(x + 4, y + 9, 24, 3); break;
    case 'oven':
      shadow(g, cx, y + 29, 13); g.fillStyle = '#9a6a4a'; g.beginPath(); g.arc(cx, y + 18, 13, Math.PI, 0); g.lineTo(x + 29, y + 29); g.lineTo(x + 3, y + 29); g.fill(); g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(cx, y + 24, 6, Math.PI, 0); g.fill(); g.fillStyle = '#ff9a2a'; g.fillRect(cx - 4, y + 22, 8, 2); break;
    case 'well':
      shadow(g, cx, y + 29, 13); g.fillStyle = '#8a8a84'; g.beginPath(); g.ellipse(cx, y + 22, 12, 7, 0, 0, 7); g.fill(); g.fillStyle = '#25588f'; g.beginPath(); g.ellipse(cx, y + 21, 8, 4, 0, 0, 7); g.fill();
      g.fillStyle = '#6b4a2c'; g.fillRect(x + 4, y + 3, 3, 19); g.fillRect(x + 25, y + 3, 3, 19); g.fillStyle = '#a0402a'; g.beginPath(); g.moveTo(x + 1, y + 6); g.lineTo(cx, y - 2); g.lineTo(x + 31, y + 6); g.fill(); break;
    case 'board':
      shadow(g, cx, y + 29, 12); g.fillStyle = '#6b4a2c'; g.fillRect(x + 6, y + 14, 3, 15); g.fillRect(x + 23, y + 14, 3, 15); g.fillStyle = '#a0703f'; g.fillRect(x + 2, y + 3, 28, 16);
      g.fillStyle = '#f4ecd6'; g.fillRect(x + 5, y + 5, 8, 10); g.fillRect(x + 16, y + 6, 10, 8); g.fillStyle = '#c0392b'; g.fillRect(x + 8, y + 5, 2, 2); g.fillRect(x + 20, y + 6, 2, 2); break;
    case 'crate': shadow(g, cx, y + 29, 12); g.fillStyle = '#a0703f'; g.fillRect(x + 5, y + 8, 22, 20); g.strokeStyle = '#6b4a2c'; g.lineWidth = 2; g.strokeRect(x + 5, y + 8, 22, 20); g.beginPath(); g.moveTo(x + 5, y + 8); g.lineTo(x + 27, y + 28); g.stroke(); g.lineWidth = 1; break;
    case 'barrel': shadow(g, cx, y + 29, 10); g.fillStyle = '#8a5e34'; g.fillRect(x + 8, y + 6, 16, 22); g.fillStyle = '#4a4a4a'; g.fillRect(x + 8, y + 10, 16, 2); g.fillRect(x + 8, y + 22, 16, 2); g.fillStyle = '#6b4a2c'; g.beginPath(); g.ellipse(cx, y + 6, 8, 3, 0, 0, 7); g.fill(); break;
    case 'bankbox': case 'chest': case 'homechest': case 'tchest':
      shadow(g, cx, y + 28, 12);
      var gold = o.k === 'bankbox' || o.big || o.k === 'homechest' || o.k === 'tchest'; g.fillStyle = o.open ? '#5a3a20' : (gold ? '#7a4a1a' : '#8a5e34'); g.fillRect(x + 5, y + 12, 22, 15);
      g.fillStyle = gold ? '#e8c34a' : '#9a9a9a'; g.fillRect(x + 5, y + 16, 22, 2); g.fillRect(x + 14, y + 14, 4, 6);
      if (!o.open) { g.fillStyle = gold ? '#9a5a24' : '#a0703f'; g.beginPath(); g.moveTo(x + 5, y + 12); g.quadraticCurveTo(cx, y + 3, x + 27, y + 12); g.fill(); }
      if (o.k === 'tchest' && o.locked) { g.strokeStyle = 'rgba(143,216,255,' + (0.5 + 0.4 * Math.sin(time * 4)) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(cx, y + 18, 13, 0, 7); g.stroke(); g.lineWidth = 1; }
      break;
    case 'plant':
      if (o.empty) { g.fillStyle = '#6a5a3a'; g.fillRect(cx - 3, y + 24, 6, 2); break; }
      var P = TR.PLANTS[o.p];
      if (o.p === 'flax') { g.strokeStyle = '#6a8a3a'; for (var i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x + 8 + i * 4, y + 28); g.lineTo(x + 7 + i * 4, y + 10); g.stroke(); g.fillStyle = '#8fb2ff'; g.fillRect(x + 6 + i * 4, y + 8, 3, 3); } }
      else if (o.p === 'redcap') { [[11, 22, 5], [20, 24, 4], [16, 18, 3]].forEach(function (m) { g.fillStyle = '#f3e9d2'; g.fillRect(x + m[0] - 1, y + m[1], 3, 5); g.fillStyle = P.col; g.beginPath(); g.arc(x + m[0], y + m[1], m[2], Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + m[0] - 1, y + m[1] - m[2] + 2, 2, 1); }); }
      else { g.strokeStyle = '#3a7a3a'; g.lineWidth = 2; for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(cx, y + 28); g.lineTo(cx - 9 + i * 6, y + 14); g.stroke(); } g.lineWidth = 1; for (i = 0; i < 4; i++) { g.fillStyle = P.col; g.beginPath(); g.arc(cx - 9 + i * 6, y + 13, 3, 0, 7); g.fill(); } }
      break;
    case 'campfire':
      g.fillStyle = '#5a3a20'; g.fillRect(x + 7, y + 22, 18, 4); g.fillRect(x + 12, y + 19, 4, 9);
      var ff = Math.sin(time * 11) * 2; g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(x + 9, y + 23); g.quadraticCurveTo(cx, y + 4 + ff, x + 23, y + 23); g.fill(); g.fillStyle = '#ffd34d'; g.beginPath(); g.moveTo(x + 12, y + 23); g.quadraticCurveTo(cx, y + 11 - ff, x + 20, y + 23); g.fill(); break;
    case 'pillar':
      shadow(g, cx, y + 29, 9); g.fillStyle = o.theme === 'frost' ? '#a9c5d6' : o.theme === 'ember' ? '#4a3434' : '#8a8478'; g.fillRect(x + 9, y + 2, 14, 27); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 18, y + 2, 5, 27); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 7, y + 1, 18, 3); break;
    case 'grave': shadow(g, cx, y + 28, 9); g.fillStyle = '#8a8a84'; g.beginPath(); g.moveTo(x + 9, y + 28); g.lineTo(x + 9, y + 12); g.arc(cx, y + 12, 7, Math.PI, 0); g.lineTo(x + 23, y + 28); g.fill(); g.fillStyle = '#5e5e58'; g.fillRect(cx - 1, y + 10, 2, 9); g.fillRect(cx - 4, y + 13, 8, 2); break;
    case 'bones': g.strokeStyle = '#e9e3cf'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 8, y + 20); g.lineTo(x + 22, y + 26); g.moveTo(x + 10, y + 27); g.lineTo(x + 20, y + 18); g.stroke(); g.lineWidth = 1; g.fillStyle = '#e9e3cf'; g.beginPath(); g.arc(x + 24, y + 16, 4, 0, 7); g.fill(); g.fillStyle = '#222'; g.fillRect(x + 22, y + 15, 1.5, 1.5); g.fillRect(x + 25, y + 15, 1.5, 1.5); break;
    case 'coffin': shadow(g, cx, y + 29, 12); g.fillStyle = '#5e5e66'; g.beginPath(); g.moveTo(x + 10, y + 2); g.lineTo(x + 22, y + 2); g.lineTo(x + 26, y + 10); g.lineTo(x + 22, y + 30); g.lineTo(x + 10, y + 30); g.lineTo(x + 6, y + 10); g.closePath(); g.fill(); g.fillStyle = '#7a7a84'; g.fillRect(cx - 1, y + 8, 2, 14); g.fillRect(cx - 5, y + 12, 10, 2); break;
    case 'candle': for (i = 0; i < 3; i++) { var px = x + 9 + i * 7, ph = 8 + i % 2 * 4; g.fillStyle = '#f4ecd6'; g.fillRect(px, y + 26 - ph, 4, ph); g.fillStyle = '#ffd34d'; g.beginPath(); g.ellipse(px + 2, y + 23 - ph + Math.sin(time * 8 + i), 2, 3, 0, 0, 7); g.fill(); } break;
    case 'web': g.strokeStyle = 'rgba(240,240,240,.7)'; g.beginPath(); for (i = 0; i < 6; i++) { var a = i / 6 * Math.PI * 2; g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15); } for (var r = 5; r < 16; r += 5) { for (i = 0; i <= 6; i++) { a = i / 6 * Math.PI * 2; var px2 = cx + Math.cos(a) * r, py2 = cy + Math.sin(a) * r; if (i) g.lineTo(px2, py2); else g.moveTo(px2, py2); } } g.stroke(); break;
    case 'icicle': g.fillStyle = '#dff4ff'; for (i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 6 + i * 8, y + 28); g.lineTo(x + 10 + i * 8, y + 10 + i * 3); g.lineTo(x + 14 + i * 8, y + 28); g.fill(); } break;
    case 'crystal': shadow(g, cx, y + 28, 10); var cc = theme === 'ember' ? ['#ff6a3d', '#ffb02e'] : theme === 'frost' ? ['#8fd8ff', '#e6faff'] : ['#b06aff', '#e3c6ff']; g.fillStyle = cc[0]; g.beginPath(); g.moveTo(cx, y + 2); g.lineTo(cx + 7, y + 16); g.lineTo(cx, y + 28); g.lineTo(cx - 7, y + 16); g.fill(); g.fillStyle = cc[1]; g.beginPath(); g.moveTo(cx, y + 2); g.lineTo(cx + 3, y + 16); g.lineTo(cx, y + 28); g.fill(); break;
    case 'lavapit': g.fillStyle = '#2a1410'; g.beginPath(); g.ellipse(cx, cy + 4, 13, 9, 0, 0, 7); g.fill(); g.fillStyle = '#e85a14'; g.beginPath(); g.ellipse(cx, cy + 4, 10, 6, 0, 0, 7); g.fill(); g.fillStyle = '#ffb02e'; g.beginPath(); g.arc(cx - 3 + Math.sin(time * 3) * 2, cy + 3, 2, 0, 7); g.fill(); break;
    case 'torch':
      g.fillStyle = '#4a3a2a'; g.fillRect(cx - 1.5, y + 12, 3, 16); g.fillStyle = '#2a2a2a'; g.fillRect(cx - 3, y + 10, 6, 3);
      var tf = Math.sin(time * 12 + x) * 1.5; g.fillStyle = '#ff8a1a'; g.beginPath(); g.moveTo(cx - 4, y + 10); g.quadraticCurveTo(cx, y - 2 + tf, cx + 4, y + 10); g.fill(); g.fillStyle = '#ffe066'; g.beginPath(); g.moveTo(cx - 2, y + 10); g.quadraticCurveTo(cx, y + 3 - tf, cx + 2, y + 10); g.fill(); break;
    case 'lamp':
      shadow(g, cx, y + 29, 6); g.fillStyle = '#2f2f34'; g.fillRect(cx - 1.5, y + 4, 3, 25); g.fillRect(cx - 4, y + 27, 8, 2);
      g.fillStyle = '#3a3a40'; g.fillRect(cx - 5, y - 4, 10, 2); g.fillStyle = '#ffe9a0'; g.fillRect(cx - 4, y - 2, 8, 7); g.strokeStyle = '#2f2f34'; g.strokeRect(cx - 4, y - 2, 8, 7); g.fillStyle = '#3a3a40'; g.beginPath(); g.moveTo(cx - 5, y - 4); g.lineTo(cx, y - 8); g.lineTo(cx + 5, y - 4); g.fill(); break;
    case 'sign':
      shadow(g, cx, y + 29, 7); g.fillStyle = '#6b4a2c'; g.fillRect(cx - 1.5, y + 12, 3, 17); g.fillStyle = '#a0703f'; g.fillRect(x + 4, y + 4, 24, 12); g.strokeStyle = '#5a3a20'; g.strokeRect(x + 4.5, y + 4.5, 23, 11);
      g.fillStyle = '#3a2a1a'; g.font = 'bold 7px sans-serif'; g.textAlign = 'center'; g.fillText(o.txt || (TR.G.p && TR.G.p.home ? 'HOME' : 'FOR SALE'), cx, y + 13); break;
    case 'bed':
      shadow(g, cx, y + 29, 12); g.fillStyle = '#6b4a2c'; g.fillRect(x + 6, y + 2, 20, 27); g.fillStyle = '#f4ecd6'; g.fillRect(x + 8, y + 4, 16, 7); g.fillStyle = '#3a6abf'; g.fillRect(x + 7, y + 11, 18, 16); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + 7, y + 11, 18, 2); break;
    case 'stand':
      shadow(g, cx, y + 29, 10); g.fillStyle = '#7a5530'; g.fillRect(x + 6, y + 18, 20, 11); g.fillStyle = '#9a6a3a'; g.fillRect(x + 4, y + 16, 24, 4); g.fillStyle = 'rgba(200,230,255,.25)'; g.fillRect(x + 6, y + 2, 20, 14); g.strokeStyle = 'rgba(255,255,255,.5)'; g.strokeRect(x + 6.5, y + 2.5, 19, 13);
      if (o.icon) { g.font = '13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.icon, cx, y + 10); g.textBaseline = 'alphabetic'; } break;
    case 'planter':
      shadow(g, cx, y + 29, 11); g.fillStyle = '#8a5e34'; g.fillRect(x + 4, y + 18, 24, 10); g.fillStyle = '#4a3020'; g.fillRect(x + 6, y + 18, 20, 3);
      var ready = TR.G.p && TR.G.p.home && Date.now() >= TR.G.p.home.garden[o.idx], pc = TR.PLANTS[o.herb].col;
      g.strokeStyle = '#3a7a3a'; g.lineWidth = 2; for (var q = 0; q < 3; q++) { g.beginPath(); g.moveTo(x + 10 + q * 6, y + 19); g.lineTo(x + 9 + q * 6, ready ? y + 7 : y + 14); g.stroke(); if (ready) { g.fillStyle = pc; g.beginPath(); g.arc(x + 9 + q * 6, y + 7, 3, 0, 7); g.fill(); } } g.lineWidth = 1; break;
    case 'trophywall':
      g.fillStyle = '#5a3a20'; g.fillRect(x + 3, y + 2, 26, 20); g.fillStyle = '#7a5530'; g.fillRect(x + 5, y + 4, 22, 16);
      var bk = TR.G.p ? Object.keys(TR.G.p.bossKills || {}) : [], ic = { warden: '👑', silkmother: '🔮', wyrm: '❄️', magmaw: '🌋' }; g.font = '9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      bk.forEach(function (k, i) { g.fillText(ic[k] || '🏆', x + 10 + (i % 2) * 12, y + 8 + Math.floor(i / 2) * 9); }); g.textBaseline = 'alphabetic'; break;
    case 'lostpack': case 'corpse':
      shadow(g, cx, y + 27, 9); g.fillStyle = o.k === 'lostpack' ? '#8a5e34' : '#6b5a48'; g.beginPath(); g.arc(cx, y + 20, 8, 0, 7); g.fill(); g.fillStyle = o.k === 'lostpack' ? '#6b4a2c' : '#4a3a30'; g.fillRect(cx - 3, y + 10, 6, 5);
      if (o.k === 'lostpack') { g.fillStyle = '#ffd34d'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText('!', cx, y + 6 + Math.sin(time * 4) * 2); }
      break;
  }
};

/* ---------- creatures ---------- */
var OUTLINE = true, HQ = true, GLOW = false;
TR.setArtHQ = function (v) { HQ = !!v; };
var shc = {};
function shade(c, d) {
  var k = c + d, r = shc[k]; if (r) return r;
  if (typeof c !== 'string' || c[0] !== '#' || c.length !== 7) return (shc[k] = c);
  var n = parseInt(c.slice(1), 16), f = function (v) { return Math.max(0, Math.min(255, v + d)); };
  return (shc[k] = '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1));
}
TR.shade = shade;
function paint(g, x, y, r, c) {
  if (!HQ || typeof c !== 'string' || c[0] !== '#' || c.length !== 7) return c;
  var gr = g.createRadialGradient(x - r * 0.38, y - r * 0.48, r * 0.08, x, y, r * 1.18);
  gr.addColorStop(0, shade(c, 46)); gr.addColorStop(0.5, c); gr.addColorStop(1, shade(c, -48)); return gr;
}
function lin(g, x0, y0, x1, y1, c, d) { if (!HQ || typeof c !== 'string' || c[0] !== '#' || c.length !== 7) return c; var gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, shade(c, d || 30)); gr.addColorStop(1, shade(c, -(d || 30))); return gr; }
function ell(g, x, y, rx, ry, c) { g.fillStyle = paint(g, x, y, Math.max(rx, ry), c); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); if (OUTLINE) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 0.9; g.stroke(); if (!HQ) { g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.ellipse(x - rx * 0.25, y - ry * 0.35, rx * 0.5, ry * 0.35, 0, 0, 7); g.fill(); } } }
function circ(g, x, y, r, c) { g.fillStyle = r > 2 ? paint(g, x, y, r, c) : c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (OUTLINE && r > 2) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 0.9; g.stroke(); } }
function eyes(g, x, y, sp, c) {
  c = c || '#111'; g.fillStyle = c; g.fillRect(x - sp - 1, y - 1, 2, 2); g.fillRect(x + sp - 1, y - 1, 2, 2);
  if (HQ && c !== '#111' && c !== '#1a1a1a') {
    if (GLOW) { var op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; [x - sp, x + sp].forEach(function (ex) { var gr = g.createRadialGradient(ex, y, 0, ex, y, 4.5); gr.addColorStop(0, c); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(ex - 5, y - 5, 10, 10); }); g.globalCompositeOperation = op; }
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(x - sp - 0.6, y - 0.9, 0.8, 0.8); g.fillRect(x + sp - 0.6, y - 0.9, 0.8, 0.8);
  }
}
function hurtGlow(g, x, y, rx, ry, h) { var op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; var gr = g.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); var c = h > 0.45 ? '255,255,255' : '255,60,40'; gr.addColorStop(0, 'rgba(' + c + ',' + (Math.min(1, h) * 0.75).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.globalCompositeOperation = op; }
function heart(g, x, y, s, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s); g.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.7, y - s * 1.3, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s); g.fill(); }
function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }

/* character looks: made-up fantasy races, hairstyles, beards and eye colors */
TR.LOOKDATA = {
  races: [
    { id: 'human', name: 'Human', icon: '🧑', d: 'Steady and adaptable. +2 Strength, Dexterity and Intelligence.', stats: { str: 2, dex: 2, int: 2 } },
    { id: 'sylvan', name: 'Sylvan', icon: '🧝', d: 'Tall forest folk with pointed ears. +5 Dexterity and +5 Archery.', stats: { dex: 5 }, skill: ['archery', 5], skins: ['#f6e3cf', '#d9c8a8', '#c7d8c0', '#b9b2d6'] },
    { id: 'stoneborn', name: 'Stoneborn', icon: '⛏️', d: 'Short, broad mountain folk. +5 Strength and +5 Mining.', stats: { str: 5 }, skill: ['mining', 5], skins: ['#d8a888', '#a8786a', '#9a9a96'] },
    { id: 'hearthling', name: 'Hearthling', icon: '🍀', d: 'Small, cheerful and quick. +3 Dexterity, +2 Intelligence and +5 Cooking.', stats: { dex: 3, int: 2 }, skill: ['cooking', 5] },
    { id: 'emberkin', name: 'Emberkin', icon: '🔥', d: 'Folk with small horns and warm, ashy skin. +5 Intelligence and +5 Spellcraft.', stats: { int: 5 }, skill: ['spellcraft', 5], skins: ['#c8644a', '#8a4a5a', '#7a7a86', '#5a3a6a'] },
    { id: 'mossling', name: 'Mossling', icon: '🌿', d: 'Green-skinned folk with leaves in their hair. +3 Intelligence, +2 Strength and +5 Foraging.', stats: { int: 3, str: 2 }, skill: ['foraging', 5], skins: ['#9ac48a', '#6a9a5a', '#4a7a5a', '#b8c88a'] }
  ],
  hair: [['short', 'Short'], ['long', 'Long'], ['ponytail', 'Ponytail'], ['braids', 'Braids'], ['bun', 'Bun'], ['pigtails', 'Pigtails'], ['curly', 'Curly'], ['spiky', 'Spiky'], ['mohawk', 'Mohawk'], ['shaggy', 'Shaggy'], ['topknot', 'Top knot'], ['bald', 'Bald']],
  beard: [['none', 'None'], ['stubble', 'Stubble'], ['short', 'Short beard'], ['long', 'Long beard'], ['mustache', 'Mustache'], ['goatee', 'Goatee']],
  skins: ['#f2cfa8', '#e0b48a', '#c08a5a', '#8a5a3a', '#5a3a24'],
  hairs: ['#2a1a10', '#6b3a1a', '#c9a04a', '#b0442a', '#e8e0d0', '#1a1a2a', '#8a8a8a', '#e6c87a', '#4a6ad8', '#d84a8a', '#3a9a5a', '#8a4ad8'],
  eyes: ['#3a2414', '#2a6ab8', '#3a8a3a', '#6a7a86', '#c98a1a', '#7a3ab8'],
  tunics: ['#3a6abf', '#bf3a3a', '#3f8a4a', '#8a3abf', '#d88a2a', '#2a8a8a', '#555b66', '#e8e0d0', '#2a2a2a', '#c96aa0']
};
TR.LOOKDATA.race = {}; TR.LOOKDATA.races.forEach(function (r) { TR.LOOKDATA.race[r.id] = r; });
TR.LOOKDATA.skinsFor = function (race) { var r = TR.LOOKDATA.race[race]; return TR.LOOKDATA.skins.concat(r && r.skins || []); };
var HAIRS_BACK = { long: 1, ponytail: 1, braids: 1, pigtails: 1, bun: 1, shaggy: 1 };
// hair that hangs behind the head and body (drawn before the body)
function hairBehind(g, hs, hair, hy, back, t, late) {
  if (back || !HAIRS_BACK[hs]) return; var over = hs === 'long' || hs === 'shaggy' || hs === 'braids'; if (over !== !!late) return;
  g.fillStyle = shade(hair, -10);
  if (hs === 'long') { g.fillStyle = lin(g, 0, hy, 0, hy + 14, hair, 22); g.beginPath(); g.moveTo(-6.4, hy - 2); g.quadraticCurveTo(-9, hy + 7, -7.4, hy + 14); g.quadraticCurveTo(-4.4, hy + 15, -2.2, hy + 12.6); g.quadraticCurveTo(-3.4, hy + 6, -1.6, hy - 1); g.fill(); if (HQ) { g.strokeStyle = shade(hair, -30); g.lineWidth = 0.5; g.beginPath(); g.moveTo(-5.6, hy + 2); g.quadraticCurveTo(-7, hy + 8, -5.8, hy + 13); g.stroke(); } }
  else if (hs === 'shaggy') { g.beginPath(); g.moveTo(-6.4, hy - 2); g.lineTo(-8.4, hy + 6); g.lineTo(-6.2, hy + 5); g.lineTo(-6.6, hy + 8.6); g.lineTo(-4.2, hy + 6.4); g.lineTo(-3.4, hy + 8); g.lineTo(-2, hy + 4); g.lineTo(-1, hy - 2); g.fill(); }
  else if (hs === 'ponytail') { var sw = Math.sin(t * 3) * 0.8; g.beginPath(); g.moveTo(-5.6, hy - 3.5); g.quadraticCurveTo(-11 + sw, hy - 1, -9 + sw, hy + 7); g.lineTo(-7 + sw, hy + 6); g.quadraticCurveTo(-8, hy, -4.6, hy - 1.5); g.fill(); g.fillStyle = '#c0392b'; g.fillRect(-7.2, hy - 3.4, 2, 2); }
  else if (hs === 'braids') { for (var i = 0; i < 5; i++) circ(g, -5.6 - i * 0.3, hy + 2 + i * 2.5, 1.7, i % 2 ? shade(hair, -22) : shade(hair, -6)); g.fillStyle = '#e8c34a'; g.fillRect(-7.8, hy + 12.4, 2.2, 1.2); }
  else if (hs === 'pigtails') { [-1, 1].forEach(function (sd) { var bx = sd < 0 ? -6.8 : 5.4; g.fillStyle = shade(hair, -8); g.beginPath(); g.ellipse(bx, hy + 3.5, 2.2, 4.2, sd * 0.25, 0, 7); g.fill(); g.fillStyle = '#e84a8a'; g.fillRect(bx - 1, hy - 1.2, 2, 1.6); }); }
  else if (hs === 'bun') { circ(g, -5.6, hy - 3.6, 3, shade(hair, -6)); }
}
// the hair on top of the head (drawn after the head)
function hairTop(g, hs, hair, hy, back, t) {
  var gr = lin(g, 0, hy - 6.5, 0, hy, hair, 24);
  if (hs === 'bald') { if (HQ) { g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(-1, hy - 3, 2.4, 0, 7); g.fill(); } if (back) { g.fillStyle = shade(hair, -10); g.fillRect(-4.6, hy + 2.6, 9.2, 1.6); } return; }
  if (back) {
    g.fillStyle = lin(g, 0, hy - 6, 0, hy + 6, hair, 24); g.beginPath(); g.arc(0, hy, 6.35, 0, 7); g.fill();
    if (hs === 'long' || hs === 'shaggy') { g.beginPath(); g.moveTo(-6.4, hy); g.lineTo(-6.8, hy + 11); g.lineTo(6.8, hy + 11); g.lineTo(6.4, hy); g.fill(); }
    else if (hs === 'ponytail') { g.fillStyle = shade(hair, -12); g.fillRect(-1.4, hy + 2, 2.8, 10); g.fillStyle = '#c0392b'; g.fillRect(-1.6, hy + 2, 3.2, 1.4); }
    else if (hs === 'braids') { for (var i = 0; i < 4; i++) circ(g, 0, hy + 4 + i * 2.4, 1.6, i % 2 ? shade(hair, -22) : shade(hair, -6)); }
    else if (hs === 'pigtails') { g.fillStyle = shade(hair, -8); g.beginPath(); g.ellipse(-6.4, hy + 4, 2.2, 4.2, 0.2, 0, 7); g.ellipse(6.4, hy + 4, 2.2, 4.2, -0.2, 0, 7); g.fill(); }
    else if (hs === 'bun' || hs === 'topknot') circ(g, 0, hy - 5.8, 3, shade(hair, -6));
    else if (hs === 'mohawk') { g.fillStyle = shade(hair, 10); g.fillRect(-1.5, hy - 9, 3, 14); }
    else if (hs === 'spiky') { g.beginPath(); for (var k = -2; k <= 2; k++) { g.moveTo(k * 2.6 - 1.6, hy - 4.5); g.lineTo(k * 2.6, hy - 9); g.lineTo(k * 2.6 + 1.6, hy - 4.5); } g.fill(); }
    else if (hs === 'curly') { for (var c = 0; c < 7; c++) circ(g, Math.cos(c) * 5.2, hy + Math.sin(c) * 5.2, 2.2, shade(hair, c % 2 ? -14 : 4)); }
    else { g.fillStyle = shade(hair, -30); g.fillRect(-4, hy + 3.5, 8, 2); }
    if (HQ) { g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 0.8; g.beginPath(); g.arc(-1, hy - 1, 4, -2.4, -1.2); g.stroke(); }
    return;
  }
  g.fillStyle = gr;
  if (hs === 'mohawk') { g.beginPath(); g.moveTo(-5.8, hy - 2); g.quadraticCurveTo(-3.4, hy - 11.4, 3, hy - 9.4); g.lineTo(2.4, hy - 6.6); g.quadraticCurveTo(-2, hy - 7.4, -4.4, hy - 1.4); g.fill(); g.fillStyle = shade(hair, -45); g.globalAlpha *= 0.22; g.beginPath(); g.arc(0, hy - 0.8, 6.2, Math.PI * 1.05, Math.PI * 1.95); g.fill(); g.globalAlpha /= 0.35; return; }
  if (hs === 'spiky') { g.beginPath(); g.arc(0, hy - 0.8, 6.4, Math.PI * 1.02, Math.PI * 1.98); g.fill(); g.beginPath(); [[-5.6, -4], [-3, -6.2], [0.2, -6.8], [3.4, -6]].forEach(function (q, i) { g.moveTo(q[0] - 1.6, hy + q[1] + 1.8); g.lineTo(q[0] - 1.2 + i * 0.6, hy + q[1] - 3.6); g.lineTo(q[0] + 1.8, hy + q[1] + 1.4); }); g.fill(); g.beginPath(); g.moveTo(-6.3, hy - 1); g.lineTo(-6.2, hy + 2.6); g.lineTo(-3.8, hy + 1); g.lineTo(-3.4, hy - 1.6); g.fill(); return; }
  if (hs === 'curly') { g.beginPath(); g.arc(0, hy - 0.8, 6.4, Math.PI * 1.02, Math.PI * 1.98); g.fill(); for (var j = 0; j < 7; j++) { var a = Math.PI * (1.0 + j * 0.16); circ(g, Math.cos(a) * 6, hy - 0.8 + Math.sin(a) * 6, 2.1, shade(hair, j % 2 ? -14 : 6)); } circ(g, -5.6, hy + 2, 2, shade(hair, -8)); circ(g, -5.2, hy + 4.4, 1.7, shade(hair, -16)); return; }
  // the usual cap, then each style's extra
  g.beginPath(); g.arc(0, hy - 0.8, 6.4, Math.PI * 1.02, Math.PI * 1.98); g.fill();
  var sideLong = hs === 'long' || hs === 'shaggy' || hs === 'braids';
  g.beginPath(); g.moveTo(-6.3, hy - 1); g.lineTo(-6.4, hy + (sideLong ? 6.6 : 4.2)); g.lineTo(-3.6, hy + (sideLong ? 4.4 : 2.2)); g.lineTo(-3.2, hy - 1.6); g.fill();
  if (hs === 'shaggy') { g.beginPath(); g.moveTo(-1, hy - 6.2); g.quadraticCurveTo(5, hy - 6.8, 6.6, hy - 1.4); g.lineTo(4.6, hy - 3.2); g.lineTo(3.6, hy - 1.2); g.lineTo(2.2, hy - 3.4); g.lineTo(1, hy - 1.6); g.lineTo(0, hy - 4); g.fill(); }
  else if (hs === 'long') { g.beginPath(); g.moveTo(-1, hy - 6.2); g.quadraticCurveTo(5.2, hy - 6.6, 6.4, hy - 1.6); g.quadraticCurveTo(3, hy - 4.4, 0.4, hy - 4); g.fill(); }
  else { g.beginPath(); g.moveTo(-1, hy - 6.2); g.quadraticCurveTo(4.5, hy - 6.4, 6.2, hy - 2.4); g.lineTo(3.2, hy - 3.8); g.lineTo(1.6, hy - 2.6); g.lineTo(0.4, hy - 4.2); g.fill(); }
  if (hs === 'topknot') circ(g, -0.6, hy - 7.4, 2.6, shade(hair, -4));
  if (HQ) { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 0.9; g.beginPath(); g.arc(-0.5, hy - 1.2, 4.6, -2.6, -1.5); g.stroke(); }
}
function beardDraw(g, bd, hair, hy) {
  if (!bd || bd === 'none') return;
  var c = shade(hair, -8);
  if (bd === 'stubble') { g.fillStyle = hair; g.globalAlpha *= 0.32; g.beginPath(); g.moveTo(-0.6, hy + 1.2); g.quadraticCurveTo(0, hy + 6.4, 4.2, hy + 6); g.quadraticCurveTo(6.4, hy + 5.4, 6.2, hy + 2.6); g.lineTo(-0.6, hy + 1.2); g.fill(); g.globalAlpha /= 0.32; return; }
  g.fillStyle = c;
  if (bd === 'mustache') { g.beginPath(); g.moveTo(2.4, hy + 3.4); g.quadraticCurveTo(4.4, hy + 2, 6.4, hy + 3.4); g.quadraticCurveTo(4.4, hy + 3.2, 2.4, hy + 3.4); g.fill(); g.fillRect(2.8, hy + 2.6, 3.4, 1.1); return; }
  if (bd === 'goatee') { g.fillRect(2.8, hy + 2.6, 3.4, 0.9); g.beginPath(); g.moveTo(3, hy + 4.4); g.lineTo(5.8, hy + 4.4); g.lineTo(4.6, hy + 7.4); g.closePath(); g.fill(); return; }
  var low = bd === 'long' ? 11 : 6.8;
  g.beginPath(); g.moveTo(-1.4, hy + 0.4); g.quadraticCurveTo(-1.6, hy + low - 2, 2, hy + low); g.quadraticCurveTo(6.2, hy + low - 0.6, 6.4, hy + 2.2); g.lineTo(5.6, hy + 3.4); g.lineTo(3, hy + 3.6); g.lineTo(2.2, hy + 2); g.closePath(); g.fill();
  g.fillStyle = 'rgba(210,90,80,.5)'; g.fillRect(3.4, hy + 3.7, 1.8, 0.6);
  if (HQ) { g.strokeStyle = shade(hair, -32); g.lineWidth = 0.5; g.beginPath(); for (var i = 0; i < 4; i++) { g.moveTo(0.6 + i * 1.4, hy + 4); g.lineTo(0.4 + i * 1.5, hy + low - 1.4); } g.stroke(); }
}
function raceBits(g, race, skin, hair, hy, back, t) {
  if (race === 'sylvan' && !back) { g.fillStyle = shade(skin, -8); g.beginPath(); g.moveTo(-1, hy + 1.4); g.lineTo(-5.2, hy - 3.2); g.lineTo(-2.6, hy + 2.4); g.closePath(); g.fill(); g.strokeStyle = shade(skin, -30); g.lineWidth = 0.5; g.stroke(); }
  if (race === 'sylvan' && back) { g.fillStyle = shade(skin, -8); g.beginPath(); g.moveTo(-5.6, hy); g.lineTo(-9, hy - 4.2); g.lineTo(-5.8, hy + 1.8); g.fill(); g.beginPath(); g.moveTo(5.6, hy); g.lineTo(9, hy - 4.2); g.lineTo(5.8, hy + 1.8); g.fill(); }
  if (race === 'emberkin') { var hc = '#e8dcc8'; g.fillStyle = hc; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.5; [[-2.6, -1], [2.8, 1]].forEach(function (q) { g.beginPath(); g.moveTo(q[0] - 1.4, hy - 4.6); g.quadraticCurveTo(q[0] + q[1] * 0.4 - 1, hy - 10, q[0] + q[1] * 1.8, hy - 10.4); g.quadraticCurveTo(q[0] + q[1] * 0.2, hy - 8, q[0] + 1.4, hy - 4.8); g.closePath(); g.fill(); g.stroke(); }); }
  if (race === 'mossling') { var lf = [[-3.4, -6.6, -0.6], [1.4, -7.2, 0.4], [-6, -3.6, -1.1]]; lf.forEach(function (q, i) { g.save(); g.translate(q[0], hy + q[1]); g.rotate(q[2] + Math.sin(t * 2 + i) * 0.08); g.fillStyle = i % 2 ? '#5aaa3a' : '#7ac84a'; g.beginPath(); g.ellipse(0, -1.6, 1.4, 3, 0, 0, 7); g.fill(); g.strokeStyle = '#3a7a2a'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(0, 1); g.lineTo(0, -3.6); g.stroke(); g.restore(); }); if (!back) { g.fillStyle = '#ff9ab8'; circ(g, 3, hy - 6.2, 1, '#ffd34d'); } }
}
/* humanoid: o = {skin, hair, tunic, legs, hat, weapon (gear base id), shield, dir (-1/1), back (facing up), step, hurt, time, moving} */
// a person on a horse, in a boat, or hiding (faded)
TR.drawAvatar = function (g, o, st) {
  st = st || {}; var a0 = g.globalAlpha; if (st.hidden) g.globalAlpha = a0 * 0.38;
  if (st.sail) {
    var bob = Math.sin((o.time || 0) * 2.2) * 1.2, dir = o.dir < 0 ? -1 : 1;
    g.save(); g.globalAlpha *= 0.5; g.strokeStyle = '#dff4ff'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 12, 22 + Math.sin((o.time || 0) * 3) * 2, 5, 0, 0, 7); g.stroke(); g.restore();
    TR.drawPerson(g, 0, -2 + bob, Object.assign({}, o, { moving: false }));
    g.save(); g.translate(0, bob); g.scale(dir, 1);
    var big = st.sail >= 2, hl = st.sail === 4 ? 32 : st.sail === 3 ? 27 : big ? 22 : 17;
    g.fillStyle = '#7a4e2a'; g.beginPath(); g.moveTo(-hl, 2); g.lineTo(hl + 4, 2); g.quadraticCurveTo(hl, 14, hl - 6, 14); g.lineTo(-hl + 5, 14); g.quadraticCurveTo(-hl - 2, 10, -hl, 2); g.fill();
    g.fillStyle = '#9a6a3a'; g.fillRect(-hl + 2, 2, hl * 2, 3); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-hl + 4, 9); g.lineTo(hl - 2, 9); g.stroke();
    if (st.sail >= 3) { g.fillStyle = '#5a3a20'; g.fillRect(-hl + 3, 5, hl * 2 - 4, 2); for (var pi = 0; pi < (st.sail === 4 ? 4 : 3); pi++) { g.fillStyle = '#2a1a10'; g.fillRect(-hl + 8 + pi * 9, 7, 3, 2); } }
    if (big) { var masts = st.sail === 4 ? [-22, -8, 8] : st.sail === 3 ? [-16, 4] : [-12], mh = st.sail === 4 ? 36 : st.sail === 3 ? 31 : 26; masts.forEach(function (mx, mi) { var h0 = mh - (mi === masts.length - 1 && masts.length > 1 ? 5 : 0); g.fillStyle = '#5a3a20'; g.fillRect(mx, -h0, 2, h0 + 2); g.fillStyle = '#f2ead6'; g.beginPath(); g.moveTo(mx + 2, -h0 + 1); g.quadraticCurveTo(mx + 15, -h0 * 0.55, mx + 2, -2); g.fill(); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 0.8; g.stroke(); }); if (st.sail === 4) { g.fillStyle = '#b3202e'; g.beginPath(); g.moveTo(-6, -mh); g.lineTo(2, -mh + 2); g.lineTo(-6, -mh + 4); g.fill(); } }
    g.restore(); g.globalAlpha = a0; return;
  }
  if (st.ride) {
    var H = st.horse || { c1: '#8a5a32', c2: '#2a1a10' };
    TR.drawMonster(g, 0, 6, { shape: 'horse', c1: H.c1, c2: H.c2, size: 1.05 }, { dir: o.dir, step: o.step, moving: o.moving, time: o.time, seed: 1 });
    TR.drawPerson(g, -1 * (o.dir < 0 ? -1 : 1), -12, Object.assign({}, o, { moving: false, bob: 0 }));
    g.globalAlpha = a0; return;
  }
  TR.drawPerson(g, 0, 0, o); g.globalAlpha = a0;
};
TR.drawPerson = function (g, x, y, o) {
  var race = o.race, s = (o.scale || 1) * (race === 'hearthling' ? 0.84 : race === 'stoneborn' ? 0.92 : race === 'sylvan' ? 1.04 : 1), t = o.time || 0, ph = o.step || 0, mv = o.moving !== false, st = mv ? Math.sin(ph) * 3 : 0;
  var skin = o.skin || '#e0b48a', hair = o.hair || '#4a2a14', tunic = o.tunic || '#3a6abf', legs = o.legs || '#4a3a2a', boots = o.boots || '#3a2a1a';
  var lean = o.swing ? Math.sin(Math.min(1, o.swing) * Math.PI) * 0.14 : 0, bob = (o.bob || 0) - (mv ? Math.abs(Math.sin(ph)) * 1.1 : 0);
  g.save(); g.translate(x, y); g.scale(s, s); if (race === 'stoneborn') { g.translate(0, 12); g.scale(1.14, 0.9); g.translate(0, -12); } shadow(g, 0, 12, 9 - Math.abs(bob) * 0.6);
  g.translate(0, bob); g.scale(o.dir < 0 ? -1 : 1, 1); g.translate(0, 12); g.rotate(lean); g.translate(0, -12);
  var breathe = HQ ? Math.sin(t * 2.4) * 0.35 : 0;
  // legs and boots
  function leg(lx, off) { g.fillStyle = lin(g, lx, 0, lx + 4, 0, legs, 18); rr(g, lx, 2 + Math.max(0, off) * 0.3, 4, 9.5 - Math.max(0, off), 1.2); g.fill(); g.fillStyle = lin(g, 0, 9, 0, 12.5, boots, 22); rr(g, lx - 0.3, 9.6 - Math.max(0, off) * 0.15, 5.6, 3, 1.3); g.fill(); if (HQ) { g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(lx + 0.6, 10 - Math.max(0, off) * 0.15, 3, 0.8); } }
  if (o.cloak) { g.fillStyle = lin(g, 0, -7, 0, 11, o.cloak, 30); g.beginPath(); g.moveTo(-6.8, -6.8 - breathe); g.quadraticCurveTo(0, -8.4 - breathe, 6.8, -6.8 - breathe); g.lineTo(9.6 + Math.sin(t * 2.2) * 0.4, 9.5); g.quadraticCurveTo(0, 11.2, -9.6 - Math.sin(t * 2.2) * 0.4, 9.5); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 0.8; g.stroke(); }
  var hs = o.hs || 'short', hyB = -11.5 - breathe; hairBehind(g, hs, hair, hyB, o.back, t);
  leg(1, -st); leg(-5, st);
  // back arm
  var aSw = st * 0.55;
  g.lineCap = 'round'; g.strokeStyle = shade(tunic, -26); g.lineWidth = 3.4; g.beginPath(); g.moveTo(7.5, -4); g.lineTo(8.5 - aSw * 0.4, 2 - Math.abs(aSw) * 0.2); g.stroke();
  circ(g, 8.6 - aSw * 0.4, 2.6 - Math.abs(aSw) * 0.2, 1.8, shade(skin, -14));
  // body
  g.fillStyle = lin(g, 0, -7, 0, 6, tunic, 26); g.beginPath(); g.moveTo(-6.6, -6.5 - breathe); g.quadraticCurveTo(0, -8 - breathe, 6.6, -6.5 - breathe); g.lineTo(8, 5); g.quadraticCurveTo(0, 6.4, -8, 5); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 0.9; g.stroke();
  g.fillStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.moveTo(1.5, -7); g.lineTo(6.6, -6.5); g.lineTo(8, 5); g.lineTo(1.5, 5.6); g.fill();
  if (HQ) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-7.6, 4, 15.4, 1.4); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-3, 1.5); g.lineTo(-3.6, 5); g.moveTo(2.5, 1.5); g.lineTo(3, 5); g.stroke(); }
  if (o.armor) { g.fillStyle = lin(g, 0, -6, 0, 2, o.armor, 40); rr(g, -6.3, -6 - breathe, 12.6, 8, 2); g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 0.8; g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-5.5, -5.4 - breathe, 11, 1.2); if (HQ) { g.fillStyle = shade(o.armor, -50); [[-4.5, -3], [4.5, -3], [-4.5, 0.5], [4.5, 0.5]].forEach(function (q) { g.fillRect(q[0] - 0.5, q[1] - 0.5, 1, 1); }); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-0.4, -5.5, 0.8, 7); } }
  else if (HQ) { g.fillStyle = shade(skin, -6); g.beginPath(); g.moveTo(-2, -6.8 - breathe); g.lineTo(0.6, -3.6); g.lineTo(3, -6.8 - breathe); g.fill(); g.strokeStyle = shade(tunic, -40); g.lineWidth = 0.7; g.beginPath(); g.moveTo(-2, -6.8 - breathe); g.lineTo(0.6, -3.6); g.lineTo(3, -6.8 - breathe); g.stroke(); }
  if (o.cloak && o.back) { g.fillStyle = lin(g, 0, -7, 0, 11, o.cloak, 30); g.beginPath(); g.moveTo(-7, -7 - breathe); g.quadraticCurveTo(0, -8.6 - breathe, 7, -7 - breathe); g.lineTo(9.4, 9.2); g.quadraticCurveTo(0, 10.8, -9.4, 9.2); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 0.8; g.stroke(); g.strokeStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(-2.5, -4); g.lineTo(-3.5, 9); g.moveTo(2.5, -4); g.lineTo(3.5, 9); g.stroke(); }
  // belt
  g.fillStyle = '#3e2716'; g.fillRect(-7.7, 0.4, 15.5, 2.2); g.fillStyle = HQ ? '#e8c34a' : '#c9a23a'; g.fillRect(-0.6, 0.3, 2.6, 2.4); if (HQ) { g.fillStyle = '#3e2716'; g.fillRect(0.2, 1, 1, 1); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(-7.7, 0.4, 15.5, 0.6); }
  hairBehind(g, hs, hair, hyB, o.back, t, true);
  // front arm
  g.strokeStyle = tunic; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-7.4, -4.5); g.lineTo(-8.6 + aSw * 0.4, 2 - Math.abs(aSw) * 0.2); g.stroke();
  if (HQ) { g.strokeStyle = shade(tunic, -36); g.lineWidth = 3.8; g.beginPath(); g.moveTo(-8.4 + aSw * 0.35, 0.9); g.lineTo(-8.6 + aSw * 0.4, 1.4); g.stroke(); }
  circ(g, -8.7 + aSw * 0.4, 2.7 - Math.abs(aSw) * 0.2, 1.9, skin);
  // neck and head
  g.fillStyle = shade(skin, -22); g.fillRect(-1.6, -8.6 - breathe, 3.4, 2.6);
  var hy = -11.5 - breathe;
  circ(g, 0, hy, 6, skin);
  if (o.back) { hairTop(g, hs, hair, hy, true, t); raceBits(g, race, skin, hair, hy, true, t); }
  else {
    // ear
    if (race !== 'sylvan') circ(g, -1.6, hy + 0.6, race === 'stoneborn' ? 1.8 : 1.5, shade(skin, -12));
    hairTop(g, hs, hair, hy, false, t); raceBits(g, race, skin, hair, hy, false, t);
    var blink = HQ && ((t + (o.seed || 0)) % 4.1) < 0.13;
    if (blink) { g.fillStyle = '#2a1a10'; g.fillRect(1, hy + 0.3, 2.4, 0.8); g.fillRect(4.4, hy + 0.3, 1.6, 0.8); }
    else if (HQ) { g.fillStyle = '#fff'; g.fillRect(1, hy - 1, 2.4, 2.6); g.fillRect(4.4, hy - 1, 1.7, 2.6); g.fillStyle = o.eye || '#1e1610'; g.fillRect(2.1, hy - 0.6, 1.4, 2); g.fillRect(5, hy - 0.6, 1.1, 2); if (o.eye) { g.fillStyle = '#120c08'; g.fillRect(2.5, hy - 0.2, 0.8, 1.2); g.fillRect(5.3, hy - 0.2, 0.7, 1.2); } g.fillStyle = shade(hair, -20); g.fillRect(1, hy - 2.4, 2.4, 0.8); g.fillRect(4.4, hy - 2.4, 1.6, 0.8); }
    else eyes(g, 3, hy + 0.5, 1.6, '#1a1a1a');
    g.fillStyle = 'rgba(210,90,80,.35)'; g.fillRect(3.4, hy + 2.3, 2.4, 1.2);
    if (HQ) { g.fillStyle = shade(skin, -45); g.fillRect(3.6, hy + 3.7, 1.8, 0.6); }
    beardDraw(g, o.beard, hair, hy);
  }
  if (o.hat) { g.fillStyle = lin(g, 0, hy - 10, 0, hy - 3, o.hat, 22); rr(g, -7.5, hy - 5.8, 15, 3, 1.2); g.fill(); rr(g, -4.4, hy - 10, 8.8, 5, 1.5); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-4.4, hy - 6.3, 8.8, 1); }
  if (o.helm) { g.fillStyle = lin(g, 0, hy - 7, 0, hy, o.helm, 40); g.beginPath(); g.arc(0, hy - 0.5, 6.9, Math.PI, 0); g.fill(); g.fillRect(-7, hy - 0.5, 14, 2); g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 0.8; g.stroke(); if (HQ) { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-4, hy - 5.6, 3, 1); g.fillStyle = shade(o.helm, -45); g.fillRect(-0.5, hy - 7.2, 1, 7); } }
  // weapon in the forward hand
  var w = o.weapon;
  if (w) {
    var GR = TR.GEAR[w] || {}, wc = o.wcol || '#c9ced4';
    g.save(); g.translate(8.6 - aSw * 0.4, 2.6 - Math.abs(aSw) * 0.2); g.rotate(o.swing ? -1.25 + o.swing * 2.1 : -0.5);
    if (GR.bow) { g.strokeStyle = shade(wc, -30); g.lineWidth = 3; g.beginPath(); g.arc(0, -6, 9, -1.3, 1.3); g.stroke(); g.strokeStyle = wc; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -6, 9, -1.3, 1.3); g.stroke(); g.strokeStyle = '#eee'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(Math.cos(-1.3) * 9, -6 + Math.sin(-1.3) * 9); g.lineTo(Math.cos(1.3) * 9, -6 + Math.sin(1.3) * 9); g.stroke(); }
    else if (w === 'staff') { g.fillStyle = lin(g, -1, 0, 2, 0, wc, 25); g.fillRect(-1, -20, 3, 26); if (HQ) { var op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; var sg = g.createRadialGradient(0.5, -21, 0, 0.5, -21, 8 + Math.sin(t * 4)); sg.addColorStop(0, 'rgba(143,216,255,.7)'); sg.addColorStop(1, 'rgba(143,216,255,0)'); g.fillStyle = sg; g.fillRect(-9, -31, 20, 20); g.globalCompositeOperation = op; } circ(g, 0.5, -21, 3, '#8fd8ff'); }
    else if (w === 'battleaxe') { g.fillStyle = '#6b4a2c'; g.fillRect(-1, -18, 2.5, 22); g.fillStyle = lin(g, 1, -18, 9, -8, wc, 35); g.beginPath(); g.moveTo(1, -19); g.quadraticCurveTo(11, -14, 1, -7); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(5.5, -17); g.quadraticCurveTo(9, -13, 5.5, -9); g.stroke(); }
    else if (w !== 'fists' && GR.dmg) {
      var len = w === 'dagger' ? 9 : w === 'shortsword' ? 13 : 17;
      g.fillStyle = lin(g, -1, 0, 2, 0, wc, 34); g.beginPath(); g.moveTo(-1, 0); g.lineTo(-1, -len); g.lineTo(0.5, -len - 3); g.lineTo(2, -len); g.lineTo(2, 0); g.closePath(); g.fill();
      if (HQ) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0.2, -len + 1, 0.7, len - 2); }
      g.fillStyle = HQ ? '#d9b24a' : '#6b4a2c'; rr(g, -3.2, -0.6, 7.4, 2.2, 1); g.fill(); g.fillStyle = '#5a3a22'; g.fillRect(-0.5, 1.4, 2, 4); circ(g, 0.5, 6, 1.4, HQ ? '#d9b24a' : '#6b4a2c');
    }
    g.restore();
  }
  if (o.shield) { g.fillStyle = lin(g, -13, -5, -5, 7, o.shield, 34); g.beginPath(); g.moveTo(-13.5, -5.5); g.lineTo(-4.5, -5.5); g.lineTo(-4.5, 3); g.lineTo(-9, 7.5); g.lineTo(-13.5, 3); g.closePath(); g.fill(); g.strokeStyle = HQ ? shade(o.shield, -55) : 'rgba(0,0,0,.4)'; g.lineWidth = 1.1; g.stroke(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-11, -4.5, 1.6, 8); if (HQ) circ(g, -9, -0.5, 1.6, '#d9b24a'); }
  if (o.hurt) hurtGlow(g, 0, -4, 11, 17, o.hurt);
  g.restore();
};

TR.drawMonster = function (g, x, y, M, o) {
  var s = (M.size || 0.8) * 1.2; g.save(); g.translate(x, y); g.scale(s * (o.dir < 0 ? -1 : 1), s);
  var t = o.time || 0, st = Math.sin(o.step || 0), c1 = M.c1, c2 = M.c2 || '#222', sd = o.seed || 0;
  GLOW = !!o.glow;
  var hop = M.shape === 'rabbit' && o.moving ? Math.abs(Math.sin((o.step || 0) * 1.3)) * 4 : 0;
  shadow(g, 0, 10, 10 - hop * 0.6);
  if (HQ && (M.boss || M.guard)) { var op0 = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; var ar = 16 + Math.sin(t * 3) * 2, ag = g.createRadialGradient(0, 8, 2, 0, 8, ar); ag.addColorStop(0, shade(c2.length === 7 ? c2 : '#ff6a3a', 20) + '88'); ag.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ag; g.beginPath(); g.ellipse(0, 8, ar, ar * 0.45, 0, 0, 7); g.fill(); g.globalCompositeOperation = op0; }
  if (HQ) { var br = Math.sin(t * 2.6 + sd) * 0.035; g.translate(0, 10 - hop); g.scale(1 - br * 0.6, 1 + br); g.translate(0, -10); }
  switch (M.shape) {
    case 'rabbit': ell(g, 0, 4, 8, 6, c1); circ(g, 6, -1, 4.5, c1); ell(g, 5, -8, 1.5, 5, c1); ell(g, 8, -8, 1.5, 5, c1); circ(g, -8, 3, 2.5, '#fff'); eyes(g, 7, -1, 0.1); break;
    case 'bird': ell(g, 0, 3, 8, 6, c1); circ(g, 6, -3, 4, c1); g.fillStyle = '#e8a83a'; g.beginPath(); g.moveTo(9, -3); g.lineTo(13, -2); g.lineTo(9, -1); g.fill(); ell(g, -2, 2, 5, 3, c2); g.fillStyle = '#c0392b'; g.fillRect(5, -8, 3, 2); eyes(g, 7, -4, 0.1); g.fillStyle = '#e8a83a'; g.fillRect(-2, 8, 1, 3); g.fillRect(2, 8, 1, 3); break;
    case 'deer': g.fillStyle = c1; g.fillRect(-8, 2, 2, 8 + st); g.fillRect(-4, 2, 2, 8 - st); g.fillRect(4, 2, 2, 8 + st); g.fillRect(7, 2, 2, 8 - st); ell(g, 0, 0, 10, 5, c1); g.fillRect(7, -9, 4, 10); circ(g, 11, -10, 4, c1); g.strokeStyle = '#d9c39a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(10, -13); g.lineTo(8, -19); g.lineTo(6, -21); g.moveTo(8, -19); g.lineTo(11, -21); g.stroke(); circ(g, -9, -1, 2, '#f4ecd6'); eyes(g, 12, -11, 0.1); break;
    case 'rat': ell(g, 0, 4, 9, 5, c1); circ(g, 8, 2, 4, c1); circ(g, 6, -2, 2, '#c9a08a'); g.strokeStyle = '#c9a08a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-8, 5); g.quadraticCurveTo(-16, 0, -14, -4); g.stroke(); circ(g, 12, 3, 1, '#e08080'); eyes(g, 9, 1, 0.1, '#ff4040'); break;
    case 'boar': g.fillStyle = c1; g.fillRect(-7, 4, 3, 6 + st); g.fillRect(4, 4, 3, 6 - st); ell(g, 0, 1, 11, 7, c1); circ(g, 10, 2, 5, c1); ell(g, 14, 3, 2.5, 2, '#c08a7a'); g.fillStyle = '#f4ecd6'; g.beginPath(); g.moveTo(12, 5); g.lineTo(15, 1); g.lineTo(13, 6); g.fill(); g.fillStyle = '#2a1a10'; g.fillRect(-6, -6, 10, 2); eyes(g, 10, 0, 0.1, '#ff6040'); break;
    case 'wolf': g.fillStyle = c1; g.fillRect(-8, 3, 3, 7 + st); g.fillRect(-3, 3, 3, 7 - st); g.fillRect(4, 3, 3, 7 + st); g.fillRect(8, 3, 3, 7 - st); ell(g, 0, 0, 11, 6, c1); ell(g, 2, -2, 8, 3, c2); circ(g, 11, -4, 5, c1); g.beginPath(); g.moveTo(14, -4); g.lineTo(19, -2); g.lineTo(14, 0); g.fill(); g.beginPath(); g.moveTo(9, -8); g.lineTo(10, -13); g.lineTo(12, -8); g.fill(); var wg = Math.sin(t * (o.pet ? 12 : 3) + sd) * (o.pet ? 4 : 2); g.beginPath(); g.moveTo(-10, -1); g.quadraticCurveTo(-18, -6 + wg, -16, 2 + wg * 0.5); g.fill(); if (HQ) { g.fillStyle = shade(c1.length === 7 ? c1 : '#777777', 30); g.beginPath(); g.moveTo(14, -3); g.lineTo(17, -2.2); g.lineTo(14, -1.6); g.fill(); g.fillStyle = '#1a1a1a'; g.fillRect(18, -2.8, 1.4, 1.2); } eyes(g, 13, -5, 0.1, M.c2 === '#ff6a2a' ? '#ffcf4a' : '#ffe066'); if (M.c2 === '#ff6a2a') { circ(g, -4, -2, 2, '#ff6a2a'); circ(g, 3, 1, 1.5, '#ff6a2a'); } break;
    case 'plant': g.fillStyle = '#3a6a2a'; g.fillRect(-1, -4, 3, 14); for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + (i - 2) * 0.6 + Math.sin(t * 3 + i) * 0.1; ell(g, Math.cos(a) * 8, -4 + Math.sin(a) * 8, 5, 2.5, c1); } circ(g, 0, -5, 6, c2); circ(g, 0, -5, 3, '#ffe066'); g.strokeStyle = '#2a4a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, 10); g.lineTo(-3, 4); g.moveTo(6, 10); g.lineTo(3, 4); g.stroke(); break;
    case 'toad': ell(g, 0, 3, 11, 7, c1); ell(g, 0, 6, 8, 4, c2); circ(g, -5, -4, 3.5, c1); circ(g, 5, -4, 3.5, c1); circ(g, -5, -4, 1.6, '#111'); circ(g, 5, -4, 1.6, '#111'); circ(g, -6, 2, 1.5, '#3a5a2a'); circ(g, 6, 0, 1.5, '#3a5a2a'); break;
    case 'golem': g.fillStyle = c1; g.fillRect(-7, 4, 5, 7 + st); g.fillRect(2, 4, 5, 7 - st); g.fillRect(-10, -10, 20, 16); g.fillRect(-15, -8, 5, 13 + st); g.fillRect(10, -8, 5, 13 - st); g.fillRect(-5, -17, 10, 8); g.fillStyle = c2; g.fillRect(-8, -10, 6, 3); g.fillRect(2, -3, 7, 3); g.fillRect(-4, -17, 4, 2); eyes(g, 0, -13, 2, c2 === '#5d8a4a' ? '#ffe066' : c2); break;
    case 'wisp': if (HQ) { for (var wi = 0; wi < 5; wi++) { var wa = ((t * 1.4 + wi * 0.2 + sd) % 1); g.globalAlpha = (1 - wa) * 0.5; circ(g, Math.sin(t * 2 + wi) * 4, 6 + wa * 14, 2.5 * (1 - wa) + 0.5, c1); } } g.globalAlpha = 0.85; circ(g, 0, -4 + Math.sin(t * 4) * 2, 8, c1); g.globalAlpha = 0.35; circ(g, 0, -4 + Math.sin(t * 4) * 2, 12, c1); g.globalAlpha = 1; g.fillStyle = c1; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-2, 10, 0, 14 + Math.sin(t * 5) * 2); g.quadraticCurveTo(2, 10, 6, 0); g.fill(); eyes(g, 0, -5 + Math.sin(t * 4) * 2, 2.5, '#2a6a9a'); break;
    case 'troll': g.fillStyle = c1; g.fillRect(-7, 4, 5, 8 + st); g.fillRect(2, 4, 5, 8 - st); ell(g, 0, -2, 11, 10, c1); g.fillRect(-15, -6, 5, 14 + st); g.fillRect(10, -6, 5, 14 - st); circ(g, 0, -13, 6, c1); g.fillStyle = c2; g.fillRect(-6, -2, 12, 2); g.fillStyle = '#f4ecd6'; g.fillRect(-3, -9, 2, 3); g.fillRect(1, -9, 2, 3); eyes(g, 0, -14, 2, '#2a4a6a'); break;
    case 'imp': var hv = Math.sin(t * 6) * 2; g.fillStyle = '#5a1a10'; g.beginPath(); g.moveTo(-2, -4 + hv); g.lineTo(-14, -12 + hv); g.lineTo(-10, 0 + hv); g.fill(); g.beginPath(); g.moveTo(2, -4 + hv); g.lineTo(14, -12 + hv); g.lineTo(10, 0 + hv); g.fill(); ell(g, 0, 0 + hv, 6, 8, c1); circ(g, 0, -9 + hv, 5, c1); g.fillStyle = c2; g.beginPath(); g.moveTo(-4, -12 + hv); g.lineTo(-5, -17 + hv); g.lineTo(-2, -13 + hv); g.moveTo(4, -12 + hv); g.lineTo(5, -17 + hv); g.lineTo(2, -13 + hv); g.fill(); eyes(g, 0, -9 + hv, 2, c2); break;
    case 'bat': var fl = Math.sin(t * 16) * 6; ell(g, 0, -6, 4, 5, c1); g.fillStyle = c1; g.beginPath(); g.moveTo(-2, -7); g.lineTo(-14, -10 - fl); g.lineTo(-9, -3); g.lineTo(-2, -4); g.fill(); g.beginPath(); g.moveTo(2, -7); g.lineTo(14, -10 - fl); g.lineTo(9, -3); g.lineTo(2, -4); g.fill(); eyes(g, 0, -7, 1.5, '#ff4040'); break;
    case 'skeleton': g.strokeStyle = c1; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-3, 3); g.lineTo(-4, 11 + st); g.moveTo(3, 3); g.lineTo(4, 11 - st); g.moveTo(0, -6); g.lineTo(0, 3); g.moveTo(-6, -4); g.lineTo(-9, 3); g.moveTo(6, -4); g.lineTo(9, 3); g.stroke(); g.lineWidth = 1.5; for (i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-5, -4 + i * 2.5); g.lineTo(5, -4 + i * 2.5); g.stroke(); } circ(g, 0, -11, 5.5, c1); g.fillStyle = M.c2 || '#111'; g.fillRect(-3, -12, 2, 2); g.fillRect(1, -12, 2, 2); g.fillStyle = '#333'; g.fillRect(-2, -8, 4, 1); g.strokeStyle = '#9a9a9a'; g.lineWidth = 2; g.beginPath(); g.moveTo(9, 3); g.lineTo(13, -10); g.stroke(); if (M.boss) { g.fillStyle = '#e8c34a'; g.beginPath(); g.moveTo(-6, -15); g.lineTo(-4, -20); g.lineTo(-1, -16); g.lineTo(1, -21); g.lineTo(3, -16); g.lineTo(5, -20); g.lineTo(6, -15); g.fill(); } break;
    case 'crawler': ell(g, 0, 4, 12, 6, c1); circ(g, 10, 1, 5, c1); g.strokeStyle = c1; g.lineWidth = 2; for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-8 + i * 5, 7); g.lineTo(-10 + i * 5 + st, 12); g.stroke(); } eyes(g, 11, 0, 1.5, '#d0ff40'); break;
    case 'spider': g.strokeStyle = c1; g.lineWidth = 2; for (i = 0; i < 4; i++) { var ly = -2 + i * 3, lw = Math.sin((o.step || 0) + i) * 2; g.beginPath(); g.moveTo(-3, ly); g.lineTo(-11, ly - 5 + lw); g.lineTo(-14, ly + 6); g.moveTo(3, ly); g.lineTo(11, ly - 5 - lw); g.lineTo(14, ly + 6); g.stroke(); } ell(g, -5, 2, 8, 7, c1); circ(g, 5, 0, 5, c1); g.fillStyle = c2; g.beginPath(); g.moveTo(-7, -2); g.lineTo(-4, 2); g.lineTo(-7, 6); g.lineTo(-10, 2); g.fill(); eyes(g, 7, -1, 1.5, '#ff3030'); circ(g, 8.5, 1, 0.8, '#ff3030'); break;
    case 'beetle': ell(g, 0, 2, 11, 8, c1); g.strokeStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(-1, -6); g.lineTo(-1, 10); g.stroke(); ell(g, -4, -1, 3, 2, c2); ell(g, 4, 3, 3, 2, c2); circ(g, 10, 0, 4, '#2a4a6a'); g.strokeStyle = '#2a4a6a'; g.lineWidth = 2; g.beginPath(); g.moveTo(13, -2); g.lineTo(17, -6); g.moveTo(13, 2); g.lineTo(17, 5); g.stroke(); break;
    case 'horse': g.fillStyle = shade(c1, -18); g.fillRect(-9, 1, 3, 10 - st); g.fillRect(6, 1, 3, 10 + st); g.fillStyle = c1; g.fillRect(-7, 1, 3, 10 + st); g.fillRect(8, 1, 3, 10 - st);
      g.fillStyle = '#2a1a10'; g.fillRect(-7, 10 + st, 3, 2); g.fillRect(8, 10 - st, 3, 2);
      ell(g, 0, -1, 12, 6, c1); g.fillStyle = c1; g.beginPath(); g.moveTo(6, -4); g.lineTo(11, -15); g.lineTo(15, -13); g.lineTo(12, -1); g.fill();
      ell(g, 15, -14, 5.5, 3.2, c1); circ(g, 19, -13, 1.2, '#2a1a10');
      g.fillStyle = c2; g.beginPath(); g.moveTo(10, -16); g.lineTo(6, -4); g.lineTo(8, -4); g.lineTo(12, -15); g.fill(); g.beginPath(); g.moveTo(12, -18); g.lineTo(13, -21); g.lineTo(14, -17); g.fill();
      g.strokeStyle = c2; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-11, -3); g.quadraticCurveTo(-17, 0 + Math.sin(t * 3 + sd) * 2, -15, 8); g.stroke();
      if (M.bags) { g.fillStyle = '#7a5230'; g.fillRect(-7, -6, 10, 8); g.fillStyle = '#5e3c20'; g.fillRect(-7, -1, 10, 3); g.fillStyle = '#c9a060'; g.fillRect(-3, -4, 2, 2); g.fillStyle = '#d9cfb8'; ell(g, -2, -7.5, 6, 2.4, '#d9cfb8'); }
      eyes(g, 15, -15, 0.1); break;
    case 'llama': g.fillStyle = shade(c1, -18); g.fillRect(-8, 1, 3, 10 - st); g.fillRect(5, 1, 3, 10 + st); g.fillStyle = c1; g.fillRect(-6, 1, 3, 10 + st); g.fillRect(7, 1, 3, 10 - st);
      g.fillStyle = c2; g.fillRect(-6, 10 + st, 3, 2); g.fillRect(7, 10 - st, 3, 2);
      ell(g, 0, -1, 11, 6.5, c1); g.fillStyle = c1; g.fillRect(6, -18, 5, 18); ell(g, 10.5, -19, 5, 3.4, c1); ell(g, 14.5, -18.2, 2.2, 1.8, shade(c1, -12));
      g.fillStyle = c1; g.beginPath(); g.moveTo(7.5, -21); g.lineTo(8, -26); g.lineTo(9.5, -21.5); g.fill(); g.beginPath(); g.moveTo(10.5, -21.5); g.lineTo(11.5, -26); g.lineTo(12.5, -21); g.fill();
      g.fillStyle = 'rgba(255,255,255,.25)'; for (i = 0; i < 5; i++) circ(g, -8 + i * 3.5, -5 + (i % 2), 2.2, 'rgba(255,255,255,.18)');
      circ(g, -11, -3, 2.4, c1);
      if (M.bags) { g.fillStyle = '#7a5230'; g.fillRect(-7, -6, 10, 8); g.fillStyle = '#5e3c20'; g.fillRect(-7, -1, 10, 3); g.fillStyle = '#c9a060'; g.fillRect(-3, -4, 2, 2); g.fillStyle = '#d9cfb8'; ell(g, -2, -7.5, 6, 2.4, '#d9cfb8'); }
      eyes(g, 11.5, -20, 0.1); break;
    case 'crab': g.strokeStyle = shade(c1, -25); g.lineWidth = 2; g.lineCap = 'round'; for (i = 0; i < 3; i++) { var cl = Math.sin((o.step || 0) * 2 + i) * 2; g.beginPath(); g.moveTo(-5, 4 + i); g.lineTo(-12, 8 + i * 1.5 + cl); g.moveTo(5, 4 + i); g.lineTo(12, 8 + i * 1.5 - cl); g.stroke(); }
      ell(g, 0, 3, 10, 6.5, c1); ell(g, -2, 1, 5, 2.5, shade(c1, 22));
      var pn = Math.abs(Math.sin(t * 3 + sd)) * 2; circ(g, -11, -3, 4.2, c1); circ(g, 11, -3, 4.2, c1); g.fillStyle = c2; g.beginPath(); g.moveTo(-13, -6); g.lineTo(-17, -9 - pn); g.lineTo(-12, -7); g.fill(); g.beginPath(); g.moveTo(13, -6); g.lineTo(17, -9 - pn); g.lineTo(12, -7); g.fill();
      g.strokeStyle = shade(c1, -25); g.beginPath(); g.moveTo(-3, -2); g.lineTo(-4, -7); g.moveTo(3, -2); g.lineTo(4, -7); g.stroke(); circ(g, -4, -8, 1.6, '#111'); circ(g, 4, -8, 1.6, '#111'); break;
    case 'scorpion': var sw = Math.sin(t * 4 + sd) * 2;
      g.strokeStyle = shade(c1, -28); g.lineWidth = 1.8; g.lineCap = 'round'; for (i = 0; i < 3; i++) { var sl = Math.sin((o.step || 0) * 2 + i) * 2; g.beginPath(); g.moveTo(-3 + i * 3, 5); g.lineTo(-6 + i * 3 + sl, 11); g.moveTo(-3 + i * 3, 5); g.lineTo(-1 + i * 3 - sl, 11); g.stroke(); }
      ell(g, 0, 4, 8, 4.5, c1); circ(g, 8, 3, 3.6, c1);
      g.strokeStyle = c1; g.lineWidth = 4; g.beginPath(); g.moveTo(-7, 3); g.quadraticCurveTo(-15, -2, -12, -10 + sw); g.quadraticCurveTo(-8, -15 + sw, -3, -12 + sw); g.stroke();
      g.fillStyle = c2; g.beginPath(); g.moveTo(-3, -14 + sw); g.lineTo(1, -11 + sw); g.lineTo(-3, -9.5 + sw); g.closePath(); g.fill();
      circ(g, 12, -1, 2.8, c1); circ(g, 12, 7, 2.8, c1); g.fillStyle = shade(c1, -30); g.fillRect(13, -2, 3, 1.4); g.fillRect(13, 6, 3, 1.4);
      circ(g, 9.5, 1.6, 0.9, '#111'); circ(g, 9.5, 4.2, 0.9, '#111'); break;
    case 'serpent': g.lineCap = 'round'; for (i = 6; i >= 0; i--) { var sy2 = 6 + Math.sin(t * 4 + i * 0.9 + sd) * 2.4; circ(g, -14 + i * 3.6, sy2, 3.2 + i * 0.25, i % 2 ? c1 : c2); }
      var hy = 2 + Math.sin(t * 4 + sd) * 1.5; ell(g, 12, hy, 5, 3.6, c1); circ(g, 13.5, hy - 1.5, 1, '#111');
      g.strokeStyle = '#d0303a'; g.lineWidth = 1; g.beginPath(); g.moveTo(16.5, hy + 0.5); g.lineTo(19.5, hy + (Math.sin(t * 12) > 0 ? -1 : 2)); g.stroke(); break;
    case 'brigand': g.strokeStyle = '#3a2a1c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-2.5, 3); g.lineTo(-3, 11 + st); g.moveTo(2.5, 3); g.lineTo(3, 11 - st); g.stroke();
      g.fillStyle = lin(g, -6, -8, 6, 5, c1, 26); g.beginPath(); g.moveTo(-6, 4); g.lineTo(-5, -6); g.lineTo(5, -6); g.lineTo(6, 4); g.closePath(); g.fill();
      g.fillStyle = '#6a4a2a'; g.fillRect(-6, 0, 12, 2);
      circ(g, 0, -10, 4.4, '#e0b48a'); g.fillStyle = c2; g.beginPath(); g.arc(0, -11, 5.4, Math.PI, 0); g.lineTo(6, -7); g.lineTo(-6, -7); g.closePath(); g.fill();
      g.fillStyle = shade(c2, -30); g.fillRect(-4.5, -10.5, 9, 2.4); circ(g, -1.6, -9.4, 0.8, '#111'); circ(g, 1.6, -9.4, 0.8, '#111');
      var swing = o.attack ? -0.9 : Math.sin(t * 2 + sd) * 0.15; g.save(); g.translate(6, -2); g.rotate(-0.5 + swing); g.fillStyle = '#c9d2da'; g.fillRect(-1, -12, 2, 12); g.fillStyle = '#6a4a2a'; g.fillRect(-2.5, -1, 5, 2); g.restore(); break;
    case 'harpy': var hf = Math.sin(t * 9 + sd) * 6; g.fillStyle = shade(c1, -15); g.beginPath(); g.moveTo(-2, -4); g.lineTo(-16, -12 - hf); g.lineTo(-12, -2); g.lineTo(-4, 0); g.fill(); g.beginPath(); g.moveTo(2, -4); g.lineTo(16, -12 - hf); g.lineTo(12, -2); g.lineTo(4, 0); g.fill();
      ell(g, 0, 0, 5.5, 7, c1); circ(g, 0, -9, 4, c2); g.fillStyle = shade(c1, -35); g.beginPath(); g.arc(0, -10, 4.6, Math.PI, 0); g.fill();
      g.strokeStyle = '#d8a03a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-2, 6); g.lineTo(-3, 11); g.moveTo(2, 6); g.lineTo(3, 11); g.stroke(); eyes(g, 0, -9, 1.6); break;
    case 'wyrm': var wv = Math.sin(t * 3); g.fillStyle = c1; for (i = 5; i >= 0; i--) circ(g, -14 + i * 5, 4 + Math.sin(t * 3 + i) * 2, 5 + i * 0.6, i % 2 ? c1 : c2); g.beginPath(); g.moveTo(-2, -2); g.lineTo(-12, -16 - wv * 3); g.lineTo(4, -6); g.fill(); circ(g, 14, -4, 6, c1); g.beginPath(); g.moveTo(17, -4); g.lineTo(23, -2); g.lineTo(17, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(11, -9); g.lineTo(9, -15); g.lineTo(14, -10); g.fill(); eyes(g, 16, -6, 0.1, '#3a7bd0'); break;
  }
  if (o.hurt) hurtGlow(g, 0, -1, 14, 12, o.hurt);
  if (HQ && o.pet) { var hp2 = (t * 0.45 + sd) % 3; if (hp2 < 1) { g.globalAlpha = 1 - hp2; g.scale(o.dir < 0 ? -1 : 1, 1); heart(g, 2, -16 - hp2 * 10, 2.4, '#ff7aa8'); g.globalAlpha = 1; } }
  GLOW = false; g.restore();
};
})();

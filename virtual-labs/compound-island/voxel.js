/* Compound Island block world: world grid, island maker, block textures, WebGL drawing, camera and picking.
   No outside libraries. WebGL 1 so it runs on school Chromebooks and phones. */
(function () {
'use strict';
var G = typeof window !== 'undefined' ? window : globalThis;
var CI = G.CI;
var W = 36, H = 20, D = 36, SEA = 3, GROUND = 5;

/* ---------- block types ---------- */
var BT = [];
function def(id, o) { o.id = id; BT[id] = o; return o; }
def(0, { n: 'Air', air: 1 });
def(1, { n: 'Grass', kind: 't', top: 'turf', side: 'turfside', bot: 'earth' });
def(2, { n: 'Red earth', kind: 't', top: 'earth', side: 'earth', bot: 'earth' });
def(3, { n: 'Stone', kind: 't', top: 'stone', side: 'stone', bot: 'stone' });
def(4, { n: 'Sand', kind: 't', top: 'sand', side: 'sand', bot: 'sand' });
def(5, { n: 'Sea water', kind: 'sea', sea: 1 });
def(6, { n: 'Tree trunk', kind: 't', top: 'woodtop', side: 'wood', bot: 'woodtop' });
def(7, { n: 'Leaves', kind: 't', top: 'leaf', side: 'leaf', bot: 'leaf' });
def(25, { n: 'Heater', kind: 'tool', tool: 'heat', top: 'heater', side: 'heater', bot: 'heater' });
def(26, { n: 'Cooler', kind: 'tool', tool: 'cold', top: 'cooler', side: 'cooler', bot: 'cooler' });
def(27, { n: 'Ice', kind: 'state', rid: 'h2o', trans: 1, grp: 'ice', top: 'ice', side: 'ice', bot: 'ice' });
def(28, { n: 'Steam', kind: 'state', rid: 'h2o', trans: 1, gas: 1, grp: 'steam', top: 'steam', side: 'steam', bot: 'steam' });
var DEP0 = 10, REC0 = 32;
CI.EL_ORDER.forEach(function (e, k) { def(DEP0 + k, { n: CI.EL[e].n + ' atom crystal', kind: 'dep', el: e, top: 'dep:' + e, side: 'dep:' + e, bot: 'dep:' + e }); });
CI.R.forEach(function (r, k) {
  var t = r.b.t ? 1 : 0;
  def(REC0 + k, { n: r.bn, kind: 'rec', rid: r.id, trans: t, grp: r.id === 'h2o' ? 'w' : r.id, top: 'rec:' + r.id + (r.b.tank || r.b.sack || r.b.jar ? ':top' : ''), side: 'rec:' + r.id, bot: 'rec:' + r.id + (r.b.tank || r.b.sack || r.b.jar ? ':top' : '') });
});
function depId(e) { return DEP0 + CI.EL_ORDER.indexOf(e); }
function recId(rid) { return REC0 + CI.RID[rid].i; }

/* ---------- world ---------- */
function World() { this.c = new Uint8Array(W * H * D); this.dep = {}; this.ver = 0; }
World.prototype.idx = function (x, y, z) { return x + z * W + y * W * D; };
World.prototype.inb = function (x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < W && y < H && z < D; };
World.prototype.get = function (x, y, z) { return this.inb(x, y, z) ? this.c[x + z * W + y * W * D] : 0; };
World.prototype.set = function (x, y, z, v) { if (this.inb(x, y, z)) { this.c[x + z * W + y * W * D] = v; this.ver++; } };
World.prototype.top = function (x, z) { for (var y = H - 1; y >= 0; y--) { var v = this.get(x, y, z); if (v && v !== 5) return y; } return -1; };
World.prototype.save = function () {
  /* run-length: pairs of [count, id], count up to 255 */
  var out = [], c = this.c, i = 0;
  while (i < c.length) { var v = c[i], n = 1; while (i + n < c.length && c[i + n] === v && n < 255) n++; out.push(n, v); i += n; }
  var s = ''; for (var k = 0; k < out.length; k++) s += String.fromCharCode(out[k]);
  return { r: btoa(s), d: this.dep };
};
World.prototype.load = function (o) {
  var s = atob(o.r), p = 0;
  for (var k = 0; k + 1 < s.length; k += 2) { var n = s.charCodeAt(k), v = s.charCodeAt(k + 1); this.c.fill(v, p, p + n); p += n; }
  this.dep = o.d || {}; this.ver++;
};

/* seeded random */
function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* Build the island for a mission (or free build when m is null). */
function makeIsland(m, seed) {
  var w = new World(), R = rng(seed || 7), cx = (W - 1) / 2, cz = (D - 1) / 2;
  var ph = [R() * 6.28, R() * 6.28, R() * 6.28];
  var zone = m ? m.zone : [12, 12, 12, 12];
  function inZone(x, z, pad) { return x >= zone[0] - pad && x < zone[0] + zone[2] + pad && z >= zone[1] - pad && z < zone[1] + zone[3] + pad; }
  for (var x = 0; x < W; x++) for (var z = 0; z < D; z++) {
    var dx = x - cx, dz = z - cz, r = Math.sqrt(dx * dx + dz * dz), a = Math.atan2(dz, dx);
    var edge = 14.2 + 1.1 * Math.sin(a * 3 + ph[0]) + 0.7 * Math.sin(a * 5 + ph[1]);
    var top, mat;
    if (r > edge + 1.5) { top = r > edge + 4 ? 0 : 1; mat = 4; }
    else if (r > edge - 1) { top = 4; mat = 4; }
    else {
      top = GROUND; mat = 1;
      if (r > 8.5 && !inZone(x, z, 3)) {
        var hh = Math.sin(x * 0.55 + ph[2]) + Math.cos(z * 0.5 + ph[0]) + Math.sin((x + z) * 0.3);
        top += Math.max(0, Math.min(3, Math.round(hh * 0.9 + (r - 8.5) * 0.12)));
      }
    }
    for (var y = 0; y <= top; y++) w.set(x, y, z, y === top ? mat : (y >= top - 1 && mat === 1 ? 2 : (mat === 4 && y >= top - 1 ? 4 : 3)));
    for (y = top + 1; y <= SEA; y++) w.set(x, y, z, 5);
  }
  /* mission features */
  var f = m ? m.feature : 'flat';
  if (f === 'pond') {
    for (x = zone[0]; x < zone[0] + zone[2]; x++) for (z = zone[1]; z < zone[1] + zone[3]; z++) w.set(x, GROUND, z, 0), w.set(x, GROUND - 1, z, 2);
  }
  if (f === 'river') {
    for (z = 0; z < D; z++) for (x = 17; x <= 20; x++) {
      for (y = 2; y < H; y++) w.set(x, y, z, y <= SEA ? 5 : 0);
      w.set(x, 1, z, 4); w.set(x, 2, z, 4);
    }
  }
  /* trees */
  var trees = 0, tries = 0;
  while (trees < (m ? 7 : 9) && tries++ < 400) {
    x = 2 + Math.floor(R() * (W - 4)); z = 2 + Math.floor(R() * (D - 4));
    if (inZone(x, z, 3) || (f === 'river' && x >= 15 && x <= 22) || (x - cx) * 0.64 + (z - cz) * 0.76 > 2) continue;
    var t = w.top(x, z); if (t < GROUND || w.get(x, t, z) !== 1) continue;
    var bad = false; for (var ax = -2; ax <= 2; ax++) for (var az = -2; az <= 2; az++) { var tv = w.get(x + ax, t + 1, z + az); if (tv) bad = true; }
    if (bad) continue;
    for (y = t + 1; y <= t + 3; y++) w.set(x, y, z, 6);
    for (ax = -1; ax <= 1; ax++) for (az = -1; az <= 1; az++) for (var ay = 3; ay <= 5; ay++) {
      if (Math.abs(ax) + Math.abs(az) + Math.abs(ay - 4) > 2) continue;
      if (!w.get(x + ax, t + ay, z + az)) w.set(x + ax, t + ay, z + az, 7);
    }
    trees++;
  }
  /* atom crystals */
  if (m) {
    var list = []; m.dep.forEach(function (d) { for (var k = 0; k < d[1]; k++) list.push(d[0]); });
    var placed = [];
    tries = 0;
    while (list.length && tries++ < 3000) {
      x = 3 + Math.floor(R() * (W - 6)); z = 3 + Math.floor(R() * (D - 6));
      var ddx = x - cx, ddz = z - cz, rr = Math.sqrt(ddx * ddx + ddz * ddz);
      if (rr > 11.5 || inZone(x, z, 1) || (f === 'river' && x >= 16 && x <= 21)) continue;
      t = w.top(x, z); var tv2 = w.get(x, t, z);
      if (t < GROUND || (tv2 !== 1 && tv2 !== 2) || w.top(x, z) !== t) continue;
      var crowd = false; for (var ox = -1; ox <= 1; ox++) for (var oz = -1; oz <= 1; oz++) for (var oy = 1; oy <= 6; oy++) if (w.get(x + ox, t + oy, z + oz)) crowd = true;
      if (crowd) continue;
      var near = placed.some(function (p) { return Math.abs(p[0] - x) + Math.abs(p[1] - z) < 3; });
      if (near && tries < 2500) continue;
      var e = list.shift(); w.set(x, t + 1, z, depId(e)); w.dep[w.idx(x, t + 1, z)] = 3; placed.push([x, z]);
    }
  }
  w.ver++;
  return w;
}

/* ---------- textures ---------- */
var TS = 64, AT = 1024, PER = AT / TS;
var tiles = {}, tileList = [];
function tile(name) { if (!(name in tiles)) { tiles[name] = tileList.length; tileList.push(name); } return tiles[name]; }
BT.forEach(function (b) { if (b && !b.air && !b.sea) { b.t0 = tile(b.top); b.t1 = tile(b.side); b.t2 = tile(b.bot); } });
tile('sea');

function shade(hex, f) {
  var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
}
function lum(hex) { var n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function dots(g, x, y, col, n, rad, seed) { var R = rng(seed); g.fillStyle = col; for (var k = 0; k < n; k++) { g.beginPath(); g.arc(x + 6 + R() * 52, y + 6 + R() * 52, rad * (0.6 + R() * 0.6), 0, 6.283); g.fill(); } }
function label(g, x, y, txt, ink, size, yoff) {
  var fs = size || 26; g.font = '600 ' + fs + 'px Fredoka, Lexend, system-ui, sans-serif';
  while (g.measureText(txt).width > 54 && fs > 11) { fs -= 1; g.font = '600 ' + fs + 'px Fredoka, Lexend, system-ui, sans-serif'; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink; g.fillText(txt, x + 32, y + 33 + (yoff || 0));
}
function bevel(g, x, y, base, r) {
  g.fillStyle = shade(base, -0.18); rr(g, x + 1, y + 1, 62, 62, r); g.fill();
  g.fillStyle = base; rr(g, x + 3, y + 3, 58, 56, r - 1); g.fill();
  g.fillStyle = shade(base, 0.16); rr(g, x + 6, y + 5, 52, 10, 5); g.globalAlpha = 0.5; g.fill(); g.globalAlpha = 1;
}
function drawTile(g, name, x, y) {
  var p = name.split(':'), k;
  g.save(); g.beginPath(); g.rect(x, y, TS, TS); g.clip();
  if (name === 'turf') { g.fillStyle = '#5fae7d'; g.fillRect(x, y, TS, TS); g.fillStyle = '#7ccb95'; rr(g, x + 3, y + 3, 58, 58, 12); g.fill(); g.fillStyle = '#93d9a8'; rr(g, x + 9, y + 8, 46, 12, 6); g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 1; }
  else if (name === 'turfside') { g.fillStyle = '#b8583a'; g.fillRect(x, y, TS, TS); g.fillStyle = '#cc6b4a'; rr(g, x + 3, y + 3, 58, 58, 12); g.fill(); g.fillStyle = '#7ccb95'; rr(g, x + 3, y + 3, 58, 14, 7); g.fill(); g.fillStyle = '#b8583a'; g.fillRect(x + 12, y + 30, 6, 6); g.fillRect(x + 40, y + 44, 5, 5); }
  else if (name === 'earth') { g.fillStyle = '#b8583a'; g.fillRect(x, y, TS, TS); g.fillStyle = '#cc6b4a'; rr(g, x + 3, y + 3, 58, 58, 12); g.fill(); g.fillStyle = '#b8583a'; g.fillRect(x + 14, y + 20, 6, 6); g.fillRect(x + 42, y + 40, 5, 5); g.fillRect(x + 28, y + 50, 4, 4); }
  else if (name === 'stone') { g.fillStyle = '#87909b'; g.fillRect(x, y, TS, TS); g.fillStyle = '#a3abb5'; rr(g, x + 3, y + 3, 58, 58, 12); g.fill(); g.fillStyle = '#b8bfc7'; rr(g, x + 9, y + 8, 30, 10, 5); g.fill(); }
  else if (name === 'sand') { g.fillStyle = '#dcc488'; g.fillRect(x, y, TS, TS); g.fillStyle = '#efdcaa'; rr(g, x + 3, y + 3, 58, 58, 12); g.fill(); dots(g, x, y, '#e2cb92', 6, 1.6, 17); }
  else if (name === 'wood') { g.fillStyle = '#7d5434'; g.fillRect(x, y, TS, TS); g.fillStyle = '#a5734b'; rr(g, x + 8, y - 4, 48, 72, 14); g.fill(); g.strokeStyle = '#8f6240'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 24, y + 6); g.lineTo(x + 24, y + 58); g.moveTo(x + 40, y + 10); g.lineTo(x + 40, y + 54); g.stroke(); }
  else if (name === 'woodtop') { g.fillStyle = '#7d5434'; g.fillRect(x, y, TS, TS); g.fillStyle = '#c99a6c'; g.beginPath(); g.arc(x + 32, y + 32, 24, 0, 6.283); g.fill(); g.strokeStyle = '#a5734b'; g.lineWidth = 3; g.beginPath(); g.arc(x + 32, y + 32, 13, 0, 6.283); g.stroke(); }
  else if (name === 'leaf') { g.fillStyle = '#2f8a6a'; g.fillRect(x, y, TS, TS); g.fillStyle = '#46a884'; rr(g, x + 3, y + 3, 58, 58, 20); g.fill(); g.fillStyle = '#6cc7a3'; g.beginPath(); g.arc(x + 22, y + 20, 9, 0, 6.283); g.fill(); }
  else if (name === 'sea') { g.fillStyle = 'rgba(52,140,214,0.62)'; g.fillRect(x, y, TS, TS); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; for (k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x + 6, y + 14 + k * 18); g.quadraticCurveTo(x + 20, y + 8 + k * 18, x + 32, y + 14 + k * 18); g.quadraticCurveTo(x + 44, y + 20 + k * 18, x + 58, y + 14 + k * 18); g.stroke(); } }
  else if (name === 'heater') { g.fillStyle = '#7a2a12'; g.fillRect(x, y, TS, TS); g.fillStyle = '#d9481c'; rr(g, x + 3, y + 3, 58, 58, 10); g.fill(); g.fillStyle = '#ffb02e'; g.beginPath(); g.moveTo(x + 32, y + 10); g.quadraticCurveTo(x + 50, y + 30, x + 42, y + 46); g.quadraticCurveTo(x + 32, y + 56, x + 22, y + 46); g.quadraticCurveTo(x + 14, y + 30, x + 32, y + 10); g.fill(); g.fillStyle = '#fff1b8'; g.beginPath(); g.arc(x + 32, y + 42, 7, 0, 6.283); g.fill(); }
  else if (name === 'cooler') { g.fillStyle = '#123f73'; g.fillRect(x, y, TS, TS); g.fillStyle = '#2f7fd6'; rr(g, x + 3, y + 3, 58, 58, 10); g.fill(); g.strokeStyle = '#e8f6ff'; g.lineWidth = 4; g.lineCap = 'round'; for (k = 0; k < 3; k++) { var an = k * Math.PI / 3; g.beginPath(); g.moveTo(x + 32 - 20 * Math.cos(an), y + 32 - 20 * Math.sin(an)); g.lineTo(x + 32 + 20 * Math.cos(an), y + 32 + 20 * Math.sin(an)); g.stroke(); } g.lineCap = 'butt'; }
  else if (name === 'ice') { g.fillStyle = 'rgba(200,236,255,0.72)'; g.fillRect(x, y, TS, TS); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3; g.strokeRect(x + 3, y + 3, 58, 58); g.lineWidth = 2; g.beginPath(); g.moveTo(x + 12, y + 20); g.lineTo(x + 30, y + 34); g.lineTo(x + 26, y + 52); g.moveTo(x + 30, y + 34); g.lineTo(x + 50, y + 28); g.stroke(); label(g, x, y, 'H₂O', '#2a5d7a', 16, 18); }
  else if (name === 'steam') { g.clearRect(x, y, TS, TS); g.fillStyle = 'rgba(255,255,255,0.55)'; [[22, 24, 14], [42, 30, 13], [30, 44, 12]].forEach(function (c) { g.beginPath(); g.arc(x + c[0], y + c[1], c[2], 0, 6.283); g.fill(); }); }
  else if (p[0] === 'dep') {
    var e = CI.EL[p[1]];
    g.fillStyle = shade(e.d, -0.45); g.fillRect(x, y, TS, TS);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x + 32, y + 1); g.lineTo(x + 63, y + 32); g.lineTo(x + 32, y + 63); g.lineTo(x + 1, y + 32); g.closePath(); g.fill();
    g.fillStyle = e.d; g.beginPath(); g.moveTo(x + 32, y + 3); g.lineTo(x + 61, y + 32); g.lineTo(x + 32, y + 61); g.lineTo(x + 3, y + 32); g.closePath(); g.fill();
    g.fillStyle = shade(e.d, 0.3); g.beginPath(); g.moveTo(x + 32, y + 3); g.lineTo(x + 61, y + 32); g.lineTo(x + 32, y + 32); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.globalAlpha = 0.8; g.beginPath(); g.arc(x + 13, y + 12, 2.5, 0, 6.283); g.arc(x + 52, y + 54, 2, 0, 6.283); g.fill(); g.globalAlpha = 1;
    label(g, x, y, p[1], e.ink, 28);
  } else if (p[0] === 'rec') {
    var r = CI.RID[p[1]], b = r.b, ink = lum(b.c) > 0.6 ? '#1f2633' : '#ffffff';
    if (b.t && r.id === 'h2o') { g.fillStyle = 'rgba(52,140,214,0.6)'; g.fillRect(x, y, TS, TS); g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 2; for (k = 0; k < 2; k++) { g.beginPath(); g.moveTo(x + 8, y + 18 + k * 22); g.quadraticCurveTo(x + 32, y + 8 + k * 22, x + 56, y + 18 + k * 22); g.stroke(); } label(g, x, y, b.lab, 'rgba(255,255,255,0.9)', 20, 10); }
    else if (b.t) { g.fillStyle = 'rgba(220,240,250,0.22)'; g.fillRect(x, y, TS, TS); g.strokeStyle = r.id === 'caso4' ? 'rgba(235,245,250,0.95)' : 'rgba(255,255,255,0.95)'; g.lineWidth = 5; g.strokeRect(x + 3, y + 3, 58, 58); g.lineWidth = 2; g.globalAlpha = 0.7; g.beginPath(); g.moveTo(x + 14, y + 40); g.lineTo(x + 26, y + 16); g.moveTo(x + 22, y + 46); g.lineTo(x + 36, y + 18); g.stroke(); g.globalAlpha = 1; if (r.id === 'caso4') { g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(x + 32, y + 8); g.lineTo(x + 50, y + 32); g.lineTo(x + 32, y + 56); g.lineTo(x + 14, y + 32); g.fill(); } label(g, x, y, b.lab, '#1f4150', 16, 18); }
    else if ((b.tank || b.sack || b.jar) && p[2] === 'top') { g.fillStyle = shade(b.c, -0.2); g.fillRect(x, y, TS, TS); g.fillStyle = b.c; g.beginPath(); g.arc(x + 32, y + 32, 26, 0, 6.283); g.fill(); g.fillStyle = shade(b.c, -0.35); g.beginPath(); g.arc(x + 32, y + 32, 8, 0, 6.283); g.fill(); }
    else if (b.tank) { g.fillStyle = shade(b.c, -0.25); g.fillRect(x, y, TS, TS); g.fillStyle = b.c; rr(g, x + 8, y + 2, 48, 60, 16); g.fill(); g.fillStyle = shade(b.c, 0.35); rr(g, x + 14, y + 8, 8, 46, 4); g.globalAlpha = 0.6; g.fill(); g.globalAlpha = 1; label(g, x, y, b.lab, ink, 22); }
    else if (b.jar) { g.fillStyle = shade(b.c, -0.3); g.fillRect(x, y, TS, TS); g.fillStyle = 'rgba(255,255,255,0.75)'; rr(g, x + 8, y + 6, 48, 56, 10); g.fill(); g.fillStyle = b.c; rr(g, x + 8, y + 26, 48, 36, 10); g.fill(); g.fillStyle = '#7a5a2a'; g.fillRect(x + 12, y + 2, 40, 8); label(g, x, y, b.lab, '#3b2f00', 15, 10); }
    else if (b.sack) { g.fillStyle = shade(b.c, -0.25); g.fillRect(x, y, TS, TS); g.fillStyle = '#e8dcbc'; rr(g, x + 5, y + 6, 54, 56, 12); g.fill(); g.fillStyle = b.c; g.fillRect(x + 5, y + 22, 54, 20); label(g, x, y, b.lab, '#ffffff', 20); }
    else if (r.k === 'el' && r.id !== 'c' && r.id !== 's') {
      var gr = g.createLinearGradient(x, y, x + 64, y + 64); gr.addColorStop(0, shade(b.c, 0.35)); gr.addColorStop(0.5, b.c); gr.addColorStop(1, shade(b.c, -0.25));
      g.fillStyle = gr; g.fillRect(x, y, TS, TS); g.strokeStyle = shade(b.c, -0.3); g.lineWidth = 3; g.strokeRect(x + 2, y + 2, 60, 60);
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 8, y + 22); g.lineTo(x + 22, y + 8); g.stroke();
      label(g, x, y, b.lab, lum(b.c) > 0.55 ? '#1f2633' : '#ffffff', 26);
    } else if (r.id === 'c') {
      g.fillStyle = '#9ad9d6'; g.fillRect(x, y, TS, TS); g.fillStyle = b.c;
      g.beginPath(); g.moveTo(x + 32, y + 4); g.lineTo(x + 60, y + 32); g.lineTo(x + 32, y + 60); g.lineTo(x + 4, y + 32); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke(); label(g, x, y, 'C', '#1f4c4a', 26);
    } else {
      bevel(g, x, y, b.c, 9);
      if (r.id === 'fe2o3') { g.strokeStyle = shade(b.c, -0.3); g.lineWidth = 2; g.beginPath(); g.moveTo(x + 3, y + 22); g.lineTo(x + 61, y + 22); g.moveTo(x + 3, y + 42); g.lineTo(x + 61, y + 42); g.moveTo(x + 32, y + 3); g.lineTo(x + 32, y + 22); g.moveTo(x + 18, y + 42); g.lineTo(x + 18, y + 59); g.moveTo(x + 46, y + 42); g.lineTo(x + 46, y + 59); g.stroke(); }
      if (r.id === 'al2o3') { g.fillStyle = shade(b.c, 0.25); g.beginPath(); g.moveTo(x + 32, y + 8); g.lineTo(x + 54, y + 24); g.lineTo(x + 32, y + 30); g.lineTo(x + 10, y + 24); g.fill(); }
      if (r.id === 'baso4') { g.fillStyle = shade(b.c, 0.18); for (k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + 32 + 12 * Math.cos(k * 1.256), y + 32 + 12 * Math.sin(k * 1.256), 11, 6, k * 1.256, 0, 6.283); g.fill(); } }
      label(g, x, y, b.lab, ink, b.lab.length > 5 ? 17 : 24);
    }
  }
  g.restore();
}
var atlasCanvas = null;
function drawAtlas() {
  if (!atlasCanvas) { atlasCanvas = document.createElement('canvas'); atlasCanvas.width = AT; atlasCanvas.height = AT; }
  var g = atlasCanvas.getContext('2d'); g.clearRect(0, 0, AT, AT);
  tileList.forEach(function (n, i) { drawTile(g, n, (i % PER) * TS, Math.floor(i / PER) * TS); });
  return atlasCanvas;
}
/* small picture of one block's side, for the hotbar and lists */
function blockIcon(id, size) {
  var b = BT[id], c = document.createElement('canvas'); c.width = c.height = 64;
  drawTile(c.getContext('2d'), b.side, 0, 0); c.style.width = c.style.height = (size || 34) + 'px'; c.setAttribute('aria-hidden', 'true'); return c;
}

/* ---------- math ---------- */
function persp(fov, asp, n, f) { var t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function lookAt(e, t, u) {
  var f = norm(sub(t, e)), s = norm(cross(f, u)), v = cross(s, f), o = new Float32Array(16);
  o[0] = s[0]; o[4] = s[1]; o[8] = s[2]; o[1] = v[0]; o[5] = v[1]; o[9] = v[2]; o[2] = -f[0]; o[6] = -f[1]; o[10] = -f[2];
  o[12] = -dot(s, e); o[13] = -dot(v, e); o[14] = dot(f, e); o[15] = 1; return o;
}
function mul(a, b) { var o = new Float32Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }

/* ---------- mesh ---------- */
/* faces: normal, 4 corners (unit cube), shade */
var FACES = [
  { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], s: 1.0, t: 0 },
  { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], s: 0.55, t: 2 },
  { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], s: 0.8, t: 1 },
  { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], s: 0.72, t: 1 },
  { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], s: 0.88, t: 1 },
  { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], s: 0.66, t: 1 }
];
function isTrans(id) { var b = BT[id]; return !id || (b && (b.trans || b.sea)); }
function buildMesh(w) {
  var op = [], tr = [];
  for (var y = 0; y < H; y++) for (var z = 0; z < D; z++) for (var x = 0; x < W; x++) {
    var id = w.c[x + z * W + y * W * D]; if (!id) continue; var b = BT[id]; if (!b || b.sea) continue;
    for (var f = 0; f < 6; f++) {
      var F = FACES[f], nx = x + F.n[0], ny = y + F.n[1], nz = z + F.n[2];
      if (ny < 0) continue;
      var nid = w.inb(nx, ny, nz) ? w.c[nx + nz * W + ny * W * D] : 0;
      if (b.trans) { if (nid && (!isTrans(nid) || (BT[nid].grp === b.grp))) continue; if (nid && BT[nid].sea && b.grp === 'w') continue; }
      else if (nid && !isTrans(nid)) continue;
      var ti = F.t === 0 ? b.t0 : F.t === 2 ? b.t2 : b.t1, u0 = (ti % PER) / PER, v0 = Math.floor(ti / PER) / PER, du = 1 / PER;
      var pad = 1.5 / AT, U = [u0 + pad, u0 + du - pad, u0 + du - pad, u0 + pad], V = [v0 + du - pad, v0 + du - pad, v0 + pad, v0 + pad];
      var out = b.trans ? tr : op, ord = [0, 1, 2, 0, 2, 3];
      for (var k = 0; k < 6; k++) { var q = ord[k], cc = F.c[q]; out.push(x + cc[0], y + cc[1], z + cc[2], U[q], V[q], F.s); }
    }
  }
  return { op: new Float32Array(op), tr: new Float32Array(tr) };
}

/* ---------- renderer ---------- */
var VS = 'attribute vec3 p;attribute vec2 uv;attribute float s;uniform mat4 m;uniform vec3 eye;varying vec2 vu;varying float vs;varying float vd;void main(){vu=uv;vs=s;vd=distance(p,eye);gl_Position=m*vec4(p,1.0);}';
var FS = 'precision mediump float;uniform sampler2D tx;uniform vec3 fog;uniform float lit;uniform float am;varying vec2 vu;varying float vs;varying float vd;void main(){vec4 c=texture2D(tx,vu);if(c.a<0.04)discard;float f=clamp((vd-38.0)/50.0,0.0,0.85);gl_FragColor=vec4(mix(c.rgb*vs*lit,fog,f),c.a*am);}';
var LVS = 'attribute vec3 p;uniform mat4 m;void main(){gl_Position=m*vec4(p,1.0);}';
var LFS = 'precision mediump float;uniform vec4 col;void main(){gl_FragColor=col;}';
function Renderer(canvas) {
  this.cv = canvas;
  var gl = canvas.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: true }) || canvas.getContext('experimental-webgl');
  if (!gl) throw new Error('nogl');
  this.gl = gl;
  function sh(t, src) { var s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function prog(v, f) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); return p; }
  this.p = prog(VS, FS); this.lp = prog(LVS, LFS);
  this.loc = { p: gl.getAttribLocation(this.p, 'p'), uv: gl.getAttribLocation(this.p, 'uv'), s: gl.getAttribLocation(this.p, 's'), m: gl.getUniformLocation(this.p, 'm'), eye: gl.getUniformLocation(this.p, 'eye'), fog: gl.getUniformLocation(this.p, 'fog'), lit: gl.getUniformLocation(this.p, 'lit'), am: gl.getUniformLocation(this.p, 'am'), tx: gl.getUniformLocation(this.p, 'tx'),
    lpp: gl.getAttribLocation(this.lp, 'p'), lm: gl.getUniformLocation(this.lp, 'm'), lc: gl.getUniformLocation(this.lp, 'col') };
  this.bo = gl.createBuffer(); this.bt = gl.createBuffer(); this.bs = gl.createBuffer(); this.bl = gl.createBuffer();
  this.no = 0; this.nt = 0;
  this.tex = gl.createTexture(); this.uploadAtlas();
  /* ocean plane */
  var su = tiles.sea, u0 = (su % PER) / PER, v0 = Math.floor(su / PER) / PER, du = 1 / PER, sea = [], yy = SEA + 1, N = 6, S = 24;
  for (var i = -N; i < N + 2; i++) for (var j = -N; j < N + 2; j++) {
    var x0 = i * S - 0, z0 = j * S, pts = [[x0, z0, u0, v0], [x0 + S, z0, u0 + du, v0], [x0 + S, z0 + S, u0 + du, v0 + du], [x0, z0 + S, u0, v0 + du]];
    [0, 1, 2, 0, 2, 3].forEach(function (q) { var a = pts[q]; sea.push(a[0], yy - 0.06, a[1], a[2] * 0 + (q === 1 || q === 2 ? u0 + du - 0.002 : u0 + 0.002), (q >= 2 ? v0 + du - 0.002 : v0 + 0.002), 0.95); });
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, this.bs); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(sea), gl.STATIC_DRAW); this.ns = sea.length / 6;
  this.ver = -1; this.dark = false;
}
Renderer.prototype.uploadAtlas = function () {
  var gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawAtlas());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
};
Renderer.prototype.setWorld = function (w) {
  var gl = this.gl, m = buildMesh(w);
  gl.bindBuffer(gl.ARRAY_BUFFER, this.bo); gl.bufferData(gl.ARRAY_BUFFER, m.op, gl.DYNAMIC_DRAW); this.no = m.op.length / 6;
  gl.bindBuffer(gl.ARRAY_BUFFER, this.bt); gl.bufferData(gl.ARRAY_BUFFER, m.tr, gl.DYNAMIC_DRAW); this.nt = m.tr.length / 6;
  this.ver = w.ver;
};
Renderer.prototype.resize = function () {
  var c = this.cv, dpr = Math.min(G.devicePixelRatio || 1, 1.75), w = Math.max(1, Math.round(c.clientWidth * dpr)), h = Math.max(1, Math.round(c.clientHeight * dpr));
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
};
Renderer.prototype.draw = function (cam, extra) {
  var gl = this.gl, L = this.loc; this.resize();
  gl.viewport(0, 0, this.cv.width, this.cv.height);
  var sky = this.dark ? [0.17, 0.23, 0.40] : [0.62, 0.82, 0.96];
  gl.clearColor(sky[0], sky[1], sky[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW);
  var mvp = cam.mvp(this.cv.width / this.cv.height);
  gl.useProgram(this.p); gl.uniformMatrix4fv(L.m, false, mvp); gl.uniform3fv(L.eye, cam.eye()); gl.uniform3fv(L.fog, sky); gl.uniform1f(L.lit, this.dark ? 0.82 : 1.0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniform1i(L.tx, 0);
  function bind(buf) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(L.p); gl.vertexAttribPointer(L.p, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(L.uv); gl.vertexAttribPointer(L.uv, 2, gl.FLOAT, false, 24, 12); gl.enableVertexAttribArray(L.s); gl.vertexAttribPointer(L.s, 1, gl.FLOAT, false, 24, 20); }
  gl.uniform1f(L.am, 1); gl.disable(gl.BLEND); gl.depthMask(true);
  if (this.no) { bind(this.bo); gl.drawArrays(gl.TRIANGLES, 0, this.no); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.disable(gl.CULL_FACE); gl.depthMask(false);
  bind(this.bs); gl.drawArrays(gl.TRIANGLES, 0, this.ns);
  if (this.nt) { bind(this.bt); gl.drawArrays(gl.TRIANGLES, 0, this.nt); }
  gl.depthMask(true);
  gl.disableVertexAttribArray(L.uv); gl.disableVertexAttribArray(L.s);
  /* outlines */
  if (extra && extra.length) {
    gl.useProgram(this.lp); gl.uniformMatrix4fv(L.lm, false, mvp);
    var self = this;
    extra.forEach(function (ln) {
      gl.bindBuffer(gl.ARRAY_BUFFER, self.bl); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ln.v), gl.STREAM_DRAW);
      gl.enableVertexAttribArray(L.lpp); gl.vertexAttribPointer(L.lpp, 3, gl.FLOAT, false, 12, 0);
      gl.uniform4fv(L.lc, ln.c); if (ln.top) gl.disable(gl.DEPTH_TEST); else gl.enable(gl.DEPTH_TEST);
      gl.drawArrays(gl.LINES, 0, ln.v.length / 3);
    });
    gl.enable(gl.DEPTH_TEST);
  }
  gl.disable(gl.BLEND);
};
function boxLines(x, y, z, e) {
  e = e || 0.02; var a = [x - e, y - e, z - e], b = [x + 1 + e, y + 1 + e, z + 1 + e], v = [];
  var P = function (i) { return [(i & 1) ? b[0] : a[0], (i & 2) ? b[1] : a[1], (i & 4) ? b[2] : a[2]]; };
  [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(function (p) { v.push.apply(v, P(p[0])); v.push.apply(v, P(p[1])); });
  return v;
}
function rectLines(x0, z0, w, d, y) { var v = [], x1 = x0 + w, z1 = z0 + d; y += 0.04; v.push(x0, y, z0, x1, y, z0, x1, y, z0, x1, y, z1, x1, y, z1, x0, y, z1, x0, y, z1, x0, y, z0); return v; }

/* ---------- camera ---------- */
function Camera() { this.t = [W / 2, GROUND + 1, D / 2]; this.yaw = 0.7; this.pitch = 0.78; this.dist = 26; this.fov = 0.9; this.fp = false; this.p = [W / 2, GROUND + 1, D / 2]; this.look = 0; }
var EYE = 1.6;
/* first person: p = feet, yaw turns, look = up/down angle; t is kept one step ahead of the eye so ray() and lookAt still work */
Camera.prototype.fpAim = function () { var c = Math.cos(this.look); this.t = [this.p[0] - Math.sin(this.yaw) * c, this.p[1] + EYE + Math.sin(this.look), this.p[2] - Math.cos(this.yaw) * c]; };
Camera.prototype.eye = function () { if (this.fp) return [this.p[0], this.p[1] + EYE, this.p[2]]; var c = Math.cos(this.pitch); return [this.t[0] + this.dist * c * Math.sin(this.yaw), this.t[1] + this.dist * Math.sin(this.pitch), this.t[2] + this.dist * c * Math.cos(this.yaw)]; };
Camera.prototype.mvp = function (asp) { this.asp = asp; if (this.fp) this.fpAim(); return mul(persp(this.fp ? 1.15 : this.fov, asp, this.fp ? 0.08 : 0.3, 400), lookAt(this.eye(), this.t, [0, 1, 0])); };
Camera.prototype.clamp = function () {
  if (this.fp) { this.look = Math.max(-1.5, Math.min(1.5, this.look)); this.fpAim(); return; }
  this.pitch = Math.max(0.18, Math.min(1.45, this.pitch)); this.dist = Math.max(7, Math.min(60, this.dist));
  this.t[0] = Math.max(0, Math.min(W, this.t[0])); this.t[2] = Math.max(0, Math.min(D, this.t[2])); this.t[1] = Math.max(1, Math.min(H, this.t[1]));
};
Camera.prototype.pan = function (dx, dz) { var s = Math.sin(this.yaw), c = Math.cos(this.yaw); this.t[0] += dx * c + dz * s; this.t[2] += -dx * s + dz * c; this.clamp(); };
/* ray through canvas point (0..1, 0..1) */
Camera.prototype.ray = function (fx, fy) {
  if (this.fp) this.fpAim();
  var e = this.eye(), f = norm(sub(this.t, e)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), th = Math.tan((this.fp ? 1.15 : this.fov) / 2), nx = fx * 2 - 1, ny = 1 - fy * 2;
  var d = norm([f[0] + r[0] * nx * th * this.asp + u[0] * ny * th, f[1] + r[1] * nx * th * this.asp + u[1] * ny * th, f[2] + r[2] * nx * th * this.asp + u[2] * ny * th]);
  return { o: e, d: d };
};
/* first block hit along a ray: {x,y,z, px,py,pz (cell before it), id} */
function pick(w, o, d) {
  var x = Math.floor(o[0]), y = Math.floor(o[1]), z = Math.floor(o[2]);
  var sx = d[0] > 0 ? 1 : -1, sy = d[1] > 0 ? 1 : -1, sz = d[2] > 0 ? 1 : -1;
  var tdx = Math.abs(1 / d[0]), tdy = Math.abs(1 / d[1]), tdz = Math.abs(1 / d[2]);
  var tx = (d[0] > 0 ? x + 1 - o[0] : o[0] - x) * tdx, ty = (d[1] > 0 ? y + 1 - o[1] : o[1] - y) * tdy, tz = (d[2] > 0 ? z + 1 - o[2] : o[2] - z) * tdz;
  var px = x, py = y, pz = z, t = 0;
  for (var k = 0; k < 400 && t < 160; k++) {
    var id = w.get(x, y, z);
    if (id && !BT[id].sea && !BT[id].gas && w.inb(x, y, z)) return { x: x, y: y, z: z, px: px, py: py, pz: pz, id: id };
    px = x; py = y; pz = z;
    if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; } else if (ty < tz) { y += sy; t = ty; ty += tdy; } else { z += sz; t = tz; tz += tdz; }
    if (y < -1 && sy < 0) break;
  }
  return null;
}

/* ---------- class challenge builds: a 10 x 10 x 10 space packed into a short text ---------- */
var CZ = [13, 13, 10, 10], CH = 10, B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function cellCode(id) { var b = BT[id]; if (!b || !id) return 0; if (b.kind === 'rec') return CI.RID[b.rid].i + 1; if (id === 25) return 60; if (id === 26) return 61; if (id === 27) return 62; return 0; }
function codeCell(c) { if (!c) return 0; if (c === 60) return 25; if (c === 61) return 26; if (c === 62) return 27; return c - 1 < CI.R.length ? REC0 + c - 1 : 0; }
function encodeBuild(w) {
  var raw = '', n = 0;
  for (var y = GROUND + 1; y <= GROUND + CH; y++) for (var z = CZ[1]; z < CZ[1] + CZ[3]; z++) for (var x = CZ[0]; x < CZ[0] + CZ[2]; x++) { var c = cellCode(w.get(x, y, z)); if (c) n++; raw += B64[c]; }
  var out = '', i = 0;
  while (i < raw.length) { var ch = raw[i], k = 1; while (i + k < raw.length && raw[i + k] === ch && k < 1295) k++; if (k >= 4) { out += '!' + ch + ('0' + k.toString(36)).slice(-2); } else out += raw.substr(i, k); i += k; }
  return { d: 'CIB1:' + out, n: n };
}
function decodeBuild(d, w) {
  if (!d || d.indexOf('CIB1:') !== 0) return 0;
  var s = d.slice(5), raw = '', i = 0, n = 0;
  while (i < s.length) { if (s[i] === '!') { raw += new Array(parseInt(s.substr(i + 2, 2), 36) + 1).join(s[i + 1]); i += 4; } else raw += s[i++]; }
  var k = 0;
  for (var y = GROUND + 1; y <= GROUND + CH; y++) for (var z = CZ[1]; z < CZ[1] + CZ[3]; z++) for (var x = CZ[0]; x < CZ[0] + CZ[2]; x++) {
    var c = B64.indexOf(raw[k++] || 'A'), id = codeCell(c < 0 ? 0 : c); if (id) { w.set(x, y, z, id); n++; }
  }
  return n;
}
function challengeWorld() {
  var w = makeIsland({ zone: CZ, feature: 'flat', dep: [] }, 5);
  for (var x = CZ[0] - 1; x <= CZ[0] + CZ[2]; x++) for (var z = CZ[1] - 1; z <= CZ[1] + CZ[3]; z++) for (var y = GROUND + 1; y < H; y++) w.set(x, y, z, 0);
  w.dep = {}; return w;
}

/* first-person body: 0.6 wide, 1.8 tall. Water, steam and air are not solid. */
function solid(w, x, y, z) { var id = w.get(x, y, z); if (!id) return y < 0; var b = BT[id]; return !(b.sea || b.gas || b.grp === 'w'); }
function boxHits(w, x, y, z) {
  var r = 0.3, x0 = Math.floor(x - r), x1 = Math.floor(x + r), y0 = Math.floor(y), y1 = Math.floor(y + 1.79), z0 = Math.floor(z - r), z1 = Math.floor(z + r);
  for (var a = x0; a <= x1; a++) for (var b = y0; b <= y1; b++) for (var c = z0; c <= z1; c++) if (solid(w, a, b, c)) return true;
  return false;
}
function inWater(w, x, y, z) { var id = w.get(Math.floor(x), Math.floor(y + 0.4), Math.floor(z)); return !!id && (BT[id].sea || BT[id].grp === 'w'); }
function cellInBody(p, x, y, z) { return x + 1 > p[0] - 0.3 && x < p[0] + 0.3 && z + 1 > p[2] - 0.3 && z < p[2] + 0.3 && y + 1 > p[1] && y < p[1] + 1.8; }

G.CIV = { solid: solid, boxHits: boxHits, inWater: inWater, cellInBody: cellInBody, EYE: EYE, CZ: CZ, CH: CH, encodeBuild: encodeBuild, decodeBuild: decodeBuild, challengeWorld: challengeWorld, W: W, H: H, D: D, SEA: SEA, GROUND: GROUND, BT: BT, DEP0: DEP0, REC0: REC0, depId: depId, recId: recId, World: World, makeIsland: makeIsland,
  Renderer: Renderer, Camera: Camera, pick: pick, boxLines: boxLines, rectLines: rectLines, blockIcon: blockIcon, buildMesh: buildMesh };
if (typeof module !== 'undefined') module.exports = G.CIV;
})();

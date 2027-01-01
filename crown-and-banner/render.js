/* Crown & Banner: map drawing (canvas), camera, picking, Fancy and Simple graphics. */
(function () {
'use strict';
var CB = window.CB, M = window.CB_MAP;
var R = CB.R = {};
var W = M.W, H = M.H;
var cv, g, dpr = 1;
var cam = R.cam = { x: W * 0.52, y: H * 0.33, z: 1 };
R.hq = true; R.mode = 'pol'; R.sel = -1; R.selArmy = null; R.hover = -1; R.dirty = true; R.pathPreview = null;
var paths = [], bbox = [], borders = [], coastPath = null, coastParts = [];
var polyCache = null, polyCacheKey = '', cacheScale = 0.5, cacheDirty = true, lastCache = 0;
var nationLabels = [], labelsDirty = true;
var paper = null, seaPat = null, terPats = {}, stripePats = {};
var COLOR = {};

var tintF = [], tintBase = [], tintVal = [];
function mixHex(a, b, f) { var n = parseInt(a.slice(1), 16), m = parseInt(b.slice(1), 16); function c(sh) { var u = (n >> sh) & 255, v = (m >> sh) & 255; return Math.round(u + (v - u) * f); } return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1); }
function tinted(i, c) { if (!R.hq || c.charCodeAt(0) !== 35) return c; if (tintBase[i] === c) return tintVal[i]; tintBase[i] = c; return (tintVal[i] = shade(c, tintF[i])); }
function wrapDx(dx) { return ((dx % W) + W * 1.5) % W - W / 2; }
var vox = 0, voy = 0;
function dec(a, out) { var x = 0, y = 0; for (var i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; out.push(x / 4, y / 4); } return out; }

R.init = function (canvas) {
  cv = canvas; g = cv.getContext('2d');
  CB.NIDS.forEach(function (id) { COLOR[id] = mixHex(CB.NS[id].c, '#e6d6b0', 0.13); });
  COLOR.REB = '#3a3a3a';
  M.p.forEach(function (p, i) {
    var path = new Path2D(); var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    p.g.forEach(function (poly) { poly.forEach(function (ring) { var r = dec(ring, []); path.moveTo(r[0], r[1]); for (var k = 2; k < r.length; k += 2) { path.lineTo(r[k], r[k + 1]); if (r[k] < x0) x0 = r[k]; if (r[k] > x1) x1 = r[k]; if (r[k + 1] < y0) y0 = r[k + 1]; if (r[k + 1] > y1) y1 = r[k + 1]; } path.closePath(); }); });
    paths.push(path); bbox.push([x0, y0, x1, y1]);
    var hh = Math.imul(i + 7, 2654435761) >>> 0; tintF.push(((hh % 9) - 4) * 0.016);
  });
  M.border.forEach(function (b) { var r = dec(b[2], []); var path = new Path2D(); path.moveTo(r[0], r[1]); var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (var k = 0; k < r.length; k += 2) { path.lineTo(r[k], r[k + 1]); x0 = Math.min(x0, r[k]); x1 = Math.max(x1, r[k]); y0 = Math.min(y0, r[k + 1]); y1 = Math.max(y1, r[k + 1]); } borders.push({ a: b[0], b: b[1], p: path, bb: [x0, y0, x1, y1] }); });
  coastPath = new Path2D();
  M.coast.forEach(function (l) { var r = dec(l, []); var cp = new Path2D(); var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; coastPath.moveTo(r[0], r[1]); cp.moveTo(r[0], r[1]); for (var k = 0; k < r.length; k += 2) { if (k) { coastPath.lineTo(r[k], r[k + 1]); cp.lineTo(r[k], r[k + 1]); } x0 = Math.min(x0, r[k]); x1 = Math.max(x1, r[k]); y0 = Math.min(y0, r[k + 1]); y1 = Math.max(y1, r[k + 1]); } coastParts.push({ p: cp, bb: [x0 - 8, y0 - 8, x1 + 8, y1 + 8] }); });
  makePatterns();
  R.resize();
};
R.resize = function () {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!R.hq) dpr = Math.min(dpr, 1);
  cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
  cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  var minZ = innerHeight / (H * 1.02); if (cam.z < minZ) cam.z = minZ;
  R.dirty = true;
};
R.setHq = function (on) { R.hq = on; R.resize(); cacheDirty = true; R.dirty = true; mapVer++; };
R.minZ = function () { return Math.max(innerHeight / (H * 1.02), innerWidth / (W * 1.6)); };
function makePatterns() {
  // paper grain: light and dark specks with low alpha, laid over the land
  var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d');
  var img = x.createImageData(256, 256); for (var i = 0; i < img.data.length; i += 4) { var v = Math.random(); var dark = v < 0.5; img.data[i] = dark ? 70 : 255; img.data[i + 1] = dark ? 50 : 248; img.data[i + 2] = dark ? 25 : 225; img.data[i + 3] = Math.round(Math.abs(v - 0.5) * 2 * 22); } x.putImageData(img, 0, 0);
  x.globalAlpha = 0.07; for (i = 0; i < 40; i++) { x.strokeStyle = Math.random() < 0.5 ? '#3a2810' : '#fff6e0'; x.lineWidth = 0.6 + Math.random() * 1.2; x.beginPath(); var sx = Math.random() * 256, sy = Math.random() * 256; x.moveTo(sx, sy); x.bezierCurveTo(sx + 30, sy + 10, sx + 40, sy - 20, sx + 80, sy + 5); x.stroke(); }
  paper = c;
  // sea waves
  var s = document.createElement('canvas'); s.width = s.height = 128; var y = s.getContext('2d');
  y.strokeStyle = 'rgba(255,255,255,0.07)'; y.lineWidth = 1.2;
  for (i = 0; i < 6; i++) { var yy = 10 + i * 21, xx = (i * 37) % 128; y.beginPath(); y.moveTo(xx, yy); y.quadraticCurveTo(xx + 8, yy - 5, xx + 16, yy); y.quadraticCurveTo(xx + 24, yy + 5, xx + 32, yy); y.stroke(); }
  seaPat = s;
  // terrain hints: little shaded drawings, laid lightly over the country colors when zoomed in
  function tp(n, draw) { var t = document.createElement('canvas'); t.width = t.height = n * 2; var q = t.getContext('2d'); q.scale(2, 2); q.lineJoin = 'round'; q.lineCap = 'round'; draw(q); return t; }
  function peak(q, x, y, w, h) { q.beginPath(); q.moveTo(x - w, y); q.lineTo(x, y - h); q.lineTo(x + w, y); q.closePath(); q.fillStyle = 'rgba(70,52,36,0.42)'; q.fill(); q.beginPath(); q.moveTo(x - w, y); q.lineTo(x, y - h); q.lineTo(x - w * 0.15, y); q.closePath(); q.fillStyle = 'rgba(255,250,235,0.42)'; q.fill(); q.beginPath(); q.moveTo(x - w * 0.32, y - h * 0.68); q.lineTo(x, y - h); q.lineTo(x + w * 0.32, y - h * 0.68); q.fillStyle = 'rgba(255,255,255,0.55)'; q.fill(); q.beginPath(); q.moveTo(x - w, y); q.lineTo(x, y - h); q.lineTo(x + w, y); q.strokeStyle = 'rgba(40,28,18,0.55)'; q.lineWidth = 0.9; q.stroke(); }
  terPats.m = tp(40, function (q) { peak(q, 12, 18, 8, 12); peak(q, 22, 20, 6, 9); peak(q, 31, 38, 8, 12); peak(q, 4, 37, 5, 8); });
  terPats.h = tp(36, function (q) { [[9, 14], [26, 31]].forEach(function (p) { q.beginPath(); q.arc(p[0], p[1], 7, Math.PI, 0); q.fillStyle = 'rgba(80,60,30,0.16)'; q.fill(); q.beginPath(); q.arc(p[0], p[1], 7, Math.PI * 1.05, Math.PI * 1.95); q.strokeStyle = 'rgba(60,42,22,0.45)'; q.lineWidth = 1.1; q.stroke(); }); });
  terPats.f = tp(30, function (q) { [[7, 10], [21, 8], [14, 24], [27, 25]].forEach(function (p) { q.fillStyle = 'rgba(60,40,20,0.45)'; q.fillRect(p[0] - 0.6, p[1] + 2, 1.2, 2.5); q.beginPath(); q.moveTo(p[0], p[1] - 6); q.lineTo(p[0] - 3.6, p[1] + 2.5); q.lineTo(p[0] + 3.6, p[1] + 2.5); q.closePath(); q.fillStyle = 'rgba(22,58,26,0.5)'; q.fill(); q.beginPath(); q.moveTo(p[0], p[1] - 6); q.lineTo(p[0] - 3.6, p[1] + 2.5); q.lineTo(p[0] - 0.5, p[1] + 2.5); q.closePath(); q.fillStyle = 'rgba(160,220,140,0.22)'; q.fill(); }); });
  terPats.j = tp(34, function (q) { [[7, 9], [24, 26]].forEach(function (p) { q.fillStyle = 'rgba(60,40,20,0.35)'; q.fillRect(p[0] - 0.6, p[1], 1.2, 4); [[-3, 0], [3, 0], [0, -3]].forEach(function (o) { q.beginPath(); q.arc(p[0] + o[0], p[1] + o[1], 3, 0, 7); q.fillStyle = 'rgba(14,62,26,0.34)'; q.fill(); }); q.beginPath(); q.arc(p[0] - 1.5, p[1] - 3.5, 1.4, 0, 7); q.fillStyle = 'rgba(170,230,150,0.22)'; q.fill(); }); });
  terPats.d = tp(40, function (q) { q.strokeStyle = 'rgba(120,80,30,0.35)'; q.lineWidth = 1; [[4, 12], [20, 30], [24, 8]].forEach(function (p) { q.beginPath(); q.moveTo(p[0], p[1]); q.quadraticCurveTo(p[0] + 6, p[1] - 5, p[0] + 13, p[1]); q.stroke(); }); q.fillStyle = 'rgba(120,80,30,0.25)'; for (var k = 0; k < 7; k++) q.fillRect((k * 13 + 3) % 40, (k * 17 + 5) % 40, 1.3, 1.3); });
  terPats.s = tp(30, function (q) { q.strokeStyle = 'rgba(30,70,70,0.45)'; q.lineWidth = 1; [[5, 10], [18, 23]].forEach(function (p) { q.beginPath(); q.moveTo(p[0], p[1]); q.lineTo(p[0] + 9, p[1]); q.moveTo(p[0] + 2, p[1]); q.lineTo(p[0] + 1, p[1] - 4); q.moveTo(p[0] + 4.5, p[1]); q.lineTo(p[0] + 4.5, p[1] - 5); q.moveTo(p[0] + 7, p[1]); q.lineTo(p[0] + 8, p[1] - 4); q.stroke(); }); });
  terPats.g = tp(30, function (q) { q.strokeStyle = 'rgba(90,80,25,0.35)'; q.lineWidth = 1; [[5, 10], [19, 24], [22, 7]].forEach(function (p) { q.beginPath(); q.moveTo(p[0], p[1]); q.lineTo(p[0] + 1, p[1] - 4); q.moveTo(p[0] + 2.5, p[1]); q.lineTo(p[0] + 4, p[1] - 3.5); q.stroke(); }); });
}
function stripe(color) {
  if (stripePats[color]) return stripePats[color];
  var c = document.createElement('canvas'); c.width = c.height = 12; var x = c.getContext('2d');
  x.strokeStyle = color; x.lineWidth = 3.2; x.beginPath(); x.moveTo(-2, 14); x.lineTo(14, -2); x.moveTo(-2, 26); x.lineTo(26, -2); x.moveTo(-14, 14); x.lineTo(14, -14); x.stroke();
  var pat = g.createPattern(c, 'repeat'); stripePats[color] = pat; return pat;
}
R.color = function (id) { return COLOR[id] || '#888'; };
function shade(hex, f) { var n = parseInt(hex.slice(1), 16); var r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255; if (f < 0) { r *= 1 + f; gg *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; gg += (255 - gg) * f; b += (255 - b) * f; } return 'rgb(' + (r | 0) + ',' + (gg | 0) + ',' + (b | 0) + ')'; }
R.shade = shade;
var TERC = { p: '#b9c47c', g: '#d6cb8c', f: '#6f9658', h: '#ad9a6e', m: '#8f8173', d: '#e2cf98', j: '#4f8a4a', s: '#7fa08a' };
var RELC = { cat: '#e8d46a', prot: '#4f7fd0', orth: '#b55ad0', sun: '#3fa05a', shia: '#2f7f6a', cop: '#c98ad0', hin: '#f07a3a', bud: '#e8a85a', conf: '#c8483a', shin: '#e06a8a', trad: '#9a7a5a' };
R.RELC = RELC; R.TERC = TERC;
function provFill(i) {
  var S = CB.S, pv = S.pv[i], P = CB.P[i];
  if (P.x) return R.hq ? '#a39985' : '#9d9483';
  var m = R.mode, vw = R.viewer();
  if (vw && S.fog && !CB.known(vw, i)) return R.hq ? '#5a4d3c' : '#5d5246';
  if (m === 'ter') return TERC[P.t];
  if (m === 'trade') { if (!pv.o) return '#d8cfb4'; var mk = CB.isMarket(i), tv = Math.min(1, pv.d / 18); if (mk) return '#f2c14a'; var tr = R.tradeEnds(); if (tr[i]) return tr[i] === 2 ? '#e9a63a' : '#d9b36a'; return 'hsl(40,' + Math.round(12 + tv * 30) + '%,' + Math.round(72 - tv * 18) + '%)'; }
  if (m === 'ally') { if (!pv.o) return '#d8cfb4'; var bl = R.blocs(), lead = R.blocLead()[bl[pv.o]]; if (!lead || R.blocSize()[bl[pv.o]] < 2) return shade(COLOR[pv.o], 0.62); return shade(COLOR[lead], 0.05); }
  if (m === 'rel') return pv.o ? RELC[pv.r] || '#888' : '#d8cfb4';
  if (m === 'dev') { if (!pv.o) return '#d8cfb4'; var t = Math.min(1, pv.d / 16); return 'hsl(' + Math.round(10 + t * 110) + ',' + 60 + '%,' + Math.round(70 - t * 30) + '%)'; }
  if (!pv.o) return pv.colBy ? shade(COLOR[pv.colBy], 0.55) : (R.hq ? '#d9cfb3' : '#d6cdb2');
  if (m === 'dip') {
    var me = S.player; if (!me) return COLOR[pv.o];
    if (pv.o === me) return '#3f8f4a';
    if (CB.overlordOf(pv.o) === me) return '#7fc07a';
    if (CB.atWar(me, pv.o)) return '#c8443c';
    if (CB.allied(me, pv.o)) return '#4f86e8';
    if (CB.overlordOf(me) === pv.o) return '#8fa8e0';
    if (S.N[me].truce[pv.o] > S.day) return '#e0b050';
    var o = CB.opinion(pv.o, me); return o > 50 ? '#b8cfc0' : o < -50 ? '#d8a8a0' : '#cfc8b8';
  }
  return COLOR[pv.o];
}
R.provFill = provFill;
// whose eyes the map is drawn through (the local player)
R.viewer = function () { return CB.S && (CB.localId ? CB.localId() : CB.S.player); };
var blocV = -1, blocM = null, blocL = null, blocN = null;
function blocCalc() { if (blocV === mapVer && blocM) return; blocV = mapVer; blocM = {}; blocL = {}; blocN = {}; var S = CB.S; CB.NIDS.forEach(function (id) { if (!S.N[id].alive) return; var lord = CB.topLord(id), grp = [lord].concat(S.N[lord].allies), best = lord; grp.forEach(function (x) { if (S.N[x] && S.N[x].alive && CB.devOf(x) > CB.devOf(best)) best = x; }); blocM[id] = best; blocL[best] = best; blocN[best] = (blocN[best] || 0) + 1; }); Object.keys(blocN).forEach(function (b) { blocN[b] = Math.max(blocN[b], S.N[b].allies.length + 1); }); }
R.blocs = function () { blocCalc(); return blocM; }; R.blocLead = function () { blocCalc(); return blocL; }; R.blocSize = function () { blocCalc(); return blocN; };
var trV = -1, trE = null;
R.tradeEnds = function () { if (trV === mapVer && trE) return trE; trV = mapVer; trE = {}; var vw = R.viewer(); (CB.S.TR || []).forEach(function (r) { if (vw && r.o !== vw) return; trE[r.a] = 2; if (!trE[r.b]) trE[r.b] = 1; }); return trE; };

// ---------- camera ----------
R.clampCam = function () {
  cam.z = Math.max(R.minZ(), Math.min(9, cam.z));
  var hh = innerHeight / 2 / cam.z;
  if (H < innerHeight / cam.z) cam.y = H / 2; else cam.y = Math.max(hh, Math.min(H - hh, cam.y));
  cam.x = ((cam.x % W) + W) % W;
};
R.screenToWorld = function (sx, sy) { return [cam.x + (sx - innerWidth / 2) / cam.z, cam.y + (sy - innerHeight / 2) / cam.z]; };
R.worldToScreen = function (wx, wy) {
  var dx = wx - cam.x; dx = ((dx % W) + W * 1.5) % W - W / 2;
  return [innerWidth / 2 + vox + dx * cam.z, innerHeight / 2 + voy + (wy - cam.y) * cam.z];
};
R.zoomAt = function (sx, sy, f) {
  var w0 = R.screenToWorld(sx, sy);
  cam.z *= f; R.clampCam();
  var w1 = R.screenToWorld(sx, sy);
  cam.x += w0[0] - w1[0]; cam.y += w0[1] - w1[1]; R.clampCam(); R.dirty = true;
};
R.centerOn = function (i, z) { cam.x = CB.P[i].lx; cam.y = CB.P[i].ly; if (z) cam.z = Math.max(cam.z, z); R.clampCam(); R.dirty = true; };
var pickCtx = null;
R.pick = function (sx, sy) {
  var w = R.screenToWorld(sx, sy); var x = ((w[0] % W) + W) % W, y = w[1];
  if (!pickCtx) pickCtx = document.createElement('canvas').getContext('2d');
  for (var i = 0; i < paths.length; i++) { var b = bbox[i]; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue; if (pickCtx.isPointInPath(paths[i], x, y, 'evenodd')) return i; }
  return -1;
};
R.armyScreenPos = function (a) {
  var P = CB.P; var x = P[a.p].lx, y = P[a.p].ly;
  if (a.path.length && a.ed) { var t = Math.min(1, a.prog / a.ed); var q = P[a.path[0]]; var dx = q.lx - x; dx = ((dx % W) + W * 1.5) % W - W / 2; x += dx * t; y += (q.ly - y) * t; }
  return R.worldToScreen(x, y);
};

// ---------- cache of the whole map at low zoom ----------
R.recolorAll = function () { CB.NIDS.forEach(function (id) { COLOR[id] = mixHex(CB.NS[id].c, '#e6d6b0', 0.13); }); sprites = {}; spriteN = 0; stripePats = {}; };
var colKey = '';
R.mapChanged = function () {
  var S = CB.S, k = S ? JSON.stringify(S.ren || {}) + JSON.stringify(S.cus || {}) : ''; if (k !== colKey) { colKey = k; R.recolorAll(); }
  cacheDirty = true; labelsDirty = true; R.dirty = true; mapVer++;
};
CB.onRecolor = function () { colKey = ''; };
var coastGlow = null;
function getCoastGlow() {
  if (coastGlow) return coastGlow;
  var s = 0.5, c = document.createElement('canvas'); c.width = Math.round(W * s); c.height = Math.round(H * s);
  var x = c.getContext('2d'); x.scale(s, s); x.lineJoin = 'round'; x.lineCap = 'round';
  x.strokeStyle = 'rgba(160,210,232,0.13)'; x.lineWidth = 26; x.stroke(coastPath);
  x.strokeStyle = 'rgba(180,222,240,0.22)'; x.lineWidth = 12; x.stroke(coastPath);
  x.strokeStyle = 'rgba(205,232,245,0.28)'; x.lineWidth = 5; x.stroke(coastPath);
  coastGlow = c; return c;
}
function buildCache() {
  var s = cacheScale; var cw = Math.round(W * s), ch = Math.round(H * s);
  if (!polyCache) { polyCache = document.createElement('canvas'); }
  if (polyCache.width !== cw) { polyCache.width = cw; polyCache.height = ch; }
  var x = polyCache.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cw, ch);
  x.setTransform(s, 0, 0, s, 0, 0);
  if (R.hq) x.drawImage(getCoastGlow(), 0, 0, W, H);
  drawProvinces(x, null, s);
  drawBorders(x, null, s, true);
  if (R.hq && R.mode !== 'ter') { if (!paper.patC) paper.patC = x.createPattern(paper, 'repeat'); x.save(); x.fillStyle = paper.patC; x.fillRect(0, 0, W, H); x.restore(); }
  x.strokeStyle = R.hq ? 'rgba(20,35,50,0.75)' : 'rgba(20,35,50,0.6)'; x.lineWidth = 1.4; x.stroke(coastPath);
  cacheDirty = false; lastCache = performance.now();
}
function visible(b, view) { return !view || !(b[2] < view[0] || b[0] > view[2] || b[3] < view[1] || b[1] > view[3]); }
function drawProvinces(x, view, z) {
  var S = CB.S;
  for (var i = 0; i < paths.length; i++) {
    if (!visible(bbox[i], view)) continue;
    x.fillStyle = tinted(i, provFill(i)); x.fill(paths[i], 'evenodd');
  }
  // occupation stripes and colonies in progress
  if (R.mode === 'pol' || R.mode === 'dip') {
    for (i = 0; i < paths.length; i++) {
      var pv = S.pv[i]; if (!pv.o || pv.c === pv.o || !visible(bbox[i], view)) continue;
      var sp = stripe(pv.c === 'REB' ? '#2a2a2a' : (R.mode === 'dip' ? '#7a1f1a' : COLOR[pv.c])); if (sp.setTransform) sp.setTransform(new DOMMatrix().scale(Math.pow(Math.max(z, 0.5), -0.5))); x.fillStyle = sp; x.fill(paths[i], 'evenodd');
    }
  }
  if (R.hq && (R.mode === 'pol' || R.mode === 'dip' || R.mode === 'ter')) {
    // terrain hints under the colors, very light
    if (z > (R.mode === 'ter' ? 0.75 : 1.2)) {
      x.save(); x.globalAlpha = 0.8;
      var fvw = S.fog && R.viewer();
      for (i = 0; i < paths.length; i++) { if (!visible(bbox[i], view)) continue; if (fvw && !CB.known(fvw, i)) continue; var t = CB.P[i].t; if (!terPats[t] || t === 'p') continue; x.globalAlpha = S.pv[i].o ? 0.8 : 0.45; if (!terPats[t].pat) terPats[t].pat = x.createPattern(terPats[t], 'repeat'); if (terPats[t].pz !== z) { terPats[t].pat.setTransform(new DOMMatrix().scale(0.5 / z * Math.pow(z, 0.6))); terPats[t].pz = z; } x.fillStyle = terPats[t].pat; x.fill(paths[i], 'evenodd'); }
      x.restore();
    }
  }
}
var bPaths = null, bVer = -1;
function borderPaths() {
  if (bPaths && bVer === mapVer) return bPaths;
  var S = CB.S, same = new Path2D(), nat = new Path2D(), col = new Path2D();
  var fvw = S.fog && R.viewer();
  for (var k = 0; k < borders.length; k++) { var b = borders[k], o1 = S.pv[b.a].o, o2 = S.pv[b.b].o; if (fvw) { var ka = CB.known(fvw, b.a), kb = CB.known(fvw, b.b); if (!ka && !kb) continue; if (ka !== kb) { col.addPath(b.p); continue; } } (o1 === o2 ? same : (!o1 || !o2) ? col : nat).addPath(b.p); }
  bPaths = { same: same, nat: nat, col: col }; bVer = mapVer; return bPaths;
}
function drawBorders(x, view, z, cache) {
  var bp = borderPaths();
  x.lineJoin = 'round'; x.lineCap = 'round';
  if (z > 0.55 || cache) { x.strokeStyle = R.hq ? 'rgba(40,30,20,0.24)' : 'rgba(0,0,0,0.25)'; x.lineWidth = Math.max(0.35 / z, 0.15); x.stroke(bp.same); }
  x.strokeStyle = 'rgba(30,20,10,0.42)'; x.lineWidth = Math.max(0.6 / z, 0.3); x.stroke(bp.col);
  if (R.hq) { x.strokeStyle = 'rgba(28,14,2,0.16)'; x.lineWidth = 5.5 / z; x.stroke(bp.nat); x.strokeStyle = 'rgba(255,246,220,0.10)'; x.lineWidth = 2.6 / z; x.stroke(bp.nat); }
  x.strokeStyle = R.hq ? 'rgba(25,16,8,0.82)' : 'rgba(0,0,0,0.8)'; x.lineWidth = Math.max(1.15 / z, 0.45); x.stroke(bp.nat);
}

// ---------- nation labels ----------
function buildLabels() {
  var S = CB.S, P = CB.P;
  nationLabels = [];
  var groups = {};
  S.pv.forEach(function (pv, i) { if (!pv.o) return; (groups[pv.o] = groups[pv.o] || []).push(i); });
  Object.keys(groups).forEach(function (id) {
    var ps = groups[id];
    // keep the biggest connected block
    var seen = {}, best = null, bestA = 0;
    ps.forEach(function (s) {
      if (seen[s]) return; var comp = [], st = [s]; seen[s] = 1;
      while (st.length) { var u = st.pop(); comp.push(u); P[u].nb.forEach(function (e) { if (e.k === 'l' && !seen[e.to] && S.pv[e.to].o === id) { seen[e.to] = 1; st.push(e.to); } }); }
      var a = comp.reduce(function (t, u) { return t + P[u].a; }, 0); if (a > bestA) { bestA = a; best = comp; }
    });
    if (!best || bestA < 80) return;
    // weighted center (careful with the wrap)
    var ref = P[best[0]].lx, sx = 0, sy = 0, sw = 0, pts = [];
    best.forEach(function (u) { var dx = P[u].lx - ref; dx = ((dx % W) + W * 1.5) % W - W / 2; var w = P[u].a; sx += (ref + dx) * w; sy += P[u].ly * w; sw += w; pts.push([ref + dx, P[u].ly, w]); });
    var cx = sx / sw, cy = sy / sw;
    var xx = 0, yy = 0, xy = 0; pts.forEach(function (p) { var dx = p[0] - cx, dy = p[1] - cy; xx += dx * dx * p[2]; yy += dy * dy * p[2]; xy += dx * dy * p[2]; });
    var ang = 0.5 * Math.atan2(2 * xy, xx - yy);
    if (ang > Math.PI / 2) ang -= Math.PI; if (ang < -Math.PI / 2) ang += Math.PI;
    ang = Math.max(-0.6, Math.min(0.6, ang));
    var spread = Math.sqrt(Math.max(xx, yy) / sw) * 2 + Math.sqrt(bestA) * 0.6;
    if (S.fog && R.viewer() && !best.some(function (u) { return CB.known(R.viewer(), u); })) return;
    var name = CB.NS[id].n.toUpperCase();
    var size = Math.max(5, Math.min(48, spread * 1.25 / Math.max(5, name.length) * 1.5, Math.sqrt(bestA) * 0.3));
    nationLabels.push({ id: id, x: cx, y: cy, a: ang, s: size, n: name });
  });
  labelsDirty = false;
}

// ---------- frame ----------
// The still map (sea, provinces, borders, names, capitals) is drawn into a layer a little bigger than the screen.
// Panning only slides that layer; zooming stretches it until the zoom settles; changes on the map are batched.
var tAnim = 0, drawN = 0;
var bg = null, bgKey = '', mapVer = 0, bgCam = null, bgFullAt = 0, bgVer = -1, lastZ = 0, zoomT = 0, bgCost = 20;
R.draw = function (now) {
  tAnim = now || 0; drawN++;
  var S = CB.S; if (!S) return;
  var tnow = performance.now();
  var vector0 = cam.z > cacheScale * 1.35;
  if (cacheDirty && (!polyCache || (!vector0 && tnow - lastCache > 700))) buildCache();
  if (labelsDirty) buildLabels();
  var sw = innerWidth, sh = innerHeight, z = cam.z;
  if (z !== lastZ) { lastZ = z; zoomT = tnow; }
  var M = Math.round(Math.min(200, Math.min(sw, sh) * 0.4));
  var key = [R.mode, R.hq, vector0 ? 0 : lastCache, cv.width, cv.height, M].join('|');
  var reuse = false, scaled = false, dxw = 0, dyw = 0;
  if (bg && bgKey === key && bgCam) {
    dxw = wrapDx(cam.x - bgCam.x); dyw = cam.y - bgCam.y;
    var verOk = bgVer === mapVer || tnow - bgFullAt < Math.max(450, bgCost * 8);
    if (bgCam.z === z) reuse = verOk && Math.abs(dxw * z) <= M && Math.abs(dyw * z) <= M;
    else scaled = tnow - zoomT < 150 && z / bgCam.z > 0.4 && z / bgCam.z < 2.5;
  }
  if (!reuse && !scaled) { var tb = performance.now(); renderBg(sw, sh, z, M, vector0); bgCost = bgCost * 0.6 + (performance.now() - tb) * 0.4; bgKey = key; bgCam = { x: cam.x, y: cam.y, z: z }; bgFullAt = performance.now(); bgVer = mapVer; dxw = dyw = 0; }
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (scaled) {
    g.fillStyle = R.hq ? '#22465f' : '#3b6688'; g.fillRect(0, 0, cv.width, cv.height);
    var f = z / bgCam.z, c = R.worldToScreen(bgCam.x, bgCam.y);
    g.imageSmoothingEnabled = true;
    g.drawImage(bg, (c[0] - (sw / 2 + M) * f) * dpr, (c[1] - (sh / 2 + M) * f) * dpr, bg.width * f, bg.height * f);
  } else g.drawImage(bg, Math.round((-M - dxw * z) * dpr), Math.round((-M - dyw * z) * dpr));
  var x0 = cam.x - sw / 2 / z, x1 = cam.x + sw / 2 / z, kmin = Math.floor(x0 / W), kmax = Math.floor(x1 / W), k, off;
  if (R.sel >= 0 || R.hover >= 0 || R.hiProvs) {
    for (k = kmin; k <= kmax; k++) {
      off = k * W;
      g.save();
      g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (sw / 2 - (cam.x - off) * z), dpr * (sh / 2 - cam.y * z));
      if (R.sel >= 0) {
        g.fillStyle = 'rgba(255,240,180,0.16)'; g.fill(paths[R.sel], 'evenodd');
        g.lineJoin = 'round';
        if (R.hq) { g.strokeStyle = 'rgba(255,225,120,0.35)'; g.lineWidth = 7 / z; g.stroke(paths[R.sel]); }
        g.strokeStyle = '#fff3c0'; g.lineWidth = 2.2 / z; g.stroke(paths[R.sel]);
      }
      if (R.hover >= 0 && R.hover !== R.sel) { g.fillStyle = 'rgba(255,255,255,0.13)'; g.fill(paths[R.hover], 'evenodd'); }
      if (R.hiProvs) { g.fillStyle = 'rgba(255,215,64,0.35)'; R.hiProvs.forEach(function (p) { g.fill(paths[p], 'evenodd'); }); }
      g.restore();
    }
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (R.mode === 'trade' || R.showRoutes) drawRoutes(sw, sh, z);
  drawFleets(sw, sh, z);
  drawArmies(sw, sh, z);
  drawIcons(sw, sh, z);
  R.dirty = (cacheDirty && !vector0) || scaled || bgVer !== mapVer;
};
function renderBg(sw, sh, z, M, vector) {
  var SW = sw + 2 * M, SH = sh + 2 * M;
  if (!bg) bg = document.createElement('canvas');
  var bw = Math.round(SW * dpr), bh = Math.round(SH * dpr);
  if (bg.width !== bw || bg.height !== bh) { bg.width = bw; bg.height = bh; }
  var real = g; g = bg.getContext('2d');
  vox = M; voy = M;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (R.hq) {
    var grd = g.createLinearGradient(0, 0, 0, SH); grd.addColorStop(0, '#2a5576'); grd.addColorStop(1, '#1f4562');
    g.fillStyle = grd; g.fillRect(0, 0, SW, SH);
    if (!seaPat.patB) seaPat.patB = g.createPattern(seaPat, 'repeat');
    g.save(); g.translate(-(cam.x * z) % 128, -(cam.y * z) % 128); g.fillStyle = seaPat.patB; g.fillRect(-128, -128, SW + 256, SH + 256); g.restore();
  } else { g.fillStyle = '#3b6688'; g.fillRect(0, 0, SW, SH); }
  var x0 = cam.x - SW / 2 / z, x1 = cam.x + SW / 2 / z, y0 = cam.y - SH / 2 / z, y1 = cam.y + SH / 2 / z;
  var kmin = Math.floor(x0 / W), kmax = Math.floor(x1 / W);
  for (var k = kmin; k <= kmax; k++) {
    var off = k * W, view = [x0 - off, y0, x1 - off, y1];
    g.save();
    g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (SW / 2 - (cam.x - off) * z), dpr * (SH / 2 - cam.y * z));
    if (vector) {
      var vis = coastParts.filter(function (c) { return visible(c.bb, view); });
      if (R.hq) { g.imageSmoothingEnabled = true; g.drawImage(getCoastGlow(), 0, 0, W, H); }
      drawProvinces(g, view, z); drawBorders(g, view, z, false);
      if (R.hq && R.mode !== 'ter') { if (!paper.patV) paper.patV = g.createPattern(paper, 'repeat'); g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.translate(-(cam.x * z) % 256, -(cam.y * z) % 256); g.fillStyle = paper.patV; g.fillRect(-256, -256, SW + 512, SH + 512); g.restore(); }
      g.strokeStyle = R.hq ? 'rgba(18,32,46,0.8)' : 'rgba(20,35,50,0.6)'; g.lineWidth = Math.max(0.8 / z, 0.35); vis.forEach(function (c) { g.stroke(c.p); });
    } else { g.imageSmoothingEnabled = true; g.drawImage(polyCache, 0, 0, W, H); }
    g.restore();
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawTexts(SW, SH, z);
  drawStaticIcons(SW, SH, z);
  vox = voy = 0; g = real;
}
var byLr = null;
function onScreen(p, sw, sh, m) { return p[0] > -m && p[0] < sw + m && p[1] > -m && p[1] < sh + m; }
function drawTexts(sw, sh, z) {
  var S = CB.S, P = CB.P;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  var serif = R.hq ? 'Cinzel, Georgia, "Times New Roman", serif' : 'sans-serif';
  // nation names: they fade out as province names fade in, so the two never pile up
  var na = Math.max(0, Math.min(0.8, (1.85 - z) / 0.5));
  if (na > 0.02 && R.mode !== 'ter') {
    var took = [];
    nationLabels.slice().sort(function (a, b) { return b.s - a.s; }).forEach(function (L) {
      var fs = L.s * z; if (fs < 9) return; if (fs > 44) fs = 44;
      var p = R.worldToScreen(L.x, L.y); if (!onScreen(p, sw, sh, 300)) return;
      // skip a name that would sit on top of a bigger one
      var hw = L.n.length * fs * 0.42, hh = fs * 0.7, ca = Math.abs(Math.cos(L.a)), sa = Math.abs(Math.sin(L.a)), bw = hw * ca + hh * sa, bh = hw * sa + hh * ca;
      if (took.some(function (o) { return Math.abs(o[0] - p[0]) < (o[2] + bw) * 0.8 && Math.abs(o[1] - p[1]) < (o[3] + bh) * 0.8; })) return;
      took.push([p[0], p[1], bw, bh]);
      g.save(); g.translate(p[0], p[1]); g.rotate(L.a);
      g.font = '700 ' + fs.toFixed(1) + 'px ' + serif;
      var sp = R.hq ? fs * 0.22 : 0, txt = L.n;
      if ('letterSpacing' in g) g.letterSpacing = sp.toFixed(1) + 'px'; else if (sp > 3) txt = L.n.split('').join('\u200A');
      g.globalAlpha = na;
      if (R.hq) { g.lineJoin = 'round'; g.lineWidth = Math.max(2, fs / 9); g.strokeStyle = 'rgba(250,240,215,0.45)'; g.strokeText(txt, sp / 2, 0); }
      g.fillStyle = 'rgba(32,22,10,0.82)'; g.fillText(txt, sp / 2, 0);
      if ('letterSpacing' in g) g.letterSpacing = '0px';
      g.restore();
    });
  }
  // province names
  if (z > 1.55) {
    g.globalAlpha = Math.min(1, (z - 1.55) / 0.5);
    g.lineJoin = 'round'; var placed = [];
    if (!byLr) byLr = P.map(function (_, i) { return i; }).sort(function (a, b) { return P[b].lr - P[a].lr; });
    for (var j = 0; j < byLr.length; j++) {
      var i = byLr[j], pp = P[i]; if (pp.lr * z < 10) continue;
      if ((pp.x || !S.pv[i].o) && z < 2.6) continue;
      if (S.fog && R.viewer() && !CB.known(R.viewer(), i)) continue;
      var fs = Math.min(14, Math.max(8, pp.lr * z * 0.42));
      var p = R.worldToScreen(pp.lx, pp.ly); if (!onScreen(p, sw, sh, 60)) continue;
      g.font = '600 ' + fs.toFixed(1) + 'px ' + (R.hq ? 'Lexend, system-ui, sans-serif' : 'sans-serif');
      var tw2 = pp.n.length * fs * 0.3 + 2, ty = p[1] + fs * 0.95, hit = false;
      for (var q = 0; q < placed.length; q++) { var o = placed[q]; if (Math.abs(o[0] - p[0]) < o[2] + tw2 && Math.abs(o[1] - ty) < fs * 0.9) { hit = true; break; } }
      if (hit) continue; placed.push([p[0], ty, tw2]);
      g.lineWidth = 2.4; g.strokeStyle = 'rgba(10,6,2,0.5)'; g.strokeText(pp.n, p[0], p[1] + fs * 0.95);
      g.fillStyle = '#fbf5e3'; g.fillText(pp.n, p[0], p[1] + fs * 0.95);
    }
    g.globalAlpha = 1;
  }
}
function drawStaticIcons(sw, sh, z) {
  var S = CB.S, P = CB.P;
  if (z > 0.9) {
    for (var i = 0; i < P.length; i++) {
      var pv = S.pv[i]; if (!pv.o) continue;
      if (S.fog && R.viewer() && !CB.known(R.viewer(), i)) continue;
      var big = pv.cap || (z > 2 && (pv.b & 4));
      if (!big) continue;
      var p = R.worldToScreen(P[i].lx, P[i].ly); if (!onScreen(p, sw, sh, 20)) continue;
      var r = Math.min(7, 2.5 + z * 1.1);
      if (pv.cap) star(p[0], p[1] - r * 0.6, r, '#ffe27a');
      else if (pv.b & 4) tower(p[0], p[1] - r * 0.6, r * 0.85);
    }
  }
}
function swords(r, col) {
  g.lineCap = 'round';
  for (var s = -1; s <= 1; s += 2) {
    g.save(); g.rotate(s * Math.PI / 4);
    g.strokeStyle = col; g.lineWidth = r * 0.17; g.beginPath(); g.moveTo(0, -r * 0.72); g.lineTo(0, r * 0.42); g.stroke();
    g.lineWidth = r * 0.15; g.beginPath(); g.moveTo(-r * 0.26, r * 0.28); g.lineTo(r * 0.26, r * 0.28); g.stroke();
    g.lineWidth = r * 0.19; g.beginPath(); g.moveTo(0, r * 0.42); g.lineTo(0, r * 0.62); g.stroke();
    g.restore();
  }
}
function drawIcons(sw, sh, z) {
  var S = CB.S, P = CB.P;
  // sieges: a small fort with a ring that fills as the siege goes on
  Object.keys(S.sieges).forEach(function (k) {
    var sg = S.sieges[k], i = +k; var p = R.worldToScreen(P[i].lx, P[i].ly); if (!onScreen(p, sw, sh, 30)) return;
    if (z < 0.6 && !(S.player && (sg.o === S.player || S.pv[i].o === S.player))) return;
    var r = Math.max(8, Math.min(13, 5 + z * 3)), cx = p[0] + tokSize() * 0.62, cy = p[1] - tokSize() * 0.7;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = 'rgba(18,14,10,0.82)'; g.fill();
    g.beginPath(); g.arc(cx, cy, r - 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.05, sg.prog / 100)); g.strokeStyle = '#ffcf4a'; g.lineWidth = 2.6; g.stroke();
    tower(cx, cy + r * 0.05, r * 0.55);
  });
  // battles: crossed swords on a pulsing red seal
  S.battles.forEach(function (b) {
    var p = R.worldToScreen(P[b.p].lx, P[b.p].ly); if (!onScreen(p, sw, sh, 40)) return;
    var pulse = R.hq ? 1 + Math.sin(tAnim / 180) * 0.08 : 1; var r = Math.max(11, Math.min(19, 7 + z * 4)) * pulse;
    g.save(); g.translate(p[0], p[1] - r * 1.2);
    if (R.hq) { g.beginPath(); g.arc(0, 0, r * 1.35, 0, Math.PI * 2); g.fillStyle = 'rgba(255,120,40,0.18)'; g.fill(); }
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = '#8e1d14'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#f2c460'; g.stroke();
    swords(r, '#fff4d6');
    g.restore();
  });
}
function star(x, y, r, c) { g.beginPath(); for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(40,25,0,0.85)'; g.stroke(); }
function tower(x, y, r) { g.fillStyle = '#d8d0c0'; g.strokeStyle = 'rgba(30,20,10,0.9)'; g.lineWidth = 1; g.beginPath(); g.rect(x - r * 0.6, y - r * 0.4, r * 1.2, r * 1.2); g.fill(); g.stroke(); g.beginPath(); g.rect(x - r * 0.75, y - r * 0.75, r * 0.4, r * 0.4); g.rect(x - r * 0.2, y - r * 0.75, r * 0.4, r * 0.4); g.rect(x + r * 0.35, y - r * 0.75, r * 0.4, r * 0.4); g.fill(); g.stroke(); }

// ---------- armies ----------
// Armies of one nation standing in one province share one token. Far from the camera, armies that have nothing to do
// with the player shrink to small dots so the map stays readable.
var tokN = -1, tokList = [];
function tokSize() { return Math.round(Math.max(18, Math.min(30, 13 + cam.z * 5))); }
function tokens() {
  if (tokN === drawN) return tokList;
  var S = CB.S, z = cam.z, me = S.player, sel = R.selArmy, tok = tokSize();
  var fight = {}; S.battles.forEach(function (b) { fight[b.p] = 1; }); Object.keys(S.sieges).forEach(function (k) { fight[k] = 1; });
  var cl = {}, order = [];
  var vw = R.viewer(), fog = S.fog && vw;
  S.A.forEach(function (a) {
    if (!a.regs.length) return;
    var mine = a.o === me;
    if (fog && !mine && !CB.known(vw, a.p)) return;
    if (z < 0.42 && !mine && sel !== a.id) return;
    if (z < 1 && !mine && sel !== a.id && !(me && (CB.atWar(me, a.o) || CB.allied(me, a.o))) && !fight[a.p] && a.o !== 'REB' && me) return;
    var big = mine || sel === a.id || z >= 1.9 || !me && z >= 0.9 || a.o === 'REB' || fight[a.p] || (me && (CB.atWar(me, a.o) || CB.allied(me, a.o)));
    var ck = a.path.length ? 'm' + a.id : 'p' + a.p;
    var c = cl[ck]; if (!c) { c = cl[ck] = { a: a, subs: {}, keys: [] }; order.push(c); }
    var sk = a.o + (big ? '' : '~'); var sg = c.subs[sk];
    if (!sg) { sg = c.subs[sk] = { list: [], big: big, o: a.o }; c.keys.push(sk); }
    sg.list.push(a);
  });
  tokList = [];
  order.forEach(function (c) {
    var p = R.armyScreenPos(c.a), n = c.keys.length;
    c.keys.forEach(function (sk, idx) {
      var sg = c.subs[sk], rep = sg.list[0], men = 0, best = 0;
      sg.list.forEach(function (a) { var m = CB.menOf(a); men += m; if (a.id === sel) rep = a, best = 1e12; else if (m > best) { best = m; rep = a; } });
      var w = sg.big ? tok * 0.95 : 10;
      tokList.push({ a: rep, list: sg.list, men: men, big: sg.big, x: p[0] + (idx - (n - 1) / 2) * w, y: p[1] - (sg.big ? tok * 0.15 : 4) });
    });
  });
  tokN = drawN; return tokList;
}
function drawArmies(sw, sh, z) {
  var S = CB.S;
  var sa = R.selArmy && CB.armyById(R.selArmy);
  if (sa && sa.path.length) drawPath(sa.p, sa.path, '#ffe27a', sa);
  if (R.pathPreview) drawPath(R.pathPreview.from, R.pathPreview.path, R.pathPreview.ok ? '#9ff0a0' : '#ff8a7a', null, R.pathPreview.days);
  var tok = tokSize(), list = tokens();
  // small dots first, tokens on top
  list.forEach(function (t) {
    if (t.big || !onScreen([t.x, t.y], sw, sh, 20)) return;
    var r = Math.max(2.4, Math.min(3.8, 1.6 + z * 1.2));
    g.beginPath(); g.arc(t.x, t.y, r + 1, 0, 7); g.fillStyle = 'rgba(255,246,222,0.5)'; g.fill(); g.beginPath(); g.arc(t.x, t.y, r, 0, 7); g.fillStyle = t.a.o === 'REB' ? '#222' : shade(COLOR[t.a.o], -0.42); g.fill();
  });
  list.forEach(function (t) {
    if (!t.big || !onScreen([t.x, t.y], sw, sh, 40)) return;
    var a = t.a, selected = sa && t.list.indexOf(sa) >= 0;
    if (selected) { g.beginPath(); g.ellipse(t.x, t.y + tok * 0.38, tok * 0.62, tok * 0.24, 0, 0, 7); g.fillStyle = 'rgba(255,226,122,0.45)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#ffe27a'; g.stroke(); }
    var spr = tokenSprite(a, t.men, t.list, tok);
    g.drawImage(spr.c, t.x - spr.ax, t.y - spr.ay, spr.w, spr.h);
  });
}
var sprites = {}, spriteN = 0;
function menTxt(men) { return men >= 1000 ? (men / 1000).toFixed(men >= 10000 ? 0 : 1) + 'k' : String(Math.round(men)); }
function tokenSprite(a, men, list, s) {
  var S = CB.S, mine = a.o === S.player;
  var mm = 0, cnt = 0, mx = CB.maxMorale(a.o); list.forEach(function (x) { x.regs.forEach(function (r) { mm += Math.max(0, r.m); cnt++; }); });
  var mf = cnt ? Math.min(1, mm / (mx * cnt)) : 0, mb = Math.round(mf * 12);
  var ret = list.some(function (x) { return x.ret; });
  var txt = menTxt(men), n = list.length;
  var key = a.o + '|' + txt + '|' + mine + '|' + ret + '|' + mb + '|' + n + '|' + s + '|' + R.hq + '|' + dpr;
  var sp = sprites[key]; if (sp) return sp;
  if (++spriteN > 700) { sprites = {}; spriteN = 1; }
  var col = a.o === 'REB' ? '#2a2a2a' : COLOR[a.o];
  var c = document.createElement('canvas'), x = c.getContext('2d');
  x.font = '700 ' + Math.round(s * 0.42) + 'px Lexend, sans-serif';
  var tw = Math.ceil(x.measureText(txt).width) + 10;
  var w = Math.max(tw, s * 0.8) + 8, h = s * 1.42 + 4, ax = w / 2, ay = s * 0.78;
  c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); x.scale(dpr, dpr); x.translate(ax, ay);
  // shield
  var bw = s * 0.62, top = -s * 0.74, bot = s * 0.02;
  function shieldPath() { x.beginPath(); x.moveTo(-bw / 2, top); x.lineTo(bw / 2, top); x.lineTo(bw / 2, top + (bot - top) * 0.45); x.quadraticCurveTo(bw / 2, bot - s * 0.05, 0, bot); x.quadraticCurveTo(-bw / 2, bot - s * 0.05, -bw / 2, top + (bot - top) * 0.45); x.closePath(); }
  if (R.hq) { x.save(); x.translate(1, 1.5); shieldPath(); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fill(); x.restore(); }
  shieldPath();
  if (R.hq) { var gr = x.createLinearGradient(0, top, 0, bot); gr.addColorStop(0, shade(col, 0.28)); gr.addColorStop(1, shade(col, -0.18)); x.fillStyle = gr; } else x.fillStyle = col;
  x.fill(); x.lineJoin = 'round'; x.lineWidth = mine ? 2.2 : 1.3; x.strokeStyle = mine ? '#ffe27a' : 'rgba(15,10,5,0.85)'; x.stroke();
  // emblem
  x.save(); x.translate(0, (top + bot) / 2 - s * 0.03);
  if (a.o === 'REB') { x.fillStyle = '#f0d8a8'; x.font = '800 ' + Math.round(s * 0.4) + 'px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 0, 1); }
  else { var r = s * 0.27, lum = parseInt(col.slice(1, 3), 16) * 0.3 + parseInt(col.slice(3, 5), 16) * 0.59 + parseInt(col.slice(5, 7), 16) * 0.11; var em = lum > 150 ? 'rgba(30,20,10,0.75)' : 'rgba(255,250,235,0.85)'; x.lineCap = 'round'; for (var k = -1; k <= 1; k += 2) { x.save(); x.rotate(k * Math.PI / 4); x.strokeStyle = em; x.lineWidth = r * 0.2; x.beginPath(); x.moveTo(0, -r * 0.75); x.lineTo(0, r * 0.45); x.stroke(); x.lineWidth = r * 0.17; x.beginPath(); x.moveTo(-r * 0.28, r * 0.3); x.lineTo(r * 0.28, r * 0.3); x.stroke(); x.restore(); } }
  x.restore();
  // men count plate
  var py = s * 0.08, ph = s * 0.46;
  x.fillStyle = 'rgba(14,12,10,0.9)'; x.beginPath(); var rx = -tw / 2, rr = 5; x.moveTo(rx + rr, py); x.arcTo(rx + tw, py, rx + tw, py + ph, rr); x.arcTo(rx + tw, py + ph, rx, py + ph, rr); x.arcTo(rx, py + ph, rx, py, rr); x.arcTo(rx, py, rx + tw, py, rr); x.closePath(); x.fill();
  if (mine) { x.strokeStyle = 'rgba(255,226,122,0.7)'; x.lineWidth = 1; x.stroke(); }
  x.font = '700 ' + Math.round(s * 0.42) + 'px Lexend, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = ret ? '#ff9a8a' : '#fff'; x.fillText(txt, 0, py + ph / 2 + 0.5);
  // morale
  var by = py + ph + 2, bwid = tw - 4;
  x.fillStyle = 'rgba(0,0,0,0.65)'; x.fillRect(-bwid / 2, by, bwid, 3.5); x.fillStyle = mf > 0.6 ? '#6fd36a' : mf > 0.3 ? '#f0c040' : '#e5534b'; x.fillRect(-bwid / 2, by, bwid * mf, 3.5);
  if (n > 1) { var bx = bw / 2 + 1, byy = top + 2; x.beginPath(); x.arc(bx, byy, s * 0.19, 0, 7); x.fillStyle = '#e8c870'; x.fill(); x.lineWidth = 1; x.strokeStyle = '#3a2a10'; x.stroke(); x.fillStyle = '#2a1c05'; x.font = '800 ' + Math.round(s * 0.26) + 'px Lexend, sans-serif'; x.fillText(String(n), bx, byy + 0.5); }
  sp = sprites[key] = { c: c, w: w, h: h, ax: ax, ay: ay }; return sp;
}
function drawPath(from, path, col, a, days, start) {
  var P = CB.P;
  g.save(); g.setLineDash([7, 6]); g.lineDashOffset = -tAnim / 40; g.lineWidth = 3.5; g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineCap = 'round'; g.lineJoin = 'round';
  var pts = [R.worldToScreen(P[from].lx, P[from].ly)];
  if (a) pts[0] = R.armyScreenPos(a);
  if (start) pts[0] = start;
  path.forEach(function (q) { var p = R.worldToScreen(P[q].lx, P[q].ly); var last = pts[pts.length - 1]; if (last && Math.abs(p[0] - last[0]) > innerWidth * 0.7) { pts.push(null); } pts.push(p); });
  function stroke() { g.beginPath(); var mv = true; pts.forEach(function (p) { if (!p) { mv = true; return; } if (mv) { g.moveTo(p[0], p[1]); mv = false; } else g.lineTo(p[0], p[1]); }); g.stroke(); }
  stroke(); g.lineWidth = 2; g.strokeStyle = col; stroke();
  g.setLineDash([]);
  var end = pts[pts.length - 1];
  if (end) {
    g.beginPath(); g.arc(end[0], end[1], 5, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.stroke();
    var d = days !== undefined ? days : (a ? CB.R.etaDays(a) : 0);
    if (d) { g.font = '700 13px Lexend, sans-serif'; var t = d + (d === 1 ? ' day' : ' days'); var tw = g.measureText(t).width + 14; g.fillStyle = 'rgba(15,12,8,0.88)'; g.beginPath(); g.moveTo(end[0] - tw / 2 + 6, end[1] - 31); g.arcTo(end[0] + tw / 2, end[1] - 31, end[0] + tw / 2, end[1] - 10, 6); g.arcTo(end[0] + tw / 2, end[1] - 10, end[0] - tw / 2, end[1] - 10, 6); g.arcTo(end[0] - tw / 2, end[1] - 10, end[0] - tw / 2, end[1] - 31, 6); g.arcTo(end[0] - tw / 2, end[1] - 31, end[0] + tw / 2, end[1] - 31, 6); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, end[0], end[1] - 20); }
  }
  g.restore();
}
// ---------- trade routes: gold arcs with moving dots ----------
function drawRoutes(sw, sh, z) {
  var S = CB.S, P = CB.P, vw = R.viewer(); if (!S.TR) return;
  g.save(); g.lineCap = 'round';
  S.TR.forEach(function (r) {
    var mine = r.o === vw, tous = vw && S.pv[r.b].o === vw; if (!mine && !(R.mode === 'trade' && (tous || !vw))) return;
    if (S.fog && vw && (!CB.known(vw, r.a) || !CB.known(vw, r.b))) return;
    var a = R.worldToScreen(P[r.a].lx, P[r.a].ly), b = R.worldToScreen(P[r.b].lx, P[r.b].ly);
    if (Math.abs(a[0] - b[0]) > sw * 1.5) return;
    if (!onScreen(a, sw, sh, 400) && !onScreen(b, sw, sh, 400)) return;
    var ok = CB.routeOk(r), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.18;
    g.setLineDash(ok ? [] : [4, 6]);
    g.lineWidth = mine ? 3 : 1.8; g.strokeStyle = ok ? (mine ? 'rgba(255,208,80,0.9)' : 'rgba(150,220,255,0.6)') : 'rgba(220,90,70,0.7)';
    g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(mx, my, b[0], b[1]); g.stroke();
    if (ok && mine) { var t = ((tAnim / 2400) + (r.b % 10) / 10) % 1, u = 1 - t; var px = u * u * a[0] + 2 * u * t * mx + t * t * b[0], py = u * u * a[1] + 2 * u * t * my + t * t * b[1]; g.beginPath(); g.arc(px, py, 3.2, 0, 7); g.fillStyle = '#fff3c0'; g.fill(); }
  });
  g.setLineDash([]); g.restore();
  if (R.mode === 'trade') CB.markets().forEach(function (p) { if (S.fog && vw && !CB.known(vw, p)) return; var q = R.worldToScreen(P[p].lx, P[p].ly); if (!onScreen(q, sw, sh, 20)) return; g.font = '15px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🪙', q[0], q[1] - 12); });
}
// ---------- fleets: a ship on the water off each port ----------
var seaOff = null;
function seaDir(p) {
  if (!seaOff) seaOff = [];
  if (seaOff[p]) return seaOff[p];
  var P = CB.P, dx = 0, dy = 0, n = 0;
  P[p].nb.forEach(function (e) { if (e.k === 'e' || e.k === 'o' || e.k === 's') { var d = wrapDx(P[e.to].lx - P[p].lx); dx += d; dy += P[e.to].ly - P[p].ly; n++; } });
  if (!n) { dx = 0.6; dy = 0.8; }
  var l = Math.hypot(dx, dy) || 1; seaOff[p] = [dx / l, dy / l]; return seaOff[p];
}
R.fleetScreenPos = function (f) {
  var P = CB.P, d = seaDir(f.p), p = R.worldToScreen(P[f.p].lx, P[f.p].ly), k = Math.max(16, Math.min(34, 10 + cam.z * 8));
  var x = p[0] + d[0] * k, y = p[1] + d[1] * k;
  if (f.path.length && f.ed) { var q = f.path[0], d2 = seaDir(q), p2 = R.worldToScreen(P[q].lx, P[q].ly), t = f.prog / f.ed; if (Math.abs(p2[0] - p[0]) < innerWidth) { x += (p2[0] + d2[0] * k - x) * t; y += (p2[1] + d2[1] * k - y) * t; } }
  return [x, y];
};
var fleetToks = [];
function drawFleets(sw, sh, z) {
  var S = CB.S, vw = R.viewer(), me = S.player; fleetToks = [];
  if (!S.F || !S.F.length) return;
  var sf = R.selFleet && CB.fleetById(R.selFleet);
  if (sf && sf.path.length) drawPath(sf.p, sf.path, '#8fd0ff', null, CB.fleetEta(sf), R.fleetScreenPos(sf));
  if (R.fleetPreview) drawPath(R.fleetPreview.from, R.fleetPreview.path, R.fleetPreview.ok ? '#9fe0ff' : '#ff8a7a', null, R.fleetPreview.days);
  var groups = {};
  S.F.forEach(function (f) {
    var mine = f.o === vw;
    if (S.fog && vw && !mine && !CB.known(vw, f.p)) return;
    if (z < 0.55 && !mine) return;
    if (z < 1.5 && !mine && !(vw && (CB.atWar(vw, f.o) || CB.allied(vw, f.o))) && f.id !== R.selFleet) return;
    var k = (f.path.length ? 'm' + f.id : 'p' + f.p) + '|' + f.o; (groups[k] = groups[k] || []).push(f);
  });
  var s = Math.round(Math.max(16, Math.min(26, 11 + z * 4.5)));
  Object.keys(groups).forEach(function (k) {
    var list = groups[k], f = list[0], pos = R.fleetScreenPos(f); if (!onScreen(pos, sw, sh, 40)) return;
    var ships = 0; list.forEach(function (x) { ships += x.ships.length; });
    var sel = list.some(function (x) { return x.id === R.selFleet; });
    if (sel) { g.beginPath(); g.ellipse(pos[0], pos[1] + s * 0.3, s * 0.75, s * 0.28, 0, 0, 7); g.fillStyle = 'rgba(143,208,255,0.4)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#8fd0ff'; g.stroke(); }
    ship(pos[0], pos[1], s, COLOR[f.o] || '#888', f.o === me, ships, list.some(function (x) { return x.ret; }), CB.blockaded(f.p) && f.o !== S.pv[f.p].o);
    fleetToks.push({ x: pos[0], y: pos[1], list: list, s: s });
  });
}
function ship(x, y, s, col, mine, n, ret, blk) {
  g.save(); g.translate(x, y);
  if (R.hq) { g.beginPath(); g.ellipse(0, s * 0.28, s * 0.62, s * 0.14, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fill(); }
  // hull
  g.beginPath(); g.moveTo(-s * 0.55, -s * 0.02); g.lineTo(s * 0.55, -s * 0.02); g.lineTo(s * 0.38, s * 0.24); g.lineTo(-s * 0.4, s * 0.24); g.closePath();
  g.fillStyle = '#5a3a1e'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(20,10,0,0.9)'; g.stroke();
  // mast and sail in the nation's color
  g.beginPath(); g.moveTo(0, -s * 0.02); g.lineTo(0, -s * 0.78); g.strokeStyle = '#3a2810'; g.lineWidth = 1.6; g.stroke();
  g.beginPath(); g.moveTo(s * 0.04, -s * 0.72); g.quadraticCurveTo(s * 0.5, -s * 0.44, s * 0.04, -s * 0.12); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = mine ? 2 : 1; g.strokeStyle = mine ? '#ffe27a' : 'rgba(15,10,5,0.85)'; g.stroke();
  g.beginPath(); g.moveTo(-s * 0.04, -s * 0.62); g.quadraticCurveTo(-s * 0.34, -s * 0.4, -s * 0.04, -s * 0.16); g.closePath(); g.fillStyle = shade(col, 0.3); g.fill(); g.stroke();
  // ship count
  g.font = '700 ' + Math.round(s * 0.42) + 'px Lexend, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  var t = String(n), tw = g.measureText(t).width + 8;
  g.fillStyle = 'rgba(12,16,24,0.88)'; g.fillRect(-tw / 2, s * 0.3, tw, s * 0.42); g.fillStyle = ret ? '#ff9a8a' : '#e6f4ff'; g.fillText(t, 0, s * 0.52);
  if (blk) { g.font = Math.round(s * 0.45) + 'px sans-serif'; g.fillText('⛓', s * 0.6, -s * 0.5); }
  g.restore();
}
R.fleetAt = function (sx, sy) {
  var best = null, bd = 1e9;
  fleetToks.forEach(function (t) { var d = Math.hypot(sx - t.x, sy - (t.y - t.s * 0.25)); if (d < t.s * 0.8 && d < bd) { bd = d; best = t; } });
  if (!best) return null;
  var sel = R.selFleet, i = best.list.findIndex(function (f) { return f.id === sel; });
  return i >= 0 && best.list.length > 1 ? best.list[(i + 1) % best.list.length] : best.list[0];
};
R.etaDays = function (a) { if (!a.path.length) return 0; var t = (a.ed || 0) - a.prog; var u = a.path[0]; for (var k = 1; k < a.path.length; k++) { t += CB.edgeDays(a, u, a.path[k]); u = a.path[k]; } return Math.max(1, Math.round(t)); };
R.tokenAt = function (sx, sy) {
  var tok = tokSize(), list = tokens(), best = null, bd = 1e9;
  list.forEach(function (t) {
    var dx = sx - t.x, dy = sy - (t.big ? t.y - tok * 0.2 : t.y), d = dx * dx + dy * dy;
    if (d < (t.big ? tok * tok * 0.7 : 144) && d < bd) { bd = d; best = t; }
  });
  return best;
};
R.armyAt = function (sx, sy) {
  var tok = tokSize(), list = tokens(), best = null, bd = 1e9;
  list.forEach(function (t) {
    var dx = sx - t.x, dy = sy - (t.big ? t.y - tok * 0.2 : t.y), d = dx * dx + dy * dy;
    var lim = t.big ? tok * tok * 0.7 : 144;
    if (d < lim && d < bd) { bd = d; best = t; }
  });
  if (!best) return null;
  // tapping a shared token again picks the next army in it
  var sel = R.selArmy, i = best.list.findIndex(function (a) { return a.id === sel; });
  return i >= 0 && best.list.length > 1 ? best.list[(i + 1) % best.list.length] : best.a;
};
// a player's own coat of arms: two colors, a pattern and a symbol
R.flag = function (canvas, f) {
  var x = canvas.getContext('2d'), w = canvas.width, h = canvas.height, col = f.c || '#b04ad0', alt = f.c2 || '#f2e6c0', pat = f.pat | 0;
  x.clearRect(0, 0, w, h); x.save();
  x.beginPath(); x.moveTo(w * 0.08, h * 0.06); x.lineTo(w * 0.92, h * 0.06); x.lineTo(w * 0.92, h * 0.5); x.quadraticCurveTo(w * 0.9, h * 0.86, w * 0.5, h * 0.96); x.quadraticCurveTo(w * 0.1, h * 0.86, w * 0.08, h * 0.5); x.closePath();
  x.fillStyle = col; x.fill(); x.clip(); x.fillStyle = alt;
  if (pat === 0) x.fillRect(0, h * 0.38, w, h * 0.22);
  else if (pat === 1) { x.fillRect(w * 0.4, 0, w * 0.2, h); x.fillRect(0, h * 0.36, w, h * 0.2); }
  else if (pat === 2) { x.beginPath(); x.moveTo(0, h * 0.75); x.lineTo(w / 2, h * 0.3); x.lineTo(w, h * 0.75); x.lineTo(w, h * 0.95); x.lineTo(w / 2, h * 0.5); x.lineTo(0, h * 0.95); x.fill(); }
  else if (pat === 3) x.fillRect(w / 2, 0, w / 2, h);
  else if (pat === 4) { x.fillRect(0, 0, w / 2, h / 2); x.fillRect(w / 2, h / 2, w / 2, h / 2); }
  else if (pat === 5) { x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.lineTo(w, h * 0.7); x.lineTo(w * 0.3, 0); x.fill(); }
  else if (pat === 6) { x.beginPath(); x.arc(w / 2, h * 0.45, w * 0.24, 0, 7); x.fill(); }
  else if (pat === 7) { x.lineWidth = w * 0.16; x.strokeStyle = alt; x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.moveTo(w, 0); x.lineTo(0, h); x.stroke(); }
  else if (pat === 8) { x.lineWidth = w * 0.18; x.strokeStyle = alt; x.stroke(); }
  else { x.fillRect(0, h * 0.2, w, h * 0.14); x.fillRect(0, h * 0.48, w, h * 0.14); x.fillRect(0, h * 0.76, w, h * 0.14); }
  x.restore();
  if (f.sym) { x.font = Math.round(w * 0.42) + 'px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; var lum = parseInt(col.slice(1, 3), 16) * 0.3 + parseInt(col.slice(3, 5), 16) * 0.59 + parseInt(col.slice(5, 7), 16) * 0.11; x.fillStyle = pat === 6 ? col : lum > 150 ? '#201408' : '#fffaf0'; x.fillText(f.sym, w / 2, h * 0.47); }
  x.lineWidth = Math.max(1.5, w / 16); x.strokeStyle = '#e8c870';
  x.beginPath(); x.moveTo(w * 0.08, h * 0.06); x.lineTo(w * 0.92, h * 0.06); x.lineTo(w * 0.92, h * 0.5); x.quadraticCurveTo(w * 0.9, h * 0.86, w * 0.5, h * 0.96); x.quadraticCurveTo(w * 0.1, h * 0.86, w * 0.08, h * 0.5); x.closePath(); x.stroke();
};
// small coat of arms for a nation, drawn into any canvas
R.shield = function (canvas, id) {
  var x = canvas.getContext('2d'); var w = canvas.width, h = canvas.height;
  x.clearRect(0, 0, w, h);
  var col = id === 'REB' ? '#333' : COLOR[id] || '#888';
  var hsh = 0; for (var i = 0; i < id.length; i++) hsh = (hsh * 31 + id.charCodeAt(i)) >>> 0;
  var cus = CB.S && CB.S.cus && CB.S.cus[id];
  if (cus || canvas.dataset.flag) { if (!cus) { try { cus = JSON.parse(canvas.dataset.flag); } catch (e) { cus = null; } } if (cus) return R.flag(canvas, cus); }
  x.save();
  x.beginPath(); x.moveTo(w * 0.08, h * 0.06); x.lineTo(w * 0.92, h * 0.06); x.lineTo(w * 0.92, h * 0.5); x.quadraticCurveTo(w * 0.9, h * 0.86, w * 0.5, h * 0.96); x.quadraticCurveTo(w * 0.1, h * 0.86, w * 0.08, h * 0.5); x.closePath();
  x.fillStyle = col; x.fill(); x.clip();
  var alt = shade(col, (hsh & 1) ? 0.55 : -0.45);
  x.fillStyle = alt;
  var pat = hsh % 7;
  if (pat === 0) x.fillRect(0, h * 0.38, w, h * 0.22);
  else if (pat === 1) { x.fillRect(w * 0.4, 0, w * 0.2, h); x.fillRect(0, h * 0.36, w, h * 0.2); }
  else if (pat === 2) { x.beginPath(); x.moveTo(0, h * 0.75); x.lineTo(w / 2, h * 0.3); x.lineTo(w, h * 0.75); x.lineTo(w, h * 0.95); x.lineTo(w / 2, h * 0.5); x.lineTo(0, h * 0.95); x.fill(); }
  else if (pat === 3) x.fillRect(w / 2, 0, w / 2, h);
  else if (pat === 4) { x.fillRect(0, 0, w / 2, h / 2); x.fillRect(w / 2, h / 2, w / 2, h / 2); }
  else if (pat === 5) { x.beginPath(); x.moveTo(0, 0); x.lineTo(w, h); x.lineTo(w, h * 0.7); x.lineTo(w * 0.3, 0); x.fill(); }
  else { x.beginPath(); x.arc(w / 2, h * 0.45, w * 0.2, 0, 7); x.fill(); }
  x.restore();
  x.lineWidth = Math.max(1.5, w / 16); x.strokeStyle = '#e8c870';
  x.beginPath(); x.moveTo(w * 0.08, h * 0.06); x.lineTo(w * 0.92, h * 0.06); x.lineTo(w * 0.92, h * 0.5); x.quadraticCurveTo(w * 0.9, h * 0.86, w * 0.5, h * 0.96); x.quadraticCurveTo(w * 0.1, h * 0.86, w * 0.08, h * 0.5); x.closePath(); x.stroke();
};
})();

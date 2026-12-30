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

function dec(a, out) { var x = 0, y = 0; for (var i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; out.push(x / 4, y / 4); } return out; }

R.init = function (canvas) {
  cv = canvas; g = cv.getContext('2d');
  CB.NIDS.forEach(function (id) { COLOR[id] = CB.NS[id].c; });
  COLOR.REB = '#3a3a3a';
  M.p.forEach(function (p, i) {
    var path = new Path2D(); var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    p.g.forEach(function (poly) { poly.forEach(function (ring) { var r = dec(ring, []); path.moveTo(r[0], r[1]); for (var k = 2; k < r.length; k += 2) { path.lineTo(r[k], r[k + 1]); if (r[k] < x0) x0 = r[k]; if (r[k] > x1) x1 = r[k]; if (r[k + 1] < y0) y0 = r[k + 1]; if (r[k + 1] > y1) y1 = r[k + 1]; } path.closePath(); }); });
    paths.push(path); bbox.push([x0, y0, x1, y1]);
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
  // paper grain
  var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d');
  var img = x.createImageData(256, 256); for (var i = 0; i < img.data.length; i += 4) { var v = 128 + (Math.random() - 0.5) * 60; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; } x.putImageData(img, 0, 0);
  x.globalAlpha = 0.25; for (i = 0; i < 40; i++) { x.strokeStyle = Math.random() < 0.5 ? '#000' : '#fff'; x.lineWidth = Math.random() * 1.5; x.beginPath(); var sx = Math.random() * 256, sy = Math.random() * 256; x.moveTo(sx, sy); x.bezierCurveTo(sx + 30, sy + 10, sx + 40, sy - 20, sx + 80, sy + 5); x.stroke(); }
  paper = c;
  // sea waves
  var s = document.createElement('canvas'); s.width = s.height = 128; var y = s.getContext('2d');
  y.strokeStyle = 'rgba(255,255,255,0.07)'; y.lineWidth = 1.2;
  for (i = 0; i < 6; i++) { var yy = 10 + i * 21, xx = (i * 37) % 128; y.beginPath(); y.moveTo(xx, yy); y.quadraticCurveTo(xx + 8, yy - 5, xx + 16, yy); y.quadraticCurveTo(xx + 24, yy + 5, xx + 32, yy); y.stroke(); }
  seaPat = s;
  // terrain hints
  function tp(draw) { var t = document.createElement('canvas'); t.width = t.height = 24; var q = t.getContext('2d'); draw(q); return t; }
  terPats.m = tp(function (q) { q.strokeStyle = 'rgba(40,30,20,0.55)'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(2, 18); q.lineTo(8, 8); q.lineTo(14, 18); q.moveTo(12, 14); q.lineTo(17, 6); q.lineTo(22, 14); q.stroke(); });
  terPats.h = tp(function (q) { q.strokeStyle = 'rgba(40,30,20,0.4)'; q.lineWidth = 1; q.beginPath(); q.arc(8, 16, 6, Math.PI * 1.1, Math.PI * 1.9); q.stroke(); q.beginPath(); q.arc(18, 9, 5, Math.PI * 1.1, Math.PI * 1.9); q.stroke(); });
  terPats.f = tp(function (q) { q.fillStyle = 'rgba(20,50,20,0.38)'; [[6, 8], [17, 17], [18, 5]].forEach(function (p) { q.beginPath(); q.moveTo(p[0], p[1] - 5); q.lineTo(p[0] - 4, p[1] + 3); q.lineTo(p[0] + 4, p[1] + 3); q.fill(); }); });
  terPats.j = tp(function (q) { q.fillStyle = 'rgba(10,50,20,0.4)'; [[5, 6], [15, 10], [8, 18], [20, 20]].forEach(function (p) { q.beginPath(); q.arc(p[0], p[1], 3, 0, 7); q.fill(); }); });
  terPats.d = tp(function (q) { q.fillStyle = 'rgba(90,60,20,0.3)'; for (var k = 0; k < 6; k++) { q.fillRect((k * 7) % 24, (k * 11) % 24, 1.5, 1.5); } });
  terPats.s = tp(function (q) { q.strokeStyle = 'rgba(30,60,60,0.4)'; q.lineWidth = 1; q.beginPath(); q.moveTo(3, 8); q.lineTo(10, 8); q.moveTo(13, 17); q.lineTo(21, 17); q.moveTo(6, 5); q.lineTo(6, 8); q.moveTo(17, 14); q.lineTo(17, 17); q.stroke(); });
  terPats.g = tp(function (q) { q.strokeStyle = 'rgba(80,70,20,0.3)'; q.lineWidth = 1; q.beginPath(); q.moveTo(5, 10); q.lineTo(6, 6); q.moveTo(7, 10); q.lineTo(9, 7); q.moveTo(16, 20); q.lineTo(17, 16); q.moveTo(18, 20); q.lineTo(20, 17); q.stroke(); });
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
  var m = R.mode;
  if (m === 'ter') return TERC[P.t];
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
  return [innerWidth / 2 + dx * cam.z, innerHeight / 2 + (wy - cam.y) * cam.z];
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
R.mapChanged = function () { cacheDirty = true; labelsDirty = true; R.dirty = true; mapVer++; };
function buildCache() {
  var s = cacheScale; var cw = Math.round(W * s), ch = Math.round(H * s);
  if (!polyCache) { polyCache = document.createElement('canvas'); }
  if (polyCache.width !== cw) { polyCache.width = cw; polyCache.height = ch; }
  var x = polyCache.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cw, ch);
  x.setTransform(s, 0, 0, s, 0, 0);
  if (R.hq) { x.lineJoin = 'round'; x.strokeStyle = 'rgba(190,220,235,0.35)'; x.lineWidth = 6; x.stroke(coastPath); x.strokeStyle = 'rgba(190,220,235,0.16)'; x.lineWidth = 14; x.stroke(coastPath); }
  drawProvinces(x, null, s);
  drawBorders(x, null, s, true);
  if (R.hq && R.mode !== 'ter') { if (!paper.patC) paper.patC = x.createPattern(paper, 'repeat'); x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = 0.22; x.fillStyle = paper.patC; x.fillRect(0, 0, W, H); x.restore(); }
  x.strokeStyle = R.hq ? 'rgba(20,35,50,0.75)' : 'rgba(20,35,50,0.6)'; x.lineWidth = 1.4; x.stroke(coastPath);
  cacheDirty = false; lastCache = performance.now();
}
function visible(b, view) { return !view || !(b[2] < view[0] || b[0] > view[2] || b[3] < view[1] || b[1] > view[3]); }
function drawProvinces(x, view, z) {
  var S = CB.S;
  for (var i = 0; i < paths.length; i++) {
    if (!visible(bbox[i], view)) continue;
    x.fillStyle = provFill(i); x.fill(paths[i], 'evenodd');
  }
  // occupation stripes and colonies in progress
  if (R.mode === 'pol' || R.mode === 'dip') {
    for (i = 0; i < paths.length; i++) {
      var pv = S.pv[i]; if (!pv.o || pv.c === pv.o || !visible(bbox[i], view)) continue;
      x.fillStyle = stripe(pv.c === 'REB' ? '#2a2a2a' : (R.mode === 'dip' ? '#7a1f1a' : COLOR[pv.c])); x.fill(paths[i], 'evenodd');
    }
  }
  if (R.hq && (R.mode === 'pol' || R.mode === 'dip')) {
    // terrain hints under the colors, very light
    if (z > 1.2) {
      x.save(); x.globalAlpha = 0.5;
      for (i = 0; i < paths.length; i++) { if (!visible(bbox[i], view)) continue; var t = CB.P[i].t; if (!terPats[t] || t === 'p') continue; if (!terPats[t].pat) terPats[t].pat = x.createPattern(terPats[t], 'repeat'); x.fillStyle = terPats[t].pat; x.fill(paths[i], 'evenodd'); }
      x.restore();
    }
  }
}
function drawBorders(x, view, z, cache) {
  var S = CB.S;
  var showProv = z > 0.55 || cache;
  x.lineJoin = 'round'; x.lineCap = 'round';
  if (showProv) {
    x.strokeStyle = R.hq ? 'rgba(40,30,20,0.28)' : 'rgba(0,0,0,0.25)'; x.lineWidth = Math.max(0.35 / z, 0.15);
    x.beginPath();
    for (var k = 0; k < borders.length; k++) { var b = borders[k]; if (!visible(b.bb, view)) continue; var oa = S.pv[b.a].o, ob = S.pv[b.b].o; if (oa !== ob) continue; x.stroke(b.p); }
  }
  for (k = 0; k < borders.length; k++) {
    var bd = borders[k]; if (!visible(bd.bb, view)) continue;
    var o1 = S.pv[bd.a].o, o2 = S.pv[bd.b].o; if (o1 === o2) continue;
    if (!o1 || !o2) { x.strokeStyle = 'rgba(30,20,10,0.45)'; x.lineWidth = Math.max(0.6 / z, 0.3); }
    else { x.strokeStyle = R.hq ? 'rgba(25,18,10,0.85)' : 'rgba(0,0,0,0.8)'; x.lineWidth = Math.max(1.3 / z, 0.5); }
    x.stroke(bd.p);
  }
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
    var name = CB.NS[id].n.toUpperCase();
    var size = Math.max(5, Math.min(48, spread * 1.25 / Math.max(5, name.length) * 1.5, Math.sqrt(bestA) * 0.3));
    nationLabels.push({ id: id, x: cx, y: cy, a: ang, s: size, n: name });
  });
  labelsDirty = false;
}

// ---------- frame ----------
var tAnim = 0;
var bg = null, bgKey = '', mapVer = 0;
R.draw = function (now) {
  tAnim = now || 0;
  var S = CB.S; if (!S) return;
  var vector0 = cam.z > cacheScale * 1.35;
  if (cacheDirty && (!polyCache || (!vector0 && performance.now() - lastCache > 700))) buildCache();
  if (labelsDirty) buildLabels();
  var sw = innerWidth, sh = innerHeight, z = cam.z;
  var x0 = cam.x - sw / 2 / z, x1 = cam.x + sw / 2 / z, y0 = cam.y - sh / 2 / z, y1 = cam.y + sh / 2 / z;
  var kmin = Math.floor(x0 / W), kmax = Math.floor(x1 / W);
  var vector = vector0;
  var key = [cam.x.toFixed(2), cam.y.toFixed(2), z.toFixed(5), R.mode, R.hq, mapVer, vector ? 0 : lastCache, cv.width, cv.height].join('|');
  if (key !== bgKey) {
    if (!bg) bg = document.createElement('canvas');
    if (bg.width !== cv.width || bg.height !== cv.height) { bg.width = cv.width; bg.height = cv.height; }
    var real = g; g = bg.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (R.hq) {
      var grd = g.createLinearGradient(0, 0, 0, sh); grd.addColorStop(0, '#2d5a7d'); grd.addColorStop(1, '#244d6d');
      g.fillStyle = grd; g.fillRect(0, 0, sw, sh);
      if (!seaPat.patB) seaPat.patB = g.createPattern(seaPat, 'repeat');
      g.save(); g.translate(-(cam.x * z) % 128, -(cam.y * z) % 128); g.fillStyle = seaPat.patB; g.fillRect(-128, -128, sw + 256, sh + 256); g.restore();
    } else { g.fillStyle = '#3b6688'; g.fillRect(0, 0, sw, sh); }
    for (var k = kmin; k <= kmax; k++) {
      var off = k * W, view = [x0 - off, y0, x1 - off, y1];
      g.save();
      g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (sw / 2 - (cam.x - off) * z), dpr * (sh / 2 - cam.y * z));
      if (vector) {
        var vis = coastParts.filter(function (c) { return visible(c.bb, view); });
        if (R.hq) { g.lineJoin = 'round'; g.strokeStyle = 'rgba(190,220,235,0.35)'; g.lineWidth = 6 / z; vis.forEach(function (c) { g.stroke(c.p); }); g.strokeStyle = 'rgba(190,220,235,0.16)'; g.lineWidth = 14 / z; vis.forEach(function (c) { g.stroke(c.p); }); }
        drawProvinces(g, view, z); drawBorders(g, view, z, false);
        g.strokeStyle = R.hq ? 'rgba(20,35,50,0.75)' : 'rgba(20,35,50,0.6)'; g.lineWidth = Math.max(0.8 / z, 0.35); vis.forEach(function (c) { g.stroke(c.p); });
      } else { g.imageSmoothingEnabled = true; g.drawImage(polyCache, 0, 0, W, H); }
      g.restore();
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawTexts(sw, sh, z);
    drawStaticIcons(sw, sh, z);
    g = real; bgKey = key;
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(bg, 0, 0);
  if (R.sel >= 0 || R.hover >= 0 || R.hiProvs) {
    for (k = kmin; k <= kmax; k++) {
      off = k * W;
      g.save();
      g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (sw / 2 - (cam.x - off) * z), dpr * (sh / 2 - cam.y * z));
      if (R.sel >= 0) {
        g.save(); g.strokeStyle = '#fff6c8'; g.lineWidth = 2.6 / z; g.shadowColor = 'rgba(255,230,120,0.9)'; g.shadowBlur = R.hq ? 8 : 0; g.stroke(paths[R.sel]); g.restore();
        g.fillStyle = 'rgba(255,240,180,0.18)'; g.fill(paths[R.sel], 'evenodd');
      }
      if (R.hover >= 0 && R.hover !== R.sel) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill(paths[R.hover], 'evenodd'); }
      if (R.hiProvs) { g.fillStyle = 'rgba(255,215,64,0.35)'; R.hiProvs.forEach(function (p) { g.fill(paths[p], 'evenodd'); }); }
      g.restore();
    }
  }
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawIcons(sw, sh, z);
  drawArmies(sw, sh, z);
  R.dirty = cacheDirty && !vector0;
};
function onScreen(p, sw, sh, m) { return p[0] > -m && p[0] < sw + m && p[1] > -m && p[1] < sh + m; }
function drawTexts(sw, sh, z) {
  var S = CB.S, P = CB.P;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  var serif = R.hq ? 'Georgia, "Times New Roman", serif' : 'sans-serif';
  // nation names
  if (z < 2 && R.mode !== 'ter') {
    nationLabels.forEach(function (L) {
      var fs = L.s * z; if (fs < 8 || fs > 90) return;
      var p = R.worldToScreen(L.x, L.y); if (!onScreen(p, sw, sh, 300)) return;
      g.save(); g.translate(p[0], p[1]); g.rotate(L.a);
      g.font = (R.hq ? 'bold ' : '600 ') + fs.toFixed(1) + 'px ' + serif;
      var txt = L.n.split('').join(fs > 18 && R.hq ? '\u200A' : '');
      g.globalAlpha = Math.max(0, Math.min(0.85, (2 - z) / 0.9));
      g.lineWidth = Math.max(2, fs / 7); g.strokeStyle = 'rgba(255,248,225,0.65)'; g.strokeText(txt, 0, 0);
      g.fillStyle = 'rgba(25,18,8,0.92)'; g.fillText(txt, 0, 0);
      g.restore();
    });
  }
  // province names
  if (z > 1.5) {
    g.globalAlpha = Math.min(1, (z - 1.5) / 0.6);
    for (var i = 0; i < P.length; i++) {
      var pp = P[i]; var fs = Math.min(15, Math.max(7, pp.lr * z * 0.45));
      if (pp.lr * z < 9) continue;
      var p = R.worldToScreen(pp.lx, pp.ly); if (!onScreen(p, sw, sh, 60)) continue;
      g.font = '600 ' + fs.toFixed(1) + 'px ' + (R.hq ? 'Lexend, system-ui, sans-serif' : 'sans-serif');
      g.lineWidth = 2.6; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.strokeText(pp.n, p[0], p[1] + fs * 0.9);
      g.fillStyle = '#fbf5e3'; g.fillText(pp.n, p[0], p[1] + fs * 0.9);
    }
    g.globalAlpha = 1;
  }
}
function drawStaticIcons(sw, sh, z) {
  var S = CB.S, P = CB.P;
  if (z > 0.9) {
    for (var i = 0; i < P.length; i++) {
      var pv = S.pv[i]; if (!pv.o) continue;
      var big = pv.cap || (z > 2 && (pv.b & 4));
      if (!big) continue;
      var p = R.worldToScreen(P[i].lx, P[i].ly); if (!onScreen(p, sw, sh, 20)) continue;
      var r = Math.min(7, 2.5 + z * 1.1);
      if (pv.cap) star(p[0], p[1] - r * 0.6, r, '#ffe27a');
      else if (pv.b & 4) tower(p[0], p[1] - r * 0.6, r * 0.85);
    }
  }
}
function drawIcons(sw, sh, z) {
  var S = CB.S, P = CB.P;
  // sieges
  Object.keys(S.sieges).forEach(function (k) {
    var sg = S.sieges[k], i = +k; var p = R.worldToScreen(P[i].lx, P[i].ly); if (!onScreen(p, sw, sh, 30)) return;
    var r = Math.max(8, Math.min(16, 6 + z * 3));
    g.beginPath(); g.arc(p[0], p[1] - r * 1.8, r, 0, Math.PI * 2); g.fillStyle = 'rgba(15,15,20,0.75)'; g.fill();
    g.beginPath(); g.arc(p[0], p[1] - r * 1.8, r - 2.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.05, sg.prog / 100)); g.strokeStyle = '#ffcf4a'; g.lineWidth = 3; g.stroke();
    g.font = '700 ' + Math.round(r * 0.95) + 'px sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⛏', p[0], p[1] - r * 1.8 + 1);
  });
  // battles
  S.battles.forEach(function (b) {
    var p = R.worldToScreen(P[b.p].lx, P[b.p].ly); if (!onScreen(p, sw, sh, 40)) return;
    var pulse = 1 + Math.sin(tAnim / 180) * 0.12; var r = Math.max(12, Math.min(22, 8 + z * 4)) * pulse;
    g.save(); g.translate(p[0], p[1] - 4);
    g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = 'rgba(160,20,10,0.85)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#ffd36a'; g.stroke();
    g.font = Math.round(r * 1.1) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('⚔️', 0, 1);
    g.restore();
  });
}
function star(x, y, r, c) { g.beginPath(); for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(40,25,0,0.85)'; g.stroke(); }
function tower(x, y, r) { g.fillStyle = '#d8d0c0'; g.strokeStyle = 'rgba(30,20,10,0.9)'; g.lineWidth = 1; g.beginPath(); g.rect(x - r * 0.6, y - r * 0.4, r * 1.2, r * 1.2); g.fill(); g.stroke(); g.beginPath(); g.rect(x - r * 0.75, y - r * 0.75, r * 0.4, r * 0.4); g.rect(x - r * 0.2, y - r * 0.75, r * 0.4, r * 0.4); g.rect(x + r * 0.35, y - r * 0.75, r * 0.4, r * 0.4); g.fill(); g.stroke(); }
function drawArmies(sw, sh, z) {
  var S = CB.S, P = CB.P;
  // path preview for the selected army
  var sa = R.selArmy && CB.armyById(R.selArmy);
  if (sa && sa.path.length) drawPath(sa.p, sa.path, '#ffe27a', sa);
  if (R.pathPreview) drawPath(R.pathPreview.from, R.pathPreview.path, R.pathPreview.ok ? '#9ff0a0' : '#ff8a7a', null, R.pathPreview.days);
  var groups = {};
  S.A.forEach(function (a) { var k = a.path.length ? 'm' + a.id : 'p' + a.p; (groups[k] = groups[k] || []).push(a); });
  var tok = Math.max(16, Math.min(30, 12 + z * 5));
  Object.keys(groups).forEach(function (k) {
    var list = groups[k];
    list.forEach(function (a, idx) {
      if (z < 0.42 && a.o !== S.player && !(sa && sa.id === a.id)) return;
      var p = R.armyScreenPos(a); if (!onScreen(p, sw, sh, 40)) return;
      var ox = (idx - (list.length - 1) / 2) * (tok * 0.95);
      drawToken(a, p[0] + ox, p[1] - tok * 0.2, tok, sa && sa.id === a.id);
    });
  });
}
function drawPath(from, path, col, a, days) {
  var P = CB.P;
  g.save(); g.setLineDash([7, 6]); g.lineDashOffset = -tAnim / 40; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.55)';
  var pts = [R.worldToScreen(P[from].lx, P[from].ly)];
  if (a) pts[0] = R.armyScreenPos(a);
  path.forEach(function (q) { var p = R.worldToScreen(P[q].lx, P[q].ly); var last = pts[pts.length - 1]; if (Math.abs(p[0] - last[0]) > innerWidth * 0.7) { pts.push(null); } pts.push(p); });
  function stroke() { g.beginPath(); var mv = true; pts.forEach(function (p) { if (!p) { mv = true; return; } if (mv) { g.moveTo(p[0], p[1]); mv = false; } else g.lineTo(p[0], p[1]); }); g.stroke(); }
  stroke(); g.lineWidth = 2; g.strokeStyle = col; stroke();
  g.setLineDash([]);
  var end = pts[pts.length - 1];
  if (end) {
    g.beginPath(); g.arc(end[0], end[1], 5, 0, 7); g.fillStyle = col; g.fill();
    var d = days !== undefined ? days : (a ? CB.R.etaDays(a) : 0);
    if (d) { g.font = '700 13px Lexend, sans-serif'; var t = d + (d === 1 ? ' day' : ' days'); var tw = g.measureText(t).width + 12; g.fillStyle = 'rgba(15,18,28,0.85)'; g.fillRect(end[0] - tw / 2, end[1] - 30, tw, 20); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, end[0], end[1] - 20); }
  }
  g.restore();
}
R.etaDays = function (a) { if (!a.path.length) return 0; var t = (a.ed || 0) - a.prog; var u = a.path[0]; for (var k = 1; k < a.path.length; k++) { t += CB.edgeDays(a, u, a.path[k]); u = a.path[k]; } return Math.max(1, Math.round(t)); };
function drawToken(a, x, y, s, selected) {
  var S = CB.S;
  var col = a.o === 'REB' ? '#2a2a2a' : COLOR[a.o];
  var men = CB.menOf(a);
  var mine = a.o === S.player;
  g.save(); g.translate(x, y);
  if (selected) { g.beginPath(); g.arc(0, 0, s * 0.85, 0, 7); g.fillStyle = 'rgba(255,230,120,0.35)'; g.fill(); }
  // flag pole and banner
  if (R.hq) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(2, s * 0.55, s * 0.5, s * 0.16, 0, 0, 7); g.fill(); }
  var wave = R.hq ? Math.sin(tAnim / 300 + a.id) * s * 0.05 : 0;
  g.fillStyle = '#5a4630'; g.fillRect(-s * 0.42, -s * 0.62, s * 0.08, s * 1.15);
  g.beginPath(); g.moveTo(-s * 0.34, -s * 0.6); g.quadraticCurveTo(s * 0.05, -s * 0.6 + wave, s * 0.45, -s * 0.52); g.lineTo(s * 0.45, -s * 0.02); g.quadraticCurveTo(s * 0.05, -s * 0.1 - wave, -s * 0.34, -s * 0.06); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = mine ? 2.2 : 1.2; g.strokeStyle = mine ? '#ffe27a' : 'rgba(0,0,0,0.75)'; g.stroke();
  if (a.o === 'REB') { g.fillStyle = '#e8d0a0'; g.font = '700 ' + Math.round(s * 0.36) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', s * 0.05, -s * 0.32); }
  // men count plate
  var txt = men >= 1000 ? (men / 1000).toFixed(men >= 10000 ? 0 : 1) + 'k' : String(Math.round(men));
  g.font = '700 ' + Math.round(s * 0.42) + 'px Lexend, sans-serif'; var tw = g.measureText(txt).width + 8;
  g.fillStyle = 'rgba(12,14,22,0.88)'; roundRect(-tw / 2, s * 0.04, tw, s * 0.5, 4); g.fill();
  g.fillStyle = a.ret ? '#ff9a8a' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, s * 0.3);
  // morale bar
  var mm = 0, mx = CB.maxMorale(a.o); a.regs.forEach(function (r) { mm += Math.max(0, r.m); }); var mf = a.regs.length ? mm / (mx * a.regs.length) : 0;
  g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(-tw / 2, s * 0.56, tw, 4); g.fillStyle = mf > 0.6 ? '#6fd36a' : mf > 0.3 ? '#f0c040' : '#e5534b'; g.fillRect(-tw / 2, s * 0.56, tw * mf, 4);
  g.restore();
}
function roundRect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
R.armyAt = function (sx, sy) {
  var S = CB.S; var tok = Math.max(16, Math.min(30, 12 + cam.z * 5));
  var groups = {}; S.A.forEach(function (a) { var k = a.path.length ? 'm' + a.id : 'p' + a.p; (groups[k] = groups[k] || []).push(a); });
  var best = null, bd = 1e9;
  Object.keys(groups).forEach(function (k) {
    groups[k].forEach(function (a, idx) {
      var p = R.armyScreenPos(a); var ox = (idx - (groups[k].length - 1) / 2) * (tok * 0.95);
      var dx = sx - (p[0] + ox), dy = sy - (p[1] - tok * 0.2 - tok * 0.1); var d = dx * dx + dy * dy;
      if (d < tok * tok * 0.7 && d < bd) { bd = d; best = a; }
    });
  });
  return best;
};
// small coat of arms for a nation, drawn into any canvas
R.shield = function (canvas, id) {
  var x = canvas.getContext('2d'); var w = canvas.width, h = canvas.height;
  x.clearRect(0, 0, w, h);
  var col = id === 'REB' ? '#333' : COLOR[id] || '#888';
  var hsh = 0; for (var i = 0; i < id.length; i++) hsh = (hsh * 31 + id.charCodeAt(i)) >>> 0;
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

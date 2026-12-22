/* Night Sky Planetarium: sky viewer and missions. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var A = window.ASTRO, R = Math.PI / 180, D = 180 / Math.PI;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cur = null; /* current mission */
  var GS = window.MWGame({ name: 'Night Sky Planetarium', key: 'nsky', area: 'sci', site: 'Science Lab',
    where: function () { return cur ? NS.CH[cur.ch].n + ' · step ' + (cur.i + 1) : 'Explore'; } });
  GS.box($('save'));
  var P; try { P = JSON.parse(localStorage.getItem('nightSky1') || '{}'); } catch (e) { P = {}; }
  P.stars = P.stars || {};
  function saveP() { try { localStorage.setItem('nightSky1', JSON.stringify(P)); } catch (e) {} }
  function say(t) { var s = $('say'); s.textContent = ''; setTimeout(function () { s.textContent = t; }, 30); }

  /* ---------- sky data ---------- */
  var STARS = window.SKY.stars, CONS = window.SKY.cons;
  var BYNAME = {}; STARS.forEach(function (s) { if (s[4]) BYNAME[s[4]] = s; });
  function vec(ra, dec) { return [Math.cos(dec * R) * Math.cos(ra * R), Math.cos(dec * R) * Math.sin(ra * R), Math.sin(dec * R)]; }
  function unvec(v) { var l = Math.hypot(v[0], v[1], v[2]); return [((Math.atan2(v[1], v[0]) * D) + 360) % 360, Math.asin(v[2] / l) * D]; }
  var CENT = {}; /* constellation centers (RA, Dec) */
  Object.keys(CONS).forEach(function (k) {
    var s = [0, 0, 0]; CONS[k].l.forEach(function (line) { line.forEach(function (p) { var v = vec(p[0], p[1]); s[0] += v[0]; s[1] += v[1]; s[2] += v[2]; }); });
    CENT[k] = unvec(s);
  });
  function eqToEclLon(ra, dec) { var e = 23.43928 * R, v = vec(ra, dec); var y = v[1] * Math.cos(e) + v[2] * Math.sin(e); return ((Math.atan2(y, v[0]) * D) + 360) % 360; }
  var ZLON = {}; NS.ZODIAC.forEach(function (k) { ZLON[k] = eqToEclLon(CENT[k][0], CENT[k][1]); });
  function zodiacAt(lon) { var best = null, bd = 999; NS.ZODIAC.forEach(function (k) { var d = Math.abs(((ZLON[k] - lon + 540) % 360) - 180); if (d < bd) { bd = d; best = k; } }); return best; }
  /* tree line: height in degrees by azimuth */
  var TREES = []; (function () { var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var h = 1.5; for (var a = 0; a <= 360; a++) { h += (rnd() - 0.5) * 0.9; h = Math.max(0.6, Math.min(3.2, h)); TREES[a] = h + (rnd() < 0.08 ? rnd() * 1.6 : 0); } TREES[360] = TREES[0]; })();
  function treeAt(az) { var a = ((az % 360) + 360) % 360, i = Math.floor(a), f = a - i; return TREES[i] * (1 - f) + TREES[i + 1] * f; }

  /* ---------- sky state ---------- */
  var S = { y: 2027, m: 0, d: 15, min: 21 * 60, az: 180, alt: 30, fov: 110, dome: false, lines: true, names: true, ecl: false, trails: false, sunOff: false, ground: true,
    lock: false, namesLock: false, playing: false, trailFrom: null, hl: null, pulse: null, sel: null, cursor: null, playedMin: 0, hours: {} };
  var LOOK = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };
  var DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  function dirName(az) { return ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(az / 45) % 8]; }
  function msNow() { return A.localToUTC(S.y, S.m, S.d, S.min); }
  function jdNow() { return A.jd(msNow()); }

  var cv = $('sky'), cx = cv.getContext('2d'), W = 0, H = 0, DPR = 1, SC = 1, C = { x: 0, y: 0 };
  var basis = null, drawn = { pts: [], segs: {}, aster: {} };
  function setBasis() {
    var a0 = (S.dome ? 90 : S.alt) * R, z0 = (S.dome ? 180 : S.az) * R;
    basis = { f: [Math.cos(a0) * Math.sin(z0), Math.cos(a0) * Math.cos(z0), Math.sin(a0)], r: [Math.cos(z0), -Math.sin(z0), 0], u: [-Math.sin(a0) * Math.sin(z0), -Math.sin(a0) * Math.cos(z0), Math.cos(a0)] };
    var fov = S.dome ? 180 : S.fov;
    SC = (W / 2) / (2 * Math.tan(fov / 4 * R)); if (S.dome) SC = (Math.min(W, H) / 2 - 6) / 2;
    C = { x: W / 2, y: H / 2 };
  }
  function proj(alt, az, any) {
    var ca = Math.cos(alt * R), v = [ca * Math.sin(az * R), ca * Math.cos(az * R), Math.sin(alt * R)];
    var cf = v[0] * basis.f[0] + v[1] * basis.f[1] + v[2] * basis.f[2];
    if (!any && cf < (S.dome ? -0.05 : -0.2)) return null;
    var k = 2 / (1 + Math.max(cf, -0.999));
    var X = k * (v[0] * basis.r[0] + v[1] * basis.r[1] + v[2] * basis.r[2]), Y = k * (v[0] * basis.u[0] + v[1] * basis.u[1] + v[2] * basis.u[2]);
    return [C.x + X * SC, C.y - Y * SC];
  }
  function unproj(x, y) { /* screen to alt/az */
    var X = (x - C.x) / SC, Y = -(y - C.y) / SC, r2 = X * X + Y * Y, cf = (4 - r2) / (4 + r2), k = (1 + cf) / 2;
    var b = basis, v = [cf * b.f[0] + X * k * b.r[0] + Y * k * b.u[0], cf * b.f[1] + X * k * b.r[1] + Y * k * b.u[1], cf * b.f[2] + X * k * b.r[2] + Y * k * b.u[2]];
    return [Math.asin(Math.max(-1, Math.min(1, v[2]))) * D, ((Math.atan2(v[0], v[1]) * D) + 360) % 360];
  }
  function pxPerDeg() { return SC * 2 * Math.tan(0.25 * R) * 2; }
  function inView(p) { return p && p[0] > -40 && p[0] < W + 40 && p[1] > -40 && p[1] < H + 40; }
  function starColor(bv) { return bv < 0 ? '#b5c7ff' : bv < 0.3 ? '#d4ddff' : bv < 0.6 ? '#f7f7ff' : bv < 0.85 ? '#fff1dc' : bv < 1.3 ? '#ffd29c' : '#ff9e5e'; }

  function frameData() {
    var jd = jdNow(), lst = A.lst(jd), sun = A.sun(jd), sa = A.altAz(sun.ra, sun.dec, lst);
    var mo = A.moon(jd), ma = A.altAz(mo.ra, mo.dec, lst); ma[0] -= 0.95 * Math.cos(ma[0] * R);
    var pl = A.PLANETS.map(function (n) { var p = A.planet(n, jd); var h = A.altAz(p.ra, p.dec, lst); return { n: n, p: p, alt: h[0], az: h[1] }; });
    return { jd: jd, lst: lst, sun: sun, sunAlt: sa[0], sunAz: sa[1], moon: mo, moonAlt: ma[0], moonAz: ma[1], pl: pl };
  }
  function limMag(sunAlt) { if (S.sunOff) return 5; if (sunAlt > -2) return -2; if (sunAlt < -17) return 5; return -2 + 7 * ((-2 - sunAlt) / 15); }
  function hidden(alt, az) { return S.ground && alt < treeAt(az) - 0.2; }

  function resize() {
    var w = cv.parentElement.clientWidth; DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(260, w); var vh = window.innerHeight || 800;
    H = Math.round(Math.max(290, Math.min(620, W * 0.62, vh - 250)));
    if (S.dome) H = Math.round(Math.max(300, Math.min(640, W, vh - 100)));
    cv.width = W * DPR; cv.height = H * DPR; cv.style.height = H + 'px';
    draw();
  }

  var F = null;
  function draw() {
    if (!W) return;
    setBasis(); F = frameData();
    var g = cx; g.setTransform(DPR, 0, 0, DPR, 0, 0);
    var sAlt = S.sunOff ? -30 : F.sunAlt;
    drawn = { pts: [], segs: {}, aster: {} };
    /* sky color */
    var t = Math.max(0, Math.min(1, (sAlt + 18) / 18)), day = Math.max(0, Math.min(1, (sAlt + 2) / 8));
    function mix(a, b, f) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * f); }); }
    var night = [6, 10, 26], dusk = [38, 52, 102], dayc = [86, 150, 214];
    var top = day > 0 ? mix(dusk, dayc, day) : mix(night, dusk, t * t);
    var low = day > 0 ? mix([150, 120, 120], [170, 205, 235], day) : mix([12, 18, 40], [190, 110, 80], t * t);
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgb(' + top + ')'); gr.addColorStop(1, 'rgb(' + (S.dome ? top : low) + ')');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (S.dome) { g.save(); g.beginPath(); g.arc(C.x, C.y, 2 * SC + 6, 0, 7); g.clip(); }
    var lim = limMag(sAlt), pxd = pxPerDeg();
    var mag2r = function (m) { return Math.max(0.7, Math.min(5.5, (lim + 1.6 - m) * 0.62)) * Math.min(1.6, Math.max(0.85, pxd / 5)); };
    /* ecliptic */
    if (S.ecl) {
      g.save(); g.strokeStyle = 'rgba(255,214,90,.75)'; g.setLineDash([6, 6]); g.lineWidth = 1.6; g.beginPath(); var pen = false;
      for (var lo = 0; lo <= 360; lo += 3) { var q = A.ecl2eq(lo, 0), h = A.altAz(q[0], q[1], F.lst), p = proj(h[0], h[1]); if (p) { if (pen) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); pen = true; } else pen = false; }
      g.stroke(); g.restore();
    }
    /* constellation lines */
    var hlCon = S.hl && S.hl.con, hlAst = S.hl && S.hl.aster;
    Object.keys(CONS).forEach(function (k) {
      var segs = drawn.segs[k] = []; var isH = hlCon === k;
      if (!S.lines && !isH) { CONS[k].l.forEach(function (line) { line.forEach(function (pt, i) { if (!i) return; var a = A.altAz(line[i - 1][0], line[i - 1][1], F.lst), b = A.altAz(pt[0], pt[1], F.lst); if (hidden(a[0], a[1]) && hidden(b[0], b[1])) return; var p1 = proj(a[0], a[1]), p2 = proj(b[0], b[1]); if (p1 && p2) segs.push([p1[0], p1[1], p2[0], p2[1]]); }); }); return; }
      g.strokeStyle = isH ? '#ffcf4a' : (lim < 2 ? 'rgba(130,170,255,.25)' : 'rgba(130,170,255,.5)'); g.lineWidth = isH ? 2.6 : 1.1; g.beginPath();
      CONS[k].l.forEach(function (line) {
        for (var i = 1; i < line.length; i++) {
          var a = A.altAz(line[i - 1][0], line[i - 1][1], F.lst), b = A.altAz(line[i][0], line[i][1], F.lst);
          if (hidden(a[0], a[1]) && hidden(b[0], b[1])) continue;
          var p1 = proj(a[0], a[1]), p2 = proj(b[0], b[1]); if (!p1 || !p2) continue;
          if (Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) > W) continue;
          g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); segs.push([p1[0], p1[1], p2[0], p2[1]]);
        }
      });
      g.stroke();
    });
    /* asterisms (for finding, always measured; drawn when highlighted) */
    Object.keys(NS.ASTER).forEach(function (k) {
      var st = NS.ASTER[k].stars.map(function (n) { var s = BYNAME[n]; var h = A.altAz(s[0], s[1], F.lst); return hidden(h[0], h[1]) ? null : proj(h[0], h[1]); });
      var segs = drawn.aster[k] = []; for (var i = 1; i < st.length; i++) if (st[i] && st[i - 1]) segs.push([st[i - 1][0], st[i - 1][1], st[i][0], st[i][1]]);
      if (hlAst === k) { g.save(); g.strokeStyle = '#ffcf4a'; g.lineWidth = 2.6; if (k === 'triangle') g.setLineDash([8, 6]); g.beginPath(); segs.forEach(function (s) { g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); }); g.stroke(); g.restore(); }
    });
    /* star trails */
    if (S.trails && S.trailFrom !== null && S.min > S.trailFrom) {
      g.save(); g.lineWidth = 1.2;
      for (var si = 0; si < STARS.length && STARS[si][2] < 3.4; si++) {
        var st0 = STARS[si]; g.strokeStyle = starColor(st0[3]).replace('#', '') ? starColor(st0[3]) : '#fff'; g.globalAlpha = 0.55; g.beginPath(); var on = false;
        for (var mm = S.trailFrom; mm <= S.min + 0.1; mm += 6) {
          var lst2 = A.lst(A.jd(A.localToUTC(S.y, S.m, S.d, mm))), h2 = A.altAz(st0[0], st0[1], lst2);
          var p2 = hidden(h2[0], h2[1]) ? null : proj(h2[0], h2[1]); if (p2) { if (on) g.lineTo(p2[0], p2[1]); else g.moveTo(p2[0], p2[1]); on = true; } else on = false;
        }
        g.stroke();
      }
      g.restore();
    }
    /* stars */
    for (var i = 0; i < STARS.length; i++) {
      var s = STARS[i]; if (s[2] > lim) break;
      var h = A.altAz(s[0], s[1], F.lst); if (hidden(h[0], h[1])) continue;
      var p = proj(h[0], h[1]); if (!inView(p)) continue;
      var r = mag2r(s[2]); g.fillStyle = starColor(s[3]); g.globalAlpha = Math.max(0.35, Math.min(1, (lim - s[2] + 0.8) / 2));
      if (!S.ground && h[0] < 0) g.globalAlpha *= 0.4;
      g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill();
      if (s[2] < 1.2 && lim > 2) { g.globalAlpha = 0.18; g.beginPath(); g.arc(p[0], p[1], r * 2.6, 0, 7); g.fill(); }
      drawn.pts.push({ x: p[0], y: p[1], t: 'star', s: s, n: s[4] || '', alt: h[0], az: h[1] });
    }
    g.globalAlpha = 1;
    /* cluster */
    Object.keys(NS.CLUSTER).forEach(function (k) { var c = NS.CLUSTER[k], h = A.altAz(c.ra, c.dec, F.lst); if (hidden(h[0], h[1])) return; var p = proj(h[0], h[1]); if (inView(p) && lim > 2) drawn.pts.push({ x: p[0], y: p[1], t: 'cluster', n: k, alt: h[0], az: h[1], rr: Math.max(14, c.r * pxd) }); });
    /* planets */
    F.pl.forEach(function (o) {
      if (hidden(o.alt, o.az)) return; var p = proj(o.alt, o.az); if (!inView(p)) return;
      var vis = o.p.mag < lim + 1.5 || S.sunOff; if (!vis) return;
      var r = Math.max(2.4, Math.min(6, (lim + 2.5 - o.p.mag) * 0.6)) * Math.min(1.5, Math.max(0.9, pxd / 5));
      g.fillStyle = NS.PLANET[o.n][1]; g.globalAlpha = (!S.ground && o.alt < 0) ? 0.4 : 1;
      g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.globalAlpha = 0.25; g.beginPath(); g.arc(p[0], p[1], r * 2.2, 0, 7); g.fill(); g.globalAlpha = 1;
      drawn.pts.push({ x: p[0], y: p[1], t: 'planet', n: o.n, alt: o.alt, az: o.az, o: o });
    });
    /* moon */
    if (!hidden(F.moonAlt, F.moonAz)) { var pm = proj(F.moonAlt, F.moonAz); if (inView(pm)) { drawMoon(g, pm, Math.max(7, pxd * 0.55 * 1.6), F); drawn.pts.push({ x: pm[0], y: pm[1], t: 'moon', n: 'Moon', alt: F.moonAlt, az: F.moonAz }); } }
    /* sun */
    if (!hidden(F.sunAlt, F.sunAz)) { var ps = proj(F.sunAlt, F.sunAz); if (inView(ps)) { var rs = Math.max(9, pxd * 0.55 * 1.6); g.fillStyle = '#ffe680'; g.globalAlpha = 0.3; g.beginPath(); g.arc(ps[0], ps[1], rs * 2.4, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(ps[0], ps[1], rs, 0, 7); g.fill(); drawn.pts.push({ x: ps[0], y: ps[1], t: 'sun', n: 'Sun', alt: F.sunAlt, az: F.sunAz }); } }
    /* labels */
    var lab = S.names, dark = lim > 2 || S.sunOff;
    g.font = '600 13px Lexend, system-ui, sans-serif'; g.textBaseline = 'middle';
    function label(txt, x, y, col) { g.fillStyle = 'rgba(0,0,0,.55)'; var w = g.measureText(txt).width; if (x + w > W - 4) x = Math.max(4, x - w - 22); if (y < 12) y = 12; g.fillRect(x - 3, y - 9, w + 6, 18); g.fillStyle = col; g.fillText(txt, x, y); }
    if (lab) {
      Object.keys(CONS).forEach(function (k) { var c = CENT[k], h = A.altAz(c[0], c[1], F.lst); if (hidden(h[0], h[1])) return; var p = proj(h[0], h[1]); if (!inView(p) || !drawn.segs[k] || !drawn.segs[k].length) return; g.fillStyle = dark ? 'rgba(160,190,255,.85)' : 'rgba(20,40,90,.8)'; g.font = '600 12px Lexend, system-ui, sans-serif'; g.fillText(CONS[k].n.toUpperCase(), p[0] - g.measureText(CONS[k].n.toUpperCase()).width / 2, p[1]); });
      g.font = '600 13px Lexend, system-ui, sans-serif';
      drawn.pts.forEach(function (o) { if (o.t === 'star' && o.n && o.s[2] < 1.7 && dark) label(o.n, o.x + 7, o.y - 8, '#e9eeff'); });
    }
    drawn.pts.forEach(function (o) { if ((o.t === 'planet' && (lab || isHl(o))) || o.t === 'moon' || o.t === 'sun') label(o.t === 'planet' ? o.n : o.n, o.x + 9, o.y + 10, o.t === 'planet' ? '#ffe7a8' : '#fff'); });
    /* highlight labels and rings */
    if (S.hl) drawHighlight(g, label);
    if (S.pulse) { var pp = targetPoint(S.pulse); if (pp) { var tt = (Date.now() % 1200) / 1200; g.strokeStyle = 'rgba(255,207,74,' + (1 - tt) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(pp[0], pp[1], 14 + tt * 26, 0, 7); g.stroke(); } }
    if (S.sel) { var q2 = proj(S.sel.alt, S.sel.az); if (q2) { g.strokeStyle = '#7cc8f2'; g.lineWidth = 2; g.beginPath(); g.arc(q2[0], q2[1], 12, 0, 7); g.stroke(); } }
    /* ground */
    var gd = mix([4, 12, 6], [44, 92, 44], Math.max(day, 0.15 * t));
    g.save(); g.beginPath(); g.rect(-10, -10, W + 20, H + 20);
    for (var az = 0; az <= 360; az += 1) { var pg = proj(S.ground ? treeAt(az) : 0, az, true); if (az === 0) g.moveTo(pg[0], pg[1]); else g.lineTo(pg[0], pg[1]); }
    g.closePath(); g.fillStyle = S.ground ? 'rgb(' + gd + ')' : 'rgba(' + gd + ',.45)'; g.fill('evenodd');
    if (!S.ground) { g.strokeStyle = 'rgba(140,200,140,.8)'; g.lineWidth = 1.5; g.beginPath(); for (var az2 = 0; az2 <= 360; az2 += 1) { var ph = proj(0, az2, true); if (az2 === 0) g.moveTo(ph[0], ph[1]); else g.lineTo(ph[0], ph[1]); } g.stroke(); }
    g.restore();
    /* compass */
    g.font = '700 14px Lexend, system-ui, sans-serif';
    DIRS.forEach(function (dn) { var p = proj(-3.2, LOOK[dn]); if (!inView(p)) return; g.fillStyle = dn.length === 1 ? '#ffd166' : '#c9d6c9'; var w = g.measureText(dn).width; g.fillText(dn, p[0] - w / 2, Math.min(H - 10, p[1])); });
    if (S.dome) { g.restore(); g.fillStyle = 'rgba(0,0,0,0)'; }
    /* keyboard reticle */
    if (S.cursor) { g.strokeStyle = '#f2b632'; g.lineWidth = 2; g.beginPath(); g.moveTo(S.cursor[0] - 12, S.cursor[1]); g.lineTo(S.cursor[0] - 4, S.cursor[1]); g.moveTo(S.cursor[0] + 4, S.cursor[1]); g.lineTo(S.cursor[0] + 12, S.cursor[1]); g.moveTo(S.cursor[0], S.cursor[1] - 12); g.lineTo(S.cursor[0], S.cursor[1] - 4); g.moveTo(S.cursor[0], S.cursor[1] + 4); g.lineTo(S.cursor[0], S.cursor[1] + 12); g.stroke(); }
    /* day message */
    if (!S.sunOff && F.sunAlt > -5) { g.font = '600 14px Lexend, system-ui, sans-serif'; var msg = F.sunAlt > 0 ? 'Daytime: sunlight hides the stars' : 'Twilight: the sky is still too bright for most stars'; var mw = g.measureText(msg).width; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(8, 8, mw + 16, 26); g.fillStyle = '#fff'; g.fillText(msg, 16, 21); }
    readout();
  }
  function isHl(o) { return S.hl && S.hl.planet === o.n; }
  function drawMoon(g, p, r, F) {
    var el = F.moon.phaseAngle, k = Math.cos(el * R); /* 1 new, -1 full */
    /* turn the lit side toward the Sun */
    function v3(alt, az) { var c = Math.cos(alt * R); return [c * Math.sin(az * R), c * Math.cos(az * R), Math.sin(alt * R)]; }
    var vm = v3(F.moonAlt, F.moonAz), vs = v3(F.sunAlt, F.sunAz), t = [vm[0] + 0.03 * (vs[0] - vm[0]), vm[1] + 0.03 * (vs[1] - vm[1]), vm[2] + 0.03 * (vs[2] - vm[2])];
    var tl = Math.hypot(t[0], t[1], t[2]), ta = Math.asin(t[2] / tl) * D, tz = (Math.atan2(t[0], t[1]) * D + 360) % 360, q = proj(ta, tz, true);
    var ang = q ? Math.atan2(q[1] - p[1], q[0] - p[0]) : 0;
    g.save(); g.translate(p[0], p[1]); g.rotate(ang);
    g.fillStyle = '#3a3f52'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    if (k < 0.995) {
      g.fillStyle = '#f2efe4'; g.beginPath(); g.moveTo(0, -r);
      g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, false); /* lit half on the +x side, toward the Sun */
      g.ellipse(0, 0, Math.max(0.01, Math.abs(k) * r), r, 0, Math.PI / 2, -Math.PI / 2, k > 0); /* crescent: bulges toward lit side */
      g.closePath(); g.fill();
    }
    g.restore();
  }
  function targetPoint(tg) {
    if (!F) return null;
    var h = null;
    if (tg.star) { var s = BYNAME[tg.star]; h = A.altAz(s[0], s[1], F.lst); }
    else if (tg.con) { h = A.altAz(CENT[tg.con][0], CENT[tg.con][1], F.lst); }
    else if (tg.cluster) { var c = NS.CLUSTER[tg.cluster]; h = A.altAz(c.ra, c.dec, F.lst); }
    else if (tg.planet) { var o = F.pl.filter(function (x) { return x.n === tg.planet; })[0]; h = [o.alt, o.az]; }
    else if (tg.aster) { var sv = [0, 0, 0]; NS.ASTER[tg.aster].stars.forEach(function (n) { var v = vec(BYNAME[n][0], BYNAME[n][1]); sv[0] += v[0]; sv[1] += v[1]; sv[2] += v[2]; }); var u = unvec(sv); h = A.altAz(u[0], u[1], F.lst); }
    if (!h) return null; var p = proj(h[0], h[1]); return p ? [p[0], p[1], h[0], h[1]] : null;
  }
  function drawHighlight(g, label) {
    var tg = S.hl, p = targetPoint(tg); if (!p) return;
    var name = tgName(tg);
    if (tg.star || tg.planet || tg.cluster) { g.strokeStyle = '#ffcf4a'; g.lineWidth = 2.5; g.beginPath(); g.arc(p[0], p[1], tg.cluster ? 20 : 13, 0, 7); g.stroke(); label(name, p[0] + 16, p[1] - 14, '#ffe39a'); }
    else label(name, p[0] - 30, p[1] - 4, '#ffe39a');
  }
  function tgName(tg) { return tg.star ? tg.star : tg.planet ? tg.planet : tg.con ? CONS[tg.con].n : tg.cluster ? 'Pleiades' : NS.ASTER[tg.aster].n.replace(/^the /, '').replace(/^./, function (c) { return c.toUpperCase(); }); }

  /* ---------- readout and side panel ---------- */
  var DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function clock(min) { var m = ((min % 1440) + 1440) % 1440, h = Math.floor(m / 60), mi = Math.round(m % 60); if (mi === 60) { mi = 0; h = (h + 1) % 24; } return ((h + 11) % 12 + 1) + ':' + (mi < 10 ? '0' : '') + mi + (h < 12 ? ' a.m.' : ' p.m.'); }
  function dateLabel(off) { var t = new Date(Date.UTC(S.y, S.m, S.d + (off || 0))); return DOW[t.getUTCDay()] + ', ' + MON[t.getUTCMonth()] + ' ' + t.getUTCDate() + ', ' + t.getUTCFullYear(); }
  function moonEmoji(el) { var i = Math.round(el / 45) % 8; return ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'][i]; }
  function moonName(el) { var n = ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous', 'Third quarter', 'Waning crescent']; return n[Math.round(el / 45) % 8]; }
  function readout() {
    var nextDay = S.min >= 1440;
    $('tlab').textContent = clock(S.min) + (nextDay ? ' (next morning, ' + dateLabel(1).replace(/, \d{4}$/, '') + ')' : '');
    $('tslider').value = Math.round(S.min - 720);
    var dv = S.y + '-' + String(S.m + 1).padStart(2, '0') + '-' + String(S.d).padStart(2, '0'); if ($('date').value !== dv) $('date').value = dv;
    var sa = F.sunAlt, sky = S.sunOff ? 'Sunlight hidden' : sa > 0 ? 'Day' : sa > -6 ? 'Twilight (sunset glow)' : sa > -12 ? 'Twilight' : sa > -18 ? 'Almost dark' : 'Dark night';
    $('ro').innerHTML = '<b>' + esc(dateLabel()) + '</b> · ' + esc(clock(S.min)) + ' Oklahoma time<br>' + esc(sky) + ' · Sun ' + Math.abs(Math.round(sa)) + '° ' + (sa < 0 ? 'below' : 'above') + ' the horizon<br>' + moonEmoji(F.moon.phaseAngle) + ' ' + moonName(F.moon.phaseAngle) + ' (' + Math.round(F.moon.lit * 100) + '% lit), ' + (F.moonAlt > 0 ? 'up in the ' + dirName(F.moonAz) : 'below the horizon') + '<br>Looking ' + (S.dome ? 'at the whole sky' : dirName(S.az) + ', ' + Math.round(S.alt) + '° up');
    orbit();
    document.querySelectorAll('#looks button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === 'up' ? S.dome : (!S.dome && LOOK[b.dataset.l] === Math.round(S.az) % 360))); });
    [['tLines', 'lines'], ['tNames', 'names'], ['tEcl', 'ecl'], ['tTrails', 'trails'], ['tSun', 'sunOff'], ['tGround', 'ground']].forEach(function (a) { var b = $(a[0]); b.setAttribute('aria-pressed', String(a[1] === 'ground' ? !S.ground : S[a[1]])); });
    $('tNames').disabled = S.namesLock;
    $('play').textContent = S.playing ? '⏸ Pause' : '▶ Play the night';
  }
  function orbit() {
    var sunLon = F.sun.lon, eLon = (sunLon + 180) % 360, cxo = 120, cyo = 120;
    function pt(r, lon) { return [cxo + r * Math.cos(lon * R), cyo - r * Math.sin(lon * R)]; }
    var h = '<svg viewBox="0 0 240 240" role="img" aria-label="Orbit map: Earth\'s place around the Sun today and the constellations behind the Sun and in the midnight sky">';
    h += '<circle cx="120" cy="120" r="72" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="3 4"/>';
    var mid = zodiacAt(eLon), behind = zodiacAt(sunLon);
    NS.ZODIAC.forEach(function (k) { var p = pt(103, ZLON[k]); var c = k === mid ? '#f2b632' : k === behind ? '#ff8a5c' : 'currentColor'; h += '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" font-size="' + (k === mid || k === behind ? 12 : 10) + '" font-weight="' + (k === mid || k === behind ? 700 : 400) + '" fill="' + c + '" fill-opacity="' + (k === mid || k === behind ? 1 : 0.65) + '">' + esc(CONS[k].n.split(' ')[0]) + '</text>'; });
    var e = pt(72, eLon), far = pt(92, eLon);
    h += '<line x1="' + e[0].toFixed(1) + '" y1="' + e[1].toFixed(1) + '" x2="' + far[0].toFixed(1) + '" y2="' + far[1].toFixed(1) + '" stroke="#f2b632" stroke-width="2.5" marker-end="url(#ah)"/>';
    h += '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#f2b632"/></marker></defs>';
    h += '<circle cx="120" cy="120" r="13" fill="#ffd34d"/><text x="120" y="121" text-anchor="middle" dominant-baseline="middle" font-size="10" font-weight="700" fill="#5a3b00">Sun</text>';
    h += '<circle cx="' + e[0].toFixed(1) + '" cy="' + e[1].toFixed(1) + '" r="7" fill="#3d8bfd" stroke="#fff" stroke-width="1.5"/>';
    h += '</svg>';
    $('orbit').innerHTML = h;
    $('orbitTx').innerHTML = 'The Sun is in front of <b style="color:#e8743f">' + esc(CONS[behind].n) + '</b>, so it is up in the daytime. The <b style="color:#c48a00">gold arrow</b> points to the midnight sky: <b>' + esc(CONS[mid].n) + '</b> is highest around midnight.';
  }
  function info(o) {
    var t = '', where = '';
    if (o.alt !== undefined) where = '<p class="k">' + (o.alt >= 0 ? Math.round(o.alt) + '° above the horizon, toward the ' + dirName(o.az) : Math.round(-o.alt) + '° below the horizon, toward the ' + dirName(o.az)) + '</p>';
    if (o.t === 'planet') { var pd = NS.PLANET[o.n]; t = '<h3>' + pd[0] + ' ' + esc(o.n) + ' <span class="k">planet</span></h3><p>' + esc(pd[2]) + '</p><p class="k">' + (o.o.p.dist).toFixed(2) + ' AU from Earth tonight (' + Math.round(o.o.p.dist * 8.3) + ' light-minutes). Brightness ' + o.o.p.mag.toFixed(1) + '.</p>'; }
    else if (o.t === 'moon') t = '<h3>' + moonEmoji(F.moon.phaseAngle) + ' The Moon</h3><p>' + esc(moonName(F.moon.phaseAngle)) + ', ' + Math.round(F.moon.lit * 100) + '% lit. The Moon shines by reflecting sunlight. <a href="/virtual-labs/moon-phases/">Moon Phases lab</a></p>';
    else if (o.t === 'sun') t = '<h3>☀️ The Sun</h3><p>Our closest star, only about 8 light-minutes away. Never look straight at it. <a href="/sun-and-stars/">The Sun & Other Stars</a></p>';
    else if (o.t === 'cluster') { var c = NS.CLUSTER[o.n]; t = '<h3>✨ ' + esc(c.n.replace(/^the /, 'The ')) + '</h3><p>' + esc(c.f) + '</p>'; }
    else if (o.t === 'star') {
      var nm = o.n, st = NS.STAR[nm], con = conOfStar(o.s);
      t = '<h3>⭐ ' + esc(nm || 'A star') + (con ? ' <span class="k">in ' + esc(CONS[con].n) + '</span>' : '') + '</h3>';
      if (st) t += '<p>' + esc(st[2]) + '</p><p class="k">About ' + st[0].toLocaleString() + ' light-years away · ' + esc(st[1]) + '</p>';
      else t += '<p class="k">Brightness ' + o.s[2].toFixed(1) + ' (smaller numbers are brighter).</p>';
    } else if (o.t === 'con') { var cd = NS.CON[o.n]; t = '<h3>✦ ' + esc(cd[0]) + ' <span class="k">' + esc(cd[1]) + '</span></h3><p>' + esc(cd[2]) + '</p>'; }
    $('info').innerHTML = t + where;
  }
  function conOfStar(s) { var best = null; Object.keys(CONS).forEach(function (k) { CONS[k].l.forEach(function (line) { line.forEach(function (p) { if (Math.abs(p[0] - s[0]) < 0.08 && Math.abs(p[1] - s[1]) < 0.08) best = k; }); }); }); return best; }

  /* ---------- picking ---------- */
  function segDist(x, y, s) { var dx = s[2] - s[0], dy = s[3] - s[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / l)) : 0; return Math.hypot(x - s[0] - t * dx, y - s[1] - t * dy); }
  var TOL = matchMedia('(pointer: coarse)').matches ? 22 : 15;
  function pick(x, y) {
    var best = null, bd = 1e9;
    drawn.pts.forEach(function (o) {
      var d = Math.hypot(o.x - x, o.y - y), lim = o.t === 'cluster' ? o.rr : o.t === 'star' ? (o.n ? TOL : TOL * 0.7) : TOL + 4;
      var pri = o.t === 'star' ? (o.n ? 2 : 6) : o.t === 'cluster' ? 3 : 0;
      if (d < lim && d + pri < bd) { bd = d + pri; best = o; }
    });
    if (best && best.t === 'star' && !best.n) { var con = conNear(x, y); if (con) return { t: 'con', n: con, alt: best.alt, az: best.az, star: best }; }
    if (best) return best;
    var c = conNear(x, y); if (c) { var aa = unproj(x, y); return { t: 'con', n: c, alt: aa[0], az: aa[1] }; }
    return null;
  }
  function conNear(x, y) { var best = null, bd = TOL - 2; Object.keys(drawn.segs).forEach(function (k) { drawn.segs[k].forEach(function (s) { var d = segDist(x, y, s); if (d < bd) { bd = d; best = k; } }); }); return best; }
  function hits(x, y, tg) {
    var tol = TOL + 3;
    if (tg.con) { if ((drawn.segs[tg.con] || []).some(function (s) { return segDist(x, y, s) < tol; })) return true; var o = pick(x, y); return !!(o && o.t === 'star' && conOfStar(o.s) === tg.con); }
    if (tg.aster) return (drawn.aster[tg.aster] || []).some(function (s) { return segDist(x, y, s) < tol; });
    var p = targetPoint(tg); if (!p) return false;
    if (tg.planet || tg.star) { var hp = tg.planet ? drawn.pts.some(function (o) { return o.t === 'planet' && o.n === tg.planet; }) : true; if (!hp) return false; if (tg.star) { var h = A.altAz(BYNAME[tg.star][0], BYNAME[tg.star][1], F.lst); if (hidden(h[0], h[1])) return false; } }
    var r = tg.cluster ? Math.max(20, NS.CLUSTER[tg.cluster].r * pxPerDeg() + 6) : tol;
    return Math.hypot(p[0] - x, p[1] - y) < r;
  }
  function pickName(o) { if (!o) return 'empty sky'; if (o.t === 'con') return CONS[o.n].n; if (o.t === 'star') { var c = conOfStar(o.s); return o.n ? o.n + (c ? ' in ' + CONS[c].n : '') : (c ? 'a star in ' + CONS[c].n : 'a faint star'); } if (o.t === 'cluster') return 'the Pleiades'; return o.n === 'Moon' ? 'the Moon' : o.n === 'Sun' ? 'the Sun' : o.n; }

  /* ---------- input ---------- */
  var down = null;
  cv.addEventListener('pointerdown', function (e) { down = { x: e.offsetX, y: e.offsetY, az: S.az, alt: S.alt, moved: false, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} S.cursor = null; });
  cv.addEventListener('pointermove', function (e) {
    if (!down) return; var dx = e.offsetX - down.x, dy = e.offsetY - down.y;
    if (Math.hypot(dx, dy) > 6) down.moved = true;
    if (down.moved && !S.lock && !S.dome) { var k = pxPerDeg(); S.az = ((down.az - dx / k) % 360 + 360) % 360; S.alt = Math.max(3, Math.min(85, down.alt + dy / k)); draw(); }
  });
  cv.addEventListener('pointerup', function (e) { if (!down) return; var d = down; down = null; if (!d.moved) click(e.offsetX, e.offsetY); });
  cv.addEventListener('pointercancel', function () { down = null; });
  cv.addEventListener('keydown', function (e) {
    var k = e.key; if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' '].indexOf(k) < 0) return; e.preventDefault();
    if (e.shiftKey && !S.lock && !S.dome) { if (k === 'ArrowLeft') S.az = (S.az + 350) % 360; if (k === 'ArrowRight') S.az = (S.az + 10) % 360; if (k === 'ArrowUp') S.alt = Math.min(85, S.alt + 5); if (k === 'ArrowDown') S.alt = Math.max(3, S.alt - 5); draw(); return; }
    if (!S.cursor) S.cursor = [W / 2, H / 2];
    var st = 12; if (k === 'ArrowLeft') S.cursor[0] = Math.max(0, S.cursor[0] - st); if (k === 'ArrowRight') S.cursor[0] = Math.min(W, S.cursor[0] + st); if (k === 'ArrowUp') S.cursor[1] = Math.max(0, S.cursor[1] - st); if (k === 'ArrowDown') S.cursor[1] = Math.min(H, S.cursor[1] + st);
    if (k === 'Enter' || k === ' ') { click(S.cursor[0], S.cursor[1]); return; }
    var o = pick(S.cursor[0], S.cursor[1]); $('cursorTx').textContent = o ? 'Pointing at ' + pickName(o) : '';
    draw();
  });
  cv.addEventListener('blur', function () { S.cursor = null; $('cursorTx').textContent = ''; draw(); });
  function click(x, y) {
    if (cur && stepHandlesClick(x, y)) return;
    var o = pick(x, y);
    if (o) { S.sel = { alt: o.alt, az: o.az }; info(o); say(pickName(o)); if (cur) stepPicked(o); } else { S.sel = null; $('info').innerHTML = '<p class="k">Empty sky. Tap a star, planet or constellation line.</p>'; }
    draw();
  }

  /* ---------- controls ---------- */
  function setTime(min) { S.min = Math.max(720, Math.min(2160, min)); S.hours[Math.floor(S.min / 60)] = 1; afterChange(); }
  function afterChange() { draw(); if (cur) checkDo(); }
  $('tslider').addEventListener('input', function () { S.trailFrom = null; setTime(720 + Number(this.value)); });
  $('date').addEventListener('change', function () { var v = this.value.split('-').map(Number); if (v.length === 3 && v[0] > 1800 && v[0] < 2050) { S.y = v[0]; S.m = v[1] - 1; S.d = v[2]; S.trailFrom = null; afterChange(); } });
  function stepDay(n) { var t = new Date(Date.UTC(S.y, S.m, S.d + n)); S.y = t.getUTCFullYear(); S.m = t.getUTCMonth(); S.d = t.getUTCDate(); S.trailFrom = null; afterChange(); }
  $('dPrev').onclick = function () { stepDay(-1); }; $('dNext').onclick = function () { stepDay(1); };
  $('mPrev').onclick = function () { stepDay(-30); }; $('mNext').onclick = function () { stepDay(30); };
  var raf = null, last = 0;
  function tick(ts) {
    if (!S.playing) return; var dt = last ? Math.min(100, ts - last) : 16; last = ts;
    var add = dt * 0.09; S.min += add; S.playedMin += add; S.hours[Math.floor(S.min / 60)] = 1;
    if (S.min >= 2160) { S.min = 2160; S.playing = false; }
    draw(); if (cur) checkDo(); raf = requestAnimationFrame(tick);
  }
  $('play').onclick = function () { S.playing = !S.playing; if (S.playing) { if (S.min >= 2150) S.min = 17 * 60; if (S.trailFrom === null || S.trailFrom > S.min) S.trailFrom = S.min; last = 0; raf = requestAnimationFrame(tick); } else readout(); };
  document.querySelectorAll('#looks button').forEach(function (b) { b.onclick = function () { if (S.lock) return; if (b.dataset.l === 'up') { S.dome = !S.dome; resize(); return; } S.dome = false; S.az = LOOK[b.dataset.l]; S.alt = Math.min(S.alt, 40); resize(); }; });
  $('zin').onclick = function () { if (!S.dome) { S.fov = Math.max(40, S.fov - 20); draw(); } };
  $('zout').onclick = function () { if (!S.dome) { S.fov = Math.min(150, S.fov + 20); draw(); } };
  [['tLines', 'lines'], ['tNames', 'names'], ['tEcl', 'ecl'], ['tTrails', 'trails'], ['tSun', 'sunOff'], ['tGround', 'ground']].forEach(function (a) { $(a[0]).onclick = function () { if (a[1] === 'names' && S.namesLock) return; S[a[1]] = !S[a[1]]; if (a[1] === 'trails' && S.trails && S.trailFrom === null) S.trailFrom = S.min; draw(); }; });
  $('now').onclick = function () { goNow(); };
  function goNow() { var lp = A.localParts(Date.now()), min = lp.h * 60 + lp.mi; if (min < 720) { var t = new Date(Date.UTC(lp.y, lp.m, lp.d - 1)); S.y = t.getUTCFullYear(); S.m = t.getUTCMonth(); S.d = t.getUTCDate(); S.min = min + 1440; } else { S.y = lp.y; S.m = lp.m; S.d = lp.d; S.min = min; } S.trailFrom = null; afterChange(); }
  addEventListener('resize', function () { clearTimeout(resize.t); resize.t = setTimeout(resize, 120); });

  function applyView(v) {
    v = v || {};
    if (v.y) S.y = v.y; if (v.m) S.m = v.m - 1; if (v.d) S.d = v.d;
    if (v.t) { var hm = v.t.split(':').map(Number); S.min = hm[0] * 60 + hm[1]; }
    if (v.look === 'up') S.dome = true; else if (v.look) { S.dome = false; S.az = LOOK[v.look]; S.alt = v.alt || (W && H / W > 0.7 ? 35 : 25); }
    else if (v.alt) S.alt = v.alt;
    if (v.fov) S.fov = v.fov;
    ['lines', 'ecl', 'trails'].forEach(function (k) { if (v[k] !== undefined) S[k] = v[k]; });
    if (v.trails) S.trailFrom = null;
    S.lock = !!v.lock; $('ctl').hidden = S.lock;
    S.sel = null; S.pulse = null;
  }

  /* ---------- menu ---------- */
  function menu(fromBack) {
    cur = null; S.lock = false; S.namesLock = false; S.hl = null; S.pulse = null; $('ctl').hidden = false;
    var h = '<h2>Choose a mission</h2><p>Explore the real night sky over Marble City, Oklahoma. Every star and planet is in the right place for the date and time you pick.</p><div class="chaps">';
    h += '<button type="button" data-ch="explore" class="next"><span class="e">🔭</span><b>Explore tonight\'s sky</b><small>Start with the sky right now. Pick any date and time, play the night, and tap anything to learn about it.</small></button>';
    NS.CH.forEach(function (c, i) { var st = P.stars[c.id] || 0; h += '<button type="button" data-ch="' + i + '"><span class="e">' + c.e + '</span><b>' + (i + 1) + '. ' + esc(c.n) + '</b><small>' + esc(c.s) + '</small><small class="stars" aria-label="' + st + ' of 3 stars">' + (st ? '★'.repeat(st) + '☆'.repeat(3 - st) : 'Not played yet') + '</small><small>' + esc(c.std) + '</small></button>'; });
    h += '</div>';
    $('mission').innerHTML = h;
    $('mission').querySelectorAll('[data-ch]').forEach(function (b) { b.onclick = function () { if (b.dataset.ch === 'explore') explore(); else start(Number(b.dataset.ch)); }; });
    if (fromBack === true) $('mission').focus({ preventScroll: false });
  }
  function explore() {
    cur = null; S.namesLock = false; S.names = true; S.lock = false; $('ctl').hidden = false; S.hl = null; S.dome = false; S.az = 180; S.alt = (W && H / W > 0.7) ? 40 : 30; S.fov = 120;
    goNow(); var dayNote = '';
    F = frameData();
    if (F.sunAlt > -6) { var lp = A.localParts(Date.now()); S.y = lp.y; S.m = lp.m; S.d = lp.d; S.min = 20 * 60; dayNote = ' It is still light out, so the sky below shows tonight at 8:00 p.m.'; }
    $('info').innerHTML = '<p class="k">Tap a star, planet or constellation line to learn about it.</p>';
    var tp = tonightPlanets();
    $('mission').innerHTML = '<div class="row" style="justify-content:space-between"><h2>🔭 Explore</h2><button type="button" class="g" id="back">← Missions</button></div><p>This is the sky over Marble City right now. Drag to look around, move the time slider, or pick another date. Tap anything to learn about it. Try <b>Hide the sunlight</b> in the daytime to see the stars that are still up there.' + dayNote + '</p><p class="k" id="tp">' + tp + '</p>';
    $('back').onclick = function () { menu(true); }; draw();
  }
  function tonightPlanets() {
    var lp = A.localParts(Date.now()); var out = [];
    [[20 * 60, 'this evening (8 p.m.)'], [29 * 60 + 30, 'before dawn (5:30 a.m.)']].forEach(function (w) {
      var base = lp.h < 12 && w[0] < 1440 ? -1 : 0, jd = A.jd(A.localToUTC(lp.y, lp.m, lp.d + base, w[0])), lst = A.lst(jd), su = A.sun(jd), sa = A.altAz(su.ra, su.dec, lst)[0];
      var v = A.PLANETS.filter(function (n) { var p = A.planet(n, jd), h = A.altAz(p.ra, p.dec, lst); return h[0] > 6 && sa < -5; }).map(function (n) { var p = A.planet(n, jd), h = A.altAz(p.ra, p.dec, lst); return n + ' (' + dirName(h[1]) + ')'; });
      out.push((v.length ? v.join(', ') : 'no bright planets') + ' ' + w[1]);
    });
    return '🪐 Planets to look for: ' + esc(out.join('; ')) + '.';
  }

  /* ---------- missions ---------- */
  function start(i) {
    cur = { ch: i, i: 0, first: {}, qn: 0, qc: 0, wrong: 0, done: false };
    S.names = false; S.lines = true; S.ecl = false; S.trails = false; S.sunOff = false; S.ground = true; S.playing = false; S.hl = null;
    step();
  }
  function grade(tag, ok, std) { if (cur.first[tag] !== undefined) return; cur.first[tag] = ok; GS.answer(std || '', ok); cur.qn++; if (ok) cur.qc++; }
  function head(c, s) { return '<div class="row" style="justify-content:space-between;margin-top:0"><span class="k">' + c.e + ' ' + esc(c.n) + ' · step ' + (cur.i + 1) + ' of ' + c.steps.length + '</span><button type="button" class="g" id="back">← Missions</button></div>'; }
  function step() {
    var c = NS.CH[cur.ch], s = c.steps[cur.i];
    if (!s) return finish();
    S.hl = null; S.pulse = null; cur.wrong = 0; cur.ok = false; S.playedMin = 0; S.hours = {}; cur.marsSeen = false;
    $('info').innerHTML = '<p class="k">Tap a star, planet or constellation line to learn about it.</p>';
    applyView(s.v);
    S.namesLock = s.k === 'find'; if (s.k === 'find') S.names = false;
    if (s.v && s.v.names === false) { S.names = false; }
    if (s.k === 'q' && s.v && s.v.lock) S.namesLock = true;
    var h = head(c, s), tag = c.id + ':' + cur.i;
    if (s.k === 'info') h += '<p class="nar">' + esc(s.tx) + '</p><div class="row end"><button type="button" id="go">Next →</button></div>';
    if (s.k === 'find') h += '<h2>🔎 ' + esc(s.p) + '</h2><p class="k">Tap it in the sky. Drag to look around.</p><div id="fb" aria-live="polite"></div><div class="row"><button type="button" class="g" id="hint">💡 Hint</button><button type="button" class="g" id="show" hidden>👀 Show me</button><button type="button" id="go" hidden>Next →</button></div>';
    if (s.k === 'q') { var opts = shuffle(s.q[1].map(function (t, j) { return [t, j === 0]; })); h += '<h2>' + esc(s.q[0]) + '</h2><div class="opts" id="opts">' + opts.map(function (o, j) { return '<button type="button" data-ok="' + (o[1] ? 1 : 0) + '">' + esc(o[0]) + '</button>'; }).join('') + '</div><div id="fb" aria-live="polite"></div><div class="row end"><button type="button" id="go" hidden>Next →</button></div>'; }
    if (s.k === 'do') h += '<h2>🛠️ ' + esc(s.p) + '</h2><p class="hint" id="need"></p><div class="row end"><button type="button" id="go" disabled>Done →</button></div>';
    if (s.k === 'table') { cur.tab = {}; h += '<h2>📋 ' + esc(s.p) + '</h2><div class="mchips" id="tab">' + s.months.map(function (m) { return '<button type="button" class="g mbtn" data-m="' + m + '" aria-pressed="false"><b>' + MON[m - 1] + ' 15</b><small class="mk">not checked</small></button>'; }).join('') + '</div><div id="tpick" class="tpick" hidden><span id="tq"></span> <button type="button" class="g ans" data-v="1">Orion is up</button><button type="button" class="g ans" data-v="0">Not up</button></div><div id="fb" aria-live="polite"></div><div class="row end"><button type="button" id="check" disabled>Check my table</button><button type="button" id="go" hidden>Next →</button></div>'; }
    if (s.k === 'sun') h += '<h2>☀️ ' + esc(s.p) + '</h2><div class="sunbox"><label for="sd">Distance from Earth: <b id="sdl"></b></label><input type="range" id="sd" min="0" max="1000" value="0"><canvas id="sunc" width="600" height="150" aria-hidden="true"></canvas><p id="sdt" aria-live="polite"></p></div><div class="row end"><button type="button" id="go" disabled>Next →</button></div>';
    $('mission').innerHTML = h;
    $('back').onclick = function () { if (confirmLeave()) menu(true); };
    var go = $('go'); if (go) go.onclick = function () { cur.i++; step(); };
    if (s.k === 'find') {
      $('hint').onclick = function () { $('fb').innerHTML = '<div class="fb">💡 ' + esc(s.hint) + '</div>'; };
      $('show').onclick = function () { grade(tag, false, s.std); panTo(s.tg); S.pulse = s.tg; pulseLoop(); $('fb').innerHTML = '<div class="fb">👀 Look at the gold ring, then tap it.</div>'; };
    }
    if (s.k === 'q') $('opts').querySelectorAll('button').forEach(function (b) { b.onclick = function () { answer(b, s, tag); }; });
    if (s.k === 'table') setupTable(s, tag);
    if (s.k === 'sun') setupSun();
    if (s.k === 'do') checkDo();
    draw(); say(s.p || s.tx || (s.q && s.q[0]) || '');
    var mt = $('mission').getBoundingClientRect().top; if (mt < 0) $('mission').scrollIntoView({ block: 'start' });
  }
  function confirmLeave() { return !cur || cur.i === 0 || confirm('Leave this mission? Your progress in it will be lost.'); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function answer(b, s, tag) {
    if (b.disabled) return; var ok = b.dataset.ok === '1'; grade(tag, ok, s.std);
    if (ok) { b.classList.add('ok'); $('opts').querySelectorAll('button').forEach(function (x) { x.disabled = true; }); $('fb').innerHTML = '<div class="fb ok"><b class="okt">✔ Right.</b> ' + esc(s.q[2]) + '</div>'; $('go').hidden = false; $('go').focus(); say('Right. ' + s.q[2]); }
    else { b.classList.add('no', 'shake'); b.disabled = true; $('fb').innerHTML = '<div class="fb no"><b class="not">Not quite.</b> Try another answer.</div>'; say('Not quite. Try another answer.'); }
  }
  function stepHandlesClick(x, y) {
    var s = NS.CH[cur.ch].steps[cur.i]; if (!s || s.k !== 'find' || cur.ok) return false;
    var tag = NS.CH[cur.ch].id + ':' + cur.i;
    if (hits(x, y, s.tg)) {
      cur.ok = true; grade(tag, cur.wrong < 2 && cur.first[tag] === undefined, s.std);
      S.hl = s.tg; S.pulse = null; var nm = tgName(s.tg);
      var fact = s.tg.con ? NS.CON[s.tg.con][2] : s.tg.star ? (NS.STAR[s.tg.star] || [0, 0, ''])[2] : s.tg.planet ? NS.PLANET[s.tg.planet][2] : s.tg.cluster ? NS.CLUSTER[s.tg.cluster].f : (s.tg.aster === 'dipper' ? 'The Big Dipper is not a whole constellation. It is part of Ursa Major, the Great Bear.' : 'Vega, Deneb and Altair belong to three different constellations: Lyra, Cygnus and Aquila.');
      var nmF = s.tg.aster ? NS.ASTER[s.tg.aster].n : s.tg.cluster ? NS.CLUSTER[s.tg.cluster].n : nm;
      $('fb').innerHTML = '<div class="fb ok"><b class="okt">✔ You found ' + esc(nmF) + '!</b> ' + esc(fact) + '</div>';
      $('hint').hidden = true; $('show').hidden = true; $('go').hidden = false; $('go').focus();
      var tp = targetPoint(s.tg); if (tp) { S.sel = null; } say('You found ' + nmF + '. ' + fact);
      draw(); return true;
    }
    var o = pick(x, y); cur.wrong++;
    $('fb').innerHTML = '<div class="fb no"><b class="not">That is ' + esc(pickName(o)) + '.</b> Keep looking.' + (cur.wrong >= 2 ? ' Try the hint, or press Show me.' : '') + '</div>';
    if (cur.wrong >= 2) $('show').hidden = false;
    if (o) { S.sel = { alt: o.alt, az: o.az }; info(o); }
    say('That is ' + pickName(o) + '. Keep looking.'); draw(); return true;
  }
  function stepPicked(o) { if (o.t === 'planet' && o.n === 'Mars') { cur.marsSeen = true; checkDo(); } }
  function panTo(tg) {
    if (S.dome) return; var p = targetPoint(tg), h;
    if (p) h = [p[2], p[3]]; else { S.dome = false; setBasis(); var t2 = targetPoint(tg); if (!t2) { S.dome = true; resize(); return; } h = [t2[2], t2[3]]; }
    S.az = h[1]; S.alt = Math.max(15, Math.min(70, h[0])); draw();
  }
  function pulseLoop() { if (!S.pulse) return; draw(); requestAnimationFrame(function () { setTimeout(pulseLoop, 40); }); }
  function checkDo() {
    if (!cur) return; var s = NS.CH[cur.ch].steps[cur.i]; if (!s || s.k !== 'do') return;
    var ok = false, need = '';
    if (s.need === 'played') { ok = S.playedMin >= 150; need = ok ? 'Nice. The stars drew their circles.' : 'Keep playing: ' + Math.max(0, Math.round((150 - S.playedMin) / 60 * 10) / 10) + ' more hours of sky time.'; }
    if (s.need === 'scanned') { var n = Object.keys(S.hours).length; ok = n >= 8; need = ok ? 'Good, you checked the whole night.' : 'Hours of the night checked: ' + n + ' of 8. Move the time slider or press Play.'; }
    if (s.need === 'febmatch') { var ref = A.lst(A.jd(A.localToUTC(2027, 0, 15, 21 * 60))), dl = Math.abs(((F.lst - ref + 540) % 360) - 180); var feb = S.m === 1 && S.d === 15; ok = feb && dl < 6; need = !feb ? 'First set the date to February 15.' : ok ? 'It matches! Look at the clock.' : 'Now slide the time until the stars are back in the same places (' + (((F.lst - ref + 540) % 360) - 180 > 0 ? 'try earlier' : 'try later') + ').'; }
    if (s.need === 'aprmars') { var apr = S.y === 2027 && S.m === 3 && S.d >= 8 && S.d <= 12; ok = apr && cur.marsSeen; need = !apr ? 'Set the date to April 10, 2027.' : ok ? 'Found Mars. Compare where it sits among Leo\'s stars now.' : 'Now find Mars and tap it. Make sure it is night (about 9:00 p.m.).'; if (!apr) cur.marsSeen = false; }
    var el = $('need'); if (el) { el.textContent = need; el.className = 'hint' + (ok ? ' ok' : ''); }
    var g = $('go'); if (g && g.disabled && ok) { g.disabled = false; say(need); }
  }
  function orionUp(m) {
    var jd = A.jd(A.localToUTC(2027, m - 1, 15, 21 * 60)), lst = A.lst(jd), a = BYNAME.Alnilam, h = A.altAz(a[0], a[1], lst), su = A.sun(jd), sa = A.altAz(su.ra, su.dec, lst)[0];
    return h[0] > 5 && sa < -12;
  }
  function setupTable(s, tag) {
    S.dome = true; resize(); var sel = null, locked = false;
    function chip(m) { return $('tab').querySelector('[data-m="' + m + '"]'); }
    function paint() { s.months.forEach(function (m) { var c = chip(m); if (!locked) c.querySelector('.mk').textContent = cur.tab[m] === undefined ? 'not checked' : cur.tab[m] ? 'Orion is up' : 'not up'; c.setAttribute('aria-pressed', String(m === sel)); });
      $('tpick').querySelectorAll('.ans').forEach(function (b) { b.setAttribute('aria-pressed', String(sel !== null && cur.tab[sel] !== undefined && (b.dataset.v === '1') === cur.tab[sel])); });
      $('check').disabled = Object.keys(cur.tab).length < s.months.length; }
    s.months.forEach(function (m) { chip(m).onclick = function () { if (locked) return; sel = m; S.y = 2027; S.m = m - 1; S.d = 15; S.min = 21 * 60; $('tpick').hidden = false; $('tq').textContent = MON[m - 1] + ' 15 at 9:00 p.m.: is Orion up in a dark sky?'; paint(); draw(); say(MON[m - 1] + ' 15, 9:00 p.m. The whole sky is shown below.'); }; });
    $('tpick').querySelectorAll('.ans').forEach(function (b) { b.onclick = function () { if (locked || sel === null) return; cur.tab[sel] = b.dataset.v === '1'; paint(); var nx = s.months.filter(function (m) { return cur.tab[m] === undefined; })[0]; if (nx) setTimeout(function () { chip(nx).click(); }, 350); }; });
    $('check').onclick = function () {
      var right = 0; locked = true; $('tpick').hidden = true;
      s.months.forEach(function (m) { var truth = orionUp(m), ok = cur.tab[m] === truth; grade(tag + ':' + m, ok, s.std); if (ok) right++; chip(m).querySelector('.mk').innerHTML = ok ? '<b class="okt">✔ ' + (truth ? 'up' : 'not up') + '</b>' : '<b class="not">✘ ' + (truth ? 'up' : 'not up') + '</b>'; });
      $('check').hidden = true; $('go').hidden = false;
      $('fb').innerHTML = '<div class="fb ' + (right === s.months.length ? 'ok' : '') + '">' + right + ' of ' + s.months.length + ' right. Orion is up on dark evenings from about December to March, and missing from May to September. The same stars come back every year at the same time.</div>';
      say(right + ' of ' + s.months.length + ' right.');
    };
  }
  function setupSun() {
    var AU_LY = 63241, SIR = 8.6 * AU_LY, sd = $('sd'), c = $('sunc'), g = c.getContext('2d');
    function upd() {
      var f = sd.value / 1000, d = Math.pow(10, f * Math.log10(SIR)), m = -26.74 + 5 * Math.log10(d);
      $('sdl').textContent = d < 1000 ? (d < 10 ? d.toFixed(1) : Math.round(d)) + ' times Earth\'s distance now' : (d / AU_LY < 0.1 ? Math.round(d).toLocaleString() + ' times Earth\'s distance now' : (d / AU_LY).toFixed(1) + ' light-years');
      var cmp = m < -20 ? 'too bright to look at' : m < -12.7 ? 'brighter than the full Moon' : m < -4.4 ? 'brighter than Venus' : m < -1.4 ? 'brighter than Sirius' : m < 0.5 ? 'about as bright as Sirius' : 'about as bright as Polaris, the North Star';
      $('sdt').innerHTML = 'From here the Sun would look <b>' + cmp + '</b>.' + (f >= 0.999 ? ' This is how far away Sirius is.' : '');
      g.fillStyle = '#060a1a'; g.fillRect(0, 0, 600, 150);
      function dot(x, mag, lbl) { var r = Math.max(1.5, Math.min(60, 4 * Math.pow(10, -0.2 * (mag - 1)))); var gl = g.createRadialGradient(x, 70, 0, x, 70, r * 2); gl.addColorStop(0, '#fffbe6'); gl.addColorStop(0.4, 'rgba(255,240,180,.8)'); gl.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, 70, r * 2, 0, 7); g.fill(); g.fillStyle = '#cfd8ff'; g.font = '600 14px Lexend, sans-serif'; g.textAlign = 'center'; g.fillText(lbl, x, 140); }
      dot(140, m, 'The Sun'); dot(340, -1.46, 'Sirius'); dot(500, 2.0, 'Polaris');
      if (f >= 0.999) $('go').disabled = false;
    }
    sd.oninput = upd; upd();
  }
  function finish() {
    var c = NS.CH[cur.ch], pct = cur.qn ? cur.qc / cur.qn : 1, st = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : 1;
    if (!cur.done) { cur.done = true; P.stars[c.id] = Math.max(P.stars[c.id] || 0, st); saveP(); GS.run(c.n + ': ' + st + ' of 3 stars (' + cur.qc + '/' + cur.qn + ')'); }
    S.namesLock = false; S.lock = false; $('ctl').hidden = false;
    var next = NS.CH[cur.ch + 1];
    $('mission').innerHTML = '<h2>' + c.e + ' Mission complete: ' + esc(c.n) + '</h2><p class="big stars">' + '★'.repeat(st) + '☆'.repeat(3 - st) + '</p><p>' + cur.qc + ' of ' + cur.qn + ' right on the first try. ' + (st === 3 ? 'Sharp eyes, astronomer!' : 'Play it again any time for more stars.') + '</p><div class="row"><button type="button" class="g" id="again">↻ Play again</button><button type="button" class="g" id="back">← Missions</button>' + (next ? '<button type="button" id="nx">Next: ' + esc(next.n) + ' →</button>' : '') + '</div>';
    var i = cur.ch; $('again').onclick = function () { start(i); }; $('back').onclick = function () { menu(true); }; if (next) $('nx').onclick = function () { start(i + 1); };
    say('Mission complete. ' + st + ' of 3 stars.');
  }

  /* ---------- side panel links ---------- */
  $('links').innerHTML = NS.LINKS.map(function (l) { return '<li><a href="' + l[0] + '">' + esc(l[1]) + '</a></li>'; }).join('');
  window.NSKY = { S: S, draw: draw, hits: hits, targetPoint: targetPoint, pick: pick, orionUp: orionUp, frame: function () { return F; }, start: start, menu: menu, explore: explore }; /* for testing */
  menu(); goNow(); S.names = true; resize();
})();

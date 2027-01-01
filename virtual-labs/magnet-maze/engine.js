/* Magnet Maze physics. Pure code with no page parts, so it also runs in Node for the level tests.
   The board is 800 by 500 units (1 unit = 1 mm on the table). Magnets sit just under the table top,
   facing up. A steel ball is pulled by any magnet. The magnet puck's north pole faces up, so a magnet
   with N up pushes it away (like poles) and a magnet with S up pulls it in (unlike poles).
   Pull gets weaker with distance; an electromagnet's strength = coil turns / 20 x batteries. */
(function (root) {
  "use strict";
  var W = 800, H = 500, BR = 14, HGT = 30, K = 4.4e6, STATIC = 60, ROLL = 30, DAMP = 1.1, VMAX = 520, BORDER = 16;
  var ICE = 0.15, SAND = 3;

  function strength(m, st) {
    if (m.perm) return m.s || 2;
    if (!st || !st.on) return 0;
    return (m.turns || 20) / 20 * st.bat;
  }
  /* how far a magnet can start a resting steel ball moving (for the faint reach ring) */
  function reach(s) {
    if (s <= 0) return 0;
    var lo = 0, hi = 2000;
    for (var i = 0; i < 40; i++) { var d = (lo + hi) / 2, a = K * s * d / Math.pow(d * d + HGT * HGT, 1.5); if (a > STATIC) lo = d; else hi = d; }
    return lo;
  }

  function make(lv) {
    var w = {
      lv: lv, t: 0, used: 0, status: "ready", msg: "",
      ball: { x: lv.start[0], y: lv.start[1], vx: 0, vy: 0 },
      mags: lv.mags.map(function (m) { return { on: !!m.perm, bat: m.bat || 1, pole: m.pole || "N" }; }),
      got: lv.bolts.map(function () { return false; }),
      door: (lv.doors || []).map(function () { return 0; }), /* 0 = shut .. 1 = open */
      walls: [[0, 0, W, BORDER], [0, H - BORDER, W, BORDER], [0, 0, BORDER, H], [W - BORDER, 0, BORDER, H]].concat(lv.walls || [])
    };
    return w;
  }
  function idx(w, id) { for (var i = 0; i < w.lv.mags.length; i++) if (w.lv.mags[i].id === id) return i; return -1; }

  /* magnetic pull on the ball per unit mass: [ax, ay] */
  function accel(w, x, y) {
    var ax = 0, ay = 0, lv = w.lv;
    for (var i = 0; i < lv.mags.length; i++) {
      var m = lv.mags[i], st = w.mags[i], s = strength(m, st); if (!s) continue;
      var dx = m.x - x, dy = m.y - y, f = K * s / Math.pow(dx * dx + dy * dy + HGT * HGT, 1.5);
      var sign = 1;
      if (lv.ball === "puck") sign = (m.perm ? m.pole : st.pole) === "N" ? -1 : 1;
      ax += sign * f * dx; ay += sign * f * dy;
    }
    return [ax, ay];
  }
  /* magnetic field direction at a point (for the compass needles): away from N-up magnets, toward S-up */
  function field(w, x, y) {
    var bx = 0, by = 0, lv = w.lv;
    for (var i = 0; i < lv.mags.length; i++) {
      var m = lv.mags[i], st = w.mags[i], s = strength(m, st); if (!s) continue;
      var dx = x - m.x, dy = y - m.y, f = s / Math.pow(dx * dx + dy * dy + HGT * HGT, 1.5);
      var p = m.perm ? m.pole : st.pole, sign = p === "N" ? 1 : -1;
      bx += sign * f * dx; by += sign * f * dy;
    }
    return [bx, by];
  }
  function fric(w, x, y) {
    var lv = w.lv, r;
    for (var i = 0; lv.ice && i < lv.ice.length; i++) { r = lv.ice[i]; if (x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]) return ICE; }
    for (i = 0; lv.sand && i < lv.sand.length; i++) { r = lv.sand[i]; if (x > r[0] && x < r[0] + r[2] && y > r[1] && y < r[1] + r[3]) return SAND; }
    return 1;
  }
  function solids(w) {
    var out = w.walls.slice(), d = w.lv.doors || [];
    for (var i = 0; i < d.length; i++) if (w.door[i] < 0.95) out.push(doorRect(w, i));
    return out;
  }
  /* a steel door slides sideways into the wall while its magnet is on */
  function doorRect(w, i) {
    var d = w.lv.doors[i], o = w.door[i];
    if (d.w >= d.h) return [d.x + d.w * o, d.y, d.w * (1 - o), d.h];
    return [d.x, d.y + d.h * o, d.w, d.h * (1 - o)];
  }
  function collide(w, b) {
    var S = solids(w), hit = 0;
    for (var i = 0; i < S.length; i++) {
      var r = S[i], cx = Math.max(r[0], Math.min(b.x, r[0] + r[2])), cy = Math.max(r[1], Math.min(b.y, r[1] + r[3]));
      var dx = b.x - cx, dy = b.y - cy, d2 = dx * dx + dy * dy;
      if (d2 >= BR * BR) continue;
      var d = Math.sqrt(d2), nx, ny;
      if (d < 1e-6) { /* center inside the rectangle: push out the short way */
        var L = b.x - r[0], R = r[0] + r[2] - b.x, T = b.y - r[1], B = r[1] + r[3] - b.y, mn = Math.min(L, R, T, B);
        nx = mn === L ? -1 : mn === R ? 1 : 0; ny = mn === T ? -1 : mn === B ? 1 : 0; d = -mn;
      } else { nx = dx / d; ny = dy / d; }
      b.x += nx * (BR - d); b.y += ny * (BR - d);
      var vn = b.vx * nx + b.vy * ny;
      if (vn < 0) { b.vx -= 1.35 * vn * nx; b.vy -= 1.35 * vn * ny; hit = Math.max(hit, -vn); }
    }
    return hit;
  }

  /* one small time step; returns an event string or "" */
  function step(w, dt) {
    if (w.status !== "play") return "";
    var lv = w.lv, b = w.ball, ev = "";
    w.t += dt;
    for (var i = 0; i < lv.mags.length; i++) if (!lv.mags[i].perm && w.mags[i].on) w.used += w.mags[i].bat * dt;
    if (w.used >= lv.energy.max) {
      w.used = lv.energy.max;
      for (i = 0; i < lv.mags.length; i++) if (!lv.mags[i].perm) w.mags[i].on = false;
      if (!w.empty) { w.empty = true; ev = "empty"; }
    }
    var dd = lv.doors || [];
    for (i = 0; i < dd.length; i++) {
      var mi = idx(w, dd[i].m), want = mi >= 0 && w.mags[mi].on ? 1 : 0;
      w.door[i] += Math.max(-dt * 2.2, Math.min(dt * 2.2, want - w.door[i]));
    }
    var a = accel(w, b.x, b.y), am = Math.hypot(a[0], a[1]), sp = Math.hypot(b.vx, b.vy), fm = fric(w, b.x, b.y);
    if (sp < 5 && am < STATIC * fm) { b.vx = 0; b.vy = 0; }
    else {
      b.vx += a[0] * dt; b.vy += a[1] * dt;
      /* a ball right over a magnet that is pulling it settles quickly instead of rocking back and forth */
      var grip = 0;
      for (i = 0; i < lv.mags.length; i++) {
        var gm = lv.mags[i], gs = strength(gm, w.mags[i]); if (!gs) continue;
        if (lv.ball === "puck" && (gm.perm ? gm.pole : w.mags[i].pole) === "N") continue;
        var gd = Math.hypot(gm.x - b.x, gm.y - b.y); if (gd < 34) grip = Math.max(grip, 5 * (1 - gd / 34));
      }
      var k = Math.exp(-(DAMP * fm + grip) * dt); b.vx *= k; b.vy *= k;
      sp = Math.hypot(b.vx, b.vy);
      if (sp > 0) { var nsp = Math.max(0, sp - ROLL * fm * dt); if (nsp > VMAX) nsp = VMAX; b.vx *= nsp / sp; b.vy *= nsp / sp; }
      b.x += b.vx * dt; b.y += b.vy * dt;
      var hit = collide(w, b); if (hit > 90) ev = ev || "bump";
    }
    if (w.trace) { var tk = Math.floor(w.t * 20); if (tk !== w._tk) { w._tk = tk; w.trace.push([Math.round(b.x), Math.round(b.y)]); } }
    for (i = 0; i < lv.bolts.length; i++) if (!w.got[i] && Math.hypot(b.x - lv.bolts[i][0], b.y - lv.bolts[i][1]) < BR + 16) { w.got[i] = true; ev = "bolt"; }
    for (i = 0; lv.pits && i < lv.pits.length; i++) { var p = lv.pits[i]; if (Math.hypot(b.x - p[0], b.y - p[1]) < p[2] - 3) { w.status = "fall"; w.fallAt = p; return "fall"; } }
    if (Math.hypot(b.x - lv.dock[0], b.y - lv.dock[1]) < 20) { w.status = "win"; return "win"; }
    return ev;
  }
  function run(w, secs) { var n = Math.round(secs * 240), ev = [], e; for (var i = 0; i < n; i++) { e = step(w, 1 / 240); if (e) ev.push(e); if (w.status !== "play") break; } return ev; }

  function stars(w) {
    if (w.status !== "win") return 0;
    var s = 1; if (w.got.every(Boolean)) s++; if (w.used <= w.lv.energy.par + 1e-9) s++; return s;
  }
  function starList(w) { return { dock: w.status === "win", bolts: w.got.every(Boolean), energy: w.used <= w.lv.energy.par + 1e-9 }; }

  /* level tests: run a written solution. Steps: ["on",id] ["off",id] ["bat",id,n] ["pole",id,"N"|"S"] ["at",id] ["near",x,y] ["t",secs] */
  function solve(lv, script, opt) {
    opt = opt || {};
    var w = make(lv); w.status = "play"; var log = []; if (opt.trace) w.trace = [];
    for (var s = 0; s < script.length && w.status === "play"; s++) {
      var c = script[s], i = c[1] !== undefined && typeof c[1] === "string" ? idx(w, c[1]) : -1;
      if (c[0] === "on") w.mags[i].on = true;
      else if (c[0] === "off") w.mags[i].on = false;
      else if (c[0] === "bat") w.mags[i].bat = c[2];
      else if (c[0] === "pole") w.mags[i].pole = c[2];
      else if (c[0] === "t") run(w, c[1]);
      else if (c[0] === "at" || c[0] === "near") {
        var tx = c[0] === "at" ? lv.mags[i].x : c[1], ty = c[0] === "at" ? lv.mags[i].y : c[2], R = c[3] || (c[0] === "at" ? 16 : 30), lim = w.t + 25;
        while (w.status === "play" && w.t < lim) { run(w, 1 / 60); if (Math.hypot(w.ball.x - tx, w.ball.y - ty) < R && Math.hypot(w.ball.vx, w.ball.vy) < (c[0] === "at" ? 40 : 1e9)) break; }
        if (opt.times) log.push(s + ":" + w.t.toFixed(1));
        if (w.t >= lim) log.push("timeout at step " + s + " " + JSON.stringify(c) + " ball " + Math.round(w.ball.x) + "," + Math.round(w.ball.y));
      }
    }
    if (w.status === "play") run(w, opt.tail || 20);
    return { status: w.status, t: +w.t.toFixed(1), used: +w.used.toFixed(1), got: w.got.filter(Boolean).length + "/" + w.got.length, stars: stars(w), log: log, ball: [Math.round(w.ball.x), Math.round(w.ball.y)], trace: w.trace };
  }

  var api = { W: W, H: H, BR: BR, HGT: HGT, K: K, STATIC: STATIC, make: make, step: step, run: run, accel: accel, field: field, strength: strength, reach: reach,
    idx: idx, doorRect: doorRect, fric: fric, stars: stars, starList: starList, solve: solve };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.MM = api;
})(this);

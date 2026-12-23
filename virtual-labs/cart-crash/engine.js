/* Cart Crash Canyon: physics engine (no page code, so it can be tested on its own).
   Units: meters, kilograms, seconds. y points up. Tracks run left to right. */
(function (root) {
  "use strict";
  const g = 9.8;
  const CART = 20;      // empty cart with Bumper riding, kg
  const BAG = 10;       // one sandbag, kg
  const DUMMY = 20;     // Bumper the test buddy, kg (for force readouts)
  const WHEELS = {
    bearing: { t: "Ball bearings", e: "⚙️", mu: 0.015, d: "Least friction" },
    rubber: { t: "Rubber tires", e: "🛞", mu: 0.04, d: "Some friction" },
    rusty: { t: "Rusty wheels", e: "🟤", mu: 0.12, d: "Lots of friction" }
  };
  const BUMPERS = {
    none: { t: "Bare metal", e: "🔩", rest: 0.45, d: 0.03, ct: 0.02, note: "Stops in 3 cm" },
    spring: { t: "Spring", e: "🌀", rest: 0.8, d: 0.12, ct: 0.08, note: "Squeezes 12 cm, bounces back" },
    foam: { t: "Crumple foam", e: "🧽", rest: 0.08, d: 0.4, ct: 0.16, note: "Crushes 40 cm, soaks up energy" }
  };
  const BELT_STRETCH = 0.15;   // a seat belt lets Bumper move forward 15 cm while stopping
  const HALF_L = 0.9, HALF_H = 0.42, WHEEL_R = 0.28;

  /* ---------- track shapes ---------- */
  function seg(n, f) { const p = []; for (let i = 0; i <= n; i++) p.push(f(i / n)); return p; }
  const shape = {
    // a hill that starts steep and ends flat (top at x0)
    ramp: (x0, h, len) => seg(48, t => [x0 + len * t, h * (1 - t) * (1 - t)]),
    flat: (x0, x1, y) => seg(Math.max(2, Math.ceil((x1 - x0) / 2)), t => [x0 + (x1 - x0) * t, y]),
    // smooth climb or drop between two heights (flat at both ends)
    ease: (x0, y0, x1, y1) => seg(36, t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t * t * (3 - 2 * t)]),
    // a jump ramp that starts flat and ends tilted up (the lip)
    kicker: (x0, y0, len, h) => seg(24, t => [x0 + len * t, y0 + h * t * t]),
    // a landing slope: starts tilted down, ends flat
    land: (x0, y0, len, drop) => seg(30, t => [x0 + len * t, y0 - drop * (1 - (1 - t) * (1 - t))])
  };
  function join() { // join point lists, dropping repeated joints
    const out = [];
    for (const p of arguments) for (const q of p) { const l = out[out.length - 1]; if (!l || Math.abs(l[0] - q[0]) > 1e-6 || Math.abs(l[1] - q[1]) > 1e-6) out.push(q); }
    return out;
  }
  function piece(pts, lip) {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, cum, len: cum[cum.length - 1], lip: !!lip, x0: pts[0][0], x1: pts[pts.length - 1][0] };
  }
  function segAt(P, s) { let lo = 0, hi = P.cum.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (P.cum[m] <= s) lo = m; else hi = m - 1; } return lo; }
  function posAt(P, s) {
    s = Math.max(0, Math.min(P.len, s));
    const i = segAt(P, s), a = P.pts[i], b = P.pts[i + 1], L = P.cum[i + 1] - P.cum[i] || 1e-9, f = (s - P.cum[i]) / L;
    // blend the tangent with neighbours so the cart turns smoothly at joints
    let tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
    const j = f < 0.5 ? i - 1 : i + 1;
    if (j >= 0 && j < P.pts.length - 1) {
      const c = P.pts[j], d = P.pts[j + 1], L2 = P.cum[j + 1] - P.cum[j] || 1e-9, w = f < 0.5 ? 0.5 - f : f - 0.5;
      tx = tx * (1 - w) + (d[0] - c[0]) / L2 * w; ty = ty * (1 - w) + (d[1] - c[1]) / L2 * w;
      const n = Math.hypot(tx, ty); tx /= n; ty /= n;
    }
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, tx, ty };
  }
  function xIdx(P, x) { let lo = 0, hi = P.pts.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (P.pts[m][0] <= x) lo = m; else hi = m - 1; } return lo; }
  function yAt(P, x) { const i = xIdx(P, x), a = P.pts[i], b = P.pts[i + 1]; const f = (x - a[0]) / ((b[0] - a[0]) || 1e-9); return a[1] + (b[1] - a[1]) * f; }
  function sAtX(P, x) { const i = xIdx(P, x), a = P.pts[i], b = P.pts[i + 1]; const f = Math.max(0, Math.min(1, (x - a[0]) / ((b[0] - a[0]) || 1e-9))); return P.cum[i] + (P.cum[i + 1] - P.cum[i]) * f; }
  function groundAt(T, x) {
    let y = -Infinity;
    for (const P of T.pieces) if (x >= P.x0 && x <= P.x1) y = Math.max(y, yAt(P, x));
    return y === -Infinity ? T.floor : y;
  }
  // s on the start hill where the track is at height h
  function sAtHeight(P, h) {
    for (let i = 0; i < P.pts.length - 1; i++) {
      const a = P.pts[i], b = P.pts[i + 1];
      if ((a[1] - h) * (b[1] - h) <= 0 && a[1] !== b[1]) { const f = (a[1] - h) / (a[1] - b[1]); return P.cum[i] + (P.cum[i + 1] - P.cum[i]) * f; }
    }
    return 0;
  }
  function build(def) { // def from data.js -> track
    const T = { pieces: def.pieces.map(p => piece(p.pts, p.lip)), floor: def.floor == null ? 0 : def.floor, water: !!def.water, gaps: def.gaps || [] };
    T.xmax = Math.max.apply(null, T.pieces.map(p => p.x1)); T.xmin = 0;
    T.ymax = Math.max.apply(null, T.pieces.map(p => Math.max.apply(null, p.pts.map(q => q[1]))));
    T.ymin = Math.min(T.floor, Math.min.apply(null, T.pieces.map(p => Math.min.apply(null, p.pts.map(q => q[1])))));
    return T;
  }

  /* ---------- a run ---------- */
  function makeRun(def, setup) {
    const T = def._T || (def._T = build(def));
    const m = CART + BAG * (setup.bags || 0);
    const W = WHEELS[setup.wheels] || WHEELS.rubber, B = BUMPERS[setup.bumper] || BUMPERS.none;
    const P0 = T.pieces[0], s0 = sAtHeight(P0, setup.h);
    const R = {
      def, T, setup: Object.assign({}, setup), m, mu: W.mu, B, belt: !!setup.belt, t: 0,
      cart: { mode: "track", p: 0, s: s0, v: 0, x: 0, y: 0, tx: 1, ty: 0, ang: 0, va: 0, vx: 0, vy: 0, rot: 0, still: 0 },
      dummy: { mode: "seat", x: 0, y: 0, vx: 0, vy: 0, ang: 0, va: 0, x0: 0, flew: 0, still: 0, F: 0 },
      crates: (def.crates || []).map(c => Object.assign({ vx: 0, vy: 0, ang: 0, va: 0, awake: false, hx: c.x, hy: c.y, gone: false, still: 0, under: false }, c)),
      ice: def.ice ? Object.assign({ broken: false, hitKE: 0 }, def.ice) : null,
      park: def.park ? { s: sAtX(T.pieces[def.park.p || 0], def.park.x), v: 0, m: def.park.m, p: def.park.p || 0, x: def.park.x, y: 0, ang: 0, rot: 0, hit: false, still: 0 } : null,
      wall: def.wall ? Object.assign({ hit: false }, def.wall) : null,
      heat: 0, events: [], done: false, endT: 0,
      maxV: 0, bottomV: 0, impactV: null, impactKE: null, cartF: 0, parkF: 0, landed: false, fell: false, wrecked: false, airT: 0, jumpX0: null, jumpLen: 0,
      shards: []
    };
    placeCart(R);
    R.E0 = m * g * (R.cart.y - (def.ref || 0));
    seatDummy(R);
    return R;
  }
  function placeCart(R) {
    const c = R.cart;
    if (c.mode === "track") {
      const q = posAt(R.T.pieces[c.p], c.s);
      c.x = q.x; c.y = q.y; c.tx = q.tx; c.ty = q.ty; c.ang = Math.atan2(q.ty, q.tx);
      c.vx = c.v * q.tx; c.vy = c.v * q.ty;
    }
  }
  function cartBox(R) { // world box around the cart body (good enough on gentle slopes)
    const c = R.cart, nx = -Math.sin(c.ang), ny = Math.cos(c.ang);
    const cx = c.x + nx * (WHEEL_R + HALF_H), cy = c.y + ny * (WHEEL_R + HALF_H);
    return { l: cx - HALF_L, r: cx + HALF_L, b: cy - HALF_H, t: cy + HALF_H, cx, cy };
  }
  function seatDummy(R) {
    const c = R.cart, d = R.dummy, nx = -Math.sin(c.ang), ny = Math.cos(c.ang);
    const h = WHEEL_R + HALF_H * 2 + 0.25;
    d.x = c.x + nx * h - Math.cos(c.ang) * 0.2; d.y = c.y + ny * h - Math.sin(c.ang) * 0.2; d.ang = c.ang;
    d.vx = c.vx; d.vy = c.vy;
  }
  function ev(R, type, x, y, extra) { R.events.push(Object.assign({ type, x, y, t: R.t }, extra || {})); }

  function setCartVX(R, vx) { // after a sideways hit, keep the cart on its track
    const c = R.cart;
    if (c.mode === "track") c.v = vx / (Math.abs(c.tx) > 0.2 ? c.tx : 1);
    else c.vx = vx;
    placeCart(R);
  }
  function bigStop(R, dv, why) { // a sudden change in the cart's speed: does Bumper stay on?
    const d = R.dummy;
    if (d.mode !== "seat") return;
    R.jolt = (R.jolt || 0) + dv;   // quick hits add up (smashing through several boxes)
    if (!R.belt && R.jolt > 3.2) {
      d.mode = "fly"; d.x0 = d.x;
      d.vx = R.cart.vx + dv * 0.95 * Math.sign(R.cart.vx + 1e-9 + (why === "back" ? 0 : 1)); d.vy = 1.4 + Math.min(8, R.jolt) * 0.2; d.va = -4 - Math.min(8, R.jolt) * 0.5;
      if (why === "front") d.vx = (R._u1 || R.cart.vx) * 0.95;
      ev(R, "eject", d.x, d.y);
    }
  }

  function stepCart(R, dt) {
    const c = R.cart, T = R.T;
    if (c.mode === "track") {
      const P = T.pieces[c.p];
      const q = posAt(P, c.s);
      let a = -g * q.ty; const fr = R.mu * g * Math.max(0, q.tx);
      if (Math.abs(c.v) < 0.02) { if (Math.abs(a) <= fr) { a = 0; c.v = 0; } else a -= Math.sign(a) * fr; }
      else a -= Math.sign(c.v) * fr;
      const v0 = c.v;
      c.v += a * dt;
      if (v0 > 0 && c.v <= 0 && R.t > 0.3) c.rev = (c.rev || 0) + 1;
      if (v0 !== 0 && Math.sign(c.v) !== Math.sign(v0) && Math.abs(-g * q.ty) <= fr) c.v = 0; // friction can't flip motion
      c.s += c.v * dt;
      R.heat += fr * Math.abs(c.v) * dt * R.m;
      c.rot -= c.v * dt / WHEEL_R;
      if (c.s >= P.len) {
        if (P.lip) {
          const e = posAt(P, P.len); R.lipV = c.v; c.mode = "air"; c.vx = c.v * e.tx; c.vy = c.v * e.ty; c.x = e.x; c.y = e.y; c.va = 0; R.jumpX0 = e.x; R.airT = 0;
          ev(R, "jump", e.x, e.y);
          return;
        }
        c.s = P.len; ev(R, "bam", c.x + HALF_L, c.y + 0.6, { word: "BONK", big: Math.abs(c.v) > 6 }); bigStop(R, Math.abs(c.v) * 1.3, "front"); c.v = -c.v * 0.3;
      }
      if (c.s <= 0) { c.s = 0; c.v = Math.max(0, -c.v * 0.2); }
      placeCart(R);
    } else if (c.mode === "air") {
      const px = c.x, py = c.y;
      c.vy -= g * dt; c.x += c.vx * dt; c.y += c.vy * dt; R.airT += dt;
      // tilt toward the direction of travel
      const want = Math.atan2(c.vy, c.vx) * 0.6; c.ang += (want - c.ang) * Math.min(1, dt * 3);
      for (let i = 0; i < T.pieces.length; i++) {
        const P = T.pieces[i];
        if (c.x < P.x0 || c.x > P.x1 || R.t < 0.05) continue;
        const gy = yAt(P, c.x), gpy = (px >= P.x0 && px <= P.x1) ? yAt(P, px) : gy;
        if (py >= gpy - 0.01 && c.y <= gy) {
          const s = sAtX(P, c.x), q = posAt(P, s);
          const vAlong = c.vx * q.tx + c.vy * q.ty, vN = -(c.vx * -q.ty + c.vy * q.tx);
          R.jumpLen = c.x - (R.jumpX0 == null ? c.x : R.jumpX0);
          if (vN > 8.5) { wreck(R, vN); return; }
          c.mode = "track"; c.p = i; c.s = s; c.v = vAlong; placeCart(R); R.landed = true; R.landN = vN;
          ev(R, "dust", c.x, c.y, { big: vN > 4 });
          if (vN > 4.5) { ev(R, "bam", c.x, c.y + 0.8, { word: "THUD" }); bigStop(R, vN * 0.9, "land"); }
          return;
        }
      }
      if (c.y <= T.floor + WHEEL_R * 0.2) {
        c.y = T.floor; R.fell = true; c.mode = "sunk"; c.vx *= 0.2; c.vy = 0;
        ev(R, T.water ? "splash" : "dust", c.x, T.floor, { big: true });
        if (R.dummy.mode === "seat") { R.dummy.mode = "fly"; R.dummy.vx = c.vx; R.dummy.vy = 2; R.dummy.va = -3; R.dummy.x0 = R.dummy.x; }
      }
    } else if (c.mode === "wreck") {
      c.vy -= g * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.ang += c.va * dt;
      const gy = groundAt(T, c.x);
      if (c.y <= gy + 0.2) { c.y = gy + 0.2; if (c.vy < 0) c.vy = -c.vy * 0.3; c.vx *= 0.96; c.va *= 0.9; if (Math.abs(c.vy) < 0.6) c.vy = 0; }
      if (c.y <= T.floor + 0.05) { c.y = T.floor + 0.05; c.vx *= 0.9; }
    } else if (c.mode === "sunk") {
      c.x += c.vx * dt; c.vx *= 0.97;
    }
  }
  function wreck(R, vN) {
    const c = R.cart; R.wrecked = true; c.mode = "wreck"; c.vy = Math.min(4, vN * 0.35); c.vx *= 0.6; c.va = -5;
    ev(R, "bam", c.x, c.y + 0.8, { word: "CRUNCH", big: true });
    if (R.dummy.mode === "seat") { R.dummy.mode = "fly"; R.dummy.x0 = R.dummy.x; R.dummy.vx = c.vx * 1.4; R.dummy.vy = 3; R.dummy.va = -6; ev(R, "eject", c.x, c.y); }
  }

  function boxOf(o) { return { l: o.x - o.w / 2, r: o.x + o.w / 2, b: o.y - o.h / 2, t: o.y + o.h / 2 }; }
  function overlap(a, b) { return a.l < b.r && a.r > b.l && a.b < b.t && a.t > b.b; }

  function hitCrates(R) {
    const c = R.cart; if (c.mode !== "track" && c.mode !== "air") return;
    const cb = cartBox(R);
    for (const k of R.crates) {
      if (k.gone) continue;
      const kb = boxOf(k);
      if (!overlap(cb, kb)) continue;
      const u1 = c.vx, u2 = k.vx;
      if (u1 <= u2 + 0.05) { // touching but not closing in: just keep them apart
        if (k.awake) k.x = Math.max(k.x, cb.r + k.w / 2 + 0.002);
        continue;
      }
      const m1 = R.m, m2 = k.m, e = Math.min(R.B.rest, k.bounce == null ? 0.3 : k.bounce);
      let v2 = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / (m1 + m2), v1;
      if (R.impactV == null) { R.impactV = u1; R.impactKE = 0.5 * m1 * u1 * u1; ev(R, "bam", cb.r, cb.cy + 0.5, { word: u1 > 9 ? "KA-BLAM" : u1 > 5 ? "WHAM" : "bonk", big: u1 > 7 }); }
      if (!k.awake && v2 < (k.minV || 0)) { // too heavy to budge
        v1 = -u1 * Math.max(0.15, R.B.rest * 0.4); v2 = 0;
        ev(R, "bam", cb.r, cb.cy + 0.4, { word: "THUNK" });
      } else {
        v1 = (m1 * u1 + m2 * u2 - m2 * e * (u1 - u2)) / (m1 + m2);
        k.awake = true; k.vx = v2;
        const lift = Math.max(0, k.y - k.h / 2 - groundAt(R.T, k.x)) > 0.05 ? 0.5 : 0.22;
        k.vy = Math.max(k.vy, Math.abs(v2) * lift + 0.4 * rnd(R));
        k.va = -(0.6 + rnd(R)) * v2 * (k.w < 1 ? 1.2 : 0.6);
        k.x = cb.r + k.w / 2 + 0.004;
        ev(R, "puff", k.x, k.y);
      }
      const J = m1 * Math.abs(u1 - v1); R.cartF = Math.max(R.cartF, J / R.B.ct);
      setCartVX(R, v1); R._u1 = u1;
      bigStop(R, u1 - v1, "front");
    }
  }
  function rnd(R) { R._seed = (R._seed || 12345) * 16807 % 2147483647; return R._seed / 2147483647; }

  function stepCrates(R, dt) {
    for (const k of R.crates) if (k.awake) k.moved = true;
    const K = R.crates, T = R.T;
    // asleep crates fall if nothing holds them up
    for (const k of K) {
      if (k.awake || k.gone) continue;
      const bot = k.y - k.h / 2;
      let held = Math.abs(bot - groundAt(T, k.x)) < 0.03;
      if (!held) for (const j of K) { if (j === k || j.gone) continue; if (Math.abs((j.y + j.h / 2) - bot) < 0.04 && Math.min(j.x + j.w / 2, k.x + k.w / 2) - Math.max(j.x - j.w / 2, k.x - k.w / 2) > 0.3 * k.w) { held = true; break; } }
      if (!held) { k.awake = true; k.vy = 0; k.moved = true; }
    }
    for (const k of K) {
      if (!k.awake || k.gone) continue;
      k.vy -= g * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.ang += k.va * dt; k.under = false;
      const gy = groundAt(T, k.x);
      if (k.y - k.h / 2 < gy) {
        k.y = gy + k.h / 2;
        if (k.vy < 0) { if (k.vy < -3) ev(R, "puff", k.x, gy); k.vy = -k.vy * 0.22; if (k.vy < 0.4) k.vy = 0; }
        k.under = true;
      }
      if (k.y < T.floor - 3) { k.gone = true; }
    }
    // crate against crate
    for (let i = 0; i < K.length; i++) {
      const a = K[i]; if (a.gone) continue;
      for (let j = i + 1; j < K.length; j++) {
        const b = K[j]; if (b.gone || (!a.awake && !b.awake)) continue;
        const A = boxOf(a), Bx = boxOf(b);
        if (!overlap(A, Bx)) continue;
        const ox = Math.min(A.r, Bx.r) - Math.max(A.l, Bx.l), oy = Math.min(A.t, Bx.t) - Math.max(A.b, Bx.b);
        const mover = a.awake ? a : b, other = mover === a ? b : a;
        if (ox < oy) { // side by side
          const dir = a.x < b.x ? -1 : 1; // a pushed this way
          const rel = (a.vx - b.vx) * -dir; // closing speed
          if (!other.awake) {
            if (Math.abs(mover.vx - other.vx) > 0.9 && rel > 0) { other.awake = true; collide1(mover, other, "vx", 0.25); other.vy = Math.max(other.vy, 0.3); other.va = -mover.vx * 0.3; }
            else { const sgn = mover.x < other.x ? -1 : 1; mover.x += sgn * ox; if ((mover.vx - other.vx) * sgn < 0) mover.vx = -mover.vx * 0.15; continue; }
          } else if (rel > 0) collide1(a, b, "vx", 0.2);
          a.x += dir * ox / 2; b.x -= dir * ox / 2;
        } else { // one on top of the other
          const top = a.y > b.y ? a : b, bot = top === a ? b : a;
          if (!bot.awake && top.awake) { top.y += oy; if (top.vy < 0) top.vy = -top.vy * 0.15 < 0.3 ? 0 : -top.vy * 0.15; top.under = true; }
          else if (!top.awake && bot.awake) { // something slid under a resting crate
            if (Math.abs(bot.vx) > 0.6 || bot.vy > 0.5) { top.awake = true; top.vy = Math.max(top.vy, bot.vy); top.vx = bot.vx * 0.3; } top.y += oy;
          } else { top.y += oy * 0.7; bot.y -= oy * 0.3; const dv = top.vy - bot.vy; if (dv < 0) { top.vy -= dv * 0.6; bot.vy += dv * 0.4; } top.under = true; }
        }
      }
    }
    for (const k of K) {
      if (!k.awake || k.gone) continue;
      if (k.under && k.vy <= 0.01) { // sliding friction
        const f = (k.mu || 0.5) * g * dt; if (Math.abs(k.vx) <= f) k.vx = 0; else k.vx -= Math.sign(k.vx) * f;
        k.va *= 0.86; const near = Math.round(k.ang / (Math.PI / 2)) * Math.PI / 2; k.ang += (near - k.ang) * 0.12;
      }
      const sp = Math.abs(k.vx) + Math.abs(k.vy);
      k.still = sp < 0.25 ? k.still + dt : 0;
      if (k.still > 0.35 && R.t > 0.5) { k.awake = false; k.vx = k.vy = k.va = 0; k.still = 0.5; } // settle back to sleep where it landed
    }
  }
  function collide1(a, b, ax, e) {
    const u1 = a[ax], u2 = b[ax], m1 = a.m, m2 = b.m;
    a[ax] = (m1 * u1 + m2 * u2 - m2 * e * (u1 - u2)) / (m1 + m2);
    b[ax] = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / (m1 + m2);
  }

  function stepIce(R) {
    const I = R.ice, c = R.cart; if (!I || I.broken || (c.mode !== "track" && c.mode !== "air")) return;
    const cb = cartBox(R);
    if (cb.r < I.x - I.w / 2 || c.vx <= 0) return;
    const u1 = c.vx, KE = 0.5 * R.m * u1 * u1;
    I.hitKE = KE; I.hitV = u1; R._u1 = u1;
    if (R.impactV == null) { R.impactV = u1; R.impactKE = KE; }
    if (KE >= I.need) {
      I.broken = true;
      const left = KE - I.need * 0.55; setCartVX(R, Math.sqrt(2 * left / R.m));
      ev(R, "shatter", I.x, I.h / 2 + groundAt(R.T, I.x), { big: true });
      ev(R, "bam", I.x, I.h + 0.4 + groundAt(R.T, I.x), { word: "SMASH", big: true });
      for (let i = 0; i < 26; i++) R.shards.push({ x: I.x + (rnd(R) - 0.5) * 0.4, y: groundAt(R.T, I.x) + rnd(R) * I.h, vx: u1 * (0.3 + rnd(R) * 0.6), vy: rnd(R) * 4, a: rnd(R) * 6, va: (rnd(R) - 0.5) * 12, s: 0.1 + rnd(R) * 0.25 });
      bigStop(R, u1 - Math.sqrt(2 * left / R.m), "front");
    } else {
      const v1 = -u1 * 0.25; setCartVX(R, v1); R.cart.s -= 0.02;
      ev(R, "bam", I.x - 0.4, I.h * 0.7 + groundAt(R.T, I.x), { word: "CLUNK" });
      R.cartF = Math.max(R.cartF, R.m * (u1 - v1) / R.B.ct);
      bigStop(R, u1 - v1, "front");
    }
  }

  function stepPark(R, dt) {
    const K = R.park; if (!K) return;
    const P = R.T.pieces[K.p], c = R.cart;
    // the parked cart rolls with rubber tires
    const q = posAt(P, K.s); let a = -g * q.ty; const fr = 0.04 * g * Math.max(0, q.tx);
    if (Math.abs(K.v) < 0.02) { if (Math.abs(a) <= fr) { a = 0; K.v = 0; } else a -= Math.sign(a) * fr; } else a -= Math.sign(K.v) * fr;
    const v0 = K.v; K.v += a * dt; if (v0 !== 0 && Math.sign(K.v) !== Math.sign(v0) && Math.abs(g * q.ty) <= fr) K.v = 0;
    K.s += K.v * dt; if (K.s > P.len - HALF_L) { K.s = P.len - HALF_L; K.v = -K.v * 0.3; ev(R, "bam", K.x + 1, K.y + 0.6, { word: "BONK" }); }
    K.rot -= K.v * dt / WHEEL_R;
    const p2 = posAt(P, K.s); K.x = p2.x; K.y = p2.y; K.ang = Math.atan2(p2.ty, p2.tx);
    K.still = Math.abs(K.v) < 0.03 ? K.still + dt : 0;
    if (c.mode === "track" && c.p === K.p && K.s - c.s <= HALF_L * 2 && c.v > K.v) {
      const u1 = c.v, u2 = K.v, m1 = R.m, m2 = K.m, e = R.B.rest;
      const v1 = (m1 * u1 + m2 * u2 - m2 * e * (u1 - u2)) / (m1 + m2), v2 = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / (m1 + m2);
      if (R.impactV == null) { R.impactV = u1; R.impactKE = 0.5 * m1 * u1 * u1; }
      const J = m1 * (u1 - v1), F = J / R.B.ct;
      R.cartF = Math.max(R.cartF, F); R.parkF = Math.max(R.parkF, F);   // equal and opposite
      R.parkV = Math.max(R.parkV || 0, v2); R.cartAfter = v1;
      R._u1 = u1; c.v = v1; K.v = v2; K.hit = true; c.s = K.s - HALF_L * 2 - 0.001; placeCart(R);
      ev(R, "bam", K.x - HALF_L, K.y + 1.2, { word: u1 > 6 ? "WHAM" : "bump", big: u1 > 6 });
      bigStop(R, u1 - v1, "front");
    }
  }

  function stepWall(R) {
    const W = R.wall, c = R.cart; if (!W || (c.mode !== "track" && c.mode !== "air")) return;
    const cb = cartBox(R);
    if (cb.r < W.x || c.vx <= 0 || W.hit && c.vx < 0.3) { if (cb.r > W.x) { setCartVX(R, Math.min(0, c.vx)); c.s -= cb.r - W.x; placeCart(R); } return; }
    const u1 = c.vx, B = R.B, v1 = -u1 * B.rest * 0.6;
    if (!W.hit) {
      W.hit = true; R.impactV = u1; R.impactKE = 0.5 * R.m * u1 * u1;
      R.cartF = R.m * u1 * u1 / (2 * B.d);
      if (R.belt) { R.dummyF = DUMMY * u1 * u1 / (2 * (B.d + BELT_STRETCH)); }
      else { R.dummyF = DUMMY * u1 * u1 / (2 * 0.06); } // no belt: Bumper keeps going and is stopped by the wall itself
      R.dummyG = R.dummyF / (DUMMY * g);
      ev(R, "bam", W.x, cb.cy + 0.9, { word: R.dummyF > (W.limit || 2000) ? "CRUNCH" : "WHUMP", big: true });
      if (B.d > 0.3) ev(R, "squish", W.x, cb.cy);
    }
    setCartVX(R, v1); c.s -= (cb.r - W.x) + 0.002; placeCart(R);
    R._u1 = u1; bigStop(R, u1 - v1, "front");
  }

  function stepDummy(R, dt) {
    const d = R.dummy, T = R.T;
    if (d.mode === "seat") { seatDummy(R); return; }
    if (d.mode !== "fly") return;
    d.vy -= g * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.ang += d.va * dt;
    if (R.wall && d.x > R.wall.x - 0.25 && d.vx > 0) { d.x = R.wall.x - 0.25; d.vx = -d.vx * 0.3; d.va = -d.va; ev(R, "bam", d.x, d.y + 0.4, { word: "OOF" }); }
    if (R.ice && !R.ice.broken && d.x > R.ice.x - 0.5 && d.vx > 0 && d.y < groundAt(T, d.x) + R.ice.h) { d.x = R.ice.x - 0.5; d.vx = -d.vx * 0.3; }
    for (const k of R.crates) { if (k.gone) continue; const b = boxOf(k); if (d.x > b.l - 0.2 && d.x < b.r + 0.2 && d.y > b.b && d.y < b.t + 0.3 && d.vx > 1.5) { if (!k.awake) { k.awake = true; } k.vx = Math.max(k.vx, d.vx * 0.5); d.vx *= 0.6; } }
    const gy = groundAt(T, d.x);
    if (d.y < gy + 0.25) {
      d.y = gy + 0.25;
      if (d.vy < 0) { if (d.vy < -3) ev(R, "puff", d.x, gy); d.vy = -d.vy * 0.4; if (d.vy < 0.6) d.vy = 0; }
      d.vx *= 0.93; d.va *= 0.85;
      if (Math.abs(d.vx) < 0.3 && d.vy === 0) { d.mode = "rest"; d.flew = Math.abs(d.x - d.x0); d.ang = Math.PI / 2 * (d.va > 0 ? 1 : -1) * 0 + d.ang; }
    }
    if (d.y < T.floor - 2) { d.mode = "rest"; d.flew = Math.abs(d.x - d.x0); }
  }

  function step(R, dt) {
    if (R.done) return;
    const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n;
    for (let i = 0; i < n; i++) {
      R.t += h; if (R.jolt) R.jolt *= Math.exp(-h / 0.15);
      stepCart(R, h);
      hitCrates(R); stepIce(R); stepPark(R, h); stepWall(R);
      stepCrates(R, h); stepDummy(R, h);
      for (const s of R.shards) { s.vy -= g * h; s.x += s.vx * h; s.y += s.vy * h; s.a += s.va * h; const gy = groundAt(R.T, s.x); if (s.y < gy) { s.y = gy; s.vy = -s.vy * 0.2; s.vx *= 0.7; s.va *= 0.7; } }
      const c = R.cart, sp = c.mode === "track" ? Math.abs(c.v) : Math.hypot(c.vx, c.vy);
      if (c.mode === "track" || c.mode === "air") { R.maxV = Math.max(R.maxV, sp); }
      if (c.mode === "track" && c.p === 0 && Math.abs(c.ty) < 0.02 && R.bottomV === 0 && c.x > (R.def.bottomX || 1e9)) R.bottomV = sp;
      // is the run over?
      if ((c.rev || 0) >= 2 && Math.abs(c.v) < 1.5) { R.rocked = true; c.still = 1; }
      const cartStill = (R.rocked && Math.abs(c.v) < 1.5) || c.mode === "sunk" || (c.mode === "wreck" ? Math.abs(c.vx) + Math.abs(c.vy) < 0.15 : (c.mode === "track" && Math.abs(c.v) < 0.05));
      c.still = cartStill ? c.still + h : 0;
      const cratesStill = R.crates.every(k => !k.awake || k.gone);
      const parkStill = !R.park || R.park.still > 0.4;
      const dummyStill = R.dummy.mode !== "fly";
      if ((c.still > 0.7 && cratesStill && parkStill && dummyStill) || R.t > 30) { finish(R); break; }
    }
  }
  function finish(R) {
    R.done = true; R.endT = R.t;
    if (R.dummy.mode === "rest" && !R.dummy.flew) R.dummy.flew = Math.abs(R.dummy.x - R.dummy.x0);
    R.knocked = R.crates.filter(k => k.gone || (k.moved && (Math.abs(k.x - k.hx) > 0.45 * k.w || Math.abs(k.y - k.hy) > 0.45 * k.h))).length;
    R.past = R.def.line != null ? R.crates.filter(k => k.gone || k.x - k.w / 2 > R.def.line).length : 0;
    if (R.park) { R.parkX = R.park.x; }
    R.heatJ = R.heat;
    R.goal = R.def.goal ? R.def.goal(R) : { ok: true, msg: "" };
  }
  function energy(R) { // live energy readout in joules
    const c = R.cart, sp = c.mode === "track" ? Math.abs(c.v) : (c.mode === "air" ? Math.hypot(c.vx, c.vy) : 0);
    const pe = Math.max(0, R.m * g * (c.y - (R.def.ref || 0)));
    const ke = 0.5 * R.m * sp * sp, heat = R.heat;
    const crash = Math.max(0, R.E0 - pe - ke - heat);
    return { pe, ke, heat, crash, sp, h: c.y - (R.def.ref || 0) };
  }

  root.CCE = { g, CART, BAG, DUMMY, WHEELS, BUMPERS, BELT_STRETCH, shape, join, build, makeRun, step, energy, groundAt, yAt, posAt, sAtHeight, HALF_L, HALF_H, WHEEL_R, cartBox };
})(typeof window !== "undefined" ? window : globalThis);

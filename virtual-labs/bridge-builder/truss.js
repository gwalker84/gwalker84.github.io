/* Bridge Builder force solver. A bridge is a set of pin joints and straight pieces (a truss).
   For each spot of the load, it finds the push or pull in every piece so that the forces at every joint add up to zero.
   Pieces that get more force than they can take break, one at a time, and the bridge is solved again.
   Works in the browser (window.BB) and in Node (module.exports) for tests. Units: meters and kilonewtons (kN). */
(function (root) {
  "use strict";
  var key = function (x, y) { return x + "," + y; };

  /* nodes: [{x,y,fix}], mem: [{a,b,EA,cable}], P: [fx,fy] per node. Returns {ok,F,d,R} or {ok:false,wob:[node]} */
  function solve(nodes, mem, P) {
    var map = [], n = 0, i, j, k;
    for (i = 0; i < nodes.length; i++) { if (nodes[i].fix) map.push(-1); else { map.push(n); n += 2; } }
    var K = [], b = new Float64Array(n);
    for (i = 0; i < n; i++) K.push(new Float64Array(n));
    for (i = 0; i < nodes.length; i++) if (map[i] >= 0) { b[map[i]] = P[i][0]; b[map[i] + 1] = P[i][1]; }
    var geo = mem.map(function (m) {
      var A = nodes[m.a], B = nodes[m.b], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy);
      return { c: dx / L, s: dy / L, L: L };
    });
    mem.forEach(function (m, q) {
      var g = geo[q], kk = m.EA / g.L, c = g.c, s = g.s;
      var loc = [c * c, c * s, s * s];
      var ids = [map[m.a], map[m.b]];
      for (var p = 0; p < 2; p++) for (var r = 0; r < 2; r++) {
        var I = ids[p], J = ids[r]; if (I < 0 || J < 0) continue;
        var sg = p === r ? 1 : -1;
        K[I][J] += sg * kk * loc[0]; K[I][J + 1] += sg * kk * loc[1];
        K[I + 1][J] += sg * kk * loc[1]; K[I + 1][J + 1] += sg * kk * loc[2];
      }
    });
    var mx = 0; for (i = 0; i < n; i++) mx = Math.max(mx, Math.abs(K[i][i]));
    var tol = Math.max(mx, 1) * 1e-9;
    /* Gaussian elimination with partial pivoting; keep track of which unknown each column is */
    for (k = 0; k < n; k++) {
      var piv = k, best = Math.abs(K[k][k]);
      for (i = k + 1; i < n; i++) if (Math.abs(K[i][k]) > best) { best = Math.abs(K[i][k]); piv = i; }
      if (best < tol) {
        var wob = []; for (i = 0; i < nodes.length; i++) if (map[i] === k || map[i] + 1 === k) wob.push(i);
        return { ok: false, wob: wob };
      }
      if (piv !== k) { var t = K[k]; K[k] = K[piv]; K[piv] = t; var tb = b[k]; b[k] = b[piv]; b[piv] = tb; }
      for (i = k + 1; i < n; i++) {
        var f = K[i][k] / K[k][k]; if (!f) continue;
        for (j = k; j < n; j++) K[i][j] -= f * K[k][j];
        b[i] -= f * b[k];
      }
    }
    var u = new Float64Array(n);
    for (i = n - 1; i >= 0; i--) { var sm = b[i]; for (j = i + 1; j < n; j++) sm -= K[i][j] * u[j]; u[i] = sm / K[i][i]; }
    var d = nodes.map(function (_, q) { return map[q] < 0 ? [0, 0] : [u[map[q]], u[map[q] + 1]]; });
    /* a joint that moves more than 2 m is not really holding: treat it as wobbly */
    var far = []; d.forEach(function (v, q) { if (Math.hypot(v[0], v[1]) > 2) far.push(q); });
    if (far.length) return { ok: false, wob: far };
    var F = mem.map(function (m, q) {
      var g = geo[q], da = d[m.a], db = d[m.b];
      return m.EA / g.L * ((db[0] - da[0]) * g.c + (db[1] - da[1]) * g.s);
    });
    var R = nodes.map(function (nd, q) { return nd.fix ? [-P[q][0], -P[q][1]] : null; });
    mem.forEach(function (m, q) {
      var g = geo[q], f = F[q];
      if (R[m.a]) { R[m.a][0] -= f * g.c; R[m.a][1] -= f * g.s; }
      if (R[m.b]) { R[m.b][0] += f * g.c; R[m.b][1] += f * g.s; }
    });
    return { ok: true, F: F, d: d, R: R, geo: geo };
  }

  /* Capacity of one piece: how hard it can be pulled (tension) and squeezed (compression) before it breaks. */
  function caps(mat, L) {
    return { t: mat.t, c: mat.c ? Math.min(mat.c, mat.buck / (L * L)) : 0 };
  }

  /* Build the structure for one design. site: mission site, D: [{a:[x,y],b:[x,y],m,road}] */
  function build(site, D, MATS, broken) {
    var idx = {}, nodes = [], anc = {};
    site.anchors.forEach(function (p) { anc[key(p[0], p[1])] = 1; });
    function nid(p) { var k = key(p[0], p[1]); if (idx[k] === undefined) { idx[k] = nodes.length; nodes.push({ x: p[0], y: p[1], fix: !!anc[k], k: k }); } return idx[k]; }
    var mem = [];
    D.forEach(function (m, q) {
      if (broken && broken[q]) return;
      var M = MATS[m.m], a = nid(m.a), b = nid(m.b), L = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]);
      mem.push({ a: a, b: b, EA: M.EA, cable: !!M.cable, q: q, L: L, cap: caps(M, L), w: M.w * L + (m.road ? site.deckW * L : 0) });
    });
    return { nodes: nodes, mem: mem, idx: idx };
  }

  /* Solve with wheel loads AX = [[x, kN], ...] on the road (or none). Cables that would be pushed go slack. */
  function analyze(site, S, AX) {
    var P = S.nodes.map(function () { return [0, 0]; });
    S.mem.forEach(function (m) { P[m.a][1] -= m.w / 2; P[m.b][1] -= m.w / 2; });
    (AX || []).forEach(function (w) {
      var xv = w[0], load = w[1]; if (xv < -1e-9 || xv > site.span + 1e-9) return;
      var x0 = Math.min(site.span - site.g, Math.floor(xv / site.g + 1e-9) * site.g), t = (xv - x0) / site.g;
      var A = S.idx[key(x0, 0)], B = S.idx[key(x0 + site.g, 0)];
      if (A !== undefined) P[A][1] -= load * (1 - t);
      if (B !== undefined) P[B][1] -= load * t;
    });
    var slack = {}, res = null;
    for (var it = 0; it < 10; it++) {
      var act = S.mem.filter(function (m, q) { return !slack[q]; });
      res = solve(S.nodes, act, P);
      if (!res.ok) return res;
      var F = S.mem.map(function () { return 0; }), changed = false;
      act.forEach(function (m, q) { F[S.mem.indexOf(m)] = res.F[q]; });
      S.mem.forEach(function (m, q) {
        if (!m.cable) return;
        if (!slack[q] && F[q] < -1e-6) { slack[q] = 1; changed = true; }
        else if (slack[q]) {
          var da = res.d[m.a], db = res.d[m.b], A = S.nodes[m.a], B = S.nodes[m.b];
          var L1 = Math.hypot(B.x + db[0] - A.x - da[0], B.y + db[1] - A.y - da[1]);
          if (L1 > m.L + 1e-6) { delete slack[q]; changed = true; }
        }
      });
      if (!changed) { res.F = F; res.slack = slack; res.P = P; return res; }
    }
    res.F = S.mem.map(function () { return 0; }); res.ok = false; res.wob = []; return res;
  }

  function ratioOf(m, f) { return f >= 0 ? (m.cap.t ? f / m.cap.t : 0) : (m.cap.c ? -f / m.cap.c : (m.cable ? 0 : 99)); }

  /* The wheels on the bridge when the front wheels are at xf: half the weight on the front wheels, half on the back. */
  function wheels(xf, V) { return xf === null ? [] : [[xf, V.kn / 2], [xf - V.wb, V.kn / 2]]; }
  /* Drive the load across, one grid step at a time (front wheels from the near bank until the back wheels leave).
     V: {kn, wb}. Returns the test record the game animates. */
  function test(site, D, MATS, V) {
    var broken = {}, frames = [], events = [], spots = [null];
    for (var x = site.g; x <= site.span + V.wb - site.g + 1e-9; x += site.g) spots.push(Math.round(x * 1000) / 1000);
    var peak = { r: 0, q: -1, f: 0, x: null };
    for (var s = 0; s < spots.length; s++) {
      for (var guard = 0; guard < 200; guard++) {
        var S = build(site, D, MATS, broken), res = analyze(site, S, wheels(spots[s], V));
        if (!res.ok) { events.push({ x: spots[s], type: "collapse", wob: (res.wob || []).map(function (i) { return [S.nodes[i].x, S.nodes[i].y]; }), broken: Object.assign({}, broken) }); return finish(); }
        var wq = -1, wr = 0;
        S.mem.forEach(function (m, q) { var r = ratioOf(m, res.F[q]); if (r > wr) { wr = r; wq = q; } });
        if (wr > 1) {
          var m = S.mem[wq], f = res.F[wq];
          broken[m.q] = 1;
          events.push({ x: spots[s], type: "break", q: m.q, f: f, cap: f >= 0 ? m.cap.t : m.cap.c, L: m.L, road: !!D[m.q].road });
          if (D[m.q].road) { events.push({ x: spots[s], type: "collapse", wob: [], broken: Object.assign({}, broken), road: true }); return finish(); }
          continue;
        }
        var fr = { x: spots[s], F: {}, R: {}, r: {}, d: {}, slack: {}, broken: Object.assign({}, broken) };
        S.mem.forEach(function (m, q) {
          fr.F[m.q] = res.F[q]; fr.r[m.q] = ratioOf(m, res.F[q]); if (res.slack && res.slack[q]) fr.slack[m.q] = 1;
          if (fr.r[m.q] > peak.r) peak = { r: fr.r[m.q], q: m.q, f: res.F[q], x: spots[s] };
        });
        S.nodes.forEach(function (nd, i) { fr.d[nd.k] = res.d[i]; if (nd.fix && res.R[i]) fr.R[nd.k] = res.R[i]; });
        frames.push(fr);
        break;
      }
    }
    return finish();
    function finish() {
      var bad = events.length > 0;
      return { ok: !bad, frames: frames, events: events, peak: peak, spots: spots };
    }
  }

  function cost(D, MATS) {
    return D.reduce(function (a, m) { return a + MATS[m.m].cost * Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]); }, 0);
  }

  var api = { wheels: wheels, solve: solve, caps: caps, build: build, analyze: analyze, test: test, cost: cost, key: key, ratioOf: ratioOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.BB = api;
})(this);

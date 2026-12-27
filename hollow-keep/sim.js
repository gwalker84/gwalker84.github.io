/* Hollow Keep: the game itself (map, monsters, towers, defenders, heroes, nights).
   One device runs this: the solo player, or the host of a room. Friends get snapshots (net.js). */
(function () {
'use strict';
var HK = window.HK;
var W = HK.W, H = HK.H;
function idx(x, y) { return y * W + x; }
function inb(x, y) { return x >= 0 && y >= 0 && x < W && y < H; }
function d2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }
HK.dist = function (ax, ay, bx, by) { return Math.sqrt(d2(ax, ay, bx, by)); };
HK.idx = idx; HK.inb = inb;

/* ---------- map ---------- */
HK.inKeep = function (x, y) { var k = HK.KEEP; return x >= k.x && y >= k.y && x < k.x + k.w && y < k.y + k.h; };
HK.makeMap = function (id) {
  var M = HK.MAPS[id] || HK.MAPS.green, r = HK.rng(M.seed), t = new Uint8Array(W * H), k = HK.KEEP;
  var kcx = k.x + 1, kcy = k.y + 1, i, x, y;
  /* river */
  if (M.river) for (y = 0; y < H; y++) { var rx = 22 + Math.round(Math.sin(y * 0.45) * 1.3); t[idx(rx, y)] = 4; t[idx(rx + 1, y)] = 4; }
  /* trees and rocks in clusters */
  function blob(kind, n, size) {
    for (var c = 0; c < n; c++) {
      var cx = Math.floor(r() * W), cy = Math.floor(r() * H), s = 2 + Math.floor(r() * size);
      for (var j = 0; j < s; j++) {
        var px = cx + Math.round((r() - 0.5) * 3.2), py = cy + Math.round((r() - 0.5) * 3.2);
        if (!inb(px, py) || t[idx(px, py)] === 4) continue;
        if (Math.abs(px - kcx) < 4 && Math.abs(py - kcy) < 4) continue;
        t[idx(px, py)] = kind;
      }
    }
  }
  blob(2, Math.round(M.trees * W * H / 4), 6);
  blob(3, Math.round(M.rocks * W * H / 3), 4);
  /* border rocks/trees for a framed look, with room for the gates */
  for (x = 0; x < W; x++) { if (r() < 0.55) t[idx(x, 0)] = r() < 0.5 ? 2 : 3; if (r() < 0.55) t[idx(x, H - 1)] = r() < 0.5 ? 2 : 3; }
  for (y = 0; y < H; y++) { if (r() < 0.55) t[idx(0, y)] = r() < 0.5 ? 2 : 3; if (r() < 0.55) t[idx(W - 1, y)] = r() < 0.5 ? 2 : 3; }
  /* paths from each gate to the keep */
  HK.GATES.forEach(function (g) {
    var px = g.x, py = g.y, guard = 0;
    function mark(ax, ay) {
      for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) {
        var qx = ax + ox, qy = ay + oy; if (!inb(qx, qy)) continue;
        var q = idx(qx, qy); if (t[q] === 2 || t[q] === 3) t[q] = 0; /* keep a clear lane beside the path */
      }
      var j = idx(ax, ay); t[j] = t[j] === 4 || t[j] === 5 ? 5 : 1;
    }
    while (!HK.inKeep(px, py) && guard++ < 200) {
      mark(px, py);
      var dx = kcx - px, dy = kcy - py, wig = r();
      if (wig < 0.22 && Math.abs(dx) > 2 && Math.abs(dy) > 2) { if (Math.abs(dx) > Math.abs(dy)) py += dy > 0 ? 1 : -1; else px += dx > 0 ? 1 : -1; }
      else if (Math.abs(dx) > Math.abs(dy) || (Math.abs(dx) === Math.abs(dy) && wig < 0.6)) px += dx > 0 ? 1 : -1;
      else py += dy > 0 ? 1 : -1;
      /* cross the river straight */
      if (inb(px, py) && t[idx(px, py)] === 4 && dx !== 0) { while (inb(px, py) && (t[idx(px, py)] === 4 || t[idx(px, py)] === 5)) { t[idx(px, py)] = 5; px += dx > 0 ? 1 : -1; } }
    }
  });
  /* a second bridge on the river map */
  if (M.river) { var by = 15; for (x = 18; x < 27; x++) if (t[idx(x, by)] === 4) t[idx(x, by)] = 5; }
  /* clear the keep and a ring around it */
  for (y = k.y - 1; y <= k.y + k.h; y++) for (x = k.x - 1; x <= k.x + k.w; x++) if (inb(x, y) && t[idx(x, y)] !== 1) t[idx(x, y)] = 0;
  /* decor seed per tile for the art */
  var deco = new Uint8Array(W * H); for (i = 0; i < W * H; i++) deco[i] = Math.floor(r() * 256);
  return { id: id, pal: M.pal, t: t, deco: deco };
};
HK.isGate = function (x, y) { for (var i = 0; i < HK.GATES.length; i++) if (HK.GATES[i].x === x && HK.GATES[i].y === y) return true; return false; };

/* ---------- new game ---------- */
HK.newGame = function (mapId, diff) {
  var D = HK.DIFF[diff] || HK.DIFF.normal;
  var S = {
    map: HK.makeMap(mapId), mapId: mapId, diff: diff, wave: 0, ph: 'day', timer: 60, gold: D.gold, time: 0,
    keep: { hp: D.keep, max: D.keep }, b: {}, occ: new Int32Array(W * H), m: [], h: {}, d: [], p: [], fx: [], q: [],
    nid: 1, bv: 1, endless: false, stats: { kills: 0, built: 0, lost: 0 }, flowDirty: true, speed: 1
  };
  var k = HK.KEEP;
  for (var y = k.y; y < k.y + k.h; y++) for (var x = k.x; x < k.x + k.w; x++) S.occ[idx(x, y)] = -1;
  return S;
};
HK.solid = function (S, x, y, forHero) {
  if (!inb(x, y)) return true;
  var i = idx(x, y), g = S.map.t[i]; if (HK.SOLID[g]) return true;
  var o = S.occ[i]; if (o === -1) return true;
  if (o > 0) { var b = S.b[o]; if (b && HK.B[b.t].block) return true; }
  return false;
};

/* ---------- flow field: how far each tile is from the keep, for walking monsters ---------- */
HK.flow = function (S) {
  var N = W * H, dist = S.dist = new Float64Array(N), next = S.next = new Int32Array(N), i;
  for (i = 0; i < N; i++) { dist[i] = 1e9; next[i] = -1; }
  var heap = [], k = HK.KEEP;
  function push(n, d) { heap.push([d, n]); var c = heap.length - 1; while (c > 0) { var p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; var tmp = heap[p]; heap[p] = heap[c]; heap[c] = tmp; c = p; } }
  function pop() { var top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; var c = 0; for (;;) { var l = c * 2 + 1, r = l + 1, m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; var tmp = heap[m]; heap[m] = heap[c]; heap[c] = tmp; c = m; } } return top; }
  for (var y = k.y; y < k.y + k.h; y++) for (var x = k.x; x < k.x + k.w; x++) { dist[idx(x, y)] = 0; push(idx(x, y), 0); }
  while (heap.length) {
    var it = pop(), d = it[0], n = it[1]; if (d > dist[n]) continue;
    var nx = n % W, ny = (n / W) | 0;
    for (var dd = 0; dd < 4; dd++) {
      var ax = nx + (dd === 0 ? 1 : dd === 1 ? -1 : 0), ay = ny + (dd === 2 ? 1 : dd === 3 ? -1 : 0);
      if (!inb(ax, ay)) continue;
      var a = idx(ax, ay), g = S.map.t[a]; if (HK.SOLID[g] || S.occ[a] === -1) continue;
      var c = g === 1 || g === 5 ? 0.85 : 1, o = S.occ[a];
      if (o > 0) { var b = S.b[o]; if (b && HK.B[b.t].block) c += 5 + b.hp / 30; }
      if (d + c < dist[a]) { dist[a] = d + c; next[a] = n; push(a, d + c); }
    }
  }
  S.flowDirty = false;
};

/* ---------- helpers ---------- */
function fx(S, o) { S.fx.push(o); if (S.fx.length > 400) S.fx.splice(0, 100); }
HK.fx = fx;
function bcenter(b) { return { x: b.x + 0.5, y: b.y + 0.5 }; }
function keepNear(x, y) { var k = HK.KEEP; return { x: Math.max(k.x, Math.min(k.x + k.w, x)), y: Math.max(k.y, Math.min(k.y + k.h, y)) }; }
function playerCount(S) { var n = 0; for (var k in S.h) n++; return Math.max(1, n); }
function mStat(m) { return HK.M[m.t]; }
function hurtM(S, m, dmg, by) {
  if (m.hp <= 0) return;
  m.hp -= dmg; m.flash = 0.12;
  if (m.hp <= 0) {
    var st = mStat(m), g = Math.round(st.gold * 1.4);
    S.gold += g; S.stats.kills++;
    fx(S, { k: 'die', x: m.x, y: m.y, t: m.t }); fx(S, { k: 'gold', x: m.x, y: m.y - 0.3, n: g });
    if (by && S.h[by]) S.h[by].kills = (S.h[by].kills || 0) + 1;
  }
}
function hurtB(S, b, dmg) {
  b.hp -= dmg; b.flash = 0.12;
  if (b.hp <= 0) destroyB(S, b, true);
}
function destroyB(S, b, byMonster) {
  delete S.b[b.id];
  if (S.occ[idx(b.x, b.y)] === b.id) S.occ[idx(b.x, b.y)] = 0;
  S.d = S.d.filter(function (d) { return d.bid !== b.id; });
  S.bv++; S.flowDirty = true;
  if (byMonster) { S.stats.lost++; fx(S, { k: 'bdie', x: b.x + 0.5, y: b.y + 0.5, t: b.t }); }
}
function hurtHero(S, h, dmg) {
  if (h.dead) return;
  h.hp -= dmg; h.flash = 0.15;
  if (h.hp <= 0) { h.hp = 0; h.dead = true; h.respawn = 7; fx(S, { k: 'hdie', x: h.x, y: h.y }); }
}
function hurtD(S, d, dmg) { d.hp -= dmg; d.flash = 0.12; if (d.hp <= 0) fx(S, { k: 'die', x: d.x, y: d.y, t: 'def' }); }

/* targets for towers: monsters in range, closest to the keep first */
function inRange(S, x, y, rng, air) {
  var out = [], r2 = rng * rng;
  for (var i = 0; i < S.m.length; i++) { var m = S.m[i]; if (m.hp <= 0) continue; if (!air && mStat(m).fly) continue; if (d2(x, y, m.x, m.y) <= r2) out.push(m); }
  return out;
}
function prog(S, m) { /* lower = closer to the keep */
  if (mStat(m).fly || !S.dist) return HK.dist(m.x, m.y, 15.5, 10.5);
  var tx = Math.floor(m.x), ty = Math.floor(m.y); return inb(tx, ty) ? S.dist[idx(tx, ty)] : 99;
}
function firstOf(S, list) { var best = null, bp = 1e9; list.forEach(function (m) { var p = prog(S, m); if (p < bp) { bp = p; best = m; } }); return best; }
function nearest(list, x, y) { var best = null, bd = 1e9; list.forEach(function (m) { var dd = d2(x, y, m.x, m.y); if (dd < bd) { bd = dd; best = m; } }); return best; }
function shoot(S, kind, x, y, m, dmg, by, extra) {
  var dd = HK.dist(x, y, m.x, m.y), spd = kind === 'shell' ? 5.5 : kind === 'bolt' ? 8 : 11, dur = Math.max(0.08, dd / spd);
  var p = { k: kind, x: x, y: y, tid: m.id, tx: m.x, ty: m.y, t: 0, dur: dur, dmg: dmg, by: by };
  if (extra) for (var e in extra) p[e] = extra[e];
  S.p.push(p);
  fx(S, { k: 'p', pk: kind, x1: x, y1: y, x2: m.x, y2: m.y, tid: m.id, dur: dur });
}

/* ---------- actions (from any player; checked here) ---------- */
HK.canBuild = function (S, t, x, y) {
  var B = HK.B[t]; if (!B) return 'That isn\'t a building.';
  if (!inb(x, y)) return 'That spot is off the map.';
  var i = idx(x, y);
  if (S.occ[i] !== 0) return 'Something is already built there.';
  if (HK.SOLID[S.map.t[i]]) return 'You can\'t build on trees, rocks or water.';
  if (HK.isGate(x, y)) return 'You can\'t build on a monster gate.';
  if (B.unlock && S.wave < B.unlock - 1) return B.n + ' unlocks after night ' + (B.unlock - 1) + '.';
  if (S.gold < B.cost) return 'You need ' + B.cost + ' gold for a ' + B.n + '.';
  if (B.block) {
    var cx = x + 0.5, cy = y + 0.5, k;
    for (k in S.h) { var h = S.h[k]; if (!h.dead && Math.abs(h.x - cx) < 0.5 + 0.3 && Math.abs(h.y - cy) < 0.5 + 0.3) return 'A hero is standing there.'; }
    for (k = 0; k < S.d.length; k++) if (Math.abs(S.d[k].x - cx) < 0.75 && Math.abs(S.d[k].y - cy) < 0.75) return 'A defender is standing there.';
    for (k = 0; k < S.m.length; k++) if (Math.abs(S.m[k].x - cx) < 0.5 + mStat(S.m[k]).r && Math.abs(S.m[k].y - cy) < 0.5 + mStat(S.m[k]).r) return 'A monster is in the way.';
  }
  return '';
};
HK.act = function (S, pid, a) {
  if (!a || S.ph === 'lost') return '';
  var b, B, why;
  if (a.a === 'build') {
    var t = String(a.t), x = a.x | 0, y = a.y | 0;
    why = HK.canBuild(S, t, x, y); if (why) return why;
    B = HK.B[t]; S.gold -= B.cost;
    b = { id: S.nid++, t: t, x: x, y: y, lv: 1, hp: B.hp[0], max: B.hp[0], cd: 0.3, spent: B.cost };
    S.b[b.id] = b; S.occ[idx(x, y)] = b.id; S.bv++; S.flowDirty = true; S.stats.built++;
    fx(S, { k: 'build', x: x + 0.5, y: y + 0.5 });
    return '';
  }
  b = S.b[a.id | 0];
  if (a.a === 'upgrade') {
    if (!b) return 'That building is gone.'; B = HK.B[b.t];
    if (b.lv >= 3) return 'It is already as strong as it gets.';
    var c = B.up[b.lv - 1]; if (S.gold < c) return 'You need ' + c + ' gold to upgrade it.';
    S.gold -= c; b.spent += c; b.lv++; var add = B.hp[b.lv - 1] - b.max; b.max = B.hp[b.lv - 1]; b.hp = Math.min(b.max, b.hp + add);
    S.bv++; S.flowDirty = true; fx(S, { k: 'build', x: b.x + 0.5, y: b.y + 0.5, up: 1 }); return '';
  }
  if (a.a === 'sell') {
    if (!b) return 'That building is gone.';
    var back = Math.floor(b.spent * 0.5 * Math.max(0.2, b.hp / b.max)); S.gold += back;
    fx(S, { k: 'gold', x: b.x + 0.5, y: b.y + 0.2, n: back }); destroyB(S, b, false); return '';
  }
  if (a.a === 'repair') {
    if (!b) return 'That building is gone.'; B = HK.B[b.t];
    var cost = HK.repairCost(b); if (!cost) return 'It doesn\'t need fixing.';
    if (S.gold < cost) return 'You need ' + cost + ' gold to fix it.';
    S.gold -= cost; b.hp = b.max; S.bv++; S.flowDirty = true; fx(S, { k: 'heal', x: b.x + 0.5, y: b.y + 0.5, r: 0.6 }); return '';
  }
  if (a.a === 'train') {
    if (!b || b.t !== 'barracks') return 'Pick a barracks first.';
    var Dk = HK.D[a.k]; if (!Dk) return '';
    var have = S.d.filter(function (d) { return d.bid === b.id; }).length;
    if (have >= HK.B.barracks.cap[b.lv - 1]) return 'This barracks is full. Upgrade it to train more.';
    if (S.gold < Dk.cost) return 'You need ' + Dk.cost + ' gold to train a ' + Dk.n + '.';
    S.gold -= Dk.cost;
    var spot = HK.openNear(S, b.x, b.y);
    S.d.push({ id: S.nid++, k: a.k, bid: b.id, x: spot.x, y: spot.y, hp: Dk.hp, max: Dk.hp, cd: 0, slot: have });
    S.bv++; fx(S, { k: 'build', x: spot.x, y: spot.y }); return '';
  }
  if (a.a === 'night') { if (S.ph === 'day') { var early = Math.floor(Math.max(0, S.timer) / 3); if (early > 0) { S.gold += early; fx(S, { k: 'gold', x: 15.5, y: 9, n: early }); } HK.startNight(S); } return ''; }
  if (a.a === 'ability') { var h = S.h[pid]; if (h) return HK.ability(S, h); return ''; }
  if (a.a === 'endless') { if (S.ph === 'won') { S.endless = true; S.ph = 'day'; S.timer = 45; } return ''; }
  return '';
};
HK.repairCost = function (b) { if (b.hp >= b.max - 0.5) return 0; var B = HK.B[b.t]; return Math.max(1, Math.ceil((b.max - b.hp) / b.max * (B.cost * 0.4 + (b.spent - B.cost) * 0.25))); };
HK.openNear = function (S, bx, by) {
  var best = null;
  for (var r = 1; r <= 3 && !best; r++) for (var oy = -r; oy <= r && !best; oy++) for (var ox = -r; ox <= r; ox++) {
    var x = bx + ox, y = by + oy; if (!HK.solid(S, x, y)) { best = { x: x + 0.5, y: y + 0.5 }; break; }
  }
  return best || { x: bx + 0.5, y: by + 1.5 };
};

/* ---------- nights ---------- */
HK.activeGates = function (w) { return HK.GATES.filter(function (g) { return g.open <= w; }); };
HK.startNight = function (S) {
  S.wave++; S.ph = 'night'; S.timer = 0; S.nightT = 0; S.lateT = 0; S.sunWarn = 0;
  var w = S.wave, P = playerCount(S), D = HK.DIFF[S.diff];
  var budget = (6 + w * 3.4 + w * w * 0.15) * (1 + 0.3 * (P - 1));
  var kinds = Object.keys(HK.M).filter(function (k) { var M = HK.M[k]; return !M.boss && (M.from || 1) <= w; });
  var r = HK.rng(w * 7919 + S.stats.kills + 13), list = [], gates = HK.activeGates(w);
  while (budget > 0) {
    var k = kinds[Math.floor(r() * kinds.length)]; if (r() < 0.3) k = 'gloom';
    list.push(k); budget -= HK.M[k].c;
  }
  var gap = Math.max(0.32, 1.15 - w * 0.035) / (1 + 0.2 * (P - 1)), t = 1.5;
  S.q = list.map(function (k, i) { t += gap * (0.6 + r() * 0.8); return { k: k, at: t, g: i % gates.length }; });
  var boss = HK.BOSS[w] || (w > HK.WIN_WAVE && w % 5 === 0 ? ['bramble', 'hollowk', 'mist', 'heart'][(w / 5 - 1) % 4] : '');
  if (boss) S.q.push({ k: boss, at: Math.min(10, t * 0.4), g: 0, boss: 1 });
  S.q.sort(function (a, b) { return a.at - b.at; });
  S.hpMul = D.hp * (1 + 0.085 * (w - 1) + (w > 20 ? 0.12 * (w - 20) : 0)) * (1 + 0.32 * (P - 1));
  fx(S, { k: 'night', w: w, boss: boss });
};
function spawn(S, k, g, boss) {
  var gate = HK.activeGates(S.wave)[g] || HK.GATES[0], M = HK.M[k], hp = Math.round(M.hp * S.hpMul * (boss ? 0.8 : 1));
  var m = { id: S.nid++, t: k, x: gate.x + 0.5, y: gate.y + 0.5, hp: hp, max: hp, cd: 0.5, slow: 0, stun: 0, off: (Math.random() - 0.5) * 0.36, sum: 6 };
  S.m.push(m);
  if (boss) fx(S, { k: 'boss', t: k });
  return m;
}
function dawn(S) {
  var D = HK.DIFF[S.diff], bonus = 30 + S.wave * 8, mines = 0;
  for (var k in S.b) { var b = S.b[k]; if (b.t === 'mine') { mines += HK.B.mine.pay[b.lv - 1]; fx(S, { k: 'gold', x: b.x + 0.5, y: b.y + 0.2, n: HK.B.mine.pay[b.lv - 1] }); } }
  S.gold += bonus + mines; S.lastBonus = bonus; S.lastMines = mines;
  for (var h in S.h) { var hh = S.h[h]; if (hh.dead) { hh.dead = false; hh.respawn = 0; hh.tp = (hh.tp || 0) + 1; var sp = HK.heroSpawn(S, h); hh.x = sp.x; hh.y = sp.y; } hh.hp = hh.max; }
  S.d.forEach(function (d) { d.hp = d.max; });
  if (S.wave >= HK.WIN_WAVE && !S.endless) { S.ph = 'won'; fx(S, { k: 'won' }); return; }
  S.ph = 'day'; S.timer = S.wave < 3 ? 50 : 40;
  fx(S, { k: 'dawn', w: S.wave, bonus: bonus, mines: mines });
  void D;
}

/* ---------- heroes ---------- */
HK.heroSpawn = function (S, pid) {
  var n = 0; for (var k in S.h) { if (k === pid) break; n++; }
  var spots = [[15.5, 12.6], [13.5, 12.6], [17.5, 12.6], [15.5, 8.4]], s = spots[n % 4];
  return { x: s[0], y: s[1] };
};
HK.addHero = function (S, pid, cls, name, col) {
  var C = HK.HERO[cls] || HK.HERO.knight;
  var h = S.h[pid] = { id: pid, cls: HK.HERO[cls] ? cls : 'knight', name: name, col: col, x: 0, y: 0, hp: C.hp, max: C.hp, cd: 0, ab: 0, dead: false, respawn: 0, tp: 1, kills: 0, mx: 0, my: 0, face: 1 };
  var sp = HK.heroSpawn(S, pid); h.x = sp.x; h.y = sp.y;
  return h;
};
/* move a round body, sliding along walls */
HK.moveBody = function (S, e, dx, dy, r) {
  r = r || 0.3;
  function hit(x, y) {
    var x0 = Math.floor(x - r), x1 = Math.floor(x + r), y0 = Math.floor(y - r), y1 = Math.floor(y + r);
    for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) if (HK.solid(S, tx, ty, true)) return true;
    return false;
  }
  var stuck = hit(e.x, e.y);
  if (dx) { var nx = e.x + dx; if (stuck || !hit(nx, e.y)) e.x = nx; }
  if (dy) { var ny = e.y + dy; if (stuck || !hit(e.x, ny)) e.y = ny; }
  e.x = Math.max(r, Math.min(W - r, e.x)); e.y = Math.max(r, Math.min(H - r, e.y));
};
HK.ability = function (S, h) {
  if (h.dead) return 'You can use it again when you\'re back.';
  if (h.ab > 0) return '';
  var C = HK.HERO[h.cls];
  if (h.cls === 'knight') {
    S.m.forEach(function (m) { if (m.hp > 0 && !mStat(m).fly && d2(h.x, h.y, m.x, m.y) < 1.9 * 1.9) { hurtM(S, m, 34 + S.wave * 2, h.id); m.stun = mStat(m).boss ? 0.5 : 1.4; } });
    fx(S, { k: 'slam', x: h.x, y: h.y, r: 1.9 });
  } else if (h.cls === 'ranger') {
    var list = S.m.filter(function (m) { return m.hp > 0 && d2(h.x, h.y, m.x, m.y) < 6.5 * 6.5; }).sort(function (a, b) { return d2(h.x, h.y, a.x, a.y) - d2(h.x, h.y, b.x, b.y); }).slice(0, 8);
    if (!list.length) return 'No monsters close enough.';
    for (var i = 0; i < 10; i++) shoot(S, 'arrow', h.x, h.y, list[i % list.length], 14 + S.wave * 1.2, h.id);
  } else {
    for (var k in S.b) { var b = S.b[k]; if (d2(h.x, h.y, b.x + 0.5, b.y + 0.5) < 3.2 * 3.2) b.hp = Math.min(b.max, b.hp + b.max * 0.4); }
    var kp = keepNear(h.x, h.y); if (d2(h.x, h.y, kp.x, kp.y) < 3.2 * 3.2) S.keep.hp = Math.min(S.keep.max, S.keep.hp + 60);
    for (var j in S.h) { var o = S.h[j]; if (!o.dead && d2(h.x, h.y, o.x, o.y) < 3.2 * 3.2) o.hp = Math.min(o.max, o.hp + 50); }
    S.d.forEach(function (d) { if (d2(h.x, h.y, d.x, d.y) < 3.2 * 3.2) d.hp = Math.min(d.max, d.hp + 50); });
    S.bv++; fx(S, { k: 'heal', x: h.x, y: h.y, r: 3.2 });
  }
  h.ab = C.abCd;
  return '';
};

/* ---------- one step of the game ---------- */
HK.step = function (S, dt) {
  if (S.ph === 'lost' || S.ph === 'won') { tickFx(S, dt); return; }
  S.time += dt;
  if (S.flowDirty) HK.flow(S);
  if (S.ph === 'day') { S.timer -= dt; if (S.timer <= 0) HK.startNight(S); }
  else {
    S.nightT += dt;
    while (S.q.length && S.q[0].at <= S.nightT) { var s = S.q.shift(); spawn(S, s.k, s.g, s.boss); }
    if (!S.q.length && !S.m.length) dawn(S);
    else if (!S.q.length) { /* a very long night: the sunrise wears the last monsters down */
      S.lateT = (S.lateT || 0) + dt;
      if (S.lateT > 150) { if (!S.sunWarn) { S.sunWarn = 1; fx(S, { k: 'sun' }); } S.m.forEach(function (m) { hurtM(S, m, m.max * 0.04 * dt); }); }
    }
  }
  stepKeep(S, dt); stepHeroes(S, dt); stepTowers(S, dt); stepDefenders(S, dt); stepMonsters(S, dt); stepShots(S, dt);
  S.m = S.m.filter(function (m) { return m.hp > 0; });
  S.d = S.d.filter(function (d) { if (d.hp > 0) return true; S.bv++; return false; });
  if (S.keep.hp <= 0 && S.ph !== 'lost') { S.keep.hp = 0; S.ph = 'lost'; fx(S, { k: 'lost' }); }
  tickFx(S, dt);
};
function tickFx(S, dt) {
  var k, o;
  for (k in S.b) { o = S.b[k]; if (o.flash) o.flash = Math.max(0, o.flash - dt); }
  S.m.forEach(function (m) { if (m.flash) m.flash = Math.max(0, m.flash - dt); });
}

function stepHeroes(S, dt) {
  for (var k in S.h) {
    var h = S.h[k], C = HK.HERO[h.cls];
    if (h.flash) h.flash = Math.max(0, h.flash - dt);
    if (h.ab > 0) h.ab = Math.max(0, h.ab - dt);
    if (h.dead) { h.respawn -= dt; if (h.respawn <= 0) { h.dead = false; h.hp = h.max; h.tp = (h.tp || 0) + 1; var sp = HK.heroSpawn(S, k); h.x = sp.x; h.y = sp.y; } continue; }
    h.hp = Math.min(h.max, h.hp + dt * (S.ph === 'day' ? 6 : 1));
    h.cd -= dt;
    if (h.cd <= 0) {
      var list = inRange(S, h.x, h.y, C.rng + 0.25, h.cls !== 'knight');
      var m = nearest(list, h.x, h.y);
      if (m) {
        h.cd = C.rate; h.face = m.x < h.x ? -1 : 1; h.swing = 0.2;
        if (h.cls === 'knight') { hurtM(S, m, C.dmg + S.wave * 0.6, h.id); fx(S, { k: 'hit', x: m.x, y: m.y, s: 'sword' }); }
        else shoot(S, h.cls === 'ranger' ? 'arrow' : 'bolt', h.x, h.y - 0.2, m, C.dmg + S.wave * 0.45, h.id);
      }
    }
    if (h.swing) h.swing = Math.max(0, h.swing - dt);
    if (h.cls === 'mender') { /* fixes nearby buildings */
      for (var bk in S.b) { var b = S.b[bk]; if (b.hp < b.max && d2(h.x, h.y, b.x + 0.5, b.y + 0.5) < 1.7 * 1.7) { b.hp = Math.min(b.max, b.hp + dt * (6 + S.wave * 0.5)); h.fixing = 0.3; } }
      var kp = keepNear(h.x, h.y); if (S.keep.hp < S.keep.max && d2(h.x, h.y, kp.x, kp.y) < 1.5 * 1.5) { S.keep.hp = Math.min(S.keep.max, S.keep.hp + dt * 4); h.fixing = 0.3; }
      if (h.fixing) h.fixing = Math.max(0, h.fixing - dt);
    }
  }
}

/* the keep has a few archers of its own */
function stepKeep(S, dt) {
  S.keepCd = (S.keepCd || 0) - dt; if (S.keepCd > 0) return;
  var m = firstOf(S, inRange(S, 15.5, 10.5, 3.4, 1));
  if (m) { S.keepCd = 0.9; shoot(S, 'arrow', 15.5, 9.4, m, 7 + S.wave * 0.8); }
}
function stepTowers(S, dt) {
  for (var k in S.b) {
    var b = S.b[k], B = HK.B[b.t], L = b.lv - 1, c = bcenter(b);
    if (!B.rate) continue;
    b.cd -= dt; if (b.cd > 0) continue;
    if (b.t === 'archer') { var m = firstOf(S, inRange(S, c.x, c.y, B.rng[L], 1)); if (m) { b.cd = B.rate[L]; shoot(S, 'arrow', c.x, c.y - 0.6, m, B.dmg[L]); b.aim = Math.atan2(m.y - c.y, m.x - c.x); } }
    else if (b.t === 'bomb') { var m2 = firstOf(S, inRange(S, c.x, c.y, B.rng[L], 0)); if (m2) { b.cd = B.rate[L]; shoot(S, 'shell', c.x, c.y - 0.4, m2, B.dmg[L], null, { splash: B.splash[L], fixed: 1 }); b.aim = Math.atan2(m2.y - c.y, m2.x - c.x); } }
    else if (b.t === 'frost') {
      var l3 = inRange(S, c.x, c.y, B.rng[L], 1);
      if (l3.length) { b.cd = B.rate[L]; l3.forEach(function (m) { m.slow = Math.max(m.slow, B.slow[L] * (mStat(m).boss ? 0.5 : 1)); m.slowT = 1.3; hurtM(S, m, B.dmg[L]); }); fx(S, { k: 'frost', x: c.x, y: c.y, r: B.rng[L] }); }
    }
    else if (b.t === 'storm') {
      var first = firstOf(S, inRange(S, c.x, c.y, B.rng[L], 1));
      if (first) {
        b.cd = B.rate[L]; var hitL = [first], pts = [[c.x, c.y - 0.7], [first.x, first.y]], cur = first, dmg = B.dmg[L];
        hurtM(S, first, dmg);
        for (var j = 1; j < B.chain[L]; j++) {
          var nx = nearest(S.m.filter(function (m) { return m.hp > 0 && hitL.indexOf(m) < 0 && d2(cur.x, cur.y, m.x, m.y) < 2.4 * 2.4; }), cur.x, cur.y);
          if (!nx) break; dmg *= 0.8; hurtM(S, nx, dmg); hitL.push(nx); pts.push([nx.x, nx.y]); cur = nx;
        }
        fx(S, { k: 'zap', pts: pts });
      }
    }
    else if (b.t === 'spikes') {
      var any = false;
      S.m.forEach(function (m) { if (m.hp > 0 && !mStat(m).fly && Math.floor(m.x) === b.x && Math.floor(m.y) === b.y) { hurtM(S, m, B.dmg[L]); any = true; } });
      if (any) { b.cd = B.rate[L]; b.hp -= 1 + L * 0.5; b.flash = 0.15; fx(S, { k: 'hit', x: c.x, y: c.y, s: 'spike' }); if (b.hp <= 0) destroyB(S, b, true); S.bv++; }
    }
  }
}

function stepDefenders(S, dt) {
  S.d.forEach(function (d) {
    var Dk = HK.D[d.k], b = S.b[d.bid]; if (!b) { d.hp = 0; return; }
    if (d.flash) d.flash = Math.max(0, d.flash - dt);
    var home = { x: b.x + 0.5 + [0, 1, -1, 0][d.slot % 4] * 0.9, y: b.y + 0.5 + [1.1, 0.6, 0.6, -1][d.slot % 4] * 0.9 };
    d.cd -= dt;
    var leash = 3.6, tgt = null;
    if (d.k === 'cleric') {
      var hurt = null, hp = 1;
      S.d.forEach(function (o) { if (o.hp > 0 && o.hp < o.max && d2(d.x, d.y, o.x, o.y) < Dk.rng * Dk.rng * 2 && o.hp / o.max < hp) { hp = o.hp / o.max; hurt = o; } });
      for (var hk in S.h) { var hh = S.h[hk]; if (!hh.dead && hh.hp < hh.max && d2(d.x, d.y, hh.x, hh.y) < Dk.rng * Dk.rng * 2 && hh.hp / hh.max < hp) { hp = hh.hp / hh.max; hurt = hh; } }
      if (hurt && d.cd <= 0) { d.cd = Dk.rate; hurt.hp = Math.min(hurt.max, hurt.hp + Dk.heal + S.wave * 0.5); fx(S, { k: 'heal', x: hurt.x, y: hurt.y, r: 0.4 }); }
    }
    S.m.forEach(function (m) { if (m.hp <= 0) return; if (d.k === 'foot' && mStat(m).fly) return; if (d2(home.x, home.y, m.x, m.y) > leash * leash) return; if (!tgt || d2(d.x, d.y, m.x, m.y) < d2(d.x, d.y, tgt.x, tgt.y)) tgt = m; });
    var gx = home.x, gy = home.y;
    if (tgt) {
      var dd = HK.dist(d.x, d.y, tgt.x, tgt.y);
      if (dd > Dk.rng + mStat(tgt).r * 0.5) { gx = tgt.x; gy = tgt.y; }
      else { gx = d.x; gy = d.y; if (d.cd <= 0 && d.k !== 'cleric') { d.cd = Dk.rate; d.face = tgt.x < d.x ? -1 : 1; d.swing = 0.2; if (d.k === 'foot') { hurtM(S, tgt, Dk.dmg + S.wave * 0.5); fx(S, { k: 'hit', x: tgt.x, y: tgt.y, s: 'sword' }); } else shoot(S, 'arrow', d.x, d.y - 0.2, tgt, Dk.dmg + S.wave * 0.4); } else if (d.cd <= 0 && d.k === 'cleric') { d.cd = Dk.rate; shoot(S, 'bolt', d.x, d.y - 0.2, tgt, Dk.dmg + S.wave * 0.3); } }
    }
    if (d.swing) d.swing = Math.max(0, d.swing - dt);
    var mx = gx - d.x, my = gy - d.y, ml = Math.sqrt(mx * mx + my * my);
    if (ml > 0.08) { var sp = Math.min(ml, Dk.spd * dt); HK.moveBody(S, d, mx / ml * sp, my / ml * sp, 0.26); d.walk = (d.walk || 0) + dt; if (Math.abs(mx) > 0.05) d.face = mx < 0 ? -1 : 1; }
  });
}

function stepMonsters(S, dt) {
  var heroes = []; for (var k in S.h) if (!S.h[k].dead) heroes.push(S.h[k]);
  S.m.forEach(function (m) {
    if (m.hp <= 0) return;
    var M = mStat(m);
    if (m.slowT > 0) { m.slowT -= dt; if (m.slowT <= 0) m.slow = 0; }
    if (m.stun > 0) { m.stun -= dt; return; }
    m.cd -= dt;
    var spd = M.spd * (1 - m.slow) * dt;
    m.walk = (m.walk || 0) + dt * (1 - m.slow);
    /* bosses call helpers now and then */
    if (M.summon) { m.sum -= dt; if (m.sum <= 0) { m.sum = 7; for (var s = 0; s < 3; s++) { var c = spawn(S, M.summon, 0, 0); c.x = m.x + (Math.random() - 0.5); c.y = m.y + (Math.random() - 0.5); c.hp = c.max = Math.round(c.max * 0.6); } fx(S, { k: 'summon', x: m.x, y: m.y }); } }
    /* fight heroes and defenders who get in the way */
    var foe = null, fr = M.ranged ? M.ranged : M.r + 0.55;
    heroes.forEach(function (h) { if (d2(m.x, m.y, h.x, h.y) < fr * fr && (!foe || d2(m.x, m.y, h.x, h.y) < d2(m.x, m.y, foe.x, foe.y))) foe = h; });
    S.d.forEach(function (d) { if (d.hp > 0 && d2(m.x, m.y, d.x, d.y) < fr * fr && (!foe || d2(m.x, m.y, d.x, d.y) < d2(m.x, m.y, foe.x, foe.y))) foe = d; });
    if (foe) {
      m.face = foe.x < m.x ? -1 : 1;
      if (m.cd <= 0) { m.cd = M.rate; m.atk = 0.25; if (M.ranged) fx(S, { k: 'p', pk: 'hex', x1: m.x, y1: m.y, x2: foe.x, y2: foe.y, dur: 0.3 }); if (foe.cls) hurtHero(S, foe, M.dmg); else hurtD(S, foe, M.dmg); }
      if (m.atk) m.atk = Math.max(0, m.atk - dt);
      return;
    }
    if (m.atk) m.atk = Math.max(0, m.atk - dt);
    var k = HK.KEEP;
    if (M.fly) {
      var kp = keepNear(m.x, m.y), dk = HK.dist(m.x, m.y, kp.x, kp.y);
      if (dk <= M.r + 0.15) { if (m.cd <= 0) { m.cd = M.rate; m.atk = 0.25; S.keep.hp -= M.dmg; S.keep.flash = 0.15; fx(S, { k: 'hit', x: m.x, y: m.y, s: 'keep' }); } return; }
      var tx = k.x + 1.5 + m.off * 2, ty = k.y + 1.5 - m.off * 2, dl = HK.dist(m.x, m.y, tx, ty);
      m.x += (tx - m.x) / dl * spd; m.y += (ty - m.y) / dl * spd; m.face = tx < m.x ? -1 : 1; return;
    }
    var tx0 = Math.floor(m.x), ty0 = Math.floor(m.y);
    if (!inb(tx0, ty0)) { m.x = Math.max(0.3, Math.min(W - 0.3, m.x)); m.y = Math.max(0.3, Math.min(H - 0.3, m.y)); return; }
    var here = idx(tx0, ty0);
    var nxt = S.next[here];
    if (S.occ[here] === -1 || nxt < 0 || HK.inKeep(nxt % W, (nxt / W) | 0)) {
      var kp2 = keepNear(m.x, m.y);
      if (HK.dist(m.x, m.y, kp2.x, kp2.y) <= (M.ranged || M.r + 0.12) || S.occ[here] === -1) { if (m.cd <= 0) { m.cd = M.rate; m.atk = 0.25; if (M.ranged) fx(S, { k: 'p', pk: 'hex', x1: m.x, y1: m.y, x2: kp2.x, y2: kp2.y, dur: 0.3 }); S.keep.hp -= M.dmg; S.keep.flash = 0.15; fx(S, { k: 'hit', x: m.x, y: m.y, s: 'keep' }); } return; }
      var dl2 = HK.dist(m.x, m.y, kp2.x, kp2.y); m.x += (kp2.x - m.x) / dl2 * spd; m.y += (kp2.y - m.y) / dl2 * spd; return;
    }
    var nx = nxt % W, ny = (nxt / W) | 0, o = S.occ[nxt];
    var cx = nx + 0.5, cy = ny + 0.5;
    if (nx === tx0) cx += m.off; else cy += m.off;
    if (o > 0 && S.b[o] && HK.B[S.b[o].t].block) {
      var b = S.b[o], edge = HK.dist(m.x, m.y, nx + 0.5, ny + 0.5);
      if (edge <= 0.5 + M.r + 0.08) { m.face = nx + 0.5 < m.x ? -1 : 1; if (m.cd <= 0) { m.cd = M.rate; m.atk = 0.25; if (M.ranged) fx(S, { k: 'p', pk: 'hex', x1: m.x, y1: m.y, x2: nx + 0.5, y2: ny + 0.5, dur: 0.25 }); hurtB(S, b, M.dmg * (M.wallx || 1)); fx(S, { k: 'hit', x: (m.x + nx + 0.5) / 2, y: (m.y + ny + 0.5) / 2, s: 'wall' }); } return; }
    }
    var ddx = cx - m.x, ddy = cy - m.y, dl3 = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
    m.x += ddx / dl3 * Math.min(spd, dl3 + 0.01); m.y += ddy / dl3 * Math.min(spd, dl3 + 0.01);
    if (Math.abs(ddx) > 0.02) m.face = ddx < 0 ? -1 : 1;
  });
}

function stepShots(S, dt) {
  var keep = [];
  S.p.forEach(function (p) {
    p.t += dt;
    var m = null; for (var i = 0; i < S.m.length; i++) if (S.m[i].id === p.tid) { m = S.m[i]; break; }
    if (m && !p.fixed) { p.tx = m.x; p.ty = m.y; }
    if (p.t < p.dur) { keep.push(p); return; }
    if (p.k === 'shell') {
      S.m.forEach(function (o) { if (o.hp > 0 && !mStat(o).fly && d2(p.tx, p.ty, o.x, o.y) < p.splash * p.splash) hurtM(S, o, p.dmg, p.by); });
      fx(S, { k: 'boom', x: p.tx, y: p.ty, r: p.splash });
    } else if (m && m.hp > 0) { hurtM(S, m, p.dmg, p.by); fx(S, { k: 'hit', x: m.x, y: m.y, s: p.k }); }
  });
  S.p = keep;
}

/* ---------- saving a solo game at dawn ---------- */
HK.pack = function (S) {
  var b = []; for (var k in S.b) { var o = S.b[k]; b.push([o.t, o.x, o.y, o.lv, Math.round(o.hp), o.spent, o.id]); }
  var d = S.d.map(function (o) { return [o.k, o.bid, o.slot]; });
  var hs = []; for (var hk in S.h) hs.push([S.h[hk].cls, S.h[hk].name, S.h[hk].col]);
  return { v: HK.VER, map: S.mapId, diff: S.diff, wave: S.wave, gold: S.gold, keep: Math.round(S.keep.hp), b: b, d: d, endless: S.endless, stats: S.stats, nid: S.nid, h: hs, at: Date.now() };
};
HK.unpack = function (o) {
  if (!o || o.v !== HK.VER) return null;
  var S = HK.newGame(o.map, o.diff);
  S.wave = o.wave | 0; S.gold = o.gold | 0; S.keep.hp = Math.min(S.keep.max, o.keep | 0); S.endless = !!o.endless; S.stats = o.stats || S.stats; S.nid = o.nid || 1000;
  (o.b || []).forEach(function (a) { var B = HK.B[a[0]]; if (!B) return; var b = { id: a[6], t: a[0], x: a[1], y: a[2], lv: a[3], hp: a[4], max: B.hp[a[3] - 1], cd: 0.3, spent: a[5] }; S.b[b.id] = b; S.occ[idx(b.x, b.y)] = b.id; });
  (o.d || []).forEach(function (a) { var b = S.b[a[1]]; if (!b) return; var Dk = HK.D[a[0]], sp = HK.openNear(S, b.x, b.y); S.d.push({ id: S.nid++, k: a[0], bid: a[1], x: sp.x, y: sp.y, hp: Dk.hp, max: Dk.hp, cd: 0, slot: a[2] }); });
  S.ph = 'day'; S.timer = 45; S.flowDirty = true;
  return S;
};
})();

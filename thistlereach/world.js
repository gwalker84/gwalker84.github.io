/* Thistlereach: world and dungeon maker. The world is the same for every player (fixed seed). */
(function () {
'use strict';
var TR = window.TR = window.TR || {};

var T = TR.T = { DEEP: 0, SHALLOW: 1, SAND: 2, GRASS: 3, TREE: 4, HILL: 5, MOUNT: 6, SWAMP: 7, SNOW: 8, SNOWTREE: 9, ROAD: 10, COBBLE: 11, WALL: 12, WOOD: 13, BRIDGE: 14,
  ASH: 15, LAVA: 16, CFLOOR: 17, CWALL: 18, DOWN: 19, UP: 20, DARK: 21, FLOWERS: 22, DOOR: 23, SNOWMOUNT: 24, BASALT: 25, DARKTREE: 26, SWAMPTREE: 27, FENCE: 28,
  LEAVES: 29, AMBERTREE: 30, DUNE: 31, CACTUS: 32, MESA: 33, HEATH: 34, GLASS: 35, SHARD: 36 };
TR.TILE = [];
function td(id, o) { TR.TILE[id] = o; }
td(T.DEEP, { name: 'Deep water', solid: 1, water: 2 });
td(T.SHALLOW, { name: 'Water', solid: 1, water: 1 });
td(T.SAND, { name: 'Sand' });
td(T.GRASS, { name: 'Grass' });
td(T.TREE, { name: 'Tree', solid: 1, tree: 1 });
td(T.HILL, { name: 'Rocky ground' });
td(T.MOUNT, { name: 'Mountain', solid: 1, rock: 1 });
td(T.SWAMP, { name: 'Swamp', slow: 0.7 });
td(T.SNOW, { name: 'Snow', slow: 0.9 });
td(T.SNOWTREE, { name: 'Pine tree', solid: 1, tree: 1 });
td(T.ROAD, { name: 'Road', fast: 1.1 });
td(T.COBBLE, { name: 'Cobblestones', fast: 1.1 });
td(T.WALL, { name: 'Wall', solid: 1 });
td(T.WOOD, { name: 'Wood floor' });
td(T.BRIDGE, { name: 'Bridge' });
td(T.ASH, { name: 'Ash' });
td(T.LAVA, { name: 'Lava', solid: 1, lava: 1 });
td(T.CFLOOR, { name: 'Cave floor' });
td(T.CWALL, { name: 'Cave wall', solid: 1, rock: 1 });
td(T.DOWN, { name: 'Stairs down', stairs: 1 });
td(T.UP, { name: 'Stairs up', stairs: 1 });
td(T.DARK, { name: 'Dark grass' });
td(T.FLOWERS, { name: 'Wildflowers' });
td(T.DOOR, { name: 'Door' });
td(T.SNOWMOUNT, { name: 'Snowy mountain', solid: 1, rock: 1 });
td(T.BASALT, { name: 'Basalt cliff', solid: 1, rock: 1 });
td(T.DARKTREE, { name: 'Old tree', solid: 1, tree: 1 });
td(T.SWAMPTREE, { name: 'Swamp tree', solid: 1, tree: 1 });
td(T.FENCE, { name: 'Fence', solid: 1 });
td(T.LEAVES, { name: 'Fallen leaves' });
td(T.AMBERTREE, { name: 'Amber maple', solid: 1, tree: 1 });
td(T.DUNE, { name: 'Dunes', slow: 0.88 });
td(T.CACTUS, { name: 'Cactus', solid: 1, tree: 1 });
td(T.MESA, { name: 'Red rock', solid: 1, rock: 1 });
td(T.HEATH, { name: 'Heather' });
td(T.GLASS, { name: 'Starglass' });
td(T.SHARD, { name: 'Star crystal', solid: 1, rock: 1 });

/* biomes (for spawns and region names) */
var B = TR.B = { SEA: 0, SAND: 1, GRASS: 2, FOREST: 3, SWAMP: 4, HILLS: 5, SNOW: 6, ASH: 7, GROVE: 8, TOWN: 9 };
TR.BIOME_SPAWN = ['', 'sand', 'grass', 'forest', 'swamp', 'hills', 'snow', 'ash', 'grove', ''];
TR.REGION_NAME = ['Saltwind Coast', 'Saltwind Coast', 'Sunmeadow Plains', 'Whisperwood', 'Mirefen Marsh', 'Rockspire Hills', 'The Frostreach', 'The Cinder Waste', 'The Old Grove', 'Thistlereach'];

TR.rng = function (seed) {
  var a = seed >>> 0;
  return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};
function hash(x, y, s) { var h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
TR.hash = hash;
function vnoise(x, y, s) {
  var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  var a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(x, y, s) { var v = 0, amp = 0.5, f = 1, tot = 0; for (var o = 0; o < 4; o++) { v += vnoise(x * f, y * f, s + o * 17) * amp; tot += amp; amp *= 0.5; f *= 2; } return v / tot; }

TR.WORLD_W = 320; TR.WORLD_H = 320;
TR.OLD_W = 192; // the first lands keep their shape and places; newer lands lie east and south of them
TR.TOWN = { x: 80, y: 84, w: 33, h: 25 };
TR.PLOT = { x: 116, y: 99, w: 12, h: 10 };
TR.ENTRANCES = { crypt: { x: 124, y: 70 }, hollow: { x: 50, y: 134 }, frost: { x: 100, y: 25 }, ember: { x: 160, y: 158 } };
var GROVE = { x: 38, y: 112, r: 14 }, ASHC = { x: 158, y: 156 };

function mkMap(id, w, h, kind) {
  return { id: id, w: w, h: h, kind: kind, t: new Uint8Array(w * h), b: new Uint8Array(w * h), objs: {}, mobs: [], theme: kind === 'world' ? 'world' : kind };
}
TR.idx = function (m, x, y) { return y * m.w + x; };
TR.tileAt = function (m, x, y) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return m.kind === 'world' ? T.DEEP : T.CWALL; return m.t[y * m.w + x]; };
TR.solidAt = function (m, x, y) { var t = TR.tileAt(m, x, y); if (TR.TILE[t].solid) return true; var o = m.objs[y * m.w + x]; return !!(o && o.solid); };

TR.makeWorld = function () {
  var W = TR.WORLD_W, H = TR.WORLD_H, m = mkMap('world', W, H, 'world');
  var S = 9241, R = TR.rng(S);
  var forced = [{ x: TR.TOWN.x + TR.TOWN.w / 2, y: TR.TOWN.y + TR.TOWN.h / 2, r: 22, e: 0.5 }];
  forced.push({ x: TR.PLOT.x + 6, y: TR.PLOT.y + 5, r: 10, e: 0.45 });
  Object.keys(TR.ENTRANCES).forEach(function (k) { var p = TR.ENTRANCES[k]; forced.push({ x: p.x, y: p.y, r: 6, e: 0.55 }); });
  var L = new Float32Array(W * H), E = new Float32Array(W * H), MO = new Float32Array(W * H);
  var OW = TR.OLD_W;
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    if (x >= OW || y >= OW) { L[y * W + x] = -1; E[y * W + x] = 0.4; MO[y * W + x] = 0.4; continue; }
    var dx = x / OW - 0.5, dy = y / OW - 0.5, d = Math.sqrt(dx * dx + dy * dy) * 2;
    var l = 1.02 - 1.22 * d + (fbm(x / 28, y / 28, S) - 0.5) * 0.8 + (fbm(x / 8, y / 8, S + 3) - 0.5) * 0.15;
    var e = fbm(x / 20, y / 20, S + 5) * 0.8 + fbm(x / 6, y / 6, S + 6) * 0.2;
    forced.forEach(function (f) { var dd = Math.hypot(x - f.x, y - f.y); if (dd < f.r) { var k = Math.min(1, (1 - dd / f.r) * 1.8); e = e * (1 - k) + 0.42 * k; l = Math.max(l, 0.35 * k + l * (1 - k)); } });
    L[y * W + x] = l; E[y * W + x] = e; MO[y * W + x] = fbm(x / 26, y / 26, S + 99);
  }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    var i = y * W + x; e = E[i]; l = L[i]; var mo = MO[i];
    var cold = y < 46 + 12 * (fbm(x / 18, 3, S + 7) - 0.5) * 2;
    var ash = Math.hypot(x - ASHC.x, y - ASHC.y) < 30 + 10 * (fbm(x / 9, y / 9, S + 11) - 0.5) * 2;
    var grove = Math.hypot(x - GROVE.x, y - GROVE.y) < GROVE.r + 4 * (fbm(x / 6, y / 6, S + 13) - 0.5);
    var t, b, h = hash(x, y, S + 21);
    if (l < -0.06) { t = T.DEEP; b = B.SEA; }
    else if (l < 0.02) { t = T.SHALLOW; b = B.SEA; }
    else if (l < 0.07) { t = cold ? T.SNOW : ash ? T.ASH : T.SAND; b = cold ? B.SNOW : ash ? B.ASH : B.SAND; }
    else if (e > 0.66) { t = cold ? T.SNOWMOUNT : ash ? T.BASALT : T.MOUNT; b = cold ? B.SNOW : ash ? B.ASH : B.HILLS; }
    else if (e > 0.59) { t = cold ? T.SNOW : ash ? T.ASH : T.HILL; b = cold ? B.SNOW : ash ? B.ASH : B.HILLS; if (!cold && !ash && h < 0.06) t = T.MOUNT; }
    else if (cold) { t = T.SNOW; b = B.SNOW; if (h < 0.13 + Math.max(0, mo - 0.5)) t = T.SNOWTREE; }
    else if (ash) { t = T.ASH; b = B.ASH; if (fbm(x / 7, y / 7, S + 31) > 0.68) t = T.LAVA; }
    else if (grove) { t = T.DARK; b = B.GROVE; if (h < 0.42) t = T.DARKTREE; }
    else if (mo > 0.64 && e < 0.5) { t = T.SWAMP; b = B.SWAMP; if (h < 0.1) t = T.SWAMPTREE; else if (fbm(x / 5, y / 5, S + 41) > 0.7) t = T.SHALLOW; }
    else if (mo > 0.47) { t = T.GRASS; b = B.FOREST; if (h < (mo - 0.47) * 3 + 0.16) t = T.TREE; }
    else { t = vnoise(x / 4, y / 4, S + 51) > 0.78 ? T.FLOWERS : T.GRASS; b = B.GRASS; if (h < 0.025) t = T.TREE; }
    m.t[i] = t; m.b[i] = b;
  }
  // town
  var TW = TR.TOWN;
  function set(x, y, t) { if (x >= 0 && y >= 0 && x < W && y < H) m.t[y * W + x] = t; }
  function obj(x, y, o) { m.objs[y * W + x] = o; }
  for (y = TW.y - 3; y < TW.y + TW.h + 3; y++) for (x = TW.x - 3; x < TW.x + TW.w + 3; x++) {
    var inside = x >= TW.x && y >= TW.y && x < TW.x + TW.w && y < TW.y + TW.h;
    set(x, y, inside ? T.COBBLE : T.GRASS); m.b[y * W + x] = B.TOWN;
  }
  for (x = TW.x; x < TW.x + TW.w; x++) { set(x, TW.y, T.FENCE); set(x, TW.y + TW.h - 1, T.FENCE); }
  for (y = TW.y; y < TW.y + TW.h; y++) { set(TW.x, y, T.FENCE); set(TW.x + TW.w - 1, y, T.FENCE); }
  var cx = TW.x + 16, cy = TW.y + 12;
  [[cx - 1, TW.y], [cx, TW.y], [cx + 1, TW.y], [cx - 1, TW.y + TW.h - 1], [cx, TW.y + TW.h - 1], [cx + 1, TW.y + TW.h - 1],
   [TW.x, cy - 1], [TW.x, cy], [TW.x, cy + 1], [TW.x + TW.w - 1, cy - 1], [TW.x + TW.w - 1, cy], [TW.x + TW.w - 1, cy + 1]].forEach(function (p) { set(p[0], p[1], T.ROAD); });
  m.npcSpots = {};
  function building(bx, by, bw, bh, npc) {
    for (var yy = by; yy < by + bh; yy++) for (var xx = bx; xx < bx + bw; xx++) {
      var edge = xx === bx || yy === by || xx === bx + bw - 1 || yy === by + bh - 1;
      set(xx, yy, edge ? T.WALL : T.WOOD);
    }
    var dxp = bx + Math.floor(bw / 2); set(dxp, by + bh - 1, T.DOOR);
    m.npcSpots[npc] = { x: dxp + 0.5, y: by + Math.floor(bh / 2) + 0.5 };
    return { door: { x: dxp, y: by + bh - 1 } };
  }
  building(TW.x + 3, TW.y + 3, 9, 7, 'pell');
  var shop = building(TW.x + 21, TW.y + 3, 8, 6, 'mabel');
  var smithy = building(TW.x + 3, TW.y + 14, 8, 6, 'torvin');
  building(TW.x + 21, TW.y + 14, 8, 6, 'wren');
  var bank = building(TW.x + 13, TW.y + 3, 6, 5, 'odessa');
  obj(TW.x + 14, TW.y + 4, { k: 'bankbox', solid: 1, name: 'Bank box' });
  m.npcSpots.fenna = { x: cx - 5.5, y: cy + 4.5 }; m.npcSpots.tobin = { x: TW.x + 12.5, y: TW.y + 20.5 }; m.npcSpots.morrow = { x: cx + 6.5, y: cy - 3.5 }; m.npcSpots.ilsa = { x: cx + 0.5, y: TW.y + TW.h - 3.5 };
  obj(smithy.door.x + 2, smithy.door.y + 1, { k: 'forge', solid: 1, name: 'Forge' });
  obj(smithy.door.x + 3, smithy.door.y + 1, { k: 'anvil', solid: 1, name: 'Anvil' });
  obj(cx + 3, cy - 1, { k: 'oven', solid: 1, name: 'Stone oven' });
  obj(cx - 3, cy - 1, { k: 'well', solid: 1, name: 'Well' });
  obj(TW.x + 8, TW.y + 11, { k: 'board', solid: 1, name: 'Bounty board' });
  obj(cx + 5, cy + 2, { k: 'crate', solid: 1, name: 'Crates' });
  obj(cx - 5, cy + 2, { k: 'barrel', solid: 1, name: 'Barrel' });
  [[cx - 2, cy - 3], [cx + 2, cy - 3], [cx - 2, cy + 4], [cx + 2, cy + 4], [TW.x + 2, cy - 2], [TW.x + TW.w - 3, cy - 2], [cx - 2, TW.y + 2], [cx + 2, TW.y + TW.h - 3]].forEach(function (q) { if (!m.objs[q[1] * W + q[0]] && m.t[q[1] * W + q[0]] === T.COBBLE) obj(q[0], q[1], { k: 'lamp', solid: 1, name: 'Street lamp' }); });
  m.home = { x: TW.x + 25.5, y: TW.y + 21.5 }; // outside the healer
  m.start = { x: cx + 0.5, y: cy + 1.5 };
  // roads to dungeons
  var gates = { n: { x: cx, y: TW.y - 1 }, s: { x: cx, y: TW.y + TW.h }, w: { x: TW.x - 1, y: cy }, e: { x: TW.x + TW.w, y: cy } };
  function road(a, b) {
    var x = a.x, y = a.y, rr = TR.rng(a.x * 31 + b.y);
    for (var n = 0; n < 900; n++) {
      for (var oy = 0; oy <= 1; oy++) for (var ox = 0; ox <= 1; ox++) {
        var xx = x + ox, yy = y + oy; if (xx < 1 || yy < 1 || xx >= W - 1 || yy >= H - 1) continue;
        var j = yy * W + xx, t = m.t[j];
        if (m.b[j] === B.TOWN) continue;
        if (t === T.DEEP || t === T.SHALLOW || t === T.LAVA) m.t[j] = T.BRIDGE;
        else if (t !== T.BRIDGE && t !== T.DOWN) m.t[j] = T.ROAD;
        delete m.objs[j];
      }
      if (Math.abs(x - b.x) <= 1 && Math.abs(y - b.y) <= 1) break;
      var dx = b.x - x, dy = b.y - y;
      if (rr() < 0.25) { if (rr() < 0.5) x += rr() < 0.5 ? 1 : -1; else y += rr() < 0.5 ? 1 : -1; }
      else if (Math.abs(dx) > Math.abs(dy)) x += Math.sign(dx); else y += Math.sign(dy);
    }
  }
  var E2 = TR.ENTRANCES;
  road(gates.e, E2.crypt); road(gates.w, E2.hollow); road(gates.n, E2.frost); road(gates.s, E2.ember);
  road(gates.w, { x: 30, y: cy + 3 }); road(gates.s, { x: cx - 30, y: TW.y + TW.h + 40 });
  m.entrances = {};
  Object.keys(E2).forEach(function (k) {
    var p = E2[k];
    for (var yy = p.y - 2; yy <= p.y + 2; yy++) for (var xx = p.x - 2; xx <= p.x + 2; xx++) {
      var j = yy * W + xx; var t = m.t[j];
      if (TR.TILE[t].solid && t !== T.BRIDGE) m.t[j] = k === 'frost' ? T.SNOW : k === 'ember' ? T.ASH : T.HILL;
      delete m.objs[j];
    }
    set(p.x, p.y, T.DOWN); m.objs[p.y * W + p.x] = { k: 'entrance', dun: k, name: TR.DUNGEONS.filter(function (d) { return d.id === k; })[0].name };
    obj(p.x - 1, p.y - 1, { k: 'pillar', solid: 1, theme: k, name: 'Old stone' }); obj(p.x + 1, p.y - 1, { k: 'pillar', solid: 1, theme: k, name: 'Old stone' });
    m.entrances[k] = p;
  });
  // the plot of land for sale east of town
  var PL = TR.PLOT;
  for (y = PL.y - 1; y <= PL.y + PL.h; y++) for (x = PL.x - 1; x <= PL.x + PL.w; x++) { var j2 = y * W + x; m.t[j2] = T.GRASS; m.b[j2] = B.TOWN; delete m.objs[j2]; }
  for (x = PL.x - 1; x <= PL.x + PL.w; x++) { m.t[(PL.y - 1) * W + x] = T.FENCE; m.t[(PL.y + PL.h) * W + x] = T.FENCE; }
  for (y = PL.y - 1; y <= PL.y + PL.h; y++) { m.t[y * W + PL.x - 1] = T.FENCE; m.t[y * W + PL.x + PL.w] = T.FENCE; }
  m.t[(PL.y + 4) * W + PL.x - 1] = T.ROAD; m.t[(PL.y + 5) * W + PL.x - 1] = T.ROAD;
  road({ x: TW.x + TW.w, y: cy }, { x: PL.x - 2, y: PL.y + 4 });
  for (y = PL.y + 4; y <= PL.y + 5; y++) for (x = TW.x + TW.w; x < PL.x; x++) { var j3 = y * W + x; if (TR.TILE[m.t[j3]].solid && m.t[j3] !== T.FENCE) m.t[j3] = T.ROAD; else if (m.t[j3] !== T.FENCE) m.t[j3] = T.ROAD; delete m.objs[j3]; }
  m.t[(PL.y + 4) * W + PL.x - 1] = T.ROAD; m.t[(PL.y + 5) * W + PL.x - 1] = T.ROAD;
  obj(PL.x, PL.y + 3, { k: 'sign', solid: 1, name: 'Plot sign' });
  m.plot = PL;
  // plants and graves
  for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
    i = y * W + x; t = m.t[i]; if (m.objs[i] || m.b[i] === B.TOWN) continue;
    var hh = hash(x, y, S + 77), p = null;
    var nearTree = TR.TILE[m.t[i - 1]].tree || TR.TILE[m.t[i + 1]].tree || TR.TILE[m.t[i - W]].tree || TR.TILE[m.t[i + W]].tree;
    if ((t === T.GRASS || t === T.FLOWERS) && m.b[i] === B.GRASS && hh < 0.014) p = 'flax';
    else if ((t === T.GRASS || t === T.DARK) && nearTree && hh < 0.035) p = 'redcap';
    else if (t === T.SWAMP && hh < 0.03) p = 'bluesage';
    else if ((t === T.HILL || t === T.ASH) && hh < 0.02) p = 'ashroot';
    else if ((t === T.SNOW || t === T.DARK) && hh < 0.014) p = 'moonpetal';
    if (p) m.objs[i] = { k: 'plant', p: p, name: TR.PLANTS[p].name };
  }
  // a little graveyard by the crypt
  for (var g = 0; g < 7; g++) { var gx = E2.crypt.x - 4 + (g % 4) * 2, gy = E2.crypt.y + 3 + Math.floor(g / 4) * 2; if (!TR.TILE[m.t[gy * W + gx]].solid) obj(gx, gy, { k: 'grave', solid: 1, name: 'Old gravestone' }); }
  return m;
};

/* What wood a tree gives, what ore a rock gives */
TR.woodAt = function (m, x, y) {
  var t = TR.tileAt(m, x, y), h = hash(x, y, 555);
  if (t === T.SNOWTREE) return 'pine';
  if (t === T.DARKTREE) return h < 0.5 ? 'ironwood' : 'yew';
  if (t === T.SWAMPTREE) return 'ash';
  var bi = m.b[y * m.w + x];
  var tc = TR.TOWN, dtown = Math.hypot(x - tc.x - tc.w / 2, y - tc.y - tc.h / 2);
  if (dtown < 40) return h < 0.85 ? 'pine' : 'oak';
  if (y < 70) return h < 0.7 ? 'pine' : 'oak';
  if (bi === B.FOREST) { var mo = fbm(x / 26, y / 26, 9241 + 99); if (mo > 0.7) return h < 0.5 ? 'yew' : 'ash'; if (mo > 0.6) return h < 0.6 ? 'oak' : 'ash'; return h < 0.55 ? 'pine' : 'oak'; }
  return h < 0.6 ? 'pine' : 'oak';
};
TR.oresAt = function (m, x, y) {
  if (m.kind !== 'world') return m.ores;
  var t = TR.tileAt(m, x, y);
  if (t === T.SNOWMOUNT) return ['iron', 'silver', 'titanium'];
  if (t === T.BASALT) return ['iron', 'silver', 'titanium'];
  return x + y > 230 || y < 80 ? ['copper', 'iron', 'silver'] : ['copper', 'iron'];
};

/* Which tree picture a tree tile uses (cached per map) */
TR.treeKindAt = function (m, x, y) {
  if (!m.tk) m.tk = new Uint8Array(m.w * m.h).fill(255);
  var i = y * m.w + x, v = m.tk[i]; if (v !== 255) return TR.TREE_KINDS[v];
  var t = m.t[i], k = t === T.SNOWTREE ? 'snowpine' : t === T.SWAMPTREE ? 'swamp' : TR.woodAt(m, x, y);
  m.tk[i] = TR.TREE_KINDS.indexOf(k); return k;
};

/* Dungeon floor */
TR.makeDungeon = function (dunId, floor) {
  var D = TR.DUNGEONS.filter(function (d) { return d.id === dunId; })[0];
  var di = TR.DUNGEONS.indexOf(D), W = 58, H = 58;
  var m = mkMap(dunId + '-' + floor, W, H, D.theme); m.dun = D; m.floor = floor; m.ores = D.ores;
  var R = TR.rng(7000 + di * 100 + floor * 7);
  for (var i = 0; i < W * H; i++) m.t[i] = T.CWALL;
  var rooms = [];
  for (var a = 0; a < 120 && rooms.length < 11; a++) {
    var rw = 5 + Math.floor(R() * 6), rh = 5 + Math.floor(R() * 5), rx = 2 + Math.floor(R() * (W - rw - 4)), ry = 2 + Math.floor(R() * (H - rh - 4));
    if (rooms.some(function (r) { return rx < r.x + r.w + 2 && rx + rw + 2 > r.x && ry < r.y + r.h + 2 && ry + rh + 2 > r.y; })) continue;
    rooms.push({ x: rx, y: ry, w: rw, h: rh, cx: rx + Math.floor(rw / 2), cy: ry + Math.floor(rh / 2) });
  }
  rooms.forEach(function (r) { for (var y = r.y; y < r.y + r.h; y++) for (var x = r.x; x < r.x + r.w; x++) m.t[y * W + x] = T.CFLOOR; });
  function carve(x, y) { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) m.t[y * W + x] = T.CFLOOR; }
  function corridor(p, q) {
    var x = p.cx, y = p.cy, horizFirst = R() < 0.5;
    function h() { while (x !== q.cx) { carve(x, y); carve(x, y + 1); x += Math.sign(q.cx - x); } }
    function v() { while (y !== q.cy) { carve(x, y); carve(x + 1, y); y += Math.sign(q.cy - y); } }
    if (horizFirst) { h(); v(); } else { v(); h(); } carve(x, y);
  }
  // connect each room to its nearest earlier room, plus 2 loops
  for (i = 1; i < rooms.length; i++) {
    var best = 0, bd = 1e9; for (var j = 0; j < i; j++) { var dd = Math.abs(rooms[i].cx - rooms[j].cx) + Math.abs(rooms[i].cy - rooms[j].cy); if (dd < bd) { bd = dd; best = j; } }
    corridor(rooms[i], rooms[best]);
  }
  for (i = 0; i < 2; i++) corridor(rooms[Math.floor(R() * rooms.length)], rooms[Math.floor(R() * rooms.length)]);
  // distances from the first room
  var dist = TR.bfs(m, rooms[0].cx, rooms[0].cy, 9999);
  rooms.forEach(function (r) { r.d = dist[r.cy * W + r.cx]; if (r.d < 0) r.d = 0; });
  var start = rooms[0], far = rooms.slice(1).sort(function (p, q) { return q.d - p.d; });
  m.t[start.cy * W + start.cx] = T.UP; m.up = { x: start.cx, y: start.cy };
  m.objs[start.cy * W + start.cx] = { k: 'stairs', dir: -1, name: floor === 1 ? 'Way out' : 'Stairs up' };
  var last = far[0];
  if (floor < 3) {
    m.t[last.cy * W + last.cx] = T.DOWN; m.down = { x: last.cx, y: last.cy };
    m.objs[last.cy * W + last.cx] = { k: 'stairs', dir: 1, name: 'Stairs down' };
  } else {
    var br = far.slice(0, 3).sort(function (p, q) { return q.w * q.h - p.w * p.h; })[0];
    m.boss = { x: br.cx + 0.5, y: br.cy + 0.5, id: D.boss, room: br };
  }
  // monsters
  var mobList = D.mobs, tot = mobList.reduce(function (s, p) { return s + p[1]; }, 0);
  function pick() { var r = R() * tot; for (var k = 0; k < mobList.length; k++) { r -= mobList[k][1]; if (r <= 0) return mobList[k][0]; } return mobList[0][0]; }
  m.spawns = [];
  rooms.forEach(function (r) {
    if (r === start) return;
    var n = 2 + Math.floor(R() * 2) + (floor >= 2 ? 1 : 0); if (m.boss && r === m.boss.room) n = 0;
    for (var k = 0; k < n; k++) m.spawns.push({ id: pick(), x: r.x + 1 + R() * (r.w - 2), y: r.y + 1 + R() * (r.h - 2) });
  });
  if (m.boss) m.spawns.push({ id: D.boss, x: m.boss.x, y: m.boss.y, boss: 1 });
  // chests and decor
  var chestRooms = far.slice(0, 5).filter(function (r) { return !m.boss || r !== m.boss.room; });
  for (i = 0; i < Math.min(2 + (floor === 3 ? 1 : 0), chestRooms.length); i++) {
    var cr = chestRooms[i]; var cxp = cr.x + 1, cyp = cr.y + 1;
    if (m.objs[cyp * W + cxp] || m.t[cyp * W + cxp] !== T.CFLOOR) continue;
    m.objs[cyp * W + cxp] = { k: 'chest', solid: 1, tier: D.tier + floor - 1, name: 'Old chest' };
  }
  if (m.boss) { var bc = m.boss.room; m.objs[(bc.y + 1) * W + bc.x + bc.w - 2] = { k: 'chest', solid: 1, tier: D.tier + 3, big: 1, name: 'Treasure chest' }; }
  var decor = { crypt: ['bones', 'coffin', 'candle'], hollow: ['web', 'web', 'bones'], frost: ['icicle', 'crystal', 'bones'], ember: ['crystal', 'bones', 'lavapit'], grotto: ['crystal', 'bones', 'web'], keep: ['bones', 'coffin', 'candle'], rootdeep: ['web', 'bones', 'crystal'], sunvault: ['bones', 'coffin', 'candle'], barrow: ['coffin', 'bones', 'candle'], spire: ['crystal', 'crystal', 'bones'] }[D.theme] || ['bones'];
  for (i = 0; i < 40; i++) {
    var rr = rooms[Math.floor(R() * rooms.length)], x = rr.x + Math.floor(R() * rr.w), y = rr.y + Math.floor(R() * rr.h);
    var k2 = y * W + x; if (m.objs[k2] || m.t[k2] !== T.CFLOOR) continue;
    if (Math.abs(x - start.cx) < 2 && Math.abs(y - start.cy) < 2) continue;
    var kind = decor[Math.floor(R() * decor.length)];
    m.objs[k2] = { k: kind, solid: kind === 'coffin' || kind === 'crystal' || kind === 'lavapit' ? 1 : 0, name: { bones: 'Bones', coffin: 'Stone coffin', candle: 'Candles', web: 'Cobweb', icicle: 'Ice', crystal: 'Crystal', lavapit: 'Lava pit' }[kind] };
  }
  // torches in the corners of rooms
  rooms.forEach(function (r) { [[r.x, r.y], [r.x + r.w - 1, r.y]].forEach(function (q) { var k3 = q[1] * W + q[0]; if (!m.objs[k3] && m.t[k3] === T.CFLOOR && R() < 0.8) m.objs[k3] = { k: 'torch', solid: 1, name: 'Torch' }; }); });
  // dungeon herbs
  for (i = 0; i < 6; i++) {
    rr = rooms[Math.floor(R() * rooms.length)]; x = rr.x + Math.floor(R() * rr.w); y = rr.y + Math.floor(R() * rr.h); k2 = y * W + x;
    if (m.objs[k2] || m.t[k2] !== T.CFLOOR) continue;
    var pp = { crypt: 'redcap', hollow: 'redcap', frost: 'moonpetal', ember: 'ashroot', grotto: 'bluesage', keep: 'moonpetal', rootdeep: 'redcap', sunvault: 'ashroot', barrow: 'moonpetal', spire: 'moonpetal' }[D.theme] || 'redcap';
    m.objs[k2] = { k: 'plant', p: pp, name: TR.PLANTS[pp].name };
  }
  m.start = { x: m.up.x + 0.5, y: m.up.y + 1.5 };
  if (TR.solidAt(m, m.up.x, m.up.y + 1)) m.start = { x: m.up.x + 1.5, y: m.up.y + 0.5 };
  return m;
};

/* Breadth-first distances (walkable tiles only), limited by maxD */
var bfsBuf = {};
TR.bfs = function (m, sx, sy, maxD, blockObjs) {
  var W = m.w, H = m.h, bb = bfsBuf[W * H] || (bfsBuf[W * H] = { d: new Int16Array(W * H), q: new Int32Array(W * H) }), d = bb.d, q = bb.q, qh = 0, qt = 0; d.fill(-1);
  if (sx < 0 || sy < 0 || sx >= W || sy >= H) return d;
  d[sy * W + sx] = 0; q[qt++] = sy * W + sx;
  while (qh < qt) {
    var c = q[qh++], cx = c % W, cy = (c / W) | 0, cd = d[c]; if (cd >= maxD) continue;
    for (var k = 0; k < 4; k++) {
      var nx = cx + (k === 0 ? 1 : k === 1 ? -1 : 0), ny = cy + (k === 2 ? 1 : k === 3 ? -1 : 0);
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      var n = ny * W + nx; if (d[n] >= 0) continue;
      if (TR.TILE[m.t[n]].solid) continue;
      var o = m.objs[n]; if (o && o.solid && blockObjs !== false) continue;
      d[n] = cd + 1; q[qt++] = n;
    }
  }
  return d;
};

/* Path from (sx,sy) to (tx,ty) as list of tile centers, or null. near: stop when within this many tiles */
TR.findPath = function (m, sx, sy, tx, ty, maxD, near) {
  sx = Math.floor(sx); sy = Math.floor(sy); tx = Math.floor(tx); ty = Math.floor(ty);
  var W = m.w, d = TR.bfs(m, tx, ty, maxD || 40);
  var best = -1;
  if (d[sy * W + sx] < 0) {
    // target unreachable directly (e.g. a tree): start from a walkable neighbour of start? fail
    return null;
  }
  var path = [], x = sx, y = sy, guard = 0;
  while (guard++ < 400) {
    var cd = d[y * W + x]; if (cd <= (near || 0)) break;
    var nb = null;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (o) { var nx = x + o[0], ny = y + o[1]; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h) return; var v = d[ny * W + nx]; if (v >= 0 && v < cd && !nb) nb = [nx, ny]; });
    if (!nb) break; x = nb[0]; y = nb[1]; path.push({ x: x + 0.5, y: y + 0.5 });
  }
  return path;
};
})();

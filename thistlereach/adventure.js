/* Thistlereach: meals that give boosts, horses, boats and islands, Hiding and Stealth.
   All names, places and creatures here are made up for this game. */
(function () {
'use strict';
var TR = window.TR, G = TR.G;
function msg(t, k) { TR.msg(t, k); }
var A = TR.adv = {};

/* ---------------- skills ---------------- */
TR.SKILLS.push(
  { id: 'hiding', name: 'Hiding', cat: 'Combat', stat: 'dex', icon: '🙈', d: 'Hiding where monsters can\'t see you. Press X (or the 🙈 hotbar button) with no monster right next to you. Attacking, casting or getting hit shows you again. A sharp-eyed monster nearby can still spot you.' },
  { id: 'stealth', name: 'Stealth', cat: 'Combat', stat: 'dex', icon: '👣', d: 'Moving while hidden. With no Stealth, taking a step shows you. The higher it is, the farther you can sneak without being seen.' }
);
TR.SKILL = {}; TR.SKILLS.forEach(function (s) { TR.SKILL[s.id] = s; });

/* ---------------- fish and meals ---------------- */
var I = TR.ITEMS;
function item(id, o) { o.id = id; I[id] = o; }
item('fish_eel', { name: 'Raw Saltmarsh Eel', t: 'res', icon: '🐍', w: 0.7, v: 10, stack: 1, d: 'A long, slippery eel. Real eels can swim backward.' });
item('fish_tuna', { name: 'Raw Bluefin', t: 'res', icon: '🐟', w: 1.2, v: 24, stack: 1, d: 'A big ocean fish from deep water. Real bluefin tuna can swim faster than a car on a city street.' });
TR.FED = {
  stout: { name: 'Sturdy', d: '+15 most health' },
  might: { name: 'Strong', d: '12% more weapon damage' },
  mind: { name: 'Clear-headed', d: 'mana comes back 50% faster' },
  swift: { name: 'Quick-footed', d: 'walk 15% faster' },
  feast: { name: 'Feasted', d: '+15 health, 8% more damage, 25% faster mana and 8% faster walking' }
};
var FED_TIME = 300;
item('meal_perch', { name: 'Herb-Crusted Perch', t: 'food', icon: '🥘', w: 0.5, v: 16, stack: 1, heal: 18, fed: 'stout', d: 'Heals 18 health. Then you feel Sturdy for 5 minutes: +15 most health.' });
item('meal_eel', { name: 'Saltmarsh Eel Pie', t: 'food', icon: '🥧', w: 0.6, v: 30, stack: 1, heal: 26, fed: 'might', d: 'Heals 26 health. Then you feel Strong for 5 minutes: 12% more weapon damage.' });
item('meal_mackerel', { name: 'Sage-Smoked Mackerel', t: 'food', icon: '🍣', w: 0.5, v: 44, stack: 1, heal: 34, mana: 10, fed: 'mind', d: 'Heals 34 health. Then you feel Clear-headed for 5 minutes: mana comes back 50% faster.' });
item('meal_tuna', { name: 'Seared Bluefin', t: 'food', icon: '🍱', w: 0.7, v: 60, stack: 1, heal: 44, fed: 'swift', d: 'Heals 44 health. Then you feel Quick-footed for 5 minutes: walk 15% faster.' });
item('meal_feast', { name: 'Harbor Feast', t: 'food', icon: '🍲', w: 1.2, v: 120, stack: 1, heal: 70, mana: 30, fed: 'feast', d: 'Heals 70 health and 30 mana. Then you feel Feasted for 5 minutes: a bit of every boost.' });
item('trophy_gloomclaw', { name: 'Gloomclaw\'s Great Pincer', t: 'gem', icon: '🦀', w: 1, v: 500, d: 'Proof that you beat Gloomclaw in the Saltglass Grotto.' });
item('trophy_captain', { name: 'The Drowned Captain\'s Spyglass', t: 'gem', icon: '🔭', w: 1, v: 800, d: 'Proof that you beat the Drowned Captain in the Drowned Keep.' });
TR.FISH.push({ item: 'fish_eel', req: 25, deep: 0, sea: 1 }, { item: 'fish_tuna', req: 62, deep: 1, sea: 1 });
function rec(o) { TR.RECIPES.push(o); }
rec({ skill: 'cooking', cat: 'Cooking', req: 15, out: ['meal_perch', 1], need: [['fish_perch', 1], ['herb_redcap', 1]], station: 'fire' });
rec({ skill: 'cooking', cat: 'Cooking', req: 32, out: ['meal_eel', 1], need: [['fish_eel', 1], ['herb_ashroot', 1]], station: 'fire' });
rec({ skill: 'cooking', cat: 'Cooking', req: 55, out: ['meal_mackerel', 1], need: [['fish_mackerel', 1], ['herb_bluesage', 1]], station: 'fire' });
rec({ skill: 'cooking', cat: 'Cooking', req: 68, out: ['meal_tuna', 1], need: [['fish_tuna', 1], ['herb_moonpetal', 1]], station: 'fire' });
rec({ skill: 'cooking', cat: 'Cooking', req: 85, out: ['meal_feast', 1], need: [['fish_glowfin', 1], ['fish_eel', 1], ['fish_bass', 1]], station: 'fire' });
A.fedKind = function () { var p = G.p; return p && p.fedKind && p.buffs.fed > G.now ? p.fedKind : null; };
A.eat = function (I2) {
  if (!I2.fed) return; var p = G.p; p.buffs.fed = G.now + FED_TIME; p.fedKind = I2.fed;
  var F = TR.FED[I2.fed]; msg('You feel ' + F.name + ' for 5 minutes: ' + F.d + '.', 'quest');
};
A.hpBonus = function () { var k = A.fedKind(); return k === 'stout' || k === 'feast' ? 15 : 0; };
A.dmgMult = function () { var k = A.fedKind(); return k === 'might' ? 1.12 : k === 'feast' ? 1.08 : 1; };
A.manaMult = function () { var k = A.fedKind(); return k === 'mind' ? 1.5 : k === 'feast' ? 1.25 : 1; };

/* ---------------- creatures ---------------- */
var M = TR.MONSTERS;
function mon(id, o) { o.id = id; M[id] = o; }
mon('wildhorse', { tame: 30, mount: 1, name: 'Wild Horse', hp: 40, dmg: [0, 0], arm: 1, sk: 22, spd: 4.2, atk: 2, ag: 0, flee: 1, loot: [['hide', 1, 1, 2]], gold: [0, 0], shape: 'horse', c1: '#9a6a3c', c2: '#3a2414', size: 0.9 });
mon('crab', { tame: 35, name: 'Shore Crab', hp: 30, dmg: [3, 6], arm: 8, sk: 30, spd: 2.0, atk: 1.8, ag: 4, loot: [['raw_meat', 0.6, 1, 1]], gold: [2, 10], shape: 'crab', c1: '#d0603a', c2: '#f4d0a0', size: 0.6 });
mon('reefcrab', { tame: 70, name: 'Reef Crab', hp: 85, dmg: [8, 14], arm: 22, sk: 58, spd: 2.0, atk: 2.0, ag: 6, loot: [['ore_silver', 0.3, 1, 2], ['gem_sapphire', 0.06, 1, 1], ['raw_meat', 0.5, 1, 2]], gold: [12, 32], shape: 'crab', c1: '#3a8a9a', c2: '#d0f0f0', size: 0.85, chest: 0.05 });
mon('brinewisp', { tame: 60, name: 'Brine Wisp', hp: 50, dmg: [5, 9], arm: 4, sk: 52, spd: 2.4, atk: 2.3, ag: 7, rng: 6, bolt: '#7affd8', slowHit: 1, loot: [['glowdust', 0.6, 1, 2]], gold: [8, 22], shape: 'wisp', c1: '#7affd8', size: 0.7 });
mon('drowned', { name: 'Drowned Sailor', hp: 70, dmg: [7, 13], arm: 7, sk: 62, spd: 2.1, atk: 2.0, ag: 6, loot: [['bone', 0.6, 1, 2], ['cloth', 0.4, 1, 3]], gold: [12, 30], shape: 'skeleton', c1: '#9ab8a0', size: 0.85, chest: 0.06 });
mon('gloomclaw', { name: 'Gloomclaw', boss: 1, hp: 650, dmg: [14, 24], arm: 24, sk: 70, spd: 2.0, atk: 2.2, ag: 9, slam: 1, summon: 'crab', loot: [['trophy_gloomclaw', 1, 1, 1], ['gem_sapphire', 1, 1, 3], ['ore_silver', 1, 4, 8]], unique: 'u_gloomclaw', gold: [180, 320], shape: 'crab', c1: '#5a3a6a', c2: '#ff9a5a', size: 1.9 });
mon('captain', { name: 'The Drowned Captain', boss: 1, hp: 1050, dmg: [18, 30], arm: 16, sk: 84, spd: 2.2, atk: 2.3, ag: 10, rng: 6, bolt: '#7affd8', summon: 'drowned', loot: [['trophy_captain', 1, 1, 1], ['gem_ruby', 1, 1, 3], ['ore_titanium', 1, 3, 6]], unique: 'u_captain', gold: [300, 520], shape: 'skeleton', c1: '#b8d0c0', c2: '#2a6a5a', size: 1.5 });
TR.UNIQUES.u_gloomclaw = { base: 'gloves', mat: 'leather', name: 'Gloomclaw Grips', mods: { str: 6, dex: 6, hp: 10 }, d: 'Gloves made from a giant crab\'s shell. They never slip.' };
TR.UNIQUES.u_captain = { base: 'amulet', mat: null, name: 'Tidecaller\'s Compass', mods: { int: 8, regen: 3, luck: 15 }, d: 'A brass compass that always points back to dry land.' };
TR.SPAWNS.grass.push(['wildhorse', 1]);
TR.SPAWNS.isle = [['crab', 5], ['hen', 1], ['wildhorse', 1]];
TR.B.ISLE = 10; TR.BIOME_SPAWN[10] = 'isle'; TR.REGION_NAME[10] = 'The Outer Isles';
TR.DUNGEONS.push(
  { id: 'grotto', name: 'Saltglass Grotto', level: 'Skilled', theme: 'grotto', mobs: [['crab', 4], ['brinewisp', 3], ['reefcrab', 2], ['bat', 1]], ores: ['iron', 'silver'], boss: 'gloomclaw', tier: 2, isle: 1 },
  { id: 'keep', name: 'The Drowned Keep', level: 'Expert', theme: 'keep', mobs: [['drowned', 4], ['brinewisp', 2], ['reefcrab', 3]], ores: ['silver', 'titanium'], boss: 'captain', tier: 3, isle: 1 }
);
if (TR.THEMES) {
  TR.THEMES.grotto = { f: '#3f6a6a', f2: ['#4a7878', '#355c5c', '#5a8a86'], w: '#1c3236', wt: '#7ab8b0', ore: '#d9e2ea' };
  TR.THEMES.keep = { f: '#4a5448', f2: ['#556052', '#3e473c', '#5e6a58'], w: '#232a22', wt: '#788a70', ore: '#9fb4c9' };
}

/* ---------------- people ---------------- */
TR.NPCS.push(
  { id: 'hollis', name: 'Hollis the Stablehand', role: 'stable', col: '#8a5a2a', hat: '#c9a060', greet: 'A good horse gets you anywhere twice as fast. Wild ones roam the plains too, if you can tame one.' },
  { id: 'nell', name: 'Nell the Shipwright', role: 'dock', col: '#2a5a8a', hat: '#e8e0d0', greet: 'Out past the waves there are islands nobody has mapped. You\'ll want a boat for that.' }
);
TR.SHOP.dock = ['fishing_pole', 'herb_redcap', 'herb_ashroot', 'herb_bluesage', 'herb_moonpetal', 'raw_meat', 'scroll_return'];
TR.HORSES = [
  { id: 'trail', name: 'Trail Horse', cost: 450, speed: 1.45, c1: '#8a5a32', c2: '#2a1a10', d: 'Steady and calm. About 1.5 times your walking speed.' },
  { id: 'swift', name: 'Swift Mare', cost: 1400, speed: 1.75, c1: '#d8d0c4', c2: '#8a8078', d: 'Fast and light. About 1.75 times your walking speed.' }
];
TR.BOATS = [
  { id: 'row', name: 'Rowboat', cost: 650, speed: 1.3, sail: 1, d: 'A small wooden boat. Fine for short trips to the islands.' },
  { id: 'sloop', name: 'Little Sloop', cost: 1600, speed: 1.75, sail: 2, d: 'A boat with a sail. Much faster on open water.' }
];

/* ---------------- the world: a dock and two islands ---------------- */
var T = TR.T, B = TR.B;
var baseMake = TR.makeWorld;
TR.makeWorld = function () {
  var m = baseMake(), W = m.w, H = m.h, TW = TR.TOWN;
  function at(x, y) { return m.t[y * W + x]; }
  function set(x, y, t, b) { if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return; var k = y * W + x; m.t[k] = t; if (b !== undefined) m.b[k] = b; delete m.objs[k]; }
  var cx = TW.x + 16, cy = TW.y + 12;
  m.npcSpots.hollis = { x: TW.x + 5.5, y: TW.y + 12.5 };
  m.objs[(TW.y + 11) * W + TW.x + 3] = { k: 'crate', solid: 1, name: 'Hay bales' };
  // the dock: walk from town toward the nearest open sea and build a pier into it
  var dirs = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]], best = null;
  dirs.forEach(function (d) {
    var x = cx, y = cy, n = 0;
    while (n < 120) { x += d[0]; y += d[1]; n++; if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) return; var t = at(x, y); if ((t === T.SHALLOW || t === T.DEEP) && m.b[y * W + x] === B.SEA) { var ok = true; for (var j = 1; j <= 6; j++) { var t2 = at(x + d[0] * j, y + d[1] * j); if (t2 !== T.SHALLOW && t2 !== T.DEEP) ok = false; } if (ok && (!best || n < best.n)) best = { n: n, x: x, y: y, d: d }; return; } }
  });
  if (best) {
    var d = best.d, sx = best.x - d[0], sy = best.y - d[1];
    // the pier runs straight out (not slanted): pick the side that has open water ahead
    var cards = [[d[0], 0], [0, d[1]], [1, 0], [-1, 0], [0, 1], [0, -1]].filter(function (c) { return c[0] || c[1]; });
    for (var ci = 0; ci < cards.length; ci++) { var c = cards[ci], okc = true; for (var j0 = 1; j0 <= 8; j0++) { var tc = at(sx + c[0] * j0, sy + c[1] * j0); if (tc !== T.SHALLOW && tc !== T.DEEP) okc = false; } if (okc) { d = c; break; } }
    // road from town to the shore
    var x = cx, y = cy;
    for (var n = 0; n < 160 && (x !== sx || y !== sy); n++) {
      if (Math.abs(sx - x) >= Math.abs(sy - y)) x += Math.sign(sx - x); else y += Math.sign(sy - y);
      var k = y * W + x; if (m.b[k] === B.TOWN) continue;
      var t = at(x, y); if (t === T.SHALLOW || t === T.DEEP || t === T.LAVA) set(x, y, T.BRIDGE); else if (t !== T.BRIDGE && t !== T.DOWN && t !== T.FENCE) set(x, y, T.ROAD);
      if (at(x + 1, y) !== T.BRIDGE && TR.TILE[at(x + 1, y)].solid && m.b[y * W + x + 1] !== B.TOWN && at(x + 1, y) !== T.SHALLOW && at(x + 1, y) !== T.DEEP) set(x + 1, y, T.ROAD);
    }
    // open the town fence where the road leaves
    // the pier: two tiles wide, 7 long
    var px = sx, py = sy;
    for (var j = 0; j <= 7; j++) { var qx = sx + d[0] * j, qy = sy + d[1] * j; set(qx, qy, T.BRIDGE); set(qx + (d[1] ? 1 : 0), qy + (d[0] ? 1 : 0), T.BRIDGE); px = qx; py = qy; }
    m.dock = { x: sx, y: sy, end: { x: px, y: py }, d: d };
    var nx = sx - d[0] * 2, ny = sy - d[1] * 2; if (TR.TILE[at(nx, ny)].solid) { nx = sx; ny = sy; }
    m.npcSpots.nell = { x: nx + 0.5, y: ny + 0.5 };
    var sgx = sx - d[0] * 2 + (d[1] ? -1 : 0), sgy = sy - d[1] * 2 + (d[0] ? -1 : 0); if (!TR.TILE[at(sgx, sgy)].solid) m.objs[sgy * W + sgx] = { k: 'sign', solid: 1, txt: 'DOCK', name: 'Dock sign. Nell the Shipwright sells boats here' };
  } else m.npcSpots.nell = { x: cx - 3.5, y: TW.y + TW.h - 3.5 };
  // two islands far out at sea, each with a dungeon
  var used = [];
  function farSea(qx, qy) {
    for (var yy = qy - 11; yy <= qy + 11; yy++) for (var xx = qx - 11; xx <= qx + 11; xx++) { if (xx < 2 || yy < 2 || xx >= W - 2 || yy >= H - 2) return false; if (at(xx, yy) !== T.DEEP) return false; }
    return true;
  }
  function findSpot(px0, py0) {
    var bestS = null;
    for (var yy = 13; yy < H - 13; yy += 2) for (var xx = 13; xx < W - 13; xx += 2) {
      if (!farSea(xx, yy)) continue; if (used.some(function (u) { return Math.hypot(u.x - xx, u.y - yy) < 50; })) continue;
      var dd = Math.hypot(xx - px0, yy - py0); if (!bestS || dd < bestS.d) bestS = { x: xx, y: yy, d: dd };
    }
    return bestS;
  }
  var isles = [{ dun: 'grotto', name: 'Gull Rock', want: { x: 18, y: 175 } }, { dun: 'keep', name: 'Wrackstone Isle', want: { x: 175, y: 20 } }];
  m.isles = [];
  isles.forEach(function (I3, ii) {
    var s = findSpot(I3.want.x, I3.want.y); if (!s) return; used.push(s);
    var R = TR.rng(4400 + ii * 77);
    for (var yy = s.y - 12; yy <= s.y + 12; yy++) for (var xx = s.x - 12; xx <= s.x + 12; xx++) {
      var dd = Math.hypot(xx - s.x, yy - s.y) + (TR.hash(xx, yy, 901) - 0.5) * 2.2;
      if (dd < 5.5) { set(xx, yy, R() < 0.12 ? T.TREE : T.GRASS, B.ISLE); }
      else if (dd < 8) set(xx, yy, T.SAND, B.ISLE);
      else if (dd < 10.5) set(xx, yy, T.SHALLOW, B.SEA);
    }
    // dungeon entrance in the middle
    for (yy = s.y - 2; yy <= s.y + 2; yy++) for (xx = s.x - 2; xx <= s.x + 2; xx++) set(xx, yy, T.GRASS, B.ISLE);
    var D = TR.DUNGEONS.filter(function (q) { return q.id === I3.dun; })[0];
    set(s.x, s.y, T.DOWN, B.ISLE); m.objs[s.y * W + s.x] = { k: 'entrance', dun: I3.dun, name: D.name };
    m.objs[(s.y - 1) * W + s.x - 1] = { k: 'pillar', solid: 1, theme: 'crypt', name: 'Old stone' }; m.objs[(s.y - 1) * W + s.x + 1] = { k: 'pillar', solid: 1, theme: 'crypt', name: 'Old stone' };
    m.entrances[I3.dun] = { x: s.x, y: s.y };
    m.isles.push({ x: s.x, y: s.y, name: I3.name, dun: I3.dun });
  });
  return m;
};

/* ---------------- horses ---------------- */
A.giveMount = function (H, msgText) {
  var p = G.p, had = p.mount;
  p.mount = { name: H.name, speed: H.speed, c1: H.c1, c2: H.c2 };
  if (had) msg(had.name + ' goes to live at Hollis\'s stable.', 'info');
  msg(msgText || ('You now own a ' + H.name + '. Press V (or the 🐴 hotbar button) to ride.'), 'quest');
  A.addHot('ride'); TR.save(); TR.ui && TR.ui.dirty();
};
A.tamedMount = function (e) {
  var cols = [['#9a6a3c', '#3a2414'], ['#5a3a24', '#1a120c'], ['#c9b08a', '#f2ead6'], ['#6a6a6a', '#2a2a2a']], c = cols[Math.floor(Math.random() * cols.length)];
  var names = ['Dapple', 'Clover', 'Juniper', 'Rusty', 'Pepper', 'Willow', 'Biscuit', 'Hazel'], nm = names[Math.floor(Math.random() * names.length)];
  e.hp = 0; var i = G.map.mobs.indexOf(e); if (i >= 0) G.map.mobs.splice(i, 1);
  A.giveMount({ name: nm, speed: 1.55, c1: c[0], c2: c[1] }, 'The wild horse trusts you! Meet ' + nm + '. Press V (or the 🐴 hotbar button) to ride.');
};
A.ride = function () {
  var p = G.p; if (p.dead) return;
  if (!p.mount) { msg('You don\'t have a horse yet. Hollis the Stablehand in town sells them, or tame a wild horse on the plains.', 'info'); return; }
  if (p.riding) { p.riding = false; msg('You get off ' + p.mount.name + '.', 'info'); TR.ui && TR.ui.dirty(); return; }
  if (G.map.kind !== 'world') { msg(p.mount.name + ' waits outside. Horses don\'t go into dungeons.', 'info'); return; }
  if (p.sailing) { msg('You can\'t ride while you\'re in your boat.', 'info'); return; }
  if (p.act && p.act.kind !== 'bandage') p.act = null;
  A.reveal(); p.riding = true; TR.sfx && TR.sfx('pick'); msg('You climb onto ' + p.mount.name + '.', 'info'); TR.ui && TR.ui.dirty();
};

/* ---------------- boats ---------------- */
function isWater(m, x, y) { var t = TR.tileAt(m, x, y); return !!TR.TILE[t].water || t === T.BRIDGE; }
A.boatBlocked = function (m, x, y) { if (!isWater(m, x, y)) return true; var o = m.objs[y * m.w + x]; return !!(o && o.solid); };
A.sail = function () {
  var p = G.p, m = G.map; if (p.dead) return;
  if (!p.boat) { msg('You don\'t have a boat yet. Nell the Shipwright at the dock sells them.', 'info'); return; }
  var px = Math.floor(p.x), py = Math.floor(p.y), best = null, bd = 9;
  if (p.sailing) {
    for (var yy = py - 1; yy <= py + 1; yy++) for (var xx = px - 1; xx <= px + 1; xx++) {
      var t = TR.tileAt(m, xx, yy); if (TR.TILE[t].water || TR.TILE[t].solid || TR.TILE[t].lava) continue; var o = m.objs[yy * m.w + xx]; if (o && o.solid) continue;
      var d = Math.hypot(xx + 0.5 - p.x, yy + 0.5 - p.y); if (d < bd) { bd = d; best = { x: xx, y: yy }; }
    }
    if (!best) { msg('Sail right up to the shore to get out.', 'info'); return; }
    p.sailing = false; p.x = best.x + 0.5; p.y = best.y + 0.5; G.lastTile = -1; msg('You pull your ' + p.boat.name + ' onto the shore.', 'info'); TR.ui && TR.ui.dirty(); return;
  }
  if (m.kind !== 'world') { msg('There\'s no open water down here.', 'info'); return; }
  for (yy = py - 1; yy <= py + 1; yy++) for (xx = px - 1; xx <= px + 1; xx++) {
    var t2 = TR.tileAt(m, xx, yy); if (!TR.TILE[t2].water) continue; var o2 = m.objs[yy * m.w + xx]; if (o2 && o2.solid) continue;
    var d2 = Math.hypot(xx + 0.5 - p.x, yy + 0.5 - p.y); if (d2 < bd) { bd = d2; best = { x: xx, y: yy }; }
  }
  if (!best) { msg('Stand at the edge of the water to put your boat in.', 'info'); return; }
  if (p.act && p.act.kind !== 'bandage') p.act = null;
  p.riding = false; p.sailing = true; p.x = best.x + 0.5; p.y = best.y + 0.5; p.path = null; p.engage = null; G.lastTile = -1;
  TR.sfx && TR.sfx('splash'); msg('You push your ' + p.boat.name + ' into the water. Use the ⛵ button (or N) again next to land to get out.', 'info');
  A.addHot('sail'); TR.ui && TR.ui.dirty();
};
A.buyBoat = function (id) {
  var p = G.p, Bt = TR.BOATS.filter(function (b) { return b.id === id; })[0]; if (!Bt) return;
  if (p.boat && p.boat.id === id) { msg('You already own a ' + Bt.name + '.', 'info'); return; }
  if (p.gold < Bt.cost) { msg('A ' + Bt.name + ' costs ' + Bt.cost + ' gold.', 'warn'); return; }
  p.gold -= Bt.cost; p.boat = { id: Bt.id, name: Bt.name, speed: Bt.speed, sail: Bt.sail };
  TR.sfx && TR.sfx('coin'); msg('You bought a ' + Bt.name + '! Stand at the water\'s edge and press N (or the ⛵ hotbar button) to sail.', 'quest');
  A.addHot('sail'); TR.save(); TR.ui && TR.ui.dirty();
};
A.buyHorse = function (id) {
  var p = G.p, H = TR.HORSES.filter(function (h) { return h.id === id; })[0]; if (!H) return;
  if (p.gold < H.cost) { msg('A ' + H.name + ' costs ' + H.cost + ' gold.', 'warn'); return; }
  p.gold -= H.cost; TR.sfx && TR.sfx('coin'); A.giveMount(H);
};

/* ---------------- Hiding and Stealth ---------------- */
function hostileNear(r, chasingOnly) {
  var p = G.p; return G.map.mobs.filter(function (e) { return e.hp > 0 && !e.pet && e.M.ag !== 0 && Math.hypot(e.x - p.x, e.y - p.y) < r && (!chasingOnly || e.st === 'chase'); });
}
A.hide = function () {
  var p = G.p; if (p.dead) return;
  if (p.hidden) { A.reveal('You step out of hiding.'); return; }
  if (p.riding) { msg('You can\'t hide on a horse. Get off first (V).', 'info'); return; }
  if (p.sailing) { msg('There\'s nowhere to hide in a boat.', 'info'); return; }
  var close = hostileNear(2.2, false).length, chasing = hostileNear(7, true).length;
  if (close) { msg('A monster is too close to hide from. Back away first.', 'warn'); return; }
  var s = TR.skill('hiding'), ch = TR.clamp(0.3 + s / 100 * 0.65 - chasing * 0.15, 0.05, 0.97), ok = Math.random() < ch;
  TR.gain('hiding', 20 + chasing * 15, ok);
  if (!ok) { msg('You try to hide, but you aren\'t well hidden.', 'info'); return; }
  if (p.act && p.act.kind !== 'meditate') p.act = null;
  p.hidden = true; p.hideMoved = 0; p.engage = null; G.target = null;
  G.map.mobs.forEach(function (e) { if (e.st === 'chase' && !e.pet) { e.st = 'return'; e.angry = false; e.path = null; } });
  msg('You slip into the shadows. Monsters can\'t see you.' + (TR.skill('stealth') < 5 ? ' Taking a step will show you until you learn some Stealth.' : ''), 'info');
  A.addHot('hide'); TR.ui && TR.ui.dirty();
};
A.reveal = function (why) {
  var p = G.p; if (!p || !p.hidden) return; p.hidden = false; if (why) msg(why, 'info'); TR.ui && TR.ui.dirty();
};
A.isHidden = function (who) { return who === G.p ? !!G.p.hidden : !!(who && who.hd); };
var spotT = 0, hideGainT = 0, lastX = null, lastY = null;
A.tick = function (dt) {
  var p = G.p; if (!p || p.dead) { lastX = null; return; }
  if (p.riding && G.map.kind !== 'world') p.riding = false;
  if (!p.hidden) { lastX = p.x; lastY = p.y; return; }
  if (lastX === null) { lastX = p.x; lastY = p.y; }
  var moved = Math.hypot(p.x - lastX, p.y - lastY); lastX = p.x; lastY = p.y;
  if (moved > 0) {
    p.hideMoved = (p.hideMoved || 0) + moved;
    if (p.hideMoved >= 1) {
      p.hideMoved -= 1; var st = TR.skill('stealth');
      if (st < 5) { TR.gain('stealth', 10, false); A.reveal('You step out where monsters can see you. Learn some Stealth to sneak while hidden.'); return; }
      var keep = TR.clamp(0.4 + st / 100 * 0.58, 0.4, 0.985), ok = Math.random() < keep;
      TR.gain('stealth', 15 + hostileNear(8).length * 12, ok);
      if (!ok) { A.reveal('You make a noise, and you are no longer hidden.'); return; }
    }
  }
  spotT -= dt; hideGainT -= dt;
  if (spotT <= 0) {
    spotT = 1; var hs = TR.skill('hiding');
    var near = hostileNear(5, false);
    for (var i = 0; i < near.length; i++) {
      var e = near[i], d = Math.hypot(e.x - p.x, e.y - p.y), ch = TR.clamp(0.04 + (e.M.sk - hs) / 160, 0.01, 0.5) * (d < 2 ? 2 : 1);
      if (Math.random() < ch) { A.reveal('The ' + e.M.name + ' spots you!'); e.angry = true; e.st = 'chase'; return; }
    }
    if (near.length && hideGainT <= 0) { hideGainT = 6; TR.gain('hiding', 30 + near.length * 10, true); }
  }
};
A.speedMult = function () {
  var p = G.p, k = A.fedKind(), s = 1;
  if (p.sailing && p.boat) s *= p.boat.speed; else if (p.riding && p.mount) s *= p.mount.speed;
  if (p.hidden) s *= 0.75;
  if (k === 'swift') s *= 1.15; else if (k === 'feast') s *= 1.08;
  if (p.buffs && p.buffs.haste > G.now) s *= 1.2;
  return s;
};

/* ---------------- hotbar and keys ---------------- */
A.ICONS = { ride: '🐴', sail: '⛵', hide: '🙈' };
A.KEYS = { ride: 'V', sail: 'N', hide: 'X' };
A.NAMES = { ride: 'Ride or get off your horse', sail: 'Sail or get out of your boat', hide: 'Hide or come out of hiding' };
A.addHot = function (a) {
  var p = G.p; if (!p.hot || p.hot.some(function (h) { return h && h.a === a; })) return;
  var i = p.hot.indexOf(null); if (i < 0) return; p.hot[i] = { a: a }; TR.ui && TR.ui.drawHot && TR.ui.drawHot();
};
A.useHot = function (a) { if (a === 'ride') A.ride(); else if (a === 'sail') A.sail(); else if (a === 'hide') A.hide(); else return false; return true; };

/* ---------------- shop tabs ---------------- */
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
A.stableHtml = function () {
  var p = G.p, h = p.mount ? '<p>Your horse: <b>' + esc(p.mount.name) + '</b>, about ' + p.mount.speed.toFixed(2).replace(/0$/, '') + ' times your walking speed. Press V or the 🐴 button to ride. Buying another horse sends your current one to live here.</p>' : '<p class="small mut">Riding is faster than walking. You can\'t ride into dungeons, and you get off to hide.</p>';
  h += '<div class="list">' + TR.HORSES.map(function (H) { return '<div class="rec"><span class="ic">🐴</span><div class="grow"><b>' + esc(H.name) + '</b><br><small class="mut">' + esc(H.d) + '</small></div><button class="sm" data-act="buyhorse" data-v="' + H.id + '" data-fk="bh' + H.id + '"' + (p.gold < H.cost ? ' disabled' : '') + '>Buy ' + H.cost + 'g</button></div>'; }).join('') + '</div>';
  h += '<p class="small mut">Wild horses roam the plains. With about 30 Taming you can tame one for free.</p>';
  return h;
};
A.boatsHtml = function () {
  var p = G.p, h = p.boat ? '<p>Your boat: <b>' + esc(p.boat.name) + '</b>. Stand at the edge of any water and press N or the ⛵ button to sail.</p>' : '<p class="small mut">With a boat you can sail the sea and reach two islands, each with its own dungeon: Gull Rock to the southwest and Wrackstone Isle to the northeast.</p>';
  h += '<div class="list">' + TR.BOATS.map(function (Bt) { var own = p.boat && p.boat.id === Bt.id; return '<div class="rec"><span class="ic">' + (Bt.sail === 2 ? '⛵' : '🚣') + '</span><div class="grow"><b>' + esc(Bt.name) + '</b><br><small class="mut">' + esc(Bt.d) + '</small></div><button class="sm" data-act="buyboat" data-v="' + Bt.id + '" data-fk="bb' + Bt.id + '"' + (own || p.gold < Bt.cost ? ' disabled' : '') + '>' + (own ? 'Yours' : 'Buy ' + Bt.cost + 'g') + '</button></div>'; }).join('') + '</div>';
  h += '<p class="small mut">Fish from the end of the dock to reach deep water. Saltmarsh Eels and Bluefin only live in the sea. Cook them with herbs for meals that give you a boost.</p>';
  return h;
};
A.statusLine = function () {
  var p = G.p, st = [], k = A.fedKind();
  if (k) st.push('🍲 ' + TR.FED[k].name);
  if (p.riding) st.push('🐴 Riding'); if (p.sailing) st.push('⛵ Sailing'); if (p.hidden) st.push('🙈 Hidden');
  return st;
};
})();

/* Thistlereach: taming and pets, a home of your own, treasure maps, townsfolk quests. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, T = TR.T;
function rnd(a, b) { return a + Math.random() * (b - a); }
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
var msg = function (t, k) { TR.msg(t, k); };

/* ================= taming ================= */
TR.pets = function () { return G.map ? G.map.mobs.filter(function (e) { return e.pet && e.hp > 0; }) : []; };
TR.tame = function () {
  var p = G.p; if (p.dead) return;
  var t = G.target && G.target.hp > 0 && !G.target.pet ? G.target : null;
  if (!t) { var best = null, bd = 4; G.map.mobs.forEach(function (e) { if (e.hp <= 0 || e.pet || e.M.tame === undefined) return; var d = dist(e, p); if (d < bd) { bd = d; best = e; } }); t = best; }
  if (!t) { msg('There is no animal close enough to tame. Tap or click one first.', 'info'); return; }
  if (t.M.tame === undefined || t.M.boss) { msg('The ' + t.M.name + ' can not be tamed.', 'warn'); return; }
  if (dist(t, p) > 4) { msg('Get closer to the ' + t.M.name + ' to tame it.', 'info'); return; }
  if (TR.pets().length >= TR.MAX_PETS && !t.M.mount) { msg('You already have ' + TR.MAX_PETS + ' pets. Release one in the Character menu to tame another.', 'warn'); return; }
  var s = TR.skill('taming'); if (s < t.M.tame - 25) { msg('The ' + t.M.name + ' is too wild for you. It needs about ' + t.M.tame + ' Taming.', 'warn'); return; }
  G.target = t; p.engage = null; p.path = null;
  p.act = { kind: 'tame', mob: t, until: G.now + 3, start: G.now };
  msg('You speak softly to the ' + t.M.name + '...', 'info');
};
TR.finishTame = function (a) {
  var p = G.p, t = a.mob; if (!t || t.hp <= 0 || dist(t, p) > 5) { msg('The animal got away.', 'info'); return; }
  var s = TR.skill('taming'), ch = TR.clamp((s - t.M.tame + 30) / 60, 0.08, 0.92), ok = Math.random() < ch;
  TR.gain('taming', t.M.tame + 10, ok);
  if (!ok) { msg('The ' + t.M.name + ' does not trust you yet.', 'info'); if (t.M.ag !== 0) { t.angry = true; t.st = 'chase'; } return; }
  var used = TR.pets().map(function (e) { return e.petName; }).concat([p.name]), names = TR.PET_NAMES.filter(function (n) { return used.indexOf(n) < 0; });
  if (t.net && TR.net) TR.net.tamed(t);
  if (t.M.mount && TR.adv) { TR.adv.tamedMount(t); TR.sfx('heal'); TR.ui.dirty(); return; }
  makePet(t, names[Math.floor(Math.random() * names.length)]);
  TR.sfx('heal'); msg('The ' + t.M.name + ' trusts you! Meet ' + t.petName + ', your new pet.', 'quest'); TR.ui.toast(t.petName + ' the ' + t.M.name + ' is your pet!');
  savePets(); TR.ui.dirty();
};
function makePet(e, name) {
  delete e.net; delete e.nid; e.pet = true; e.petName = name; e.st = 'pet'; e.angry = false; e.max = Math.round(e.M.hp * 1.5 + 10); e.hp = Math.min(e.max, Math.max(e.hp, e.max * 0.6)); e.foe = null;
  if (G.target === e) G.target = null;
}
function savePets() { G.p.pets = TR.pets().map(function (e) { return { id: e.id, hp: Math.round(e.hp), name: e.petName }; }); }
TR.savePets = savePets;
TR.bringPets = function (list) {
  var p = G.p; (list || p.pets || []).forEach(function (d, i) {
    var e = TR.spawnMob(G.map, d.id, p.x + (i ? -0.8 : 0.8), p.y + 0.6);
    if (TR.solidAt(G.map, Math.floor(e.x), Math.floor(e.y))) { e.x = p.x; e.y = p.y; }
    makePet(e, d.name); e.hp = Math.min(e.max, d.hp || e.max);
  });
};
TR.releasePet = function (name) {
  var e = TR.pets().filter(function (x) { return x.petName === name; })[0]; if (!e) return;
  e.pet = false; e.st = 'idle'; e.sx = e.x; e.sy = e.y; e.hp = Math.min(e.hp, e.M.hp); e.max = e.M.hp; if (e.M.ag !== 0) { e.hp = 0; }
  msg(name + ' goes back to the wild.', 'info'); savePets(); TR.ui.dirty();
};
TR.petHurt = function (e, dmg, from) {
  e.hp -= dmg; e.hurtT = 0.6; TR.floatText(e.x, e.y - 1, '-' + dmg, '#ffb0a0');
  if (e.hp <= 0) { e.hp = 0; msg(e.petName + ' is badly hurt and runs home to the wild. You can tame a new friend.', 'warn'); savePets(); }
};
TR.updatePet = function (e, dt, m, p, moveBody) {
  e.cd -= dt; e.hurtT = Math.max(0, e.hurtT - dt * 3);
  var d = dist(e, p);
  if (d > 18 || p.dead) { e.x = p.x + rnd(-0.6, 0.6); e.y = p.y + 0.7; if (TR.solidAt(m, Math.floor(e.x), Math.floor(e.y))) { e.x = p.x; e.y = p.y; } e.path = null; return; }
  var tg = e.petTarget;
  if (!tg || tg.hp <= 0 || tg.pet || m.mobs.indexOf(tg) < 0 || dist(tg, p) > 12) {
    tg = null;
    if (p.engage && p.engage.hp > 0 && !p.engage.pet && TR.hostile(p.engage)) tg = p.engage;
    else m.mobs.forEach(function (o) { if (!tg && !o.pet && o.hp > 0 && o.st === 'chase' && dist(o, p) < 8) tg = o; });
    if (tg && G.inTown && m.kind === 'world') tg = null;
    e.petTarget = tg;
  }
  if (!tg && G.now - (p.lastHit || -99) > 5) e.hp = Math.min(e.max, e.hp + dt * 1.5);
  var goal = tg || p, gd = dist(e, goal), want = tg ? 0.75 + (tg.M.size || 0.8) * 0.45 : (TR.followWant || 1.6), mx = 0, my = 0;
  if (gd > want) {
    if (gd < 6 && TR.lineClear(m, e, goal)) { mx = (goal.x - e.x) / gd; my = (goal.y - e.y) / gd; }
    else { e.pathT = (e.pathT || 0) - dt; if (!e.path || e.pathT <= 0) { e.path = TR.findPath(m, e.x, e.y, goal.x, goal.y, 30, 0); e.pathT = 0.6; } if (e.path && e.path.length) { var n0 = e.path[0], nd = Math.hypot(n0.x - e.x, n0.y - e.y); if (nd < 0.2) e.path.shift(); else { mx = (n0.x - e.x) / nd; my = (n0.y - e.y) / nd; } } else { mx = (goal.x - e.x) / gd; my = (goal.y - e.y) / gd; } }
  } else if (tg && e.cd <= 0) {
    e.cd = e.M.atk; var M = e.M, lo = Math.max(2, M.dmg[0]), hi = Math.max(4, M.dmg[1]);
    if (Math.random() < 0.78) { var dmg = Math.max(1, Math.round(rnd(lo, hi) * (1 + TR.skill('taming') / 160) * (1 - tg.M.arm / (tg.M.arm + 60)))); TR.dmgMob(tg, dmg, e, '#ffd0a0'); if (tg.hp > 0 && Math.random() < 0.5) tg.foe = e; TR.gain('taming', Math.min(100, tg.M.sk), true); }
    else TR.floatText(tg.x, tg.y - 1, 'miss', '#ccc');
  }
  var spd = Math.max(e.M.spd, 3.6) * (gd > 4 ? 1.25 : 1);
  if (mx || my) { if (moveBody(m, e, mx * spd * dt, my * spd * dt, 0.3, false)) e.step += dt * 12; if (Math.abs(mx) > 0.05) e.dir = mx > 0 ? 1 : -1; }
};

/* ================= treasure maps ================= */
TR.makeTreasureMap = function (tier) {
  var w = TR.getMap('world'), tc = TR.TOWN;
  for (var i = 0; i < 400; i++) {
    var x = 8 + Math.floor(Math.random() * (w.w - 16)), y = 8 + Math.floor(Math.random() * (w.h - 16)), k = y * w.w + x, b = w.b[k], t = w.t[k];
    if (TR.solidAt(w, x, y) || b === TR.B.SEA || b === TR.B.TOWN || t === T.ROAD || t === T.BRIDGE || TR.TILE[t].stairs || w.objs[k]) continue;
    if (Math.hypot(x - tc.x - tc.w / 2, y - tc.y - tc.h / 2) < 25) continue;
    var d = TR.findPath(w, w.start.x, w.start.y, x + 0.5, y + 0.5, 400, 0); if (!d) continue;
    return { id: 'tmap', n: 1, tx: x, ty: y, tier: TR.clamp(tier, 1, 3), region: TR.REGION_NAME[b], ox: Math.floor(Math.random() * 9) - 4, oy: Math.floor(Math.random() * 9) - 4 };
  }
  return null;
};
function dirWord(dx, dy) { var a = Math.atan2(dy, dx) * 180 / Math.PI, i = Math.round((a + 180) / 45) % 8; return ['west', 'north-west', 'north', 'north-east', 'east', 'south-east', 'south', 'south-west'][i]; }
TR.mapHint = function (it) {
  var p = G.p, tc = TR.TOWN, fromTown = dirWord(it.tx - tc.x - tc.w / 2, it.ty - tc.y - tc.h / 2);
  var s = 'The X is in ' + it.region + ', ' + fromTown + ' of Thistlereach.';
  if (G.map.kind === 'world') { var dd = Math.round(Math.hypot(it.tx + 0.5 - p.x, it.ty + 0.5 - p.y)); s += dd < 2 ? ' You are standing on the spot! Use the map to dig.' : ' It is about ' + dd + ' steps to the ' + dirWord(it.tx + 0.5 - p.x, it.ty + 0.5 - p.y) + ' from you.'; }
  else s += ' Go outside to follow it.';
  return s;
};
TR.useTreasureMap = function (it) {
  var p = G.p;
  if (G.map.kind === 'world' && Math.hypot(it.tx + 0.5 - p.x, it.ty + 0.5 - p.y) < 1.6) {
    if (!TR.hasTool('pickaxe')) { msg('You need a pickaxe to dig up the treasure.', 'warn'); return; }
    p.act = { kind: 'dig', it: it, until: G.now + 3, start: G.now }; p.path = null; p.engage = null;
    msg('You start digging...', 'info'); TR.ui.close(); return;
  }
  TR.ui.open('tmap', it);
};
TR.finishDig = function (a) {
  var p = G.p, it = a.it, m = G.map, i = p.pack.indexOf(it); if (i < 0) return;
  p.pack.splice(i, 1); TR.sfx('mine'); TR.gain('mining', 30 + it.tier * 20, true);
  var k = it.ty * m.w + it.tx, chest = { k: 'tchest', solid: 1, locked: 1, tier: it.tier, name: 'Buried treasure' };
  m.objs[k] = chest; p.digs = (p.digs || []).filter(function (d) { return d.tx !== it.tx || d.ty !== it.ty; }); p.digs.push({ tx: it.tx, ty: it.ty, tier: it.tier }); if (Math.floor(p.y) === it.ty && Math.floor(p.x) === it.tx) { p.y += 1; if (TR.solidAt(m, Math.floor(p.x), Math.floor(p.y))) p.y -= 2; }
  if (TR.net && TR.net.mirror()) { TR.net.spawnReq('guardian' + it.tier, it.tx + 0.5 + 1.5, it.ty + 0.5, it.tx + 0.5, it.ty + 0.5); TR.sfx('boss'); msg('You hit something hard... a chest! A Treasure Guardian rises to protect it!', 'warn'); return; }
  var g = TR.spawnMob(m, 'guardian' + it.tier, it.tx + 0.5 + (Math.random() < 0.5 ? 1.5 : -1.5), it.ty + 0.5);
  if (TR.solidAt(m, Math.floor(g.x), Math.floor(g.y))) { g.x = it.tx + 0.5; g.y = it.ty + 1.5; }
  g.angry = true; g.st = 'chase'; g.chest = chest; g.sx = it.tx + 0.5; g.sy = it.ty + 0.5;
  TR.sfx('boss'); msg('You hit something hard... a chest! A Treasure Guardian rises to protect it!', 'warn'); TR.ui.toast('A Treasure Guardian appears!');
};
// dug-up chests are kept with the character, so closing the page before opening one doesn't lose it
TR.restoreDigs = function () {
  var p = G.p, w = TR.getMap('world'); if (!p.digs || !p.digs.length) return;
  p.digs.forEach(function (d) { var k = d.ty * w.w + d.tx; if (!w.objs[k]) w.objs[k] = { k: 'tchest', solid: 1, locked: 1, tier: d.tier, name: 'Buried treasure' }; });
};
// a sealed chest whose guardian is gone (closed page, wandered off) gets a new guardian when you come near
TR.checkDigs = function () {
  var p = G.p, m = G.map; if (!p.digs || !p.digs.length || m.kind !== 'world' || (TR.net && TR.net.mirror())) return;
  p.digs.forEach(function (d) {
    var o = m.objs[d.ty * m.w + d.tx]; if (!o || o.k !== 'tchest' || !o.locked) return;
    if (Math.hypot(d.tx + 0.5 - p.x, d.ty + 0.5 - p.y) > 9) return;
    if (m.mobs.some(function (e) { return e.chest === o && e.hp > 0; })) return;
    var g = TR.spawnMob(m, 'guardian' + d.tier, d.tx + 2, d.ty + 0.5); if (TR.solidAt(m, Math.floor(g.x), Math.floor(g.y))) { g.x = d.tx + 0.5; g.y = d.ty + 1.5; }
    g.chest = o; g.sx = d.tx + 0.5; g.sy = d.ty + 0.5; msg('A Treasure Guardian rises to protect the buried chest!', 'warn');
  });
};
TR.openTChest = function (o, key) {
  if (o.locked) { msg('The chest is sealed. Defeat the Treasure Guardian first.', 'warn'); return; }
  var t = o.tier, items = [], gold = Math.round(rnd(120, 220) * t * t);
  for (var i = 0; i < 1 + t; i++) items.push(TR.randomGear(t + 1, i === 0 ? 2 : 0));
  items.push({ id: ['gem_amethyst', 'gem_sapphire', 'gem_ruby'][Math.min(2, t - 1)], n: TR.rint(1, 2 + t) });
  if (Math.random() < 0.15) { var mp = TR.makeTreasureMap(Math.min(3, t + 1)); if (mp) items.push(mp); }
  delete G.map.objs[key]; var kx = key % G.map.w, ky = Math.floor(key / G.map.w); G.p.digs = (G.p.digs || []).filter(function (d) { return d.tx !== kx || d.ty !== ky; });
  TR.lootObj({ k: 'chest', items: items, gold: gold }, null);
  msg('You found the buried treasure!', 'quest'); G.p.treasures = (G.p.treasures || 0) + 1; TR.save();
};

/* ================= home ================= */
TR.homePos = function () { var P = TR.PLOT; return { hx: P.x + 3, hy: P.y + 1 }; };
TR.applyHome = function (m) {
  var h = G.p && G.p.home, P = TR.PLOT; if (!h || !h.built || !m || m.kind !== 'world') return;
  var W = m.w, hp = TR.homePos(), hx = hp.hx, hy = hp.hy;
  function obj(x, y, o) { m.objs[y * W + x] = o; }
  for (var y = hy; y < hy + 6; y++) for (var x = hx; x < hx + 8; x++) { var edge = x === hx || y === hy || x === hx + 7 || y === hy + 5; m.t[y * W + x] = edge ? T.WALL : T.WOOD; delete m.objs[y * W + x]; }
  m.t[(hy + 5) * W + hx + 4] = T.DOOR;
  obj(hx + 1, hy + 1, { k: 'homechest', solid: 1, name: 'Home chest' });
  obj(hx + 6, hy + 1, { k: 'bed', solid: 1, name: 'Bed' });
  [[hx + 2, hy + 1], [hx + 3, hy + 1], [hx + 4, hy + 1], [hx + 5, hy + 1], [hx + 1, hy + 3], [hx + 6, hy + 3]].forEach(function (q, i) { var it = h.disp[i]; obj(q[0], q[1], { k: 'stand', idx: i, solid: 1, name: 'Display stand', icon: it ? TR.itemIcon(it) : '' }); });
  if (h.up.hearth) obj(hx + 1, hy + 4, { k: 'oven', solid: 1, name: 'Stone hearth', home: 1 });
  if (h.up.trophy) obj(hx + 6, hy + 4, { k: 'trophywall', solid: 1, name: 'Trophy wall' });
  if (h.up.forge) { obj(P.x + P.w - 2, P.y + 8, { k: 'forge', solid: 1, name: 'Forge' }); obj(P.x + P.w - 1, P.y + 8, { k: 'anvil', solid: 1, name: 'Anvil' }); }
  if (h.up.garden) [0, 1, 2, 3].forEach(function (i) { obj(P.x + 1 + i, P.y + 8, { k: 'planter', idx: i, solid: 1, name: 'Planter', herb: ['redcap', 'bluesage', 'ashroot', 'moonpetal'][i] }); });
  m.homeDone = true; if (TR.clearChunks) TR.clearChunks();
  var p = G.p; if (G.map === m && TR.solidAt(m, Math.floor(p.x), Math.floor(p.y))) { p.x = hx + 4.5; p.y = hy + 6.5; }
};
TR.homeCap = function () { var h = G.p.home; return h && h.up.storage ? TR.HOME.chestBig : TR.HOME.chest; };
function payFor(gold, need) {
  var p = G.p; if (p.gold < gold) { msg('You need ' + gold + ' gold.', 'warn'); return false; }
  for (var i = 0; i < need.length; i++) if (TR.count(need[i][0]) < need[i][1]) { msg('You need ' + need[i][1] + ' ' + TR.ITEMS[need[i][0]].name + '.', 'warn'); return false; }
  p.gold -= gold; need.forEach(function (n) { TR.take(n[0], n[1]); }); return true;
}
TR.buyDeed = function () { var p = G.p; if (p.home) return; if (!payFor(TR.HOME.deed, [])) return; p.home = { built: false, up: {}, chest: [], disp: [null, null, null, null, null, null], bed: false, garden: [0, 0, 0, 0] }; TR.sfx('coin'); msg('The plot east of town is yours! Now gather what you need to build your cottage.', 'quest'); TR.save(); TR.ui.dirty(); };
TR.buildHome = function () { var p = G.p; if (!p.home || p.home.built) return; if (!payFor(0, TR.HOME.build)) return; p.home.built = true; TR.applyHome(TR.getMap('world')); TR.sfx('craft'); msg('You build a cozy cottage on your plot!', 'quest'); TR.ui.toast('Your home is built!'); TR.save(); TR.ui.dirty(); };
TR.buyUpgrade = function (id) { var p = G.p, U = TR.HOME.ups.filter(function (u) { return u.id === id; })[0]; if (!p.home || !p.home.built || p.home.up[id]) return; if (!payFor(U.gold, U.need)) return; p.home.up[id] = 1; TR.applyHome(TR.getMap('world')); TR.sfx('craft'); msg('Added to your home: ' + U.name + '.', 'quest'); TR.save(); TR.ui.dirty(); };
TR.pickPlanter = function (o) {
  var h = G.p.home, now = Date.now(); if (now < h.garden[o.idx]) { msg('The ' + TR.PLANTS[o.herb].name + ' is still growing. Come back in ' + Math.ceil((h.garden[o.idx] - now) / 60000) + ' minute(s).', 'info'); return; }
  var P = TR.PLANTS[o.herb]; TR.gain('foraging', P.req + 10, true); TR.give(P.item, TR.rint(2, 3)); h.garden[o.idx] = now + 240000; TR.sfx('pick');
};
TR.sleep = function () {
  var p = G.p; if (G.now - (p.lastHit || -99) < 8) { msg('You can not rest while fighting.', 'warn'); return; }
  p.hp = TR.maxHp(); p.mana = TR.maxMana(); p.stam = TR.maxStam(); p.poisonT = 0; TR.sfx('heal');
  if (!p.home.bed) { p.home.bed = true; msg('You rest and feel great. If you fall, you will now wake up in your own bed.', 'quest'); } else msg('You rest and feel great.', 'info');
  TR.save(); TR.ui.dirty();
};

/* ================= townsfolk quests ================= */
function tq(id) { var p = G.p; p.tq = p.tq || {}; return p.tq[id] || (p.tq[id] = { s: 0, have: 0, on: false }); }
TR.tq = tq;
TR.tqStep = function (id) { var q = tq(id), L = TR.TQUESTS[id]; return q.s < L.length ? L[q.s] : null; };
TR.tqReady = function (id) {
  var q = tq(id), st = TR.tqStep(id); if (!st || !q.on) return false;
  if (st.k === 'kill') return q.have >= st.n;
  if (st.k === 'bring') return TR.count(st.item) >= st.n;
  if (st.k === 'find') return TR.count(st.item) >= 1;
  if (st.k === 'have') return G.p.pack.some(function (it) { return it.g === st.gear && it.mat === st.mat; }) || (G.p.eq.weapon && G.p.eq.weapon.g === st.gear && G.p.eq.weapon.mat === st.mat);
  return false;
};
TR.tqText = function (st) {
  if (st.k === 'kill') { var nm = TR.MONSTERS[st.mob].name; return 'Defeat ' + (st.n > 1 ? st.n + ' ' + (/Wolf$/.test(nm) ? nm.replace(/Wolf$/, 'Wolves') : nm + 's') : nm); }
  if (st.k === 'bring') return 'Bring ' + st.n + ' × ' + TR.ITEMS[st.item].name;
  if (st.k === 'find') return 'Find the ' + TR.ITEMS[st.item].name + (st.where === 'crypt' ? ' in the Old Crypt' : st.where === 'hollow' ? ' in the Webbed Hollow' : ' (thornlings in the woods have it)');
  if (st.k === 'have') return 'Show an ' + TR.METAL[st.mat].name + ' ' + TR.GEAR[st.gear].name;
};
TR.tqAccept = function (id) { var q = tq(id); q.on = true; q.have = 0; var st = TR.tqStep(id); msg('Quest: ' + TR.tqText(st) + '.', 'quest'); TR.ui.dirty(); TR.save(); };
TR.tqTurnIn = function (id) {
  var q = tq(id), st = TR.tqStep(id), p = G.p; if (!TR.tqReady(id)) return;
  if (st.k === 'bring') TR.take(st.item, st.n);
  if (st.k === 'find') TR.take(st.item, 1);
  p.gold += st.gold; TR.sfx('coin');
  var npc = TR.NPCS.filter(function (n) { return n.id === id; })[0];
  msg(npc.name + ': "' + st.done + '" (+' + st.gold + ' gold)', 'quest');
  if (st.reward) { var U = TR.UNIQUES[st.reward], it = TR.mkGear(U.base, U.mat, { name: U.name, mods: JSON.parse(JSON.stringify(U.mods)), rar: 3, d: U.d }); TR.addItem(p.pack, it); msg('You received ' + U.name + '!', 'loot'); TR.ui.toast('Reward: ' + U.name); }
  q.s++; q.on = false; q.have = 0; p.tqDone = (p.tqDone || 0) + 1; TR.ui.dirty(); TR.save();
};
TR.tqOnKill = function (e, creditOnly) {
  var p = G.p, extra = [];
  Object.keys(TR.TQUESTS).forEach(function (id) {
    var q = tq(id), st = TR.tqStep(id); if (!st || !q.on) return;
    if (st.k === 'kill' && st.mob === (e.M && e.M.base || e.id) && q.have < st.n) { q.have++; if (q.have === st.n) { msg('Quest ready: go back to ' + TR.NPCS.filter(function (n) { return n.id === id; })[0].name + '.', 'quest'); TR.ui.toast('Quest ready to turn in!'); } }
    if (!creditOnly && st.k === 'find' && TR.count(st.item) < 1 && !e.pet) {
      var here = st.where === 'world-thornling' ? (G.map.kind === 'world' && e.id === 'thornling') : (G.map.dun && G.map.dun.id === st.where && e.M.ag !== 0);
      if (here && Math.random() < st.chance) extra.push({ id: st.item, n: 1 });
    }
  });
  return extra;
};
TR.folkMark = function (id) { var st = TR.tqStep(id); if (!st) return ''; if (TR.tqReady(id)) return '?'; return tq(id).on ? '' : '!'; };
})();

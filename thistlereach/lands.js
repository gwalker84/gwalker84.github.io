/* Thistlereach: the story of the Starfall, the Endless Delve, hidden ruins, innkeepers (rumors, cards, hirelings),
   far-off vendors, town invasions, champion altars, town reputation, seasons, and the open sea (sea monsters,
   ship cannons and sunken treasure). All names, places and creatures are made up for this game. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, M = TR.MONSTERS, X = TR.ex, B = TR.B;
var L = TR.lands = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function item(id, o) { o.id = id; I[id] = o; }
function mon(id, o) { o.id = id; M[id] = o; }
function dirty() { if (TR.ui) { TR.ui.dirty(); if (TR.ui.isOpen && TR.ui.isOpen()) TR.ui.render(); } }
function iRun() { return !TR.net || !TR.net.on || TR.net.own; }
function near(x, y, r) { var n = 0, p = G.p; if (!p.dead && Math.hypot(p.x - x, p.y - y) < r) n++; if (TR.net && TR.net.on) TR.net.remotesOn(G.map.id).forEach(function (q) { if (!q.dead && Math.hypot(q.x - x, q.y - y) < r) n++; }); return n; }
function biomeAt(m, x, y) { return m.b[Math.floor(y) * m.w + Math.floor(x)]; }
function townOf(m, id) { return (m.towns || []).filter(function (q) { return q.id === id; })[0]; }
function townName(id) { var m = TR.getMap('world'), t = townOf(m, id); return t ? t.name : id; }
TR.NPC_TABS = TR.NPC_TABS || {}; TR.npcTabs = TR.npcTabs || {};
var TOWNS = ['thistle', 'amber', 'dunmere', 'greyfell'].concat(TR.far ? ['marrow', 'highcrag', 'hollowmere'] : []);
L.open3 = function (m, x, y) { return open3(m, x, y); }; L.biomeSpots = function () { return biomeSpots.apply(null, arguments); };
L.townOfNpc = function (d) { return d && d.town ? d.town : 'thistle'; };

/* ================= finding places in the world ================= */
function land(m, x, y) {
  x = Math.floor(x); y = Math.floor(y); if (x < 4 || y < 4 || x >= m.w - 4 || y >= m.h - 4) return false;
  var i = y * m.w + x, T = TR.TILE[m.t[i]]; if (m.b[i] === B.TOWN || m.b[i] === B.SEA || !T || T.solid || T.water || m.objs[i]) return false; return true;
}
function open3(m, x, y) { for (var yy = y - 1; yy <= y + 1; yy++) for (var xx = x - 1; xx <= x + 1; xx++) if (!land(m, xx, yy)) return false; return true; }
function farFromTowns(m, x, y, d) { return (m.towns || []).every(function (t) { return Math.hypot(t.x + t.w / 2 - x, t.y + t.h / 2 - y) > d; }); }
function biomeSpots(m, biome, salt, n, minTown) {
  var c = [];
  for (var y = 6; y < m.h - 6; y += 3) for (var x = 6; x < m.w - 6; x += 3) if (m.b[y * m.w + x] === biome && open3(m, x, y) && farFromTowns(m, x, y, minTown || 22)) c.push({ x: x, y: y, h: TR.hash(x, y, salt) });
  c.sort(function (a, b) { return a.h - b.h; });
  var out = []; c.forEach(function (q) { if (out.length < n && out.every(function (o) { return Math.hypot(o.x - q.x, o.y - q.y) > 24; })) out.push(q); });
  return out;
}
function waterSpots(m, salt, n) {
  var c = [];
  for (var y = 6; y < m.h - 6; y += 3) for (var x = 6; x < m.w - 6; x += 3) {
    var i = y * m.w + x; if (m.b[i] !== B.SEA || !TR.TILE[m.t[i]].water || m.objs[i]) continue;
    var deep = true; for (var yy = y - 3; yy <= y + 3 && deep; yy++) for (var xx = x - 3; xx <= x + 3; xx++) { var j = yy * m.w + xx; if (!TR.TILE[m.t[j]] || !TR.TILE[m.t[j]].water) { deep = false; break; } }
    if (deep) c.push({ x: x, y: y, h: TR.hash(x, y, salt) });
  }
  c.sort(function (a, b) { return a.h - b.h; });
  var out = []; c.forEach(function (q) { if (out.length < n && out.every(function (o) { return Math.hypot(o.x - q.x, o.y - q.y) > 18; })) out.push(q); });
  return out;
}
function freeCobble(m, cx, cy, r) {
  var T = TR.T;
  for (var rr = 0; rr <= r; rr++) for (var y = cy - rr; y <= cy + rr; y++) for (var x = cx - rr; x <= cx + rr; x++) {
    var i = y * m.w + x; if (m.t[i] !== T.COBBLE || m.objs[i] || TR.TILE[m.t[i]].solid) continue;
    var ok = true; for (var k in m.npcSpots) { var s = m.npcSpots[k]; if (Math.abs(s.x - 0.5 - x) < 1.5 && Math.abs(s.y - 0.5 - y) < 1.5) ok = false; } if (ok) return { x: x + 0.5, y: y + 0.5 };
  }
  return { x: cx + 0.5, y: cy + 0.5 };
}

/* ================= people ================= */
var INNS = { thistle: ['innkeep_th', 'Innkeeper Rosa'], amber: ['innkeep_am', 'Innkeeper Bram'], dunmere: ['innkeep_du', 'Innkeeper Sefa'], greyfell: ['innkeep_gr', 'Innkeeper Moll'], marrow: ['innkeep_ma', 'Innkeeper Juno'], highcrag: ['innkeep_hc', 'Innkeeper Gorse'], hollowmere: ['innkeep_ho', 'Innkeeper Wick'] };
TOWNS.forEach(function (t) { TR.NPCS.push({ id: INNS[t][0], name: INNS[t][1], role: 'inn', town: t === 'thistle' ? undefined : t, col: '#8a4a2a', hat: '#e8c34a', greet: 'Pull up a stool! I hear all sorts of things, and the cards are always out.' }); });
var STORY = [
  { id: 'mirelle', name: 'Archivist Mirelle', town: 'thistle', col: '#4a3a8a', hat: '#c9b8ff', greet: 'The stars have been falling wrong lately. I keep notes on everything.' },
  { id: 'oaklen', name: 'Ranger Oaklen', town: 'amber', col: '#5a7a2a', hat: '#a0703f', greet: 'Amberwood is restless. Something fell in the trees last month.' },
  { id: 'imra', name: 'Sandseer Imra', town: 'dunmere', col: '#c08a3a', hat: '#ffe680', greet: 'The dunes whisper of a light that came down from the sky.' },
  { id: 'tove', name: 'Barrow-warden Tove', town: 'greyfell', col: '#4a5a5a', hat: '#9bffc8', greet: 'I guard the old barrows. Lately the dead stir as if something calls them.' }
];
STORY.forEach(function (s) { TR.NPCS.push({ id: s.id, name: s.name, role: 'story', town: s.town === 'thistle' ? undefined : s.town, col: s.col, hat: s.hat, greet: s.greet }); });
var VENDORS = [
  { id: 'v_moss', name: 'Old Mossbeard', biome: B.SWAMP, role: 'v_moss', col: '#3a5a2a', hat: '#6a8a3a', greet: 'Hmm? A visitor! Seeds and brews, things you won\'t find in any town.', shop: ['seed_moonpetal', 'seed_nightbloom', 'seed_starbloom', 'pot_greatheal', 'pot_regen', 'herb_nightbloom'] },
  { id: 'v_zara', name: 'Zara the Wanderer', biome: B.DESERT, role: 'v_zara', col: '#a0402a', hat: '#ffd34d', greet: 'I trade in treasures from far away. Look, but don\'t touch unless you\'re buying.', shop: ['dec_carpet', 'dec_vase', 'dec_globe', 'dec_hourglass', 'gem_ruby', 'gem_sapphire'] },
  { id: 'v_kestrel', name: 'Briar the Beastwhisperer', biome: B.SNOW, role: 'v_kestrel', col: '#e8f2ff', hat: '#4a6a8a', greet: 'Animals trust me, and I trust them. Want something for your companions?', shop: ['pet_treat', 'pet_charm', 'raw_meat', 'dec_furrug', 'lockpick'] },
  { id: 'v_wynn', name: 'Stargazer Wynn', biome: B.CRATER, role: 'v_wynn', col: '#2a2a5a', hat: '#bfe8ff', greet: 'Stars fell here, and some of them can be bought. Ha!', shop: ['dec_starlantern', 'dec_telescope', 'scroll_ironskin', 'scroll_quake', 'pot_insight', 'glowdust'] }
];
VENDORS.forEach(function (v) { TR.NPCS.push({ id: v.id, name: v.name, role: v.role, col: v.col, hat: v.hat, greet: v.greet, far: 1 }); TR.SHOP[v.role] = v.shop; TR.NPC_TABS[v.role] = [['buy', 'Buy'], ['sell', 'Sell']]; });
TR.SHOP.inn = ['hot_cocoa', 'cooked_meat', 'hearty_stew', 'bandage'];

/* ================= the Endless Delve and the Starfall Rift ================= */
TR.DUNGEONS.push({ id: 'delve', name: 'The Endless Delve', level: 'Any', theme: 'crypt', mobs: [['skeleton', 4], ['bat', 3], ['mudrat', 2]], ores: ['copper', 'iron'], boss: 'warden', tier: 1, delve: 1 });
TR.UNIQUES.u_starfall = { base: 'longsword', mat: 'emberite', name: 'Starfall Blade', mods: { dmgp: 35, str: 10, int: 10, spell: 15 }, d: 'Forged from the heart of a fallen star.' };
mon('stareater', { boss: 1, unique: 'u_starfall', name: 'The Star Eater', hp: 2400, dmg: [22, 36], arm: 24, sk: 95, spd: 2.2, atk: 2.3, ag: 10, rng: 7, bolt: '#c9b8ff', slam: 1, summon: 'voidwisp', loot: [['glowdust', 1, 3, 6], ['gem_amethyst', 1, 1, 3]], gold: [400, 700], shape: 'wyrm', c1: '#3a2a6a', c2: '#ffe680', size: 2.2 });
TR.DUNGEONS.push({ id: 'rift', name: 'The Starfall Rift', level: 'Story', theme: 'spire', mobs: [['voidwisp', 3], ['stargolem', 3], ['crystalspider', 3]], ores: ['titanium', 'emberite'], boss: 'stareater', tier: 5 });
var POOLS = [
  { theme: 'crypt', mobs: [['skeleton', 4], ['bat', 3], ['mudrat', 2], ['crawler', 2]], ores: ['copper', 'iron'], bosses: ['warden'] },
  { theme: 'hollow', mobs: [['spider', 4], ['webling', 4], ['thornling', 2]], ores: ['iron', 'silver'], bosses: ['silkmother', 'hollowking'] },
  { theme: 'rootdeep', mobs: [['barkling', 3], ['rootworm', 4], ['amberbeetle', 3]], ores: ['iron', 'silver'], bosses: ['hollowking'] },
  { theme: 'frost', mobs: [['wisp', 3], ['beetle', 3], ['troll', 2]], ores: ['silver', 'titanium'], bosses: ['wyrm'] },
  { theme: 'barrow', mobs: [['wight', 4], ['boglurker', 2], ['cairn', 2]], ores: ['silver', 'titanium'], bosses: ['barrowking'] },
  { theme: 'sunvault', mobs: [['scorpion', 3], ['serpent', 2], ['tombguard', 4]], ores: ['silver', 'titanium'], bosses: ['venomtail'] },
  { theme: 'ember', mobs: [['imp', 3], ['hound', 3], ['cinder', 2]], ores: ['titanium', 'emberite'], bosses: ['magmaw'] },
  { theme: 'spire', mobs: [['voidwisp', 3], ['stargolem', 3], ['crystalspider', 3]], ores: ['titanium', 'emberite'], bosses: ['voidwing'] }
];
var runSeed = Math.floor(Math.random() * 1e6);
function delveDef() { return TR.DUNGEONS.filter(function (d) { return d.id === 'delve'; })[0]; }
var baseDun = TR.makeDungeon;
TR.makeDungeon = function (id, floor) {
  if (id !== 'delve') return baseDun(id, floor);
  var D = delveDef(), N = Math.max(1, floor | 0), pool = POOLS[Math.min(POOLS.length - 1, Math.floor((N - 1) / 2))], bossFloor = N % 5 === 0;
  D.theme = pool.theme; D.mobs = pool.mobs; D.ores = pool.ores; D.tier = Math.min(6, 1 + Math.floor(N / 3)); D.boss = pool.bosses[(N / 5 + runSeed) % pool.bosses.length | 0];
  var R0 = TR.rng; TR.rng = function (s) { return R0(s + runSeed * 7919 + N * 104729); };
  var m; try { m = baseDun('delve', bossFloor ? 3 : 2); } finally { TR.rng = R0; }
  m.id = 'delve-' + N; m.floor = N; m.delve = N; m.dun = Object.assign({}, D);
  Object.keys(m.objs).forEach(function (k) { var o = m.objs[k]; if (o.k === 'chest') o.tier = Math.min(6, D.tier + (o.big ? 1 : 0)); if (o.k === 'stairs' && o.dir < 0) o.name = N === 1 ? 'Way out' : 'Stairs up'; });
  return m;
};
var baseEnter = TR.enterMap;
TR.enterMap = function (id, x, y) {
  if (id === 'delve-1' && G.map && G.map.kind === 'world') {
    Object.keys(G.maps).forEach(function (k) { if (/^delve-/.test(k)) delete G.maps[k]; });
    runSeed = TR.net && TR.net.on ? (TR.hash(TR.net.code.length * 7, Math.floor(Date.now() / 600000) % 100000, 991) * 1e6 | 0) + TR.net.code.charCodeAt(0) * 31 + TR.net.code.charCodeAt(5) : Math.floor(Math.random() * 1e6);
  }
  var r = baseEnter.apply(this, arguments);
  var m = G.map;
  if (m && m.delve) { var p = G.p; if (m.delve > (p.delveBest || 0)) { p.delveBest = m.delve; if (m.delve > 1) msg('New deepest floor in the Endless Delve: ' + m.delve + '!', 'quest'); } if (m.delve % 5 === 0) msg('A guardian waits on this floor. Defeat it to open the way down.', 'warn'); }
  if (m && m.dun && m.dun.id === 'rift' && m.floor === 1) msg('The air hums. This is where the star fell.', 'warn');
  return r;
};
// deep floors make monsters tougher; bosses on every fifth floor open the way down
setInterval(function () {
  var m = G.map; if (!m || !m.delve || !iRun()) return;
  var mult = m.delve > 12 ? 1 + 0.1 * (m.delve - 12) : 1; if (mult === 1) return;
  m.mobs.forEach(function (e) { if (e.dsc || e.pet || e.net) return; e.dsc = 1; e.max = e.hp = Math.round(e.M.hp * mult); e.M = Object.assign({}, e.M, { dmg: [Math.round(e.M.dmg[0] * mult), Math.round(e.M.dmg[1] * mult)] }); });
}, 500);
function openDelveStairs(m) {
  if (!m.boss || m.down) return; var r = m.boss.room, x = r.cx, y = r.cy, T = TR.T, k = y * m.w + x;
  if (m.objs[k]) { x++; k++; }
  m.t[k] = T.DOWN; m.down = { x: x, y: y }; m.objs[k] = { k: 'stairs', dir: 1, name: 'Stairs down' }; if (TR.clearChunks) TR.clearChunks();
  msg('The guardian falls, and stairs down open in its room.', 'quest');
}
var baseStairs = TR.useStairs;
TR.useStairs = function (o) {
  if (o.k === 'entrance' && o.dun === 'rift' && !storyStep('rift')) { msg('A crackling seal of starlight blocks the way. Archivist Mirelle in Thistlereach may know how to open it.', 'warn'); return; }
  return baseStairs.apply(this, arguments);
};

/* ================= the story: The Fallen Star ================= */
item('q_splinter', { name: 'Star Splinter', t: 'quest', icon: '✨', w: 0.1, v: 0, stack: 1, d: 'A sliver of glowing crystal, warm to the touch.' });
item('q_sigil', { name: 'Barrow Sigil', t: 'quest', icon: '🪬', w: 0.1, v: 0, stack: 1, d: 'An old stone token carved with a star.' });
item('q_riftkey', { name: 'Rift Key', t: 'quest', icon: '🗝️', w: 0.1, v: 0, d: 'Star Splinters and Barrow Sigils bound together. It opens the Starfall Rift.' });
var CH = [
  { who: 'mirelle', intro: 'Stars have been falling, and the creatures near where they land grow strange. Ranger Oaklen in Ambergate saw one come down. Would you go and ask what she found?', task: 'Talk to Ranger Oaklen in Ambergate.' },
  { who: 'oaklen', intro: 'You came from Mirelle? Good. Crystal splinters are turning up inside the creatures of Amberwood. Bring me three, so we know what we\'re dealing with.', task: 'Bring Ranger Oaklen 3 Star Splinters from creatures in Amberwood.', items: ['q_splinter', 3], biome: B.AUTUMN },
  { who: 'imra', intro: 'Oaklen sent word ahead. The splinters point south, into the Sunscar. The desert beasts there have gone wild. Calm the land by defeating eight of them.', task: 'Defeat 8 creatures in the Sunscar, then go back to Sandseer Imra in Dunmere.', kills: 8, biome: B.DESERT },
  { who: 'tove', intro: 'The star\'s light has woken the moor. Long ago, my order sealed a rift with sigils kept by the barrow creatures. Bring me three Barrow Sigils and we can make a key.', task: 'Bring Barrow-warden Tove 3 Barrow Sigils from creatures on the Greyfell Moors.', items: ['q_sigil', 3], biome: B.MOOR },
  { who: 'mirelle', intro: 'Tove\'s key! It will open the Starfall Rift, out in the Starfall Crater. At the bottom waits whatever fell. Be careful, and take friends.', task: 'Enter the Starfall Rift in the Starfall Crater and defeat the Star Eater.', boss: 'stareater' },
  { who: 'mirelle', intro: 'You did it! The stars are quiet again. Thistlereach owes you everything.', task: 'Tell Archivist Mirelle what happened.' }
];
function story() { var p = G.p; if (!p.story) p.story = { step: 0, have: 0 }; return p.story; }
function storyStep(k) { var s = story(); if (k === 'rift') return s.step >= 4; return s.step; }
L.storyHtml = function (d) {
  var s = story(), c = CH[s.step];
  if (s.step >= CH.length) return '<p>“Thank you for everything, hero.”</p><p class="mut small">You finished the story of the Fallen Star.</p>';
  if (c.who !== d.id) {
    var who = STORY.filter(function (q) { return q.id === c.who; })[0];
    return '<p>“' + esc(d.greet) + '”</p><p class="small mut">' + (s.step ? 'Story: ' + esc(c.task) : 'Archivist Mirelle in Thistlereach has a story to tell.') + (who && s.step ? '' : '') + '</p>';
  }
  var ready = isReady(s, c), h = '<p>“' + esc(c.intro) + '”</p><p class="small"><b>Chapter ' + (s.step + 1) + ' of ' + CH.length + ':</b> ' + esc(c.task) + (c.items ? ' (' + Math.min(TR.count(c.items[0]), c.items[1]) + ' / ' + c.items[1] + ')' : c.kills ? ' (' + Math.min(s.have, c.kills) + ' / ' + c.kills + ')' : '') + '</p>';
  if (s.step === 0 || s.step === CH.length - 1 || (c.who === d.id && ready)) h += '<button data-act="storygo" data-fk="sg">' + (s.step === 0 ? 'I\'ll go' : s.step === CH.length - 1 ? 'Here is what happened' : 'Done') + '</button>';
  else h += '<button disabled>Not done yet</button>';
  return h;
};
function isReady(s, c) {
  if (c.items) return TR.count(c.items[0]) >= c.items[1];
  if (c.kills) return s.have >= c.kills;
  if (c.boss) return !!s.boss;
  return true;
}
// Oaklen and Tove: arriving and talking counts as the "talk to" step of the chapter before
function storyAdvance(npcId) {
  var s = story(), c = CH[s.step], p = G.p; if (!c || c.who !== npcId || !isReady(s, c)) return;
  if (c.items) TR.take(c.items[0], c.items[1]);
  if (s.step === 3) TR.addItem(p.pack, { id: 'q_riftkey', n: 1 });
  s.step++; s.have = 0; s.boss = 0; repAdd(L.townOfNpc(TR.NPCS.filter(function (n) { return n.id === npcId; })[0]), 30);
  if (s.step >= CH.length) {
    p.gold += 1000; TR.take('q_riftkey', 1); var U = TR.UNIQUES.u_starfall;
    TR.addItem(p.pack, TR.mkGear(U.base, U.mat, { name: U.name, mods: JSON.parse(JSON.stringify(U.mods)), rar: 3, d: U.d }));
    msg('The story of the Fallen Star is complete! Mirelle gives you 1000 gold and the Starfall Blade. You are a Hero of Thistlereach!', 'quest'); TR.ui && TR.ui.toast('Story complete!'); TR.stinger && TR.stinger('victory');
  } else { var n = CH[s.step]; msg('Story: ' + n.task, 'quest'); }
  TR.save();
}
// walking up to the next person in the story counts as talking to them
TR.npcTabs.story = function (d) { return L.storyHtml(d); };
TR.NPC_TABS.story = [['story', 'Story']];
X.addTitle({ id: 'hero', name: 'Hero of Thistlereach', how: 'Finish the story of the Fallen Star', ok: function (p) { return !!(p.story && p.story.step >= CH.length); } });
X.addTitle({ id: 'delver', name: 'Deep Delver', how: 'Reach floor 15 of the Endless Delve', ok: function (p) { return (p.delveBest || 0) >= 15; } });
X.addTitle({ id: 'defender', name: 'Town Defender', how: 'Help drive off 3 town invasions', ok: function (p) { return (p.invWins || 0) >= 3; } });
X.addTitle({ id: 'champion', name: 'Champion', how: 'Beat a champion at a cursed altar', ok: function (p) { return (p.champWins || 0) >= 1; } });
X.addTitle({ id: 'krakenbane', name: 'Kraken Bane', how: 'Defeat the Kraken of the deep', ok: function (p) { return (p.bestiary || {}).kraken > 0; } });

/* ================= town reputation ================= */
var RANKS = [[0, 'Stranger'], [100, 'Friend'], [300, 'Ally'], [700, 'Hero']];
function rep(t) { var p = G.p; p.rep = p.rep || {}; return p.rep[t] || 0; }
function repRank(v) { var r = RANKS[0]; RANKS.forEach(function (q) { if (v >= q[0]) r = q; }); return r; }
function repAdd(t, n) { if (!t || !G.p) return; var p = G.p, was = repRank(rep(t)); p.rep[t] = rep(t) + n; var now = repRank(p.rep[t]); if (now !== was) { msg('You are now ' + (now[1] === 'Ally' ? 'an Ally' : 'a ' + now[1]) + ' of ' + townName(t) + '. Shops there give you a discount.', 'quest'); TR.ui && TR.ui.toast(townName(t) + ': ' + now[1]); } }
L.repAdd = repAdd; L.rep = rep;
L.discount = function (d) { var r = repRank(rep(L.townOfNpc(d))); return r[1] === 'Hero' ? 0.85 : r[1] === 'Ally' ? 0.9 : r[1] === 'Friend' ? 0.95 : 1; };
L.repHtml = function () {
  return '<h3>Town standing</h3><div class="list">' + TOWNS.map(function (t) { var v = rep(t), r = repRank(v), nx = RANKS.filter(function (q) { return q[0] > v; })[0]; return '<div class="rec"><span class="ic">🏘️</span><div class="grow"><b>' + esc(townName(t)) + '</b>: ' + r[1] + '<br><small class="mut">' + v + ' points' + (nx ? ', ' + (nx[0] - v) + ' more to ' + nx[1] : '') + (L.discount({ town: t === 'thistle' ? undefined : t }) < 1 ? ' · ' + Math.round((1 - L.discount({ town: t === 'thistle' ? undefined : t })) * 100) + '% off in its shops' : '') + '</small></div></div>'; }).join('') + '</div><p class="small mut">Raise your standing with quests, bounties, the story and by defending the town from invasions. Allies can take on special favors from the innkeeper.</p>';
};
if (TR.turnIn) { var baseTurn = TR.turnIn; TR.turnIn = function (k) { var r = baseTurn.apply(this, arguments); repAdd('thistle', 10); return r; }; }
if (TR.tqTurnIn) { var baseTq = TR.tqTurnIn; TR.tqTurnIn = function (id) { var r = baseTq.apply(this, arguments); repAdd('thistle', 20); return r; }; }

/* ================= seasons ================= */
var SEASONS = [{ id: 'spring', name: 'Spring', icon: '🌱', grow: 0.75 }, { id: 'summer', name: 'Summer', icon: '☀️', grow: 1 }, { id: 'fall', name: 'Fall', icon: '🍂', grow: 1 }, { id: 'winter', name: 'Winter', icon: '❄️', grow: 1.5 }];
L.season = function () { var d = Math.floor((Date.now() + (L.dayShift || 0) * 86400000 - new Date().getTimezoneOffset() * 60000) / 86400000); return SEASONS[Math.floor(d / 2) % 4]; };
L.seasonSnow = function () { return L.season().id === 'winter'; };
var SEASON_FISH = { spring: 'fish_perch', summer: 'fish_bass', fall: 'fish_catfish', winter: 'fish_glowfin' };
var baseGive = TR.give;
TR.give = function (id, n, quiet) {
  baseGive.apply(this, arguments);
  var s = L.season().id;
  if (/^fish_/.test(id) && Math.random() < 0.2) { var f = SEASON_FISH[s]; baseGive(f, 1, true); msg('It\'s ' + L.season().name.toLowerCase() + ', and you also catch a ' + I[f].name + '.', 'loot'); }
  if (s === 'fall' && /^herb_|^flax$/.test(id) && Math.random() < 0.25) baseGive(id, 1, true);
  if (TR.onGather) TR.onGather(id, n);
};
var lastSeason = null;
setInterval(function () {
  if (!G.p || !G.map) return; var s = L.season();
  if (lastSeason && lastSeason !== s.id) msg('The season turns. It is now ' + s.name.toLowerCase() + '.', 'info'); lastSeason = s.id;
  var WX = TR.weather; if (!WX) return;
  if (s.id === 'winter' && (WX.want === 'rain' || WX.want === 'storm')) WX.want = 'snowstorm';
  if (s.id === 'summer' && WX.want === 'rain' && Math.random() < 0.5) WX.want = 'clear';
  if (s.id === 'spring' && WX.want === 'clear' && Math.random() < 0.1) WX.want = 'rain';
}, 5000);

/* ================= innkeepers: rumors, cards, hirelings, favors ================= */
TR.NPC_TABS.inn = [['rumor', 'Rumors'], ['cards', 'Cards'], ['hire', 'Hirelings'], ['favor', 'Favors'], ['buy', 'Food']];
function known() { var p = G.p; p.known = p.known || { ruin: {}, vendor: {}, wreck: {}, champ: {} }; ['ruin', 'vendor', 'wreck', 'champ'].forEach(function (k) { p.known[k] = p.known[k] || {}; }); return p.known; }
var RUMOR_COST = 15;
TR.npcTabs.rumor = function (d) {
  var h = '<p>“' + esc(rumorLine || 'Buy me a drink and I\'ll tell you something you don\'t know.') + '”</p><button data-act="rumor" data-fk="rum"' + (G.p.gold < RUMOR_COST ? ' disabled' : '') + '>Buy a rumor for ' + RUMOR_COST + ' gold</button>';
  var k = known(), n = Object.keys(k.ruin).length + Object.keys(k.vendor).length + Object.keys(k.wreck).length + Object.keys(k.champ).length;
  return h + '<p class="small mut">Places you hear about get a mark on your map. You know of ' + n + ' so far.</p>';
};
var rumorLine = '';
function tellRumor() {
  var p = G.p, k = known(), w = TR.getMap('world'); if (p.gold < RUMOR_COST) return; p.gold -= RUMOR_COST;
  var opts = [];
  (w.ruins || []).forEach(function (r, i) { if (!k.ruin[i]) opts.push(['ruin', i, 'Folks say there\'s an old ruin in ' + TR.REGION_NAME[r.b] + ' with levers or runes that open a hidden vault. I\'ve marked it on your map.']); });
  (w.farVendors || []).forEach(function (v, i) { if (!k.vendor[i]) opts.push(['vendor', i, 'There\'s a trader called ' + v.name + ' out in ' + TR.REGION_NAME[v.b] + ', selling things no town has. I\'ve marked the spot.']); });
  (w.wrecks || []).forEach(function (v, i) { if (!k.wreck[i] && opts.filter(function (o) { return o[0] === 'wreck'; }).length < 2) opts.push(['wreck', i, 'A sailor swore she saw a sunken ship out at sea, with gold glinting below. Bring a boat. I\'ve marked it.']); });
  (w.altars || []).forEach(function (v, i) { if (!k.champ[i]) opts.push(['champ', i, 'There\'s a cursed altar in ' + TR.REGION_NAME[v.b] + '. Touch it and the monsters come in waves, with a champion at the end. Marked it for you.']); });
  if (!opts.length) { var wb = TR.soc && TR.soc.wbNow(); rumorLine = wb ? 'You\'ve heard everything I know! But listen: ' + M[wb.nextDef.id].name + ' is said to rise again soon.' : 'You\'ve heard everything I know!'; TR.save(); return; }
  var o = opts[Math.floor(Math.random() * opts.length)]; k[o[0]][o[1]] = 1; rumorLine = o[2]; msg('Rumor: ' + o[2], 'quest'); TR.save();
}
// favors for allies of a town
TR.npcTabs.favor = function (d) {
  var t = L.townOfNpc(d), r = repRank(rep(t)), p = G.p, f = p.favor && p.favor[t];
  if (rep(t) < 300) return '<p>“Favors are for friends of the town. Help ' + esc(townName(t)) + ' more and come back.”</p><p class="small mut">You need Ally standing (300 points). You have ' + rep(t) + '.</p>';
  var day = Math.floor(Date.now() / 86400000), tab = favorFor(t, day);
  if (f && f.day === day && f.done) return '<p>“That\'s all I need today. Come back tomorrow!”</p>';
  if (!f || f.day !== day) return '<p>“I could use your help today: defeat ' + tab.n + ' ' + esc(M[tab.mob].name) + ' near town.”</p><p class="small">Pays 300 gold and 40 standing.</p><button data-act="favorgo" data-v="' + t + '" data-fk="fv">I\'ll do it</button>';
  return '<p>“Defeat ' + tab.n + ' ' + esc(M[tab.mob].name) + '.” (' + Math.min(f.have, tab.n) + ' / ' + tab.n + ')</p><button data-act="favordone" data-v="' + t + '" data-fk="fvd"' + (f.have >= tab.n ? '' : ' disabled') + '>' + (f.have >= tab.n ? 'Turn it in' : 'Not done yet') + '</button>';
};
var FAVOR_MOBS = { thistle: ['wolf', 'boar', 'thornling'], amber: ['brigand', 'barkling', 'fox'], dunmere: ['scorpion', 'serpent', 'dunebeetle'], greyfell: ['harpy', 'greywolf', 'boglurker'], marrow: ['jaguar', 'junglespider', 'vinecreeper'], highcrag: ['cragwolf', 'griffin', 'stonetroll'], hollowmere: ['mistwraith', 'bogfiend', 'mistknight'] };
function favorFor(t, day) { var l = FAVOR_MOBS[t]; return { mob: l[day % l.length], n: 8 }; }
function favorAct(a, t) {
  var p = G.p, day = Math.floor(Date.now() / 86400000); p.favor = p.favor || {};
  if (a === 'favorgo') p.favor[t] = { day: day, have: 0 };
  if (a === 'favordone') { var f = p.favor[t]; if (f && f.day === day && !f.done && f.have >= favorFor(t, day).n) { f.done = 1; p.gold += 300; repAdd(t, 40); msg('Favor done! You earn 300 gold.', 'quest'); } }
  TR.save();
}

/* ---------- the card game: Three Crowns ---------- */
var SUITS = [{ k: 's', icon: '⚔️', name: 'Sword' }, { k: 'h', icon: '🛡️', name: 'Shield' }, { k: 'm', icon: '✨', name: 'Spell' }];
// Sword beats Spell, Spell beats Shield, Shield beats Sword; same suit: higher number wins
function beats(a, b) { if (a.s === b.s) return a.v > b.v ? 1 : a.v < b.v ? -1 : 0; return (a.s === 's' && b.s === 'm') || (a.s === 'm' && b.s === 'h') || (a.s === 'h' && b.s === 's') ? 1 : -1; }
function deal() { var h = []; for (var i = 0; i < 5; i++) h.push({ s: SUITS[Math.floor(Math.random() * 3)].k, v: 1 + Math.floor(Math.random() * 9) }); return h; }
function cardTxt(c) { var S = SUITS.filter(function (q) { return q.k === c.s; })[0]; return S.icon + ' ' + c.v; }
var game = null;
L.cardGame = function () { return game; };
TR.npcTabs.cards = function (d) {
  var p = G.p, h = '<p class="small">Three Crowns: you each get 5 cards and play one at a time. Sword ⚔️ beats Spell ✨, Spell beats Shield 🛡️, and Shield beats Sword. If both cards are the same kind, the higher number wins. First to win 3 rounds takes the pot.</p>';
  if (!game || game.vs !== 'npc') return h + '<p>Play ' + esc(d.name.split(' ').pop()) + ' for:</p><div class="row">' + [10, 50, 100].map(function (b) { return '<button class="sm" data-act="cardnpc" data-v="' + b + '" data-fk="cn' + b + '"' + (p.gold < b ? ' disabled' : '') + '>' + b + ' gold</button>'; }).join('') + '</div><p class="small mut">To play a friend, press 🃏 Cards beside their name in Play with friends.</p>';
  return h + cardBoard();
};
function cardBoard() {
  var g = game, h = '<p><b>You ' + g.wins + ' · ' + g.losses + ' ' + esc(g.name) + '</b> · Pot: ' + g.bet * 2 + ' gold</p>';
  if (g.log.length) h += '<p class="small">' + g.log.slice(-2).map(esc).join('<br>') + '</p>';
  if (g.over) return h + '<p><b>' + (g.wins > g.losses ? 'You win the pot!' : g.wins < g.losses ? esc(g.name) + ' wins.' : 'A tie. Everyone keeps their gold.') + '</b></p><button data-act="cardend" data-fk="ce">Done</button>';
  if (g.mine !== null && g.mine !== undefined) return h + '<p class="mut">Waiting for ' + esc(g.name) + '...</p>';
  return h + '<p>Pick a card to play:</p><div class="row">' + g.hand.map(function (c, i) { return c ? '<button class="sm" style="font-size:18px" data-act="cardplay" data-v="' + i + '" data-fk="cp' + i + '">' + cardTxt(c) + '</button>' : ''; }).join('') + '</div><button class="sm g" data-act="cardquit" data-fk="cq">Give up</button>';
}
function startNpcGame(bet, name) { var p = G.p; if (game || p.gold < bet) return; p.gold -= bet; game = { vs: 'npc', name: name, bet: bet, hand: deal(), foe: deal(), wins: 0, losses: 0, log: [], mine: null }; TR.save(); }
function playCard(i) {
  var g = game; if (!g || g.over || !g.hand[i] || (g.mine !== null && g.mine !== undefined)) return;
  if (g.vs === 'npc') {
    var c = g.hand[i]; g.hand[i] = null;
    var fi = pickFoe(g.foe), f = g.foe[fi]; g.foe[fi] = null; resolve(c, f);
  } else { g.mine = i; TR.net.sendMsg({ t: 'xk', to: g.with, a: 'play', r: g.round, c: g.hand[i] }); tryResolveNet(); }
}
function pickFoe(h) { var idx = h.map(function (c, i) { return c ? i : -1; }).filter(function (i) { return i >= 0; }); idx.sort(function (a, b) { return h[b].v - h[a].v; }); return Math.random() < 0.6 ? idx[0] : idx[Math.floor(Math.random() * idx.length)]; }
function resolve(c, f) {
  var g = game, r = beats(c, f);
  if (r > 0) g.wins++; else if (r < 0) g.losses++;
  g.log.push('You played ' + cardTxt(c) + ', ' + g.name + ' played ' + cardTxt(f) + ': ' + (r > 0 ? 'you win the round.' : r < 0 ? g.name + ' wins the round.' : 'a draw.'));
  var left = g.hand.filter(Boolean).length;
  if (g.wins >= 3 || g.losses >= 3 || !left) { g.over = true; var p = G.p; if (g.wins > g.losses) { p.gold += g.bet * 2; p.cardWins = (p.cardWins || 0) + 1; msg('You win ' + g.bet * 2 + ' gold at Three Crowns!', 'loot'); TR.sfx && TR.sfx('coin'); } else if (g.wins === g.losses) p.gold += g.bet; }
  TR.save(); dirty();
}
function tryResolveNet() {
  var g = game; if (!g || g.mine === null || g.mine === undefined || !g.theirs) return;
  var c = g.hand[g.mine]; g.hand[g.mine] = null; var f = g.theirs; g.mine = null; g.theirs = null; g.round++; resolve(c, f);
}
L.cardChallenge = function (rid) {
  var r = TR.net.remotes[rid], p = G.p; if (!r || game) return;
  var bet = p.gold >= 50 ? 50 : p.gold >= 10 ? 10 : 0;
  game = { vs: 'net', with: rid, name: r.n, bet: bet, hand: deal(), wins: 0, losses: 0, log: [], mine: null, theirs: null, round: 0, asking: true, at: Date.now() };
  TR.net.sendMsg({ t: 'xk', to: rid, a: 'ask', bet: bet }); msg('You ask ' + r.n + ' to play Three Crowns for ' + bet + ' gold each.', 'info');
};
L.netMsg = function (d, from) {
  var r = TR.net.remotes[from], p = G.p; if (!r) return true;
  if (d.t === 'xk') {
    if (d.a === 'ask') {
      var bet = Math.max(0, Math.min(50, Math.floor(+d.bet || 0)));
      if (game || p.gold < bet) { TR.net.sendMsg({ t: 'xk', to: from, a: 'no' }); return true; }
      if (TR.soc && TR.soc.ask) TR.soc.ask(r.n + ' wants to play Three Crowns for ' + bet + ' gold each.', 'Play', function () {
        if (game || p.gold < bet) return; p.gold -= bet; game = { vs: 'net', with: from, name: r.n, bet: bet, hand: deal(), wins: 0, losses: 0, log: [], mine: null, theirs: null, round: 0 };
        TR.net.sendMsg({ t: 'xk', to: from, a: 'yes' }); TR.ui.open('cards'); dirty();
      }, function () { TR.net.sendMsg({ t: 'xk', to: from, a: 'no' }); });
      return true;
    }
    if (!game || game.vs !== 'net' || game.with !== from) return true;
    if (d.a === 'yes' && game.asking) { game.asking = false; p.gold -= game.bet; TR.ui.open('cards'); dirty(); }
    else if (d.a === 'no') { msg(r.n + ' doesn\'t want to play right now.', 'info'); if (!game.asking) p.gold += game.bet; game = null; dirty(); }
    else if (d.a === 'play' && +d.r === game.round && d.c && SUITS.some(function (s) { return s.k === d.c.s; })) { game.theirs = { s: d.c.s, v: Math.max(1, Math.min(9, d.c.v | 0)) }; tryResolveNet(); dirty(); }
    else if (d.a === 'quit') { if (!game.over) { game.over = true; game.wins = 3; p.gold += game.bet * 2; game.log.push(r.n + ' gave up.'); } dirty(); }
    return true;
  }
  if (d.t === 'xa') { if (iRun() && G.map.kind === 'world') startAltar(+d.i, true); return true; }
  return false;
};
setInterval(function () { if (game && game.vs === 'net' && (!TR.net.on || !TR.net.remotes[game.with])) { if (!game.over) { if (!game.asking) G.p.gold += game.bet; msg('The card game ended because your friend left.', 'info'); } game = null; dirty(); } else if (game && game.asking && Date.now() - game.at > 32000) { game = null; msg('Your friend didn\'t answer the card game.', 'info'); dirty(); } }, 1000);

/* ---------- hirelings ---------- */
mon('hire_sword', { hire: 1, name: 'Sellsword', hp: 220, dmg: [10, 18], arm: 14, sk: 70, spd: 3.6, atk: 1.6, ag: 0, shape: 'brigand', c1: '#3a6abf', c2: '#e8c34a', size: 0.9 });
mon('hire_heal', { hire: 1, name: 'Hedge Healer', hp: 160, dmg: [3, 6], arm: 6, sk: 50, spd: 3.6, atk: 2.0, ag: 0, shape: 'brigand', c1: '#e8e0f0', c2: '#5ac8a0', size: 0.85 });
var HIRES = { hire_sword: { name: 'Sellsword', cost: 150, d: 'Fights beside you for 30 minutes.' }, hire_heal: { name: 'Hedge Healer', cost: 200, d: 'Heals you and cures poison for 30 minutes.' } };
TR.npcTabs.hire = function (d) {
  var p = G.p, h = '<p class="small">Hirelings travel with you for 30 minutes of play, then head home. One at a time.</p>';
  if (p.hire && p.hire.left > 0) h += '<p><b>' + esc(p.hire.name) + '</b> is with you for ' + Math.ceil(p.hire.left / 60) + ' more minutes.</p>';
  return h + '<div class="list">' + Object.keys(HIRES).map(function (k) { var H = HIRES[k]; return '<div class="rec"><span class="ic">' + (k === 'hire_sword' ? '⚔️' : '💚') + '</span><div class="grow"><b>' + H.name + '</b><br><small class="mut">' + H.d + '</small></div><button class="sm" data-act="hire" data-v="' + k + '" data-fk="hr' + k + '"' + (p.gold < H.cost || (p.hire && p.hire.left > 0) ? ' disabled' : '') + '>Hire for ' + H.cost + 'g</button></div>'; }).join('') + '</div>';
};
var HNAMES = ['Bram', 'Tilda', 'Hale', 'Mae', 'Orrin', 'Juniper', 'Cass', 'Dell'];
function hire(k) {
  var p = G.p, H = HIRES[k]; if (!H || p.gold < H.cost || (p.hire && p.hire.left > 0)) return;
  p.gold -= H.cost; var nm = H.name + ' ' + HNAMES[Math.floor(Math.random() * HNAMES.length)];
  p.hire = { id: k, name: nm, left: 1800 };
  spawnHire(); msg(nm + ' joins you for 30 minutes.', 'quest'); TR.save();
}
function spawnHire() {
  var p = G.p; if (!p.hire || p.hire.left <= 0 || !G.map) return;
  if (G.map.mobs.some(function (e) { return e.hireling && e.hp > 0; })) return;
  var e = TR.spawnMob(G.map, p.hire.id, p.x + 0.8, p.y + 0.6); if (TR.solidAt(G.map, Math.floor(e.x), Math.floor(e.y))) { e.x = p.x; e.y = p.y; }
  e.pet = true; e.hireling = true; e.petName = p.hire.name; e.st = 'pet'; e.max = e.hp = e.M.hp; e.foe = null;
}
setInterval(function () {
  var p = G.p; if (!p || !G.map || p.dead) return;
  // keep hirelings out of the saved pet list
  if (p.pets) p.pets = p.pets.filter(function (q) { return !/^hire_/.test(q.id); });
  if (!p.hire || p.hire.left <= 0) { if (G.map.mobs.some(function (e) { return e.hireling; })) G.map.mobs = G.map.mobs.filter(function (e) { return !e.hireling; }); return; }
  p.hire.left -= 1;
  var e = G.map.mobs.filter(function (q) { return q.hireling && q.hp > 0; })[0];
  if (!e) spawnHire();
  else if (p.hire.id === 'hire_heal' && Math.random() < 0.25) { if (p.hp < TR.maxHp() * 0.85) { var hv = TR.rint(8, 15); p.hp = Math.min(TR.maxHp(), p.hp + hv); TR.floatText(p.x, p.y - 1.2, '+' + hv, '#7dff9a'); } if (p.poisonT > G.now) { p.poisonT = 0; msg(p.hire.name + ' cures your poison.', 'info'); } }
  if (p.hire.left <= 0) { G.map.mobs = G.map.mobs.filter(function (q) { return !q.hireling; }); msg(p.hire.name + '\'s time is up, and they head home. Thanks for the company!', 'info'); TR.save(); }
}, 1000);

/* ================= hidden ruins ================= */
var SYM = [['☀️', 'sun'], ['🌙', 'moon'], ['⭐', 'star'], ['🌊', 'wave'], ['🔥', 'flame']];
var RUNES = [['🌳', 'Oak'], ['🪨', 'Stone'], ['🌊', 'River'], ['🔥', 'Flame']];
function ruinPuzzle(i) {
  var h = function (n) { return Math.floor(TR.hash(i * 31 + n, 77, 4041) * 1000); };
  if (i % 2 === 0) { var pool = SYM.slice(), order = []; for (var k = 0; k < 3; k++) order.push(pool.splice(h(k) % pool.length, 1)[0]); var shown = order.slice().sort(function (a, b) { return h(a[1].length + 9) % 3 - h(b[1].length + 9) % 3 || a[1].localeCompare(b[1]); }); return { kind: 'lever', order: order, shown: shown, clue: 'First the ' + order[0][1] + ', then the ' + order[1][1] + ', and last the ' + order[2][1] + '.' }; }
  var want = []; for (var j = 0; j < 4; j++) want.push(h(j + 20) % 4); return { kind: 'rune', want: want, clue: 'Set the stones in this order: ' + want.map(function (w) { return RUNES[w][1]; }).join(', ') + '.' };
}
var ruinState = {}, curRuin = -1;
L.ruinHtml = function () {
  var w = TR.getMap('world'), r = (w.ruins || [])[curRuin]; if (!r) return '';
  var p = G.p, Z = ruinPuzzle(curRuin), st = ruinState[curRuin] = ruinState[curRuin] || { seq: [], dials: [0, 0, 0, 0] }, last = (p.ruins || {})[curRuin] || 0, wait = last + 3 * 86400000 - Date.now();
  var h = '<p>An old stone tablet reads: <i>“' + esc(Z.clue) + '”</i></p>';
  if (wait > 0) return h + '<p>The vault stands open and empty. Its magic needs about ' + Math.ceil(wait / 3600000) + ' hours to fill it again.</p>';
  if (Z.kind === 'lever') h += '<p class="small">Pull the levers in the right order. A wrong pull resets them.</p><div class="row">' + Z.shown.map(function (s, k) { var on = st.seq.indexOf(s[1]) >= 0; return '<button class="' + (on ? '' : 'g') + '" style="font-size:22px" data-act="lever" data-v="' + s[1] + '" data-fk="lv' + k + '" aria-label="Lever with the ' + s[1] + ' sign' + (on ? ', pulled' : '') + '">' + s[0] + (on ? ' ⬇' : ' ⬆') + '</button>'; }).join('') + '</div>';
  else h += '<p class="small">Turn each stone, then press Open.</p><div class="row">' + st.dials.map(function (dv, k) { return '<button class="g" style="font-size:22px" data-act="dial" data-v="' + k + '" data-fk="dl' + k + '" aria-label="Stone ' + (k + 1) + ': ' + RUNES[dv][1] + '">' + RUNES[dv][0] + '</button>'; }).join('') + '</div><button data-act="ruinopen" data-fk="ro">Open the vault</button>';
  return h;
};
function ruinWin(i) {
  var p = G.p; p.ruins = p.ruins || {}; p.ruins[i] = Date.now(); p.ruinWins = (p.ruinWins || 0) + 1; ruinState[i] = null;
  var gold = TR.rint(200, 400), got = [TR.randomGear(5, 2)];
  if (Math.random() < 0.6 && TR.decor) got.push({ id: TR.decor.randomFound(), n: 1 });
  if (Math.random() < 0.5) got.push({ id: ['gem_ruby', 'gem_sapphire', 'gem_amethyst'][TR.rint(0, 2)], n: TR.rint(1, 3) });
  p.gold += gold; got.forEach(function (g) { TR.addItem(p.pack, g); });
  msg('The vault grinds open! Inside: ' + gold + ' gold, ' + got.map(function (g) { return TR.itemName(g); }).join(', ') + '.', 'loot'); TR.ui && TR.ui.toast('Vault opened!'); TR.sfx && TR.sfx('coin'); TR.save();
}
function ruinAct(a, v) {
  var Z = ruinPuzzle(curRuin), st = ruinState[curRuin]; if (!st) return;
  if (a === 'lever' && Z.kind === 'lever') {
    if (st.seq.indexOf(v) >= 0) return;
    st.seq.push(v);
    if (Z.order[st.seq.length - 1][1] !== v) { st.seq = []; var p = G.p; p.hp = Math.max(1, p.hp - 5); TR.floatText(p.x, p.y - 1, '-5', '#ff6b6b'); msg('Clunk! The levers snap back up, and a spark stings you.', 'warn'); return; }
    if (st.seq.length === 3) ruinWin(curRuin); else msg('Click. Something moves inside the stone.', 'info');
  }
  if (a === 'dial' && Z.kind === 'rune') st.dials[+v] = (st.dials[+v] + 1) % 4;
  if (a === 'ruinopen' && Z.kind === 'rune') { if (st.dials.every(function (dv, k) { return dv === Z.want[k]; })) ruinWin(curRuin); else msg('The stones rumble but stay shut. Check the tablet again.', 'warn'); }
}

/* ================= champion altars ================= */
var altar = null; // { i, wave, until }
mon('champ_moor', { boss: 1, unique: 'u_colossus', name: 'Grimtusk the Champion', hp: 1600, dmg: [18, 30], arm: 22, sk: 86, spd: 2.4, atk: 2.2, ag: 10, slam: 1, loot: [['gem_ruby', 1, 1, 2]], gold: [250, 450], shape: 'boar', c1: '#3a2a2a', c2: '#ff4a4a', size: 2.0 });
mon('champ_ash', { boss: 1, unique: 'u_heart', name: 'Ashmaw the Champion', hp: 1700, dmg: [19, 31], arm: 22, sk: 88, spd: 2.3, atk: 2.2, ag: 10, rng: 6, bolt: '#ff6a2a', loot: [['ember_shard', 1, 2, 4]], gold: [260, 460], shape: 'wolf', c1: '#5a1a0a', c2: '#ffb030', size: 1.9 });
var ALTAR_WAVES = { 0: { mobs: ['greywolf', 'harpy', 'boglurker', 'cairn'], champ: 'champ_moor' }, 1: { mobs: ['imp', 'hound', 'cinder'], champ: 'champ_ash' } };
function startAltar(i, fromNet) {
  var w = TR.getMap('world'), A = (w.altars || [])[i], p = G.p; if (!A || altar) return;
  if (!fromNet) {
    if (Date.now() - ((p.champAt || {})[i] || 0) < 20 * 60000) { msg('The altar is quiet. It will wake again in a while.', 'info'); return; }
    if (!iRun()) { TR.net.sendMsg({ t: 'xa', i: i }); msg('You touch the altar. The ground shakes...', 'warn'); p.champAt = p.champAt || {}; p.champAt[i] = Date.now(); return; }
    p.champAt = p.champAt || {}; p.champAt[i] = Date.now();
  }
  altar = { i: i, wave: 0, next: 0 }; msg('The cursed altar awakens! Monsters pour in. Survive the waves to face the champion.', 'warn'); TR.sfx && TR.sfx('boss');
}
setInterval(function () {
  if (!altar || !G.map || G.map.kind !== 'world' || !iRun()) return;
  var w = G.map, A = w.altars[altar.i], W = ALTAR_WAVES[altar.i % 2], alive = w.mobs.filter(function (e) { return e.altar && e.hp > 0; });
  if (!near(A.x, A.y, 30)) { msg('You left the altar, and its monsters scatter.', 'info'); w.mobs.forEach(function (e) { if (e.altar) e.hp = 0; }); altar = null; return; }
  if (alive.length > 1) return;
  if (altar.wave >= 4) { if (!alive.length) { altar = null; } return; }
  altar.wave++;
  if (altar.wave === 4) { var c = TR.spawnMob(w, W.champ, A.x + 0.5, A.y + 3); c.altar = 1; c.angry = true; c.st = 'chase'; msg('The champion ' + M[W.champ].name + ' rises from the altar!', 'warn'); TR.sfx && TR.sfx('boss'); return; }
  var n = 3 + altar.wave * 2;
  for (var k = 0; k < n; k++) { var a = Math.random() * 7, d = 4 + Math.random() * 3, e = TR.spawnMob(w, W.mobs[k % W.mobs.length], A.x + 0.5 + Math.cos(a) * d, A.y + 0.5 + Math.sin(a) * d); if (TR.solidAt(w, Math.floor(e.x), Math.floor(e.y))) { e.x = A.x + 0.5; e.y = A.y + 2.5; } e.altar = 1; e.angry = true; e.st = 'chase'; }
  msg('Wave ' + altar.wave + ' of 3!', 'warn');
}, 1500);

/* ================= town invasions ================= */
mon('inv_raider', { inv: 1, name: 'Gloomband Raider', hp: 70, dmg: [7, 12], arm: 6, sk: 55, spd: 3.0, atk: 1.7, ag: 12, loot: [['bandage', 0.4, 1, 3]], gold: [10, 25], shape: 'brigand', c1: '#4a2a4a', c2: '#ff5a8a', size: 0.85 });
mon('inv_brute', { inv: 1, name: 'Gloomband Brute', hp: 160, dmg: [12, 20], arm: 12, sk: 65, spd: 2.4, atk: 2.2, ag: 12, gold: [20, 40], shape: 'troll', c1: '#3a2a3a', c2: '#ff5a8a', size: 1.2 });
mon('inv_shaman', { inv: 1, name: 'Gloomband Hexer', hp: 90, dmg: [8, 14], arm: 4, sk: 62, spd: 2.6, atk: 2.4, ag: 12, rng: 6, bolt: '#ff5a8a', gold: [15, 35], shape: 'brigand', c1: '#2a1a3a', c2: '#c9b8ff', size: 0.85 });
mon('inv_warlord', { inv: 1, name: 'Warlord Vexa', hp: 1100, dmg: [16, 26], arm: 18, sk: 80, spd: 2.6, atk: 2.0, ag: 14, loot: [['gem_ruby', 0.6, 1, 2], ['gem_sapphire', 0.6, 1, 2]], gold: [150, 260], shape: 'brigand', c1: '#1a0a1a', c2: '#ffd34d', size: 1.4, chest: 1 });
var INV_SLOT = 60 * 60000, INV_START = 15 * 60000, INV_LEN = 12 * 60000;
L.invNow = function () { var t = Date.now() + (L.invShift || 0), s = Math.floor(t / INV_SLOT), off = t - s * INV_SLOT; return { slot: s, town: TOWNS[((s % 4) + 4) % 4], live: off >= INV_START && off < INV_START + INV_LEN, soon: off >= INV_START - 2 * 60000 && off < INV_START, left: INV_START + INV_LEN - off }; };
var invAnn = {}, inv = { slot: -1, wave: 0, done: false };
function gatePoints(m, t) {
  var T = townOf(m, t); if (!T) return []; var out = [], cx = T.x + T.w / 2, cy = T.y + T.h / 2;
  [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (d) { for (var k = Math.max(T.w, T.h) / 2 + 3; k < Math.max(T.w, T.h) / 2 + 14; k++) { var x = Math.floor(cx + d[0] * k), y = Math.floor(cy + d[1] * k); if (land(m, x, y) && land(m, x + 1, y)) { out.push({ x: x + 0.5, y: y + 0.5 }); break; } } });
  return out;
}
setInterval(function () {
  if (!G.p || !G.map) return; var v = L.invNow();
  if (v.soon && !invAnn['s' + v.slot]) { invAnn['s' + v.slot] = 1; msg('Scouts report the Gloomband marching on ' + townName(v.town) + '! They arrive in about 2 minutes.', 'warn'); }
  if (v.live && !invAnn['l' + v.slot]) { invAnn['l' + v.slot] = 1; msg('Invasion! The Gloomband is attacking ' + townName(v.town) + '. Rally at the town gates to drive them off!', 'quest'); TR.ui && TR.ui.toast(townName(v.town) + ' is under attack!'); }
  if (inv.slot !== v.slot) inv = { slot: v.slot, wave: 0, done: false };
  if (G.map.kind !== 'world' || !iRun()) return;
  var m = G.map, alive = m.mobs.filter(function (e) { return e.M && e.M.inv && e.hp > 0 && !e.net; });
  if (!v.live) { if (alive.length) { m.mobs.forEach(function (e) { if (e.M && e.M.inv && !e.net) e.hp = 0; }); } return; }
  if (inv.done || alive.length > 2) return;
  var T = townOf(m, v.town); if (!T || !near(T.x + T.w / 2, T.y + T.h / 2, Math.max(T.w, T.h) / 2 + 30)) return;
  if (inv.wave >= 3) return;
  inv.wave++; var gp = gatePoints(m, v.town); if (!gp.length) return;
  var list = inv.wave === 1 ? ['inv_raider', 'inv_raider', 'inv_raider', 'inv_shaman', 'inv_raider'] : inv.wave === 2 ? ['inv_raider', 'inv_brute', 'inv_shaman', 'inv_raider', 'inv_brute', 'inv_shaman'] : ['inv_warlord', 'inv_brute', 'inv_brute', 'inv_shaman', 'inv_raider'];
  var mult = 1 + 0.4 * (Math.max(1, near(T.x + T.w / 2, T.y + T.h / 2, 40)) - 1);
  list.forEach(function (id, k) { var g = gp[k % gp.length], e = TR.spawnMob(m, id, g.x + (Math.random() - 0.5) * 2, g.y + (Math.random() - 0.5) * 2); if (TR.solidAt(m, Math.floor(e.x), Math.floor(e.y))) { e.x = g.x; e.y = g.y; } e.max = e.hp = Math.round(e.M.hp * mult); });
  if (inv.wave > 1) msg(inv.wave === 3 ? 'Warlord Vexa leads the last wave!' : 'More of the Gloomband arrive!', 'warn');
}, 1500);

/* ================= the sea: monsters, cannons, sunken treasure ================= */
TR.UNIQUES.u_kraken = { base: 'ring', mat: null, name: 'Ring of the Deep', mods: { int: 10, dex: 10, hp: 25, spell: 15 }, d: 'Cold as the bottom of the sea.' };
mon('seaserpent', { sea: 1, name: 'Sea Serpent', hp: 160, dmg: [10, 16], arm: 8, sk: 66, spd: 0, atk: 1.8, ag: 9, spit: '#5ac8ff', loot: [['gem_sapphire', 0.15, 1, 1]], gold: [20, 45], shape: 'serpent', c1: '#2a7a8a', c2: '#bff3ff', size: 1.3 });
mon('brinejaw', { sea: 1, name: 'Brinejaw Eel', hp: 110, dmg: [9, 14], arm: 6, sk: 60, spd: 0, atk: 1.5, ag: 7, spit: '#9bffc8', gold: [12, 30], shape: 'serpent', c1: '#3a5a3a', c2: '#e8ff9a', size: 1.0 });
mon('kraken', { sea: 1, boss: 1, unique: 'u_kraken', tier: 5, name: 'The Kraken', hp: 1800, dmg: [18, 30], arm: 20, sk: 88, spd: 0, atk: 2.4, ag: 11, spit: '#c9b8ff', loot: [['gem_amethyst', 1, 2, 4], ['gem_sapphire', 0.7, 1, 3]], gold: [300, 600], shape: 'spider', c1: '#5a2a6a', c2: '#ff8af0', size: 2.6 });
item('ship_cannon', { name: 'Ship\'s Cannon', t: 'misc', icon: '💣', w: 6, v: 600, d: 'Mounts on any boat. While sailing, press F (or the 💣 hotbar button) to fire at your target. Needs cannonballs.' });
item('cannonball', { name: 'Cannonball', t: 'misc', icon: '⚫', w: 0.5, v: 4, stack: 1, d: 'Ammunition for a Ship\'s Cannon.' });
TR.SHOP.dock.push('ship_cannon', 'cannonball');
// sea monsters can't swim after you, so they spit at boats from the water
setInterval(function () {
  var p = G.p, m = G.map; if (!p || !m || m.kind !== 'world' || p.dead) return;
  m.mobs.forEach(function (e) {
    if (!e.M || !e.M.sea || e.hp <= 0) return;
    var d = Math.hypot(e.x - p.x, e.y - p.y); e.spitT = (e.spitT || 0) - 0.25;
    if (d < 8 && e.spitT <= 0) { e.spitT = e.M.atk + 0.4; e.angry = true; e.st = 'chase'; e.dir = p.x > e.x ? 1 : -1; G.fx.push({ k: 'puff', x: p.x, y: p.y - 0.3, c: e.M.spit, life: 0.45, max: 0.45, r0: 2 }); TR.netHurt(e.M, TR.rint(e.M.dmg[0], e.M.dmg[1]), false, true); }
  });
}, 250);
var seaT = 0;
setInterval(function () {
  var p = G.p, m = G.map; if (!p || !m || m.kind !== 'world' || !p.sailing || p.dead || !iRun()) return;
  if (biomeAt(m, p.x, p.y) !== B.SEA) return;
  var close = m.mobs.filter(function (e) { return e.M && e.M.sea && e.hp > 0 && Math.hypot(e.x - p.x, e.y - p.y) < 16; }).length;
  if (close >= 2 || Math.random() > 0.35) return;
  for (var tries = 0; tries < 12; tries++) {
    var a = Math.random() * 7, d = 6 + Math.random() * 3, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d, i = Math.floor(y) * m.w + Math.floor(x);
    if (!TR.TILE[m.t[i]] || !TR.TILE[m.t[i]].water || m.b[i] !== B.SEA) continue;
    var id = Math.random() < 0.04 ? 'kraken' : Math.random() < 0.55 ? 'seaserpent' : 'brinejaw', e = TR.spawnMob(m, id, Math.floor(x) + 0.5, Math.floor(y) + 0.5);
    e.angry = true; msg(id === 'kraken' ? 'The sea churns... THE KRAKEN rises from the deep!' : 'Something rises out of the water!', id === 'kraken' ? 'warn' : 'info'); if (id === 'kraken') TR.sfx && TR.sfx('boss');
    break;
  }
}, 6000);
// sea monsters sink when you leave them behind
setInterval(function () { var p = G.p, m = G.map; if (!p || !m || m.kind !== 'world') return; for (var i = m.mobs.length - 1; i >= 0; i--) { var e = m.mobs[i]; if (e.M && e.M.sea && !e.net && Math.hypot(e.x - p.x, e.y - p.y) > 28) { m.mobs.splice(i, 1); if (G.target === e) G.target = null; } } }, 3000);
var cannonCd = 0;
L.fireCannon = function () {
  var p = G.p; if (!p.sailing) { msg('Cannons only work from a boat.', 'info'); return; }
  if (TR.count('ship_cannon') < 1) { msg('You need a Ship\'s Cannon. Nell the Shipwright sells them.', 'info'); return; }
  if (Date.now() < cannonCd) return;
  if (TR.count('cannonball') < 1) { msg('You are out of cannonballs. Nell sells them.', 'warn'); return; }
  var tg = G.target && G.target.hp > 0 && !G.target.pet ? G.target : null;
  if (!tg) { var bd = 10; G.map.mobs.forEach(function (e) { if (e.hp > 0 && !e.pet && TR.hostile(e)) { var d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; tg = e; } } }); }
  if (!tg || Math.hypot(tg.x - p.x, tg.y - p.y) > 10) { msg('Nothing in cannon range.', 'info'); return; }
  TR.take('cannonball', 1); cannonCd = Date.now() + 2500;
  G.fx.push({ k: 'puff', x: p.x, y: p.y - 0.3, c: '#cccccc', life: 0.5, max: 0.5, r0: 3 }); G.fx.push({ k: 'puff', x: tg.x, y: tg.y - 0.3, c: '#ff8a1a', life: 0.7, max: 0.7, r0: 6 });
  TR.sfx && TR.sfx('boss'); TR.dmgMob(tg, TR.rint(40, 70), p, '#ffb030');
};
if (TR.adv) {
  TR.adv.ICONS.cannon = '💣'; TR.adv.KEYS.cannon = 'F'; TR.adv.NAMES.cannon = 'Fire your ship\'s cannon';
  var baseUseHot = TR.adv.useHot; TR.adv.useHot = function (a) { if (a === 'cannon') { L.fireCannon(); return true; } return baseUseHot.apply(this, arguments); };
}
addEventListener('keydown', function (e) { var t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return; if ((e.key === 'f' || e.key === 'F') && G.p && !document.body.classList.contains('title') && !(TR.ui && TR.ui.isOpen && TR.ui.isOpen())) { if (G.p.sailing) { L.fireCannon(); e.preventDefault(); } } });
function diveWreck(i) {
  var p = G.p; p.wrecks = p.wrecks || {}; if (!p.sailing) { msg('You need a boat to dive here.', 'info'); return; }
  if (Date.now() - (p.wrecks[i] || 0) < 30 * 60000) { msg('You\'ve already picked this wreck clean. Come back later.', 'info'); return; }
  p.wrecks[i] = Date.now(); p.dives = (p.dives || 0) + 1;
  var gold = TR.rint(80, 220), got = [];
  if (Math.random() < 0.6) got.push({ id: ['gem_ruby', 'gem_sapphire', 'gem_amethyst'][TR.rint(0, 2)], n: TR.rint(1, 2) });
  if (Math.random() < 0.4) got.push(TR.randomGear(4, 1));
  if (Math.random() < 0.3 && TR.decor) got.push({ id: TR.decor.randomFound(), n: 1 });
  p.gold += gold; got.forEach(function (g) { TR.addItem(p.pack, g); });
  msg('You dive down to the wreck and come up with ' + gold + ' gold' + (got.length ? ', ' + got.map(function (g) { return TR.itemName(g); }).join(', ') : '') + '.', 'loot'); TR.sfx && TR.sfx('splash');
  if (Math.random() < 0.15 && iRun()) { var w = TR.getMap('world').wrecks[i], e = TR.spawnMob(G.map, 'kraken', w.x + 3.5, w.y + 0.5); e.angry = true; msg('Your dive woke something huge... THE KRAKEN rises!', 'warn'); TR.sfx && TR.sfx('boss'); }
  TR.save();
}

/* ================= building it into the world ================= */
function decorate(m) {
  if (m.landsDone) return; m.landsDone = true;
  // innkeepers and story people in the four towns
  (m.towns || []).forEach(function (t) {
    var cx = Math.floor(t.x + t.w / 2), cy = Math.floor(t.y + t.h / 2);
    if (INNS[t.id]) m.npcSpots[INNS[t.id][0]] = freeCobble(m, cx - 4, cy + 3, 7);
    var st = STORY.filter(function (s) { return s.town === t.id; })[0]; if (st) m.npcSpots[st.id] = freeCobble(m, cx + 4, cy - 3, 7);
  });
  // far-off vendors
  m.farVendors = [];
  VENDORS.forEach(function (v, i) { var s = biomeSpots(m, v.biome, 900 + i, 1, 30)[0] || { x: TR.TOWN.x + 2, y: TR.TOWN.y + TR.TOWN.h + 4 }; m.npcSpots[v.id] = { x: s.x + 0.5, y: s.y + 0.5 }; m.farVendors.push({ id: v.id, name: v.name, b: v.biome, x: s.x, y: s.y }); m.objs[(s.y + 1) * m.w + s.x + 1] = { k: 'camp_tent', solid: 1, name: v.name + '\'s camp' }; });
  // hidden ruins
  m.ruins = [];
  [B.FOREST, B.SWAMP, B.HILLS, B.SNOW, B.AUTUMN, B.DESERT].forEach(function (b, i) {
    var s = biomeSpots(m, b, 1300 + i, 1, 26)[0]; if (!s) return;
    var idx = m.ruins.length; m.ruins.push({ x: s.x, y: s.y, b: b });
    m.objs[s.y * m.w + s.x] = { k: 'ruin', solid: 1, idx: idx, name: 'Ancient ruin' };
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (d) { var j = (s.y + d[1]) * m.w + s.x + d[0]; if (!m.objs[j]) m.objs[j] = { k: 'pillar', solid: 1, theme: 'barrow', name: 'Old stone' }; });
  });
  // cursed altars
  m.altars = [];
  [B.MOOR, B.ASH].forEach(function (b, i) { var s = biomeSpots(m, b, 1700 + i, 1, 26)[0]; if (!s) return; var idx = m.altars.length; m.altars.push({ x: s.x, y: s.y, b: b }); m.objs[s.y * m.w + s.x] = { k: 'altar', solid: 1, idx: idx, name: 'Cursed altar' }; });
  // the Endless Delve near Thistlereach and the Starfall Rift in the crater
  var T = TR.TOWN, dv = null;
  for (var k = 0; k < 40 && !dv; k++) { var a = k * 0.7, rr = 22 + (k % 5) * 2, x = Math.floor(T.x + T.w / 2 + Math.cos(a) * rr), y = Math.floor(T.y + T.h / 2 + Math.sin(a) * rr); if (open3(m, x, y) && open3(m, x, y + 1)) dv = { x: x, y: y }; }
  if (dv) placeEntrance(m, 'delve', dv.x, dv.y);
  var rs = biomeSpots(m, B.CRATER, 2100, 1, 20)[0]; if (rs) placeEntrance(m, 'rift', rs.x, rs.y);
  // sunken wrecks
  m.wrecks = waterSpots(m, 2500, 10).map(function (s, i) { m.objs[s.y * m.w + s.x] = { k: 'wreck', idx: i, name: 'Sunken wreck' }; return { x: s.x, y: s.y }; });
}
function placeEntrance(m, id, x, y) {
  var T = TR.T, D = TR.DUNGEONS.filter(function (d) { return d.id === id; })[0];
  m.t[y * m.w + x] = T.DOWN; m.objs[y * m.w + x] = { k: 'entrance', dun: id, name: D.name };
  m.objs[(y - 1) * m.w + x - 1] = { k: 'pillar', solid: 1, theme: id === 'rift' ? 'spire' : 'crypt', name: 'Old stone' }; m.objs[(y - 1) * m.w + x + 1] = { k: 'pillar', solid: 1, theme: id === 'rift' ? 'spire' : 'crypt', name: 'Old stone' };
  m.entrances[id] = { x: x, y: y };
}
var baseMake = TR.makeWorld;
TR.makeWorld = function () { var m = baseMake(); decorate(m); return m; };
var baseDraw = TR.drawObj;
TR.drawObj = function (g, o, x, y, time) {
  var cx = x + 16;
  if (o.k === 'ruin') { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, y + 29, 14, 4, 0, 0, 7); g.fill(); g.fillStyle = '#7a7a70'; g.fillRect(x + 4, y + 10, 24, 19); g.fillStyle = '#5a5a52'; g.fillRect(x + 4, y + 10, 24, 3); g.fillStyle = '#9bffc8'; g.globalAlpha = 0.5 + 0.4 * Math.sin(time * 2); g.font = '12px sans-serif'; g.textAlign = 'center'; g.fillText('✦', cx, y + 24); g.globalAlpha = 1; return; }
  if (o.k === 'altar') { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(cx, y + 29, 14, 4, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a1a'; g.fillRect(x + 5, y + 14, 22, 15); g.fillStyle = '#4a2a2a'; g.fillRect(x + 3, y + 12, 26, 4); g.fillStyle = 'rgba(255,60,60,' + (0.4 + 0.3 * Math.sin(time * 3)) + ')'; g.beginPath(); g.arc(cx, y + 8, 5, 0, 7); g.fill(); return; }
  if (o.k === 'camp_tent') { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, y + 29, 14, 4, 0, 0, 7); g.fill(); g.fillStyle = '#a0703f'; g.beginPath(); g.moveTo(cx, y + 2); g.lineTo(x + 30, y + 28); g.lineTo(x + 2, y + 28); g.fill(); g.fillStyle = '#5a3a20'; g.beginPath(); g.moveTo(cx, y + 12); g.lineTo(cx + 5, y + 28); g.lineTo(cx - 5, y + 28); g.fill(); return; }
  if (o.k === 'wreck') { var b = (time * 2 + (o.idx || 0)) % 2; g.strokeStyle = 'rgba(230,250,255,.8)'; g.lineWidth = 1.5; for (var i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 8 + i * 8, y + 22 - ((b + i * 0.6) % 2) * 9, 2 + i * 0.5, 0, 7); g.stroke(); } g.fillStyle = 'rgba(255,215,80,.5)'; g.fillRect(x + 12, y + 26, 8, 2); return; }
  return baseDraw.apply(this, arguments);
};
var baseInteract = TR.interactObj;
TR.interactObj = function (o, k) {
  if (o.k === 'ruin') { curRuin = o.idx; known().ruin[o.idx] = 1; TR.ui.open('ruin'); return; }
  if (o.k === 'altar') { known().champ[o.idx] = 1; startAltar(o.idx); return; }
  if (o.k === 'wreck') { known().wreck[o.idx] = 1; diveWreck(o.idx); return; }
  if (o.k === 'camp_tent') { msg('A traveler\'s camp. Its owner is close by.', 'info'); return; }
  return baseInteract.apply(this, arguments);
};
var baseOpenNpc = TR.ui.openNpc;
TR.ui.openNpc = function (def, tab) {
  if (def && def.far) { var p = G.p; p.metVendors = p.metVendors || {}; if (!p.metVendors[def.id]) { p.metVendors[def.id] = 1; var w = TR.getMap('world'); (w.farVendors || []).forEach(function (v, i) { if (v.id === def.id) known().vendor[i] = 1; }); } }
  return baseOpenNpc.apply(this, arguments);
};

/* ================= kills: story, favors, invasions, altars, delve ================= */
var baseKill = X.onKill;
X.onKill = function (id, mine) {
  baseKill(id, mine); var p = G.p, Mo = M[id]; if (!p || !Mo) return;
  var s = story(), c = CH[s.step], b = G.map && G.map.kind === 'world' ? biomeAt(G.map, p.x, p.y) : -1;
  if (c && c.biome !== undefined && b === c.biome && Mo.ag !== 0) {
    if (c.kills && s.have < c.kills) { s.have++; if (s.have === c.kills) msg('Story: that\'s enough. Go back to ' + STORY.filter(function (q) { return q.id === c.who; })[0].name + '.', 'quest'); }
    if (c.items && Math.random() < 0.35 && TR.count(c.items[0]) < c.items[1]) { TR.addItem(p.pack, { id: c.items[0], n: 1 }); msg('You find a ' + I[c.items[0]].name + '! (' + TR.count(c.items[0]) + ' / ' + c.items[1] + ')', 'quest'); }
  }
  if (c && c.boss === id) { s.boss = 1; msg('The Star Eater falls! Go tell Archivist Mirelle.', 'quest'); }
  var day = Math.floor(Date.now() / 86400000);
  Object.keys(p.favor || {}).forEach(function (t) { var f = p.favor[t]; if (f.day === day && !f.done && favorFor(t, day).mob === id) f.have++; });
  if (id === 'inv_warlord') { var v = L.invNow(); inv.done = true; p.invWins = (p.invWins || 0) + 1; repAdd(v.town, 50); p.gold += 150; msg('The Gloomband retreats from ' + townName(v.town) + '! The town thanks you with 150 gold and +50 standing.', 'quest'); TR.ui && TR.ui.toast(townName(v.town) + ' is safe!'); }
  if (Mo.inv && id !== 'inv_warlord') repAdd(L.invNow().town, 1);
  if (id === 'champ_moor' || id === 'champ_ash') { p.champWins = (p.champWins || 0) + 1; msg('The champion is defeated! The altar goes dark.', 'quest'); }
  if (G.map && G.map.delve && Mo.boss) openDelveStairs(G.map);
  TR.save && TR.save();
};

/* ================= panels and buttons ================= */
L.panel = function (cur) {
  if (cur === 'ruin') return ['🏛️ Ancient ruin', L.ruinHtml()];
  if (cur === 'cards') return ['🃏 Three Crowns', game ? '<p class="small">Sword ⚔️ beats Spell ✨, Spell beats Shield 🛡️, Shield beats Sword. Same kind: higher number wins.</p>' + (game.asking ? '<p class="mut">Waiting for ' + esc(game.name) + ' to answer...</p>' : cardBoard()) : '<p>No card game right now.</p>'];
  return null;
};
L.act = function (a, v) {
  if (a === 'storygo') { var d = TR.ui.npcDef && TR.ui.npcDef(); if (d) { var s = story(), c = CH[s.step]; if (s.step === 0 && d.id === 'mirelle') { s.step = 1; msg('Story: travel to Ambergate and talk to Ranger Oaklen.', 'quest'); TR.save(); } else storyAdvance(d.id); } return 'r'; }
  if (a === 'rumor') { tellRumor(); return 'r'; }
  if (a === 'favorgo' || a === 'favordone') { favorAct(a, v); return 'r'; }
  if (a === 'cardnpc') { var d2 = TR.ui.npcDef && TR.ui.npcDef(); startNpcGame(+v, d2 ? d2.name.split(' ').pop() : 'the innkeeper'); return 'r'; }
  if (a === 'cardplay') { playCard(+v); return 'r'; }
  if (a === 'cardquit') { if (game && !game.over) { if (game.vs === 'net') TR.net.sendMsg({ t: 'xk', to: game.with, a: 'quit' }); game.over = true; game.losses = 3; game.log.push('You gave up.'); } return 'r'; }
  if (a === 'cardend') { game = null; return 'r'; }
  if (a === 'cards') { L.cardChallenge(v); return 'stop'; }
  if (a === 'hire') { hire(v); return 'r'; }
  if (/^(lever|dial|ruinopen)$/.test(a)) { ruinAct(a, v); return 'r'; }
  return null;
};
L.mapMarks = function (m, label, leg) {
  if (m.kind !== 'world') return; var k = known(), s = story(), c = CH[s.step];
  (m.ruins || []).forEach(function (r, i) { if (k.ruin[i]) label(r.x, r.y, '🏛️', '#cfe8d8'); });
  (m.farVendors || []).forEach(function (v, i) { if (k.vendor[i]) label(v.x, v.y, '🏕️ ' + v.name.split(' ')[0], '#ffe9a8'); });
  (m.wrecks || []).forEach(function (v, i) { if (k.wreck[i]) label(v.x, v.y, '⚓', '#bfe8ff'); });
  (m.altars || []).forEach(function (v, i) { if (k.champ[i]) label(v.x, v.y, '☠️', '#ffb3a8'); });
  if (m.entrances.delve) label(m.entrances.delve.x, m.entrances.delve.y - 1, '🕳️ Endless Delve', '#ffd34d');
  if (c && c.boss && m.entrances.rift) label(m.entrances.rift.x, m.entrances.rift.y - 1, '🌠 Starfall Rift', '#c9b8ff');
  if (c && s.step > 0) { var who = c.who, sp = m.npcSpots[who]; if (sp && !c.boss) label(sp.x, sp.y - 1.2, '❕', '#ffe680'); leg.push('❕ Story: ' + c.task); }
  var v = L.invNow(); if (v.live && !inv.done) { var T = townOf(m, v.town); if (T) { label(T.x + T.w / 2, T.y + T.h + 1.5, '⚔️ Invasion!', '#ff8a8a'); leg.push('⚔️ ' + townName(v.town) + ' is under attack.'); } }
  leg.push(L.season().icon + ' ' + L.season().name + '.');
};
L.status = function () { return L.season().icon + ' ' + L.season().name; };
// hirelings never come back as pets after a map change
var baseBring = TR.bringPets;
TR.bringPets = function (list) { var l = (list || G.p.pets || []).filter(function (q) { return !/^hire_/.test(q.id); }); return baseBring.call(this, l); };
// join the shared panel, button and message hooks
(function () {
  var S = TR.soc; if (!S) return;
  var bp = S.panel; S.panel = function (c) { return L.panel(c) || bp(c); };
  var ba = S.act; S.act = function (a, v, b) { var r = L.act(a, v, b); return r !== null && r !== undefined ? r : ba(a, v, b); };
  var bm = S.mapMarks; S.mapMarks = function (m, label, leg) { bm(m, label, leg); L.mapMarks(m, label, leg); };
  var bn = S.netMsg; S.netMsg = function (d, f) { if (d.t === 'xk' || d.t === 'xa') return L.netMsg(d, f); return bn(d, f); };
  var bb = S.mpButtons; S.mpButtons = function (id, r, i) { return bb(id, r, i) + '<button class="sm g" data-act="cards" data-v="' + esc(id) + '" data-fk="cd' + i + '"' + (game ? ' disabled' : '') + '>🃏 Cards</button>'; };
})();
})();

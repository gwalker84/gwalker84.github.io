/* Thistlereach: night creatures and Nightbloom, scroll spells for the spellbook, the bestiary and titles,
   gold sharing for parties and a trade window. All names and creatures are made up for this game. */
(function () {
'use strict';
var TR = window.TR, G = TR.G;
function msg(t, k) { TR.msg(t, k); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
var X = TR.ex = {};

/* ================= day and night ================= */
// the same clock as the sky, but it counts even when the night picture is turned off in settings
X.nightLevel = function () { var t = ((G.time + 320) / 960) % 1, c = Math.cos(t * Math.PI * 2); return TR.clamp((c - 0.25) / 0.75, 0, 1); };
X.isNight = function () { return X.nightLevel() > 0.45; };
var I = TR.ITEMS, M = TR.MONSTERS;
function item(id, o) { o.id = id; I[id] = o; }
function mon(id, o) { o.id = id; M[id] = o; }
item('herb_nightbloom', { name: 'Nightbloom', t: 'res', icon: '🌸', w: 0.1, v: 30, stack: 1, d: 'A violet flower that only opens at night. Real evening primrose flowers open at dusk too, so moths can visit them.' });
TR.PLANTS.nightbloom = { name: 'Nightbloom', item: 'herb_nightbloom', req: 35, n: [1, 2], col: '#9a7aff', night: 1 };
mon('moth', { tame: 25, night: 1, name: 'Moonmoth', hp: 22, dmg: [2, 5], arm: 1, sk: 28, spd: 3.4, atk: 1.6, ag: 5, loot: [['glowdust', 0.5, 1, 1]], gold: [2, 8], shape: 'bat', c1: '#c9d8ff', size: 0.6 });
mon('gravewalker', { night: 1, name: 'Restless Bones', hp: 58, dmg: [5, 10], arm: 6, sk: 48, spd: 2.1, atk: 1.9, ag: 6, loot: [['bone', 0.9, 1, 3]], gold: [8, 24], shape: 'skeleton', c1: '#b8c8a8', size: 0.85, chest: 0.05 });
mon('nightstalker', { night: 1, tame: 55, name: 'Dusk Stalker', hp: 72, dmg: [7, 12], arm: 4, sk: 58, spd: 3.4, atk: 1.6, ag: 8, loot: [['hide', 1, 1, 2]], gold: [10, 26], shape: 'wolf', c1: '#2a2630', c2: '#ff4a6a', size: 0.85 });
mon('shade', { night: 1, name: 'Gloam Shade', hp: 64, dmg: [7, 12], arm: 4, sk: 60, spd: 2.5, atk: 2.3, ag: 7, rng: 6, bolt: '#a68aff', loot: [['glowdust', 0.7, 1, 2], ['herb_nightbloom', 0.2, 1, 1]], gold: [12, 28], shape: 'wisp', c1: '#6a4aa8', size: 0.75 });
mon('howler', { night: 1, name: 'Night Howler', hp: 115, dmg: [11, 18], arm: 8, sk: 76, spd: 3.3, atk: 1.7, ag: 8, loot: [['hide', 1, 2, 3], ['gem_sapphire', 0.05, 1, 1]], gold: [18, 42], shape: 'wolf', c1: '#1e2a4a', c2: '#7ab8ff', size: 1.0, chest: 0.06 });
var NIGHT_LOW = [['moth', 3], ['gravewalker', 3], ['nightstalker', 2], ['shade', 2]];
var NIGHT_HIGH = [['shade', 3], ['nightstalker', 2], ['howler', 3]];
var HIGH = { hills: 1, snow: 1, ash: 1, desert: 1, moor: 1, crater: 1 };
X.spawnTable = function (b, tab) {
  if (!tab || !X.isNight() || Math.random() > 0.4) return tab;
  return HIGH[TR.BIOME_SPAWN[b]] ? NIGHT_HIGH : NIGHT_LOW;
};
X.closedPlant = function (x, y) {
  var o = G.map.objs[y * G.map.w + x]; if (!o || o.k !== 'plant') return false;
  var P = TR.PLANTS[o.p]; if (P && P.night && !X.isNight()) { msg('The Nightbloom is closed tight. It only opens at night.', 'info'); return true; }
  return false;
};
// Nightbloom grows here and there on open ground everywhere
var baseMake = TR.makeWorld;
TR.makeWorld = function () {
  var m = baseMake(), T = TR.T, B = TR.B;
  for (var y = 2; y < m.h - 2; y++) for (var x = 2; x < m.w - 2; x++) {
    var i = y * m.w + x, t = m.t[i], b = m.b[i];
    if (m.objs[i] || b === B.TOWN || b === B.SEA || TR.TILE[t].solid || TR.TILE[t].water || t === T.ROAD || t === T.BRIDGE || t === T.DOWN || t === T.COBBLE) continue;
    if (TR.hash(x, y, 4242) < 0.0035) m.objs[i] = { k: 'plant', p: 'nightbloom', name: 'Nightbloom' };
  }
  return m;
};
// night creatures melt away when the sun comes up
setInterval(function () {
  if (!G.map || !G.p || G.map.kind !== 'world' || X.isNight()) return;
  var p = G.p;
  for (var i = G.map.mobs.length - 1; i >= 0; i--) {
    var e = G.map.mobs[i]; if (!e.M || !e.M.night || e.pet || e.net || e.hp <= 0) continue;
    if (e.st === 'chase' && Math.hypot(e.x - p.x, e.y - p.y) < 10) continue;
    G.fx.push({ k: 'puff', x: e.x, y: e.y, c: '#c9b8ff', life: 0.6, max: 0.6, r0: 3 }); G.map.mobs.splice(i, 1); if (G.target === e) G.target = null;
  }
}, 2000);
var wasNight = null;
setInterval(function () {
  if (!G.p || !G.map) return; var n = X.isNight();
  if (wasNight !== null && n !== wasNight && G.map.kind === 'world') msg(n ? 'Night falls. Stronger creatures roam, and Nightbloom flowers open.' : 'The sun rises. The night creatures fade away.', 'info');
  wasNight = n;
}, 3000);

/* ================= the spellbook: spells learned from scrolls ================= */
var NEW_SPELLS = [
  { id: 'venomdart', name: 'Venom Dart', req: 25, mana: 10, icon: '🟢', kind: 'bolt', dmg: [6, 11], poison: 1, reag: ['herb_redcap', 1], col: '#9bff5a', d: 'A green dart that poisons your target. Uses 1 Redcap.', price: 180 },
  { id: 'haste', name: 'Haste', req: 35, mana: 15, icon: '💨', kind: 'buff', buff: 'haste', bmsg: 'you move 20% faster for 60 seconds.', reag: ['feather', 2], col: '#bff3ff', d: 'You move 20% faster for 60 seconds. Uses 2 Feathers.', price: 260 },
  { id: 'flamebolt', name: 'Flame Bolt', req: 45, mana: 16, icon: '🔥', kind: 'bolt', dmg: [16, 26], reag: ['herb_ashroot', 1], col: '#ff8a3d', d: 'A ball of fire at your target. Uses 1 Ashroot.', price: 420 },
  { id: 'moonwell', name: 'Moonwell', req: 55, mana: 24, icon: '🌙', kind: 'heal', heal: [45, 65], cure: 1, reag: ['herb_nightbloom', 1], d: 'A big heal that also cures poison. Uses 1 Nightbloom.', price: 650 },
  { id: 'ironskin', name: 'Iron Skin', req: 65, mana: 26, icon: '🛡️', kind: 'buff', buff: 'ironskin', bmsg: '+30 armor for 60 seconds.', reag: ['ore_iron', 1], col: '#9fb4c9', d: '+30 armor for 60 seconds. Uses 1 Iron Ore. Its scroll is found in dungeons.', rare: 1 },
  { id: 'quake', name: 'Earthquake', req: 80, mana: 36, icon: '🌋', kind: 'nova', dmg: [22, 34], reag: ['star_shard', 1], d: 'The ground shakes and hurts every monster near you. Uses 1 Star Shard. Its scroll is found in dungeons.', rare: 1 }
];
NEW_SPELLS.forEach(function (S) {
  S.scroll = 1; TR.SPELLS.push(S); TR.SPELL[S.id] = S;
  item('scroll_' + S.id, { name: 'Scroll of ' + S.name, t: 'use', learn: S.id, icon: '📜', w: 0.1, v: S.price || 900, stack: 1, d: 'Read it to add ' + S.name + ' to your spellbook for good. Needs ' + S.req + ' Spellcraft to cast.' });
});
TR.SHOP.healer = TR.SHOP.healer.concat(NEW_SPELLS.filter(function (S) { return !S.rare; }).map(function (S) { return 'scroll_' + S.id; }));
X.known = function (id) { var S = TR.SPELL[id]; return !S.scroll || (G.p.spellbook || []).indexOf(id) >= 0; };
X.learn = function (it) {
  var id = TR.ITEMS[it.id].learn, S = TR.SPELL[id], p = G.p; if (!S) return;
  p.spellbook = p.spellbook || [];
  if (p.spellbook.indexOf(id) >= 0) { msg(S.name + ' is already in your spellbook. You could sell this scroll or give it to a friend.', 'info'); return; }
  TR.take(it.id, 1); p.spellbook.push(id); TR.sfx && TR.sfx('quest');
  msg('You learn ' + S.name + '! It is now in your spellbook' + (TR.skill('spellcraft') < S.req ? ', ready once your Spellcraft reaches ' + S.req : '') + '.', 'quest');
  TR.ui && TR.ui.toast('New spell: ' + S.name); TR.save && TR.save(); TR.ui && TR.ui.dirty();
};
X.extraLoot = function (e) {
  var out = [], Mo = e.M, rare = NEW_SPELLS.filter(function (S) { return S.rare; });
  if (Mo.boss && Math.random() < 0.35) out.push({ id: 'scroll_' + rare[Math.floor(Math.random() * rare.length)].id, n: 1 });
  else if (G.map.dun && Mo.ag !== 0 && Math.random() < 0.012 * (G.map.dun.tier || 1)) { var all = NEW_SPELLS[Math.floor(Math.random() * NEW_SPELLS.length)]; out.push({ id: 'scroll_' + all.id, n: 1 }); }
  return out;
};

/* ================= bestiary and titles ================= */
var BOSSES = Object.keys(M).filter(function (k) { return M[k].boss; });
function totalKills(p) { var b = p.bestiary || {}, n = 0; for (var k in b) n += b[k]; return n; }
function species(p) { return Object.keys(p.bestiary || {}).length; }
var TITLES = [
  { id: 'hunter', name: 'Monster Hunter', how: 'Defeat 25 creatures', ok: function (p) { return totalKills(p) >= 25; } },
  { id: 'veteran', name: 'Veteran Hunter', how: 'Defeat 150 creatures', ok: function (p) { return totalKills(p) >= 150; } },
  { id: 'legend', name: 'Legend of the Wilds', how: 'Defeat 600 creatures', ok: function (p) { return totalKills(p) >= 600; } },
  { id: 'naturalist', name: 'Naturalist', how: 'Fill in 12 creatures in your bestiary', ok: function (p) { return species(p) >= 12; } },
  { id: 'loremaster', name: 'Loremaster', how: 'Fill in 40 creatures in your bestiary', ok: function (p) { return species(p) >= 40; } },
  { id: 'nightwatch', name: 'Night Watch', how: 'Defeat 25 night creatures', ok: function (p) { var b = p.bestiary || {}, n = 0; for (var k in b) if (M[k] && M[k].night) n += b[k]; return n >= 25; } },
  { id: 'wayfarer', name: 'Wayfarer', how: 'Find all four towns', ok: function (p) { return (p.towns || []).length >= 4; } },
  { id: 'slayer', name: 'Slayer of Legends', how: 'Defeat every dungeon boss', ok: function (p) { return BOSSES.every(function (k) { return (p.bestiary || {})[k]; }); } }
];
BOSSES.forEach(function (k) { TITLES.push({ id: 'bane_' + k, name: 'Bane of ' + M[k].name.replace(/^The /, 'the ').replace(/,.*$/, ''), how: 'Defeat ' + M[k].name, ok: function (p) { return (p.bestiary || {})[k] > 0; } }); });
TR.SKILLS.forEach(function (s) { TITLES.push({ id: 'm_' + s.id, name: 'Master of ' + s.name, how: 'Reach 90 ' + s.name, ok: function (p) { return (p.skills[s.id] || 0) >= 90; } }); });
var TITLE = {}; TITLES.forEach(function (t) { TITLE[t.id] = t; });
X.addTitle = function (t) { if (TITLE[t.id]) return; TITLES.push(t); TITLE[t.id] = t; };
X.titleText = function (id) { return TITLE[id] ? TITLE[id].name : ''; };
X.titles = function () { var p = G.p; return TITLES.filter(function (t) { return t.ok(p); }); };
function checkTitles() {
  var p = G.p; p.titlesSeen = p.titlesSeen || [];
  TITLES.forEach(function (t) { if (p.titlesSeen.indexOf(t.id) < 0 && t.ok(p)) { p.titlesSeen.push(t.id); msg('New title: ' + t.name + '! Choose it in your Journal to show it to friends.', 'quest'); TR.ui && TR.ui.toast('New title: ' + t.name); } });
}
X.onKill = function (id, mine) {
  var p = G.p; if (!p || !M[id]) return; p.bestiary = p.bestiary || {};
  var first = !p.bestiary[id]; p.bestiary[id] = (p.bestiary[id] || 0) + 1;
  if (first) msg('New bestiary entry: ' + M[id].name + '.', 'info');
  checkTitles();
};
setInterval(function () { if (G.p && G.map) checkTitles(); }, 15000);
X.setTitle = function (id) { var p = G.p; if (!id) { p.title = null; msg('You stop showing a title.', 'info'); } else if (TITLE[id] && TITLE[id].ok(p)) { p.title = id; msg('Your title is now ' + TITLE[id].name + '.', 'info'); } TR.save && TR.save(); TR.ui && TR.ui.dirty(); };
var SHAPE_ICON = { rabbit: '🐇', bird: '🐦', deer: '🦌', rat: '🐀', boar: '🐗', wolf: '🐺', plant: '🌿', toad: '🐸', golem: '🗿', wisp: '👻', troll: '👹', imp: '😈', bat: '🦇', skeleton: '💀', crawler: '🐛', spider: '🕷️', beetle: '🪲', wyrm: '🐉', horse: '🐎', crab: '🦀', scorpion: '🦂', serpent: '🐍', brigand: '🗡️', harpy: '🪶' };
function homeOf(id) {
  var where = [];
  Object.keys(TR.SPAWNS).forEach(function (k) { if (TR.SPAWNS[k].some(function (q) { return q[0] === id; })) { var bi = TR.BIOME_SPAWN.indexOf(k); if (bi >= 0 && TR.REGION_NAME[bi]) where.push(TR.REGION_NAME[bi]); } });
  TR.DUNGEONS.forEach(function (D) { if (D.boss === id || D.mobs.some(function (q) { return q[0] === id; })) where.push(D.name); });
  if (M[id].night) where.push('the open lands at night');
  return where.filter(function (w, i, a) { return a.indexOf(w) === i; }).slice(0, 4).join(', ') || 'somewhere out there';
}
X.journalHtml = function () {
  var p = G.p, b = p.bestiary || {}, ids = Object.keys(M).filter(function (k) { return !M[k].guard && !M[k].glow && !M[k].rare && !M[k].packer; }).sort(function (a, c) { return (M[a].boss ? 1 : 0) - (M[c].boss ? 1 : 0) || M[a].sk - M[c].sk; });
  var got = X.titles(), h = '<h3>Titles</h3><p class="small">Your title shows above your name to friends in your room. Now showing: <b>' + esc(p.title && TITLE[p.title] ? TITLE[p.title].name : 'no title') + '</b>.</p><div class="list">';
  if (!got.length) h += '<p class="mut small">No titles yet. Defeat creatures, find towns and train skills to earn them.</p>';
  got.forEach(function (t) { h += '<div class="rec"><span class="ic">🏅</span><div class="grow"><b>' + esc(t.name) + '</b><br><small class="mut">' + esc(t.how) + '</small></div>' + (p.title === t.id ? '<button class="sm g" data-act="settitle" data-v="" data-fk="tt0">Hide</button>' : '<button class="sm" data-act="settitle" data-v="' + t.id + '" data-fk="tt' + t.id + '">Show</button>') + '</div>'; });
  var next = TITLES.filter(function (t) { return !t.ok(p) && !/^m_|^bane_/.test(t.id); }).slice(0, 4);
  if (next.length) h += '<p class="small mut">Still to earn: ' + next.map(function (t) { return esc(t.name) + ' (' + esc(t.how.toLowerCase()) + ')'; }).join(', ') + '. Each boss and each skill at 90 also has a title.</p>';
  h += '</div><h3>Bestiary · ' + species(p) + ' of ' + ids.length + ' creatures</h3><p class="small mut">A creature fills in once you or a friend close by defeats it.</p><div class="list">';
  ids.forEach(function (id) {
    var Mo = M[id], n = b[id];
    if (!n) { h += '<div class="rec no"><span class="ic">❔</span><div class="grow"><b>???</b><br><small class="mut">Not defeated yet' + (Mo.boss ? '. A dungeon boss.' : Mo.night ? '. Comes out at night.' : '.') + '</small></div></div>'; return; }
    var loot = (Mo.loot || []).map(function (l) { return I[l[0]] ? I[l[0]].name : ''; }).filter(Boolean).slice(0, 4).join(', ');
    h += '<div class="rec"><span class="ic">' + (SHAPE_ICON[Mo.shape] || '🐾') + '</span><div class="grow"><b>' + esc(Mo.name) + '</b>' + (Mo.boss ? ' 👑' : '') + (Mo.night ? ' 🌙' : '') + ' <small class="mut">· defeated ' + n + '</small><br><small>' + Mo.hp + ' health · lives in ' + esc(homeOf(id)) + (loot ? ' · drops ' + esc(loot) : '') + (Mo.tame ? ' · can be tamed at ' + Mo.tame + ' Taming' : '') + (Mo.poison ? ' · poisons' : '') + (Mo.rng ? ' · attacks from far away' : '') + '</small></div></div>';
  });
  return h + '</div>';
};

/* ================= parties: share gold with friends close by ================= */
X.shareOn = function () { return G.opts.shareGold !== false; };
X.setShare = function (on) { G.opts.shareGold = !!on; TR.saveOpts && TR.saveOpts(); msg(on ? 'You now share gold from your kills with friends close by.' : 'You now keep all the gold from your kills.', 'info'); TR.ui && TR.ui.dirty(); };
X.shareGold = function (gold, e) {
  var N = TR.net; if (!gold || !N || !N.on || !X.shareOn()) return gold;
  var p = G.p, mates = N.remotesOn(G.map.id).filter(function (r) { return !r.dead && r.sg !== false && Math.hypot(r.x - e.x, r.y - e.y) < 14; });
  if (!mates.length) return gold;
  var share = Math.floor(gold / (mates.length + 1)); if (share < 1) return gold;
  mates.forEach(function (r) { N.sendMsg({ t: 'xg', to: r.id, g: share, mob: e.id }); });
  msg('You split ' + gold + ' gold with ' + mates.length + (mates.length === 1 ? ' friend' : ' friends') + '.', 'info');
  return gold - share * mates.length;
};

/* ================= trading ================= */
var tr = null; X.tradeState = function () { return tr; };
function remote(id) { return TR.net && TR.net.remotes[id]; }
function tsend(to, d) { d.t = 'xt'; d.to = to; TR.net.sendMsg(d); }
X.tradeWith = function (rid) {
  var r = remote(rid), p = G.p; if (!r) return;
  if (tr) { msg('Finish or cancel your current trade first.', 'warn'); return; }
  if (r.map !== G.map.id || Math.hypot(r.x - p.x, r.y - p.y) > 6) { msg('Walk close to ' + r.n + ' to trade.', 'warn'); return; }
  tr = { with: rid, name: r.n, mine: [], myGold: 0, theirs: [], theirGold: 0, myOk: false, theirOk: false, v: 0, tv: 0, state: 'asking', at: Date.now() };
  tsend(rid, { a: 'ask' }); msg('You ask ' + r.n + ' to trade.', 'info'); TR.ui.open('trade');
};
X.netMsg = function (d, from) {
  var r = remote(from), p = G.p;
  if (d.t === 'xg') { if (!X.shareOn()) return true; var g = Math.max(0, Math.min(5000, Math.floor(+d.g || 0))); if (!g) return true; p.gold += g; msg((r ? r.n : 'A friend') + ' shared ' + g + ' gold from ' + (M[d.mob] ? 'a ' + M[d.mob].name : 'a kill') + '.', 'info'); TR.ui && TR.ui.dirty(); return true; }
  if (d.t !== 'xt') return TR.soc ? TR.soc.netMsg(d, from) : false;
  var a = d.a;
  if (a === 'ask') {
    if (tr || !r) { tsend(from, { a: 'busy' }); return true; }
    tr = { with: from, name: r.n, mine: [], myGold: 0, theirs: [], theirGold: 0, myOk: false, theirOk: false, v: 0, tv: 0, state: 'asked', at: Date.now() };
    TR.sfx && TR.sfx('coin'); TR.ui.toast(r.n + ' wants to trade'); TR.ui.open('trade'); return true;
  }
  if (!tr || tr.with !== from) return true;
  if (a === 'busy') { msg(tr.name + ' is busy right now.', 'info'); tr = null; TR.ui.dirty(); return true; }
  if (a === 'yes') { tr.state = 'open'; msg(tr.name + ' agreed to trade.', 'info'); TR.ui.dirty(); return true; }
  if (a === 'no' || a === 'cancel') { msg(tr.name + (a === 'no' ? ' said no to trading.' : ' canceled the trade.'), 'info'); endTrade(false); return true; }
  if (a === 'set') {
    var items = Array.isArray(d.items) ? d.items.slice(0, 12).filter(validItem) : [];
    tr.theirs = items; tr.theirGold = Math.max(0, Math.min(1e7, Math.floor(+d.gold || 0))); tr.tv = +d.v || 0; tr.myOk = false; tr.theirOk = false; TR.ui.dirty(); return true;
  }
  if (a === 'ok') { if (+d.v === tr.tv && +d.tv === tr.v) { tr.theirOk = true; if (tr.myOk) finish(); } TR.ui.dirty(); return true; }
  return true;
};
function validItem(it) { if (!it || typeof it !== 'object') return false; if (it.id) return !!I[it.id] && (it.n | 0) > 0 && (it.n | 0) < 10000; if (it.g) return !!TR.GEAR[it.g]; return false; }
function sendSet() { tr.v++; tr.myOk = false; tr.theirOk = false; tsend(tr.with, { a: 'set', items: tr.mine, gold: tr.myGold, v: tr.v }); TR.ui.dirty(); }
X.tradeAnswer = function (yes) { if (!tr || tr.state !== 'asked') return; if (yes) { tr.state = 'open'; tsend(tr.with, { a: 'yes' }); } else { tsend(tr.with, { a: 'no' }); tr = null; } TR.ui.dirty(); if (!tr) TR.ui.close(); };
X.tradeAdd = function (idx) {
  var p = G.p, it = p.pack[idx]; if (!tr || tr.state !== 'open' || tr.myOk || !it) return;
  if (!TR.net.canGive(it) || it.id === 'waystone') { msg('You can\'t trade that.', 'warn'); return; }
  if (tr.mine.length >= 12) { msg('A trade holds up to 12 things.', 'warn'); return; }
  p.pack.splice(idx, 1); tr.mine.push(it); sendSet();
};
X.tradeRemove = function (i) { if (!tr || tr.myOk || !tr.mine[i]) return; TR.addItem(G.p.pack, tr.mine.splice(i, 1)[0]); sendSet(); };
X.tradeGold = function (v) { if (!tr || tr.myOk) return; var g = Math.max(0, Math.min(G.p.gold, Math.floor(+v || 0))); tr.myGold = g; sendSet(); };
X.tradeOk = function () {
  if (!tr || tr.state !== 'open' || tr.myOk) return;
  if (tr.myGold > G.p.gold) { msg('You don\'t have that much gold.', 'warn'); return; }
  tr.myOk = true; tsend(tr.with, { a: 'ok', v: tr.v, tv: tr.tv }); if (tr.theirOk) finish(); TR.ui.dirty();
};
X.tradeCancel = function () { if (!tr) return; if (tr.myOk && tr.theirOk) return; tsend(tr.with, { a: 'cancel' }); endTrade(false); };
function finish() {
  var p = G.p, got = tr.theirs, g = tr.theirGold, name = tr.name, gave = tr.mine.length, gg = tr.myGold;
  p.gold = Math.max(0, p.gold - gg) + g; got.forEach(function (it) { TR.addItem(p.pack, it); });
  tr = null; TR.sfx && TR.sfx('coin');
  msg('Trade with ' + name + ' done. You gave ' + gave + (gave === 1 ? ' thing' : ' things') + (gg ? ' and ' + gg + ' gold' : '') + ', and got ' + got.length + (got.length === 1 ? ' thing' : ' things') + (g ? ' and ' + g + ' gold' : '') + '.', 'quest');
  TR.ui.toast('Trade done'); TR.save && TR.save(); TR.ui.dirty();
}
function endTrade(done) { if (!tr) return; tr.mine.forEach(function (it) { TR.addItem(G.p.pack, it); }); tr = null; TR.save && TR.save(); TR.ui && TR.ui.dirty(); }
X.escrow = function () { return tr ? tr.mine : []; };
// a friend who leaves, or wanders off, ends the trade and you get your things back
setInterval(function () {
  if (!tr) return; var r = remote(tr.with);
  if (!TR.net.on || !r) { msg('The trade ended because ' + tr.name + ' left.', 'info'); endTrade(false); return; }
  if (tr.state !== 'open' && Date.now() - tr.at > 30000) { if (tr.state === 'asking') msg(tr.name + ' didn\'t answer your trade.', 'info'); else tsend(tr.with, { a: 'no' }); endTrade(false); }
}, 1500);
X.tradeHtml = function () {
  if (!tr) return '<p>No trade going on. Stand next to a friend in your room and press Trade beside their name in Play with friends.</p>';
  var p = G.p, h = '';
  if (tr.state === 'asking') return '<p>Waiting for <b>' + esc(tr.name) + '</b> to answer...</p><button class="g" data-act="trcancel" data-fk="trc">Cancel</button>';
  if (tr.state === 'asked') return '<p><b>' + esc(tr.name) + '</b> wants to trade with you.</p><div class="row"><button data-act="tryes" data-fk="try">Trade</button><button class="g" data-act="trno" data-fk="trn">No thanks</button></div>';
  function list(arr, mine) { if (!arr.length) return '<p class="mut small">Nothing yet.</p>'; return '<div class="list">' + arr.map(function (it, i) { return '<div class="rec"><span class="ic">' + TR.itemIcon(it) + '</span><div class="grow"><b>' + esc(TR.itemName(it)) + '</b>' + (it.n > 1 ? ' ×' + it.n : '') + '</div>' + (mine && !tr.myOk ? '<button class="sm g" data-act="trrem" data-v="' + i + '" data-fk="trr' + i + '">Take back</button>' : '') + '</div>'; }).join('') + '</div>'; }
  h += '<p class="small">Both of you press Accept to swap. Changing anything clears both Accepts, so check the other side before you accept.</p>';
  h += '<div class="grid2"><div><h3>You give</h3>' + list(tr.mine, true) + '<p class="small">🪙 Gold: <b>' + tr.myGold + '</b></p>' + (tr.myOk ? '' : '<div class="row"><input id="trgold" data-fk="trgold" type="number" min="0" max="' + p.gold + '" inputmode="numeric" placeholder="Gold" style="width:110px" aria-label="Gold to give"><button class="sm g" data-act="trgold" data-fk="trgb">Set gold</button></div>') + '</div>';
  h += '<div><h3>' + esc(tr.name) + ' gives</h3>' + list(tr.theirs, false) + '<p class="small">🪙 Gold: <b>' + tr.theirGold + '</b></p></div></div>';
  h += '<p class="small"><b>You:</b> ' + (tr.myOk ? '✅ accepted' : 'not accepted yet') + ' · <b>' + esc(tr.name) + ':</b> ' + (tr.theirOk ? '✅ accepted' : 'not accepted yet') + '</p>';
  h += '<div class="row"><button data-act="trok" data-fk="tro"' + (tr.myOk ? ' disabled' : '') + '>Accept trade</button><button class="g danger" data-act="trcancel" data-fk="trc"' + (tr.myOk && tr.theirOk ? ' disabled' : '') + '>Cancel</button></div>';
  if (!tr.myOk) {
    var pk = p.pack.map(function (it, i) { return { it: it, i: i }; }).filter(function (x) { return TR.net.canGive(x.it) && x.it.id !== 'waystone' && !(x.it.id && TR.ITEMS[x.it.id].t === 'tool'); });
    h += '<h3>Your backpack</h3><div class="list">' + (pk.length ? pk.map(function (x) { return '<div class="rec"><span class="ic">' + TR.itemIcon(x.it) + '</span><div class="grow"><b>' + esc(TR.itemName(x.it)) + '</b>' + (x.it.n > 1 ? ' ×' + x.it.n : '') + '</div><button class="sm" data-act="tradd" data-v="' + x.i + '" data-fk="tra' + x.i + '">Add</button></div>'; }).join('') : '<p class="mut small">Nothing you can trade.</p>') + '</div>';
  }
  return h;
};

/* ================= party bar on screen ================= */
var bar = null;
setInterval(function () {
  var N = TR.net; if (!bar) { bar = document.createElement('div'); bar.id = 'partybar'; bar.setAttribute('aria-label', 'Your party'); bar.style.cssText = 'position:fixed;left:10px;top:108px;z-index:5;pointer-events:none;display:flex;flex-direction:column;gap:3px;font:600 12px Lexend,sans-serif;color:#fff'; document.body.appendChild(bar); }
  if (!N || !N.on || !G.p || document.body.classList.contains('title') || (document.body.classList.contains('panel-open') && innerWidth < 900)) { if (bar.innerHTML) bar.innerHTML = ''; return; }
  var html = Object.keys(N.remotes).slice(0, 7).map(function (k) { var r = N.remotes[k], f = r.mh ? Math.max(0, Math.min(1, r.hp / r.mh)) : 0, same = r.map === G.map.id; return '<div style="background:rgba(20,16,10,.72);border-radius:7px;padding:3px 6px;width:118px' + (same ? '' : ';opacity:.6') + '"><div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + (r.dead ? '💀 ' : '') + esc(r.n) + '</div><div style="height:4px;background:#3a2a20;border-radius:2px;margin-top:2px"><div style="height:4px;width:' + Math.round(f * 100) + '%;background:#d94a3a;border-radius:2px"></div></div></div>'; }).join('');
  if (bar.innerHTML !== html) bar.innerHTML = html;
  // sit just under the stats box, whatever its height on this screen
  var st = document.getElementById('stats'), rc = st && st.getBoundingClientRect(); if (rc && rc.height) { bar.style.top = Math.round(rc.bottom + 6) + 'px'; bar.style.left = Math.round(rc.left) + 'px'; }
}, 500);
})();

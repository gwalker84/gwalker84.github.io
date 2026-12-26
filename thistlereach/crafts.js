/* Thistlereach: new skills (Fencing, Mace Fighting, Cartography, Musicianship, Lockpicking, Tracking, Tinkering,
   Poisoning), stronger alchemy, maker's marks, karma and fame, pet growth and breeding, the home garden,
   home decorating with found decorations, achievements, leaderboards between friends and hardcore characters.
   All names are made up for this game. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, M = TR.MONSTERS, X = TR.ex, B = TR.B;
var C = TR.crafts = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function item(id, o) { o.id = id; I[id] = o; }
function dirty() { if (TR.ui) { TR.ui.dirty(); if (TR.ui.isOpen && TR.ui.isOpen()) TR.ui.render(); } }
function iRun() { return !TR.net || !TR.net.on || TR.net.own; }
function rec(o) { TR.RECIPES.push(o); }
function clean(s, n) { return String(s == null ? '' : s).replace(/[^A-Za-z0-9 '\-]/g, '').replace(/\s+/g, ' ').slice(0, n || 16).trim(); }
function stats() { var p = G.p; p.stats = p.stats || {}; return p.stats; }
function bump(k, n) { var s = stats(); s[k] = (s[k] || 0) + (n || 1); }

/* ================= new skills ================= */
function addSkill(o) { if (TR.SKILL[o.id]) return; TR.SKILLS.push(o); TR.SKILL[o.id] = o; }
TR.SKILL.blades.d = 'Fighting with swords and axes. Use it by hitting monsters up close.';
addSkill({ id: 'fencing', name: 'Fencing', cat: 'Combat', stat: 'dex', icon: '🤺', d: 'Fighting with daggers and rapiers: quick, light blades.' });
addSkill({ id: 'maces', name: 'Mace Fighting', cat: 'Combat', stat: 'str', icon: '🔨', d: 'Fighting with staffs, maces and war hammers.' });
addSkill({ id: 'poisoning', name: 'Poisoning', cat: 'Combat', stat: 'dex', icon: '🧪', d: 'Coating your weapon or arrows with poison vials. Higher skill poisons more often and for longer.' });
addSkill({ id: 'musicianship', name: 'Musicianship', cat: 'Combat', stat: 'int', icon: '🎵', d: 'Playing a lute. Earn tips in town, calm monsters, or provoke two monsters into fighting each other.' });
addSkill({ id: 'tracking', name: 'Tracking', cat: 'Gathering', stat: 'int', icon: '👣', d: 'Finding creatures and friends nearby. An arrow points the way, from farther away as the skill grows.' });
addSkill({ id: 'lockpicking', name: 'Lockpicking', cat: 'Gathering', stat: 'dex', icon: '🔓', d: 'Opening locked chests in dungeons and ruins. Needs lockpicks. Locked chests hold better loot.' });
addSkill({ id: 'cartography', name: 'Cartography', cat: 'Crafting', stat: 'int', icon: '🗺️', d: 'Mapping the world. You see farther around you as you explore, and you can draw maps of regions to sell or share.' });
addSkill({ id: 'tinkering', name: 'Tinkering', cat: 'Crafting', stat: 'dex', icon: '⚙️', d: 'Building lockpicks, traps, clocks, lutes and other gadgets from metal and wood. Needs tinker tools.' });

/* ---------- weapon skills: Fencing, Mace Fighting, and Woodcutting with axes ---------- */
var GR = TR.GEAR;
function gear(id, o) { o.id = id; GR[id] = o; }
GR.dagger.skill = 'fencing'; GR.staff.skill = 'maces';
gear('rapier', { name: 'Rapier', slot: 'weapon', kind: 'metal', skill: 'fencing', dmg: [5, 10], spd: 1.35, w: 2, cost: 5, req: 15, icon: '🤺' });
gear('mace', { name: 'Mace', slot: 'weapon', kind: 'metal', skill: 'maces', dmg: [6, 12], spd: 1.9, w: 5, cost: 6, req: 12, icon: '🔨' });
gear('warhammer', { name: 'War Hammer', slot: 'weapon', kind: 'metal', skill: 'maces', dmg: [12, 20], spd: 2.8, w: 9, cost: 10, req: 28, two: 1, icon: '⚒️' });
TR.METALS.forEach(function (m) { ['rapier', 'mace', 'warhammer'].forEach(function (g) { rec({ skill: 'smithing', cat: 'Smithing', mat: m.id, req: Math.min(99, m.req + GR[g].req), gear: g, need: [['ingot_' + m.id, GR[g].cost]], station: 'anvil', tool: 'smith_hammer' }); }); });
// characters made before these skills keep their Blades for daggers and staffs until the new skill catches up
var baseSkill = TR.skill;
TR.skill = function (id) { var v = baseSkill(id); if ((id === 'fencing' || id === 'maces') && G.p && !G.p.wsNew) v = Math.max(v, baseSkill('blades')); return v; };
var baseNew = TR.newPlayer; TR.newPlayer = function (o) { var p = baseNew.apply(this, arguments); p.wsNew = 1; return p; };
if (TR.adv) { var baseMult = TR.adv.dmgMult; TR.adv.dmgMult = function () { var m = baseMult.apply(this, arguments), w = G.p && G.p.eq.weapon; if (w && (w.g === 'battleaxe')) m *= 1 + TR.skill('woodcut') / 200; return m; }; }

/* ---------- Poisoning ---------- */
item('poison_vial', { name: 'Poison Vial', t: 'use', icon: '🧪', w: 0.2, v: 30, stack: 1, d: 'Use it to coat your weapon or arrows. Poisoned monsters lose health over time.' });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 30, out: ['poison_vial', 1], need: [['herb_nightbloom', 1], ['herb_redcap', 2], ['bottle', 1]], tool: 'mortar' });
function coat() {
  var p = G.p; if (TR.count('poison_vial') < 1) { msg('You need a Poison Vial. Brew one with Alchemy.', 'info'); return; }
  TR.take('poison_vial', 1); var s = TR.skill('poisoning'), ok = Math.random() < Math.min(0.95, 0.5 + s / 150);
  TR.gain('poisoning', 40, ok);
  if (!ok) { msg('You spill some of the poison. The coating didn\'t take.', 'warn'); return; }
  p.coat = { n: 8 + Math.floor(s / 6) }; msg('You coat your weapon and arrows with poison. It lasts ' + p.coat.n + ' hits.', 'info');
}
TR.onHit = function (e) {
  var p = G.p; if (!p.coat || p.coat.n <= 0 || !e || e.hp <= 0) return; p.coat.n--;
  var s = TR.skill('poisoning'); if (Math.random() < 0.4 + s / 300) { e.poisonT = 6 + s / 10; TR.floatText(e.x, e.y - 1.2, 'poisoned', '#9bff5a'); TR.gain('poisoning', e.M.sk, true); }
  if (p.coat.n <= 0) { p.coat = null; msg('The poison on your weapon has worn off.', 'info'); }
};

/* ---------- Tinkering ---------- */
item('tinker_tools', { name: 'Tinker Tools', t: 'tool', icon: '🧰', w: 1, v: 30, d: 'Needed for Tinkering.' });
item('lockpick', { name: 'Lockpick', t: 'misc', icon: '🗝️', w: 0.05, v: 6, stack: 1, d: 'For opening locked chests. Needs Lockpicking skill. A failed try may snap it.' });
item('trap', { name: 'Spike Trap', t: 'use', icon: '🪤', w: 1, v: 20, stack: 1, d: 'Use it to set a trap where you stand. The first monster to step on it is hurt and slowed.' });
item('spyglass', { name: 'Spyglass', t: 'use', icon: '🔭', w: 0.5, v: 60, stack: 1, d: 'Use it to look far around you, filling in your map. Breaks after use.' });
item('lute', { name: 'Lute', t: 'use', icon: '🪕', w: 2, v: 40, d: 'Use it to play music: tips in town, calming or provoking monsters.' });
item('blank_map', { name: 'Blank Map', t: 'misc', icon: '📜', w: 0.1, v: 8, stack: 1, d: 'Parchment for drawing a map with Cartography.' });
TR.SHOP.shop.push('tinker_tools', 'lockpick', 'blank_map', 'lute', 'seed_flax', 'seed_redcap', 'seed_ashroot', 'seed_bluesage');
rec({ skill: 'tinkering', cat: 'Tinkering', mat: 'gadgets', req: 0, out: ['lockpick', 5], need: [['ingot_iron', 1]], tool: 'tinker_tools', name: 'Lockpicks' });
rec({ skill: 'tinkering', cat: 'Tinkering', mat: 'gadgets', req: 10, out: ['lute', 1], need: [['log_oak', 4], ['silk', 1]], tool: 'tinker_tools' });
rec({ skill: 'tinkering', cat: 'Tinkering', mat: 'gadgets', req: 20, out: ['trap', 2], need: [['ingot_iron', 2], ['log_pine', 1]], tool: 'tinker_tools', name: 'Spike Traps' });
rec({ skill: 'tinkering', cat: 'Tinkering', mat: 'gadgets', req: 30, out: ['cannonball', 10], need: [['ingot_iron', 3]], tool: 'tinker_tools', name: 'Cannonballs' });
rec({ skill: 'tinkering', cat: 'Tinkering', mat: 'gadgets', req: 40, out: ['spyglass', 1], need: [['ingot_silver', 2], ['gem_sapphire', 1]], tool: 'tinker_tools' });
rec({ skill: 'tinkering', cat: 'Tinkering', mat: 'gadgets', req: 55, out: ['dec_clock', 1], need: [['ingot_silver', 3], ['log_ash', 2]], tool: 'tinker_tools', name: 'Clockwork Clock (decoration)' });
if (TR.CRAFT_TABS) TR.CRAFT_TABS.push(['tinkering', 'Tinkering', '⚙️']);
var traps = [];
function setTrap() { var p = G.p; if (TR.count('trap') < 1) return; TR.take('trap', 1); traps.push({ map: G.map.id, x: p.x, y: p.y, dmg: 25 + TR.skill('tinkering') / 2 }); TR.gain('tinkering', 30, true); msg('You set a spike trap.', 'info'); }
setInterval(function () {
  if (!G.map || !traps.length) return;
  for (var i = traps.length - 1; i >= 0; i--) {
    var t = traps[i]; if (t.map !== G.map.id) continue;
    var e = G.map.mobs.filter(function (q) { return q.hp > 0 && !q.pet && TR.hostile(q) && Math.hypot(q.x - t.x, q.y - t.y) < 0.8; })[0];
    if (e) { traps.splice(i, 1); e.slowT = 4; TR.dmgMob(e, Math.round(t.dmg), G.p, '#ffb030'); msg(e.M.name + ' steps on your trap!', 'kill'); }
  }
}, 200);
C.ents = function (ents, ts, z, cam, ctx) {
  traps.forEach(function (t) { if (t.map === G.map.id) ents.push({ y: -1e8, f: function () { var sx = t.x * ts - cam.x, sy = t.y * ts - cam.y; ctx.fillStyle = '#6a6a6a'; ctx.fillRect(sx - 8 * z, sy - 2 * z, 16 * z, 5 * z); ctx.fillStyle = '#cfcfcf'; for (var k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(sx - 7 * z + k * 4.5 * z, sy - 2 * z); ctx.lineTo(sx - 5 * z + k * 4.5 * z, sy - 7 * z); ctx.lineTo(sx - 3 * z + k * 4.5 * z, sy - 2 * z); ctx.fill(); } } }); });
  if (trackT && trackT.until > Date.now() && trackT.map === G.map.id) ents.push({ y: 1e9, f: function () { var p = G.p, tg = trackT.tg, dx = tg.x - p.x, dy = tg.y - p.y, a = Math.atan2(dy, dx), sx = p.x * ts - cam.x + Math.cos(a) * 34 * z, sy = p.y * ts - cam.y - 10 * z + Math.sin(a) * 34 * z; ctx.save(); ctx.translate(sx, sy); ctx.rotate(a); ctx.fillStyle = '#ffe680'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10 * z, 0); ctx.lineTo(-6 * z, -7 * z); ctx.lineTo(-2 * z, 0); ctx.lineTo(-6 * z, 7 * z); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); } });
};

/* ---------- Tracking ---------- */
var trackT = null;
function dirName(dx, dy) { var a = Math.atan2(dy, dx) * 180 / Math.PI, n = ['east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast']; return n[Math.round(((a + 360) % 360) / 45) % 8]; }
function track(kind) {
  var p = G.p, s = TR.skill('tracking'), r = 14 + s * 0.6, best = null, bd = r;
  var cand = kind === 'players' ? (TR.net && TR.net.on ? TR.net.remotesOn(G.map.id).filter(function (q) { return !q.hd || s > 70; }) : []) : G.map.mobs.filter(function (e) { return e.hp > 0 && !e.pet && !e.duel && (kind === 'animals' ? e.M.ag === 0 || e.M.tame !== undefined : e.M.ag !== 0); });
  cand.forEach(function (q) { var d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q; } });
  var ok = !!best && Math.random() < Math.min(0.97, 0.55 + s / 200); TR.gain('tracking', 35 + Math.min(50, r / 2), ok);
  if (!ok) { msg(best ? 'You look for tracks but lose the trail.' : 'You find no ' + kind + ' within ' + Math.round(r) + ' steps.', 'info'); return; }
  trackT = { tg: best, until: Date.now() + 20000, map: G.map.id };
  msg('You find tracks: ' + (best.M ? 'a ' + best.M.name : best.n) + ', about ' + Math.round(bd) + ' steps ' + dirName(best.x - p.x, best.y - p.y) + '. Follow the arrow.', 'quest');
}

/* ---------- Musicianship ---------- */
var playing = null, provoked = [];
function needLute() { if (TR.count('lute') < 1) { msg('You need a lute. Mabel sells them, or make one with Tinkering.', 'info'); return false; } return true; }
function playTips() {
  if (!needLute()) return; if (!G.inTown || G.map.kind !== 'world') { msg('Play in a town square for tips.', 'info'); return; }
  playing = { x: G.p.x, y: G.p.y, t: 0 }; msg('You start playing your lute. Stand still to keep playing.', 'info'); TR.ui && TR.ui.close();
}
setInterval(function () {
  var p = G.p; if (!playing || !p) return;
  if (Math.hypot(p.x - playing.x, p.y - playing.y) > 0.5 || p.dead || !G.inTown) { playing = null; msg('You stop playing.', 'info'); return; }
  var s = TR.skill('musicianship'), ok = Math.random() < 0.35 + s / 200; TR.gain('musicianship', 30, ok);
  TR.floatText(p.x, p.y - 1.4, '♪', '#ffe680');
  if (ok && Math.random() < 0.5) { var g = TR.rint(1, 2 + Math.floor(s / 12)); p.gold += g; TR.floatText(p.x + 0.4, p.y - 1, '+' + g + 'g', '#ffd34d'); }
}, 2500);
function peace() {
  if (!needLute()) return; if (!iRun()) { msg('A friend\'s game is running the monsters here, so your music can\'t reach them.', 'info'); return; }
  var p = G.p, s = TR.skill('musicianship'), n = 0;
  G.map.mobs.forEach(function (e) { if (e.hp <= 0 || e.pet || e.duel || e.M.ag === 0 || e.M.boss || Math.hypot(e.x - p.x, e.y - p.y) > 8) return; var ok = Math.random() < Math.max(0.1, Math.min(0.95, 0.45 + (s - e.M.sk) / 120)); TR.gain('musicianship', e.M.sk, ok); if (ok) { e.st = 'idle'; e.angry = false; e.calmUntil = Date.now() + 15000; e.path = null; n++; TR.floatText(e.x, e.y - 1.2, '♪', '#bff3ff'); } });
  msg(n ? 'Peacemaking: your soothing song calms ' + n + ' monster' + (n > 1 ? 's' : '') + '.' : 'No monster listens to your song.', 'info');
}
setInterval(function () { if (!G.map) return; var now = Date.now(); G.map.mobs.forEach(function (e) { if (e.calmUntil && e.calmUntil > now && e.st === 'chase' && !e.hurtT) { e.st = 'idle'; e.angry = false; } }); }, 300);
function provoke() {
  if (!needLute()) return; if (!iRun()) { msg('A friend\'s game is running the monsters here, so your music can\'t reach them.', 'info'); return; }
  var p = G.p, a = G.target && G.target.hp > 0 && !G.target.pet && !G.target.duel && G.target.M.ag !== 0 ? G.target : null;
  if (!a) { msg('Target a monster first, then provoke it.', 'info'); return; }
  var b = null, bd = 9; G.map.mobs.forEach(function (e) { if (e === a || e.hp <= 0 || e.pet || e.duel || e.M.ag === 0) return; var d = Math.hypot(e.x - a.x, e.y - a.y); if (d < bd) { bd = d; b = e; } });
  if (!b) { msg('There\'s no other monster near ' + a.M.name + ' to set it against.', 'info'); return; }
  var s = TR.skill('musicianship'), ok = Math.random() < Math.max(0.1, Math.min(0.9, 0.4 + (s - Math.max(a.M.sk, b.M.sk)) / 120)); TR.gain('musicianship', Math.max(a.M.sk, b.M.sk), ok);
  if (!ok) { msg('Your song angers ' + a.M.name + ', and it turns on you!', 'warn'); a.angry = true; a.st = 'chase'; return; }
  provoked.push({ a: a, b: b, until: Date.now() + 25000 }); a.calmUntil = b.calmUntil = Date.now() + 25000; a.st = b.st = 'idle'; a.angry = b.angry = false;
  msg('Your song provokes ' + a.M.name + ' into attacking ' + b.M.name + '!', 'quest'); TR.floatText(a.x, a.y - 1.2, '♫!', '#ff8a8a');
}
setInterval(function () {
  if (!provoked.length || !G.map) return; var now = Date.now();
  provoked = provoked.filter(function (q) {
    var a = q.a, b = q.b; if (a.hp <= 0 || b.hp <= 0 || now > q.until || G.map.mobs.indexOf(a) < 0 || G.map.mobs.indexOf(b) < 0) { a.calmUntil = b.calmUntil = 0; return false; }
    var d = Math.hypot(a.x - b.x, a.y - b.y);
    [[a, b], [b, a]].forEach(function (pr) { var e = pr[0], f = pr[1]; if (d > 1.3) { var sp = Math.max(1.5, e.M.spd || 2) * 0.2; var nx = e.x + (f.x - e.x) / d * sp, ny = e.y + (f.y - e.y) / d * sp; if (!TR.solidAt(G.map, Math.floor(nx), Math.floor(ny))) { e.x = nx; e.y = ny; e.step = (e.step || 0) + 2; e.dir = f.x > e.x ? 1 : -1; } } else if (Math.random() < 0.35) { var dmg = Math.max(1, Math.round(TR.rint(e.M.dmg[0], e.M.dmg[1]) * (1 - f.M.arm / (f.M.arm + 60)))); TR.dmgMob(f, dmg, null, '#ff9a6a'); } });
    return true;
  });
}, 200);

/* ---------- Lockpicking ---------- */
var baseDun = TR.makeDungeon;
TR.makeDungeon = function (id, floor) {
  var m = baseDun.apply(this, arguments);
  Object.keys(m.objs).forEach(function (k) { var o = m.objs[k]; if (o.k === 'chest' && !o.big && TR.hash(+k, floor, 3131 + (m.delve || 0)) < 0.35) { o.lock = Math.min(95, 15 + o.tier * 13); o.name = 'Locked chest'; } });
  return m;
};
function pick(o) {
  var p = G.p; if (TR.count('lockpick') < 1) { msg('This chest is locked. You need a lockpick (Mabel sells them, or make them with Tinkering).', 'info'); return false; }
  var s = TR.skill('lockpicking'), ch = Math.max(0.05, Math.min(0.95, (s - o.lock + 45) / 60)), ok = Math.random() < ch;
  TR.gain('lockpicking', o.lock, ok);
  if (!ok) { if (Math.random() < 0.5) { TR.take('lockpick', 1); msg('Snap! Your lockpick breaks.', 'warn'); } else msg('The lock won\'t give. Try again.', 'info'); return false; }
  o.unlocked = 1; o.tier = Math.min(6, o.tier + 1); msg('Click! You pick the lock.', 'quest'); return true;
}

/* ---------- Cartography ---------- */
C.exploreBonus = function () { return Math.floor(TR.skill('cartography') / 12); };
setInterval(function () {
  var p = G.p; if (!p || !G.map || G.map.kind !== 'world' || p.dead) return;
  p.carto = p.carto || {}; var k = Math.floor(p.x / 16) + ',' + Math.floor(p.y / 16);
  if (!p.carto[k]) { p.carto[k] = 1; TR.gain('cartography', 40, true); bump('chunks'); }
}, 2000);
var REGIONS = [B.GRASS, B.FOREST, B.SWAMP, B.HILLS, B.SNOW, B.ASH, B.GROVE, B.SAND, B.ISLE, B.AUTUMN, B.DESERT, B.MOOR, B.CRATER, B.JUNGLE, B.HIGHLAND, B.MIST].filter(function (b) { return b !== undefined; });
REGIONS.forEach(function (b) { item('cmap_' + b, { name: 'Map of ' + TR.REGION_NAME[b].replace(/^The /, 'the '), t: 'use', icon: '🗺️', w: 0.1, v: 60, stack: 1, cmap: b, d: 'A hand-drawn map. Read it to fill in ' + TR.REGION_NAME[b] + ' on your own map. It is used up.' }); });
function regionStats(m) {
  var tot = {}, seen = {}; REGIONS.forEach(function (b) { tot[b] = 0; seen[b] = 0; });
  for (var i = 0; i < m.w * m.h; i++) { var b = m.b[i]; if (tot[b] === undefined) continue; tot[b]++; if (TR.isExplored('world', m, i)) seen[b]++; }
  return REGIONS.map(function (b) { return { b: b, pct: tot[b] ? seen[b] / tot[b] : 0, tot: tot[b] }; }).filter(function (r) { return r.tot > 200; });
}
var rsCache = null;
function cartoHtml() {
  var m = TR.getMap('world'); if (!rsCache || Date.now() - rsCache.at > 5000) rsCache = { at: Date.now(), l: regionStats(m) };
  var h = '<p class="small">Draw a map of a region you have explored at least 40%. You need a Blank Map (Mabel sells them). Higher Cartography draws maps more often without mistakes. Your Cartography also widens how far you see as you explore (+' + C.exploreBonus() + ' steps now).</p><p class="small">Blank maps: <b>' + TR.count('blank_map') + '</b></p><div class="list">';
  rsCache.l.forEach(function (r) { var ok = r.pct >= 0.4; h += '<div class="rec"><span class="ic">🗺️</span><div class="grow"><b>' + esc(TR.REGION_NAME[r.b]) + '</b><br><small class="mut">' + Math.round(r.pct * 100) + '% explored</small></div><button class="sm" data-act="drawmap" data-v="' + r.b + '" data-fk="dm' + r.b + '"' + (ok && TR.count('blank_map') ? '' : ' disabled') + '>Draw</button></div>'; });
  return h + '</div>';
}
function drawMap(b) {
  var p = G.p; if (TR.count('blank_map') < 1) return; TR.take('blank_map', 1);
  var s = TR.skill('cartography'), ok = Math.random() < Math.min(0.95, 0.4 + s / 140); TR.gain('cartography', 45, ok);
  if (!ok) { msg('❌ Failed! Your lines go crooked, and the map is ruined.', 'warn'); return; }
  TR.addItem(p.pack, { id: 'cmap_' + b, n: 1 }); bump('maps'); msg('✅ Success! You draw a ' + I['cmap_' + b].name + '. You can sell it, trade it, or read it.', 'loot');
}
function readMap(b) {
  var m = TR.getMap('world'), e = G.p.explored.world; if (!e) return;
  var n = 0; for (var i = 0; i < m.w * m.h; i++) if (m.b[i] === b && !(e[i >> 3] & (1 << (i & 7)))) { e[i >> 3] |= 1 << (i & 7); n++; }
  TR.take('cmap_' + b, 1); TR.gain('cartography', 30, true); msg('You study the map. ' + TR.REGION_NAME[b] + ' is now filled in on your map (' + n + ' new spots).', 'info'); TR.ui && TR.ui.mapChanged && TR.ui.mapChanged();
}
function spyglass() { var p = G.p, m = G.map; if (m.kind !== 'world') { msg('Use a spyglass outdoors.', 'info'); return; } TR.take('spyglass', 1); var e = p.explored.world, r = 32; for (var y = Math.floor(p.y) - r; y <= p.y + r; y++) for (var x = Math.floor(p.x) - r; x <= p.x + r; x++) { if (x < 0 || y < 0 || x >= m.w || y >= m.h || (x - p.x) * (x - p.x) + (y - p.y) * (y - p.y) > r * r) continue; var i = y * m.w + x; e[i >> 3] |= 1 << (i & 7); } msg('You scan the land through the spyglass. Your map fills in all around you.', 'info'); TR.ui && TR.ui.mapChanged && TR.ui.mapChanged(); }

/* ---------- the Skills to use panel ---------- */
function skillActsHtml() {
  var p = G.p, h = '';
  h += '<h3>🎵 Musicianship</h3>' + (TR.count('lute') ? '<div class="row"><button class="sm" data-act="mus" data-v="tips" data-fk="mt">Play for tips</button><button class="sm" data-act="mus" data-v="peace" data-fk="mp">Peacemaking</button><button class="sm" data-act="mus" data-v="provoke" data-fk="mv">Provoke your target</button><button class="sm" data-act="mus" data-v="discord" data-fk="md">Discordance on your target</button></div><p class="small mut">Peacemaking calms the monsters around you. Provoke turns your target against the nearest other monster. Discordance weakens your target: it hits softer and its armor drops, for 30 seconds.</p>' : '<p class="small mut">You need a lute. Mabel sells them.</p>');
  h += '<h3>👣 Tracking</h3><div class="row"><button class="sm" data-act="track" data-v="animals" data-fk="ta">Animals</button><button class="sm" data-act="track" data-v="monsters" data-fk="tm">Monsters</button><button class="sm" data-act="track" data-v="players" data-fk="tp">Friends</button></div>';
  h += '<h3>🧪 Poisoning</h3>' + (p.coat ? '<p class="small">Your weapon is coated for ' + p.coat.n + ' more hits.</p>' : '') + '<button class="sm" data-act="coat" data-fk="co"' + (TR.count('poison_vial') ? '' : ' disabled') + '>Coat your weapon (' + TR.count('poison_vial') + ' vials)</button>';
  h += '<h3>🗺️ Cartography</h3><button class="sm" data-act="carto" data-fk="ca">Draw a map</button>';
  h += '<h3>🔓 Lockpicking</h3><p class="small mut">Walk up to a locked chest and use it. You have ' + TR.count('lockpick') + ' lockpicks.</p>';
  h += '<h3>⚙️ Tinkering</h3><p class="small mut">Build gadgets in the Craft panel, Tinkering tab. Needs tinker tools.</p>';
  return h;
}

/* ================= alchemy, potions and maker's marks ================= */
item('herb_starbloom', { name: 'Starbloom', t: 'res', icon: '💫', w: 0.1, v: 45, stack: 1, d: 'A rare flower that only grows in gardens, from seeds sold far away.' });
TR.PLANTS.starbloom = { name: 'Starbloom', item: 'herb_starbloom', req: 50, n: [1, 2], col: '#ffe680' };
item('pot_regen', { name: 'Troll Tonic', t: 'use', icon: '🍵', w: 0.3, v: 45, stack: 1, d: 'Heals 60 health over 20 seconds.' });
item('pot_swift', { name: 'Swiftness Draught', t: 'use', icon: '💨', w: 0.3, v: 50, stack: 1, d: 'You move 20% faster for 2 minutes.' });
item('pot_stone', { name: 'Stoneskin Draught', t: 'use', icon: '🪨', w: 0.3, v: 60, stack: 1, d: 'Adds 30 armor for 90 seconds.' });
item('pot_star', { name: 'Starlight Elixir', t: 'use', icon: '🌟', w: 0.3, v: 120, stack: 1, d: 'Fully restores health and mana.' });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 40, out: ['pot_regen', 1], need: [['herb_redcap', 2], ['herb_ashroot', 1], ['bottle', 1]], tool: 'mortar' });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 50, out: ['pot_swift', 1], need: [['feather', 3], ['herb_bluesage', 1], ['bottle', 1]], tool: 'mortar' });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 65, out: ['pot_stone', 1], need: [['ore_iron', 2], ['herb_moonpetal', 1], ['bottle', 1]], tool: 'mortar' });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 90, out: ['pot_star', 1], need: [['herb_starbloom', 1], ['herb_nightbloom', 1], ['glowdust', 1], ['bottle', 1]], tool: 'mortar' });
var baseUse = TR.useItem;
TR.useItem = function (it) {
  var p = G.p, id = it && it.id, a = TR.skill('alchemy');
  if (id === 'pot_regen' || id === 'pot_swift' || id === 'pot_stone' || id === 'pot_star') {
    if (p.potCd > G.now) { msg('Wait a moment before drinking another potion.', 'info'); return; } TR.take(id, 1); p.potCd = G.now + 4;
    var k = 1 + a / 200;
    if (id === 'pot_regen') p.food = { left: 60 * k, rate: 3 * k, mana: 0, until: G.now + 20 };
    if (id === 'pot_swift') p.buffs.haste = G.now + 120 * k;
    if (id === 'pot_stone') p.buffs.ironskin = G.now + 90 * k;
    if (id === 'pot_star') { p.hp = TR.maxHp(); p.mana = TR.maxMana(); }
    TR.sfx && TR.sfx('heal'); msg('You drink the ' + I[id].name + '.', 'info'); dirty(); return;
  }
  if (id === 'poison_vial') { coat(); dirty(); return; }
  if (id === 'trap') { setTrap(); dirty(); return; }
  if (id === 'spyglass') { spyglass(); dirty(); return; }
  if (id === 'lute') { TR.ui.open('skillacts'); return; }
  if (I[id] && I[id].cmap !== undefined) { readMap(I[id].cmap); dirty(); return; }
  if (id === 'pet_treat' || id === 'pet_charm') { treat(id); dirty(); return; }
  var hp0 = p.hp, r = baseUse.apply(this, arguments);
  // knowing alchemy makes healing potions work better for you
  if ((id === 'pot_heal' || id === 'pot_greatheal') && p.hp > hp0 && a > 0) { var extra = Math.round((p.hp - hp0) * a / 200); p.hp = Math.min(TR.maxHp(), p.hp + extra); }
  return r;
};
var baseCraft = TR.craft;
TR.craft = function (r) {
  var p = G.p, before = {}; p.pack.forEach(function (it) { if (it.uid) before[it.uid] = 1; });
  var cnt0 = r.out ? TR.count(r.out[0]) : 0, res = baseCraft.apply(this, arguments);
  if (!res) return res;
  var made = r.out ? TR.count(r.out[0]) > cnt0 : p.pack.some(function (it) { return it.uid && !before[it.uid]; });
  if (made) bump('crafts');
  if (made && r.skill === 'alchemy' && r.out && TR.skill('alchemy') >= 60 && Math.random() < (TR.skill('alchemy') - 50) / 100) { TR.give(r.out[0], r.out[1], true); msg('Your skill pays off: you brew an extra ' + I[r.out[0]].name + '.', 'loot'); }
  if (made && r.gear && TR.skill(r.skill) >= 90) {
    p.pack.forEach(function (it) {
      if (!it.uid || before[it.uid] || Math.random() >= (TR.skill(r.skill) - 85) / 60) return;
      it.q = 1; it.by = clean(p.name, 16); it.name = clean(p.name, 12) + '\'s Masterwork ' + GR[it.g].name; it.rar = Math.max(it.rar || 0, 2);
      it.mods = it.mods || {}; var pool = ['dmgp', 'armp', 'hp', 'str', 'dex', 'int'].filter(function (k) { return !it.mods[k]; }); for (var i = 0; i < 2 && pool.length; i++) { var k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; it.mods[k] = TR.rint(6, 14); }
      msg('A masterwork! Your maker\'s mark is on the ' + GR[it.g].name + '.', 'quest'); TR.ui && TR.ui.toast('Masterwork made!'); bump('masterworks');
    });
  }
  return res;
};

/* ================= karma and fame ================= */
var EVIL = /skeleton|wight|gravewalker|shade|imp|voidwisp|drowned|brigand|inv_|dustwraith|tombguard|cinder|warden|barrowking|stareater|captain/;
function karma(n) { var p = G.p; p.karma = Math.max(-100, Math.min(100, (p.karma || 0) + n)); }
function fame(n) { var p = G.p; p.fame = Math.max(0, (p.fame || 0) + n); }
C.fameWord = function (p) { var f = p.fame || 0, k = p.karma || 0; var fw = f >= 1500 ? 'Legendary' : f >= 500 ? 'Famous' : f >= 100 ? 'Known' : ''; var kw = k >= 50 ? 'Kind' : k >= 20 ? 'Good' : k <= -50 ? 'Notorious' : k <= -20 ? 'Rough' : ''; return [fw, kw].filter(Boolean).join(' '); };
var FAME_WORDS = ['Legendary', 'Famous', 'Known', 'Kind', 'Good', 'Notorious', 'Rough'];
C.karmaHtml = function () { var p = G.p, w = C.fameWord(p); return '<h3>Karma and fame</h3><p class="small">Karma: <b>' + Math.round(p.karma || 0) + '</b> · Fame: <b>' + Math.round(p.fame || 0) + '</b>' + (w ? ' · Friends see you as <b>' + esc(w) + '</b> beside your title.' : '') + '</p><p class="small mut">Helping people, finishing quests and defeating evil creatures raise your karma. Hunting peaceful animals lowers it a little. Big deeds like beating bosses bring fame. Kind heroes get small discounts, and notorious ones pay more.</p>'; };
if (TR.lands) { var baseDisc = TR.lands.discount; TR.lands.discount = function (d) { var k = (G.p && G.p.karma) || 0; return baseDisc(d) * (k >= 50 ? 0.97 : k <= -50 ? 1.1 : 1); }; }

/* ================= pets: growth and breeding ================= */
item('pet_treat', { name: 'Pet Treat', t: 'use', icon: '🦴', w: 0.1, v: 25, stack: 1, d: 'Give it to your pets: each pet with you gains experience.' });
item('pet_charm', { name: 'Beast Charm', t: 'use', icon: '🪶', w: 0.1, v: 120, stack: 1, d: 'A charm that helps your pets grow fast: a big boost of experience for each pet with you.' });
var TRICKS = [[3, 'Guard', 'draws monsters away from you'], [6, 'Pounce', 'hits 15% harder'], [9, 'Mend', 'heals itself and you a little in a fight']];
var TRAITS = { sturdy: ['Sturdy', '15% more health'], fierce: ['Fierce', '15% more damage'], swift: ['Swift', 'attacks faster'] };
function pinfo(name) { var p = G.p; p.petLv = p.petLv || {}; if (!p.petLv[name]) p.petLv[name] = { lv: 1, xp: 0, tr: [] }; return p.petLv[name]; }
function realPets() { return TR.pets ? TR.pets().filter(function (e) { return !e.hireling && !e.packer && !e.summoned; }) : []; }
function petXp(e, n) {
  var P = pinfo(e.petName); if (P.lv >= 10) return; P.xp += n;
  while (P.lv < 10 && P.xp >= P.lv * 40) { P.xp -= P.lv * 40; P.lv++; var t = TRICKS.filter(function (q) { return q[0] === P.lv; })[0]; msg(e.petName + ' grows to level ' + P.lv + '!' + (t ? ' It learns ' + t[1] + ': it ' + t[2] + '.' : ''), 'quest'); TR.ui && TR.ui.toast(e.petName + ' is level ' + P.lv); }
}
function treat(id) { var l = realPets(); if (!l.length) { msg('You have no pets with you.', 'info'); return; } TR.take(id, 1); l.forEach(function (e) { petXp(e, id === 'pet_charm' ? 200 : 60); }); msg('Your pets munch happily.', 'info'); TR.save(); }
setInterval(function () {
  realPets().forEach(function (e) {
    var P = pinfo(e.petName), key = P.lv + ':' + P.tr.join(','); if (e.lvKey === key) return;
    var base = e.baseM || e.M; e.baseM = base;
    var mult = 1 + 0.08 * (P.lv - 1), dm = mult * (P.lv >= 6 ? 1.15 : 1) * (P.tr.indexOf('fierce') >= 0 ? 1.15 : 1), hm = mult * (P.tr.indexOf('sturdy') >= 0 ? 1.15 : 1);
    var frac = e.max ? e.hp / e.max : 1; e.M = Object.assign({}, base, { dmg: [Math.round(base.dmg[0] * dm), Math.round(base.dmg[1] * dm)], atk: base.atk * (P.tr.indexOf('swift') >= 0 ? 0.85 : 1) });
    e.max = Math.round((base.hp * 1.5 + 10) * hm); e.hp = Math.max(1, Math.round(e.max * frac)); e.lvKey = key;
  });
}, 1000);
setInterval(function () {
  var p = G.p; if (!p || !G.map) return; var now = Date.now();
  realPets().forEach(function (e) {
    var P = pinfo(e.petName);
    if (P.lv >= 3 && (!e.guardT || now > e.guardT)) { e.guardT = now + 3000; G.map.mobs.forEach(function (m) { if (m.st === 'chase' && !m.pet && Math.hypot(m.x - e.x, m.y - e.y) < 6 && Math.random() < 0.4) m.foe = e; }); }
    if (P.lv >= 9 && (!e.mendT || now > e.mendT) && G.now - (p.lastHit || -99) < 6) { e.mendT = now + 8000; if (e.hp < e.max * 0.7) e.hp = Math.min(e.max, e.hp + e.max * 0.15); p.hp = Math.min(TR.maxHp(), p.hp + 6); TR.floatText(e.x, e.y - 1, '+', '#7dff9a'); }
  });
}, 1000);
function atHome() { var P = TR.PLOT, p = G.p; return G.map && G.map.kind === 'world' && p.home && p.home.built && p.x >= P.x - 1 && p.x <= P.x + P.w + 1 && p.y >= P.y - 1 && p.y <= P.y + P.h + 1; }
function petsHtml() {
  var p = G.p, l = realPets(), h = '';
  if (!l.length) h += '<p class="mut">No pets with you right now. Tame an animal with T.</p>';
  else h += '<div class="list">' + l.map(function (e) { var P = pinfo(e.petName); return '<div class="rec"><span class="ic">🐾</span><div class="grow"><b>' + esc(e.petName) + '</b> · ' + esc(e.M.name) + ' · level ' + P.lv + '<br><small class="mut">' + (P.lv < 10 ? P.xp + ' / ' + P.lv * 40 + ' experience' : 'Fully grown') + (P.tr.length ? ' · ' + P.tr.map(function (t) { return TRAITS[t][0]; }).join(', ') : '') + '</small><br><small>' + TRICKS.map(function (t) { return (P.lv >= t[0] ? '✅ ' : '🔒 ') + t[1] + ' (level ' + t[0] + ')'; }).join(' · ') + '</small></div></div>'; }).join('') + '</div>';
  h += '<p class="small mut">Pets gain experience when you defeat monsters with them close by. Pet Treats and Beast Charms (from Briar the Beastwhisperer, far to the north) help them grow.</p>';
  h += '<h3>Raise a young one</h3>';
  var nur = p.nursery;
  if (nur) { var left = nur.ready - Date.now(); h += '<p>A young ' + esc(M[nur.id].name) + ' is growing at your home' + (left > 0 ? ' and will be ready in about ' + Math.ceil(left / 60000) + ' minutes.' : '. It\'s ready!') + '</p>' + (left <= 0 ? '<button data-act="nurse" data-fk="nu"' + (atHome() ? '' : ' disabled') + '>' + (atHome() ? 'Bring it along' : 'Go home to pick it up') + '</button>' : ''); return h; }
  var pairs = {}; l.forEach(function (e) { var bk = e.M && e.M.base || e.id; (pairs[bk] = pairs[bk] || []).push(e); });
  var ok = Object.keys(pairs).filter(function (k) { return pairs[k].length >= 2; });
  h += '<p class="small">Bring two pets of the same kind to your home. They raise a young one over 30 minutes that mixes their traits. Costs 100 gold and 4 Raw Meat.</p>';
  if (!ok.length) return h + '<p class="mut small">You need two pets of the same kind with you.</p>';
  return h + ok.map(function (k) { return '<button data-act="breed" data-v="' + k + '" data-fk="br' + k + '"' + (atHome() && p.gold >= 100 && TR.count('raw_meat') >= 4 ? '' : ' disabled') + '>Raise a young ' + esc(M[k].name) + (atHome() ? '' : ' (go home first)') + '</button>'; }).join('');
}
function breed(id) {
  var p = G.p, l = realPets().filter(function (e) { return (e.M && e.M.base || e.id) === id; }); if (l.length < 2 || !atHome() || p.gold < 100 || TR.count('raw_meat') < 4 || p.nursery) return;
  p.gold -= 100; TR.take('raw_meat', 4);
  var tr = {}; l.slice(0, 2).forEach(function (e) { pinfo(e.petName).tr.forEach(function (t) { if (Math.random() < 0.7) tr[t] = 1; }); });
  var keys = Object.keys(TRAITS); if (Math.random() < 0.6) tr[keys[Math.floor(Math.random() * keys.length)]] = 1;
  var rareN = l.slice(0, 2).filter(function (e) { return e.M && e.M.rare; }).length, kid = id;
  if (TR.rares && TR.rares.of(id) && Math.random() < [0.05, 0.35, 0.7][rareN]) kid = TR.rares.of(id);
  p.nursery = { id: kid, ready: Date.now() + 30 * 60000, tr: Object.keys(tr).slice(0, 2) }; msg('Your pets settle in at home to raise a young one. Come back in 30 minutes.', 'quest'); TR.save();
}
function nurse() {
  var p = G.p, n = p.nursery; if (!n || Date.now() < n.ready || !atHome()) return;
  if (realPets().length >= TR.MAX_PETS) { msg('You already have ' + TR.MAX_PETS + ' pets with you. Release one first.', 'warn'); return; }
  var used = realPets().map(function (e) { return e.petName; }), names = (TR.PET_NAMES || ['Pip']).filter(function (q) { return used.indexOf(q) < 0; }), name = names[Math.floor(Math.random() * names.length)] || 'Pip';
  TR.bringPets([{ id: n.id, name: name }]); p.petLv = p.petLv || {}; p.petLv[name] = { lv: 1, xp: 0, tr: n.tr }; p.nursery = null; bump('bred'); if (M[n.id] && M[n.id].rare) { p.rarePets = (p.rarePets || 0) + 1; msg('🌈 The young one has its parents\' rare ' + M[n.id].rare + ' color!', 'quest'); }
  msg(name + ' the young ' + M[n.id].name + ' joins you' + (n.tr.length ? ', and it is ' + n.tr.map(function (t) { return TRAITS[t][0]; }).join(' and ') : '') + '!', 'quest'); TR.savePets && TR.savePets(); TR.save();
}

/* ================= the home garden ================= */
var GROW = { flax: 6, redcap: 8, ashroot: 12, bluesage: 15, moonpetal: 25, nightbloom: 35, starbloom: 45 };
Object.keys(GROW).forEach(function (k) { item('seed_' + k, { name: TR.PLANTS[k].name + ' Seeds', t: 'misc', icon: '🌱', w: 0.05, v: { flax: 3, redcap: 4, ashroot: 6, bluesage: 8, moonpetal: 20, nightbloom: 30, starbloom: 60 }[k], stack: 1, seed: k, d: 'Plant them in a home planter. They take about ' + GROW[k] + ' minutes to grow.' }); });
TR.HOME.ups.push({ id: 'garden2', name: 'Bigger Garden', d: 'Four more planters. Needs the Herb Garden first.', gold: 300, need: [['log_oak', 12], ['herb_bluesage', 4]] });
TR.onGather = function (id, n) {
  if (/^fish_/.test(id)) bump('fish', n); else if (/^log_/.test(id)) bump('logs', n); else if (/^ore_/.test(id)) bump('ore', n); else if (/^herb_|^flax$/.test(id)) bump('herbs', n);
  var k = id === 'flax' ? 'flax' : id.replace(/^herb_/, ''); if (GROW[k] && I['seed_' + k] && Math.random() < 0.15 && !gardenPick) { TR.addItem(G.p.pack, { id: 'seed_' + k, n: 1 }); msg('You also find some ' + I['seed_' + k].name + '.', 'loot'); }
};
var gardenPick = false, curPlanter = -1;
function plots() { var h = G.p.home; h.plots = h.plots || {}; return h.plots; }
function growLeft(pl) { return pl.ready - Date.now(); }
function plantHtml() {
  var h = '<p class="small">Pick seeds to plant in this planter. Seeds grow over real time, even while you are away. ' + (TR.lands ? 'It is ' + TR.lands.season().name.toLowerCase() + ': ' + ({ spring: 'plants grow faster.', summer: 'a normal season for growing.', fall: 'harvests are bigger.', winter: 'plants grow slower.' }[TR.lands.season().id]) : '') + '</p>';
  var seeds = G.p.pack.filter(function (it) { return it.id && I[it.id].seed; });
  if (!seeds.length) return h + '<p class="mut">You have no seeds. Mabel sells some, and wild plants sometimes drop them.</p>';
  return h + '<div class="list">' + seeds.map(function (it) { var k = I[it.id].seed; return '<div class="rec"><span class="ic">🌱</span><div class="grow"><b>' + esc(I[it.id].name) + '</b> ×' + it.n + '<br><small class="mut">About ' + Math.round(GROW[k] * (TR.lands ? TR.lands.season().grow : 1)) + ' minutes</small></div><button class="sm" data-act="plant" data-v="' + k + '" data-fk="pl' + k + '">Plant</button></div>'; }).join('') + '</div>';
}
function plant(k) {
  var pl = plots(); if (curPlanter < 0 || pl[curPlanter] || TR.count('seed_' + k) < 1) return;
  TR.take('seed_' + k, 1); var mins = GROW[k] * (TR.lands ? TR.lands.season().grow : 1);
  pl[curPlanter] = { p: k, at: Date.now(), ready: Date.now() + mins * 60000 }; TR.gain('foraging', TR.PLANTS[k].req + 5, true); msg('You plant ' + I['seed_' + k].name + '.', 'info'); TR.save(); TR.ui.close();
}
function usePlanter(o) {
  var pl = plots()[o.idx];
  if (!pl) { curPlanter = o.idx; TR.ui.open('plant'); return; }
  var left = growLeft(pl); if (left > 0) { msg('The ' + TR.PLANTS[pl.p].name + ' is still growing. About ' + Math.ceil(left / 60000) + ' minute(s) to go.', 'info'); return; }
  var P = TR.PLANTS[pl.p], n = TR.rint(3, 5) + (TR.lands && TR.lands.season().id === 'fall' ? 1 : 0);
  gardenPick = true; try { TR.give(P.item, n); } finally { gardenPick = false; }
  if (Math.random() < 0.4) TR.addItem(G.p.pack, { id: 'seed_' + pl.p, n: 1 });
  TR.gain('foraging', P.req + 10, true); delete plots()[o.idx]; bump('harvests'); TR.sfx && TR.sfx('pick'); TR.save();
}

/* ================= home decorating and found decorations ================= */
var DECOR = {
  dec_chair: ['Wooden Chair', '🪑', 'chair', '#8a5e34'], dec_table: ['Oak Table', '🪵', 'table', '#9a6a3a'], dec_bookshelf: ['Bookshelf', '📚', 'shelf', '#6b4a2c'],
  dec_rug_red: ['Red Rug', '🟥', 'rug', '#b03a3a'], dec_rug_blue: ['Blue Rug', '🟦', 'rug', '#3a5ab0'], dec_candelabra: ['Candelabra', '🕯️', 'candle', '#c9a227'], dec_clock: ['Clockwork Clock', '🕰️', 'clock', '#a0703f'],
  dec_vase: ['Painted Vase', '🏺', 'vase', '#3a7ab0'], dec_globe: ['Old Globe', '🌐', 'globe', '#3a8a5a'], dec_hourglass: ['Desert Hourglass', '⏳', 'vase', '#e6c27e'], dec_carpet: ['Woven Carpet', '🧶', 'rug', '#a0402a'],
  dec_starlantern: ['Star Lantern', '🏮', 'lantern', '#ffe680'], dec_telescope: ['Brass Telescope', '🔭', 'scope', '#c9a227'], dec_furrug: ['Fur Rug', '🐻', 'rug', '#d8c8a8'],
  dec_shipbottle: ['Ship in a Bottle', '⛵', 'vase', '#7ab8ff'], dec_statue: ['Mossy Statue', '🗿', 'statue', '#7a8a6a'], dec_painting: ['Old Painting', '🖼️', 'paint', '#a0703f'], dec_seashell: ['Giant Seashell', '🐚', 'vase', '#f4d0c0'],
  dec_crystal: ['Glowing Crystal', '💎', 'lantern', '#8a5cff'], dec_fern: ['Potted Fern', '🪴', 'plant', '#3a7a3a']
};
Object.keys(DECOR).forEach(function (k) { var D = DECOR[k]; item(k, { name: D[0], t: 'misc', icon: D[1], w: 2, v: 40, dec: 1, d: 'A decoration for your home. Place it with Decorate in your home panel.' }); });
var FOUND = ['dec_vase', 'dec_globe', 'dec_shipbottle', 'dec_statue', 'dec_painting', 'dec_seashell', 'dec_crystal', 'dec_fern', 'dec_hourglass', 'dec_carpet'];
TR.decor = { randomFound: function () { return FOUND[Math.floor(Math.random() * FOUND.length)]; }, DECOR: DECOR };
rec({ skill: 'bowyery', cat: 'Bowcraft', mat: 'furniture', req: 15, out: ['dec_chair', 1], need: [['log_pine', 6]], tool: 'carving_knife', name: 'Wooden Chair (decoration)' });
rec({ skill: 'bowyery', cat: 'Bowcraft', mat: 'furniture', req: 30, out: ['dec_table', 1], need: [['log_oak', 8]], tool: 'carving_knife', name: 'Oak Table (decoration)' });
rec({ skill: 'bowyery', cat: 'Bowcraft', mat: 'furniture', req: 45, out: ['dec_bookshelf', 1], need: [['log_ash', 8]], tool: 'carving_knife', name: 'Bookshelf (decoration)' });
rec({ skill: 'tailoring', cat: 'Tailoring', mat: 'furniture', req: 20, out: ['dec_rug_red', 1], need: [['cloth', 6]], tool: 'sewing_kit', name: 'Red Rug (decoration)' });
rec({ skill: 'tailoring', cat: 'Tailoring', mat: 'furniture', req: 35, out: ['dec_rug_blue', 1], need: [['cloth', 6], ['herb_bluesage', 2]], tool: 'sewing_kit', name: 'Blue Rug (decoration)' });
rec({ skill: 'smithing', cat: 'Smithing', mat: 'furniture', req: 40, out: ['dec_candelabra', 1], need: [['ingot_iron', 4]], station: 'anvil', tool: 'smith_hammer', name: 'Candelabra (decoration)' });
// boss trophies to hang at home
var TROPHY = {};
Object.keys(M).forEach(function (k) { var Mo = M[k]; if (!Mo.boss) return; var id = 'mount_' + k; TROPHY[k] = id; item(id, { name: Mo.name.replace(/^The /, '').replace(/,.*$/, '') + ' Trophy', t: 'misc', icon: '🏆', w: 3, v: 150, dec: 1, mount: k, d: 'A trophy from ' + Mo.name + ' to hang in your home.' }); DECOR[id] = [I[id].name, '🏆', 'mount', Mo.c1 && Mo.c1.length === 7 ? Mo.c1 : '#c9a227']; });
function cells() {
  var hp = TR.homePos(), hx = hp.hx, hy = hp.hy, fixed = {};
  [[1, 1], [6, 1], [2, 1], [3, 1], [4, 1], [5, 1], [1, 3], [6, 3], [1, 4], [6, 4]].forEach(function (q) { fixed[(hx + q[0]) + ',' + (hy + q[1])] = 1; });
  var out = []; for (var y = hy + 1; y <= hy + 4; y++) for (var x = hx + 1; x <= hx + 6; x++) out.push({ x: x, y: y, k: x + ',' + y, fixed: !!fixed[x + ',' + y] });
  return out;
}
var decSel = null;
function decorHtml() {
  var p = G.p, h0 = p.home; if (!h0 || !h0.built) return '<p>Build your cottage first.</p>';
  var dc = h0.decor = h0.decor || {}, cs = cells(), have = p.pack.filter(function (it) { return it.id && I[it.id].dec; });
  var h = '<p class="small">Pick a decoration, then tap a spot in your cottage to place it. Tap a placed decoration with nothing picked to take it back. Gray spots hold your chest, bed, stands and other fixtures.</p>';
  h += '<div class="row">' + (have.length ? have.map(function (it, i) { return '<button class="sm' + (decSel === it.id ? '' : ' g') + '" data-act="decpick" data-v="' + it.id + '" data-fk="dp' + i + '">' + I[it.id].icon + ' ' + esc(I[it.id].name) + (it.n > 1 ? ' ×' + it.n : '') + '</button>'; }).join('') : '<span class="mut small">No decorations in your pack. Craft furniture, find decorations out in the world, or earn boss trophies.</span>') + '</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;max-width:360px;margin-top:8px">' + cs.map(function (c) { var d = dc[c.k]; return '<button class="' + (c.fixed ? 'g' : d ? '' : 'g') + '" style="min-height:46px;font-size:20px"' + (c.fixed ? ' disabled aria-label="Fixture"' : ' data-act="decput" data-v="' + c.k + '" aria-label="' + (d ? esc(I[d].name) : 'Empty spot') + '"') + '>' + (c.fixed ? '▪️' : d ? I[d].icon : '·') + '</button>'; }).join('') + '</div><p class="small mut">The top of the grid is the back wall. Your door is at the bottom.</p>';
  return h;
}
function decPut(k) {
  var p = G.p, dc = p.home.decor = p.home.decor || {}, c = cells().filter(function (q) { return q.k === k; })[0]; if (!c || c.fixed) return;
  if (dc[k] && !decSel) { TR.addItem(p.pack, { id: dc[k], n: 1 }); delete dc[k]; }
  else if (decSel && TR.count(decSel) > 0) { if (dc[k]) TR.addItem(p.pack, { id: dc[k], n: 1 }); TR.take(decSel, 1); dc[k] = decSel; bump('placed'); if (TR.count(decSel) < 1) decSel = null; }
  TR.applyHome(TR.getMap('world')); TR.save();
}
var baseHome = TR.applyHome;
TR.applyHome = function (m) {
  baseHome(m); var h = G.p && G.p.home; if (!h || !h.built || !m || m.kind !== 'world') return; var P = TR.PLOT;
  Object.keys(h.decor || {}).forEach(function (k) { var q = k.split(','), x = +q[0], y = +q[1], id = h.decor[k], D = DECOR[id]; if (!D) return; m.objs[y * m.w + x] = { k: D[2] === 'candle' || D[2] === 'lantern' ? 'decorlit' : 'decor', d: id, name: D[0] }; });
  if (h.up.garden && h.up.garden2) [0, 1, 2, 3].forEach(function (i) { m.objs[(P.y + 8) * m.w + P.x + 5 + i] = { k: 'planter', idx: 4 + i, solid: 1, name: 'Planter', herb: 'redcap' }; });
  if (TR.clearChunks) TR.clearChunks();
};
// small treasures that turn up in the wild
function decorate(m) {
  if (m.craftsDone) return; m.craftsDone = true; m.trinkets = [];
  for (var y = 8; y < m.h - 8; y += 2) for (var x = 8; x < m.w - 8; x += 2) {
    if (TR.hash(x, y, 6161) > 0.0011) continue; var i = y * m.w + x, T = TR.TILE[m.t[i]];
    if (m.objs[i] || m.b[i] === B.TOWN || m.b[i] === B.SEA || !T || T.solid || T.water) continue;
    m.objs[i] = { k: 'trinket', idx: m.trinkets.length, name: 'Something shiny' }; m.trinkets.push({ x: x, y: y });
  }
}
var baseMake = TR.makeWorld; TR.makeWorld = function () { var m = baseMake(); decorate(m); return m; };
function pickTrinket(o) {
  var p = G.p; p.trinkets = p.trinkets || {};
  if (Date.now() - (p.trinkets[o.idx] || 0) < 45 * 60000) { msg('You already found what was here. Something new may turn up later.', 'info'); return; }
  p.trinkets[o.idx] = Date.now(); bump('trinkets');
  if (Math.random() < 0.55) { var id = TR.decor.randomFound(); TR.addItem(p.pack, { id: id, n: 1 }); msg('You found a ' + I[id].name + ' half buried here! It would look nice in your home.', 'loot'); }
  else { var g = TR.rint(15, 60); p.gold += g; msg('You found ' + g + ' gold someone lost.', 'loot'); }
  TR.save();
}
var baseLoot = X.extraLoot;
X.extraLoot = function (e) { var out = baseLoot(e); if (e.M.ag !== 0 && !e.pet && Math.random() < 0.015) out.push({ id: TR.decor.randomFound(), n: 1 }); return out; };
var baseDraw = TR.drawObj;
TR.drawObj = function (g, o, x, y, time) {
  var cx = x + 16;
  if (o.k === 'trinket') { var tw = (Math.sin(time * 4 + (o.idx || 0)) + 1) / 2, p = G.p; if (p && p.trinkets && Date.now() - (p.trinkets[o.idx] || 0) < 45 * 60000) return; g.fillStyle = 'rgba(255,240,160,' + (0.4 + tw * 0.6) + ')'; g.beginPath(); for (var s = 0; s < 8; s++) { var a = s * Math.PI / 4, r = s % 2 ? 1.5 : 5; g.lineTo(cx + Math.cos(a) * r, y + 22 + Math.sin(a) * r); } g.fill(); return; }
  if (o.k === 'decor' || o.k === 'decorlit') {
    var D = DECOR[o.d] || ['', '', 'vase', '#888'], k = D[2], c = D[3];
    g.fillStyle = 'rgba(0,0,0,.2)'; if (k !== 'rug' && k !== 'mount' && k !== 'paint') { g.beginPath(); g.ellipse(cx, y + 28, 9, 3, 0, 0, 7); g.fill(); }
    if (k === 'rug') { g.fillStyle = c; g.fillRect(x + 2, y + 8, 28, 18); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.strokeRect(x + 5, y + 11, 22, 12); }
    else if (k === 'chair') { g.fillStyle = c; g.fillRect(x + 10, y + 6, 12, 4); g.fillRect(x + 10, y + 6, 3, 22); g.fillRect(x + 19, y + 6, 3, 22); g.fillRect(x + 9, y + 16, 15, 4); }
    else if (k === 'table') { g.fillStyle = c; g.fillRect(x + 3, y + 12, 26, 5); g.fillRect(x + 5, y + 17, 3, 11); g.fillRect(x + 24, y + 17, 3, 11); }
    else if (k === 'shelf') { g.fillStyle = c; g.fillRect(x + 5, y + 2, 22, 27); g.fillStyle = '#c0392b'; g.fillRect(x + 7, y + 5, 4, 7); g.fillStyle = '#3a5ab0'; g.fillRect(x + 12, y + 5, 3, 7); g.fillStyle = '#3a8a5a'; g.fillRect(x + 16, y + 15, 5, 7); g.fillStyle = '#e8c34a'; g.fillRect(x + 8, y + 15, 3, 7); }
    else if (k === 'mount' || k === 'paint') { g.fillStyle = '#6b4a2c'; g.fillRect(x + 6, y + 4, 20, 16); g.fillStyle = c; if (k === 'mount') { g.beginPath(); g.arc(cx, y + 12, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - 4, y + 10, 2, 2); g.fillRect(cx + 2, y + 10, 2, 2); } else { g.fillRect(x + 8, y + 6, 16, 12); g.fillStyle = '#5ac8ff'; g.fillRect(x + 8, y + 6, 16, 5); } }
    else if (k === 'statue') { g.fillStyle = c; g.fillRect(x + 11, y + 20, 10, 8); g.beginPath(); g.arc(cx, y + 12, 6, 0, 7); g.fill(); g.fillRect(x + 12, y + 14, 8, 8); }
    else if (k === 'plant') { g.fillStyle = '#a0703f'; g.fillRect(x + 11, y + 20, 10, 8); g.strokeStyle = c; g.lineWidth = 2.5; for (var q = 0; q < 5; q++) { g.beginPath(); g.moveTo(cx, y + 20); g.quadraticCurveTo(cx - 8 + q * 4, y + 10, cx - 10 + q * 5, y + 6); g.stroke(); } }
    else if (k === 'clock') { g.fillStyle = c; g.fillRect(x + 10, y + 3, 12, 25); g.fillStyle = '#f4ecd6'; g.beginPath(); g.arc(cx, y + 10, 4.5, 0, 7); g.fill(); g.strokeStyle = '#333'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, y + 10); g.lineTo(cx + Math.cos(time) * 3.5, y + 10 + Math.sin(time) * 3.5); g.stroke(); }
    else if (k === 'globe' || k === 'scope') { g.fillStyle = '#6b4a2c'; g.fillRect(x + 14, y + 18, 4, 10); g.fillStyle = c; if (k === 'globe') { g.beginPath(); g.arc(cx, y + 13, 7, 0, 7); g.fill(); g.fillStyle = '#e6c27e'; g.fillRect(cx - 3, y + 10, 5, 4); } else { g.save(); g.translate(cx, y + 14); g.rotate(-0.6); g.fillRect(-10, -2.5, 20, 5); g.restore(); } }
    else if (k === 'candle' || k === 'lantern') { g.fillStyle = k === 'candle' ? c : '#5a4a3a'; g.fillRect(x + 14, y + 12, 4, 16); if (k === 'candle') { g.fillRect(x + 8, y + 14, 16, 2); g.fillRect(x + 8, y + 10, 2, 5); g.fillRect(x + 22, y + 10, 2, 5); } g.fillStyle = k === 'lantern' ? c : '#ffd34d'; g.beginPath(); g.arc(cx, y + (k === 'lantern' ? 10 : 9), k === 'lantern' ? 5 : 2.5, 0, 7); g.fill(); if (k === 'candle') { g.beginPath(); g.arc(x + 9, y + 8, 2, 0, 7); g.arc(x + 23, y + 8, 2, 0, 7); g.fill(); } }
    else { g.fillStyle = c; g.beginPath(); g.ellipse(cx, y + 20, 7, 8, 0, 0, 7); g.fill(); g.fillRect(cx - 3, y + 8, 6, 6); }
    return;
  }
  if (o.k === 'planter') {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, y + 29, 11, 3.5, 0, 0, 7); g.fill(); g.fillStyle = '#8a5e34'; g.fillRect(x + 4, y + 18, 24, 10); g.fillStyle = '#4a3020'; g.fillRect(x + 6, y + 18, 20, 3);
    var pl = G.p && G.p.home && G.p.home.plots && G.p.home.plots[o.idx]; if (!pl) return;
    var f = Math.max(0, Math.min(1, (Date.now() - pl.at) / Math.max(1, pl.ready - pl.at))), col = TR.PLANTS[pl.p] ? TR.PLANTS[pl.p].col : '#fff';
    g.strokeStyle = '#3a7a3a'; g.lineWidth = 2; for (var q2 = 0; q2 < 3; q2++) { g.beginPath(); g.moveTo(x + 10 + q2 * 6, y + 19); g.lineTo(x + 9 + q2 * 6, y + 19 - 3 - f * 11); g.stroke(); if (f >= 1) { g.fillStyle = col; g.beginPath(); g.arc(x + 9 + q2 * 6, y + 6, 3, 0, 7); g.fill(); } }
    return;
  }
  return baseDraw.apply(this, arguments);
};
var baseInteract = TR.interactObj;
TR.interactObj = function (o, key) {
  if (o.k === 'trinket') { pickTrinket(o); return; }
  if (o.k === 'decor' || o.k === 'decorlit') { msg('Your ' + o.name + '.', 'info'); return; }
  if (o.k === 'planter') { usePlanter(o); return; }
  if (o.k === 'chest' && o.lock && !o.unlocked) { if (!pick(o)) return; }
  var wasOpen = o.k === 'chest' && o.open, r = baseInteract.apply(this, arguments);
  if (o.k === 'chest' && !wasOpen && o.open && Math.random() < 0.2) { var id = TR.decor.randomFound(); TR.addItem(G.p.pack, { id: id, n: 1 }); msg('Tucked in the chest: a ' + I[id].name + '.', 'loot'); }
  return r;
};

/* ================= achievements ================= */
function tot(p) { var b = p.bestiary || {}, n = 0; for (var k in b) n += b[k]; return n; }
var ACH = [
  ['first10', 'First Steps', 'Defeat 10 creatures', function (p) { return tot(p) >= 10; }, 50],
  ['slayer250', 'Monster Slayer', 'Defeat 250 creatures', function (p) { return tot(p) >= 250; }, 300],
  ['fish50', 'Patient Angler', 'Catch 50 fish', function (p) { return (stats().fish || 0) >= 50; }, 150],
  ['logs100', 'Lumberjack', 'Chop 100 logs', function (p) { return (stats().logs || 0) >= 100; }, 150],
  ['ore100', 'Deep Digger', 'Mine 100 ore', function (p) { return (stats().ore || 0) >= 100; }, 150],
  ['herbs50', 'Herbalist', 'Gather 50 herbs', function (p) { return (stats().herbs || 0) >= 50; }, 150],
  ['craft100', 'Busy Hands', 'Craft 100 things', function (p) { return (stats().crafts || 0) >= 100; }, 250],
  ['master', 'Maker\'s Mark', 'Make a masterwork', function (p) { return (stats().masterworks || 0) >= 1; }, 400],
  ['towns', 'Wayfarer', 'Find all four towns', function (p) { return (p.towns || []).length >= 4; }, 200],
  ['explore', 'Explorer', 'Explore 120 corners of the world', function (p) { return (stats().chunks || 0) >= 120; }, 300],
  ['vendors', 'Collector of Odd Shops', 'Meet every far-off vendor', function (p) { return Object.keys(p.metVendors || {}).length >= 4; }, 300],
  ['bosses5', 'Boss Hunter', 'Defeat 5 different dungeon bosses', function (p) { return Object.keys(p.bossKills || {}).length >= 5; }, 400],
  ['worldboss', 'Stormbreaker', 'Help defeat a world boss', function (p) { return (p.wbKills || 0) >= 1; }, 300],
  ['delve10', 'Delver', 'Reach floor 10 of the Endless Delve', function (p) { return (p.delveBest || 0) >= 10; }, 400],
  ['ruins3', 'Ruin Seeker', 'Open 3 ruin vaults', function (p) { return (p.ruinWins || 0) >= 3; }, 300],
  ['garden20', 'Green Thumb', 'Harvest your garden 20 times', function (p) { return (stats().harvests || 0) >= 20; }, 200],
  ['decor8', 'Homemaker', 'Place 8 decorations', function (p) { return (stats().placed || 0) >= 8; }, 200],
  ['cards10', 'Card Shark', 'Win 10 games of Three Crowns', function (p) { return (p.cardWins || 0) >= 10; }, 250],
  ['sea10', 'Sea Legs', 'Defeat 10 sea monsters', function (p) { var b = p.bestiary || {}; return (b.seaserpent || 0) + (b.brinejaw || 0) >= 10; }, 250],
  ['maps5', 'Cartographer', 'Draw 5 maps', function (p) { return (stats().maps || 0) >= 5; }, 200],
  ['pet5', 'Pet Pal', 'Raise a pet to level 5', function (p) { return Object.keys(p.petLv || {}).some(function (k) { return p.petLv[k].lv >= 5; }); }, 250],
  ['story', 'Hero of Thistlereach', 'Finish the story of the Fallen Star', function (p) { return !!(p.story && p.story.step >= 6); }, 500],
  ['invasion', 'Defender', 'Help drive off a town invasion', function (p) { return (p.invWins || 0) >= 1; }, 250],
  ['rich', 'Deep Pockets', 'Have 10,000 gold at once', function (p) { return p.gold >= 10000; }, 500]
];
C.ACH = ACH;
C.achCount = function (p) { return (p.ach || []).length; };
setInterval(function () {
  var p = G.p; if (!p || !G.map) return; p.ach = p.ach || [];
  ACH.forEach(function (a) { if (p.ach.indexOf(a[0]) < 0 && a[3](p)) { p.ach.push(a[0]); p.gold += a[4]; msg('Achievement: ' + a[1] + '! You earn ' + a[4] + ' gold.', 'quest'); TR.ui && TR.ui.toast('Achievement: ' + a[1]); TR.save(); } });
}, 4000);
function achHtml() { var p = G.p, have = p.ach || []; return '<p class="small">' + have.length + ' of ' + ACH.length + ' done. Each one pays a little gold.</p><div class="list">' + ACH.map(function (a) { var ok = have.indexOf(a[0]) >= 0; return '<div class="rec' + (ok ? '' : ' no') + '"><span class="ic">' + (ok ? '🏅' : '⬜') + '</span><div class="grow"><b>' + esc(a[1]) + '</b><br><small class="mut">' + esc(a[2]) + ' · ' + a[4] + ' gold</small></div></div>'; }).join('') + '</div>'; }

/* ================= leaderboards between friends ================= */
function online() { return !!TR.fbURL; }
function req(method, path, body) { return fetch(TR.fbURL + '/tr/in/' + path + '.json', { method: method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }); }
function cid() { var p = G.p; if (!p.cid) p.cid = 'c' + Math.random().toString(36).slice(2, 13); return p.cid; }
function myRow() {
  var p = G.p, top = null; TR.SKILLS.forEach(function (s) { var v = p.skills[s.id] || 0; if (!top || v > top[1]) top = [s.id, v]; });
  var gd = TR.soc && TR.soc.guild && TR.soc.guild();
  return { sk: Math.round(TR.skillTotal()), top: top ? top[0] : '', tv: top ? Math.round(top[1]) : 0, wb: p.wbKills || 0, bo: Object.keys(p.bossKills || {}).reduce(function (s, k) { return s + p.bossKills[k]; }, 0), dl: p.delveBest || 0, ac: (p.ach || []).length, gd: gd ? gd.id : '', gn: gd ? gd.name : '', gold: Math.round(p.gold), ts: Date.now() };
}
function lbWrite() { if (!online() || !G.p) return; req('PUT', 'lb/' + cid(), { f: clean(G.p.name, 30) || 'x', k: 'l', m: JSON.stringify(myRow()) }).catch(function () {}); }
setInterval(lbWrite, 180000); setTimeout(lbWrite, 10000);
function knowPerson(r, c) { if (!/^c[a-z0-9]{6,14}$/.test(c || '') || !G.p) return; var p = G.p; p.knownPeople = p.knownPeople || {}; var k = p.knownPeople[c]; if (!k || k.n !== r.n || Date.now() - k.at > 3600000) { p.knownPeople[c] = { n: r.n, at: Date.now() }; var ks = Object.keys(p.knownPeople); if (ks.length > 40) { ks.sort(function (a, b) { return p.knownPeople[a].at - p.knownPeople[b].at; }); delete p.knownPeople[ks[0]]; } } }
var lb = { rows: null, at: 0, tab: 'sk', busy: false };
function lbLoad() {
  if (!online() || lb.busy) return; lb.busy = true; lbWrite();
  var p = G.p, ids = [cid()].concat(Object.keys(p.knownPeople || {}).filter(function (k) { return k !== cid(); }));
  Promise.all(ids.map(function (c) { return req('GET', 'lb/' + c).then(function (e) { if (!e || typeof e.m !== 'string') return null; var d = JSON.parse(e.m); d.n = clean(e.f, 16) || 'Friend'; d.me = c === cid(); return d; }).catch(function () { return null; }); }))
    .then(function (rows) { lb.rows = rows.filter(Boolean); if (!lb.rows.some(function (r) { return r.me; })) { var me = myRow(); me.n = G.p.name; me.me = true; lb.rows.push(me); } lb.at = Date.now(); }).then(function () { lb.busy = false; dirty(); });
}
function lbHtml() {
  if (!online()) return '<p>Leaderboards need the game\'s online database, which isn\'t set up on this copy of the game.</p>';
  if (!lb.rows || Date.now() - lb.at > 60000) lbLoad();
  var tabs = [['sk', 'Skills'], ['bo', 'Boss helpers'], ['dl', 'Delve'], ['ac', 'Achievements'], ['gd', 'Richest guilds']];
  var h = '<p class="small">You and the friends you have played with. Friends show up here after you\'ve been in a room together.</p><div class="tabs" role="tablist">' + tabs.map(function (t) { return '<button role="tab" aria-selected="' + (lb.tab === t[0]) + '" data-act="lbtab" data-v="' + t[0] + '" data-fk="lb' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
  if (!lb.rows) return h + '<p class="mut">Loading...</p>';
  var rows = lb.rows.slice(), list;
  if (lb.tab === 'gd') {
    var g = {}; rows.forEach(function (r) { if (!r.gd || !r.gn) return; var mm = /^The (\w+) (\w+)$/.exec(r.gn); if (!mm) return; g[r.gd] = g[r.gd] || { n: r.gn, gold: 0, m: 0 }; g[r.gd].gold += Math.max(0, +r.gold || 0); g[r.gd].m++; });
    list = Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.gold - a.gold; });
    return h + (list.length ? '<div class="list">' + list.map(function (q, i) { return '<div class="rec"><span class="ic">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span><div class="grow"><b>' + esc(q.n) + '</b><br><small class="mut">' + q.gold + ' gold between ' + q.m + ' member' + (q.m > 1 ? 's' : '') + ' you know</small></div></div>'; }).join('') + '</div>' : '<p class="mut">No guilds yet among you and your friends.</p>');
  }
  var key = lb.tab, label = { sk: 'skill points', bo: 'boss kills (world bosses count too)', dl: 'deepest floor', ac: 'achievements' }[key];
  rows.sort(function (a, b) { return ((b[key] || 0) + (key === 'bo' ? b.wb || 0 : 0)) - ((a[key] || 0) + (key === 'bo' ? a.wb || 0 : 0)); });
  return h + '<p class="small mut">Ranked by ' + label + '.</p><div class="list">' + rows.map(function (r, i) { var v = (r[key] || 0) + (key === 'bo' ? r.wb || 0 : 0); return '<div class="rec"><span class="ic">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1) + '</span><div class="grow"><b>' + esc(r.n) + (r.me ? ' (you)' : '') + '</b>' + (key === 'sk' && r.top && TR.SKILL[r.top] ? '<br><small class="mut">Best skill: ' + esc(TR.SKILL[r.top].name) + ' ' + r.tv + '</small>' : '') + '</div><b>' + v + '</b></div>'; }).join('') + '</div>';
}

/* ================= hardcore characters ================= */
X.addTitle({ id: 'brave', name: 'Brave Soul', how: 'Reach 300 skill points with a hardcore character', ok: function (p) { return !!p.hardcore && TR.skillTotal() >= 300; } });
X.addTitle({ id: 'undying', name: 'the Undying', how: 'Reach 600 skill points with a hardcore character', ok: function (p) { return !!p.hardcore && TR.skillTotal() >= 600; } });
X.addTitle({ id: 'tamer', name: 'Beast Master', how: 'Raise a pet to level 10', ok: function (p) { return Object.keys(p.petLv || {}).some(function (k) { return p.petLv[k].lv >= 10; }); } });
X.addTitle({ id: 'collector', name: 'Collector', how: 'Earn 15 achievements', ok: function (p) { return (p.ach || []).length >= 15; } });
var baseDeath = TR.ui.showDeath;
TR.ui.showDeath = function () {
  var p = G.p;
  if (p && p.hardcore) {
    p.hcDead = 1; TR.save(); G.noSave = true;
    var d = document.getElementById('death'); if (d) { d.innerHTML = '<div class="tcard"><h1>💀 ' + esc(p.name) + ' has fallen</h1><p>' + esc(p.name) + ' was a hardcore hero with one life. Their story ends here, with ' + Math.round(TR.skillTotal()) + ' skill points.</p><p class="small mut">Their save stays on the title screen as a memorial. You can delete it to free the slot.</p><button class="big" id="hcback">Back to the title screen</button></div>'; d.hidden = false; var bt = document.getElementById('hcback'); bt.onclick = function () { if (TR.net && TR.net.on) try { TR.net.leave(); } catch (x) {} location.reload(); }; setTimeout(function () { bt.focus(); }, 50); }
    return;
  }
  return baseDeath.apply(this, arguments);
};

/* ================= what friends see, and the chained hooks ================= */
(function () {
  var S = TR.soc; if (!S) return;
  var so = S.stateOut; S.stateOut = function () { var o = so(); o.ci = cid(); var w = C.fameWord(G.p); if (w) o.fk = w; if (G.p.hardcore) o.hc = 1; return o; };
  var si = S.stateIn; S.stateIn = function (r, ex) { si(r, ex); if (!ex || typeof ex !== 'object') return; knowPerson(r, ex.ci); if (typeof ex.fk === 'string') { var w = ex.fk.split(' ').filter(function (q) { return FAME_WORDS.indexOf(q) >= 0; }).slice(0, 2).join(' '); if (w) r.ti = w + (r.ti ? ' ' + r.ti : ''); } if (ex.hc) r.ti = (r.ti ? r.ti + ' ' : '') + '❤️'; };
  var bp = S.panel; S.panel = function (c) {
    if (c === 'skillacts') return ['🛠️ Skills to use', skillActsHtml()];
    if (c === 'carto') return ['🗺️ Draw a map', cartoHtml()];
    if (c === 'pets') return ['🐾 Pets', petsHtml()];
    if (c === 'plant') return ['🌱 Plant seeds', plantHtml()];
    if (c === 'decor') return ['🪑 Decorate your home', decorHtml()];
    if (c === 'ach') return ['📕 Achievements', achHtml()];
    if (c === 'lb') return ['🏆 Leaderboards', lbHtml()];
    return bp(c);
  };
  var ba = S.act; S.act = function (a, v, b) {
    if (a === 'skillacts' || a === 'carto' || a === 'pets' || a === 'decor' || a === 'ach' || a === 'lb') { TR.ui.open(a); return 'stop'; }
    if (a === 'mus') { if (v === 'tips') playTips(); else if (v === 'peace') peace(); else if (v === 'discord') { if (needLute() && TR.discord) TR.discord(); } else provoke(); return 'r'; }
    if (a === 'track') { track(v); return 'r'; }
    if (a === 'coat') { coat(); return 'r'; }
    if (a === 'drawmap') { drawMap(+v); rsCache = null; return 'r'; }
    if (a === 'breed') { breed(v); return 'r'; }
    if (a === 'nurse') { nurse(); return 'r'; }
    if (a === 'plant') { plant(v); return 'stop'; }
    if (a === 'decpick') { decSel = decSel === v ? null : v; return 'r'; }
    if (a === 'decput') { decPut(v); return 'r'; }
    if (a === 'lbtab') { lb.tab = v; return 'r'; }
    return ba(a, v, b);
  };
  var be = S.ents; S.ents = function (ents, ts, z, cam, ctx) { be(ents, ts, z, cam, ctx); C.ents(ents, ts, z, cam, ctx); };
  var bm = S.mpExtra; S.mpExtra = function () { return bm() + '<div class="row"><button class="g sm" data-act="lb" data-fk="olb">🏆 Leaderboards</button></div>'; };
})();
// journal buttons for the new books
var baseJournal = X.journalHtml;
X.journalHtml = function () { return '<div class="row"><button class="sm g" data-act="ach" data-fk="jach">📕 Achievements</button><button class="sm g" data-act="pets" data-fk="jpet">🐾 Pets</button><button class="sm g" data-act="lb" data-fk="jlb">🏆 Leaderboards</button><button class="sm g" data-act="skillacts" data-fk="jsk">🛠️ Skills to use</button></div>' + (TR.lands ? TR.lands.repHtml() : '') + C.karmaHtml() + baseJournal(); };
C.status = function () { var p = G.p, o = []; if (p && p.coat) o.push('🧪 Coated'); if (p && p.hire && p.hire.left > 0) o.push('🤝 ' + p.hire.name.split(' ')[0]); return o; };
// karma, fame and pet experience from kills
var baseKill = X.onKill;
X.onKill = function (id, mine) {
  baseKill(id, mine); var p = G.p, Mo = M[id]; if (!p || !Mo) return;
  if (Mo.ag === 0) karma(-0.3); else if (EVIL.test(id) || Mo.inv || Mo.night) karma(0.3);
  if (Mo.boss) fame(Mo.wb ? 30 : 20); else if (Mo.sk >= 70) fame(0.5);
  if (Mo.boss && TROPHY[id] && (Math.random() < 0.5 || !(p.trophyGot || {})[id])) { p.trophyGot = p.trophyGot || {}; p.trophyGot[id] = 1; TR.addItem(p.pack, { id: TROPHY[id], n: 1 }); msg('You earn a ' + I[TROPHY[id]].name + ' to hang in your home!', 'loot'); }
  if (mine) realPets().forEach(function (e) { if (Math.hypot(e.x - p.x, e.y - p.y) < 12) petXp(e, Math.max(2, Math.round(Mo.sk / 4))); });
};
if (TR.lands) { var baseRep = TR.lands.repAdd; TR.lands.repAdd = function (t, n) { baseRep(t, n); if (n >= 20) { karma(3); fame(n >= 50 ? 15 : 5); } }; }
var baseFinish = TR.ui.toast;
})();
// U opens the Skills to use panel
addEventListener('keydown', function (e) { var t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return; if ((e.key === 'u' || e.key === 'U') && window.TR.G.p && !document.body.classList.contains('title') && !(window.TR.ui.isOpen && window.TR.ui.isOpen())) { window.TR.ui.open('skillacts'); e.preventDefault(); } });

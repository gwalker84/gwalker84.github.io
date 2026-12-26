/* Thistlereach: crossbows and special arrows, shadow magic (Shadowcraft), town libraries with lore books,
   the Deep Mine and the cavern realm of Undervale with the city of Lanternhold, the Veterinary skill,
   and bigger ships with crews, silk sails and cargo holds. All names, places and creatures are made up for this game. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, M = TR.MONSTERS, B = TR.B, T = TR.T, X = TR.ex;
var D = TR.deep = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function item(id, o) { o.id = id; I[id] = o; }
function mon(id, o) { o.id = id; M[id] = o; }
function rec(o) { TR.RECIPES.push(o); }
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function rnd(a, b) { return a + Math.random() * (b - a); }
function rint(a, b) { return Math.floor(rnd(a, b + 1)); }
function fx(x, y, c, n) { for (var i = 0; i < (n || 8); i++) G.fx.push({ k: 'pt', x: x, y: y, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3, c: c, life: 0.4 + Math.random() * 0.5, max: 0.9 }); }
function addSkill(o) { if (TR.SKILL[o.id]) return; TR.SKILLS.push(o); TR.SKILL[o.id] = o; }
function known() { var p = G.p; p.known = p.known || { ruin: {}, vendor: {}, wreck: {}, champ: {} }; ['ruin', 'vendor', 'wreck', 'champ'].forEach(function (k) { p.known[k] = p.known[k] || {}; }); return p.known; }
function towns() { return TR.getMap('world').towns || []; }
function addLoot(id, l) { if (M[id]) M[id].loot = (M[id].loot || []).concat([l]); if (M['glow_' + id]) M['glow_' + id].loot = (M['glow_' + id].loot || []).concat([l]); }
// a spot in an open square of cobbles, so that what we put there never blocks a door or a narrow street
function openCobble(m, x, y, wd) {
  for (var yy = y - 1; yy <= y + 1; yy++) for (var xx = x - 1; xx <= x + (wd || 1); xx++) { var j = yy * m.w + xx, o = m.objs[j]; if (m.t[j] !== T.COBBLE || (o && o.solid)) return false; }
  for (var k in m.npcSpots) { var s = m.npcSpots[k]; if (Math.abs(s.x - 0.5 - x) < 2 && Math.abs(s.y - 0.5 - y) < 2) return false; }
  return true;
}
function freeCobble(m, cx, cy, r, open, wd) {
  for (var rr = 0; rr <= r; rr++) for (var y = cy - rr; y <= cy + rr; y++) for (var x = cx - rr; x <= cx + rr; x++) {
    var i = y * m.w + x; if (m.t[i] !== T.COBBLE || m.objs[i]) continue; if (open && !openCobble(m, x, y, wd)) continue;
    var ok = true; for (var k in m.npcSpots) { var s = m.npcSpots[k]; if (Math.abs(s.x - 0.5 - x) < 1.5 && Math.abs(s.y - 0.5 - y) < 1.5) ok = false; } if (ok) return { x: x, y: y };
  }
  return null;
}
TR.NPC_TABS = TR.NPC_TABS || {}; TR.npcTabs = TR.npcTabs || {};

/* ================= archery: crossbows, special arrows, practice targets ================= */
TR.SKILL.bowyery.name = 'Bowcraft and Fletching';
TR.SKILL.bowyery.d = 'Carving bows and crossbows, and fletching arrows and bolts from wood and feathers. Needs a carving knife.';
TR.GEAR.compositebow = { id: 'compositebow', name: 'Composite Bow', slot: 'weapon', kind: 'wood', skill: 'archery', dmg: [9, 16], spd: 2.2, w: 5, cost: 9, req: 40, two: 1, bow: 1, icon: '🏹' };
TR.GEAR.crossbow = { id: 'crossbow', name: 'Crossbow', slot: 'weapon', kind: 'wood', skill: 'archery', dmg: [12, 20], spd: 2.9, w: 7, cost: 8, req: 30, two: 1, bow: 1, xbow: 1, icon: '🏹' };
TR.GEAR.heavyxbow = { id: 'heavyxbow', name: 'Heavy Crossbow', slot: 'weapon', kind: 'wood', skill: 'archery', dmg: [17, 28], spd: 3.5, w: 9, cost: 12, req: 60, two: 1, bow: 1, xbow: 1, icon: '🏹' };
TR.WOODS.forEach(function (w) {
  ['compositebow', 'crossbow', 'heavyxbow'].forEach(function (g) {
    var Gd = TR.GEAR[g], need = [['log_' + w.id, Gd.cost]]; if (Gd.xbow) need.push(['ingot_iron', g === 'heavyxbow' ? 3 : 2]);
    rec({ skill: 'bowyery', cat: 'Bowcraft', mat: w.id, req: Math.min(99, w.req + Gd.req), gear: g, need: need, tool: 'carving_knife' });
  });
});
var AMMO = {
  arrow: { name: 'Arrows', col: '#e8d8b0', d: 'Plain arrows.' },
  arrow_fire: { name: 'Fire Arrows', col: '#ff8a3d', d: 'Burst into flame on a hit for extra damage.' },
  arrow_frost: { name: 'Frost Arrows', col: '#8fd8ff', d: 'Slow the monster they hit.' },
  arrow_pierce: { name: 'Piercing Arrows', col: '#d9e2ea', d: 'Punch through armor for 40% more damage.' },
  bolt: { name: 'Crossbow Bolts', col: '#c9b08a', d: 'Short, heavy bolts. Crossbows need them.' }
};
item('bolt', { name: 'Crossbow Bolt', t: 'ammo', icon: '➶', w: 0.08, v: 2, stack: 1, d: 'Ammunition for crossbows.' });
item('arrow_fire', { name: 'Fire Arrow', t: 'ammo', icon: '🔥', w: 0.05, v: 4, stack: 1, d: 'An arrow wrapped in oily cloth. It bursts into flame when it hits.' });
item('arrow_frost', { name: 'Frost Arrow', t: 'ammo', icon: '❄️', w: 0.05, v: 4, stack: 1, d: 'An arrow tipped with frozen sage. It slows what it hits.' });
item('arrow_pierce', { name: 'Piercing Arrow', t: 'ammo', icon: '➶', w: 0.06, v: 5, stack: 1, d: 'A heavy iron-tipped arrow that punches through armor.' });
rec({ skill: 'bowyery', cat: 'Bowcraft', mat: 'basics', req: 20, out: ['bolt', 12], need: [['log_pine', 1], ['feather', 4]], tool: 'carving_knife', name: 'Crossbow Bolts' });
rec({ skill: 'bowyery', cat: 'Bowcraft', mat: 'basics', req: 35, out: ['arrow_fire', 10], need: [['arrow', 10], ['herb_ashroot', 1], ['cloth', 1]], tool: 'carving_knife', name: 'Fire Arrows' });
rec({ skill: 'bowyery', cat: 'Bowcraft', mat: 'basics', req: 45, out: ['arrow_frost', 10], need: [['arrow', 10], ['herb_bluesage', 1]], tool: 'carving_knife', name: 'Frost Arrows' });
rec({ skill: 'bowyery', cat: 'Bowcraft', mat: 'basics', req: 55, out: ['arrow_pierce', 10], need: [['arrow', 10], ['ingot_iron', 1]], tool: 'carving_knife', name: 'Piercing Arrows' });
if (TR.SHOP.guild) TR.SHOP.guild.push('bolt', 'g:crossbow:pine');
if (TR.SHOP.shop) TR.SHOP.shop.push('bolt');
TR.ammoPick = function (w) {
  var p = G.p, xb = w && w.it && TR.GEAR[w.it.g] && TR.GEAR[w.it.g].xbow;
  if (xb) return 'bolt';
  var q = p.quiver; if (q && q !== 'bolt' && AMMO[q] && TR.count(q) > 0) return q;
  return 'arrow';
};
TR.ammoCol = function (am) { return (AMMO[am] || AMMO.arrow).col; };
var baseOnHit = TR.onHit;
TR.onHit = function (e, w, dmg) {
  if (baseOnHit) baseOnHit.apply(this, arguments);
  var am = G.curAmmo; if (!am || !e || e.hp <= 0) return;
  if (am === 'arrow_fire') { TR.dmgMob(e, rint(5, 10) + Math.floor(TR.skill('bowyery') / 20), G.p, '#ff8a3d'); fx(e.x, e.y - 0.3, '#ff8a3d', 6); }
  else if (am === 'arrow_frost') { e.slowT = 4; fx(e.x, e.y - 0.3, '#8fd8ff', 5); }
  else if (am === 'arrow_pierce' && dmg) TR.dmgMob(e, Math.max(1, Math.round(dmg * 0.4)), G.p, '#d9e2ea');
};
D.quiverHtml = function () {
  var p = G.p, h = '<p class="small">Pick which arrows your bow shoots. Crossbows always shoot bolts. When your pick runs out, you go back to plain arrows.</p><div class="list">';
  ['arrow', 'arrow_fire', 'arrow_frost', 'arrow_pierce', 'bolt'].forEach(function (k) {
    var on = (p.quiver || 'arrow') === k || (k === 'bolt'), n = TR.count(k);
    h += '<div class="rec"><span class="ic">' + I[k].icon + '</span><div class="grow"><b>' + AMMO[k].name + '</b> <small class="mut">×' + n + '</small><br><small class="mut">' + AMMO[k].d + '</small></div>' + (k === 'bolt' ? '' : ((p.quiver || 'arrow') === k ? '<span class="good small">In use</span>' : '<button class="sm" data-act="quiv" data-v="' + k + '" data-fk="qv' + k + '"' + (n ? '' : ' disabled') + '>Use these</button>')) + '</div>';
    void on;
  });
  return h + '</div>';
};
// practice targets in towns train Archery up to 45 without using arrows
var buttCd = 0;
function shootButte() {
  var p = G.p, w = TR.weapon(); if (!w.s.bow) { msg('An archery target. Hold a bow or crossbow to practice on it.', 'info'); return; }
  if (Date.now() < buttCd) return; buttCd = Date.now() + 1500;
  var s = TR.skill('archery'), ok = Math.random() < clamp(0.4 + s / 100, 0.4, 0.95); TR.sfx('bow');
  if (s < 45) TR.gain('archery', 20, ok); else if (Math.random() < 0.2) msg('You have learned all a practice target can teach you. Monsters will teach you more.', 'info');
  msg(ok ? (Math.random() < 0.25 ? 'Bullseye!' : 'You hit the target.') : 'You miss the target. You pull the arrow back out of the hay.', 'info');
}

/* ================= shadow magic ================= */
addSkill({ id: 'shadowcraft', name: 'Shadowcraft', cat: 'Combat', stat: 'int', icon: '🌑', d: 'Casting shadow spells from a Shadow Tome, with reagents like grave dust and bat wings. Hespera in Greyfell teaches it.' });
item('shadow_tome', { name: 'Shadow Tome', t: 'use', icon: '📕', w: 1, v: 250, stack: 1, d: 'A black book of shadow spells. Open it from your pack to cast them. Needs Shadowcraft.' });
item('grave_dust', { name: 'Grave Dust', t: 'reag', icon: '⚱️', w: 0.1, v: 8, stack: 1, d: 'Gray dust from old bones. A shadow reagent.' });
item('bat_wing', { name: 'Bat Wing', t: 'reag', icon: '🦇', w: 0.05, v: 6, stack: 1, d: 'A leathery wing. A shadow reagent.' });
item('shadow_pearl', { name: 'Shadow Pearl', t: 'reag', icon: '⚫', w: 0.05, v: 60, stack: 1, d: 'A pearl as dark as a moonless night. A rare shadow reagent.' });
item('herb_glowcap', { name: 'Glowcap', t: 'reag', icon: '🍄', w: 0.1, v: 15, stack: 1, d: 'A mushroom that glows blue. It only grows deep under the ground. A shadow reagent.' });
TR.PLANTS.glowcap = { name: 'Glowcap', item: 'herb_glowcap', req: 40, n: [1, 2], col: '#7dfcff' };
addLoot('skeleton', ['grave_dust', 0.5, 1, 2]); addLoot('bat', ['bat_wing', 0.6, 1, 2]); addLoot('wisp', ['shadow_pearl', 0.06, 1, 1]);
var SH = [
  { id: 'sh_wither', name: 'Wither', req: 0, mana: 6, icon: '🟣', kind: 'bolt', dmg: [5, 10], col: '#a67aff', d: 'A dart of shadow at your target.' },
  { id: 'sh_drain', name: 'Life Drain', req: 20, mana: 12, icon: '🩸', kind: 'bolt', dmg: [9, 15], drain: 0.5, col: '#c04aff', reag: ['bat_wing', 1], d: 'Steals health: you heal half the damage it does. Uses 1 Bat Wing.' },
  { id: 'sh_bones', name: 'Raise Bones', req: 35, mana: 22, icon: '💀', kind: 'summon', mob: 'sh_skel', time: 60, reag: ['grave_dust', 2], d: 'A skeleton helper fights beside you for 60 seconds. Uses 2 Grave Dust.' },
  { id: 'sh_dread', name: 'Dread', req: 50, mana: 18, icon: '😨', kind: 'dread', reag: ['grave_dust', 1], d: 'Monsters near you panic, slow down and stop chasing you. Uses 1 Grave Dust.' },
  { id: 'sh_step', name: 'Shadow Step', req: 60, mana: 16, icon: '👣', kind: 'step', reag: ['bat_wing', 1], d: 'You vanish and reappear a few steps away, the way you are facing. Uses 1 Bat Wing.' },
  { id: 'sh_swarm', name: 'Grave Swarm', req: 75, mana: 32, icon: '🌀', kind: 'swarm', dmg: [16, 26], reag: ['herb_glowcap', 1], d: 'Shadows tear at every monster near you, and you heal a little for each one. Uses 1 Glowcap.' },
  { id: 'sh_lord', name: 'Bone Lord', req: 90, mana: 45, icon: '👑', kind: 'summon', mob: 'sh_lord', time: 90, reag: ['shadow_pearl', 1], d: 'A great armored skeleton fights for you for 90 seconds. Uses 1 Shadow Pearl.' }
];
SH.forEach(function (S) { S.shadow = 1; TR.SPELL[S.id] = S; });
mon('sh_skel', { summoned: 1, name: 'Bone Servant', hp: 90, dmg: [7, 13], arm: 8, sk: 50, spd: 3.4, atk: 1.8, ag: 0, shape: 'skeleton', c1: '#d8d0ff', c2: '#7a5aff', size: 0.85 });
mon('sh_lord', { summoned: 1, name: 'Bone Lord', hp: 320, dmg: [16, 26], arm: 20, sk: 80, spd: 3.4, atk: 2.0, ag: 0, shape: 'skeleton', c1: '#b8b0e8', c2: '#ffd34d', size: 1.25 });
D.SH = SH;
var baseBring = TR.bringPets;
TR.bringPets = function (list) { var l = (list || (G.p && G.p.pets) || []).filter(function (q) { return !/^sh_/.test(q.id); }); return baseBring.call(this, l); };
setInterval(function () { var p = G.p; if (p && p.pets) p.pets = p.pets.filter(function (q) { return !/^sh_/.test(q.id); }); }, 1000);
function hasTome() { return TR.count('shadow_tome') > 0; }
function summon(S) {
  var p = G.p; G.map.mobs = G.map.mobs.filter(function (e) { return !(e.summoned && e.id === S.mob); });
  var e = TR.spawnMob(G.map, S.mob, p.x + 0.9, p.y + 0.5); if (TR.solidAt(G.map, Math.floor(e.x), Math.floor(e.y))) { e.x = p.x; e.y = p.y; }
  e.pet = true; e.summoned = true; e.petName = M[S.mob].name; e.st = 'pet'; e.max = e.hp = Math.round(M[S.mob].hp * (1 + TR.skill('shadowcraft') / 200)); e.foe = null; e.until = Date.now() + S.time * 1000;
  fx(e.x, e.y, '#a67aff', 14); msg(e.petName + ' rises to fight for you.', 'info');
}
var baseCast = TR.cast;
TR.cast = function (id) {
  var S = TR.SPELL[id]; if (!S || !S.shadow) return baseCast.apply(this, arguments);
  var p = G.p; if (p.dead) return;
  if (!hasTome()) { msg('You need a Shadow Tome to cast ' + S.name + '. Hespera in Greyfell sells them.', 'warn'); return; }
  var sk = TR.skill('shadowcraft'); if (sk < S.req) { msg('You need ' + S.req + ' Shadowcraft to cast ' + S.name + '.', 'warn'); return; }
  if (p.castCd > G.now + 5) p.castCd = 0; if (p.castCd > G.now) return;
  if (TR.adv && p.hidden) TR.adv.reveal('Casting a spell shows where you are.');
  if (p.act && p.act.kind === 'meditate') p.act = null;
  if (p.mana < S.mana) { msg('Not enough mana for ' + S.name + '.', 'warn'); return; }
  if (S.reag && TR.count(S.reag[0]) < S.reag[1]) { msg(S.name + ' needs ' + S.reag[1] + ' ' + I[S.reag[0]].name + '.', 'warn'); return; }
  var tgt = null, fight = S.kind === 'bolt' || S.kind === 'swarm' || S.kind === 'summon' || S.kind === 'dread';
  if (fight && G.inTown && G.map.kind === 'world') { msg('No fighting inside town.', 'warn'); return; }
  if (S.kind === 'bolt') {
    tgt = G.target && G.target.hp > 0 && !G.target.pet && dist(G.target, p) < 9 ? G.target : null;
    if (!tgt) { var bd = 9; G.map.mobs.forEach(function (e) { if (e.hp > 0 && !e.pet && TR.hostile(e) && dist(e, p) < bd && TR.lineClear(G.map, p, e)) { bd = dist(e, p); tgt = e; } }); }
    if (!tgt) { msg('No target in range for ' + S.name + '.', 'warn'); return; }
    if (!TR.lineClear(G.map, p, tgt)) { msg('You cannot see your target.', 'warn'); return; }
    G.target = tgt;
  }
  p.castCd = G.now + 1.1;
  var ok = Math.random() < clamp((sk - S.req + 30) / 40, 0.5, 1); TR.gain('shadowcraft', S.req + 20, ok);
  if (!ok) { p.mana -= Math.ceil(S.mana / 2); msg('The shadows slip away. The spell fizzles.', 'info'); TR.sfx('fail'); return; }
  p.mana -= S.mana; if (S.reag) TR.take(S.reag[0], S.reag[1]); TR.sfx('spell');
  var sp = 1 + sk / 150;
  if (S.kind === 'bolt') G.proj.push({ x: p.x, y: p.y - 0.4, tx: tgt, sp: 11, c: S.col, kind: 'spell', life: 2, dmg: Math.round(rnd(S.dmg[0], S.dmg[1]) * sp), drain: S.drain, dark: 1 });
  else if (S.kind === 'summon') summon(S);
  else if (S.kind === 'dread') { var n = 0; G.map.mobs.forEach(function (e) { if (e.hp > 0 && !e.pet && TR.hostile(e) && !e.M.boss && dist(e, p) < 5) { e.slowT = 6; e.st = 'return'; e.angry = false; e.path = null; n++; fx(e.x, e.y - 0.4, '#a67aff', 4); } }); G.fx.push({ k: 'ring', x: p.x, y: p.y, r: 5, life: 0.6, max: 0.6, c: 'rgba(160,110,255,' }); msg(n ? 'Dread grips ' + n + ' monster' + (n > 1 ? 's' : '') + '. They back away.' : 'Nothing near you is afraid.', 'info'); }
  else if (S.kind === 'step') { var dx = p.dir < 0 ? -1 : 1, dy = p.back ? -1 : 0, best = null; for (var d = 6; d >= 2 && !best; d--) { var tx = p.x + dx * d, ty = p.y + dy * d * 0.8; if (!TR.solidAt(G.map, Math.floor(tx), Math.floor(ty))) best = { x: tx, y: ty }; } if (best) { fx(p.x, p.y - 0.4, '#5a3a8a', 12); p.x = best.x; p.y = best.y; p.path = null; p.engage = null; G.lastTile = -1; fx(p.x, p.y - 0.4, '#a67aff', 12); } else msg('There is no room to step there.', 'info'); }
  else if (S.kind === 'swarm') { var hit = 0; G.fx.push({ k: 'ring', x: p.x, y: p.y, r: 4, life: 0.5, max: 0.5, c: 'rgba(150,80,255,' }); G.map.mobs.slice().forEach(function (e) { if (e.hp > 0 && !e.pet && TR.hostile(e) && dist(e, p) < 4) { hit++; fx(e.x, e.y, '#c04aff', 5); TR.dmgMob(e, Math.round(rnd(S.dmg[0], S.dmg[1]) * sp * (1 - e.M.arm / (e.M.arm + 120))), p, '#d0b0ff'); } }); if (hit) TR.healP(hit * 6); }
  TR.ui && TR.ui.dirty();
};
D.tomeHtml = function () {
  var s = TR.skill('shadowcraft'), h = '<p class="small">Your Shadowcraft: <b>' + (Math.round(s * 10) / 10) + '</b>. Shadow spells grow stronger as your skill grows. Hespera in Greyfell sells reagents and teaches the basics.</p><div class="list">';
  SH.forEach(function (S) {
    var ok = s >= S.req;
    h += '<div class="rec' + (ok ? '' : ' no') + '"><span class="ic">' + S.icon + '</span><div class="grow"><b>' + S.name + '</b> <small class="mut">needs ' + S.req + ' · ' + S.mana + ' mana</small><br><small>' + esc(S.d) + (S.reag ? ' You have ' + TR.count(S.reag[0]) + '.' : '') + '</small></div><div class="col"><button class="sm" data-act="cast" data-v="' + S.id + '" data-fk="sc' + S.id + '"' + (ok ? '' : ' disabled') + '>Cast</button><button class="sm g" data-act="hotspell" data-v="' + S.id + '" data-fk="sh' + S.id + '">Hotbar</button></div></div>';
  });
  return h + '</div>';
};
var HESPERA = { id: 'hespera', name: 'Hespera the Duskreader', role: 'shadow', town: 'greyfell', col: '#2a1a3a', hat: '#a67aff', greet: 'Shadow is only the other half of light. Want to learn to use it?' };
TR.NPCS.push(HESPERA);
TR.SHOP.shadow = ['shadow_tome', 'grave_dust', 'bat_wing', 'shadow_pearl'];
TR.NPC_TABS.shadow = [['shlearn', 'Learn'], ['buy', 'Buy'], ['sell', 'Sell']];
TR.npcTabs.shlearn = function () {
  var p = G.p, s = p.skills.shadowcraft || 0;
  var h = '<p>Shadowcraft is its own kind of magic. You cast from a Shadow Tome, and each spell beyond the first needs reagents: grave dust from skeletons, bat wings from cave bats, glowcaps from deep under the ground, and rare shadow pearls.</p>';
  h += '<p class="small">Your Shadowcraft: <b>' + (Math.round(s * 10) / 10) + '</b>.</p>';
  if (s < 20) h += '<div class="row"><button data-act="shtrain" data-fk="sht"' + (p.gold < 200 ? ' disabled' : '') + '>Train up to 20 for 200 gold</button></div>';
  return h;
};

/* ================= libraries and lore books ================= */
var BOOKS = [
  { id: 'b_found', town: 'thistle', title: 'The Founding of Thistlereach', text: ['Long ago, wandering herders stopped where the thistles grew tall and the river ran clear. They built a well, then a wall, then a town.', 'Old Guildmaster Pell\'s great-grandmother is said to have laid the first stone of the guild hall. The people of Thistlereach still say a thistle is hard to pick but easy to love.'] },
  { id: 'b_star', town: 'thistle', title: 'Notes on Falling Stars', text: ['Real falling stars are not stars at all. They are bits of rock and metal from space that burn up as they rush through the air.', 'Archivist Mirelle\'s notes say some of ours did not burn up. Where they landed, the ground turned to glassy craters far to the southeast.'] },
  { id: 'b_crypt', town: 'thistle', title: 'Under the Old Crypt', text: ['The miners of the old days dug too deep beneath the hills. They broke into caves so big that their lanterns could not light the far walls.', 'They sealed most of the tunnels, but one shaft they kept: the Deep Mine, far out in the hills. They say it still leads down to the lost city of Lanternhold.'], reveal: 'deepmine' },
  { id: 'b_amber', town: 'amber', title: 'Trees That Remember', text: ['The rangers of Ambergate say the oldest trees in Amberwood are older than any town. Some real trees, like bristlecone pines, live for more than four thousand years.', 'Hunters say an old trader lives deep in the swamp woods and sells seeds that grow nowhere else.'], reveal: 'vendor0' },
  { id: 'b_gates', town: 'amber', title: 'The Moongates', text: ['No one knows who raised the moongates. The stones are older than the towns that grew up around them.', 'Three gates stand far from any town: one in the frozen north, one in the swamps, and one in the ash lands. Touch each one, and it will remember you.'] },
  { id: 'b_ruins', town: 'amber', title: 'Ruins in the Woods', text: ['Before the towns, a people we call the Old Builders lived here. They left stone vaults hidden in the forests, hills and dunes.', 'They locked their vaults with levers and rune stones. Read the words carved on the door. They always tell you the answer.'], reveal: 'ruin0' },
  { id: 'b_sand', town: 'dunmere', title: 'Life in the Dunes', text: ['In real deserts, many animals sleep in burrows during the hot day and come out in the cool night. Plants store water in thick stems and leaves.', 'The sandseers of Dunmere say a wandering trader camps among the dunes, selling treasures from far away.'], reveal: 'vendor1' },
  { id: 'b_ores', town: 'dunmere', title: 'Metals of Many Colors', text: ['Smiths prize five rare metals, each found in only one kind of land: rose copper in the hills, duskiron on the moors, sungold in the desert, verdite in the swamps and starsilver in the snow.', 'Look for rocks that glitter with colored crystals. Gear made from these metals keeps its color.'], reveal: 'veins' },
  { id: 'b_sea', town: 'dunmere', title: 'Ships Beneath the Waves', text: ['Many ships have sunk off our coasts in storms. Sailors say you can see bubbles rising where a wreck lies below.', 'The deepest part of the sea is home to the Kraken. Real giant squid do exist, and the biggest ever found was about as long as a school bus.'], reveal: 'wreck0' },
  { id: 'b_moor', town: 'greyfell', title: 'The Barrows of Greyfell', text: ['The moors around Greyfell are full of old burial mounds called barrows. Real barrows were built thousands of years ago in many parts of the world.', 'Barrow-warden Tove warns of cursed altars out on the moors. Touch one only if you are ready for a long fight.'], reveal: 'champ0' },
  { id: 'b_shadow', town: 'greyfell', title: 'On Shadow and Light', text: ['A shadow forms wherever something blocks light. Without light, there would be no shadows at all.', 'Hespera the Duskreader teaches that shadow magic is not evil. It is simply the other half of light, and like any tool, it can be used well or badly.'] },
  { id: 'b_deep', town: 'greyfell', title: 'The Lanterns Below', text: ['Far below the world lies Undervale, a cavern realm lit by glowing mushrooms and crystals. In the middle stands Lanternhold, a walled city of miners and traders.', 'Real caves can glow too. In some caves in New Zealand, tiny glowworms light the ceilings like a sky full of stars.'], reveal: 'deepmine' }
];
D.BOOKS = BOOKS;
function lore() { var p = G.p; p.lore = p.lore || {}; return p.lore; }
var curLib = 'thistle', curBook = null;
function revealFor(b) {
  var w = TR.getMap('world'), r = b.reveal; if (!r) return '';
  if (r === 'deepmine') { G.p.knowDeep = 1; return 'The Deep Mine is now marked on your map.'; }
  if (r === 'veins') { var p = G.p; p.veins = p.veins || {}; p.veins.seen = p.veins.seen || {}; var got = {}; (w.cveins || []).forEach(function (c, i) { if (!got[c.metal]) { got[c.metal] = 1; p.veins.seen[i] = 1; } }); return 'One vein of each colored metal is now marked on your map.'; }
  var m = /^(vendor|ruin|wreck|champ)(\d)$/.exec(r); if (!m) return '';
  var list = { vendor: w.farVendors, ruin: w.ruins, wreck: w.wrecks, champ: w.altars }[m[1]]; if (!list || !list[+m[2]]) return '';
  known()[m[1]][+m[2]] = 1; return 'A place from this book is now marked on your map.';
}
D.libHtml = function () {
  var tn = (towns().filter(function (t) { return t.id === curLib; })[0] || {}).name || 'Thistlereach', L = lore(), mine = BOOKS.filter(function (b) { return b.town === curLib; });
  if (curBook) {
    var b = BOOKS.filter(function (x) { return x.id === curBook; })[0];
    if (b) return '<h3>' + esc(b.title) + '</h3>' + b.text.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + (b.reveal ? '<p class="small good">' + esc(L[b.id + '_r'] || '') + '</p>' : '') + '<div class="row"><button class="g" data-act="libback" data-fk="lbk">Back to the shelf</button></div>';
  }
  var n = Object.keys(L).filter(function (k) { return !/_r$/.test(k); }).length;
  var h = '<p class="small">The ' + esc(tn) + ' library has ' + mine.length + ' books. You have read <b>' + n + '</b> of the ' + BOOKS.length + ' books in all four towns. Some of them point to hidden places.</p><div class="list">';
  mine.forEach(function (b) { h += '<div class="rec"><span class="ic">' + (L[b.id] ? '📖' : '📘') + '</span><div class="grow"><b>' + esc(b.title) + '</b><br><small class="mut">' + (L[b.id] ? 'Read' : 'Not read yet') + '</small></div><button class="sm" data-act="libread" data-v="' + b.id + '" data-fk="lr' + b.id + '">Read</button></div>'; });
  return h + '</div>';
};
function readBook(id) {
  var b = BOOKS.filter(function (x) { return x.id === id; })[0]; if (!b) return; var L = lore(), first = !L[b.id];
  L[b.id] = 1; curBook = id;
  if (first) { var r = revealFor(b); if (r) { L[b.id + '_r'] = r; msg(r, 'quest'); } TR.save && TR.save(); }
}
if (TR.crafts && TR.crafts.ACH) TR.crafts.ACH.push(
  ['bookworm', 'Bookworm', 'Read all 12 library books', function (p) { return BOOKS.every(function (b) { return p.lore && p.lore[b.id]; }); }, 300],
  ['deepdelver', 'Lantern Seeker', 'Reach Lanternhold in Undervale', function (p) { return !!p.uwSeen; }, 300],
  ['shadow50', 'Shadow Student', 'Reach 50 Shadowcraft', function (p) { return (p.skills.shadowcraft || 0) >= 50; }, 200]
);

/* ================= the Deep Mine and Undervale ================= */
TR.DUNGEONS.push({ id: 'deepmine', name: 'The Deep Mine', level: 'Master', theme: 'grotto', mobs: [['golem', 3], ['beetle', 3], ['bat', 2], ['dv_lurker', 2]], ores: ['titanium', 'emberite'], boss: 'golem', tier: 4 });
var UV = { name: 'Undervale', noFloors: 1 };
mon('dv_lurker', { name: 'Cave Lurker', hp: 120, dmg: [10, 17], arm: 12, sk: 70, spd: 2.4, atk: 2.0, ag: 7, loot: [['shadow_pearl', 0.08, 1, 1], ['grave_dust', 0.3, 1, 2]], gold: [20, 45], shape: 'crawler', c1: '#4a4a5a', c2: '#9be8ff', size: 0.95, chest: 0.05 });
mon('dv_wraith', { name: 'Lantern Wraith', hp: 105, dmg: [12, 19], arm: 6, sk: 75, spd: 2.7, atk: 2.2, ag: 8, loot: [['shadow_pearl', 0.15, 1, 1], ['glowdust', 0.4, 1, 2]], gold: [24, 50], shape: 'wisp', c1: '#7a5aff', c2: '#ffe9a8', size: 0.9, chest: 0.05 });
mon('dv_troll', { name: 'Deep Troll', hp: 230, dmg: [16, 26], arm: 16, sk: 80, spd: 2.0, atk: 2.6, ag: 6, loot: [['ore_gloomsteel', 0.4, 1, 3], ['hide', 0.6, 1, 3]], gold: [30, 70], shape: 'troll', c1: '#5a6a6a', c2: '#9bd0c0', size: 1.1, chest: 0.07 });
mon('dv_beetle', { name: 'Glimmer Beetle', hp: 150, dmg: [12, 20], arm: 24, sk: 77, spd: 1.9, atk: 2.2, ag: 6, loot: [['ore_gloomsteel', 0.5, 1, 2], ['gem_amethyst', 0.1, 1, 1]], gold: [20, 50], shape: 'beetle', c1: '#5a3a8a', c2: '#d8b8ff', size: 0.95, chest: 0.06 });
mon('dv_serpent', { name: 'Stone Serpent', hp: 170, dmg: [14, 22], arm: 14, sk: 78, spd: 2.3, atk: 2.0, ag: 7, loot: [['gem_sapphire', 0.1, 1, 1]], gold: [26, 55], shape: 'serpent', c1: '#6a6a72', c2: '#c8c0a0', size: 1.1, chest: 0.06 });
mon('dv_tyrant', { boss: 1, unique: 'u_deepcrown', tier: 5, name: 'The Gloom Tyrant', hp: 2600, dmg: [24, 38], arm: 26, sk: 92, spd: 1.8, atk: 2.4, ag: 9, summon: 'dv_lurker', loot: [['ore_gloomsteel', 1, 4, 8], ['shadow_pearl', 1, 2, 4], ['gem_ruby', 0.8, 1, 3]], gold: [400, 800], shape: 'golem', c1: '#2a2a3a', c2: '#7dfcff', size: 1.6 });
TR.UNIQUES.u_deepcrown = { base: 'helm', mat: 'gloomsteel', name: 'Crown of the Deep', mods: { armp: 40, int: 12, spell: 20, hp: 25 }, d: 'Blue light glows inside its stones.' };
['dv_lurker', 'dv_wraith', 'dv_troll', 'dv_beetle', 'dv_serpent'].forEach(function (k) { if (TR.trv && TR.trv.makeGlow) TR.trv.makeGlow(k); });
if (TR.trv && TR.trv.addMetal) TR.trv.addMetal({ id: 'gloomsteel', name: 'Gloomsteel', req: 80, mult: 2.3, col: '#5a6b9a', v: 75, biome: -1, w: ['dmgp', 12], a: ['armp', 18], fact: 'Gloomsteel is made up. Real caves can be huge: Mammoth Cave in Kentucky has more than 400 miles of passages.' });
var UV_NPCS = [
  { id: 'uw_bank', name: 'Banker Ostra', role: 'bank', col: '#3a4a6a', hat: '#ffd34d', greet: 'Your bank box is the same one you use up top. We share the ledgers.' },
  { id: 'uw_heal', name: 'Healer Lume', role: 'healer', col: '#e8e0f0', hat: '#7dfcff', greet: 'Down here, a little light goes a long way. So does a bandage.' },
  { id: 'uw_smith', name: 'Brannoc the Deepsmith', role: 'smith', col: '#4a3a2a', hat: '#5a6b9a', greet: 'Gloomsteel is the finest metal there is. Bring me some and I\'ll show you.' },
  { id: 'uw_trade', name: 'Vix the Lantern Trader', role: 'deepmarket', col: '#2a5a5a', hat: '#ffe9a8', greet: 'Everything here was carried down a very long ladder. Prices are fair, I promise.' }
];
TR.SHOP.deepmarket = ['herb_glowcap', 'shadow_pearl', 'grave_dust', 'arrow_fire', 'arrow_frost', 'arrow_pierce', 'bolt', 'pot_greatheal', 'rune_blank', 'bandage'];
D.UV_NPCS = UV_NPCS;
function makeUnder() {
  var W = 128, H = 128, m = { id: 'deepmine-3', w: W, h: H, kind: 'grotto', t: new Uint8Array(W * H), b: new Uint8Array(W * H), objs: {}, mobs: [], theme: 'grotto' };
  var Dd = TR.DUNGEONS.filter(function (d) { return d.id === 'deepmine'; })[0];
  m.dun = Object.assign({}, Dd, UV); m.floor = 3; m.ores = ['titanium', 'gloomsteel', 'emberite']; m.under = 1;
  var R = TR.rng(91919), i, x, y;
  var wall = new Uint8Array(W * H); for (i = 0; i < W * H; i++) { x = i % W; y = Math.floor(i / W); wall[i] = (x < 2 || y < 2 || x >= W - 2 || y >= H - 2 || R() < 0.45) ? 1 : 0; }
  for (var it = 0; it < 5; it++) { var nw = new Uint8Array(W * H); for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var c = 0; for (var yy = -1; yy <= 1; yy++) for (var xx = -1; xx <= 1; xx++) { var ax = x + xx, ay = y + yy; if (ax < 0 || ay < 0 || ax >= W || ay >= H || wall[ay * W + ax]) c++; } nw[y * W + x] = (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) ? 1 : c >= 5 ? 1 : 0; } wall = nw; }
  // the city of Lanternhold in the middle
  var C = { x: Math.floor(W / 2) - 13, y: Math.floor(H / 2) - 9, w: 26, h: 18 };
  for (y = C.y - 4; y < C.y + C.h + 4; y++) for (x = C.x - 4; x < C.x + C.w + 4; x++) wall[y * W + x] = 0;
  // wide tunnels out from the city gates so the caves all join up
  function tunnel(x0, y0, dx, dy, len) { var cx = x0, cy = y0; for (var s = 0; s < len; s++) { for (var a = -1; a <= 1; a++) for (var b2 = -1; b2 <= 1; b2++) { var tx = Math.round(cx) + a, ty = Math.round(cy) + b2; if (tx > 2 && ty > 2 && tx < W - 3 && ty < H - 3) wall[ty * W + tx] = 0; } cx += dx + (R() - 0.5) * 0.9; cy += dy + (R() - 0.5) * 0.9; } }
  tunnel(C.x + C.w / 2, C.y, 0, -1, 55); tunnel(C.x + C.w / 2, C.y + C.h, 0, 1, 55); tunnel(C.x, C.y + C.h / 2, -1, 0, 55); tunnel(C.x + C.w, C.y + C.h / 2, 1, 0, 55);
  tunnel(C.x, C.y, -0.7, -0.7, 45); tunnel(C.x + C.w, C.y + C.h, 0.7, 0.7, 45); tunnel(C.x + C.w, C.y, 0.7, -0.7, 45); tunnel(C.x, C.y + C.h, -0.7, 0.7, 45);
  for (i = 0; i < W * H; i++) m.t[i] = wall[i] ? T.CWALL : T.CFLOOR;
  // keep only the caves joined to the city
  var dd = TR.bfs(m, C.x + 13, C.y + 9, 99999);
  for (i = 0; i < W * H; i++) if (m.t[i] === T.CFLOOR && dd[i] < 0) m.t[i] = T.CWALL;
  for (y = C.y; y < C.y + C.h; y++) for (x = C.x; x < C.x + C.w; x++) {
    var edge = x === C.x || y === C.y || x === C.x + C.w - 1 || y === C.y + C.h - 1, gate = (Math.abs(x - (C.x + 13)) <= 1 && (y === C.y || y === C.y + C.h - 1)) || (Math.abs(y - (C.y + 9)) <= 1 && (x === C.x || x === C.x + C.w - 1));
    m.t[y * W + x] = edge && !gate ? T.WALL : T.COBBLE;
  }
  m.safe = { x: C.x, y: C.y, w: C.w, h: C.h }; m.city = C;
  // stairs back up, inside the city
  m.up = { x: C.x + 3, y: C.y + 2 }; m.t[m.up.y * W + m.up.x] = T.UP; m.objs[m.up.y * W + m.up.x] = { k: 'stairs', dir: -1, name: 'Ladder up to the Deep Mine' };
  m.start = { x: m.up.x + 0.5, y: m.up.y + 1.5 };
  // lamps, a fountain and NPCs
  [[2, 6], [23, 6], [2, 12], [23, 12], [8, 2], [17, 2], [8, 15], [17, 15], [12, 5], [14, 13], [5, 9], [21, 9], [10, 9], [16, 9]].forEach(function (q) { m.objs[(C.y + q[1]) * W + C.x + q[0]] = { k: 'lamp', solid: 1, name: 'Lantern' }; });
  m.objs[(C.y + 9) * W + C.x + 13] = { k: 'well', solid: 1, name: 'Lantern fountain' };
  m.npcSpots = {}; var spots = [[7, 5], [19, 5], [7, 13], [19, 13]];
  m.npcs = UV_NPCS.map(function (d, k) { var s = { x: C.x + spots[k][0] + 0.5, y: C.y + spots[k][1] + 0.5 }; return { def: d, x: s.x, y: s.y, sx: s.x, sy: s.y, dir: 1, step: 0, wt: 3 }; });
  // monsters: stronger the farther from the city
  var dc = TR.bfs(m, C.x + 13, C.y + 9, 99999), floors = [];
  for (i = 0; i < W * H; i++) if (m.t[i] === T.CFLOOR && dc[i] > 16) floors.push(i);
  floors.sort(function (a, b) { return TR.hash(a % W, Math.floor(a / W), 77) - TR.hash(b % W, Math.floor(b / W), 77); });
  var far = floors.slice().sort(function (a, b) { return dc[b] - dc[a]; })[0];
  m.spawns = []; var used = [];
  floors.forEach(function (fi) {
    if (m.spawns.length >= 120) return; var fx0 = fi % W, fy0 = Math.floor(fi / W);
    if (used.some(function (u) { return Math.abs(u[0] - fx0) < 6 && Math.abs(u[1] - fy0) < 6; })) return; used.push([fx0, fy0]);
    var dcv = dc[fi], pool = dcv < 35 ? ['dv_lurker', 'dv_beetle', 'dv_lurker'] : dcv < 60 ? ['dv_lurker', 'dv_wraith', 'dv_beetle', 'dv_serpent'] : ['dv_troll', 'dv_wraith', 'dv_serpent', 'dv_beetle'];
    var n = 1 + (R() < 0.45 ? 1 : 0); for (var k2 = 0; k2 < n; k2++) m.spawns.push({ id: pool[Math.floor(R() * pool.length)], x: fx0 + 0.5 + k2 * 0.7, y: fy0 + 0.5 });
  });
  // the Gloom Tyrant in the farthest cave, with a big chest
  var bx = far % W, by = Math.floor(far / W); m.boss = { x: bx + 0.5, y: by + 0.5, id: 'dv_tyrant' }; m.spawns = m.spawns.filter(function (s) { return Math.hypot(s.x - bx, s.y - by) > 8; }); m.spawns.push({ id: 'dv_tyrant', x: bx + 0.5, y: by + 0.5, boss: 1 });
  var put = function (cx, cy, o, r) { for (var rr = 0; rr <= (r || 3); rr++) for (var yy = cy - rr; yy <= cy + rr; yy++) for (var xx = cx - rr; xx <= cx + rr; xx++) { var j = yy * W + xx; if (m.t[j] === T.CFLOOR && !m.objs[j]) { m.objs[j] = o; return true; } } return false; };
  put(bx + 2, by, { k: 'chest', solid: 1, tier: 6, big: 1, name: 'The Tyrant\'s hoard' });
  // chests, glowing crystals, glowcaps and bones
  floors.forEach(function (fi, k3) {
    var fx1 = fi % W, fy1 = Math.floor(fi / W), h0 = TR.hash(fx1, fy1, 31);
    if (m.objs[fi]) return;
    if (k3 % 700 === 3) m.objs[fi] = { k: 'chest', solid: 1, tier: dc[fi] > 50 ? 5 : 4, name: 'Old miner\'s chest' };
    else if (h0 < 0.018) m.objs[fi] = { k: 'crystal', solid: 1, name: 'Glowing crystal' };
    else if (h0 < 0.026) m.objs[fi] = { k: 'plant', p: 'glowcap', name: 'Glowcap' };
    else if (h0 < 0.032) m.objs[fi] = { k: 'bones', name: 'Old bones' };
  });
  return m;
}
var baseMakeD = TR.makeDungeon;
TR.makeDungeon = function (id, floor) {
  if (id === 'deepmine' && floor >= 3) return makeUnder();
  return baseMakeD.apply(this, arguments);
};
var baseEnter = TR.enterMap;
TR.enterMap = function (id) {
  var r = baseEnter.apply(this, arguments);
  if (id === 'deepmine-3' && G.p && !G.p.uwSeen) { G.p.uwSeen = 1; msg('You climb down the last ladder into Undervale. Far below the world, the city of Lanternhold glows in the dark.', 'quest'); TR.ui && TR.ui.toast('You found Undervale!'); TR.save && TR.save(); }
  return r;
};

/* ================= Veterinary ================= */
addSkill({ id: 'veterinary', name: 'Veterinary', cat: 'Gathering', stat: 'int', icon: '🐕', d: 'Healing your pets with bandages. A knocked-out pet can be brought back if you bandage it within a minute.' });
function realPet(e) { return e && e.pet && !e.packer && !e.summoned && !e.hireling; }
var baseHurt = TR.petHurt;
TR.petHurt = function (e, dmg, from) {
  if (e && e.summoned) { e.hp -= dmg; e.hurtT = 0.6; TR.floatText(e.x, e.y - 1, '-' + dmg, '#ffb0a0'); if (e.hp <= 0) { e.hp = 0; msg(e.petName + ' crumbles back into dust.', 'info'); } return; }
  if (!realPet(e)) return baseHurt.apply(this, arguments);
  if (e.ko) return;
  if (e.hp - dmg <= 0) { e.ko = true; e.hp = 1; e.koUntil = G.now + 60; e.petTarget = null; e.hurtT = 0.6; msg(e.petName + ' is knocked out! Bandage it within a minute to bring it back.', 'warn'); TR.ui && TR.ui.toast(e.petName + ' is knocked out!'); return; }
  return baseHurt.apply(this, arguments);
};
var baseUP = TR.updatePet;
TR.updatePet = function (e, dt, m, p, moveBody) {
  if (e.ko) {
    e.petTarget = null; e.hurtT = 0.4;
    if (G.now > e.koUntil) { e.ko = false; e.hp = 0; msg(e.petName + ' wakes up and runs home to the wild. You can tame a new friend.', 'warn'); TR.savePets && TR.savePets(); }
    return;
  }
  if (e.summoned && e.until && Date.now() > e.until) { e.hp = 0; msg(e.petName + ' crumbles back into dust.', 'info'); return; }
  return baseUP.apply(this, arguments);
};
var vetCd = 0;
function vetPet(e) {
  var p = G.p, s = TR.skill('veterinary'); if (!e || Date.now() < vetCd) return false;
  if (TR.count('bandage') < 1) { msg('You need a bandage.', 'warn'); return true; }
  vetCd = Date.now() + 2500; TR.take('bandage', 1); TR.sfx('pick');
  if (e.ko) {
    var ok = Math.random() < clamp((s + 25) / 75, 0.3, 0.97); TR.gain('veterinary', 40, ok);
    if (ok) { e.ko = false; e.hp = Math.round(e.max * (0.3 + s / 400)); fx(e.x, e.y - 0.4, '#7dff9a', 10); msg('You bandage ' + e.petName + ', and it gets back up!', 'quest'); }
    else msg('You try to bandage ' + e.petName + ', but it is still out. Try again.', 'info');
  } else {
    var ok2 = Math.random() < clamp((s + 40) / 80, 0.5, 0.98); TR.gain('veterinary', Math.round(20 + (1 - e.hp / e.max) * 40), ok2);
    if (ok2) { var hv = Math.round(10 + s * 0.45 + TR.skill('healing') * 0.1); e.hp = Math.min(e.max, e.hp + hv); TR.floatText(e.x, e.y - 1.1, '+' + hv, '#7dff9a'); msg('You bandage ' + e.petName + ' (+' + hv + ').', 'info'); }
    else msg('Your hands slip and the bandage falls off.', 'info');
  }
  return true;
}
function petNeedingCare() {
  var p = G.p, best = null, bd = 2.6;
  G.map.mobs.forEach(function (e) { if (!realPet(e) || e.hp <= 0) return; var d = dist(e, p); if (e.ko && d < 3) { best = e; bd = -1; } else if (bd >= 0 && e.hp < e.max * 0.9 && d < bd) { best = e; bd = d; } });
  return best;
}
var baseUse = TR.useItem;
TR.useItem = function (it) {
  if (it && it.id === 'shadow_tome') { TR.ui.open('shadowtome'); return; }
  if (it && it.id === 'bandage' && G.map) { var e = petNeedingCare(), p = G.p; if (e && (e.ko || p.hp >= TR.maxHp() * 0.9)) { vetPet(e); TR.ui && TR.ui.dirty(); return; } }
  return baseUse.apply(this, arguments);
};
D.vetHtml = function () {
  var pets = G.map ? G.map.mobs.filter(function (e) { return realPet(e) && e.hp > 0; }) : [];
  var h = '<h3>Veterinary</h3><p class="small">Your Veterinary: <b>' + (Math.round(TR.skill('veterinary') * 10) / 10) + '</b>. Using a bandage heals a hurt pet next to you when your own health is nearly full. If a pet is knocked out, bandage it within a minute to bring it back.</p>';
  if (pets.length) h += '<div class="list">' + pets.map(function (e, i) { return '<div class="rec"><span class="ic">' + (e.ko ? '💤' : '🐾') + '</span><div class="grow"><b>' + esc(e.petName) + '</b><br><small class="mut">' + (e.ko ? 'Knocked out! ' + Math.max(0, Math.ceil(e.koUntil - G.now)) + ' seconds left.' : Math.round(e.hp) + ' / ' + e.max + ' health') + '</small></div><button class="sm" data-act="vetpet" data-v="' + i + '" data-fk="vp' + i + '"' + (TR.count('bandage') && (e.ko || e.hp < e.max) ? '' : ' disabled') + '>🩹 Bandage</button></div>'; }).join('') + '</div>';
  return h;
};

/* ================= bigger ships ================= */
TR.BOATS.push(
  { id: 'brig', name: 'Brigantine', cost: 4500, speed: 2.05, sail: 3, hold: 400, crew: 2, d: 'A two-masted ship with a cargo hold for 400 stones and room for 2 crew.' },
  { id: 'galleon', name: 'Galleon', cost: 9000, speed: 2.3, sail: 4, hold: 800, crew: 3, d: 'A great three-masted ship with a hold for 800 stones and room for 3 crew.' }
);
var CREW = {
  deckhand: { name: 'Deckhand', cost: 300, icon: '🧑‍✈️', d: 'Works the ropes. Your ship sails 10% faster.' },
  gunner: { name: 'Gunner', cost: 450, icon: '💣', d: 'Fires your ship\'s cannon at sea monsters on their own. Uses your cannonballs.' },
  lookout: { name: 'Lookout', cost: 250, icon: '🔭', d: 'Spots sunken wrecks and warns you when sea monsters come near.' }
};
D.CREW = CREW;
function boatDef(b) { return b ? TR.BOATS.filter(function (x) { return x.id === b.id; })[0] : null; }
function holdCap() { var bd = boatDef(G.p.boat); return bd && bd.hold || 0; }
function crewCap() { var bd = boatDef(G.p.boat); return bd && bd.crew || 0; }
function holdWeight() { var b = G.p.boat; return b && b.hold ? Math.round(b.hold.reduce(function (s, it) { return s + TR.itemWeight(it); }, 0) * 10) / 10 : 0; }
function hasCrew(k) { var b = G.p.boat; return !!(b && b.crew && b.crew.indexOf(k) >= 0); }
var baseBuy = TR.adv.buyBoat;
TR.adv.buyBoat = function (id) {
  var p = G.p, old = p.boat, oldHold = old && old.hold || [], oldCrew = old && old.crew || [], silk = old && old.silk;
  baseBuy.apply(this, arguments);
  if (p.boat && p.boat !== old) {
    var cap = holdCap(), w = 0; p.boat.hold = [];
    oldHold.forEach(function (it) { if (w + TR.itemWeight(it) <= cap) { p.boat.hold.push(it); w += TR.itemWeight(it); } else { p.bank.push(it); } });
    if (oldHold.length && p.boat.hold.length < oldHold.length) msg('Some things from your old ship\'s hold did not fit, so they went to your bank.', 'info');
    p.boat.crew = oldCrew.slice(0, crewCap()); if (oldCrew.length > p.boat.crew.length) msg('Your new ship has less room, so some crew went ashore.', 'info');
    if (silk && p.boat.sail >= 2) p.boat.silk = 1;
    TR.save && TR.save();
  }
};
var baseSpeed = TR.adv.speedMult;
TR.adv.speedMult = function () { var s = baseSpeed.apply(this, arguments), p = G.p; if (p.sailing && p.boat) s *= 1 + (hasCrew('deckhand') ? 0.1 : 0) + (p.boat.silk ? 0.15 : 0); return s; };
TR.NPC_TABS.dock = [['boats', 'Boats'], ['ship', 'Crew and hold'], ['buy', 'Buy'], ['sell', 'Sell']];
TR.npcTabs.ship = function () {
  var p = G.p, b = p.boat; if (!b) return '<p class="mut">You need a boat first. Look in the Boats tab.</p>';
  var h = '<p>Your ship: <b>' + esc(b.name) + '</b>.</p>';
  if (b.sail >= 2) h += '<div class="rec"><span class="ic">🪁</span><div class="grow"><b>Silk sails</b><br><small class="mut">Light, strong sails. Your ship sails 15% faster.</small></div>' + (b.silk ? '<span class="good small">Fitted</span>' : '<button class="sm" data-act="silk" data-fk="silk"' + (p.gold < 1200 ? ' disabled' : '') + '>Fit them 1200g</button>') + '</div>';
  var cc = crewCap();
  if (!cc) h += '<p class="small mut">Bigger ships, the Brigantine and the Galleon, carry crew and a cargo hold.</p>';
  else {
    h += '<h3>Crew (' + (b.crew || []).length + ' / ' + cc + ')</h3><div class="list">' + Object.keys(CREW).map(function (k) { var C = CREW[k], on = hasCrew(k); return '<div class="rec"><span class="ic">' + C.icon + '</span><div class="grow"><b>' + C.name + '</b><br><small class="mut">' + C.d + '</small></div>' + (on ? '<button class="sm g" data-act="crewoff" data-v="' + k + '" data-fk="co' + k + '">Send ashore</button>' : '<button class="sm" data-act="crewon" data-v="' + k + '" data-fk="cn' + k + '"' + (p.gold < C.cost || (b.crew || []).length >= cc ? ' disabled' : '') + '>Hire ' + C.cost + 'g</button>') + '</div>'; }).join('') + '</div>';
    h += '<p class="small mut">Crew stay with your ship for good. Sending someone ashore does not give the gold back.</p>';
    h += '<div class="row"><button data-act="holdopen" data-fk="hol">📦 Open the cargo hold (' + holdWeight() + ' / ' + holdCap() + ')</button></div>';
  }
  return h;
};
D.holdHtml = function () {
  var p = G.p, b = p.boat, cap = holdCap(); if (!b || !cap) return '<p class="mut">Only the Brigantine and the Galleon have a cargo hold.</p>';
  if (!p.sailing && !D.atDock) return '<p>Your hold is on your ship. Open it while you are sailing, or at Nell the Shipwright\'s dock.</p>';
  b.hold = b.hold || [];
  var h = '<p class="small">Hold: <b>' + holdWeight() + ' / ' + cap + '</b> stones · Your pack: ' + TR.packWeight() + ' / ' + TR.maxWeight() + '</p><div class="row"><button class="sm g" data-act="holdres" data-fk="hrs">Load all materials</button></div>';
  function row(it, i, act, lab, right) { return '<button class="it" data-act="' + act + '" data-v="' + i + '" data-fk="' + act + i + '">' + (right ? '<span class="mut small">' + lab + '</span>' : '') + '<span class="ic">' + TR.itemIcon(it) + '</span><span class="nm">' + esc(TR.itemName(it)) + (it.n > 1 ? ' ×' + it.n : '') + '</span>' + (right ? '' : '<span class="mut small">' + lab + '</span>') + '</button>'; }
  var pk = p.pack.map(function (it, i) { return { it: it, i: i }; }).filter(function (x) { var Dd = x.it.id && I[x.it.id]; return !(Dd && (Dd.bound || Dd.t === 'quest')); });
  h += '<div class="grid2"><div><h3>Backpack</h3><div class="list">' + (pk.length ? pk.map(function (x) { return row(x.it, x.i, 'holdput', 'load →'); }).join('') : '<p class="mut">Empty.</p>') + '</div></div>';
  h += '<div><h3>Cargo hold</h3><div class="list">' + (b.hold.length ? b.hold.map(function (it, i) { return row(it, i, 'holdtake', '← take', true); }).join('') : '<p class="mut">Empty.</p>') + '</div></div></div>';
  return h;
};
function holdOk() { var p = G.p; return p.boat && holdCap() && (p.sailing || D.atDock); }
function holdPut(i) { var p = G.p, it = p.pack[i]; if (!holdOk() || !it) return; var Dd = it.id && I[it.id]; if (Dd && (Dd.bound || Dd.t === 'quest')) return; if (holdWeight() + TR.itemWeight(it) > holdCap()) { msg('The hold is too full for that.', 'warn'); return; } p.pack.splice(i, 1); TR.addItem(p.boat.hold, it); TR.save && TR.save(); }
function holdTake(i) { var p = G.p; if (!holdOk()) return; var it = p.boat.hold.splice(i, 1)[0]; if (it) TR.addItem(p.pack, it); TR.save && TR.save(); }
function holdRes() { var p = G.p; if (!holdOk()) return; for (var i = p.pack.length - 1; i >= 0; i--) { var it = p.pack[i], Dd = it.id && I[it.id]; if (!Dd || Dd.t !== 'res' || Dd.bound) continue; if (holdWeight() + TR.itemWeight(it) > holdCap()) continue; p.pack.splice(i, 1); TR.addItem(p.boat.hold, it); } TR.save && TR.save(); }
var lookT = 0, lookWarn = 0;
setInterval(function () {
  var p = G.p; if (!p || !G.map || G.map.kind !== 'world' || !p.sailing || !p.boat) return;
  if (hasCrew('gunner') && TR.lands && TR.count('ship_cannon') > 0 && TR.count('cannonball') > 0) {
    var near = G.map.mobs.some(function (e) { return e.hp > 0 && !e.pet && e.M.sea && dist(e, p) < 9.5; });
    if (near) TR.lands.fireCannon();
  }
  if (hasCrew('lookout')) {
    var now = Date.now();
    if (now - lookWarn > 20000) { var s = G.map.mobs.filter(function (e) { return e.hp > 0 && e.M.sea && dist(e, p) < 13; })[0]; if (s) { lookWarn = now; msg('Lookout: ' + s.M.name + ' ahead!', 'warn'); } }
    if (now - lookT > 5000) { lookT = now; var w = TR.getMap('world'); (w.wrecks || []).forEach(function (v, i) { if (!known().wreck[i] && Math.hypot(v.x - p.x, v.y - p.y) < 30) { known().wreck[i] = 1; msg('Lookout: bubbles in the water! A sunken wreck is marked on your map.', 'info'); } }); }
  }
}, 1500);

/* ================= world placement: libraries, targets, Hespera, the Deep Mine ================= */
function placeWorld(m) {
  if (m.deepDone) return; m.deepDone = true;
  m.libraries = []; m.buttes = [];
  (m.towns || []).forEach(function (t) {
    var cx = Math.floor(t.x + t.w / 2), cy = Math.floor(t.y + t.h / 2);
    var s = freeCobble(m, cx - 6, cy - 3, 10, true, 2);
    if (s) {
      m.objs[s.y * m.w + s.x] = { k: 'libshelf', solid: 1, town: t.id, name: 'Library shelf' }; m.objs[s.y * m.w + s.x + 1] = { k: 'libshelf', solid: 1, town: t.id, name: 'Library shelf', v: 1 };
      m.libraries.push({ town: t.id, x: s.x, y: s.y });
    }
    var b = freeCobble(m, cx + 6, cy + 3, 10, true, 1); if (b) { m.objs[b.y * m.w + b.x] = { k: 'butte', solid: 1, name: 'Archery target' }; m.buttes.push({ x: b.x, y: b.y }); }
    if (t.id === 'greyfell') { var h = freeCobble(m, cx + 3, cy + 3, 8); m.npcSpots.hespera = h ? { x: h.x + 0.5, y: h.y + 0.5 } : { x: cx + 0.5, y: cy + 0.5 }; }
  });
  if (!m.npcSpots.hespera) { var t0 = m.towns && m.towns[0] || TR.TOWN; m.npcSpots.hespera = { x: t0.x + t0.w / 2 + 0.5, y: t0.y + t0.h / 2 + 2.5 }; }
  // the Deep Mine, out in the hills far from the towns
  var L = TR.lands, s2 = L && L.biomeSpots(m, B.HILLS, 6200, 3, 34).filter(function (q) { return L.open3(m, q.x, q.y) && L.open3(m, q.x, q.y + 1); })[0];
  if (s2) {
    m.t[s2.y * m.w + s2.x] = T.DOWN; m.objs[s2.y * m.w + s2.x] = { k: 'entrance', dun: 'deepmine', name: 'The Deep Mine' };
    m.objs[(s2.y - 1) * m.w + s2.x - 1] = { k: 'pillar', solid: 1, theme: 'grotto', name: 'Old timber' }; m.objs[(s2.y - 1) * m.w + s2.x + 1] = { k: 'pillar', solid: 1, theme: 'grotto', name: 'Old timber' };
    m.entrances.deepmine = { x: s2.x, y: s2.y };
  }
}
var baseMakeW = TR.makeWorld;
TR.makeWorld = function () { var m = baseMakeW.apply(this, arguments); placeWorld(m); return m; };

/* ================= drawing ================= */
var baseDraw = TR.drawObj;
TR.drawObj = function (g, o, x, y, time) {
  var cx = x + 16;
  if (o.k === 'libshelf') {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 2, y + 27, 28, 4);
    g.fillStyle = '#5a3a20'; g.fillRect(x + 2, y - 6, 28, 34); g.fillStyle = '#3e2716'; g.fillRect(x + 4, y - 4, 24, 30);
    var cols = ['#b3202e', '#2a4aa8', '#2e6a3a', '#e8b33a', '#6a2a5a', '#d8c08a', '#2a8a8a'];
    for (var r = 0; r < 3; r++) { var by0 = y - 3 + r * 10; g.fillStyle = '#5a3a20'; g.fillRect(x + 4, by0 + 8, 24, 2); for (var k = 0; k < 6; k++) { g.fillStyle = cols[(k * 3 + r * 2 + (o.v || 0) * 5) % cols.length]; g.fillRect(x + 5 + k * 4, by0 + 1 + (k % 2), 3, 7 - (k % 2)); } }
    return;
  }
  if (o.k === 'butte') {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, y + 29, 11, 3.5, 0, 0, 7); g.fill();
    g.fillStyle = '#c9a060'; g.fillRect(x + 6, y + 18, 20, 11); g.fillStyle = '#a0803f'; g.fillRect(x + 6, y + 18, 20, 2);
    g.fillStyle = '#5a3a20'; g.fillRect(x + 9, y + 20, 2, 9); g.fillRect(x + 21, y + 20, 2, 9);
    [['#f4f2ec', 10], ['#b3202e', 7.5], ['#f4f2ec', 5], ['#b3202e', 2.6]].forEach(function (q) { g.fillStyle = q[0]; g.beginPath(); g.arc(cx, y + 10, q[1], 0, 7); g.fill(); });
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, y + 10, 10, 0, 7); g.stroke();
    return;
  }
  return baseDraw.apply(this, arguments);
};

/* ================= interact, panels, buttons, map ================= */
var baseInteract = TR.interactObj;
TR.interactObj = function (o, k) {
  if (o && o.k === 'libshelf') { curLib = o.town || 'thistle'; curBook = null; TR.ui.open('library'); return; }
  if (o && o.k === 'butte') { shootButte(); return; }
  return baseInteract.apply(this, arguments);
};
D.panel = function (cur) {
  if (cur === 'quiver') return ['🏹 Quiver', D.quiverHtml()];
  if (cur === 'shadowtome') return ['📕 Shadow Tome', D.tomeHtml()];
  if (cur === 'library') return ['📚 Library', D.libHtml()];
  if (cur === 'hold') return ['📦 Cargo hold', D.holdHtml()];
  return null;
};
D.act = function (a, v) {
  if (a === 'quiv') { if (AMMO[v]) G.p.quiver = v; return 'r'; }
  if (a === 'quiveropen') { TR.ui.open('quiver'); return 'stop'; }
  if (a === 'tomeopen') { TR.ui.open('shadowtome'); return 'stop'; }
  if (a === 'shtrain') { var p = G.p; if (p.gold >= 200 && (p.skills.shadowcraft || 0) < 20) { p.gold -= 200; p.skills.shadowcraft = 20; msg('Hespera teaches you the first secrets of shadow. Your Shadowcraft is now 20.', 'quest'); TR.save && TR.save(); } return 'r'; }
  if (a === 'libread') { readBook(v); return 'r'; }
  if (a === 'libback') { curBook = null; return 'r'; }
  if (a === 'vetpet') { var pets = G.map.mobs.filter(function (e) { return realPet(e) && e.hp > 0; }); var e = pets[+v]; if (e) { if (dist(e, G.p) > 3) msg('Walk next to ' + e.petName + ' first.', 'info'); else vetPet(e); } return 'r'; }
  if (a === 'silk') { var p2 = G.p; if (p2.boat && p2.boat.sail >= 2 && !p2.boat.silk && p2.gold >= 1200) { p2.gold -= 1200; p2.boat.silk = 1; msg('Nell fits your ship with silk sails. It sails faster now.', 'quest'); TR.save && TR.save(); } return 'r'; }
  if (a === 'crewon') { var p3 = G.p, C = CREW[v]; if (C && p3.boat && p3.gold >= C.cost && !hasCrew(v) && (p3.boat.crew || []).length < crewCap()) { p3.gold -= C.cost; p3.boat.crew = (p3.boat.crew || []).concat([v]); msg('A ' + C.name.toLowerCase() + ' joins your crew.', 'quest'); TR.save && TR.save(); } return 'r'; }
  if (a === 'crewoff') { var p4 = G.p; if (p4.boat && p4.boat.crew) p4.boat.crew = p4.boat.crew.filter(function (q) { return q !== v; }); TR.save && TR.save(); return 'r'; }
  if (a === 'holdopen') { var dn = TR.ui.npcDef && TR.ui.npcDef(); D.atDock = !!(dn && dn.role === 'dock' && TR.ui.isOpen && TR.ui.isOpen()); TR.ui.open('hold'); return 'stop'; }
  if (a === 'holdput') { holdPut(+v); return 'r'; }
  if (a === 'holdtake') { holdTake(+v); return 'r'; }
  if (a === 'holdres') { holdRes(); return 'r'; }
  return null;
};
D.mapMarks = function (m, label, leg) {
  if (m.kind !== 'world') return;
  if (G.p.knowDeep && m.entrances.deepmine) label(m.entrances.deepmine.x, m.entrances.deepmine.y - 1, '⛏️ Deep Mine', '#9be8ff');
  (m.libraries || []).forEach(function (l) { label(l.x + 1, l.y - 0.6, '📚', '#ffe9a8'); });
};
var baseClose = TR.ui.close; TR.ui.close = function () { D.atDock = false; return baseClose.apply(this, arguments); };
(function () {
  var S = TR.soc; if (!S) return;
  var bp = S.panel; S.panel = function (c) {
    var r = D.panel(c) || bp(c);
    if (c === 'pets' && r) r = [r[0], r[1] + D.vetHtml()];
    return r;
  };
  var ba = S.act; S.act = function (a, v, b) { var r = D.act(a, v, b); return r !== null && r !== undefined ? r : ba(a, v, b); };
  var bm = S.mapMarks; S.mapMarks = function (m, label, leg) { bm(m, label, leg); D.mapMarks(m, label, leg); };
})();
// extra buttons in the backpack: quiver and shadow tome
if (TR.trv) { var basePB = TR.trv.packBtn; TR.trv.packBtn = function () { var h = basePB.apply(this, arguments), w = TR.weapon && TR.weapon(), extra = ''; if (w && w.s && w.s.bow && !(w.it && TR.GEAR[w.it.g] && TR.GEAR[w.it.g].xbow)) extra += '<button class="g sm" data-act="quiveropen" data-fk="pkq">🏹 Quiver</button>'; if (TR.count('shadow_tome')) extra += '<button class="g sm" data-act="tomeopen" data-fk="pkt">📕 Shadow Tome</button>'; if (G.p.boat && holdCap() && G.p.sailing) extra += '<button class="g sm" data-act="holdopen" data-fk="pkh">📦 Cargo hold</button>'; return h + (extra ? '<div class="row">' + extra + '</div>' : ''); }; }
})();

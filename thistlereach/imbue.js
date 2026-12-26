/* Thistlereach: Imbuing at the runeforges, Masonry (quarries, stone decorations and a yard to put them in),
   and festivals all year round, one at the start of every season. All names, places and creatures are made up for this game. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, M = TR.MONSTERS, B = TR.B, T = TR.T, X = TR.ex;
var H = TR.hol = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function item(id, o) { o.id = id; I[id] = o; }
function mon(id, o) { o.id = id; M[id] = o; }
function rec(o) { TR.RECIPES.push(o); }
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function rint(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); }
function fx(x, y, c, n) { for (var i = 0; i < (n || 8); i++) G.fx.push({ k: 'pt', x: x, y: y, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3, c: c, life: 0.4 + Math.random() * 0.5, max: 0.9 }); }
function addSkill(o) { if (TR.SKILL[o.id]) return; TR.SKILLS.push(o); TR.SKILL[o.id] = o; }
function iRun() { return !TR.net || !TR.net.on || TR.net.own; }
function r1(v) { return Math.round(v * 10) / 10; }
function openCobble(m, x, y, wd) {
  for (var yy = y - 1; yy <= y + 1; yy++) for (var xx = x - 1; xx <= x + (wd || 1); xx++) { var j = yy * m.w + xx, o = m.objs[j]; if (m.t[j] !== T.COBBLE || (o && o.solid)) return false; }
  for (var k in m.npcSpots) { var s = m.npcSpots[k]; if (Math.abs(s.x - 0.5 - x) < 2 && Math.abs(s.y - 0.5 - y) < 2) return false; }
  return true;
}
function spotNear(m, cx, cy, r) { for (var rr = 0; rr <= r; rr++) for (var y = cy - rr; y <= cy + rr; y++) for (var x = cx - rr; x <= cx + rr; x++) { if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) !== rr) continue; if (!m.objs[y * m.w + x] && openCobble(m, x, y, 1)) return { x: x, y: y }; } return null; }
TR.NPC_TABS = TR.NPC_TABS || {}; TR.npcTabs = TR.npcTabs || {};
var ACH = TR.crafts && TR.crafts.ACH;

/* ================= Imbuing ================= */
addSkill({ id: 'imbuing', name: 'Imbuing', cat: 'Crafting', stat: 'int', icon: '🔮', d: 'Breaking magic items into essences at a runeforge, and using essences and gems to add bonuses to your own gear.' });
item('ess_minor', { name: 'Minor Essence', t: 'res', icon: '🔹', w: 0.1, v: 25, stack: 1, d: 'A little magic, drawn out of an item at a runeforge. Used for Imbuing.' });
item('ess_greater', { name: 'Greater Essence', t: 'res', icon: '🔷', w: 0.1, v: 80, stack: 1, d: 'Strong magic from an item with several bonuses. Used for Imbuing.' });
item('ess_relic', { name: 'Relic Shard', t: 'res', icon: '💠', w: 0.1, v: 250, stack: 1, d: 'A shard of very old magic from a one-of-a-kind item. Needed for the strongest imbues.' });
var PROPS = [
  { k: 'dmgp', name: 'Damage', slots: 'weapon', gem: 'gem_ruby' },
  { k: 'spdp', name: 'Swing Speed', slots: 'weapon', gem: 'gem_amethyst' },
  { k: 'poison', name: 'Venom strikes', slots: 'weapon', gem: 'poison_vial', flag: 1, d: 'Hits can poison.' },
  { k: 'frost', name: 'Frost strikes', slots: 'weapon', gem: 'frost_pelt', flag: 1, d: 'Hits can slow.' },
  { k: 'armp', name: 'Armor', slots: 'armor', gem: 'gem_sapphire' },
  { k: 'hp', name: 'Health', slots: 'armor', gem: 'gem_sapphire' },
  { k: 'regen', name: 'Health Regen', slots: 'armor', gem: 'gem_sapphire' },
  { k: 'str', name: 'Strength', slots: 'any', gem: 'gem_ruby' },
  { k: 'dex', name: 'Dexterity', slots: 'any', gem: 'gem_amethyst' },
  { k: 'int', name: 'Intelligence', slots: 'any', gem: 'gem_amethyst' },
  { k: 'spell', name: 'Spell Power', slots: 'any', gem: 'gem_amethyst' },
  { k: 'luck', name: 'Luck', slots: 'any', gem: 'glow_essence' }
];
var TIERS = [
  { n: 'Light', f: 1 / 3, req: 0, need: [['ess_minor', 2]], gems: 1 },
  { n: 'Strong', f: 2 / 3, req: 40, need: [['ess_minor', 2], ['ess_greater', 1]], gems: 2 },
  { n: 'Mighty', f: 1, req: 75, need: [['ess_greater', 2], ['ess_relic', 1]], gems: 3 }
];
H.PROPS = PROPS; H.TIERS = TIERS;
function modDef(k) { return TR.MODS.filter(function (x) { return x.k === k; })[0]; }
function slotKind(it) { var s = TR.GEAR[it.g].slot; return s === 'weapon' ? 'weapon' : (s === 'neck' || s === 'ring') ? 'jewel' : 'armor'; }
function propsFor(it) { var sk = slotKind(it); return PROPS.filter(function (P) { return P.slots === 'any' || P.slots === sk || (sk === 'jewel' && P.slots === 'armor' && P.k !== 'armp'); }); }
function weight(it) { var w = 0; Object.keys(it.mods || {}).forEach(function (k) { var v = it.mods[k], D = modDef(k); if (k === 'sk') w += 0.6; else if (typeof v === 'number' && D) w += v / D.hi; else if (v) w += 0.6; }); return Math.round(w * 100) / 100; }
function cap() { return Math.round((1 + TR.skill('imbuing') / 40) * 100) / 100; }
function modCount(it) { return Object.keys(it.mods || {}).length; }
function canImbue(it) { return it && it.g && TR.GEAR[it.g] && TR.GEAR[it.g].slot && it.g !== 'fists' && it.rar !== 3; }
function imbueList() { var p = G.p, l = []; Object.keys(p.eq).forEach(function (k) { if (canImbue(p.eq[k])) l.push({ it: p.eq[k], where: 'worn' }); }); p.pack.forEach(function (it) { if (canImbue(it)) l.push({ it: it, where: 'pack' }); }); return l; }
function unravelList() { return G.p.pack.map(function (it, i) { return { it: it, i: i }; }).filter(function (x) { return x.it.g && (modCount(x.it) || x.it.rar === 3); }); }
function propValue(P, tier) { if (P.flag) return 1; var D = modDef(P.k); return Math.max(D.lo, Math.round(D.hi * tier.f)); }
function propWeight(P, tier) { if (P.flag) return 0.6; var D = modDef(P.k); return propValue(P, tier) / D.hi; }
function costOf(P, tier) { return tier.need.concat([[P.gem, tier.gems]]); }
var imTab = 'imbue', imSel = 0, imProp = null, imTier = 0;
function nearForge() { var m = G.map, p = G.p, px = Math.floor(p.x), py = Math.floor(p.y); for (var y = py - 2; y <= py + 2; y++) for (var x = px - 2; x <= px + 2; x++) { var o = m.objs[y * m.w + x]; if (o && o.k === 'runeforge') return true; } return false; }
H.imbueHtml = function () {
  var p = G.p, h = '<div class="tabs" role="tablist"><button role="tab" aria-selected="' + (imTab === 'imbue') + '" data-act="imtab" data-v="imbue" data-fk="imt1">Imbue</button><button role="tab" aria-selected="' + (imTab === 'unravel') + '" data-act="imtab" data-v="unravel" data-fk="imt2">Unravel</button></div>';
  h += '<p class="small">Your Imbuing: <b>' + r1(TR.skill('imbuing')) + '</b> · Essences: 🔹 ' + TR.count('ess_minor') + ' · 🔷 ' + TR.count('ess_greater') + ' · 💠 ' + TR.count('ess_relic') + '</p>';
  if (!nearForge()) h += '<p class="warn small">Stand next to a runeforge to work. Every town has one.</p>';
  if (imTab === 'unravel') {
    var ul = unravelList();
    h += '<p class="small">Unraveling breaks a magic item apart for good and gives you its magic as essences. Items with more bonuses give stronger essences. One-of-a-kind items give a Relic Shard.</p>';
    h += '<div class="list">' + (ul.length ? ul.map(function (x) { var it = x.it, out = it.rar === 3 ? '💠 Relic Shard' : modCount(it) >= 2 ? '🔷 Greater + 🔹 Minor' : '🔹 Minor ×1-2'; return '<div class="rec"><span class="ic">' + TR.itemIcon(it) + '</span><div class="grow"><b>' + esc(TR.itemName(it)) + '</b><br><small class="mut">Gives ' + out + '</small></div><button class="sm danger" data-act="unravel" data-v="' + x.i + '" data-fk="ur' + x.i + '">Unravel</button></div>'; }).join('') : '<p class="mut">No magic items in your pack. Magic items have bonuses, shown in blue or purple.</p>') + '</div>';
    return h;
  }
  var l = imbueList(); if (!l.length) return h + '<p class="mut">You have no gear that can be imbued. One-of-a-kind items can\'t be changed.</p>';
  if (!l[imSel]) imSel = 0; var cur = l[imSel].it;
  h += '<h3>1. Pick your gear</h3><div class="list">' + l.map(function (x, i) { return '<button class="it' + (i === imSel ? ' on' : '') + '" aria-pressed="' + (i === imSel) + '" data-act="imsel" data-v="' + i + '" data-fk="ims' + i + '"><span class="ic">' + TR.itemIcon(x.it) + '</span><span class="nm">' + esc(TR.itemName(x.it)) + (x.where === 'worn' ? ' <small class="mut">(worn)</small>' : '') + '</span><span class="mut small">' + modCount(x.it) + '/5</span></button>'; }).join('') + '</div>';
  h += '<p class="small">Magic used: <b>' + weight(cur) + ' / ' + cap() + '</b>. Your Imbuing skill sets how much magic one item can hold, up to 5 bonuses.</p>';
  var props = propsFor(cur); if (!imProp || !props.some(function (P) { return P.k === imProp; })) imProp = props[0].k;
  h += '<h3>2. Pick a bonus</h3><div class="chips" role="group" aria-label="Bonus">' + props.map(function (P) { var has = cur.mods && cur.mods[P.k]; return '<button class="chip" aria-pressed="' + (imProp === P.k) + '" data-act="improp" data-v="' + P.k + '" data-fk="ip' + P.k + '">' + P.name + (has ? ' ✓' : '') + '</button>'; }).join('') + '</div>';
  var P = props.filter(function (q) { return q.k === imProp; })[0];
  var tiers = P.flag ? [TIERS[1]] : TIERS; if (imTier >= tiers.length) imTier = 0;
  h += '<h3>3. Pick the strength</h3><div class="list">' + tiers.map(function (tr, i) {
    var v = propValue(P, tr), D = modDef(P.k), label = P.flag ? P.d : D.fmt.replace('{v}', v), cost = costOf(P, tr), canPay = cost.every(function (c) { return TR.count(c[0]) >= c[1]; }), skOk = TR.skill('imbuing') >= tr.req - 10;
    return '<div class="rec' + (skOk ? '' : ' no') + '"><span class="ic">' + ['✨', '🌟', '💫'][TIERS.indexOf(tr)] + '</span><div class="grow"><b>' + tr.n + ': ' + esc(label) + '</b><br><small class="mut">Costs ' + cost.map(function (c) { return c[1] + ' ' + esc(I[c[0]].name) + ' (' + TR.count(c[0]) + ')'; }).join(', ') + ' · needs about ' + tr.req + ' Imbuing</small></div><button class="sm" data-act="imbuego" data-v="' + TIERS.indexOf(tr) + '" data-fk="ig' + i + '"' + (canPay && skOk && nearForge() ? '' : ' disabled') + '>Imbue</button></div>';
  }).join('') + '</div>';
  h += '<p class="small mut">If the bonus is already on the item, imbuing replaces it. A failed try uses half the essences and keeps the item safe.</p>';
  return h;
};
function unravel(i) {
  var p = G.p, it = p.pack[i]; if (!it || !it.g || !nearForge()) return; var n = modCount(it), s = TR.skill('imbuing');
  if (!n && it.rar !== 3) return;
  p.pack.splice(i, 1); var ok = Math.random() < clamp(0.6 + s / 150, 0.6, 0.99); TR.gain('imbuing', 20 + n * 8, ok); TR.sfx('craft');
  if (!ok) { TR.give('ess_minor', 1); msg('❌ Partly failed! The magic slips away as the ' + TR.itemName(it) + ' crumbles. You catch only a Minor Essence.', 'info'); }
  else if (it.rar === 3) { TR.give('ess_relic', 1); msg('✅ Success! The ' + TR.itemName(it) + ' breaks apart into a glowing Relic Shard.', 'loot'); }
  else if (n >= 2) { TR.give('ess_greater', 1); TR.give('ess_minor', 1); msg('✅ Success! You unravel the ' + TR.itemName(it) + ' into a Greater and a Minor Essence.', 'loot'); }
  else { var k = 1 + (Math.random() < 0.3 + s / 300 ? 1 : 0); TR.give('ess_minor', k); msg('✅ Success! You unravel the ' + TR.itemName(it) + ' into ' + k + ' Minor Essence' + (k > 1 ? 's' : '') + '.', 'loot'); }
  fx(p.x, p.y - 0.5, '#8fd8ff', 10); p.imbStats = p.imbStats || {}; p.imbStats.unravel = (p.imbStats.unravel || 0) + 1; TR.save && TR.save();
}
function imbueGo(ti) {
  var p = G.p, l = imbueList(), x = l[imSel]; if (!x || !nearForge()) return; var it = x.it, P = PROPS.filter(function (q) { return q.k === imProp; })[0], tr = TIERS[ti]; if (!P || !tr) return;
  if (P.flag && ti !== 1) return;
  var cost = costOf(P, tr); if (!cost.every(function (c) { return TR.count(c[0]) >= c[1]; })) { msg('You don\'t have everything this needs.', 'warn'); return; }
  var had = it.mods && it.mods[P.k], newW = weight(it) - (had ? (P.flag ? 0.6 : (typeof had === 'number' ? had / modDef(P.k).hi : 0.6)) : 0) + propWeight(P, tr);
  if (!had && modCount(it) >= 5) { msg('This item already has 5 bonuses, the most any item can hold.', 'warn'); return; }
  if (newW > cap() + 0.001) { msg('That is too much magic for this item at your skill. Raise Imbuing, or pick a lighter bonus.', 'warn'); return; }
  var s = TR.skill('imbuing'), ok = Math.random() < clamp((s - tr.req + 45) / 60, 0.3, 0.98); TR.gain('imbuing', tr.req + 25, ok);
  if (!ok) { cost.forEach(function (c) { TR.take(c[0], Math.ceil(c[1] / 2)); }); TR.sfx('fail'); msg('❌ Failed! The runes flicker and fade. Some materials were used up, but your item is safe.', 'warn'); TR.save && TR.save(); return; }
  cost.forEach(function (c) { TR.take(c[0], c[1]); });
  it.mods = it.mods || {}; it.mods[P.k] = propValue(P, tr); it.imb = (it.imb || 0) + 1; delete it.name0;
  TR.sfx('quest'); fx(p.x, p.y - 0.5, '#c9b8ff', 16); msg('✅ Success! The runeforge glows. Your ' + TR.itemName(it) + ' now has ' + (P.flag ? P.d.toLowerCase() : modDef(P.k).fmt.replace('{v}', it.mods[P.k])) + '.', 'loot');
  p.imbStats = p.imbStats || {}; p.imbStats.imbue = (p.imbStats.imbue || 0) + 1; p.hp = Math.min(p.hp, TR.maxHp()); TR.save && TR.save();
}
var baseDesc = TR.describe;
TR.describe = function (it) { var l = baseDesc.apply(this, arguments); if (it && it.g && it.mods && it.rar !== 3) { if (it.mods.poison && !l.some(function (s) { return /poison/i.test(s); })) l.push('Its strikes can poison.'); if (it.mods.frost && !l.some(function (s) { return /slow/i.test(s); })) l.push('Its strikes can slow monsters.'); } if (it && it.imb) l.push('Imbued ' + it.imb + ' time' + (it.imb > 1 ? 's' : '') + '.'); return l; };

/* ================= Masonry ================= */
addSkill({ id: 'masonry', name: 'Masonry', cat: 'Crafting', stat: 'str', icon: '🗿', d: 'Quarrying stone from rocky outcrops and carving it into statues, stone furniture and garden walls. Needs a pickaxe to quarry and a chisel to carve.' });
item('mason_chisel', { name: 'Mason\'s Chisel', t: 'tool', icon: '🔨', w: 1, v: 30, stack: 1, d: 'For carving stone with Masonry. Use it from the Craft menu.' });
item('stone_granite', { name: 'Granite Block', t: 'res', icon: '🪨', w: 3, v: 6, stack: 1, col: '#8a8a88', d: 'A block of gray granite from a hill quarry. Granite is an igneous rock: it formed when melted rock cooled slowly deep underground.' });
item('stone_sand', { name: 'Sandstone Block', t: 'res', icon: '🧱', w: 3, v: 10, stack: 1, col: '#d8b880', d: 'A block of warm sandstone from a desert quarry. Sandstone is a sedimentary rock made of grains of sand pressed together over millions of years.' });
item('stone_marble', { name: 'Marble Block', t: 'res', icon: '⬜', w: 3, v: 18, stack: 1, col: '#ecebe6', d: 'A block of white marble from a snowy quarry. Marble is a metamorphic rock: limestone changed by heat and pressure.' });
['smith', 'shop'].forEach(function (k) { if (TR.SHOP[k]) TR.SHOP[k].push('mason_chisel'); });
if (TR.CRAFT_TABS) TR.CRAFT_TABS.push(['masonry', 'Masonry', '🗿']);
var QUARRY = [[B.HILLS, 'granite', 0, 4], [B.DESERT, 'sand', 25, 3], [B.SNOW, 'marble', 50, 3]];
var MASON = {
  dec_gwall_gr: ['Granite Garden Wall', '🧱', 'gwall', '#8a8a88', 0, [['stone_granite', 3]]],
  dec_bench: ['Stone Bench', '🪑', 'bench', '#9a9a96', 10, [['stone_granite', 4]]],
  dec_splanter: ['Stone Flower Planter', '🌷', 'splanter', '#8a8a88', 20, [['stone_granite', 4], ['flax', 2]]],
  dec_gwall_sd: ['Sandstone Garden Wall', '🧱', 'gwall', '#d8b880', 25, [['stone_sand', 3]]],
  dec_col_gr: ['Granite Column', '🏛️', 'column', '#9a9a96', 30, [['stone_granite', 6]]],
  dec_birdbath: ['Birdbath', '🐦', 'birdbath', '#c9c2b0', 35, [['stone_sand', 5]]],
  dec_owl: ['Owl Statue', '🦉', 'owl', '#9a9a96', 40, [['stone_granite', 8]]],
  dec_gwall_mb: ['Marble Garden Wall', '🧱', 'gwall', '#ecebe6', 50, [['stone_marble', 3]]],
  dec_col_mb: ['Marble Column', '🏛️', 'column', '#ecebe6', 55, [['stone_marble', 6]]],
  dec_lion: ['Lion Statue', '🦁', 'lion', '#d8b880', 60, [['stone_sand', 10]]],
  dec_knight: ['Knight Statue', '🗡️', 'knight', '#ecebe6', 75, [['stone_marble', 10]]],
  dec_fountain: ['Marble Fountain', '⛲', 'fountain', '#ecebe6', 85, [['stone_marble', 14]]],
  dec_obelisk: ['Star Obelisk', '✨', 'obelisk', '#5a6b9a', 95, [['stone_marble', 10], ['ingot_starsilver', 2]]]
};
H.MASON = MASON;
var DECOR = TR.decor && TR.decor.DECOR;
Object.keys(MASON).forEach(function (k) {
  var Q = MASON[k]; item(k, { name: Q[0], t: 'misc', icon: Q[1], w: 6, v: 40 + Q[4] * 3, dec: 1, yard: 1, d: 'A stone decoration. Place it in your cottage with Decorate, or outside in your yard.' });
  if (DECOR) DECOR[k] = [Q[0], Q[1], Q[2], Q[3]];
  rec({ skill: 'masonry', cat: 'Masonry', mat: 'stone', req: Q[4], out: [k, 1], need: Q[5], tool: 'mason_chisel', name: Q[0] });
});
function quarry(o) {
  var p = G.p, q = QUARRY[o.qi]; if (!q) return; var id = 'stone_' + q[1], nm = I[id].name;
  if (!TR.hasTool('pickaxe')) { msg('A rocky quarry. You need a pickaxe to cut ' + nm.toLowerCase() + 's here.', 'warn'); return; }
  var s = TR.skill('masonry'); if (s < q[2] - 15) { msg('This stone is too hard to cut cleanly yet. It needs about ' + q[2] + ' Masonry. Try a granite quarry in the hills.', 'warn'); return; }
  var qs = p.quarries = p.quarries || {}, v = qs[o.idx], now = Date.now(); if (!v || now > v.at) v = qs[o.idx] = { n: 8, at: now + 15 * 60000 };
  if (v.n <= 0) { msg('This quarry face needs time to settle. Come back in about ' + Math.ceil((v.at - now) / 60000) + ' minutes.', 'info'); return; }
  if (Date.now() < (p.qCd || 0)) return; p.qCd = Date.now() + 1200;
  TR.sfx('mine'); fx(o.x + 0.5, o.y + 0.5, I[id].col, 6);
  var ok = Math.random() < clamp((s - q[2] + 40) / 60, 0.2, 0.95); TR.gain('masonry', q[2] + 12, ok);
  if (ok) { v.n--; TR.give(id, 1); } else msg('The stone cracks the wrong way. Try again.', 'info');
}
// a yard: places outside the cottage for stone decorations
function yardCells() {
  var P = TR.PLOT, out = [];
  for (var x = P.x; x < P.x + P.w; x++) out.push({ x: x, y: P.y, row: 'n' });
  for (var y = P.y + 1; y <= P.y + 6; y++) out.push({ x: P.x + P.w - 1, y: y, row: 'e' });
  for (x = P.x; x < P.x + P.w; x++) out.push({ x: x, y: P.y + P.h - 1, row: 's' });
  return out.map(function (c) { c.k = c.x + ',' + c.y; return c; });
}
var ySel = null;
H.yardHtml = function () {
  var p = G.p, h0 = p.home; if (!h0 || !h0.built) return '<p>Build your cottage first.</p>';
  var yd = h0.yard = h0.yard || {}, cs = yardCells(), have = p.pack.filter(function (it) { return it.id && I[it.id].yard; });
  var h = '<p class="small">Stone decorations can stand outside, along the edges of your yard. Pick one, then tap a spot. Tap a placed one with nothing picked to take it back. Carve them with Masonry.</p>';
  h += '<div class="row">' + (have.length ? have.map(function (it, i) { return '<button class="sm' + (ySel === it.id ? '' : ' g') + '" data-act="ydpick" data-v="' + it.id + '" data-fk="yp' + i + '">' + I[it.id].icon + ' ' + esc(I[it.id].name) + (it.n > 1 ? ' ×' + it.n : '') + '</button>'; }).join('') : '<span class="mut small">No stone decorations in your pack.</span>') + '</div>';
  var row = function (r, lab) { var c2 = cs.filter(function (c) { return c.row === r; }); return '<p class="small"><b>' + lab + '</b></p><div style="display:grid;grid-template-columns:repeat(' + Math.min(12, c2.length) + ',1fr);gap:3px;max-width:420px">' + c2.map(function (c) { var d = yd[c.k]; return '<button class="' + (d ? '' : 'g') + '" style="min-height:34px;padding:0;font-size:16px" data-act="ydput" data-v="' + c.k + '" aria-label="' + (d ? esc(I[d].name) : 'Empty spot') + '">' + (d ? I[d].icon : '·') + '</button>'; }).join('') + '</div>'; };
  return h + row('n', 'North edge') + row('e', 'East side') + row('s', 'South edge');
};
function ydPut(k) {
  var p = G.p, yd = p.home.yard = p.home.yard || {}; if (!yardCells().some(function (c) { return c.k === k; })) return;
  if (yd[k] && !ySel) { TR.addItem(p.pack, { id: yd[k], n: 1 }); delete yd[k]; }
  else if (ySel && TR.count(ySel) > 0) { if (yd[k]) TR.addItem(p.pack, { id: yd[k], n: 1 }); TR.take(ySel, 1); yd[k] = ySel; if (TR.count(ySel) < 1) ySel = null; p.masonPlaced = (p.masonPlaced || 0) + 1; }
  var m = TR.getMap('world'); TR.applyHome(m); TR.save && TR.save();
}
var baseHome = TR.applyHome;
TR.applyHome = function (m) {
  baseHome.apply(this, arguments); var h = G.p && G.p.home; if (!h || !h.built || !m || m.kind !== 'world') return;
  yardCells().forEach(function (c) { var i = c.y * m.w + c.x, o = m.objs[i]; if (o && o.yardDec) delete m.objs[i]; });
  Object.keys(h.yard || {}).forEach(function (k) { var q = k.split(','), x = +q[0], y = +q[1], id = h.yard[k], Q = MASON[id]; if (!Q) return; var i = y * m.w + x; if (m.objs[i] && !m.objs[i].yardDec) return; m.objs[i] = { k: 'decor', d: id, name: Q[0], solid: 1, yardDec: 1 }; });
  if (TR.clearChunks) TR.clearChunks();
};
function drawStone(g, k, c, x, y, time) {
  var cx = x + 16, dk = function (s) { return TR.shade ? TR.shade(c, s) : c; };
  if (k === 'gwall') { g.fillStyle = c; g.fillRect(x, y + 12, 32, 16); g.fillStyle = 'rgba(0,0,0,.18)'; for (var r = 0; r < 2; r++) for (var i = 0; i < 4; i++) g.fillRect(x + (r ? 4 : 0) + i * 9, y + 13 + r * 8, 1, 7); g.fillRect(x, y + 20, 32, 1); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x, y + 12, 32, 2); g.fillStyle = '#4a8a3a'; g.fillRect(x + 3, y + 10, 4, 3); g.fillRect(x + 22, y + 10, 5, 3); }
  else if (k === 'bench') { g.fillStyle = c; g.fillRect(x + 3, y + 14, 26, 5); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 3, y + 18, 26, 1); g.fillStyle = c; g.fillRect(x + 6, y + 19, 4, 9); g.fillRect(x + 22, y + 19, 4, 9); }
  else if (k === 'splanter') { g.fillStyle = c; g.fillRect(x + 6, y + 16, 20, 12); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + 6, y + 16, 20, 2); g.fillStyle = '#3a7a3a'; g.fillRect(x + 8, y + 12, 16, 5); ['#e84a6a', '#ffd34d', '#c98bff'].forEach(function (f, i) { g.fillStyle = f; g.beginPath(); g.arc(x + 11 + i * 5, y + 11 + (i % 2), 2.4, 0, 7); g.fill(); }); }
  else if (k === 'column') { g.fillStyle = c; g.fillRect(x + 9, y - 6, 14, 34); g.fillRect(x + 6, y - 8, 20, 4); g.fillRect(x + 6, y + 25, 20, 4); g.fillStyle = 'rgba(0,0,0,.14)'; [12, 16, 20].forEach(function (q) { g.fillRect(x + q, y - 4, 1, 29); }); }
  else if (k === 'birdbath') { g.fillStyle = c; g.fillRect(x + 13, y + 14, 6, 14); g.fillRect(x + 9, y + 26, 14, 3); g.beginPath(); g.ellipse(cx, y + 13, 11, 4, 0, 0, 7); g.fill(); g.fillStyle = '#7ab8ec'; g.beginPath(); g.ellipse(cx, y + 12.5, 8, 2.4, 0, 0, 7); g.fill(); g.fillStyle = '#5a4a3a'; g.fillRect(x + 21, y + 7, 4, 3); g.fillRect(x + 24, y + 8, 2, 1); }
  else if (k === 'owl') { g.fillStyle = dk(-20); g.fillRect(x + 8, y + 24, 16, 5); g.fillStyle = c; g.beginPath(); g.ellipse(cx, y + 16, 7, 9, 0, 0, 7); g.fill(); g.beginPath(); g.arc(cx, y + 7, 6, 0, 7); g.fill(); g.fillStyle = dk(-35); g.beginPath(); g.arc(cx - 2.5, y + 7, 1.6, 0, 7); g.arc(cx + 2.5, y + 7, 1.6, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx - 5, y + 2); g.lineTo(cx - 3, y - 1); g.lineTo(cx - 1, y + 2); g.moveTo(cx + 5, y + 2); g.lineTo(cx + 3, y - 1); g.lineTo(cx + 1, y + 2); g.fill(); }
  else if (k === 'lion') { g.fillStyle = dk(-20); g.fillRect(x + 3, y + 24, 26, 5); g.fillStyle = c; g.fillRect(x + 6, y + 15, 18, 9); g.beginPath(); g.arc(x + 22, y + 12, 7, 0, 7); g.fill(); g.fillStyle = dk(-12); g.beginPath(); g.arc(x + 22, y + 12, 4.5, 0, 7); g.fill(); g.fillStyle = c; g.fillRect(x + 4, y + 13, 3, 6); g.fillStyle = dk(-35); g.fillRect(x + 23, y + 11, 1.5, 1.5); }
  else if (k === 'knight') { g.fillStyle = dk(-20); g.fillRect(x + 8, y + 25, 16, 4); g.fillStyle = c; g.fillRect(x + 12, y + 6, 8, 19); g.beginPath(); g.arc(cx, y + 3, 5, 0, 7); g.fill(); g.fillRect(x + 9, y + 9, 14, 3); g.fillRect(x + 22, y - 4, 2, 24); g.fillRect(x + 19, y + 12, 8, 2); g.fillStyle = dk(-30); g.fillRect(cx - 3, y + 2, 6, 1.4); }
  else if (k === 'fountain') { g.fillStyle = c; g.beginPath(); g.ellipse(cx, y + 24, 15, 5, 0, 0, 7); g.fill(); g.fillStyle = '#5a9ad8'; g.beginPath(); g.ellipse(cx, y + 23, 12, 3.4, 0, 0, 7); g.fill(); g.fillStyle = c; g.fillRect(x + 14, y + 8, 4, 15); g.beginPath(); g.ellipse(cx, y + 9, 7, 2.5, 0, 0, 7); g.fill(); var t = (time || 0) * 3; g.strokeStyle = 'rgba(200,235,255,.8)'; g.lineWidth = 1.2; for (var j = 0; j < 3; j++) { var ph = (t + j / 3) % 1; g.beginPath(); g.moveTo(cx, y + 6); g.quadraticCurveTo(cx + (j - 1) * 6, y + 2 - ph * 2, cx + (j - 1) * 10, y + 9 + ph * 12); g.stroke(); } }
  else if (k === 'obelisk') { g.fillStyle = c; g.beginPath(); g.moveTo(x + 10, y + 28); g.lineTo(x + 13, y - 6); g.lineTo(cx, y - 10); g.lineTo(x + 19, y - 6); g.lineTo(x + 22, y + 28); g.closePath(); g.fill(); var tw = (Math.sin((time || 0) * 3) + 1) / 2; g.fillStyle = 'rgba(200,230,255,' + (0.5 + tw * 0.5).toFixed(2) + ')'; [[cx, y], [cx - 2, y + 10], [cx + 2, y + 18]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], 1.6, 0, 7); g.fill(); }); }
}

/* ================= festivals all year ================= */
var FESTS = {
  spring: { id: 'bloom', name: 'Bloom Fair', icon: '🌸', col: '#f2a0c0', col2: '#8ee0b0', token: 'tok_bloom', tokenName: 'Fair Blossom', tokenIcon: '🌸', boss: 'hol_thornqueen', title: 'Bloom Fair Champion', prize: { slot: 'amulet', name: 'Bloom Garland', mods: { hp: 12, regen: 2, luck: 10 }, d: 'Woven from the first flowers of spring.' }, intro: 'Spring is here, and the Bloom Fair is on! The towns need flowers, and the Thornqueen is tangling up the meadows.', step2: 'Hang a garland on the fair pole in each town.' },
  summer: { id: 'midsummer', name: 'Midsummer Games', icon: '☀️', col: '#ffd34d', col2: '#ff8a3d', token: 'tok_sun', tokenName: 'Sun Token', tokenIcon: '🌞', boss: 'hol_blazebeetle', title: 'Midsummer Champion', prize: { slot: 'ring', name: 'Sun Medal Ring', mods: { str: 6, dex: 6, dmgp: 8 }, d: 'Given to the winner of the Midsummer Games.' }, intro: 'The Midsummer Games have begun! Win Sun Tokens from monsters, cheer at every town, then beat the great Blaze Beetle.', step2: 'Ring the games bell on the pole in each town.' },
  fall: { id: 'harvest', name: 'Harvest Moon Night', icon: '🌕', col: '#ff9a3d', col2: '#7a4ab8', token: 'tok_harvest', tokenName: 'Harvest Lantern', tokenIcon: '🏮', boss: 'hol_scarecrow', title: 'Harvest Moon Hero', prize: { slot: 'amulet', name: 'Harvest Moon Charm', mods: { int: 8, spell: 12, luck: 10 }, d: 'A small silver moon on a ribbon of autumn colors.' }, intro: 'The harvest moon is rising! Gather lanterns, light up every town, and stop the Hollow Scarecrow before it scares off the harvest.', step2: 'Light a lantern on the pole in each town.' },
  winter: { id: 'starlight', name: 'Starlight Vigil', icon: '✨', col: '#bfe8ff', col2: '#c9b8ff', token: 'tok_star', tokenName: 'Star Ember', tokenIcon: '✨', boss: 'hol_shiverwisp', title: 'Keeper of Starlight', prize: { slot: 'amulet', name: 'Starlight Pendant', mods: { hp: 15, armp: 15 }, d: 'It glows softly, like a star on a cold night.' }, intro: 'Winter has come, and we keep the Starlight Vigil! Gather star embers, light the town poles, and chase away the Shiver Wisp.', step2: 'Place a star ember on the pole in each town.' }
};
H.FESTS = FESTS;
Object.keys(FESTS).forEach(function (k) { var F = FESTS[k]; item(F.token, { name: F.tokenName, t: 'quest', icon: F.tokenIcon, w: 0.05, v: 0, stack: 1, d: 'A token for the ' + F.name + '. The Festival Herald in Thistlereach wants these.' }); if (X && X.addTitle) X.addTitle({ id: 'hol_' + F.id, name: F.title, how: 'Finish the ' + F.name, ok: function (p) { return !!(p.hol && p.hol[F.id + '_done']); } }); });
mon('hol_thornqueen', { hol: 1, name: 'The Thornqueen', hp: 650, dmg: [10, 18], arm: 10, sk: 60, spd: 2.0, atk: 2.0, ag: 8, loot: [['herb_moonpetal', 1, 2, 4]], gold: [60, 120], shape: 'plant', c1: '#e84a8a', c2: '#3a7a3a', size: 1.5 });
mon('hol_blazebeetle', { hol: 1, name: 'The Blaze Beetle', hp: 700, dmg: [11, 19], arm: 22, sk: 62, spd: 2.0, atk: 2.2, ag: 8, loot: [['ember_shard', 1, 1, 3]], gold: [60, 120], shape: 'beetle', c1: '#ff8a1a', c2: '#ffe36b', size: 1.4 });
mon('hol_scarecrow', { hol: 1, name: 'The Hollow Scarecrow', hp: 680, dmg: [12, 20], arm: 12, sk: 62, spd: 2.3, atk: 2.1, ag: 8, loot: [['flax', 1, 4, 8], ['cloth', 1, 2, 4]], gold: [60, 120], shape: 'brigand', c1: '#a0703f', c2: '#ff9a3d', size: 1.3 });
mon('hol_shiverwisp', { hol: 1, name: 'The Shiver Wisp', hp: 620, dmg: [12, 20], arm: 8, sk: 64, spd: 2.6, atk: 2.0, ag: 9, slowHit: 1, loot: [['glowdust', 1, 2, 4]], gold: [60, 120], shape: 'wisp', c1: '#bfe8ff', c2: '#ffffff', size: 1.4 });
function dayIdx() { return Math.floor((Date.now() + ((TR.lands && TR.lands.dayShift) || 0) * 86400000 - new Date().getTimezoneOffset() * 60000) / 86400000); }
H.now = function () {
  if (H.force) return { F: FESTS[H.force], key: H.force + '-forced', left: 12 * 3600000 };
  var d = dayIdx(), season = ['spring', 'summer', 'fall', 'winter'][Math.floor(d / 2) % 4];
  if (d % 2 !== 0) return null;
  var shift = ((TR.lands && TR.lands.dayShift) || 0) * 86400000, endMs = (d + 1) * 86400000 + new Date().getTimezoneOffset() * 60000 - shift;
  return { F: FESTS[season], key: season + '-' + Math.floor(d / 2), left: Math.max(0, endMs - Date.now()) };
};
H.next = function () { var d = dayIdx(), n = d % 2 === 0 ? d + 2 : d + 1; return { F: FESTS[['spring', 'summer', 'fall', 'winter'][Math.floor(n / 2) % 4]], hours: Math.max(1, Math.round(((n - d) * 24) - (new Date().getHours() + new Date().getMinutes() / 60))) }; };
(function () { var q = /[?&]hol=(\w+)/.exec(location.search); if (q && FESTS[q[1]] && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) H.force = q[1]; })();
function hq() { var p = G.p, n = H.now(); if (!n) return null; p.hol = p.hol || {}; var q = p.hol.cur; if (!q || q.key !== n.key) q = p.hol.cur = { key: n.key, fid: n.F.id, step: 0, poles: {} }; return q; }
var HERALD = { id: 'herald', name: 'Festival Herald Pip', role: 'herald', col: '#c04a8a', hat: '#ffd34d', greet: 'Every season starts with a festival! Come back on the first day of each season.' };
TR.NPCS.push(HERALD);
TR.NPC_TABS.herald = [['holiday', 'Festival'], ['buy', 'Treats']];
TR.SHOP.herald = ['hot_cocoa', 'cooked_meat', 'bandage'];
function townsList() { return TR.getMap('world').towns || []; }
H.heraldHtml = function () {
  var n = H.now(), p = G.p;
  var cal = '<p class="small mut">Festivals happen on the first day of each season: 🌸 Bloom Fair in spring, ☀️ Midsummer Games in summer, 🌕 Harvest Moon Night in fall and ✨ Starlight Vigil in winter. Each season lasts 2 days. The ❄️ Frostfair still comes every December.</p>';
  if (!n) { var nx = H.next(); return '<p>“No festival today, but the ' + nx.F.icon + ' ' + nx.F.name + ' starts in about ' + nx.hours + ' hours. I can hardly wait!”</p>' + cal; }
  var F = n.F, q = hq(), done = q.step >= 4, hrs = Math.max(1, Math.round(n.left / 3600000));
  var h = '<h3>' + F.icon + ' ' + esc(F.name) + '</h3><p class="small">Ends in about ' + hrs + ' hour' + (hrs > 1 ? 's' : '') + '.</p>';
  if (done) return h + '<p>“You did it! Thank you for making the ' + esc(F.name) + ' special.”</p>' + cal;
  if (!q.step) return h + '<p>“' + esc(F.intro) + '”</p><p class="small">Three quests. The reward is ' + (p.hol[F.id + '_done'] ? '300 gold' : 'the ' + esc(F.prize.name) + ', 300 gold and the title ' + esc(F.title)) + '.</p><button data-act="holgo" data-fk="hg">I\'ll help!</button>' + cal;
  var tasks = ['', 'Bring 10 ' + F.tokenName + 's. Monsters drop them during the festival.', F.step2, 'Defeat ' + M[F.boss].name + ', just outside Thistlereach.'], ready = false;
  if (q.step === 1) ready = TR.count(F.token) >= 10; else if (q.step === 2) ready = townsList().every(function (t) { return q.poles[t.id]; }); else if (q.step === 3) ready = !!q.boss;
  h += '<p><b>Quest ' + q.step + ' of 3:</b> ' + esc(tasks[q.step]) + '</p>';
  if (q.step === 1) h += '<p class="small">You have ' + TR.count(F.token) + ' of 10.</p>';
  if (q.step === 2) h += '<ul class="small">' + townsList().map(function (t) { return '<li>' + (q.poles[t.id] ? '✅ ' : '⬜ ') + esc(t.name) + '</li>'; }).join('') + '</ul>';
  return h + '<button data-act="holturn" data-fk="ht"' + (ready ? '' : ' disabled') + '>' + (ready ? 'Turn it in' : 'Not done yet') + '</button>' + cal;
};
function holAct(a) {
  var n = H.now(); if (!n) return; var F = n.F, q = hq(), p = G.p;
  if (a === 'holgo' && !q.step) { q.step = 1; msg('Festival quest: bring the Festival Herald 10 ' + F.tokenName + 's from monsters.', 'quest'); }
  else if (a === 'holturn') {
    if (q.step === 1 && TR.count(F.token) >= 10) { TR.take(F.token, 10); q.step = 2; msg('Next: ' + F.step2, 'quest'); }
    else if (q.step === 2 && townsList().every(function (t) { return q.poles[t.id]; })) { q.step = 3; msg('Last quest: defeat ' + M[F.boss].name + ' just outside Thistlereach. It\'s marked on your map.', 'quest'); }
    else if (q.step === 3 && q.boss) {
      q.step = 4; var first = !p.hol[F.id + '_done']; p.hol[F.id + '_done'] = (p.hol[F.id + '_done'] || 0) + 1; p.gold += 300;
      if (first) TR.addItem(p.pack, TR.mkGear(F.prize.slot, null, { name: F.prize.name, mods: JSON.parse(JSON.stringify(F.prize.mods)), rar: 3, d: F.prize.d }));
      msg('The ' + F.name + ' is a success! You get 300 gold' + (first ? ', the ' + F.prize.name + ' and the title ' + F.title : '') + '.', 'quest'); TR.ui && TR.ui.toast(F.name + ' complete!'); TR.stinger && TR.stinger('victory');
    }
  }
  TR.save && TR.save();
}
function usePole(o) {
  var n = H.now(); if (!n) { msg('A festival pole. On the first day of each season it is dressed up for a festival.', 'info'); return; }
  var F = n.F, q = hq(); if (q.step !== 2) { msg('The ' + F.name + ' pole is covered in ' + (F.id === 'bloom' ? 'flowers' : F.id === 'harvest' ? 'lanterns' : F.id === 'starlight' ? 'stars' : 'ribbons') + '. The Festival Herald in Thistlereach has quests.', 'info'); return; }
  if (q.poles[o.town]) { msg('You already did this town.', 'info'); return; }
  q.poles[o.town] = 1; fx(o.x + 0.5, o.y - 0.5, F.col, 14); TR.sfx('quest');
  var left = townsList().filter(function (t) { return !q.poles[t.id]; }).length; msg(left ? 'Done! ' + left + ' town' + (left > 1 ? 's' : '') + ' to go.' : 'Every town is ready! Go back to the Festival Herald.', 'quest'); TR.save && TR.save();
}
var baseLoot = X.extraLoot;
X.extraLoot = function (e) {
  var out = baseLoot.apply(this, arguments), n = H.now();
  if (n && G.p && e.M.ag !== 0 && !e.pet && !e.M.hol) { var q = hq(); if (q && q.step === 1 && Math.random() < 0.35) out.push({ id: n.F.token, n: 1 }); }
  return out;
};
var baseKill = X.onKill;
X.onKill = function (id, mine) {
  var r = baseKill.apply(this, arguments), Mo = M[id], n = H.now();
  if (Mo && Mo.hol && n && n.F.boss === id) { var q = hq(); if (q && q.step === 3 && !q.boss) { q.boss = 1; msg(Mo.name + ' is beaten! Go tell the Festival Herald.', 'quest'); } bossNext = Date.now() + 120000; }
  return r;
};
var bossNext = 0;
setInterval(function () {
  var p = G.p, n = H.now(); if (!p || !G.map || G.map.kind !== 'world' || !n || !iRun()) return;
  var w = G.map, s = w.holBoss; if (!s || Date.now() < bossNext) return;
  if (Math.hypot(p.x - s.x, p.y - s.y) > 26) return;
  if (w.mobs.some(function (e) { return e.M && e.M.hol && e.hp > 0; })) return;
  var e = TR.spawnMob(w, n.F.boss, s.x + 0.5, s.y + 0.5); e.st = 'idle';
  msg(n.F.icon + ' ' + M[n.F.boss].name + ' appears outside Thistlereach!', 'warn');
}, 2000);

/* ================= world placement ================= */
function placeWorld(m) {
  if (m.imbDone) return; m.imbDone = true; m.forges = []; m.poles = []; m.quarries = [];
  (m.towns || []).forEach(function (t) {
    var cx = Math.floor(t.x + t.w / 2), cy = Math.floor(t.y + t.h / 2);
    var f = spotNear(m, cx + 5, cy - 4, 10); if (f) { m.objs[f.y * m.w + f.x] = { k: 'runeforge', solid: 1, name: 'Runeforge' }; m.forges.push({ town: t.id, x: f.x, y: f.y }); }
    var pl = spotNear(m, cx - 2, cy + 2, 8); if (pl) { m.objs[pl.y * m.w + pl.x] = { k: 'festpole', solid: 1, town: t.id, x: pl.x, y: pl.y, name: 'Festival pole' }; m.poles.push({ town: t.id, x: pl.x, y: pl.y }); }
    if (t.id === 'thistle') { var hs = spotNear(m, cx + 1, cy + 4, 8); m.npcSpots.herald = hs ? { x: hs.x + 0.5, y: hs.y + 0.5 } : { x: cx + 0.5, y: cy + 1.5 }; }
  });
  if (!m.npcSpots.herald) m.npcSpots.herald = { x: TR.TOWN.x + TR.TOWN.w / 2 + 1.5, y: TR.TOWN.y + TR.TOWN.h / 2 + 2.5 };
  var L = TR.lands;
  if (L) {
    QUARRY.forEach(function (q, qi) { L.biomeSpots(m, q[0], 7100 + qi * 11, q[3], 18).forEach(function (s) { if (m.objs[s.y * m.w + s.x]) return; var idx = m.quarries.length; m.quarries.push({ x: s.x, y: s.y, qi: qi }); m.objs[s.y * m.w + s.x] = { k: 'quarry', solid: 1, qi: qi, idx: idx, x: s.x, y: s.y, name: { granite: 'Granite quarry', sand: 'Sandstone quarry', marble: 'Marble quarry' }[q[1]] }; }); });
    var T0 = TR.TOWN; for (var k = 0; k < 40 && !m.holBoss; k++) { var a = 2.2 + k * 0.6, rr = 14 + (k % 4) * 2, x = Math.floor(T0.x + T0.w / 2 + Math.cos(a) * rr), y = Math.floor(T0.y + T0.h / 2 + Math.sin(a) * rr); if (L.open3(m, x, y)) m.holBoss = { x: x, y: y }; }
  }
}
var baseMakeW = TR.makeWorld;
TR.makeWorld = function () { var m = baseMakeW.apply(this, arguments); placeWorld(m); return m; };

/* ================= drawing ================= */
var baseDraw = TR.drawObj;
TR.drawObj = function (g, o, x, y, time) {
  var cx = x + 16;
  if ((o.k === 'decor' || o.k === 'decorlit') && MASON[o.d]) { var Q = MASON[o.d]; g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(cx, y + 28, 11, 3, 0, 0, 7); g.fill(); drawStone(g, Q[2], Q[3], x, y, time); return; }
  if (o.k === 'runeforge') {
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cx, y + 29, 13, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#4a4e5a'; g.fillRect(x + 4, y + 14, 24, 15); g.fillStyle = '#5e6372'; g.fillRect(x + 2, y + 10, 28, 6); g.fillStyle = '#3a3e48'; g.fillRect(x + 8, y + 18, 16, 11);
    var t = time || 0, gl = (Math.sin(t * 2.4) + 1) / 2; g.fillStyle = 'rgba(150,200,255,' + (0.45 + gl * 0.5).toFixed(2) + ')';
    [[9, 21], [14, 24], [19, 21], [23, 25]].forEach(function (q) { g.fillRect(x + q[0], y + q[1], 2.4, 2.4); });
    g.fillStyle = 'rgba(190,160,255,' + (0.3 + gl * 0.4).toFixed(2) + ')'; g.beginPath(); g.arc(cx, y + 6, 4 + gl * 1.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, y + 6, 1.6, 0, 7); g.fill();
    return;
  }
  if (o.k === 'festpole') {
    var n = H.now(), F = n && n.F; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, y + 29, 8, 3, 0, 0, 7); g.fill();
    g.fillStyle = '#8a5e34'; g.fillRect(x + 14, y - 14, 4, 43); g.fillStyle = '#6b4a2c'; g.fillRect(x + 17, y - 14, 1, 43);
    if (F) {
      var tt = time || 0; [F.col, F.col2, '#ffffff'].forEach(function (c, i) { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, y - 12); g.quadraticCurveTo(cx + (i - 1) * 10 + Math.sin(tt * 2 + i) * 2, y, cx + (i - 1) * 14, y + 14); g.stroke(); });
      g.font = '14px sans-serif'; g.textAlign = 'center'; g.fillText(F.icon, cx, y - 14);
    } else { g.fillStyle = '#c9a060'; g.beginPath(); g.arc(cx, y - 14, 3, 0, 7); g.fill(); }
    return;
  }
  if (o.k === 'quarry') {
    var q = QUARRY[o.qi] || QUARRY[0], col = I['stone_' + q[1]].col;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, y + 28, 14, 4, 0, 0, 7); g.fill();
    g.fillStyle = TR.shade ? TR.shade(col, -25) : col; g.fillRect(x + 2, y + 10, 28, 18); g.fillStyle = col; g.fillRect(x + 4, y + 6, 12, 10); g.fillRect(x + 17, y + 9, 11, 9); g.fillRect(x + 6, y + 18, 20, 8);
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.strokeRect(x + 4.5, y + 6.5, 11, 9); g.strokeRect(x + 17.5, y + 9.5, 10, 8); g.strokeRect(x + 6.5, y + 18.5, 19, 7);
    g.fillStyle = '#8a5e34'; g.fillRect(x + 25, y + 20, 2, 9); g.fillStyle = '#9a9a96'; g.fillRect(x + 23, y + 19, 6, 2);
    return;
  }
  return baseDraw.apply(this, arguments);
};

/* ================= interact, panels, buttons, map ================= */
var baseInteract = TR.interactObj;
TR.interactObj = function (o, k) {
  if (o && o.k === 'runeforge') { TR.ui.open('imbue'); return; }
  if (o && o.k === 'festpole') { usePole(o); return; }
  if (o && o.k === 'quarry') { quarry(o); return; }
  return baseInteract.apply(this, arguments);
};
TR.npcTabs.holiday = function () { return H.heraldHtml(); };
H.panel = function (cur) {
  if (cur === 'imbue') return ['🔮 Runeforge', H.imbueHtml()];
  if (cur === 'yard') return ['🗿 Your yard', H.yardHtml()];
  return null;
};
H.act = function (a, v) {
  if (a === 'imtab') { imTab = v; return 'r'; }
  if (a === 'imsel') { imSel = +v; imProp = null; return 'r'; }
  if (a === 'improp') { imProp = v; imTier = 0; return 'r'; }
  if (a === 'imbuego') { imbueGo(+v); return 'r'; }
  if (a === 'unravel') { unravel(+v); return 'r'; }
  if (a === 'ydpick') { ySel = ySel === v ? null : v; return 'r'; }
  if (a === 'ydput') { ydPut(v); return 'r'; }
  if (a === 'yard') { TR.ui.open('yard'); return 'stop'; }
  if (a === 'holgo' || a === 'holturn') { holAct(a); return 'r'; }
  return null;
};
H.mapMarks = function (m, label, leg) {
  if (m.kind !== 'world') return;
  (m.forges || []).forEach(function (f) { label(f.x, f.y - 0.6, '🔮', '#c9b8ff'); });
  var n = H.now();
  if (n) {
    var sp = m.npcSpots.herald; if (sp) label(sp.x, sp.y - 1, n.F.icon + ' Herald', '#ffe9a8');
    var q = G.p.hol && G.p.hol.cur; if (q && q.step === 3 && m.holBoss) label(m.holBoss.x, m.holBoss.y, '⚔️ ' + M[n.F.boss].name, '#ffb3a8');
    if (q && q.step === 2) (m.poles || []).forEach(function (pl) { if (!q.poles[pl.town]) label(pl.x, pl.y - 0.6, n.F.icon, '#ffe9a8'); });
    leg.push(n.F.icon + ' The ' + n.F.name + ' is on today! See the Festival Herald in Thistlereach.');
  }
  var seen = G.p.quarries || {}; (m.quarries || []).forEach(function (qq, i) { if (seen[i]) label(qq.x, qq.y, '⛏', '#d8d0c0'); });
};
(function () {
  var S = TR.soc; if (!S) return;
  var bp = S.panel; S.panel = function (c) { var r = H.panel(c) || bp(c); if (c === 'decor' && r && G.p.home && G.p.home.built) r = [r[0], r[1] + '<div class="row" style="margin-top:8px"><button class="g" data-act="yard" data-fk="ydb">🗿 Decorate your yard</button></div>']; return r; };
  var ba = S.act; S.act = function (a, v, b) { var r = H.act(a, v, b); return r !== null && r !== undefined ? r : ba(a, v, b); };
  var bm = S.mapMarks; S.mapMarks = function (m, label, leg) { bm(m, label, leg); H.mapMarks(m, label, leg); };
})();
if (TR.trv && TR.trv.status) { var baseSt = TR.trv.status; TR.trv.status = function () { var s = baseSt.apply(this, arguments), n = H.now(); return n ? (s ? s + ' ' : '') + n.F.icon + ' ' + n.F.name : s; }; }
if (ACH) ACH.push(
  ['imbue10', 'Runesmith', 'Imbue gear 10 times', function (p) { return ((p.imbStats || {}).imbue || 0) >= 10; }, 300],
  ['mason10', 'Stonemason', 'Place 10 stone decorations in your yard', function (p) { return (p.masonPlaced || 0) >= 10; }, 250],
  ['festall', 'Festival Friend', 'Finish all four season festivals', function (p) { return !!(p.hol && ['bloom', 'midsummer', 'harvest', 'starlight'].every(function (k) { return p.hol[k + '_done']; })); }, 500]
);
})();

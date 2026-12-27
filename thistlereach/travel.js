/* Thistlereach: moongates and the rune book, rare colored ore veins, cloaks and dyes,
   rare glowing monsters, and pack animals that carry your things.
   All names, places and creatures are made up for this game. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, M = TR.MONSTERS, B = TR.B, X = TR.ex;
var V = TR.trv = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function item(id, o) { o.id = id; I[id] = o; }
function mon(id, o) { o.id = id; M[id] = o; }
function rec(o) { TR.RECIPES.push(o); }
function dirty() { if (TR.ui) { TR.ui.dirty(); if (TR.ui.isOpen && TR.ui.isOpen()) TR.ui.render(); } }
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function fx(x, y, c, n) { for (var i = 0; i < (n || 8); i++) G.fx.push({ k: 'pt', x: x, y: y, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3, c: c, life: 0.4 + Math.random() * 0.5, max: 0.9 }); }
function townsOf(m) { return m.towns || []; }
function townName(id) { var t = townsOf(TR.getMap('world')).filter(function (q) { return q.id === id; })[0]; return t ? t.name : id; }
function fighting() { var p = G.p; return G.now - (p.lastHit || -99) < 8; }
var L = TR.lands;

/* ================= rare colored ores ================= */
var CM = [
  { id: 'rosecopper', name: 'Rose Copper', req: 15, mult: 1.2, col: '#e8907e', v: 10, biome: B.HILLS, w: ['luck', 10], a: ['luck', 10], fact: 'Rose Copper is made up for this game. Real copper slowly turns green outside, which is why the Statue of Liberty is green.' },
  { id: 'duskiron', name: 'Duskiron', req: 35, mult: 1.45, col: '#5d6488', v: 20, biome: B.MOOR, w: ['dmgp', 8], a: ['armp', 12], fact: 'Duskiron is made up. Real steel turns dark blue when smiths heat it and cool it in oil, a trick called bluing.' },
  { id: 'sungold', name: 'Sungold', req: 50, mult: 1.7, col: '#f2c440', v: 35, biome: B.DESERT, w: ['spell', 10], a: ['spell', 10], fact: 'Sungold is made up. Real gold never rusts, so gold coins from old shipwrecks still shine.' },
  { id: 'verdite', name: 'Verdite', req: 70, mult: 2.05, col: '#3fbf74', v: 55, biome: B.SWAMP, w: ['spdp', 10], a: ['regen', 2], fact: 'Verdite is made up. Real malachite is a bright green mineral that contains copper.' },
  { id: 'starsilver', name: 'Starsilver', req: 90, mult: 2.6, col: '#a8c8ff', v: 90, biome: B.SNOW, w: ['dmgp', 15], a: ['hp', 15], fact: 'Starsilver is made up. Real meteorites that fall from space are often made of iron and nickel.' }
];
function addMetal(m) {
  m.colored = 1; TR.METALS.push(m); TR.METAL[m.id] = m;
  item('ore_' + m.id, { name: m.name + ' Ore', t: 'res', icon: '🪨', w: 2, v: m.v, stack: 1, col: m.col, d: 'A rare colored ore. ' + m.fact });
  item('ingot_' + m.id, { name: m.name + ' Ingot', t: 'res', icon: '🧱', w: 1, v: m.v * 3, stack: 1, col: m.col, d: 'A rare colored ingot. Gear made from it keeps its color and gets a bonus.' });
  rec({ skill: 'mining', cat: 'Smelting', req: m.req, out: ['ingot_' + m.id, 1], need: [['ore_' + m.id, 2]], station: 'forge', name: m.name + ' Ingot' });
  ['dagger', 'shortsword', 'longsword', 'battleaxe', 'kiteshield', 'helm', 'gauntlets', 'greaves', 'chestplate', 'plateboots', 'rapier', 'mace', 'warhammer'].forEach(function (g) {
    if (!TR.GEAR[g]) return;
    rec({ skill: 'smithing', cat: 'Smithing', mat: m.id, req: Math.min(99, m.req + TR.GEAR[g].req), gear: g, need: [['ingot_' + m.id, TR.GEAR[g].cost]], station: 'anvil', tool: 'smith_hammer' });
  });
}
CM.forEach(addMetal);
V.CM = CM; V.addMetal = addMetal;
function bonusText(m) { var f = function (b) { var Mo = TR.MODS.filter(function (x) { return x.k === b[0]; })[0]; return Mo ? Mo.fmt.replace('{v}', b[1]) : ''; }; return m.w[0] === m.a[0] ? f(m.w) + ' on weapons and armor' : f(m.w) + ' on weapons, ' + f(m.a) + ' on armor'; }
// gear made from a colored metal gets that metal's bonus
var baseMk = TR.mkGear;
TR.mkGear = function (g, mat, o) {
  var it = baseMk.apply(this, arguments), Mt = TR.METAL[mat], Gd = TR.GEAR[g];
  if (Mt && Mt.colored && Gd && Gd.kind === 'metal') { var b = Gd.slot === 'weapon' ? Mt.w : Mt.a; it.mods = it.mods || {}; if (!it.mods[b[0]]) it.mods[b[0]] = b[1]; }
  return it;
};
// now and then normal mining turns up a streak of the colored ore of that land
var baseGive = TR.give;
TR.give = function (id, n, quiet) {
  var r = baseGive.apply(this, arguments);
  if (/^ore_/.test(id) && !(TR.METAL[id.slice(4)] || {}).colored && G.map && G.map.kind === 'world' && Math.random() < 0.025) {
    var b = G.map.b[Math.floor(G.p.y) * G.map.w + Math.floor(G.p.x)], c = CM.filter(function (m) { return m.biome === b && TR.skill('mining') >= m.req - 5; })[0];
    if (c) { baseGive('ore_' + c.id, 1); msg('You find a streak of ' + c.name + ' ore in the rock!', 'loot'); }
  }
  return r;
};
function veins() { var p = G.p; p.veins = p.veins || {}; return p.veins; }
function mineVein(o) {
  var p = G.p, m = TR.METAL[o.metal]; if (!m || p.dead) return;
  veins().seen = veins().seen || {}; veins().seen[o.idx] = 1;
  if (!TR.hasTool('pickaxe')) { msg('This is a vein of ' + m.name + ' ore. You need a pickaxe to mine it.', 'warn'); return; }
  var s = TR.skill('mining'); if (s < m.req - 10) { msg('This ' + m.name + ' vein is too hard for you yet. It needs about ' + m.req + ' Mining.', 'warn'); return; }
  var v = veins()[o.idx], now = Date.now(); if (!v || now > v.at) v = veins()[o.idx] = { n: 5, at: now + 20 * 60000 };
  if (v.n <= 0) { msg('This vein is mined out for now. It grows back in about ' + Math.ceil((v.at - now) / 60000) + ' minutes.', 'info'); return; }
  p.dir = o.x + 0.5 >= p.x ? 1 : -1; TR.sfx('mine'); fx(o.x + 0.5, o.y + 0.5, m.col, 6);
  var ok = Math.random() < clamp((s - m.req + 30) / 60, 0.15, 0.9); TR.gain('mining', m.req + 10, ok);
  if (ok) { v.n--; baseGive('ore_' + m.id, 1 + (s > m.req + 30 && Math.random() < 0.4 ? 1 : 0)); if (v.n === 0) msg('That is all the ' + m.name + ' ore here for now.', 'info'); }
  else msg('You chip at the ' + m.name + ' vein but nothing breaks loose.', 'info');
  TR.save && TR.save();
}

/* ================= moongates ================= */
var WILD_GATES = [[B.SNOW, 'Frostveil'], [B.SWAMP, 'Mirewood'], [B.ASH, 'Cinderreach']];
function gateSpotNear(m, cx, cy) {
  for (var r = 0; r < 12; r++) for (var y = cy - r; y <= cy + r; y++) for (var x = cx - r; x <= cx + r; x++) {
    if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) !== r) continue;
    if (L && L.open3(m, x, y) && L.open3(m, x, y + 1)) return { x: x, y: y };
  }
  return null;
}
function placeAll(m) {
  if (m.trvDone || !L) return; m.trvDone = true;
  m.gates = [];
  townsOf(m).forEach(function (t) {
    var s = gateSpotNear(m, Math.floor(t.x + t.w / 2) + 5, Math.floor(t.y + t.h) + 4) || gateSpotNear(m, Math.floor(t.x) - 4, Math.floor(t.y + t.h / 2));
    if (!s) return; var idx = m.gates.length; m.gates.push({ id: t.id, name: t.name, town: t.id, x: s.x, y: s.y });
    m.objs[s.y * m.w + s.x] = { k: 'moongate', solid: 1, idx: idx, name: 'Moongate' };
  });
  WILD_GATES.forEach(function (wg, i) {
    var s = L.biomeSpots(m, wg[0], 4100 + i * 13, 1, 30)[0]; if (!s || m.objs[s.y * m.w + s.x]) return;
    var idx = m.gates.length; m.gates.push({ id: 'w' + i, name: wg[1], x: s.x, y: s.y });
    m.objs[s.y * m.w + s.x] = { k: 'moongate', solid: 1, idx: idx, name: 'Moongate' };
  });
  m.cveins = [];
  CM.forEach(function (c, ci) {
    L.biomeSpots(m, c.biome, 3100 + ci * 7, 4, 16).forEach(function (s) {
      if (m.objs[s.y * m.w + s.x]) return; var idx = m.cveins.length; m.cveins.push({ x: s.x, y: s.y, metal: c.id });
      m.objs[s.y * m.w + s.x] = { k: 'cvein', solid: 1, idx: idx, metal: c.id, x: s.x, y: s.y, name: c.name + ' vein' };
    });
  });
}
var baseMake = TR.makeWorld;
TR.makeWorld = function () { var m = baseMake.apply(this, arguments); placeAll(m); return m; };
function gates() { var p = G.p; p.gates = p.gates || {}; return p.gates; }
function gateOpen(g, i) { if (g.town) return TR.frontier && TR.frontier.visited().indexOf(g.town) >= 0; return !!gates()[i]; }
var curGate = 0;
function useGate(o) {
  var w = TR.getMap('world'), g = w.gates[o.idx]; if (!g) return;
  gates()[o.idx] = 1; if (g.town && TR.frontier) { var v = TR.frontier.visited(); if (v.indexOf(g.town) < 0) v.push(g.town); }
  curGate = o.idx; TR.ui.open('moongate');
}
V.gateHtml = function () {
  var w = TR.getMap('world'), here = w.gates[curGate], h = '<p class="small">The moongate shimmers. Step through to any gate you have opened. Town gates open once you have found that town. Gates out in the wild open when you touch them.</p><div class="list">';
  w.gates.forEach(function (g, i) {
    var open = gateOpen(g, i), isHere = i === curGate;
    h += '<div class="rec"><span class="ic">🌀</span><div class="grow"><b>' + esc(g.name) + '</b>' + (g.town ? '' : ' <small class="mut">(wild)</small>') + '<br><small class="mut">' + (isHere ? 'You are here.' : open ? 'Open.' : g.town ? 'Find ' + esc(g.name) + ' on foot to open this gate.' : 'Touch this gate once to open it.') + '</small></div>' +
      (isHere || !open ? '' : '<button class="sm" data-act="gatego" data-v="' + i + '" data-fk="gg' + i + '">Step through</button>') + '</div>';
  });
  return h + '</div>' + (here ? '' : '');
};
function gateGo(i) {
  var p = G.p, w = TR.getMap('world'), g = w.gates[i]; if (!g || p.dead || !gateOpen(g, i)) return;
  if (fighting()) { msg('The gate won\'t let you through while you are fighting.', 'warn'); return; }
  TR.ui.close(); fx(p.x, p.y - 0.4, '#9ad8ff', 14);
  TR.enterMap('world', g.x + 0.5, g.y + 1.6);
  fx(g.x + 0.5, g.y + 1.2, '#c9b8ff', 16); TR.sfx('pick');
  p.gateUses = (p.gateUses || 0) + 1;
  msg('You step through the moongate and come out at ' + g.name + '.', 'info'); TR.save && TR.save();
}

/* ================= the rune book ================= */
item('runebook', { name: 'Rune Book', t: 'use', icon: '📘', w: 1, v: 120, stack: 1, d: 'Mark up to 12 places with blank runes, then recall to them any time. Recalling costs 12 mana. Use it from your pack.' });
item('rune_blank', { name: 'Blank Rune', t: 'res', icon: '💠', w: 0.1, v: 12, stack: 1, d: 'A smooth stone. Use your Rune Book to mark the spot where you stand onto it.' });
['shop', 'healer'].forEach(function (k) { if (TR.SHOP[k]) TR.SHOP[k].push('runebook', 'rune_blank'); });
function book() { var p = G.p; p.runebook = p.runebook || []; return p.runebook; }
function placeName(x, y) {
  var best = null, bd = 1e9; townsOf(TR.getMap('world')).forEach(function (t) { var cx = t.x + t.w / 2, cy = t.y + t.h / 2, d = Math.hypot(cx - x, cy - y); if (d < bd) { bd = d; best = t; } });
  if (!best) return 'A marked place';
  var cx = best.x + best.w / 2, cy = best.y + best.h / 2; if (bd < Math.max(best.w, best.h) * 0.7) return 'In ' + best.name;
  var a = Math.atan2(y - cy, x - cx), dir = ['east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast'][(Math.round(a / (Math.PI / 4)) + 8) % 8];
  return (bd < 40 ? 'Just ' : 'Far ') + dir + ' of ' + best.name;
}
V.bookHtml = function () {
  var p = G.p, bk = book(), h = '<p class="small">Marks: <b>' + bk.length + '</b> / 12 · Blank runes: <b>' + TR.count('rune_blank') + '</b> · Recalling costs 12 mana and takes a moment. Getting hit stops it.</p>';
  h += '<div class="row"><button data-act="rbmark" data-fk="rbm"' + (TR.count('rune_blank') < 1 || bk.length >= 12 ? ' disabled' : '') + '>💠 Mark this spot</button></div>';
  if (TR.count('rune_blank') < 1) h += '<p class="small mut">Mabel the Provisioner and the healers sell blank runes.</p>';
  h += '<div class="list">' + (bk.length ? bk.map(function (r, i) { return '<div class="rec"><span class="ic">💠</span><div class="grow"><b>' + esc(r.n) + '</b></div><div class="col"><button class="sm" data-act="rbgo" data-v="' + i + '" data-fk="rbg' + i + '">Recall</button><button class="sm g" data-act="rbdel" data-v="' + i + '" data-fk="rbd' + i + '">Remove</button></div></div>'; }).join('') : '<p class="mut">No places marked yet.</p>') + '</div>';
  return h;
};
function rbMark() {
  var p = G.p, bk = book();
  if (G.map.kind !== 'world') { msg('The rune won\'t take a mark down here. Mark places out in the open world.', 'warn'); return; }
  if (p.sailing) { msg('The rune can\'t hold a spot on moving water. Mark a place on land.', 'warn'); return; }
  if (bk.length >= 12 || TR.count('rune_blank') < 1) return; TR.take('rune_blank', 1);
  bk.push({ n: placeName(p.x, p.y), x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 });
  fx(p.x, p.y - 0.4, '#8fd8ff', 10); TR.sfx('pick'); msg('You mark this spot: ' + bk[bk.length - 1].n + '.', 'info'); TR.save && TR.save();
}
var recalling = null;
function rbGo(i) {
  var p = G.p, r = book()[i]; if (!r || p.dead || recalling) return;
  if (fighting()) { msg('You can\'t focus on the rune while you are fighting.', 'warn'); return; }
  if (p.mana < 12) { msg('Recalling needs 12 mana.', 'warn'); return; }
  TR.ui.close(); var hit = p.lastHit; recalling = 1; msg('You hold the rune and picture ' + r.n.toLowerCase() + '...', 'info'); fx(p.x, p.y - 0.4, '#8fd8ff', 10);
  setTimeout(function () {
    recalling = null; if (G.p !== p || p.dead) return;
    if (p.lastHit !== hit) { msg('You were hit, and the recall fizzles.', 'warn'); return; }
    p.mana -= 12; TR.enterMap('world', r.x, r.y); fx(p.x, p.y - 0.4, '#8fd8ff', 16); TR.sfx('pick');
    msg('You arrive: ' + r.n + '.', 'info'); TR.save && TR.save();
  }, 2000);
}

/* ================= cloaks and dyes ================= */
TR.GEAR.cloak = { id: 'cloak', name: 'Cloak', slot: 'back', kind: 'cloth', arm: 1, w: 1, cost: 4, req: 6, icon: '🧥' };
if (!TR.SLOTS.some(function (s) { return s.id === 'back'; })) TR.SLOTS.push({ id: 'back', name: 'Cloak' });
['cloth', 'leather', 'silkweave', 'frostfur'].forEach(function (cid) {
  var c = TR.CLOTH[cid]; if (!c) return;
  rec({ skill: 'tailoring', cat: 'Tailoring', mat: c.id, req: Math.min(99, c.req + 6), gear: 'cloak', need: c.need.map(function (q) { return [q[0], Math.max(1, Math.round(q[1] * 4))]; }), tool: 'sewing_kit' });
});
if (TR.SHOP.guild) TR.SHOP.guild.push('g:cloak:cloth');
item('dye_tub', { name: 'Dye Tub', t: 'use', icon: '🪣', w: 3, v: 90, stack: 1, d: 'Dye cloth and leather clothes any color you like. It never runs dry. Use it from your pack.' });
rec({ skill: 'tailoring', cat: 'Tailoring', mat: 'basics', req: 20, out: ['dye_tub', 1], need: [['log_pine', 3], ['cloth', 2], ['herb_redcap', 2], ['herb_bluesage', 2]], tool: 'sewing_kit', name: 'Dye Tub' });
if (TR.SHOP.guild) TR.SHOP.guild.push('dye_tub');
var DYES = [['Snow White', '#f4f2ec'], ['Ash Gray', '#8e8e8a'], ['Coal Black', '#26262a'], ['Crimson', '#b3202e'], ['Rose', '#e77a94'], ['Pumpkin', '#e2762a'], ['Honey', '#e8b33a'], ['Lemon', '#f2e05a'],
  ['Moss', '#6a8a3a'], ['Forest Green', '#2e6a3a'], ['Mint', '#8ee0b0'], ['Teal', '#2a8a8a'], ['Sky Blue', '#7ab8ec'], ['Deep Blue', '#2a4aa8'], ['Midnight', '#1e2450'], ['Violet', '#7a4ab8'],
  ['Lavender', '#b8a0e0'], ['Plum', '#6a2a5a'], ['Chestnut', '#7a4a2a'], ['Sand', '#d8c08a']];
V.DYES = DYES;
function hexRgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function dyeName(hex) { var a = hexRgb(hex), best = DYES[0], bd = 1e9; DYES.forEach(function (d) { var b = hexRgb(d[1]), q = Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2); if (q < bd) { bd = q; best = d; } }); return best[0]; }
function dyeable(it) { return it && it.g && TR.GEAR[it.g] && TR.GEAR[it.g].kind === 'cloth'; }
function dyeList() { var p = G.p, l = []; Object.keys(p.eq).forEach(function (k) { if (dyeable(p.eq[k])) l.push({ it: p.eq[k], where: 'eq', key: k }); }); p.pack.forEach(function (it, i) { if (dyeable(it)) l.push({ it: it, where: 'pack', key: i }); }); return l; }
var dyeSel = null, dyeCol = '#b3202e';
V.dyeHtml = function () {
  var l = dyeList(), h = '<p class="small">Pick something made of cloth or leather, then pick a color. You can dye things again as often as you like.</p>';
  if (!l.length) return h + '<p class="mut">You have nothing made of cloth or leather. Tailors sew hoods, robes, tunics and cloaks.</p>';
  if (dyeSel === null || !l[dyeSel]) dyeSel = 0;
  h += '<div class="list">' + l.map(function (x, i) { var c = x.it.dye || (TR.matOf(x.it) || {}).col || '#888'; return '<button class="it' + (i === dyeSel ? ' on' : '') + '" aria-pressed="' + (i === dyeSel) + '" data-act="dyesel" data-v="' + i + '" data-fk="dys' + i + '"><span class="ic" style="text-shadow:none"><span style="display:inline-block;width:1em;height:1em;border-radius:50%;background:' + c + ';border:1px solid #0006"></span></span><span class="nm">' + esc(TR.itemName(x.it)) + (x.where === 'eq' ? ' <small class="mut">(worn)</small>' : '') + '</span></button>'; }).join('') + '</div>';
  h += '<h3>Colors</h3><div class="sw" role="group" aria-label="Dye colors" style="flex-wrap:wrap">' + DYES.map(function (d) { return '<button data-act="dyecol" data-v="' + d[1] + '" data-fk="dc' + d[1].slice(1) + '" aria-label="' + d[0] + '" aria-pressed="' + (dyeCol === d[1]) + '" title="' + d[0] + '" style="background:' + d[1] + '"></button>'; }).join('') + '</div>';
  h += '<p class="small"><label>Or mix your own color: <input type="color" id="dyepick" value="' + dyeCol + '" aria-label="Mix your own dye color"></label> <b>' + esc(dyeName(dyeCol)) + '</b></p>';
  h += '<div class="row"><button data-act="dyeapply" data-fk="dya">🪣 Dye it</button><button class="g" data-act="dyewash" data-fk="dyw">Wash out the dye</button></div>';
  setTimeout(function () { var ip = document.getElementById('dyepick'); if (ip) ip.oninput = ip.onchange = function () { if (/^#[0-9a-f]{6}$/i.test(ip.value)) { dyeCol = ip.value.toLowerCase(); var b = ip.parentNode.nextElementSibling; if (b) b.textContent = dyeName(dyeCol); } }; }, 0);
  return h;
};
function dyeApply(wash) {
  var l = dyeList(), x = l[dyeSel]; if (!x || !TR.hasTool('dye_tub')) return;
  if (wash) { delete x.it.dye; delete x.it.dyeName; msg('You wash the dye out of your ' + TR.itemName(x.it) + '.', 'info'); }
  else { x.it.dye = dyeCol; x.it.dyeName = dyeName(dyeCol); msg('You dye your ' + TR.GEAR[x.it.g].name.toLowerCase() + ' ' + x.it.dyeName.toLowerCase() + '.', 'info'); TR.sfx('splash'); }
  TR.save && TR.save();
}
var baseName = TR.itemName;
TR.itemName = function (it) { var n = baseName.apply(this, arguments); return it && it.g && it.dyeName && !it.name ? it.dyeName + ' ' + n : n; };

var baseDesc = TR.describe;
TR.describe = function (it) { var l = baseDesc.apply(this, arguments); if (it && it.g && it.dye) l.push('Dyed ' + (it.dyeName || dyeName(it.dye)).toLowerCase() + '.'); if (it && it.g && TR.METAL[it.mat] && TR.METAL[it.mat].colored && TR.GEAR[it.g].kind === 'metal') l.push('Made of rare ' + TR.METAL[it.mat].name + '.'); return l; };

/* ================= glowing monsters ================= */
var GLOWC = ['#7dfcff', '#c98bff', '#ffe36b', '#8bff9e', '#ff9be0'];
item('glow_essence', { name: 'Glowing Essence', t: 'res', icon: '✨', w: 0.1, v: 60, stack: 1, d: 'A drop of shimmering light left by a glowing monster. Traders pay well for it.' });
var glowN = 0;
V.makeGlow = function (k) {
  var Mo = M[k], i = glowN++; if (!Mo || Mo.ag === 0 || Mo.boss || Mo.guard || Mo.sea || Mo.inv || Mo.hire || Mo.packer || Mo.summonOnly || /^champ_|^glow_/.test(k) || !Mo.dmg || !Mo.hp) return;
  var g = {}; for (var q in Mo) g[q] = Mo[q];
  g.id = 'glow_' + k; g.base = k; g.glow = GLOWC[i % GLOWC.length]; g.name = 'Glowing ' + Mo.name; g.hp = Math.round(Mo.hp * 2.5); g.dmg = [Math.round(Mo.dmg[0] * 1.5), Math.round(Mo.dmg[1] * 1.5)];
  g.arm = (Mo.arm || 0) + 4; g.sk = Math.min(100, (Mo.sk || 0) + 12); g.size = (Mo.size || 0.8) * 1.15; g.chest = (Mo.chest || 0) + 0.4; delete g.tame; delete g.mount;
  g.gold = [Math.round((Mo.gold ? Mo.gold[0] : 0) * 3 + 10), Math.round((Mo.gold ? Mo.gold[1] : 5) * 3 + 25)];
  g.loot = (Mo.loot || []).concat([['glow_essence', 1, 1, 2]]);
  M['glow_' + k] = g;
};
Object.keys(M).forEach(function (k) { V.makeGlow(k); });
var lastGlowMsg = -999;
TR.glowPick = function (id, m) {
  if (!M['glow_' + id] || !m) return id;
  if (Math.random() >= (m.kind === 'world' ? 0.03 : 0.035)) return id;
  if (m.kind === 'world' && G.now - lastGlowMsg > 90) { lastGlowMsg = G.now; setTimeout(function () { msg('✨ You sense a glowing ' + M[id].name.replace(/^The /, '') + ' somewhere nearby. It is tougher than most, but carries better loot.', 'warn'); }, 50); }
  return 'glow_' + id;
};
var baseLoot = X.extraLoot;
X.extraLoot = function (e) {
  var out = baseLoot.apply(this, arguments);
  if (e && e.M && e.M.glow && TR.randomGear) {
    var tier = Math.min(6, Math.max(1, Math.round(e.M.sk / 25)) + 1), a = TR.randomGear(tier), b = TR.randomGear(tier);
    out.push(Object.keys(b.mods || {}).length > Object.keys(a.mods || {}).length ? b : a);
    if (Math.random() < 0.5) out.push({ id: ['gem_ruby', 'gem_sapphire', 'gem_amethyst'][Math.floor(Math.random() * 3)], n: 1 });
  }
  return out;
};
var baseKill = X.onKill;
X.onKill = function (id, mine) {
  var Mo = M[id];
  if (Mo && Mo.glow) { var p = G.p; if (mine && p) { p.glowKills = (p.glowKills || 0) + 1; TR.ui && TR.ui.toast('You defeated a glowing monster!'); } return baseKill.call(this, Mo.base, mine); }
  return baseKill.apply(this, arguments);
};
if (TR.crafts && TR.crafts.ACH) TR.crafts.ACH.push(['glow10', 'Glow Hunter', 'Defeat 10 glowing monsters', function (p) { return (p.glowKills || 0) >= 10; }, 250], ['gates10', 'Moon Walker', 'Travel through moongates 10 times', function (p) { return (p.gateUses || 0) >= 10; }, 150]);

/* ================= pack animals ================= */
mon('pack_horse', { packer: 1, bags: 1, name: 'Pack Horse', hp: 300, dmg: [0, 0], arm: 18, sk: 40, spd: 3.8, atk: 2, ag: 0, shape: 'horse', c1: '#8a5a34', c2: '#2a1a10', size: 0.95 });
mon('pack_llama', { packer: 1, bags: 1, name: 'Pack Llama', hp: 240, dmg: [0, 0], arm: 14, sk: 35, spd: 4.0, atk: 2, ag: 0, shape: 'llama', c1: '#e8dcc4', c2: '#7a5a3a', size: 0.85 });
var PACKS = { pack_llama: { name: 'Pack Llama', cost: 300, cap: 200, d: 'Sure-footed and a little faster. Its bags hold 200 stones of things.' }, pack_horse: { name: 'Pack Horse', cost: 450, cap: 300, d: 'Strong and steady. Its bags hold 300 stones of things.' } };
var PNAMES = ['Clover', 'Biscuit', 'Pepper', 'Juniper', 'Maple', 'Pickles', 'Barley', 'Hazel', 'Dumpling', 'Tumble'];
V.PACKS = PACKS;
function pa() { return G.p && G.p.packAni; }
function paMob() { return G.map ? G.map.mobs.filter(function (e) { return e.packer && e.hp > 0; })[0] : null; }
function bagWeight() { var a = pa(); return a ? Math.round(a.bags.reduce(function (s, it) { return s + TR.itemWeight(it); }, 0) * 10) / 10 : 0; }
function spawnPa() {
  var p = G.p, a = pa(); if (!a || a.home || !G.map || p.dead || paMob()) return;
  var e = TR.spawnMob(G.map, a.id, p.x - 0.9, p.y + 0.7); if (TR.solidAt(G.map, Math.floor(e.x), Math.floor(e.y))) { e.x = p.x; e.y = p.y; }
  e.pet = true; e.packer = true; e.petName = a.name; e.st = 'pet'; e.max = e.M.hp; e.hp = Math.min(e.max, a.hp || e.max); e.foe = null;
}
function sendHome(why) {
  var a = pa(); if (!a) return; a.home = true; if (G.map) G.map.mobs = G.map.mobs.filter(function (e) { return !e.packer; });
  if (why) msg(why, 'warn'); TR.save && TR.save(); dirty();
}
setInterval(function () {
  var p = G.p; if (!p || !G.map) return;
  if (p.pets) p.pets = p.pets.filter(function (q) { return !/^pack_/.test(q.id); });
  var a = pa(), e = paMob();
  if (!a || a.home) { if (G.map.mobs.some(function (q) { return q.packer; })) G.map.mobs = G.map.mobs.filter(function (q) { return !q.packer; }); return; }
  if (!e) spawnPa(); else a.hp = Math.round(e.hp);
}, 1000);
var baseBring = TR.bringPets;
TR.bringPets = function (list) { var l = (list || (G.p && G.p.pets) || []).filter(function (q) { return !/^pack_/.test(q.id); }); return baseBring.call(this, l); };
var baseUP = TR.updatePet;
TR.updatePet = function (e, dt, m, p, moveBody) {
  if (!e.packer) return baseUP.apply(this, arguments);
  e.hurtT = Math.max(0, (e.hurtT || 0) - dt * 3); e.petTarget = null;
  var d = dist(e, p);
  if (d > 18 || p.dead) { e.x = p.x - 0.7; e.y = p.y + 0.7; if (TR.solidAt(m, Math.floor(e.x), Math.floor(e.y))) { e.x = p.x; e.y = p.y; } e.path = null; return; }
  if (G.now - (p.lastHit || -99) > 5) e.hp = Math.min(e.max, e.hp + dt * 2);
  if (d <= (TR.followWant ? TR.followWant + 0.4 : 2.2)) return;
  var mx = 0, my = 0;
  if (d < 6 && TR.lineClear(m, e, p)) { mx = (p.x - e.x) / d; my = (p.y - e.y) / d; }
  else { e.pathT = (e.pathT || 0) - dt; if (!e.path || e.pathT <= 0) { e.path = TR.findPath(m, e.x, e.y, p.x, p.y, 30, 0); e.pathT = 0.6; } if (e.path && e.path.length) { var n0 = e.path[0], nd = Math.hypot(n0.x - e.x, n0.y - e.y); if (nd < 0.2) e.path.shift(); else { mx = (n0.x - e.x) / nd; my = (n0.y - e.y) / nd; } } else { mx = (p.x - e.x) / d; my = (p.y - e.y) / d; } }
  var spd = Math.max(e.M.spd, 3.6) * (d > 4 ? 1.3 : 1);
  if ((mx || my) && moveBody(m, e, mx * spd * dt, my * spd * dt, 0.3, false)) e.step += dt * 12;
  if (Math.abs(mx) > 0.05) e.dir = mx > 0 ? 1 : -1;
};
var baseHurt = TR.petHurt;
TR.petHurt = function (e, dmg, from) {
  if (!e || !e.packer) return baseHurt.apply(this, arguments);
  e.hp -= dmg; e.hurtT = 0.6; TR.floatText(e.x, e.y - 1, '-' + dmg, '#ffb0a0');
  if (e.hp <= e.max * 0.3) { var a = pa(); if (a) a.hp = Math.round(e.max * 0.6); sendHome(e.petName + ' gets scared and runs back to the stable. The things in its bags are safe there.'); }
};
TR.NPC_TABS.stable = [['stable', 'Horses'], ['packani', 'Pack animals']];
TR.npcTabs.packani = function () {
  var p = G.p, a = pa(), h = '';
  if (a) {
    h += '<p>Your pack animal: <b>' + esc(a.name) + '</b> the ' + PACKS[a.id].name.split(' ')[1].toLowerCase() + '. Its bags hold ' + bagWeight() + ' / ' + PACKS[a.id].cap + ' stones. ' + (a.home ? 'It is resting here at the stable.' : 'It is following you.') + '</p>';
    h += '<div class="row">' + (a.home ? '<button data-act="pahome" data-v="0" data-fk="pah">Bring ' + esc(a.name) + ' along</button>' : '<button class="g" data-act="pahome" data-v="1" data-fk="pah">Leave ' + esc(a.name) + ' here</button>') + '<button class="g" data-act="pabags" data-fk="pab">Open the bags</button></div>';
  } else h += '<p class="small mut">A pack animal follows you and carries extra things in its bags. It won\'t fight. If monsters hurt it, it runs back here, and nothing in its bags is lost.</p>';
  h += '<div class="list">' + Object.keys(PACKS).map(function (k) { var P = PACKS[k]; return '<div class="rec"><span class="ic">' + (k === 'pack_horse' ? '🐴' : '🦙') + '</span><div class="grow"><b>' + P.name + '</b><br><small class="mut">' + P.d + '</small></div><button class="sm" data-act="pabuy" data-v="' + k + '" data-fk="pa' + k + '"' + (p.gold < P.cost || (a && a.id === k) ? ' disabled' : '') + '>' + (a ? 'Trade for it ' : 'Buy ') + P.cost + 'g</button></div>'; }).join('') + '</div>';
  if (a) h += '<p class="small mut">Trading keeps everything in the bags, as long as it fits.</p>';
  return h;
};
function paBuy(k) {
  var p = G.p, P = PACKS[k], a = pa(); if (!P || p.gold < P.cost || (a && a.id === k)) return;
  if (a && bagWeight() > P.cap) { msg('The new animal\'s bags can\'t hold all of your things. Take some out first.', 'warn'); return; }
  p.gold -= P.cost; var nm = a ? a.name : PNAMES[Math.floor(Math.random() * PNAMES.length)];
  if (G.map) G.map.mobs = G.map.mobs.filter(function (e) { return !e.packer; });
  p.packAni = { id: k, name: nm, bags: a ? a.bags : [], home: false, hp: M[k].hp };
  spawnPa(); msg(nm + ' the ' + P.name.split(' ')[1].toLowerCase() + ' is yours! It will follow you. Open its bags from your backpack.', 'quest'); TR.save && TR.save();
}
function paNear() { var a = pa(), e = paMob(); if (!a) return false; if (a.home) return !!(TR.ui.npcDef && TR.ui.npcDef() && TR.ui.npcDef().role === 'stable' && TR.ui.isOpen && TR.ui.isOpen()) || V.atStable; return !!(e && dist(e, G.p) < 4.5); }
V.packBtn = function () { var a = pa(); return a ? '<div class="row"><button class="g sm" data-act="pabags" data-fk="pkb">' + (a.id === 'pack_horse' ? '🐴' : '🦙') + ' ' + esc(a.name) + '\'s bags (' + bagWeight() + ' / ' + PACKS[a.id].cap + ')</button></div>' : ''; };
V.bagsHtml = function () {
  var a = pa(); if (!a) return '<p class="mut">You have no pack animal. Hollis the Stablehand sells them.</p>';
  if (!paNear()) return '<p>' + esc(a.name) + ' is ' + (a.home ? 'resting at the stable. Visit Hollis the Stablehand to reach the bags.' : 'too far away. Walk closer to reach the bags.') + '</p>';
  var p = G.p, cap = PACKS[a.id].cap, h = '<p class="small">Bags: <b>' + bagWeight() + ' / ' + cap + '</b> stones · Your pack: ' + TR.packWeight() + ' / ' + TR.maxWeight() + '</p>';
  function row(it, i, act, lab, right) { return '<button class="it" data-act="' + act + '" data-v="' + i + '" data-fk="' + act + i + '">' + (right ? '<span class="mut small">' + lab + '</span>' : '') + '<span class="ic">' + TR.itemIcon(it) + '</span><span class="nm">' + esc(TR.itemName(it)) + (it.n > 1 ? ' ×' + it.n : '') + '</span>' + (right ? '' : '<span class="mut small">' + lab + '</span>') + '</button>'; }
  var pk = p.pack.map(function (it, i) { return { it: it, i: i }; }).filter(function (x) { var D = x.it.id && I[x.it.id]; return !(D && (D.bound || D.t === 'quest')); });
  h += '<div class="row"><button class="sm g" data-act="paputres" data-fk="ppr">Load all materials</button></div>';
  h += '<div class="grid2"><div><h3>Backpack</h3><div class="list">' + (pk.length ? pk.map(function (x) { return row(x.it, x.i, 'paput', 'load →'); }).join('') : '<p class="mut">Empty.</p>') + '</div></div>';
  h += '<div><h3>' + esc(a.name) + '\'s bags</h3><div class="list">' + (a.bags.length ? a.bags.map(function (it, i) { return row(it, i, 'patake', '← take', true); }).join('') : '<p class="mut">Empty.</p>') + '</div></div></div>';
  return h;
};
function paPut(i) {
  var p = G.p, a = pa(), it = p.pack[i]; if (!a || !it || !paNear()) return;
  var D = it.id && I[it.id]; if (D && (D.bound || D.t === 'quest')) return;
  if (bagWeight() + TR.itemWeight(it) > PACKS[a.id].cap) { msg('The bags are too full for that.', 'warn'); return; }
  p.pack.splice(i, 1); TR.addItem(a.bags, it); TR.save && TR.save();
}
function paPutRes() {
  var p = G.p, a = pa(); if (!a || !paNear()) return; var n = 0;
  for (var i = p.pack.length - 1; i >= 0; i--) { var it = p.pack[i], D = it.id && I[it.id]; if (!D || D.t !== 'res' || D.bound) continue; if (bagWeight() + TR.itemWeight(it) > PACKS[a.id].cap) continue; p.pack.splice(i, 1); TR.addItem(a.bags, it); n++; }
  msg(n ? 'You load your materials into the bags.' : 'No materials fit in the bags right now.', 'info'); TR.save && TR.save();
}
function paTake(i) { var p = G.p, a = pa(); if (!a || !paNear()) return; var it = a.bags.splice(i, 1)[0]; if (it) TR.addItem(p.pack, it); TR.save && TR.save(); }

/* ================= drawing ================= */
var baseDraw = TR.drawObj;
TR.drawObj = function (g, o, x, y, time) {
  var cx = x + 16;
  if (o.k === 'moongate') {
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cx, y + 30, 13, 4, 0, 0, 7); g.fill();
    // two standing stones and a lintel with a crescent
    g.fillStyle = '#8a8d96'; g.fillRect(x + 2, y - 10, 6, 40); g.fillRect(x + 24, y - 10, 6, 40); g.fillStyle = '#6e717a'; g.fillRect(x + 6, y - 10, 2, 40); g.fillRect(x + 28, y - 10, 2, 40);
    g.fillStyle = '#9ea1aa'; g.fillRect(x, y - 15, 32, 6); g.fillStyle = '#e9e6ff'; g.beginPath(); g.arc(cx, y - 12, 3.2, 0.6, Math.PI * 2 - 0.6); g.arc(cx + 1.6, y - 12, 2.6, Math.PI * 2 - 0.9, 0.9, true); g.fill();
    // shimmering pool of light
    var t = time || 0, gr = g.createLinearGradient(0, y - 8, 0, y + 30); gr.addColorStop(0, 'rgba(160,220,255,.85)'); gr.addColorStop(0.5, 'rgba(170,140,255,.75)'); gr.addColorStop(1, 'rgba(120,230,220,.8)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(cx, y + 11, 8 + Math.sin(t * 2) * 0.6, 18, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1;
    for (var i = 0; i < 3; i++) { var ph = (((t * 0.9 + i / 3) % 1) + 1) % 1; g.beginPath(); g.ellipse(cx, y + 11, 7 * ph + 1, 16 * ph + 1, 0, 0, 7); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.8)'; for (var j = 0; j < 4; j++) { var a = t * 1.5 + j * 1.6; g.fillRect(cx + Math.cos(a) * 5 - 0.6, y + 11 + Math.sin(a * 1.3) * 13 - 0.6, 1.3, 1.3); }
    return;
  }
  if (o.k === 'cvein') {
    var c = (TR.METAL[o.metal] || {}).col || '#ccc', tt = time || 0;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, y + 28, 13, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#6b6862'; g.beginPath(); g.moveTo(x + 3, y + 28); g.lineTo(x + 6, y + 12); g.lineTo(x + 14, y + 6); g.lineTo(x + 24, y + 9); g.lineTo(x + 29, y + 20); g.lineTo(x + 28, y + 28); g.closePath(); g.fill();
    g.fillStyle = '#85827a'; g.beginPath(); g.moveTo(x + 6, y + 12); g.lineTo(x + 14, y + 6); g.lineTo(x + 24, y + 9); g.lineTo(x + 16, y + 14); g.closePath(); g.fill();
    g.fillStyle = c; [[10, 18, 4], [18, 12, 3], [21, 21, 4], [13, 24, 2.5]].forEach(function (q) { g.beginPath(); g.moveTo(x + q[0], y + q[1] - q[2]); g.lineTo(x + q[0] + q[2] * 0.8, y + q[1]); g.lineTo(x + q[0], y + q[1] + q[2]); g.lineTo(x + q[0] - q[2] * 0.8, y + q[1]); g.closePath(); g.fill(); });
    var tw = (Math.sin(tt * 3 + o.idx) + 1) / 2; g.fillStyle = 'rgba(255,255,255,' + (0.4 + tw * 0.6).toFixed(2) + ')'; g.fillRect(x + 17.5, y + 10.5, 1.5, 1.5); g.fillRect(x + 20.5, y + 19.5, 1.5, 1.5);
    return;
  }
  return baseDraw.apply(this, arguments);
};

/* ================= interact, panels, buttons ================= */
var baseInteract = TR.interactObj;
TR.interactObj = function (o, k) {
  if (o && o.k === 'moongate') { useGate(o); return; }
  if (o && o.k === 'cvein') { mineVein(o); return; }
  return baseInteract.apply(this, arguments);
};
var baseUse = TR.useItem;
TR.useItem = function (it) {
  if (it && it.id === 'runebook') { TR.ui.open('runebook'); return; }
  if (it && it.id === 'dye_tub') { dyeSel = null; TR.ui.open('dye'); return; }
  return baseUse.apply(this, arguments);
};
V.panel = function (cur) {
  if (cur === 'moongate') return ['🌀 Moongate', V.gateHtml()];
  if (cur === 'runebook') return ['📘 Rune Book', V.bookHtml()];
  if (cur === 'dye') return ['🪣 Dye Tub', V.dyeHtml()];
  if (cur === 'packbags') { var a = pa(); return [(a && a.id === 'pack_llama' ? '🦙 ' : '🐴 ') + (a ? esc(a.name) + '\'s bags' : 'Pack animal'), V.bagsHtml()]; }
  return null;
};
V.act = function (a, v) {
  if (a === 'gatego') { gateGo(+v); return 'stop'; }
  if (a === 'rbmark') { rbMark(); return 'r'; }
  if (a === 'rbgo') { rbGo(+v); return 'stop'; }
  if (a === 'rbdel') { book().splice(+v, 1); TR.save && TR.save(); return 'r'; }
  if (a === 'dyesel') { dyeSel = +v; return 'r'; }
  if (a === 'dyecol') { if (/^#[0-9a-f]{6}$/i.test(v)) dyeCol = v.toLowerCase(); return 'r'; }
  if (a === 'dyeapply') { dyeApply(false); return 'r'; }
  if (a === 'dyewash') { dyeApply(true); return 'r'; }
  if (a === 'pabuy') { paBuy(v); return 'r'; }
  if (a === 'pahome') { var pa0 = pa(); if (pa0) { if (v === '1') sendHome(); else { pa0.home = false; spawnPa(); msg(pa0.name + ' trots along after you.', 'info'); TR.save && TR.save(); } } return 'r'; }
  if (a === 'pabags') { var d = TR.ui.npcDef && TR.ui.npcDef(); V.atStable = !!(d && d.role === 'stable' && TR.ui.isOpen && TR.ui.isOpen() && pa() && pa().home); TR.ui.open('packbags'); return 'stop'; }
  if (a === 'paput') { paPut(+v); return 'r'; }
  if (a === 'paputres') { paPutRes(); return 'r'; }
  if (a === 'patake') { paTake(+v); return 'r'; }
  return null;
};
V.mapMarks = function (m, label, leg) {
  if (m.kind !== 'world') return;
  (m.gates || []).forEach(function (g, i) { if (gateOpen(g, i) || g.town) label(g.x, g.y, '🌀', gateOpen(g, i) ? '#bfe4ff' : '#8a9aaa'); });
  var seen = (G.p.veins || {}).seen || {}; (m.cveins || []).forEach(function (c, i) { if (seen[i]) label(c.x, c.y, '◆', TR.METAL[c.metal].col); });
  leg.push('🌀 Moongates link the towns and three wild places.');
};
// close the bags panel when you walk away from the stable
var baseClose = TR.ui.close; TR.ui.close = function () { V.atStable = false; return baseClose.apply(this, arguments); };
(function () {
  var S = TR.soc; if (!S) return;
  var bp = S.panel; S.panel = function (c) { return V.panel(c) || bp(c); };
  var ba = S.act; S.act = function (a, v, b) { var r = V.act(a, v, b); return r !== null && r !== undefined ? r : ba(a, v, b); };
  var bm = S.mapMarks; S.mapMarks = function (m, label, leg) { bm(m, label, leg); V.mapMarks(m, label, leg); };
})();
// helpful lines in the status bar
V.status = function () { var a = pa(); return a && !a.home ? (a.id === 'pack_horse' ? '🐴 ' : '🦙 ') + esc(a.name) : ''; };
V.bonusText = bonusText;
})();

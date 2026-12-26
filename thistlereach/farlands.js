/* Thistlereach: the Far Lands. The world grows east and south again, with three new regions, three new towns,
   four new dungeons, new creatures and far shrines to find. All names, places and creatures are made up for this game.
   Everything that was already in the world keeps the same place, so homes, rune marks and old saves stay put. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, T = TR.T, B = TR.B, I = TR.ITEMS, M = TR.MONSTERS;
var FL = TR.far = {};
var PREV_W = TR.WORLD_W; // 320
TR.WORLD_W = 448; TR.WORLD_H = 448; TR.PREV_WORLD_W = PREV_W;
function msg(t, k) { TR.msg(t, k || 'info'); }
function item(id, o) { o.id = id; I[id] = o; }
function mon(id, o) { o.id = id; M[id] = o; }

/* ---------------- regions ---------------- */
B.JUNGLE = 15; B.HIGHLAND = 16; B.MIST = 17;
TR.BIOME_SPAWN[15] = 'jungle'; TR.BIOME_SPAWN[16] = 'highland'; TR.BIOME_SPAWN[17] = 'mist';
TR.REGION_NAME[15] = 'The Emerald Tangle'; TR.REGION_NAME[16] = 'The Shattered Highlands'; TR.REGION_NAME[17] = 'The Mistwood';

/* ---------------- things ---------------- */
item('gem_jade', { name: 'Jade', t: 'gem', icon: '🟢', w: 0.1, v: 90, stack: 1, d: 'A smooth green stone from the Emerald Tangle. Real jade is so tough that people carved tools from it long ago.' });
item('prism_shard', { name: 'Prism Shard', t: 'reag', icon: '🔷', w: 0.2, v: 55, stack: 1, d: 'A clear crystal from the Shattered Highlands. Sunlight through it makes a little rainbow, just like a real prism splits white light into colors.' });
item('mist_essence', { name: 'Bottled Mist', t: 'reag', icon: '🌫️', w: 0.1, v: 45, stack: 1, d: 'Cold mist from the Mistwood, swirling in a jar.' });
item('trophy_jadecoil', { name: 'The Jade Coil\'s Fang', t: 'gem', icon: '🐍', w: 1, v: 1300, d: 'Proof that you beat the Jade Coil in the Overgrown Temple.' });
item('trophy_prismheart', { name: 'Prismheart\'s Core', t: 'gem', icon: '💎', w: 1, v: 1500, d: 'Proof that you beat Prismheart in the Crystal Hollows.' });
item('trophy_palewarden', { name: 'The Pale Warden\'s Lantern', t: 'gem', icon: '🏮', w: 1, v: 1700, d: 'Proof that you beat the Pale Warden in Mistkeep.' });
item('trophy_abbot', { name: 'The Drowned Abbot\'s Bell', t: 'gem', icon: '🔔', w: 1, v: 1600, d: 'Proof that you beat the Drowned Abbot in the Sunken Abbey.' });
TR.UNIQUES.u_jadecoil = { base: 'dagger', mat: 'titanium', name: 'Coilfang Dagger', mods: { dex: 10, dmgp: 22, spdp: 12 }, d: 'Carved from a giant serpent\'s fang. Very quick in the hand.' };
TR.UNIQUES.u_prismheart = { base: 'staff', mat: 'yew', name: 'Prismatic Staff', mods: { int: 12, spell: 25, regen: 2 }, d: 'Light bends in rainbows around its crystal tip.' };
TR.UNIQUES.u_palewarden = { base: 'chestplate', mat: 'emberite', name: 'Wardenmist Plate', mods: { armp: 30, hp: 30, str: 6 }, d: 'Pale armor that never seems quite solid.' };
TR.UNIQUES.u_abbot = { base: 'longsword', mat: 'titanium', name: 'Tidecaller Blade', mods: { dmgp: 24, str: 8, luck: 15 }, d: 'Salt water drips from it, though it is always dry to the touch.' };

/* ---------------- creatures ---------------- */
// The Emerald Tangle
mon('jaguar', { tame: 64, name: 'Shadow Jaguar', hp: 82, dmg: [8, 14], arm: 5, sk: 66, spd: 3.6, atk: 1.6, ag: 7, loot: [['hide', 1, 1, 3], ['raw_meat', 0.6, 1, 2]], gold: [10, 26], shape: 'wolf', c1: '#2a2a32', c2: '#c9a04a', size: 0.95 });
mon('junglespider', { name: 'Canopy Spider', hp: 78, dmg: [8, 13], arm: 7, sk: 64, spd: 2.9, atk: 1.8, ag: 7, poison: 0.35, loot: [['silk', 0.9, 1, 3], ['gem_jade', 0.05, 1, 1]], gold: [10, 26], shape: 'spider', c1: '#3a6a2a', c2: '#e8d34a', size: 0.9, chest: 0.05 });
mon('vinecreeper', { tame: 62, name: 'Vinecreeper', hp: 96, dmg: [8, 14], arm: 10, sk: 66, spd: 1.8, atk: 2.2, ag: 6, slowHit: 1, loot: [['herb_redcap', 0.6, 1, 3], ['log_ironwood', 0.25, 1, 2], ['gem_jade', 0.1, 1, 1]], gold: [10, 28], shape: 'plant', c1: '#2e8a3a', c2: '#e84a8a', size: 0.95 });
mon('parrot', { tame: 30, name: 'Sunwing Parrot', hp: 18, dmg: [1, 3], arm: 0, sk: 20, spd: 3.6, atk: 1.6, ag: 0, flee: 1, loot: [['feather', 1, 2, 5]], gold: [0, 0], shape: 'bird', c1: '#e8402a', c2: '#3a8ae8', size: 0.5 });
mon('templeguard', { name: 'Mossy Temple Guardian', hp: 150, dmg: [12, 19], arm: 18, sk: 74, spd: 1.7, atk: 2.5, ag: 5, loot: [['gem_jade', 0.35, 1, 2], ['ore_titanium', 0.25, 1, 2]], gold: [20, 46], shape: 'golem', c1: '#5a7a4a', c2: '#7ae8a0', size: 1.05, chest: 0.07 });
// The Shattered Highlands
mon('goat', { tame: 40, mount: 1, name: 'Crag Goat', hp: 44, dmg: [3, 6], arm: 3, sk: 34, spd: 3.6, atk: 1.8, ag: -1, loot: [['hide', 1, 1, 2], ['raw_meat', 0.8, 1, 2]], gold: [0, 0], shape: 'deer', c1: '#d8d0c0', c2: '#6a5a4a', size: 0.8 });
mon('griffin', { tame: 80, name: 'Highland Griffin', hp: 118, dmg: [11, 18], arm: 8, sk: 76, spd: 3.4, atk: 1.9, ag: 8, loot: [['feather', 1, 4, 10], ['hide', 0.6, 1, 2]], gold: [16, 40], shape: 'harpy', c1: '#c9944a', c2: '#f2ead6', size: 1.15 });
mon('stonetroll', { name: 'Crag Troll', hp: 170, dmg: [13, 21], arm: 14, sk: 76, spd: 1.9, atk: 2.4, ag: 6, slam: 1, loot: [['ore_titanium', 0.5, 1, 3], ['prism_shard', 0.3, 1, 2]], gold: [22, 50], shape: 'troll', c1: '#7a8494', c2: '#4a5260', size: 1.15, chest: 0.06 });
mon('cragwolf', { tame: 66, name: 'Crag Wolf', hp: 80, dmg: [8, 14], arm: 5, sk: 70, spd: 3.3, atk: 1.7, ag: 7, loot: [['hide', 1, 1, 3], ['raw_meat', 0.5, 1, 2]], gold: [8, 22], shape: 'wolf', c1: '#c8c4bc', c2: '#5a5652', size: 0.9 });
mon('prismbat', { name: 'Prism Bat', hp: 64, dmg: [7, 12], arm: 4, sk: 72, spd: 3.6, atk: 1.6, ag: 8, loot: [['prism_shard', 0.4, 1, 1]], gold: [8, 20], shape: 'bat', c1: '#7ad8ff', c2: '#ffffff', size: 0.6 });
mon('crystalgolem', { name: 'Crystal Golem', hp: 200, dmg: [15, 23], arm: 22, sk: 82, spd: 1.6, atk: 2.6, ag: 6, loot: [['prism_shard', 0.7, 1, 3], ['ore_emberite', 0.2, 1, 2], ['gem_sapphire', 0.06, 1, 1]], gold: [28, 64], shape: 'golem', c1: '#4a8ab8', c2: '#bfe8ff', size: 1.1, chest: 0.07 });
// The Mistwood
mon('mistwraith', { name: 'Mist Wraith', hp: 96, dmg: [10, 16], arm: 6, sk: 84, spd: 2.6, atk: 2.2, ag: 8, rng: 6, bolt: '#dfe8f0', slowHit: 1, loot: [['mist_essence', 0.6, 1, 2], ['glowdust', 0.4, 1, 1]], gold: [16, 38], shape: 'wisp', c1: '#dfe8f0', size: 0.8 });
mon('gloomstag', { tame: 70, name: 'Gloom Stag', hp: 90, dmg: [9, 15], arm: 6, sk: 72, spd: 3.6, atk: 2, ag: 0, flee: 1, loot: [['hide', 1, 2, 3], ['raw_meat', 1, 2, 3]], gold: [0, 0], shape: 'deer', c1: '#4a4a5a', c2: '#bfe8ff', size: 1.05 });
mon('bogfiend', { tame: 74, name: 'Mist Bogfiend', hp: 130, dmg: [11, 18], arm: 9, sk: 82, spd: 2.0, atk: 2.2, ag: 6, poison: 0.4, loot: [['herb_bluesage', 0.7, 1, 3], ['mist_essence', 0.3, 1, 1]], gold: [16, 38], shape: 'toad', c1: '#3a4a52', c2: '#9ab0b8', size: 1.0 });
mon('mistknight', { name: 'Mistbound Knight', hp: 160, dmg: [13, 21], arm: 16, sk: 86, spd: 2.1, atk: 2.1, ag: 7, loot: [['bone', 0.6, 1, 3], ['mist_essence', 0.5, 1, 2], ['gem_sapphire', 0.06, 1, 1]], gold: [22, 52], shape: 'skeleton', c1: '#c8d0e0', size: 1.0, chest: 0.08 });
// the Sunken Abbey
mon('drownedmonk', { name: 'Drowned Monk', hp: 140, dmg: [12, 20], arm: 10, sk: 82, spd: 2.0, atk: 2.1, ag: 7, slowHit: 1, loot: [['cloth', 0.7, 1, 3], ['gem_sapphire', 0.06, 1, 1]], gold: [20, 46], shape: 'skeleton', c1: '#7ab8b8', size: 0.95, chest: 0.07 });
mon('abbeycrab', { tame: 76, name: 'Abbey Crab', hp: 150, dmg: [12, 19], arm: 24, sk: 80, spd: 1.9, atk: 2.3, ag: 6, loot: [['raw_meat', 0.6, 1, 2], ['gem_sapphire', 0.05, 1, 1]], gold: [18, 42], shape: 'crab', c1: '#2a6a7a', c2: '#ff9a5a', size: 1.0 });
// bosses
mon('jadecoil', { name: 'The Jade Coil', boss: 1, hp: 2100, dmg: [24, 38], arm: 22, sk: 96, spd: 2.4, atk: 2.1, ag: 10, poison: 0.5, slam: 1, summon: 'junglespider', loot: [['trophy_jadecoil', 1, 1, 1], ['gem_jade', 1, 3, 6], ['ore_emberite', 1, 2, 4]], unique: 'u_jadecoil', gold: [700, 1000], shape: 'wyrm', c1: '#2e8a4a', c2: '#e8d34a', size: 2.2 });
mon('prismheart', { name: 'Prismheart', boss: 1, hp: 2300, dmg: [25, 39], arm: 28, sk: 97, spd: 1.8, atk: 2.5, ag: 10, rng: 7, bolt: '#bfe8ff', slam: 1, summon: 'prismbat', loot: [['trophy_prismheart', 1, 1, 1], ['prism_shard', 1, 5, 10], ['ore_emberite', 1, 3, 6]], unique: 'u_prismheart', gold: [750, 1050], shape: 'golem', c1: '#6ab8e8', c2: '#ffffff', size: 2.1 });
mon('palewarden', { name: 'The Pale Warden', boss: 1, hp: 2500, dmg: [26, 40], arm: 24, sk: 98, spd: 2.2, atk: 2.3, ag: 10, rng: 6, bolt: '#dfe8f0', slowHit: 1, slam: 1, summon: 'mistwraith', loot: [['trophy_palewarden', 1, 1, 1], ['mist_essence', 1, 4, 8], ['gem_sapphire', 1, 2, 4]], unique: 'u_palewarden', gold: [800, 1150], shape: 'troll', c1: '#c8d0e0', c2: '#7a8aa8', size: 2.0 });
mon('abbot', { name: 'The Drowned Abbot', boss: 1, hp: 2200, dmg: [24, 38], arm: 22, sk: 96, spd: 2.0, atk: 2.2, ag: 10, rng: 6, bolt: '#4ac8c8', slowHit: 1, slam: 1, summon: 'drownedmonk', loot: [['trophy_abbot', 1, 1, 1], ['gem_sapphire', 1, 2, 4], ['gem_amethyst', 1, 1, 3]], unique: 'u_abbot', gold: [720, 1020], shape: 'skeleton', c1: '#4a9aa8', c2: '#bfe8ff', size: 1.9 });

TR.SPAWNS.jungle = [['jaguar', 3], ['junglespider', 3], ['vinecreeper', 3], ['parrot', 2], ['serpent', 1]];
TR.SPAWNS.highland = [['goat', 2], ['griffin', 2], ['stonetroll', 2], ['cragwolf', 3], ['prismbat', 1]];
TR.SPAWNS.mist = [['mistwraith', 3], ['gloomstag', 2], ['bogfiend', 2], ['mistknight', 2], ['wight', 1]];

TR.DUNGEONS.push(
  { id: 'jadetemple', name: 'The Overgrown Temple', level: 'Grandmaster', theme: 'jadetemple', mobs: [['templeguard', 3], ['junglespider', 3], ['vinecreeper', 3], ['serpent', 1]], ores: ['titanium', 'emberite'], boss: 'jadecoil', tier: 4 },
  { id: 'crystal', name: 'The Crystal Hollows', level: 'Grandmaster', theme: 'crystal', mobs: [['crystalgolem', 3], ['prismbat', 4], ['stonetroll', 2]], ores: ['titanium', 'emberite'], boss: 'prismheart', tier: 4 },
  { id: 'mistkeep', name: 'Mistkeep', level: 'Grandmaster', theme: 'mistkeep', mobs: [['mistknight', 4], ['mistwraith', 3], ['bogfiend', 2]], ores: ['titanium', 'emberite'], boss: 'palewarden', tier: 4 },
  { id: 'abbey', name: 'The Sunken Abbey', level: 'Grandmaster', theme: 'abbey', mobs: [['drownedmonk', 4], ['abbeycrab', 3], ['mistwraith', 1]], ores: ['silver', 'titanium'], boss: 'abbot', tier: 4 }
);
if (TR.THEMES) {
  TR.THEMES.jadetemple = { f: '#3e4a34', f2: ['#46543a', '#36402c', '#4e5c40'], w: '#18221a', wt: '#4ab87a', ore: '#ff6a3d' };
  TR.THEMES.crystal = { f: '#3a4250', f2: ['#424c5c', '#323a46', '#4a5668'], w: '#141a24', wt: '#7ad8ff', ore: '#ff6a3d' };
  TR.THEMES.mistkeep = { f: '#4a4c52', f2: ['#52545a', '#424448', '#5a5c62'], w: '#1e1f24', wt: '#c8c8d8', ore: '#ff6a3d' };
  TR.THEMES.abbey = { f: '#2e4a50', f2: ['#34525a', '#284248', '#3a5a62'], w: '#0e2024', wt: '#4ac8c8', ore: '#9fb4c9' };
}
TR.BOUNTIES.push(
  { k: 'kill', mob: 'jaguar', n: 8, gold: 380, tier: 4 }, { k: 'kill', mob: 'griffin', n: 6, gold: 420, tier: 4 },
  { k: 'kill', mob: 'stonetroll', n: 5, gold: 440, tier: 4 }, { k: 'kill', mob: 'mistwraith', n: 8, gold: 460, tier: 4 },
  { k: 'kill', mob: 'jadecoil', n: 1, gold: 2200, tier: 4 }, { k: 'kill', mob: 'prismheart', n: 1, gold: 2300, tier: 4 },
  { k: 'kill', mob: 'palewarden', n: 1, gold: 2500, tier: 4 }, { k: 'kill', mob: 'abbot', n: 1, gold: 2200, tier: 4 }
);

/* ---------------- the people of the new towns ---------------- */
var TOWNDEFS = [
  { id: 'marrow', name: 'Port Marrow', x: 362, y: 92, edge: T.SAND,
    people: { healer: ['tavi', 'Healer Tavi'], shop: ['quill', 'Quill the Trader'], smith: ['dorran', 'Dorran the Smith'], bank: ['yselle', 'Banker Yselle'], coach: ['finch', 'Finch the Coach Driver'] },
    greet: { healer: 'The jungle bites, stings and scratches. I have a salve for most of it.', shop: 'Parrot feathers, jade, rope, rations. Everything a jungle needs.', smith: 'Ironwood from the Tangle makes a fine handle. My forge is out back.', bank: 'Your bank box came across the sea with you. Banks share boxes everywhere.', coach: 'The long bridges are my favorite drive. You can see whales on a clear day.' } },
  { id: 'highcrag', name: 'Highcrag', x: 92, y: 370, edge: T.HILL,
    people: { healer: ['rhosyn', 'Healer Rhosyn'], shop: ['bram', 'Bram the Outfitter'], smith: ['hulda', 'Hulda the Smith'], bank: ['corwin', 'Banker Corwin'], coach: ['petra', 'Petra the Coach Driver'] },
    greet: { healer: 'Thin air up here. Breathe slowly and rest when you need to.', shop: 'Rope, picks and warm cloaks. The cliffs are no place for sandals.', smith: 'Crystal from the Hollows sings when you strike it. Strange stuff.', bank: 'Safe as a mountain, this box.', coach: 'Hold on tight on the switchbacks.' } },
  { id: 'hollowmere', name: 'Hollowmere', x: 362, y: 370, edge: T.DARK,
    people: { healer: ['ashby', 'Healer Ashby'], shop: ['nessa', 'Nessa the Herbalist'], smith: ['orrin', 'Orrin the Smith'], bank: ['vesper', 'Banker Vesper'], coach: ['lark', 'Lark the Coach Driver'] },
    greet: { healer: 'Stay on the lantern paths. The mist plays tricks on tired eyes.', shop: 'Herbs grow strange and strong in the mist. I have the best of them.', smith: 'The old knights of Mistkeep wore good steel. I would love to see some.', bank: 'Your things will not get lost in here, unlike travelers outside.', coach: 'My horses know the way even when I cannot see it.' } }
];
var ROLE_COL = { healer: ['#e8e0f0', '#5ac8a0'], shop: ['#3f8a4a', '#c9a060'], smith: ['#7a3a2a', '#444'], bank: ['#2a6a6a', '#c9a227'], coach: ['#5a3a6a', '#2a2a2a'] };
TOWNDEFS.forEach(function (td) { Object.keys(td.people).forEach(function (role) { var pr = td.people[role], c = ROLE_COL[role]; TR.NPCS.push({ id: pr[0], name: pr[1], role: role, col: c[0], hat: c[1], greet: td.greet[role], town: td.id }); }); });
FL.TOWNS = TOWNDEFS;

/* ---------------- building the far lands ---------------- */
var DUNS = { jadetemple: { x: 412, y: 46, from: 'marrow' }, crystal: { x: 40, y: 412, from: 'highcrag' }, mistkeep: { x: 414, y: 412, from: 'hollowmere' }, abbey: { x: 330, y: 182, from: 'marrow' } };
var BLOBS = [{ x: 384, y: 112, rx: 52, ry: 92, b: B.JUNGLE }, { x: 112, y: 384, rx: 92, ry: 52, b: B.HIGHLAND }, { x: 384, y: 384, rx: 56, ry: 56, b: B.MIST }];
var SHRINES = [
  { id: 'sh_tangle', b: B.JUNGLE, x: 400, y: 150, name: 'Shrine of the Green Sun', bless: 'regen' },
  { id: 'sh_falls', b: B.JUNGLE, x: 356, y: 40, name: 'Shrine of the Falling Water', bless: 'mana' },
  { id: 'sh_peak', b: B.HIGHLAND, x: 160, y: 360, name: 'Shrine of the High Wind', bless: 'speed' },
  { id: 'sh_crown', b: B.HIGHLAND, x: 60, y: 362, name: 'Shrine of the Stone Crown', bless: 'armor' },
  { id: 'sh_lantern', b: B.MIST, x: 400, y: 350, name: 'Shrine of the Last Lantern', bless: 'luck' },
  { id: 'sh_hush', b: B.MIST, x: 352, y: 420, name: 'Shrine of the Hush', bless: 'regen' }
];
FL.SHRINES = SHRINES;
function vnoise(x, y, s) {
  var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  var h = TR.hash, a = h(xi, yi, s), b = h(xi + 1, yi, s), c = h(xi, yi + 1, s), d = h(xi + 1, yi + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(x, y, s) { var v = 0, amp = 0.5, f = 1, tot = 0; for (var o = 0; o < 4; o++) { v += vnoise(x * f, y * f, s + o * 17) * amp; tot += amp; amp *= 0.5; f *= 2; } return v / tot; }
var baseMake = TR.makeWorld;
TR.makeWorld = function () {
  var m = baseMake(), W = m.w, H = m.h, PW = PREV_W, S = 8819;
  if (W <= PW) return m;
  function set(x, y, t, b) { if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return; var k = y * W + x; m.t[k] = t; if (b !== undefined) m.b[k] = b; delete m.objs[k]; }
  function obj(x, y, o) { m.objs[y * W + x] = o; }
  var forced = [];
  TOWNDEFS.forEach(function (td) { forced.push({ x: td.x + 13, y: td.y + 10, r: 22 }); });
  Object.keys(DUNS).forEach(function (k) { forced.push({ x: DUNS[k].x, y: DUNS[k].y, r: 7 }); });
  SHRINES.forEach(function (s) { forced.push({ x: s.x, y: s.y, r: 5 }); });
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    if (x < PW && y < PW) continue;
    var bi = 0, dmin = 9;
    for (var q = 0; q < BLOBS.length; q++) { var Bq = BLOBS[q], dx = (x - Bq.x) / Bq.rx, dy = (y - Bq.y) / Bq.ry, dd = Math.sqrt(dx * dx + dy * dy); if (dd < dmin) { dmin = dd; bi = q; } }
    if (dmin > 1.5) continue;
    var l = 1.0 - 1.15 * dmin + (fbm(x / 24, y / 24, S) - 0.5) * 0.7 + (fbm(x / 7, y / 7, S + 3) - 0.5) * 0.15;
    var e = fbm(x / 18, y / 18, S + 5) * 0.8 + fbm(x / 6, y / 6, S + 6) * 0.2, mo = fbm(x / 22, y / 22, S + 9);
    for (var fi = 0; fi < forced.length; fi++) { var f = forced[fi], fd = Math.hypot(x - f.x, y - f.y); if (fd < f.r) { var kk = Math.min(1, (1 - fd / f.r) * 1.8); e = e * (1 - kk) + 0.42 * kk; l = Math.max(l, 0.35 * kk + l * (1 - kk)); mo = mo * (1 - kk) + 0.4 * kk; } }
    var i = y * W + x, h = TR.hash(x, y, S + 21), bio = BLOBS[bi].b, t;
    if (l < -0.06) { m.t[i] = T.DEEP; m.b[i] = B.SEA; continue; }
    if (l < 0.02) { m.t[i] = T.SHALLOW; m.b[i] = B.SEA; continue; }
    if (bio === B.JUNGLE) {
      if (l < 0.07) t = h < 0.06 ? T.TREE : T.SAND;
      else if (e > 0.67) t = T.MOUNT; else if (e > 0.62) t = h < 0.06 ? T.MOUNT : T.HILL;
      else if (mo > 0.6) t = fbm(x / 5, y / 5, S + 41) > 0.66 ? T.SHALLOW : h < 0.1 ? T.TREE : T.SWAMP;
      else if (mo > 0.4) t = h < (mo - 0.4) * 0.9 + 0.11 ? T.TREE : vnoise(x / 4, y / 4, S + 51) > 0.7 ? T.FLOWERS : T.GRASS;
      else t = h < 0.06 ? T.TREE : vnoise(x / 4, y / 4, S + 52) > 0.66 ? T.FLOWERS : T.GRASS;
    } else if (bio === B.HIGHLAND) {
      if (l < 0.07) t = T.SAND;
      else if (e > 0.64) t = e > 0.72 ? T.SNOWMOUNT : T.MOUNT; else if (e > 0.56) t = h < 0.1 ? T.MOUNT : e > 0.6 ? T.SNOW : T.HILL;
      else if (mo > 0.58) t = h < 0.12 ? T.TREE : T.GRASS;
      else t = h < 0.03 ? T.TREE : vnoise(x / 4, y / 4, S + 53) > 0.74 ? T.FLOWERS : vnoise(x / 5, y / 5, S + 54) > 0.55 ? T.HILL : T.GRASS;
    } else {
      if (l < 0.07) t = T.SAND;
      else if (e > 0.68) t = T.MOUNT; else if (e > 0.63) t = h < 0.05 ? T.MOUNT : T.HILL;
      else if (mo > 0.6) t = fbm(x / 5, y / 5, S + 43) > 0.66 ? T.SHALLOW : h < 0.1 ? T.SWAMPTREE : T.SWAMP;
      else t = h < 0.12 + Math.max(0, mo - 0.4) * 0.6 ? T.DARKTREE : T.DARK;
    }
    m.t[i] = t; m.b[i] = bio;
  }
  // towns
  m.towns = m.towns || [];
  var gates = {};
  TOWNDEFS.forEach(function (td) {
    var X = td.x, Y = td.y, Wt = 27, Ht = 21, cx = X + 13, cy = Y + 10;
    for (var yy = Y - 3; yy < Y + Ht + 3; yy++) for (var xx = X - 3; xx < X + Wt + 3; xx++) { var inside = xx >= X && yy >= Y && xx < X + Wt && yy < Y + Ht; set(xx, yy, inside ? T.COBBLE : td.edge, B.TOWN); }
    for (xx = X; xx < X + Wt; xx++) { set(xx, Y, T.FENCE, B.TOWN); set(xx, Y + Ht - 1, T.FENCE, B.TOWN); }
    for (yy = Y; yy < Y + Ht; yy++) { set(X, yy, T.FENCE, B.TOWN); set(X + Wt - 1, yy, T.FENCE, B.TOWN); }
    for (var d = -1; d <= 1; d++) { set(cx + d, Y, T.ROAD, B.TOWN); set(cx + d, Y + Ht - 1, T.ROAD, B.TOWN); set(X, cy + d, T.ROAD, B.TOWN); set(X + Wt - 1, cy + d, T.ROAD, B.TOWN); }
    function building(bx, by, bw, bh, npcId) {
      for (var y2 = by; y2 < by + bh; y2++) for (var x2 = bx; x2 < bx + bw; x2++) set(x2, y2, x2 === bx || y2 === by || x2 === bx + bw - 1 || y2 === by + bh - 1 ? T.WALL : T.WOOD, B.TOWN);
      var dxp = bx + Math.floor(bw / 2); set(dxp, by + bh - 1, T.DOOR, B.TOWN);
      m.npcSpots[npcId] = { x: dxp + 0.5, y: by + Math.floor(bh / 2) + 0.5 };
      return { x: dxp, y: by + bh - 1 };
    }
    var P = td.people;
    var heal = building(X + 3, Y + 3, 8, 6, P.healer[0]);
    building(X + 16, Y + 3, 8, 6, P.shop[0]);
    var smith = building(X + 3, Y + 12, 8, 6, P.smith[0]);
    building(X + 16, Y + 12, 8, 6, P.bank[0]);
    obj(X + 17, Y + 13, { k: 'bankbox', solid: 1, name: 'Bank box' });
    obj(smith.x + 2, smith.y + 1, { k: 'forge', solid: 1, name: 'Forge' });
    obj(smith.x + 3, smith.y + 1, { k: 'anvil', solid: 1, name: 'Anvil' });
    obj(cx + 3, cy - 1, { k: 'oven', solid: 1, name: 'Stone oven' });
    obj(cx - 3, cy - 1, { k: 'well', solid: 1, name: 'Well' });
    m.npcSpots[P.coach[0]] = { x: X + 20.5, y: Y + 18.5 };
    obj(X + 22, Y + 18, { k: 'sign', solid: 1, post: 1, txt: 'COACH', name: 'Coach post' });
    [[cx - 2, Y + 2], [cx + 2, Y + 2], [cx - 2, Y + Ht - 3], [cx + 2, Y + Ht - 3], [X + 2, cy - 2], [X + Wt - 3, cy - 2]].forEach(function (q2) { if (!m.objs[q2[1] * W + q2[0]] && m.t[q2[1] * W + q2[0]] === T.COBBLE) obj(q2[0], q2[1], { k: 'lamp', solid: 1, name: 'Street lamp' }); });
    m.towns.push({ id: td.id, name: td.name, x: X, y: Y, w: Wt, h: Ht, healer: P.healer[1], home: { x: heal.x + 0.5, y: heal.y + 1.5 }, arrive: { x: cx + 0.5, y: cy + 1.5 }, far: 1 });
    gates[td.id] = { n: { x: cx, y: Y - 1 }, s: { x: cx, y: Y + Ht }, w: { x: X - 1, y: cy }, e: { x: X + Wt, y: cy } };
  });
  function road(a, b, seed) {
    var x = a.x, y = a.y, rr = TR.rng(seed);
    for (var n = 0; n < 1800; n++) {
      for (var oy = 0; oy <= 1; oy++) for (var ox = 0; ox <= 1; ox++) {
        var xx = x + ox, yy = y + oy; if (xx < 1 || yy < 1 || xx >= W - 1 || yy >= H - 1) continue;
        var j = yy * W + xx, t = m.t[j], o = m.objs[j];
        if (m.b[j] === B.TOWN || t === T.DOWN || t === T.FENCE) continue;
        if (o && (o.k === 'entrance' || o.k === 'pillar' || o.k === 'sign')) continue;
        if (t === T.DEEP || t === T.SHALLOW || t === T.LAVA) m.t[j] = T.BRIDGE; else if (t !== T.BRIDGE) m.t[j] = T.ROAD;
        delete m.objs[j];
      }
      if (Math.abs(x - b.x) <= 1 && Math.abs(y - b.y) <= 1) break;
      var dx = b.x - x, dy = b.y - y, wet = TR.TILE[m.t[y * W + x]].water || m.t[y * W + x] === T.BRIDGE;
      if (!wet && rr() < 0.22) { if (rr() < 0.5) x += rr() < 0.5 ? 1 : -1; else y += rr() < 0.5 ? 1 : -1; }
      else if (Math.abs(dx) > Math.abs(dy)) x += Math.sign(dx); else y += Math.sign(dy);
    }
  }
  // long bridges from the older lands: Ambergate east, Dunmere south, Greyfell east and south
  var amb = (m.towns || []).filter(function (q) { return q.id === 'amber'; })[0], dun = (m.towns || []).filter(function (q) { return q.id === 'dunmere'; })[0], gre = (m.towns || []).filter(function (q) { return q.id === 'greyfell'; })[0];
  if (amb) road({ x: amb.x + amb.w, y: amb.y + 10 }, gates.marrow.w, 1811);
  if (dun) road({ x: dun.x + 13, y: dun.y + dun.h }, gates.highcrag.n, 1812);
  road(gates.marrow.s, gates.hollowmere.n, 1813); road(gates.highcrag.e, gates.hollowmere.w, 1814);
  if (gre) road({ x: gre.x + gre.w, y: gre.y + 10 }, { x: gates.marrow.s.x, y: gre.y + 10 }, 1815);
  // dungeons
  Object.keys(DUNS).forEach(function (k, di) {
    var p = DUNS[k], D = TR.DUNGEONS.filter(function (q2) { return q2.id === k; })[0];
    for (var yy = p.y - 2; yy <= p.y + 2; yy++) for (var xx = p.x - 2; xx <= p.x + 2; xx++) { var j = yy * W + xx; if (TR.TILE[m.t[j]].solid) m.t[j] = k === 'mistkeep' ? T.DARK : k === 'crystal' ? T.HILL : k === 'abbey' ? T.SAND : T.GRASS; delete m.objs[j]; }
    var g0 = gates[p.from], gs = [g0.n, g0.s, g0.e, g0.w].sort(function (a2, b2) { return Math.hypot(a2.x - p.x, a2.y - p.y) - Math.hypot(b2.x - p.x, b2.y - p.y); })[0];
    road(gs, { x: p.x, y: p.y + 2 }, 1900 + di);
    set(p.x, p.y, T.DOWN); obj(p.x, p.y, { k: 'entrance', dun: k, name: D.name });
    var th = k === 'crystal' ? 'frost' : 'crypt';
    obj(p.x - 1, p.y - 1, { k: 'pillar', solid: 1, theme: th, name: 'Old stone' }); obj(p.x + 1, p.y - 1, { k: 'pillar', solid: 1, theme: th, name: 'Old stone' });
    m.entrances[k] = { x: p.x, y: p.y };
  });
  // far shrines
  m.shrines = [];
  SHRINES.forEach(function (s, si) {
    for (var yy = s.y - 1; yy <= s.y + 1; yy++) for (var xx = s.x - 1; xx <= s.x + 1; xx++) { var j = yy * W + xx; if (TR.TILE[m.t[j]].solid || TR.TILE[m.t[j]].water) m.t[j] = s.b === B.MIST ? T.DARK : s.b === B.HIGHLAND ? T.HILL : T.GRASS; delete m.objs[j]; }
    obj(s.x, s.y, { k: 'farshrine', solid: 1, si: si, name: s.name }); m.shrines.push({ x: s.x, y: s.y, si: si });
  });
  // plants and odd things in the far lands
  for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
    if (x < PW && y < PW) continue;
    var k2 = y * W + x, t2 = m.t[k2], b2 = m.b[k2]; if (m.objs[k2] || b2 === B.TOWN || b2 === B.SEA || TR.TILE[t2].solid || t2 === T.ROAD || t2 === T.BRIDGE || t2 === T.DOWN) continue;
    var hh = TR.hash(x, y, S + 77), pl = null;
    if (b2 === B.JUNGLE) { if (hh < 0.02) pl = 'redcap'; else if (hh < 0.03 && t2 === T.SWAMP) pl = 'bluesage'; }
    else if (b2 === B.HIGHLAND) { if (hh < 0.012) pl = 'ashroot'; else if (hh < 0.02 && t2 === T.SNOW) pl = 'moonpetal'; else if (hh < 0.0235 && t2 === T.HILL) obj(x, y, { k: 'pillar', solid: 1, theme: 'frost', name: 'Standing stone' }); }
    else if (b2 === B.MIST) { if (hh < 0.016) pl = 'moonpetal'; else if (hh < 0.024 && t2 === T.SWAMP) pl = 'bluesage'; else if (hh < 0.027) obj(x, y, { k: 'grave', solid: 1, name: 'Mossy gravestone' }); }
    if (pl) obj(x, y, { k: 'plant', p: pl, name: TR.PLANTS[pl].name });
  }
  return m;
};

/* ---------------- trees, wood and ore ---------------- */
var baseWood = TR.woodAt, baseOres = TR.oresAt, baseKind = TR.treeKindAt;
function farB(m, x, y) { return m.kind === 'world' && (x >= PREV_W || y >= PREV_W) ? m.b[y * m.w + x] : -1; }
TR.woodAt = function (m, x, y) { var b = farB(m, x, y), h = TR.hash(x, y, 557); if (b === B.JUNGLE) return h < 0.5 ? 'ash' : h < 0.8 ? 'yew' : 'ironwood'; if (b === B.HIGHLAND) return h < 0.7 ? 'pine' : 'yew'; if (b === B.MIST) return h < 0.5 ? 'yew' : 'ironwood'; return baseWood(m, x, y); };
TR.oresAt = function (m, x, y) { var b = farB(m, x, y); if (b === B.HIGHLAND) return ['silver', 'titanium', 'emberite']; if (b === B.JUNGLE || b === B.MIST) return ['iron', 'titanium', 'emberite']; return baseOres(m, x, y); };
TR.treeKindAt = function (m, x, y) { var b = farB(m, x, y); if (b === B.JUNGLE) return m.t[y * m.w + x - 1] === T.SAND || m.t[y * m.w + x + 1] === T.SAND || m.t[(y + 1) * m.w + x] === T.SAND ? 'palm' : 'jungle'; if (b === B.HIGHLAND) return 'pine'; return baseKind(m, x, y); };
var baseSprite = TR.treeSprite, farTrees = {};
TR.treeSprite = function (kind, v) {
  if (kind !== 'palm' && kind !== 'jungle') return baseSprite(kind, v);
  var key = kind + v; if (farTrees[key]) return farTrees[key];
  var c = document.createElement('canvas'); c.width = 40; c.height = 56; var g = c.getContext('2d'); g.translate(4, 8);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(17, 45, 12, 4, 0, 0, 7); g.fill();
  var tint = (v - 1.5) * 10;
  function col(hex, d) { return TR.shade ? TR.shade(hex, d + tint) : hex; }
  if (kind === 'palm') {
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(15, 46); g.quadraticCurveTo(13 + v, 26, 18 + v, 8); g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (var r = 0; r < 6; r++) { g.beginPath(); g.moveTo(12 + r * 0.6, 42 - r * 6); g.lineTo(18 + r * 0.6, 41 - r * 6); g.stroke(); }
    var tx = 18 + v, ty = 8;
    [[-1, -0.3], [1, -0.2], [-0.8, 0.5], [0.9, 0.6], [0, -1]].forEach(function (q, i) { g.fillStyle = col(i % 2 ? '#3a9a3a' : '#2e7a2e', 0); g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + q[0] * 10, ty + q[1] * 10 - 6, tx + q[0] * 17, ty + q[1] * 9 + 6); g.quadraticCurveTo(tx + q[0] * 9, ty + q[1] * 8, tx, ty + 2); g.fill(); });
    g.fillStyle = '#6a4a2a'; g.beginPath(); g.arc(tx - 2, ty + 3, 2, 0, 7); g.arc(tx + 2, ty + 3.5, 2, 0, 7); g.fill();
  } else {
    g.fillStyle = '#5a3d24'; g.fillRect(14, 28, 5, 18); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(16.5, 28, 2.5, 18);
    g.strokeStyle = '#4a7a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(10, 20); g.quadraticCurveTo(8, 32, 11, 44); g.moveTo(24, 22); g.quadraticCurveTo(26, 34, 23, 42); g.stroke();
    [[16, 18, 13, '#1e6a2e'], [8, 22, 8, '#247a34'], [25, 21, 8, '#247a34'], [16, 10, 9, '#2e8a3a'], [11, 14, 6, '#3a9a42'], [22, 13, 6, '#3a9a42']].forEach(function (b) { g.fillStyle = col(b[3], 0); g.beginPath(); g.arc(b[0], b[1], b[2], 0, 7); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(13, 9, 5, 0, 7); g.fill();
    g.fillStyle = '#ff5a8a'; g.beginPath(); g.arc(9, 24, 1.6, 0, 7); g.arc(24, 15, 1.6, 0, 7); g.fill(); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(19, 22, 1.4, 0, 7); g.fill();
  }
  farTrees[key] = c; return c;
};

/* ---------------- far shrines: find all six ---------------- */
var BLESS = { regen: ['Health comes back faster', 'regen'], mana: ['Mana comes back faster', 'mana'], speed: ['You move a little faster', 'speed'], armor: ['+15 armor', 'ward'], luck: ['Better luck with loot', 'luck'] };
function useShrine(o) {
  var p = G.p, s = SHRINES[o.si]; if (!s) return; p.shrines = p.shrines || {};
  var first = !p.shrines[s.id]; p.shrines[s.id] = Date.now();
  var Bl = BLESS[s.bless]; p.buffs = p.buffs || {}; p.buffs['far_' + s.bless] = G.now + 600; if (s.bless === 'armor') p.buffs.ward = G.now + 600;
  TR.sfx && TR.sfx('quest'); for (var i = 0; i < 14; i++) G.fx.push({ k: 'pt', x: o.x + 0.5, y: o.y, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 3, c: '#bfe8ff', life: 0.8, max: 0.8 });
  var n = SHRINES.filter(function (q) { return p.shrines[q.id]; }).length;
  if (first) { p.gold += 150; msg('You touch the ' + s.name + '. A calm feeling washes over you. ' + Bl[0] + ' for 10 minutes, and you find 150 gold left as an offering. (' + n + ' of 6 far shrines found)', 'quest'); TR.ui && TR.ui.toast('Far shrine ' + n + ' of 6'); if (n === 6) msg('You have found every far shrine! You earned the title Far Wanderer.', 'quest'); }
  else msg('The ' + s.name + ' glows softly. ' + Bl[0] + ' for 10 minutes.', 'info');
  TR.save && TR.save();
}
FL.shrinesFound = function (p) { p = p || G.p; return SHRINES.filter(function (q) { return p.shrines && p.shrines[q.id]; }).length; };
var baseInteract = TR.interactObj;
TR.interactObj = function (o) { if (o && o.k === 'farshrine') { useShrine(o); return; } return baseInteract.apply(this, arguments); };
var baseDraw = TR.drawObj;
TR.drawObj = function (g, o, x, y, time) {
  if (o.k !== 'farshrine') return baseDraw.apply(this, arguments);
  var cx = x + 16, t = time || 0, gl = (Math.sin(t * 2) + 1) / 2, found = G.p && G.p.shrines && SHRINES[o.si] && G.p.shrines[SHRINES[o.si].id];
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(cx, y + 29, 13, 4, 0, 0, 7); g.fill();
  g.fillStyle = '#7a7e86'; g.fillRect(x + 4, y + 24, 24, 5); g.fillStyle = '#8e929a'; g.fillRect(x + 7, y + 20, 18, 5);
  g.fillStyle = '#9aa0aa'; g.beginPath(); g.moveTo(x + 11, y + 20); g.lineTo(x + 13, y - 8); g.lineTo(x + 19, y - 8); g.lineTo(x + 21, y + 20); g.fill();
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x + 16, y - 8, 3, 28);
  var c2 = found ? 'rgba(160,220,255,' : 'rgba(255,230,150,';
  g.fillStyle = c2 + (0.4 + gl * 0.5).toFixed(2) + ')'; g.beginPath(); g.arc(cx, y + 2, 3 + gl, 0, 7); g.fill();
  g.strokeStyle = c2 + '0.7)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, y + 2, 6 + gl * 2, 0, 7); g.stroke();
};
// shrine blessings
var baseSpeed = TR.adv && TR.adv.speedMult;
setInterval(function () { var p = G.p; if (!p || !p.buffs) return; if (p.buffs.far_regen > G.now && p.hp > 0) p.hp = Math.min(TR.maxHp ? TR.maxHp() : p.hp, p.hp + 1); if (p.buffs.far_mana > G.now && TR.maxMana) p.mana = Math.min(TR.maxMana(), p.mana + 1); }, 1500);

/* ---------------- old explored maps fit the bigger world ---------------- */
FL.PREV_W = PREV_W;
})();

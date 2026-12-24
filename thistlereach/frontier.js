/* Thistlereach: the new lands east and south of the first lands, with three more towns,
   four more dungeons and new creatures. All names, places and creatures are made up for this game.
   The first lands keep exactly the same shape and places, so old saves, homes and islands stay put. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, T = TR.T, B = TR.B;
function msg(t, k) { TR.msg(t, k); }
var F = TR.frontier = {};

/* ---------------- lands ---------------- */
B.AUTUMN = 11; B.DESERT = 12; B.MOOR = 13; B.CRATER = 14;
TR.BIOME_SPAWN[11] = 'autumn'; TR.BIOME_SPAWN[12] = 'desert'; TR.BIOME_SPAWN[13] = 'moor'; TR.BIOME_SPAWN[14] = 'crater';
TR.REGION_NAME[11] = 'Amberwood'; TR.REGION_NAME[12] = 'The Sunscar'; TR.REGION_NAME[13] = 'Greyfell Moors'; TR.REGION_NAME[14] = 'The Starfall Crater';

/* ---------------- things ---------------- */
var I = TR.ITEMS;
function item(id, o) { o.id = id; I[id] = o; }
item('gem_amber', { name: 'Amber', t: 'gem', icon: '🟠', w: 0.1, v: 70, stack: 1, d: 'Hardened tree sap from Amberwood. Real amber can hold tiny insects from millions of years ago. Sell it for gold.' });
item('star_shard', { name: 'Star Shard', t: 'reag', icon: '💜', w: 0.2, v: 40, stack: 1, d: 'A violet crystal from the Starfall Crater. It hums very quietly.' });
item('trophy_hollowking', { name: 'The Hollow King\'s Crown of Roots', t: 'gem', icon: '👑', w: 1, v: 650, d: 'Proof that you beat the Hollow King in the Rootdeep Warren.' });
item('trophy_venomtail', { name: 'Queen Venomtail\'s Stinger', t: 'gem', icon: '🦂', w: 1, v: 900, d: 'Proof that you beat Queen Venomtail in the Sunken Vault.' });
item('trophy_barrowking', { name: 'The Barrow King\'s Iron Mask', t: 'gem', icon: '🎭', w: 1, v: 950, d: 'Proof that you beat the Barrow King in the Barrowmoor Halls.' });
item('trophy_voidwing', { name: 'Voidwing\'s Glowing Scale', t: 'gem', icon: '🌠', w: 1, v: 1600, d: 'Proof that you beat Voidwing in the Starfall Spire.' });
TR.UNIQUES.u_rootcrown = { base: 'staff', mat: 'yew', name: 'Rootbound Staff', mods: { int: 8, spell: 20, regen: 2 }, d: 'A staff that still grows tiny amber leaves in spring.' };
TR.UNIQUES.u_venomtail = { base: 'longbow', mat: 'ash', name: 'Venomtail Bow', mods: { dex: 8, dmgp: 15, luck: 10 }, d: 'A desert bow strung with silk as tough as a scorpion\'s shell.' };
TR.UNIQUES.u_barrowking = { base: 'chestplate', mat: 'titanium', name: 'Barrow King\'s Plate', mods: { armp: 25, hp: 25, str: 6 }, d: 'Old armor from the moors. It feels lighter than it looks.' };
TR.UNIQUES.u_starfall = { base: 'longsword', mat: 'emberite', name: 'Fallen Star Blade', mods: { dmgp: 25, str: 8, spdp: 10 }, d: 'A sword with a faint violet light running down the blade.' };

/* ---------------- creatures ---------------- */
var M = TR.MONSTERS;
function mon(id, o) { o.id = id; M[id] = o; }
// Amberwood
mon('fox', { tame: 20, name: 'Red Fox', hp: 20, dmg: [2, 4], arm: 1, sk: 22, spd: 3.6, atk: 1.6, ag: -1, loot: [['hide', 0.8, 1, 1], ['raw_meat', 0.4, 1, 1]], gold: [0, 0], shape: 'wolf', c1: '#c8642a', c2: '#f2ead6', size: 0.6 });
mon('stag', { tame: 30, name: 'Amber Stag', hp: 38, dmg: [0, 0], arm: 1, sk: 25, spd: 3.8, atk: 2, ag: 0, flee: 1, loot: [['raw_meat', 1, 2, 4], ['hide', 1, 2, 3]], gold: [0, 0], shape: 'deer', c1: '#b0703a', size: 1.0 });
mon('brigand', { name: 'Brigand', hp: 58, dmg: [5, 10], arm: 6, sk: 48, spd: 2.6, atk: 1.8, ag: 7, loot: [['cloth', 0.6, 1, 3], ['bandage', 0.5, 1, 3], ['arrow', 0.3, 4, 10], ['gem_amber', 0.05, 1, 1]], gold: [10, 32], shape: 'brigand', c1: '#6a4a3a', c2: '#3a4a2a', size: 0.85, chest: 0.05 });
mon('barkling', { tame: 45, name: 'Barkling', hp: 62, dmg: [5, 10], arm: 9, sk: 50, spd: 1.9, atk: 2.1, ag: 5, loot: [['log_oak', 0.6, 1, 3], ['log_ash', 0.25, 1, 2], ['gem_amber', 0.12, 1, 1], ['herb_redcap', 0.4, 1, 2]], gold: [6, 20], shape: 'plant', c1: '#c8642a', c2: '#e8a33a', size: 0.85 });
// The Sunscar
mon('scorpion', { tame: 55, name: 'Sand Scorpion', hp: 60, dmg: [6, 11], arm: 10, sk: 56, spd: 2.5, atk: 1.9, ag: 6, poison: 0.3, loot: [['hide', 0.4, 1, 1], ['herb_ashroot', 0.3, 1, 2]], gold: [8, 24], shape: 'scorpion', c1: '#c9944a', c2: '#3a2414', size: 0.8, chest: 0.04 });
mon('serpent', { tame: 60, name: 'Dune Serpent', hp: 72, dmg: [7, 13], arm: 6, sk: 60, spd: 2.9, atk: 1.8, ag: 6, poison: 0.25, loot: [['hide', 0.9, 1, 2]], gold: [10, 26], shape: 'serpent', c1: '#c9a04a', c2: '#7a5a2a', size: 0.85 });
mon('dunebeetle', { tame: 62, name: 'Dune Beetle', hp: 82, dmg: [7, 12], arm: 18, sk: 58, spd: 1.9, atk: 2.2, ag: 5, loot: [['ore_iron', 0.5, 1, 3], ['ore_silver', 0.25, 1, 2], ['gem_ruby', 0.04, 1, 1]], gold: [10, 28], shape: 'beetle', c1: '#b0783a', c2: '#f0d496', size: 0.85 });
mon('strider', { tame: 45, mount: 1, name: 'Dune Strider', hp: 50, dmg: [0, 0], arm: 2, sk: 30, spd: 4.4, atk: 2, ag: 0, flee: 1, loot: [['hide', 1, 1, 3]], gold: [0, 0], shape: 'horse', c1: '#d8b27a', c2: '#8a6a3a', size: 0.95 });
mon('dustwraith', { name: 'Dust Wraith', hp: 64, dmg: [6, 11], arm: 4, sk: 64, spd: 2.5, atk: 2.3, ag: 7, rng: 6, bolt: '#f0d496', loot: [['glowdust', 0.6, 1, 2], ['bone', 0.4, 1, 2]], gold: [12, 30], shape: 'wisp', c1: '#e6c27e', size: 0.7 });
// Greyfell Moors
mon('harpy', { name: 'Moor Harpy', hp: 64, dmg: [6, 11], arm: 4, sk: 62, spd: 3.3, atk: 1.8, ag: 7, loot: [['feather', 1, 4, 10], ['herb_moonpetal', 0.2, 1, 1]], gold: [10, 28], shape: 'harpy', c1: '#6a6a7a', c2: '#d8c8b0', size: 0.85 });
mon('boglurker', { tame: 66, name: 'Bog Lurker', hp: 88, dmg: [8, 13], arm: 7, sk: 64, spd: 2.0, atk: 2.2, ag: 5, poison: 0.35, loot: [['herb_bluesage', 0.8, 1, 3]], gold: [12, 30], shape: 'toad', c1: '#3a4a3a', c2: '#8aa06a', size: 0.9 });
mon('cairn', { name: 'Cairn Golem', hp: 125, dmg: [10, 16], arm: 16, sk: 68, spd: 1.6, atk: 2.6, ag: 4, loot: [['ore_iron', 0.7, 2, 4], ['ore_silver', 0.4, 1, 3], ['ore_titanium', 0.12, 1, 2], ['gem_sapphire', 0.06, 1, 1]], gold: [14, 36], shape: 'golem', c1: '#7a8494', c2: '#9ab0c8', size: 1.05 });
mon('greywolf', { tame: 58, name: 'Greyfell Wolf', hp: 62, dmg: [6, 11], arm: 3, sk: 58, spd: 3.2, atk: 1.7, ag: 7, loot: [['hide', 1, 1, 2], ['raw_meat', 0.5, 1, 2]], gold: [6, 18], shape: 'wolf', c1: '#8a8a90', c2: '#4a4a52', size: 0.85 });
// The Starfall Crater
mon('voidwisp', { name: 'Void Wisp', hp: 84, dmg: [9, 15], arm: 6, sk: 82, spd: 2.6, atk: 2.2, ag: 8, rng: 6, bolt: '#b48aff', loot: [['star_shard', 0.6, 1, 2], ['glowdust', 0.5, 1, 2]], gold: [18, 40], shape: 'wisp', c1: '#b48aff', size: 0.75 });
mon('stargolem', { name: 'Starstone Golem', hp: 190, dmg: [15, 23], arm: 20, sk: 86, spd: 1.7, atk: 2.6, ag: 6, loot: [['ore_titanium', 0.6, 1, 3], ['ore_emberite', 0.25, 1, 2], ['star_shard', 0.6, 1, 3]], gold: [30, 70], shape: 'golem', c1: '#3a3050', c2: '#b48aff', size: 1.15, chest: 0.07 });
mon('crystalspider', { name: 'Crystal Spider', hp: 112, dmg: [11, 17], arm: 12, sk: 80, spd: 2.9, atk: 1.9, ag: 7, poison: 0.35, loot: [['silk', 0.8, 1, 3], ['star_shard', 0.3, 1, 1]], gold: [18, 42], shape: 'spider', c1: '#4a3a6a', c2: '#b48aff', size: 0.95, chest: 0.06 });
// dungeon dwellers
mon('rootworm', { name: 'Rootworm', hp: 55, dmg: [5, 9], arm: 6, sk: 46, spd: 2.0, atk: 2.0, ag: 6, loot: [['herb_redcap', 0.5, 1, 2], ['log_oak', 0.3, 1, 2]], gold: [6, 18], shape: 'crawler', c1: '#8a5a32', size: 0.85, chest: 0.05 });
mon('amberbeetle', { tame: 60, name: 'Amber Beetle', hp: 74, dmg: [6, 11], arm: 16, sk: 54, spd: 2.0, atk: 2.1, ag: 6, loot: [['gem_amber', 0.25, 1, 1], ['ore_iron', 0.4, 1, 2]], gold: [8, 22], shape: 'beetle', c1: '#d8752a', c2: '#ffd08a', size: 0.85, chest: 0.06 });
mon('tombguard', { name: 'Tomb Guardian', hp: 92, dmg: [8, 14], arm: 11, sk: 70, spd: 2.1, atk: 2.0, ag: 6, loot: [['cloth', 0.7, 2, 4], ['bone', 0.5, 1, 2], ['gem_ruby', 0.05, 1, 1]], gold: [14, 34], shape: 'skeleton', c1: '#e6d4a8', size: 0.9, chest: 0.07 });
mon('wight', { name: 'Barrow Wight', hp: 96, dmg: [8, 14], arm: 9, sk: 72, spd: 2.2, atk: 2.0, ag: 7, slowHit: 1, loot: [['bone', 0.7, 1, 3], ['glowdust', 0.4, 1, 1], ['gem_sapphire', 0.05, 1, 1]], gold: [14, 34], shape: 'skeleton', c1: '#b8d8e8', size: 0.9, chest: 0.07 });
// bosses
mon('hollowking', { name: 'The Hollow King', boss: 1, hp: 760, dmg: [14, 24], arm: 18, sk: 72, spd: 1.9, atk: 2.3, ag: 9, slam: 1, summon: 'barkling', loot: [['trophy_hollowking', 1, 1, 1], ['gem_amber', 1, 2, 4], ['log_ironwood', 1, 3, 6]], unique: 'u_rootcrown', gold: [280, 440], shape: 'troll', c1: '#6a4a2a', c2: '#e8a33a', size: 1.9, tier: 3 });
mon('venomtail', { name: 'Queen Venomtail', boss: 1, hp: 1150, dmg: [18, 30], arm: 20, sk: 84, spd: 2.3, atk: 2.1, ag: 10, poison: 0.5, summon: 'scorpion', slam: 1, loot: [['trophy_venomtail', 1, 1, 1], ['gem_ruby', 1, 1, 3], ['ore_titanium', 1, 3, 6]], unique: 'u_venomtail', gold: [480, 720], shape: 'scorpion', c1: '#8a3a2a', c2: '#ffd34d', size: 2.0, tier: 4 });
mon('barrowking', { name: 'The Barrow King', boss: 1, hp: 1250, dmg: [19, 31], arm: 20, sk: 86, spd: 2.1, atk: 2.3, ag: 10, rng: 6, bolt: '#9bffcf', slowHit: 1, slam: 1, summon: 'wight', loot: [['trophy_barrowking', 1, 1, 1], ['gem_sapphire', 1, 2, 4], ['ore_titanium', 1, 4, 8]], unique: 'u_barrowking', gold: [520, 780], shape: 'skeleton', c1: '#d8e8d0', c2: '#5aff9a', size: 1.8, tier: 4 });
mon('voidwing', { name: 'Voidwing, the Fallen Star', boss: 1, hp: 1900, dmg: [24, 38], arm: 24, sk: 97, spd: 2.2, atk: 2.4, ag: 10, rng: 7, bolt: '#c9a6ff', slam: 1, summon: 'voidwisp', loot: [['trophy_voidwing', 1, 1, 1], ['star_shard', 1, 5, 10], ['ore_emberite', 1, 3, 6], ['gem_ruby', 1, 2, 4]], unique: 'u_starfall', gold: [800, 1200], shape: 'wyrm', c1: '#c9a6ff', c2: '#3a2a6a', size: 2.2, tier: 5 });

TR.SPAWNS.autumn = [['fox', 2], ['stag', 2], ['brigand', 3], ['barkling', 3], ['boar', 2], ['wolf', 2], ['rabbit', 1]];
TR.SPAWNS.desert = [['scorpion', 4], ['serpent', 3], ['dunebeetle', 2], ['strider', 1], ['dustwraith', 2], ['brigand', 1]];
TR.SPAWNS.moor = [['harpy', 3], ['boglurker', 2], ['cairn', 2], ['greywolf', 3], ['stag', 1]];
TR.SPAWNS.crater = [['voidwisp', 3], ['stargolem', 2], ['crystalspider', 3]];

TR.DUNGEONS.push(
  { id: 'rootdeep', name: 'The Rootdeep Warren', level: 'Skilled', theme: 'rootdeep', mobs: [['barkling', 3], ['rootworm', 4], ['amberbeetle', 3], ['bat', 1]], ores: ['iron', 'silver'], boss: 'hollowking', tier: 2 },
  { id: 'sunvault', name: 'The Sunken Vault', level: 'Expert', theme: 'sunvault', mobs: [['scorpion', 3], ['serpent', 2], ['tombguard', 4], ['dustwraith', 2]], ores: ['silver', 'titanium'], boss: 'venomtail', tier: 3 },
  { id: 'barrow', name: 'The Barrowmoor Halls', level: 'Expert', theme: 'barrow', mobs: [['wight', 4], ['boglurker', 2], ['cairn', 2], ['bat', 1]], ores: ['silver', 'titanium'], boss: 'barrowking', tier: 3 },
  { id: 'spire', name: 'The Starfall Spire', level: 'Grandmaster', theme: 'spire', mobs: [['voidwisp', 3], ['stargolem', 3], ['crystalspider', 3]], ores: ['titanium', 'emberite'], boss: 'voidwing', tier: 4 }
);
if (TR.THEMES) {
  TR.THEMES.rootdeep = { f: '#4a3a24', f2: ['#563f28', '#3e3020', '#5e4a2e'], w: '#22180e', wt: '#c8642a', ore: '#d9e2ea' };
  TR.THEMES.sunvault = { f: '#b08a5a', f2: ['#bc9664', '#a07c4e', '#c8a26e'], w: '#5a4028', wt: '#e6c27e', ore: '#9fb4c9' };
  TR.THEMES.barrow = { f: '#4a5052', f2: ['#545a5c', '#3e4446', '#5c6466'], w: '#22282a', wt: '#8ab0a0', ore: '#9fb4c9' };
  TR.THEMES.spire = { f: '#2e2640', f2: ['#3a3050', '#262036', '#463a62'], w: '#140f22', wt: '#8a5cff', ore: '#ff6a3d' };
}
TR.BOUNTIES.push(
  { k: 'kill', mob: 'brigand', n: 8, gold: 150, tier: 2 }, { k: 'kill', mob: 'barkling', n: 6, gold: 140, tier: 2 },
  { k: 'kill', mob: 'scorpion', n: 8, gold: 240, tier: 3 }, { k: 'kill', mob: 'harpy', n: 6, gold: 250, tier: 3 },
  { k: 'kill', mob: 'cairn', n: 4, gold: 300, tier: 3 }, { k: 'kill', mob: 'voidwisp', n: 8, gold: 420, tier: 4 },
  { k: 'kill', mob: 'hollowking', n: 1, gold: 700, tier: 2 }, { k: 'kill', mob: 'venomtail', n: 1, gold: 1100, tier: 3 },
  { k: 'kill', mob: 'barrowking', n: 1, gold: 1200, tier: 3 }, { k: 'kill', mob: 'voidwing', n: 1, gold: 2000, tier: 4 }
);

/* ---------------- people of the new towns ---------------- */
var TOWNDEFS = [
  { id: 'amber', name: 'Ambergate', x: 236, y: 80, b: B.AUTUMN, edge: T.LEAVES,
    people: { healer: ['linnea', 'Healer Linnea'], shop: ['maud', 'Maud the Peddler'], smith: ['garrick', 'Garrick the Smith'], bank: ['osric', 'Banker Osric'], coach: ['cora', 'Cora the Coach Driver'] },
    greet: { healer: 'The leaves fall all year in Amberwood. So do careless travelers. I can help with that.', shop: 'Amber, herbs and arrows. Brigands on the road, so stock up.', smith: 'Oak and ash from these woods make the best bows. My forge is just outside.', bank: 'Your bank box is the same one you use everywhere. Banks share a ledger.', coach: 'My coach rides to every town you have found. Hop on!' } },
  { id: 'dunmere', name: 'Dunmere', x: 80, y: 244, b: B.DESERT, edge: T.SAND,
    people: { healer: ['iona', 'Healer Iona'], shop: ['rook', 'Rook the Trader'], smith: ['kestrel', 'Kestrel the Smith'], bank: ['sela', 'Banker Sela'], coach: ['abe', 'Abe the Coach Driver'] },
    greet: { healer: 'Drink water and stay out of the midday sun. If a scorpion gets you anyway, come see me.', shop: 'Everything I sell came across the dunes. Everything you sell, I will take.', smith: 'Red rock in the mesas hides good ore. Bring it here.', bank: 'Your things are safe from the sand in here.', coach: 'Dunes are slow on foot. My coach is not.' } },
  { id: 'greyfell', name: 'Greyfell', x: 236, y: 232, b: B.MOOR, edge: T.HEATH,
    people: { healer: ['brina', 'Healer Brina'], shop: ['hamish', 'Hamish the Grocer'], smith: ['ulla', 'Ulla the Smith'], bank: ['piers', 'Banker Piers'], coach: ['tam', 'Tam the Coach Driver'] },
    greet: { healer: 'The moors are cold and the barrows are colder. Rest a while.', shop: 'Bandages and herbs, mostly. The bogs eat everything else.', smith: 'The crater to the southeast is full of strange crystal. Some say it fell from the sky.', bank: 'Your bank box, safe and dry.', coach: 'The moor road is long. I know every bend of it.' } }
];
var ROLE_COL = { healer: ['#e8e0f0', '#5ac8a0'], shop: ['#3f8a4a', '#c9a060'], smith: ['#7a3a2a', '#444'], bank: ['#2a6a6a', '#c9a227'], coach: ['#5a3a6a', '#2a2a2a'] };
TOWNDEFS.forEach(function (td) {
  Object.keys(td.people).forEach(function (role) {
    var pr = td.people[role], c = ROLE_COL[role];
    TR.NPCS.push({ id: pr[0], name: pr[1], role: role, col: c[0], hat: c[1], greet: td.greet[role], town: td.id });
  });
});
TR.NPCS.push({ id: 'jory', name: 'Jory the Coach Driver', role: 'coach', col: '#5a3a6a', hat: '#2a2a2a', greet: 'Found another town out there? My coach can take you back and forth for a few coins.', town: 'thistle' });
var COACH_COST = 30;

/* ---------------- building the new lands ---------------- */
var DUNS = { rootdeep: { x: 272, y: 46, from: 'amber' }, sunvault: { x: 150, y: 280, from: 'dunmere' }, barrow: { x: 232, y: 280, from: 'greyfell' }, spire: { x: 285, y: 286, from: 'greyfell' } };
var BLOBS = [{ x: 262, y: 100, rx: 54, ry: 86, b: B.AUTUMN }, { x: 100, y: 262, rx: 86, ry: 52, b: B.DESERT }, { x: 262, y: 262, rx: 52, ry: 52, b: B.MOOR }];
var CRATER = { x: 284, y: 286, r: 18 };
function vnoise(x, y, s) {
  var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  var h = TR.hash, a = h(xi, yi, s), b = h(xi + 1, yi, s), c = h(xi, yi + 1, s), d = h(xi + 1, yi + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(x, y, s) { var v = 0, amp = 0.5, f = 1, tot = 0; for (var o = 0; o < 4; o++) { v += vnoise(x * f, y * f, s + o * 17) * amp; tot += amp; amp *= 0.5; f *= 2; } return v / tot; }

var baseMake = TR.makeWorld;
TR.makeWorld = function () {
  var m = baseMake(), W = m.w, H = m.h, OW = TR.OLD_W, S = 7717;
  if (W <= OW) return m;
  function set(x, y, t, b) { if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return; var k = y * W + x; m.t[k] = t; if (b !== undefined) m.b[k] = b; delete m.objs[k]; }
  function obj(x, y, o) { m.objs[y * W + x] = o; }
  var forced = [];
  TOWNDEFS.forEach(function (td) { forced.push({ x: td.x + 13, y: td.y + 10, r: 22 }); });
  Object.keys(DUNS).forEach(function (k) { forced.push({ x: DUNS[k].x, y: DUNS[k].y, r: 7 }); });
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    if (x < OW && y < OW) continue;
    var bi = 0, dmin = 9;
    for (var q = 0; q < BLOBS.length; q++) { var Bq = BLOBS[q], dx = (x - Bq.x) / Bq.rx, dy = (y - Bq.y) / Bq.ry, dd = Math.sqrt(dx * dx + dy * dy); if (dd < dmin) { dmin = dd; bi = q; } }
    if (dmin > 1.5) continue;
    var l = 1.0 - 1.15 * dmin + (fbm(x / 24, y / 24, S) - 0.5) * 0.7 + (fbm(x / 7, y / 7, S + 3) - 0.5) * 0.15;
    var e = fbm(x / 18, y / 18, S + 5) * 0.8 + fbm(x / 6, y / 6, S + 6) * 0.2, mo = fbm(x / 22, y / 22, S + 9);
    for (var fi = 0; fi < forced.length; fi++) { var f = forced[fi], fd = Math.hypot(x - f.x, y - f.y); if (fd < f.r) { var kk = Math.min(1, (1 - fd / f.r) * 1.8); e = e * (1 - kk) + 0.42 * kk; l = Math.max(l, 0.35 * kk + l * (1 - kk)); mo = mo * (1 - kk) + 0.4 * kk; } }
    var i = y * W + x, h = TR.hash(x, y, S + 21), bio = BLOBS[bi].b, t;
    var crater = bio === B.MOOR && Math.hypot(x - CRATER.x, y - CRATER.y) < CRATER.r + 5 * (fbm(x / 6, y / 6, S + 13) - 0.5);
    if (crater) bio = B.CRATER;
    if (l < -0.06) { m.t[i] = T.DEEP; m.b[i] = B.SEA; continue; }
    if (l < 0.02) { m.t[i] = T.SHALLOW; m.b[i] = B.SEA; continue; }
    if (bio === B.AUTUMN) {
      if (l < 0.07) t = T.SAND;
      else if (e > 0.66) t = T.MOUNT; else if (e > 0.6) t = h < 0.05 ? T.MOUNT : T.HILL;
      else if (mo > 0.52) t = h < (mo - 0.52) * 2.6 + 0.18 ? (TR.hash(x, y, S + 4) < 0.3 ? T.TREE : T.AMBERTREE) : T.LEAVES;
      else t = h < 0.05 ? T.AMBERTREE : vnoise(x / 4, y / 4, S + 51) > 0.38 ? T.LEAVES : T.GRASS;
    } else if (bio === B.DESERT) {
      if (l < 0.07) t = T.SAND;
      else if (e > 0.64) t = T.MESA; else if (e > 0.58) t = h < 0.07 ? T.MESA : T.HILL;
      else if (mo > 0.72) { var po = fbm(x / 5, y / 5, S + 41); t = po > 0.6 ? T.SHALLOW : h < 0.2 ? T.TREE : T.GRASS; }
      else t = h < 0.022 ? T.CACTUS : vnoise(x / 5, y / 5, S + 52) > 0.7 ? T.SAND : T.DUNE;
    } else if (bio === B.CRATER) {
      t = e > 0.6 && h < 0.35 ? T.SHARD : h < 0.03 ? T.SHARD : T.GLASS;
    } else {
      if (l < 0.07) t = T.SAND;
      else if (e > 0.66) t = T.MOUNT; else if (e > 0.6) t = h < 0.05 ? T.MOUNT : T.HILL;
      else if (mo > 0.62) { t = fbm(x / 5, y / 5, S + 43) > 0.64 ? T.SHALLOW : h < 0.06 ? T.SWAMPTREE : T.SWAMP; }
      else t = h < 0.03 ? T.TREE : vnoise(x / 4, y / 4, S + 53) > 0.72 ? T.GRASS : T.HEATH;
    }
    m.t[i] = t; m.b[i] = bio;
  }
  // towns
  m.towns = [{ id: 'thistle', name: 'Thistlereach', x: TR.TOWN.x, y: TR.TOWN.y, w: TR.TOWN.w, h: TR.TOWN.h, healer: 'Healer Wren', home: m.home, arrive: m.start }];
  var gates = {};
  TOWNDEFS.forEach(function (td) {
    var X = td.x, Y = td.y, Wt = 27, Ht = 21, cx = X + 13, cy = Y + 10;
    for (var yy = Y - 3; yy < Y + Ht + 3; yy++) for (var xx = X - 3; xx < X + Wt + 3; xx++) {
      var inside = xx >= X && yy >= Y && xx < X + Wt && yy < Y + Ht; set(xx, yy, inside ? T.COBBLE : td.edge, B.TOWN);
    }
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
    var home = { x: heal.x + 0.5, y: heal.y + 1.5 };
    m.towns.push({ id: td.id, name: td.name, x: X, y: Y, w: Wt, h: Ht, healer: P.healer[1], home: home, arrive: { x: cx + 0.5, y: cy + 1.5 } });
    gates[td.id] = { n: { x: cx, y: Y - 1 }, s: { x: cx, y: Y + Ht }, w: { x: X - 1, y: cy }, e: { x: X + Wt, y: cy } };
  });
  // a coach driver in Thistlereach too, by the east gate
  var TW = TR.TOWN, tcx = TW.x + 16, tcy = TW.y + 12;
  (function () {
    var want = [[TW.x + 28, TW.y + 8], [TW.x + 28, TW.y + 16], [TW.x + 27, TW.y + 9], [TW.x + 29, TW.y + 15], [TW.x + 26, TW.y + 10]];
    for (var wi = 0; wi < want.length; wi++) { var wx = want[wi][0], wy = want[wi][1]; if (m.t[wy * W + wx] === T.COBBLE && !m.objs[wy * W + wx] && m.t[wy * W + wx + 1] === T.COBBLE && !m.objs[wy * W + wx + 1]) { m.npcSpots.jory = { x: wx + 0.5, y: wy + 0.5 }; obj(wx + 1, wy, { k: 'sign', solid: 1, post: 1, txt: 'COACH', name: 'Coach post' }); return; } }
    m.npcSpots.jory = { x: tcx + 4.5, y: tcy + 1.5 };
  })();
  var tg = { e: { x: TW.x + TW.w, y: tcy }, s: { x: tcx, y: TW.y + TW.h } };
  // roads and long bridges
  function road(a, b, seed) {
    var x = a.x, y = a.y, rr = TR.rng(seed);
    for (var n = 0; n < 1400; n++) {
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
  road(tg.e, gates.amber.w, 811); road(tg.s, gates.dunmere.n, 812);
  road(gates.amber.s, gates.greyfell.n, 813); road(gates.dunmere.e, gates.greyfell.w, 814);
  // dungeons in the new lands
  Object.keys(DUNS).forEach(function (k, di) {
    var p = DUNS[k], D = TR.DUNGEONS.filter(function (q2) { return q2.id === k; })[0];
    for (var yy = p.y - 2; yy <= p.y + 2; yy++) for (var xx = p.x - 2; xx <= p.x + 2; xx++) { var j = yy * W + xx; if (TR.TILE[m.t[j]].solid) m.t[j] = k === 'spire' ? T.GLASS : k === 'sunvault' ? T.DUNE : k === 'barrow' ? T.HEATH : T.LEAVES; delete m.objs[j]; }
    var g0 = gates[p.from], tgt = { x: p.x, y: p.y + 2 }, gs = [g0.n, g0.s, g0.e, g0.w].sort(function (a2, b2) { return Math.hypot(a2.x - p.x, a2.y - p.y) - Math.hypot(b2.x - p.x, b2.y - p.y); })[0];
    road(gs, tgt, 900 + di);
    set(p.x, p.y, T.DOWN); obj(p.x, p.y, { k: 'entrance', dun: k, name: D.name });
    obj(p.x - 1, p.y - 1, { k: 'pillar', solid: 1, theme: k === 'spire' ? 'ember' : 'crypt', name: 'Old stone' }); obj(p.x + 1, p.y - 1, { k: 'pillar', solid: 1, theme: k === 'spire' ? 'ember' : 'crypt', name: 'Old stone' });
    m.entrances[k] = { x: p.x, y: p.y };
  });
  // plants, standing stones and old bones in the new lands
  for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
    if (x < OW && y < OW) continue;
    var k2 = y * W + x, t2 = m.t[k2], b2 = m.b[k2]; if (m.objs[k2] || b2 === B.TOWN || b2 === B.SEA || TR.TILE[t2].solid || t2 === T.ROAD || t2 === T.BRIDGE || t2 === T.DOWN) continue;
    var hh = TR.hash(x, y, S + 77), pl = null;
    if (b2 === B.AUTUMN) { if (hh < 0.02) pl = 'redcap'; else if (hh < 0.032) pl = 'flax'; }
    else if (b2 === B.DESERT) { if (hh < 0.012) pl = 'ashroot'; else if (hh < 0.016 && t2 === T.DUNE) obj(x, y, { k: 'bones', name: 'Bleached bones' }); }
    else if (b2 === B.MOOR) { if (t2 === T.SWAMP && hh < 0.03) pl = 'bluesage'; else if (hh < 0.012) pl = 'moonpetal'; else if (hh < 0.0145 && t2 === T.HEATH) obj(x, y, { k: 'pillar', solid: 1, theme: 'crypt', name: 'Standing stone' }); }
    else if (b2 === B.CRATER) { if (hh < 0.01) pl = 'moonpetal'; }
    if (pl) obj(x, y, { k: 'plant', p: pl, name: TR.PLANTS[pl].name });
  }
  return m;
};

/* ---------------- wood and ore from the new lands ---------------- */
var baseWood = TR.woodAt, baseOres = TR.oresAt, baseKind = TR.treeKindAt;
TR.woodAt = function (m, x, y) {
  var t = TR.tileAt(m, x, y), h = TR.hash(x, y, 556);
  if (t === T.AMBERTREE) return h < 0.45 ? 'oak' : h < 0.8 ? 'ash' : 'yew';
  if (t === T.CACTUS) return 'ash';
  if (m.kind === 'world' && (x >= TR.OLD_W || y >= TR.OLD_W)) { var b = m.b[y * m.w + x]; if (b === B.MOOR) return h < 0.6 ? 'pine' : 'yew'; if (b === B.DESERT) return h < 0.7 ? 'oak' : 'ash'; if (b === B.AUTUMN) return h < 0.6 ? 'oak' : 'ash'; }
  return baseWood(m, x, y);
};
TR.oresAt = function (m, x, y) {
  if (m.kind === 'world') {
    var t = TR.tileAt(m, x, y);
    if (t === T.MESA) return ['copper', 'iron', 'silver'];
    if (t === T.SHARD) return ['silver', 'titanium', 'emberite'];
    if (x >= TR.OLD_W || y >= TR.OLD_W) return ['iron', 'silver', 'titanium'];
  }
  return baseOres(m, x, y);
};
TR.treeKindAt = function (m, x, y) {
  var t = m.t[y * m.w + x];
  if (t === T.AMBERTREE) return 'amber';
  if (t === T.CACTUS) return 'cactus';
  return baseKind(m, x, y);
};

/* ---------------- towns: where you are, finding them, waking up, the coach ---------------- */
function world() { return G.maps && G.maps.world; }
TR.townAt = function (x, y, margin) {
  var w = world(); if (!w || !w.towns) return null; margin = margin || 0;
  for (var i = 0; i < w.towns.length; i++) { var q = w.towns[i]; if (x > q.x - margin && x < q.x + q.w + margin && y > q.y - margin && y < q.y + q.h + margin) return q; }
  return null;
};
F.visited = function () { var p = G.p; if (!p.towns) p.towns = ['thistle']; if (p.towns.indexOf('thistle') < 0) p.towns.unshift('thistle'); return p.towns; };
F.visit = function (q) {
  var v = F.visited(); if (v.indexOf(q.id) >= 0) return;
  v.push(q.id); TR.sfx && TR.sfx('quest');
  msg('You found ' + q.name + '! It has a healer, a shop, a smith, a bank and a coach that can take you to any town you have found.', 'quest');
  TR.ui && TR.ui.toast('New town: ' + q.name); TR.save && TR.save();
};
F.wakeTown = function (m, x, y) {
  var w = TR.getMap('world'); if (!w.towns) return null;
  var px = x, py = y;
  if (m && m.kind !== 'world' && m.dun) { var en = w.entrances[m.dun.id]; if (en) { px = en.x; py = en.y; } }
  var best = null, bd = 1e9; w.towns.forEach(function (q) { var d = Math.hypot(q.x + q.w / 2 - px, q.y + q.h / 2 - py); if (d < bd) { bd = d; best = q; } });
  if (best) F.visit(best);
  return best;
};
F.openCoach = function () { var d = TR.NPCS.filter(function (n) { return n.role === 'coach' && n.town === (G.town ? G.town.id : 'thistle'); })[0] || TR.NPCS.filter(function (n) { return n.role === 'coach'; })[0]; TR.ui.openNpc(d, 'coach'); };
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
F.coachHtml = function () {
  var w = TR.getMap('world'), v = F.visited(), here = G.town ? G.town.id : null, p = G.p;
  var h = '<p class="small">A ride costs <b>' + COACH_COST + '</b> gold. You can ride to any town you have already found.</p><div class="list">';
  (w.towns || []).forEach(function (q) {
    var seen = v.indexOf(q.id) >= 0, isHere = q.id === here;
    h += '<div class="rec"><span class="ic">🏘️</span><div class="grow"><b>' + esc(q.name) + '</b><br><small class="mut">' + (isHere ? 'You are here.' : seen ? 'You have been here.' : 'Not found yet. Explore to find it.') + '</small></div>' +
      (isHere || !seen ? '' : '<div class="col"><button class="sm" data-act="coach" data-v="' + q.id + '" data-fk="co' + q.id + '"' + (p.gold < COACH_COST ? ' disabled' : '') + '>Ride ' + COACH_COST + 'g</button></div>') + '</div>';
  });
  return h + '</div>';
};
F.coach = function (id) {
  var p = G.p, w = TR.getMap('world'), q = (w.towns || []).filter(function (t) { return t.id === id; })[0];
  if (!q || p.dead) return;
  if (!G.town || G.map.kind !== 'world') { msg('The coach leaves from a town\'s coach post.', 'info'); return; }
  if (F.visited().indexOf(id) < 0) { msg('You have to find ' + q.name + ' on foot first.', 'info'); return; }
  if (p.gold < COACH_COST) { msg('A ride costs ' + COACH_COST + ' gold.', 'warn'); return; }
  p.gold -= COACH_COST; TR.ui && TR.ui.close();
  TR.enterMap('world', q.arrive.x, q.arrive.y);
  msg('The coach rattles along the road and drops you off in ' + q.name + '.', 'info'); TR.sfx && TR.sfx('pick'); TR.save && TR.save();
};
})();

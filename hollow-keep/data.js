/* Hollow Keep: game data (buildings, heroes, monsters, maps). All names and art are original to Walker Labs. */
(function () {
'use strict';
var HK = window.HK = window.HK || {};
HK.VER = 1;
HK.W = 30; HK.H = 20;          /* map size in tiles */
HK.WIN_WAVE = 20;              /* survive this many nights to win */
HK.MAX_PLAYERS = 4;

/* ground: 0 grass, 1 path, 2 tree, 3 rock, 4 water, 5 bridge */
HK.SOLID = { 2: 1, 3: 1, 4: 1 };

/* buildings. cost = build cost; up = upgrade costs to level 2 and 3 */
HK.B = {
  wall:   { n: 'Wall', i: '🧱', cost: 10, up: [25, 55], hp: [140, 420, 900], block: 1, key: '1',
            d: 'Blocks the way. Monsters walk around it, or stop and smash it.', lvn: ['Timber wall', 'Stone wall', 'Ironbound wall'] },
  archer: { n: 'Archer Tower', i: '🏹', cost: 50, up: [60, 110], hp: [220, 340, 480], block: 1, key: '2',
            rng: [3.6, 4.0, 4.5], dmg: [9, 16, 28], rate: [0.75, 0.62, 0.5], air: 1, d: 'Shoots arrows at the monster closest to the keep. Hits flyers.' },
  bomb:   { n: 'Bombard', i: '💣', cost: 90, up: [90, 150], hp: [260, 380, 520], block: 1, key: '3',
            rng: [3.2, 3.5, 3.9], dmg: [22, 38, 62], rate: [2.1, 1.85, 1.6], splash: [1.0, 1.2, 1.45], air: 0, d: 'Lobs shells that hurt every monster near where they land. Can\'t hit flyers.' },
  frost:  { n: 'Frost Spire', i: '❄️', cost: 70, up: [70, 120], hp: [200, 300, 420], block: 1, key: '4',
            rng: [2.6, 2.9, 3.3], dmg: [2, 4, 7], rate: [1.0, 0.9, 0.8], slow: [0.42, 0.52, 0.62], air: 1, d: 'Sends out cold pulses that slow every monster nearby.' },
  storm:  { n: 'Storm Rod', i: '⚡', cost: 120, up: [110, 170], hp: [220, 330, 460], block: 1, key: '5', unlock: 5,
            rng: [3.4, 3.8, 4.2], dmg: [14, 22, 34], rate: [1.25, 1.1, 0.95], chain: [3, 4, 6], air: 1, d: 'Lightning that jumps from monster to monster. Unlocks after night 4.' },
  spikes: { n: 'Spike Trap', i: '📌', cost: 15, up: [20, 35], hp: [40, 70, 110], block: 0, key: '6',
            dmg: [8, 14, 22], rate: [0.5, 0.5, 0.45], d: 'Hidden spikes on the ground. Monsters walk over it and get hurt. Wears out.' },
  barracks: { n: 'Barracks', i: '⛺', cost: 100, up: [80, 140], hp: [320, 480, 680], block: 1, key: '7',
            cap: [2, 3, 4], d: 'Trains defenders who guard the area around it.' },
  mine:   { n: 'Gold Mine', i: '⛏️', cost: 60, up: [60, 100], hp: [180, 260, 360], block: 1, key: '8',
            pay: [14, 26, 42], d: 'Digs up gold every morning.' }
};
HK.BORDER = ['wall', 'archer', 'bomb', 'frost', 'storm', 'spikes', 'barracks', 'mine'];

/* defenders trained at a barracks */
HK.D = {
  foot:   { n: 'Footman', i: '🛡️', cost: 20, hp: 110, dmg: 9, rate: 0.8, rng: 0.75, spd: 2.2, d: 'Tough melee guard.' },
  bow:    { n: 'Bowman', i: '🎯', cost: 25, hp: 70, dmg: 7, rate: 0.85, rng: 3.0, spd: 2.2, d: 'Shoots from behind the line.' },
  cleric: { n: 'Cleric', i: '✨', cost: 35, hp: 80, dmg: 3, rate: 1.0, rng: 2.4, spd: 2.0, heal: 9, d: 'Heals defenders and heroes nearby.' }
};

/* heroes */
HK.HERO = {
  knight: { n: 'Knight', i: '⚔️', hp: 220, dmg: 13, rate: 0.65, rng: 0.95, spd: 3.6, col: '#3f7bd8',
            ab: 'Shield Slam', abI: '💥', abCd: 10, d: 'Strong up close. Shield Slam hurts and stuns monsters around you.' },
  ranger: { n: 'Ranger', i: '🏹', hp: 130, dmg: 8, rate: 0.55, rng: 4.2, spd: 3.9, col: '#3c9a4c',
            ab: 'Arrow Volley', abI: '🎆', abCd: 9, d: 'Shoots from far away. Arrow Volley rains arrows on the nearest monsters.' },
  mender: { n: 'Mender', i: '🔧', hp: 150, dmg: 6, rate: 0.7, rng: 3.2, spd: 3.7, col: '#c58a1e',
            ab: 'Mending Light', abI: '💛', abCd: 12, d: 'Fixes walls just by standing near them. Mending Light repairs and heals everything close by.' }
};
HK.HERO_ORDER = ['knight', 'ranger', 'mender'];
HK.COLORS = ['#3f7bd8', '#d8483f', '#3c9a4c', '#c58a1e'];
HK.NAMES = ['Sir Pip', 'Dame Wren', 'Old Brannock', 'Tilly Ash', 'Marrow', 'Captain Fen', 'Jory Flint', 'Odessa Vale',
  'Bramwell', 'Nettle', 'Quill', 'Rook', 'Sable', 'Tamsin', 'Hob', 'Juniper', 'Ivo Stone', 'Lark', 'Moss', 'Bree Tallow'];
HK.PHRASES = ['Help!', 'Build here', 'Nice!', 'Ready', 'Need gold', 'Fix the walls', 'On my way', 'Watch the west', 'Watch the east', 'Thanks!'];

/* monsters. c = budget cost, fly = ignores walls */
HK.M = {
  gloom:   { n: 'Gloomling', hp: 30, spd: 1.35, dmg: 5, rate: 1.0, gold: 3, c: 1, r: 0.28, col: '#5b4a8a' },
  skitter: { n: 'Skitter', hp: 22, spd: 2.5, dmg: 4, rate: 0.6, gold: 3, c: 1.4, r: 0.24, col: '#8a3d2e', from: 2 },
  thorn:   { n: 'Thornback', hp: 120, spd: 0.85, dmg: 14, rate: 1.2, gold: 7, c: 3.2, r: 0.36, col: '#4c6b2d', wallx: 2, from: 3 },
  wisp:    { n: 'Pale Wisp', hp: 40, spd: 1.7, dmg: 8, rate: 1.0, gold: 5, c: 2.2, r: 0.26, col: '#9ad8e8', fly: 1, from: 4 },
  hexer:   { n: 'Hexer', hp: 70, spd: 1.1, dmg: 10, rate: 1.6, gold: 8, c: 4, r: 0.3, col: '#7a2f6b', ranged: 2.6, from: 7 },
  brute:   { n: 'Bog Brute', hp: 380, spd: 0.7, dmg: 34, rate: 1.5, gold: 18, c: 9, r: 0.46, col: '#3f5c55', wallx: 3, from: 9 },
  /* bosses */
  bramble: { n: 'Bramble Titan', hp: 1500, spd: 0.6, dmg: 40, rate: 1.4, gold: 80, c: 0, r: 0.62, col: '#3e5a22', wallx: 3, boss: 1 },
  mist:    { n: 'Mother of Mist', hp: 2200, spd: 0.9, dmg: 30, rate: 1.2, gold: 120, c: 0, r: 0.6, col: '#a6c6d6', fly: 1, boss: 1, summon: 'wisp' },
  hollowk: { n: 'The Hollow King', hp: 3300, spd: 0.55, dmg: 60, rate: 1.5, gold: 180, c: 0, r: 0.7, col: '#2a2140', wallx: 4, boss: 1, summon: 'gloom' },
  heart:   { n: 'The Hollow Heart', hp: 6200, spd: 0.45, dmg: 90, rate: 1.6, gold: 400, c: 0, r: 0.8, col: '#5a1430', wallx: 5, boss: 1, summon: 'skitter' }
};
HK.BOSS = { 5: 'bramble', 10: 'hollowk', 15: 'mist', 20: 'heart' };

HK.DIFF = {
  easy:   { n: 'Easy', hp: 0.7, gold: 260, keep: 1200 },
  normal: { n: 'Normal', hp: 0.95, gold: 220, keep: 1000 },
  hard:   { n: 'Hard', hp: 1.3, gold: 190, keep: 800 }
};

/* maps: keep in the middle, four gates that open as the nights go on */
HK.MAPS = {
  green: { n: 'Greenhollow Hill', d: 'Rolling grass with a few groves. A good first keep.', seed: 1307, trees: 0.07, rocks: 0.02, river: 0, pal: 'green' },
  mire:  { n: 'Mirewood Crossing', d: 'A dark river cuts the woods in two. Hold the bridges.', seed: 4421, trees: 0.16, rocks: 0.02, river: 1, pal: 'mire' },
  frost: { n: 'Frostfang Pass', d: 'Snowy rocks make narrow passes. Hard to wall off, easy to get surrounded.', seed: 9001, trees: 0.05, rocks: 0.15, river: 0, pal: 'frost' }
};
HK.MAP_ORDER = ['green', 'mire', 'frost'];
/* gates: x, y, the night they open */
HK.GATES = [
  { x: 0, y: 10, open: 1, n: 'west' },
  { x: 29, y: 9, open: 3, n: 'east' },
  { x: 14, y: 0, open: 6, n: 'north' },
  { x: 15, y: 19, open: 9, n: 'south' }
];
HK.KEEP = { x: 14, y: 9, w: 3, h: 3 }; /* top-left tile and size */

/* a small seeded random number maker */
HK.rng = function (seed) {
  var s = seed >>> 0 || 1;
  return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
};
})();

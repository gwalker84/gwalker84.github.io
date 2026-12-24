/* Thistlereach: game data (skills, items, recipes, monsters, spells). Original setting and names. */
(function () {
'use strict';
var TR = window.TR = window.TR || {};

TR.SKILL_CAP = 700;     // total skill points
TR.STAT_CAP = 250;      // Strength + Dexterity + Intelligence
TR.STAT_MAX = 100;

TR.SKILLS = [
  { id: 'blades', name: 'Blades', cat: 'Combat', stat: 'str', icon: '🗡️', d: 'Fighting with swords, daggers, axes and staffs. Use it by hitting monsters up close.' },
  { id: 'archery', name: 'Archery', cat: 'Combat', stat: 'dex', icon: '🏹', d: 'Shooting a bow. Needs arrows in your pack.' },
  { id: 'spellcraft', name: 'Spellcraft', cat: 'Combat', stat: 'int', icon: '✨', d: 'Casting spells. Higher skill opens new spells and makes them stronger.' },
  { id: 'meditation', name: 'Meditation', cat: 'Combat', stat: 'int', icon: '🧘', d: 'Calming your mind so mana comes back faster. Mana always returns a bit faster as this grows, and much faster while you meditate (G, or Meditate in the Spells panel). Moving, fighting or getting hit stops it. Heavy armor makes it harder.' },
  { id: 'defense', name: 'Defense', cat: 'Combat', stat: 'dex', icon: '🛡️', d: 'Blocking and dodging hits. A shield blocks far more often.' },
  { id: 'healing', name: 'Healing', cat: 'Combat', stat: 'int', icon: '🩹', d: 'Using bandages. Higher skill heals more and faster.' },
  { id: 'mining', name: 'Mining', cat: 'Gathering', stat: 'str', icon: '⛏️', d: 'Digging ore from mountains and cave walls, and smelting ore into ingots at a forge. Needs a pickaxe.' },
  { id: 'woodcut', name: 'Woodcutting', cat: 'Gathering', stat: 'str', icon: '🪓', d: 'Chopping logs from trees. Needs a hatchet.' },
  { id: 'fishing', name: 'Fishing', cat: 'Gathering', stat: 'dex', icon: '🎣', d: 'Catching fish from the shore. Needs a fishing pole. Deep water holds bigger fish.' },
  { id: 'taming', name: 'Taming', cat: 'Gathering', stat: 'int', icon: '🐾', d: 'Making wild animals into pets that follow you and help in fights. Target an animal and use Tame (T).' },
  { id: 'foraging', name: 'Foraging', cat: 'Gathering', stat: 'int', icon: '🌿', d: 'Picking flax and herbs. Each land grows different plants.' },
  { id: 'smithing', name: 'Smithing', cat: 'Crafting', stat: 'str', icon: '🔨', d: 'Making metal weapons, armor and tools at a forge and anvil. Needs a smith hammer.' },
  { id: 'bowyery', name: 'Bowcraft', cat: 'Crafting', stat: 'dex', icon: '🪵', d: 'Carving bows, arrows, staffs and wooden shields. Needs a carving knife.' },
  { id: 'tailoring', name: 'Tailoring', cat: 'Crafting', stat: 'dex', icon: '🧵', d: 'Spinning cloth, tanning leather, sewing armor and bandages. Needs a sewing kit.' },
  { id: 'cooking', name: 'Cooking', cat: 'Crafting', stat: 'int', icon: '🍳', d: 'Cooking food next to a fire or oven. Food heals you over time.' },
  { id: 'alchemy', name: 'Alchemy', cat: 'Crafting', stat: 'int', icon: '⚗️', d: 'Brewing potions from herbs. Needs a mortar and empty bottles.' }
];
TR.SKILL = {}; TR.SKILLS.forEach(function (s) { TR.SKILL[s.id] = s; });

/* ---------- materials ---------- */
TR.METALS = [
  { id: 'copper', name: 'Copper', req: 0, mult: 1.0, col: '#c8763a', v: 4, fact: 'Copper was one of the first metals people learned to use, about 10,000 years ago.' },
  { id: 'iron', name: 'Iron', req: 25, mult: 1.3, col: '#8a8f96', v: 8, fact: 'Iron ore is a rock full of iron oxide, the same compound as rust.' },
  { id: 'silver', name: 'Silver', req: 45, mult: 1.6, col: '#d9e2ea', v: 16, fact: 'Silver conducts heat and electricity better than any other metal.' },
  { id: 'titanium', name: 'Titanium', req: 65, mult: 1.95, col: '#9fb4c9', v: 30, fact: 'Titanium is as strong as steel but almost half as heavy.' },
  { id: 'emberite', name: 'Emberite', req: 85, mult: 2.4, col: '#ff6a3d', v: 60, fact: 'Emberite is not real. It only forms deep in the Ember Deep, near the heat of melted rock.' }
];
TR.WOODS = [
  { id: 'pine', name: 'Pine', req: 0, mult: 1.0, col: '#b9925a', v: 2 },
  { id: 'oak', name: 'Oak', req: 25, mult: 1.3, col: '#9a6a3a', v: 4 },
  { id: 'ash', name: 'Ash', req: 45, mult: 1.6, col: '#d0b68a', v: 8 },
  { id: 'yew', name: 'Yew', req: 65, mult: 1.95, col: '#a4483a', v: 15 },
  { id: 'ironwood', name: 'Ironwood', req: 85, mult: 2.4, col: '#4b4a52', v: 30 }
];
TR.CLOTHS = [ // tailoring armor materials
  { id: 'cloth', name: 'Cloth', req: 0, mult: 0.6, col: '#d9cfb8', need: [['cloth', 1]], magic: true },
  { id: 'leather', name: 'Leather', req: 20, mult: 1.0, col: '#8b5a2b', need: [['leather', 1]] },
  { id: 'studded', name: 'Studded', req: 45, mult: 1.45, col: '#6e4a2a', need: [['leather', 1], ['ingot_iron', 0.5]] },
  { id: 'silkweave', name: 'Silkweave', req: 70, mult: 1.8, col: '#e9e4f5', need: [['cloth', 1], ['silk', 1]], magic: true },
  { id: 'frostfur', name: 'Frostfur', req: 85, mult: 2.2, col: '#cfe9f7', need: [['leather', 1], ['frost_pelt', 1]] }
];
function byId(list) { var o = {}; list.forEach(function (x) { o[x.id] = x; }); return o; }
TR.METAL = byId(TR.METALS); TR.WOOD = byId(TR.WOODS); TR.CLOTH = byId(TR.CLOTHS);

/* ---------- items ----------
   t: res (resource), food, pot, tool, weapon, armor, shield, misc, reag
   w: weight (stones), v: value in gold */
var I = TR.ITEMS = {};
function item(id, o) { o.id = id; I[id] = o; }

TR.METALS.forEach(function (m) {
  item('ore_' + m.id, { name: m.name + ' Ore', t: 'res', icon: '🪨', w: 2, v: m.v, stack: 1, col: m.col, d: m.fact });
  item('ingot_' + m.id, { name: m.name + ' Ingot', t: 'res', icon: '🧱', w: 1, v: m.v * 3, stack: 1, col: m.col, d: 'Melted and cooled ' + m.name.toLowerCase() + ', ready to shape at an anvil.' });
});
TR.WOODS.forEach(function (w) {
  item('log_' + w.id, { name: w.name + ' Log', t: 'res', icon: '🪵', w: 1, v: w.v, stack: 1, col: w.col, d: 'Wood for bows, arrows, staffs and campfires.' });
});
item('flax', { name: 'Flax', t: 'res', icon: '🌾', w: 0.2, v: 2, stack: 1, d: 'A plant with long fibers. People have spun flax into linen cloth for thousands of years.' });
item('cloth', { name: 'Cloth', t: 'res', icon: '🧶', w: 0.3, v: 6, stack: 1, d: 'Woven cloth for robes, hoods and bandages.' });
item('hide', { name: 'Raw Hide', t: 'res', icon: '🟫', w: 1, v: 4, stack: 1, d: 'An animal hide. Tan it into leather with a sewing kit.' });
item('leather', { name: 'Leather', t: 'res', icon: '🟤', w: 0.6, v: 10, stack: 1, d: 'Tanned hide for light armor.' });
item('frost_pelt', { name: 'Frost Pelt', t: 'res', icon: '🤍', w: 1, v: 40, stack: 1, d: 'A thick white pelt from the Frostreach. Very warm.' });
item('feather', { name: 'Feather', t: 'res', icon: '🪶', w: 0.05, v: 1, stack: 1, d: 'Feathers keep arrows flying straight.' });
item('silk', { name: 'Spider Silk', t: 'res', icon: '🕸️', w: 0.1, v: 12, stack: 1, d: 'Real spider silk is stronger than steel of the same weight.' });
item('glowdust', { name: 'Glow Dust', t: 'reag', icon: '✨', w: 0.1, v: 14, stack: 1, d: 'Shimmering dust left behind by frost wisps.' });
item('ember_shard', { name: 'Ember Shard', t: 'reag', icon: '🔥', w: 0.2, v: 18, stack: 1, d: 'A warm red crystal from the Cinder Waste.' });
item('bone', { name: 'Bone', t: 'res', icon: '🦴', w: 0.5, v: 2, stack: 1, d: 'An old bone. The provisioner buys them for soup and glue.' });
item('herb_redcap', { name: 'Redcap Mushroom', t: 'reag', icon: '🍄', w: 0.1, v: 5, stack: 1, d: 'Grows on the shady floor of forests. Used for healing potions and the Ward spell.' });
item('herb_bluesage', { name: 'Blue Sage', t: 'reag', icon: '💠', w: 0.1, v: 7, stack: 1, d: 'A swamp herb. Used for mana potions and the Frost Shard spell.' });
item('herb_ashroot', { name: 'Ashroot', t: 'reag', icon: '🥕', w: 0.1, v: 7, stack: 1, d: 'A tough root from rocky hills and the Cinder Waste. Used for stamina potions.' });
item('herb_moonpetal', { name: 'Moonpetal', t: 'reag', icon: '🌸', w: 0.1, v: 12, stack: 1, d: 'A pale flower that grows in snow and in the Old Grove. Used for cure potions and the Homeward spell.' });
item('bottle', { name: 'Empty Bottle', t: 'misc', icon: '🫙', w: 0.2, v: 3, stack: 1, d: 'Alchemy needs one bottle for each potion.' });
item('scroll_return', { name: 'Scroll of Returning', t: 'use', icon: '📜', w: 0.1, v: 25, stack: 1, d: 'Read it and stand still for 3 seconds to be carried back to Thistlereach, or to your own home if you have built one. The scroll is used up.' });
item('waystone', { name: 'Wayfarer\'s Stone', t: 'use', icon: '🪨', w: 0, v: 0, bound: 1, d: 'Your own stone. Hold it for 6 seconds to return to Thistlereach or your home. It rests for 30 minutes after each use, even while you are away. It can\'t be lost, sold, dropped or given away.' });
item('bandage', { name: 'Bandage', t: 'use', icon: '🩹', w: 0.05, v: 2, stack: 1, d: 'Heals you over a few seconds. Uses your Healing skill.' });
item('arrow', { name: 'Arrow', t: 'ammo', icon: '➶', w: 0.05, v: 1, stack: 1, d: 'Ammunition for bows.' });
item('gem_amethyst', { name: 'Amethyst', t: 'gem', icon: '💜', w: 0.1, v: 40, stack: 1, d: 'A purple kind of quartz. Sell it for gold.' });
item('gem_sapphire', { name: 'Sapphire', t: 'gem', icon: '💎', w: 0.1, v: 80, stack: 1, d: 'Sapphires are a blue form of the mineral corundum. Sell it for gold.' });
item('gem_ruby', { name: 'Ruby', t: 'gem', icon: '❤️', w: 0.1, v: 120, stack: 1, d: 'Rubies are red corundum, the same mineral as sapphire. Sell it for gold.' });
// food
item('raw_meat', { name: 'Raw Meat', t: 'res', icon: '🥩', w: 0.5, v: 2, stack: 1, d: 'Cook it at a fire or oven.' });
item('cooked_meat', { name: 'Roast Meat', t: 'food', icon: '🍖', w: 0.4, v: 6, stack: 1, heal: 14, d: 'Heals 14 health over 10 seconds.' });
item('hearty_stew', { name: 'Hearty Stew', t: 'food', icon: '🍲', w: 0.6, v: 20, stack: 1, heal: 40, stam: 30, d: 'Heals 40 health and restores stamina over 10 seconds.' });
item('fish_perch', { name: 'Raw Perch', t: 'res', icon: '🐟', w: 0.5, v: 3, stack: 1, d: 'A small striped lake fish.' });
item('fish_catfish', { name: 'Raw Catfish', t: 'res', icon: '🐟', w: 0.8, v: 6, stack: 1, d: 'Catfish use their whiskers to taste and feel for food on muddy bottoms.' });
item('fish_bass', { name: 'Raw Bass', t: 'res', icon: '🐟', w: 0.8, v: 9, stack: 1, d: 'A strong fighting fish.' });
item('fish_mackerel', { name: 'Raw Silver Mackerel', t: 'res', icon: '🐠', w: 0.7, v: 14, stack: 1, d: 'A fast ocean fish from deep water.' });
item('fish_glowfin', { name: 'Raw Glowfin', t: 'res', icon: '🐡', w: 1, v: 30, stack: 1, d: 'A made-up deep sea fish that glows. Some real deep sea fish make their own light, called bioluminescence.' });
item('cooked_perch', { name: 'Grilled Perch', t: 'food', icon: '🍤', w: 0.4, v: 7, stack: 1, heal: 12, d: 'Heals 12 health over 10 seconds.' });
item('cooked_catfish', { name: 'Fried Catfish', t: 'food', icon: '🍤', w: 0.6, v: 12, stack: 1, heal: 20, d: 'Heals 20 health over 10 seconds.' });
item('cooked_bass', { name: 'Baked Bass', t: 'food', icon: '🍤', w: 0.6, v: 18, stack: 1, heal: 28, d: 'Heals 28 health over 10 seconds.' });
item('cooked_mackerel', { name: 'Smoked Mackerel', t: 'food', icon: '🍤', w: 0.5, v: 26, stack: 1, heal: 38, d: 'Heals 38 health over 10 seconds.' });
item('cooked_glowfin', { name: 'Glowfin Supper', t: 'food', icon: '🍱', w: 0.8, v: 60, stack: 1, heal: 60, mana: 30, d: 'Heals 60 health and 30 mana over 10 seconds.' });
// potions
item('pot_heal', { name: 'Healing Potion', t: 'pot', icon: '🧪', w: 0.3, v: 15, stack: 1, col: '#e04545', d: 'Heals 25 health right away. Wait 8 seconds between potions.' });
item('pot_stamina', { name: 'Stamina Potion', t: 'pot', icon: '🧪', w: 0.3, v: 15, stack: 1, col: '#e0b23a', d: 'Fills your stamina.' });
item('pot_mana', { name: 'Mana Potion', t: 'pot', icon: '🧪', w: 0.3, v: 22, stack: 1, col: '#3a7be0', d: 'Restores 35 mana.' });
item('pot_cure', { name: 'Cure Potion', t: 'pot', icon: '🧪', w: 0.3, v: 22, stack: 1, col: '#5ad06a', d: 'Removes poison.' });
item('pot_greatheal', { name: 'Greater Healing Potion', t: 'pot', icon: '🧪', w: 0.3, v: 60, stack: 1, col: '#ff3b6b', d: 'Heals 60 health right away.' });
item('pot_might', { name: 'Potion of Might', t: 'pot', icon: '🧪', w: 0.3, v: 80, stack: 1, col: '#ff7a1a', d: '+15 Strength for 3 minutes.' });
item('pot_insight', { name: 'Elixir of Insight', t: 'pot', icon: '🧪', w: 0.3, v: 110, stack: 1, col: '#b06aff', d: '+15 Intelligence and faster mana for 3 minutes.' });
// tools
item('pickaxe', { name: 'Pickaxe', t: 'tool', icon: '⛏️', w: 4, v: 25, d: 'For Mining. Stand next to a mountain or cave wall and use it.' });
item('hatchet', { name: 'Hatchet', t: 'tool', icon: '🪓', w: 3, v: 25, d: 'For Woodcutting. Stand next to a tree and use it.' });
item('fishing_pole', { name: 'Fishing Pole', t: 'tool', icon: '🎣', w: 2, v: 15, d: 'For Fishing. Stand on the shore facing water and use it.' });
item('smith_hammer', { name: 'Smith Hammer', t: 'tool', icon: '🔨', w: 3, v: 20, d: 'For Smithing at a forge and anvil.' });
item('carving_knife', { name: 'Carving Knife', t: 'tool', icon: '🔪', w: 1, v: 12, d: 'For Bowcraft.' });
item('sewing_kit', { name: 'Sewing Kit', t: 'tool', icon: '🧵', w: 1, v: 15, d: 'For Tailoring.' });
item('mortar', { name: 'Mortar and Pestle', t: 'tool', icon: '🥣', w: 2, v: 15, d: 'For Alchemy.' });
// trophies
item('trophy_warden', { name: "Bone Warden's Crown", t: 'gem', icon: '👑', w: 1, v: 300, d: 'Proof that you beat the Bone Warden in the Old Crypt.' });
item('trophy_silk', { name: "Silkmother's Eye", t: 'gem', icon: '🔮', w: 0.5, v: 500, d: 'Proof that you beat the Silkmother in the Webbed Hollow.' });
item('trophy_wyrm', { name: 'Rime Wyrm Scale', t: 'gem', icon: '❄️', w: 1, v: 800, d: 'Proof that you beat the Rime Wyrm in the Frostfang Caverns.' });
item('trophy_magmaw', { name: 'Magmaw Heartstone', t: 'gem', icon: '🌋', w: 1, v: 1200, d: 'Proof that you beat Magmaw in the Ember Deep.' });

/* Gear bases. Made items get a material: metal (smithing), wood (bowcraft), cloth (tailoring).
   dmg: [min,max] at mult 1, spd: seconds between swings, arm: armor at mult 1 */
var G = TR.GEAR = {};
function gear(id, o) { o.id = id; G[id] = o; }
gear('dagger', { name: 'Dagger', slot: 'weapon', kind: 'metal', skill: 'blades', dmg: [3, 6], spd: 1.25, w: 1, cost: 3, req: 0, icon: '🗡️' });
gear('shortsword', { name: 'Shortsword', slot: 'weapon', kind: 'metal', skill: 'blades', dmg: [5, 9], spd: 1.6, w: 3, cost: 5, req: 10, icon: '🗡️' });
gear('longsword', { name: 'Longsword', slot: 'weapon', kind: 'metal', skill: 'blades', dmg: [7, 13], spd: 2.0, w: 5, cost: 8, req: 18, icon: '⚔️' });
gear('battleaxe', { name: 'Battle Axe', slot: 'weapon', kind: 'metal', skill: 'blades', dmg: [11, 19], spd: 2.7, w: 8, cost: 10, req: 25, two: 1, icon: '🪓' });
gear('helm', { name: 'Helm', slot: 'head', kind: 'metal', arm: 3, w: 3, cost: 6, req: 8, icon: '⛑️', heavy: 1 });
gear('gauntlets', { name: 'Gauntlets', slot: 'hands', kind: 'metal', arm: 2, w: 2, cost: 4, req: 5, icon: '🧤', heavy: 1 });
gear('greaves', { name: 'Greaves', slot: 'legs', kind: 'metal', arm: 4, w: 5, cost: 8, req: 15, icon: '👖', heavy: 1 });
gear('chestplate', { name: 'Chestplate', slot: 'chest', kind: 'metal', arm: 7, w: 8, cost: 12, req: 22, icon: '🦺', heavy: 1 });
gear('plateboots', { name: 'Plate Boots', slot: 'feet', kind: 'metal', arm: 2, w: 3, cost: 4, req: 6, icon: '🥾', heavy: 1 });
gear('kiteshield', { name: 'Kite Shield', slot: 'shield', kind: 'metal', arm: 5, block: 0.30, w: 6, cost: 8, req: 15, icon: '🛡️' });
gear('shortbow', { name: 'Shortbow', slot: 'weapon', kind: 'wood', skill: 'archery', dmg: [4, 8], spd: 1.7, w: 4, cost: 6, req: 0, two: 1, bow: 1, icon: '🏹' });
gear('longbow', { name: 'Longbow', slot: 'weapon', kind: 'wood', skill: 'archery', dmg: [7, 14], spd: 2.4, w: 6, cost: 10, req: 20, two: 1, bow: 1, icon: '🏹' });
gear('staff', { name: 'Staff', slot: 'weapon', kind: 'wood', skill: 'blades', dmg: [3, 7], spd: 2.0, w: 4, cost: 5, req: 10, two: 1, spell: 0.12, icon: '🪄' });
gear('buckler', { name: 'Wooden Buckler', slot: 'shield', kind: 'wood', arm: 2, block: 0.22, w: 3, cost: 6, req: 5, icon: '🛡️' });
gear('hood', { name: 'Hood', slot: 'head', kind: 'cloth', arm: 1, w: 0.5, cost: 2, req: 0, icon: '🧢' });
gear('tunic', { name: 'Tunic', slot: 'chest', kind: 'cloth', arm: 3, w: 2, cost: 6, req: 8, icon: '👕' });
gear('leggings', { name: 'Leggings', slot: 'legs', kind: 'cloth', arm: 2, w: 1.5, cost: 4, req: 5, icon: '👖' });
gear('gloves', { name: 'Gloves', slot: 'hands', kind: 'cloth', arm: 1, w: 0.5, cost: 2, req: 3, icon: '🧤' });
gear('boots', { name: 'Boots', slot: 'feet', kind: 'cloth', arm: 1, w: 1, cost: 2, req: 2, icon: '👢' });
gear('robe', { name: 'Robe', slot: 'chest', kind: 'cloth', arm: 2, w: 2, cost: 8, req: 12, icon: '🥋', regen: 0.25 });
gear('amulet', { name: 'Amulet', slot: 'neck', kind: 'none', arm: 0, w: 0.2, cost: 0, req: 0, icon: '📿' });
gear('ring', { name: 'Ring', slot: 'ring', kind: 'none', arm: 0, w: 0.1, cost: 0, req: 0, icon: '💍' });
gear('fists', { name: 'Fists', slot: 'weapon', kind: 'none', skill: 'blades', dmg: [1, 4], spd: 1.4, w: 0, icon: '✊' });

TR.SLOTS = [
  { id: 'weapon', name: 'Weapon' }, { id: 'shield', name: 'Shield' }, { id: 'head', name: 'Head' }, { id: 'chest', name: 'Chest' },
  { id: 'legs', name: 'Legs' }, { id: 'hands', name: 'Hands' }, { id: 'feet', name: 'Feet' }, { id: 'neck', name: 'Neck' }, { id: 'ring', name: 'Ring' }
];

/* Magic properties that loot can roll */
TR.MODS = [
  { k: 'str', name: 'Strength', fmt: '+{v} Strength', lo: 2, hi: 8, slots: 'any', suf: 'of Might' },
  { k: 'dex', name: 'Dexterity', fmt: '+{v} Dexterity', lo: 2, hi: 8, slots: 'any', suf: 'of Grace' },
  { k: 'int', name: 'Intelligence', fmt: '+{v} Intelligence', lo: 2, hi: 8, slots: 'any', suf: 'of Wisdom' },
  { k: 'hp', name: 'Health', fmt: '+{v} Health', lo: 5, hi: 20, slots: 'armor', suf: 'of Vigor' },
  { k: 'dmgp', name: 'Damage', fmt: '+{v}% Damage', lo: 5, hi: 25, slots: 'weapon', pre: 'Keen' },
  { k: 'spdp', name: 'Speed', fmt: '+{v}% Swing Speed', lo: 5, hi: 20, slots: 'weapon', pre: 'Swift' },
  { k: 'armp', name: 'Armor', fmt: '+{v}% Armor', lo: 10, hi: 40, slots: 'armor', pre: 'Sturdy' },
  { k: 'spell', name: 'Spell Power', fmt: '+{v}% Spell Power', lo: 5, hi: 20, slots: 'any', pre: 'Arcane' },
  { k: 'regen', name: 'Health Regen', fmt: '+{v} Health Regen', lo: 1, hi: 3, slots: 'armor', suf: 'of Mending' },
  { k: 'luck', name: 'Luck', fmt: '+{v} Luck', lo: 5, hi: 25, slots: 'any', suf: 'of Fortune' },
  { k: 'sk', name: 'Skill', fmt: '+{v} {skill}', lo: 2, hi: 8, slots: 'any', pre: 'Masterful' }
];

/* Unique boss items */
TR.UNIQUES = {
  u_gravewall: { base: 'kiteshield', mat: 'iron', name: "Warden's Gravewall", mods: { armp: 40, hp: 20, regen: 2 }, d: 'Cold stone runes cover this shield.' },
  u_fang: { base: 'dagger', mat: 'silver', name: "Silkmother's Fang", mods: { dmgp: 25, spdp: 20, poison: 1, dex: 6 }, d: 'Its strikes can poison.' },
  u_rimebreaker: { base: 'battleaxe', mat: 'titanium', name: 'Rimebreaker', mods: { dmgp: 30, str: 10, frost: 1 }, d: 'Its strikes slow monsters.' },
  u_heart: { base: 'amulet', mat: null, name: 'Heart of Magmaw', mods: { str: 10, dex: 10, int: 10, spell: 25, hp: 30 }, d: 'Still warm.' }
};

/* ---------- recipes ----------
   skill, req (min skill), out [id, n] or gear, need [[id,n]], station: forge/anvil/fire/none
   chance to succeed = (skill - req + 25) / 50, clamped 10%..100% */
var R = TR.RECIPES = [];
function rec(o) { R.push(o); }
TR.METALS.forEach(function (m) {
  rec({ skill: 'mining', cat: 'Smelting', req: m.req, out: ['ingot_' + m.id, 1], need: [['ore_' + m.id, 2]], station: 'forge', name: m.name + ' Ingot' });
});
['dagger', 'shortsword', 'longsword', 'battleaxe', 'kiteshield', 'helm', 'gauntlets', 'greaves', 'chestplate', 'plateboots'].forEach(function (g) {
  TR.METALS.forEach(function (m) {
    rec({ skill: 'smithing', cat: 'Smithing', mat: m.id, req: Math.min(99, m.req + G[g].req), gear: g, need: [['ingot_' + m.id, G[g].cost]], station: 'anvil', tool: 'smith_hammer' });
  });
});
rec({ skill: 'smithing', cat: 'Smithing', mat: 'tools', req: 0, out: ['pickaxe', 1], need: [['ingot_copper', 3]], station: 'anvil', tool: 'smith_hammer' });
rec({ skill: 'smithing', cat: 'Smithing', mat: 'tools', req: 0, out: ['hatchet', 1], need: [['ingot_copper', 3]], station: 'anvil', tool: 'smith_hammer' });
rec({ skill: 'smithing', cat: 'Smithing', mat: 'tools', req: 0, out: ['smith_hammer', 1], need: [['ingot_copper', 2]], station: 'anvil', tool: 'smith_hammer' });
rec({ skill: 'smithing', cat: 'Smithing', mat: 'tools', req: 0, out: ['carving_knife', 1], need: [['ingot_copper', 1]], station: 'anvil', tool: 'smith_hammer' });
rec({ skill: 'smithing', cat: 'Smithing', mat: 'tools', req: 0, out: ['sewing_kit', 1], need: [['ingot_copper', 1]], station: 'anvil', tool: 'smith_hammer' });
rec({ skill: 'smithing', cat: 'Smithing', mat: 'tools', req: 5, out: ['mortar', 1], need: [['ingot_iron', 1]], station: 'anvil', tool: 'smith_hammer' });
TR.WOODS.forEach(function (w) {
  rec({ skill: 'bowyery', cat: 'Bowcraft', mat: w.id, req: w.req, out: ['arrow', 10 + Math.round(w.req / 10)], need: [['log_' + w.id, 1], ['feather', 5]], tool: 'carving_knife', name: (w.id === 'pine' ? '' : w.name + ' ') + 'Arrows' });
  ['shortbow', 'longbow', 'staff', 'buckler'].forEach(function (g) {
    rec({ skill: 'bowyery', cat: 'Bowcraft', mat: w.id, req: Math.min(99, w.req + G[g].req), gear: g, need: [['log_' + w.id, G[g].cost]], tool: 'carving_knife' });
  });
});
rec({ skill: 'bowyery', cat: 'Bowcraft', mat: 'pine', req: 0, out: ['fishing_pole', 1], need: [['log_pine', 3]], tool: 'carving_knife' });
rec({ skill: 'tailoring', cat: 'Tailoring', mat: 'basics', req: 0, out: ['cloth', 1], need: [['flax', 3]], tool: 'sewing_kit', name: 'Spin Cloth' });
rec({ skill: 'tailoring', cat: 'Tailoring', mat: 'basics', req: 0, out: ['bandage', 8], need: [['cloth', 1]], tool: 'sewing_kit', name: 'Bandages' });
rec({ skill: 'tailoring', cat: 'Tailoring', mat: 'basics', req: 10, out: ['leather', 1], need: [['hide', 1]], tool: 'sewing_kit', name: 'Tan Leather' });
TR.CLOTHS.forEach(function (c) {
  var list = c.id === 'cloth' || c.id === 'silkweave' ? ['hood', 'robe', 'tunic', 'leggings', 'gloves', 'boots'] : ['hood', 'tunic', 'leggings', 'gloves', 'boots'];
  list.forEach(function (g) {
    var need = c.need.map(function (p) { return [p[0], Math.max(1, Math.round(p[1] * G[g].cost))]; });
    rec({ skill: 'tailoring', cat: 'Tailoring', mat: c.id, req: Math.min(99, c.req + G[g].req), gear: g, need: need, tool: 'sewing_kit' });
  });
});
rec({ skill: 'cooking', cat: 'Cooking', req: 0, out: ['cooked_meat', 1], need: [['raw_meat', 1]], station: 'fire' });
rec({ skill: 'cooking', cat: 'Cooking', req: 0, out: ['cooked_perch', 1], need: [['fish_perch', 1]], station: 'fire' });
rec({ skill: 'cooking', cat: 'Cooking', req: 20, out: ['cooked_catfish', 1], need: [['fish_catfish', 1]], station: 'fire' });
rec({ skill: 'cooking', cat: 'Cooking', req: 35, out: ['cooked_bass', 1], need: [['fish_bass', 1]], station: 'fire' });
rec({ skill: 'cooking', cat: 'Cooking', req: 45, out: ['hearty_stew', 1], need: [['raw_meat', 2], ['herb_ashroot', 1], ['herb_redcap', 1]], station: 'fire' });
rec({ skill: 'cooking', cat: 'Cooking', req: 55, out: ['cooked_mackerel', 1], need: [['fish_mackerel', 1]], station: 'fire' });
rec({ skill: 'cooking', cat: 'Cooking', req: 80, out: ['cooked_glowfin', 1], need: [['fish_glowfin', 1]], station: 'fire' });
rec({ skill: 'cooking', cat: 'Cooking', req: 0, out: ['campfire', 1], need: [['log_pine', 3]], name: 'Build a Campfire (3 pine logs)', camp: 1 });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 0, out: ['pot_heal', 1], need: [['herb_redcap', 2], ['bottle', 1]], tool: 'mortar' });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 15, out: ['pot_stamina', 1], need: [['herb_ashroot', 2], ['bottle', 1]], tool: 'mortar' });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 25, out: ['pot_mana', 1], need: [['herb_bluesage', 2], ['bottle', 1]], tool: 'mortar' });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 35, out: ['pot_cure', 1], need: [['herb_moonpetal', 1], ['bottle', 1]], tool: 'mortar' });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 55, out: ['pot_greatheal', 1], need: [['herb_redcap', 3], ['glowdust', 1], ['bottle', 1]], tool: 'mortar' });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 70, out: ['pot_might', 1], need: [['ember_shard', 1], ['herb_ashroot', 2], ['bottle', 1]], tool: 'mortar' });
rec({ skill: 'alchemy', cat: 'Alchemy', req: 85, out: ['pot_insight', 1], need: [['herb_moonpetal', 2], ['glowdust', 1], ['silk', 1], ['bottle', 1]], tool: 'mortar' });

/* ---------- spells ---------- */
TR.SPELLS = [
  { id: 'spark', name: 'Spark', req: 0, mana: 6, icon: '⚡', kind: 'bolt', dmg: [4, 9], col: '#ffd34d', d: 'A quick bolt of lightning at your target.' },
  { id: 'mend', name: 'Mend', req: 10, mana: 9, icon: '💚', kind: 'heal', heal: [10, 16], d: 'Heals you.' },
  { id: 'frost', name: 'Frost Shard', req: 30, mana: 12, icon: '❄️', kind: 'bolt', dmg: [8, 15], slow: 1, reag: ['herb_bluesage', 1], col: '#8fd8ff', d: 'An icy shard that slows your target. Uses 1 Blue Sage.' },
  { id: 'ward', name: 'Stone Ward', req: 40, mana: 14, icon: '🪨', kind: 'buff', buff: 'ward', reag: ['herb_redcap', 1], d: '+15 armor for 60 seconds. Uses 1 Redcap.' },
  { id: 'homeward', name: 'Homeward', req: 50, mana: 20, icon: '🏠', kind: 'home', reag: ['herb_moonpetal', 1], d: 'Takes you back to Thistlereach. You cannot use it while fighting. Uses 1 Moonpetal.' },
  { id: 'renew', name: 'Renew', req: 60, mana: 22, icon: '💖', kind: 'heal', heal: [30, 45], cure: 1, d: 'A strong heal that also removes poison.' },
  { id: 'storm', name: 'Storm Lash', req: 70, mana: 30, icon: '🌩️', kind: 'nova', dmg: [14, 24], reag: ['glowdust', 1], d: 'Lightning strikes every monster near you. Uses 1 Glow Dust.' },
  { id: 'meteor', name: 'Falling Star', req: 88, mana: 40, icon: '☄️', kind: 'bolt', dmg: [30, 48], reag: ['ember_shard', 1], col: '#ff7a3d', d: 'A blazing star crashes into your target. Uses 1 Ember Shard.' }
];
TR.SPELL = byId(TR.SPELLS);

/* ---------- monsters ----------
   hp, dmg, arm (armor), sk (combat skill), spd (tiles/s), atk (s between attacks), ag: aggro radius (0 = passive, -1 = only when hit)
   rng: ranged attack range, loot: [[id, chance, min, max]], gold: [min,max], shape/colors for art */
var M = TR.MONSTERS = {};
function mon(id, o) { o.id = id; M[id] = o; }
mon('rabbit', { tame: 0, name: 'Rabbit', hp: 6, dmg: [0, 0], arm: 0, sk: 5, spd: 3.2, atk: 2, ag: 0, flee: 1, loot: [['raw_meat', 1, 1, 1], ['hide', 0.3, 1, 1]], gold: [0, 0], shape: 'rabbit', c1: '#b49a7a', size: 0.5 });
mon('hen', { tame: 5, name: 'Prairie Hen', hp: 8, dmg: [0, 0], arm: 0, sk: 5, spd: 2.6, atk: 2, ag: 0, flee: 1, loot: [['feather', 1, 4, 10], ['raw_meat', 0.6, 1, 1]], gold: [0, 0], shape: 'bird', c1: '#a8763e', c2: '#e3c27a', size: 0.5 });
mon('deer', { tame: 15, name: 'Deer', hp: 22, dmg: [0, 0], arm: 0, sk: 15, spd: 3.5, atk: 2, ag: 0, flee: 1, loot: [['raw_meat', 1, 2, 3], ['hide', 1, 1, 3]], gold: [0, 0], shape: 'deer', c1: '#9a6a3c', size: 0.85 });
mon('mudrat', { tame: 10, name: 'Mud Rat', hp: 12, dmg: [1, 3], arm: 0, sk: 12, spd: 2.4, atk: 1.6, ag: 4, loot: [['raw_meat', 0.3, 1, 1], ['hide', 0.2, 1, 1]], gold: [1, 6], shape: 'rat', c1: '#6e5a48', size: 0.55 });
mon('boar', { tame: 25, name: 'Tusk Boar', hp: 32, dmg: [3, 6], arm: 2, sk: 28, spd: 2.6, atk: 1.9, ag: -1, loot: [['raw_meat', 1, 2, 3], ['hide', 1, 1, 2]], gold: [0, 0], shape: 'boar', c1: '#5a4030', size: 0.75 });
mon('wolf', { tame: 40, name: 'Bramble Wolf', hp: 42, dmg: [4, 8], arm: 2, sk: 38, spd: 3.1, atk: 1.7, ag: 6, loot: [['hide', 1, 1, 2], ['raw_meat', 0.5, 1, 2]], gold: [3, 12], shape: 'wolf', c1: '#6b6f5a', c2: '#3f4436', size: 0.8 });
mon('thornling', { tame: 35, name: 'Thornling', hp: 36, dmg: [3, 7], arm: 4, sk: 32, spd: 1.8, atk: 2, ag: 5, loot: [['herb_redcap', 0.7, 1, 3], ['flax', 0.5, 2, 5], ['log_oak', 0.3, 1, 2]], gold: [4, 14], shape: 'plant', c1: '#3f8a3a', c2: '#c04a7a', size: 0.7 });
mon('toad', { tame: 45, name: 'Mire Toad', hp: 46, dmg: [4, 9], arm: 3, sk: 40, spd: 2.0, atk: 2.2, ag: 5, poison: 0.3, loot: [['herb_bluesage', 0.8, 1, 3]], gold: [5, 18], shape: 'toad', c1: '#5d7a3a', c2: '#c9d36a', size: 0.75 });
mon('golem', { name: 'Stoneback Golem', hp: 95, dmg: [8, 14], arm: 14, sk: 55, spd: 1.5, atk: 2.6, ag: 4, loot: [['ore_iron', 0.8, 2, 5], ['ore_silver', 0.35, 1, 3], ['gem_amethyst', 0.15, 1, 1]], gold: [10, 30], shape: 'golem', c1: '#7d7a72', c2: '#5d8a4a', size: 1.0 });
mon('wisp', { tame: 68, name: 'Frost Wisp', hp: 52, dmg: [6, 10], arm: 4, sk: 60, spd: 2.4, atk: 2.4, ag: 7, rng: 6, bolt: '#9fe3ff', slowHit: 1, loot: [['glowdust', 0.9, 1, 2], ['herb_moonpetal', 0.3, 1, 1]], gold: [10, 26], shape: 'wisp', c1: '#bdeeff', size: 0.6 });
mon('troll', { name: 'Snow Troll', hp: 150, dmg: [12, 20], arm: 10, sk: 70, spd: 2.2, atk: 2.6, ag: 6, loot: [['frost_pelt', 0.6, 1, 2], ['hide', 0.8, 2, 3], ['gem_sapphire', 0.12, 1, 1]], gold: [20, 55], shape: 'troll', c1: '#dfe9ef', c2: '#7aa0b8', size: 1.15 });
mon('imp', { name: 'Ember Imp', hp: 64, dmg: [7, 12], arm: 5, sk: 72, spd: 2.8, atk: 2.2, ag: 7, rng: 6, bolt: '#ff8a3d', loot: [['ember_shard', 0.8, 1, 2], ['herb_ashroot', 0.4, 1, 2]], gold: [14, 34], shape: 'imp', c1: '#d8452a', c2: '#ffcf4a', size: 0.65 });
mon('hound', { tame: 82, name: 'Lava Hound', hp: 120, dmg: [11, 18], arm: 9, sk: 78, spd: 3.2, atk: 1.9, ag: 7, loot: [['ember_shard', 0.5, 1, 2], ['hide', 0.7, 1, 3], ['gem_ruby', 0.08, 1, 1]], gold: [20, 45], shape: 'wolf', c1: '#3a2a26', c2: '#ff6a2a', size: 0.9 });
// dungeon dwellers
mon('bat', { tame: 30, name: 'Cave Bat', hp: 16, dmg: [2, 4], arm: 0, sk: 25, spd: 3.6, atk: 1.3, ag: 6, loot: [], gold: [1, 6], shape: 'bat', c1: '#4a3a52', size: 0.55 });
mon('skeleton', { name: 'Skeleton', hp: 44, dmg: [4, 9], arm: 5, sk: 40, spd: 2.2, atk: 1.9, ag: 6, loot: [['bone', 0.9, 1, 3], ['arrow', 0.3, 3, 10]], gold: [6, 20], shape: 'skeleton', c1: '#e9e3cf', size: 0.8, chest: 0.05 });
mon('crawler', { name: 'Grave Crawler', hp: 60, dmg: [6, 11], arm: 6, sk: 48, spd: 2.0, atk: 2.1, ag: 6, poison: 0.2, loot: [['bone', 0.6, 1, 2], ['herb_redcap', 0.4, 1, 2]], gold: [10, 28], shape: 'crawler', c1: '#6c7a5a', size: 0.85, chest: 0.06 });
mon('spider', { tame: 62, name: 'Giant Spider', hp: 72, dmg: [6, 12], arm: 5, sk: 58, spd: 2.9, atk: 1.9, ag: 7, poison: 0.35, loot: [['silk', 0.9, 1, 3]], gold: [12, 30], shape: 'spider', c1: '#3b2f2a', c2: '#c94a3a', size: 0.95, chest: 0.06 });
mon('webling', { tame: 50, name: 'Webling', hp: 24, dmg: [3, 6], arm: 2, sk: 45, spd: 3.4, atk: 1.4, ag: 7, poison: 0.2, loot: [['silk', 0.5, 1, 1]], gold: [2, 8], shape: 'spider', c1: '#5a4a40', c2: '#e2c25a', size: 0.55 });
mon('beetle', { tame: 72, name: 'Ice Beetle', hp: 90, dmg: [9, 15], arm: 20, sk: 66, spd: 1.9, atk: 2.2, ag: 6, loot: [['ore_silver', 0.5, 1, 3], ['ore_titanium', 0.3, 1, 2], ['gem_sapphire', 0.08, 1, 1]], gold: [16, 40], shape: 'beetle', c1: '#5fa8d8', c2: '#dff4ff', size: 0.9, chest: 0.07 });
mon('cinder', { name: 'Cinder Golem', hp: 160, dmg: [14, 22], arm: 18, sk: 82, spd: 1.7, atk: 2.6, ag: 6, loot: [['ore_titanium', 0.6, 1, 3], ['ore_emberite', 0.3, 1, 2], ['ember_shard', 0.6, 1, 3]], gold: [30, 70], shape: 'golem', c1: '#3a2c2a', c2: '#ff7a2a', size: 1.1, chest: 0.08 });
// bosses
mon('warden', { name: 'The Bone Warden', boss: 1, hp: 420, dmg: [12, 22], arm: 10, sk: 60, spd: 2.0, atk: 2.2, ag: 9, slam: 1, summon: 'skeleton', loot: [['trophy_warden', 1, 1, 1], ['gem_amethyst', 1, 1, 3]], unique: 'u_gravewall', gold: [150, 260], shape: 'skeleton', c1: '#f4e9c4', c2: '#8a5cff', size: 1.6, tier: 2 });
mon('silkmother', { name: 'The Silkmother', boss: 1, hp: 700, dmg: [14, 24], arm: 12, sk: 72, spd: 2.4, atk: 2.0, ag: 9, rng: 6, bolt: '#9bff5a', poison: 0.5, summon: 'webling', loot: [['trophy_silk', 1, 1, 1], ['silk', 1, 6, 12], ['gem_sapphire', 1, 1, 2]], unique: 'u_fang', gold: [260, 420], shape: 'spider', c1: '#2a1f24', c2: '#b44aff', size: 1.8, tier: 3 });
mon('wyrm', { name: 'The Rime Wyrm', boss: 1, hp: 1100, dmg: [18, 30], arm: 18, sk: 85, spd: 2.2, atk: 2.4, ag: 10, rng: 7, bolt: '#bff3ff', slowHit: 1, slam: 1, loot: [['trophy_wyrm', 1, 1, 1], ['frost_pelt', 1, 3, 6], ['gem_sapphire', 1, 2, 4]], unique: 'u_rimebreaker', gold: [450, 700], shape: 'wyrm', c1: '#bfe8ff', c2: '#3a7bd0', size: 2.1, tier: 4 });
mon('magmaw', { name: 'Magmaw', boss: 1, hp: 1600, dmg: [22, 36], arm: 22, sk: 95, spd: 2.0, atk: 2.4, ag: 10, rng: 7, bolt: '#ff6a2a', slam: 1, summon: 'imp', loot: [['trophy_magmaw', 1, 1, 1], ['ember_shard', 1, 4, 8], ['gem_ruby', 1, 2, 4]], unique: 'u_heart', gold: [700, 1100], shape: 'golem', c1: '#2a1a18', c2: '#ff4a1a', size: 2.2, tier: 5 });

/* Overworld spawns by land (weights) */
TR.SPAWNS = {
  grass: [['rabbit', 4], ['hen', 3], ['deer', 2], ['mudrat', 4], ['boar', 2]],
  forest: [['deer', 2], ['wolf', 4], ['thornling', 3], ['boar', 2], ['rabbit', 1]],
  grove: [['thornling', 4], ['wolf', 3], ['spider', 1]],
  swamp: [['toad', 4], ['mudrat', 3], ['thornling', 1]],
  hills: [['golem', 2], ['boar', 2], ['wolf', 2], ['hen', 2]],
  snow: [['wisp', 4], ['troll', 2], ['wolf', 2]],
  ash: [['imp', 4], ['hound', 3]],
  sand: [['hen', 2], ['mudrat', 2], ['rabbit', 1]]
};

/* Dungeons: theme, monsters, ore, boss */
TR.DUNGEONS = [
  { id: 'crypt', name: 'The Old Crypt', level: 'Beginner', theme: 'crypt', mobs: [['skeleton', 4], ['bat', 3], ['mudrat', 2], ['crawler', 2]], ores: ['copper', 'iron'], boss: 'warden', tier: 1 },
  { id: 'hollow', name: 'The Webbed Hollow', level: 'Skilled', theme: 'hollow', mobs: [['spider', 4], ['webling', 4], ['thornling', 2], ['bat', 1]], ores: ['iron', 'silver'], boss: 'silkmother', tier: 2 },
  { id: 'frost', name: 'Frostfang Caverns', level: 'Expert', theme: 'frost', mobs: [['wisp', 3], ['beetle', 3], ['troll', 2], ['bat', 1]], ores: ['silver', 'titanium'], boss: 'wyrm', tier: 3 },
  { id: 'ember', name: 'The Ember Deep', level: 'Master', theme: 'ember', mobs: [['imp', 3], ['hound', 3], ['cinder', 2]], ores: ['titanium', 'emberite'], boss: 'magmaw', tier: 4 }
];

/* Plants you can forage */
TR.PLANTS = {
  flax: { name: 'Flax', item: 'flax', req: 0, n: [2, 4], col: '#d8c060' },
  redcap: { name: 'Redcap Mushrooms', item: 'herb_redcap', req: 5, n: [1, 3], col: '#d23a2a' },
  ashroot: { name: 'Ashroot', item: 'herb_ashroot', req: 20, n: [1, 2], col: '#c07a3a' },
  bluesage: { name: 'Blue Sage', item: 'herb_bluesage', req: 30, n: [1, 2], col: '#4a8ae0' },
  moonpetal: { name: 'Moonpetal', item: 'herb_moonpetal', req: 50, n: [1, 2], col: '#f0e6ff' }
};

/* Fish by water and skill */
TR.FISH = [
  { item: 'fish_perch', req: 0, deep: 0 }, { item: 'fish_catfish', req: 20, deep: 0 }, { item: 'fish_bass', req: 40, deep: 0 },
  { item: 'fish_mackerel', req: 55, deep: 1 }, { item: 'fish_glowfin', req: 80, deep: 1 }
];

/* Starting kits */
TR.TEMPLATES = [
  { id: 'warrior', name: 'Warrior', icon: '⚔️', d: 'Blades, Defense, Healing. Strong in a fight from the start.', skills: { blades: 50, defense: 30, healing: 20 }, stats: { str: 45, dex: 25, int: 10 } },
  { id: 'ranger', name: 'Ranger', icon: '🏹', d: 'Archery, Woodcutting, Bowcraft. Shoots from far away and makes arrows.', skills: { archery: 50, woodcut: 25, bowyery: 25 }, stats: { str: 25, dex: 45, int: 10 } },
  { id: 'mage', name: 'Mage', icon: '✨', d: 'Spellcraft, Alchemy, Foraging. Casts spells and brews potions.', skills: { spellcraft: 50, alchemy: 25, foraging: 25 }, stats: { str: 15, dex: 15, int: 50 } },
  { id: 'smith', name: 'Smith', icon: '🔨', d: 'Mining, Smithing, Blades. Digs ore and makes metal gear.', skills: { mining: 40, smithing: 40, blades: 20 }, stats: { str: 45, dex: 20, int: 15 } },
  { id: 'tamer', name: 'Beast Friend', icon: '🐾', d: 'Taming, Archery, Healing. Starts able to tame wolves that fight beside you.', skills: { taming: 50, archery: 25, healing: 25 }, stats: { str: 20, dex: 30, int: 30 } },
  { id: 'wanderer', name: 'Wanderer', icon: '🎣', d: 'Fishing, Cooking, Tailoring. Lives off the land and sews armor.', skills: { fishing: 40, cooking: 30, tailoring: 30 }, stats: { str: 25, dex: 30, int: 25 } }
];

TR.NPCS = [
  { id: 'pell', name: 'Guildmaster Pell', role: 'guild', col: '#3a5fbf', hat: '#e8c34a', greet: 'Welcome to Thistlereach! I post bounties on the board, and for a fee I can teach the basics of any skill.' },
  { id: 'mabel', name: 'Mabel the Provisioner', role: 'shop', col: '#3f8a4a', hat: '#d9b27a', greet: 'Tools, bottles, herbs, arrows. If you gathered it, I will buy it.' },
  { id: 'torvin', name: 'Torvin the Smith', role: 'smith', col: '#7a3a2a', hat: '#333', greet: 'The forge and anvil are just outside. Bring me ore, ingots or gear you do not need.' },
  { id: 'wren', name: 'Healer Wren', role: 'healer', col: '#e8e0f0', hat: '#b06aff', greet: 'Rest here. If you fall in battle, you will wake up beside me.' },
  { id: 'odessa', name: 'Banker Odessa', role: 'bank', col: '#2a6a6a', hat: '#c9a227', greet: 'Your bank box is safe with me. Anything in it stays put, even if you fall.' }
];

TR.SHOP = {
  shop: ['pickaxe', 'hatchet', 'fishing_pole', 'carving_knife', 'sewing_kit', 'mortar', 'bottle', 'scroll_return', 'bandage', 'arrow', 'feather', 'flax', 'cloth', 'log_pine', 'cooked_meat', 'herb_redcap', 'herb_bluesage', 'herb_ashroot', 'herb_moonpetal'],
  smith: ['smith_hammer', 'ingot_copper', 'ingot_iron', 'g:dagger:copper', 'g:shortsword:copper', 'g:kiteshield:copper', 'g:helm:copper'],
  healer: ['bandage', 'pot_heal', 'pot_cure', 'pot_mana', 'pot_stamina', 'bottle'],
  guild: ['g:shortbow:pine', 'g:staff:pine', 'g:tunic:leather', 'g:robe:cloth', 'g:hood:cloth', 'arrow']
};
TR.TRAIN_MAX = 30;      // the guildmaster teaches up to this
TR.TRAIN_COST = 8;      // gold per skill point

TR.BOUNTIES = [
  { k: 'kill', mob: 'mudrat', n: 8, gold: 40, tier: 0 }, { k: 'kill', mob: 'wolf', n: 6, gold: 90, tier: 1 },
  { k: 'kill', mob: 'thornling', n: 6, gold: 90, tier: 1 }, { k: 'kill', mob: 'skeleton', n: 8, gold: 110, tier: 1 },
  { k: 'kill', mob: 'toad', n: 6, gold: 120, tier: 2 }, { k: 'kill', mob: 'golem', n: 4, gold: 160, tier: 2 },
  { k: 'kill', mob: 'spider', n: 8, gold: 200, tier: 2 }, { k: 'kill', mob: 'wisp', n: 8, gold: 260, tier: 3 },
  { k: 'kill', mob: 'troll', n: 4, gold: 320, tier: 3 }, { k: 'kill', mob: 'imp', n: 8, gold: 380, tier: 4 },
  { k: 'kill', mob: 'warden', n: 1, gold: 300, tier: 1 }, { k: 'kill', mob: 'silkmother', n: 1, gold: 600, tier: 2 },
  { k: 'kill', mob: 'wyrm', n: 1, gold: 1000, tier: 3 }, { k: 'kill', mob: 'magmaw', n: 1, gold: 1600, tier: 4 },
  { k: 'bring', item: 'log_pine', n: 20, gold: 40, tier: 0 }, { k: 'bring', item: 'ore_copper', n: 12, gold: 50, tier: 0 },
  { k: 'bring', item: 'flax', n: 15, gold: 35, tier: 0 }, { k: 'bring', item: 'cooked_perch', n: 5, gold: 45, tier: 0 },
  { k: 'bring', item: 'ore_iron', n: 12, gold: 90, tier: 1 }, { k: 'bring', item: 'log_oak', n: 15, gold: 70, tier: 1 },
  { k: 'bring', item: 'leather', n: 8, gold: 90, tier: 1 }, { k: 'bring', item: 'pot_heal', n: 5, gold: 80, tier: 1 },
  { k: 'bring', item: 'bandage', n: 30, gold: 60, tier: 0 }, { k: 'bring', item: 'ingot_silver', n: 6, gold: 160, tier: 2 },
  { k: 'bring', item: 'herb_moonpetal', n: 6, gold: 120, tier: 2 }, { k: 'bring', item: 'cooked_bass', n: 5, gold: 120, tier: 2 },
  { k: 'bring', item: 'ingot_titanium', n: 5, gold: 300, tier: 3 }, { k: 'bring', item: 'silk', n: 10, gold: 220, tier: 2 }
];

/* ---------- taming ---------- */
TR.MAX_PETS = 2;
TR.PET_NAMES = ['Pip', 'Bramble', 'Clover', 'Juniper', 'Ember', 'Scout', 'Pebble', 'Willow', 'Biscuit', 'Thistle', 'Rusty', 'Maple', 'Sprout', 'Comet', 'Hazel', 'Mossy'];

/* ---------- treasure maps ---------- */
item('tmap', { name: 'Treasure Map', t: 'map', icon: '🗺️', w: 0.1, v: 60, d: 'An old map with an X on it. Read it to see where to dig, then stand on the spot with a pickaxe and use the map.' });
mon('guardian1', { name: 'Treasure Guardian', guard: 1, hp: 120, dmg: [7, 13], arm: 8, sk: 50, spd: 2.2, atk: 2.0, ag: 12, loot: [], gold: [0, 0], shape: 'golem', c1: '#8a7a5a', c2: '#ffd34d', size: 1.1 });
mon('guardian2', { name: 'Treasure Guardian', guard: 1, hp: 260, dmg: [12, 20], arm: 14, sk: 70, spd: 2.3, atk: 2.0, ag: 12, loot: [], gold: [0, 0], shape: 'golem', c1: '#6a6a7a', c2: '#8fd8ff', size: 1.3 });
mon('guardian3', { name: 'Treasure Guardian', guard: 1, hp: 480, dmg: [18, 28], arm: 20, sk: 88, spd: 2.4, atk: 2.0, ag: 12, loot: [], gold: [0, 0], shape: 'golem', c1: '#3a2c2a', c2: '#ff7a2a', size: 1.5 });

/* ---------- a home of your own ---------- */
TR.HOME = {
  deed: 400,                                                  // gold to buy the plot from Pell
  build: [['log_pine', 40], ['ingot_copper', 10]],            // to build the cottage
  ups: [
    { id: 'hearth', name: 'Stone Hearth', d: 'Cook at home.', gold: 120, need: [['log_pine', 15]] },
    { id: 'garden', name: 'Herb Garden', d: 'Four planters that grow herbs you can pick every few minutes.', gold: 200, need: [['herb_redcap', 5], ['herb_bluesage', 3]] },
    { id: 'forge', name: 'Forge and Anvil', d: 'Smelt and smith at home.', gold: 350, need: [['ingot_iron', 20], ['log_oak', 10]] },
    { id: 'storage', name: 'Bigger Storage', d: 'Your home chest holds twice as much.', gold: 250, need: [['log_oak', 20], ['ingot_iron', 6]] },
    { id: 'trophy', name: 'Trophy Wall', d: 'Shows the boss trophies you have earned.', gold: 300, need: [['log_ash', 10], ['ingot_silver', 4]] }
  ],
  chest: 40, chestBig: 80, stands: 6
};

/* ---------- townsfolk quests ---------- */
item('q_compass', { name: 'Brass Compass', t: 'quest', icon: '🧭', w: 0.2, v: 0, d: 'Old Fenna\'s lost compass. It still points north.' });
item('q_pages', { name: 'Torn Journal Pages', t: 'quest', icon: '📜', w: 0.1, v: 0, d: 'Pages from Sage Morrow\'s journal, chewed by spiders.' });
item('q_badge', { name: 'Watch Badge', t: 'quest', icon: '🎖️', w: 0.1, v: 0, d: 'A dented badge of the town watch.' });
TR.UNIQUES.u_lens = { base: 'ring', mat: null, name: "Morrow's Lens", mods: { int: 8, spell: 15, sk: { s: 'spellcraft', v: 5 } }, d: 'A ring with a tiny glass lens set in silver.' };
TR.UNIQUES.u_watch = { base: 'kiteshield', mat: 'silver', name: 'Shield of the Watch', mods: { armp: 30, hp: 15, str: 4 }, d: 'Captain Ilsa\'s old shield.' };
TR.UNIQUES.u_fenna = { base: 'amulet', mat: null, name: "Fenna's Lucky Charm", mods: { luck: 25, hp: 10, regen: 2 }, d: 'A charm woven from flax and a little brass.' };
TR.UNIQUES.u_tobin = { base: 'gloves', mat: 'leather', name: "Tobin's Work Gloves", mods: { sk: { s: 'smithing', v: 6 }, dex: 5 }, d: 'A little scorched, but well made.' };
TR.NPCS.push(
  { id: 'fenna', name: 'Old Fenna', role: 'folk', col: '#8a6a3a', hat: '#d9cfb8', greet: 'Oh, a new face! These old bones could use some help around the farm.' },
  { id: 'tobin', name: 'Tobin the Apprentice', role: 'folk', col: '#c9702a', hat: null, greet: 'Hi! I\'m learning to be a smith like Torvin. Someday I\'ll make a sword all by myself.' },
  { id: 'morrow', name: 'Sage Morrow', role: 'folk', col: '#4a3a8a', hat: '#2a2a5a', greet: 'Knowledge is the best treasure, friend. Well... most days.' },
  { id: 'ilsa', name: 'Captain Ilsa', role: 'folk', col: '#5a6a7a', hat: '#8a8a94', greet: 'The town watch keeps monsters out of Thistlereach. Out there, it is up to people like you.' }
);
/* k: bring (items given up), have (show it, keep it), kill, find (a quest item that drops in a place) */
TR.TQUESTS = {
  fenna: [
    { k: 'bring', item: 'flax', n: 12, gold: 40, intro: 'My loom has gone quiet. Could you bring me 12 flax from the meadows?', done: 'Lovely! I will weave a scarf before the snow comes.' },
    { k: 'kill', mob: 'wolf', n: 5, gold: 90, intro: 'Bramble wolves keep sniffing around my hens at night. Could you scare off 5 of them for good?', done: 'The hens are laying again. Thank you, dear.' },
    { k: 'find', item: 'q_compass', where: 'crypt', chance: 0.3, gold: 120, reward: 'u_fenna', intro: 'My late husband\'s brass compass was lost in the Old Crypt years ago. The skeletons there pick up anything shiny. Would you look for it?', done: 'His compass! You have made an old woman very happy. Take this charm. It always brought him luck.' }
  ],
  tobin: [
    { k: 'bring', item: 'fish_perch', n: 3, gold: 25, intro: 'The town cat looks hungry. Can you catch 3 perch for her?', done: 'She loves them! She is purring so loud.' },
    { k: 'bring', item: 'ore_copper', n: 10, gold: 50, intro: 'Torvin says I can practice if I find my own copper. Could you bring me 10 copper ore?', done: 'Now I can practice all week!' },
    { k: 'have', gear: 'dagger', mat: 'iron', gold: 80, reward: 'u_tobin', intro: 'Could you show me an iron dagger? I want to see how a real one is made. You can keep it after.', done: 'Wow, look at that edge! Here, take my old work gloves. They help you hold a hammer steady.' }
  ],
  morrow: [
    { k: 'bring', item: 'bone', n: 5, gold: 45, intro: 'I study the old ones who built the Crypt. Bring me 5 bones from inside, and do mind the skeletons.', done: 'Fascinating. These are much older than I thought.' },
    { k: 'find', item: 'q_pages', where: 'hollow', chance: 0.3, gold: 160, intro: 'Spiders in the Webbed Hollow carried off pages of my journal. Would you look for them?', done: 'A bit chewed, but readable. Thank you!' },
    { k: 'kill', mob: 'silkmother', n: 1, gold: 300, reward: 'u_lens', intro: 'My notes say the Silkmother is behind all the trouble in the Hollow. Could you face her?', done: 'You did it! Please take my lens. It helps the mind focus.' }
  ],
  ilsa: [
    { k: 'kill', mob: 'mudrat', n: 10, gold: 40, intro: 'Mud rats keep chewing the road signs. Thin them out, would you? Ten should do.', done: 'Good work. The signs thank you.' },
    { k: 'find', item: 'q_badge', where: 'world-thornling', chance: 0.35, gold: 90, intro: 'One of my watchmen dropped his badge in the woods, and a thornling grabbed it. Thornlings grab anything bright.', done: 'That is the badge. He will be so relieved.' },
    { k: 'kill', mob: 'warden', n: 1, gold: 260, reward: 'u_watch', intro: 'The Bone Warden in the Old Crypt is the real danger. Beat it, and you will have the thanks of the whole watch.', done: 'The Warden is gone? Then take my old shield. You have earned it.' }
  ]
};

TR.GUIDE = [
  { id: 'talk', t: 'Talk to Guildmaster Pell in the guild hall (walk up to him and press Use).' },
  { id: 'gather', t: 'Gather something: chop a log, dig ore, pick flax or catch a fish.' },
  { id: 'craft', t: 'Make something with the Craft menu.' },
  { id: 'kill3', t: 'Defeat 3 monsters.' },
  { id: 'skill10', t: 'Raise any skill by 10 points just by using it.' },
  { id: 'dungeon', t: 'Find a dungeon entrance and go inside. The Old Crypt is northeast of town.' },
  { id: 'warden', t: 'Defeat the Bone Warden on the third floor of the Old Crypt.' }
];
})();

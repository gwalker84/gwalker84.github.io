/* Compound Island data: elements, recipes (real formulas), missions and questions.
   Atoms in a recipe are for ONE molecule or formula unit. Each block in the game stands for a huge pile of them. */
(function () {
'use strict';
var G = typeof window !== 'undefined' ? window : globalThis;
/* Elements students can collect. c = atom color (common model-kit colors), d = crystal block color. */
var EL = {
  H:  { n: 'Hydrogen',  c: '#f4f6fa', d: '#c9d6ea', ink: '#1d2a44' },
  C:  { n: 'Carbon',    c: '#3a4150', d: '#4b5466', ink: '#ffffff' },
  N:  { n: 'Nitrogen',  c: '#3b5bdb', d: '#4c6ef5', ink: '#ffffff' },
  O:  { n: 'Oxygen',    c: '#e03131', d: '#f0565a', ink: '#ffffff' },
  Na: { n: 'Sodium',    c: '#9c36b5', d: '#ae5ac7', ink: '#ffffff' },
  Al: { n: 'Aluminum',  c: '#c3a7b6', d: '#b9a3b4', ink: '#2a1b25' },
  Si: { n: 'Silicon',   c: '#d4a373', d: '#d8ab7e', ink: '#2f1d08' },
  S:  { n: 'Sulfur',    c: '#f2c200', d: '#f4cc2a', ink: '#3b2f00' },
  Cl: { n: 'Chlorine',  c: '#2f9e44', d: '#40b357', ink: '#ffffff' },
  Ca: { n: 'Calcium',   c: '#5c8a3a', d: '#6f9d4b', ink: '#ffffff' },
  Ti: { n: 'Titanium',  c: '#8a939e', d: '#9aa3ad', ink: '#14181d' },
  Fe: { n: 'Iron',      c: '#e8590c', d: '#d9692a', ink: '#ffffff' },
  Cu: { n: 'Copper',    c: '#c8733a', d: '#c7804f', ink: '#ffffff' },
  Ba: { n: 'Barium',    c: '#00a39a', d: '#1fb0a6', ink: '#ffffff' },
  Au: { n: 'Gold',      c: '#f2b632', d: '#f0bd45', ink: '#3b2a00' }
};
var EL_ORDER = ['H', 'C', 'N', 'O', 'Na', 'Al', 'Si', 'S', 'Cl', 'Ca', 'Ti', 'Fe', 'Cu', 'Ba', 'Au'];

/* Recipes. a = atoms in one molecule / formula unit. k: cmp compound, mol molecule of one element, el element block.
   b = block look: c color, t transparent (glass/water), lab = label on the block. use = what it is used for in real life. */
var R = [
  { id: 'h2o', f: 'H₂O', n: 'Water', bn: 'Water', k: 'cmp', a: { H: 2, O: 1 }, b: { c: '#3d8fe0', t: 1, lab: 'H₂O' },
    fact: 'Every water molecule has 2 hydrogen atoms and 1 oxygen atom. A single drop has more molecules than there are stars in our galaxy.',
    use: 'Drinking, farming, and life itself. Most of your body is water.', clue: 'You drink it. It has 2 elements.' },
  { id: 'nacl', f: 'NaCl', n: 'Sodium chloride (table salt)', bn: 'Salt', k: 'cmp', a: { Na: 1, Cl: 1 }, b: { c: '#eef1f5', lab: 'NaCl' },
    fact: 'Sodium is a soft metal that reacts strongly with water, and chlorine is a poisonous gas. Joined together, they make salt that is safe to eat. A new substance has new properties!',
    use: 'Seasoning food and melting ice on roads. In Oklahoma, salt comes from the Great Salt Plains and from salty underground water.', clue: 'You shake it on food. It has 2 elements.' },
  { id: 'sio2', f: 'SiO₂', n: 'Silicon dioxide (sand and glass)', bn: 'Glass', k: 'cmp', a: { Si: 1, O: 2 }, b: { c: '#bfe6f2', t: 1, lab: 'SiO₂' },
    fact: 'Most sand and quartz is silicon dioxide. Melt sand in a very hot furnace and it cools into clear glass.',
    use: 'Windows, bottles, phone screens, and the quartz in many rocks.', clue: 'Sand is made of it. Melted, it becomes windows.' },
  { id: 'caco3', f: 'CaCO₃', n: 'Calcium carbonate (limestone)', bn: 'Limestone', k: 'cmp', a: { Ca: 1, C: 1, O: 3 }, b: { c: '#e9dfc4', lab: 'CaCO₃' },
    fact: 'Seashells, chalk, pearls and limestone are all calcium carbonate. Much of the limestone in Oklahoma\'s Arbuckle Mountains formed from shells on an ancient sea floor.',
    use: 'Building stone, chalk, and making cement.', clue: 'Seashells and chalk are made of it. 3 elements.' },
  { id: 'fe2o3', f: 'Fe₂O₃', n: 'Iron oxide (rust)', bn: 'Red brick', k: 'cmp', a: { Fe: 2, O: 3 }, b: { c: '#b34a2a', lab: 'Fe₂O₃' },
    fact: 'Iron oxide is rust. It forms slowly when iron meets oxygen and water. It also gives Oklahoma\'s red dirt its color.',
    use: 'Red paint, red bricks and clay pots, and the ore that iron is made from.', clue: 'The red in Oklahoma red dirt. Iron plus oxygen.' },
  { id: 'al2o3', f: 'Al₂O₃', n: 'Aluminum oxide (sapphire)', bn: 'Sapphire', k: 'cmp', a: { Al: 2, O: 3 }, b: { c: '#2f5fc4', lab: 'Al₂O₃' },
    fact: 'Rubies and sapphires are aluminum oxide crystals. Tiny bits of other elements give them their red or blue color.',
    use: 'Gems, sandpaper, and the tough scratch-proof coating on some watches.', clue: 'A blue gem. Aluminum and oxygen.' },
  { id: 'tio2', f: 'TiO₂', n: 'Titanium dioxide', bn: 'White paint', k: 'cmp', a: { Ti: 1, O: 2 }, b: { c: '#fbfbf6', lab: 'TiO₂' },
    fact: 'Titanium dioxide is one of the whitest powders there is, so a little bit makes paint bright white.',
    use: 'White paint, sunscreen, and toothpaste.', clue: 'Makes paint white. 2 elements.' },
  { id: 'baso4', f: 'BaSO₄', n: 'Barium sulfate (barite)', bn: 'Rose rock', k: 'cmp', a: { Ba: 1, S: 1, O: 4 }, b: { c: '#b9714f', lab: 'BaSO₄' },
    fact: 'Oklahoma\'s state rock is the rose rock: barite crystals (barium sulfate) that grew in petal shapes around grains of red sand.',
    use: 'Rose rocks, and a drink doctors give before X-ray pictures of the stomach.', clue: 'Oklahoma\'s state rock. 3 elements, 4 oxygen atoms.' },
  { id: 'caso4', f: 'CaSO₄', n: 'Calcium sulfate (gypsum)', bn: 'Selenite', k: 'cmp', a: { Ca: 1, S: 1, O: 4 }, b: { c: '#dfe9ee', t: 1, lab: 'CaSO₄' },
    fact: 'Selenite crystals are gypsum, which is calcium sulfate. Real gypsum also holds water inside its crystals. Students dig selenite crystals at Great Salt Plains State Park.',
    use: 'Drywall in houses, plaster casts, and the Gloss Mountains in western Oklahoma.', clue: 'Clear crystals dug at Great Salt Plains. Like rose rock, but with calcium.' },
  { id: 'co2', f: 'CO₂', n: 'Carbon dioxide', bn: 'CO₂ tank', k: 'cmp', a: { C: 1, O: 2 }, b: { c: '#8f9bab', lab: 'CO₂', tank: 1 },
    fact: 'You breathe out carbon dioxide. Plants take it in and use its carbon to build their bodies.',
    use: 'The fizz in soda, fire extinguishers, and food for plants.', clue: 'You breathe it out. Plants breathe it in.' },
  { id: 'ch4', f: 'CH₄', n: 'Methane (natural gas)', bn: 'Gas tank', k: 'cmp', a: { C: 1, H: 4 }, b: { c: '#4e9acb', lab: 'CH₄', tank: 1 },
    fact: 'Methane is the main part of natural gas. Oklahoma is one of the top natural gas states in the country.',
    use: 'Heating homes and cooking on gas stoves.', clue: 'Natural gas from under Oklahoma. 1 carbon, some hydrogen.' },
  { id: 'nh3', f: 'NH₃', n: 'Ammonia', bn: 'Fertilizer', k: 'cmp', a: { N: 1, H: 3 }, b: { c: '#7fb35a', lab: 'NH₃', sack: 1 },
    fact: 'Farmers use ammonia-based fertilizer to give crops nitrogen. Factories make it from nitrogen in the air and hydrogen.',
    use: 'Fertilizer for wheat and corn. It has a strong smell, so farmers handle it carefully.', clue: 'Feeds crops nitrogen. 2 elements.' },
  { id: 'c6h12o6', f: 'C₆H₁₂O₆', n: 'Glucose (a sugar)', bn: 'Sugar', k: 'cmp', a: { C: 6, H: 12, O: 6 }, b: { c: '#fff3d9', lab: 'C₆H₁₂O₆' },
    fact: 'Plants make glucose from carbon dioxide and water using energy from sunlight. That is photosynthesis.',
    use: 'Food energy for plants, animals and you.', clue: 'Plants make it from sunlight. 24 atoms in all!' },
  { id: 'nahco3', f: 'NaHCO₃', n: 'Sodium bicarbonate (baking soda)', bn: 'Baking soda', k: 'cmp', a: { Na: 1, H: 1, C: 1, O: 3 }, b: { c: '#f6f1e3', lab: 'NaHCO₃' },
    fact: 'Baking soda gives off carbon dioxide bubbles when it is heated or mixed with something sour. The bubbles make cakes rise.',
    use: 'Baking, and cleaning.', clue: 'Makes cakes rise. 4 elements.' },
  { id: 'c2h4', f: 'C₂H₄', n: 'Ethylene (makes plastic)', bn: 'Plastic', k: 'cmp', a: { C: 2, H: 4 }, b: { c: '#ef6fa8', lab: '(C₂H₄)ₙ' },
    fact: 'Factories link thousands of ethylene molecules into long chains called polyethylene, the most common plastic. It is made from natural gas and oil.',
    use: 'Milk jugs, grocery bags and toys.', clue: 'Chained together it becomes plastic. 2 carbon atoms.' },
  { id: 'h2', f: 'H₂', n: 'Hydrogen gas', bn: 'H₂ tank', k: 'mol', a: { H: 2 }, b: { c: '#d7e2f4', lab: 'H₂', tank: 1 },
    fact: 'A molecule, but not a compound! H₂ has only one kind of atom, so it is still the element hydrogen.',
    use: 'Rocket fuel and fuel cells.', clue: 'A molecule with only hydrogen atoms.' },
  { id: 'o2', f: 'O₂', n: 'Oxygen gas', bn: 'O₂ tank', k: 'mol', a: { O: 2 }, b: { c: '#f4a3a3', lab: 'O₂', tank: 1 },
    fact: 'The oxygen you breathe is O₂: two oxygen atoms joined together. One kind of atom, so it is an element, not a compound.',
    use: 'Breathing, hospitals, and welding.', clue: 'You breathe it in. One kind of atom.' },
  { id: 'n2', f: 'N₂', n: 'Nitrogen gas', bn: 'N₂ tank', k: 'mol', a: { N: 2 }, b: { c: '#95a9f5', lab: 'N₂', tank: 1 },
    fact: 'About 78 out of every 100 molecules in air are N₂. It is an element, not a compound.',
    use: 'Keeping chip bags puffy and food fresh.', clue: 'Most of the air is this. One kind of atom.' },
  { id: 'o3', f: 'O₃', n: 'Ozone', bn: 'Ozone tank', k: 'mol', a: { O: 3 }, b: { c: '#9bb8d9', lab: 'O₃', tank: 1 },
    fact: 'Ozone is oxygen with 3 atoms instead of 2. High in the sky, the ozone layer blocks harmful sunlight.',
    use: 'The ozone layer that protects Earth.', clue: 'Oxygen, but with one extra atom.' },
  { id: 'fe', f: 'Fe', n: 'Iron', bn: 'Iron', k: 'el', a: { Fe: 1 }, b: { c: '#8d939b', lab: 'Fe' },
    fact: 'An iron block is made of only iron atoms packed tight. One kind of atom means it is an element.',
    use: 'Steel for bridges, buildings and cars (steel is iron with a little carbon).', clue: 'A strong metal for bridges. One kind of atom.' },
  { id: 'cu', f: 'Cu', n: 'Copper', bn: 'Copper', k: 'el', a: { Cu: 1 }, b: { c: '#c8733a', lab: 'Cu' },
    fact: 'Copper carries electricity very well. Old copper roofs turn green as the copper slowly reacts with air.',
    use: 'Electric wires and pennies (the outside of them).', clue: 'Shiny orange metal in wires.' },
  { id: 'al', f: 'Al', n: 'Aluminum', bn: 'Aluminum', k: 'el', a: { Al: 1 }, b: { c: '#c9ced6', lab: 'Al' },
    fact: 'Aluminum is the most common metal in Earth\'s crust. It is light and does not rust.',
    use: 'Soda cans, foil and airplanes.', clue: 'Light metal in soda cans.' },
  { id: 'au', f: 'Au', n: 'Gold', bn: 'Gold', k: 'el', a: { Au: 1 }, b: { c: '#e8b030', lab: 'Au' },
    fact: 'Gold almost never reacts with anything, so gold coins thousands of years old still shine.',
    use: 'Jewelry, coins, and tiny wires inside phones.', clue: 'Shiny yellow metal that never rusts.' },
  { id: 'c', f: 'C', n: 'Carbon (diamond)', bn: 'Diamond', k: 'el', a: { C: 1 }, b: { c: '#bdf3f0', lab: 'C' },
    fact: 'Diamond and pencil "lead" (graphite) are both pure carbon. The atoms are just arranged differently.',
    use: 'Jewelry and diamond saw blades that cut stone.', clue: 'The hardest natural material. One kind of atom.' },
  { id: 'si', f: 'Si', n: 'Silicon', bn: 'Silicon chip', k: 'el', a: { Si: 1 }, b: { c: '#5d6b7d', lab: 'Si' },
    fact: 'Pure silicon is shiny and gray. It is made from sand and used to make computer chips.',
    use: 'Computer chips and solar panels.', clue: 'Computer chips are made of it.' },
  { id: 's', f: 'S', n: 'Sulfur', bn: 'Sulfur', k: 'el', a: { S: 1 }, b: { c: '#f3d12c', lab: 'S' },
    fact: 'Sulfur is a yellow nonmetal found near volcanoes and hot springs.',
    use: 'Making rubber tires strong, and fertilizer.', clue: 'Yellow element from volcanoes.' },
  { id: 'ti', f: 'Ti', n: 'Titanium', bn: 'Titanium', k: 'el', a: { Ti: 1 }, b: { c: '#a7adb6', lab: 'Ti' },
    fact: 'Titanium is as strong as steel but almost half as heavy.', use: 'Airplanes, bike frames and bone implants.', clue: 'Strong, light metal for airplanes.' },
  { id: 'vinegar', f: 'CH₃COOH', n: 'Acetic acid (vinegar)', bn: 'Vinegar', k: 'cmp', a: { C: 2, H: 4, O: 2 }, b: { c: '#e8d9a0', lab: 'CH₃COOH', jar: 1 },
    fact: 'Vinegar is mostly water with a little acetic acid in it. The acid gives vinegar its sour taste and smell.',
    use: 'Cooking, pickles and salad dressing, and cleaning.', clue: 'Sour liquid for pickles. Same atoms as plastic\'s building block, plus 2 oxygen.' },
  { id: 'naac', f: 'NaCH₃COO', n: 'Sodium acetate', bn: 'Sodium acetate', k: 'cmp', a: { Na: 1, C: 2, H: 3, O: 2 }, b: { c: '#e7eef7', lab: 'NaCH₃COO' },
    fact: 'Sodium acetate is left behind when baking soda and vinegar react. It is used in reusable hand warmers ("hot ice") that warm up when they turn solid.',
    use: 'Reusable hand warmers and salt-and-vinegar chip flavor.', clue: 'Left over after baking soda meets vinegar.' }
];
/* Where each one is found in the real world, for the Compound Journal. */
var WHERE = {
  h2o: 'Oceans, lakes, rivers, clouds, ice caps, and inside every living thing.',
  nacl: 'Seawater, salt lakes, underground salt beds, and the Great Salt Plains in northwest Oklahoma.',
  sio2: 'Beach sand, quartz crystals, and most rocks in Earth\'s crust.',
  caco3: 'Limestone, chalk, marble, seashells, coral reefs and eggshells. Oklahoma\'s Arbuckle Mountains are full of limestone.',
  fe2o3: 'Rust on old metal, red rocks and red soil like Oklahoma red dirt, and iron ore mines.',
  al2o3: 'Gem mines (rubies and sapphires) and bauxite, the rock aluminum comes from.',
  tio2: 'Minerals called rutile and ilmenite, often in beach sands, then factories.',
  baso4: 'Rose rocks in the red sandstone around Norman, Oklahoma, and barite mines.',
  caso4: 'Gypsum beds, the Gloss Mountains, and selenite crystals at Great Salt Plains State Park.',
  co2: 'The air (a tiny part of it), your breath, soda bubbles, and volcanoes.',
  ch4: 'Natural gas wells deep underground (Oklahoma has many), swamps, and cow burps.',
  nh3: 'Fertilizer plants and farms. Tiny amounts form when living things break down.',
  c6h12o6: 'Inside plants, fruits and honey, and in your blood as blood sugar.',
  nahco3: 'Kitchens (boxes of baking soda) and a mineral called nahcolite.',
  c2h4: 'Natural gas and oil, made into plastic at chemical plants. Ripening fruit gives off a little too.',
  h2: 'Mostly in water and natural gas, joined with other atoms. The Sun is mostly hydrogen.',
  o2: 'The air: about 21 out of every 100 molecules. Plants make it.',
  n2: 'The air: about 78 out of every 100 molecules.',
  o3: 'The ozone layer, 15 to 35 km up in the sky.',
  fe: 'Iron ore in rocks, meteorites, and Earth\'s core. Pure iron is made in steel mills.',
  cu: 'Copper ore in rocks, mined in places like Arizona.',
  al: 'Bauxite rock, turned into pure aluminum in factories.',
  au: 'Tiny flakes in rocks and riverbeds, found by gold miners.',
  c: 'Diamonds form deep underground under huge pressure. Graphite is mined too.',
  si: 'Sand and quartz, turned into pure silicon in factories.',
  s: 'Near volcanoes and hot springs, and deep salt domes.',
  ti: 'Rutile and ilmenite minerals, turned into metal in factories.',
  vinegar: 'Kitchens and grocery stores. Bacteria make it from fruit juice or alcohol.',
  naac: 'Hand warmers and food flavors. Made by joining baking soda and vinegar.'
};
R.forEach(function (r) { r.where = WHERE[r.id] || ''; });

/* Safe everyday reactions that happen when blocks touch. Every one keeps the same atoms (balanced). */
var RX = [
  { id: 'fizz', e: '🫧', n: 'Baking soda + vinegar', eq: 'NaHCO₃ + CH₃COOH → NaCH₃COO + H₂O + CO₂',
    how: 'Put a Baking soda block touching a Vinegar block.',
    sign: 'Fizzing bubbles! The bubbles are a new gas, carbon dioxide. A gas forming is a clue that a chemical reaction happened.',
    atoms: 'Left: 1 Na, 3 C, 5 H, 5 O. Right: 1 Na, 2 + 1 = 3 C, 3 + 2 = 5 H, 2 + 1 + 2 = 5 O. Same atoms, new substances.' },
  { id: 'rust', e: '🟫', n: 'Iron + water and air', eq: '4 Fe + 3 O₂ → 2 Fe₂O₃',
    how: 'Put an Iron block touching a Water block and wait a few seconds.',
    sign: 'The gray iron turns into red-brown rust. A color change is a clue that a new substance formed. Water speeds up rusting, and the oxygen comes from the air.',
    atoms: 'Left: 4 Fe and 3 × 2 = 6 O. Right: 2 × 2 = 4 Fe and 2 × 3 = 6 O.' },
  { id: 'photo', e: '🌿', n: 'Photosynthesis', eq: '6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂',
    how: 'Put a CO₂ tank and a Water block both touching a leaf block (trees and greenhouse plants are leaves). Sunlight does the rest.',
    sign: 'The plant uses sunlight to turn carbon dioxide and water into sugar and oxygen, and it grows a new leaf.',
    atoms: 'Left: 6 C, 12 H, 18 O. Right: 6 C, 12 H, 6 + 12 = 18 O.' }
];
/* States of matter changes. */
var ST = [
  { id: 'freeze', e: '🧊', n: 'Water freezes into ice', how: 'Put a Water block touching a Cooler.', why: 'The cold slows the water molecules down until they lock into place. Ice is still H₂O. Only the state changed, so it is a physical change, not a new substance.' },
  { id: 'melt', e: '💧', n: 'Ice melts into water', how: 'Put an Ice block touching a Heater.', why: 'Heat makes the molecules move faster, so they slide past each other again. Still H₂O.' },
  { id: 'boil', e: '♨️', n: 'Water boils into steam', how: 'Put a Water block touching a Heater.', why: 'Even more heat makes the molecules move so fast they fly apart into a gas. The steam rises and spreads out. Still H₂O!' },
  { id: 'condense', e: '🌧️', n: 'Steam condenses into water', how: 'Let rising steam touch a Cooler.', why: 'Cooling the gas slows the molecules so they come back together as liquid water, just like dew on a cold glass.' }
];
/* Element unlocks: rows of the periodic table open up as missions are finished. pos = [period, group]. */
var UNLOCK = [
  { after: 0, row: 'Periods 1 and 2', els: ['H', 'C', 'N', 'O'] },
  { after: 1, row: 'Period 3', els: ['Na', 'Al', 'Si', 'S', 'Cl'] },
  { after: 2, row: 'Period 4', els: ['Ca', 'Ti', 'Fe', 'Cu'] },
  { after: 3, row: 'Periods 5 and 6', els: ['Ba', 'Au'] }
];
var POS = { H: [1, 1], C: [2, 14], N: [2, 15], O: [2, 16], Na: [3, 1], Al: [3, 13], Si: [3, 14], S: [3, 16], Cl: [3, 17], Ca: [4, 2], Ti: [4, 4], Fe: [4, 8], Cu: [4, 11], Ba: [6, 2], Au: [6, 11] };
var ZNUM = { H: 1, C: 6, N: 7, O: 8, Na: 11, Al: 13, Si: 14, S: 16, Cl: 17, Ca: 20, Ti: 22, Fe: 26, Cu: 29, Ba: 56, Au: 79 };

var RID = {}; R.forEach(function (r, i) { r.i = i; RID[r.id] = r; });

/* Real substances that are not building blocks here, with a friendly note. Keyed by sorted atom key. */
var KNOWN = {
  'C1O1': 'CO is carbon monoxide, a real compound. It is a poison gas, so it is not in this game. Add one more oxygen atom to make CO₂.',
  'H2O2': 'H₂O₂ is hydrogen peroxide, a real compound people use to clean cuts. It is not a building block here. Water has only 1 oxygen.',
  'H1Na1O1': 'NaOH is lye, a real compound that can burn skin. It is not in this game. Try baking soda: add 1 carbon and 2 more oxygen.',
  'Cl1H1': 'HCl is hydrochloric acid, the strong acid your stomach uses to digest food. It is not a building block here.',
  'O2S1': 'SO₂ is sulfur dioxide, the burnt-match smell from volcanoes. It is not a building block here. Rose rock needs barium and 4 oxygen.',
  'Ca1O1': 'CaO is lime, made by heating limestone. It is used for cement. Add 1 carbon and 2 more oxygen to get back to limestone.',
  'Ca1Cl2': 'CaCl₂ is calcium chloride, a real road salt. It is not a building block here. Try sodium with chlorine instead.',
  'Cu1O1': 'CuO is copper oxide, a black powder. It is not a building block here.',
  'C1H4O1': 'CH₄O is methanol, a real fuel that is poisonous to drink. It is not in this game. Methane has no oxygen.',
  'N1O2': 'NO₂ is nitrogen dioxide, a brown gas in smog. It is not a building block here.'
};
/* Single atoms of these elements are too reactive to build with. */
var REACTIVE = {
  Na: 'Sodium metal reacts strongly with water and air, so you can\'t build with it alone. Join it with chlorine to make salt.',
  Cl: 'Chlorine on its own is a poisonous gas, so you can\'t build with it alone. Join it with sodium to make salt.',
  Ca: 'Calcium metal reacts with water, so it is never found alone in nature. Join it with other elements, like in limestone.',
  Ba: 'Barium metal reacts with air and water, so you can\'t build with it alone. In nature it is in barite (rose rock).',
  H: 'Hydrogen atoms don\'t stay alone. Join 2 hydrogen atoms to make an H₂ molecule.',
  O: 'Oxygen atoms don\'t stay alone. Join 2 oxygen atoms to make O₂, the oxygen you breathe.',
  N: 'Nitrogen atoms don\'t stay alone. Join 2 nitrogen atoms to make N₂, most of the air.'
};

/* Missions. zone: building area [x0,z0,w,d] on the island map, req: blocks needed inside it, h: build height.
   dep: atom crystals [element, how many crystals]. Each crystal gives 6 atoms per tap, 3 taps. */
var M = [
  { id: 'm1', e: '💧', n: 'First Drops', std: ['5.PS1.1', '7.PS1.1'],
    story: 'The island\'s pond has dried up! Islanders need fresh water. Collect hydrogen and oxygen atoms from the atom crystals, join them at the Bonding Bench, and fill the pond.',
    goal: 'Fill the dry pond with 6 Water blocks.', feature: 'pond', zone: [17, 17, 3, 2],
    req: [['h2o', 6]], h: 0, targets: ['h2o'], clue: 'full',
    dep: [['H', 2], ['O', 1]], bonus: 'o2', bonusHint: 'Make a molecule that has only one kind of atom (try 2 oxygen atoms).',
    tip: 'Water is H₂O: 2 hydrogen atoms and 1 oxygen atom in every molecule.',
    qs: [
      { std: '7.PS1.1', q: 'The formula for water is H₂O. What does the small 2 tell you?', o: ['Each water molecule has 2 hydrogen atoms', 'Each water molecule has 2 oxygen atoms', 'There are 2 water molecules', 'Water has 2 elements in it twice'],
        why: 'A small number after a symbol tells how many of that atom are in one molecule. No number means 1, so H₂O has 2 H and 1 O.' },
      { std: '5.PS1.1', q: 'Why can\'t you see the atoms in a glass of water?', o: ['They are far too small to see', 'Water has no atoms', 'The atoms are hiding at the bottom', 'They melt when light hits them'],
        why: 'Atoms are so small that a single drop holds billions of billions of them. Water is made of particles too small to see.' },
      { std: '7.PS1.1', q: 'How many atoms are in ONE water molecule in all?', o: ['3', '2', '1', '6'], why: '2 hydrogen + 1 oxygen = 3 atoms.' }
    ] },
  { id: 'm2', e: '🧂', n: 'Salt Shop', std: ['5.PS1.4', '7.PS1.2'],
    story: 'Islanders want to trade salt with boats from the mainland. Build a salt shop out of Salt blocks. This time you get only the formula: NaCl. Can you read it?',
    goal: 'Build the shop with at least 8 Salt blocks, 2 blocks tall.', feature: 'flat', zone: [15, 16, 4, 4],
    req: [['nacl', 8]], h: 2, targets: ['nacl'], clue: 'formula',
    dep: [['Na', 1], ['Cl', 1], ['H', 1], ['C', 1], ['O', 1]], bonus: 'nahco3', bonusHint: 'Make the compound that makes cakes rise. It has sodium, hydrogen, carbon and 3 oxygen atoms.',
    tip: 'NaCl: one sodium (Na) and one chlorine (Cl). No small number means 1.',
    qs: [
      { std: '5.PS1.4', q: 'Sodium is a soft metal that reacts with water. Chlorine is a poisonous gas. Salt is safe to eat. What does this show?', o: ['Joining elements can make a new substance with new properties', 'Salt is a mixture you can pick apart by hand', 'Sodium and chlorine stay the same inside salt', 'All metals are safe to eat'],
        why: 'When elements join chemically, they make a brand-new substance. Salt acts nothing like sodium or chlorine.' },
      { std: '7.PS1.2', q: 'Which clue best shows a chemical reaction made a NEW substance?', o: ['The new material has different properties, like color, smell or how it reacts', 'The material was cut into smaller pieces', 'The material got wet', 'The material was moved to a new place'],
        why: 'A chemical reaction makes a new substance, so its properties change. Cutting, wetting or moving does not make a new substance.' },
      { std: '7.PS1.1', q: 'How many different ELEMENTS are in NaCl?', o: ['2', '1', '3', '4'], why: 'Na (sodium) and Cl (chlorine): 2 elements. Each capital letter starts a new element symbol.' }
    ] },
  { id: 'm3', e: '🗼', n: 'Lighthouse', std: ['7.PS1.3', '7.PS1.1', '7.PS1.5'],
    story: 'Boats keep running into the rocks at night. Build a lighthouse with limestone walls and glass windows at the top. Limestone is CaCO₃. Glass is made from SiO₂.',
    goal: 'Build a lighthouse with at least 10 Limestone and 4 Glass, 6 blocks tall.', feature: 'flat', zone: [16, 16, 3, 3],
    req: [['caco3', 10], ['sio2', 4]], h: 6, targets: ['caco3', 'sio2'], clue: 'formula',
    dep: [['Ca', 1], ['C', 1], ['O', 3], ['Si', 1]], bonus: 'co2', bonusHint: 'Make the gas you breathe out. It has 1 carbon atom.',
    tip: 'CaCO₃ has 1 calcium, 1 carbon and 3 oxygen. SiO₂ has 1 silicon and 2 oxygen.',
    qs: [
      { std: '7.PS1.3', q: 'People melt sand to make glass. This is an example of…', o: ['A natural resource made into a new material', 'A material that is found already made in nature', 'An element turning into a different element', 'Glass being a mixture you can sort by hand'],
        why: 'Sand is a natural resource. Factories change it into glass, a material people use every day.' },
      { std: '7.PS1.1', q: 'How many oxygen atoms are in one CaCO₃?', o: ['3', '1', '2', '5'], why: 'The small 3 after O means 3 oxygen atoms.' },
      { std: '7.PS1.5', q: 'Heating limestone makes lime for cement: CaCO₃ → CaO + CO₂. The left side has 3 oxygen atoms. How many are on the right side?', o: ['3', '2', '1', '5'],
        why: 'CaO has 1 oxygen and CO₂ has 2, so 1 + 2 = 3. The atoms just rearrange. None are lost.' }
    ] },
  { id: 'm4', e: '🌉', n: 'Red Dirt Bridge', std: ['7.PS1.5', '5.PS1.2'],
    story: 'A river splits the island. Build a bridge across it with Iron blocks (an element) and Red bricks made of iron oxide, Fe₂O₃, the stuff that makes Oklahoma dirt red.',
    goal: 'Build a bridge that reaches all the way across the river, with at least 4 Iron and 4 Red bricks.', feature: 'river', zone: [13, 16, 10, 3],
    req: [['fe', 4], ['fe2o3', 4]], h: 0, span: 1, targets: ['fe', 'fe2o3'], clue: 'formula',
    dep: [['Fe', 3], ['O', 1], ['Al', 1]], bonus: 'al2o3', bonusHint: 'Make a blue gem with the same pattern as rust (2 metal atoms, 3 oxygen) but a different metal.',
    tip: 'An Iron block is just Fe. Red brick is Fe₂O₃: 2 iron and 3 oxygen.',
    qs: [
      { std: '7.PS1.5', bal: 1, q: 'Iron rusts when it joins with oxygen. Fill in the blanks so the same atoms are on both sides.',
        L: [[null, 'Fe', { Fe: 1 }], [null, 'o2']], Rt: [[2, 'fe2o3']], ans: [4, 3],
        why: '4 Fe + 3 O₂ → 2 Fe₂O₃. Right side: 2 × 2 = 4 Fe and 2 × 3 = 6 O. Left side: 4 Fe and 3 × 2 = 6 O.' },
      { std: '5.PS1.2', q: 'A 112-gram iron nail rusts. It joins with 48 grams of oxygen. How much does the rust weigh?', o: ['160 grams', '112 grams', '64 grams', '48 grams'],
        why: 'Matter is never lost or gained: 112 + 48 = 160 grams. Rust is heavier because it gained oxygen atoms.' },
      { std: '7.PS1.1', q: 'Which block is an ELEMENT, not a compound?', o: ['Iron (Fe)', 'Red brick (Fe₂O₃)', 'Water (H₂O)', 'Salt (NaCl)'], why: 'Fe has only one kind of atom. The others join two or more kinds.' }
    ] },
  { id: 'm5', e: '🌱', n: 'Greenhouse', std: ['7.PS1.5', '5.PS1.2', '7.PS1.1'],
    story: 'The islanders want to grow food all winter. Build a glass greenhouse, and bring water and fertilizer (NH₃) inside so the plants can grow.',
    goal: 'Build a greenhouse with at least 10 Glass, 2 Water and 2 Fertilizer, 3 blocks tall.', feature: 'flat', zone: [15, 15, 5, 4],
    req: [['sio2', 10], ['h2o', 2], ['nh3', 2]], h: 3, targets: ['sio2', 'h2o', 'nh3'], clue: 'formula', grow: 1,
    dep: [['Si', 2], ['O', 2], ['N', 1], ['H', 2], ['C', 2]], bonus: 'c6h12o6', bonusHint: 'Make the sugar plants make: 6 carbon, 12 hydrogen and 6 oxygen.',
    tip: 'NH₃ has 1 nitrogen and 3 hydrogen.',
    qs: [
      { std: '7.PS1.5', bal: 1, q: 'Plants make sugar by photosynthesis. Fill in the blank so the atoms match.',
        L: [[6, 'co2'], [6, 'h2o']], Rt: [[1, 'c6h12o6'], [null, 'o2']], ans: [6],
        why: '6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂. Left: 6 C, 12 H, 12 + 6 = 18 O. Right: 6 C, 12 H, 6 + 12 = 18 O.' },
      { std: '7.PS1.5', q: 'In a chemical reaction, what happens to the atoms?', o: ['They rearrange into new molecules, and none are lost', 'Some atoms disappear', 'New atoms are made from nothing', 'Atoms turn into different elements'],
        why: 'Atoms are not made or destroyed in a reaction. They just join in new ways, so mass is conserved.' },
      { std: '7.PS1.1', q: 'Why is glucose (C₆H₁₂O₆) a compound?', o: ['It has more than one kind of atom joined together', 'It is sweet', 'It has more than 10 atoms', 'Plants make it'], why: 'A compound has two or more different elements joined. Glucose has carbon, hydrogen and oxygen.' }
    ] },
  { id: 'm6', e: '🏛️', n: 'Rock Museum', std: ['7.PS1.1', '7.PS1.3'],
    story: 'Build a museum for Oklahoma\'s famous minerals: white painted walls (TiO₂), rose rocks (BaSO₄), selenite crystals (CaSO₄) and a gold display.',
    goal: 'Build a museum with at least 8 White paint, 2 Rose rock, 2 Selenite and 1 Gold, 4 blocks tall.', feature: 'flat', zone: [14, 15, 6, 5],
    req: [['tio2', 8], ['baso4', 2], ['caso4', 2], ['au', 1]], h: 4, targets: ['tio2', 'baso4', 'caso4', 'au'], clue: 'formula',
    dep: [['Ti', 1], ['O', 4], ['Ba', 1], ['S', 1], ['Ca', 1], ['Au', 1], ['C', 1]], bonus: 'caco3', bonusHint: 'Make the compound in seashells and chalk. It has calcium, carbon and oxygen.',
    tip: 'Rose rock BaSO₄ and selenite CaSO₄ both have 1 sulfur and 4 oxygen. Only the metal is different.',
    qs: [
      { std: '7.PS1.1', q: 'Rose rock is BaSO₄. How many atoms are in one formula unit?', o: ['6', '3', '4', '7'], why: '1 Ba + 1 S + 4 O = 6 atoms.' },
      { std: '7.PS1.1', q: 'BaSO₄ and CaSO₄ have the same pattern. What makes them different substances?', o: ['One has barium and the other has calcium', 'One has more oxygen', 'They are the same substance', 'One is a mixture'],
        why: 'Swapping just one kind of atom makes a different substance with different properties.' },
      { std: '7.PS1.3', q: 'Titanium dioxide comes from rocks, and factories turn it into white paint. This is…', o: ['A natural resource turned into a useful product', 'A brand-new element', 'Something that can only be found in nature', 'A physical change only'],
        why: 'People take natural resources and change them into products like paint, glass and plastic.' }
    ] }
];

G.CI = { EL: EL, EL_ORDER: EL_ORDER, R: R, RID: RID, KNOWN: KNOWN, REACTIVE: REACTIVE, M: M, RX: RX, ST: ST, UNLOCK: UNLOCK, POS: POS, ZNUM: ZNUM };
if (typeof module !== 'undefined') module.exports = G.CI;
})();

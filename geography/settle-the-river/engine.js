/* Settle the River: maps, site factors, town growth, events, projects and questions.
   Pure logic (no page code), so it can be tested on its own. window.STR */
(function (root) {
  "use strict";
  var W = 15, H = 10;
  /* Map key: . grassland  F floodplain  B bluff (high ground)  H hills  M mountains  W forest  S swamp
     D desert  O sea  L lake  1-3 river boats can use  c creek  x rapids (boats stop) */
  var TYPES = {
    ".": { n: "Grassland", d: "Open, fairly flat land with good soil for crops and grazing." },
    F: { n: "Floodplain", d: "Low, flat land beside the river. The richest soil around, but the river floods it." },
    B: { n: "Bluff (high ground)", d: "A high bank above the river. Floods rarely reach the top." },
    H: { n: "Hills", d: "Rolling, rocky hills. Safe from floods and full of stone, but hard to farm." },
    M: { n: "Mountains", d: "Too steep and rocky to build a town." },
    W: { n: "Forest", d: "Thick woods. Plenty of lumber, but the trees must be cleared to farm." },
    S: { n: "Swamp", d: "Wet, muddy land with reeds and mosquitoes. Floods easily and spreads disease." },
    D: { n: "Desert", d: "Dry, sandy land. Almost no rain, so nothing grows without river water." },
    O: { n: "Sea", d: "Salt water. Ships can sail here, but you cannot drink it." },
    L: { n: "Lake", d: "A freshwater lake." },
    c: { n: "Creek", d: "A small stream. Fresh water, but too shallow for boats." },
    x: { n: "Rapids", d: "Fast, rocky water. Boats cannot get past." }
  };
  var SOIL = { ".": 4, F: 5, B: 3, H: 1.5, M: 0, W: 2.5, S: 1.5, D: 0.3 };
  var SAFE = { ".": 4, F: 1, B: 5, H: 5, M: 5, W: 4, S: 1.5, D: 4.5 };
  var FACT = [["water", "💧", "Fresh water"], ["food", "🌾", "Farmland"], ["safety", "🛡️", "Flood safety"], ["trade", "⛵", "Trade"], ["mat", "🪵", "Building materials"], ["health", "❤️", "Health"]];
  var WORD = ["None", "Poor", "Fair", "OK", "Good", "Great"];

  var MAPS = [
    { id: "forks", hemi: "west", band: "6", icon: "🌾", name: "Three Forks Valley", place: "Oklahoma, United States",
      intro: "The Verdigris and Grand Rivers flow into the Arkansas River. Open prairie lies to the west and the forested Ozark hills to the east.",
      grid: ["......2..WW3HHH", ".....F2F.WW3HHW", ".....F2FWW3BHWW", "11...F2FW3BWHWW", "FF111F2S3BWWWHH", ".FFFF111FFFWWHH", "...BFFFB1FFWWWH", "........F11FWWW", "...c.....FF11FW", "...c......FBF11"],
      rivers: { 1: "Arkansas River", 2: "Verdigris River", 3: "Grand River" },
      rain: 2, health: 5, flood: 0.8, drought: 0.8, disease: 0.6, boom: 1,
      ev: [[["quiet", 2], ["flood", 3], ["disease", 1]], [["boom", 2], ["flood", 2], ["drought", 1]], [["boom", 3], ["flood", 2], ["disease", 1]], [["drought", 3], ["boom", 2], ["flood", 1]], [["bigflood", 3], ["boom", 2]]],
      say: { drought: ["Dust Bowl years", "Years of drought dried out the plains. Dust storms blew away topsoil and farms failed."], boom: ["Steamboats and railroads", "Steamboats and a railroad reached the valley. Towns on the river traded cotton, cattle and lumber."], bigflood: ["The great flood", "Weeks of heavy rain sent the Arkansas River over its banks across the whole valley."] },
      real: { x: 9, y: 4, city: "Fort Gibson and Muskogee", t: "Where the Verdigris and Grand Rivers join the Arkansas is called the Three Forks. Osage hunters and fur traders met there in the early 1800s. Fort Gibson was built on the Grand River in 1824, and Muskogee grew nearby. Barges still travel up the Arkansas and Verdigris to the Tulsa Port of Catoosa." } },
    { id: "bend", hemi: "west", band: "6", icon: "🚂", name: "Big River Bend", place: "Missouri and Illinois, United States",
      intro: "The Missouri River joins the Mississippi, and the Illinois River joins a little farther north. Limestone bluffs rise on the west bank. A wide, swampy floodplain lies to the east.",
      grid: ["W....W..W1HH..3", "WW...W..F13333H", "...WW..F1FFHH..", "22FF22FF1FFFH..", "FF22FF221FFSFH.", "..FF..BF1FFFLH.", ".W.....B1FSFFHH", "WW....HBF1FFFHW", "W.....HHF1FFHWW", "WW...HHH.1FHHWW"],
      rivers: { 1: "Mississippi River", 2: "Missouri River", 3: "Illinois River" },
      rain: 2, health: 5, flood: 1, drought: 0.5, disease: 0.8, boom: 1.2,
      ev: [[["quiet", 2], ["flood", 2], ["disease", 2]], [["boom", 3], ["flood", 2]], [["disease", 2], ["boom", 2], ["flood", 2]], [["boom", 3], ["bigflood", 2], ["drought", 1]], [["bigflood", 3], ["boom", 2]]],
      say: { disease: ["Cholera", "Cholera spread through towns that drank dirty water from swamps and shallow wells."], boom: ["Steamboat boom", "Steamboats crowded the rivers. Wagon trains heading west bought supplies at the river towns."], bigflood: ["The great flood", "Snowmelt and rain on both the Missouri and the Mississippi sent water over every low bank."] },
      real: { x: 7, y: 6, city: "St. Louis", t: "St. Louis was founded in 1764 on limestone bluffs just below where the Missouri meets the Mississippi. The high ground stayed dry, while the low land across the river, called the American Bottom, flooded again and again. Boats from both rivers met there, and it became the Gateway to the West." } },
    { id: "waters", hemi: "west", band: "6", icon: "🦜", name: "Meeting of the Waters", place: "Amazon rainforest, Brazil",
      intro: "The dark Rio Negro meets the muddy Solimões, and together they become the Amazon. Rainforest covers almost everything. The river floods the low forest for months every year.",
      grid: ["WW2WWWWWWWWWWWW", "WWS22SWWWWWcWWW", "WWWSS2SWWWWcWWW", "WWWWWS2SWWWcWWW", "WWWWWWS2BWWcWWW", "WWWFFFFF111FFWW", "FFF11111FFF1111", "111FFSFFSFFFFFF", "FFFWWWWWWWWFWWW", "WWWWWWWWWWWWWWW"],
      rivers: { 1: "Amazon (Solimões) River", 2: "Rio Negro" }, soil: { W: 1.2, F: 4, S: 1 }, names: { W: "Rainforest", F: "Flooded forest (várzea)" },
      tdesc: { W: "High rainforest that stays dry. Tall trees, but the soil is thin and poor once the trees are cut.", F: "Low forest the river floods for months each year. The mud is fertile when the water goes down." },
      rain: 4, health: 3, flood: 0.9, drought: 0.2, disease: 1, boom: 1.6,
      ev: [[["disease", 3], ["flood", 2]], [["flood", 3], ["quiet", 1], ["disease", 1]], [["boom", 4], ["flood", 1]], [["flood", 2], ["boom", 2], ["disease", 1]], [["bigflood", 2], ["boom", 2]]],
      say: { boom: ["Rubber boom", "The world wanted rubber from rainforest trees. River towns with docks shipped it to the ocean and grew rich."], disease: ["Malaria and yellow fever", "Mosquitoes from swamps and flooded forest spread malaria and yellow fever."], flood: ["The high-water season", "The river rose many feet and flooded the low forest for months."] },
      real: { x: 8, y: 4, city: "Manaus", t: "Manaus grew on high ground beside the Rio Negro, just above where it meets the Solimões to form the Amazon. Ocean ships can sail about 1,000 miles up the Amazon to its port. During the rubber boom around 1900 it was one of the richest cities in South America." } },
    { id: "nile", hemi: "east", band: "7", icon: "🐊", name: "Gift of the Nile", place: "Egypt",
      intro: "The Nile flows north through the desert and splits into a wide delta before it reaches the Mediterranean Sea. Every summer it floods and leaves new mud on its banks.",
      grid: ["OOOOOOOOOOOOOOO", "DDSS2FSFSF1SSDD", "DDDFF2FFF1FFDDD", "DDDDFF2F1FFDDDD", "DDDDDDF1BHDDDDD", "DDDHDDF1FDDDDDD", "DDDDDDF1FDDDDDD", "DDFLFDDF1FDDDDD", "DDDDDDDF1FDDHHD", "DDDDDDDHxHDDHHD"],
      rivers: { 1: "Nile (east branch)", 2: "Nile (west branch)" }, soil: { F: 5, D: 0, ".": 3 }, names: { F: "Black soil (floodplain)" },
      tdesc: { F: "Black, fertile land the Nile floods every summer. The flood leaves a fresh layer of silt." },
      rain: 0, health: 4, clay: 1, flood: 0.6, drought: 1, disease: 0.6, boom: 1, goodFlood: 1,
      ev: [[["goodflood", 3], ["drought", 1]], [["goodflood", 2], ["drought", 2], ["disease", 1]], [["boom", 3], ["bigflood", 2]], [["drought", 2], ["goodflood", 2], ["boom", 1]], [["boom", 3], ["bigflood", 1], ["drought", 1]]],
      say: { drought: ["A low Nile", "The summer flood barely came. Fields far from the river got no water or new silt."], bigflood: ["A flood too high", "The Nile rose higher than anyone remembered and swept through villages on the low banks."], boom: ["Busy river trade", "Boats carried grain down the Nile and timber, copper and spices came up from the sea."] },
      real: { x: 8, y: 4, city: "Memphis and Cairo", t: "Memphis, Egypt's ancient capital, and later Cairo grew near the point where the Nile splits into its delta. From there, boats could reach both Upper Egypt to the south and Lower Egypt and the sea to the north. Even today almost all Egyptians live beside the Nile or in its delta." } },
    { id: "meso", hemi: "east", band: "7", icon: "🏺", name: "Land Between the Rivers", place: "Mesopotamia (Iraq)",
      intro: "The Tigris and Euphrates flow from the mountains to the Persian Gulf. Very little rain falls here. The soil is good, but crops need canal water, and the Tigris floods without warning.",
      grid: ["D....2....HHHMM", "1....F2F..HHMMM", "D1F..F2F..HHMMM", "DD1F.FF2F..HHMM", "DDD1FFB2F...HMM", "DDDF11FF2F..HMM", "DDDDFF1FF2F.HHM", "DDDDDFF11F2FSHM", "DDDDDDSSF111SSO", "DDDDDDDSSSSS11O"],
      rivers: { 1: "Euphrates River", 2: "Tigris River" }, soil: { F: 3.2, ".": 1.5, B: 3, D: 0.2 }, safe: { B: 3.5 },
      names: { ".": "Dry steppe", B: "Natural levee (slightly higher ground)" },
      tdesc: { ".": "Dry grassland. Good for grazing sheep, but crops need canal water.", B: "A low ridge of mud the river built along its bank. A little higher than the floodplain." },
      rain: 0, health: 4, clay: 1, flood: 0.9, drought: 0.9, disease: 0.6, boom: 1.1, irrig: 1,
      ev: [[["flood", 2], ["drought", 2]], [["boom", 2], ["flood", 2], ["drought", 1]], [["drought", 3], ["boom", 2]], [["bigflood", 2], ["boom", 2], ["disease", 1]], [["boom", 2], ["drought", 2], ["flood", 1]]],
      say: { flood: ["The Tigris floods", "Snowmelt from the mountains sent the Tigris over its banks in spring, right before harvest."], boom: ["Trade between the rivers", "Caravans and boats traded grain, cloth and pottery for wood, stone and metal from far away."] },
      real: { x: 6, y: 4, city: "Baghdad and Babylon", t: "Baghdad was founded in 762 on the Tigris where it comes closest to the Euphrates, so canals could link both rivers. Ancient Babylon stood on the Euphrates nearby. The Sumerians, one of the first civilizations, built cities like Ur farther south near the marshes." } },
    { id: "yangtze", hemi: "east", band: "7", icon: "🐼", name: "Yangtze Valley", place: "China",
      intro: "The Yangtze roars out of mountain gorges onto a wide plain of rice fields and lakes, then flows east to the sea. The Han River joins it in the middle of the plain. Summer floods can be huge.",
      grid: ["MMMMH2..WW..HH.", "MMMHH.2F.W.....", "MMMHWF2F......O", "MMHHWFF2F...F.O", "xxxHWFFF2SF.FFO", "MMH11FF111FF11O", "MHHF.11FFB11FFO", "MHFLLFF...FFF.O", "HHFLFF..HH..W.O", "HHHFF.HHHHWWHHO"],
      rivers: { 1: "Yangtze River", 2: "Han River" }, soil: { F: 5, ".": 4 }, names: { F: "Rice paddies (floodplain)", ".": "Plain" },
      rain: 3, health: 4, flood: 1.1, drought: 0.3, disease: 0.7, boom: 1.3, storm: 1,
      ev: [[["flood", 3], ["quiet", 1]], [["boom", 2], ["flood", 2], ["disease", 1]], [["bigflood", 2], ["boom", 2], ["storm", 1]], [["boom", 3], ["flood", 2], ["storm", 1]], [["bigflood", 3], ["boom", 2]]],
      say: { bigflood: ["A great summer flood", "Monsoon rains filled the Yangtze and its lakes. The river spread across the plain for weeks."], storm: ["Typhoon", "A typhoon blew in from the sea and flooded the coast."], boom: ["River and sea trade", "Ships carried rice, tea and silk down the Yangtze to the coast and the world."] },
      real: { x: 9, y: 6, city: "Wuhan", t: "Wuhan grew where the Han River joins the Yangtze, and it is still the busiest river port in central China. Shanghai grew at the river's mouth on the sea. Hundreds of millions of people live in the Yangtze basin, so its floods affect more people than almost any other river's." } }
  ];
  MAPS.forEach(function (m) { m.idx = {}; });

  var SAY = {
    quiet: ["Good years", "Mild weather and steady harvests. Families settled in and the town grew."],
    flood: ["Spring flood", "Heavy rain sent the river over its banks. Low land beside the river was under water."],
    bigflood: ["A great flood", "The biggest flood in memory spread across the whole valley."],
    drought: ["Drought", "Little rain fell for years. Crops dried up where water was hard to reach."],
    disease: ["Sickness", "A fever spread. Towns near swamps and dirty water were hit hardest."],
    boom: ["Trade boom", "Traders and boats came through the valley. Towns on busy routes grew fast."],
    storm: ["Storm from the sea", "A big storm pushed sea water onto the coast."],
    goodflood: ["A good Nile flood", "The Nile rose just enough, soaked the fields and left fresh, rich silt."]
  };

  function cell(m, x, y) { return x < 0 || y < 0 || x >= W || y >= H ? null : m.grid[y][x]; }
  function isNav(c) { return c >= "1" && c <= "9"; }
  function isRiv(c) { return isNav(c) || c === "x" || c === "c"; }
  function isWater(c) { return isRiv(c) || c === "O" || c === "L"; }
  function legal(m, x, y) { var c = cell(m, x, y); return !!c && !isWater(c) && c !== "M"; }
  function ring(m, x, y, r) { var o = []; for (var dy = -r; dy <= r; dy++) for (var dx = -r; dx <= r; dx++) { if (!dx && !dy) continue; var c = cell(m, x + dx, y + dy); if (c) o.push(c); } return o; }
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function r1(v) { return Math.round(v * 10) / 10; }
  function tname(m, c) { return (m.names && m.names[c]) || (TYPES[c] && TYPES[c].n) || c; }
  function tdesc(m, c) { return (m.tdesc && m.tdesc[c]) || (TYPES[c] && TYPES[c].d) || ""; }

  /* the six site factors, 0 to 5 */
  function site(m, x, y) {
    var key = x + "," + y; if (m.idx[key]) return m.idx[key];
    var t = cell(m, x, y), n1 = ring(m, x, y, 1), n2 = ring(m, x, y, 2);
    var soil = Object.assign({}, SOIL, m.soil || {}), safe = Object.assign({}, SAFE, m.safe || {});
    var adjNav = n1.some(isNav), adjX = n1.indexOf("x") >= 0, adjCreek = n1.indexOf("c") >= 0, adjLake = n1.indexOf("L") >= 0, adjSea = n1.indexOf("O") >= 0;
    var near2 = n2.some(function (c) { return isRiv(c) || c === "L"; }), nav2 = n2.some(isNav);
    var ids = {}; n2.forEach(function (c) { if (isNav(c)) ids[c] = 1; }); var confl = adjNav && Object.keys(ids).length >= 2;
    var water = adjNav || adjX ? 5 : adjCreek || adjLake ? 4 : t === "S" ? 3 : near2 ? 2 : adjSea ? 1 : 0;
    water = Math.max(water, m.rain || 0);
    var land = [t].concat(n2).filter(function (c) { return !isWater(c); }), sum = 0;
    land.forEach(function (c) { sum += soil[c] || 0; });
    var food = cl((land.length ? sum / land.length : 0) * 1.1 + (adjNav || adjLake || adjSea || adjCreek ? 0.4 : 0), 0, 5);
    var safety = safe[t] == null ? 3 : safe[t];
    if ((adjNav || adjX || adjCreek) && ".WD".indexOf(t) >= 0) safety = Math.min(safety, 3);
    if (m.storm && adjSea) safety -= 1.5;
    safety = cl(safety, 0, 5);
    var trade = adjNav ? 4 : nav2 ? 1.5 : adjCreek ? 1 : 0;
    if (confl) trade += 1;
    if (adjNav && adjSea) trade += 1;
    if (adjX && adjNav) trade += 1;
    if (adjSea && !adjNav) trade = Math.max(trade, 3.5);
    trade = cl(trade, 0, 5);
    var wood = 0, stone = 0, sw1 = 0;
    [t].concat(n2).forEach(function (c) { if (c === "W") wood++; if (c === "H" || c === "M") stone++; });
    n1.forEach(function (c) { if (c === "S") sw1++; });
    var mat = cl((wood + stone) * 0.7, 0, 5); if (m.clay && (adjNav || adjX)) mat = Math.max(mat, 2.5);
    var health = cl((m.health == null ? 5 : m.health) - (t === "S" ? 2 : 0) - Math.min(2, sw1) * 0.75 - (t === "F" ? 0.5 : 0), 0, 5);
    var o = { x: x, y: y, t: t, water: r1(water), food: r1(food), safety: r1(safety), trade: r1(trade), mat: r1(mat), health: r1(health),
      adjNav: adjNav, adjRiver: adjNav || adjX || adjCreek, adjSea: adjSea, confl: confl, head: adjX && adjNav, wood: wood, swamp: sw1 + (t === "S" ? 1 : 0) };
    m.idx[key] = o; return o;
  }
  function word(v) { return WORD[cl(Math.round(v), 0, 5)]; }

  /* why a site is good or bad, in words */
  function notes(m, s) {
    var o = [], rn = riverNear(m, s.x, s.y);
    if (s.confl) o.push("Two rivers meet here, so boats from both can trade.");
    if (s.head) o.push("Boats must stop at the rapids here and unload.");
    if (s.adjNav && s.adjSea) o.push("River boats and sea ships can both reach this spot.");
    else if (s.adjNav) o.push("Beside the " + rn + ": fresh water and a highway for boats.");
    else if (s.adjSea) o.push("On the coast: ships can come, but sea water is too salty to drink or water crops.");
    else if (s.water <= 1) o.push("Far from fresh water. Settlers would struggle.");
    if (s.t === "F") o.push("The richest soil, but the river floods this low land.");
    if (s.t === "B") o.push("High ground: the river rarely floods up here.");
    if (s.t === "S") o.push("Swampy and wet: floods easily and mosquitoes spread disease.");
    if (s.t === "D" && s.adjRiver) o.push("Dry desert, but the river is right here.");
    if (s.t === "W" && m.id === "waters") o.push("Dry rainforest ground, but the soil is poor once the trees are cut.");
    if (s.storm || (m.storm && s.adjSea)) o.push("Storms from the sea can hit the coast.");
    return o.slice(0, 3);
  }
  function riverNear(m, x, y) {
    var c = ring(m, x, y, 1).filter(isNav)[0] || ring(m, x, y, 2).filter(isNav)[0];
    return c ? m.rivers[c] || "river" : ring(m, x, y, 1).indexOf("x") >= 0 ? "rapids" : "river";
  }

  /* ---------- random ---------- */
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(R, pool) { var tot = 0; pool.forEach(function (p) { tot += p[1]; }); var r = R() * tot; for (var i = 0; i < pool.length; i++) { r -= pool[i][1]; if (r <= 0) return pool[i][0]; } return pool[pool.length - 1][0]; }
  function rollWorld(m, seed) {
    var R = rng(seed), out = [];
    for (var e = 0; e < 5; e++) out.push(pick(R, m.ev[e]));
    var fl = out.some(function (t) { return t === "flood" || t === "bigflood"; });
    if (!fl && m.flood >= 0.5) out[4] = "bigflood";
    return out;
  }

  /* ---------- projects ---------- */
  var PROJECTS = [
    { id: "levee", icon: "🧱", n: "Build a levee", d: "Pile up earth walls along the riverbank to hold back floods.", plus: ["Flood safety"], minus: ["Environment", "Floods pushed downstream"], min: 0,
      need: function (st) { return st.s.adjRiver || st.s.t === "F" || st.s.t === "S" ? "" : "Your town is not beside a river."; },
      go: function (st) { st.floodCut += 0.55; st.env -= 5; } },
    { id: "irrigate", icon: "🚰", n: "Dig irrigation canals", d: "Bring river water to the fields so crops grow in dry years.", plus: ["Farmland", "Drought safety"], minus: ["Environment"], min: 0,
      need: function (st) { return st.s.water >= 3 ? "" : "There is not enough water nearby to fill canals."; },
      go: function (st) { st.mod.food += st.map.irrig || st.map.id === "nile" ? 2 : 1.2; st.droughtCut += 0.45; st.env -= 5; st.flags.irrig = 1; } },
    { id: "drain", icon: "🕳️", n: "Dig drainage ditches", d: "Let extra canal water drain away so salt does not build up in the soil.", plus: ["Protects farmland from salt"], minus: [], min: 1,
      need: function (st) { return st.flags.irrig ? "" : "Build irrigation canals first."; },
      go: function (st) { st.flags.drain = 1; st.mod.food += 0.3; st.env += 2; } },
    { id: "clear", icon: "🪓", n: "Clear forest for farms", d: "Cut down nearby woods and plant fields.", plus: ["Farmland"], minus: ["Environment", "More flooding"], min: 0,
      need: function (st) { return st.s.wood >= 3 ? "" : "There is not enough forest nearby."; },
      go: function (st) { st.mod.food += st.map.id === "waters" ? 0.6 : 1; st.env -= 12; st.floodCut -= 0.1; st.flags.clear = 1; } },
    { id: "docks", icon: "⚓", n: "Build docks and a market", d: "Give boats a place to load and unload goods.", plus: ["Trade"], minus: ["Environment (a little)"], min: 0,
      need: function (st) { return st.s.adjNav || st.s.adjSea ? "" : "Boats cannot reach your town."; },
      go: function (st) { st.mod.trade += 0.8; st.env -= 3; } },
    { id: "wells", icon: "🪣", n: "Dig wells", d: "Reach water under the ground.", plus: ["Fresh water"], minus: [], min: 0,
      need: function (st) { return st.s.water < 4 && st.map.id !== "nile" ? "" : st.map.id === "nile" ? "There is almost no groundwater under this desert away from the river." : "Your town already has plenty of water."; },
      go: function (st) { st.mod.water += 1.5; st.droughtCut += 0.15; } },
    { id: "swamp", icon: "🦟", n: "Drain the swamp", d: "Dig ditches to dry out the swamp and get rid of mosquitoes.", plus: ["Health", "Farmland (a little)"], minus: ["Environment", "Lost wetland"], min: 0,
      need: function (st) { return st.s.swamp ? "" : "There is no swamp next to your town."; },
      go: function (st) { st.mod.health += 2; st.mod.food += 0.4; st.env -= 12; st.floodCut -= 0.05; } },
    { id: "road", icon: "🛤️", n: "Build roads to other towns", d: "Connect your town by land so traders and travelers can come.", plus: ["Trade"], minus: ["Environment (a little)"], min: 1,
      need: function (st) { return st.map.id === "waters" ? "Roads are very hard to build through this rainforest." : ""; },
      go: function (st) { st.mod.trade += st.s.adjNav ? 0.6 : 1.2; st.env -= 4; } },
    { id: "wetland", icon: "🌳", n: "Protect wetlands and plant trees", d: "Keep wet areas and forests along the river. They soak up floodwater.", plus: ["Flood safety (some)", "Environment"], minus: [], min: 0,
      need: function () { return ""; },
      go: function (st) { st.floodCut += 0.25; st.env += 12; st.mod.health += 0.3; } },
    { id: "clean", icon: "🚿", n: "Clean water system", d: "Pipe in clean water and carry wastewater away.", plus: ["Health"], minus: [], min: 2,
      need: function () { return ""; },
      go: function (st) { st.mod.health += 1.5; st.env += 5; } },
    { id: "factory", icon: "🏭", n: "Build workshops and factories", d: "Make goods to sell and give people jobs.", plus: ["Trade", "Jobs"], minus: ["Environment", "Health (smoke)"], min: 2,
      need: function () { return ""; },
      go: function (st) { st.mod.trade += 0.9; st.mod.health -= 0.5; st.env -= 15; } },
    { id: "dam", icon: "🌊", n: "Build a big dam upstream", d: "A dam stores river water in a lake behind it.", plus: ["Flood safety", "Water", "Electricity"], minus: ["Environment", "Flooded land upstream", "Less new silt"], min: 3,
      need: function (st) { return st.s.adjRiver || st.s.water >= 4 ? "" : "Your town is not on a river."; },
      go: function (st) { st.floodCut += 0.75; st.droughtCut += 0.35; st.mod.water += 1; st.mod.trade += 0.4; st.env -= 15; st.flags.dam = 1; } },
    { id: "park", icon: "🏞️", n: "Create a nature preserve", d: "Protect land and river habitat so it is not built on.", plus: ["Environment", "Health"], minus: ["Less land to build on"], min: 3,
      need: function () { return ""; },
      go: function (st) { st.env += 15; st.mod.health += 0.5; st.mod.trade -= 0.2; } }
  ];
  function projById(id) { for (var i = 0; i < PROJECTS.length; i++) if (PROJECTS[i].id === id) return PROJECTS[i]; return null; }
  function projectsFor(st) {
    return PROJECTS.filter(function (p) { return p.min <= st.era; }).map(function (p) {
      var why = st.built[p.id] ? "Already built." : p.need(st);
      return { p: p, ok: !why, why: why };
    });
  }

  /* ---------- town ---------- */
  var TM = [0.25, 0.5, 1, 1.6, 2.2];
  function newTown(m, x, y, seed) {
    return { map: m, x: x, y: y, s: site(m, x, y), mod: { water: 0, food: 0, safety: 0, trade: 0, mat: 0, health: 0 }, floodCut: 0, droughtCut: 0, env: 75, pop: 150,
      era: 0, built: {}, flags: {}, hist: [150], envHist: [75], world: rollWorld(m, seed || 1), log: [], qRight: 0, qN: 0 };
  }
  function eff(st) {
    var o = {}; FACT.forEach(function (f) { var k = f[0]; o[k] = r1(cl(st.s[k] + (st.mod[k] || 0), 0, 5)); }); return o;
  }
  function gate(w) { return w < 0.5 ? 0.1 : w < 1.5 ? 0.45 : w < 2.5 ? 0.8 : 1; }
  function cap(st, e) {
    var f = eff(st);
    return gate(f.water) * (380 * f.food + 120 * f.mat + 200 * f.water + 1600 * f.trade * TM[e] * (st.map.boom || 1)) * (0.55 + 0.09 * f.health);
  }
  /* one 20-year era: project already applied. Returns a result for the page to show. */
  function runEra(st, projId) {
    var m = st.map, e = st.era, msgs = [];
    if (projId) { var p = projById(projId); if (p && !st.built[p.id]) { p.go(st); st.built[p.id] = e + 1; } }
    st.floodCut = cl(st.floodCut, -0.3, 0.9); st.droughtCut = cl(st.droughtCut, 0, 0.85);
    /* slow consequences */
    if (st.flags.irrig && !st.flags.drain && m.irrig && e >= 2 && !st.flags.salted) { st.flags.salted = 1; st.mod.food -= 1.5; msgs.push({ k: "bad", t: "🧂 Salt is building up", d: "Years of canal water left salt behind in the soil, and crops grow worse. Drainage ditches would have helped." }); }
    if (st.flags.dam && m.goodFlood && !st.flags.silt) { st.flags.silt = 1; st.mod.food -= 1; msgs.push({ k: "bad", t: "🟫 No more new silt", d: "The dam stops the yearly flood, so fields no longer get fresh silt. Farmers must buy fertilizer." }); }
    var ev = st.world[e], f = eff(st), loss = 0, boost = 0, say = Object.assign({}, SAY[ev] ? { t: SAY[ev][0], d: SAY[ev][1] } : {}, m.say && m.say[ev] ? { t: m.say[ev][0], d: m.say[ev][1] } : {});
    var why = "";
    var fc = st.floodCut;
    if (ev === "flood" || ev === "bigflood") {
      var pw = (ev === "bigflood" ? 1 : 0.62) * m.flood;
      loss = pw * Math.pow((5 - f.safety) / 5, 1.2) * (1 - fc);
      why = f.safety >= 4.5 ? "Your town sits on high ground, so the water stayed below it." : fc > 0.4 ? "Your flood walls held back much of the water." : f.safety <= 1.5 ? "Your town is on low land right beside the river, so the flood went straight through it." : "Part of your town was on low ground.";
    } else if (ev === "drought") {
      loss = m.drought * (0.42 * (5 - f.water) / 5 + 0.1) * (1 - st.droughtCut);
      why = st.droughtCut > 0.3 ? "Canal and well water kept many fields alive." : f.water >= 4.5 ? "The river kept flowing, but fields away from it dried out." : "Your town is far from steady water, so crops and wells dried up.";
    } else if (ev === "disease") {
      loss = m.disease * 0.4 * (5 - f.health) / 5;
      why = f.health >= 4.5 ? "Your town is dry and has clean water, so few people got sick." : "Swamps, floodwater and crowded, dirty water helped the sickness spread.";
    } else if (ev === "boom") {
      boost = 0.06 * f.trade * (m.boom || 1);
      why = f.trade >= 4 ? "Your town is right on the trade route, so it grew fast." : f.trade >= 2 ? "Some traders came through your town." : "The traders passed far from your town.";
    } else if (ev === "storm") {
      loss = st.s.adjSea ? 0.25 * (1 - fc * 0.5) : 0;
      why = st.s.adjSea ? "Your town is on the coast, right where the storm hit." : "Your town is inland, safe from the sea.";
    } else if (ev === "goodflood") {
      boost = 0.03 * f.food; loss = 0.06 * (5 - f.safety) / 5 * (1 - fc);
      why = f.food >= 4 ? "Your farms are on the black soil the flood renews." : "Few of your fields get the flood, so you gained little.";
    } else why = "Nothing went wrong.";
    loss = cl(loss, 0, 0.7);
    var pop0 = st.pop, rate = 1.7 + 0.18 * f.trade + 0.06 * f.health + 0.04 * f.food, c = cap(st, e);
    var grown = pop0 * rate * (1 + boost);
    var capped = grown > c; if (capped) grown = c + (grown - c) * 0.15;
    if (pop0 > c) grown = c + (pop0 - c) * 0.3;
    var lost = Math.round(grown * loss);
    st.pop = Math.max(20, Math.round(grown - lost));
    /* more people change the land */
    var ed = st.pop > 12000 ? 6 : st.pop > 5000 ? 4 : st.pop > 1500 ? 2 : 0; st.env -= ed;
    if (ed >= 4) msgs.push({ k: "", t: "🏗️ The town spreads out", d: "More people means more streets, waste and runoff into the river." });
    if (st.env < 35) { st.pop = Math.round(st.pop * 0.93); st.mod.health -= 0.4; msgs.push({ k: "bad", t: "🏭 Pollution and erosion", d: "The land and river around your town are in bad shape. Dirty water and washed-away soil cost the town people and health." }); }
    st.env = cl(Math.round(st.env), 0, 100);
    st.era++; st.hist.push(st.pop); st.envHist.push(st.env);
    var res = { ev: ev, title: say.t, desc: say.d, why: why, pop0: pop0, pop: st.pop, lost: lost, loss: loss, boost: boost, capped: capped, cap: Math.round(c), msgs: msgs };
    st.log.push(res); return res;
  }
  function questionBonus(st, ok) { st.qN++; if (ok) { st.qRight++; st.pop = Math.round(st.pop * 1.06); st.hist[st.hist.length - 1] = st.pop; } }
  function rank(p) { return p >= 15000 ? ["🌆", "Great City"] : p >= 5000 ? ["🏙️", "City"] : p >= 1000 ? ["🏘️", "Town"] : p >= 300 ? ["🏠", "Village"] : ["⛺", "Struggling camp"]; }

  /* the same 100 years for every spot, no projects: for the heat map and stars */
  function baseline(m) {
    if (m._base) return m._base;
    var seed = 0; for (var i = 0; i < m.id.length; i++) seed = seed * 31 + m.id.charCodeAt(i);
    var out = {}, best = null;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      if (!legal(m, x, y)) continue;
      var st = newTown(m, x, y, seed); st.world = rollWorld(m, seed);
      for (var e = 0; e < 5; e++) runEra(st, null);
      out[x + "," + y] = st.pop; if (!best || st.pop > best.pop) best = { x: x, y: y, pop: st.pop };
    }
    m._base = { pops: out, best: best }; return m._base;
  }
  function stars(m, st) {
    var b = baseline(m).best.pop, r = st.pop / b;
    return r >= 0.85 && st.env >= 50 ? 3 : r >= 0.55 ? 2 : r >= 0.25 ? 1 : 0;
  }
  function siteRank(m, x, y) {
    var b = baseline(m).pops, mine = b[x + "," + y], all = Object.keys(b).map(function (k) { return b[k]; }).sort(function (a, c) { return c - a; });
    return { n: all.indexOf(mine) + 1, of: all.length };
  }

  /* ---------- questions ---------- */
  var Q = [
    /* 6th grade: Western Hemisphere */
    { b: "6", s: "6.3.3", q: "Why do so many big cities in the Americas sit beside rivers or coasts?", a: "They have fresh water, food, and easy transportation for trade", w: ["Rivers keep the air cooler in winter", "Laws say cities must be built near water", "Mountains block towns from growing inland"], why: "People need fresh water, and rivers and coasts let boats carry goods, so towns there grow faster." },
    { b: "6", s: "6.3.3", q: "Population density means the number of...", a: "people living on each square mile of land", w: ["cities in a country", "people who move away each year", "miles between two cities"], why: "Density compares how many people live in a place with how much land there is." },
    { b: "6", s: "6.3.3", q: "Which part of South America has the fewest people per square mile?", a: "The middle of the Amazon rainforest", w: ["The coast near São Paulo", "The city of Buenos Aires", "The coast near Lima"], why: "Thick forest, heat, poor soil and few roads make it hard to farm and travel, so few people live deep in the rainforest." },
    { b: "6", s: "6.3.3", q: "Why did towns grow at the fall line, where rapids stop boats?", a: "Boats had to stop and unload there, and the falling water could turn mill wheels", w: ["The water there is saltier", "Rapids keep mosquitoes away", "Floods never happen near rapids"], why: "Goods had to switch from boats to wagons at the rapids, and fast water powered mills, so trading towns grew there." },
    { b: "6", s: "6.3.4", q: "A family leaves its farm because of a long drought and moves to a city with factory jobs. Which is the push factor?", a: "The drought", w: ["The factory jobs", "The city's schools", "Relatives already living in the city"], why: "A push factor is a problem that makes people leave. The jobs are a pull factor that draws them to the new place." },
    { b: "6", s: "6.3.4", q: "During the Dust Bowl in the 1930s, many Oklahoma families moved to California. What pulled them there?", a: "Hope of farm jobs and better land", w: ["Colder winters", "Free gold for everyone", "A law that said they had to move"], why: "Drought and dust storms pushed families off their farms, and the hope of work on California farms pulled them west." },
    { b: "6", s: "6.3.4", q: "Why did many early settlements in the Americas start along rivers and coasts?", a: "Boats were the easiest way to travel and carry goods", w: ["The land there was always the highest", "There were no animals near rivers", "Rivers stopped all storms"], why: "Before railroads and highways, rivers and coasts were the main roads, so settlers followed them." },
    { b: "6", s: "6.4.2", q: "A town builds a levee along the river. How can that change places downstream?", a: "The water held in the river can make floods worse downstream", w: ["It makes the river water salty", "It stops rain from falling", "It turns the river into a lake"], why: "A levee keeps water in the channel. That water has to go somewhere, so it can rise higher for towns farther down the river." },
    { b: "6", s: "6.4.2", q: "Clearing a forest to make farm fields can cause...", a: "more soil erosion and faster runoff into rivers", w: ["trees to grow back right away", "fewer floods downstream", "cleaner river water"], why: "Tree roots hold soil and slow down rainwater. Without them, soil washes away and water rushes into rivers." },
    { b: "6", s: "6.4.1", q: "Commercial agriculture means farmers grow crops mainly to...", a: "sell for money, often far away", w: ["feed only their own family", "trade only with neighbors", "decorate their land"], why: "Commercial farms grow large amounts of crops to sell, and rivers, roads and railroads carry them to markets." },
    { b: "6", s: "6.4.1", q: "Why do farming regions often grow up on river floodplains?", a: "Floods leave rich soil, and water for crops is close", w: ["Floodplains never flood", "The land is high and rocky", "Floodplains have the coldest climate"], why: "Each flood spreads a layer of fertile mud, and the river can water the fields." },
    { b: "6", s: "6.4.3", q: "What is forced migration?", a: "When people must leave home because of danger, like a disaster or war", w: ["When people move for a better job", "When birds fly south for winter", "When a town grows bigger"], why: "Forced migration happens when people have no safe choice but to leave, for example after a flood or hurricane destroys their homes." },
    { b: "6", s: "6.4.3", q: "Which natural hazard is the biggest danger for a town built on a low floodplain?", a: "Floods", w: ["Avalanches", "Volcanoes", "Blizzards"], why: "A floodplain is the land a river spreads over when it floods, so towns there flood often." },
    { b: "6", s: "6.2.1", q: "A bluff is...", a: "a high, steep bank beside a river", w: ["a low, wet area", "a sandbar in the middle of a river", "the place where a river begins"], why: "Bluffs are high banks. Towns built on them stay above most floods but stay close to the river." },
    { b: "6", s: "6.2.1", q: "The place where two rivers meet is called a...", a: "confluence", w: ["delta", "source", "canyon"], why: "A confluence is where two rivers join. Boats from both rivers can meet there, so trade towns often grow there." },
    { b: "6", s: "6.2.1", q: "A smaller river that flows into a bigger river is called a...", a: "tributary", w: ["delta", "mouth", "levee"], why: "Tributaries feed bigger rivers. The Missouri River is a tributary of the Mississippi." },
    { b: "6", s: "6.2.3", q: "Which natural resource would help a new town build houses fastest?", a: "A nearby forest for lumber", w: ["Sand dunes", "Sea water", "A glacier"], why: "Wood was the easiest building material for settlers, so forests nearby helped a town grow." },
    { b: "6", s: "6.4.6", q: "Which choice protects the river and still helps the town?", a: "Keeping wetlands that soak up floodwater", w: ["Dumping factory waste in the river", "Cutting every tree on the riverbank", "Filling wetlands with trash"], why: "Wetlands work like sponges. They slow floods, clean water and give animals a home." },
    { b: "6", m: "forks", s: "6.3.1", q: "Which Oklahoma city grew up beside the Arkansas River?", a: "Tulsa", w: ["Lawton", "Guymon", "Ardmore"], why: "The Arkansas River flows through Tulsa and past Muskogee on its way to Arkansas." },
    { b: "6", m: "forks", s: "6.3.3", q: "Barges can travel from the Mississippi River up the Arkansas and Verdigris Rivers into Oklahoma. Where does that waterway end?", a: "The Port of Catoosa near Tulsa", w: ["Lake Texoma", "Oklahoma City", "The Panhandle"], why: "The McClellan-Kerr waterway lets barges carry wheat, steel and fertilizer between the Port of Catoosa and the Mississippi River." },
    { b: "6", m: "bend", s: "6.2.1", q: "St. Louis is just south of where the Missouri River joins which river?", a: "The Mississippi River", w: ["The Ohio River", "The Rio Grande", "The Colorado River"], why: "The Missouri flows into the Mississippi just north of St. Louis." },
    { b: "6", m: "bend", s: "6.3.4", q: "In the 1800s St. Louis was called the Gateway to the West because...", a: "settlers heading west bought supplies there and started up the Missouri River", w: ["it was the farthest west city in the world", "it had a giant gate in its walls", "it was the capital of the United States"], why: "Steamboats and wagon trains left St. Louis for the West, so it became a starting point for settlers." },
    { b: "6", m: "waters", s: "6.2.1", q: "The dark Rio Negro meets which river at Manaus?", a: "The Amazon (Solimões)", w: ["The Orinoco", "The Paraná", "The Mississippi"], why: "The black Rio Negro and the muddy Solimões flow side by side for miles before mixing into the Amazon." },
    { b: "6", m: "waters", s: "6.2.3", q: "Manaus became rich around 1900 by shipping which rainforest resource?", a: "Rubber", w: ["Gold", "Wheat", "Coal"], why: "Rubber came from the sap of rainforest trees. Boats carried it down the Amazon to the ocean." },
    /* 7th grade: Eastern Hemisphere */
    { b: "7", s: "7.5", q: "Why did early civilizations in Egypt, Mesopotamia, India and China begin in river valleys?", a: "Rivers gave water and rich soil for growing extra food", w: ["River valleys had no neighbors", "Deserts were too cold to live in", "Mountains were easier to farm"], why: "Extra food let some people become builders, traders and leaders instead of farmers, so cities grew." },
    { b: "7", s: "7.5", q: "Which ancient civilization grew up along the Indus River?", a: "The Indus Valley (Harappan) civilization", w: ["The Aztecs", "The Inca", "The Maya"], why: "Cities like Harappa and Mohenjo-daro grew on the Indus River in what is now Pakistan and India." },
    { b: "7", s: "7.3", q: "Why did the Nile's yearly flood help Egyptian farmers?", a: "It left a layer of rich silt on the fields", w: ["It washed all the soil away", "It made the river salty", "It froze the fields in winter"], why: "The flood carried mud from far upstream and spread it over the fields, making the soil fertile again every year." },
    { b: "7", s: "7.3", q: "After the Aswan High Dam was finished in 1970, Egyptian farmers had to buy more fertilizer. Why?", a: "The dam stopped the flood from bringing new silt", w: ["The dam made it rain more", "Farmers stopped growing crops", "The Nile began flowing south"], why: "The dam controls floods and makes electricity, but the silt now settles in the lake behind the dam instead of on the fields." },
    { b: "7", s: "7.3", q: "Mesopotamian farmers irrigated for centuries. What problem slowly hurt their fields?", a: "Salt built up in the soil", w: ["The soil froze", "Too many trees grew", "Volcanoes buried the fields"], why: "River water has a little salt in it. When canal water dries in the hot sun, the salt stays behind." },
    { b: "7", s: "7.3", q: "Irrigation means...", a: "bringing water to fields with canals or pipes", w: ["cutting down forests", "building walls against floods", "letting fields rest for a year"], why: "Irrigation lets farmers grow crops where there is not enough rain." },
    { b: "7", s: "7.3", q: "China's Three Gorges Dam on the Yangtze River was built mainly to...", a: "control floods and make electricity", w: ["make the river salty", "stop all ships", "drain the ocean"], why: "It is the world's biggest power plant. Its lake also flooded towns, so more than a million people had to move." },
    { b: "7", s: "7.2", q: "Mesopotamia means...", a: "land between the rivers", w: ["land of the pharaohs", "river of reeds", "mountain kingdom"], why: "Mesopotamia lies between the Tigris and Euphrates Rivers." },
    { b: "7", s: "7.2", q: "The Tigris and Euphrates Rivers flow mostly through which country today?", a: "Iraq", w: ["Egypt", "India", "China"], why: "Both rivers start in the mountains of Turkey and flow through Iraq to the Persian Gulf." },
    { b: "7", s: "7.2", q: "A delta is...", a: "land built from mud where a river spreads out into the sea", w: ["a high wall along a river", "the place where a river begins", "a waterfall"], why: "When a river slows down at the sea, it drops its mud and builds new land, often shaped like a triangle." },
    { b: "7", s: "7.4", q: "Where do most people in Egypt live?", a: "Along the Nile River and in its delta", w: ["Out in the Sahara Desert", "In the Red Sea mountains", "Spread evenly across the country"], why: "Almost all Egyptians live on the small strip of land watered by the Nile, because the rest is desert." },
    { b: "7", s: "7.4", q: "Population density is usually highest where there is...", a: "water, good farmland and jobs", w: ["desert and tall mountains", "the coldest weather", "no roads at all"], why: "People settle where they can get water, food and work." },
    { b: "7", s: "7.4", q: "People moving from the countryside to cities for jobs is called...", a: "urbanization", w: ["irrigation", "deforestation", "erosion"], why: "As cities offer more jobs, more people move to them and cities grow." },
    { b: "7", s: "7.8", q: "A town where two rivers meet often becomes a trade center because...", a: "boats from both rivers can meet there to trade", w: ["fewer people live there", "the water is too deep for boats", "roads cannot reach it"], why: "Goods from two river valleys pass through one spot, so markets and warehouses grow there." },
    { b: "7", s: "7.3", q: "Why do millions of farmers live on river deltas even though they flood?", a: "Delta soil is very rich and water is close for crops", w: ["Deltas are high and dry", "Deltas never get storms", "No one else wants the land"], why: "Deltas like the Nile's and the Ganges' grow huge amounts of food, so many people accept the flood risk." },
    { b: "7", m: "nile", s: "7.2", q: "Which city grew near the place where the Nile splits into its delta?", a: "Cairo", w: ["Alexandria", "Aswan", "Luxor"], why: "Cairo sits at the head of the delta, where the river divides into branches that flow to the sea." },
    { b: "7", m: "nile", s: "7.5", q: "Why was Memphis, near the head of the Nile delta, a good capital for ancient Egypt?", a: "Boats could reach both Upper and Lower Egypt from there", w: ["It was in the middle of the desert, far from the river", "It was on top of a mountain", "It was on an island in the sea"], why: "Memphis sat where Upper Egypt (the river valley) meets Lower Egypt (the delta), so a ruler there could reach both." },
    { b: "7", m: "meso", s: "7.3", q: "Baghdad was built where the Tigris and Euphrates come closest together. Why was that useful?", a: "Canals could link both rivers for water and trade", w: ["The rivers are saltiest there", "It is the highest mountain in Iraq", "Floods never reach that spot"], why: "Short canals between the two rivers carried water to fields and let boats move between them." },
    { b: "7", m: "meso", s: "7.5", q: "Which people built some of the first cities and one of the first writing systems in Mesopotamia?", a: "The Sumerians", w: ["The Romans", "The Vikings", "The Aztecs"], why: "The Sumerians built cities like Ur and Uruk and wrote in cuneiform on clay tablets." },
    { b: "7", m: "yangtze", s: "7.2", q: "Wuhan grew where the Han River joins which river?", a: "The Yangtze", w: ["The Nile", "The Ganges", "The Danube"], why: "Wuhan is at the confluence of the Han and the Yangtze, the longest river in Asia." },
    { b: "7", m: "yangtze", s: "7.4", q: "About how many people had to move because of the lake behind the Three Gorges Dam?", a: "More than 1 million", w: ["About 100", "About 5,000", "No one"], why: "The lake flooded towns and farms along the river, so more than a million people moved. This is an example of forced migration." }
  ];
  function questions(m, R) {
    var mine = Q.filter(function (q) { return q.m === m.id; }), gen = Q.filter(function (q) { return !q.m && q.b === m.band; });
    var sh = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    var out = sh(mine).slice(0, 2).concat(sh(gen).slice(0, 3));
    return sh(out);
  }

  var STR = { W: W, H: H, MAPS: MAPS, TYPES: TYPES, FACT: FACT, PROJECTS: PROJECTS, Q: Q, cell: cell, isNav: isNav, isRiv: isRiv, isWater: isWater, legal: legal, site: site, word: word, notes: notes,
    tname: tname, tdesc: tdesc, riverNear: riverNear, rng: rng, newTown: newTown, eff: eff, projectsFor: projectsFor, projById: projById, runEra: runEra, questionBonus: questionBonus, rank: rank,
    baseline: baseline, stars: stars, siteRank: siteRank, questions: questions };
  if (typeof module !== "undefined" && module.exports) module.exports = STR; else root.STR = STR;
})(typeof window !== "undefined" ? window : this);

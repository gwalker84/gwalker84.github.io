/* Nations of 1450, deeper rules: rulers, ideas, market prices, random events, beliefs, new islands. */
(function () {
  var D = window.N1450;

  /* Islands nobody lived on in 1450. Settling them makes a colony. */
  D.R.azores = ['Azores Islands', -27.0, 38.5, null, ['wheat', 'dye'], 1, 'Nine islands far out in the Atlantic. Nobody lived here before Portuguese settlers came in the 1430s and 1440s.'];
  D.R.saotome = ['São Tomé', 6.6, 0.3, null, ['sugar', 'fish'], 1, 'An island on the equator in the Gulf of Guinea. Nobody lived here until Portuguese ships came in the 1470s. Later, sugar was grown here by enslaved Africans.'];
  D.R.bermuda = ['Bermuda', -64.8, 32.3, null, ['fish', 'wood'], 1, 'Islands in the middle of the Atlantic that nobody lived on. Spanish sailors saw them in the early 1500s.'];
  D.R.mauritius = ['Mauritius', 57.5, -20.2, null, ['wood', 'fish'], 1, 'An island in the Indian Ocean that nobody lived on. Arab and Swahili sailors knew it, and it was home to the dodo.'];
  D.LANES.push(['lisbon', 'azores', 1, 1430], ['azores', 'madeira', 1], ['azores', 'bermuda', 2, 1505], ['bermuda', 'lucayan', 1], ['benin', 'saotome', 1, 1471], ['saotome', 'soyo', 1],
    ['kilwa', 'mauritius', 2], ['mauritius', 'cape', 2], ['mauritius', 'calicut', 2]);

  /* Rulers. [year they start, name]. Nations without a single ruler show who leads instead. */
  D.RULERS = {
    portugal: [[1438, 'King Afonso V'], [1481, 'King João II'], [1495, 'King Manuel I'], [1521, 'King João III']],
    castile: [[1406, 'King John II'], [1454, 'King Henry IV'], [1474, 'Queen Isabella I'], [1504, 'Queen Joanna, with regents'], [1516, 'King Charles I']],
    england: [[1422, 'King Henry VI'], [1461, 'King Edward IV'], [1483, 'King Richard III'], [1485, 'King Henry VII'], [1509, 'King Henry VIII']],
    france: [[1422, 'King Charles VII'], [1461, 'King Louis XI'], [1483, 'King Charles VIII'], [1498, 'King Louis XII'], [1515, 'King Francis I']],
    ottoman: [[1421, 'Sultan Murad II'], [1451, 'Sultan Mehmed II'], [1481, 'Sultan Bayezid II'], [1512, 'Sultan Selim I'], [1520, 'Sultan Suleiman I']],
    kongo: [[1450, 'A manikongo whose name is not recorded'], [1470, 'Nzinga a Nkuwu'], [1509, 'Afonso I (Mvemba a Nzinga)']],
    ming: [[1449, 'The Jingtai Emperor'], [1457, 'The Tianshun Emperor'], [1464, 'The Chenghua Emperor'], [1487, 'The Hongzhi Emperor'], [1505, 'The Zhengde Emperor'], [1521, 'The Jiajing Emperor']],
    mexica: [[1440, 'Moctezuma I'], [1469, 'Axayacatl'], [1481, 'Tizoc'], [1486, 'Ahuitzotl'], [1502, 'Moctezuma II'], [1520, 'Cuauhtémoc']],
    inca: [[1438, 'Pachacuti'], [1471, 'Topa Inca'], [1493, 'Huayna Capac'], [1527, 'Huáscar']]
  };
  D.LEADS = { mali: 'The mansa of Mali (few names from these years were written down)', haudenosaunee: 'The Grand Council of 50 chiefs, chosen by clan mothers', cherokee: 'Each town\'s council, meeting in its council house',
    caddo: 'The caddí (chief) and the xinesí (spiritual leader)', wichita: 'Village chiefs and councils', taino: 'The caciques (chiefs) of each chiefdom' };
  /* Big choices a new leader makes: [key, label, what it does] */
  D.FOCUS = [['trade', '🤝 Trade', 'Room for 1 more trade route'], ['learn', '📜 Learning', 'Knowledge +1 every 5 years'], ['defend', '🛡️ Defense', 'Strength +3'], ['farm', '🌾 Farming', 'Food +2 every 5 years'], ['people', '❤️ The people', 'Harmony +1 every 5 years']];

  /* Beliefs (shown on nation pages). */
  D.BELIEF = { portugal: 'Catholic Christianity', castile: 'Catholic Christianity', england: 'Catholic Christianity', france: 'Catholic Christianity', ottoman: 'Islam (Sunni), ruling many Christians and Jews too',
    mali: 'Islam at the court and in the trading cities, with older West African traditions in the villages', kongo: 'Kongo traditional beliefs. Christianity arrives with the Portuguese in 1491.', ming: 'Confucian teachings, Buddhism, Daoism and honoring ancestors',
    mexica: 'Mexica religion, with gods like Huitzilopochtli and Tlaloc', inca: 'Inca religion, honoring Inti the Sun and the mountains (apus)', haudenosaunee: 'Haudenosaunee spiritual traditions, giving thanks to the natural world',
    cherokee: 'Cherokee spiritual traditions', caddo: 'Caddo spiritual traditions, led by the xinesí', wichita: 'Wichita spiritual traditions', taino: 'Taíno spiritual traditions, with zemis (spirit beings)' };

  /* Ideas: [name, icon, branch, cost, needs (idea or 'nav1' etc.), what it does, fx] */
  D.IDEAS = {
    coast: ['Coastal sailing', '⛵', 'Sea', 4, null, 'Navigation level 1 (coasts and seas)', { nav: 1 }],
    ocean: ['Ocean sailing', '🌊', 'Sea', 9, 'coast', 'Navigation level 2 (open ocean). Caravel ships or an astrolabe make it cheaper.', { nav: 2 }],
    stars: ['Star navigation', '✨', 'Sea', 14, 'ocean', 'Navigation level 3 (any ocean), and ocean voyages almost never turn back', { nav: 3 }],
    yards: ['Shipyards', '⚓', 'Sea', 6, 'coast', 'Harbors give +1 more wealth, and building harbors costs less', {}],
    seatrade: ['Sea trade', '🚢', 'Sea', 8, 'yards', 'Room for 1 more trade route', { cap: 1 }],
    farm1: ['Better seeds and tools', '🌱', 'Land', 5, null, 'Food +1 in every region (Farming level 1)', { farming: 1 }],
    farm2: ['Expert farmers', '🌾', 'Land', 10, 'farm1', 'Food +1 more in every region (Farming level 2)', { farming: 2 }],
    stores: ['Storehouses', '🏺', 'Land', 6, 'farm1', 'Store up to 50 food instead of 30, and famines hurt less', {}],
    roads: ['Roads and bridges', '🛤️', 'Land', 8, null, 'Harmony +1 every 5 years, and your armies defend faster (strength +2)', { st: 2 }],
    gov1: ['Written laws', '📜', 'Government', 6, null, 'Harmony +10 now, and room for 1 more trade route (Government level 1)', { gov: 1 }],
    gov2: ['Skilled officials', '🏛️', 'Government', 12, 'gov1', 'One more order every turn (Government level 2)', { gov: 2 }],
    taxrec: ['Tax records', '🧾', 'Government', 8, 'gov1', 'Wealth from your regions +20%', {}],
    council: ['Councils and assemblies', '🗣️', 'Government', 7, null, 'One more envoy every turn, and other nations warm to you faster', {}],
    writing: ['Writing and records', '✍️', 'Learning', 4, null, 'Knowledge +1 every 5 years', { k: 1 }],
    scholars: ['Scholars and teachers', '🎓', 'Learning', 8, 'writing', 'Each school gives +1 more knowledge', {}],
    math: ['Mathematics and astronomy', '🔭', 'Learning', 10, 'writing', 'Knowledge +1 every 5 years, and navigation ideas cost 2 less', { k: 1 }],
    fairs: ['Markets and fairs', '🏪', 'Trade', 5, null, 'Room for 1 more trade route', { cap: 1 }],
    guilds: ['Merchant guilds', '🧵', 'Trade', 9, 'fairs', 'Each trade route earns +1 more wealth', {}],
    banking: ['Banking and credit', '🏦', 'Trade', 12, 'guilds', 'Wealth +10% every 5 years, and you can borrow 10 wealth when you need it', {}],
    walls: ['Fortifications', '🏰', 'Defense', 6, null, 'Every region defends better in sieges', {}],
    drill: ['Organized armies', '🚩', 'Defense', 8, null, 'Your regiments are stronger (strength +3) and cost less upkeep', { st: 3 }]
  };
  /* One idea that belongs to each nation. */
  D.NATIDEA = {
    portugal: ['Royal pilots and charts', '🗺️', 'Ocean voyages cost 1 less wealth and turn back less often'],
    castile: ['The Mesta sheep guild', '🐑', 'Wool earns more: wealth +2 every 5 years'],
    england: ['The wool and cloth trade', '🧵', 'Each trade route earns +1 more wealth'],
    france: ['A paid standing army', '⚜️', 'Strength +3, and regiments cost less upkeep'],
    ottoman: ['Bazaars and caravanserais', '🐪', 'Room for 1 more trade route, and routes over land earn +1'],
    mali: ['The griots\' memory', '🎶', 'Harmony +1 and knowledge +1 every 5 years'],
    kongo: ['The nzimbu shell treasury', '🐚', 'Wealth +2 every 5 years'],
    ming: ['The imperial exams', '📝', 'Knowledge +2 every 5 years'],
    mexica: ['Chinampa farming', '🌱', 'Food +2 every 5 years, and farm fields give +1 more'],
    inca: ['The Qhapaq Ñan and quipu', '🪢', 'Harmony +1 every 5 years, and joining neighbors cost less harmony'],
    haudenosaunee: ['The Great Law of Peace', '🪶', 'Alliances need only 45 friendship, and harmony +1 every 5 years'],
    cherokee: ['Town councils', '🏛️', 'Harmony +1 every 5 years, and one more envoy every turn'],
    caddo: ['The bois d\'arc bow trade', '🏹', 'Each trade route earns +1 more wealth'],
    wichita: ['The bison hunts', '🦬', 'Food +2 every 5 years, and strength +1'],
    taino: ['Great dugout canoes', '🛶', 'Sea travel: exploring by coast costs no food, and coastal navigation is free']
  };

  /* Market prices (wealth for each good). They change with history. */
  D.PRICE = { gold: 5, spices: 5, pepper: 5, silk: 4, porcelain: 4, ivory: 4, diamonds: 5, emeralds: 4, turquoise: 3, silver: 4, furs: 3, sugar: 3, cacao: 3, vanilla: 3, tea: 3, copper: 3, tin: 2,
    coffee: 2, cloth: 3, glass: 3, books: 3, swords: 3, horses: 3, iron: 2, wool: 2, wine: 2, olives: 2, salt: 2, dye: 2, leather: 2, kola: 2, ginseng: 3, paper: 2, wax: 2, shells: 2, obsidian: 2,
    pottery: 2, bows: 3, hides: 2, bison: 2, cane: 1, cotton: 2, 'llama wool': 2, brazilwood: 2, tobacco: 2, rice: 1, wheat: 1, maize: 1, beans: 1, squash: 1, potatoes: 1, quinoa: 1, cassava: 1, fish: 1, wood: 1, cattle: 2 };
  /* [epoch, good, change, news] epoch = (year - 1450) / 5 */
  D.PRICEFX = [[1, 'spices', 1, 'With the Ottomans holding Constantinople, spices cost more in Europe.'], [1, 'pepper', 1, ''], [5, 'sugar', 1, 'Sugar is in demand in Europe, and its price rises.'],
    [10, 'pepper', -1, 'Portuguese ships bring pepper straight from India. Its price in Europe begins to fall.'], [10, 'spices', -1, ''], [11, 'furs', 1, 'European hatmakers want beaver fur, and furs cost more.'],
    [12, 'cacao', 1, 'Chocolate becomes known outside the Americas, and cacao costs more.'], [13, 'gold', -1, 'Gold from the Americas floods into Spain, and gold is worth a little less.']];

  /* Random events. who: 'all', 'old', 'new', 'coast', 'crown' (a king or emperor), 'council'. o: choices [label, fx, message]. */
  D.EVENTS = [
    { id: 'harvest', who: 'all', i: '🌾', t: 'A great harvest', x: 'The weather was kind and the fields are full.', o: [['Store the extra food', { f: 6 }, 'The storehouses are full.'], ['Sell it to traders', { w: 4 }, 'Traders pay well.']] },
    { id: 'drought', who: 'all', i: '☀️', t: 'A dry year', x: 'Little rain falls and crops wither.', o: [['Share stored food fairly', { f: -4, hm: 4 }, 'No family is left out, and people trust their leaders.'], ['Ration food strictly', { f: -2, hm: -6 }, 'Food lasts longer, but people grumble.']] },
    { id: 'plague', who: 'old', i: '🦠', t: 'Plague returns', x: 'The plague, which struck Europe, Asia and Africa a hundred years ago, breaks out again in a city.', o: [['Close the city gates for 40 days', { w: -4, hm: -3 }, 'Trade stops for a while, but the sickness spreads less. (Quarantine comes from the Italian word for 40.)'], ['Keep the markets open', { pop: -10, hm: -6 }, 'Trade goes on, but the sickness spreads.']] },
    { id: 'comet', who: 'all', i: '☄️', t: 'A comet in the sky', x: 'A bright comet with a long tail crosses the night sky. People wonder what it means.', o: [['Ask scholars and sky-watchers to study it', { k: 2 }, 'They record its path. Today we know comets are balls of ice and dust orbiting the Sun.'], ['Hold ceremonies to calm the people', { hm: 4, f: -1 }, 'People feel calmer.']] },
    { id: 'scholars', who: 'all', i: '🎓', t: 'Visiting scholars', x: 'Learned travelers arrive and offer to teach.', o: [['Welcome them and pay for their work', { w: -3, k: 4 }, 'Your people learn new things.'], ['Thank them and let them move on', {}, 'They travel on.']] },
    { id: 'merchants', who: 'all', i: '💰', t: 'Merchants ask for lower tolls', x: 'Traders say your tolls are too high and threaten to go elsewhere.', o: [['Lower the tolls', { w: -2, cap: 0, rel: 5 }, 'More traders come, and neighbors are pleased.'], ['Keep the tolls', { w: 2, hm: -2 }, 'Money keeps coming, but merchants complain.']] },
    { id: 'fire', who: 'all', i: '🔥', t: 'Fire in the capital', x: 'A fire spreads through crowded wooden houses.', o: [['Rebuild with stone and wider streets', { w: -5, hm: 3 }, 'The new streets are safer.'], ['Rebuild quickly the old way', { w: -2, hm: -2 }, 'People have homes again fast.']] },
    { id: 'flood', who: 'all', i: '🌊', t: 'Flooding rivers', x: 'Spring floods cover fields near the river. The floods also leave rich new soil behind.', o: [['Build up the riverbanks', { w: -3, f: 2 }, 'The banks hold next time.'], ['Plant late in the fresh soil', { f: 3, hm: -2 }, 'A late but good harvest.']] },
    { id: 'raid', who: 'all', i: '🏹', t: 'Raiders on the border', x: 'Raiders steal from villages near your border.', o: [['Send defenders to the border', { w: -2, st: 1, hm: 2 }, 'The border is safe again.'], ['Pay them to go away', { w: -4 }, 'They leave, for now.']] },
    { id: 'roads', who: 'all', i: '🛣️', t: 'Bandits on the trade roads', x: 'Bandits are robbing traders on the roads.', o: [['Pay for guards along the roads', { w: -3, rel: 5 }, 'Traders feel safe again.'], ['Let traders protect themselves', { w: 1, hm: -3 }, 'Some traders stop coming.']] },
    { id: 'succession', who: 'crown', i: '👑', t: 'Who rules next?', x: 'Powerful families argue over who should rule after the current leader.', o: [['Name an heir in front of everyone', { hm: 5, w: -2 }, 'The question is settled peacefully.'], ['Let the families compete', { hm: -8, st: 1 }, 'Rivals gather supporters.']] },
    { id: 'council', who: 'council', i: '🔥', t: 'The council disagrees', x: 'Leaders in your council disagree about a hunting ground and trade with a neighbor.', o: [['Talk until everyone agrees', { hm: 6, k: 1 }, 'It takes many days, but everyone accepts the decision.'], ['Let the majority decide quickly', { hm: -3, w: 2 }, 'It is decided fast, but some feel unheard.']] },
    { id: 'hurricane', who: 'new', i: '🌀', t: 'A big storm', x: 'A powerful storm is coming from the sea.', coast: 1, o: [['Move people and food to high ground', { f: -2 }, 'The storm hits, but people and food are safe.'], ['Wait and see', { gamble: 1 }, '']] },
    { id: 'fish', who: 'coast', i: '🐟', t: 'The fish are running', x: 'Huge schools of fish fill the coastal waters.', o: [['Send every boat out', { f: 5 }, 'Drying racks fill with fish.'], ['Fish some, trade some', { f: 2, w: 2 }, 'Food and wealth both.']] },
    { id: 'shipwreck', who: 'coast', i: '⚓', t: 'A ship in trouble', x: 'Sailors from a faraway land are shipwrecked on your shore.', o: [['Rescue and help them home', { f: -1, rel: 10 }, 'Word of your kindness spreads to other nations.'], ['Keep what washes ashore', { w: 3, rel: -5 }, 'You gain some goods, but neighbors hear about it.']] },
    { id: 'festival', who: 'all', i: '🎉', t: 'Families ask for a celebration', x: 'It has been a hard few years. People ask for a celebration.', o: [['Hold a great feast', { f: -3, hm: 7 }, 'Songs and dances last for days.'], ['Save the food for later', { hm: -3 }, 'People are disappointed.']] },
    { id: 'artisans', who: 'all', i: '🏺', t: 'Skilled crafters', x: 'Skilled crafters want to open workshops in your capital.', o: [['Give them a place to work', { w: -2, dev: 1 }, 'Your capital grows busier and richer.'], ['Turn them away', {}, 'They go to a rival instead.']] },
    { id: 'migrants', who: 'all', i: '🧳', t: 'Newcomers ask to settle', x: 'Families from another land, pushed out by war and hunger, ask to settle in your lands.', o: [['Welcome them', { f: -2, dev: 1, hm: -1 }, 'They bring new skills. (Push and pull factors: war pushed them out, your peace pulled them in.)'], ['Send them away', { hm: 1 }, 'They move on.']] },
    { id: 'spy', who: 'all', i: '🕵️', t: 'A rival\'s secrets', x: 'A traveler offers to sell you a rival\'s plans.', o: [['Buy the information', { w: -3, k: 2 }, 'You learn useful things.'], ['Refuse', { hm: 1 }, 'Your leaders keep their honor.']] },
    { id: 'locusts', who: 'old', i: '🦗', t: 'Locusts', x: 'A huge swarm of locusts is eating the crops.', o: [['Gather everyone to drive them off', { f: -2, hm: 2 }, 'Some fields are saved.'], ['Buy food from neighbors', { w: -4 }, 'Nobody goes hungry.']] }
  ];
})();

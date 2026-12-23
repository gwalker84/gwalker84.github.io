/* Spiro Mound Traders: goods, trade partners, river routes, missions, questions and the Spiro Story.
   Places, goods and routes follow what archaeologists and the Caddo and Wichita nations have shared about Spiro (about AD 800 to 1450).
   The trader, the leaders and the conversations are made up for the game. */
(function () {
var G = {
  corn:   { i: '🌽', n: 'Corn', v: 2, d: 'Grown in fields along the river. Food for families and paddlers.' },
  pot:    { i: '🏺', n: 'Pottery', v: 3, d: 'Clay pots made by Spiro families.' },
  cloth:  { i: '🧵', n: 'Woven cloth', v: 4, d: 'Cloth woven from plant fibers, sometimes with feathers or rabbit fur.' },
  salt:   { i: '🧂', n: 'Salt', v: 4, d: 'Boiled from salt springs in the Red River and Ouachita country. Salt keeps meat from spoiling.' },
  wood:   { i: '🪵', n: "Bois d'arc wood", v: 4, d: "Strong, springy wood from trees that grow in the Red River country. The best wood for bows." },
  bow:    { i: '🏹', n: "Bois d'arc bow", v: 10, d: "A bow carved by Spiro craftworkers from bois d'arc wood. Wanted all across the Plains and beyond.", made: 'wood' },
  nova:   { i: '🪨', n: 'Novaculite', v: 3, d: 'Very hard stone from the Ouachita Mountains, used to make tools and to sharpen them.' },
  crys:   { i: '💎', n: 'Quartz crystal', v: 5, d: 'Clear crystals from the Ouachita Mountains.' },
  robe:   { i: '🦬', n: 'Bison robe', v: 6, d: 'A warm bison hide from the Southern Plains.' },
  flint:  { i: '🔺', n: 'Alibates flint', lc: 'Alibates flint', v: 5, d: 'Colorful flint from quarries along the Canadian River in the Texas Panhandle, traded across the Plains.' },
  hoe:    { i: '⛏️', n: 'Stone hoe', v: 6, d: 'Hoe blades of Mill Creek chert from quarries in southern Illinois. Farmers used them to work their fields.' },
  galena: { i: '🪙', n: 'Galena', v: 5, d: 'Shiny lead ore from Missouri, ground into white or silvery paint.' },
  shell:  { i: '🐚', n: 'Whelk shell', v: 6, d: 'Large lightning whelk shells from the Gulf of Mexico.' },
  cup:    { i: '🥣', n: 'Engraved shell cup', v: 16, d: 'A whelk shell cup that Spiro artists engraved with designs.', made: 'shell' },
  copper: { i: '🟠', n: 'Copper', v: 10, d: 'Pieces of pure copper from the Great Lakes and the Appalachian Mountains.' },
  plate:  { i: '🛡️', n: 'Copper plate', v: 22, d: 'Thin copper hammered flat and pressed into designs by Spiro craftworkers.', made: 'copper' },
  mica:   { i: '✨', n: 'Mica', v: 8, d: 'Thin, shiny sheets of mica from the southern Appalachian Mountains, cut into shapes.' },
  pearl:  { i: '🫧', n: 'Freshwater pearls', v: 8, d: 'Pearls from river mussels. Thousands of pearl beads were found at Spiro.' },
  obs:    { i: '⬛', n: 'Obsidian', v: 12, d: 'Black volcanic glass from far to the west, passed hand to hand across the Plains.' }
};
var ORDER = ['corn','pot','cloth','salt','wood','bow','nova','crys','robe','flint','hoe','galena','shell','cup','copper','plate','mica','pearl','obs'];
var RECIPES = [['wood','bow'],['shell','cup'],['copper','plate']];

/* map nodes [lon, lat] */
var N = {
  spiro: [-94.57, 35.31],
  rd1: [-94.62, 35.0], rd2: [-94.75, 34.6], rd3: [-94.55, 34.1], red: [-94.05, 33.62],
  oa1: [-94.2, 35.12], oa2: [-93.75, 34.85], oa3: [-93.3, 34.62], ouach: [-93.05, 34.5],
  canm: [-95.08, 35.46], cn1: [-95.9, 35.1], cn2: [-96.9, 35.0], cn3: [-97.6, 35.2], plains: [-98.6, 35.35],
  ak1: [-94.0, 35.45], ak2: [-93.1, 35.25], ak3: [-92.27, 34.75], ak4: [-92.0, 34.23], ak5: [-91.4, 33.95], akm: [-91.07, 33.78],
  md1: [-91.05, 33.3], md2: [-90.9, 32.35], md3: [-91.4, 31.56], md4: [-91.19, 30.45], md5: [-90.07, 29.95], pon: [-90.1, 30.2], pon2: [-89.6, 30.2], ms1: [-89.0, 30.35], ms2: [-88.1, 30.35], ms3: [-87.2, 30.33], gulf: [-86.6, 30.42],
  mu1: [-90.6, 34.4], mu2: [-90.05, 35.15], mu3: [-89.6, 36.0], mu4: [-89.53, 36.6], cairo: [-89.17, 37.0], mu5: [-89.5, 37.3], mu6: [-90.0, 38.0], mu7: [-90.2, 38.6], cahokia: [-90.06, 38.66],
  up1: [-90.18, 38.9], up2: [-91.35, 39.7], up3: [-91.39, 40.4], up4: [-90.58, 41.52], up5: [-90.66, 42.5], up6: [-91.15, 43.05], up7: [-91.25, 43.8], up8: [-92.53, 44.56], up9: [-92.8, 44.75], sc1: [-92.65, 45.4], sc2: [-92.6, 45.95], sc3: [-91.8, 46.4], ls1: [-91.6, 46.75], ls2: [-90.9, 46.9], ls3: [-90.2, 46.62], ls4: [-89.5, 46.85], ls5: [-88.9, 47.0], lakes: [-88.4, 47.2],
  oh1: [-88.6, 37.08], tn1: [-88.2, 36.6], tn2: [-88.05, 36.0], tn3: [-88.2, 35.2], tn4: [-87.7, 34.8], tn5: [-87.0, 34.62], tn6: [-86.3, 34.4], tn7: [-85.6, 34.85], tn8: [-85.3, 35.05], tn9: [-84.8, 35.45], tn10: [-84.3, 35.8], tn11: [-83.9, 35.96], tn12: [-83.6, 35.6], apps: [-83.35, 35.38]
};
var AKD = ['spiro','ak1','ak2','ak3','ak4','ak5','akm'], MUP = ['mu1','mu2','mu3','mu4','cairo'], MUP2 = ['mu5','mu6','mu7','cahokia'];

/* trade partners. L = seasons for the round trip. have: goods they trade away (how many per visit). want: goods they value most.
   rate: special rates for goods they have (Cahokia passes copper along from the north, so it costs more there). */
var P = {
  red: { n: 'Red River towns', i: '🏡', who: 'Caddoan farming towns', L: 1, path: ['spiro','rd1','rd2','rd3','red'], how: 'Up the Poteau River and over the Ouachita hills to the Red River',
    have: { wood: 8, salt: 6, pot: 4 }, want: ['cloth','cup','copper','robe','galena'],
    about: "Caddoan farming families live in towns along the Red River, south of Spiro. Bois d'arc trees grow in the river bottoms here, and families boil water from salt springs to make salt. They are close neighbors and relatives of the people of Spiro.",
    q: { q: "Bois d'arc wood from the Red River country was prized for making...", o: ['Bows', 'Canoes', 'Cooking pots', 'Fishing nets'], e: "Bois d'arc (also called Osage orange) is strong and springy. Many nations wanted bows made from it.", s: '6.2.3' } },
  ouach: { n: 'Ouachita Mountains', i: '⛰️', who: 'Mountain hamlets and stone quarries', L: 1, path: ['spiro','oa1','oa2','oa3','ouach'], how: 'Southeast up the valleys into the Ouachita Mountains',
    have: { nova: 8, crys: 5 }, want: ['corn','cloth','bow','robe','shell'],
    about: 'In the Ouachita Mountains of present-day Arkansas, people quarry novaculite, a stone so hard it can sharpen other tools, and collect clear quartz crystals. Mountain valleys have little flat farmland, so corn is welcome here.',
    q: { q: 'Novaculite is a very hard stone. People used it to...', o: ['Make tools and sharpen them', 'Build canoes', 'Weave cloth', 'Store water'], e: 'Novaculite from the Ouachita Mountains has been used for tools and sharpening stones for thousands of years.', s: '6.2.3' } },
  plains: { n: 'Washita River villages', i: '🌾', who: 'Southern Plains farmers and bison hunters', L: 1, path: ['spiro','canm','cn1','cn2','cn3','plains'], how: 'West up the Arkansas and Canadian rivers, then over the prairie',
    have: { robe: 8, flint: 6, obs: 1 }, want: ['bow','shell','cup','salt','cloth','pot'],
    about: 'Farming villages on the Southern Plains of western Oklahoma. Families grow corn in the river valleys and hunt bison on foot on the open grassland. Archaeologists think these villagers were ancestors of the Wichita. They trade with peoples farther west, so obsidian sometimes reaches them.',
    q: { q: 'Which animal gave Plains villagers robes, meat and tools?', o: ['Bison', 'Horses', 'Cattle', 'Sheep'], e: 'Bison. Horses did not come to the Plains until the Spanish brought them in the 1500s, so hunters went on foot.', s: '6.3.2' } },
  cahokia: { n: 'Cahokia', the: false, i: '🏛️', who: 'The largest Mississippian city', L: 2, path: AKD.concat(MUP, MUP2), how: 'Down the Arkansas River, then up the Mississippi River',
    have: { hoe: 6, galena: 5, pearl: 3, copper: 2 }, rate: { copper: 1.2 }, want: ['salt','bow','robe','cup','crys'],
    about: 'Cahokia, near present-day St. Louis, is the biggest mound city north of Mexico, with a giant earthen platform now called Monks Mound. Traders here pass along goods from every direction, including copper from the north, but they want something for their trouble, so copper costs more here.',
    q: { q: 'Cahokia sits near where the Mississippi River meets which other big river?', o: ['The Missouri River', 'The Rio Grande', 'The Red River', 'The Colorado River'], e: 'Cahokia is near the meeting of the Mississippi and Missouri rivers, where traders from many directions could meet.', s: '6.2.1' } },
  gulf: { n: 'Gulf Coast towns', i: '🌊', who: 'Coastal towns of present-day northwest Florida', L: 2, path: AKD.concat(['md1','md2','md3','md4','md5','pon','pon2','ms1','ms2','ms3','gulf']), how: 'Down the Arkansas and Mississippi rivers, then east along the Gulf coast',
    have: { shell: 12 }, want: ['robe','bow','hoe','galena','crys','copper'],
    about: 'Towns along the bays of the Gulf of Mexico gather big lightning whelk shells from the warm, shallow water. The shells travel up the rivers to mound towns far inland, where artists turn them into cups and ornaments.',
    q: { q: 'The Gulf Coast towns are beside which body of water?', o: ['The Gulf of Mexico', 'Lake Superior', 'The Pacific Ocean', 'Hudson Bay'], e: 'The Gulf of Mexico. Whelk shells from its shallow bays traveled hundreds of miles up the rivers to Spiro.', s: '6.2.1' } },
  apps: { n: 'Southern Appalachian towns', i: '🏔️', who: 'Mountain towns of the southern Appalachians', L: 3, path: AKD.concat(MUP, ['oh1','tn1','tn2','tn3','tn4','tn5','tn6','tn7','tn8','tn9','tn10','tn11','tn12','apps']), how: 'Down the Arkansas, up the Mississippi and Ohio, then up the long Tennessee River',
    have: { mica: 6, copper: 3, pearl: 5 }, want: ['shell','cup','salt','robe','flint'],
    about: 'Mound towns in the valleys of the southern Appalachian Mountains sit near the places where people dig mica and copper. River mussels in the Tennessee River give pearls.',
    q: { q: 'The southern Appalachians are...', o: ['Old, worn-down mountains in the eastern United States', 'Volcanoes in the Pacific', 'A desert in the Southwest', 'Islands in the Gulf of Mexico'], e: 'The Appalachian Mountains run through the eastern United States. They are very old and rounded by erosion.', s: '6.2.1' } },
  lakes: { n: 'Upper Great Lakes', i: '🛶', who: 'Fishing and copper-gathering peoples of Lake Superior', L: 3, north: true, path: AKD.concat(MUP, MUP2, ['up1','up2','up3','up4','up5','up6','up7','up8','up9','sc1','sc2','sc3','ls1','ls2','ls3','ls4','ls5','lakes']), how: 'Down the Arkansas, all the way up the Mississippi, then carry the canoe overland to Lake Superior',
    have: { copper: 10 }, want: ['corn','cloth','bow','shell','pot','robe'],
    about: 'Around Lake Superior, people find lumps of pure copper in the rocks and along the shores. Summers are short here, so corn from the south is welcome. In winter the lake freezes and snow closes the trails.',
    q: { q: 'Lake Superior is the largest of which group of lakes?', o: ['The Great Lakes', 'The Finger Lakes', 'The Salt Lakes', 'The Ozark Lakes'], e: 'Lake Superior is the largest of the five Great Lakes, and one of the largest lakes in the world.', s: '6.2.1' } }
};
P.red.pos = N.red; P.ouach.pos = N.ouach; P.plains.pos = N.plains; P.cahokia.pos = N.cahokia; P.gulf.pos = N.gulf; P.apps.pos = N.apps; P.lakes.pos = N.lakes;

var ALL = ['red','ouach','plains','cahokia','gulf','apps','lakes'];
var STD = { corn: 18, pot: 4, cloth: 4 };

/* questions: q, o (first one is right), e (explanation), s (standard) */
var M = [
  { id: 'm1', i: '🏹', t: 'First Trade', grade: 'Start here', season: 0, year: 1200, turns: 4, open: ['red','ouach'],
    store: { corn: 18, pot: 4, cloth: 4 }, goals: { bow: 3, salt: 2 },
    intro: "It is spring, about the year 1200. The leaders of Spiro ask you to take the community's canoe and trade for bois d'arc wood, so Spiro's craftworkers can make bows. The town also needs salt. There is no money: you trade goods for goods.",
    tip: "Take cloth and pottery to the Red River towns. Trade for bois d'arc wood and salt. Back home, put the wood in the workshop and the craftworkers make bows.",
    qs: [
      { q: 'Spiro was built beside which river?', o: ['The Arkansas River', 'The Mississippi River', 'The Rio Grande', 'The Ohio River'], e: 'Spiro sits on a bend of the Arkansas River in eastern Oklahoma, near the Arkansas state line.', s: '6.2.1' },
      { q: 'What is barter?', o: ['Trading goods for other goods without using money', 'Paying for goods with coins', 'Borrowing goods you must give back', 'A tax paid to leaders'], e: 'Barter means trading goods for goods. People at Spiro traded this way, often giving gifts first to build trust.', s: '6.3.9' },
      { q: "Why did Spiro traders travel to the Red River country for bois d'arc wood?", o: ["Bois d'arc trees grow there and not at Spiro", 'It was the only place with canoes', 'Spiro had too much wood already', 'The Red River towns had money'], e: 'Natural resources are found in certain places. Bois d\'arc trees grow in the Red River country, so people elsewhere traded for the wood.', s: '6.2.3' },
      { q: 'Which Oklahoma tribal nations are culturally affiliated with Spiro Mounds today?', o: ['Caddo Nation and Wichita and Affiliated Tribes', 'Cherokee Nation and Seminole Nation', 'Kiowa and Comanche', 'Osage and Kaw'], e: 'The Caddo Nation and the Wichita and Affiliated Tribes are culturally affiliated with Spiro.', s: '5.1' }
    ],
    real: 'Spiro sat in the Arkansas River valley between the forests of the Southeast and the grasslands of the Plains. Bows of bois d\'arc wood from the Red River country became famous trade goods. Centuries later, French traders still traded for them.' },
  { id: 'm2', i: '🐚', t: 'Shells from the Gulf', grade: '6th grade', season: 0, year: 1201, turns: 6, open: ['red','ouach','gulf'],
    store: { corn: 22, pot: 4, cloth: 4, salt: 2, wood: 2, bow: 1 }, goals: { cup: 5 },
    intro: 'Spiro\'s artists want lightning whelk shells from the Gulf of Mexico so they can engrave shell cups. The Gulf is far: down the Arkansas River, down the Mississippi, then along the coast. Going down the rivers is fast. Coming back up against the current is slow.',
    tip: 'The Gulf Coast towns want bows and bison robes. Make bows before you go. Big storms strike the Gulf in late summer and fall, so plan when you sail.',
    qs: [
      { q: 'Which way does the Arkansas River flow past Spiro?', o: ['Toward the southeast, to the Mississippi River', 'North, to Canada', 'West, to the Rocky Mountains', 'It does not flow'], e: 'The Arkansas River starts in the Rocky Mountains and flows east and southeast into the Mississippi River.', s: '6.2.1' },
      { q: 'Lightning whelk shells found at Spiro came from...', o: ['The Gulf of Mexico', 'The Great Lakes', 'The Rocky Mountains', 'The Pacific Ocean'], e: 'Whelk shells came from the shallow, warm waters of the Gulf of Mexico, hundreds of miles away.', s: '6.2.3' },
      { q: 'Spiro artists engraved raw shells into cups. This made each shell...', o: ['Worth more, because skilled work added value', 'Worth less', 'Heavier', 'Exactly the same'], e: 'Turning a raw material into a finished good adds value. A plain shell was worth about 6 in this game, an engraved cup about 16.', s: '6.3.8' },
      { q: 'Why were rivers so important for trade around the year 1200?', o: ['Canoes could carry heavy loads a long way, faster than people on foot', 'Horses pulled wagons along the rivers', 'Rivers had stores', 'Only rivers had towns'], e: 'Canoes carried heavy loads far. There were no horses or wheeled wagons in North America then.', s: '6.2.1' }
    ],
    real: 'Thousands of pieces of marine shell were found at Spiro, many engraved with designs. They show that goods moved along the rivers between the Gulf of Mexico and the heart of the continent.' },
  { id: 'm3', i: '🟠', t: 'Copper from the North', grade: '6th grade', season: 0, year: 1202, turns: 7, open: ['red','ouach','plains','cahokia','lakes'],
    store: { corn: 24, pot: 3, cloth: 4, salt: 4, bow: 3, cup: 1, robe: 2 }, goals: { plate: 3, hoe: 4 },
    intro: 'The leaders want copper plates and new stone hoes for the farmers. Copper comes from far to the north, around Lake Superior. You can buy it from traders at Cahokia, who pass it along, or make the long trip north yourself.',
    tip: 'Cahokia is closer and has hoes, but copper costs more there and they have little. Lake Superior has plenty of copper, but the trip takes three seasons and the lake is frozen in winter.',
    qs: [
      { q: 'Copper found at Spiro came from as far away as...', o: ['The Great Lakes', 'Europe', 'Mexico City', 'Hawaii'], e: 'Some copper at Spiro came from the Lake Superior area. Some came from the Appalachian Mountains.', s: '6.2.3' },
      { q: 'Cahokia was...', o: ['The largest Mississippian city, near present-day St. Louis', 'A Spanish fort', 'A town in western Oklahoma', 'An island in the Gulf of Mexico'], e: 'Cahokia was the largest city in North America north of Mexico around AD 1100.', s: '6.3.2' },
      { q: 'Copper cost more at Cahokia than at Lake Superior. Why?', o: ['The Cahokia traders had carried it a long way and wanted something for their work', 'Copper gets heavier as it travels', 'Lake Superior people did not like copper', 'Cahokia made the copper'], e: 'A trader in the middle (a middleman) adds the cost of the trip and the work. Going to the source can cost less, but it takes more time.', s: '6.3.9' },
      { q: 'Why could traders not reach Lake Superior in winter?', o: ['The far north is cold: the lake freezes and snow closes the trails', 'The lake dries up in winter', 'It was too hot', 'The Mississippi flows backward in winter'], e: 'Climate changes with latitude. Lake Superior is far north, with long, icy winters.', s: '6.2.2' }
    ],
    real: 'Embossed copper plates from Spiro are some of the finest copper art ever made in North America. Scientists have traced some Spiro copper to the Lake Superior region and some to the Appalachians.' },
  { id: 'm4', i: '🦬', t: 'Dry Year on the Plains', grade: '5th and 6th grade', season: 1, year: 1203, turns: 6, open: ['red','ouach','plains','cahokia'], drought: true,
    store: { corn: 16, pot: 4, cloth: 3, salt: 3, wood: 3, bow: 1 }, goals: { robe: 6, flint: 2 },
    intro: 'A drought has dried the fields. The harvest will be small, and families on the Plains are short of corn too. The leaders want bison robes for the coming winter and Alibates flint for tools, but no one at home can go hungry.',
    tip: 'In a drought corn is scarce, so the Plains villagers will give more for it. Trade wisely and keep enough corn for families. The Red River towns had more rain this year and have extra corn.',
    qs: [
      { q: 'In a drought, corn becomes scarce. What happens to how much people will trade for it?', o: ['It goes up', 'It goes down', 'It stays the same', 'Corn becomes worthless'], e: 'When something is scarce and people still need it, they will give more for it. This is supply and demand.', s: '6.3.9' },
      { q: 'Plains villagers on the Washita River farmed and also hunted...', o: ['Bison', 'Horses', 'Cattle', 'Sheep'], e: 'They hunted bison on foot. Horses came to the Plains only after the Spanish brought them in the 1500s.', s: '6.3.2' },
      { q: 'Alibates flint came from quarries along which river in the Texas Panhandle?', o: ['The Canadian River', 'The Ohio River', 'The Tennessee River', 'The Hudson River'], e: 'The Alibates flint quarries are on the Canadian River in the Texas Panhandle. People used them for more than 13,000 years.', s: '6.2.1' },
      { q: 'Spiro and the Plains villages traded corn, bows and robes because...', o: ['Each had things the other needed', 'A law made them trade', 'They had no farms of their own', 'They wanted money'], e: 'Places that trade depend on each other. This is called interdependence.', s: '6.5.3' }
    ],
    real: 'Tree rings show that long droughts struck parts of the Plains in the 1200s and 1400s. Droughts may be one reason people left the Spiro center by about 1450.' },
  { id: 'm5', i: '🔥', t: 'The Great Gathering', grade: '6th grade', season: 0, year: 1205, turns: 10, open: ALL,
    store: { corn: 24, pot: 4, cloth: 4, salt: 3, wood: 2, bow: 2, robe: 1 }, goals: { cup: 3, plate: 2, mica: 2, pearl: 3, robe: 3 },
    intro: 'Leaders from many towns will come to Spiro for a great gathering. Spiro wants to welcome them with fine shell cups, copper plates, shining mica, pearls and warm bison robes. You have ten seasons and every trade partner.',
    tip: 'Plan a loop: the Red River for wood, the Plains for robes, the Gulf for shells, and the far trips for copper, mica and pearls. Keep corn for the paddlers and for families.',
    qs: [
      { q: 'Mica at Spiro came from...', o: ['The southern Appalachian Mountains', 'The Gulf of Mexico', 'The Great Plains', 'The Sonoran Desert'], e: 'Mica came from the southern Appalachian Mountains, in present-day North Carolina and nearby.', s: '6.2.3' },
      { q: 'Spiro was a "gateway" between which two regions?', o: ['The Great Plains to the west and the Southeast woodlands to the east', 'Europe and Asia', 'Canada and Mexico City', 'The Pacific and the Atlantic'], e: 'Spiro sat where the forests of the Southeast meet the grasslands of the Plains, so goods from both met there.', s: '6.3.2' },
      { q: 'On a map, Cahokia is in which direction from Spiro?', o: ['Northeast', 'Southwest', 'Due south', 'Due west'], e: 'Cahokia is north (higher latitude) and east (smaller west longitude number) of Spiro, so it is northeast.', s: '6.1.2' },
      { q: 'In the 1930s, diggers broke into Craig Mound at Spiro to sell what they found. What did Oklahoma do?', o: ['Passed a law in 1935 to protect ancient sites', 'Built a mall on the site', 'Nothing', 'Sold the land to the diggers'], e: 'The damage at Spiro led Oklahoma to pass a law protecting ancient sites. Archaeologists then studied what was left.', s: '6.3.2' }
    ],
    real: 'People from many places came to Spiro. Objects there came from the Gulf, the Great Lakes, the Appalachians, the Plains and the far west, making Spiro one of the great trade centers of ancient North America.' }
];
var FREE = { id: 'free', i: '🗺️', t: 'Free Trade', grade: 'Any grade', season: 0, year: 1210, turns: 12, open: ALL, store: { corn: 22, pot: 4, cloth: 4, salt: 2, wood: 2 }, goals: {},
  intro: 'Twelve seasons and every trade partner. Build the richest storehouse you can for Spiro while keeping families fed and friends happy.',
  tip: 'Buy goods where they are common, carry them to people who want them, and turn raw materials into finished goods in the workshop.',
  qs: [], real: 'Spiro traders did not get rich in money, because there was no money. Goods built friendships, honored leaders and were used in ceremonies.' };

var BOOK = [
  ['🏞️', 'A town on the Arkansas River', 'From about AD 800 to 1450, people lived on a bend of the Arkansas River in what is now Le Flore County, Oklahoma, near the town of Spiro. They spoke Caddoan languages. The Caddo Nation and the Wichita and Affiliated Tribes are culturally affiliated with Spiro today.'],
  ['⛰️', 'The mounds', 'People built twelve earthen mounds at Spiro by carrying soil in baskets, load after load. Some mounds were platforms for important buildings. Others, like Craig Mound, held the burials of important people along with treasured objects.'],
  ['🌽', 'Farmers of the valley', 'Most families lived on small farms and in villages up and down the river valley. They grew corn, beans and squash with stone hoes, fished, and hunted deer. The mound center was where people gathered for ceremonies, for leaders\' business and for trade.'],
  ['🛶', 'A giant trade network', 'Objects found at Spiro came from the Gulf of Mexico, the Great Lakes, the Appalachian Mountains, the Plains and the far west. There was no money. People bartered and gave gifts, and many goods passed from hand to hand through many towns before reaching Spiro.'],
  ['🏛️', 'The Mississippian world', 'Spiro was part of the Mississippian world: towns with mounds and plazas along the rivers of the Southeast and Midwest, such as Cahokia in Illinois, Moundville in Alabama and Etowah in Georgia. Art styles and ideas spread from town to town along the trade routes.'],
  ['🐚', 'Art at Spiro', 'Spiro artists engraved shell cups and pendants, pressed designs into copper plates, carved stone and wood, and wove cloth. The designs show people, birds, snakes and other images connected to their beliefs. These works are some of the most important Native American art ever found.'],
  ['🍂', 'People move on', 'By about 1450, people stopped using Spiro as a center. Droughts and changes across the region may be part of the reason. The people did not disappear: their descendants continued as Caddo and Wichita peoples.'],
  ['⚠️', 'Damaged, then protected', 'From 1933 to 1935, a company dug into Craig Mound looking for objects to sell. They destroyed much of it, and Spiro objects were scattered to collectors and museums around the world. In 1935 Oklahoma passed a law to protect ancient sites, and University of Oklahoma archaeologists studied what was left. Today the Spiro Mounds Archaeological Center protects the site.'],
  ['🤝', 'Showing respect', 'In this game you play a trader. The trader and the conversations are made up, but the places, goods and routes come from what archaeologists and tribal nations have learned. Spiro is an important place to the Caddo and Wichita peoples. If you visit, stay on the trails and leave everything as you find it.']
];

window.SPD = { G: G, ORDER: ORDER, RECIPES: RECIPES, N: N, P: P, ALL: ALL, M: M, FREE: FREE, BOOK: BOOK, STD: STD };
})();

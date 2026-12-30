/* Nations of 1450: world data (nations, regions, routes, goods that spread, buildings, learning).
   Map: equirectangular, x = (lon + 130) * 4, y = (66 - lat) * 4 (map is 1140 x 444). */
window.N1450 = (function () {
  var XY = function (lon, lat) { return [Math.round((lon + 130) * 40) / 10, Math.round((66 - lat) * 40) / 10]; };

  /* Playable nations. h: 'old' (Europe, Africa, Asia) or 'new' (the Americas). nav: how far its people can travel by water (0 rivers and lakes, 1 coasts, 2 open ocean, 3 any ocean). */
  var NATIONS = {
    portugal: { wh: 'Atlantic coast of Europe', n: 'Kingdom of Portugal', s: 'Portugal', i: '⛵', col: '#2f6fde', h: 'old', grp: 'Europe', play: 1, nav: 1, w: 6, f: 6, k: 4, hm: 60, st: 4,
      gov: 'Monarchy. King Afonso V rules, and his uncle, Prince Henry, pays for voyages down the coast of Africa.',
      about: 'A small kingdom on the Atlantic edge of Europe. Its sailors know the winds and currents off Africa better than anyone, and they are looking for a sea road to the gold of West Africa and the spices of Asia.',
      goals: [['reachIndian', 'Reach the Indian Ocean by sea (Kilwa or Calicut)'], ['routes4', 'Have 4 trade routes at once'], ['getSpice', 'Get pepper or other spices through trade']],
      today: 'Portugal is a democracy today. More than 250 million people speak Portuguese, most of them in Brazil.',
      real: 'Bartolomeu Dias sailed around the southern tip of Africa in 1488. Vasco da Gama reached India in 1498, and Pedro Álvares Cabral reached Brazil in 1500. Portugal also began the Atlantic slave trade, forcing Africans onto ships.' },
    castile: { wh: 'Spain', n: 'Crown of Castile', s: 'Castile', i: '🏰', col: '#c9332b', h: 'old', grp: 'Europe', play: 1, nav: 1, w: 7, f: 6, k: 3, hm: 50, st: 6,
      gov: 'Monarchy. King John II rules now. In 1474 Isabella I becomes queen, and she rules together with her husband, Ferdinand of Aragon.',
      about: 'The biggest kingdom in Spain. Its sheep produce famous wool, its ports at Seville look out on the Atlantic, and it is fighting to take the last Muslim kingdom in Spain, Granada.',
      goals: [['crossAtlantic', 'Cross the Atlantic and meet a nation of the Americas'], ['harmony60', 'End the game with harmony of 60 or more'], ['know30', 'Earn 30 knowledge in all (universities like Salamanca)']],
      today: 'Spain is a democracy with a king. More than 480 million people speak Spanish as their first language.',
      real: 'Castile and Aragon joined when Isabella and Ferdinand ruled together. In 1492 they took Granada, and Christopher Columbus, sailing for Castile, reached the Caribbean. Hernán Cortés, with tens of thousands of Indigenous allies, took Tenochtitlan in 1521.' },
    england: { wh: 'British Isles', n: 'Kingdom of England', s: 'England', i: '🛡️', col: '#b03a5b', h: 'old', grp: 'Europe', play: 1, nav: 1, w: 6, f: 6, k: 3, hm: 45, st: 5,
      gov: 'Monarchy. King Henry VI rules, and powerful nobles argue over who should really be in charge.',
      about: 'An island kingdom that sells wool and woolen cloth all over Europe. It is losing the Hundred Years\' War with France, and its fishermen from Bristol sail far into the North Atlantic.',
      goals: [['reachNA', 'Reach North America by sea'], ['routes3', 'Have 3 trade routes at once'], ['harmony60', 'End the game with harmony of 60 or more']],
      today: 'The United Kingdom is a democracy with a king. English is spoken by more than a billion people around the world.',
      real: 'England lost the Hundred Years\' War in 1453 and then fought a civil war called the Wars of the Roses (1455 to 1487). John Cabot sailed from Bristol to North America in 1497.' },
    france: { wh: 'Western Europe', n: 'Kingdom of France', s: 'France', i: '⚜️', col: '#3a4fb0', h: 'old', grp: 'Europe', play: 1, nav: 1, w: 7, f: 8, k: 3, hm: 50, st: 6,
      gov: 'Monarchy. King Charles VII rules and is winning back land from England.',
      about: 'The country with the most people in western Europe. Its farms grow lots of wheat, and its cities make cloth. It is close to winning the Hundred Years\' War.',
      goals: [['routes4', 'Have 4 trade routes at once'], ['know30', 'Earn 30 knowledge in all'], ['harmony60', 'End the game with harmony of 60 or more']],
      today: 'France is a democracy today, and French is spoken on five continents.',
      real: 'France won the Hundred Years\' War in 1453. Jacques Cartier sailed up the St. Lawrence River in 1534 and 1535 and met the St. Lawrence Iroquoian towns of Stadacona and Hochelaga.' },
    ottoman: { wh: 'Southeast Europe and Anatolia', n: 'Ottoman Empire', s: 'Ottomans', i: '🌙', col: '#1f8a4c', h: 'old', grp: 'Asia', play: 1, nav: 1, w: 7, f: 7, k: 4, hm: 55, st: 8,
      gov: 'Sultanate. Sultan Murad II rules from Edirne. In 1451 his son Mehmed II takes over.',
      about: 'A fast-growing empire that sits where Europe meets Asia. It controls roads that silk and spices travel on, and it surrounds the old city of Constantinople.',
      goals: [['ownConst', 'Hold Constantinople'], ['routes4', 'Have 4 trade routes at once'], ['know30', 'Earn 30 knowledge in all']],
      today: 'Türkiye (Turkey) is a republic today. Istanbul, the old Constantinople, is its biggest city.',
      real: 'Mehmed II captured Constantinople in 1453, renamed it Istanbul and made it his capital. He brought merchants and families of many faiths to live there. The Ottomans took Egypt in 1517.' },
    mali: { wh: 'West Africa, upper Niger River', n: 'Mali Empire', s: 'Mali', i: '🦁', col: '#d08a12', h: 'old', grp: 'Africa', play: 1, nav: 0, w: 8, f: 6, k: 4, hm: 45, st: 5,
      gov: 'Empire ruled by a mansa (king). Muslim scholars and traders serve at court, and griots keep the history.',
      about: 'An old, rich empire along the Niger River, famous for its gold. It is smaller than in the days of Mansa Musa, and a rival, Songhai, is growing to the east.',
      goals: [['routes3', 'Keep 3 trade routes going (the gold and salt trade)'], ['know25', 'Earn 25 knowledge in all'], ['keepAll', 'Keep every region you started with']],
      today: 'Mali is a country today. Griots still sing the story of Sundiata, who founded the Mali Empire.',
      real: 'Mali grew smaller as the Songhai Empire rose. Sunni Ali of Songhai took Timbuktu in 1468 and Djenné in 1473. Portuguese ships began trading on the Gambia River in the 1450s.' },
    kongo: { wh: 'Central Africa, Congo River', n: 'Kingdom of Kongo', s: 'Kongo', i: '🐘', col: '#8a4b2a', h: 'old', grp: 'Africa', play: 1, nav: 0, w: 5, f: 7, k: 3, hm: 60, st: 5,
      gov: 'Kingdom ruled by the manikongo (king), chosen from royal families, with governors for each province.',
      about: 'A strong kingdom near the mouth of the Congo River. Its people weave fine cloth from raffia palm, work copper and iron, and use nzimbu shells as money.',
      goals: [['routes3', 'Have 3 trade routes at once'], ['newCrop', 'Grow a new crop from far away'], ['keepAll', 'Keep every region you started with']],
      today: 'The old capital, Mbanza Kongo in Angola, is a UNESCO World Heritage Site. Millions of people speak Kikongo today.',
      real: 'Diogo Cão reached Kongo in 1483. Kongo\'s king became a Christian in 1491. His son, King Afonso I, wrote letters to Portugal\'s king in 1526 protesting the slave trade that was taking his people.' },
    ming: { wh: 'East Asia', n: 'Ming China', s: 'Ming', i: '🐉', col: '#c8202f', h: 'old', grp: 'Asia', play: 1, nav: 2, w: 10, f: 10, k: 6, hm: 60, st: 9, banned: 1,
      gov: 'Empire ruled by an emperor, with scholar-officials who pass hard exams to get their jobs.',
      about: 'The largest economy in the world, famous for silk, porcelain and tea. Twenty years ago, Admiral Zheng He\'s treasure fleets sailed as far as East Africa. Now the court has stopped the voyages.',
      goals: [['harmony70', 'End the game with harmony of 70 or more'], ['know40', 'Earn 40 knowledge in all'], ['routes3', 'Have 3 trade routes at once']],
      today: 'China has the second-most people of any country. Much of the Great Wall that people visit today was rebuilt by the Ming.',
      real: 'After Zheng He\'s last voyage (1431 to 1433), the Ming stopped the treasure fleets and limited trade by sea. They rebuilt much of the Great Wall. Portuguese ships reached China in 1513.' },

    mexica: { wh: 'Valley of Mexico', n: 'Mexica (Aztec) Triple Alliance', s: 'Mexica', i: '🦅', col: '#0f8f7a', h: 'new', grp: 'The Americas', play: 1, nav: 0, w: 7, f: 5, k: 4, hm: 50, st: 8,
      gov: 'An alliance of three city-states, Tenochtitlan, Texcoco and Tlacopan, led by a huey tlatoani (great speaker). Moctezuma I rules now.',
      about: 'A powerful alliance in the Valley of Mexico. Its capital, Tenochtitlan, stands on an island in Lake Texcoco and grows food on chinampas. Conquered peoples pay it tribute in cotton, cacao and feathers.',
      goals: [['keepCap', 'Keep Tenochtitlan'], ['harmony50', 'End the game with harmony of 50 or more'], ['ally1', 'Have an alliance with another nation']],
      today: 'About 1.6 million people in Mexico speak Nahuatl, the Mexica language. Chocolate, tomato and avocado all come from Nahuatl words.',
      real: 'Hernán Cortés arrived in 1519. With tens of thousands of Indigenous allies, above all Tlaxcala, and with smallpox spreading, the Spanish took Tenochtitlan in 1521. Mexico City was built on top of it.' },
    inca: { wh: 'Andes Mountains, South America', n: 'Inca Empire (Tawantinsuyu)', s: 'Inca', i: '☀️', col: '#d9a400', h: 'new', grp: 'The Americas', play: 1, nav: 0, w: 5, f: 7, k: 4, hm: 60, st: 8,
      gov: 'Empire ruled by the Sapa Inca from Cusco. People paid taxes in work (mit\'a) instead of money, and runners called chaskis carried messages on the roads.',
      about: 'A young empire high in the Andes Mountains. Its ruler, Pachacuti, is growing it fast. Farmers cut terraces into the mountains, herd llamas and alpacas, and grow many kinds of potatoes. Records are kept on knotted cords called quipu.',
      goals: [['regions4', 'Grow to 4 regions or more'], ['harmony60', 'End the game with harmony of 60 or more'], ['know25', 'Earn 25 knowledge in all']],
      today: 'About 8 to 10 million people speak Quechua, the Inca language, mostly in Peru, Bolivia and Ecuador.',
      real: 'The Inca built the biggest empire in the Americas. Smallpox arrived about 1525, before the Spanish did, and a civil war followed. Francisco Pizarro captured the ruler Atahualpa in 1532.' },
    haudenosaunee: { wh: 'Northeast woodlands (New York)', n: 'Haudenosaunee Confederacy (Five Nations)', s: 'Haudenosaunee', i: '🌲', col: '#5a7d2a', h: 'new', grp: 'The Americas', play: 1, nav: 0, w: 4, f: 7, k: 3, hm: 70, st: 6,
      gov: 'A confederacy of five nations, the Mohawk, Oneida, Onondaga, Cayuga and Seneca, joined by the Great Law of Peace. Clan mothers choose the chiefs and can remove them.',
      about: 'The People of the Longhouse live in the forests south of Lake Ontario. They grow the Three Sisters (corn, beans and squash), hunt and fish, and settle disagreements in a shared council. Historians debate exactly when the Confederacy formed. Many say by the 1400s.',
      goals: [['harmony70', 'Keep the Great Peace: harmony of 70 or more at the end'], ['ally2', 'Have alliances with 2 nations'], ['routes3', 'Have 3 trade routes at once']],
      today: 'The Onondaga Nation keeps the central fire of the Confederacy near Syracuse, New York. The Seneca-Cayuga Nation has its headquarters in Grove, Oklahoma.',
      real: 'The Great Law of Peace kept the Five Nations united for centuries. In the 1600s they traded furs with Dutch and French newcomers. The Tuscarora joined in the 1720s, making Six Nations.' },
    cherokee: { wh: 'Southern Appalachian Mountains', n: 'Cherokee (Ani-Yunwiya)', s: 'Cherokee', i: '🦌', col: '#9c5a1c', h: 'new', grp: 'The Americas', play: 1, nav: 0, w: 4, f: 7, k: 3, hm: 65, st: 5,
      gov: 'Independent towns in the southern Appalachian Mountains. Each town governs itself in its council house.',
      about: 'The ancestors of today\'s Cherokee live in river valleys in the mountains. They grow corn, beans and squash, hunt deer, weave baskets from river cane, and trade along paths that link them to the Mississippian towns of the Southeast.',
      goals: [['keepAll', 'Keep every town region you started with'], ['routes3', 'Have 3 trade routes at once'], ['newCrop', 'Grow a new crop from far away']],
      today: 'The Cherokee Nation, based in Tahlequah, Oklahoma, is the largest tribal nation in the United States. The United Keetoowah Band is also in Tahlequah, and the Eastern Band of Cherokee Indians owns the Kituwah mound in North Carolina.',
      real: 'Hernando de Soto\'s army passed through Cherokee country in 1540. Much later, in the 1820s, Sequoyah created the Cherokee syllabary, and in 1838 and 1839 the United States forced most Cherokee west on the Trail of Tears.' },
    caddo: { wh: 'Red River, east Texas and eastern Oklahoma', n: 'Caddo (Hasinai and Kadohadacho)', s: 'Caddo', i: '🏺', col: '#7b3fa0', h: 'new', grp: 'The Americas', play: 1, nav: 0, w: 5, f: 7, k: 3, hm: 60, st: 5,
      gov: 'Confederacies of farming towns. Each is led by a caddí (chief), and the Hasinai also have a spiritual leader called the xinesí.',
      about: 'Caddo farmers live along the Red River and in the forests of what is now east Texas, Arkansas, Louisiana and southeastern Oklahoma. They make beautiful pottery and bows of bois d\'arc (Osage orange) wood that people trade for far and wide. Spiro Mounds in eastern Oklahoma was a great Caddoan trade center.',
      goals: [['routes3', 'Trade with 3 nations at once'], ['keepAll', 'Keep every region you started with'], ['harmony60', 'End the game with harmony of 60 or more']],
      today: 'The Caddo Nation has its headquarters in Binger, Oklahoma. The name Texas comes from the Caddo word taysha, which means friend.',
      real: 'Hernando de Soto\'s army, led by Luis de Moscoso after de Soto died, reached Caddo country in 1542. Spanish and French traders and missions came in the 1600s and 1700s.' },
    wichita: { wh: 'Southern Plains, Kansas and Oklahoma', n: 'Wichita (Kitikiti\'sh)', s: 'Wichita', i: '🦬', col: '#b8571f', h: 'new', grp: 'The Americas', play: 1, nav: 0, w: 4, f: 7, k: 3, hm: 60, st: 5,
      gov: 'Independent farming villages on the southern Plains, each led by its own chiefs and council.',
      about: 'The ancestors of today\'s Wichita live in villages of tall grass houses in what is now Kansas and Oklahoma. They grow corn, beans and squash by the rivers and hunt bison on the Plains, then trade bison hides with the Pueblo peoples to the west.',
      goals: [['tradePueblo', 'Trade with the Pueblo peoples'], ['routes3', 'Have 3 trade routes at once'], ['keepAll', 'Keep every village region you started with']],
      today: 'The Wichita and Affiliated Tribes have their headquarters in Anadarko, Oklahoma. The city of Wichita, Kansas, is named for them.',
      real: 'In 1541 Francisco Vázquez de Coronado reached the grass-house villages the Spanish called Quivira, looking for gold. He found farmers and bison hunters instead.' },
    taino: { wh: 'Caribbean islands', n: 'Taíno chiefdoms', s: 'Taíno', i: '🛶', col: '#1f8fbf', h: 'new', grp: 'The Americas', play: 1, nav: 1, w: 4, f: 7, k: 3, hm: 65, st: 4,
      gov: 'Chiefdoms (cacicazgos), each led by a cacique. Some caciques were women, like Anacaona of Xaraguá.',
      about: 'Island peoples of the Caribbean. They grow cassava, sweet potatoes, cotton and tobacco on raised mounds called conucos, fish from big dugout canoes, and play a ball game in stone-lined courts.',
      goals: [['keep3', 'Keep 3 or more of your islands'], ['harmony50', 'End the game with harmony of 50 or more'], ['ally1', 'Have an alliance with another nation']],
      today: 'Taíno words like canoe, hammock, hurricane and barbecue are in English today. Many people in Puerto Rico, Cuba and the Dominican Republic have Taíno ancestors.',
      real: 'Columbus landed in the Lucayan Islands (Bahamas) in 1492. Forced labor, war and disease killed most Taíno people within a few decades, but Taíno families, words and foods lived on.' }
  };

  /* Other peoples and states. They trade, make friends and can be met, but you do not play them. */
  var MINORS = {
    byzantium: ['Byzantine Empire', '🏛️', 3, 'old'], granada: ['Emirate of Granada', '🕌', 3, 'old'], venice: ['Republic of Venice', '🚣', 5, 'old'],
    mamluk: ['Mamluk Sultanate (Egypt)', '🐪', 8, 'old'], morocco: ['Morocco (Wattasid sultans)', '🏜️', 5, 'old'], songhai: ['Songhai Empire', '🛶', 6, 'old'],
    benin: ['Kingdom of Benin', '🗿', 6, 'old'], akan: ['Akan states (Gold Coast)', '🥇', 4, 'old'], kilwa: ['Kilwa Sultanate (Swahili coast)', '⛵', 4, 'old'],
    mutapa: ['Kingdom of Mutapa', '🪙', 5, 'old'], ethiopia: ['Ethiopian Empire', '⛪', 6, 'old'], vijay: ['Vijayanagara Empire', '🐘', 8, 'old'],
    calicut: ['Calicut (the Zamorin\'s city)', '🌶️', 4, 'old'], malacca: ['Malacca Sultanate', '⚓', 4, 'old'], joseon: ['Joseon Korea', '📖', 6, 'old'],
    japan: ['Japan (Ashikaga shoguns)', '🗾', 6, 'old'], muscovy: ['Grand Duchy of Moscow', '🐻', 5, 'old'], timurid: ['Timurid Samarkand', '🕌', 5, 'old'],
    guanche: ['Guanche peoples (Canary Islands)', '🏝️', 3, 'old'], khoekhoe: ['Khoekhoe peoples', '🐄', 3, 'old'],
    purepecha: ['Purépecha (Tarascan) State', '🔶', 6, 'new'], tlaxcala: ['Tlaxcala', '🌽', 5, 'new'], totonac: ['Totonac peoples', '🌼', 3, 'new'],
    maya: ['Maya kingdoms (Yucatán)', '🛕', 4, 'new'], chimor: ['Kingdom of Chimor', '🐚', 4, 'new'], quitu: ['Quitu-Cara peoples', '⛰️', 4, 'new'],
    muisca: ['Muisca Confederation', '💎', 4, 'new'], mapuche: ['Mapuche', '🌳', 6, 'new'], tupi: ['Tupinambá (Tupi peoples)', '🦜', 4, 'new'],
    pueblo: ['Pueblo peoples', '🏘️', 4, 'new'], coosa: ['Coosa (Mississippian chiefdom)', '⛰️', 5, 'new'], calusa: ['Calusa', '🐚', 4, 'new'],
    chesapeake: ['Algonquian peoples of the Chesapeake', '🦀', 4, 'new'], wendat: ['Wendat (Huron) Confederacy', '🦝', 5, 'new'], mikmaq: ["Mi'kmaq", '🐟', 3, 'new']
  };

  /* Regions: [name, lon, lat, owner, goods, coastal, fact] */
  var R = {
    lisbon: ['Lisbon', -9.14, 38.72, 'portugal', ['fish', 'salt'], 1, 'Portugal\'s busiest port, at the mouth of the Tagus River.'],
    madeira: ['Madeira Islands', -16.9, 32.75, 'portugal', ['wood', 'wheat'], 1, 'Nobody lived here before Portuguese settlers came in the 1420s. Madeira means wood.'],
    seville: ['Seville', -5.98, 37.39, 'castile', ['wool', 'olives'], 1, 'A river port near the Atlantic. Later, all Spanish ships to the Americas had to leave from here.'],
    toledo: ['Toledo', -4.02, 39.86, 'castile', ['wool', 'iron'], 0, 'An old city in the middle of Spain, famous for steel swords and for scholars who translated Arabic books.'],
    london: ['London', -0.13, 51.5, 'england', ['wool', 'cloth'], 1, 'England\'s largest city, on the River Thames.'],
    bristol: ['Bristol', -2.6, 51.45, 'england', ['fish', 'wool'], 1, 'A port whose fishermen sailed far into the North Atlantic. John Cabot sailed from here in 1497.'],
    bordeaux: ['Bordeaux', -0.58, 44.84, 'england', ['wine', 'salt'], 1, 'England has ruled this wine region for 300 years, but France is about to win it back.'],
    paris: ['Paris', 2.35, 48.86, 'france', ['wheat', 'cloth'], 0, 'The biggest city in western Europe, on the Seine River.'],
    lyon: ['Lyon', 4.84, 45.76, 'france', ['wheat', 'silk'], 0, 'A river city of fairs and bankers. It starts making silk cloth in the 1460s.'],
    edirne: ['Edirne', 26.56, 41.68, 'ottoman', ['wheat', 'horses'], 0, 'The Ottoman capital in 1450.'],
    anatolia: ['Anatolia (Bursa)', 31.5, 39.5, 'ottoman', ['silk', 'wheat'], 1, 'Bursa, the first Ottoman capital, is a great market for silk from Persia.'],
    constantinople: ['Constantinople', 28.98, 41.01, 'byzantium', ['books', 'fish'], 1, 'An ancient city that guards the strait between Europe and Asia. All that is left of the Byzantine Empire.'],
    niani: ['Niani (capital)', -8.35, 11.37, 'mali', ['gold', 'cotton'], 0, 'Mali\'s capital, near the goldfields of the upper Niger. Historians still debate exactly where it stood.'],
    djenne: ['Djenné', -4.55, 13.9, 'mali', ['rice', 'cloth'], 0, 'A trading city on the Niger floodplain, famous for its great mud-brick mosque.'],
    gambia: ['Gambia River', -15.6, 13.45, 'mali', ['salt', 'fish'], 1, 'Mali\'s western edge, where the Gambia River meets the Atlantic.'],
    mbanza: ['Mbanza Kongo', 14.24, -6.27, 'kongo', ['cloth', 'copper'], 0, 'The royal capital, on a hill above the Congo River valley.'],
    soyo: ['Soyo', 12.37, -6.13, 'kongo', ['shells', 'fish'], 1, 'A coastal province at the mouth of the Congo River.'],
    beijing: ['Beijing', 116.4, 39.9, 'ming', ['silk', 'tea'], 0, 'The capital, with the Forbidden City at its center.'],
    nanjing: ['Nanjing', 118.8, 32.06, 'ming', ['silk', 'porcelain'], 1, 'The old capital on the Yangtze River, where the treasure ships were built.'],
    guangzhou: ['Guangzhou', 113.26, 23.13, 'ming', ['porcelain', 'tea'], 1, 'China\'s great southern port.'],

    venice: ['Venice', 12.33, 45.44, 'venice', ['glass', 'spices'], 1, 'A city built on islands, rich from buying spices in Egypt and selling them across Europe.'],
    granada: ['Granada', -3.6, 37.18, 'granada', ['silk', 'sugar'], 1, 'The last Muslim kingdom in Spain, with the Alhambra palace.'],
    cairo: ['Cairo', 31.24, 30.04, 'mamluk', ['spices', 'cotton'], 1, 'Spices from India pass through Cairo and Alexandria on their way to Europe.'],
    fez: ['Fez', -5.0, 34.03, 'morocco', ['leather', 'horses'], 1, 'A city of scholars and leatherworkers at the north end of the Sahara caravan roads.'],
    timbuktu: ['Timbuktu', -3.0, 16.77, 'songhai', ['books', 'salt'], 0, 'A city of scholars and caravans. Tuareg peoples rule it in 1450, and Songhai takes it in 1468.'],
    gao: ['Gao', -0.04, 16.27, 'songhai', ['salt', 'rice'], 0, 'Capital of the rising Songhai, on the Niger River.'],
    benin: ['Benin City', 5.63, 6.34, 'benin', ['ivory', 'pepper'], 0, 'Famous for its bronze plaques and for huge earthen walls around the city.'],
    akan: ['Gold Coast (Akan states)', -1.5, 5.5, 'akan', ['gold', 'kola'], 1, 'Akan peoples mine and trade gold from the forests.'],
    kilwa: ['Kilwa', 39.51, -8.96, 'kilwa', ['gold', 'ivory'], 1, 'A Swahili trading city of coral stone, trading gold from inland Africa across the Indian Ocean.'],
    mutapa: ['Mutapa', 31.0, -17.0, 'mutapa', ['gold', 'cattle'], 0, 'A gold-rich kingdom north of the old stone city of Great Zimbabwe.'],
    ethiopia: ['Ethiopian highlands', 39.0, 11.6, 'ethiopia', ['coffee', 'cattle'], 0, 'An old Christian kingdom in the mountains. Coffee was first grown in this part of the world.'],
    vijay: ['Vijayanagara', 76.47, 15.33, 'vijay', ['cotton', 'diamonds'], 0, 'One of the biggest cities in the world, at Hampi in southern India.'],
    calicut: ['Calicut', 75.78, 11.25, 'calicut', ['pepper', 'cotton'], 1, 'The great pepper port of India\'s Malabar Coast.'],
    malacca: ['Malacca', 102.25, 2.19, 'malacca', ['spices', 'tin'], 1, 'Ships from China, India and Arabia meet here, waiting for the monsoon winds to change.'],
    joseon: ['Joseon (Hanyang)', 126.98, 37.57, 'joseon', ['ginseng', 'paper'], 1, 'King Sejong\'s scholars created the Korean alphabet, hangul, in 1443.'],
    japan: ['Kyoto', 135.77, 35.01, 'japan', ['silver', 'swords'], 1, 'Japan\'s capital. A long civil war is about to begin in 1467.'],
    muscovy: ['Moscow', 37.62, 55.75, 'muscovy', ['furs', 'wax'], 0, 'A growing state in the northern forests, famous for furs.'],
    samarkand: ['Samarkand', 66.96, 39.65, 'timurid', ['paper', 'horses'], 0, 'A Silk Road city of blue-tiled domes, star maps and paper makers.'],
    canaries: ['Canary Islands', -15.5, 28.1, 'guanche', ['wood', 'dye'], 1, 'Home of the Guanche peoples. Castile conquered the islands between 1402 and 1496.'],
    capeverde: ['Cape Verde Islands', -23.6, 15.1, null, ['salt', 'fish'], 1, 'Nobody lived on these islands until Portuguese sailors found them in 1456 to 1462.'],
    cape: ['Cape of Good Hope', 18.42, -33.92, 'khoekhoe', ['cattle', 'fish'], 1, 'The Khoekhoe herd cattle here at the southern tip of Africa, where two oceans meet.'],

    tenoch: ['Tenochtitlan', -99.13, 19.43, 'mexica', ['maize', 'obsidian'], 0, 'An island city of about 200,000 people, linked to the shore by causeways. Its market at Tlatelolco amazed visitors.'],
    tribute: ['Tribute lands (Cuauhnahuac)', -99.4, 18.3, 'mexica', ['cotton', 'cacao'], 0, 'Warm lands south of the valley that pay tribute in cotton cloth and other goods.'],
    tlaxcala: ['Tlaxcala', -98.24, 19.32, 'tlaxcala', ['maize', 'pottery'], 0, 'An independent state the Mexica never conquered. The Mexica cut off its salt.'],
    totonac: ['Totonac coast (Cempoala)', -96.4, 19.4, 'totonac', ['vanilla', 'cotton'], 1, 'The Totonac were among the first to grow vanilla. The Mexica conquer them in the 1450s and 1460s.'],
    purepecha: ['Tzintzuntzan', -101.63, 19.63, 'purepecha', ['copper', 'fish'], 0, 'Capital of the Purépecha, skilled copper workers who beat back the Mexica.'],
    maya: ['Maya kingdoms', -89.6, 20.4, 'maya', ['cacao', 'salt'], 1, 'Maya city-states trade salt, cacao and cotton by canoe along the coast.'],
    ayiti: ['Ayiti (Hispaniola)', -71.2, 18.9, 'taino', ['cassava', 'cotton'], 1, 'The largest Taíno island, with five big chiefdoms.'],
    boriken: ['Borikén (Puerto Rico)', -66.4, 18.2, 'taino', ['cassava', 'gold'], 1, 'A Taíno island of mountains and rivers with gold in the streams.'],
    cuba: ['Cuba', -78.5, 21.6, 'taino', ['tobacco', 'cassava'], 1, 'A long island where Taíno villages grow cassava and tobacco.'],
    lucayan: ['Lucayan Islands (Bahamas)', -75.0, 24.0, 'taino', ['fish', 'shells'], 1, 'Low islands where the Lucayan Taíno fish and gather conch shells.'],
    calusa: ['Calusa coast (Florida)', -81.8, 26.6, 'calusa', ['fish', 'shells'], 1, 'The Calusa built a powerful kingdom from fishing, without farming.'],
    coosa: ['Coosa', -84.8, 34.4, 'coosa', ['maize', 'copper'], 0, 'A Mississippian chiefdom of mound towns. Its people were ancestors of the Muscogee (Creek).'],
    kituwah: ['Kituwah (Middle Towns)', -83.39, 35.46, 'cherokee', ['maize', 'hides'], 0, 'The mother town of the Cherokee, beside the Tuckasegee River.'],
    overhill: ['Overhill Towns', -84.25, 35.55, 'cherokee', ['cane', 'hides'], 0, 'Towns on the Little Tennessee River, west of the mountains.'],
    chesapeake: ['Chesapeake Bay', -76.8, 37.4, 'chesapeake', ['fish', 'maize'], 1, 'Algonquian towns on the rivers of the Chesapeake.'],
    onondaga: ['Onondaga (central fire)', -76.15, 42.95, 'haudenosaunee', ['maize', 'beans'], 0, 'The Onondaga keep the council fire where the Five Nations meet.'],
    seneca: ['Seneca (Western Door)', -77.3, 42.85, 'haudenosaunee', ['maize', 'furs'], 0, 'The Seneca guard the western door of the longhouse.'],
    mohawk: ['Mohawk (Eastern Door)', -74.4, 42.9, 'haudenosaunee', ['furs', 'squash'], 0, 'The Mohawk guard the eastern door, along the Mohawk River.'],
    wendat: ['Wendat country', -79.6, 44.6, 'wendat', ['maize', 'furs'], 0, 'A confederacy of farming towns near Georgian Bay, rivals of the Haudenosaunee.'],
    mikmaq: ["Mi'kma'ki", -63.6, 45.3, 'mikmaq', ['fish', 'furs'], 1, "Mi'kmaq homelands along the Atlantic coast. European fishing boats begin arriving about 1500."],
    pueblo: ['Rio Grande Pueblos', -106.3, 35.6, 'pueblo', ['cotton', 'turquoise'], 0, 'Towns of stone and adobe homes. Pueblo farmers trade cotton cloth, pottery and turquoise.'],
    quivira: ['Great Bend villages (Kansas)', -98.2, 38.3, 'wichita', ['bison', 'maize'], 0, 'Grass-house villages along the Arkansas River. The Spanish later called this land Quivira.'],
    washita: ['Washita River villages (Oklahoma)', -98.2, 35.1, 'wichita', ['maize', 'bison'], 0, 'Farming villages along the Washita River in western Oklahoma.'],
    spiro: ['Spiro (Arkansas River)', -94.57, 35.31, 'caddo', ['shells', 'copper'], 0, 'Spiro Mounds in eastern Oklahoma, a Caddoan trade center with shells from the Gulf and copper from the Great Lakes.'],
    kadohadacho: ['Kadohadacho (Red River)', -93.95, 33.4, 'caddo', ['bows', 'salt'], 0, 'Towns at the Great Bend of the Red River, near salt springs and bois d\'arc trees.'],
    hasinai: ['Hasinai (Neches River)', -95.1, 31.65, 'caddo', ['maize', 'pottery'], 0, 'Farming towns in the piney woods of east Texas.'],
    muisca: ['Muisca highlands', -73.9, 5.5, 'muisca', ['gold', 'emeralds'], 0, 'Muisca goldsmiths made the offerings behind the legend of El Dorado.'],
    quitu: ['Quito', -78.5, -0.2, 'quitu', ['maize', 'cotton'], 0, 'Highland peoples near the equator. The Inca conquer this land in the late 1400s.'],
    chimor: ['Chan Chan (Chimor)', -79.07, -8.1, 'chimor', ['gold', 'cotton'], 1, 'A desert kingdom with a huge adobe capital and skilled metalworkers. The Inca take it about 1470.'],
    cusco: ['Cusco', -71.97, -13.53, 'inca', ['potatoes', 'llama wool'], 0, 'The Inca capital, high in the Andes. Its stone walls fit together without mortar.'],
    titicaca: ['Lake Titicaca (Qullasuyu)', -69.9, -15.8, 'inca', ['potatoes', 'quinoa'], 0, 'High plains around Lake Titicaca, where herders raise llamas and alpacas.'],
    mapuche: ['Mapuche lands', -72.6, -38.7, 'mapuche', ['wood', 'potatoes'], 1, 'The Mapuche stopped the Inca at the Maule River and stayed independent for centuries.'],
    tupi: ['Tupi coast (Brazil)', -38.5, -13.0, 'tupi', ['brazilwood', 'cassava'], 1, 'Tupi villages along the coast. Cabral landed near here in 1500.']
  };

  /* Routes between regions: [a, b, water needed (0 land or river, 1 coast, 2 open ocean), year first made by the explorers of real history] */
  var LANES = [
    ['lisbon', 'seville', 0], ['lisbon', 'madeira', 1], ['madeira', 'canaries', 1], ['lisbon', 'fez', 1], ['seville', 'granada', 0], ['seville', 'toledo', 0],
    ['toledo', 'bordeaux', 0], ['granada', 'fez', 1], ['bordeaux', 'paris', 0], ['paris', 'lyon', 0], ['paris', 'london', 1], ['london', 'bristol', 0],
    ['bordeaux', 'bristol', 1], ['lyon', 'venice', 0], ['venice', 'constantinople', 1], ['venice', 'cairo', 1], ['constantinople', 'edirne', 0],
    ['constantinople', 'anatolia', 0], ['edirne', 'anatolia', 0], ['anatolia', 'cairo', 0], ['cairo', 'fez', 0], ['fez', 'timbuktu', 0], ['timbuktu', 'gao', 0],
    ['timbuktu', 'djenne', 0], ['djenne', 'niani', 0], ['niani', 'gambia', 0], ['gao', 'cairo', 0], ['niani', 'akan', 0], ['akan', 'benin', 0],
    ['edirne', 'muscovy', 0], ['anatolia', 'samarkand', 0], ['samarkand', 'beijing', 0], ['cairo', 'ethiopia', 0], ['soyo', 'mbanza', 0], ['kilwa', 'mutapa', 0],
    ['calicut', 'vijay', 0], ['beijing', 'nanjing', 0], ['nanjing', 'guangzhou', 0], ['beijing', 'joseon', 0], ['joseon', 'japan', 1], ['nanjing', 'japan', 1],
    ['calicut', 'cairo', 1], ['calicut', 'malacca', 1], ['malacca', 'guangzhou', 1], ['kilwa', 'ethiopia', 1], ['samarkand', 'vijay', 0],
    ['canaries', 'gambia', 1, 1446], ['gambia', 'capeverde', 1, 1456], ['canaries', 'capeverde', 1, 1456], ['gambia', 'akan', 1, 1471], ['akan', 'benin', 1, 1472],
    ['benin', 'soyo', 2, 1483], ['soyo', 'cape', 2, 1488], ['cape', 'kilwa', 2, 1498], ['kilwa', 'calicut', 2, 1498],
    ['canaries', 'lucayan', 2, 1492], ['capeverde', 'tupi', 2, 1500], ['bristol', 'mikmaq', 2, 1497], ['capeverde', 'ayiti', 2, 1493],
    ['lucayan', 'cuba', 1], ['cuba', 'ayiti', 1], ['ayiti', 'boriken', 1], ['lucayan', 'calusa', 1], ['cuba', 'maya', 1], ['maya', 'totonac', 1],
    ['maya', 'tenoch', 0], ['totonac', 'tenoch', 0], ['tlaxcala', 'tenoch', 0], ['tlaxcala', 'totonac', 0], ['tribute', 'tenoch', 0], ['tribute', 'purepecha', 0],
    ['purepecha', 'tenoch', 0], ['purepecha', 'pueblo', 0], ['pueblo', 'quivira', 0], ['pueblo', 'washita', 0], ['quivira', 'washita', 0], ['washita', 'spiro', 0],
    ['spiro', 'kadohadacho', 0], ['kadohadacho', 'hasinai', 0], ['kadohadacho', 'coosa', 0], ['spiro', 'quivira', 0], ['coosa', 'kituwah', 0], ['kituwah', 'overhill', 0],
    ['overhill', 'coosa', 0], ['coosa', 'calusa', 0], ['kituwah', 'chesapeake', 0], ['chesapeake', 'mohawk', 0], ['onondaga', 'seneca', 0], ['onondaga', 'mohawk', 0],
    ['seneca', 'wendat', 0], ['mohawk', 'mikmaq', 0], ['muisca', 'quitu', 0], ['quitu', 'chimor', 0], ['chimor', 'cusco', 0], ['cusco', 'titicaca', 0],
    ['titicaca', 'mapuche', 0], ['titicaca', 'tupi', 0], ['muisca', 'maya', 0]
  ];

  /* Things that spread along trade routes: crops, animals and ideas. o: where it started ('old' or 'new'). fx: what it adds each turn. */
  var ITEMS = {
    horses: ['🐎', 'Horses', 'old', 'Horses carry riders and loads. Spanish horses reached the Americas in 1493. Plains nations like the Comanche and Kiowa built horse cultures in the 1700s.', { st: 2 }],
    wheat: ['🌾', 'Wheat', 'old', 'Wheat is the main grain of Europe and the Middle East. It came to the Americas on European ships.', { f: 1 }],
    sugarcane: ['🎋', 'Sugarcane', 'old', 'Sugarcane came from Asia. In the Americas, sugar plantations were worked by enslaved Africans, one of the cruelest parts of this history.', { w: 1 }],
    iron: ['⛏️', 'Iron tools', 'old', 'Iron axes, hoes and knives made work faster. Many nations of the Americas traded eagerly for them.', { f: 1, st: 1 }],
    printing: ['🖨️', 'Printing press', 'old', 'Johannes Gutenberg\'s printing press (about 1450) made books cheap, so ideas spread faster.', { k: 2 }],
    astrolabe: ['🧭', 'Astrolabe and compass', 'old', 'Tools from China and the Muslim world that help sailors find direction and latitude.', { k: 1 }],
    caravel: ['⛵', 'Caravel ships', 'old', 'Small, fast Portuguese ships that could sail into the wind. They made long ocean voyages possible.', {}],
    rice: ['🍚', 'Rice', 'old', 'Asian and African rice. Enslaved West Africans brought rice-growing skills to the Americas.', { f: 1 }],
    maize: ['🌽', 'Maize (corn)', 'new', 'First grown in Mexico about 9,000 years ago. After 1492 it spread to Africa, Europe and China.', { f: 1 }],
    potatoes: ['🥔', 'Potatoes', 'new', 'Andean farmers grew thousands of kinds. In Europe, potatoes later helped feed millions of people.', { f: 2 }],
    cassava: ['🍠', 'Cassava', 'new', 'A root crop from South America. Portuguese traders brought it to Kongo, and it is a main food in Africa today.', { f: 1 }],
    cacao: ['🍫', 'Cacao', 'new', 'Mesoamericans made a chocolate drink from cacao beans and even used the beans as money.', { w: 1 }],
    tomatoes: ['🍅', 'Tomatoes', 'new', 'Tomatoes came from Mexico. Italian cooking had no tomatoes before the Columbian Exchange.', { f: 1 }],
    chili: ['🌶️', 'Chili peppers', 'new', 'Chili peppers from the Americas reached India and Asia within about 50 years and changed their cooking.', { w: 1 }],
    tobacco: ['🌿', 'Tobacco', 'new', 'Many nations of the Americas used tobacco in ceremonies. It became a cash crop in Europe\'s colonies.', { w: 1 }],
    turkeys: ['🦃', 'Turkeys', 'new', 'Turkeys were tamed in Mexico and the Southwest. Europeans first tasted them in the 1500s.', { f: 1 }]
  };
  var START_ITEMS = {
    old: ['horses', 'wheat', 'iron'], portugal: ['astrolabe', 'caravel', 'sugarcane'], castile: ['astrolabe', 'sugarcane'], england: [], france: [],
    ottoman: ['astrolabe'], mali: ['rice', 'astrolabe'], kongo: [], ming: ['rice', 'astrolabe'],
    mexica: ['maize', 'cacao', 'tomatoes', 'chili', 'turkeys'], inca: ['maize', 'potatoes', 'chili'], haudenosaunee: ['maize', 'tobacco'], cherokee: ['maize', 'tobacco'],
    caddo: ['maize', 'tobacco'], wichita: ['maize'], taino: ['cassava', 'chili', 'tobacco'],
    venice: ['astrolabe'], mamluk: ['astrolabe', 'sugarcane', 'rice'], morocco: ['astrolabe'], granada: ['sugarcane'], vijay: ['rice'], calicut: ['rice'], malacca: ['rice'],
    joseon: ['rice', 'printing'], japan: ['rice'], timurid: ['astrolabe'], songhai: ['rice'],
    purepecha: ['maize', 'chili'], tlaxcala: ['maize', 'chili'], totonac: ['maize', 'cacao', 'chili'], maya: ['maize', 'cacao', 'chili', 'turkeys'], chimor: ['maize', 'potatoes'],
    quitu: ['maize', 'potatoes'], muisca: ['maize', 'potatoes'], mapuche: ['potatoes', 'maize'], tupi: ['cassava', 'maize', 'tobacco'], pueblo: ['maize', 'turkeys'],
    coosa: ['maize', 'tobacco'], calusa: ['tobacco'], chesapeake: ['maize', 'tobacco'], wendat: ['maize', 'tobacco'], mikmaq: ['tobacco']
  };
  /* Old World places that do not start with horses, wheat and iron tools */
  var OLD_NO_BASE = { guanche: 1, khoekhoe: 1 };

  /* Buildings. names: what each culture called it. */
  var BUILD = {
    farm: { c: 3, i: '🌾', n: 'Farm fields', fx: 'Food +2 every 5 years', names: { inca: 'Terraces', mexica: 'Chinampas (floating gardens)', ming: 'Rice paddies', taino: 'Conuco mounds', haudenosaunee: 'Three Sisters fields', cherokee: 'Three Sisters fields', caddo: 'Three Sisters fields', wichita: 'River-bottom gardens', mali: 'Rice and millet fields', kongo: 'Millet and plantain fields' } },
    market: { c: 4, i: '🏪', n: 'Market', fx: 'Wealth +1.5 every 5 years and room for 1 more trade route', names: { inca: 'Qullqa storehouses', mexica: 'Marketplace (tianquiztli)', mali: 'Market town', ming: 'Market town' } },
    school: { c: 4, i: '📜', n: 'School', fx: 'Knowledge +2 every 5 years', names: { portugal: 'University', castile: 'University', england: 'University', france: 'University', ottoman: 'Madrasa (school)', mali: 'Madrasa (school)', ming: 'Academy', mexica: 'Calmecac (school)', inca: 'Yachay wasi (house of learning)', haudenosaunee: 'Elders\' teaching circle', cherokee: 'Elders\' teaching circle', caddo: 'Elders\' teaching circle', wichita: 'Elders\' teaching circle', taino: 'Elders\' teaching circle', kongo: 'Royal advisers\' school' } },
    wall: { c: 3, i: '🛡️', n: 'Walls and defenders', fx: 'Strength +2', names: { haudenosaunee: 'Palisade and defenders', cherokee: 'Palisade and defenders', caddo: 'Palisade and defenders', wichita: 'Palisade and defenders', taino: 'Lookouts and defenders', inca: 'Mountain fortress', ming: 'Wall and garrison' } },
    port: { c: 4, i: '⚓', n: 'Harbor and shipyard', fx: 'Wealth +1, and lets ocean voyages start here', coast: 1, names: { taino: 'Canoe harbor', inca: 'Balsa raft harbor' } }
  };

  /* Learning. cost per level (index = level you are buying). */
  var TECH = {
    nav: { n: 'Navigation', i: '🧭', max: 3, cost: [0, 4, 9, 14], lv: ['Rivers and lakes', 'Coasts and seas', 'Open ocean', 'Any ocean'], note: 'Lets your people travel farther by water. Open ocean voyages also need a harbor.' },
    farming: { n: 'Farming', i: '🌱', max: 2, cost: [0, 5, 10], lv: ['Basic', 'Better seeds and tools', 'Expert farmers'], note: 'Each level adds 1 food in every region.' },
    gov: { n: 'Government', i: '🏛️', max: 2, cost: [0, 6, 12], lv: ['Basic', 'Strong laws', 'Skilled officials'], note: 'Level 1: harmony +10 and 1 more trade route. Level 2: one more order every turn.' }
  };

  var GOODS = { fish: '🐟', salt: '🧂', wood: '🪵', wheat: '🌾', wool: '🐑', olives: '🫒', iron: '⚙️', cloth: '🧵', wine: '🍇', silk: '🧣', horses: '🐎', books: '📚', gold: '🥇', cotton: '☁️', rice: '🍚', copper: '🟠', shells: '🐚', tea: '🍵', porcelain: '🏺', glass: '🔮', spices: '🌰', sugar: '🍬', leather: '👞', ivory: '🦷', pepper: '🌶️', kola: '🌰', cattle: '🐄', coffee: '☕', diamonds: '💎', tin: '🔩', ginseng: '🌿', paper: '📄', silver: '🥈', swords: '🗡️', furs: '🦫', wax: '🕯️', dye: '🎨', maize: '🌽', obsidian: '🪨', cacao: '🍫', pottery: '🏺', vanilla: '🌼', copper2: '🟠', cassava: '🍠', tobacco: '🌿', hides: '🦌', cane: '🎋', beans: '🫘', squash: '🎃', turquoise: '🔷', bison: '🦬', bows: '🏹', emeralds: '💚', potatoes: '🥔', 'llama wool': '🦙', quinoa: '🌾', brazilwood: '🌳' };
  var SPICE = { spices: 1, pepper: 1 };

  /* Starting feelings between nations (-100 to 100). Others start at 10 once they meet. */
  var REL = [['england', 'france', -40], ['castile', 'granada', -40], ['ottoman', 'byzantium', -50], ['mexica', 'tlaxcala', -50], ['mexica', 'purepecha', -40],
    ['mali', 'songhai', -30], ['inca', 'chimor', -20], ['haudenosaunee', 'wendat', -20], ['castile', 'portugal', -10], ['ottoman', 'venice', -20],
    ['caddo', 'wichita', 30], ['wichita', 'pueblo', 30], ['taino', 'calusa', 10], ['cherokee', 'coosa', 10], ['ming', 'joseon', 40], ['mali', 'morocco', 20]];

  return { NATIONS: NATIONS, MINORS: MINORS, R: R, LANES: LANES, ITEMS: ITEMS, START_ITEMS: START_ITEMS, OLD_NO_BASE: OLD_NO_BASE, BUILD: BUILD, TECH: TECH, GOODS: GOODS, SPICE: SPICE, REL: REL, XY: XY };
})();

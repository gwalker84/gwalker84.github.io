/* Outbreak HQ data: maps, made-up illnesses, actions, germ traits and questions.
   Every illness, germ and trait here is invented for the game. Numbers are simplified so students can see patterns. */
(function (root) {
  /* ---------- world map (lon/lat outlines, drawn as soft blobs) ---------- */
  const WORLD = {
    id: 'world', name: 'the world', unit: 'region', T: 6e5, cap: 0.003, view: [0, 0, 1000, 500],
    proj: (lon, lat) => [(lon + 168) * 1000 / 356, (80 - lat) * 500 / 140],
    nodes: [
      { id: 'na', n: 'North America', s: 'N. America', pop: 380e6, clim: 'mild', health: 0.85, crowd: 1.0, hub: 3, lab: [-102, 48],
        pts: [[-165, 64], [-140, 70], [-100, 73], [-72, 70], [-58, 54], [-66, 44], [-80, 30], [-97, 29], [-117, 33], [-125, 42], [-132, 56], [-158, 58]] },
      { id: 'ca', n: 'Central America & Caribbean', s: 'Central Am.', pop: 220e6, clim: 'hot', wet: 1, health: 0.5, crowd: 1.05, hub: 1, lab: [-96, 20],
        pts: [[-116, 31], [-98, 27], [-82, 25], [-64, 19], [-70, 15], [-77, 9], [-84, 9], [-93, 15], [-105, 20]] },
      { id: 'sa', n: 'South America', s: 'S. America', pop: 440e6, clim: 'hot', wet: 1, health: 0.55, crowd: 1.0, hub: 1, lab: [-60, -14],
        pts: [[-80, 10], [-62, 11], [-50, 1], [-35, -6], [-40, -22], [-56, -35], [-68, -54], [-75, -44], [-71, -20], [-81, -5]] },
      { id: 'we', n: 'Western Europe', s: 'W. Europe', pop: 420e6, clim: 'mild', health: 0.9, crowd: 1.1, hub: 3, lab: [2, 48],
        pts: [[-10, 44], [-9, 37], [0, 38], [10, 43], [18, 40], [17, 48], [15, 55], [11, 60], [5, 63], [-6, 59], [-10, 52]] },
      { id: 'ee', n: 'Eastern Europe', s: 'E. Europe', pop: 290e6, clim: 'cold', health: 0.65, crowd: 0.95, hub: 1, lab: [28, 53],
        pts: [[17, 48], [20, 41], [28, 41], [38, 46], [41, 55], [33, 62], [30, 70], [20, 70], [15, 60], [15, 55]] },
      { id: 'me', n: 'North Africa & Middle East', s: 'N. Africa & Mid. East', pop: 600e6, clim: 'hot', dry: 1, health: 0.6, crowd: 1.05, hub: 2, lab: [22, 26],
        pts: [[-17, 21], [-10, 30], [-5, 36], [10, 37], [30, 32], [36, 37], [46, 39], [61, 37], [62, 25], [55, 17], [45, 12], [34, 15], [22, 17], [8, 15], [-17, 14]] },
      { id: 'af', n: 'Africa south of the Sahara', s: 'Africa (south)', pop: 1200e6, clim: 'hot', health: 0.35, crowd: 1.0, hub: 1, lab: [22, -6],
        pts: [[-17, 13], [8, 13], [22, 15], [34, 13], [44, 10], [51, 11], [41, -4], [40, -16], [33, -27], [20, -35], [15, -27], [12, -8], [8, 4], [-8, 5]] },
      { id: 'ru', n: 'Russia & Central Asia', s: 'Russia & C. Asia', pop: 220e6, clim: 'cold', dry: 1, health: 0.55, crowd: 0.85, hub: 1, lab: [88, 60],
        pts: [[33, 62], [41, 55], [39, 47], [52, 41], [62, 38], [76, 41], [92, 47], [120, 51], [140, 55], [172, 64], [178, 71], [120, 77], [70, 74], [42, 70], [30, 70]] },
      { id: 'sas', n: 'South Asia', s: 'S. Asia', pop: 2000e6, clim: 'hot', wet: 1, health: 0.45, crowd: 1.2, hub: 2, lab: [77, 22],
        pts: [[62, 36], [62, 25], [68, 23], [73, 17], [77, 8], [81, 11], [88, 21], [92, 25], [88, 28], [78, 35], [70, 38]] },
      { id: 'eas', n: 'East Asia', s: 'E. Asia', pop: 1650e6, clim: 'mild', health: 0.75, crowd: 1.15, hub: 3, lab: [106, 36],
        pts: [[77, 41], [92, 47], [120, 51], [133, 46], [143, 45], [141, 35], [129, 33], [122, 30], [119, 24], [108, 21], [98, 23], [92, 26], [88, 28], [78, 35]] },
      { id: 'sea', n: 'Southeast Asia', s: 'SE Asia', pop: 690e6, clim: 'hot', wet: 1, health: 0.5, crowd: 1.1, hub: 2, lab: [110, 6],
        pts: [[98, 22], [108, 21], [110, 12], [121, 17], [126, 8], [141, -4], [131, -8], [115, -9], [104, -6], [99, 2], [98, 10], [93, 18]] },
      { id: 'oc', n: 'Oceania', s: 'Oceania', pop: 45e6, clim: 'mild', dry: 1, health: 0.85, crowd: 0.85, hub: 1, lab: [134, -25],
        pts: [[114, -22], [123, -15], [136, -12], [145, -15], [153, -26], [150, -37], [140, -38], [130, -32], [115, -34]] }
    ],
    links: [
      ['na', 'ca', 'land', 2.5], ['ca', 'sa', 'land', 1.5], ['we', 'ee', 'land', 2], ['ee', 'ru', 'land', 1.5], ['me', 'af', 'land', 1.5],
      ['me', 'ee', 'land', 1], ['ru', 'eas', 'land', 1], ['ru', 'sas', 'land', 0.6], ['sas', 'sea', 'land', 1.2], ['sas', 'eas', 'land', 0.8],
      ['eas', 'sea', 'land', 1.5], ['me', 'ru', 'land', 0.5],
      ['we', 'me', 'air', 1.5], ['me', 'sas', 'air', 1.5], ['na', 'we', 'air', 2.5], ['na', 'eas', 'air', 2], ['we', 'eas', 'air', 2],
      ['we', 'af', 'air', 1], ['na', 'sa', 'air', 1.2], ['we', 'sa', 'air', 0.8], ['eas', 'oc', 'air', 1], ['na', 'oc', 'air', 0.6],
      ['we', 'sas', 'air', 1.2], ['eas', 'me', 'air', 0.8],
      ['sea', 'oc', 'sea', 1.2], ['af', 'sa', 'sea', 0.4], ['sas', 'af', 'sea', 0.5], ['ca', 'we', 'sea', 0.4]
    ]
  };

  /* ---------- Redbud County (made-up county for the first mission) ---------- */
  const COUNTY = {
    id: 'county', name: 'Redbud County', unit: 'town', T: 260, cap: 0.004, view: [0, 0, 1000, 520], towns: true,
    outline: [[60, 110], [260, 60], [520, 70], [800, 90], [940, 200], [900, 420], [700, 490], [420, 480], [180, 440], [70, 330]],
    nodes: [
      { id: 'rc', n: 'Redbud City', s: 'Redbud City', pop: 14000, clim: 'mild', health: 0.8, crowd: 1.15, x: 500, y: 255, r: 62, note: 'county seat, hospital, bus station' },
      { id: 'rb', n: 'Riverbend', s: 'Riverbend', pop: 7000, clim: 'mild', health: 0.5, crowd: 1.0, x: 290, y: 330, r: 48, note: 'river town, big grocery store' },
      { id: 'cf', n: 'Cedar Falls', s: 'Cedar Falls', pop: 6000, clim: 'mild', health: 0.5, crowd: 1.1, x: 700, y: 180, r: 46, note: 'factory town' },
      { id: 'pr', n: 'Pine Ridge', s: 'Pine Ridge', pop: 4500, clim: 'mild', health: 0.5, crowd: 1.2, x: 320, y: 150, r: 42, note: 'the county\'s big school' },
      { id: 'ls', n: 'Lakeside', s: 'Lakeside', pop: 3000, clim: 'mild', health: 0.45, crowd: 1.1, x: 770, y: 370, r: 38, note: 'lake cabins, lots of visitors' },
      { id: 'hi', n: 'Hilltop', s: 'Hilltop', pop: 2200, clim: 'mild', health: 0.4, crowd: 0.8, x: 150, y: 235, r: 34, note: 'farms, spread-out houses' },
      { id: 'oh', n: 'Oak Hollow', s: 'Oak Hollow', pop: 1300, clim: 'mild', health: 0.4, crowd: 0.85, x: 545, y: 420, r: 30, note: 'small town in the woods' }
    ],
    links: [
      ['rc', 'rb', 'road', 3], ['rc', 'cf', 'road', 2.5], ['rc', 'pr', 'road', 2], ['rc', 'ls', 'road', 1.5], ['rc', 'oh', 'road', 1.2],
      ['rb', 'hi', 'road', 1], ['rb', 'pr', 'road', 1.2], ['pr', 'hi', 'road', 0.8], ['cf', 'ls', 'road', 1], ['rb', 'oh', 'road', 0.8]
    ]
  };

  /* ---------- Stop the Outbreak missions ---------- */
  const MISSIONS = [
    { id: 'm1', e: '🏘️', map: 'county', t: 'Redbud County', ill: 'Purple Puff Fever',
      where: 'A made-up county with 7 towns and 38,000 people.',
      learn: 'Find where it started, then slow it down town by town until the vaccine arrives.',
      beta: 1.35, gamma: 0.7, rep: 0.35, sev: 0.03, weeks: 20, coins: 20, income: 10, vaccineAt: 8, stars: [25, 45],
      origins: ['pr', 'cf', 'ls', 'rb'], seed: 30,
      illText: 'Purple Puff Fever makes people cough little purple puffs for about a week. It spreads when sick people cough near others or touch shared things.' },
    { id: 'm2', e: '🌎', map: 'world', t: 'Around the World', ill: 'Zigzag Flu',
      where: '12 world regions linked by roads, flights and ships.',
      learn: 'Travel carries it fast. Find the start, use testing to see it, and fund a vaccine.',
      beta: 1.45, gamma: 0.65, rep: 0.3, sev: 0.03, weeks: 30, coins: 25, income: 14, research: 2, stars: [8, 20],
      origins: ['eas', 'sea', 'sas', 'af', 'sa', 'me'], seed: 1e5,
      illText: 'Zigzag Flu gives people a fever and a zigzag rash for about ten days. It spreads through coughs and sneezes.' },
    { id: 'm3', e: '🕵️', map: 'world', t: 'The Hidden Spreader', ill: 'Glowcough',
      where: 'The whole world again, with a sneakier illness.',
      learn: 'Many people spread Glowcough before they feel sick, so few cases get reported. Testing matters most here.',
      beta: 1.5, gamma: 0.6, rep: 0.12, sev: 0.03, weeks: 32, coins: 25, income: 14, research: 2, stars: [25, 45],
      origins: ['na', 'we', 'eas', 'sa', 'af', 'sas'], seed: 1.5e5,
      illText: 'Glowcough makes a soft, glowing cough. Many people spread it for two or three days before they feel sick, so they don\'t know to stay home.' }
  ];

  /* actions a health team can take in one place. cost = coins now, up = coins every week it stays on, trust = trust change per week */
  const ACTIONS = [
    { id: 'hand', e: '🧼', n: 'Handwashing campaign', cost: 3, once: true,
      d: 'Posters, soap stations and "cover your cough" lessons. Cheap and lasts. Works better when people trust you.' },
    { id: 'test', e: '🧪', n: 'Testing sites', cost: 2, up: 1,
      d: 'Find people who are sick. You see truer case numbers, and staying home works better. 1 coin a week.' },
    { id: 'quar', e: '🏠', n: 'Stay home if sick', cost: 1, up: 1, trust: -1,
      d: 'Sick people and people near them stay home until they are well. Big effect, more with testing. People get a little tired of it (trust −1 a week).' },
    { id: 'clinic', e: '🏥', n: 'Field clinic', cost: 5, once: true,
      d: 'Extra beds and nurses. Sick people get well faster and the hospital has more room.' },
    { id: 'travel', e: '🚧', n: 'Limit travel', cost: 1, up: 1, trust: -1,
      d: 'Fewer trips in and out of this place. Slows the jump to new places. Hurts businesses (trust −1 a week).' },
    { id: 'vacc', e: '💉', n: 'Vaccine drive', cost: 2, once: true, needVax: true,
      d: 'Gives the vaccine to people here over the next 8 weeks. Only after a vaccine is ready.' }
  ];

  /* ---------- Germ Mode traits (all invented, cartoon game effects only) ---------- */
  const TRAITS = [
    { id: 'hitch', g: 'spread', e: '🧳', n: 'Hitchhiker Hat', c: 3, d: 'Rides along with travelers. Much better at jumping on flights.' },
    { id: 'puddle', g: 'spread', e: '💧', n: 'Puddle Jumper', c: 3, d: 'Rides along on ships, and spreads a little faster in rainy places.' },
    { id: 'sticky', g: 'spread', e: '🖐️', n: 'Sticky Mittens', c: 4, d: 'Clings to doorknobs and desks a little longer. Spreads a bit faster everywhere.' },
    { id: 'sneeze', g: 'spread', e: '🤧', n: 'Super Sneeze', c: 5, d: 'Big cartoon sneezes spread it much faster, but people notice sneezing.' },
    { id: 'party', g: 'spread', e: '🎉', n: 'Party Crasher', c: 6, d: 'Loves crowds. Spreads much faster in busy, crowded regions.' },
    { id: 'bird', g: 'spread', e: '🐦', n: 'Bird Taxi', c: 7, d: 'Now and then hops a ride with a flock of birds to a far-away region with no germ yet.' },
    { id: 'sun', g: 'tough', e: '😎', n: 'Sunscreen Shell', c: 3, d: 'Hot regions stop slowing it down.' },
    { id: 'snow', g: 'tough', e: '🧣', n: 'Snow Scarf', c: 3, d: 'Cold regions stop slowing it down.' },
    { id: 'desert', g: 'tough', e: '🥾', n: 'Desert Boots', c: 3, d: 'Dry regions stop slowing it down.' },
    { id: 'soap', g: 'tough', e: '🫧', n: 'Bubble Dodger', c: 5, d: 'Handwashing campaigns only slow it a little.' },
    { id: 'mask', g: 'tough', e: '🥸', n: 'Funny Disguise', c: 7, d: 'Harder for scientists to study, so the cure goes slower.' },
    { id: 'shift', g: 'tough', e: '🔀', n: 'Costume Change', c: 9, req: 'mask', d: 'Changes its look. Cure research slows even more and loses some progress.' },
    { id: 'hic', g: 'sym', e: '🫨', n: 'Hiccup Hops', c: 2, vis: 2, d: 'Silly hiccups. Spreads a tiny bit faster. A little easy to notice.' },
    { id: 'spots', g: 'sym', e: '🌈', n: 'Rainbow Spots', c: 3, vis: 5, req: 'hic', d: 'Colorful spots. Spreads a tiny bit faster. Easy to notice.' },
    { id: 'snore', g: 'sym', e: '😴', n: 'Snore Storm', c: 3, vis: 4, sev: 1, d: 'People snore all day. A few humans are knocked out.' },
    { id: 'wobble', g: 'sym', e: '🌀', n: 'Wobbly Knees', c: 5, vis: 6, sev: 2, req: 'snore', d: 'People wobble and flop down. More humans knocked out.' },
    { id: 'sleep', g: 'sym', e: '💤', n: 'Never-Ending Nap', c: 9, vis: 10, sev: 5, req: 'wobble', d: 'A deep cartoon sleep that knocks out many humans. Everyone notices.' },
    { id: 'ko', g: 'sym', e: '💫', n: 'Total Snooze-Out', c: 12, vis: 18, sev: 12, req: 'sleep', d: 'Knocks humans out fast. The whole world rushes to find a cure.' }
  ];
  const TRAIT_GROUPS = [['spread', '🌬️ Spread'], ['tough', '🛡️ Toughness'], ['sym', '🤒 Symptoms']];

  const GERM_LOOKS = [
    { id: 'blob', e: '🟢', n: 'Green Goo', col: '#2fa84f' },
    { id: 'zig', e: '🟣', n: 'Purple Zig', col: '#8a4fd6' },
    { id: 'fuzz', e: '🟠', n: 'Orange Fuzz', col: '#e8701a' },
    { id: 'spike', e: '🔵', n: 'Blue Spikes', col: '#2f6fde' },
    { id: 'drip', e: '🔴', n: 'Red Drip', col: '#d0393b' }
  ];

  /* ---------- questions ---------- */
  /* Stop mode science checks */
  const QS = [
    { std: '6.LS1.3', q: 'Why does washing your hands with soap help stop many germs?', a: 'Soap loosens germs from your skin so water can rinse them away', w: ['Soap makes your skin too cold for germs', 'Soap feeds the good germs so they win', 'Soap turns germs into vitamins'], why: 'Soap breaks up the oils that germs stick to, so scrubbing and rinsing washes them off.' },
    { std: '6.LS1.3', q: 'White blood cells belong to which body system?', a: 'The immune system', w: ['The digestive system', 'The skeletal system', 'The respiratory system'], why: 'White blood cells are the immune system\'s defenders. The circulatory system carries them through the body in the blood.' },
    { std: '6.LS1.3', q: 'How does a vaccine help protect a person?', a: 'It trains the immune system to know a germ before a real infection', w: ['It kills every germ in the room', 'It makes the person\'s skin thicker', 'It stops the heart from pumping germs'], why: 'A vaccine shows the immune system a safe preview of a germ, so the body can make the right defenses fast if the real germ shows up.' },
    { std: '6.LS1.3', q: 'Why does the body sometimes run a fever when it is sick?', a: 'A higher temperature helps the immune system fight germs', w: ['The germs build a fire inside you', 'The brain stops working', 'The lungs fill with warm air'], why: 'A fever is the body turning up the heat on purpose. Many germs don\'t do well when it\'s warmer, and immune cells work harder.' },
    { std: '6.LS1.3', q: 'What do antibodies do?', a: 'They stick to a certain germ and mark it so it can be destroyed', w: ['They carry oxygen to the muscles', 'They digest food in the stomach', 'They help bones grow longer'], why: 'Antibodies are made by the immune system. Each kind fits one germ, like a key fits one lock.' },
    { std: '6.LS1.3', q: 'What is the body\'s first barrier that keeps most germs out?', a: 'The skin', w: ['The heart', 'The bones', 'The kidneys'], why: 'Unbroken skin blocks most germs. That\'s why cleaning and covering cuts matters.' },
    { std: '6.LS1.3', q: 'Fighting an infection takes more than one body system. Which pair works together to get immune cells to the infection?', a: 'The circulatory system and the immune system', w: ['The skeletal system and the digestive system', 'The muscular system and the skin', 'The nervous system and the bones'], why: 'Blood vessels (circulatory system) carry white blood cells (immune system) to the place where germs are attacking.' },
    { std: '6.LS1.3', q: 'Antibiotic medicines work against which kind of germ?', a: 'Bacteria', w: ['Viruses', 'Every germ equally', 'Allergies'], why: 'Antibiotics attack parts that bacteria have. Viruses don\'t have those parts, so antibiotics don\'t help with a cold or flu.' },
    { std: '7.LS2.4', q: 'What does it mean to keep people who were near a sick person apart for a while?', a: 'They stay away from others until it\'s clear they are not sick', w: ['They get a free vacation', 'They are moved to another country', 'They must go to school early'], why: 'Staying apart for a short time stops the germ from jumping to new people before anyone knows who has it.' },
    { std: '7.LS2.4', q: 'When most people in a town are vaccinated, why are babies who are too young for the vaccine safer too?', a: 'The germ has trouble finding new people to spread to', w: ['Babies grow antibodies from the air', 'Vaccines spread from person to person', 'The germ only likes adults'], why: 'When most people are protected, the chain of spreading keeps breaking. This is called community or herd protection.' },
    { std: '7.LS2.4', q: 'A sickness lowers the number of rabbits in a field. What will most likely happen to the foxes that eat them?', a: 'The fox population will go down', w: ['The fox population will go up', 'The foxes will start eating grass', 'Nothing will change'], why: 'Disease changes populations in an ecosystem. With less food, fewer foxes survive and raise young.' },
    { std: '7.LS2.4', q: 'Why do health teams try to "flatten the curve"?', a: 'Slower spread keeps the number of sick people below what hospitals can handle', w: ['So the illness lasts forever', 'So nobody ever gets sick again', 'So the graph looks nicer on the news'], why: 'If everyone gets sick at once, hospitals run out of beds. Spreading cases out gives every sick person a better chance at care.' },
    { std: '7.LS2.4', q: 'Why do reported case numbers come out lower than the real number when there is little testing?', a: 'Many sick people are never tested, so they are not counted', w: ['Testing makes people sick', 'Reported numbers are always higher', 'Germs hide from thermometers'], why: 'You can only count the cases you find. More testing shows a truer picture.' },
    { std: '7.4', q: 'Why does an illness usually spread faster in a crowded city than in a farm town?', a: 'People are closer together and meet more people each day', w: ['Cities are always colder', 'Farm towns have no germs', 'City air has no oxygen'], why: 'Population density matters. More people close together means more chances for a germ to pass along.' },
    { std: '7.8', q: 'Which kind of travel can carry an illness the farthest in one day?', a: 'Airplane flights', w: ['Walking', 'Riding a bike', 'Cargo ships'], why: 'Flights connect far-away regions in hours, so global connections can carry a germ across the world in a day.' },
    { std: '7.8', q: 'Two regions far apart both report cases on the same day. What connection most likely linked them?', a: 'Busy flight routes between big airports', w: ['They share a border', 'They have the same weather', 'They speak the same language'], why: 'Big airport hubs tie the world together. A region can be far away on a map but close by plane.' },
    { std: '7.4', q: 'Thousands of people travel home for a holiday. What happens to the risk of spreading illness?', a: 'It goes up, because more people move between places', w: ['It goes down, because people are happy', 'It stays exactly the same', 'It disappears during holidays'], why: 'Migration and travel move people, and people carry germs with them.' }
  ];

  /* Germ Mode quick checks: about how the world fights back and how real germs change */
  const GQ = [
    { std: '8.LS4.6', q: 'In real life, germs can\'t pick their traits like in this game. How do new traits really show up in germs?', a: 'Random changes (mutations) happen when germs copy themselves, and the ones that survive best become common', w: ['Germs decide what they want to become', 'Doctors give germs new traits', 'Germs copy traits from people'], why: 'Mutations are random. Natural selection keeps the changes that help a germ survive and spread in its environment.' },
    { std: '8.LS4.6', q: 'People start using a medicine against a germ. A few germs happen to survive it and multiply. What happens over many generations?', a: 'More and more of the germs can survive that medicine', w: ['All the germs die out for good', 'The medicine gets stronger by itself', 'The germs turn into a different animal'], why: 'That is natural selection. The survivors pass on their traits, which is why doctors say to take medicine exactly as directed.' },
    { std: '7.8', q: 'A region closes its airports. Why does that slow a germ down?', a: 'Fewer travelers carry it to new places', w: ['Airplanes make germs stronger', 'It makes the weather colder', 'It stops people from washing hands'], why: 'Flights are global connections. Cutting them slows the jump from one region to another.' },
    { std: '6.LS1.3', q: 'The world finished a vaccine. What does it do inside a person?', a: 'Trains the immune system to spot the germ and make antibodies fast', w: ['Makes the person invisible to germs', 'Replaces the person\'s blood', 'Turns off the person\'s lungs'], why: 'Vaccines prepare the immune system ahead of time, so the real germ gets stopped quickly.' },
    { std: '7.LS2.4', q: 'Health teams test lots of people. How does that help stop a germ?', a: 'They find sick people early and help them stay apart from others', w: ['Tests make the germ sleepy', 'Tests feed the immune system', 'Tests block flights'], why: 'You can\'t slow what you can\'t see. Finding cases early breaks the chain of spreading.' },
    { std: '7.LS2.4', q: 'Why might a sickness that makes people very sick very fast spread to fewer people in real life?', a: 'Very sick people stay home and get noticed, so they meet fewer others', w: ['Very sick people travel more', 'Germs get tired', 'Doctors stop working'], why: 'When people feel awful, they stay home and health teams notice quickly. That breaks chains of spreading.' },
    { std: '6.LS1.3', q: 'Which part of the body is the first line of defense against most germs?', a: 'The skin', w: ['The stomach', 'The brain', 'The bones'], why: 'Skin is a wall. Germs usually get in through cuts, the mouth, the nose or the eyes.' },
    { std: '7.8', q: 'Which region probably notices a new illness first?', a: 'One with a strong health system that tests a lot', w: ['One with the fewest doctors', 'One with the coldest weather', 'One with no airports'], why: 'Strong health systems with testing see unusual sickness sooner, which gives the world more time to respond.' }
  ];

  const OB_DATA = { WORLD, COUNTY, MISSIONS, ACTIONS, TRAITS, TRAIT_GROUPS, GERM_LOOKS, QS, GQ };
  if (typeof module !== 'undefined' && module.exports) module.exports = OB_DATA; else root.OB_DATA = OB_DATA;
})(typeof window !== 'undefined' ? window : globalThis);

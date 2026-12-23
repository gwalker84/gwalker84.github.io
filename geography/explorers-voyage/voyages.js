/* Explorer's Voyage: the five first voyages (history mode).
   Each voyage has legs. A leg is a path of [lon, lat] points with the number of days it took in real life,
   the kind of sailing (wind) and events that happen part way along it (at = fraction of the leg, 0 to 1).
   A "camp" leg has no path: the crew waits out a winter in one place.
   Event choice effects (fx): m morale, h health, hull, food (fraction kept, 0.7 = lose 30%), foodDays/waterDays/freshDays
   (add that many days for the whole crew), wood, delay (more days on this leg), crew (sailors lost or gained),
   scurvy (true = scurvy cured), legx (speed for the rest of the leg), ships (ships lost), hold (fraction of hold kept).
   hist: true marks the choice the real captain made. Dates and numbers are from the explorers' journals and
   historians' best estimates; some are rounded or simplified for the game. */
window.EV_VOYAGES = [
{
 id: 'columbus', icon: '🧭', year: 1492, name: 'Columbus, 1492', who: 'Christopher Columbus',
 sponsor: 'Queen Isabella and King Ferdinand of Spain', ships: 'Santa María, Niña and Pinta', shipN: 3,
 crew: 90, hold: 250, money: 560, start: '1492-08-03', from: 'Palos, Spain', goal: 'Sail west to reach Asia (the Indies)',
 view: [-80, 0, 15, 42],
 intro: 'Columbus believes he can reach Asia by sailing west across the Atlantic. He thinks Japan is only about 2,400 miles past the Canary Islands. (It is really more than 10,000 miles, and two continents are in the way that Europeans do not know about.) No one knows how long the trip will take, so plan your food and water carefully.',
 plan: 'Columbus expected to reach Asia in about 3 to 4 weeks after the Canary Islands. Pack for longer than that. You can buy more food and water in the Canary Islands.',
 legs: [
  { to: 'Canary Islands', pts: [[-6.9, 37.2], [-9.6, 35.6], [-13.4, 31.0], [-15.4, 28.1], [-17.1, 28.1]], days: 9, wind: 'with',
    port: { name: 'La Gomera, Canary Islands', resupply: true, wait: 26, note: 'The Canary Islands belonged to Spain. The fleet stayed about 4 weeks to fix the Pinta\'s rudder, change the Niña\'s sails, and load water, wood and food.' },
    events: [
     { at: 0.35, title: 'The Pinta\'s rudder breaks', text: 'The Pinta\'s rudder has jumped loose. Some think the ship\'s owners broke it on purpose because they did not want to go. The Pinta can barely steer.',
       ch: [ { t: 'Have the crew tie it back together and keep going to the Canary Islands', fx: { m: -3, delay: 1 }, res: 'The Pinta limps along. You will fix it properly in the Canary Islands.', hist: true },
             { t: 'Turn back to Spain for a new rudder', fx: { m: -8, delay: 8 }, res: 'Going back costs more than a week, and the crew grumbles that the trip is cursed.' } ] }
    ],
    fact: 'Columbus sailed south to the Canary Islands, at about 28°N, because he knew the winds there blow steadily toward the west. Today we call them the trade winds.' },
  { to: 'Guanahani (San Salvador)', pts: [[-17.1, 28.1], [-30, 27.9], [-45, 27.6], [-58, 26.6], [-67, 25.0], [-74.5, 24.05]], days: 36, wind: 'trade',
    land: { name: 'Guanahani', people: 'Lucayan Taíno', note: 'Land at last! On October 12, 1492, a lookout on the Pinta saw the island the Lucayan Taíno people called Guanahani. Columbus named it San Salvador.' },
    events: [
     { at: 0.08, title: 'Two logbooks', text: 'The crew worries every day about how far they are from home. Columbus\'s idea: keep a true log for himself, and tell the crew a smaller number of miles each day so they will not be afraid.',
       ch: [ { t: 'Keep two logs and tell the crew the smaller number', fx: { m: 6 }, res: 'The crew stays calmer for now, but you are not telling them the truth.', hist: true },
             { t: 'Tell the crew the real distance every day', fx: { m: -4 }, res: 'The crew is more nervous, but they trust you. Historians still argue about whether Columbus was right to hide the real distance.' } ] },
     { at: 0.32, title: 'A sea of seaweed', text: 'The ships sail into floating mats of golden-brown seaweed that stretch for miles. This is the Sargasso Sea. Some sailors fear the weeds hide rocks or will trap the ships.',
       ch: [ { t: 'Drop a weighted line to check the depth', fx: { m: 4 }, res: 'The line finds no bottom at all. The water is very deep, and the crew relaxes. They also spot crabs in the weeds and take it as a sign of land.', hist: true },
             { t: 'Steer around the weeds', fx: { m: -2, delay: 2 }, res: 'Going around the seaweed takes two extra days. It never ends, so you sail through it anyway.' } ] },
     { at: 0.52, title: '"Land! Land!"', text: 'At sunset Martín Alonso Pinzón, captain of the Pinta, shouts that he sees land to the southwest. Everyone climbs the rigging to look.',
       ch: [ { t: 'Turn southwest toward it', fx: { m: -8, delay: 1 }, res: 'By morning the "land" is gone. It was only clouds on the horizon. The crew is crushed.', hist: true },
             { t: 'Stay on course west and wait to see it at sunrise', fx: { m: -4 }, res: 'At sunrise there is nothing there. It was clouds. You lost no time, but the crew is still disappointed.' } ] },
     { at: 0.85, title: 'Birds flying southwest', text: 'Large flocks of birds fly overhead toward the southwest. Portuguese sailors found islands by following birds.',
       ch: [ { t: 'Turn west-southwest and follow the birds', fx: { m: 5, legx: 1.12 }, res: 'You change course to follow the birds, just as Columbus did on October 7.', hist: true },
             { t: 'Keep sailing due west', fx: { m: -3, delay: 3 }, res: 'You hold your course. It turns out land is farther this way, and it costs you three days.' } ] },
     { at: 0.94, title: 'The crew wants to turn back', text: 'On the Santa María, sailors gather and say enough is enough. They have been out of sight of land longer than anyone they know. They want to go home before the food and water run out.',
       ch: [ { t: 'Promise to turn back if there is no land in three days', fx: { m: 14 }, res: 'The crew agrees to give it three more days. This is close to what happened on October 10, 1492.', hist: true },
             { t: 'Give everyone extra food tonight', fx: { m: 10, food: 0.95 }, res: 'A good meal helps a little, and costs some of your food.' },
             { t: 'Order them back to work', fx: { m: -10 }, res: 'The sailors go back to work, but they are angry. Watch their mood closely.' } ] }
    ],
    fact: 'Columbus never knew he had reached a "New World." He believed he was near Asia (the Indies), so he called the people he met "Indians."' }
 ],
 real: [
  'Columbus\'s three ships crossed from the Canary Islands to Guanahani in 36 days. All of his sailors survived the crossing.',
  'The Lucayan Taíno met the strangers and traded with them. Columbus wrote in his journal that they "would make good servants," and he took several Taíno people captive to guide him.',
  'On Christmas Eve 1492, the Santa María ran aground off Hispaniola. The Taíno leader Guacanagarí helped save its cargo. Columbus left 39 men there in a fort called La Navidad and sailed home on the Niña, riding the westerlies.',
  'His voyages started the Columbian Exchange: horses, cattle, pigs, wheat and sugar came to the Americas, and corn, potatoes, tomatoes and cacao went to Europe, Africa and Asia. Diseases like smallpox also came, along with forced labor under Spanish rule. Within about 50 years, most of the Taíno people of the Caribbean had died. Taíno culture and words like hammock, canoe and hurricane live on today.'
 ],
 qs: [
  { q: 'Why did Columbus sail south to the Canary Islands before turning west?', a: 'To catch the trade winds, which blow toward the west there', w: ['To pick up a map of Asia', 'Because the ocean was shorter there', 'To avoid the Sargasso Sea'], s: '6.2.2', why: 'Near 28°N the trade winds blow steadily from the northeast toward the west, so they pushed his ships across the Atlantic.' },
  { q: 'Guanahani is at about 24°N, 74°W. Which two hemispheres is it in?', a: 'Northern and Western', w: ['Southern and Western', 'Northern and Eastern', 'Southern and Eastern'], s: '6.1.2', why: 'N means north of the equator (Northern Hemisphere), and W means west of the Prime Meridian (Western Hemisphere).' },
  { q: 'What was the Columbian Exchange?', a: 'The movement of plants, animals, people and diseases between the Eastern and Western Hemispheres after 1492', w: ['A bank Columbus started in Spain', 'A trade of maps between Spain and Portugal', 'A treaty that ended a war between the Taíno and Spain'], s: '6.5.2', why: 'After 1492, crops like corn and potatoes went east, horses, wheat and cattle came west, and diseases spread too.' },
  { q: 'Why did the Taíno population fall so quickly after 1492?', a: 'European diseases like smallpox, plus forced labor and violence', w: ['They all moved to Spain', 'A long drought dried up the islands', 'They left to live in North America'], s: '6.5.2', why: 'The Taíno had no immunity to diseases like smallpox, and the Spanish forced them to work in mines and fields.' }
 ]
},
{
 id: 'cabot', icon: '🐟', year: 1497, name: 'Cabot, 1497', who: 'John Cabot (Giovanni Caboto)',
 sponsor: 'King Henry VII of England', ships: 'the Matthew', shipN: 1,
 crew: 20, hold: 78, money: 190, start: '1497-05-20', from: 'Bristol, England', goal: 'Find a short northern route west to Asia, then bring the news home',
 view: [-62, 4, 40, 60],
 intro: 'John Cabot, an Italian sailor living in England, has one small ship, the Matthew, and about 20 men. He plans to sail west from Bristol much farther north than Columbus did. Up here the winds usually blow from the west, right in your face. Plan for a slow trip west and a much faster trip home.',
 plan: 'The trip west took Cabot about 35 days, and there are no stores to buy food on the way. You must also carry enough to get home.',
 legs: [
  { to: 'Newfoundland', pts: [[-2.6, 51.45], [-5.5, 51.4], [-10.5, 51.5], [-22, 52.2], [-36, 52.3], [-47, 50.6], [-53.1, 48.65]], days: 35, wind: 'against',
    land: { name: 'Newfoundland (Cape Bonavista)', people: 'Beothuk', note: 'On June 24, 1497, Cabot reached a land of tall trees and rocky shores. No one knows exactly where he landed. Canada remembers it at Cape Bonavista, Newfoundland.' },
    events: [
     { at: 0.25, title: 'Headwinds', text: 'The wind blows hard from the west, straight at you. The Matthew cannot sail straight into it.',
       ch: [ { t: 'Zigzag back and forth across the wind (tacking)', fx: { m: -2 }, res: 'Tacking is slow work, but it keeps you moving west.', hist: true },
             { t: 'Wait for the wind to change', fx: { m: -5, delay: 4 }, res: 'You drift for four days before the wind shifts a little.' } ] },
     { at: 0.62, title: 'Fog and ice', text: 'Thick fog rolls in. A sailor sees a huge white shape: an iceberg drifting south from the Arctic.',
       ch: [ { t: 'Shorten sail and post lookouts', fx: { m: 2, delay: 1 }, res: 'You creep through the fog safely.', hist: true },
             { t: 'Keep full speed to get through quickly', fx: { hull: -18, m: -4 }, res: 'The Matthew scrapes a chunk of ice. The hull is damaged.' } ] },
     { at: 0.88, title: 'The sea is full of fish', text: 'The water turns shallow and the sailors see huge schools of cod. You have reached the Grand Banks.',
       ch: [ { t: 'Stop and fish for a day', fx: { foodDays: 9, delay: 1, m: 6 }, res: 'The sailors lower baskets weighted with stones and pull them up full of cod. Your food supply grows.', hist: true },
             { t: 'Keep sailing', fx: {}, res: 'You sail on past the fish.' } ] }
    ],
    fact: 'Cabot\'s men said the sea was so full of cod they could catch them in baskets. For the next 500 years, fishing boats from Europe came to the Grand Banks.' },
  { to: 'Bristol (home)', pts: [[-53.1, 48.65], [-42, 49.2], [-28, 48.9], [-15, 48.6], [-5.2, 48.4], [-4.5, 50.4], [-2.6, 51.45]], days: 17, wind: 'with',
    events: [
     { at: 0.1, title: 'Signs of people', text: 'Before you left the coast, Cabot\'s men found a trail, a cut tree, snares for animals and the ashes of a fire. People live here, but they stayed out of sight. These were probably the Beothuk.',
       ch: [ { t: 'Leave everything as you found it', fx: { m: 2 }, res: 'You take only fresh water and leave the camp alone.' },
             { t: 'Take a few objects back to show the king', fx: { m: 1 }, res: 'Cabot\'s men did take a snare and a needle for making nets back to England. Taking things that belong to other people is part of this history too.', hist: true } ] },
     { at: 0.55, title: 'The wind is at your back', text: 'The westerlies that fought you on the way out now push you home.',
       ch: [ { t: 'Raise every sail', fx: { legx: 1.1, m: 3 }, res: 'The Matthew flies east.', hist: true },
             { t: 'Sail carefully and save the sails', fx: {}, res: 'You make steady progress.' } ] }
    ],
    fact: 'The westerlies blow from west to east at Cabot\'s latitude, so his trip home took less than half as long as his trip west.' }
 ],
 real: [
  'Cabot crossed west in about 35 days and sailed home in about 15. All of his crew came home safely, and King Henry VII gave him a reward of £10.',
  'Like Columbus, Cabot believed he had reached the edge of Asia. He actually reached the land of the Beothuk people. Cabot\'s men did not meet them, but they found signs of their camps.',
  'In 1498 Cabot set out again with five ships. One ship turned back, and Cabot and the rest were never heard from again.',
  'Cabot\'s voyage gave England its claim to North America. Over the next centuries, European fishing and settlement pushed the Beothuk off the coast where they fished. The last known Beothuk person, Shanawdithit, died in 1829.'
 ],
 qs: [
  { q: 'Cabot\'s trip west took about 35 days, but the trip home took about 15. Why?', a: 'At his latitude the westerlies blow from west to east', w: ['The ocean is downhill going east', 'He used a shorter route home', 'His ship was lighter after eating the food'], s: '6.2.2', why: 'Between about 30° and 60° north, the prevailing winds (westerlies) blow from the west, so going east is faster.' },
  { q: 'Why were the Grand Banks so important to Europeans?', a: 'Their shallow waters were full of cod fish', w: ['They held gold mines', 'They were a short land bridge to Asia', 'They had the best farmland in America'], s: '6.2.1', why: 'The Grand Banks are a shallow part of the ocean off Newfoundland where fish gathered in huge numbers.' },
  { q: 'Which Native people lived in Newfoundland when Cabot arrived?', a: 'The Beothuk', w: ['The Aztec', 'The Inca', 'The Taíno'], s: '6.3.2', why: 'The Beothuk lived in Newfoundland, fishing on the coast and hunting caribou inland.' },
  { q: 'Bonavista is at about 49°N. What does that number tell you?', a: 'How far north of the equator it is', w: ['How far east of the Prime Meridian it is', 'How many miles it is from England', 'How high above sea level it is'], s: '6.1.2', why: 'Latitude measures distance north or south of the equator in degrees.' }
 ]
},
{
 id: 'magellan', icon: '🌐', year: 1519, name: 'Magellan, 1519', who: 'Ferdinand Magellan',
 sponsor: 'King Charles I of Spain', ships: 'Trinidad, San Antonio, Concepción, Victoria and Santiago', shipN: 5,
 crew: 260, hold: 2600, money: 5000, start: '1519-09-20', from: 'Sanlúcar de Barrameda, Spain', goal: 'Find a strait through South America and sail west to the Spice Islands',
 view: [-80, 0, -56, 40],
 intro: 'Magellan, a Portuguese captain sailing for Spain, has five ships and about 260 men. He believes there is a water passage through or around South America. No European has ever sailed the ocean on the other side. This is the longest voyage in the game, so your rationing decisions matter more than ever.',
 plan: 'Magellan packed food for about two years. You can buy fresh food in Brazil. After that, there are no friendly ports. The ocean on the other side of South America is far bigger than anyone in Europe thought.',
 legs: [
  { to: 'Canary Islands', pts: [[-6.35, 36.78], [-9.5, 34.2], [-13.6, 30.0], [-16.3, 28.5]], days: 7, wind: 'with',
    port: { name: 'Tenerife, Canary Islands', resupply: true, wait: 6, note: 'The fleet loaded water, wood and fish in the Canary Islands.' },
    fact: 'Magellan\'s sailors came from Spain, Portugal, Italy, Greece, France, Africa and other places.' },
  { to: 'Rio de Janeiro Bay, Brazil', pts: [[-16.3, 28.5], [-17.5, 20], [-15.5, 11], [-17.5, 5], [-24, 1], [-30.5, -3.5], [-34.8, -7.5], [-38.5, -14], [-40.2, -21], [-43.2, -22.9]], days: 71, wind: 'calm',
    land: { name: 'Rio de Janeiro Bay', people: 'Tupi', resupply: true, wait: 13, note: 'The fleet reached the bay of Rio de Janeiro on December 13, 1519. The Tupi people there traded fresh food, fruit and chickens for small items like knives, bells and mirrors.' },
    events: [
     { at: 0.25, title: 'The doldrums', text: 'Near the equator the wind dies. The ships sit on a flat, hot sea for days. Water in the barrels gets warm and stale.',
       ch: [ { t: 'Cut the water ration until the wind returns', fx: { m: -4, h: -2 }, res: 'Thirsty sailors complain, but the water lasts longer. (Set your water ration to Half to save water.)', hist: true },
             { t: 'Lower the boats and tow the ships', fx: { m: -6, h: -3, legx: 1.06 }, res: 'Rowing in the heat is exhausting, but you creep forward.' } ] },
     { at: 0.38, title: 'A violent storm', text: 'Rain and wind pound the fleet. Sailors see a glowing light on the masts. They call it St. Elmo\'s fire and believe it means the saints are protecting them.',
       ch: [ { t: 'Take down sails and ride out the storm', fx: { hull: -8, delay: 2, waterDays: 4 }, res: 'The ships survive with some damage. You catch rainwater in sails and fill a few barrels.', hist: true },
             { t: 'Keep sailing through it', fx: { hull: -20, m: -4 }, res: 'The wind tears sails and cracks a mast.' } ] },
     { at: 0.6, title: 'The captains are angry', text: 'Juan de Cartagena, the Spanish captain of the San Antonio, refuses to salute Magellan and questions his course. Many Spanish officers do not trust a Portuguese leader.',
       ch: [ { t: 'Arrest Cartagena and replace him', fx: { m: -3 }, res: 'Magellan had Cartagena arrested. The other Spanish captains are now even angrier.', hist: true },
             { t: 'Call a meeting and explain your plan', fx: { m: 4 }, res: 'Some officers are calmer after hearing the plan.' } ] }
    ],
    fact: 'Ships from Europe heading south had to cross the doldrums, a belt of calm air and sudden storms near the equator.' },
  { to: 'Río de la Plata', pts: [[-43.2, -22.9], [-47, -25.5], [-50.5, -30.5], [-53.8, -34.6], [-56.3, -35.0]], days: 15, wind: 'coast',
    events: [
     { at: 0.98, title: 'Is this the strait?', text: 'The coast opens into a huge body of water heading west. Magellan hopes it is the passage. The water tastes fresh, not salty.',
       ch: [ { t: 'Send small ships to explore it for three weeks', fx: { delay: 20, m: -4 }, res: 'It is not a strait. It is the Río de la Plata, a wide estuary where two great rivers meet the sea. Fresh water means rivers, not an ocean passage.', hist: true },
             { t: 'Taste the water and keep going south', fx: { m: 2 }, res: 'Fresh water means a river, not a passage to another ocean. Good thinking: you saved three weeks.' } ] }
    ],
    fact: 'An estuary is where a river meets the sea and fresh water mixes with salt water.' },
  { to: 'Port San Julián, Patagonia', pts: [[-56.3, -35.0], [-57.4, -38.5], [-62.0, -40.5], [-64.6, -42.8], [-65.8, -45.2], [-66.4, -47.3], [-67.7, -49.3]], days: 57, wind: 'coast',
    land: { name: 'Port San Julián', people: 'Tehuelche (Aónikenk)', note: 'Winter is coming in the Southern Hemisphere. On March 31, 1520, Magellan stopped in a cold, windy bay to wait for spring.' },
    events: [
     { at: 0.5, title: 'Cold and storms', text: 'The farther south you sail, the colder it gets. It is autumn here, because seasons are opposite south of the equator.',
       ch: [ { t: 'Hug the coast so you do not miss a passage', fx: { delay: 4, hull: -6 }, res: 'Close to shore you see every bay, but rocks and storms batter the ships.', hist: true },
             { t: 'Sail farther from shore where it is safer', fx: { m: -2 }, res: 'You are safer, but you might sail right past a strait.' } ] }
    ],
    fact: 'South of the equator, seasons are opposite. March to September is fall and winter in Patagonia.' },
  { to: 'Winter at San Julián', camp: true, days: 145, cold: false, place: 'San Julián', hunt: 'Guanacos, birds, fish and shellfish', wood: 'little',
    events: [
     { at: 0.01, title: 'Cutting the rations', text: 'Magellan orders that everyone eat less to make the food last through winter. The men are cold and hungry, and three Spanish captains are plotting against him.',
       ch: [ { t: 'Cut rations for everyone, including officers', fx: { m: -4 }, res: 'Everyone shares the hardship equally. (Set your food ration to Half or Short to make food last.)' },
             { t: 'Cut rations for sailors only', fx: { m: -14 }, res: 'The sailors notice that the officers still eat well. Anger spreads quickly.', hist: false } ] },
     { at: 0.02, title: 'Mutiny!', text: 'On the night of April 1, 1520, three ship captains take over the San Antonio, Concepción and Victoria. They demand that Magellan turn back to Spain.',
       ch: [ { t: 'Retake the ships by surprise', fx: { m: -6, crew: -2 }, res: 'Magellan\'s loyal men retook the Victoria and the mutiny collapsed. One leader was killed, one was executed, and two, including Cartagena, were left behind on the shore when the fleet sailed. This was harsh even for its time.', hist: true },
             { t: 'Talk with the mutineers and agree to a fair share of food for all', fx: { m: 8 }, res: 'The mutineers stand down when you promise equal rations and a vote on turning back in spring.' } ] },
     { at: 0.3, title: 'The Santiago is wrecked', text: 'The Santiago, scouting south along the coast, is smashed by a storm at the Santa Cruz River. Its crew walks for days back to San Julián.',
       ch: [ { t: 'Send men to rescue the survivors', fx: { m: 5, ships: 1, food: 0.94 }, res: 'All but one sailor of the Santiago survive. The ship and its food are lost, and its men join the other ships.', hist: true } ] },
     { at: 0.5, title: 'Neighbors', text: 'Tall Tehuelche people come to the shore. One dances and sings on the beach. The Spanish nickname them "Patagones," which may be where the name Patagonia comes from.',
       ch: [ { t: 'Trade fairly with them', fx: { freshDays: 5, m: 4 }, res: 'They share guanaco meat and show you plants that are safe to eat.' },
             { t: 'Trick two of them into chains to take to Spain', fx: { m: -6 }, res: 'This is what Magellan\'s men did. Both captives later died on the voyage. The Tehuelche never trusted the strangers again.', hist: true } ] }
    ],
    fact: 'The fleet spent about five months at San Julián. Fishing and hunting helped stretch the food.' },
  { to: 'The strait (Cape of the Virgins)', pts: [[-67.7, -49.3], [-68.4, -50.1], [-68.9, -51.0], [-68.35, -52.33]], days: 58, wind: 'coast',
    events: [
     { at: 0.15, title: 'Spring is not here yet', text: 'You reach the Santa Cruz River, where the Santiago was wrecked. Storms still blow from the south. Magellan wants to wait here until spring.',
       ch: [ { t: 'Wait at the Santa Cruz River until spring', fx: { m: -2 }, res: 'Magellan waited about seven weeks for better weather. The men fished, and you keep eating your stores while you wait.', hist: true },
             { t: 'Push south now to save food', fx: { delay: -38, hull: -22, m: -6 }, res: 'You save more than a month of food, but winter storms batter the ships.' } ] }
    ],
    fact: 'On October 21, 1520, the fleet found an opening near a cape Magellan named the Cape of the Virgins.' },
  { to: 'The Pacific Ocean', pts: [[-68.35, -52.33], [-69.6, -52.5], [-70.6, -53.0], [-70.9, -53.6], [-71.3, -53.9], [-72.3, -53.6], [-73.4, -53.0], [-74.7, -52.7]], days: 38, wind: 'strait',
    events: [
     { at: 0.25, title: 'A maze of channels', text: 'The strait twists through mountains with snow on top. Channels split in different directions. Some lead nowhere.',
       ch: [ { t: 'Send ships to explore different channels', fx: { delay: 3 }, res: 'Scouting takes time, but you find the true passage.', hist: true } ] },
     { at: 0.45, title: 'The San Antonio disappears', text: 'The San Antonio, your biggest supply ship, was exploring a side channel. It never comes back. Its crew mutinied and sailed home to Spain, taking a large share of the fleet\'s food.',
       ch: [ { t: 'Search for a few days, then go on', fx: { food: 0.72, ships: 1, crew: -55, delay: 4, m: -8 }, res: 'You lose the San Antonio, about 55 men and more than a quarter of your food. The Pacific is still ahead.', hist: true } ] },
     { at: 0.6, title: 'Land of Fire', text: 'At night the sailors see many fires burning on the land to the south. They were made by the Selk\'nam and Yaghan people who lived there.',
       ch: [ { t: 'Name it the Land of Smoke and keep going', fx: { m: 2 }, res: 'Later it became Tierra del Fuego, the Land of Fire.', hist: true } ] }
    ],
    land: { name: 'The Pacific Ocean', note: 'On November 28, 1520, the three remaining ships sailed out into a new ocean. Magellan named it "Mar Pacífico," the peaceful sea, because the water looked so calm.' },
    fact: 'The Strait of Magellan is about 350 miles long. It connects the Atlantic Ocean and the Pacific Ocean.' },
  { to: 'Toward Guam (past the map\'s edge)', pts: [[-74.7, -52.7], [-77, -48], [-80, -38], [-86, -30], [-100, -20], [-120, -12], [-140, -5], [-160, 3], [-179.5, 10]], days: 98, wind: 'pacific',
    land: { name: 'Guam', people: 'Chamorro', note: 'After 98 days on the Pacific, the starving crew reached Guam on March 6, 1521. The Chamorro people paddled out in fast canoes to trade.' },
    events: [
     { at: 0.3, title: 'The ocean has no end', text: 'Weeks pass with no land. Magellan thought the Spice Islands were close. The Pacific is the largest ocean on Earth, much bigger than anyone in Europe imagined.',
       ch: [ { t: 'Cut rations again', fx: { m: -5 }, res: 'Everyone eats less. (Make sure your food ration is Half or Short.)', hist: true },
             { t: 'Keep full rations and hope for land', fx: { m: 3 }, res: 'The crew is happier today. Watch how many days of food you have left.' } ] },
     { at: 0.5, title: 'Scurvy', text: 'Sailors\' gums swell and bleed and their teeth loosen. No one in 1520 knows the cause: weeks without fresh fruits and vegetables (vitamin C).',
       ch: [ { t: 'Give the sick sailors the last fresh food and rest', fx: { h: 3, m: 2 }, res: 'It helps a little, but without fresh food, scurvy keeps spreading.' } ] },
     { at: 0.7, title: 'Eating leather', text: 'The biscuit has turned to powder full of worms. The water is yellow and smells bad. Sailors soak strips of leather from the masts in seawater, then cook and eat them. Rats sell for half a ducat each.',
       ch: [ { t: 'Share every scrap equally', fx: { m: 4 }, res: 'Fair sharing keeps the crew together through the worst weeks.' } ] },
     { at: 0.85, title: 'Two empty islands', text: 'You spot two small islands. They have no people, no fresh water and no food you can reach. You call them the Unfortunate Islands.',
       ch: [ { t: 'Fish near the islands and keep going', fx: { foodDays: 2, m: -3 }, res: 'You catch some fish, including sharks.', hist: true } ] }
    ],
    fact: 'Antonio Pigafetta, who kept a journal, wrote that 19 men died of scurvy and many more were too sick to work during the Pacific crossing.' }
 ],
 real: [
  'About 260 men left Spain on five ships. After the Pacific crossing, only three ships and fewer than 170 men were left.',
  'In April 1521, Magellan was killed in the Philippines at the Battle of Mactan, after he tried to force the local leader Lapulapu to obey Spain.',
  'In September 1522, Juan Sebastián Elcano brought the Victoria home to Spain with only 18 of the original sailors. It was the first voyage around the world, and it proved Earth was much bigger than Europeans believed.',
  'Everywhere the fleet went, it met people who already lived there: the Tupi in Brazil, the Tehuelche in Patagonia, the Selk\'nam and Yaghan in Tierra del Fuego, the Chamorro in Guam and many peoples in the Philippines. Some of those meetings were peaceful trades, and some were violent.'
 ],
 qs: [
  { q: 'The Strait of Magellan connects which two oceans?', a: 'The Atlantic and the Pacific', w: ['The Atlantic and the Indian', 'The Pacific and the Arctic', 'The Indian and the Pacific'], s: '6.2.1', why: 'The strait cuts through the southern tip of South America from the Atlantic to the Pacific.' },
  { q: 'Why was it winter at San Julián in May and June?', a: 'It is south of the equator, where the seasons are opposite', w: ['It was in the mountains', 'The ocean made it colder there all year', 'The calendar was different in Spain'], s: '6.2.2', why: 'When it is summer in the Northern Hemisphere, it is winter in the Southern Hemisphere.' },
  { q: 'What does Tierra del Fuego mean, and where did the name come from?', a: 'Land of Fire, from the fires of the Selk\'nam and Yaghan people on shore', w: ['Land of Gold, from mines on the island', 'Land of Ice, from glaciers in the strait', 'Land of Volcanoes, from eruptions they saw'], s: '6.3.2', why: 'Sailors saw many fires burning on the land at night. People had lived there for thousands of years.' },
  { q: 'What causes scurvy?', a: 'Going many weeks without fresh fruits and vegetables (vitamin C)', w: ['Drinking salt water', 'Being cold for too long', 'Getting too much sun'], s: '', why: 'The body needs vitamin C. Sailors ate dried biscuit and salted meat for months, which have almost none.' }
 ]
},
{
 id: 'cartier', icon: '🍁', year: 1535, name: 'Cartier, 1535', who: 'Jacques Cartier',
 sponsor: 'King Francis I of France', ships: 'Grande Hermine, Petite Hermine and Émérillon', shipN: 3,
 crew: 110, hold: 700, money: 1300, start: '1535-05-19', from: 'Saint-Malo, France', goal: 'Sail up the great river of Canada to find a route west, and gold',
 view: [-78, 2, 40, 58],
 intro: 'Jacques Cartier is returning to North America. On his first trip in 1534, he took two sons of the Haudenosaunee leader Donnacona, Domagaya and Taignoagny, back to France. Now they guide him home up a great river. Cartier plans to explore as far as he can. That means spending the winter in Canada, where the river freezes solid.',
 plan: 'You will spend about six months in the frozen north. Pack wood and rope too: in winter you burn firewood every day to stay alive.',
 legs: [
  { to: 'Strait of Belle Isle', pts: [[-2.0, 48.65], [-5.2, 48.4], [-15, 49.3], [-30, 50.3], [-45, 51.2], [-56.6, 51.5]], days: 50, wind: 'against',
    events: [
     { at: 0.35, title: 'The ships are separated', text: 'A storm scatters the three ships. You lose sight of the others for weeks.',
       ch: [ { t: 'Sail on to the meeting place in Newfoundland', fx: { hull: -8 }, res: 'You planned ahead to meet at Blanc-Sablon. The ships find each other there.', hist: true },
             { t: 'Search the sea for them', fx: { delay: 6, m: -4 }, res: 'You search for six days and see nothing. You will meet at the planned spot after all.' } ] }
    ],
    fact: 'Before they left France, Cartier\'s captains agreed on a place to meet in case storms separated them.' },
  { to: 'Stadacona (Québec)', pts: [[-56.6, 51.5], [-59.5, 50.3], [-63.5, 49.9], [-66.5, 49.3], [-68.8, 48.4], [-70.4, 47.4], [-71.2, 46.81]], days: 43, wind: 'river',
    land: { name: 'Stadacona', people: 'St. Lawrence Iroquoians', resupply: true, wait: 10, note: 'In September 1535, Cartier reached Stadacona, the village of Donnacona, where Québec City is today. Domagaya and Taignoagny were home again.' },
    events: [
     { at: 0.55, title: 'The road to Canada', text: 'Domagaya and Taignoagny tell you this river leads to "Canada." In their language, kanata means village.',
       ch: [ { t: 'Write it down and use the name for the whole land', fx: { m: 3 }, res: 'Cartier called the river and the whole region Canada. The name stuck.', hist: true } ] }
    ],
    fact: 'The St. Lawrence River flows from the Great Lakes to the Atlantic Ocean. It was the main road into North America for the French.' },
  { to: 'Hochelaga (Montréal)', pts: [[-71.2, 46.81], [-72.0, 46.5], [-72.8, 46.2], [-73.55, 45.5]], days: 13, wind: 'river',
    events: [
     { at: 0.1, title: 'Donnacona says do not go', text: 'Donnacona does not want you to go upriver. He would like Stadacona to stay in charge of trade with the French. Taignoagny and Domagaya refuse to guide you.',
       ch: [ { t: 'Go anyway with the small ship and boats', fx: { m: -2 }, res: 'Cartier went anyway. Relations with Stadacona got worse.', hist: true },
             { t: 'Give gifts to Donnacona and promise to return', fx: { m: 1, food: 0.98 }, res: 'Donnacona accepts the gifts, though he is still unhappy.' } ] }
    ],
    land: { name: 'Hochelaga', people: 'St. Lawrence Iroquoians', note: 'More than 1,000 people welcomed Cartier at Hochelaga, a town of about 50 longhouses surrounded by a wooden wall and fields of corn. Cartier climbed the mountain behind it and named it Mont Royal, which became Montréal. From the top he saw rapids blocking the river to the west.' },
    fact: 'Rapids on the St. Lawrence River, near today\'s Montréal, stopped big ships from going farther west.' },
  { to: 'Winter at Stadacona', camp: true, days: 200, spring: 'Stadacona', cold: true, place: 'Stadacona', hunt: 'Fish and game, when the men are well enough', wood: 'lots', neighbors: 'Stadacona', goods: 'fresh fish, eels and corn',
    events: [
     { at: 0.15, title: 'Frozen in', text: 'By mid-November the river freezes. The ice around the ships is more than 6 feet thick, and snow piles higher than the decks.',
       ch: [ { t: 'Build a fort beside the ships', fx: { wood: -6, m: 3 }, res: 'The men build a log fort to stay safer and warmer.', hist: true } ] },
     { at: 0.25, title: 'Sickness in the fort', text: 'Sailors\' legs swell and turn purple. Their gums rot. It is scurvy. Soon most of your men are too sick to work.',
       ch: [ { t: 'Hide how many are sick from the people of Stadacona', fx: { m: -4, h: -6 }, res: 'Cartier made his few healthy men bang on the walls so it would sound like a strong crew. It kept the secret but did not cure anyone.', hist: true },
             { t: 'Ask your neighbors at Stadacona for help', fx: { h: -4 }, res: 'You ask for advice. Domagaya says he will help if you ever need it.' } ] },
     { at: 0.38, title: 'Domagaya\'s cure', text: 'Domagaya had scurvy too, and now he is well. He tells you a tree called annedda cured him. Women from Stadacona show your men how to boil its bark and needles into a drink.',
       ch: [ { t: 'Trust Domagaya and drink the annedda', fx: { scurvy: true, h: 45, m: 18 }, res: 'Within days the sick men begin to recover. The tree was probably the eastern white cedar, and it is full of vitamin C. Cartier\'s men stripped a whole tree in less than a week.', hist: true },
             { t: 'Do not trust a strange medicine', fx: { m: -8 }, res: 'Your men keep getting sicker. Domagaya offers again a week later. (Choose to trust him next time.)', again: 7 } ] }
    ],
    fact: 'In the real winter of 1535 to 1536, 25 of Cartier\'s men died of scurvy before Domagaya showed them the cure. Almost everyone else was sick.' },
  { to: 'Saint-Malo (home)', pts: [[-71.2, 46.81], [-69.0, 48.2], [-65.5, 49.3], [-61.5, 48.2], [-59.4, 47.4], [-50, 46.8], [-35, 47.5], [-18, 48.3], [-5.2, 48.4], [-2.0, 48.65]], days: 70, wind: 'with',
    events: [
     { at: 0.02, title: 'Not enough sailors', text: 'So many men died over the winter that you do not have enough sailors to work all three ships.',
       ch: [ { t: 'Leave the Petite Hermine behind', fx: { ships: 1, hold: 0.8, m: -2 }, res: 'Cartier abandoned the Petite Hermine. Pieces of a wreck found near Québec City in 1843 may be from it.', hist: true } ] },
     { at: 0.05, title: 'Taking Donnacona', text: 'Cartier wants King Francis to hear Donnacona\'s stories about a rich "Kingdom of the Saguenay." He plans to capture Donnacona and take him to France.',
       ch: [ { t: 'Capture Donnacona and his sons and take them to France', fx: { m: -4 }, res: 'This is what Cartier did in May 1536. Ten people from Stadacona were taken to France. None of them ever came home. Donnacona died in France around 1539.', hist: true },
             { t: 'Say goodbye in peace and thank Stadacona for saving your crew', fx: { m: 5, freshDays: 6 }, res: 'Your neighbors send you off with food for the voyage.' } ] },
     { at: 0.15, title: 'An island after all', text: 'On the way home you sail out through a southern passage, south of Newfoundland.',
       ch: [ { t: 'Mark it on your chart', fx: { m: 2 }, res: 'Cartier\'s route showed Europeans that Newfoundland is an island.', hist: true } ] }
    ],
    fact: 'Cartier reached Saint-Malo again on July 16, 1536.' }
 ],
 real: [
  'Cartier left France with 110 men. About 85 came home. Without Domagaya\'s cure, many more would have died.',
  'He brought back no gold and found no route to Asia, but he explored the St. Lawrence River and gave Canada its name.',
  'Cartier captured Donnacona and nine others and took them to France. None of them returned. When Cartier came back in 1541, the people of Stadacona no longer trusted him.',
  'By the time Samuel de Champlain arrived in 1603, the villages of Stadacona and Hochelaga were gone. Historians think war and diseases from Europe may have destroyed them.'
 ],
 qs: [
  { q: 'How did Cartier\'s men survive scurvy?', a: 'Domagaya of Stadacona showed them a drink made from an evergreen tree', w: ['They sailed home for medicine', 'They ate the ship\'s salted meat', 'A doctor from France arrived with a cure'], s: '6.3.2', why: 'The people of Stadacona knew the annedda remedy, probably eastern white cedar, which has vitamin C.' },
  { q: 'Where does the name "Canada" come from?', a: 'The Iroquoian word kanata, meaning village', w: ['A French word for cold', 'The name of Cartier\'s ship', 'A Spanish word for river'], s: '6.3.2', why: 'Cartier\'s guides used kanata for Stadacona. Cartier used it for the whole land.' },
  { q: 'Why couldn\'t Cartier\'s ships sail past Hochelaga (Montréal)?', a: 'Rapids on the St. Lawrence River blocked the way', w: ['The river ended in a lake', 'The ocean was too shallow', 'Spain controlled the river'], s: '6.2.1', why: 'Rapids are fast, rocky stretches of river. Big ships could not get past them.' },
  { q: 'The St. Lawrence River connects the Great Lakes to which body of water?', a: 'The Atlantic Ocean', w: ['The Pacific Ocean', 'The Gulf of Mexico', 'Hudson Bay'], s: '6.2.1', why: 'The St. Lawrence flows northeast from Lake Ontario to the Gulf of St. Lawrence and the Atlantic.' }
 ]
},
{
 id: 'hudson', icon: '🧊', year: 1610, name: 'Hudson, 1610', who: 'Henry Hudson',
 sponsor: 'a group of English merchants', ships: 'the Discovery', shipN: 1,
 crew: 23, hold: 210, money: 440, start: '1610-04-17', from: 'London, England', goal: 'Find a Northwest Passage through North America to Asia',
 view: [-95, 5, 46, 70],
 intro: 'Henry Hudson has already sailed for England and the Dutch. Now he takes the small ship Discovery, his teenage son John, and about 22 men far to the northwest. He hopes to find a sea route over the top of North America to Asia. The ice and the cold will test your rationing more than anything else.',
 plan: 'You may be trapped in the ice for the winter. Pack food, water, wood for repairs and firewood. There is nowhere to buy more.',
 legs: [
  { to: 'Iceland', pts: [[0, 51.5], [1.8, 53.5], [-1.5, 58.5], [-7, 62], [-14, 63.5], [-22, 64.1]], days: 24, wind: 'against',
    port: { name: 'Iceland', resupply: true, wait: 14, note: 'The Discovery waited in Iceland for about two weeks. The crew fished and caught birds, and some of them started arguing.' },
    fact: 'Iceland is near the Arctic Circle. In May and June the sun barely sets there.' },
  { to: 'Hudson Strait', pts: [[-22, 64.1], [-32, 62.5], [-43.5, 59.6], [-55, 60.8], [-64.8, 61.5]], days: 24, wind: 'against',
    events: [
     { at: 0.4, title: 'Greenland\'s ice', text: 'Rounding the south tip of Greenland, you pass huge icebergs and floating ice. Some sailors are frightened.',
       ch: [ { t: 'Steer well out to sea around the ice', fx: { delay: 2 }, res: 'The long way around is safer.', hist: true },
             { t: 'Push through the ice to save time', fx: { hull: -15, m: -3 }, res: 'Ice grinds against the hull.' } ] }
    ],
    fact: 'Greenland is the largest island on Earth. Most of it is covered by a sheet of ice.' },
  { to: 'Hudson Bay', pts: [[-64.8, 61.5], [-68, 62.4], [-72, 62.6], [-76, 62.4], [-78.2, 62.5]], days: 39, wind: 'ice',
    events: [
     { at: 0.3, title: 'Trapped in the strait', text: 'Ice closes in on all sides. The crew begs to turn back. Hudson shows them a chart and lets them vote. They cannot agree.',
       ch: [ { t: 'Keep pushing west through the ice', fx: { m: -6, hull: -8 }, res: 'Hudson pushed on. A few weeks later the strait opened into a huge sea.', hist: true },
             { t: 'Wait for the ice to loosen', fx: { delay: 6, m: -3 }, res: 'After six days the ice shifts and opens a path.' } ] }
    ],
    land: { name: 'Hudson Bay', note: 'In August 1610, the Discovery sailed out of the strait into a huge body of water. Hudson thought it might be the Pacific Ocean. It was the bay that now carries his name.' },
    fact: 'Hudson Strait is a channel about 450 miles long between Baffin Island and northern Québec.' },
  { to: 'James Bay', pts: [[-78.2, 62.5], [-78.6, 59.5], [-77.5, 56.5], [-79.2, 54.8], [-79.6, 52.6]], days: 90, wind: 'coast',
    events: [
     { at: 0.4, title: 'No way out', text: 'You sail south hoping the water will lead west to Asia. Instead the coast keeps closing in. Hudson sails back and forth for weeks searching.',
       ch: [ { t: 'Keep searching every bay', fx: { delay: 10, m: -6 }, res: 'Hudson searched for weeks. Supplies dropped and the crew grew angry.', hist: true },
             { t: 'Look for a safe harbor before winter', fx: { m: 2 }, res: 'You decide finding shelter matters more than finding the passage this year.' } ] },
     { at: 0.8, title: 'Robert Juet speaks up', text: 'Robert Juet, the ship\'s mate, mocks Hudson in front of the crew and says they will all die here. Hudson holds a trial.',
       ch: [ { t: 'Remove Juet as mate', fx: { m: -4 }, res: 'Hudson took away Juet\'s job. Juet did not forget it.', hist: true },
             { t: 'Listen to the crew\'s worries at a meeting', fx: { m: 4 }, res: 'The crew feels heard, and Juet has less to complain about.' } ] }
    ],
    fact: 'James Bay is the southern end of Hudson Bay. It is shallow and freezes over every winter.' },
  { to: 'Winter in the ice', camp: true, days: 210, springFood: 14, cold: true, place: 'James Bay', hunt: 'Ptarmigan (Arctic birds) in winter, fish and geese in spring', wood: 'lots',
    events: [
     { at: 0.03, title: 'Frozen in', text: 'In November 1610 the Discovery is frozen into the ice of James Bay. The men build a hut on shore. You have no idea when the ice will let you go.',
       ch: [ { t: 'Count the food in front of everyone and set fair rations', fx: { m: 6 }, res: 'Everyone sees how much food there is and agrees on the plan.' },
             { t: 'Keep the food count secret', fx: { m: -6 }, res: 'The crew starts whispering that the captain is hiding food. This is what the real crew believed about Hudson.', hist: true } ] },
     { at: 0.35, title: 'A visitor', text: 'A Cree man walks across the ice to your ship. He trades beaver skins and deer skins for a knife, a mirror and buttons. He signs that he will return.',
       ch: [ { t: 'Trade fairly and treat him as a guest', fx: { m: 4, freshDays: 3 }, res: 'He leaves friendly. Hudson tried to bargain hard and the man never came back, so the crew lost a source of fresh meat.' },
             { t: 'Bargain hard to get the best deal', fx: { m: -2 }, res: 'This is closer to what Hudson did. The man never returned.', hist: true } ] },
     { at: 0.85, title: 'Who gets the bread?', text: 'Spring comes, but food is almost gone. A sailor says Hudson gave extra bread and cheese to his favorites.',
       ch: [ { t: 'Open the stores and share every crumb equally', fx: { m: 10 }, res: 'Fairness calms the crew.' },
             { t: 'Give the last food to the officers you trust', fx: { m: -18 }, res: 'The crew is furious. In June 1611, this anger led to a mutiny.', hist: true } ] }
    ],
    fact: 'The crew shot over 1,000 ptarmigan during the winter. In spring they caught fish and geese, but it was never enough.' },
  { to: 'Home to England', pts: [[-79.6, 52.6], [-79.2, 56], [-78.2, 62.5], [-72, 62.6], [-64.8, 61.5], [-50, 59], [-35, 57], [-20, 54], [-10, 51.7], [-5, 50.2], [0, 51.5]], days: 85, wind: 'with',
    events: [
     { at: 0.25, title: 'Digges Island', text: 'At Digges Island, Inuit hunters in kayaks come to meet the ship. Birds nest by the thousands on the cliffs.',
       ch: [ { t: 'Trade peacefully and hunt birds on the cliffs', fx: { foodDays: 6, freshDays: 2 }, res: 'You load birds for the trip home.' },
             { t: 'Go ashore with weapons and take what you want', fx: { crew: -4, m: -12 }, res: 'In 1611 the mutineers fought with Inuit hunters here, and four of them were killed.', hist: true } ] }
    ],
    fact: 'The survivors of the real voyage reached Ireland in September 1611, so hungry they ate candle wax and bird bones.' }
 ],
 real: [
  'In June 1611, as the ice melted, the hungry crew mutinied. They put Hudson, his son John and seven others in a small boat and left them in Hudson Bay. They were never seen again.',
  'Robert Juet died of starvation on the way home. Only eight of the crew made it back to England. They blamed the dead leaders and were never punished.',
  'There is no Northwest Passage through Hudson Bay. A sea route over North America exists far to the north, but it was blocked by ice for most of history.',
  'The Cree and Inuit had lived in this region for thousands of years. Hudson\'s voyage led England to start the Hudson\'s Bay Company in 1670, which traded for furs with the Cree and changed their lives and lands for centuries.'
 ],
 qs: [
  { q: 'What was Hudson looking for?', a: 'A Northwest Passage: a sea route through North America to Asia', w: ['Gold in the Rocky Mountains', 'A place to build a fort for Spain', 'The source of the Mississippi River'], s: '6.2.1', why: 'European traders wanted a short sea route to the spices and silk of Asia.' },
  { q: 'Why does Hudson Bay freeze in winter?', a: 'It is at a high latitude, far north, where winters are long and very cold', w: ['It is fresh water, like a lake', 'It is near the equator', 'Ocean currents bring warm water'], s: '6.2.2', why: 'Places at high latitudes get less direct sunlight, especially in winter.' },
  { q: 'Why did Hudson\'s crew mutiny?', a: 'Food ran short and they believed he was not sharing it fairly', w: ['He wanted to go home too early', 'They found gold and did not want to share it', 'The king ordered them to'], s: '', why: 'After a long, hungry winter, the crew thought Hudson was hiding food for himself and his favorites.' },
  { q: 'Which Native people lived around James Bay?', a: 'The Cree', w: ['The Maya', 'The Taíno', 'The Tupi'], s: '6.3.2', why: 'The Cree have lived around James Bay and Hudson Bay for thousands of years and still do today.' }
 ]
}
];

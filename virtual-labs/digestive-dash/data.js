/* Digestive Dash data: meals (levels), organs (stages), items, questions and the Gut Guide. */
(function () {
  /* Items you can grab. good: helps break food down or is a nutrient. home: the organ where it belongs. */
  var ITEMS = {
    chomp:  { n: 'Chomp', good: true, home: 'mouth', tip: 'Teeth chop food into small pieces. That is mechanical digestion.' },
    saliva: { n: 'Saliva', good: true, home: 'mouth', tip: 'Saliva wets food and starts breaking down starch.' },
    squeeze:{ n: 'Squeeze', good: true, home: 'esophagus', tip: 'Muscle waves push food down to the stomach.' },
    acid:   { n: 'Acid', good: true, home: 'stomach', tip: 'Stomach acid helps break food down and kills many germs.' },
    pepsin: { n: 'Pepsin', good: true, home: 'stomach', tip: 'Pepsin is an enzyme that starts breaking down proteins.' },
    bile:   { n: 'Bile', good: true, home: 'small', tip: 'Bile from the liver breaks big fat drops into tiny droplets.' },
    pjuice: { n: 'Pancreas juice', good: true, home: 'small', tip: 'Pancreas juice finishes breaking down carbs, proteins and fats.' },
    glucose:{ n: 'Sugar', good: true, home: 'small', nut: true, tip: 'Carbs are broken down into simple sugars like glucose.' },
    amino:  { n: 'Amino acids', good: true, home: 'small', nut: true, tip: 'Proteins are broken down into amino acids.' },
    fat:    { n: 'Fat bits', good: true, home: 'small', nut: true, tip: 'Fats are broken down into tiny fat pieces the body can absorb.' },
    water:  { n: 'Water', good: true, home: 'large', tip: 'The large intestine soaks most of the leftover water back into the body.' },
    bact:   { n: 'Good bacteria', good: true, home: 'large', tip: 'Helpful bacteria break down some leftovers and make some vitamins.' },
    oxygen: { n: 'Oxygen', good: true, home: 'blood', tip: 'The lungs load oxygen into the blood.' },
    gluc2:  { n: 'Glucose', good: true, home: 'blood', nut: true, tip: 'Glucose from your food rides in the blood to every cell.' }
  };

  /* Organs. col: tunnel colors [deep, mid, light]. helpers: good items. traps: items that belong somewhere else.
     haz: hazards that can show up. end: the event at the exit. */
  var ORGANS = {
    mouth: { n: 'Mouth', e: '👄', col: ['#5c0d22', '#c23a55', '#f59aa8'],
      what: 'Teeth chop and grind the food. Saliva wets it and starts breaking down starch. Then the tongue pushes it back to swallow.',
      helpers: ['chomp', 'saliva'], traps: ['bile', 'acid'], haz: ['tonguebump'], end: 'fork',
      endTip: 'Swallow! Steer into the esophagus. The epiglottis is a flap that covers the windpipe so food does not go to your lungs.' },
    esophagus: { n: 'Esophagus', e: '⬇️', col: ['#4a0c1c', '#b0485e', '#eea3b0'],
      what: 'A muscle tube from your throat to your stomach. Rings of muscle squeeze in waves (peristalsis) to push food down.',
      helpers: ['squeeze'], traps: ['acid'], haz: ['ring'], end: 'sphincter',
      endTip: 'A ring of muscle at the bottom opens to let food into the stomach, then closes again.' },
    stomach: { n: 'Stomach', e: '🫙', col: ['#4a1408', '#c4582a', '#f7b27a'],
      what: 'A stretchy muscle bag. It churns the food and mixes it with acid and enzymes that start breaking down proteins.',
      helpers: ['acid', 'pepsin'], traps: ['bile'], haz: ['germ', 'churn'], end: 'valve',
      endTip: 'The food is now a thick soup called chyme. The pyloric valve lets a little out at a time. Find the open spot!' },
    small: { n: 'Small Intestine', e: '🌀', col: ['#4d1a12', '#d0705a', '#f8c2a8'],
      what: 'About 20 feet long and folded up. Bile and pancreas juice finish breaking food into nutrients, and tiny finger-like villi soak them into the blood.',
      helpers: ['bile', 'pjuice', 'glucose', 'amino', 'fat'], traps: ['saliva'], haz: ['fiber'], end: 'split',
      endTip: 'The nutrients go into the blood. The leftovers move on to the large intestine.' },
    large: { n: 'Large Intestine', e: '💧', col: ['#3b220c', '#a8743c', '#e9c690'],
      what: 'Shorter but wider. It soaks up most of the leftover water. Trillions of helpful bacteria live here.',
      helpers: ['water', 'bact'], traps: ['pepsin'], haz: ['fold'], end: 'exit',
      endTip: 'What is left is waste that the body does not need. It leaves the body when you use the bathroom.' },
    blood: { n: 'Bloodstream', e: '❤️', col: ['#3d0409', '#a3121f', '#f0606a'],
      what: 'Nutrients from the villi ride in the blood. The heart pumps them, the lungs add oxygen, and cells use glucose and oxygen to release energy.',
      helpers: ['oxygen', 'gluc2'], traps: ['bile'], haz: ['traffic'], end: 'cell',
      endTip: 'You made it to a muscle cell! It uses glucose and oxygen to release the energy you need to run.' }
  };

  /* Meals are the levels. sp: speed, rate: rows per second, haz: hazard share, trap: trap share, dur: seconds per organ. */
  var MEALS = [
    { id: 'apple', e: '🍎', n: 'Apple Slice Breakfast', col: '#e0443e', bite: 'an apple slice',
      d: 'Learn the path: mouth, esophagus, stomach, small intestine and large intestine.',
      stages: ['mouth', 'esophagus', 'stomach', 'small', 'large'], sp: 8.5, rate: 0.95, haz: 0.18, trap: 0, dur: 17 },
    { id: 'sandwich', e: '🥪', n: 'Turkey Sandwich Lunch', col: '#c98b3a', bite: 'a bite of turkey sandwich',
      d: 'More protein for the stomach to work on. Germs sneak in too, so grab acid to zap them.',
      stages: ['mouth', 'esophagus', 'stomach', 'small', 'large'], sp: 9.6, rate: 1.1, haz: 0.24, trap: 0.1, dur: 19 },
    { id: 'pizza', e: '🍕', n: 'Pizza Party', col: '#e0842b', bite: 'a bite of cheese pizza',
      d: 'Cheese means fat. The liver, gallbladder and pancreas send help into the small intestine.',
      stages: ['mouth', 'esophagus', 'stomach', 'small', 'large'], sp: 10.6, rate: 1.25, haz: 0.28, trap: 0.14, dur: 21, ducts: true },
    { id: 'fieldday', e: '🏃', n: 'Field Day Fuel', col: '#2f9e5b', bite: 'a granola bar',
      d: 'After digestion, ride the nutrients through the blood to a muscle that needs energy for a race.',
      stages: ['mouth', 'esophagus', 'stomach', 'small', 'large', 'blood'], sp: 11.6, rate: 1.35, haz: 0.31, trap: 0.16, dur: 21, ducts: true },
    { id: 'taco', e: '🌮', n: 'Taco Tuesday Challenge', col: '#e6a117', bite: 'a bite of taco',
      d: 'The fastest run. Everything at once, and tougher questions at every organ.',
      stages: ['mouth', 'esophagus', 'stomach', 'small', 'large', 'blood'], sp: 13, rate: 1.55, haz: 0.36, trap: 0.2, dur: 23, ducts: true, hard: true }
  ];

  /* Questions: one after each organ. [question, [choices], right index, why, standard] */
  var Q = {
    '56': {
      mouth: [
        ['Your teeth chop food into smaller pieces. What kind of digestion is that?', ['Mechanical digestion', 'Chemical digestion', 'Absorption', 'Circulation'], 0, 'Breaking food into smaller pieces without changing what it is made of is mechanical digestion.', '6.LS1.3'],
        ['What does saliva do to food?', ['Wets it and starts breaking down starch', 'Pumps it to the stomach', 'Soaks nutrients into the blood', 'Turns it into bone'], 0, 'Saliva makes food soft and slippery, and it starts breaking down starch.', '6.LS1.3'],
        ['When you swallow, what keeps food out of your windpipe?', ['The epiglottis', 'The tongue', 'A tooth', 'The stomach'], 0, 'The epiglottis is a flap that covers the windpipe when you swallow.', '6.LS1.3'],
        ['Where does digestion start?', ['Mouth', 'Stomach', 'Small intestine', 'Large intestine'], 0, 'Digestion starts in the mouth with chewing and saliva.', '6.LS1.3'],
        ['Why does chewing food into small pieces help digestion?', ['Digestive juices can reach more of the food', 'It makes the food heavier', 'It adds new nutrients', 'It makes the heart beat faster'], 0, 'Small pieces have more surface, so saliva and other juices can work on more of the food.', '6.LS1.3'],
        ['Which body system breaks food down into nutrients the body can use?', ['Digestive system', 'Skeletal system', 'Nervous system', 'Respiratory system'], 0, 'The digestive system breaks food down and absorbs the nutrients.', '6.LS1.3'],
        ['Why does your body need food?', ['For energy and for materials to grow and repair', 'Only to stay warm', 'Only to make saliva', 'It does not need food'], 0, 'Food gives you energy and the building materials your body uses to grow and heal.', '5.PS3.1']
      ],
      esophagus: [
        ['How does food move down the esophagus?', ['Muscles squeeze in waves', 'Gravity is the only thing that moves it', 'Air blows it down', 'The heart pumps it'], 0, 'Rings of muscle squeeze in waves called peristalsis. That is why you can swallow even lying down.', '6.LS1.3'],
        ['The esophagus connects which two parts?', ['The throat and the stomach', 'The stomach and the small intestine', 'The nose and the lungs', 'The heart and the lungs'], 0, 'The esophagus is the food tube from your throat to your stomach.', '6.LS1.3'],
        ['Astronauts can swallow in space with no gravity. Why?', ['Muscles in the esophagus push the food along', 'Food floats to the stomach', 'The space suit pushes it', 'They cannot swallow in space'], 0, 'Peristalsis is muscle power, so it works even without gravity.', '6.LS1.3'],
        ['What kind of tissue squeezes food down the esophagus?', ['Muscle tissue', 'Bone tissue', 'Fat tissue', 'Hair'], 0, 'Muscle tissue in the esophagus wall squeezes and relaxes to move food.', '6.LS1.3'],
        ['Does the esophagus absorb most of the nutrients from food?', ['No, it mainly moves food to the stomach', 'Yes, it absorbs all of them', 'Yes, but only sugars', 'Yes, it absorbs all the water'], 0, 'The esophagus is a moving tube. Most nutrients are absorbed in the small intestine.', '6.LS1.3'],
        ['Heartburn happens when stomach acid splashes up into the esophagus. Why does it sting there?', ['The esophagus does not have the stomach\'s thick mucus shield', 'The heart is on fire', 'The esophagus makes its own acid', 'Saliva is a strong acid'], 0, 'The stomach lining is protected by mucus. The esophagus lining is not, so acid irritates it.', '6.LS1.3']
      ],
      stomach: [
        ['The stomach starts breaking down which nutrient?', ['Proteins', 'Water', 'Fiber', 'Vitamins'], 0, 'Stomach acid and the enzyme pepsin start breaking down proteins, like the turkey or cheese you ate.', '6.LS1.3'],
        ['Besides helping digestion, what else does stomach acid do?', ['Kills many germs in food', 'Pumps blood', 'Builds bones', 'Helps you see'], 0, 'Strong stomach acid kills many germs that come in with food. That is the digestive system helping the immune system.', '6.LS1.3'],
        ['What is the thick soupy mix that leaves the stomach called?', ['Chyme', 'Bile', 'Saliva', 'Plasma'], 0, 'After churning and mixing, food becomes a thick soup called chyme.', '6.LS1.3'],
        ['Why doesn\'t the stomach digest itself?', ['A layer of mucus protects the lining', 'The stomach is made of bone', 'The acid is too weak', 'The stomach is always empty'], 0, 'The stomach lining makes thick mucus that protects it from its own acid.', '6.LS1.3'],
        ['The stomach\'s muscle walls churn and squish food. What kind of digestion is that?', ['Mechanical digestion', 'Chemical digestion', 'Absorption', 'Respiration'], 0, 'Churning breaks food into smaller pieces, so it is mechanical digestion. The acid and enzymes are the chemical part.', '6.LS1.3'],
        ['Where does food go right after the stomach?', ['Small intestine', 'Large intestine', 'Esophagus', 'Lungs'], 0, 'The pyloric valve lets chyme into the small intestine a little at a time.', '6.LS1.3']
      ],
      small: [
        ['Where are most nutrients absorbed into the blood?', ['Small intestine', 'Stomach', 'Large intestine', 'Mouth'], 0, 'The small intestine absorbs most nutrients through its villi.', '6.LS1.3'],
        ['What are villi?', ['Tiny finger-shaped bumps that soak up nutrients', 'Teeth in the stomach', 'Muscles that move bones', 'Air sacs in the lungs'], 0, 'Millions of villi line the small intestine and pass nutrients into the blood.', '6.LS1.3'],
        ['Which organ makes bile?', ['Liver', 'Heart', 'Lungs', 'Kidneys'], 0, 'The liver makes bile and the gallbladder stores it until food arrives.', '6.LS1.3'],
        ['After nutrients pass through the villi, which system carries them to your cells?', ['Circulatory system', 'Skeletal system', 'Respiratory system', 'Nervous system'], 0, 'Blood picks up the nutrients and the heart pumps them to cells all over the body.', '6.LS1.3'],
        ['Why is the small intestine so long and folded, with villi all over it?', ['It gives lots of surface to absorb nutrients', 'It makes food move faster', 'It stores extra food for later', 'It helps you breathe'], 0, 'Folds and villi give the small intestine a huge surface, so it can absorb lots of nutrients.', '6.LS1.3'],
        ['What does juice from the pancreas do?', ['Helps break down carbs, proteins and fats', 'Carries oxygen', 'Stores water', 'Makes bones grow'], 0, 'Pancreas juice has enzymes that finish breaking down all three big nutrients.', '6.LS1.3']
      ],
      large: [
        ['What is the main job of the large intestine?', ['Soak up leftover water', 'Chew food', 'Make bile', 'Pump blood'], 0, 'The large intestine absorbs most of the water that is left.', '6.LS1.3'],
        ['What do helpful bacteria in the large intestine do?', ['Break down some leftovers and make some vitamins', 'Make you sick every time', 'Pump air into the lungs', 'Chew your food'], 0, 'Trillions of helpful bacteria live there. They break down some leftovers and make vitamins like vitamin K.', '6.LS1.3'],
        ['Which is longer?', ['The small intestine', 'The large intestine', 'They are the same length', 'The esophagus'], 0, 'The small intestine is about 20 feet long. The large intestine is about 5 feet long but much wider.', '6.LS1.3'],
        ['Fiber from fruits, vegetables and whole grains cannot be digested. How does it still help?', ['It helps move waste along', 'It turns into bone', 'It carries oxygen', 'It stops the heart'], 0, 'Fiber adds bulk that helps the intestines move waste along smoothly.', '6.LS1.3'],
        ['What if the large intestine stopped absorbing water?', ['The body could lose too much water', 'You would grow taller', 'Food would digest faster', 'Nothing would change'], 0, 'Without that water soaking back in, the body can get dehydrated.', '6.LS1.3'],
        ['Which order shows the path food takes?', ['Mouth, esophagus, stomach, small intestine, large intestine', 'Mouth, stomach, esophagus, large intestine, small intestine', 'Esophagus, mouth, stomach, small intestine, large intestine', 'Mouth, esophagus, small intestine, stomach, large intestine'], 0, 'That is the whole trip you just made!', '6.LS1.3']
      ],
      blood: [
        ['The lungs add which gas to the blood?', ['Oxygen', 'Carbon dioxide', 'Helium', 'Steam'], 0, 'When you breathe in, oxygen moves from the lungs into the blood.', '6.LS1.3'],
        ['What is the heart\'s job in this trip?', ['Pump blood with nutrients and oxygen to cells', 'Break down food', 'Make saliva', 'Absorb water'], 0, 'The heart pumps blood, and the blood carries nutrients and oxygen everywhere.', '6.LS1.3'],
        ['Which three systems team up to get energy to your muscles?', ['Digestive, respiratory and circulatory', 'Skeletal, skin and hair', 'Nervous, skeletal and skin', 'Only the digestive system'], 0, 'Digestion gets the nutrients, breathing gets the oxygen, and the blood delivers both.', '6.LS1.3'],
        ['When you run, your heart beats faster. Why?', ['Your muscles need more oxygen and glucose', 'Your stomach is empty', 'Your bones are growing', 'It does not beat faster'], 0, 'Working muscles use more fuel and oxygen, so the heart pumps faster to deliver them.', '6.LS1.3'],
        ['What do cells use the glucose from your food for?', ['To release energy', 'To make teeth sharp', 'To see colors', 'Nothing'], 0, 'Cells use glucose and oxygen to release energy that powers everything you do.', '5.PS3.1'],
        ['Your cells make carbon dioxide as waste. How does it leave your body?', ['You breathe it out through your lungs', 'It stays in your stomach', 'It turns into bone', 'Your hair pushes it out'], 0, 'Blood carries carbon dioxide to the lungs and you breathe it out.', '6.LS1.3']
      ]
    },
    '78': {
      mouth: [
        ['Saliva has an enzyme called amylase. What does it start breaking starch into?', ['Smaller sugar molecules', 'Proteins', 'Fats', 'Minerals'], 0, 'Amylase breaks long starch molecules into smaller sugar molecules. The atoms are rearranged into new molecules.', '7.LS1.7'],
        ['Which of these is chemical digestion?', ['Amylase breaking starch into sugars', 'Teeth grinding food', 'The tongue pushing food back', 'The stomach churning'], 0, 'Chemical digestion changes big molecules into different, smaller molecules. The others only make smaller pieces.', '7.LS1.7'],
        ['What is an enzyme?', ['A protein that speeds up a chemical reaction', 'A cell that carries oxygen', 'A tissue that stores fat', 'A signal sent by nerves'], 0, 'Enzymes speed up reactions, like breaking big food molecules into small ones.', '7.LS1.7'],
        ['The throat is shared by food and air. Which two systems meet there?', ['Digestive and respiratory', 'Skeletal and nervous', 'Circulatory and skin', 'Immune and muscular'], 0, 'Food and air share the throat. The epiglottis sends food to the esophagus and air to the windpipe.', '6.LS1.3'],
        ['Smelling pizza can make your mouth water. Which system tells the salivary glands to start?', ['Nervous system', 'Skeletal system', 'Immune system', 'Respiratory system'], 0, 'Your nose senses the smell, your brain sends a signal, and the glands start making saliva.', '6.LS1.3'],
        ['A tooth is made of enamel, dentin and pulp tissues working together. So a tooth is an...', ['Organ', 'Cell', 'Organ system', 'Atom'], 0, 'Different tissues working together for one job make an organ.', '6.LS1.3']
      ],
      esophagus: [
        ['Peristalsis works because muscle layers...', ['Squeeze behind the food and relax in front of it, in a wave', 'Stay tight the whole time', 'Pull on bones', 'Pump air'], 0, 'Muscles squeeze behind the food and relax ahead of it, so a wave pushes it along.', '6.LS1.3'],
        ['The esophagus has muscle tissue, a lining of epithelial tissue and nerve tissue. What does that show?', ['Organs are made of different tissues working together', 'Organs are made of one kind of cell', 'Tissues are bigger than organs', 'Cells are made of organs'], 0, 'An organ is a group of tissues that work together. That is a level of organization.', '6.LS1.3'],
        ['You choose when to swallow, but after that peristalsis runs on its own. What controls it?', ['The nervous system, automatically', 'Your choices only', 'The skeletal system', 'Gravity'], 0, 'Swallowing starts as a choice, then nerves run the muscle waves automatically.', '6.LS1.3'],
        ['A ring of muscle at the bottom of the esophagus is called a sphincter. What does it do?', ['Keeps stomach contents from coming back up', 'Makes saliva', 'Absorbs nutrients', 'Pumps blood'], 0, 'It opens to let food into the stomach, then closes.', '6.LS1.3'],
        ['Which systems work together during peristalsis?', ['Digestive, muscular and nervous', 'Skeletal and immune only', 'Respiratory only', 'Circulatory and skin only'], 0, 'Digestive organs, muscle tissue and nerve signals all work together.', '6.LS1.3'],
        ['The esophagus lining is smooth, with no villi. What does that suggest?', ['It moves food but absorbs very little', 'It absorbs most nutrients', 'It makes bile', 'It stores food for hours'], 0, 'Structure fits function. No villi means it is not built to absorb.', '6.LS1.3']
      ],
      stomach: [
        ['Pepsin breaks proteins into...', ['Shorter chains of amino acids', 'Simple sugars', 'Fatty acids', 'Water and salt'], 0, 'Proteins are long chains of amino acids. Pepsin cuts them into shorter chains.', '7.LS1.7'],
        ['Stomach acid has a pH of about 2. That means it is...', ['Very acidic', 'Neutral like pure water', 'Very basic', 'Not a liquid'], 0, 'A pH of 2 is strongly acidic, and pepsin works best there.', '7.LS1.7'],
        ['Which stomach action is chemical digestion?', ['Pepsin splitting protein molecules', 'Muscles churning food', 'Food sliding in from the esophagus', 'The stomach stretching'], 0, 'Chemical digestion makes new, smaller molecules. Churning only mixes and breaks pieces.', '7.LS1.7'],
        ['What does the pyloric sphincter do?', ['Lets small amounts of chyme into the small intestine', 'Keeps air out of the lungs', 'Makes bile', 'Pumps blood to the stomach'], 0, 'It opens a little at a time so the small intestine is not flooded.', '6.LS1.3'],
        ['The stomach has acid-making cells, mucus-making cells and muscle layers. What level of organization is the stomach?', ['An organ made of tissues', 'A single cell', 'A tissue', 'An organism'], 0, 'Groups of cells form tissues, and tissues working together form the stomach, an organ.', '6.LS1.3'],
        ['Stretch sensors in the stomach tell your brain you are full. Which systems are working together?', ['Digestive and nervous', 'Skeletal and respiratory', 'Circulatory and skin', 'Immune and skeletal'], 0, 'Sensors in a digestive organ send nerve signals to the brain.', '6.LS1.3']
      ],
      small: [
        ['Bile does not have enzymes. How does it help with fat?', ['It breaks big fat drops into tiny droplets so enzymes can reach them', 'It turns fat into protein', 'It absorbs the fat', 'It burns the fat'], 0, 'Bile breaks fat into tiny droplets, giving enzymes much more surface to work on.', '7.LS1.7'],
        ['Proteins are finally broken down into...', ['Amino acids', 'Glucose', 'Fatty acids', 'Starch'], 0, 'Proteins are chains of amino acids, and digestion breaks them into single amino acids.', '7.LS1.7'],
        ['Villi walls are one cell thick, with tiny blood vessels inside. Why does that help?', ['Nutrients only travel a short distance into the blood', 'It makes the villi strong like bone', 'It keeps blood out of the intestine', 'It stops absorption'], 0, 'Thin walls close to capillaries let nutrients pass into the blood quickly.', '6.LS1.3'],
        ['After absorption, your cells use amino acids to...', ['Build new proteins for growth and repair', 'Make starch', 'Store water', 'Make carbon dioxide only'], 0, 'Cells rearrange the atoms from food into new molecules your body needs.', '7.LS1.7'],
        ['Pancreas juice contains a base. Why?', ['To neutralize stomach acid so intestine enzymes can work', 'To make food taste better', 'To kill the villi', 'To make bile'], 0, 'Chyme arrives very acidic. The base brings the pH up so the enzymes in the small intestine work.', '7.LS1.7'],
        ['What would happen if the villi were worn flat?', ['Fewer nutrients would be absorbed', 'More nutrients would be absorbed', 'Food would skip the stomach', 'Nothing would change'], 0, 'Flat villi mean much less surface, so less is absorbed.', '6.LS1.3']
      ],
      large: [
        ['People and their helpful gut bacteria both benefit. What kind of relationship is that?', ['Mutualism', 'Predation', 'Competition', 'Parasitism'], 0, 'The bacteria get food and a home, and we get vitamins and help digesting. Both benefit.', '6.LS1.3'],
        ['Undigested food leaves through the large intestine. Which organs remove wastes made by cells from the blood?', ['The kidneys', 'The teeth', 'The esophagus', 'The gallbladder'], 0, 'Kidneys filter cell wastes out of the blood. That is the excretory system.', '6.LS1.3'],
        ['Some medicines kill helpful gut bacteria along with harmful ones. What might happen?', ['Digestion can get upset for a while', 'You grow extra villi', 'Your lungs stop working', 'Nothing at all'], 0, 'Losing helpful bacteria can upset digestion until they grow back.', '6.LS1.3'],
        ['Water absorbed in the large intestine goes where next?', ['Into the blood', 'Into the lungs', 'Back to the mouth', 'Into the bones only'], 0, 'Water passes into the blood, which carries it around the body.', '6.LS1.3'],
        ['Which list goes from smallest to largest?', ['Cell, tissue, organ, organ system', 'Organ, cell, tissue, organ system', 'Tissue, cell, organ system, organ', 'Organ system, organ, tissue, cell'], 0, 'Cells make tissues, tissues make organs, and organs make organ systems.', '6.LS1.3'],
        ['Which order shows the path food takes?', ['Mouth, esophagus, stomach, small intestine, large intestine', 'Mouth, stomach, esophagus, large intestine, small intestine', 'Esophagus, mouth, stomach, small intestine, large intestine', 'Mouth, esophagus, small intestine, stomach, large intestine'], 0, 'That is the whole trip you just made!', '6.LS1.3']
      ],
      blood: [
        ['In cellular respiration, glucose and oxygen react to make...', ['Carbon dioxide, water and energy', 'Starch and protein', 'Bile and acid', 'Oxygen and sugar'], 0, 'Glucose + oxygen → carbon dioxide + water + energy. The atoms are rearranged into new molecules.', '7.LS1.7'],
        ['Which part of the cell releases energy from glucose?', ['Mitochondria', 'Cell wall', 'Nucleus', 'Chloroplast'], 0, 'Mitochondria use glucose and oxygen to release energy.', '7.LS1.7'],
        ['Where do some of the carbon atoms from the glucose you ate end up?', ['In the carbon dioxide you breathe out', 'In your teeth', 'In the oxygen you breathe in', 'They disappear'], 0, 'Atoms are never destroyed. Carbon from glucose leaves in carbon dioxide or becomes part of new molecules.', '7.LS1.7'],
        ['Capillaries have walls one cell thick. Why does that help muscle cells?', ['Oxygen and glucose pass easily into the cells', 'It keeps oxygen in the blood', 'It makes blood move faster', 'It stores fat'], 0, 'Thin capillary walls let oxygen and nutrients move into cells and wastes move out.', '6.LS1.3'],
        ['The pancreas makes digestive juice and also insulin, which helps cells take in glucose. So the pancreas works in...', ['Two systems: digestive and endocrine', 'Only the skeletal system', 'Only the respiratory system', 'No body system'], 0, 'One organ can have jobs in more than one body system.', '6.LS1.3'],
        ['During a race, your breathing and heart rate both go up. Why?', ['To deliver more oxygen and glucose and remove more carbon dioxide', 'To cool the stomach', 'To digest faster', 'To make more saliva'], 0, 'Working muscles need more fuel and make more waste, so breathing and circulation speed up together.', '7.LS1.7']
      ]
    }
  };

  /* Gut Guide cards, unlocked by passing organs. */
  var GUIDE = [
    { id: 'mouth', e: '👄', n: 'Mouth', t: 'Teeth chop and grind (mechanical digestion). Saliva starts breaking down starch (chemical digestion). The tongue rolls food into a ball.' },
    { id: 'epiglottis', e: '🚪', n: 'Epiglottis', t: 'A flap at the top of the windpipe. It covers the windpipe when you swallow so food goes down the esophagus.' },
    { id: 'esophagus', e: '⬇️', n: 'Esophagus', t: 'A 10-inch muscle tube. Waves of squeezing called peristalsis push food to the stomach, even upside down.' },
    { id: 'stomach', e: '🫙', n: 'Stomach', t: 'A stretchy muscle bag. It churns food with acid and pepsin, which start breaking down proteins. Mucus protects the lining.' },
    { id: 'chyme', e: '🥣', n: 'Chyme', t: 'The thick soup food turns into in the stomach. The pyloric valve lets it out a little at a time.' },
    { id: 'liver', e: '🟤', n: 'Liver and gallbladder', t: 'The liver makes bile. The gallbladder stores it and squeezes it into the small intestine to break up fat.' },
    { id: 'pancreas', e: '🧪', n: 'Pancreas', t: 'Sends juice that breaks down carbs, proteins and fats, and neutralizes stomach acid. It also makes insulin.' },
    { id: 'small', e: '🌀', n: 'Small Intestine', t: 'About 20 feet long. This is where most digestion finishes and most nutrients are absorbed.' },
    { id: 'villi', e: '🖐️', n: 'Villi', t: 'Millions of tiny finger-like bumps with blood vessels inside. They soak nutrients into the blood.' },
    { id: 'large', e: '💧', n: 'Large Intestine', t: 'About 5 feet long and wide. It absorbs leftover water. Helpful bacteria there make some vitamins.' },
    { id: 'blood', e: '❤️', n: 'Blood and heart', t: 'The circulatory system carries nutrients from the villi and oxygen from the lungs to every cell.' },
    { id: 'cell', e: '⚡', n: 'Cells get energy', t: 'Cells use glucose and oxygen to release energy (cellular respiration) and give off carbon dioxide and water.' }
  ];
  /* which guide cards each organ unlocks */
  var UNLOCK = { mouth: ['mouth', 'epiglottis'], esophagus: ['esophagus'], stomach: ['stomach', 'chyme'], small: ['small', 'villi', 'liver', 'pancreas'], large: ['large'], blood: ['blood', 'cell'] };

  window.DD_DATA = { ITEMS: ITEMS, ORGANS: ORGANS, MEALS: MEALS, Q: Q, GUIDE: GUIDE, UNLOCK: UNLOCK };
})();

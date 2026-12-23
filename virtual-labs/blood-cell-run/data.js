/* Blood Cell Run data: places on the map, heart route steps, missions, questions and the Body Book.
   Standards: 6.LS1.3 (body systems work together), 6.LS1.2 (cell parts and what they do), 7.LS1.7 (cells use oxygen and sugar to release energy). */

/* Places on the circulation map (viewBox 0 0 400 380). Right side of the heart is drawn on the viewer's left, as in a textbook. */
const PLACES={
  vc:{t:"Vena cava",x:92,y:170},
  ra:{t:"Right atrium",x:160,y:168},
  rv:{t:"Right ventricle",x:168,y:214},
  pa:{t:"Pulmonary artery",x:166,y:116},
  lungs:{t:"Lungs",x:200,y:58},
  pv:{t:"Pulmonary vein",x:250,y:116},
  la:{t:"Left atrium",x:236,y:168},
  lv:{t:"Left ventricle",x:228,y:216},
  ao:{t:"Aorta",x:300,y:132},
  arm:{t:"Arm muscles",x:68,y:340},
  legs:{t:"Leg muscles",x:140,y:340},
  brain:{t:"Brain",x:330,y:58},
  gut:{t:"Small intestine",x:214,y:338},
  knee:{t:"Skin on the knee",x:288,y:340},
  peak:{t:"Hiking leg muscles",x:140,y:340}
};

/* One heart step: where Rubi is, the question, choices (first is right), and why each wrong choice is wrong. */
const STEPS={
  vc:{at:"vc",q:"Rubi is in the vena cava, the big vein that brings blood back from the body. Which room of the heart does she enter?",
    c:[["Right atrium","Right! Blood coming back from the body always enters the heart's right side, in the upper room called the right atrium."],
       ["Left atrium","The left atrium only gets blood fresh from the lungs. Blood from the body, low on oxygen, enters the right side."],
       ["Left ventricle","The left ventricle is the strongest pump and it sends blood out to the body, not in. Blood from the body enters an upper room on the right side."]],to:"ra"},
  ra:{at:"ra",q:"The right atrium squeezes. Where does the one-way valve let Rubi go?",
    c:[["Down into the right ventricle","Yes. The atrium is a waiting room. It fills the ventricle below it, the strong pumping room."],
       ["Through the wall into the left atrium","A wall of muscle called the septum keeps the right and left sides apart, so oxygen-poor and oxygen-rich blood don't mix."],
       ["Straight out to the lungs","Not yet. The atrium is a waiting room. It first fills the ventricle below it, and the ventricle does the big push."]],to:"rv"},
  rv:{at:"rv",q:"The right ventricle pumps hard. Which way out?",
    c:[["Pulmonary artery, to the lungs","Right. Rubi is low on oxygen, so the right side of the heart sends her to the lungs to load up."],
       ["Aorta, out to the body","The aorta leaves the left ventricle. Rubi is low on oxygen, so the right side sends her to the lungs first."],
       ["Back up into the right atrium","A valve between the two rooms snaps shut so blood can't flow backward. That snap is part of the lub-dub sound of your heartbeat."]],to:"pa"},
  pv:{at:"pv",q:"Rubi is in a pulmonary vein, full of oxygen from the lungs. Which room next?",
    c:[["Left atrium","Yes. Oxygen-rich blood from the lungs comes back to the upper room on the heart's left side."],
       ["Right atrium","The right atrium gets oxygen-poor blood from the body. Blood fresh from the lungs goes to the left side."],
       ["Right ventricle","The right ventricle pumps blood to the lungs, and Rubi just came from there. Fresh blood from the lungs goes to the left side."]],to:"la"},
  la:{at:"la",q:"The left atrium squeezes. Where next?",
    c:[["Down into the left ventricle","Right. The left atrium fills the left ventricle, the strongest pump in the heart."],
       ["Through the wall into the right atrium","The septum keeps the two sides apart. If oxygen-rich and oxygen-poor blood mixed, the body would get less oxygen."],
       ["Back to the lungs","Blood keeps moving forward. One-way valves keep it from going back the way it came."]],to:"lv"},
  lv:{at:"lv",q:"The left ventricle gives its biggest push. Which way out?",
    c:[["Aorta, out to the whole body","Yes! The left ventricle pumps into the aorta. Its wall is the thickest in the heart because it pushes blood the farthest, all the way to your toes."],
       ["Pulmonary artery, to the lungs","Rubi already has her oxygen. The pulmonary artery leaves the right ventricle. The left ventricle pumps into the aorta, out to the body."],
       ["Back into the left atrium","A valve snaps shut so blood can't go backward. That snap is part of the lub-dub sound."]],to:"ao"}
};
/* The same path as an ordering puzzle: tap the stops in the order blood flows. */
const ORDERS={
  toLungs:{q:"Tap the stops in the order Rubi goes, from the body to the lungs.",seq:["vc","ra","rv","pa"],extra:"lv"},
  toBody:{q:"Tap the stops in the order Rubi goes, from the lungs back out to the body.",seq:["pv","la","lv","ao"],extra:"ra"}
};
const ORGAN_FB="The aorta splits into smaller and smaller arteries that reach every organ. Read the mission again: which organ needs oxygen right now?";

/* Swim settings. lungs: o2 = how fast air sacs give oxygen (1 = sea level). organ: goal = oxygen to deliver. */
const MISSIONS=[
 {id:"m1",e:"💪",t:"First Lap",sub:"Carry oxygen to resting arm muscles. Learn the way through the heart.",organ:"arm",
  brief:"This is Rubi, a brand-new red blood cell. She is dark red because she has given her oxygen away. Get her through the heart to the lungs to load oxygen, then take it to the arm muscles.",
  laps:[{heart:"pick",lungs:{o2:1,germs:0},organ:{goal:5,germs:0,need:1}}],
  q:[{std:"6.LS1.2",q:"Red blood cells have no nucleus. How does that help them do their job?",c:["It leaves more room for hemoglobin, the protein that carries oxygen","It makes them heavy so they sink down to the muscles","It lets them make their own food","It helps them divide faster"],ex:"With no nucleus, a red blood cell is packed with about 270 million hemoglobin molecules, and each one holds 4 oxygen molecules."},
     {std:"6.LS1.3",q:"Which two body systems worked together on Rubi's first lap?",c:["Circulatory and respiratory","Digestive and skeletal","Nervous and immune","Integumentary and skeletal"],ex:"The respiratory system brings air into the lungs, and the circulatory system (heart, blood vessels and blood) carries the oxygen to the cells."},
     {std:"6.LS1.2",q:"Rubi was dark red coming back from the arm and bright red leaving the lungs. Why?",c:["Hemoglobin turns bright red when it holds oxygen","Blood is blue inside veins","The heart paints her red","The lungs warm her up"],ex:"Blood is always red. Hemoglobin holding oxygen is bright red, and without it the blood is a darker red. Veins only look blue through your skin."}],
  book:["rbc","color","heart","lungs"]},
 {id:"m2",e:"🏃",t:"Recess Sprint",sub:"Running at recess! Two fast laps to hard-working leg muscles.",organ:"legs",
  brief:"The bell rang and you are racing across the playground. Your leg muscle cells need much more oxygen. Your heart is beating faster, so Rubi makes two quick laps.",
  laps:[{heart:"pick",lungs:{o2:1.1,germs:1},organ:{goal:5,germs:1,need:2},bpm:140},{heart:"order",lungs:{o2:1.1,germs:1},organ:{goal:5,germs:1,need:2},bpm:160}],
  q:[{std:"6.LS1.3",q:"When you start running, what tells your heart to beat faster?",c:["Your nervous system, the brain and nerves","Your stomach","Your bones","Your skin"],ex:"Your brain senses that muscles need more and sends signals through nerves. The heart speeds up and you breathe faster."},
     {std:"7.LS1.7",q:"Why do working leg muscles need more oxygen?",c:["Their cells use oxygen to release energy from sugar, and running takes more energy","Oxygen makes muscles bigger right away","Muscles send oxygen to the bones to store","Oxygen cools the muscles down"],ex:"In cellular respiration, cells use sugar and oxygen to release energy. More running means more energy, so more oxygen."},
     {std:"6.LS1.3",q:"You breathe faster while you sprint. What does that do?",c:["Brings in more oxygen and gets rid of more carbon dioxide","Makes the heart beat slower","Sends food to the muscles","Cools the blood down to stop it moving"],ex:"The respiratory system speeds up with the circulatory system so busy cells get enough oxygen and their carbon dioxide is carried away."}],
  book:["exercise","loop"]},
 {id:"m3",e:"🧠",t:"Test Day",sub:"Your brain is working hard on a test. Squeeze through tiny brain capillaries.",organ:"brain",
  brief:"It's test day and your brain is busy. Brain capillaries are so narrow that Rubi has to go single file and bend to fit. Keep the oxygen coming.",
  laps:[{heart:"order",lungs:{o2:1,germs:1},organ:{goal:6,germs:1,need:2,narrow:true}}],
  q:[{std:"6.LS1.3",q:"Your brain is about 2% of your body's weight. About how much of your body's oxygen does it use at rest?",c:["About 20%","About 2%","More than half","Almost none"],ex:"The brain uses about 20% of your oxygen even while you rest. Its cells are always busy sending signals."},
     {std:"6.LS1.2",q:"Capillaries are so narrow red blood cells go single file. Why are their walls only one cell thick?",c:["So oxygen and carbon dioxide can pass through easily","So blood can flow backward","So they can pump like the heart","So germs can get in"],ex:"Thin walls mean gases, water and food only have a tiny distance to cross between the blood and the body's cells."},
     {std:"6.LS1.3",q:"The pulmonary artery is the only artery that carries oxygen-poor blood. Where does it take that blood?",c:["To the lungs","To the brain","To the left atrium","To the small intestine"],ex:"Arteries carry blood away from the heart. The pulmonary artery carries oxygen-poor blood from the right ventricle to the lungs."}],
  book:["capillary","brain"]},
 {id:"m4",e:"🍎",t:"Lunch Break",sub:"Sugar from lunch meets Rubi's oxygen. Watch cells release energy.",organ:"gut",
  brief:"You just ate lunch. In the small intestine, sugar from your food passes into the blood. The plasma, the liquid part of blood, carries the sugar. Rubi carries the oxygen. A cell needs both to release energy.",
  laps:[{heart:"order",lungs:{o2:1,germs:1},organ:{goal:6,germs:2,need:1,sugar:true}}],
  q:[{std:"7.LS1.7",q:"Which two things does a cell need to release energy in cellular respiration?",c:["Sugar (glucose) and oxygen","Carbon dioxide and water","Sunlight and water","Salt and protein"],ex:"Mitochondria inside cells use glucose and oxygen to release the energy the cell needs."},
     {std:"7.LS1.7",q:"What do cells give off as waste after cellular respiration?",c:["Carbon dioxide and water","Oxygen and sugar","Hemoglobin","Sunlight"],ex:"Glucose + oxygen → energy + carbon dioxide + water. The blood carries the carbon dioxide to the lungs, and you breathe it out."},
     {std:"6.LS1.3",q:"Sugar from your lunch got into the blood at the small intestine. What carried it to the cells?",c:["Plasma, the liquid part of the blood","Hemoglobin in red blood cells","White blood cells","The lungs"],ex:"Sugar dissolves in plasma. The digestive system breaks down the food, and the circulatory system delivers it."}],
  book:["resp","plasma"]},
 {id:"m5",e:"🩹",t:"Scraped Knee",sub:"You fell on the blacktop. Patch the leak with platelets while white blood cells fight germs.",organ:"knee",
  brief:"Ouch! A scrape broke the skin on your knee, and germs are getting in. Carry platelets to the leak to plug it, call white blood cells to eat the germs, and still deliver oxygen to the skin cells.",
  laps:[{heart:"order",lungs:{o2:1,germs:1},organ:{goal:5,germs:2,need:1,leak:true}}],
  q:[{std:"6.LS1.3",q:"What did the platelets do at the scrape?",c:["Stuck together to plug the leak and start a scab","Carried oxygen to the skin","Ate the germs","Made new skin right away"],ex:"Platelets are tiny cell pieces that clump at a cut. A net of protein then traps blood cells and forms a scab."},
     {std:"6.LS1.3",q:"Which blood cells destroyed the germs that got in?",c:["White blood cells","Red blood cells","Platelets","Plasma"],ex:"White blood cells are part of the immune system. They squeeze out of capillaries and swallow germs."},
     {std:"6.LS1.3",q:"Skin is part of the integumentary system. How did it work with the blood today?",c:["Skin is a barrier, and when it broke, blood sealed the hole and fought the germs","Skin pumps blood to the knee","Skin makes red blood cells","Skin breathes for the lungs"],ex:"Skin keeps germs out. When it broke, the circulatory and immune systems stepped in until new skin grew."}],
  book:["platelets","wbc"]},
 {id:"m6",e:"🏔️",t:"Mountain Hike",sub:"A class trip up Pikes Peak. Thin air, then help from new red blood cells.",organ:"peak",
  brief:"Your class is hiking near the top of Pikes Peak in Colorado, 14,115 feet up. Every breath has less oxygen, so the air sacs give Rubi less. Load every oxygen you can.",
  laps:[{heart:"order",lungs:{o2:.42,germs:0},organ:{goal:4,germs:1,need:2}},
        {heart:"order",lungs:{o2:.42,germs:0},organ:{goal:7,germs:1,need:2},buddy:true,story:"Three weeks later. Your kidneys noticed the low oxygen and sent a signal called EPO to your bone marrow. It made extra red blood cells, so Rubi has a teammate on this lap!"}],
  q:[{std:"6.LS1.3",q:"After a few weeks up high, how does the body get more oxygen to its cells?",c:["The kidneys send a signal and the bone marrow makes more red blood cells","The lungs grow a third lung","The heart stops needing oxygen","The blood turns blue"],ex:"Kidneys (urinary system) sense low oxygen and release EPO. Bone marrow (skeletal system) makes more red blood cells (circulatory system). Three systems working together."},
     {std:"6.LS1.2",q:"Where are new red blood cells made?",c:["In red bone marrow inside your bones","In the heart","In the lungs","In the stomach"],ex:"Red bone marrow makes about 2 million new red blood cells every second."},
     {std:"7.LS1.7",q:"Why does a hiker get tired faster up high?",c:["Less oxygen reaches the muscle cells, so they release less energy","Mountain air has no sugar in it","Bones get heavier up high","Cold air stops the heart"],ex:"Muscle cells need oxygen for cellular respiration. With less oxygen in each breath, they release energy more slowly."}],
  book:["altitude","marrow"]}
];

/* Organ choices offered at the aorta (the right one is the mission's). */
const ORGAN_CHOICES=["arm","legs","brain","gut","knee"];

const BOOK={
  rbc:["🔴","Red blood cells","A red blood cell is a soft, dented disc with no nucleus. That leaves room for about 270 million hemoglobin molecules, and each one carries 4 oxygen molecules. Hemoglobin has iron in it."],
  color:["🎨","Bright red, dark red","Blood full of oxygen is bright red. Blood that gave its oxygen away is a darker red. Veins look blue through your skin, but blood is never blue."],
  heart:["🫀","The heart's four rooms","Two atria on top receive blood. Two ventricles below pump it out. The right side sends blood to the lungs, and the left side sends it to the whole body. Valves are one-way doors, and their snapping shut makes the lub-dub sound."],
  lungs:["🫁","Air sacs","Your lungs have about 480 million tiny air sacs called alveoli, each wrapped in capillaries. Oxygen moves from the air into the blood, and carbon dioxide moves out to be breathed away."],
  exercise:["⚡","Exercise teamwork","When you run, your nervous system tells your heart to beat faster and your lungs to breathe faster, so more oxygen reaches busy muscle cells."],
  loop:["⏱️","One trip around","At rest, blood can leave the heart, go around the body and come back in about one minute."],
  capillary:["🧵","Capillaries","The smallest blood vessels. Their walls are one cell thick, so gases and food pass through, and they are so narrow red blood cells go single file and bend to fit."],
  brain:["🧠","A hungry brain","Your brain is about 2% of your weight but uses about 20% of your oxygen, even at rest."],
  resp:["🔋","Cellular respiration","Inside each cell, mitochondria use sugar and oxygen to release energy. Carbon dioxide and water are left over. That's why you breathe in oxygen and breathe out carbon dioxide."],
  plasma:["💧","Plasma","More than half of your blood is plasma, a yellowish liquid. It carries sugar from the small intestine, water, salts and most of the carbon dioxide."],
  platelets:["🩹","Platelets","Tiny cell pieces that stick together at a cut to plug the leak. A net of protein then traps blood cells and makes a scab."],
  wbc:["🛡️","White blood cells","They patrol the blood and swallow germs. There are far fewer of them than red blood cells, but more show up when germs get in."],
  altitude:["🏔️","Thin air","Near the top of Pikes Peak, Colorado (14,115 feet), each breath has about 40% less oxygen than at sea level. Oklahoma's highest point, Black Mesa, is 4,973 feet."],
  marrow:["🦴","New cells, old cells","Red bone marrow makes about 2 million red blood cells every second. When oxygen is low, the kidneys send a signal called EPO to make more. A red blood cell lasts about 120 days. Then the spleen recycles it and keeps its iron."]
};
const BOOK_ORDER=["rbc","color","heart","lungs","exercise","loop","capillary","brain","resp","plasma","platelets","wbc","altitude","marrow"];

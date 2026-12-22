/* Typing Quest data: units, lessons, word lists, practice texts, critters and badges.
   Each lesson is one gradebook item: row id "lab:/typing/?l=<lesson id>". NEVER change a lesson id once live
   (saved scores and critters are tied to it). Add new lessons at the end of a unit.
   Lesson kinds: keys (new keys), words, phrases, shift (capital letters), sent (sentences), nums, syms, para (paragraphs), boss (timed). */
(function () {
  var U = [
    { id: "u1", n: "Home Row Harbor", e: "⚓", c: "#1d7fbf", bg: "linear-gradient(160deg,#5cc4ef,#1d7fbf 60%,#0f4e7a)", boss: { n: "the Harbor Kraken", e: "🦑" }, f: 0.55,
      blurb: "Your fingers live on the home row: A S D F for the left hand and J K L ; for the right. Feel the bumps on F and J.",
      L: [
        { id: "u1-1", n: "F and J", k: "keys", keys: "fj", tip: "Rest your index fingers on F and J. Feel the little bumps? That is home. Your thumbs press the space bar." },
        { id: "u1-2", n: "D and K", k: "keys", keys: "dk", tip: "Your middle fingers rest on D and K, right next to your index fingers." },
        { id: "u1-3", n: "S and L", k: "keys", keys: "sl", tip: "Your ring fingers rest on S and L. Only the finger that types moves. The others stay home." },
        { id: "u1-4", n: "A and ;", k: "keys", keys: "a;", tip: "Your pinky fingers rest on A and the semicolon (;). Now all eight fingers are on the home row." },
        { id: "u1-5", n: "G and H", k: "keys", keys: "gh", tip: "Reach your left index finger over to G and your right index finger over to H, then slide back home." },
        { id: "u1-6", n: "Home Row Words", k: "words", tip: "Real words made only from home row keys. Keep your eyes on the screen, not your hands." },
        { id: "u1-b", n: "Boss: the Harbor Kraken", k: "boss", time: 60, tip: "Type as much as you can in 1 minute. Every correct letter hits the Kraken. Stay accurate: 85% or better wins." }
      ] },
    { id: "u2", n: "Top Row Peaks", e: "🏔️", c: "#5a6fd6", bg: "linear-gradient(160deg,#c9d4ff,#7f8ff0 55%,#3b4aa8)", boss: { n: "the Peak Yeti", e: "🐻‍❄️" }, f: 0.65,
      blurb: "Climb to the top row. Reach up from home, type the key, and come right back down.",
      L: [
        { id: "u2-1", n: "E and I", k: "keys", keys: "ei", tip: "Your left middle finger reaches up from D to E. Your right middle finger reaches up from K to I." },
        { id: "u2-2", n: "R and U", k: "keys", keys: "ru", tip: "Your index fingers reach up: F to R on the left, J to U on the right." },
        { id: "u2-3", n: "T and Y", k: "keys", keys: "ty", tip: "Stretch your index fingers up and in: F to T, J to Y. These are long reaches, so go slowly at first." },
        { id: "u2-4", n: "Top Row Words", k: "words", tip: "Words with the home row and the new top row keys." },
        { id: "u2-5", n: "Peak Phrases", k: "phrases", tip: "Short phrases. Press the space bar with your thumb between every word." },
        { id: "u2-b", n: "Boss: the Peak Yeti", k: "boss", time: 60, tip: "One minute against the Peak Yeti. Accuracy beats speed: 85% or better wins." }
      ] },
    { id: "u3", n: "Sky Bridge", e: "🌉", c: "#0b8a8f", bg: "linear-gradient(160deg,#a6f0ec,#2fb7b0 55%,#0b6b6f)", boss: { n: "the Storm Griffin", e: "🦅" }, f: 0.7,
      blurb: "Finish the top row with your ring and pinky fingers: W, O, Q and P.",
      L: [
        { id: "u3-1", n: "W and O", k: "keys", keys: "wo", tip: "Your ring fingers reach up: S to W on the left, L to O on the right." },
        { id: "u3-2", n: "Q and P", k: "keys", keys: "qp", tip: "Your pinky fingers reach up: A to Q, and ; to P. Keep your other fingers resting on home." },
        { id: "u3-3", n: "Sky Words", k: "words", tip: "Words that use the whole top row." },
        { id: "u3-4", n: "Bridge Phrases", k: "phrases", tip: "Phrases with every key you know so far." },
        { id: "u3-b", n: "Boss: the Storm Griffin", k: "boss", time: 60, tip: "One minute against the Storm Griffin. 85% accuracy or better wins." }
      ] },
    { id: "u4", n: "Bottom Row Bayou", e: "🐊", c: "#2e9d52", bg: "linear-gradient(160deg,#b8efc6,#4dbb6e 55%,#1d6b38)", boss: { n: "the Bayou Gator King", e: "🐊" }, f: 0.75,
      blurb: "Reach down to the bottom row. After this island you can type every letter of the alphabet.",
      L: [
        { id: "u4-1", n: "N and M", k: "keys", keys: "nm", tip: "Your right index finger reaches down from J to N and M." },
        { id: "u4-2", n: "C and V", k: "keys", keys: "cv", tip: "Your left middle finger reaches down from D to C. Your left index finger reaches down from F to V." },
        { id: "u4-3", n: "B", k: "keys", keys: "b", tip: "B is a long reach for your left index finger: down and to the right from F." },
        { id: "u4-4", n: "X and Z", k: "keys", keys: "xz", tip: "Your left ring finger reaches down from S to X. Your left pinky reaches down from A to Z." },
        { id: "u4-5", n: "Comma and Period", k: "keys", keys: ",.", tip: "Your right middle finger types the comma (,) and your right ring finger types the period (.)." },
        { id: "u4-6", n: "All the Letters", k: "words", tip: "Words from the whole alphabet. You know every letter now!" },
        { id: "u4-b", n: "Boss: the Bayou Gator King", k: "boss", time: 60, tip: "One minute against the Gator King. 85% accuracy or better wins." }
      ] },
    { id: "u5", n: "Shift Canyon", e: "🏜️", c: "#e8701a", bg: "linear-gradient(160deg,#ffd8a8,#f39a4a 55%,#a84a0e)", boss: { n: "the Canyon Thunderbird", e: "🌩️" }, f: 0.75,
      blurb: "Capital letters and punctuation. Hold Shift with the pinky on the OTHER hand from the letter you type.",
      L: [
        { id: "u5-1", n: "Left Shift", k: "shift", side: "L", tip: "For a capital letter on the right side of the keyboard (like J, K or M), hold the LEFT Shift key with your left pinky." },
        { id: "u5-2", n: "Right Shift", k: "shift", side: "R", tip: "For a capital letter on the left side (like A, S or T), hold the RIGHT Shift key with your right pinky." },
        { id: "u5-3", n: "Capital Sentences", k: "sent", pool: "cap", tip: "Every sentence starts with a capital letter and ends with a period." },
        { id: "u5-4", n: "' and ?", k: "keys", keys: "'?", tip: "Your right pinky types the apostrophe ('). For a question mark, hold left Shift and press / with your right pinky." },
        { id: "u5-5", n: "Quotes and Colons", k: "keys", keys: "\":", tip: "Quotes (\") are Shift + '. A colon (:) is Shift + ;. Both use your right pinky." },
        { id: "u5-6", n: "Punctuation Practice", k: "sent", pool: "punct", tip: "Sentences with capitals, commas, apostrophes, questions and quotes." },
        { id: "u5-b", n: "Boss: the Canyon Thunderbird", k: "boss", time: 60, tip: "One minute of real sentences. Watch your capitals! 85% accuracy or better wins." }
      ] },
    { id: "u6", n: "Number Mountain", e: "🔢", c: "#6b4bd6", bg: "linear-gradient(160deg,#ddd1ff,#9a7bf0 55%,#4a2ea8)", boss: { n: "the Number Golem", e: "🗿" }, f: 0.55,
      blurb: "The number row is the longest reach on the keyboard. Reach up, type, and come home every time.",
      L: [
        { id: "u6-1", n: "1, 2 and 3", k: "keys", keys: "123", tip: "1 is your left pinky, 2 is your left ring finger, 3 is your left middle finger. Reach up two rows from home." },
        { id: "u6-2", n: "4, 5 and 6", k: "keys", keys: "456", tip: "Your left index finger types 4 and 5. Your right index finger types 6." },
        { id: "u6-3", n: "7, 8, 9 and 0", k: "keys", keys: "7890", tip: "Right index finger types 7, middle finger 8, ring finger 9, and pinky 0." },
        { id: "u6-4", n: "Numbers in Sentences", k: "nums", tip: "Sentences with numbers, like a room number or a score." },
        { id: "u6-b", n: "Boss: the Number Golem", k: "boss", time: 60, tip: "One minute of numbers and words. 85% accuracy or better wins." }
      ] },
    { id: "u7", n: "Symbol Swamp", e: "🐸", c: "#8a6d1f", bg: "linear-gradient(160deg,#f3e3a6,#c9a23e 55%,#6b5212)", boss: { n: "the Swamp Hydra", e: "🐉" }, f: 0.5,
      blurb: "Symbols are Shift plus a number key. Use the pinky on the other hand for Shift.",
      L: [
        { id: "u7-1", n: "! @ #", k: "keys", keys: "!@#", tip: "! is Shift + 1, @ is Shift + 2, # is Shift + 3. Hold RIGHT Shift because these are left-hand keys." },
        { id: "u7-2", n: "$ % &", k: "keys", keys: "$%&", tip: "$ is Shift + 4, % is Shift + 5, & is Shift + 7." },
        { id: "u7-3", n: "* ( )", k: "keys", keys: "*()", tip: "* is Shift + 8, ( is Shift + 9, ) is Shift + 0. Hold LEFT Shift for these right-hand keys." },
        { id: "u7-4", n: "- = + and /", k: "keys", keys: "-=+/", tip: "The minus (-) and equals (=) keys are to the right of 0. Plus (+) is Shift + =. The slash (/) is next to the period." },
        { id: "u7-5", n: "Symbols in Sentences", k: "syms", tip: "Prices, percents, email addresses and math, all in real sentences." },
        { id: "u7-b", n: "Boss: the Swamp Hydra", k: "boss", time: 60, tip: "One minute of everything so far. 85% accuracy or better wins." }
      ] },
    { id: "u8", n: "Science Lab Tower", e: "🧪", c: "#c2357a", bg: "linear-gradient(160deg,#ffc9e2,#e8609e 55%,#8a1d52)", boss: { n: "Professor Glitch", e: "🤖" }, f: 0.9,
      blurb: "Type the words and ideas you use in science class.",
      L: [
        { id: "u8-1", n: "Life Science Words", k: "words", pool: "life", tip: "Words about cells, plants, animals and ecosystems." },
        { id: "u8-2", n: "Earth and Space Words", k: "words", pool: "earth", tip: "Words about rocks, weather, planets and stars." },
        { id: "u8-3", n: "Physical Science Words", k: "words", pool: "phys", tip: "Words about matter, energy, forces and waves." },
        { id: "u8-4", n: "Science Sentences", k: "sent", pool: "sci", tip: "Real science facts, one sentence at a time." },
        { id: "u8-5", n: "Science Paragraphs", k: "para", pool: "sci", tip: "Type a whole paragraph. Keep a steady rhythm." },
        { id: "u8-b", n: "Boss: Professor Glitch", k: "boss", time: 120, pool: "sci", tip: "Two minutes of science paragraphs. 90% accuracy or better wins." }
      ] },
    { id: "u9", n: "Career City", e: "🏙️", c: "#334155", bg: "linear-gradient(160deg,#cbd5e1,#64748b 55%,#1e293b)", boss: { n: "the Keyboard Dragon", e: "🐲" }, f: 1,
      blurb: "Typing for real life: emails, addresses, job applications and stories. Then face the final boss.",
      L: [
        { id: "u9-1", n: "Writing an Email", k: "para", pool: "email", tip: "Emails have a greeting, a short message and a closing." },
        { id: "u9-2", n: "Addresses and Dates", k: "sent", pool: "addr", tip: "Addresses, dates and times use capitals, numbers and commas." },
        { id: "u9-3", n: "Job Application", k: "para", pool: "job", tip: "Answers you might type on a job application." },
        { id: "u9-4", n: "Story Time", k: "para", pool: "story", tip: "Type a short story. Read ahead a word or two while you type." },
        { id: "u9-5", n: "Speed Builder", k: "para", pool: "mix", tip: "Mixed paragraphs. Try to beat your best speed while staying accurate." },
        { id: "u9-b", n: "Final Boss: the Keyboard Dragon", k: "boss", time: 180, pool: "mix", tip: "Three minutes. Everything you have learned. 90% accuracy or better wins." }
      ] }
  ];

  /* common words, all lowercase (filtered by the keys a lesson allows) */
  var WORDS = ("a as ask asks add adds all ad ads dad dads sad lad lads fad fall falls flask flasks glad gas has had hall halls half lash dash flash slash ash hash sash salad salads alas gal shall " +
    "the he she it is at its sit fit hit kit lit tie ties red rid ride rides hide hides side sides dish fish fresh shirt third thirsty tea teas sea seat heat eat eats ate late gate hate fate date state " +
    "her here hers fire tire hire dirt dear deer fear gear hear near year tree trees free three street sheet feet feel fee keep deep seed need here heard hurt hut shut gut rug rugs dug jug just jet " +
    "yet yes yard yards try tray dry fry sky skirt sir stir taste tasty treat great guest guitar ugly ruler rule rules true truth tire tired tide tidy ties tight light lights sight right fight " +
    "high sigh thigh there their these this that than then the they them thee three thick thin think thing things those though through threw throw " +
    "ear ears tear years dye eyes eye kid kids lid lids fur jar jars far art arts star stars start yarn darts dart hard hardly dark shark sharks sugar easy east eight eighty sure safe sale " +
    "use used user rust dust trust just july sky tusk duke fuel itself fridge sit fruit juice judge huge" +
    " who what where white while why we were with will was wall walls water word words work world worry wish wow owl owls row rows show shows slow snow grow grows low flow flower power tower " +
    "out our hour house mouse door floor good food look took book books cook cool pool tool school spoon soon room roof proof photo potato top stop shop hop pop pot spot spots post poster " +
    "quiet quit quite quick quickly quote quiz queen equal equip squid squirt opera people paper pepper happy apple apples page pages pet pets pie pies pig pigs pit stop step steps super purple " +
    "pour report sport sports export open opens hope hoped pool plow plot people pretty please play played player plays party pass past post press price pride proud prize " +
    "of off often or for fork form forget folder follow forest frog frogs ghost goat gold golf got grow hot hold holiday hole home how jog joke joy kitty lot loud love low lower lost most mostly " +
    "no not now new news night nine nice name names and any many man men mean meat moon more morning mother music must my much number numbers near never next north nose note nothing " +
    "can come came cat cats cake call calm camp car card care carry case catch cell cells city class clean clear climb clock close cloud clouds coat cold color comb cook copy corn count cover cow " +
    "very van vote voice visit view vine vest vet even ever every eleven seven give gave have live love move over river silver travel above " +
    "be by bed bee best big bike bird birds black blue boat body bone box boy bread break bright bring brown bug bus busy but buy baby back bad bag ball band bank bark base bat bath beach bean bear beat " +
    "box fox six fix mix next text extra exit taxi wax " +
    "zoo zero zip zone zebra lazy maze size prize freeze frozen dozen " +
    "able about after again air also always animal animals another answer around away began begin being below between both brain bridge brother build busy " +
    "change chair children circle class country cross dance day days different does dog dogs done down draw dream drink drive during each early earth earn else end energy enjoy enough " +
    "family farm fast father favorite few field find first five floor fly follow found four friend friends from front full fun funny game games garden girl glass go goes gone green ground group grow " +
    "hand hands help hill hike horse hotel idea important inside island job jump jumps keep key keys kind king kitchen knee knew know land large last laugh learn leave left leg less lesson letter " +
    "line list listen little long lunch made make map mark math matter maybe middle mile milk mind minute miss money month mountain much " +
    "music name nature never noon ocean office okay old once only orange other outside own paint pair park part pencil person picture piece place plan plant plants point pond problem puzzle " +
    "question rain ran reach read ready real rest rice ring road rock rocket rocks run running said same sand save saw say science second see seen send sentence set shape sharp shell short " +
    "should sing sister sleep small smile snake soccer some song sound south space speak speed spell spring square stand still stone stop story strong study summer sun sunny table tail take talk " +
    "team teacher tell ten test thank time today together told tomorrow tonight town toy track trade train trip truck turn turtle twelve two under until up upon us usual valley wait walk want warm " +
    "wash watch wave way weather week well went west wet wheel when which wild win wind window winter wolf wonder wood write wrong yellow you young your").split(/\s+/).filter(function (w, i, a) { return w && a.indexOf(w) === i; });

  var SCIWORDS = {
    life: "cell cells nucleus membrane cytoplasm chloroplast mitochondria organism organ tissue system plant plants animal animals ecosystem habitat producer consumer decomposer predator prey food web energy photosynthesis oxygen carbon dioxide adaptation trait traits inherit gene genes species population community fungi bacteria microscope root stem leaf leaves seed pollen flower".split(" "),
    earth: "rock rocks mineral minerals fossil fossils erosion weathering sediment volcano earthquake plate plates crust mantle core magma lava glacier river delta canyon weather climate cloud clouds rain humidity pressure front tornado hurricane planet planets moon orbit gravity star stars galaxy comet asteroid solar system telescope season tide axis".split(" "),
    phys: "matter mass volume density atom atoms molecule element compound mixture solid liquid gas melting freezing boiling energy force forces motion speed velocity friction gravity magnet magnetic electric circuit current battery wave waves sound light heat thermal kinetic potential reaction chemical physical".split(" ")
  };

  var SENT = {
    cap: ["Sam and Kim like to read.", "Jill has a red kite.", "Maria will meet Owen at the park.", "Oklahoma has red dirt.", "Tuesday is a test day.", "Luis and Ana play soccer.", "Grace found a frog by the pond.",
      "Mr. Walker likes science.", "Nora drew a map of Texas.", "Ben and Hope ate tacos.", "Paris is in France.", "Ruby read a book about owls.", "Zoe has a black cat named Pepper.", "June is warm and sunny.",
      "Ivan rode his bike to school.", "Kayla and Jose won the race.", "Lake Tenkiller is in Oklahoma.", "The Arkansas River runs through Tulsa.", "Max and Eli made a volcano.", "Dad and I went fishing on Saturday."],
    punct: ["Where is my pencil?", "It's time for lunch, so let's go.", "\"Look out!\" said Mia.", "Can you hear the thunder?", "I can't find my shoe.", "The answer is: three.", "We need eggs, milk, and bread.",
      "\"Is it ready yet?\" asked Leo.", "Don't forget your coat; it's cold.", "What time does the bus leave?", "Mr. Walker said, \"Great job, class.\"", "My dog's name is Biscuit.", "Is this your book, Ava?",
      "\"I did it!\" yelled Sam.", "They're going to the lake, aren't they?", "Bring three things: a pen, a book, and a snack."],
    sci: ["All living things are made of cells.", "Plants use sunlight, water, and carbon dioxide to make food.", "The Earth spins on its axis once every day.", "Matter is anything that has mass and takes up space.",
      "Sound travels as a wave through air, water, and solids.", "A food web shows how energy moves through an ecosystem.", "Fossils tell us about life long ago.", "The Moon orbits the Earth about once a month.",
      "Friction is a force that slows things down.", "Water can be a solid, a liquid, or a gas.", "Decomposers break down dead plants and animals.", "Gravity pulls objects toward each other.",
      "The mitochondria give the cell energy.", "Weathering breaks rocks into smaller pieces.", "A circuit needs a path for the current to flow.", "Light can be reflected, absorbed, or transmitted."],
    addr: ["Marble City School, Marble City, OK 74945", "Monday, January 4, 2027", "The bus leaves at 7:45 a.m. and returns at 3:15 p.m.", "Science Fair: Thursday, February 11, at 6:00 p.m.",
      "123 Main Street, Sallisaw, OK 74955", "Room 14, Building B", "Due date: Friday, March 5", "Call (555) 010-2468 after 4:00 p.m.", "Saturday, April 17, 2027 at 10:30 a.m.", "456 Oak Avenue, Tulsa, OK 74103"]
  };

  var PARA = {
    sci: ["Cells are the building blocks of life. Some living things, like bacteria, are made of just one cell. Others, like you, are made of trillions of cells working together. Each cell has parts that do different jobs.",
      "A volcano forms where melted rock, called magma, rises up through the crust. When magma reaches the surface, it is called lava. Lava cools and hardens into new rock, and over time the volcano grows taller.",
      "Energy is never made or destroyed. It only changes from one form to another. When you ride a bike down a hill, potential energy changes into kinetic energy, and some of it turns into heat from friction.",
      "The water cycle moves water around the Earth. The sun heats water so it evaporates. The water vapor cools and condenses into clouds. Then it falls back to the ground as rain, snow, sleet, or hail.",
      "Oklahoma gets more tornadoes than most places in the world. Warm, wet air from the Gulf of Mexico meets cool, dry air from the north. When these air masses crash together, strong storms can form.",
      "A food chain starts with a producer, like grass. A rabbit eats the grass, and a hawk eats the rabbit. When the hawk dies, decomposers like worms and fungi break it down and return nutrients to the soil."],
    email: ["Hi Mr. Walker,\nI was absent on Monday because I was sick. Could you tell me what I missed in science? I would like to make up the lab this week.\nThank you,\nJordan",
      "Dear Coach Smith,\nThank you for letting me join the team this year. I learned a lot and had fun. I hope I can play again next season.\nSincerely,\nAlex",
      "Hello Ms. Lopez,\nOur group finished the poster for the science fair. We still need a table near an outlet for our model. Is that okay?\nThanks,\nTaylor"],
    job: ["Why do you want this job? I want to work here because I enjoy helping people. I am friendly, I show up on time, and I like to learn new things.",
      "What are your strengths? I am a hard worker and a good listener. I can type quickly and use a computer. I work well with others on a team.",
      "Tell us about a time you solved a problem. When our class project fell behind, I made a list of what was left and helped each person pick a job. We finished on time."],
    story: ["The storm rolled in fast. Maya grabbed her backpack and ran for the barn. Thunder shook the ground. Inside, she found a tiny, wet kitten hiding in the hay. She wrapped it in her jacket and waited for the rain to stop.",
      "On the first day of the science fair, Leo's volcano would not erupt. He checked the baking soda. He checked the vinegar. Then he saw it: the cap was still on the bottle. Everyone laughed, and then the lava came pouring out.",
      "Deep in the cave, the flashlight flickered. Sam held his breath and listened. Drip. Drip. Something glittered on the wall. It was a vein of shiny quartz, sparkling like stars. He had found the treasure at last."],
    mix: []
  };
  PARA.mix = PARA.sci.concat(PARA.story, PARA.job);

  /* numbers and symbols practice sentences */
  var NUMS = ["Room 12 has 24 desks and 3 sinks.", "The game ended 21 to 17.", "We read pages 45 to 60 tonight.", "There are 365 days in a year.", "My locker number is 1089.", "The trip is 140 miles each way.",
    "Water boils at 212 degrees and freezes at 32.", "Our class collected 1,250 cans.", "The Earth is about 93 million miles from the sun.", "I scored 98 on my test.", "Bus 7 leaves at 3:20.", "Grandpa was born in 1958."];
  var SYMS = ["The book costs $12 and the pen costs $3.", "I got 95% on the quiz!", "Email me at student@school.org today.", "Use #science in your post.", "3 + 4 = 7 and 10 - 6 = 4.", "Wow! We won the game!",
    "Tom & Jerry is a cartoon.", "Half of 50 is 25 (fifty / 2 = 25).", "Is 6 * 7 = 42? Yes!", "Sale: 30% off all shirts, now $14.", "The team-building game starts at 2:30.", "My score went up 15%!"];

  /* critters: one per lesson (by lesson id), a legendary per boss, mythics for big badges.
     [name, emoji, rarity (c u r e l m), fact] */
  var CRIT = {
    "u1-1": ["Fin the Fish", "🐟", "c", "Fin swims in a straight line from F to J and back again."],
    "u1-2": ["Dash the Dolphin", "🐬", "c", "Dolphins sleep with half their brain at a time. Dash types with both hands."],
    "u1-3": ["Sly the Seal", "🦭", "u", "Seals can hold their breath for over an hour. Sly holds the S and L keys."],
    "u1-4": ["Anchor the Crab", "🦀", "u", "Crabs walk sideways, just like your pinkies reaching for A and ;."],
    "u1-5": ["Gill the Shark", "🦈", "r", "Sharks have been around longer than trees. Gill guards the G and H keys."],
    "u1-6": ["Octo-Keys", "🐙", "e", "An octopus has eight arms. You have eight fingers on the home row. Coincidence?"],
    "u1-b": ["Kraken Keymaster", "🦑", "l", "The Kraken was a legend of the sea. Now it is a legend in your collection."],
    "u2-1": ["Ike the Ibex", "🐐", "c", "Ibex can climb cliffs that look straight up and down."],
    "u2-2": ["Rocky Raccoon", "🦝", "c", "Raccoons have super-sensitive front paws, like fingertips on the keys."],
    "u2-3": ["Tiny the Yak", "🐂", "u", "Yaks live high in the mountains where the air is thin and cold."],
    "u2-4": ["Marmot Max", "🐿️", "r", "Marmots whistle to warn each other when danger is near."],
    "u2-5": ["Snowy the Fox", "🦊", "e", "Arctic foxes can hear animals moving under the snow."],
    "u2-b": ["Polar Peakguard", "🐻‍❄️", "l", "Polar bears have black skin under their white fur to soak up heat."],
    "u3-1": ["Whirly Wren", "🐦", "c", "A tiny wren can sing a song with over 100 notes."],
    "u3-2": ["Quill the Porcupine", "🦔", "u", "A porcupine has about 30,000 quills. Quill only needs Q and P."],
    "u3-3": ["Puffin Pop", "🐧", "r", "Puffins can carry a dozen fish in their beak at once."],
    "u3-4": ["Storm Bat", "🦇", "e", "Bats find their way in the dark with echoes, a kind of sound wave."],
    "u3-b": ["Thunder Griffin", "🦅", "l", "Half eagle, half lion, all speed. The Griffin rules the sky."],
    "u4-1": ["Newt Ned", "🦎", "c", "Newts can grow back a lost leg or tail."],
    "u4-2": ["Cricket Cal", "🦗", "c", "You can tell the temperature by counting a cricket's chirps."],
    "u4-3": ["Bubbles the Frog", "🐸", "u", "Frogs drink water through their skin instead of their mouths."],
    "u4-4": ["Zigzag the Snake", "🐍", "u", "Snakes smell with their tongues."],
    "u4-5": ["Turbo the Turtle", "🐢", "r", "Turtles have lived on Earth since the time of the dinosaurs."],
    "u4-6": ["Heron Hal", "🦩", "e", "Wading birds stand perfectly still, then strike fast. Patience, then speed."],
    "u4-b": ["Gator King", "🐊", "l", "Alligators have been around for over 35 million years."],
    "u5-1": ["Lefty the Lizard", "🦎", "c", "Some lizards run on their back legs when they need speed."],
    "u5-2": ["Righty the Roadrunner", "🐓", "c", "Roadrunners can run about 20 miles per hour across the desert."],
    "u5-3": ["Cappy the Coyote", "🐺", "u", "Coyotes live in every state in the US except Hawaii."],
    "u5-4": ["Quest the Quail", "🐤", "u", "Baby quail can run as soon as they hatch."],
    "u5-5": ["Cactus Wren", "🌵", "r", "The cactus wren builds its nest inside spiny cactus to stay safe."],
    "u5-6": ["Scorpion Scout", "🦂", "e", "Scorpions glow blue-green under ultraviolet light."],
    "u5-b": ["Canyon Thunderbird", "🌩️", "l", "A bird of fire and thunder that lives where the canyon meets the sky."],
    "u6-1": ["Counting Peacock", "🦚", "c", "A peacock's tail can have over 150 eye spots. Can you count them?"],
    "u6-2": ["Abacus Ant", "🐜", "c", "Ants count their steps to find their way back home."],
    "u6-3": ["Digit the Deer", "🦌", "u", "A deer's antlers grow back bigger every year."],
    "u6-4": ["Bighorn Bo", "🐏", "r", "Bighorn sheep can climb mountains with hooves that grip like rubber."],
    "u6-b": ["Number Golem", "🗿", "l", "A giant made of stone and numbers. It only obeys accurate typists."],
    "u7-1": ["Hashtag Hopper", "🐇", "c", "Rabbits can jump about 3 feet high."],
    "u7-2": ["Dollar Duck", "🦆", "c", "A duck's feathers are waterproof."],
    "u7-3": ["Paren the Parrot", "🦜", "u", "Some parrots can learn over 100 words."],
    "u7-4": ["Plus the Platypus", "🦫", "r", "Platypuses lay eggs and sense electric fields in the water."],
    "u7-5": ["Symbol Salamander", "🦎", "e", "Axolotls are salamanders that stay young-looking their whole lives."],
    "u7-b": ["Swamp Hydra", "🐉", "l", "Every time you typed a symbol right, one of its heads went to sleep."],
    "u8-1": ["Cell-ina the Amoeba", "🦠", "c", "An amoeba moves by changing its shape."],
    "u8-2": ["Comet the Cat", "🐱", "c", "This cat has been to the Moon. (Okay, only in its dreams.)"],
    "u8-3": ["Atom Ant", "🧲", "u", "Magnets pull on iron, nickel and cobalt."],
    "u8-4": ["Doctor Dino", "🦖", "r", "T. rex had teeth as long as bananas."],
    "u8-5": ["Glow Worm Gus", "🐛", "e", "Some glow worms make their own light. That is called bioluminescence."],
    "u8-b": ["Professor Glitch", "🤖", "l", "A robot scientist who tried to scramble every science word. You fixed them all."],
    "u9-1": ["Inbox Owl", "📬", "c", "The first email was sent in 1971."],
    "u9-2": ["Calendar Koala", "🐨", "c", "Koalas sleep up to 20 hours a day, so they need a good calendar."],
    "u9-3": ["Resume Rhino", "🦏", "u", "A rhino's horn is made of keratin, the same stuff as your fingernails."],
    "u9-4": ["Storyteller Sloth", "🦥", "r", "Sloths are slow, but they never miss a branch. Accuracy first!"],
    "u9-5": ["Speedy Cheetah", "🐆", "e", "Cheetahs go from 0 to 60 miles per hour in about 3 seconds."],
    "u9-b": ["Keyboard Dragon", "🐲", "l", "The final boss. Anyone who beats the Keyboard Dragon is a true Typing Legend."],
    /* mythics (from badges) */
    "m-acc": ["Laser Owl", "🦉", "m", "Earned by typing a whole lesson with 100% accuracy."],
    "m-spd": ["Lightning Unicorn", "🦄", "m", "Earned by typing 40 words per minute on a boss or test."],
    "m-combo": ["Combo Phoenix", "🔥", "m", "Earned with a 150-key combo: 150 keys in a row with no mistakes."],
    "m-meteor": ["Space Axolotl", "🚀", "m", "Earned by reaching wave 8 in Word Meteors."],
    "m-daily": ["Sunrise Rooster", "🌅", "m", "Earned by finishing 5 Daily Challenges."],
    "m-all": ["Golden Keyboard", "⌨️", "m", "Earned by beating every boss in Typing Quest."]
  };
  var RAR = { c: ["Common", "#8f8f8f"], u: ["Uncommon", "#1aa31a"], r: ["Rare", "#0070dd"], e: ["Epic", "#a335ee"], l: ["Legendary", "#ff8000"], m: ["Mythic", "#c9a227"] };

  var RANKS = [[0, "Rookie Typist", "🐣"], [10, "Key Cadet", "🎒"], [30, "Word Ranger", "🧭"], [60, "Letter Knight", "🛡️"], [100, "Speed Wizard", "🧙"], [140, "Keyboard Legend", "👑"]];

  window.TQ_DATA = { U: U, WORDS: WORDS, SCIWORDS: SCIWORDS, SENT: SENT, PARA: PARA, NUMS: NUMS, SYMS: SYMS, CRIT: CRIT, RAR: RAR, RANKS: RANKS,
    /* WPM goals by grade (the speed part of a grade). A unit's goal = base x the unit's f. */
    GOAL: { 5: 18, 6: 22, 7: 26, 8: 30 } };
})();

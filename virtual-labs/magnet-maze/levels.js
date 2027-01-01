/* Magnet Maze chapters, levels, prediction and check questions.
   Board 800 x 500. Walls [x, y, w, h]. Pits [x, y, r]. Bolts [x, y]. Magnets: id (letter shown on the board),
   x, y, turns (coil turns, electromagnets), perm: true + s + pole for permanent magnets, pole for electromagnets.
   dial: batteries can be changed. flip: the current can be reversed (pole). energy: max and par (battery units; 1 battery for 1 second = 1).
   sol: a written solution the level test runs (engine.solve), kept here so every level is proven beatable with 3 stars. */
var MM_CH = [
  { id: "c1", n: "The Pull", i: "🧲", std: "8.PS2.5",
    intro: "A magnet can pull on steel without touching it. That is a force at a distance, and the space around the magnet where you can feel it is its magnetic field. Each magnet in the floor is an electromagnet: a coil of wire that only acts like a magnet while electric current flows through it.",
    how: "Tap a magnet (or press its letter key) to switch it on or off. The steel ball rolls toward any magnet that is on. Hop the ball from magnet to magnet to reach the green dock." },
  { id: "c2", n: "Power Up", i: "🔋", std: "8.PS2.3",
    intro: "You can change how strong an electromagnet is. More current (more batteries) makes it stronger. More turns of wire in the coil make it stronger too. Stronger magnets reach farther, but they drain your battery faster.",
    how: "Use the battery buttons under each magnet to pick 1, 2 or 3 batteries. Watch the faint ring: it shows how far that magnet can start a resting ball moving." },
  { id: "c3", n: "Poles Apart", i: "↔️", std: "8.PS2.3",
    intro: "Now the ball is a magnet puck with its north pole facing up. Like poles repel and unlike poles attract. A floor magnet with N facing up pushes the puck away, and one with S facing up pulls it in. Reversing the current in an electromagnet swaps its poles.",
    how: "Use the N/S button under a magnet to reverse its current. Red means north is up, blue means south is up. Permanent magnets (gray ring) are always on, and their poles never change." },
  { id: "c4", n: "Field Master", i: "🧭", std: "8.PS2.5",
    intro: "Magnetic fields are invisible, but a compass shows them. Turn on the field view to see little compass needles point the way the field goes: away from north poles and toward south poles. Steel doors slide open when their magnet pulls them, and ice makes the ball slide.",
    how: "Tap the compass button to show the field. Plan each move before you switch a magnet on, and keep an eye on your battery." }
];

var MM_L = [
  /* ---------- Chapter 1: The Pull ---------- */
  { id: "l1", ch: "c1", n: "Switch It On", ball: "steel", start: [150, 250], dock: [620, 250],
    tip: "Turn on magnet A. When the ball gets there, turn A off and turn on B.",
    lesson: "The ball moved toward the magnets without anything touching it. Magnets push and pull across empty space.",
    walls: [[16, 16, 768, 130], [16, 354, 768, 130]], pits: [], bolts: [[510, 250]],
    mags: [{ id: "A", x: 390, y: 250, turns: 20 }, { id: "B", x: 620, y: 250, turns: 20 }],
    energy: { max: 40, par: 13 },
    sol: [["on", "A"], ["at", "A"], ["off", "A"], ["on", "B"], ["at", "B"]] },

  { id: "l2", ch: "c1", n: "Around the Corner", ball: "steel", start: [90, 96], dock: [280, 360],
    tip: "The wall is in the way, so go around it. Only turn on the next magnet when the ball is resting on the one before.",
    lesson: "A magnet pulls in a straight line toward itself. To go around a corner, you need a magnet at the corner.",
    walls: [[16, 176, 540, 24]], pits: [], bolts: [[410, 96], [700, 320]],
    mags: [{ id: "A", x: 300, y: 96, turns: 20 }, { id: "B", x: 520, y: 96, turns: 20 }, { id: "C", x: 690, y: 190, turns: 20 },
      { id: "D", x: 700, y: 400, turns: 20 }, { id: "E", x: 500, y: 360, turns: 20 }, { id: "F", x: 280, y: 360, turns: 20 }],
    energy: { max: 65, par: 28 },
    sol: [["on", "A"], ["at", "A"], ["off", "A"], ["on", "B"], ["at", "B"], ["off", "B"], ["on", "C"], ["at", "C"], ["off", "C"], ["on", "D"], ["at", "D"],
      ["off", "D"], ["on", "E"], ["at", "E"], ["off", "E"], ["on", "F"], ["at", "F"]] },

  { id: "l3", ch: "c1", n: "Mind the Pits", ball: "steel", start: [90, 250], dock: [690, 400],
    tip: "The ball rolls in a straight line to the magnet that is on. Check that the line does not cross a pit.",
    lesson: "Forces have a direction. The ball always moves along the line toward the magnet that is pulling it.",
    walls: [], pits: [[300, 250, 40], [540, 330, 40], [430, 430, 34]], bolts: [[340, 120], [668, 300]],
    mags: [{ id: "A", x: 230, y: 120, turns: 20 }, { id: "B", x: 450, y: 120, turns: 20 }, { id: "C", x: 470, y: 250, turns: 20 },
      { id: "D", x: 640, y: 210, turns: 20 }, { id: "E", x: 690, y: 400, turns: 20 }],
    energy: { max: 40, par: 18 },
    sol: [["on", "A"], ["at", "A"], ["off", "A"], ["on", "B"], ["at", "B"], ["off", "B"], ["on", "D"], ["at", "D"], ["off", "D"], ["on", "E"], ["at", "E"]] },

  { id: "l4", ch: "c1", n: "Too Far Away", ball: "steel", start: [110, 250], dock: [700, 250],
    predict: { q: "Magnet C is about 3 times farther from the ball than magnet A. If you turn on only C, what will happen?",
      o: ["The ball will not move, because the pull is too weak that far away", "The ball will roll to C at the same speed", "The ball will roll away from C", "The ball will roll to C faster"], a: 0,
      why: "Magnetic force gets much weaker as distance grows. Far from the magnet, the pull is too weak to start the ball rolling." },
    tip: "Try turning on C first and watch what happens. Then use a closer magnet to bring the ball near C.",
    lesson: "Magnetic force gets weaker as the distance gets bigger. A magnet that is far away may not move the ball at all.",
    walls: [[16, 16, 768, 110], [16, 374, 240, 110], [420, 374, 364, 110]], pits: [], bolts: [[460, 250], [340, 420]],
    mags: [{ id: "A", x: 330, y: 250, turns: 20 }, { id: "B", x: 340, y: 430, turns: 20 }, { id: "C", x: 560, y: 250, turns: 20 }, { id: "D", x: 700, y: 250, turns: 20 }],
    energy: { max: 45, par: 19 },
    sol: [["on", "A"], ["at", "A"], ["off", "A"], ["on", "B"], ["at", "B"], ["off", "B"], ["on", "A"], ["at", "A"], ["off", "A"], ["on", "C"], ["at", "C"], ["off", "C"], ["on", "D"], ["at", "D"]] },

  /* ---------- Chapter 2: Power Up ---------- */
  { id: "l5", ch: "c2", n: "Turn Up the Current", ball: "steel", start: [110, 250], dock: [700, 250], dial: true,
    predict: { q: "Magnet A is too far away to pull the ball with 1 battery. What change could make A pull the ball from here?",
      o: ["Use more batteries to send more current through A's coil", "Turn A off and on faster", "Use fewer batteries", "Nothing can make it stronger"], a: 0,
      why: "More current through the coil makes an electromagnet stronger, so it can pull from farther away." },
    tip: "Try A with 1 battery, then 2, then 3. Turn batteries back down when you can to save energy.",
    lesson: "More current makes an electromagnet stronger, so it pulls from farther away. It also uses up the battery faster.",
    walls: [[16, 16, 768, 60], [16, 424, 768, 60]], pits: [[330, 380, 36]], bolts: [[500, 130], [600, 185]],
    mags: [{ id: "A", x: 500, y: 250, turns: 20 }, { id: "B", x: 500, y: 120, turns: 20 }, { id: "C", x: 700, y: 250, turns: 20 }],
    energy: { max: 60, par: 26 },
    sol: [["bat", "A", 3], ["on", "A"], ["near", 470, 250, 30], ["bat", "A", 1], ["at", "A"], ["off", "A"], ["on", "B"], ["at", "B"], ["off", "B"], ["bat", "C", 2], ["on", "C"], ["at", "C"]] },

  { id: "l6", ch: "c2", n: "Big Coil, Small Coil", ball: "steel", start: [80, 400], dock: [640, 110], dial: true,
    tip: "Magnet A has a small coil (10 turns). Magnet B has a big coil (40 turns). Count the rings on each magnet.",
    lesson: "More turns of wire in the coil make a stronger electromagnet, even with the same current.",
    walls: [[16, 16, 280, 200], [430, 300, 354, 184]], pits: [[380, 262, 24], [600, 260, 30]], bolts: [[440, 271], [560, 175]],
    mags: [{ id: "A", x: 280, y: 400, turns: 10 }, { id: "B", x: 640, y: 110, turns: 40 }],
    energy: { max: 55, par: 23 },
    sol: [["bat", "A", 2], ["on", "A"], ["at", "A"], ["off", "A"], ["bat", "B", 2], ["on", "B"], ["at", "B"]] },

  { id: "l7", ch: "c2", n: "Walls Don't Block It", ball: "steel", start: [170, 150], dock: [700, 420], dial: true,
    predict: { q: "Magnet A is on the other side of a wooden wall. If you turn A on, will it still pull the ball?",
      o: ["Yes, magnetic force acts through wood", "No, the wall blocks all magnetic force", "Only if the wall is touching the magnet", "It will push the ball instead"], a: 0,
      why: "Magnetic fields pass right through wood, plastic, paper and air. The wall can stop the ball, but not the pull." },
    tip: "Turn on A. The wall stops the ball but not the pull, so the ball slides along the wall toward the gap.",
    lesson: "Magnetic force acts through wood, plastic and air. Only the ball is stopped by the wall, not the field.",
    walls: [[300, 16, 24, 380], [470, 110, 24, 374]], pits: [[560, 420, 30]], bolts: [[286, 300], [620, 190]],
    mags: [{ id: "A", x: 400, y: 430, turns: 20 }, { id: "B", x: 400, y: 66, turns: 20 }, { id: "C", x: 620, y: 66, turns: 20 }, { id: "D", x: 620, y: 300, turns: 20 }, { id: "E", x: 700, y: 420, turns: 20 }],
    energy: { max: 105, par: 47 },
    sol: [["bat", "A", 3], ["on", "A"], ["at", "A"], ["off", "A"], ["bat", "B", 3], ["on", "B"], ["near", 400, 120, 40], ["bat", "B", 1], ["at", "B"], ["off", "B"], ["on", "C"], ["at", "C"], ["off", "C"], ["on", "D"], ["at", "D"], ["off", "D"], ["on", "E"], ["at", "E"]] },

  { id: "l8", ch: "c2", n: "Battery Saver", ball: "steel", start: [100, 250], dock: [700, 250], dial: true,
    tip: "You can pull straight to the big magnet with 3 batteries, or hop with 1 battery at a time. Which uses less energy?",
    lesson: "A strong magnet for a long time uses a lot of energy. Engineers choose the smallest current that gets the job done.",
    walls: [[16, 16, 768, 90], [16, 394, 768, 90]], pits: [[400, 160, 30], [400, 340, 30]], bolts: [[300, 250], [500, 250]],
    mags: [{ id: "A", x: 260, y: 250, turns: 20 }, { id: "B", x: 420, y: 250, turns: 20 }, { id: "C", x: 580, y: 250, turns: 20 }, { id: "D", x: 700, y: 250, turns: 40 }],
    energy: { max: 40, par: 12 },
    sol: [["on", "A"], ["at", "A"], ["off", "A"], ["on", "B"], ["at", "B"], ["off", "B"], ["on", "C"], ["at", "C"], ["off", "C"], ["on", "D"], ["at", "D"]] },

  /* ---------- Chapter 3: Poles Apart ---------- */
  { id: "l9", ch: "c3", n: "Like Poles Push", ball: "puck", start: [150, 250], dock: [660, 250], flip: true,
    predict: { q: "The puck has its north pole facing up. Magnet A also has north facing up. What happens when A turns on?",
      o: ["A pushes the puck away, because like poles repel", "A pulls the puck in, because like poles attract", "Nothing, because poles do not matter", "The puck spins but does not move"], a: 0,
      why: "Like poles (N and N, or S and S) repel. Unlike poles (N and S) attract." },
    tip: "A has N up, just like the puck, so it pushes. B has S up, so it pulls. Let A push, then let B catch the puck.",
    lesson: "Like poles repel and unlike poles attract. A magnet can push as well as pull.",
    walls: [[16, 16, 768, 140], [16, 344, 768, 140]], pits: [], bolts: [[330, 250], [520, 250]],
    mags: [{ id: "A", x: 100, y: 250, turns: 20, pole: "N" }, { id: "B", x: 660, y: 250, turns: 20, pole: "S" }],
    energy: { max: 40, par: 7 },
    sol: [["on", "A"], ["t", 1.2], ["off", "A"], ["on", "B"], ["at", "B"]] },

  { id: "l10", ch: "c3", n: "Flip the Current", ball: "puck", start: [120, 380], dock: [680, 120], flip: true,
    tip: "Reverse the current to swap a magnet's poles. S up pulls the puck in. N up pushes it away.",
    lesson: "Reversing the current in an electromagnet swaps its north and south poles.",
    walls: [[16, 16, 440, 230], [560, 260, 224, 224]], pits: [[520, 440, 30]], bolts: [[330, 380], [590, 215]],
    mags: [{ id: "A", x: 350, y: 380, turns: 20, pole: "N" }, { id: "B", x: 510, y: 300, turns: 20, pole: "N" }, { id: "C", x: 680, y: 120, turns: 20, pole: "N" }],
    energy: { max: 40, par: 17 },
    sol: [["pole", "A", "S"], ["on", "A"], ["at", "A"], ["off", "A"], ["pole", "B", "S"], ["on", "B"], ["at", "B"], ["off", "B"], ["pole", "C", "S"], ["on", "C"], ["at", "C"]] },

  { id: "l11", ch: "c3", n: "Bumper Lane", ball: "puck", start: [120, 250], dock: [690, 250], flip: true, dial: true,
    tip: "The gray magnets are permanent with N up. They push the puck away and keep it off the pits. A steel ball would stick to them!",
    lesson: "Permanent magnets are always on. Their like poles keep the puck away, the way bumpers work.",
    walls: [[16, 16, 768, 90], [16, 394, 768, 90]], pits: [[370, 124, 26], [570, 376, 26], [570, 124, 26], [370, 376, 26]], bolts: [[370, 250], [570, 250]],
    mags: [{ id: "P", x: 370, y: 162, perm: true, s: 0.25, pole: "N" }, { id: "Q", x: 370, y: 338, perm: true, s: 0.25, pole: "N" }, { id: "R", x: 570, y: 162, perm: true, s: 0.25, pole: "N" }, { id: "S", x: 570, y: 338, perm: true, s: 0.25, pole: "N" },
      { id: "A", x: 300, y: 250, turns: 20, pole: "S" }, { id: "B", x: 470, y: 250, turns: 20, pole: "S" }, { id: "C", x: 690, y: 250, turns: 20, pole: "S" }],
    energy: { max: 40, par: 16 },
    sol: [["on", "A"], ["at", "A"], ["off", "A"], ["bat", "B", 2], ["on", "B"], ["near", 440, 250, 30], ["bat", "B", 1], ["at", "B"], ["off", "B"], ["bat", "C", 2], ["on", "C"], ["near", 640, 250, 30], ["bat", "C", 1], ["at", "C"]] },

  { id: "l12", ch: "c3", n: "Tug of War", ball: "puck", start: [250, 250], dock: [680, 430], flip: true, dial: true,
    tip: "Two forces can work together. Let A push the puck (N up) while B pulls it (S up). Then send it down the chute.",
    lesson: "When two magnetic forces act on the puck at once, they add up. A push from behind and a pull from ahead work as a team.",
    walls: [[16, 16, 768, 90], [16, 330, 620, 154], [724, 330, 60, 154]], pits: [[400, 150, 30], [400, 350, 30]], bolts: [[400, 250], [560, 250]],
    mags: [{ id: "A", x: 120, y: 250, turns: 20, pole: "S" }, { id: "B", x: 680, y: 250, turns: 20, pole: "N" }, { id: "C", x: 680, y: 430, turns: 20, pole: "N" }],
    energy: { max: 40, par: 15 },
    sol: [["pole", "A", "N"], ["pole", "B", "S"], ["on", "A"], ["on", "B"], ["near", 450, 250, 30], ["off", "A"], ["at", "B"], ["off", "B"], ["pole", "C", "S"], ["on", "C"], ["at", "C"]] },

  /* ---------- Chapter 4: Field Master ---------- */
  { id: "l13", ch: "c4", n: "Steel Doors", ball: "steel", start: [100, 250], dock: [700, 250], dial: true,
    tip: "A steel door slides open while its magnet is on. Open the door, then pull the ball through before you close it.",
    lesson: "An electromagnet can be switched on and off, which is why they are used in doors, cranes and speakers.",
    walls: [[250, 16, 24, 180], [250, 304, 24, 180], [520, 16, 24, 180], [520, 304, 24, 180]], pits: [], bolts: [[390, 130], [650, 400]],
    doors: [{ x: 250, y: 196, w: 24, h: 108, m: "D" }, { x: 520, y: 196, w: 24, h: 108, m: "E" }],
    mags: [{ id: "D", x: 262, y: 40, turns: 10 }, { id: "A", x: 390, y: 250, turns: 20 }, { id: "B", x: 390, y: 110, turns: 20 }, { id: "E", x: 532, y: 40, turns: 10 },
      { id: "C", x: 650, y: 400, turns: 20 }, { id: "F", x: 700, y: 250, turns: 20 }],
    energy: { max: 95, par: 43 },
    sol: [["on", "D"], ["t", 0.6], ["on", "A"], ["at", "A"], ["off", "D"], ["off", "A"], ["on", "B"], ["at", "B"], ["off", "B"], ["on", "A"], ["at", "A"], ["on", "E"], ["t", 0.6], ["off", "A"], ["on", "C"], ["at", "C"], ["off", "E"], ["off", "C"], ["on", "F"], ["at", "F"]] },

  { id: "l14", ch: "c4", n: "Ice Rink", ball: "puck", start: [130, 250], dock: [690, 130], flip: true, dial: true,
    tip: "On ice, a pushed puck keeps sliding. Turn on C (S up) so it catches the puck before it reaches the pit.",
    lesson: "A moving object keeps moving until a force changes its motion. On ice there is almost no friction, so only the magnet can stop the puck.",
    walls: [[16, 16, 768, 80], [16, 374, 768, 110]], ice: [[180, 96, 480, 278]], pits: [[740, 280, 34]], bolts: [[340, 250], [480, 250]],
    mags: [{ id: "A", x: 80, y: 250, turns: 20, pole: "N" }, { id: "C", x: 560, y: 250, turns: 20, pole: "N" }, { id: "D", x: 690, y: 130, turns: 20, pole: "N" }],
    energy: { max: 40, par: 8 },
    sol: [["on", "A"], ["t", 0.5], ["off", "A"], ["pole", "C", "S"], ["on", "C"], ["at", "C"], ["off", "C"], ["pole", "D", "S"], ["on", "D"], ["at", "D"]] },

  { id: "l15", ch: "c4", n: "The Grand Maze", ball: "steel", start: [90, 90], dock: [710, 420], dial: true,
    tip: "Use everything: hop around walls, avoid pits, turn up the current for long pulls, and open the steel door.",
    lesson: "You controlled a force you cannot see by changing distance, current, coil turns and switching magnets on and off.",
    walls: [[16, 160, 470, 22], [300, 182, 22, 180], [560, 16, 22, 300]], pits: [[420, 260, 32], [160, 300, 34]], bolts: [[440, 90], [180, 420], [650, 300]],
    doors: [{ x: 560, y: 316, w: 22, h: 168, m: "G" }],
    mags: [{ id: "A", x: 300, y: 90, turns: 20 }, { id: "B", x: 512, y: 90, turns: 20 }, { id: "C", x: 512, y: 330, turns: 20 }, { id: "D", x: 300, y: 430, turns: 20 },
      { id: "E", x: 100, y: 430, turns: 20 }, { id: "G", x: 571, y: 290, turns: 10 }, { id: "F", x: 650, y: 300, turns: 20 }, { id: "H", x: 710, y: 420, turns: 40 }],
    energy: { max: 115, par: 50 },
    sol: [["on", "A"], ["at", "A"], ["off", "A"], ["on", "B"], ["at", "B"], ["off", "B"], ["on", "C"], ["at", "C"], ["off", "C"], ["on", "D"], ["at", "D"], ["off", "D"],
      ["on", "E"], ["at", "E"], ["off", "E"], ["on", "D"], ["at", "D"], ["on", "G"], ["t", 0.8], ["off", "D"], ["bat", "F", 3], ["on", "F"], ["near", 620, 320, 40], ["bat", "F", 1], ["at", "F"], ["off", "G"], ["off", "F"], ["on", "H"], ["at", "H"]] }
];

/* after each chapter: check questions [question, options, answer index, why, standard] */
var MM_Q = {
  c1: [
    ["The ball rolled to the magnet even though nothing touched it. What kind of force is that?", ["A force that acts at a distance", "A contact force, like a push with your hand", "Friction", "It was not a force"], 0, "Magnetic force acts at a distance through the magnet's field.", "8.PS2.5"],
    ["Which change makes a magnet's pull on the ball weaker?", ["Moving the ball farther from the magnet", "Moving the ball closer", "Turning the magnet on", "Painting the ball"], 0, "Magnetic force gets weaker as distance increases.", "8.PS2.3"],
    ["What happens to an electromagnet when the current is turned off?", ["It stops acting like a magnet", "It becomes twice as strong", "It starts pushing steel away", "Nothing changes"], 0, "An electromagnet only works while current flows through its coil.", "8.PS2.3"]
  ],
  c2: [
    ["Which TWO changes make an electromagnet stronger?", ["More current and more turns of wire", "Less current and fewer turns", "A longer wire with no coil", "A wooden core and less current"], 0, "More current and more coil turns both make a stronger electromagnet.", "8.PS2.3"],
    ["A magnet is behind a wooden wall. What does the wall do to the magnetic force?", ["Almost nothing. The force passes through wood", "Blocks it completely", "Turns the pull into a push", "Doubles it"], 0, "Magnetic fields pass through wood, plastic and air.", "8.PS2.5"],
    ["Why not always use 3 batteries?", ["It drains the battery faster", "It makes the magnet weaker", "It changes the magnet's color", "The ball gets lighter"], 0, "More current means more energy used each second.", "8.PS2.3"]
  ],
  c3: [
    ["A north pole is brought near another north pole. What happens?", ["They repel (push apart)", "They attract (pull together)", "Nothing", "They both become south poles"], 0, "Like poles repel.", "8.PS2.3"],
    ["How can you swap the north and south poles of an electromagnet?", ["Reverse the direction of the current", "Add more batteries", "Move it closer", "Turn it off for a long time"], 0, "Reversing the current reverses the poles.", "8.PS2.3"],
    ["A steel ball is pulled by BOTH poles, but the magnet puck is pushed by one pole. Why?", ["The puck is a magnet with its own poles, and steel is not", "Steel is heavier", "The puck is made of wood", "Steel only feels gravity"], 0, "Two magnets can attract or repel. Steel is only attracted, because it becomes a magnet that always lines up to be pulled.", "8.PS2.3"]
  ],
  c4: [
    ["Compass needles near a magnet with north facing up point…", ["Away from the magnet", "Toward the magnet", "In random directions", "Straight up and down only"], 0, "Field lines point away from north poles and toward south poles.", "8.PS2.5"],
    ["Which shows that a magnetic field exists even though you can't see it?", ["A compass needle turns when a magnet is near", "The magnet is shiny", "The magnet is heavy", "The magnet is cold"], 0, "A compass needle is itself a magnet, so it lines up with the field.", "8.PS2.5"],
    ["Why are electromagnets used for steel doors and junkyard cranes instead of permanent magnets?", ["They can be switched on and off and their strength can be changed", "They never need electricity", "They only work on wood", "They are always weaker"], 0, "Control is the big advantage of electromagnets.", "8.PS2.3"]
  ]
};
if (typeof module !== "undefined" && module.exports) module.exports = { MM_CH: MM_CH, MM_L: MM_L, MM_Q: MM_Q };

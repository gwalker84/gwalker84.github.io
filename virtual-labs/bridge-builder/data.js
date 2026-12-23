/* Bridge Builder data: materials, missions, loads and questions. All original. Units: meters, kilonewtons (kN), dollars. */
"use strict";
/* t = most pull (tension) a piece can take; c = most push (compression) a short piece can take;
   buck = how well it resists buckling: a piece of length L can take at most buck ÷ L² of push. */
const MATS = {
  wood:  { n: "Wood beam",   e: "🪵", cost: 50,  w: 0.4, t: 60,  c: 60,  buck: 400, EA: 1.2e5, maxL: 4.5,
           tip: "Cheap and light. Good for short pieces. Long wood pieces buckle when squeezed." },
  steel: { n: "Steel beam",  e: "🔩", cost: 160, w: 1.0, t: 200, c: 200, buck: 1600, EA: 5e5,   maxL: 6.4,
           tip: "Strong when pulled or squeezed, but costs over three times as much as wood and is heavier." },
  cable: { n: "Steel cable", e: "🪢", cost: 30,  w: 0.1, t: 120, c: 0,   buck: 0,   EA: 1.5e5, maxL: 30, cable: true,
           tip: "Cheap and very strong when pulled. It can't push at all: squeeze a cable and it just goes slack." }
};
const MAT_ORDER = ["wood", "steel", "cable"];

/* Loads. wb = meters between front and back wheels (half the weight on each). kg is the mass; weight in kN is about mass × 9.8 ÷ 1000. */
const LOADS = {
  class:   { n: "Your class on a field trip", sn: "your class", e: "🚶", kg: 1200, kn: 12,  len: 4, wb: 2, kind: "walkers" },
  pickup:  { n: "Ranch pickup truck", sn: "the pickup",         e: "🛻", kg: 2500, kn: 25,  len: 6, wb: 4, kind: "pickup" },
  tractor: { n: "Tractor", sn: "the tractor",                    e: "🚜", kg: 5000, kn: 49,  len: 4, wb: 2, kind: "tractor" },
  horse:   { n: "Pickup with a horse trailer", sn: "the horse trailer",e: "🐴", kg: 5500, kn: 54,  len: 8, wb: 6, kind: "horse" },
  hay:     { n: "Hay truck with round bales", sn: "the hay truck", e: "🌾", kg: 8000, kn: 78,  len: 8, wb: 6, kind: "hay" },
  bus:     { n: "School bus full of students", sn: "the school bus",e: "🚌", kg: 11000, kn: 108, len: 8, wb: 6, kind: "bus" }
};

/* site: span of the gap (the road runs from x=0 to x=span at y=0), g = grid step,
   ymin/ymax = where you may build, water = water level, anchors = solid ground you can attach to. */
function edgeAnchors(span, more) { return [[0, 0], [span, 0]].concat(more || []); }
const MISSIONS = [
  { id: "creek", e: "🏞️", t: "Creek Footbridge", sub: "Get your class across Sallisaw Creek. Learn why bridges are made of triangles.",
    site: { span: 8, g: 2, ymin: -4, ymax: 4, water: -5, deckW: 0.8, anchors: edgeAnchors(8), scene: "creek" },
    load: "class", budget: 2200, start: "wood",
    brief: "Your class is hiking to the creek, and the old footbridge washed out. The road pieces are already in place, but a flat line of pieces folds like a ruler with hinges. Add pieces above or below the road so the bridge holds all 30 of you.",
    hint: "Try triangles. Connect the joints in the road to new joints above it, so every piece is part of a triangle.",
    pre: [
      { q: "The road pieces meet at joints that can turn, like hinges. Why does a flat row of them fold when people step on it?", o: ["Nothing holds the joints up, so they can swing down", "The wood is too heavy to float", "Gravity pulls sideways on flat things", "The banks push the road down"], a: 0, s: "8.PS2.2", w: "A hinge joint with only flat pieces has nothing pushing up on it. The forces on it are unbalanced, so it moves down." },
      { q: "Why do engineers build bridges out of triangles?", o: ["A triangle can't change shape unless one of its pieces stretches or squeezes", "Triangles use less wood than squares", "Triangles look stronger", "A triangle has the most corners"], a: 0, s: "", w: "A square can lean over into a diamond with no piece changing length. A triangle can't, so it stays stiff." }
    ] },
  { id: "ranch", e: "🐄", t: "Ranch Road", sub: "Carry a pickup truck over a wider ditch on a tight budget.",
    site: { span: 12, g: 2, ymin: -4, ymax: 4, water: -5, deckW: 0.8, anchors: edgeAnchors(12), scene: "ranch" },
    load: "pickup", budget: 3000, start: "wood",
    brief: "A rancher outside Marble City needs a bridge over a 12 meter gully so the pickup can reach the back pasture. The pickup weighs about 25 kN, so gravity pulls it down onto your bridge twice as hard as your whole class did.",
    hint: "Watch the colors when you test. The darkest pieces are closest to breaking. Make those pieces shorter, or switch just those to steel.",
    pre: [
      { q: "Which way does gravity pull on the pickup while it's on your bridge?", o: ["Straight down, toward the center of Earth", "Forward, the way it drives", "Up, because the bridge holds it", "Toward the nearer bank"], a: 0, s: "5.PS2.1", w: "Gravity always pulls down toward Earth's center. Your bridge has to push up just as hard to keep the truck from falling." },
      { q: "The pickup has a mass of about 2,500 kg. About how much does it weigh? (Weight = mass × 9.8)", o: ["About 25 kN (25,000 newtons)", "About 2.5 kN", "About 250 kN", "About 2,500 kN"], a: 0, s: "8.PS2.2", w: "2,500 kg × 9.8 is about 24,500 newtons, or about 25 kN. A kilonewton (kN) is 1,000 newtons." }
    ] },
  { id: "hay", e: "🌾", t: "Hay Truck Crossing", sub: "A heavy hay truck and a 16 meter river. Use steel only where it matters.",
    site: { span: 16, g: 2, ymin: -4, ymax: 6, water: -5, deckW: 0.8, anchors: edgeAnchors(16), scene: "river" },
    load: "hay", budget: 9000, start: "wood",
    brief: "It's hay season, and a truck stacked with round bales has to cross the Illinois River. At about 78 kN it is three times as heavy as the pickup. All-steel would hold, but it's too expensive. Find which pieces really need steel.",
    hint: "Pieces near the middle of the top get squeezed the most, and the bottom gets pulled. Use steel for the busiest pieces and wood for the rest.",
    pre: [
      { q: "The end of your bridge pushes down on the riverbank. What does the bank do?", o: ["It pushes up on the bridge just as hard", "Nothing, because banks can't push", "It pushes up a little less", "It pulls the bridge down"], a: 0, s: "8.PS2.1", w: "Newton's third law: the bridge pushes down on the bank, and the bank pushes up on the bridge with an equal force in the opposite direction." },
      { q: "A piece is in tension. What is happening to it?", o: ["It is being pulled from both ends and stretches a tiny bit", "It is being squeezed from both ends", "It has no force on it", "It is bending in the middle"], a: 0, s: "8.PS2.2", w: "Tension is a pull. In the force colors, pulled pieces are blue. Squeezed pieces (compression) are orange." }
    ] },
  { id: "lines", e: "⚡", t: "Under the Power Lines", sub: "Power lines run over the road, so nothing can go above it. Build underneath.",
    site: { span: 12, g: 2, ymin: -6, ymax: 0, water: -7, deckW: 0.8, anchors: edgeAnchors(12, [[0, -2], [0, -4], [0, -6], [12, -2], [12, -4], [12, -6]]), scene: "lines" },
    load: "tractor", budget: 5500, start: "wood",
    brief: "The county wants a bridge for farm tractors, but power lines hang just above the road. You can't build anything higher than the road. You can attach to the rock walls of the canyon below it.",
    hint: "Hang triangles under the road, or push up from the rock walls with an arch. An arch pushes into the walls, and the walls push back.",
    pre: [
      { q: "Why does a long wooden post break more easily when you squeeze it than a short one?", o: ["Long pieces bend sideways and buckle", "Long pieces weigh less", "Short pieces are made of better wood", "Squeezing only works on short pieces"], a: 0, s: "8.PS2.2", w: "A long, thin piece bows out to the side when you push on its ends. That's buckling. Half the length can take about four times the push." },
      { q: "A curved arch under the road holds up the tractor. What are most of the arch's pieces doing?", o: ["Being squeezed (compression)", "Being pulled (tension)", "Nothing at all", "Spinning"], a: 0, s: "8.PS2.2", w: "The load pushes down on the arch, and the arch pushes out into the rock walls. Its pieces are squeezed." }
    ] },
  { id: "canyon", e: "🏜️", t: "Canyon Cables", sub: "A 20 meter canyon. Steel cables from tall towers can hang the road for less money.",
    site: { span: 20, g: 2, ymin: -4, ymax: 10, water: -6, deckW: 0.8, anchors: edgeAnchors(20, [[0, 4], [0, 6], [0, 8], [0, 10], [20, 4], [20, 6], [20, 8], [20, 10]]), towers: 10, scene: "canyon" },
    load: "horse", budget: 4800, start: "cable",
    brief: "A trail ride needs to get a pickup and horse trailer across a 20 meter canyon in the Wichita Mountains. Strong towers stand on both rims. Cables are cheap and strong, but they can only pull.",
    hint: "Run cables from the towers down to joints in the road. Each cable pulls up on the road, and the tower pulls back on the cable.",
    pre: [
      { q: "Why can't a cable hold up a bridge from underneath, like a post?", o: ["A cable can only pull. Push on it and it goes slack", "Cables are too weak", "Cables are too heavy", "Cables rust under water"], a: 0, s: "8.PS2.2", w: "A cable is great in tension but can't take any compression. That's why cables hang the road from above." },
      { q: "A cable pulls up on the road. What does the road do to the cable?", o: ["It pulls down on the cable just as hard", "Nothing", "It pushes the cable up", "It pulls down less hard"], a: 0, s: "8.PS2.1", w: "Forces come in pairs (Newton's third law). The cable and the road pull on each other equally, in opposite directions." }
    ] },
  { id: "bus", e: "🚌", t: "School Bus Bridge", sub: "The big one: a full school bus over a 24 meter river with a pier in the middle.",
    site: { span: 24, g: 2, ymin: -4, ymax: 6, water: -5, deckW: 0.8, anchors: edgeAnchors(24, [[12, 0], [12, -2], [12, -4]]), pier: 12, scene: "bus" },
    load: "bus", budget: 13000, start: "wood",
    brief: "The Marble City school bus needs a new route over the river. A pier stands in the middle, so you can split the bridge into two shorter spans. The bus is the heaviest load yet: about 108 kN.",
    hint: "Use the pier. Two short spans are much easier to hold up than one long one. Then check the colors and put steel only where the pieces are darkest.",
    pre: [
      { q: "Engineers tested a design and one piece broke. What should they do next?", o: ["Find out why that piece broke, change that part, and test again", "Start over with a totally different bridge", "Make every piece steel", "Give up on that design"], a: 0, s: "", w: "That's the engineering design cycle: test, learn what failed, improve that part, and test again." },
      { q: "A wood piece can take 40 kN of pull. When the bus is in the middle, that piece gets pulled with 55 kN. What happens?", o: ["The force is more than it can take, so it breaks", "It holds, because the bus moves on", "It turns into steel", "The force goes away"], a: 0, s: "8.PS2.2", w: "When the force on a piece is bigger than its strength, it breaks. Then the other pieces have to carry its share." }
    ] }
];

/* Free Build: any site, any load, no budget */
const FREE_SITES = MISSIONS.map(m => m.id);

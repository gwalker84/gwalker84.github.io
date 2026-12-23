/* Cart Crash Canyon: levels, parts and questions. */
(function () {
  "use strict";
  const S = CCE.shape, J = CCE.join;
  function wall(x0, gy, cols, rows, size, o) { // a stack of boxes, left edge at x0, sitting on ground height gy
    const out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols - (o && o.pyramid ? r : 0); c++)
      out.push(Object.assign({ x: x0 + size / 2 + c * size + (o && o.pyramid ? r * size / 2 : 0), y: gy + size / 2 + r * size, w: size, h: size, m: 4, kind: "box", bounce: 0.25, mu: 0.5 }, o || {}));
    return out;
  }
  const H = (a, b, st) => { const o = []; for (let h = a; h <= b + 1e-9; h += (st || 1)) o.push(+h.toFixed(1)); return o; };

  window.CC_LEVELS = [
    {
      id: "L1", n: 1, e: "⛰️", t: "First Roll", std: "5.PS2.1", grade: "5th",
      blurb: "Let go at the top of the hill and see what gravity does.",
      goalText: "Knock down at least 4 of the 6 boxes.",
      intro: "Bumper the test buddy is ready for a first ride. Pick a starting height and press Launch. Gravity does the rest.",
      heights: H(2, 10, 2), h0: 6, parts: { bags: false, wheels: false, bumper: false }, wheels: "rubber",
      track: { pieces: [{ pts: J(S.ramp(0, 10, 20), S.flat(20, 62, 0)) }], ref: 0, bottomX: 20 },
      crates: wall(40, 0, 3, 2, 0.8),
      goal: R => R.knocked >= 4 ? { ok: true, msg: "You knocked down " + R.knocked + " boxes." } : { ok: false, msg: "Only " + R.knocked + " boxes fell. Try a higher start so the cart is going faster when it hits." },
      pre: { std: "5.PS2.1", q: "The cart is resting at the top of the hill. When you let go, what makes it start rolling?", o: ["Gravity pulling it down toward the center of Earth", "The wind pushing it", "The wheels pulling it forward", "Nothing. Carts just roll on their own"], a: 0, why: "Gravity pulls everything on Earth down toward Earth's center. On a hill, part of that pull points down the slope, so the cart starts to roll." },
      post: [
        { std: "5.PS2.1", q: "Which way did gravity pull on the boxes while they were flying through the air?", o: ["Down, toward the center of Earth", "Up, into the sky", "Sideways, the way they were flying", "Gravity stops pulling while things fly"], a: 0, why: "Gravity pulls straight down the whole time, even while the boxes fly. That's why every box curved back down to the ground." },
        { std: "5.PS2.1", q: "If you set up this same hill on the other side of the world, which way would the cart roll?", o: ["Down the hill, because 'down' always means toward Earth's center", "Up the hill, because the world is upside down there", "It would float, because gravity only works in Oklahoma", "Sideways off the track"], a: 0, why: "Down means toward Earth's center everywhere on the planet, so the cart rolls down the hill no matter where the hill is." }
      ]
    },
    {
      id: "L2", n: 2, e: "🏜️", t: "Mesa Climb", std: "7.PS3.2", grade: "7th",
      blurb: "The boxes are on top of a mesa. Is your start high enough?",
      goalText: "Climb onto the 4 m mesa and knock down at least 3 boxes.",
      intro: "The boxes sit on top of a red rock mesa that is 4 meters tall. The cart has to climb up there on its own energy.",
      heights: H(2, 12, 1), h0: 3, parts: { bags: false, wheels: false, bumper: false }, wheels: "rubber",
      track: { pieces: [{ pts: J(S.ramp(0, 12, 24), S.flat(24, 33, 0), S.ease(33, 0, 43, 4), S.flat(43, 72, 4)) }], ref: 0, bottomX: 24 },
      crates: wall(54, 4, 3, 2, 0.8),
      goal: R => R.knocked >= 3 ? { ok: true, msg: "Up and over! " + R.knocked + " boxes went down." } : (R.cart.x < 43 ? { ok: false, msg: "The cart rolled back before it reached the top of the mesa. It needs a higher start, because it can never climb higher than where it began." } : { ok: false, msg: "The cart made it up but only knocked " + R.knocked + " boxes. A higher start leaves more energy at the top." }),
      pre: { std: "7.PS3.2", q: "The top of the mesa is 4 m high. If the cart starts at 3 m, what will happen?", o: ["It rolls partway up, then rolls back down", "It reaches the top with energy to spare", "It reaches the top only if it is heavier", "It speeds up as it climbs"], a: 0, why: "The cart only has the energy it gets from its starting height. It can never climb higher than where it started, and friction takes a little more, so it needs a start well above 4 m." },
      post: [
        { std: "7.PS3.2", q: "Why did a higher start give the cart more energy?", o: ["Lifting it higher stores more gravitational potential energy", "The air is thinner up high, so it goes faster", "The cart gets lighter up high", "Height doesn't change energy"], a: 0, why: "Potential energy from gravity depends on how high an object is above the ground (and on its mass). More height means more stored energy that can turn into motion." },
        { std: "7.PS3.2", q: "As the cart climbs up the side of the mesa, it slows down. What is happening to its energy?", o: ["Kinetic energy is changing back into potential energy", "Its energy is being destroyed", "Potential energy is changing into kinetic energy", "It is gaining chemical energy"], a: 0, why: "Going uphill, the cart trades speed for height. Kinetic energy (motion) changes back into gravitational potential energy (height). Friction turns a little into heat." }
      ]
    },
    {
      id: "L3", n: 3, e: "🌾", t: "Hay Bale Shove", std: "7.PS3.1", grade: "7th",
      blurb: "The hill only goes up 6 m. Add sandbags to hit harder.",
      goalText: "Shove at least 2 hay bales past the red line.",
      intro: "These 40 kg hay bales are heavy, and the hill is only 6 m tall. New part: sandbags. Each one adds 10 kg to the cart.",
      heights: H(2, 6, 1), h0: 6, parts: { bags: true, wheels: false, bumper: false }, wheels: "rubber", newPart: "Sandbags (10 kg each)",
      track: { pieces: [{ pts: J(S.ramp(0, 6, 14), S.flat(14, 56, 0)) }], ref: 0, bottomX: 14 },
      crates: wall(30, 0, 2, 2, 1.0, { m: 40, kind: "hay", minV: 0.4, bounce: 0.15, mu: 0.4, pyramid: true }),
      line: 34,
      goal: R => R.past >= 2 ? { ok: true, msg: R.past + " bales shoved past the line." } : { ok: false, msg: R.past + " bale" + (R.past === 1 ? "" : "s") + " past the line. The hill can't go higher, so add mass: a heavier cart at the same speed has more kinetic energy." },
      pre: { std: "7.PS3.1", q: "An empty cart and a cart loaded with sandbags both start at 6 m. Which one will shove the hay bales farther?", o: ["The cart loaded with sandbags", "The empty cart", "They shove the bales the same distance", "Neither one can move a bale"], a: 0, why: "Both carts reach about the same speed at the bottom, but the loaded cart has more mass. More mass at the same speed means more kinetic energy to push the bales." },
      post: [
        { std: "7.PS3.1", q: "A cart has 1,000 J of kinetic energy. You double its mass but keep the same speed. How much kinetic energy does it have now?", o: ["2,000 J", "1,000 J", "4,000 J", "500 J"], a: 0, why: "Kinetic energy is proportional to mass. Twice the mass at the same speed means twice the kinetic energy." },
        { std: "7.PS3.1", q: "Look at your run log. When you added sandbags, what happened to the cart's speed at the bottom of the hill?", o: ["It stayed about the same, but the kinetic energy went up", "It doubled", "It dropped to zero", "It went up, and the kinetic energy went down"], a: 0, why: "Heavy and light carts roll down a hill at about the same speed. The heavier cart still carries more kinetic energy because kinetic energy depends on mass too." }
      ]
    },
    {
      id: "L4", n: 4, e: "🧊", t: "Ice Wall", std: "7.PS3.1", grade: "7th",
      blurb: "No sandbags allowed. Only speed can smash the ice.",
      goalText: "Smash the ice wall. It takes 1,600 J of kinetic energy.",
      intro: "A thick wall of ice blocks the canyon. It only breaks if the cart hits it with at least 1,600 joules of kinetic energy. The empty cart has to do it with speed alone.",
      heights: H(1, 12, 1), h0: 4, parts: { bags: false, wheels: false, bumper: false }, wheels: "rubber",
      track: { pieces: [{ pts: J(S.ramp(0, 12, 24), S.flat(24, 60, 0)) }], ref: 0, bottomX: 24 },
      ice: { x: 38, w: 0.6, h: 3.2, need: 1600 },
      crates: wall(44, 0, 2, 2, 0.8),
      goal: R => R.ice.broken ? { ok: true, msg: "SMASH! You hit the ice with " + Math.round(R.ice.hitKE).toLocaleString() + " J." } : { ok: false, msg: R.ice.hitKE ? "The cart hit with " + Math.round(R.ice.hitKE).toLocaleString() + " J at " + R.ice.hitV.toFixed(1) + " m/s. It needs 1,600 J. Kinetic energy grows with speed squared, so a little more speed adds a lot of energy." : "The cart never reached the ice." },
      pre: { std: "7.PS3.1", q: "The cart hits the ice at 5 m/s. If it hit at 10 m/s instead (twice as fast), its kinetic energy would be...", o: ["4 times as much", "2 times as much", "the same", "half as much"], a: 0, why: "Kinetic energy depends on speed squared. Double the speed means 2 × 2 = 4 times the energy. That is why speed matters so much in a crash." },
      post: [
        { std: "7.PS3.1", q: "A 20 kg cart is going 5 m/s. Which change adds more kinetic energy?", o: ["Speeding up to 10 m/s", "Adding 20 kg of sandbags", "They add the same amount", "Neither changes its energy"], a: 0, why: "At 5 m/s the cart has 250 J. Doubling the speed gives 1,000 J (4 times). Doubling the mass only gives 500 J (2 times)." },
        { std: "7.PS3.1", q: "Why are speed limits lower in school zones?", o: ["A small increase in speed makes a big increase in crash energy", "Slower cars are heavier", "Speed doesn't change crash energy", "Cars use less gas near schools"], a: 0, why: "Kinetic energy grows with the square of speed. Slowing from 40 mph to 20 mph cuts the energy of a crash to one quarter." }
      ]
    },
    {
      id: "L5", n: 5, e: "🛤️", t: "Rusty Rails", std: "7.PS3.5", grade: "7th",
      blurb: "A long, long track. Friction is stealing your energy.",
      goalText: "Make it 80 m down the track and knock down 3 boxes.",
      intro: "This track goes a long way, and the hill only goes up 6 m. New part: wheels. Watch the red heat bar as the cart rolls.",
      heights: H(2, 6, 1), h0: 6, parts: { bags: true, wheels: true, bumper: false }, wheels: "rusty", newPart: "Wheels (ball bearings, rubber, rusty)",
      track: { pieces: [{ pts: J(S.ramp(0, 6, 14), S.flat(14, 104, 0)) }], ref: 0, bottomX: 14 },
      crates: wall(92, 0, 3, 2, 0.8),
      goal: R => R.knocked >= 3 ? { ok: true, msg: "Made it! " + R.knocked + " boxes down, with " + Math.round(R.heat).toLocaleString() + " J turned into heat along the way." } : { ok: false, msg: R.cart.x < 90 ? "The cart stopped at " + Math.round(R.cart.x) + " m. Friction turned " + Math.round(R.heat).toLocaleString() + " J into heat. Try wheels with less friction." : "The cart got there but only knocked " + R.knocked + " boxes. Less friction leaves more energy for the crash." },
      pre: { std: "7.PS3.5", q: "On a long flat track, the cart slows down and stops. Where does its kinetic energy go?", o: ["Friction turns it into heat (thermal energy) and sound", "It disappears", "It turns back into potential energy", "It goes into the ground and is destroyed"], a: 0, why: "Energy is never destroyed. Friction in the wheels and on the track changes the cart's kinetic energy into thermal energy (heat) and a little sound." },
      post: [
        { std: "7.PS3.5", q: "Which wheels let the most energy reach the box wall?", o: ["Ball bearings, because they have the least friction", "Rusty wheels, because they grip the track", "All wheels lose the same amount of energy", "Rubber tires, because they are the heaviest"], a: 0, why: "Less friction means less kinetic energy changes into heat, so more energy is left for motion and for the crash." },
        { std: "7.PS3.5", q: "After a long run, the rusty wheels feel warm. That is evidence that...", o: ["kinetic energy was transferred into thermal energy", "the sun heated only the wheels", "the wheels created new energy", "the cart gained potential energy"], a: 0, why: "Warm wheels show that energy moved: friction changed some of the cart's kinetic energy into thermal energy." }
      ]
    },
    {
      id: "L6", n: 6, e: "🌊", t: "Canyon Jump", std: "5.PS2.1, 8.PS2.2", grade: "5th-8th",
      blurb: "Fly over the river. Too slow and you splash, too fast and you crunch.",
      goalText: "Jump the river, land on the far ramp and knock down 3 boxes.",
      intro: "The track ends at a jump over the river. Leave the ramp too slow and the cart splashes in. Fly too far and it slams down on the flat ground.",
      heights: H(2, 12, 1), h0: 4, parts: { bags: true, wheels: true, bumper: false }, wheels: "rubber",
      track: { pieces: [{ pts: J(S.ramp(0, 12, 24), S.flat(24, 33, 0), S.kicker(33, 0, 6, 2)), lip: true }, { pts: J(S.land(48, 1, 16, 3.5), S.flat(64, 92, -2.5)) }], ref: 0, bottomX: 24, floor: -6, water: true, gaps: [[39, 48]] },
      crates: wall(78, -2.5, 3, 2, 0.8),
      goal: R => R.fell ? { ok: false, msg: "Splash! The cart left the ramp at " + (R.lipV || 0).toFixed(1) + " m/s and gravity pulled it down into the river. Start higher to leave the ramp faster." } : R.wrecked ? { ok: false, msg: "Crunch! The cart flew " + R.jumpLen.toFixed(1) + " m and slammed down too hard. Start a little lower." } : R.knocked >= 3 ? { ok: true, msg: "Stuck the landing after a " + R.jumpLen.toFixed(1) + " m jump, and knocked down " + R.knocked + " boxes." } : { ok: false, msg: "Nice landing! But only " + R.knocked + " boxes fell. Try a bit more speed." },
      pre: { std: "5.PS2.1", q: "The cart flies off the ramp over the river. What will its path look like?", o: ["A curve that bends down, because gravity pulls the whole time", "A straight line up and away", "Straight across, then it drops straight down", "It floats until it lands"], a: 0, why: "Gravity pulls down the whole time the cart is in the air, so its path keeps bending down into an arc." },
      post: [
        { std: "8.PS2.2", q: "You add sandbags but keep the same start height. How far does the cart jump?", o: ["About the same distance", "Much farther", "Much shorter", "It can't jump at all"], a: 0, why: "Gravity pulls harder on a heavier cart, but the heavier cart is also harder to speed up. The two balance out, so (ignoring air) light and heavy carts leave the ramp at the same speed and fly the same path." },
        { std: "8.PS2.2", q: "What would make the cart fly farther across the canyon?", o: ["Starting higher, so it leaves the ramp faster", "Taking off the seat belt", "Using rusty wheels", "Painting the cart a faster color"], a: 0, why: "A higher start gives more speed at the lip. A faster cart travels farther sideways before gravity pulls it down." }
      ]
    },
    {
      id: "L7", n: 7, e: "🚃", t: "Cart vs. Cart", std: "8.PS2.1", grade: "8th",
      blurb: "Bump the parked cart so it rolls into the green zone.",
      goalText: "Make the parked cart stop inside the green zone.",
      intro: "A 40 kg cart is parked on the track. Hit it so it rolls and stops in the green zone. New part: bumpers. Watch the force on both carts.",
      heights: H(1, 8, 0.5), h0: 4, parts: { bags: true, wheels: false, bumper: true }, wheels: "rubber", newPart: "Bumpers (bare metal, spring, crumple foam)",
      track: { pieces: [{ pts: J(S.ramp(0, 8, 16), S.flat(16, 82, 0)) }], ref: 0, bottomX: 16 },
      park: { x: 30, m: 40 }, zone: [52, 58],
      goal: R => { const x = R.park.x; return x >= 52 && x <= 58 ? { ok: true, msg: "Parked it! The carts pushed on each other with forces of " + Math.round(R.parkF).toLocaleString() + " N each." } : { ok: false, msg: !R.park.hit ? "Your cart never reached the parked cart." : "The parked cart stopped at " + x.toFixed(1) + " m. The zone is 52 to 58 m. " + (x < 52 ? "Give it a harder hit: more speed, more mass, or a springier bumper." : "That was too hard a hit. Try less speed or a softer bumper.") }; },
      pre: { std: "8.PS2.1", q: "Your cart rams into the parked 40 kg cart. Which cart feels the bigger force during the crash?", o: ["Both feel forces of the same size, in opposite directions", "Your cart, because it is moving", "The parked cart, because it was standing still", "Whichever cart is heavier"], a: 0, why: "Newton's third law: when two objects push on each other, the forces are always equal in size and opposite in direction." },
      post: [
        { std: "8.PS2.1", q: "The forces on both carts are the same size. Why can one cart's speed change more than the other's?", o: ["The cart with less mass changes speed more from the same force", "The forces aren't really equal", "Moving carts don't feel forces", "The faster cart has no mass"], a: 0, why: "The same force changes the motion of a light object more than a heavy one. (That is Newton's second law working with the third.)" },
        { std: "8.PS2.1", q: "A spring bumper sends the parked cart farther than crumple foam does. Why?", o: ["The spring gives its stored energy back as motion, but the foam soaks it up", "Foam is heavier than springs", "Springs make the forces unequal", "Foam adds friction to the track"], a: 0, why: "A spring stores energy as it squeezes and pushes it back out, so the carts bounce apart faster. Crumple foam turns that energy into heat and crushed foam." }
      ]
    },
    {
      id: "L8", n: 8, e: "🛡️", t: "Save Bumper", std: "8.PS2.1, 8.PS2.2", grade: "8th",
      blurb: "Design a crash that keeps Bumper safe at 8 m/s.",
      goalText: "Hit the concrete wall at 8 m/s or faster, and keep the force on Bumper under 2,000 N.",
      intro: "Real crash test! The cart must hit the concrete wall at 8 m/s or faster. Your job is to design a cart that keeps the force on Bumper under 2,000 newtons. New part: seat belt.",
      heights: H(2, 12, 1), h0: 8, parts: { bags: true, wheels: true, bumper: true }, wheels: "rubber", newPart: "Seat belt",
      track: { pieces: [{ pts: J(S.ramp(0, 12, 24), S.flat(24, 48, 0)) }], ref: 0, bottomX: 24 },
      wall: { x: 42, limit: 2000 },
      goal: R => { if (R.impactV == null) return { ok: false, msg: "The cart never reached the wall." }; const fast = R.impactV >= 8, safe = R.dummyF <= 2000; return fast && safe ? { ok: true, msg: "Crash test passed: " + R.impactV.toFixed(1) + " m/s, and Bumper felt only " + Math.round(R.dummyF).toLocaleString() + " N." } : { ok: false, msg: (!fast ? "The cart hit at " + R.impactV.toFixed(1) + " m/s. The test needs 8 m/s or faster. " : "") + (!safe ? "Bumper felt " + Math.round(R.dummyF).toLocaleString() + " N. " + (R.belt ? "Try a bumper that takes longer to stop the cart." : "Without a seat belt, Bumper kept going and hit the wall.") : "") }; },
      pre: { std: "8.PS2.1", q: "The cart must hit the concrete wall at 8 m/s. Which design will protect Bumper the most?", o: ["Crumple foam bumper and a seat belt", "Bare metal bumper and no belt", "Spring bumper and no belt", "Lots of sandbags"], a: 0, why: "Crumple foam and a seat belt both stretch out the time and distance it takes Bumper to stop. A longer stop needs a smaller force." },
      post: [
        { std: "8.PS2.1", q: "Crumple zones in real cars protect people by...", o: ["making the stop take longer, so the force on riders is smaller", "making the car stop instantly", "making the car heavier", "bouncing the car backward faster"], a: 0, why: "The same change in speed spread over a longer time and distance takes less force. Crumple zones, air bags and seat belts all do this." },
        { std: "8.PS2.2", q: "Without a seat belt, Bumper kept flying forward when the cart stopped. Why?", o: ["Objects in motion keep moving until a force stops them", "The wall pulled Bumper toward it", "Gravity pushes things forward", "The cart threw Bumper on purpose"], a: 0, why: "The wall pushed on the cart and stopped it, but nothing pushed on Bumper until the belt (or the wall!) did. Moving objects keep moving until a force changes their motion." }
      ]
    }
  ];
  window.CC_PARTS_ORDER = ["bags", "wheels", "bumper", "belt"];
})();

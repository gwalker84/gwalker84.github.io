/* Science fair planner: students pick a question, plan their experiment, log data and write a conclusion, one step at a time.
   No server update needed.
   - Settings doc "unit:sf-cfg" (docSave by the teacher, docGet is public, so it holds no names):
     {v:1, title, note, trials, ideas:true|false, hours:{sci5:["6th"],...}, due:{sci5:{q:"YYYY-MM-DD",...},...}, made:{"sf:26-q":["1st",...]}}
   - A student's work saves on their device (localStorage "wlSciFair:26:<name>|<hour>"). They can move it to another computer with a code or a file.
   - Each step turned in = one results row: id "sf:26-<step>", blank score (waits for Mr. Walker's grade), the step's answers in written (" | " between parts).
   - Each step can be an assignment with the same key, so My Assignments marks it done when it is turned in.
   window.SFAIR = { YR, STEPS, step, CLS, cls, clsFor, HOURS, key, link, parseKey, cfg, saveCfg, cleanCfg, plan, assign, IDEAS, CATS, ideas, testable } */
(function () {
  var YR = "26", CFG_KEY = "unit:sf-cfg";
  var STEPS = [
    { k: "q", n: 1, icon: "❓", t: "Question", sub: "Pick a question you can test", min: 15 },
    { k: "r", n: 2, icon: "📚", t: "Research", sub: "Find out what is already known", min: 30 },
    { k: "h", n: 3, icon: "💡", t: "Hypothesis", sub: "Predict what will happen and why", min: 15 },
    { k: "v", n: 4, icon: "🎛️", t: "Variables", sub: "What you change, measure and keep the same", min: 15 },
    { k: "p", n: 5, icon: "📋", t: "Materials & Procedure", sub: "Plan every step so someone else could repeat it", min: 30 },
    { k: "d", n: 6, icon: "📊", t: "Data", sub: "Run your trials and record the results", min: 45 },
    { k: "c", n: 7, icon: "✅", t: "Conclusion", sub: "What your data shows", min: 30 },
    { k: "b", n: 8, icon: "🖼️", t: "Board & Abstract", sub: "Get ready to show your project", min: 45 }];
  var CLS = [
    { k: "sci5", name: "5th Grade Science", short: "5th Science", grades: ["5"], hour: "6th", c: "#2d6a4f" },
    { k: "sci6", name: "6th Grade Science", short: "6th Science", grades: ["6"], hour: "1st", c: "#0b6e7a" },
    { k: "sci78", name: "7th & 8th Grade Science", short: "7th & 8th Science", grades: ["7", "8"], hour: "3rd", c: "#5b2a86" }];
  var HOURS = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];

  function step(k) { return STEPS.find(function (s) { return s.k === k; }) || null; }
  function cls(k) { return CLS.find(function (c) { return c.k === k; }) || null; }
  /* a student's class from their grade (any grade outside 5–8 gets 6th's) */
  function clsFor(grade) { var g = String(grade || "").replace(/\D/g, ""); return CLS.find(function (c) { return c.grades.indexOf(g) >= 0; }) || CLS[1]; }
  function key(s) { return "sf:" + YR + "-" + s; }
  function link(s) { return "/labs/science-fair/?s=" + encodeURIComponent(s); }
  function parseKey(id) { var m = String(id || "").match(/^sf:(\d+)-([a-z])$/); return m && step(m[2]) ? { yr: m[1], s: m[2] } : null; }

  /* ---------- question ideas. Each is testable: one thing to change, one thing to measure.
     [grades, category, title, question, from, safety]
     grades: any of "5", "6", "7" (7 = 7th and 8th). category: P physical, L life, E earth & environmental, D engineering & design.
     from: "fair" = a project from Mr. Walker's Jan 22, 2026 school science fair (his project titles, no student details),
           "new" = added Dec 20, 2026 to fill gaps, "" = in the first planner. ---------- */
  var CATS = [
    { k: "P", t: "Physical Science", icon: "⚗️" },
    { k: "L", t: "Life Science", icon: "🌱" },
    { k: "E", t: "Earth & Environmental Science", icon: "🌎" },
    { k: "D", t: "Engineering & Design", icon: "🛠️" }];
  var IDEAS = [
    /* Physical Science */
    ["567", "P", "Temperature Effects Sugar", "Does the temperature of water change how fast sugar dissolves?", "fair", "An adult helps with hot water."],
    ["567", "P", "Which Liquid Cleans Pennies Best?", "Which liquid (vinegar with salt, lemon juice, soda or soapy water) cleans the most tarnish off dull pennies?", "fair", ""],
    ["567", "P", "Slowing Apple Browning", "Does what you dip apple slices in (lemon juice, salt water, plain water or nothing) change how fast they turn brown?", "fair", ""],
    ["56", "P", "Apple vs Banana", "Which browns fastest after it is cut: an apple, a banana or a pear?", "fair", ""],
    ["567", "P", "Baking Soda and Vinegar Balloon", "Does the amount of baking soda change how big a balloon blows up on a bottle of vinegar?", "fair", "Wear goggles."],
    ["567", "P", "Egg Bouncy Ball", "Does how long an egg soaks in vinegar change how high it bounces?", "fair", "Wash your hands after touching raw egg."],
    ["567", "P", "Candy Dissolve", "Does the kind of liquid (water, vinegar or soda) change how fast a hard candy dissolves?", "fair", ""],
    ["567", "P", "Different Materials Melting Points", "Which melts fastest in the same sunny spot: chocolate, butter, an ice cube or a crayon?", "fair", ""],
    ["67", "P", "Cheap vs Expensive Cleaning Supplies", "Does a store-brand cleaner remove more of a stain than a name-brand cleaner?", "fair", "Never mix cleaners. An adult helps."],
    ["67", "P", "Elephant Toothpaste", "Does the amount of yeast change how much foam elephant toothpaste makes?", "fair", "Use only 3% peroxide, wear goggles and have an adult help."],
    ["567", "P", "Coke and Mentos", "Does the type of soda (regular, diet or seltzer) change how high a Mentos geyser shoots?", "fair", "Do it outside and wear goggles."],
    ["56", "P", "Does it Float?", "Does the amount of salt in water change which objects float?", "fair", ""],
    ["567", "P", "How Does Wind Resistance Affect Falling?", "Does the size of a parachute change how long it takes to fall to the ground?", "fair", ""],
    ["67", "P", "Baking Brownies", "Does the baking time change how chewy brownies are, measured by how far a toothpick sinks in?", "fair", "An adult runs the oven."],
    ["67", "P", "Baking Cookies", "Does using melted butter or softened butter change how wide cookies spread?", "fair", "An adult runs the oven."],
    ["567", "P", "Orbeez Dehydration", "Does the temperature of the water change how fast water beads grow?", "fair", "Keep water beads away from little kids and pets."],
    ["56", "P", "Sponge vs Paper", "Which soaks up the most water: a sponge, a paper towel or a cloth?", "fair", ""],
    ["67", "P", "How Long Does Ink Last?", "Does sunlight change how fast different inks (marker, pen and highlighter) fade?", "fair", ""],
    ["7", "P", "Potato Osmosis", "Does the amount of salt in water change the mass of a potato slice after one day?", "fair", "An adult helps cut the potato."],
    ["567", "P", "What Liquids Do Glowsticks Work In?", "Does the temperature of the water a glow stick sits in change how bright it glows?", "fair", "Never cut a glow stick open."],
    ["56", "P", "Paper Airplane vs Gravity", "Does adding paper clips to the nose of a paper airplane change how far it flies?", "fair", ""],
    ["5", "P", "Melting Ice", "Does the size of an ice cube change how long it takes to melt?", "", ""],
    ["5", "P", "Salty Ice", "Does adding salt to water change how long it takes an ice cube to melt in it?", "", ""],
    ["5", "P", "Ramp Racers", "Does the height of a ramp change how far a toy car rolls?", "", ""],
    ["6", "P", "Sun-Warmed Cups", "Does the color of a cup change how fast the water in it warms in the sun?", "", ""],
    ["6", "P", "Keep It Hot", "Which material keeps a cup of hot water warm the longest: foil, paper or cloth?", "", "An adult helps with hot water."],
    ["6", "P", "Bright Bulbs", "Does the number of batteries change how bright a bulb glows?", "", ""],
    ["6", "P", "Sound Blockers", "Does the material between you and a speaker (foam, wood or cloth) change how loud it sounds on a decibel app?", "", ""],
    ["6", "P", "Rubber Band Pitch", "Does the length of a rubber band change the pitch it makes when plucked?", "", ""],
    ["6", "P", "Spreading Color", "Does the temperature of water change how fast food coloring spreads through it?", "", ""],
    ["7", "P", "Fizzing Tablets", "Does the temperature of water change how fast an antacid tablet dissolves?", "", ""],
    ["7", "P", "Foam Reaction", "Does the amount of baking soda change how high a vinegar reaction foams?", "", "Wear goggles."],
    ["7", "P", "Rusting Nails", "Does the kind of liquid (water, vinegar or soda) change how fast a steel nail rusts?", "", ""],
    ["7", "P", "Heavy Cars", "Does the mass of a car change how far it rolls after leaving a ramp?", "", ""],
    ["7", "P", "Rolling Surfaces", "Does the surface (carpet, tile or wood) change how far a ball rolls?", "", ""],
    ["7", "P", "Bounce Height", "Does the drop height change how high a ball bounces?", "", ""],
    ["7", "P", "Electromagnets", "Does the number of turns in a wire coil change how many paper clips an electromagnet picks up?", "", "Unhook the battery when you are not testing."],
    ["7", "P", "Mirror Angles", "Does the angle of a mirror change where a flashlight beam lands?", "", ""],
    ["56", "P", "Magnet Strength", "Does the number of paper sheets between a magnet and a paper clip change whether the magnet still holds it?", "new", ""],
    ["56", "P", "Static Balloons", "Does what you rub a balloon on (wool, hair or cotton) change how many tissue bits it picks up?", "new", ""],
    ["67", "P", "Pendulum Swings", "Does the length of the string change how many times a pendulum swings in 30 seconds?", "new", ""],
    /* Life Science */
    ["67", "L", "How Does Stress Affect Your Heart Rate?", "Does taking a timed math quiz change a person's heart rate?", "fair", "Ask before you test anyone."],
    ["67", "L", "The Heart of Music", "Does the tempo of music change a person's resting heart rate?", "fair", "Ask before you test anyone."],
    ["7", "L", "Regular vs Working Out Blood Pressure", "Does one minute of jumping jacks change a person's blood pressure, and how long does it take to go back to normal?", "fair", "Ask before you test anyone. An adult helps with the cuff."],
    ["567", "L", "Tooth Decay Model", "Which drink (water, soda, juice or coffee) stains an eggshell the most in one week?", "fair", ""],
    ["7", "L", "Sleep Study", "Does how many hours a person sleeps change their score on a memory game the next day?", "fair", "Ask before you test anyone."],
    ["7", "L", "Plant Distress Communication", "Does a bean plant grow differently when the plant next to it has been damaged?", "fair", ""],
    ["567", "L", "Fruit Rot", "Does where a banana is kept (fridge, counter or sunny window) change how fast it rots?", "fair", "Keep rotting fruit in a sealed bag."],
    ["567", "L", "Plant Growth: Water vs Vinegar", "Does watering a plant with different liquids (water, vinegar water or salt water) change how tall it grows?", "fair", ""],
    ["67", "L", "Taste by Different Age Groups", "Does a person's age change how sweet they rate the same drink?", "fair", "Ask about food allergies first."],
    ["67", "L", "How Does Color Affect Memory?", "Does the color of the ink change how many words people remember from a list?", "fair", "Ask before you test anyone."],
    ["56", "L", "Talking to Plants", "Does talking to a plant every day change how tall it grows?", "fair", ""],
    ["567", "L", "How Music Affects Plant Growth", "Does playing music change how fast bean plants grow?", "fair", ""],
    ["67", "L", "Light and Insects", "Do more insects gather at a white light, a yellow light or a blue light at night?", "fair", "Watch, don't catch. An adult is with you outside at night."],
    ["7", "L", "How a Dog Reacts to New Locations", "Does being in a new place change how long a dog takes to lie down and relax?", "fair", "Keep visits short and calm for the dog."],
    ["7", "L", "Does Color Affect Mood?", "Does the color of the paper people look at change how calm they say they feel?", "fair", "Ask before you test anyone."],
    ["67", "L", "Left vs Right", "Do people catch a dropped ruler faster with their writing hand or their other hand?", "fair", "Ask before you test anyone."],
    ["67", "L", "Worms Wet/Dry", "Does how wet the soil is change which side of a tray earthworms move to?", "fair", "Be gentle and put the worms back outside after."],
    ["567", "L", "Dirty Worms", "Does the type of soil (sand, potting soil or clay) change which one earthworms choose?", "fair", "Be gentle and put the worms back outside after."],
    ["67", "L", "Household Cleaners vs Germs", "Which household cleaner leaves the fewest germs on a counter, tested by pressing bread on it and watching for mold?", "fair", "Never mix cleaners. Keep the bread in sealed bags and throw them away unopened."],
    ["5", "L", "Sunny Beans", "Does the amount of sunlight a bean plant gets change how tall it grows in two weeks?", "", ""],
    ["5", "L", "Warm or Cold Seeds", "Do seeds sprout faster in warm water or cold water?", "", ""],
    ["5", "L", "Soil and Sprouts", "Does the kind of soil (sand, potting soil or clay) change how many radish seeds sprout?", "", ""],
    ["5", "L", "Moldy Bread", "Does the temperature change how fast bread grows mold?", "", "Keep the bread in sealed bags and throw them away unopened."],
    ["6", "L", "Hungry Yeast", "Does the amount of sugar in water change how fast yeast makes a balloon grow?", "", ""],
    ["6", "L", "Colored Light", "Does the color of light change how much a plant grows in two weeks?", "", ""],
    ["7", "L", "Music and Exercise", "Does listening to music change a person's heart rate after one minute of exercise?", "", "Ask before you test anyone."],
    ["7", "L", "Reaction Time", "Does the time of day change a person's reaction time on a ruler-drop test?", "", "Ask before you test anyone."],
    ["567", "L", "Hand Washing", "Does washing with soap for 20 seconds remove more glitter from hands than rinsing with water alone?", "new", ""],
    ["56", "L", "Soaked Seeds", "Does soaking seeds overnight change how fast they sprout?", "new", ""],
    ["7", "L", "Lung Power", "Does a person's height change how big they can blow up a balloon in one breath?", "new", "Ask before you test anyone. Use a new balloon for each person."],
    /* Earth & Environmental Science */
    ["567", "E", "Volcano Baking Soda to Vinegar Ratio", "Does the ratio of baking soda to vinegar change how high a model volcano erupts?", "fair", "Wear goggles."],
    ["67", "E", "The Windmill", "Does the number of blades on a model windmill change how fast it spins in the same wind?", "fair", ""],
    ["567", "E", "Oil Absorption", "Which material (cotton, sponge, paper towel or feathers) soaks up the most oil from water, like an oil spill cleanup?", "fair", ""],
    ["567", "E", "The Great Melt Off", "Does what you sprinkle on ice (salt, sugar or sand) change how fast it melts?", "fair", ""],
    ["567", "E", "Tornado in a Bottle", "Does adding dish soap change how long the swirl lasts in a tornado bottle?", "fair", ""],
    ["567", "E", "Crater Impacts", "Does the height you drop a marble from change how wide a crater it makes in flour?", "fair", ""],
    ["5", "E", "Hillside Erosion", "Does the steepness of a hill (a tray of soil) change how much soil washes away?", "", ""],
    ["6", "E", "Hot Surfaces", "Does the color of a surface change how hot it gets in direct sunlight?", "", ""],
    ["6", "E", "Draining Soil", "Does the type of soil change how much water drains through it in one minute?", "", ""],
    ["7", "E", "Floating Eggs", "Does the amount of salt in water change how well an egg floats?", "", ""],
    ["567", "E", "Water Filter", "Does the order of the layers (sand, gravel and charcoal) change how clear a homemade filter makes muddy water?", "new", "Do not drink the filtered water."],
    ["567", "E", "Acid Rain Model", "Does soaking chalk in vinegar break it down faster than soaking it in plain water?", "new", ""],
    ["567", "E", "Greenhouse in a Jar", "Does covering a jar with plastic wrap change how warm the air inside gets in the sun?", "new", ""],
    ["56", "E", "Evaporation Station", "Does blowing a fan over a dish of water change how fast the water evaporates?", "new", ""],
    ["67", "E", "Compost in a Bottle", "Does chopping food scraps into small pieces change how fast they break down in a compost bottle?", "new", "Keep the bottle closed and wash your hands."],
    ["7", "E", "Solar Still", "Does the color of the container change how much clean water a solar still collects in a day?", "new", ""],
    /* Engineering & Design */
    ["567", "D", "Egg Drop", "Which packing material (bubble wrap, cotton balls, paper or nothing) keeps the most eggs from cracking when they are dropped?", "fair", "An adult helps with any drop from up high."],
    ["67", "D", "Humpty Dumpty's Last Stand", "Does the drop height change whether a protected egg cracks?", "fair", "An adult helps with any drop from up high."],
    ["567", "D", "Sink or Float", "Does the shape of a foil boat change how many pennies it holds before it sinks?", "fair", ""],
    ["67", "D", "Popsicle Stick Bridge Test", "Does the design of a popsicle stick bridge (beam, truss or arch) change how much weight it holds?", "fair", ""],
    ["567", "D", "Paper Airplane Distance", "Does the kind of paper (printer, notebook or construction paper) change how far a paper airplane flies?", "fair", ""],
    ["67", "D", "From Fold to Flight", "Does the folding design (dart, glider or wide wing) change how far a paper airplane flies?", "fair", ""],
    ["7", "D", "Trebuchet vs Catapult", "Does a trebuchet or a catapult launch a marshmallow farther when both use the same weight?", "fair", "Wear goggles and launch away from people."],
    ["5", "D", "Wing Length", "Does the length of a paper airplane's wings change how far it flies?", "", ""],
    ["7", "D", "Paper Bridges", "Does the shape of a paper bridge (flat, folded or arched) change how many pennies it holds?", "", ""],
    ["67", "D", "Solar Oven", "Does adding foil flaps change how hot a pizza-box solar oven gets in 30 minutes?", "new", "The inside gets hot. Use an oven mitt."],
    ["567", "D", "Rubber Band Car", "Does the number of times you wind the rubber band change how far a rubber band car rolls?", "new", ""],
    ["56", "D", "Balloon Rocket", "Does how big you blow up the balloon change how far a balloon rocket travels on a string?", "new", ""],
    ["67", "D", "Earthquake Towers", "Does a wider base change how long a straw tower stays standing on a shake table?", "new", ""],
    ["56", "D", "Paper Helicopter", "Does the wing length of a paper helicopter change how long it takes to fall?", "new", ""]];
  /* ideas for a grade (7th and 8th share), in category order. No grade gives every idea. */
  function ideas(grade) {
    var g = String(grade || "").replace(/\D/g, ""), band = g === "5" ? "5" : g === "6" ? "6" : g === "7" || g === "8" ? "7" : "";
    var out = IDEAS.filter(function (x) { return !band || x[0].indexOf(band) >= 0; }).map(function (x) {
      var c = CATS.find(function (k) { return k.k === x[1]; }) || CATS[0];
      return { g: x[0], cat: c.k, topic: c.t, icon: c.icon, title: x[2], q: x[3], from: x[4], safe: x[5] || "" };
    });
    return CATS.reduce(function (a, c) { return a.concat(out.filter(function (x) { return x.cat === c.k; })); }, []);
  }

  /* a quick check that a question can be tested: tips for the student, never a grade */
  function testable(q) {
    q = String(q || "").trim(); var tips = [], low = q.toLowerCase();
    if (!q) return { ok: false, tips: ["Write your question first."] };
    if (!/\?$/.test(q)) tips.push("End it with a question mark.");
    if (q.split(/\s+/).length < 6) tips.push("Add more detail: what will you change, and what will you measure?");
    if (/^(why|what is|who|when did|where is)\b/.test(low)) tips.push("Questions that start with Why or What is are hard to test. Try “Does ___ change ___?” or “How does ___ affect ___?”");
    if (!/(change|affect|effect|make|faster|slower|more|less|longer|shorter|higher|farther|further|best|most|warm|grow|melt|dissolve|than|which)/.test(low)) tips.push("Name the thing you will change and the result you will measure, like “Does the height of a ramp change how far a car rolls?”");
    if (/\b(best|better|good|cool|favorite)\b/.test(low) && !/(longest|farthest|fastest|most|least)/.test(low)) tips.push("Words like best or better are opinions. Say what you will measure: longest, fastest, most…");
    return { ok: tips.length === 0, tips: tips };
  }

  /* ---------- server ---------- */
  function url() { return window.RESULTS_URL || ""; }
  async function call(d) {
    if (window.TT && TT.me && TT.me()) return TT.api(d);
    var r = await fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) });
    return r.json();
  }
  var DEF = { v: 1, title: "Science Fair", note: "", trials: 3, ideas: true, hours: {}, due: {}, made: {} };
  function isDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || "")); }
  function cleanCfg(c) {
    c = Object.assign({}, DEF, c || {});
    ["hours", "due", "made"].forEach(function (f) { c[f] = c[f] && typeof c[f] === "object" && !Array.isArray(c[f]) ? c[f] : {}; });
    c.title = String(c.title || "Science Fair").replace(/\s+/g, " ").trim().slice(0, 80) || "Science Fair";
    c.note = String(c.note || "").replace(/\s+/g, " ").trim().slice(0, 300);
    c.trials = Math.max(1, Math.min(10, Math.round(Number(c.trials)) || 3));
    c.ideas = c.ideas !== false;
    CLS.forEach(function (C) {
      var h = c.hours[C.k]; c.hours[C.k] = Array.isArray(h) ? h.filter(function (x) { return HOURS.indexOf(x) >= 0; }) : [];
      var d = c.due[C.k] && typeof c.due[C.k] === "object" ? c.due[C.k] : {}, o = {};
      STEPS.forEach(function (s) { if (isDate(d[s.k])) o[s.k] = d[s.k]; }); c.due[C.k] = o;
    });
    Object.keys(c.made).forEach(function (k) { if (!parseKey(k) || !Array.isArray(c.made[k])) delete c.made[k]; });
    return c;
  }
  var CF = null;
  async function cfg(fresh) { if (CF && !fresh) return CF; var j = await call({ action: "docGet", key: CFG_KEY }).catch(function () { return null; }); CF = cleanCfg(j && j.ok ? j.doc : null); return CF; }
  async function saveCfg(c) {
    c = cleanCfg(c);
    var j = await TT.api({ action: "docSave", key: CFG_KEY, title: "Science fair settings", doc: c });
    if (!j.ok) throw new Error(j.error === "action" ? "the server needs an update" : j.error);
    CF = c; return c;
  }

  /* ---------- assignments: one per step for each class's hours, due on his date ---------- */
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  /* what's still to add: a step needs a due date and hours; skip hours that already have it (in the list he has or made earlier) */
  function plan(c, asg) {
    var out = [];
    CLS.forEach(function (C) {
      var hrs = c.hours[C.k] || []; if (!hrs.length) return;
      STEPS.forEach(function (s, i) {
        var due = c.due[C.k][s.k]; if (!due) return;
        var kk = key(s.k), made = c.made[kk] || [];
        var have = (asg || []).filter(function (a) { return a.key === kk && !(a.students || []).length; }).reduce(function (x, a) { return x.concat(a.hours || []); }, []);
        var need = hrs.filter(function (h) { return made.indexOf(h) < 0 && have.indexOf(h) < 0; });
        if (!need.length) return;
        /* students see a step from the day after the step before it is due (or today for the first) */
        var prev = i ? c.due[C.k][STEPS[i - 1].k] : "", start = prev && prev < due ? prev : today();
        out.push({ k: C.k, s: s.k, item: { title: c.title + " Step " + s.n + ": " + s.t, type: "Science fair", area: "sci", link: link(s.k), key: kk, grade: C.grades.length > 1 ? "" : C.grades[0], hours: need, students: [], start: start > due ? due : start, due: due,
          note: s.sub + ". Work on it in the Science Fair Planner and press Turn in this step." } });
      });
    });
    return out;
  }
  async function assign(list) {
    if (!list.length) return 0;
    var j = await TT.api({ action: "addAssignments", items: list.map(function (x) { return x.item; }) }); if (!j.ok) throw new Error(j.error);
    var c = await cfg(true); list.forEach(function (x) { var m = c.made[x.item.key] || (c.made[x.item.key] = []); x.item.hours.forEach(function (h) { if (m.indexOf(h) < 0) m.push(h); }); });
    await saveCfg(c); return list.length;
  }

  window.SFAIR = { YR: YR, STEPS: STEPS, step: step, CLS: CLS, cls: cls, clsFor: clsFor, HOURS: HOURS, key: key, link: link, parseKey: parseKey, cfg: cfg, saveCfg: saveCfg, cleanCfg: cleanCfg, plan: plan, assign: assign, IDEAS: IDEAS, CATS: CATS, ideas: ideas, testable: testable, today: today };
})();

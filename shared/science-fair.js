/* Science fair planner: students pick a question, plan their experiment, log data and write a conclusion, one step at a time.
   No server update needed.
   - Settings doc "unit:sf-cfg" (docSave by the teacher, docGet is public, so it holds no names):
     {v:1, title, note, trials, ideas:true|false, hours:{sci5:["6th"],...}, due:{sci5:{q:"YYYY-MM-DD",...},...}, made:{"sf:26-q":["1st",...]}}
   - A student's work saves on their device (localStorage "wlSciFair:26:<name>|<hour>"). They can move it to another computer with a code or a file.
   - Each step turned in = one results row: id "sf:26-<step>", blank score (waits for Mr. Walker's grade), the step's answers in written (" | " between parts).
   - Each step can be an assignment with the same key, so My Assignments marks it done when it is turned in.
   window.SFAIR = { YR, STEPS, step, CLS, cls, clsFor, HOURS, key, link, parseKey, cfg, saveCfg, cleanCfg, plan, assign, IDEAS, ideas, testable } */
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

  /* ---------- question ideas, by grade band and topic. Each is testable: one thing to change, one thing to measure. ---------- */
  var IDEAS = [
    ["5", "Plants", "Does the amount of sunlight a bean plant gets change how tall it grows in two weeks?"],
    ["5", "Plants", "Do seeds sprout faster in warm water or cold water?"],
    ["5", "Plants", "Does the kind of soil (sand, potting soil, clay) change how many radish seeds sprout?"],
    ["5", "Matter", "Does the temperature of water change how fast sugar dissolves?"],
    ["5", "Matter", "Does the size of an ice cube change how long it takes to melt?"],
    ["5", "Matter", "Does adding salt to water change how long it takes an ice cube to melt in it?"],
    ["5", "Forces", "Does the height of a ramp change how far a toy car rolls?"],
    ["5", "Forces", "Does the length of a paper airplane's wings change how far it flies?"],
    ["5", "Earth", "Does the steepness of a hill (a tray of soil) change how much soil washes away?"],
    ["5", "Ecosystems", "Does the temperature change how fast bread grows mold?"],
    ["6", "Energy", "Does the color of a cup change how fast the water in it warms in the sun?"],
    ["6", "Energy", "Which material keeps a cup of hot water warm the longest: foil, paper or cloth?"],
    ["6", "Energy", "Does the number of batteries change how bright a bulb glows?"],
    ["6", "Waves", "Does the material between you and a speaker (foam, wood, cloth) change how loud it sounds on a decibel app?"],
    ["6", "Waves", "Does the length of a rubber band change the pitch it makes when plucked?"],
    ["6", "Matter", "Does the temperature of water change how fast food coloring spreads through it?"],
    ["6", "Cells", "Does the amount of sugar in water change how fast yeast makes a balloon grow?"],
    ["6", "Weather", "Does the color of a surface change how hot it gets in direct sunlight?"],
    ["6", "Earth", "Does the type of soil change how much water drains through it in one minute?"],
    ["6", "Plants", "Does the color of light change how much a plant grows in two weeks?"],
    ["7", "Chemistry", "Does the temperature of water change how fast an antacid tablet dissolves?"],
    ["7", "Chemistry", "Does the amount of baking soda change how high a vinegar reaction foams?"],
    ["7", "Chemistry", "Does the kind of liquid (water, vinegar, soda) change how fast a steel nail rusts?"],
    ["7", "Motion", "Does the mass of a car change how far it rolls after leaving a ramp?"],
    ["7", "Motion", "Does the surface (carpet, tile, wood) change how far a ball rolls?"],
    ["7", "Energy", "Does the drop height change how high a ball bounces?"],
    ["7", "Energy", "Does the number of turns in a wire coil change how many paper clips an electromagnet picks up?"],
    ["7", "Life", "Does listening to music change a person's heart rate after one minute of exercise?"],
    ["7", "Life", "Does the time of day change a person's reaction time on a ruler-drop test?"],
    ["7", "Earth", "Does the amount of salt in water change how well an egg floats?"],
    ["7", "Waves", "Does the angle of a mirror change where a flashlight beam lands?"],
    ["7", "Engineering", "Does the shape of a paper bridge (flat, folded, arched) change how many pennies it holds?"]];
  /* ideas for a grade: 7th and 8th share */
  function ideas(grade) { var g = String(grade || "").replace(/\D/g, ""); var band = g === "5" ? "5" : g === "6" ? "6" : g === "7" || g === "8" ? "7" : ""; return IDEAS.filter(function (x) { return !band || x[0] === band; }).map(function (x) { return { g: x[0], topic: x[1], q: x[2] }; }); }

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

  window.SFAIR = { YR: YR, STEPS: STEPS, step: step, CLS: CLS, cls: cls, clsFor: clsFor, HOURS: HOURS, key: key, link: link, parseKey: parseKey, cfg: cfg, saveCfg: saveCfg, cleanCfg: cleanCfg, plan: plan, assign: assign, IDEAS: IDEAS, ideas: ideas, testable: testable, today: today };
})();

/* Game of the Week for Walker Labs: one featured game each week, the same for everyone, in a fixed rotation so every game gets a turn.
   The week starts Monday at 12:00 AM Oklahoma time. Students who play the featured game earn bonus Lab Coins (see /shared/gotw.js).
   Used by the student home (/labs/), the Challenges page (/challenges/), the game pages (through /shared/gotw.js),
   My Progress badges and the teacher page (/tests/teacher/game-of-the-week/).
   Mr. Walker's choices are one saved doc, key "unit:gotw" (anyone can read it with docGet, so it holds no student names):
     { v:1, off:false, pick:{ "YYYY-MM-DD" (a Monday): gameId }, skip:[gameId, ...] }
   To add a game: add one line to ROT. Add new games at the END so the weeks already planned stay the same. No server change.
   window.WL_GOTW = { ROT, BONUS, week, now, schedule, load, cfg, byId, find, label, badgeCount }
   window.WL_FEAT and WL_featNow() stay for older pages. */
(function () {
  /* [id, icon, name, link, what you do, area] */
  var ROT = [
    ['cisle', '🏝️', 'Compound Island', '/virtual-labs/compound-island/', 'Join atoms into real compounds, then build a 3D block island with them', 'sci'],
    ['rocket', '🚀', 'Rocket Launch Lab', '/virtual-labs/rocket-lab/', 'Design rockets, launch them and dock with a space station using Newton\'s third law', 'sci'],
    ['dash', '🏃', 'Science Dash', '/virtual-labs/science-dash/', 'Jump, dash, and answer science questions to beat each level', 'sci'],
    ['mapmystery', '🕵️', 'Map Mystery', '/geography/map-mystery/', 'Read clues about climate, landmarks, and flags, then find the country', 'ss'],
    ['outb', '🦠', 'Outbreak HQ', '/virtual-labs/outbreak/', 'Stop a spreading illness as a health team, or play a cartoon germ', 'sci'],
    ['nsky', '🔭', 'Night Sky Planetarium', '/virtual-labs/night-sky/', 'Find constellations and planets in the real Oklahoma sky', 'sci'],
    ['ptable', '🧪', 'Periodic Table Explorer', '/virtual-labs/periodic-table/', 'Explore all 118 elements and their atoms, then play five quiz games', 'sci'],
    ['tycoon', '🚢', 'Trade Route Tycoon', '/geography/trade-route-tycoon/', 'Run a shipping company and see how resources, distance and climate shape trade', 'ss'],
    ['kchem', '🍳', 'Kitchen Chemistry', '/virtual-labs/kitchen-chemistry/', 'Cook six meals and sort every step as a physical or chemical change', 'sci'],
    ['volc', '🌋', 'Volcano Watch', '/virtual-labs/volcano-watch/', 'Read the warning signs and decide when a town should evacuate', 'sci'],
    ['dsd', '🌊', 'Deep Sea Dive', '/virtual-labs/deep-sea-dive/', 'Pilot a submarine through the ocean zones and log the animals at each depth', 'sci'],
    ['settle', '🏞️', 'Settle the River', '/geography/settle-the-river/', 'Pick where to build a town and lead it through 100 years of floods, droughts and trade', 'ss'],
    ['alchemy', '⚗️', 'Science Alchemy', '/virtual-labs/science-alchemy/', 'Combine Earth, Water, Fire, and Air to discover 300+ science ideas', 'sci'],
    ['eco', '🌿', 'Ecosystem Builder', '/virtual-labs/ecosystem-builder/', 'Balance plants, animals, and decomposers so your habitat thrives', 'sci'],
    ['fws', '🦊', 'Food Web Survival', '/virtual-labs/food-web-survival/', 'Play as an animal and see the food web shift when a species disappears', 'sci'],
    ['fixer', '✍️', 'Sentence Fixer', '/ela/sentence-fixer/', 'Fix the broken sentences', 'ela'],
    ['fdig', '⛏️', 'Fossil Dig', '/virtual-labs/fossil-dig/', 'Dig up fossils layer by layer and use them to date the rocks', 'sci'],
    ['rcr', '🪨', 'Rock Cycle Run', '/virtual-labs/rock-cycle-run/', 'Turn your rock into the target rock with weathering, heat, pressure, melting and cooling', 'sci'],
    ['pang', '🧩', 'Pangaea Puzzle', '/virtual-labs/pangaea-puzzle/', 'Drag the continents back together using fossil, rock, and glacier clues', 'sci'],
    ['tribal', '🏛️', 'Oklahoma Tribal Nations', '/geography/tribal-nations/', 'Map the capitals of Oklahoma\'s 38 tribal nations and take the challenge', 'ss'],
    ['pets', '🐾', 'Pet Genetics Lab', '/virtual-labs/pet-genetics/', 'Breed Fuzzlings with Punnett squares to fill customer orders', 'sci'],
    ['scope', '🔬', 'Microscope Simulator', '/virtual-labs/microscope/', 'Make slides, focus the microscope, and find the cells', 'sci'],
    ['immune', '🛡️', 'Immune System Defense', '/virtual-labs/immune-defense/', 'Place white blood cells and antibodies to stop germs', 'sci'],
    ['city', '🏙️', 'Build a City Challenge', '/geography/build-a-city/', 'Plan a city using what you know about geography', 'ss'],
    ['rover', '🚀', 'Mars Rover Mission', '/virtual-labs/mars-rover/', 'Design a rover on a budget, land it safely and drive it across Mars', 'sci'],
    ['mcol', '🧑‍🚀', 'Mars Colony', '/virtual-labs/mars-colony/', 'Keep a colony on Mars alive with oxygen, water, food, power and heat', 'sci'],
    ['elements', '⚛️', 'Element Card Battles', '/virtual-labs/element-battles/', 'Battle with real element properties like melting point and density', 'sci'],
    ['capitals', '🏛️', 'Capital Finder', '/geography/capital-finder/', 'Find capitals on the map', 'ss'],
    ['detective', '🔎', 'Science Detective', '/virtual-labs/science-detective/', 'Solve mysteries with clues and claim-evidence-reasoning', 'sci'],
    ['wx', '📺', 'Weather Forecaster', '/virtual-labs/weather-forecaster/', 'Read the weather map, forecast tomorrow for Marble City, and see if you were right', 'sci'],
    ['drop', '💧', 'Water Drop Journey', '/virtual-labs/water-drop/', 'Travel the water cycle as one drop and collect all ten processes', 'sci'],
    ['where', '🧭', 'Where in the Americas?', '/geography/where-am-i/', 'Follow the clues to the right place in North and South America', 'ss'],
    ['coaster', '🎢', 'Roller Coaster Engineer', '/virtual-labs/roller-coaster/', 'Build a coaster track and watch potential and kinetic energy trade places', 'sci'],
    ['grid', '⚡', 'Power Grid Tycoon', '/virtual-labs/power-grid/', 'Build a town\'s energy grid and balance cost, pollution, and blackouts', 'sci'],
    ['ecotown', '🏘️', 'Eco Town Planner', '/virtual-labs/eco-town/', 'Plan a town that protects its water, land and air', 'sci'],
    ['wordle', '🟩', 'Vocab Wordle', '/labs/vocab-wordle/', 'Guess the vocab word in 6 tries', 'sci'],
    ['bugs', '🐞', 'Natural Selection: Bug Hunt', '/virtual-labs/natural-selection/', 'Hunt bugs and watch which traits survive over the generations', 'sci'],
    ['pond', '🐟', 'Mystery of the Dying Fish', '/virtual-labs/mystery-pond/', 'Collect evidence from the pond and figure out why the fish are dying', 'sci'],
    ['egg', '🥚', 'Egg Drop Design Challenge', '/virtual-labs/egg-drop/', 'Design a package that keeps the egg safe, test it, and make it better', 'sci'],
    ['trade', '🍇', 'Trade Game: Chile', '/geography/trade-game/', 'Trade Chile\'s goods with other countries and see who gains', 'ss'],
    ['solar', '☀️', 'Solar Cooker Challenge', '/virtual-labs/solar-cooker/', 'Design a solar cooker and test how much heat it traps', 'sci'],
    ['typing', '⌨️', 'Typing Quest', '/typing/', 'Learn to type across 9 islands and beat a boss on each one', 'sci'],
    ['bridge', '🌉', 'Bridge Builder', '/virtual-labs/bridge-builder/', 'Design a bridge on a budget and load-test it with a school bus', 'sci'],
    ['rhound', '💎', 'Rock Hound', '/virtual-labs/rock-hound/', 'Test minerals for streak, hardness and luster, then sort Oklahoma rocks into types', 'sci'],
    ['n1450', '🌍', 'Nations of 1450', '/geography/nations-1450/', 'Lead a real nation of 1450 through trade, exploration and the Columbian Exchange', 'ss'],
    ['bcrun', '🩸', 'Blood Cell Run', '/virtual-labs/blood-cell-run/', 'Ride a red blood cell through the heart and lungs and deliver oxygen to cells', 'sci'],
    ['evoy', '🧭', 'Explorer\'s Voyage', '/geography/explorers-voyage/', 'Sail the first voyages of exploration and ration food and water to keep your crew alive', 'ss'],
    ['ccrash', '💥', 'Cart Crash Canyon', '/virtual-labs/cart-crash/', 'Send Bumper the test buddy crashing down canyon hills and learn the physics of every crash', 'sci'],
    ['spiro', '🐚', 'Spiro Mound Traders', '/geography/spiro-traders/', 'Trade by canoe from Spiro around 1200 for shells, copper and bison robes', 'ss'],
    ['ftruck', '🚚', 'Food Truck Tycoon', '/math/food-truck-tycoon/', 'Run a food truck: find the better buy, set your prices and turn a profit with math', 'math'],
    ['lmaze', '🔦', 'Laser Maze', '/virtual-labs/laser-maze/', 'Aim lasers with mirrors, glass and dark panels to light every crystal without waking the bats', 'sci'],
    ['sstudio', '🎛️', 'Sound Studio', '/virtual-labs/sound-studio/', 'Turn the pitch and loudness knobs to match sound waves and soundproof a recording booth', 'sci'],
    ['rome', '🦅', 'Rise of Rome', '/geography/rise-of-rome/', 'Lead Rome from one city to an empire with roads, aqueducts, legions and the Senate', 'ss'],
    ['mmaze', '🧲', 'Magnet Maze', '/virtual-labs/magnet-maze/', 'Steer a steel ball through mazes with magnets you switch on and off', 'sci'],
    ['ddash', '🍎', 'Digestive Dash', '/virtual-labs/digestive-dash/', 'Ride a bite of food through the digestive system and answer a question at every organ', 'sci']
  ];
  /* the three weekly bonuses: each is a "pr:gotw:<week>:<k>" results row worth 20 XP and 20 Lab Coins (the Practice rule: 5 + 15% of 100) */
  var BONUS = [
    { k: 'play', i: '⭐', n: 'Played it', how: 'Play for 5 minutes or answer 5 questions', coins: 20 },
    { k: 'sharp', i: '🎯', n: 'Sharp mind', how: 'Get 10 answers right this week (in a game with no questions: play 20 minutes)', coins: 20 },
    { k: 'back', i: '🔁', n: 'Came back', how: 'Play it on 3 different days this week', coins: 20 }
  ];
  var ANCHOR = Date.UTC(2026, 11, 21); /* Monday, Dec 21 2026: the first week of the rotation */
  var KEY = 'unit:gotw', CK = 'wlGotwCfg';
  var BY = {}; ROT.forEach(function (g) { BY[g[0]] = g; });
  function pad(n) { return String(n).padStart(2, '0'); }
  /* the Monday that starts the week holding date d, in Oklahoma time: key "YYYY-MM-DD", t (UTC ms), day (today "YYYY-MM-DD"), n (weeks since the first week) */
  function week(d) {
    d = d || new Date(); var y, m, day, wd;
    try {
      var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
      y = +p.year; m = +p.month; day = +p.day; wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday);
      if (!y || !m || !day) throw 0;
    } catch (e) { y = d.getFullYear(); m = d.getMonth() + 1; day = d.getDate(); wd = (d.getDay() + 6) % 7; }
    if (wd < 0) wd = 0;
    var t = Date.UTC(y, m - 1, day) - wd * 864e5, md = new Date(t);
    return { key: md.getUTCFullYear() + '-' + pad(md.getUTCMonth() + 1) + '-' + pad(md.getUTCDate()), t: t, day: y + '-' + pad(m) + '-' + pad(day), n: Math.round((t - ANCHOR) / 6048e5) };
  }
  function weekOf(key) { var a = String(key).split('-'); return week(new Date(Date.UTC(+a[0], +a[1] - 1, +a[2], 18))); }
  function clean(c) {
    c = c && typeof c === 'object' ? c : {}; var o = { v: 1, off: !!c.off, pick: {}, skip: [] };
    if (c.pick && typeof c.pick === 'object') Object.keys(c.pick).forEach(function (k) { if (/^\d{4}-\d\d-\d\d$/.test(k) && BY[c.pick[k]]) o.pick[k] = c.pick[k]; });
    if (Array.isArray(c.skip)) c.skip.forEach(function (id) { if (BY[id] && o.skip.indexOf(id) < 0) o.skip.push(id); });
    if (o.skip.length >= ROT.length) o.skip = [];
    return o;
  }
  var CFG = clean(null);
  try { var c0 = JSON.parse(localStorage.getItem(CK) || 'null'); if (c0 && c0.doc) CFG = clean(c0.doc); } catch (e) {}
  function keyOfN(k) { var md = new Date(ANCHOR + k * 6048e5); return md.getUTCFullYear() + '-' + pad(md.getUTCMonth() + 1) + '-' + pad(md.getUTCDate()); }
  /* The rotation is a line: each week takes the next game in ROT order (skipped games left out).
     A week Mr. Walker picked does not use up a turn, so the game it bumped comes the week after, and a game he picked
     does not come up again in the rotation until a full lap has passed. So every game still gets its turn. */
  function gameAt(n, cfg) {
    var list = ROT.filter(function (g) { return cfg.skip.indexOf(g[0]) < 0; }), L = list.length;
    if (n < 0) return list[((n % L) + L) % L][0];
    var idx = 0, last = {}, g = list[0][0];
    for (var k = 0; k <= n; k++) {
      var p = cfg.pick[keyOfN(k)];
      if (p && BY[p]) { g = p; last[p] = k; continue; }
      var found = null;
      for (var t = 0; t < L && !found; t++) { var c = list[idx % L][0]; idx++; if (last[c] == null || k - last[c] >= L) found = c; }
      g = found || list[(idx++) % L][0];
    }
    return g;
  }
  /* the game for the week starting on Monday "key" (default: this week). cfg = saved choices (default: the last ones loaded) */
  function now(key, cfg) {
    cfg = cfg ? clean(cfg) : CFG; var w = key ? weekOf(key) : week();
    var g = BY[gameAt(w.n, cfg)], p = cfg.pick[w.key];
    return { id: g[0], i: g[1], n: g[2], h: g[3], d: g[4], a: g[5], week: w.key, picked: !!(p && BY[p]), off: cfg.off };
  }
  /* this week and the weeks after it */
  function schedule(n, cfg) { var out = [], w = week(); for (var i = 0; i < (n || 8); i++) out.push(now(week(new Date(w.t + i * 6048e5 + 18 * 36e5)).key, cfg)); return out; }
  /* the rotation entry for a page address, or null */
  function find(path) { path = String(path || location.pathname).replace(/index\.html$/, ''); if (path.slice(-1) !== '/') path += '/'; for (var i = 0; i < ROT.length; i++) if (ROT[i][3] === path) return BY[ROT[i][0]]; return null; }
  function label(key) { var a = String(key).split('-'); try { return new Date(Date.UTC(+a[0], +a[1] - 1, +a[2], 18)).toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' }); } catch (e) { return key; } }
  /* Mr. Walker's choices from the server (cached 5 minutes); resolves to the cleaned doc */
  function load(fresh) {
    try { var c = JSON.parse(localStorage.getItem(CK) || 'null'); if (!fresh && c && Date.now() - c.t < 3e5) { CFG = clean(c.doc); return Promise.resolve(CFG); } } catch (e) {}
    var u = window.RESULTS_URL; if (!u || !window.fetch) return Promise.resolve(CFG);
    return fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'docGet', key: KEY }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.ok) { CFG = clean(j.doc); try { localStorage.setItem(CK, JSON.stringify({ t: Date.now(), doc: CFG })); } catch (e) {} } return CFG; })
      .catch(function () { return CFG; });
  }
  function setCfg(doc) { CFG = clean(doc); try { localStorage.setItem(CK, JSON.stringify({ t: Date.now(), doc: CFG })); } catch (e) {} return CFG; }
  /* how many weeks a student earned at least one Game of the Week bonus, from their result rows */
  function badgeCount(rows) { var w = {}; (rows || []).forEach(function (r) { var m = /^pr:gotw:(\d{4}-\d\d-\d\d):/.exec(String(r.id || '')); if (m) w[m[1]] = 1; }); return Object.keys(w).length; }

  /* how many of this week's bonuses this student earned on this device (from /shared/gotw.js), or null */
  function mine(st) {
    try { st = st || JSON.parse(localStorage.getItem('mwStudent') || 'null'); var o = JSON.parse(localStorage.getItem('wlGotwMe') || 'null'), g = now(); if (!st || !st.name || !o) return null;
      if (o.w !== g.week || o.g !== g.id || o.k !== String(st.name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + '|' + (st.hour || '')) return null;
      return BONUS.filter(function (b) { return o.got && o.got[b.k]; }).length; } catch (e) { return null; }
  }
  window.WL_GOTW = { ROT: ROT, mine: mine, BONUS: BONUS, KEY: KEY, week: week, weekOf: weekOf, now: now, schedule: schedule, load: load, setCfg: setCfg, cfg: function () { return CFG; }, clean: clean,
    byId: function (id) { return BY[id] || null; }, find: find, label: label, badgeCount: badgeCount };
  /* older pages */
  window.WL_FEAT = ROT.map(function (g) { return [g[1], g[2], g[3], g[4]]; });
  window.WL_featNow = function () { var g = now(); return [g.i, g.n, g.h, g.d]; };

  /* badges on My Progress */
  function reg() {
    if (!window.MW_XP || !MW_XP.addBadges) return false;
    MW_XP.addBadges(function (ctx) {
      var n = badgeCount(ctx.rows);
      return [{ icon: '⭐', name: 'Game of the Week Fan', how: 'Earn a Game of the Week bonus in 3 different weeks.', got: n >= 3, group: 'Game of the Week' },
        { icon: '🌟', name: 'Every Game Gets a Turn', how: 'Earn a Game of the Week bonus in 10 different weeks.', got: n >= 10, group: 'Game of the Week' }];
    });
    try { window.dispatchEvent(new Event('mwbadges')); } catch (e) {}
    return true;
  }
  if (!reg()) document.addEventListener('DOMContentLoaded', reg);
})();

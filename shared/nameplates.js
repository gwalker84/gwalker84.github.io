/* Walker Labs nameplates: animals, backgrounds, and borders students buy with Lab Coins.
   Coins = total XP + live quiz bonus coins - coins spent (worked out by the Apps Script).
   Prices here must match NP_PRICES in the Apps Script. Run tests/teacher/np-prices.js to print the server list after changing them. */
(function () {
  var A = [ /* id, emoji, name, price */
    ["a-chick", "🐣", "Chick", 0], ["a-dog", "🐶", "Puppy", 50], ["a-cat", "🐱", "Kitten", 50], ["a-frog", "🐸", "Frog", 75], ["a-turtle", "🐢", "Turtle", 75],
    ["a-bee", "🐝", "Bee", 100], ["a-fox", "🦊", "Fox", 100], ["a-panda", "🐼", "Panda", 100], ["a-koala", "🐨", "Koala", 100], ["a-penguin", "🐧", "Penguin", 100],
    ["a-owl", "🦉", "Owl", 150], ["a-octo", "🐙", "Octopus", 150], ["a-butterfly", "🦋", "Butterfly", 150], ["a-hedgehog", "🦔", "Hedgehog", 150], ["a-sloth", "🦥", "Sloth", 150],
    ["a-shark", "🦈", "Shark", 200], ["a-lion", "🦁", "Lion", 200], ["a-tiger", "🐯", "Tiger", 200], ["a-dolphin", "🐬", "Dolphin", 200], ["a-wolf", "🐺", "Wolf", 200],
    ["a-eagle", "🦅", "Eagle", 250], ["a-gorilla", "🦍", "Gorilla", 250], ["a-croc", "🐊", "Crocodile", 250], ["a-whale", "🐳", "Whale", 250],
    ["a-unicorn", "🦄", "Unicorn", 350], ["a-peacock", "🦚", "Peacock", 350], ["a-trex", "🦖", "T. rex", 450], ["a-dino", "🦕", "Long-neck dino", 450], ["a-mammoth", "🦣", "Mammoth", 500], ["a-dragon", "🐉", "Dragon", 800]
  ];
  var B = [ /* id, name, CSS background, text color, price */
    ["b-plain", "Plain", "#ffffff1f", "", 0],
    ["b-sky", "Sky", "linear-gradient(120deg,#5ec8f2,#2b7bd6)", "#fff", 60],
    ["b-mint", "Mint", "linear-gradient(120deg,#9ff0c9,#3fbf8a)", "#08301e", 60],
    ["b-ocean", "Ocean", "linear-gradient(120deg,#0b6e7a,#1d3f8f)", "#fff", 100],
    ["b-forest", "Forest", "linear-gradient(120deg,#2f6b2f,#8cbf3f)", "#fff", 100],
    ["b-sunset", "Sunset", "linear-gradient(120deg,#ff7e5f,#feb47b)", "#3b1200", 120],
    ["b-candy", "Candy", "linear-gradient(120deg,#ff9ad5,#b388ff)", "#2a0b3a", 120],
    ["b-desert", "Desert", "linear-gradient(120deg,#e9c46a,#c4733b)", "#2b1600", 120],
    ["b-arctic", "Arctic", "linear-gradient(120deg,#e8f6ff,#9fd3f0)", "#0b2a3d", 150],
    ["b-lava", "Lava", "linear-gradient(120deg,#3a0a00,#d62d00 55%,#ffb000)", "#fff", 200],
    ["b-lab", "Science Lab", "radial-gradient(circle at 15% 40%,#ffffff55 0 5px,transparent 6px),radial-gradient(circle at 70% 70%,#ffffff44 0 7px,transparent 8px),radial-gradient(circle at 45% 25%,#ffffff33 0 4px,transparent 5px),linear-gradient(120deg,#12a37a,#0b6e7a)", "#fff", 200],
    ["b-storm", "Thunderstorm", "linear-gradient(120deg,#232a3d,#4b5675 60%,#f2e35a 61%,#4b5675 64%,#232a3d)", "#fff", 250],
    ["b-galaxy", "Galaxy", "radial-gradient(circle at 20% 30%,#fff 0 1px,transparent 2px),radial-gradient(circle at 80% 60%,#fff 0 1px,transparent 2px),radial-gradient(circle at 55% 20%,#fff 0 1.5px,transparent 2.5px),linear-gradient(120deg,#120a3a,#4b1d8f 60%,#c0379d)", "#fff", 300],
    ["b-aurora", "Aurora", "linear-gradient(120deg,#0b1d3a,#1bc6a0 45%,#7b3fe4 80%,#0b1d3a)", "#fff", 350],
    ["b-rainbow", "Rainbow", "linear-gradient(90deg,#ff5e5e,#ffb35e,#ffe95e,#6be07a,#5ec8f2,#9b7bff)", "#1b1b1b", 500],
    ["b-gold", "Solid Gold", "linear-gradient(120deg,#8a6b00,#f2d36b 40%,#fff3b0 50%,#d4a017 70%,#8a6b00)", "#2b1f00", 800]
  ];
  var R = [ /* id, name, CSS border/shadow, price */
    ["r-none", "No border", "", 0],
    ["r-silver", "Silver", "0 0 0 3px #c0c7d1", 100],
    ["r-gold", "Gold", "0 0 0 3px #f2b632", 200],
    ["r-neon", "Neon glow", "0 0 0 2px #39ff14,0 0 14px #39ff14", 300],
    ["r-fire", "Fire glow", "0 0 0 2px #ff6a00,0 0 16px #ff3d00", 350],
    ["r-cosmic", "Cosmic glow", "0 0 0 2px #b388ff,0 0 18px #7c4dff,0 0 30px #40c4ff", 500]
  ];
  /* Limited-time seasons: [key, name, icon, start MM-DD, end MM-DD]. Items can only be bought during their season; students keep them forever. */
  var SEASONS = [
    ["xmas", "Christmas", "🎄", "12-01", "01-05"], ["winter", "Winter", "❄️", "01-06", "02-28"], ["valentine", "Valentine's Day", "💘", "02-01", "02-15"],
    ["stpat", "St. Patrick's Day", "☘️", "03-10", "03-18"], ["spring", "Spring", "🌷", "03-19", "04-30"], ["summer", "Summer Countdown", "🏖️", "05-01", "05-31"],
    ["school", "Back to School", "🍎", "08-01", "09-15"], ["fall", "Fall", "🍂", "09-16", "09-30"], ["halloween", "Halloween", "🎃", "10-01", "10-31"], ["thanks", "Thanksgiving", "🦃", "11-01", "11-30"]
  ];
  var LTD = [ /* id, kind, icon or css, name, price, season, ink (backgrounds) */
    ["a-reindeer", "animal", "🦌", "Reindeer", 150, "xmas"], ["a-snowman", "animal", "⛄", "Snowman", 200, "xmas"], ["a-santa", "animal", "🎅", "Santa", 300, "xmas"], ["a-tree", "animal", "🎄", "Christmas Tree", 250, "xmas"],
    ["b-sweater", "bg", "repeating-linear-gradient(135deg,#b3202a 0 10px,#1f6b33 10px 20px,#fff 20px 22px)", "Ugly Sweater", 200, "xmas", "#fff"],
    ["b-snowfall", "bg", "radial-gradient(circle at 10% 30%,#fff 0 2px,transparent 3px),radial-gradient(circle at 40% 70%,#fff 0 2px,transparent 3px),radial-gradient(circle at 70% 25%,#fff 0 2.5px,transparent 3.5px),radial-gradient(circle at 90% 65%,#fff 0 1.5px,transparent 2.5px),linear-gradient(180deg,#1b3a6b,#4a78b5)", "Snowfall", 200, "xmas", "#fff"],
    ["b-candycane", "bg", "repeating-linear-gradient(45deg,#d7263d 0 9px,#fff 9px 18px)", "Candy Cane", 250, "xmas", "#5a0010"],
    ["r-lights", "border", "0 0 0 3px #fff,0 0 0 5px #d7263d,0 0 10px #ffd400,0 0 18px #1fbf4a", "Holiday Lights", 250, "xmas"],
    ["a-polarbear", "animal", "🐻‍❄️", "Polar Bear", 200, "winter"], ["b-frost", "bg", "linear-gradient(120deg,#dff3ff,#8fc8ef 50%,#e9f7ff)", "Frost", 150, "winter", "#0b2a3d"],
    ["a-lovebird", "animal", "🐦", "Lovebird", 150, "valentine"], ["b-hearts", "bg", "radial-gradient(circle at 20% 50%,#ffffff66 0 4px,transparent 5px),radial-gradient(circle at 75% 40%,#ffffff55 0 5px,transparent 6px),linear-gradient(120deg,#ff4d8d,#ff9a9e)", "Sweethearts", 200, "valentine", "#fff"],
    ["a-clover", "animal", "☘️", "Lucky Clover", 150, "stpat"], ["b-lucky", "bg", "linear-gradient(120deg,#0f7a3a,#4cc76b 60%,#f2d36b)", "Lucky Green", 200, "stpat", "#fff"],
    ["a-bunny", "animal", "🐰", "Bunny", 150, "spring"], ["a-ladybug", "animal", "🐞", "Ladybug", 150, "spring"], ["b-garden", "bg", "linear-gradient(120deg,#ffd1e8,#c6f1c0 60%,#fff6b3)", "Spring Garden", 200, "spring", "#2a3a10"],
    ["a-crab", "animal", "🦀", "Crab", 150, "summer"], ["b-beach", "bg", "linear-gradient(180deg,#5ec8f2 0 55%,#f4d58d 55%)", "Beach Day", 200, "summer", "#10324a"],
    ["a-squirrel", "animal", "🐿️", "Squirrel", 150, "school"], ["b-chalk", "bg", "linear-gradient(120deg,#23402f,#2f5a3f)", "Chalkboard", 150, "school", "#f3f3e6"],
    ["a-leaf", "animal", "🍁", "Maple Leaf", 120, "fall"], ["b-leaves", "bg", "linear-gradient(120deg,#8a3b12,#d9762b 50%,#f2b632)", "Autumn Leaves", 180, "fall", "#fff"],
    ["a-bat", "animal", "🦇", "Bat", 150, "halloween"], ["a-ghost", "animal", "👻", "Ghost", 200, "halloween"], ["a-pumpkin", "animal", "🎃", "Jack-o'-lantern", 200, "halloween"], ["a-spider", "animal", "🕷️", "Spider", 150, "halloween"],
    ["b-haunted", "bg", "radial-gradient(circle at 80% 30%,#f2e8b0 0 10px,transparent 11px),linear-gradient(180deg,#140a2e,#3d1b5c)", "Haunted Night", 250, "halloween", "#ffb347"],
    ["r-spooky", "border", "0 0 0 2px #ff7b00,0 0 14px #8a2be2", "Spooky Glow", 250, "halloween"],
    ["a-turkey", "animal", "🦃", "Turkey", 150, "thanks"], ["b-harvest", "bg", "linear-gradient(120deg,#7a3e00,#c98a2b 60%,#e8c170)", "Harvest", 180, "thanks", "#fff"]
  ];
  var BADGE = [ /* id, kind, icon or css, name, price, badge needed, ink */
    ["a-trophy", "animal", "🏆", "Trophy", 100, "Quiz Champion"], ["a-brain", "animal", "🧠", "Big Brain", 100, "Standards Champion"], ["a-key", "animal", "🗝️", "Golden Key", 100, "Master Escapist"],
    ["b-perfect", "bg", "radial-gradient(circle at 20% 40%,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle at 60% 70%,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle at 85% 30%,#fff 0 2px,transparent 3px),linear-gradient(120deg,#6a3fd6,#e05bd0)", "Perfect Score Sparkle", 100, "Perfect Score", "#fff"],
    ["b-labcoat", "bg", "linear-gradient(90deg,#f4f7f6 0 46%,#cfd8dc 46% 54%,#f4f7f6 54%)", "Lab Coat", 100, "Mad Scientist", "#122326"],
    ["r-hero", "border", "0 0 0 3px #f2b632,0 0 0 6px #c92a2a,0 0 16px #f2b632", "Class Hero Cape", 150, "Class Hero"],
    ["r-streak", "border", "0 0 0 2px #ff9f1c,0 0 12px #ff4d00", "On Fire", 100, "On a Roll"]
  ];
  var IDX = {};
  A.forEach(function (x) { IDX[x[0]] = { id: x[0], kind: "animal", icon: x[1], name: x[2], price: x[3] }; });
  B.forEach(function (x) { IDX[x[0]] = { id: x[0], kind: "bg", name: x[1], css: x[2], ink: x[3], price: x[4] }; });
  R.forEach(function (x) { IDX[x[0]] = { id: x[0], kind: "border", name: x[1], css: x[2], price: x[3] }; });
  function addX(x, extra) { var o = { id: x[0], kind: x[1], name: x[3], price: x[4] }; if (x[1] === "animal") o.icon = x[2]; else o.css = x[2]; if (x[1] === "bg") o.ink = x[6] || ""; for (var k in extra) o[k] = extra[k]; IDX[x[0]] = o; return o; }
  var LTD_ITEMS = LTD.map(function (x) { return addX(x, { season: x[5] }); }), BADGE_ITEMS = BADGE.map(function (x) { return addX(x, { badge: x[5] }); });
  var SEASON = {}; SEASONS.forEach(function (x) { SEASON[x[0]] = { key: x[0], name: x[1], icon: x[2], start: x[3], end: x[4] }; });
  function md(d) { d = d || new Date(); return String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function inSeason(k, d) { var x = SEASON[k], t = md(d); if (!x) return false; return x.start <= x.end ? t >= x.start && t <= x.end : t >= x.start || t <= x.end; }
  function seasonsNow(d) { return SEASONS.filter(function (x) { return inSeason(x[0], d); }).map(function (x) { return SEASON[x[0]]; }); }
  function nextSeason(d) { d = d || new Date(); for (var i = 1; i < 370; i++) { var t = new Date(d); t.setDate(t.getDate() + i); var hit = SEASONS.find(function (x) { return x[3] === md(t); }); if (hit) return { s: SEASON[hit[0]], date: t }; } return null; }
  function endDate(k, d) { d = d || new Date(); var e = SEASON[k].end.split("-"), y = d.getFullYear(), t = new Date(y, e[0] - 1, +e[1]); if (t < new Date(d.getFullYear(), d.getMonth(), d.getDate())) t = new Date(y + 1, e[0] - 1, +e[1]); return t; }
  var DEF = { animal: "a-chick", bg: "b-plain", border: "r-none" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }
  (function css() {
    if (document.getElementById("np-css")) return; var s = document.createElement("style"); s.id = "np-css";
    s.textContent = ".np{display:inline-flex;align-items:center;gap:.4em;border-radius:999px;padding:.25em .9em .25em .35em;font-weight:700;line-height:1.2;max-width:100%;vertical-align:middle;background-size:cover}" +
      ".np .np-a{font-size:1.35em;line-height:1;display:inline-grid;place-items:center;width:1.5em;height:1.5em;border-radius:50%;background:#ffffff55;flex:none}.np .np-n{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}";
    (document.head || document.documentElement).appendChild(s);
  })();
  /* eq = {animal, bg, border} ; returns a nameplate <span> */
  function html(name, eq, extra) {
    eq = eq || {}; var a = IDX[eq.animal] || IDX[DEF.animal], b = IDX[eq.bg] || IDX[DEF.bg], r = IDX[eq.border] || IDX[DEF.border];
    var st = "background:" + b.css + ";" + (b.ink ? "color:" + b.ink + ";" : "") + (r.css ? "box-shadow:" + r.css + ";" : "");
    return '<span class="np" style="' + st + '"><span class="np-a" aria-hidden="true">' + a.icon + '</span><span class="np-n">' + esc(name) + '</span>' + (extra || "") + '</span>';
  }
  window.MW_NP = { limited: LTD_ITEMS, badgeItems: BADGE_ITEMS, season: function (k) { return SEASON[k]; }, inSeason: inSeason, seasonsNow: seasonsNow, nextSeason: nextSeason, endDate: endDate, animals: A.map(function (x) { return IDX[x[0]]; }), bgs: B.map(function (x) { return IDX[x[0]]; }), borders: R.map(function (x) { return IDX[x[0]]; }), item: function (id) { return IDX[id]; }, def: DEF, html: html };
})();

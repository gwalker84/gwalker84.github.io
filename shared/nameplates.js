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
  var IDX = {};
  A.forEach(function (x) { IDX[x[0]] = { id: x[0], kind: "animal", icon: x[1], name: x[2], price: x[3] }; });
  B.forEach(function (x) { IDX[x[0]] = { id: x[0], kind: "bg", name: x[1], css: x[2], ink: x[3], price: x[4] }; });
  R.forEach(function (x) { IDX[x[0]] = { id: x[0], kind: "border", name: x[1], css: x[2], price: x[3] }; });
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
  window.MW_NP = { animals: A.map(function (x) { return IDX[x[0]]; }), bgs: B.map(function (x) { return IDX[x[0]]; }), borders: R.map(function (x) { return IDX[x[0]]; }), item: function (id) { return IDX[id]; }, def: DEF, html: html };
})();

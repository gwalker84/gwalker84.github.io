/* Catch of the Day: the fish catalog and pictures. The server picks a quality and a number (e.g. "rare-3"); this file names and draws it.
   Keep the counts per quality in sync with FISH_N in the server script. */
(function () {
  var Q = {
    common:    { n: "Common",    c: "#8f8f8f", odds: "46%" },
    uncommon:  { n: "Uncommon",  c: "#1aa31a", odds: "26%" },
    rare:      { n: "Rare",      c: "#0070dd", odds: "14%" },
    epic:      { n: "Epic",      c: "#a335ee", odds: "8%" },
    legendary: { n: "Legendary", c: "#ff8000", odds: "4.5%" },
    artifact:  { n: "Artifact",  c: "#c9a227", odds: "1.5%" }
  };
  /* [name, look, colors, fact]; look is "f" (drawn fish) or an emoji */
  var F = {
    common: [
      ["Minnow", "f", ["#a9b8c2", "#d7e2ea"], "Minnows live in almost every creek and pond in Oklahoma."],
      ["Bluegill", "f", ["#3c6e8f", "#e8a23a"], "Bluegill have a dark blue spot on their gill cover."],
      ["Guppy", "f", ["#ff7a59", "#5ac8fa"], "Guppies give birth to live babies instead of laying eggs."],
      ["Goldfish", "f", ["#ff9f1c", "#ffd166"], "Goldfish are a kind of carp first raised in China."],
      ["Sardine", "f", ["#7d9db5", "#e5edf3"], "Sardines swim in huge schools to stay safe from predators."],
      ["Yellow Perch", "f", ["#d9b23b", "#4a6b2f"], "Perch have dark vertical stripes for camouflage."],
      ["Neon Tetra", "f", ["#2ec5f0", "#e63946"], "A neon tetra's blue stripe reflects light like a mirror."],
      ["Black Molly", "f", ["#2b2b2b", "#6c6c6c"], "Mollies can live in fresh water or salty water."],
      ["Crappie", "f", ["#a7b7a0", "#35523a"], "Crappie are a favorite fish at Oklahoma lakes."],
      ["Green Sunfish", "f", ["#4c8c4a", "#f2c14e"], "Sunfish build round nests in shallow water."],
      ["Shiner", "f", ["#c9d6df", "#f4f7f9"], "Shiners flash silver when they turn in the light."],
      ["Mudskipper", "f", ["#8a6f4d", "#c5a880"], "Mudskippers can breathe through their skin and walk on mud."]
    ],
    uncommon: [
      ["Channel Catfish", "f", ["#6d7b86", "#b9c3ca"], "Catfish taste with whisker-like barbels. It is Oklahoma's most caught fish."],
      ["Largemouth Bass", "f", ["#5d7d3a", "#c9d98f"], "A bass's upper jaw reaches past its eye."],
      ["Rainbow Trout", "f", ["#d86f8a", "#8fb3c9"], "Trout need cold, clean water with lots of oxygen."],
      ["Angelfish", "f", ["#f1e3b2", "#2d2d2d"], "Angelfish have tall fins that help them hide in plants."],
      ["Pufferfish", "🐡", ["#e9c46a", "#f4a261"], "Pufferfish swallow water to puff up into a spiky ball."],
      ["Hermit Crab", "🦀", ["#e76f51", "#f4a261"], "Hermit crabs move into bigger shells as they grow."],
      ["Walleye", "f", ["#c2a35b", "#6b5a2e"], "Walleye eyes glow in the dark to help them hunt at night."],
      ["Blue Tang", "f", ["#2364aa", "#f5d547"], "Blue tangs have sharp spines near their tail."],
      ["Shrimp", "🦐", ["#ff8c69", "#ffc4a3"], "Shrimp swim backward by flicking their tails."],
      ["Clownfish", "f", ["#ff6b1a", "#ffffff"], "Clownfish live safely inside stinging sea anemones."]
    ],
    rare: [
      ["Lionfish", "f", ["#b23a48", "#f6e7d8"], "Lionfish have venomous spines and are invasive in the Atlantic."],
      ["Paddlefish", "f", ["#5f6f7a", "#9aa8b1"], "Paddlefish live in Oklahoma rivers and are older than dinosaurs."],
      ["Sea Turtle", "🐢", ["#2a9d8f", "#8ab17d"], "Sea turtles return to the beach where they hatched to lay eggs."],
      ["Octopus", "🐙", ["#c1121f", "#ef476f"], "An octopus has three hearts and blue blood."],
      ["Jellyfish", "🪼", ["#b8a1e6", "#e7dcff"], "Jellyfish have no brain, heart, or bones."],
      ["Lobster", "🦞", ["#d62828", "#f77f00"], "Lobsters can regrow lost claws and legs."],
      ["Alligator Gar", "f", ["#5a6b4b", "#a2b08a"], "Alligator gar can grow longer than 8 feet."],
      ["Swordfish", "f", ["#33415c", "#7d8597"], "Swordfish can heat their eyes and brain to see in cold water."]
    ],
    epic: [
      ["Hammerhead Shark", "🦈", ["#6c7a89", "#aab7c4"], "A hammerhead's wide head works like a metal detector for prey."],
      ["Manta Ray", "f", ["#22313f", "#ecf0f1"], "Manta rays can be 23 feet wide from fin tip to fin tip."],
      ["Giant Squid", "🦑", ["#b5179e", "#f72585"], "Giant squid have the biggest eyes of any animal."],
      ["Dolphin", "🐬", ["#4895ef", "#a0c4ff"], "Dolphins are mammals and breathe air through a blowhole."],
      ["Electric Eel", "f", ["#2f3e46", "#f9c74f"], "Electric eels can make a shock of about 600 volts."],
      ["Anglerfish", "f", ["#3d2c2e", "#f9dc5c"], "Anglerfish use a glowing lure to attract prey in the dark."]
    ],
    legendary: [
      ["Blue Whale", "🐋", ["#1d3557", "#457b9d"], "The blue whale is the largest animal that has ever lived."],
      ["Megalodon", "🦈", ["#7f1d1d", "#dc2626"], "Megalodon was an extinct shark about 50 feet long."],
      ["Golden Koi", "f", ["#f5b700", "#fff1a8"], "In legend, a koi that swims up a waterfall becomes a dragon."],
      ["Leviathan", "🐉", ["#0f766e", "#5eead4"], "A legendary sea monster from very old stories."],
      ["Kraken", "🐙", ["#4c1d95", "#a78bfa"], "Sailors told stories of the kraken pulling ships under the sea."]
    ],
    artifact: [
      ["Trident of the Deep", "🔱", ["#c9a227", "#fff3c4"], "An ancient sea king's three-pointed spear."],
      ["Sunken Crown", "👑", ["#c9a227", "#fff3c4"], "A crown lost when a royal ship sank long ago."],
      ["Ancient Amphora", "🏺", ["#b5651d", "#f2c48d"], "Ancient Greeks and Romans shipped olive oil in jars like this."],
      ["Golden Anchor", "⚓", ["#c9a227", "#fff3c4"], "The anchor from a legendary treasure ship."]
    ]
  };
  function info(id) {
    var m = String(id || "").match(/^([a-z]+)-(\d+)$/); if (!m || !F[m[1]]) return null;
    var f = F[m[1]][(+m[2] - 1) % F[m[1]].length];
    return { id: id, q: m[1], qn: Q[m[1]].n, qc: Q[m[1]].c, name: f[0], look: f[1], col: f[2], fact: f[3] };
  }
  /* a drawn fish: body, tail, fin, eye, and a pattern picked from the name */
  function svg(fi, size) {
    size = size || 64;
    if (fi.look !== "f") return '<span class="fishEmoji" style="font-size:' + Math.round(size * 0.78) + 'px;line-height:1;filter:drop-shadow(0 0 ' + (fi.q === "common" ? 0 : 6) + 'px ' + fi.qc + ')">' + fi.look + "</span>";
    var a = fi.col[0], b = fi.col[1], h = 0; for (var i = 0; i < fi.name.length; i++) h = (h * 31 + fi.name.charCodeAt(i)) >>> 0;
    var pat = h % 3, tall = /Angel|Sunfish|Bluegill|Tang|Crappie/.test(fi.name), long = /Eel|Gar|Paddle|Sword|Walleye|Trout/.test(fi.name);
    var ry = tall ? 22 : long ? 11 : 16, rx = long ? 40 : 30;
    var stripes = pat === 0 ? [0.35, 0.55].map(function (p) { return '<rect x="' + (50 - rx + 2 * rx * p) + '" y="20" width="5" height="60" fill="' + b + '" opacity=".85"/>'; }).join("") :
      pat === 1 ? [[44, 44], [56, 56], [48, 58], [60, 46]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="' + b + '"/>'; }).join("") :
      '<ellipse cx="50" cy="' + (50 + ry * 0.35) + '" rx="' + rx * 0.8 + '" ry="' + ry * 0.45 + '" fill="' + b + '" opacity=".9"/>';
    var sword = /Sword/.test(fi.name) ? '<path d="M' + (50 + rx - 2) + ' 49 L100 47 L' + (50 + rx - 2) + ' 52Z" fill="' + a + '"/>' : "";
    var lure = /Angler/.test(fi.name) ? '<path d="M64 36 Q74 14 86 24" stroke="' + a + '" fill="none" stroke-width="2"/><circle cx="86" cy="25" r="4" fill="' + b + '"/>' : "";
    var ray = /Manta/.test(fi.name);
    if (ray) return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" aria-label="' + fi.name + '"><path d="M50 30 L95 55 Q70 58 55 72 L50 95 L45 72 Q30 58 5 55Z" fill="' + a + '"/><path d="M50 40 L70 56 L50 66 L30 56Z" fill="' + b + '" opacity=".5"/><circle cx="44" cy="40" r="2" fill="#fff"/><circle cx="56" cy="40" r="2" fill="#fff"/></svg>';
    return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" aria-label="' + fi.name + '"><defs><clipPath id="cb' + h + '"><ellipse cx="50" cy="50" rx="' + rx + '" ry="' + ry + '"/></clipPath></defs>' +
      '<path d="M' + (52 - rx) + ' 50 L' + (30 - rx * 0.9) + ' ' + (50 - ry) + ' L' + (34 - rx * 0.9) + ' 50 L' + (30 - rx * 0.9) + ' ' + (50 + ry) + 'Z" fill="' + b + '" stroke="' + a + '" stroke-width="2"/>' +
      '<path d="M42 ' + (50 - ry + 2) + ' Q52 ' + (50 - ry - 14) + ' 62 ' + (50 - ry + 3) + 'Z" fill="' + b + '" stroke="' + a + '" stroke-width="1.5"/>' +
      sword + lure + '<ellipse cx="50" cy="50" rx="' + rx + '" ry="' + ry + '" fill="' + a + '"/><g clip-path="url(#cb' + h + ')">' + stripes + "</g>" +
      '<circle cx="' + (50 + rx * 0.62) + '" cy="' + (50 - ry * 0.25) + '" r="4.2" fill="#fff"/><circle cx="' + (51 + rx * 0.64) + '" cy="' + (50 - ry * 0.25) + '" r="2.2" fill="#111"/>' +
      '<path d="M' + (50 + rx * 0.2) + ' ' + (50 - ry * 0.6) + ' Q' + (50 + rx * 0.05) + ' 50 ' + (50 + rx * 0.2) + ' ' + (50 + ry * 0.6) + '" stroke="#0003" fill="none" stroke-width="2"/></svg>';
  }
  function card(id, opts) {
    var fi = info(id); if (!fi) return "";
    opts = opts || {};
    return '<div class="fishCard q-' + fi.q + '" style="--qc:' + fi.qc + '"><div class="fishPic">' + svg(fi, opts.size || 72) + '</div><div><b>' + fi.name + '</b><div class="fishQ">' + fi.qn + '</div>' + (opts.fact ? '<div class="fishFact">' + fi.fact + "</div>" : "") + "</div></div>";
  }
  var CSS = ".fishCard{display:flex;gap:12px;align-items:center;border:2px solid var(--qc);border-radius:14px;padding:10px 14px;background:#fff;box-shadow:0 0 0 3px color-mix(in srgb,var(--qc) 18%,transparent)}" +
    ".fishCard b{font-size:16px}.fishQ{color:var(--qc);font-weight:800;font-size:13px;text-transform:uppercase;letter-spacing:.04em}.fishFact{font-size:13px;color:#555;margin-top:3px}" +
    ".fishPic{width:76px;height:76px;display:grid;place-items:center;flex:none}.q-legendary .fishPic,.q-artifact .fishPic{animation:fishGlow 2s ease-in-out infinite}" +
    "@keyframes fishGlow{50%{filter:drop-shadow(0 0 10px var(--qc))}}";
  /* Daily Dive prizes: tank decorations (d-) and tank styles (t-). [name, look, rarity]. Keep the ids in sync with DIVE_PRIZES in the server script. */
  var R = { c: { n: "Common", c: "#8f8f8f" }, u: { n: "Uncommon", c: "#1aa31a" }, r: { n: "Rare", c: "#0070dd" }, e: { n: "Epic", c: "#a335ee" } };
  var DECO = {
    "d-shell": ["Seashell", "🐚", "c"], "d-rock": ["Rock pile", "🪨", "c"], "d-kelp": ["Kelp", "🌿", "c"], "d-sprout": ["Sea sprout", "🌱", "c"],
    "d-coral": ["Pink coral", "🪸", "c"], "d-wood": ["Driftwood", "🪵", "c"], "d-grass": ["Sea grass", "🌾", "c"], "d-flower": ["Sea flower", "🌸", "c"],
    "d-anchor": ["Anchor", "⚓", "u"], "d-vase": ["Old vase", "🏺", "u"], "d-mush": ["Mushroom rock", "🍄", "u"], "d-lotus": ["Lotus", "🪷", "u"],
    "d-bone": ["Fossil bone", "🦴", "u"], "d-snail": ["Pond snail", "🐌", "u"],
    "d-castle": ["Castle", "🏰", "r"], "d-ship": ["Shipwreck", "🚢", "r"], "d-gem": ["Crystal", "💎", "r"], "d-statue": ["Stone head", "🗿", "r"],
    "d-bag": ["Treasure bag", "💰", "r"], "d-mask": ["Diving mask", "🤿", "r"], "d-volcano": ["Mini volcano", "🌋", "r"],
    "d-ufo": ["Sunken UFO", "🛸", "e"], "d-atom": ["Atom model", "⚛️", "e"], "d-micro": ["Microscope", "🔬", "e"], "d-dna": ["DNA model", "🧬", "e"], "d-orb": ["Crystal ball", "🔮", "e"],
    "t-kelp": ["Kelp forest tank", "🌿", "r"], "t-lagoon": ["Sunset lagoon tank", "🌅", "r"], "t-arctic": ["Arctic ice tank", "🧊", "r"],
    "t-lava": ["Lava vent tank", "🌋", "e"], "t-galaxy": ["Space tank", "🌌", "e"]
  };
  /* tank styles everyone has, then the ones won in the Daily Dive */
  var THEMES = [["reef", "Coral reef"], ["lake", "Oklahoma lake"], ["deep", "Deep sea"], ["night", "Midnight"]];
  function deco(id) { var d = DECO[id]; return d ? { id: id, name: d[0], look: d[1], r: d[2], rn: R[d[2]].n, rc: R[d[2]].c, style: id.indexOf("t-") === 0 } : null; }
  function themes(owned) { return THEMES.concat((owned || []).filter(function (id) { return id.indexOf("t-") === 0 && DECO[id]; }).map(function (id) { return [id.slice(2), DECO[id][0].replace(/ tank$/, "")]; })); }
  /* decorations sitting on the sand, spread across the tank */
  function decoHtml(placed, big) {
    var ds = (placed || []).map(deco).filter(function (d) { return d && !d.style; }).slice(0, 10), n = ds.length;
    return ds.map(function (d, i) { var left = n === 1 ? 30 : 3 + i * (88 / Math.max(1, n - 1)), sz = ({ c: 30, u: 34, r: 40, e: 44 })[d.r] * (big ? 1.5 : 1);
      return '<span class="deco" style="left:' + left.toFixed(1) + '%;font-size:' + sz + 'px" title="' + d.name + '">' + d.look + "</span>"; }).join("");
  }
  CSS += ".tank .deco{position:absolute;bottom:14px;line-height:1;z-index:1;filter:drop-shadow(0 2px 2px #0005);transform:translateX(-50%)}.tank .swim{z-index:2}" +
    ".tank.kelp{background:linear-gradient(#9fe3b8,#2f8f5b 65%,#0f3f2a)}.tank.lagoon{background:linear-gradient(#ffb36b,#ff8a8a 30%,#2f7fbf 72%,#0d4d7a)}" +
    ".tank.arctic{background:linear-gradient(#eef9ff,#8fcbea 60%,#3d7fa8)}.tank.arctic .sand{background:linear-gradient(#ffffff,#d6ecf6)}" +
    ".tank.lava{background:linear-gradient(#2a0f0c,#6e1d12 60%,#c2410c)}.tank.lava .sand{background:linear-gradient(#3a2622,#1c1210);box-shadow:0 -6px 18px #ff5a1f88}" +
    ".tank.galaxy{background:radial-gradient(circle at 20% 25%,#fff 0 1px,transparent 2px),radial-gradient(circle at 70% 15%,#fff 0 1px,transparent 2px),radial-gradient(circle at 85% 55%,#fff9 0 1px,transparent 2px),radial-gradient(circle at 40% 60%,#fff9 0 1px,transparent 2px),linear-gradient(#1b0f3a,#3b1d6e 60%,#0a0620)}" +
    ".tank.galaxy .sand{background:linear-gradient(#4b3f6b,#241c3a)}";
  try { var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st); } catch (e) {}
  window.MW_FISH = { Q: Q, F: F, info: info, svg: svg, card: card, ORDER: ["artifact", "legendary", "epic", "rare", "uncommon", "common"],
    R: R, DECO: DECO, THEMES: THEMES, deco: deco, themes: themes, decoHtml: decoHtml };
})();

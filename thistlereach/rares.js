/* Thistlereach: rare-colored creatures. Any ordinary creature has a small chance to show up in its own
   rare color. Rare ones are no tougher, but carry more gold, drop a Shimmering Tuft, keep their color
   when tamed, and fill in a rare-color entry in the bestiary. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, M = TR.MONSTERS, X = TR.ex;
var R = TR.rares = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

// eight original rare colors: name, main color, second color, sparkle color
var COLORS = [
  ['Silverfrost', '#dfe7ee', '#8ea6c0', '#ffffff'],
  ['Emberglow', '#ff7a2e', '#ffd27a', '#ffb060'],
  ['Midnight', '#2a2f6a', '#8a9cff', '#b8c4ff'],
  ['Rosequartz', '#f2a6c4', '#fff0f6', '#ffd0e4'],
  ['Verdant', '#3fbf6a', '#c9ff8a', '#b8ff9a'],
  ['Pearl', '#f6f1e4', '#d8c9a8', '#fffbe8'],
  ['Amethyst', '#9b5de5', '#e0c3ff', '#e8d4ff'],
  ['Gilded', '#e5b93a', '#fff1a8', '#ffe680']
];
R.COLORS = COLORS;
function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function ok(k, Mo) { return Mo && !Mo.boss && !Mo.guard && !Mo.sea && !Mo.inv && !Mo.hire && !Mo.packer && !Mo.summonOnly && !Mo.glow && !Mo.rare && !Mo.npcOnly && !/^champ_|^glow_|^rare_/.test(k) && Mo.hp > 0 && Mo.shape; }
var ids = [];
Object.keys(M).forEach(function (k) {
  var Mo = M[k]; if (!ok(k, Mo)) return;
  var c = COLORS[hashStr(k) % COLORS.length], g = Object.assign({}, Mo);
  g.id = 'rare_' + k; g.base = k; g.rare = c[0]; g.rareSpark = c[3]; g.c1 = c[1]; g.c2 = c[2];
  g.name = c[0] + ' ' + Mo.name.replace(/^The /, '');
  if (Mo.gold) g.gold = [Mo.gold[0] * 2 + 5, Mo.gold[1] * 2 + 10]; else g.gold = [8, 20];
  g.loot = (Mo.loot || []).concat([['rare_tuft', 0.6, 1, 1]]);
  M[g.id] = g; ids.push(k);
});
R.ids = ids;
I.rare_tuft = { id: 'rare_tuft', name: 'Shimmering Tuft', t: 'res', icon: '🌈', w: 0.05, v: 80, stack: 1, d: 'A tuft of fur, feather or scale in a rare color. Traders pay well for it.' };
R.of = function (id) { return M['rare_' + id] ? 'rare_' + id : null; };
R.baseOf = function (id) { return M[id] && M[id].rare ? M[id].base : id; };
R.chance = 0.0125;

/* spawning: a small chance on every ordinary spawn that isn't already glowing */
var lastSeenMsg = -999;
var basePick = TR.glowPick;
TR.glowPick = function (id, m) {
  var r = basePick ? basePick.apply(this, arguments) : id;
  if (r !== id || !M['rare_' + id] || Math.random() >= R.chance) return r;
  if (G.p && m === G.map && G.now - lastSeenMsg > 60) {
    lastSeenMsg = G.now; var nm = M['rare_' + id].name, wd = m.kind === 'world';
    setTimeout(function () { msg('🌈 A rare ' + nm + ' is ' + (wd ? 'somewhere close by' : 'somewhere on this floor') + '. Rare colors are worth adding to your bestiary.', 'quest'); }, 60);
  }
  return 'rare_' + id;
};

/* sparkles around rare creatures */
var baseDrawM = TR.drawMonster;
TR.drawMonster = function (g, x, y, Mo, o) {
  baseDrawM.apply(this, arguments);
  if (!Mo || !Mo.rare) return;
  var t = (o && o.time) || 0, s = (Mo.size || 0.8) * 1.2, sd = (o && o.seed) || 0;
  g.save(); g.translate(x, y);
  for (var i = 0; i < 3; i++) {
    var a = t * 1.6 + i * 2.09 + sd, rx = Math.cos(a) * 13 * s, ry = -6 * s + Math.sin(a) * 6 * s, tw = (Math.sin(t * 5 + i * 1.7) + 1) / 2;
    g.globalAlpha = 0.35 + tw * 0.6; g.fillStyle = Mo.rareSpark || '#fff';
    var r0 = 1 + tw * 1.6; g.beginPath(); g.moveTo(rx, ry - r0 * 2); g.lineTo(rx + r0 * 0.6, ry - r0 * 0.6); g.lineTo(rx + r0 * 2, ry); g.lineTo(rx + r0 * 0.6, ry + r0 * 0.6); g.lineTo(rx, ry + r0 * 2); g.lineTo(rx - r0 * 0.6, ry + r0 * 0.6); g.lineTo(rx - r0 * 2, ry); g.lineTo(rx - r0 * 0.6, ry - r0 * 0.6); g.closePath(); g.fill();
  }
  g.restore();
};

/* kills: count the rare color, then give the normal credit to the base creature */
function found(p) { return Object.keys(p.rareColors || {}).length; }
R.found = found;
if (X && X.onKill) {
  var baseKill = X.onKill;
  X.onKill = function (id, mine) {
    var Mo = M[id], p = G.p;
    if (Mo && Mo.rare && p) {
      p.rareColors = p.rareColors || {}; var first = !p.rareColors[Mo.base];
      p.rareColors[Mo.base] = (p.rareColors[Mo.base] || 0) + 1;
      if (first) { msg('🌈 New rare color in your bestiary: ' + Mo.name + '! You have found ' + found(p) + ' of ' + ids.length + ' rare colors.', 'quest'); TR.ui && TR.ui.toast('Rare color found: ' + Mo.name); TR.sfx && TR.sfx('gain'); }
      return baseKill.call(this, Mo.base, mine);
    }
    return baseKill.apply(this, arguments);
  };
}
/* taming a rare one */
var baseTame = TR.finishTame;
if (baseTame) TR.finishTame = function (a) {
  var t = a && a.mob, r = baseTame.apply(this, arguments), p = G.p;
  if (t && t.pet && t.M && t.M.rare && p) { p.rarePets = (p.rarePets || 0) + 1; msg('🌈 ' + t.petName + ' keeps its rare ' + t.M.rare + ' color.', 'quest'); }
  return r;
};

/* bestiary: a rare-color line under each creature, and a count at the top */
if (X && X.journalHtml) {
  var baseJ = X.journalHtml;
  X.journalHtml = function () {
    var h = baseJ.apply(this, arguments), p = G.p, rc = p.rareColors || {};
    var head = '<h3>Rare colors · ' + found(p) + ' of ' + ids.length + '</h3><p class="small mut">About 1 in 80 creatures shows up in its own rare color and sparkles. Rare ones carry more gold, drop a Shimmering Tuft, and keep their color if you tame them. Pairs that raise a young one sometimes pass the color on.</p>';
    var got = ids.filter(function (k) { return rc[k]; });
    if (got.length) head += '<div class="list">' + got.map(function (k) { var Mo = M['rare_' + k]; return '<div class="rec"><span class="ic" style="color:' + Mo.c1 + '">✦</span><div class="grow"><b>' + esc(Mo.name) + '</b> <small class="mut">· defeated ' + rc[k] + '</small></div></div>'; }).join('') + '</div>';
    else head += '<p class="mut small">No rare colors yet. Keep an eye out for sparkles.</p>';
    var at = h.indexOf('<h3>Bestiary');
    return at >= 0 ? h.slice(0, at) + head + h.slice(at) : h + head;
  };
}

/* titles and achievements */
if (X && X.addTitle) X.addTitle({ id: 'colorseeker', name: 'Color Seeker', how: 'Find 10 rare-colored creatures', ok: function (p) { return found(p) >= 10; } });
var ACH = TR.crafts && TR.crafts.ACH;
if (ACH) ACH.push(
  ['rare1', 'A Splash of Color', 'Defeat a rare-colored creature', function (p) { return found(p) >= 1; }, 150],
  ['rare10', 'Color Seeker', 'Find 10 different rare colors', function (p) { return found(p) >= 10; }, 600],
  ['rare25', 'Living Rainbow', 'Find 25 different rare colors', function (p) { return found(p) >= 25; }, 1500],
  ['rarepet', 'One of a Kind', 'Tame or raise a rare-colored pet', function (p) { return (p.rarePets || 0) >= 1 || (TR.pets ? TR.pets().some(function (e) { return e.M && e.M.rare; }) : false); }, 400]
);
})();

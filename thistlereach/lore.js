/* Thistlereach: spoken spell words and the lore skills.
   Casting a spell says its made-up magic words over your head, and friends nearby see them too.
   Anatomy, Animal Lore, Arms Lore and Item Lore let you study creatures and gear for hidden details,
   and each gives a small bonus as it grows. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, M = TR.MONSTERS;
var LO = TR.lore = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function sk(id) { return TR.skill ? TR.skill(id) : 0; }
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

/* ================= spoken spell words ================= */
var SYL = ['Vel', 'Orn', 'Kaz', 'Lum', 'Thra', 'Esh', 'Mor', 'Quil', 'Zan', 'Ruv', 'Tal', 'Ish', 'Vor', 'Nae', 'Grim', 'Sol', 'Fen', 'Yra', 'Dru', 'Xal', 'Tor', 'Ral', 'Bex', 'Ulm'];
var WORDS = { spark: 'Ish Vel', mend: 'Lum Nae', frost: 'Quil Zan Orn', ward: 'Tor Grim', homeward: 'Fen Ral Dru', renew: 'Lum Sol Nae', storm: 'Kaz Thra Vor', meteor: 'Xal Mor Esh' };
function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function wordsFor(id) {
  if (WORDS[id]) return WORDS[id];
  var h = hashStr(id), n = 2 + (h % 2), out = [];
  for (var i = 0; i < n; i++) { out.push(SYL[(h >>> (i * 5)) % SYL.length]); }
  return (WORDS[id] = out.join(' '));
}
LO.wordsFor = wordsFor;
(TR.SPELLS || []).forEach(function (S) { if (S && S.d && S.d.indexOf('Words:') < 0) S.d += ' Words: "' + wordsFor(S.id) + '".'; });
function sayWords(x, y, words, col) { if (TR.floatText) TR.floatText(x, y - 1.7, '“' + words + '”', col || '#d8b8ff'); }
LO.sayWords = sayWords;
var baseCast = TR.cast;
TR.cast = function (id) {
  var p = G.p, cd0 = p && p.castCd, r = baseCast.apply(this, arguments);
  if (p && TR.SPELL[id] && p.castCd !== cd0 && !p.dead) {
    var w = wordsFor(id); sayWords(p.x, p.y, w);
    if (TR.net && TR.net.on && TR.net.sendMsg) TR.net.sendMsg({ t: 'xw', s: String(id).slice(0, 24) });
  }
  return r;
};
LO.netMsg = function (d, from) {
  if (d.t !== 'xw') return false;
  var N = TR.net, r = N && N.remotes && N.remotes[from], S = TR.SPELL[d.s];
  if (!r || !S || !G.map || r.map !== G.map.id || !G.p || dist(r, G.p) > 20) return true;
  sayWords(r.x, r.y, wordsFor(S.id), '#bfe0ff');
  return true;
};

/* ================= the lore skills ================= */
function addSkill(o) { if (TR.SKILL[o.id]) return; TR.SKILLS.push(o); TR.SKILL[o.id] = o; }
addSkill({ id: 'anatomy', name: 'Anatomy', cat: 'Lore', stat: 'int', icon: '🫀', d: 'Knowing where creatures are strong and weak. Study a creature to learn its health, damage and armor. At 100 your weapon hits deal 10% more damage.' });
addSkill({ id: 'animallore', name: 'Animal Lore', cat: 'Lore', stat: 'int', icon: '🦊', d: 'Knowing animals. Study an animal or pet to learn how hard it is to tame, what it eats and how your pet is doing. At 100 your pets hit 10% harder.' });
addSkill({ id: 'armslore', name: 'Arms Lore', cat: 'Lore', stat: 'int', icon: '🗡️', d: 'Knowing weapons and armor. Look at gear in your pack to learn its hidden details. At 100 you hit 5% harder and get 4 more armor.' });
addSkill({ id: 'itemlore', name: 'Item Lore', cat: 'Lore', stat: 'int', icon: '🔎', d: 'Knowing things. Look at items in your pack to learn what they are worth and what they are for. At 100 healing potions and food work 15% better.' });
if (G.p && G.p.skills) ['anatomy', 'animallore', 'armslore', 'itemlore'].forEach(function (k) { if (G.p.skills[k] === undefined) G.p.skills[k] = 0; });

// bonuses
if (TR.adv && TR.adv.dmgMult) { var baseMult = TR.adv.dmgMult; TR.adv.dmgMult = function () { return baseMult.apply(this, arguments) * (1 + sk('anatomy') / 1000) * (1 + sk('armslore') / 2000); }; }
var baseArmor = TR.armor; TR.armor = function () { return baseArmor.apply(this, arguments) + Math.floor(sk('armslore') / 25); };
var baseDmg = TR.dmgMob; TR.dmgMob = function (e, d, src, c) { if (src && src.pet && typeof d === 'number') d = Math.max(1, Math.round(d * (1 + sk('animallore') / 1000))); return baseDmg.call(this, e, d, src, c); };
var baseUse = TR.useItem;
TR.useItem = function (it) {
  var p = G.p, id = it && it.id, n0 = id ? TR.count(id) : 0, r = baseUse.apply(this, arguments), b = sk('itemlore') / 100 * 0.15;
  if (p && id && b > 0 && TR.count(id) < n0) {
    if (id === 'pot_heal' || id === 'pot_greatheal') TR.healP(Math.round((id === 'pot_heal' ? 25 : 60) * b));
    else if (I[id] && I[id].t === 'food' && p.food) p.food.rate *= 1 + b;
  }
  return r;
};

/* studying a creature */
var last = { anatomy: -99, animallore: -99, armslore: -99, itemlore: -99 }, report = null;
function gainOnce(id, diff, ok, gap) { if (G.time - last[id] < (gap || 3)) return; last[id] = G.time; TR.gain(id, diff, ok); }
function special(Mo) {
  var l = [];
  if (Mo.rng) l.push('attacks from a distance'); if (Mo.poison) l.push('can poison'); if (Mo.slowHit) l.push('its hits slow you');
  if (Mo.summon) l.push('calls for help'); if (Mo.flee) l.push('runs away when hurt'); if (Mo.night) l.push('comes out at night');
  return l;
}
LO.study = function (kind) {
  var p = G.p, e = G.target; if (!p || p.dead) return;
  if (!e || e.hp <= 0 || !G.map || G.map.mobs.indexOf(e) < 0) { msg('Target a creature first, then study it.', 'info'); return; }
  if (dist(e, p) > 10) { msg('Get closer to study the ' + e.M.name + '.', 'info'); return; }
  var Mo = e.M, base = (Mo.base && M[Mo.base]) || Mo, out = [], ok;
  if (!kind) kind = (Mo.tame !== undefined || e.pet) ? 'animallore' : 'anatomy';
  var diff = Math.min(100, (Mo.sk || 20) * 0.8 + 10);
  if (kind === 'anatomy') {
    var s = sk('anatomy'); ok = Math.random() < Math.max(0.35, Math.min(0.97, 0.5 + (s - diff) / 120));
    gainOnce('anatomy', diff, ok);
    if (!ok) { msg('You study the ' + Mo.name + ' but can\'t make out much about it.', 'info'); return; }
    out.push('Health: ' + Math.ceil(e.hp) + ' of ' + Math.ceil(e.max || Mo.hp) + '.');
    if (s >= 15) out.push('Hits for about ' + Mo.dmg[0] + ' to ' + Mo.dmg[1] + ', about every ' + (Mo.atk || 2) + ' seconds.');
    if (s >= 35) out.push('Armor: ' + (Mo.arm || 0) + (Mo.arm >= 12 ? ' (tough hide: heavy weapons and spells work well)' : Mo.arm <= 2 ? ' (soft: almost every hit lands in full)' : '') + '.');
    if (s >= 55) { var sp = special(Mo); out.push(sp.length ? 'Watch out: it ' + sp.join(', ') + '.' : 'It has no special tricks.'); }
    if (s >= 70) out.push('Fighting skill: about ' + Math.round(Mo.sk || 0) + ' (yours: ' + Math.round(sk(TR.weapon ? TR.weapon().s.skill : 'blades')) + ').');
    if (s >= 90) out.push('Your Anatomy makes your weapon hits ' + Math.round(s / 10) + '% stronger.');
  } else {
    var s2 = sk('animallore');
    if (Mo.tame === undefined && !e.pet) { gainOnce('animallore', 10, false); msg('The ' + Mo.name + ' is no animal you know how to read.', 'info'); return; }
    var df = Math.min(100, (base.tame || 10) + 5); ok = Math.random() < Math.max(0.35, Math.min(0.97, 0.55 + (s2 - df) / 110));
    gainOnce('animallore', df, ok);
    if (!ok) { msg('The ' + Mo.name + ' won\'t hold still long enough to study.', 'info'); return; }
    if (e.pet) {
      out.push((e.petName || 'Your pet') + ' has ' + Math.ceil(e.hp) + ' of ' + Math.ceil(e.max) + ' health.');
      var P = p.petLv && p.petLv[e.petName]; if (P) out.push('Level ' + P.lv + (P.tr && P.tr.length ? ', and it is ' + P.tr.join(' and ') : '') + '.');
      if (TR.petModeText) out.push('Right now: ' + TR.petModeText(e).toLowerCase() + '.');
      if (s2 >= 40) out.push('It hits for about ' + Mo.dmg[0] + ' to ' + Mo.dmg[1] + '.');
      if (s2 >= 60) out.push('Raw Meat keeps it happy, and Pet Treats help it grow.');
    } else {
      out.push(Mo.ag === 0 ? 'It is timid and won\'t attack you.' : Mo.ag < 0 ? 'It only fights back if you hit it first.' : 'It attacks anyone who comes close.');
      if (s2 >= 10) out.push('Taming it needs about ' + base.tame + ' Taming (yours: ' + Math.round(sk('taming')) + ').');
      if (s2 >= 30) out.push('As a pet it would hit for about ' + Mo.dmg[0] + ' to ' + Mo.dmg[1] + '.');
      if (s2 >= 50 && Mo.mount) out.push('You could ride it once it trusts you.');
      if (s2 >= 50 && Mo.rare) out.push('Its ' + Mo.rare + ' color is rare: it keeps that color if you tame it.');
    }
    if (s2 >= 90) out.push('Your Animal Lore makes your pets hit ' + Math.round(s2 / 10) + '% harder.');
  }
  report = { title: (kind === 'anatomy' ? '🫀 ' : '🦊 ') + (e.pet && e.petName ? e.petName + ' the ' + Mo.name : Mo.name), lines: out };
  msg('You study the ' + Mo.name + ': ' + out[0], 'info');
  TR.ui.open('lorestudy');
};
function studyHtml() {
  if (!report) return '<p class="mut">Nothing studied yet.</p>';
  return '<h3>' + esc(report.title) + '</h3><ul>' + report.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><p class="small mut">Study more to raise the skill and learn more each time.</p>' +
    '<div class="row"><button class="sm" data-act="lorestudy" data-v="anatomy" data-fk="ls1">🫀 Study with Anatomy</button><button class="sm g" data-act="lorestudy" data-v="animallore" data-fk="ls2">🦊 Study with Animal Lore</button></div>';
}

/* looking at items: Arms Lore for gear, Item Lore for everything else */
var baseDesc = TR.describe;
TR.describe = function (it) {
  var l = baseDesc.apply(this, arguments); if (!it || !G.p) return l;
  try {
    if (it.g && TR.GEAR[it.g]) {
      var s = sk('armslore'), Gd = TR.GEAR[it.g], st = TR.gearStats ? TR.gearStats(it) : {};
      if (s >= 10 && st.dmg) l.push('Arms Lore: about ' + (((st.dmg[0] + st.dmg[1]) / 2) / (st.spd || Gd.spd || 2)).toFixed(1) + ' damage a second before skill and strength.');
      var mt = TR.matOf && TR.matOf(it);
      if (s >= 30 && mt && mt.name) l.push('Arms Lore: made of ' + mt.name.toLowerCase() + (mt.mult ? ' (strength ×' + (Math.round(mt.mult * 100) / 100) + ')' : '') + '.');
      if (s >= 50 && it.q) l.push('Arms Lore: a masterwork, about 20% stronger than one made the usual way.');
      if (s >= 70) l.push('Arms Lore: a trader would pay about ' + Math.max(1, Math.floor(TR.itemValue(it) * 0.5)) + ' gold for it.');
      gainOnce('armslore', 20 + (TR.matOf && TR.matOf(it) && TR.matOf(it).req || 0) * 0.6, true, 20);
    } else if (I[it.id]) {
      var s2 = sk('itemlore'), D = I[it.id];
      if (s2 >= 10) l.push('Item Lore: worth about ' + Math.max(1, Math.floor((D.v || 1) * 0.5)) + ' gold each at a trader.');
      if (s2 >= 30 && TR.RECIPES) { var uses = TR.RECIPES.filter(function (r) { return (r.need || []).some(function (n) { return n[0] === it.id; }); }); if (uses.length) l.push('Item Lore: used to make ' + uses.slice(0, 4).map(function (r) { var o = I[r.out[0]] || (TR.GEAR[r.out[0]] || {}); return o.name || r.out[0]; }).join(', ') + (uses.length > 4 ? ' and ' + (uses.length - 4) + ' more' : '') + '.'); }
      if (s2 >= 50 && D.w !== undefined) l.push('Item Lore: weighs ' + D.w + ' stone each.');
      gainOnce('itemlore', 15 + Math.min(60, (D.v || 1) / 4), true, 20);
    }
  } catch (x) {}
  return l;
};

/* panels: a Lore section in Skills to use, and the study report */
(function () {
  var S = TR.soc; if (!S) return;
  var bp = S.panel; S.panel = function (c) {
    if (c === 'lorestudy') return ['🔍 Study', studyHtml()];
    var r = bp(c);
    if (c === 'skillacts' && r && r[1] !== undefined) r[1] += '<h3>🔍 Lore</h3><p class="small">Target a creature, then study it. Look at gear and items in your pack to use Arms Lore and Item Lore.</p><div class="row"><button class="sm" data-act="lorestudy" data-v="anatomy" data-fk="lsa">🫀 Anatomy</button><button class="sm" data-act="lorestudy" data-v="animallore" data-fk="lsb">🦊 Animal Lore</button></div>';
    return r;
  };
  var ba = S.act; S.act = function (a, v, b) { if (a === 'lorestudy') { LO.study(v === 'animallore' ? 'animallore' : 'anatomy'); return 'stop'; } return ba(a, v, b); };
  var bn = S.netMsg; S.netMsg = function (d, f) { if (d && d.t === 'xw') return LO.netMsg(d, f); return bn(d, f); };
})();
// a study button on the target bar
function hookTarget() {
  var te = document.getElementById('target'); if (!te || te.querySelector('.study')) return;
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'study'; btn.textContent = '🔍'; btn.title = 'Study this creature'; btn.setAttribute('aria-label', 'Study your target with Anatomy or Animal Lore');
  btn.style.cssText = 'margin-left:4px;border:0;background:#fff2;color:#fff;border-radius:6px;font-size:12px;padding:1px 6px;cursor:pointer;vertical-align:middle;width:auto;height:auto;min-width:0;min-height:0;box-shadow:none;line-height:16px';
  btn.addEventListener('click', function (ev) { ev.stopPropagation(); LO.study(); });
  var pin = te.querySelector('.pin'), span = te.querySelector('span'); (pin || span).parentNode.insertBefore(btn, (pin || span).nextSibling);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookTarget); else setTimeout(hookTarget, 0);

var ACH = TR.crafts && TR.crafts.ACH;
if (ACH) ACH.push(
  ['scholar', 'Scholar of Beasts', 'Raise Anatomy or Animal Lore to 50', function (p) { return (p.skills.anatomy || 0) >= 50 || (p.skills.animallore || 0) >= 50; }, 300],
  ['appraiser', 'Keen Eye', 'Raise Arms Lore or Item Lore to 50', function (p) { return (p.skills.armslore || 0) >= 50 || (p.skills.itemlore || 0) >= 50; }, 300]
);
})();

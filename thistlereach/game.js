/* Thistlereach: game engine (player, monsters, combat, skills, gathering, crafting, saving). */
(function () {
'use strict';
var TR = window.TR, T = TR.T, TS = TR.TS;
var G = TR.G = { maps: {}, proj: [], fx: [], time: 0, now: 0, keys: {}, joy: { x: 0, y: 0 }, msgs: [], opts: { music: true, sfx: true, autoloot: true, zoom: 0, gainSize: 1, fx: 'full', daynight: true } };
var SAVE_KEY = 'thistlereach-save-1', OPT_KEY = 'thistlereach-opts-1', SLOT_KEY = 'thistlereach-slot';
// character slots: slot 1 keeps the original save key, so older characters carry over
TR.CHAR_SLOTS = 8;
function slotKey(n) { return n === 1 ? 'thistlereach-save-1' : 'thistlereach-save-slot-' + n; }
TR.slot = 1;
try { var ls0 = +localStorage.getItem(SLOT_KEY); if (ls0 >= 1 && ls0 <= TR.CHAR_SLOTS) TR.slot = ls0; } catch (e) {}
SAVE_KEY = slotKey(TR.slot);
TR.setSlot = function (n) { TR.slot = n; SAVE_KEY = slotKey(n); try { localStorage.setItem(SLOT_KEY, String(n)); } catch (e) {} };
function rnd(a, b) { return a + Math.random() * (b - a); }
function rint(a, b) { return Math.floor(a + Math.random() * (b - a + 1)); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
TR.rint = rint; TR.clamp = clamp;

/* ---------------- items ---------------- */
var uidN = 1;
TR.isStack = function (it) { return !!(it.id && TR.ITEMS[it.id] && TR.ITEMS[it.id].stack); };
TR.mkGear = function (g, mat, o) { o = o || {}; var it = { g: g, mat: mat, uid: Date.now().toString(36) + (uidN++) }; for (var k in o) it[k] = o[k]; return it; };
function matOf(it) { var G2 = TR.GEAR[it.g]; if (!G2) return null; return G2.kind === 'metal' ? TR.METAL[it.mat] : G2.kind === 'wood' ? TR.WOOD[it.mat] : G2.kind === 'cloth' ? TR.CLOTH[it.mat] : null; }
TR.matOf = matOf;
TR.itemName = function (it) {
  if (it.id) return TR.ITEMS[it.id].name;
  if (it.name) return it.name;
  var G2 = TR.GEAR[it.g], m = matOf(it), n = (m ? m.name + ' ' : '') + G2.name;
  if (it.mods) { var ks = Object.keys(it.mods); var pre = '', suf = '';
    ks.forEach(function (k) { var M = TR.MODS.filter(function (x) { return x.k === k; })[0]; if (!M) return; if (M.pre && !pre) pre = M.pre + ' '; if (M.suf && !suf) suf = ' ' + M.suf; });
    n = pre + n + suf; }
  if (it.q) n = 'Exceptional ' + n;
  return n;
};
TR.itemIcon = function (it) { return it.id ? TR.ITEMS[it.id].icon : TR.GEAR[it.g].icon; };
TR.itemWeight = function (it) { return it.id ? TR.ITEMS[it.id].w * (it.n || 1) : TR.GEAR[it.g].w; };
TR.itemValue = function (it) {
  if (it.id) return TR.ITEMS[it.id].v;
  var G2 = TR.GEAR[it.g], m = matOf(it), base = (G2.cost || 3) * (m && m.v ? m.v * 3 : 8);
  if (!m) base = 60;
  var mods = it.mods ? Object.keys(it.mods).length : 0;
  return Math.round(base * (it.q ? 1.4 : 1) * (1 + mods * 0.8) * (it.rar === 3 ? 3 : 1));
};
TR.rarity = function (it) { if (it.id) return 0; if (it.rar === 3) return 3; var n = it.mods ? Object.keys(it.mods).length : 0; return n >= 2 ? 2 : n === 1 ? 1 : 0; };
TR.gearStats = function (it) {
  var G2 = TR.GEAR[it.g], m = matOf(it), mult = (m ? m.mult : 1) * (it.q ? 1.2 : 1), s = { slot: G2.slot };
  if (G2.dmg) { s.dmg = [Math.max(1, Math.round(G2.dmg[0] * mult)), Math.max(2, Math.round(G2.dmg[1] * mult))]; s.spd = G2.spd; s.skill = G2.skill; s.bow = G2.bow; s.two = G2.two; }
  if (G2.arm) s.arm = Math.round(G2.arm * mult * 10) / 10;
  if (G2.block) s.block = G2.block;
  if (G2.spell) s.spell = G2.spell * mult;
  if (G2.regen) s.regen = G2.regen * mult;
  if (G2.heavy) s.heavy = 1;
  return s;
};
TR.describe = function (it) {
  var L = [];
  if (it.id) { var I = TR.ITEMS[it.id]; L.push(I.d || ''); }
  else {
    var s = TR.gearStats(it), G2 = TR.GEAR[it.g];
    if (s.dmg) L.push('Damage ' + s.dmg[0] + '–' + s.dmg[1] + ' · ' + G2.spd + ' s per swing · ' + TR.SKILL[s.skill].name + (s.two ? ' · two hands' : ''));
    if (s.arm) L.push('Armor ' + s.arm + (s.block ? ' · blocks ' + Math.round(s.block * 100) + '% of hits (more with Defense and Parrying)' : ''));
    if (s.spell) L.push('+' + Math.round(s.spell * 100) + '% Spell Power');
    if (s.regen) L.push('Faster mana');
    if (s.heavy && (G2.slot === 'chest' || G2.slot === 'legs')) L.push('Heavy: slows your mana');
    if (it.mods) Object.keys(it.mods).forEach(function (k) {
      var M = TR.MODS.filter(function (x) { return x.k === k; })[0];
      if (M) L.push(M.fmt.replace('{v}', k === 'sk' ? it.mods.sk.v : it.mods[k]).replace('{skill}', k === 'sk' ? TR.SKILL[it.mods.sk.s].name : ''));
      else if (k === 'poison') L.push('Poisons on hit'); else if (k === 'frost') L.push('Slows on hit');
    });
    if (it.by) L.push('Made by ' + it.by);
    if (it.d) L.push(it.d);
  }
  L.push('Weight ' + Math.round(TR.itemWeight(it) * 10) / 10 + ' · Worth ' + TR.itemValue(it) + ' gold' + (it.n > 1 ? ' each' : ''));
  return L.filter(Boolean);
};
TR.addItem = function (list, it) {
  if (TR.isStack(it)) { for (var i = 0; i < list.length; i++) if (list[i].id === it.id) { list[i].n += it.n || 1; return; } list.push({ id: it.id, n: it.n || 1 }); }
  else list.push(it);
};
TR.count = function (id, list) { list = list || G.p.pack; var n = 0; list.forEach(function (it) { if (it.id === id) n += it.n; }); return n; };
TR.take = function (id, n, list) {
  list = list || G.p.pack;
  for (var i = list.length - 1; i >= 0 && n > 0; i--) if (list[i].id === id) { var k = Math.min(n, list[i].n); list[i].n -= k; n -= k; if (!list[i].n) list.splice(i, 1); }
};
TR.give = function (id, n, quiet) {
  if (n <= 0) return; TR.addItem(G.p.pack, { id: id, n: n });
  if (!quiet) msg('You put ' + n + ' ' + TR.ITEMS[id].name + ' in your pack.', 'loot');
  if (TR.ui) TR.ui.dirty();
};
TR.hasTool = function (id) { return TR.count(id) > 0; };
TR.packWeight = function () { var w = 0; G.p.pack.forEach(function (it) { w += TR.itemWeight(it); }); for (var k in G.p.eq) if (G.p.eq[k]) w += TR.itemWeight(G.p.eq[k]); return Math.round(w * 10) / 10; };
TR.maxWeight = function () { return Math.round(60 + stat('str') * 3); };

/* ---------------- messages and effects ---------------- */
function msg(t, kind) { G.msgs.push({ t: t, k: kind || '', at: G.now }); if (G.msgs.length > 60) G.msgs.shift(); if (TR.ui) TR.ui.log(t, kind); }
TR.msg = msg;
function floatText(x, y, t, c, sc) { G.fx.push({ k: 'txt', x: x, y: y, t: t, c: c || '#fff', life: 1.1, max: 1.1, sc: sc || 1 }); }
function sparks(x, y, c, n) { for (var i = 0; i < (n || 6); i++) G.fx.push({ k: 'pt', x: x, y: y, vx: rnd(-2, 2), vy: rnd(-3, 0.5), c: c, life: rnd(0.3, 0.7), max: 0.7 }); }
TR.floatText = floatText;
TR.GAIN_SIZES = [{ n: 'Off', s: 0 }, { n: 'Small', s: 0.62 }, { n: 'Medium', s: 0.85 }, { n: 'Large', s: 1.15 }];

/* ---------------- audio ---------------- */
var AC = null, master = null, musicGain = null, musicNext = 0, musicStep = 0;
function audio() {
  if (AC) { if (AC.state !== 'running' && AC.resume) try { AC.resume(); } catch (e) { } return AC; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination); musicGain = AC.createGain(); musicGain.gain.value = G.opts.music ? 0.5 : 0; musicGain.connect(master); } catch (e) { AC = null; }
  return AC;
}
TR.audio = audio;
// phones pause sound when you switch apps or lock the screen; wake it on the next touch or key
['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { addEventListener(ev, function () { if (AC && AC.state !== 'running') audio(); }, { passive: true, capture: true }); });
document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && AC && AC.state !== 'running') audio(); });
function tone(f, d, type, vol, slide, dest) {
  if (!AC) return; var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + d);
  g.gain.setValueAtTime(vol || 0.12, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, vol, hp) {
  if (!AC) return; var t = AC.currentTime, len = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, len, AC.sampleRate), ch = b.getChannelData(0);
  for (var i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
  var s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 800;
  s.buffer = b; g.gain.value = vol || 0.15; s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
var SFX = {
  swing: function () { noise(0.12, 0.08, 2500); }, hit: function () { tone(180, 0.1, 'square', 0.1, 90); noise(0.06, 0.1, 600); }, miss: function () { noise(0.1, 0.05, 4000); },
  hurt: function () { tone(140, 0.18, 'sawtooth', 0.09, 70); }, chop: function () { tone(220, 0.07, 'square', 0.08, 140); noise(0.05, 0.1, 900); }, mine: function () { tone(900, 0.08, 'triangle', 0.1, 600); tone(1300, 0.05, 'square', 0.04); },
  splash: function () { noise(0.3, 0.1, 400); }, pick: function () { tone(660, 0.06, 'triangle', 0.08); tone(990, 0.08, 'triangle', 0.06); }, gain: function () { tone(784, 0.12, 'triangle', 0.08); setTimeout(function () { tone(1175, 0.18, 'triangle', 0.07); }, 90); },
  spell: function () { tone(500, 0.3, 'sine', 0.1, 1400); }, heal: function () { tone(523, 0.15, 'sine', 0.09); setTimeout(function () { tone(784, 0.2, 'sine', 0.08); }, 100); },
  craft: function () { tone(330, 0.08, 'square', 0.07); setTimeout(function () { tone(440, 0.1, 'square', 0.06); }, 70); }, fail: function () { tone(200, 0.2, 'sawtooth', 0.06, 120); },
  coin: function () { tone(1320, 0.05, 'square', 0.05); setTimeout(function () { tone(1760, 0.08, 'square', 0.05); }, 50); }, bow: function () { tone(400, 0.08, 'triangle', 0.08, 900); },
  die: function () { tone(300, 0.6, 'sawtooth', 0.1, 60); }, door: function () { tone(120, 0.25, 'triangle', 0.1, 60); }, boss: function () { tone(110, 0.6, 'sawtooth', 0.12, 55); tone(82, 0.8, 'square', 0.06); },
  thunder: function () { noise(1.6, 0.16, 40); tone(48, 1.4, 'sine', 0.12, 28); }
};
function sfx(k) { if (!G.opts.sfx || !AC) return; try { SFX[k](); } catch (e) {} }
TR.sfx = sfx;
// the music itself lives in music.js
function musicTick() {
  if (!AC || !G.opts.music || !TR.musicTick) return;
  var v = G.opts.musicVol === undefined ? 60 : G.opts.musicVol;
  try { TR.musicTick(AC, musicGain, Math.pow(v / 100, 1.4) * 0.65); } catch (e) { }
}
TR.stinger = function (id) { if (AC && G.opts.music && TR.musicStinger) try { TR.musicStinger(id); } catch (e) { } };
TR.setMusic = function (on) { G.opts.music = on; if (musicGain) musicGain.gain.value = on ? 0.5 : 0; saveOpts(); };

/* ---------------- player stats ---------------- */
function eqMods(k) { var v = 0; for (var s in G.p.eq) { var it = G.p.eq[s]; if (it && it.mods && typeof it.mods[k] === 'number') v += it.mods[k]; } return v; }
function stat(k) { var p = G.p; var v = p[k] + eqMods(k); if (k === 'str' && p.buffs.might > G.now) v += 15; if (k === 'int' && p.buffs.insight > G.now) v += 15; return v; }
TR.stat = stat; TR.eqMods = eqMods;
TR.skill = function (id) { var v = G.p.skills[id] || 0; for (var s in G.p.eq) { var it = G.p.eq[s]; if (it && it.mods && it.mods.sk && it.mods.sk.s === id) v += it.mods.sk.v; } return v; };
TR.skillTotal = function () { var t = 0; for (var k in G.p.skills) t += G.p.skills[k]; return Math.round(t * 10) / 10; };
TR.maxHp = function () { return Math.round(40 + stat('str') + eqMods('hp') + (TR.adv ? TR.adv.hpBonus() : 0)); };
TR.maxStam = function () { return Math.round(20 + stat('dex')); };
TR.maxMana = function () { return Math.round(20 + stat('int')); };
TR.armor = function () {
  var a = 0; for (var s in G.p.eq) { var it = G.p.eq[s]; if (it && it.g) { var st = TR.gearStats(it); if (st.arm) a += st.arm; } }
  a *= 1 + eqMods('armp') / 100; if (G.p.buffs.ward > G.now) a += 15; if (G.p.buffs.ironskin > G.now) a += 30; return Math.round(a);
};
TR.weapon = function () { var w = G.p.eq.weapon; if (!w) return { g: 'fists', s: TR.gearStats({ g: 'fists' }) }; return { g: w.g, it: w, s: TR.gearStats(w) }; };
TR.spellPower = function () { var w = G.p.eq.weapon, sp = 1 + TR.skill('spellcraft') / 200 + stat('int') / 300 + eqMods('spell') / 100; if (w && TR.GEAR[w.g].spell) sp += TR.gearStats(w).spell; return sp; };
TR.manaRegen = function () {
  var r = 0.25 + stat('int') / 160 + TR.skill('spellcraft') / 260;
  ['chest', 'legs'].forEach(function (s) { var it = G.p.eq[s]; if (it && it.g) { var st = TR.gearStats(it); if (st.heavy) r -= 0.18; if (st.regen) r += st.regen; } });
  var med = TR.skill('meditation'); r += med / 250;
  if (G.p.act && G.p.act.kind === 'meditate') { var heavy = ['chest', 'legs'].some(function (s) { var it = G.p.eq[s]; return it && it.g && TR.gearStats(it).heavy; }); r *= heavy ? 1.3 + med / 100 : 1.6 + med / 50; }
  if (G.p.buffs.insight > G.now) r *= 1.5; if (TR.adv) r *= TR.adv.manaMult(); return Math.max(0.08, r);
};
TR.tier = function () { var b = Math.max(TR.skill('blades'), TR.skill('archery'), TR.skill('spellcraft')); return b < 30 ? 0 : b < 50 ? 1 : b < 70 ? 2 : b < 85 ? 3 : 4; };

/* ---------------- skill gain ---------------- */
TR.gain = function (id, diff, ok) {
  var p = G.p, s = p.skills[id] || 0;
  if (p.locks[id] === 2 || p.locks[id] === 1 || s >= 100) return;
  var near = s < diff + 25 ? 1 : Math.max(0.04, 1 - (s - diff - 25) / 25);
  var ch = clamp((1 - s / 100) * (ok ? 0.75 : 0.4) * near + (s < 10 ? 0.25 : 0), 0.015, 0.85);
  if (Math.random() > ch) return;
  var amt = s < 25 ? 0.5 : s < 50 ? 0.3 : s < 75 ? 0.2 : 0.1;
  amt = Math.min(amt, 100 - s);
  var tot = TR.skillTotal();
  if (tot + amt > TR.SKILL_CAP) {
    var down = TR.SKILLS.filter(function (k) { return p.locks[k.id] === 1 && p.skills[k.id] > 0; })[0];
    if (!down) { if (!G.capWarned || G.now - G.capWarned > 60) { msg('You have reached your ' + TR.SKILL_CAP + ' skill point cap. Set a skill to go down (▼) in the Skills panel to keep learning.', 'warn'); G.capWarned = G.now; } return; }
    var take = Math.min(amt, p.skills[down.id]); p.skills[down.id] = Math.round((p.skills[down.id] - take) * 10) / 10; amt = take;
    msg('Your ' + down.name + ' skill went down by ' + take.toFixed(1) + '.', 'down');
  }
  p.skills[id] = Math.round((s + amt) * 10) / 10;
  msg('Your ' + TR.SKILL[id].name + ' skill went up by ' + amt.toFixed(1) + '. It is now ' + p.skills[id].toFixed(1) + '.', 'gain');
  sfx('gain');
  var gs = TR.GAIN_SIZES[G.opts.gainSize === undefined ? 1 : G.opts.gainSize]; if (gs && gs.s) floatText(p.x, p.y - 1.2, '+' + amt.toFixed(1) + ' ' + TR.SKILL[id].name, '#7dff9a', gs.s);
  // stat gain
  var sk = TR.SKILL[id].stat, tot2 = p.str + p.dex + p.int;
  if (tot2 < TR.STAT_CAP && p[sk] < TR.STAT_MAX && Math.random() < 0.3) { p[sk]++; msg('Your ' + { str: 'Strength', dex: 'Dexterity', int: 'Intelligence' }[sk] + ' went up to ' + p[sk] + '.', 'stat'); }
  var startTot = p.startSkill || 0;
  if (!p.guide.skill10 && TR.SKILLS.some(function (k) { return (p.skills[k.id] || 0) - (p.base0[k.id] || 0) >= 10; })) guideDone('skill10');
  if (TR.ui) TR.ui.dirty();
};

/* ---------------- guide and bounties ---------------- */
function guideDone(id) {
  if (G.p.guide[id]) return; G.p.guide[id] = 1;
  var g = TR.GUIDE.filter(function (x) { return x.id === id; })[0];
  msg('Guide step done: ' + g.t + ' (+25 gold)', 'quest'); G.p.gold += 25; sfx('coin');
  if (TR.ui) TR.ui.toast('Guide step done! +25 gold');
}
TR.guideDone = guideDone;
function bountyKill(mobId) { G.p.bounties.forEach(function (b) { var B = TR.BOUNTIES[b.i]; if (B.k === 'kill' && B.mob === mobId && b.have < B.n) { b.have++; if (b.have === B.n) { msg('Bounty ready: ' + bountyText(B) + '. Turn it in to Guildmaster Pell.', 'quest'); TR.ui && TR.ui.toast('Bounty ready to turn in!'); } } }); }
function bountyText(B) { var nm = B.k === 'kill' ? TR.MONSTERS[B.mob].name : TR.ITEMS[B.item].name; if (B.k === 'kill') return 'Defeat ' + (B.n > 1 ? B.n + ' ' + (/Wolf$/.test(nm) ? nm.replace(/Wolf$/, 'Wolves') : nm + 's') : nm); return 'Bring ' + B.n + ' × ' + nm; }
TR.bountyText = bountyText;
TR.bountyReady = function (b) { var B = TR.BOUNTIES[b.i]; return B.k === 'kill' ? b.have >= B.n : TR.count(B.item) >= B.n; };
TR.bountyOffers = function () {
  var t = TR.tier(), act = G.p.bounties.map(function (b) { return b.i; });
  if (!G.p.offers || !G.p.offers.length || G.p.offers.some(function (i) { return act.indexOf(i) >= 0; })) {
    var pool = []; TR.BOUNTIES.forEach(function (B, i) { if (B.tier <= t + 1 && B.tier >= t - 1 && act.indexOf(i) < 0) pool.push(i); });
    pool.sort(function () { return Math.random() - 0.5; }); G.p.offers = pool.slice(0, 3);
  }
  return G.p.offers;
};
TR.acceptBounty = function (i) { if (G.p.bounties.length >= 3) { msg('You can carry 3 bounties at a time.', 'warn'); return; } G.p.bounties.push({ i: i, have: 0 }); G.p.offers = G.p.offers.filter(function (x) { return x !== i; }); msg('Bounty taken: ' + bountyText(TR.BOUNTIES[i]), 'quest'); TR.ui.dirty(); };
TR.turnIn = function (k) {
  var b = G.p.bounties[k], B = TR.BOUNTIES[b.i]; if (!TR.bountyReady(b)) return;
  if (B.k === 'bring') TR.take(B.item, B.n);
  G.p.gold += B.gold; G.p.bounties.splice(k, 1); G.p.bountiesDone = (G.p.bountiesDone || 0) + 1;
  msg('Bounty done! Pell pays you ' + B.gold + ' gold.', 'quest'); sfx('coin');
  if (Math.random() < 0.5) { var it = randomGear(Math.max(1, B.tier + 1)); TR.addItem(G.p.pack, it); msg('Pell also hands you ' + TR.itemName(it) + '.', 'loot'); }
  G.p.offers = []; TR.ui.dirty(); save();
};

/* ---------------- new character ---------------- */
TR.newPlayer = function (o) {
  var tm = o.skills, st = o.stats;
  var p = { v: 1, name: o.name, look: o.look, str: st.str, dex: st.dex, int: st.int, skills: {}, locks: {}, pack: [], bank: [], eq: {}, gold: 100,
    hot: [], buffs: {}, guide: {}, bounties: [], offers: [], pets: [], home: null, tq: {}, kills: 0, deaths: 0, played: 0, bossKills: {}, explored: {}, lost: null, mapId: 'world' };
  TR.SKILLS.forEach(function (s) { p.skills[s.id] = tm[s.id] || 0; p.locks[s.id] = 0; });
  p.base0 = JSON.parse(JSON.stringify(p.skills));
  function give(id, n) { TR.addItem(p.pack, { id: id, n: n }); }
  give('cooked_meat', 6); give('bandage', 10); give('pot_heal', 2); give('waystone', 1); give('scroll_return', 2);
  var has = function (k) { return (tm[k] || 0) > 0; };
  if (has('blades')) p.eq.weapon = TR.mkGear(tm.blades >= 40 ? 'shortsword' : 'dagger', 'copper');
  if (has('archery')) { p.eq.weapon = TR.mkGear('shortbow', 'pine'); give('arrow', 80); }
  if (has('spellcraft')) { p.eq.weapon = TR.mkGear('staff', 'pine'); p.eq.chest = TR.mkGear('robe', 'cloth'); give('herb_bluesage', 5); give('herb_redcap', 5); give('pot_mana', 2); }
  if (!p.eq.weapon) p.eq.weapon = TR.mkGear('dagger', 'copper');
  if (has('defense')) p.eq.shield = TR.mkGear('buckler', 'pine');
  if (!p.eq.chest) p.eq.chest = TR.mkGear('tunic', 'leather');
  p.eq.feet = TR.mkGear('boots', 'leather');
  if (has('mining') || has('smithing')) give('pickaxe', 1);
  if (has('smithing')) { give('smith_hammer', 1); give('ingot_copper', 12); }
  if (has('woodcut') || has('bowyery')) give('hatchet', 1);
  if (has('bowyery')) { give('carving_knife', 1); give('log_pine', 10); give('feather', 20); }
  if (has('fishing')) give('fishing_pole', 1);
  if (has('cooking')) give('fish_perch', 6);
  if (has('tailoring')) { give('sewing_kit', 1); give('flax', 15); give('hide', 4); }
  if (has('alchemy')) { give('mortar', 1); give('bottle', 6); give('herb_redcap', 6); }
  if (has('healing')) give('bandage', 20);
  // hotbar
  var hot = [];
  if (has('spellcraft')) hot.push({ s: 'spark' });
  hot.push({ i: 'bandage' }, { i: 'pot_heal' }, { i: 'cooked_meat' });
  if (has('spellcraft')) hot.push({ s: 'mend' }, { a: 'meditate' });
  if (has('taming')) hot.push({ a: 'tame' });
  while (hot.length < 8) hot.push(null);
  p.hot = hot;
  return p;
};

/* ---------------- maps ---------------- */
TR.getMap = function (id) {
  if (G.maps[id]) return G.maps[id];
  var m = id === 'world' ? TR.makeWorld() : TR.makeDungeon(id.split('-')[0], +id.split('-')[1]);
  G.maps[id] = m; if (id === 'world' && G.p && TR.applyHome) TR.applyHome(m); return m;
};
function exploredFor(id, m) { var e = G.p.explored[id];
  // the world got bigger: move what you had explored into the new layout
  var OWs = [TR.OLD_W, TR.PREV_WORLD_W].filter(function (q) { return q && q !== m.w && e && e.length === Math.ceil(q * q / 8); }); if (e && id === 'world' && OWs.length) { var ne = new Uint8Array(Math.ceil(m.w * m.h / 8)), OW = OWs[0]; for (var oi = 0; oi < OW * OW; oi++) if (e[oi >> 3] & (1 << (oi & 7))) { var ni = Math.floor(oi / OW) * m.w + (oi % OW); ne[ni >> 3] |= 1 << (ni & 7); } e = G.p.explored[id] = ne; } if (!e || e.length !== Math.ceil(m.w * m.h / 8)) e = G.p.explored[id] = new Uint8Array(Math.ceil(m.w * m.h / 8)); return e; }
TR.isExplored = function (id, m, i) { var e = G.p.explored[id]; if (e && m && m.w && e.length !== Math.ceil(m.w * m.h / 8)) e = exploredFor(id, m); return e && (e[i >> 3] & (1 << (i & 7))); };
function explore() {
  var m = G.map, e = exploredFor(m.id, m), r = (m.kind === 'world' ? 10 : 7) + (TR.crafts ? TR.crafts.exploreBonus() : 0), px = Math.floor(G.p.x), py = Math.floor(G.p.y);
  for (var y = py - r; y <= py + r; y++) for (var x = px - r; x <= px + r; x++) {
    if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue; if ((x - px) * (x - px) + (y - py) * (y - py) > r * r) continue;
    var i = y * m.w + x; e[i >> 3] |= 1 << (i & 7);
  }
}
TR.enterMap = function (id, x, y) {
  var p = G.p, carry = null;
  if (G.map && TR.pets) { TR.savePets(); carry = p.pets; G.map.mobs = G.map.mobs.filter(function (e) { return !e.pet; }); }
  var m = TR.getMap(id), mir = !!(TR.net && TR.net.willMirror(id));
  G.map = m; p.mapId = id; p.x = x; p.y = y; G.target = null; p.sailing = false; p.hidden = false; if (m.kind !== 'world') p.riding = false;
  if (!openTile(m, Math.floor(x), Math.floor(y))) { var cs = TR.clearSpot(m, x, y, 8); if (cs) { p.x = cs.x; p.y = cs.y; } }
  p.x = clamp(p.x, 0.5, m.w - 0.5); p.y = clamp(p.y, 0.5, m.h - 0.5); p.path = null; p.act = null; p.engage = null; G.proj = [];
  if (mir) m.mobs = m.mobs.filter(function (e) { return e.pet; }); else m.mobs.forEach(function (e) { if (e.net) { delete e.net; e.hp = 0; } });
  if (TR.net) TR.net.entered(id, mir);
  if (m.kind !== 'world') {
    if (!mir && (!m.visited || G.now - (m.leftAt || 0) > 240)) { m.mobs = []; m.spawns.forEach(function (s) { if (s.boss && m.bossDeadAt && G.now - m.bossDeadAt < 600) return; spawnMob(m, !s.boss && TR.glowPick ? TR.glowPick(s.id, m) : s.id, s.x, s.y); }); }
    m.visited = 1;
    Object.keys(m.objs).forEach(function (k) { var o = m.objs[k]; if (o.k === 'chest' && o.open && G.now - o.openAt > 600) o.open = 0; });
    if (!p.guide.dungeon) guideDone('dungeon');
    msg(m.dun.noFloors ? m.dun.name + '.' : m.dun.name + ', floor ' + m.floor + (m.floor === 3 ? '. Something big waits deeper inside...' : '.'), 'info');
  }
  if (TR.bringPets) TR.bringPets(carry || p.pets);
  explore(); G.lastTile = -1;
  if (TR.ui) { TR.ui.dirty(); TR.ui.mapChanged(); }
};
function leaveMap() { if (G.map && G.map.kind !== 'world') G.map.leftAt = G.now; }
TR.useStairs = function (o) {
  var m = G.map; sfx('door');
  if (o.k === 'entrance') { leaveMap(); var d = TR.getMap(o.dun + '-1'); TR.enterMap(d.id, d.start.x, d.start.y); return; }
  if (o.dir < 0) {
    leaveMap();
    if (m.floor === 1) { var en = TR.getMap('world').entrances[m.dun.id]; TR.enterMap('world', en.x + 0.5, en.y + 1.5); }
    else { var up = TR.getMap(m.dun.id + '-' + (m.floor - 1)); TR.enterMap(up.id, up.down.x + 0.5, up.down.y + 1.5 - (TR.solidAt(up, up.down.x, up.down.y + 1) ? 2 : 0)); }
  } else { leaveMap(); var dn = TR.getMap(m.dun.id + '-' + (m.floor + 1)); TR.enterMap(dn.id, dn.start.x, dn.start.y); }
};

/* ---------------- monsters ---------------- */
function spawnMob(m, id, x, y) {
  var M = TR.MONSTERS[id]; var mob = { id: id, M: M, x: x, y: y, sx: x, sy: y, hp: M.hp, max: M.hp, cd: rnd(0.5, 1.5), st: 'idle', wt: rnd(1, 4), dir: 1, step: 0, slowT: 0, poisonT: 0, hurtT: 0, special: G.now + 6, summonT: G.now + 10 };
  m.mobs.push(mob); return mob;
}
TR.spawnMob = spawnMob;
function mobBlocked(m, x, y) {
  if (TR.solidAt(m, x, y)) return true;
  if (m.kind === 'world' && m.b[y * m.w + x] === TR.B.TOWN) return true;
  var sf = m.safe; if (sf && x >= sf.x && x < sf.x + sf.w && y >= sf.y && y < sf.y + sf.h) return true;
  return false;
}
function moveBody(m, e, dx, dy, r, isMob) {
  var blocked = isMob ? function (x, y) { return mobBlocked(m, x, y); } : (e === G.p && e.sailing && TR.adv) ? function (x, y) { return TR.adv.boatBlocked(m, x, y); } : function (x, y) { return TR.solidAt(m, x, y); };
  function hits(nx, ny) {
    var x0 = Math.floor(nx - r), x1 = Math.floor(nx + r), y0 = Math.floor(ny - r), y1 = Math.floor(ny + r);
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) if (blocked(x, y)) return true; return false;
  }
  if (!isMob && hits(e.x, e.y)) { e.x = clamp(e.x + dx, 0.5, m.w - 0.5); e.y = clamp(e.y + dy, 0.5, m.h - 0.5); return dx !== 0 || dy !== 0; }
  var nx = e.x + dx; if (!hits(nx, e.y)) e.x = nx; else dx = 0;
  var ny = e.y + dy; if (!hits(e.x, ny)) e.y = ny; else dy = 0;
  return dx !== 0 || dy !== 0;
}
function lineClear(m, a, b) {
  var d = dist(a, b), n = Math.ceil(d * 3);
  for (var i = 1; i < n; i++) { var x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; if (TR.solidAt(m, Math.floor(x), Math.floor(y))) return false; }
  return true;
}
TR.lineClear = lineClear;
function hostile(mob) { return !mob.pet && mob.M.ag !== 0 && mob.hp > 0; }
TR.hostile = hostile;
TR.dmgMob = function (e, d, s, c) { dmgMob(e, d, s, c); };
TR.killMob = function (e) { killMob(e); };
TR.bountyKill = function (id) { bountyKill(id); };
// a monster in a friend's game reached you
TR.netHurt = function (M, dmg, unblockable, ranged) {
  var p = G.p; if (p.dead) return; var fake = { M: M };
  if (unblockable) { hurtPlayer(dmg, fake, true); return; }
  var def = TR.skill('defense'), chance = ranged ? clamp(0.6 + (M.sk - def) / 250, 0.15, 0.95) : clamp(0.55 + (M.sk - def) / 250, 0.1, 0.92), hit = Math.random() < chance;
  TR.gain('defense', M.sk, !hit);
  if (!hit) { floatText(p.x, p.y - 1, 'dodge', '#cde'); sfx('miss'); return; }
  hurtPlayer(dmg, fake);
};

function updateMobs(dt) {
  var m = G.map, me = G.p, NET = TR.net && TR.net.on ? TR.net : null;
  for (var i = m.mobs.length - 1; i >= 0; i--) {
    var e = m.mobs[i], M = e.M;
    if (e.hp <= 0) { m.mobs.splice(i, 1); continue; }
    if (e.pet) { TR.updatePet(e, dt, m, me, moveBody); continue; }
    if (e.net) { if (NET) NET.lerpMob(e, dt); e.hurtT = Math.max(0, e.hurtT - dt * 3); continue; }
    var p = NET ? NET.closest(e, m) : me, alive = !p.dead && !(TR.adv && TR.adv.isHidden(p));
    var d = dist(e, p);
    if (m.kind === 'world' && d > 44 && e.st !== 'chase' && !M.guard) { m.mobs.splice(i, 1); continue; }
    if (d > 34) continue;
    e.cd -= dt; e.hurtT = Math.max(0, e.hurtT - dt * 3);
    if (e.poisonT > 0) { e.poisonT -= dt; e.pTick = (e.pTick || 0) - dt; if (e.pTick <= 0) { e.pTick = 1; dmgMob(e, 3 + Math.floor(Math.max(TR.skill('blades'), TR.skill('poisoning')) / 25), null, '#9bff5a'); } }
    var spd = M.spd * (e.slowT > 0 ? 0.5 : 1); e.slowT -= dt;
    var town = (p === me ? G.inTown : p.inTown) && m.kind === 'world';
    // decide state
    if (M.ag === 0) { if (e.hurtBy || (alive && d < 2.5)) { e.st = 'flee'; e.fleeT = 3; } }
    else if (alive && !town && (e.angry || (M.ag > 0 && d < M.ag))) { if (e.st !== 'chase') { e.st = 'chase'; if (M.boss) { msg(M.name + ' turns to face you!', 'warn'); sfx('boss'); } } }
    if (e.st === 'chase' && (!alive || town || d > (M.ag > 0 ? M.ag : 6) * 2.6 + 6 || Math.hypot(e.x - e.sx, e.y - e.sy) > (M.boss ? 14 : 26))) { e.st = 'return'; e.angry = false; e.path = null; }
    var mx = 0, my = 0, range = 0.75 + (M.size || 0.8) * 0.45;
    if (e.st === 'flee') {
      e.fleeT -= dt; var ax = e.x - p.x, ay = e.y - p.y, al = Math.hypot(ax, ay) || 1; mx = ax / al; my = ay / al; if (e.fleeT <= 0 && d > 6) { e.st = 'idle'; e.hurtBy = 0; }
    } else if (e.st === 'chase') {
      var tg = (e.foe && e.foe.pet && e.foe.hp > 0 && m.mobs.indexOf(e.foe) >= 0 && dist(e, e.foe) < 8) ? e.foe : p, dg = dist(e, tg);
      if (M.rng && dg <= M.rng && dg > 1.8 && lineClear(m, e, tg)) {
        if (e.cd <= 0) { e.cd = M.atk; shoot(e, tg, M); }
      } else if (dg > range) {
        if (lineClear(m, e, tg) && dg < 6) { mx = (tg.x - e.x) / dg; my = (tg.y - e.y) / dg; e.path = null; }
        else {
          e.pathT = (e.pathT || 0) - dt;
          if (!e.path || e.pathT <= 0) { e.path = pathToward(m, e, tg); e.pathT = 0.7 + Math.random() * 0.3; }
          if (e.path && e.path.length) { var n0 = e.path[0], nd = Math.hypot(n0.x - e.x, n0.y - e.y); if (nd < 0.2) e.path.shift(); else { mx = (n0.x - e.x) / nd; my = (n0.y - e.y) / nd; } }
          else if (dg > 0.01) { mx = (tg.x - e.x) / dg; my = (tg.y - e.y) / dg; }
        }
      } else if (e.cd <= 0) { e.cd = M.atk; mobAttack(e, tg); }
      if (M.boss) bossSpecial(e, d);
    } else if (e.st === 'return') {
      var hd = Math.hypot(e.sx - e.x, e.sy - e.y); if (hd < 0.6) { e.st = 'idle'; e.hp = e.max; e.path = null; }
      else { e.pathT = (e.pathT || 0) - dt; if (!e.path || e.pathT <= 0) { e.path = pathToward(m, e, { x: e.sx, y: e.sy }); e.pathT = 1.5; } if (e.path && e.path.length) { n0 = e.path[0]; nd = Math.hypot(n0.x - e.x, n0.y - e.y); if (nd < 0.2) e.path.shift(); else { mx = (n0.x - e.x) / nd; my = (n0.y - e.y) / nd; } } else { mx = (e.sx - e.x) / hd; my = (e.sy - e.y) / hd; } }
      spd *= 1.4;
    } else {
      e.wt -= dt; if (e.wt <= 0) { e.wt = rnd(2, 5); var a = Math.random() * 7; e.wx = Math.cos(a); e.wy = Math.sin(a); if (Math.random() < 0.4 || Math.hypot(e.x - e.sx, e.y - e.sy) > 5) { e.wx = (e.sx - e.x); e.wy = (e.sy - e.y); var wl = Math.hypot(e.wx, e.wy) || 1; e.wx /= wl; e.wy /= wl; } e.walkT = rnd(0.5, 1.5); }
      if (e.walkT > 0) { e.walkT -= dt; mx = e.wx * 0.45; my = e.wy * 0.45; }
    }
    if (mx || my) { var moved = moveBody(m, e, mx * spd * dt, my * spd * dt, 0.3, true); if (moved) e.step += dt * 12; if (Math.abs(mx) > 0.05) e.dir = mx > 0 ? 1 : -1; }
  }
  // gentle separation
  for (i = 0; i < m.mobs.length; i++) for (var j = i + 1; j < m.mobs.length; j++) {
    var a1 = m.mobs[i], b1 = m.mobs[j], dd = dist(a1, b1); if (dd < 0.5 && dd > 0.001) { var push = (0.5 - dd) / 2; var ux = (a1.x - b1.x) / dd, uy = (a1.y - b1.y) / dd; moveBody(m, a1, ux * push, uy * push, 0.3, true); moveBody(m, b1, -ux * push, -uy * push, 0.3, true); }
  }
}
function pathToward(m, e, tgt) { var pth = TR.findPath(m, e.x, e.y, tgt.x, tgt.y, 32, 0); return pth; }
function bossSpecial(e, d) {
  var M = e.M;
  if (M.slam && G.now > e.special) {
    if (!e.slamAt) { e.slamAt = G.now + 1.0; G.fx.push({ k: 'ring', x: e.x, y: e.y, r: 2.6, life: 1.0, max: 1.0, c: 'rgba(255,60,40,' }); }
    else if (G.now >= e.slamAt) {
      e.slamAt = 0; e.special = G.now + rnd(6, 9); sparks(e.x, e.y, '#ffb02e', 18); sfx('hit');
      if (dist(e, G.p) < 2.6 && !G.p.dead) hurtPlayer(Math.round(rnd(M.dmg[0], M.dmg[1]) * 1.3), e, true);
      if (TR.net && TR.net.on) TR.net.remotesOn(G.map.id).forEach(function (r) { if (!r.dead && dist(e, r) < 2.6) TR.net.hurt(r, e, true, Math.round(rnd(M.dmg[0], M.dmg[1]) * 1.3)); });
    }
  }
  if (M.summon && G.now > e.summonT && e.hp < e.max * 0.75) {
    e.summonT = G.now + 14; var n = 2;
    for (var k = 0; k < n; k++) { var s = spawnMob(G.map, M.summon, e.x + rnd(-1.5, 1.5), e.y + rnd(-1.5, 1.5)); s.st = 'chase'; s.angry = true; if (TR.solidAt(G.map, Math.floor(s.x), Math.floor(s.y))) { s.x = e.x; s.y = e.y; } }
    msg(M.name + ' calls for help!', 'warn');
  }
}
function shoot(e, tgt, M) { G.proj.push({ x: e.x, y: e.y - 0.3, tx: tgt, sp: 7, c: M.bolt || '#fff', from: e, dmg: Math.max(1, Math.round(rint(M.dmg[0], M.dmg[1]) * (e.discordUntil > Date.now() ? 0.65 : 1))), kind: 'mob', life: 3 }); }
function mobAttack(e, tg) {
  var M = e.M, p = G.p;
  if (tg && tg.remote !== undefined) { e.rangedHit = 0; TR.net.hurt(tg, e, false); return; }
  if (!tg && TR.onCart && TR.onCart()) return;
  if (tg && tg.pet) { if (Math.random() < 0.7) TR.petHurt(tg, Math.max(1, Math.round(rint(M.dmg[0], M.dmg[1]) * 0.8)), e); else floatText(tg.x, tg.y - 1, 'dodge', '#cde'); return; }
  if (p.dead) return;
  var def = TR.skill('defense'), chance = clamp(0.55 + (M.sk - def) / 250, 0.1, 0.92);
  TR.gain('defense', M.sk, Math.random() > chance);
  if (Math.random() > chance) { floatText(p.x, p.y - 1, 'dodge', '#cde'); sfx('miss'); return; }
  hurtPlayer(Math.max(1, Math.round(rint(M.dmg[0], M.dmg[1]) * (e.discordUntil > Date.now() ? 0.65 : 1))), e);
}
function hurtPlayer(dmg, e, unblockable) {
  if (TR.onCart && TR.onCart()) return;
  var p = G.p, M = e.M, sh = p.eq.shield;
  if (sh && !unblockable) {
    var par = TR.SKILL.parrying ? TR.skill('parrying') : 0, bc = TR.gearStats(sh).block * (0.6 + TR.skill('defense') / 100) * (1 + par / 150), blk = Math.random() < bc;
    if (TR.SKILL.parrying) TR.gain('parrying', (M.sk || 40) + 5, blk);
    if (blk) {
      TR.gain('defense', M.sk + 10, true);
      if (par >= 60 && Math.random() < (par - 50) / 250) { floatText(p.x, p.y - 1.4, 'perfect block!', '#bfe8ff'); sfx('miss'); p.parried = (p.parried || 0) + 1; return; }
      dmg = Math.ceil(dmg * Math.max(0.15, 0.3 - par / 700)); floatText(p.x, p.y - 1.4, 'blocked', '#9cf'); p.parried = (p.parried || 0) + 1;
    }
  }
  var arm = TR.armor(); dmg = Math.max(1, Math.round(dmg * (1 - arm / (arm + 50))));
  if (TR.adv) TR.adv.reveal('You are struck and lose your hiding spot.');
  p.hp -= dmg; p.hurtT = 0.6; p.lastHit = G.now; floatText(p.x, p.y - 1, '-' + dmg, '#ff6b6b'); sfx('hurt');
  if (p.act && p.act.kind === 'bandage' && Math.random() < 0.3) { p.act.until += 0.6; }
  if (p.act && p.act.kind === 'recall') { p.act = null; msg('You are struck and lose your focus. The return fails.', 'warn'); }
  if (p.act && p.act.kind === 'meditate') { p.act = null; msg('You are struck and stop meditating.', 'warn'); }
  if (M.poison && Math.random() < M.poison) { if (!p.poisonT || p.poisonT < G.now) msg('You are poisoned!', 'warn'); p.poisonT = G.now + 8; p.poisonDmg = Math.max(1, Math.round(M.dmg[0] / 3)); }
  if (M.slowHit) p.slowT = G.now + 2.5;
  if (p.hp <= 0) { if (TR.soc && TR.soc.spare()) { TR.ui && TR.ui.dirty(); return; } die(); }
  TR.ui && TR.ui.dirty();
}
function dmgMob(e, dmg, src, col) {
  if (e.net) { e.hp = Math.max(0.5, e.hp - dmg); e.hurtT = 0.6; floatText(e.x, e.y - (e.M.size || 0.8) - 0.4, String(dmg), col || '#ffe066'); TR.net.hit(e, dmg); return; }
  e.hp -= dmg; e.hurtT = 0.6; floatText(e.x, e.y - (e.M.size || 0.8) - 0.4, String(dmg), col || '#ffe066');
  if (e.M.ag !== 0) { e.angry = true; e.st = 'chase'; } else { e.hurtBy = 1; }
  if (e.hp <= 0) killMob(e);
}
function killMob(e) {
  var M = e.M, p = G.p; e.hp = 0; p.kills++; if (TR.ex) TR.ex.onKill(e.id, true); sparks(e.x, e.y, '#fff', 10); G.fx.push({ k: 'puff', x: e.x, y: e.y, c: M.c1 && M.c1.length === 7 ? M.c1 : '#cccccc', life: 0.6, max: 0.6, r0: Math.random() * 6 });
  msg('You defeated ' + (M.boss ? '' : 'a ') + M.name + '!', M.boss ? 'quest' : 'kill');
  if (TR.net && TR.net.on && !e.netKill && TR.net.own) TR.net.dead(e);
  if (G.target === e) G.target = null; if (p.engage === e) p.engage = null;
  bountyKill(e.M.base || e.id);
  if (M.ag !== 0) { p.killsHostile = (p.killsHostile || 0) + 1; if (p.killsHostile >= 3) guideDone('kill3'); }
  // loot
  var items = [], luck = 1 + eqMods('luck') / 100;
  (M.loot || []).forEach(function (l) { if (Math.random() < l[1] * luck) items.push({ id: l[0], n: rint(l[2], l[3]) }); });
  var gold = M.gold ? Math.round(rint(M.gold[0], M.gold[1]) * luck) : 0;
  if (TR.tqOnKill) items = items.concat(TR.tqOnKill(e));
  if (M.guard && e.chest) { e.chest.locked = 0; msg('The guardian crumbles. The treasure chest is open!', 'quest'); TR.ui && TR.ui.toast('The treasure chest is open!'); }
  if (G.map.dun && TR.makeTreasureMap && (M.boss || (G.map.floor === 3 && M.ag !== 0 && Math.random() < 0.03))) { var tmp = TR.makeTreasureMap(Math.min(3, G.map.dun.tier)); if (tmp) items.push(tmp); }
  var tier = M.tier || (G.map.kind === 'world' ? Math.max(1, Math.round(M.sk / 25)) : G.map.dun.tier + G.map.floor - 1);
  if (!M.boss && M.ag !== 0 && Math.random() < (0.05 + (M.chest || 0)) * luck) items.push(randomGear(tier));
  if (M.boss) {
    var first = !p.bossKills[e.id]; p.bossKills[e.id] = (p.bossKills[e.id] || 0) + 1; G.map.bossDeadAt = G.now;
    items.push(randomGear(tier + 1, 2)); items.push(randomGear(tier + 1, 1));
    if (first || Math.random() < 0.4) { var U = TR.UNIQUES[M.unique]; items.push(TR.mkGear(U.base, U.mat, { name: U.name, mods: JSON.parse(JSON.stringify(U.mods)), rar: 3, d: U.d })); }
    if (e.id === 'warden') guideDone('warden');
    TR.ui && TR.ui.toast(M.name + ' is defeated!'); TR.stinger('victory');
    save();
  }
  if (TR.ex) { items = items.concat(TR.ex.extraLoot(e)); gold = TR.ex.shareGold(gold, e); }
  if (!items.length && !gold) return;
  var spot = freeSpot(G.map, Math.floor(e.x), Math.floor(e.y));
  var c = { k: 'corpse', name: 'Remains of ' + M.name, items: items, gold: gold, until: G.now + 120 };
  G.map.objs[spot.y * G.map.w + spot.x] = c;
  if (G.opts.autoloot && dist(e, p) < 2.2) lootObj(c, spot.y * G.map.w + spot.x);
  if (TR.savePets) TR.savePets();
}
function freeSpot(m, x, y) {
  for (var r = 0; r < 4; r++) for (var yy = y - r; yy <= y + r; yy++) for (var xx = x - r; xx <= x + r; xx++) { if (TR.solidAt(m, xx, yy) || m.objs[yy * m.w + xx]) continue; var t = TR.tileAt(m, xx, yy); if (TR.TILE[t].stairs) continue; return { x: xx, y: yy }; }
  return { x: x, y: y };
}
function randomGear(tier, minMods) {
  tier = clamp(tier, 1, 6);
  var mats = { metal: [['copper', 'iron'], ['copper', 'iron'], ['iron', 'silver'], ['silver', 'titanium'], ['titanium', 'emberite'], ['emberite', 'emberite']][tier - 1],
    wood: [['pine', 'oak'], ['pine', 'oak'], ['oak', 'ash'], ['ash', 'yew'], ['yew', 'ironwood'], ['ironwood', 'ironwood']][tier - 1],
    cloth: [['cloth', 'leather'], ['leather', 'studded'], ['studded', 'silkweave'], ['silkweave', 'frostfur'], ['frostfur', 'frostfur'], ['frostfur', 'frostfur']][tier - 1] };
  var bases = Object.keys(TR.GEAR).filter(function (k) { return k !== 'fists'; });
  var g = bases[rint(0, bases.length - 1)], G2 = TR.GEAR[g];
  var mat = G2.kind === 'none' ? null : mats[G2.kind][Math.random() < 0.65 ? 0 : 1];
  var nm = minMods || (Math.random() < 0.7 ? 1 : rint(2, 3)); if (G2.kind === 'none') nm = Math.max(nm, 2);
  var mods = {}, pool = TR.MODS.filter(function (M) { return M.slots === 'any' || (M.slots === 'weapon' && G2.slot === 'weapon') || (M.slots === 'armor' && G2.slot !== 'weapon'); });
  for (var i = 0; i < nm && pool.length; i++) {
    var M = pool.splice(rint(0, pool.length - 1), 1)[0], sc = 0.5 + tier * 0.15, v = Math.round(rnd(M.lo, M.hi) * Math.min(1.6, sc));
    if (M.k === 'sk') mods.sk = { s: TR.SKILLS[rint(0, TR.SKILLS.length - 1)].id, v: Math.max(1, Math.round(v * 0.8)) }; else mods[M.k] = Math.max(1, v);
  }
  return TR.mkGear(g, mat, { mods: mods, q: Math.random() < 0.15 ? 1 : 0 });
}
TR.randomGear = randomGear;
function lootObj(o, key) {
  var p = G.p, got = [];
  if (o.gold) { p.gold += o.gold; got.push(o.gold + ' gold'); sfx('coin'); o.gold = 0; }
  (o.items || []).forEach(function (it) { TR.addItem(p.pack, it); got.push((it.n > 1 ? it.n + ' ' : '') + TR.itemName(it)); var r = TR.rarity(it); if (r >= 2) TR.ui && TR.ui.toast((r === 3 ? 'Legendary: ' : 'Rare find: ') + TR.itemName(it)); });
  o.items = [];
  if (got.length) { msg('You take ' + got.join(', ') + '.', 'loot'); sfx('pick'); }
  if (o.k === 'corpse' || o.k === 'lostpack') delete G.map.objs[key];
  if (o.k === 'lostpack') { p.lost = null; msg('You got your lost pack back.', 'quest'); }
  TR.ui && TR.ui.dirty();
}
TR.lootObj = lootObj;
function openChest(o) {
  if (o.open) { msg('The chest is empty.', 'info'); return; }
  o.open = 1; o.openAt = G.now;
  var tier = o.tier, items = [], gold = rint(20, 60) * tier * (o.big ? 3 : 1);
  var n = o.big ? 3 : rint(1, 2); for (var i = 0; i < n; i++) items.push(randomGear(tier, o.big ? 2 : 0));
  var res = [['pot_heal', 1, 3], ['pot_mana', 1, 2], ['bandage', 5, 15], ['ore_' + G.map.ores[1], 2, 5], ['gem_amethyst', 1, 1], ['herb_moonpetal', 1, 3], ['arrow', 10, 30]];
  for (i = 0; i < 2; i++) { var r = res[rint(0, res.length - 1)]; items.push({ id: r[0], n: rint(r[1], r[2]) }); }
  if (tier >= 3 && Math.random() < 0.5) items.push({ id: ['gem_sapphire', 'gem_ruby'][rint(0, 1)], n: 1 });
  if (Math.random() < (o.big ? 0.6 : 0.3)) { var mp = TR.makeTreasureMap(Math.min(3, G.map.dun.tier)); if (mp) items.push(mp); }
  lootObj({ k: 'chest', items: items, gold: gold }, null);
}

/* ---------------- player actions ---------------- */
function attackCd() { var w = TR.weapon(), c = w.s.spd * (1 - stat('dex') / 400) * (1 - eqMods('spdp') / 100); if (G.p.stam < 1) c *= 1.5; return Math.max(0.6, c); }
TR.attackRange = function () { var w = TR.weapon(); return w.s.bow ? 7.5 : 1.25; };
function tryAttack(e) {
  var p = G.p; if (p.dead || !e || e.hp <= 0) return false;
  var w = TR.weapon(), d = dist(p, e), reach = TR.attackRange() + (e.M.size || 0.8) * 0.4;
  if (d > reach) return false;
  if (TR.adv && G.p.hidden && !(G.inTown && G.map.kind === 'world')) TR.adv.reveal('You leap out of hiding to attack!');
  if (w.s.bow && !lineClear(G.map, p, e)) return false;
  if (G.inTown && G.map.kind === 'world') { msg('No fighting inside town.', 'warn'); p.engage = null; return true; }
  if (p.atkCd > 0) return true;
  p.atkCd = attackCd(); p.stam = Math.max(0, p.stam - 1); p.swing = 1; p.dir = e.x >= p.x ? 1 : -1;
  if (w.s.bow) {
    var am = TR.ammoPick ? TR.ammoPick(w) : 'arrow';
    if (TR.count(am) < 1) { msg(am === 'bolt' ? 'You have no crossbow bolts. Make them with Bowcraft or buy them from Mabel or Pell.' : 'You have no arrows. Make them with Bowcraft or buy them from Mabel.', 'warn'); p.engage = null; return true; }
    TR.take(am, 1); sfx('bow');
    G.proj.push({ x: p.x, y: p.y - 0.3, tx: e, sp: 13, c: TR.ammoCol ? TR.ammoCol(am) : '#e8d8b0', kind: 'arrow', life: 2, w: w, am: am });
  } else { sfx('swing'); resolveHit(e, w); }
  return true;
}
function resolveHit(e, w) {
  var p = G.p, sk = w.s.skill, s = TR.skill(sk), M = e.M;
  var ch = clamp(0.55 + (s - M.sk) / 250, 0.15, 0.95), ok = Math.random() < ch;
  TR.gain(sk, M.sk, ok);
  if (!ok) { floatText(e.x, e.y - 1, 'miss', '#ccc'); sfx('miss'); if (M.ag !== 0) { e.angry = true; e.st = 'chase'; } else e.hurtBy = 1; return; }
  var dmg = rnd(w.s.dmg[0], w.s.dmg[1]) * (TR.adv ? TR.adv.dmgMult() : 1) * (1 + eqMods('dmgp') / 100) * (1 + (sk === 'archery' ? stat('dex') : stat('str')) / 220) * (1 + s / 220);
  var armM = M.arm * (e.discordUntil > Date.now() ? 0.6 : 1); dmg = Math.max(1, Math.round(dmg * (1 - armM / (armM + 60))));
  var mods = w.it && w.it.mods || {};
  if (mods.poison && Math.random() < 0.3) e.poisonT = 6; if (mods.frost && Math.random() < 0.35) e.slowT = 3;
  sfx('hit'); sparks(e.x, e.y - 0.3, '#ffd34d', 4);
  dmgMob(e, dmg, p);
  if (TR.onHit) TR.onHit(e, w, dmg);
}
TR.useHot = function (k) {
  var h = G.p.hot[k]; if (!h) return;
  if (h.a === 'tame') { TR.tame(); return; }
  if (h.a === 'meditate') { TR.meditate(); return; }
  if (TR.adv && TR.adv.useHot(h.a)) return;
  if (h.s) TR.cast(h.s); else if (h.i) { var it = G.p.pack.filter(function (x) { return x.id === h.i; })[0]; if (!it) { msg('You have no ' + TR.ITEMS[h.i].name + ' left.', 'warn'); return; } TR.useItem(it); }
};
TR.useItem = function (it) {
  var p = G.p; if (p.dead) return;
  if (it.g) { TR.equip(it); return; }
  var I = TR.ITEMS[it.id];
  if (it.id === 'tmap') { TR.useTreasureMap(it); return; }
  if (it.id === 'bandage') { bandage(); return; }
  if (it.id === 'scroll_return' || it.id === 'waystone') { TR.startRecall(it.id); return; }
  if (I.learn && TR.ex) { TR.ex.learn(it); return; }
  if (I.t === 'food') {
    p.food = { left: I.heal, rate: I.heal / 10, mana: (I.mana || 0) / 10, until: G.now + 10 }; p.stam = Math.min(TR.maxStam(), p.stam + (I.stam || 10));
    TR.take(it.id, 1); msg('You eat the ' + I.name + '.', 'info'); sfx('pick'); if (TR.adv) TR.adv.eat(I); TR.ui.dirty(); return;
  }
  if (I.t === 'pot') {
    if (/heal/.test(it.id) && p.potCd > G.now) { msg('You must wait ' + Math.ceil(p.potCd - G.now) + ' more seconds before another healing potion.', 'warn'); return; }
    TR.take(it.id, 1); sfx('heal');
    if (it.id === 'pot_heal') { healP(25); p.potCd = G.now + 8; }
    if (it.id === 'pot_greatheal') { healP(60); p.potCd = G.now + 8; }
    if (it.id === 'pot_stamina') p.stam = TR.maxStam();
    if (it.id === 'pot_mana') p.mana = Math.min(TR.maxMana(), p.mana + 35);
    if (it.id === 'pot_cure') { p.poisonT = 0; msg('The poison is gone.', 'info'); }
    if (it.id === 'pot_might') { p.buffs.might = G.now + 180; msg('You feel mighty! +15 Strength for 3 minutes.', 'info'); }
    if (it.id === 'pot_insight') { p.buffs.insight = G.now + 180; msg('Your mind feels sharp! +15 Intelligence for 3 minutes.', 'info'); }
    TR.ui.dirty(); return;
  }
  if (I.t === 'tool') {
    if (it.id === 'pickaxe' || it.id === 'hatchet' || it.id === 'fishing_pole') { TR.useKey(); return; }
    TR.ui.open('craft'); return;
  }
  msg(I.d || 'You look at the ' + I.name + '.', 'info');
};
function healP(n) { var p = G.p, before = p.hp; p.hp = Math.min(TR.maxHp(), p.hp + n); var got = Math.round(p.hp - before); if (got > 0) floatText(p.x, p.y - 1.2, '+' + got, '#7dff9a'); }
TR.healP = healP;
function bandage() {
  var p = G.p; if (p.act && p.act.kind === 'bandage') { msg('You are already putting on a bandage.', 'info'); return; }
  if (p.hp >= TR.maxHp() && !(p.poisonT > G.now)) { msg('You are not hurt.', 'info'); return; }
  if (TR.count('bandage') < 1) { msg('You have no bandages. Sew them from cloth or buy them.', 'warn'); return; }
  TR.take('bandage', 1);
  var dur = Math.max(2, 5 - stat('dex') / 45); p.act = { kind: 'bandage', until: G.now + dur, start: G.now };
  msg('You start putting on a bandage.', 'info'); TR.ui.dirty();
}
function finishBandage() {
  var p = G.p, h = TR.skill('healing'), amt = Math.round(6 + h * 0.45 + stat('int') / 10 + rnd(0, 6));
  var ok = Math.random() < clamp(0.6 + h / 100, 0.6, 0.98);
  TR.gain('healing', Math.min(100, (TR.maxHp() - p.hp) / TR.maxHp() * 120), ok);
  if (!ok) { msg('Your bandage slips. You heal only a little.', 'info'); amt = Math.round(amt / 3); }
  healP(amt); sfx('heal'); if (h >= 60 && p.poisonT > G.now) { p.poisonT = 0; msg('Your bandage also cures the poison.', 'info'); }
}
TR.cast = function (id) {
  var p = G.p, S = TR.SPELL[id]; if (p.dead) return;
  var sk = TR.skill('spellcraft');
  if (sk < S.req) { msg('You need ' + S.req + ' Spellcraft to cast ' + S.name + '.', 'warn'); return; }
  if (S.scroll && (p.spellbook || []).indexOf(id) < 0) { msg('You haven\'t learned ' + S.name + ' yet. Read its scroll to add it to your spellbook.', 'warn'); return; }
  if (p.castCd > G.now + 5) p.castCd = 0;
  if (TR.adv && p.hidden && p.castCd <= G.now) TR.adv.reveal('Casting a spell shows where you are.');
  if (p.castCd > G.now) return;
  if (p.act && p.act.kind === 'meditate') { p.act = null; msg('You stop meditating to cast.', 'info'); }
  if (p.mana < S.mana) { msg('Not enough mana for ' + S.name + '.', 'warn'); return; }
  if (S.reag && TR.count(S.reag[0]) < S.reag[1]) { msg(S.name + ' needs ' + S.reag[1] + ' ' + TR.ITEMS[S.reag[0]].name + '.', 'warn'); return; }
  var tgt = null;
  if (S.kind === 'bolt') {
    tgt = G.target && G.target.hp > 0 && dist(G.target, p) < 9 ? G.target : nearestHostile(9);
    if (!tgt) { msg('No target in range for ' + S.name + '.', 'warn'); return; }
    if (!lineClear(G.map, p, tgt)) { msg('You cannot see your target.', 'warn'); return; }
    if (G.inTown && G.map.kind === 'world') { msg('No fighting inside town.', 'warn'); return; }
    G.target = tgt;
  }
  if (S.kind === 'home' && (G.now - (p.lastHit || -99) < 8)) { msg('You are fighting! Get away first.', 'warn'); return; }
  p.castCd = G.now + 1.1;
  var ch = clamp((sk - S.req + 30) / 40, 0.5, 1), ok = Math.random() < ch;
  TR.gain('spellcraft', S.req + 20, ok);
  if (!ok) { p.mana -= Math.ceil(S.mana / 2); msg('The spell fizzles.', 'info'); sfx('fail'); sparks(p.x, p.y - 0.5, '#999', 6); return; }
  p.mana -= S.mana; if (S.reag) TR.take(S.reag[0], S.reag[1]); sfx('spell');
  var sp = TR.spellPower();
  if (S.kind === 'bolt') G.proj.push({ x: p.x, y: p.y - 0.4, tx: tgt, sp: 11, c: S.col, kind: 'spell', life: 2, dmg: Math.round(rnd(S.dmg[0], S.dmg[1]) * sp), slow: S.slow, poison: S.poison, big: S.id === 'meteor' });
  else if (S.kind === 'heal') { healP(Math.round(rnd(S.heal[0], S.heal[1]) * sp)); if (S.cure) p.poisonT = 0; sparks(p.x, p.y - 0.5, '#7dff9a', 10); }
  else if (S.kind === 'buff') { var bk = S.buff || 'ward'; p.buffs[bk] = G.now + (S.time || 60); msg(S.name + ': ' + (S.bmsg || '+15 armor for 60 seconds.'), 'info'); sparks(p.x, p.y - 0.5, S.col || '#c9b68a', 10); }
  else if (S.kind === 'home') { var w = TR.getMap('world'); leaveMap(); TR.enterMap('world', w.start.x, w.start.y); msg('You are back in Thistlereach.', 'info'); }
  else if (S.kind === 'nova') { G.fx.push({ k: 'ring', x: p.x, y: p.y, r: 4, life: 0.5, max: 0.5, c: 'rgba(160,200,255,' }); G.map.mobs.slice().forEach(function (e) { if (e.hp > 0 && e.M.ag !== 0 && dist(e, p) < 4) { sparks(e.x, e.y, '#bff', 5); dmgMob(e, Math.round(rnd(S.dmg[0], S.dmg[1]) * sp * (1 - e.M.arm / (e.M.arm + 120)))); } }); }
  TR.ui.dirty();
};
function nearestHostile(r) {
  var best = null, bd = r, p = G.p;
  G.map.mobs.forEach(function (e) { if (e.hp <= 0 || e.pet) return; var d = dist(e, p); if (d < bd && (e.M.ag !== 0 || e === G.target)) { bd = d; best = e; } });
  return best;
}
TR.nearestHostile = nearestHostile;
TR.attackKey = function () {
  var p = G.p; if (p.dead) return;
  var t = G.target && G.target.hp > 0 && dist(G.target, p) < 12 ? G.target : nearestHostile(10);
  if (!t) { G.map.mobs.forEach(function (e) { if (!t && e.hp > 0 && !e.pet && dist(e, p) < 4) t = e; }); }
  if (!t) { msg('Nothing to fight nearby.', 'info'); return; }
  G.target = t; p.engage = t; p.path = null; p.act = null;
};
TR.cycleTarget = function () {
  var p = G.p, list = G.map.mobs.filter(function (e) { return e.hp > 0 && !e.pet && dist(e, p) < 12; }).sort(function (a, b) { return dist(a, p) - dist(b, p); });
  if (!list.length) return; var i = list.indexOf(G.target); G.target = list[(i + 1) % list.length];
};

/* ---------------- equipment ---------------- */
TR.equip = function (it) {
  var p = G.p, G2 = TR.GEAR[it.g], slot = G2.slot;
  var i = p.pack.indexOf(it); if (i >= 0) p.pack.splice(i, 1);
  if (p.eq[slot]) p.pack.push(p.eq[slot]);
  p.eq[slot] = it;
  if (slot === 'weapon' && G2.two && p.eq.shield) { p.pack.push(p.eq.shield); p.eq.shield = null; msg('You need both hands for that, so you put your shield away.', 'info'); }
  if (slot === 'shield' && p.eq.weapon && TR.GEAR[p.eq.weapon.g].two) { p.pack.push(p.eq.weapon); p.eq.weapon = null; msg('You put away your two-handed weapon to hold the shield.', 'info'); }
  p.hp = Math.min(p.hp, TR.maxHp()); msg('You equip ' + TR.itemName(it) + '.', 'info'); sfx('pick'); TR.ui.dirty();
};
TR.unequip = function (slot) { var p = G.p; if (!p.eq[slot]) return; p.pack.push(p.eq[slot]); p.eq[slot] = null; p.hp = Math.min(p.hp, TR.maxHp()); TR.ui.dirty(); };

/* ---------------- gathering ---------------- */
var nodes = {}; // depleted resource spots
function nodeKey(x, y) { return G.map.id + ':' + x + ',' + y; }
function nodeLeft(x, y, max) { var k = nodeKey(x, y), n = nodes[k]; if (!n || G.now > n.at) n = nodes[k] = { n: max, at: G.now + 150 }; return n; }
function gatherKind(x, y) {
  var m = G.map, t = TR.tileAt(m, x, y), T2 = TR.TILE[t], o = m.objs[y * m.w + x];
  if (o && o.k === 'plant' && !o.empty) return 'forage';
  if (T2.tree) return 'wood'; if (T2.rock) return 'ore'; if (T2.water) return 'fish';
  return null;
}
TR.gatherKind = gatherKind;
TR.startGather = function (x, y) {
  var p = G.p, k = gatherKind(x, y); if (!k || p.dead) return false;
  var need = { wood: 'hatchet', ore: 'pickaxe', fish: 'fishing_pole' }[k];
  if (TR.adv && p.hidden && (!need || TR.hasTool(need))) TR.adv.reveal('You come out of hiding to work.');
  if (need && !TR.hasTool(need)) { msg('You need a ' + TR.ITEMS[need].name + ' for that. Mabel the Provisioner sells them in Thistlereach.', 'warn'); return true; }
  if (k === 'forage' && TR.ex && TR.ex.closedPlant(x, y)) return true;
  p.dir = x + 0.5 >= p.x ? 1 : -1;
  p.act = { kind: k, x: x, y: y, until: G.now + (k === 'fish' ? 2.4 : k === 'forage' ? 1.0 : 1.4), start: G.now };
  return true;
};
function finishGather(a) {
  var p = G.p, x = a.x, y = a.y, m = G.map, k = a.kind, again = false;
  p.stam = Math.max(0, p.stam - 1);
  if (k === 'forage') {
    var o = m.objs[y * m.w + x]; if (!o || o.empty) return;
    var P = TR.PLANTS[o.p], s = TR.skill('foraging'), ch = clamp((s - P.req + 30) / 60, 0.15, 0.95), ok = Math.random() < ch;
    TR.gain('foraging', P.req + 10, ok); sfx('pick');
    if (ok) { TR.give(P.item, rint(P.n[0], P.n[1]) + (s > P.req + 40 ? 1 : 0)); guideDone('gather'); } else msg('You pick at the ' + P.name + ' but it falls apart.', 'info');
    o.empty = 1; o.regrow = G.now + 180; return;
  }
  var n = nodeLeft(x, y, k === 'fish' ? 6 : 5);
  if (n.n <= 0) { msg(k === 'wood' ? 'There is no good wood left on this tree for now.' : k === 'ore' ? 'There is no ore left here for now. Try another spot.' : 'The fish here have swum away for now.', 'info'); return; }
  if (k === 'wood') {
    var wd = TR.WOOD[TR.woodAt(m, x, y)], s2 = TR.skill('woodcut'); sfx('chop'); sparks(x + 0.5, y + 0.5, '#b9925a', 4);
    if (s2 < wd.req - 20) { msg('This is ' + wd.name.toLowerCase() + ', too hard for you yet. It needs about ' + wd.req + ' Woodcutting. Try a pine tree.', 'warn'); return; }
    var ok2 = Math.random() < clamp((s2 - wd.req + 30) / 60, 0.12, 0.95); TR.gain('woodcut', wd.req + 10, ok2);
    if (ok2) { n.n--; TR.give('log_' + wd.id, 1 + (s2 > wd.req + 40 && Math.random() < 0.5 ? 1 : 0)); guideDone('gather'); } else msg('You hack at the tree but get nothing useful.', 'info');
    again = n.n > 0;
  } else if (k === 'ore') {
    var ores = TR.oresAt(m, x, y).map(function (id) { return TR.METAL[id]; }), s3 = TR.skill('mining'); sfx('mine'); sparks(x + 0.5, y + 0.5, '#ddd', 5);
    var can = ores.filter(function (o2) { return o2.req <= s3 + 5; }); if (!can.length) can = [ores[0]];
    var wsum = 0, ws = can.map(function (o2, i) { var w = 1 / (1 + i * 0.9); wsum += w; return w; }), r = Math.random() * wsum, pick = can[0];
    for (var i = 0; i < can.length; i++) { r -= ws[i]; if (r <= 0) { pick = can[i]; break; } }
    var ok3 = Math.random() < clamp((s3 - pick.req + 30) / 60, 0.12, 0.95); TR.gain('mining', pick.req + 10, ok3);
    if (ok3) { n.n--; TR.give('ore_' + pick.id, 1 + (s3 > pick.req + 40 && Math.random() < 0.5 ? 1 : 0)); guideDone('gather'); if (Math.random() < 0.03) { var gem = ['gem_amethyst', 'gem_sapphire', 'gem_ruby'][Math.min(2, Math.floor(Math.random() * (1 + s3 / 40)))]; TR.give(gem, 1); TR.ui.toast('You found a ' + TR.ITEMS[gem].name + '!'); } }
    else msg('You dig for a while but find nothing.', 'info');
    again = n.n > 0;
  } else if (k === 'fish') {
    var deep = TR.TILE[TR.tileAt(m, x, y)].water === 2, s4 = TR.skill('fishing'); sfx('splash');
    var sea = m.b && m.b[y * m.w + x] === TR.B.SEA, fish = TR.FISH.filter(function (f) { return f.req <= s4 + 5 && (deep || !f.deep) && (sea || !f.sea); }); if (!fish.length) fish = [TR.FISH[0]];
    var f = fish[Math.random() < 0.5 ? fish.length - 1 : rint(0, fish.length - 1)];
    var ok4 = Math.random() < clamp((s4 - f.req + 30) / 60, 0.15, 0.92); TR.gain('fishing', f.req + 10, ok4);
    if (ok4) { n.n--; TR.give(f.item, 1); guideDone('gather'); if (Math.random() < 0.015) { var gg = rint(10, 40); p.gold += gg; msg('You also hook a soggy pouch with ' + gg + ' gold inside!', 'loot'); sfx('coin'); } }
    else msg('Something nibbles, then gets away.', 'info');
    again = n.n > 0;
  }
  if (again && !G.keyMoved) { p.act = { kind: k, x: x, y: y, until: G.now + (k === 'fish' ? 2.4 : 1.4), start: G.now }; }
}

/* ---------------- crafting ---------------- */
function near(kind, r) {
  var m = G.map, p = G.p, px = Math.floor(p.x), py = Math.floor(p.y); r = r || 2;
  for (var y = py - r; y <= py + r; y++) for (var x = px - r; x <= px + r; x++) { var o = m.objs[y * m.w + x]; if (o && (o.k === kind || (kind === 'fire' && (o.k === 'oven' || o.k === 'campfire' || o.k === 'forge')))) return true; }
  return false;
}
TR.near = near;
TR.recipeName = function (r) { if (r.name) return r.name; if (r.gear) { var mt = TR.GEAR[r.gear].kind === 'metal' ? TR.METAL[r.mat] : TR.GEAR[r.gear].kind === 'wood' ? TR.WOOD[r.mat] : TR.CLOTH[r.mat]; return mt.name + ' ' + TR.GEAR[r.gear].name; } var I = TR.ITEMS[r.out[0]]; return (r.out[1] > 1 ? r.out[1] + ' ' : '') + I.name; };
TR.recipeChance = function (r) { return clamp((TR.skill(r.skill) - r.req + 25) / 50, 0, 1); };
TR.recipeBlock = function (r) {
  if (TR.recipeChance(r) <= 0) return 'Needs ' + r.req + ' ' + TR.SKILL[r.skill].name;
  if (r.tool && !TR.hasTool(r.tool)) return 'Needs a ' + TR.ITEMS[r.tool].name;
  if (r.station === 'forge' && !near('forge')) return 'Stand by a forge';
  if (r.station === 'anvil' && !near('anvil')) return 'Stand by an anvil';
  if (r.station === 'fire' && !near('fire')) return 'Stand by a fire or oven';
  for (var i = 0; i < r.need.length; i++) if (TR.count(r.need[i][0]) < r.need[i][1]) return 'Not enough ' + TR.ITEMS[r.need[i][0]].name;
  return '';
};
TR.craft = function (r) {
  var p = G.p, why = TR.recipeBlock(r); if (why) { msg(why + '.', 'warn'); return false; }
  var ch = TR.recipeChance(r), ok = Math.random() < ch;
  TR.gain(r.skill, r.req + 15, ok);
  TR.lastCraftOk = ok;
  if (!ok) { r.need.forEach(function (n) { TR.take(n[0], Math.floor(n[1] / 2)); }); msg('❌ Failed! You did not make ' + TR.recipeName(r) + ', and some materials were lost.', 'warn'); floatText(p.x, p.y - 1.4, 'Failed', '#ff8a7a', 1.1); sfx('fail'); TR.ui.dirty(); return true; }
  r.need.forEach(function (n) { TR.take(n[0], n[1]); });
  sfx('craft'); guideDone('craft');
  if (r.camp) { var s = freeSpot(G.map, Math.floor(p.x) + 1, Math.floor(p.y)); G.map.objs[s.y * G.map.w + s.x] = { k: 'campfire', name: 'Campfire', until: G.now + 150 }; msg('✅ Success! You build a campfire. You can cook next to it.', 'loot'); floatText(p.x, p.y - 1.4, 'Success!', '#9dff9a', 1.1); TR.ui.dirty(); return true; }
  if (r.gear) {
    var exc = Math.random() < clamp((TR.skill(r.skill) - r.req - 20) / 100, 0, 0.35);
    var it = TR.mkGear(r.gear, r.mat, { q: exc ? 1 : 0, by: exc ? p.name : undefined });
    TR.addItem(p.pack, it); msg('✅ Success! You made ' + TR.itemName(it) + '.' + (exc ? ' It is exceptional quality.' : ''), 'loot');
  } else { TR.give(r.out[0], r.out[1], true); var oi = TR.ITEMS[r.out[0]]; msg('✅ Success! You made ' + (r.out[1] > 1 ? r.out[1] + ' ' : '') + (oi ? oi.name : TR.recipeName(r)) + '.', 'loot'); }
  floatText(p.x, p.y - 1.4, 'Success!', '#9dff9a', 1.1);
  TR.ui.dirty(); return true;
};

/* ---------------- use / interact ---------------- */
TR.npcAt = function (x, y, r) { var best = null, bd = r || 1.6; (G.map.npcs || []).forEach(function (n) { var d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = n; } }); return best; };
TR.interactObj = function (o, key) {
  var p = G.p;
  if (o.k === 'corpse' || o.k === 'lostpack') { lootObj(o, key); return; }
  if (o.k === 'chest') { openChest(o); return; }
  if (o.k === 'tchest') { TR.openTChest(o, key); return; }
  if (o.k === 'sign') { if (o.post && TR.frontier) TR.frontier.openCoach(); else if (o.txt) msg(o.name + '.', 'info'); else TR.ui.open('home'); return; }
  if (o.k === 'homechest') { TR.ui.open('homechest'); return; }
  if (o.k === 'bed') { TR.sleep(); return; }
  if (o.k === 'stand') { TR.ui.open('stand', o); return; }
  if (o.k === 'planter') { TR.pickPlanter(o); return; }
  if (o.k === 'trophywall') { var bk = Object.keys(p.bossKills || {}); msg(bk.length ? 'Your trophies: ' + bk.map(function (k2) { return TR.MONSTERS[k2].name; }).join(', ') + '.' : 'The wall is empty. Beat a dungeon boss to hang your first trophy.', 'info'); return; }
  if (o.k === 'bankbox') { TR.ui.openNpc(TR.NPCS.filter(function (n) { return n.id === 'odessa'; })[0], 'bank'); return; }
  if (o.k === 'board') { TR.ui.openNpc(TR.NPCS[0], 'bounty'); return; }
  if (o.k === 'entrance' || o.k === 'stairs') { TR.useStairs(o); return; }
  if (o.k === 'forge' || o.k === 'anvil') { TR.ui.open('craft', o.k === 'forge' ? 'mining' : 'smithing'); return; }
  if (o.k === 'oven' || o.k === 'campfire') { TR.ui.open('craft', 'cooking'); return; }
  if (o.k === 'plant') { if (o.empty) msg('This plant has been picked. It will grow back soon.', 'info'); else TR.startGather(key % G.map.w, Math.floor(key / G.map.w)); return; }
  if (o.k === 'well') { msg('Cool, clean water. You feel refreshed.', 'info'); p.stam = TR.maxStam(); return; }
  msg(o.name + '.', 'info');
};
TR.useKey = function () {
  var p = G.p, m = G.map; if (p.dead) return;
  var npc = TR.npcAt(p.x, p.y, 1.8); if (npc) { TR.ui.openNpc(npc.def); return; }
  var px = Math.floor(p.x), py = Math.floor(p.y), fx = px + (p.back ? 0 : p.faceY ? 0 : p.dir), fy = py + (p.back ? -1 : p.faceY || 0);
  var cand = [[px, py], [fx, fy]];
  for (var yy = py - 1; yy <= py + 1; yy++) for (var xx = px - 1; xx <= px + 1; xx++) cand.push([xx, yy]);
  for (var i = 0; i < cand.length; i++) { var k = cand[i][1] * m.w + cand[i][0], o = m.objs[k]; if (o && o.k !== 'grave' && o.k !== 'pillar' && !(o.k === 'plant' && o.empty) && ['crate', 'barrel', 'bones', 'web', 'candle', 'icicle', 'crystal', 'coffin', 'lavapit'].indexOf(o.k) < 0) { TR.interactObj(o, k); return; } }
  var order = [[fx, fy]].concat([[px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1], [px + 1, py + 1], [px - 1, py - 1], [px + 1, py - 1], [px - 1, py + 1]]);
  for (i = 0; i < order.length; i++) if (gatherKind(order[i][0], order[i][1])) { TR.startGather(order[i][0], order[i][1]); return; }
  // fishing reaches 2 tiles out
  for (var r = 2; r <= 2; r++) for (yy = py - r; yy <= py + r; yy++) for (xx = px - r; xx <= px + r; xx++) if (TR.TILE[TR.tileAt(m, xx, yy)].water) { TR.startGather(xx, yy); return; }
  msg('There is nothing here to use. Walk up to a tree, rock, water, plant or person.', 'info');
};

/* ---------------- death ---------------- */
function die() {
  var p = G.p; if (p.dead) return; p.dead = true; p.hp = 0; p.deaths++; p.act = null; p.engage = null; p.path = null; sfx('die');
  msg('You have fallen!', 'warn'); TR.stinger('fall');
  TR.ui && TR.ui.showDeath();
}
TR.respawn = function () {
  var p = G.p, kept = function (it) { return it.id && (TR.ITEMS[it.id].t === 'tool' || TR.ITEMS[it.id].bound); }, items = p.pack.filter(function (it) { return !kept(it); });
  var keep = p.pack.filter(kept);
  var spot = freeSpot(G.map, Math.floor(p.x), Math.floor(p.y));
  if (p.lost) { var om = G.maps[p.lost.map]; if (om) delete om.objs[p.lost.y * om.w + p.lost.x]; p.lost.items.forEach(function (it) { TR.addItem(items, it); }); }
  p.lost = items.length || p.gold ? { map: G.map.id, x: spot.x, y: spot.y, items: items, gold: Math.floor(p.gold / 2) } : null;
  if (p.lost) placeLost();
  p.gold -= Math.floor(p.gold / 2); p.pack = keep;
  p.dead = false; p.hp = Math.round(TR.maxHp() * 0.6); p.mana = TR.maxMana() / 2; p.stam = TR.maxStam(); p.poisonT = 0; p.slowT = 0;
  var wake = TR.frontier ? TR.frontier.wakeTown(G.map, p.x, p.y) : null;
  leaveMap(); var w = TR.getMap('world'), atHome = p.home && p.home.built && p.home.bed && (!wake || wake.id === 'thistle'), hp2 = TR.homePos ? TR.homePos() : null;
  if (atHome) TR.enterMap('world', hp2.hx + 4.5, hp2.hy + 3.5); else if (wake) TR.enterMap('world', wake.home.x, wake.home.y); else TR.enterMap('world', w.home.x, w.home.y);
  msg((atHome ? 'You wake up in your own bed.' : 'You wake up next to ' + (wake ? wake.healer : 'Healer Wren') + (wake && wake.id !== 'thistle' ? ' in ' + wake.name : '') + '.') + ' Your pack and half your gold were left where you fell (marked on your map). Your tools and the gear you wear are still with you.', 'quest');
  save();
};
/* ---------------- going home: return scrolls, the Wayfarer's Stone, Unstuck ---------------- */
var STONE_REST = 30 * 60 * 1000;
TR.stoneLeft = function () { return Math.max(0, (G.p.stoneAt || 0) - Date.now()); };
TR.fmtLeft = function (ms) { var mn = Math.ceil(ms / 60000); return mn >= 2 ? mn + ' minutes' : Math.ceil(ms / 1000) + ' seconds'; };
TR.recallDest = function () { var p = G.p; return p.home && p.home.built ? 'home' : 'town'; };
TR.meditate = function () {
  var p = G.p; if (p.dead) return;
  if (p.act && p.act.kind === 'meditate') { p.act = null; msg('You stop meditating.', 'info'); return; }
  if (p.mana >= TR.maxMana() - 0.01) { msg('Your mana is already full.', 'info'); return; }
  if (G.now - (p.lastHit || -99) < 3) { msg('You are too shaken from the fight to meditate. Try again in a moment.', 'warn'); return; }
  p.path = null; p.engage = null; G.keyMoved = false;
  p.act = { kind: 'meditate', until: G.now + 1e6, start: G.now }; p.medT = Math.min(p.medT || 0, 2);
  msg('You sit and calm your mind. Your mana comes back faster while you stay still.', 'info'); TR.ui && TR.ui.close();
};
TR.startRecall = function (id, dest) {
  var p = G.p; if (p.dead) return; dest = dest || TR.recallDest();
  if (id === 'waystone' && TR.stoneLeft() > 0) { msg('Your Wayfarer\'s Stone is still resting. It is ready again in ' + TR.fmtLeft(TR.stoneLeft()) + '.', 'warn'); return; }
  if (id === 'scroll_return' && !TR.count('scroll_return')) { msg('You have no Scrolls of Returning.', 'warn'); return; }
  if (G.now - (p.lastHit || -99) < 3) { msg('You are too shaken from the fight to focus. Try again in a moment.', 'warn'); return; }
  p.path = null; p.engage = null; G.keyMoved = false;
  p.act = { kind: 'recall', id: id, dest: dest, until: G.now + (id === 'waystone' ? 6 : 3), start: G.now };
  sfx('spell'); msg((id === 'waystone' ? 'You hold your Wayfarer\'s Stone' : 'You read the Scroll of Returning') + ' and think of ' + (dest === 'home' ? 'your home' : 'Thistlereach') + '. Stand still...', 'info');
  TR.ui && TR.ui.close();
};
TR.homeSpot = function (dest) {
  var w = TR.getMap('world'), hp = TR.homePos ? TR.homePos() : null;
  if (dest === 'home' && G.p.home && G.p.home.built && hp) return { x: hp.hx + 4.5, y: hp.hy + 6.5 };
  return { x: w.home.x, y: w.home.y };
};
function finishRecall(a) {
  var p = G.p;
  if (a.id === 'scroll_return') { if (!TR.count('scroll_return')) return; TR.take('scroll_return', 1); }
  else { if (TR.stoneLeft() > 0) return; p.stoneAt = Date.now() + STONE_REST; }
  sparks(p.x, p.y - 0.4, '#bfe8ff', 18); sfx('heal');
  var s = TR.homeSpot(a.dest); leaveMap(); TR.enterMap('world', s.x, s.y); sparks(G.p.x, G.p.y - 0.4, '#bfe8ff', 18);
  msg(a.dest === 'home' ? 'You arrive at your home.' : 'You arrive in Thistlereach.', 'quest'); TR.ui && TR.ui.dirty(); save();
}
// is a tile a fair place to stand: open, dry, no lava, not boxed into a tiny pocket
function openTile(m, x, y) {
  if (x < 1 || y < 1 || x >= m.w - 1 || y >= m.h - 1) return false;
  var t = TR.TILE[TR.tileAt(m, x, y)]; if (t.solid || t.lava || t.stairs) return false;
  var o = m.objs[y * m.w + x]; return !(o && o.solid);
}
function roomy(m, x, y) {
  var d = TR.bfs(m, x, y, 10), n = 0; for (var i = 0; i < d.length && n < 40; i++) if (d[i] >= 0) n++; return n >= 40;
}
TR.clearSpot = function (m, x, y, maxR) {
  x = Math.floor(x); y = Math.floor(y); var tries = 0;
  for (var r = 0; r <= (maxR || 12); r++) for (var yy = y - r; yy <= y + r; yy++) for (var xx = x - r; xx <= x + r; xx++) {
    if (Math.max(Math.abs(xx - x), Math.abs(yy - y)) !== r || !openTile(m, xx, yy)) continue;
    if (++tries > 25) return null; if (roomy(m, xx, yy)) return { x: xx + 0.5, y: yy + 0.5 };
  }
  return null;
};
TR.unstuck = function () {
  var p = G.p, m = G.map; if (p.dead) return;
  if (G.unstuckAt && G.now - G.unstuckAt < 20) { msg('You just used Unstuck. Try again in ' + Math.ceil(20 - (G.now - G.unstuckAt)) + ' seconds.', 'warn'); return; }
  G.unstuckAt = G.now; p.path = null; p.act = null; p.engage = null; p.sailing = false; TR.ui && TR.ui.close();
  var s = TR.clearSpot(m, p.x, p.y, 12);
  if (s && (Math.abs(s.x - p.x) > 0.01 || Math.abs(s.y - p.y) > 0.01)) { p.x = s.x; p.y = s.y; G.lastTile = -1; msg('You find your way to an open spot nearby.', 'info'); return; }
  if (s && TR.packWeight() <= TR.maxWeight() * 1.5) { var t0 = TR.clearSpot(m, p.x + 2, p.y, 12); if (t0) { p.x = t0.x; p.y = t0.y; G.lastTile = -1; } msg('You look open where you stand. If you still can\'t move, check your pack weight.', 'info'); return; }
  if (s) { msg('Your pack is far too heavy, which is why you can barely move. Drop or bank something.', 'warn'); return; }
  var h = TR.homeSpot('town'); leaveMap(); TR.enterMap('world', h.x, h.y); msg('There was no open ground nearby, so you are taken back to Thistlereach.', 'info'); save();
};
function placeLost() { var L = G.p.lost; if (!L) return; var m = TR.getMap(L.map); m.objs[L.y * m.w + L.x] = { k: 'lostpack', name: 'Your lost pack', items: L.items, gold: L.gold }; }

/* ---------------- world spawning ---------------- */
var spawnT = 0;
function worldSpawns(dt) {
  var m = G.map; if (m.kind !== 'world') return;
  spawnT -= dt; if (spawnT > 0) return; spawnT = 1.2;
  if (TR.net && TR.net.mirror()) return;
  var p = TR.net && TR.net.on ? TR.net.spawnCenter() : G.p, near2 = m.mobs.filter(function (e) { return !e.pet && dist(e, p) < 26; }).length;
  if (near2 >= 14) return;
  for (var tries = 0; tries < 8; tries++) {
    var a = Math.random() * 7, r = rnd(13, 24), x = Math.floor(p.x + Math.cos(a) * r), y = Math.floor(p.y + Math.sin(a) * r);
    if (x < 1 || y < 1 || x >= m.w - 1 || y >= m.h - 1) continue;
    if (mobBlocked(m, x, y)) continue; var b = m.b[y * m.w + x]; if (b === TR.B.TOWN || b === TR.B.SEA) continue;
    var tc = TR.TOWN; if (x > tc.x - 6 && x < tc.x + tc.w + 6 && y > tc.y - 6 && y < tc.y + tc.h + 6) continue;
    if (TR.townAt && TR.townAt(x, y, 6)) continue;
    var tab = TR.SPAWNS[TR.BIOME_SPAWN[b]]; if (TR.ex) tab = TR.ex.spawnTable(b, tab); if (!tab) continue;
    var tot = tab.reduce(function (s, q) { return s + q[1]; }, 0), rr = Math.random() * tot, id = tab[0][0];
    for (var i = 0; i < tab.length; i++) { rr -= tab[i][1]; if (rr <= 0) { id = tab[i][0]; break; } }
    var M = TR.MONSTERS[id]; var n = id === 'wolf' && Math.random() < 0.5 ? 2 : 1;
    for (var k = 0; k < n; k++) spawnMob(m, k === 0 && TR.glowPick ? TR.glowPick(id, m) : id, x + 0.5 + k * 0.6, y + 0.5);
    return;
  }
}

/* ---------------- NPCs ---------------- */
function placeNpcs() {
  var w = TR.getMap('world'); if (w.npcs) return;
  w.npcs = TR.NPCS.map(function (d) { var s = w.npcSpots[d.id]; return { def: d, x: s.x, y: s.y, sx: s.x, sy: s.y, dir: 1, step: 0, wt: rnd(2, 6) }; });
}
function updateNpcs(dt) {
  (G.map.npcs || []).forEach(function (n) {
    n.wt -= dt; if (n.wt <= 0) { n.wt = rnd(3, 7); n.tx = n.sx + rnd(-1.2, 1.2); n.ty = n.sy + rnd(-0.8, 0.8); }
    if (n.tx !== undefined) { var dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy); if (d > 0.1) { moveBody(G.map, n, dx / d * 1.2 * dt, dy / d * 1.2 * dt, 0.3); n.step += dt * 10; n.dir = dx > 0 ? 1 : -1; } else n.tx = undefined; }
  });
}

/* ---------------- main update ---------------- */
TR.update = function (dt) {
  var p = G.p, m = G.map; G.time += dt; G.now += dt; p.played += dt;
  musicTick();
  if (TR.adv) TR.adv.tick(dt);
  if (!p.dead) {
    var mx = 0, my = 0, K = G.keys;
    if (K.ArrowLeft || K.a || K.A) mx -= 1; if (K.ArrowRight || K.d || K.D) mx += 1; if (K.ArrowUp || K.w || K.W) my -= 1; if (K.ArrowDown || K.s || K.S) my += 1;
    if (G.joy.x || G.joy.y) { mx = G.joy.x; my = G.joy.y; }
    G.keyMoved = !!(mx || my);
    if (G.keyMoved) { p.path = null; p.engage = null; if (p.act && p.act.kind === 'recall') msg('You moved, so the return was broken.', 'warn'); if (p.act && p.act.kind === 'meditate') msg('You stop meditating.', 'info'); if (p.act && p.act.kind !== 'bandage') p.act = null; }
    // follow a path or chase a target
    if (!G.keyMoved && p.engage) {
      var e = p.engage; if (e.hp <= 0 || !G.map.mobs.includes(e)) p.engage = null;
      else if (!tryAttack(e)) {
        p.pathT = (p.pathT || 0) - dt;
        if (!p.path || p.pathT <= 0) { p.path = TR.findPath(m, p.x, p.y, e.x, e.y, 30, 0); p.pathT = 0.4; if (p.path && p.path.length) p.path.pop(); }
        if (!p.path || !p.path.length) { var dd = dist(p, e); mx = (e.x - p.x) / dd; my = (e.y - p.y) / dd; }
      }
    }
    if (!G.keyMoved && p.path && p.path.length && !(mx || my)) {
      var n0 = p.path[0], nd = Math.hypot(n0.x - p.x, n0.y - p.y);
      if (nd < 0.15) { p.path.shift(); if (!p.path.length) { p.path = null; if (p.onArrive) { var f = p.onArrive; p.onArrive = null; f(); } } }
      else { mx = (n0.x - p.x) / nd; my = (n0.y - p.y) / nd; }
    }
    var len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
    if (mx || my) {
      var spd = 4.3 * (TR.TILE[TR.tileAt(m, Math.floor(p.x), Math.floor(p.y))].slow || 1) * (TR.TILE[TR.tileAt(m, Math.floor(p.x), Math.floor(p.y))].fast || 1);
      var wt = TR.packWeight(), mw = TR.maxWeight();
      if (wt > mw * 1.5) { spd *= 0.25; if (!G.heavyWarn || G.now - G.heavyWarn > 6) { msg('Your pack is far too heavy, so you can barely move. Drop or bank something.', 'warn'); G.heavyWarn = G.now; } }
      else if (wt > mw) { spd *= 0.55; if (!G.heavyWarn || G.now - G.heavyWarn > 12) { msg('Your pack is heavy, so you walk slowly.', 'warn'); G.heavyWarn = G.now; } }
      if (p.slowT > G.now) spd *= 0.6;
      if (TR.adv) spd *= TR.adv.speedMult();
      if (moveBody(m, p, mx * spd * dt, my * spd * dt, 0.3)) { p.step += dt * 12; p.dustT = (p.dustT || 0) - dt; if (p.dustT <= 0) { p.dustT = 0.22; TR.dustAt && TR.dustAt(p.x, p.y); } } else if (p.path) { p.path = null; }
      if (Math.abs(mx) > 0.2) p.dir = mx > 0 ? 1 : -1;
      p.back = my < -0.5 && Math.abs(mx) < 0.5; p.faceY = Math.abs(my) > 0.5 && Math.abs(mx) < 0.5 ? Math.sign(my) : 0;
      if (p.act && p.act.kind !== 'bandage') p.act = null;
    }
    // actions
    if (p.act && G.now >= p.act.until) { var a = p.act; p.act = null; if (a.kind === 'bandage') finishBandage(); else if (a.kind === 'recall') finishRecall(a); else if (a.kind === 'tame') TR.finishTame(a); else if (a.kind === 'dig') TR.finishDig(a); else finishGather(a); }
    if (G.map !== m) return;
    p.atkCd = (p.atkCd || 0) - dt; p.swing = Math.max(0, (p.swing || 0) - dt * 4); p.hurtT = Math.max(0, (p.hurtT || 0) - dt * 2);
    // regen
    var inCombat = G.now - (p.lastHit || -99) < 5;
    p.hp = Math.min(TR.maxHp(), p.hp + dt * (0.12 + eqMods('regen') * 0.25 + (inCombat ? 0 : 0.35) + TR.skill('healing') / 600));
    p.mana = Math.min(TR.maxMana(), p.mana + dt * TR.manaRegen());
    // meditation: skill gains while mana is filling, glow while meditating
    if (p.mana < TR.maxMana() - 0.01) {
      p.medT = (p.medT || 0) - dt;
      if (p.medT <= 0) { var medOn = p.act && p.act.kind === 'meditate'; p.medT = medOn ? 4 : 14; TR.gain('meditation', 20 + (1 - p.mana / TR.maxMana()) * 60, medOn); }
    }
    if (p.act && p.act.kind === 'meditate') {
      p.medFx = (p.medFx || 0) - dt; if (p.medFx <= 0) { p.medFx = 0.5; sparks(p.x, p.y - 0.7, '#9cc8ff', 2); }
      if (p.mana >= TR.maxMana() - 0.01) { p.act = null; msg('Your mind is clear and your mana is full.', 'info'); }
    }
    p.stam = Math.min(TR.maxStam(), p.stam + dt * 2.5);
    if (p.food && p.food.until > G.now) { p.hp = Math.min(TR.maxHp(), p.hp + p.food.rate * dt); p.mana = Math.min(TR.maxMana(), p.mana + p.food.mana * dt); }
    if (p.poisonT > G.now) { p.pTick = (p.pTick || 0) - dt; if (p.pTick <= 0) { p.pTick = 1.5; p.hp -= p.poisonDmg; floatText(p.x, p.y - 1, '-' + p.poisonDmg, '#9bff5a'); if (p.hp <= 0) die(); } }
    // tile change: explore, region, stairs
    var ti = Math.floor(p.y) * m.w + Math.floor(p.x);
    if (ti !== G.lastTile) {
      G.lastTile = ti; explore();
      if (m.kind === 'world') {
        var b = m.b[ti], tw = TR.townAt ? TR.townAt(p.x, p.y) : null, tc = TR.TOWN; if (!TR.townAt) tw = p.x > tc.x && p.x < tc.x + tc.w && p.y > tc.y && p.y < tc.y + tc.h ? { name: TR.REGION_NAME[9] } : null;
        G.inTown = !!tw; G.town = tw; if (tw && TR.frontier) TR.frontier.visit(tw);
        var rn = tw ? tw.name : TR.REGION_NAME[b];
        if (rn !== G.region) { G.region = rn; if (TR.ui) TR.ui.region(rn); }
      } else { var sf2 = m.safe; G.inTown = !!(sf2 && p.x >= sf2.x && p.x < sf2.x + sf2.w && p.y >= sf2.y && p.y < sf2.y + sf2.h); G.town = null; var rn2 = G.inTown && m.under ? 'Lanternhold' : m.dun.name; if (G.region !== rn2) { G.region = rn2; TR.ui && TR.ui.region(rn2 + (m.dun.noFloors ? '' : ' · floor ' + m.floor)); } }
      if (TR.TILE[m.t[ti]].lava) { hurtPlayer(10, { M: { name: 'lava', sk: 0 } }, true); }
    }
    // auto-loot corpses you walk next to
    if (G.opts.autoloot) { var px = Math.floor(p.x), py = Math.floor(p.y); for (var yy = py - 1; yy <= py + 1; yy++) for (var xx = px - 1; xx <= px + 1; xx++) { var k2 = yy * m.w + xx, o = m.objs[k2]; if (o && (o.k === 'corpse' || o.k === 'lostpack')) lootObj(o, k2); } }
  }
  // objects that expire or regrow
  G.objT = (G.objT || 0) - dt;
  if (G.objT <= 0) { G.objT = 1; if (TR.checkDigs) TR.checkDigs(); Object.keys(m.objs).forEach(function (k) { var o = m.objs[k]; if (o.until && G.now > o.until) delete m.objs[k]; if (o.k === 'plant' && o.empty && G.now > o.regrow) o.empty = 0; }); }
  updateMobs(dt); updateNpcs(dt); worldSpawns(dt);
  // projectiles
  for (var i = G.proj.length - 1; i >= 0; i--) {
    var q = G.proj[i]; q.life -= dt; var tg = q.tx;
    if (q.life <= 0 || (tg.remote === undefined && tg.hp !== undefined && tg !== p && tg.hp <= 0) || (tg === p && p.dead) || (tg.remote !== undefined && (tg.dead || !TR.net.on || !TR.net.remotes[tg.id]))) { G.proj.splice(i, 1); continue; }
    var dx = tg.x - q.x, dy = (tg.y - 0.3) - q.y, d2 = Math.hypot(dx, dy), step = q.sp * dt;
    if (d2 <= step + 0.2) {
      G.proj.splice(i, 1);
      if (q.kind === 'arrow') { G.curAmmo = q.am; resolveHit(tg, q.w); G.curAmmo = null; }
      else if (q.kind === 'spell') { sparks(tg.x, tg.y - 0.3, q.c, q.big ? 16 : 7); var sdm = Math.max(1, Math.round(q.dmg * (1 - tg.M.arm * (tg.discordUntil > Date.now() ? 0.6 : 1) / (tg.M.arm + 120)))); dmgMob(tg, sdm, p, q.dark ? '#d0b0ff' : '#bfe8ff'); if (q.drain && TR.healP) TR.healP(Math.max(1, Math.round(sdm * q.drain))); if (q.slow) tg.slowT = 4; if (q.poison) tg.poisonT = 6; }
      else if (q.kind === 'mob' && tg.remote !== undefined) { q.from.rangedHit = 1; TR.net.hurt(tg, q.from, false, q.dmg); q.from.rangedHit = 0; sparks(tg.x, tg.y - 0.3, q.c, 6); }
      else if (q.kind === 'mob') { var def = TR.skill('defense'), M = q.from.M; TR.gain('defense', M.sk, false); if (Math.random() < clamp(0.6 + (M.sk - def) / 250, 0.15, 0.95)) hurtPlayer(q.dmg, q.from); else floatText(p.x, p.y - 1, 'dodge', '#cde'); sparks(p.x, p.y - 0.3, q.c, 6); }
      continue;
    }
    q.x += dx / d2 * step; q.y += dy / d2 * step;
    if (TR.solidAt(m, Math.floor(q.x), Math.floor(q.y + 0.3)) && TR.TILE[TR.tileAt(m, Math.floor(q.x), Math.floor(q.y + 0.3))].solid && !TR.TILE[TR.tileAt(m, Math.floor(q.x), Math.floor(q.y + 0.3))].water) { sparks(q.x, q.y, q.c, 3); G.proj.splice(i, 1); }
  }
  for (i = G.fx.length - 1; i >= 0; i--) { var f2 = G.fx[i]; f2.life -= dt; if (f2.k === 'pt') { f2.x += f2.vx * dt; f2.y += f2.vy * dt; f2.vy += 6 * dt; } else if (f2.k === 'txt') f2.y -= dt * 0.9; else if (f2.k === 'dust') f2.y -= dt * 0.3; if (f2.life <= 0) G.fx.splice(i, 1); }
  // autosave
  G.saveT = (G.saveT || 0) + dt; if (G.saveT > 15) { G.saveT = 0; save(); }
};

/* ---------------- saving ---------------- */
function b64(u8) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
function unb64(s, n) { var b = atob(s), u = new Uint8Array(n || b.length); for (var i = 0; i < b.length && i < u.length; i++) u[i] = b.charCodeAt(i); return u; }
function save() {
  if (!G.p || G.noSave) return;
  if (TR.savePets && G.map) TR.savePets();
  try {
    var p = G.p, o = JSON.parse(JSON.stringify(p, function (k, v) { return k === 'explored' || k === 'path' || k === 'engage' || k === 'act' || k === 'onArrive' ? undefined : v; }));
    o.explored = {}; for (var id in p.explored) o.explored[id] = b64(p.explored[id]);
    o.x = p.x; o.y = p.y; o.savedAt = Date.now(); if (p.dead) o.hp = 0;
    // items offered to a friend and not yet taken stay yours if the page closes
    if (TR.net && TR.net.escrow) TR.net.escrow().forEach(function (it) { o.pack.push(JSON.parse(JSON.stringify(it))); });
    if (TR.ex && TR.ex.escrow) TR.ex.escrow().forEach(function (it) { o.pack.push(JSON.parse(JSON.stringify(it))); });
    // timers count from when the page opened, so keep buffs as time left and drop the rest
    o.buffs = {}; for (var bk in p.buffs) { var left = p.buffs[bk] - G.now; if (left > 0) o.buffs[bk] = { left: left }; }
    ['castCd', 'potCd', 'lastHit', 'slowT', 'poisonT', 'food', 'medT', 'medFx', 'atkCd', 'pTick'].forEach(function (k2) { delete o[k2]; });
    // remember open chests / boss timers are not saved (they reset)
    localStorage.setItem(SAVE_KEY, JSON.stringify(o));
    G.lastSaved = Date.now();
  } catch (e) { if (!G.saveWarned) { G.saveWarned = 1; msg('This browser will not let the game save. Your progress lasts only while this page is open.', 'warn'); } }
}
TR.save = save;
TR.hasSave = function () { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } };
TR.savedInfo = function (n) { try { var o = JSON.parse(localStorage.getItem(n ? slotKey(n) : SAVE_KEY)); return o ? { name: o.name, total: Object.keys(o.skills).reduce(function (s, k) { return s + o.skills[k]; }, 0), hc: !!o.hardcore, hcDead: !!o.hcDead, look: o.look, at: o.savedAt || 0 } : null; } catch (e) { return null; } };
TR.deleteSave = function (n) { try { localStorage.removeItem(n ? slotKey(n) : SAVE_KEY); } catch (e) {} };
TR.load = function () {
  try {
    var o = JSON.parse(localStorage.getItem(SAVE_KEY)); if (!o) return null;
    var ex = {}; for (var id in o.explored) ex[id] = unb64(o.explored[id]); o.explored = ex;
    // exactly one Wayfarer's Stone, kept in the pack
    var isStone = function (it) { return it && it.id === 'waystone'; };
    o.bank = (o.bank || []).filter(function (it) { return !isStone(it); });
    if (o.home) { if (o.home.chest) o.home.chest = o.home.chest.filter(function (it) { return !isStone(it); }); if (o.home.disp) o.home.disp = o.home.disp.map(function (it) { return isStone(it) ? null : it; }); }
    o.pack = o.pack.filter(function (it, i, a) { return !isStone(it) || a.findIndex(isStone) === i; });
    var st0 = o.pack.filter(isStone)[0]; if (st0) st0.n = 1; else o.pack.push({ id: 'waystone', n: 1 });
    var bf = {}; for (var bk in (o.buffs || {})) { var bv = o.buffs[bk]; if (bv && typeof bv === 'object' && bv.left > 0) bf[bk] = G.now + Math.min(bv.left, 600); } o.buffs = bf;
    o.sailing = false; o.hidden = false; o.castCd = 0; o.potCd = 0; o.lastHit = -99; o.slowT = 0; o.poisonT = 0; o.food = null; o.medT = 0; o.atkCd = 0;
    o.dead = false; o.pets = o.pets || []; o.tq = o.tq || {}; o.home = o.home || null; o.buffs = o.buffs || {}; o.lost = o.lost || null; o.base0 = o.base0 || {}; o.bossKills = o.bossKills || {};
    TR.SKILLS.forEach(function (s) { if (o.skills[s.id] === undefined) o.skills[s.id] = 0; if (o.locks[s.id] === undefined) o.locks[s.id] = 0; });
    return o;
  } catch (e) { return null; }
};
function saveOpts() { try { localStorage.setItem(OPT_KEY, JSON.stringify(G.opts)); } catch (e) {} }
TR.saveOpts = saveOpts;
try { var oo = JSON.parse(localStorage.getItem(OPT_KEY)); if (oo) for (var k in oo) G.opts[k] = oo[k]; } catch (e) {}

TR.start = function (p) {
  G.p = p; G.now = 0;
  placeNpcs();
  var id = p.mapId || 'world', m = TR.getMap(id);
  var x = p.x, y = p.y;
  if (x === undefined) { x = m.start.x; y = m.start.y; } else if (TR.solidAt(m, Math.floor(x), Math.floor(y))) { var cs0 = m.kind === 'world' ? TR.clearSpot(m, x, y, 20) : null; if (cs0) { x = cs0.x; y = cs0.y; } else { x = m.start.x; y = m.start.y; } }
  if (m.kind !== 'world') { x = m.start.x; y = m.start.y; }
  p.hpSaved = p.hp; p.hp = p.hp > 0 ? Math.min(p.hp, TR.maxHp()) : TR.maxHp(); p.mana = p.mana >= 0 ? p.mana : TR.maxMana(); p.stam = p.stam >= 0 ? p.stam : TR.maxStam();
  var wasDead = !(p.hpSaved > 0) && p.hpSaved !== undefined; delete p.hpSaved;
  if (p.lost) placeLost();
  if (TR.restoreDigs) TR.restoreDigs();
  TR.enterMap(id, x, y);
  if (wasDead) { p.hp = 0; TR.respawn(); }
  save();
};
})();

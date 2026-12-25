/* Thistlereach: world bosses, guilds, friendly duels, the Frostfair winter festival and market stalls.
   All names, creatures and places are made up for this game.
   Guild banks and market stalls keep their things in the game's Firebase database, in the same
   message boxes that playing with friends uses, so the database rules don't need to change. */
(function () {
'use strict';
var TR = window.TR, G = TR.G, I = TR.ITEMS, M = TR.MONSTERS, X = TR.ex;
var S = TR.soc = {};
function msg(t, k) { TR.msg(t, k || 'info'); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function item(id, o) { o.id = id; I[id] = o; }
function mon(id, o) { o.id = id; M[id] = o; }
function net() { return TR.net; }
function remote(id) { return TR.net && TR.net.remotes[id]; }
function dirty() { if (TR.ui) { TR.ui.dirty(); if (TR.ui.isOpen && TR.ui.isOpen()) TR.ui.render(); } }
function clean(s, n) { return String(s == null ? '' : s).replace(/[^A-Za-z0-9 '\-]/g, '').replace(/\s+/g, ' ').slice(0, n || 16).trim(); }
function rid(n) { var A = 'abcdefghijkmnpqrstuvwxyz23456789', s = ''; for (var i = 0; i < (n || 10); i++) s += A[Math.floor(Math.random() * A.length)]; return s; }
function ago(ts) { var s = Math.max(0, (Date.now() - ts) / 1000); return s < 90 ? 'just now' : s < 5400 ? Math.round(s / 60) + ' min ago' : s < 129600 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' days ago'; }
function cid() { var p = G.p; if (!p.cid) p.cid = 'c' + rid(11); return p.cid; }
function noop() {}

/* ================= the game's database (only when play with friends uses Firebase) ================= */
S.online = function () { return !!TR.fbURL; };
var kSeq = 0, kLast = 0;
function key() { var t = Date.now(); if (t === kLast) kSeq++; else { kSeq = 0; kLast = t; } return ('00000000' + t.toString(36)).slice(-9) + ('000' + kSeq.toString(36)).slice(-3) + rid(4); }
function req(method, path, body) {
  return fetch(TR.fbURL + '/tr/in/' + path + '.json', { method: method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store' })
    .then(function (r) { if (r.status === 401 || r.status === 403) { var e = new Error('denied'); e.denied = 1; throw e; } if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
}
function entry(f, k, m) { return { f: clean(f, 30) || 'x', k: k, m: JSON.stringify(m) }; }
function parse(e) { try { return e && typeof e.m === 'string' ? JSON.parse(e.m) : null; } catch (x) { return null; } }
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
// so two people can't take the same thing at the same moment: both write a claim, the earliest claim wins
function claim(h) {
  var me = key();
  return req('PUT', 'cl-' + h + '/' + me, { f: cid(), k: 'c' }).then(function () { return wait(600); }).then(function () { return req('GET', 'cl-' + h); }).then(function (all) {
    var ks = Object.keys(all || {}).sort(), win = ks[0] === me;
    if (win) setTimeout(function () { req('DELETE', 'cl-' + h).catch(noop); }, 8000); else req('DELETE', 'cl-' + h + '/' + me).catch(noop);
    return win;
  });
}
function readItem(it) { return TR.net && TR.net.readItem ? TR.net.readItem(it) : null; }
function sellable(it) { return it && !(it.id && I[it.id] && (I[it.id].t === 'quest' || I[it.id].bound)); }
function netErr(e) { return e && e.denied ? 'The game\'s database turned that away.' : 'I couldn\'t reach the game\'s database just now. Check the internet connection and try again.'; }

/* small yes/no box for invites and challenges */
var askBox = null, askCur = null;
function ask(text, yesLabel, onYes, onNo) {
  if (askCur) { onNo && onNo(true); return; }
  if (!askBox) { askBox = document.createElement('div'); askBox.id = 'socAsk'; askBox.setAttribute('role', 'alertdialog'); askBox.style.cssText = 'position:fixed;z-index:6;left:50%;top:22%;transform:translateX(-50%);width:min(380px,92vw);background:#1f1a14f2;border:2px solid #f2b632;border-radius:14px;padding:12px 14px;box-shadow:0 8px 30px #000a;text-align:center'; document.body.appendChild(askBox); }
  askCur = { yes: onYes, no: onNo, until: Date.now() + 30000 };
  askBox.innerHTML = '<p style="margin:0 0 8px"></p><div class="row" style="justify-content:center"><button data-a="1"></button><button class="g" data-a="0">No thanks</button></div>';
  askBox.querySelector('p').textContent = text; askBox.querySelector('button').textContent = yesLabel; askBox.hidden = false; TR.sfx && TR.sfx('coin');
  askBox.querySelectorAll('button').forEach(function (b) { b.onclick = function () { answer(b.dataset.a === '1'); }; });
}
S.ask = function (t, y, a, b) { ask(t, y, a, b); };
function answer(yes) { var a = askCur; if (!a) return; askCur = null; askBox.hidden = true; if (yes) a.yes && a.yes(); else a.no && a.no(false); }
setInterval(function () { if (askCur && Date.now() > askCur.until) answer(false); }, 1000);

/* ================= titles ================= */
X.addTitle({ id: 'stormbreaker', name: 'Stormbreaker', how: 'Help defeat a world boss', ok: function (p) { return (p.wbKills || 0) >= 1; } });
X.addTitle({ id: 'worldwarden', name: 'Warden of the Wilds', how: 'Help defeat 4 world bosses', ok: function (p) { return (p.wbKills || 0) >= 4; } });
X.addTitle({ id: 'duelist', name: 'Duelist', how: 'Win 5 friendly duels', ok: function (p) { return (p.duelWins || 0) >= 5; } });
X.addTitle({ id: 'merchant', name: 'Merchant', how: 'Sell 10 things from your market stall', ok: function (p) { return (p.stallSold || 0) >= 10; } });
X.addTitle({ id: 'frostfair', name: 'Frostfair Hero', how: 'Finish the Frostfair quests', ok: function (p) { return !!(p.festDone && p.festDone.length); } });

/* ================= world bosses ================= */
item('wbcache', { name: 'Stormcache', t: 'use', icon: '🎁', w: 0.5, v: 200, d: 'A reward chest from a world boss. Use it to open it.' });
TR.UNIQUES.u_thornhide = { base: 'kiteshield', mat: 'titanium', name: 'Thornhide Bulwark', mods: { armp: 35, hp: 30, regen: 2 }, d: 'Bristles still stick out of the rim.' };
TR.UNIQUES.u_sandmaw = { base: 'dagger', mat: 'titanium', name: 'Sandmaw Stinger', mods: { dmgp: 30, spdp: 15, poison: 1, dex: 8 }, d: 'Its strikes can poison.' };
TR.UNIQUES.u_galewing = { base: 'longbow', mat: 'ironwood', name: 'Galewing Longbow', mods: { dmgp: 30, dex: 10, spdp: 10 }, d: 'Strung with a storm-grey feather.' };
TR.UNIQUES.u_colossus = { base: 'amulet', mat: null, name: 'Heart of the Cairn', mods: { str: 12, hp: 40, armp: 15 }, d: 'A warm stone that hums softly.' };
mon('wb_thornhide', { boss: 1, wb: 1, unique: 'u_thornhide', tier: 4, name: 'Old Thornhide', hp: 2600, dmg: [16, 28], arm: 18, sk: 80, spd: 2.3, atk: 2.2, ag: 10, slam: 1, summon: 'boar', loot: [['hide', 1, 4, 8], ['gem_ruby', 0.5, 1, 2]], gold: [150, 300], shape: 'boar', c1: '#5a3a24', c2: '#e8dcc0', size: 2.4 });
mon('wb_sandmaw', { boss: 1, wb: 1, unique: 'u_sandmaw', tier: 5, name: 'Sandmaw the Devourer', hp: 3200, dmg: [18, 30], arm: 22, sk: 86, spd: 2.4, atk: 2.1, ag: 10, poison: 0.5, summon: 'scorpion', loot: [['gem_sapphire', 0.6, 1, 2]], gold: [180, 340], shape: 'scorpion', c1: '#b07a2a', c2: '#3a2010', size: 2.4 });
mon('wb_galewing', { boss: 1, wb: 1, unique: 'u_galewing', tier: 5, name: 'Galewing, Queen of Storms', hp: 2900, dmg: [17, 29], arm: 16, sk: 86, spd: 2.8, atk: 2.2, ag: 11, rng: 7, bolt: '#bfe8ff', summon: 'harpy', loot: [['feather', 1, 10, 20], ['gem_amethyst', 0.6, 1, 2]], gold: [180, 340], shape: 'harpy', c1: '#6a7a9a', c2: '#e8f2ff', size: 2.2 });
mon('wb_colossus', { boss: 1, wb: 1, unique: 'u_colossus', tier: 5, name: 'The Cairn Colossus', hp: 3600, dmg: [20, 32], arm: 26, sk: 88, spd: 1.9, atk: 2.5, ag: 9, slam: 1, summon: 'cairn', loot: [['gem_ruby', 0.6, 1, 2], ['gem_sapphire', 0.4, 1, 1]], gold: [200, 360], shape: 'golem', c1: '#7a7a6a', c2: '#9bffc8', size: 2.5 });
var WB = [{ id: 'wb_thornhide', town: 'thistle', dir: 0 }, { id: 'wb_galewing', town: 'amber', dir: 0 }, { id: 'wb_sandmaw', town: 'dunmere', dir: 0 }, { id: 'wb_colossus', town: 'greyfell', dir: 0 }];
var SLOT = 30 * 60000, LIVE = 15 * 60000;
S.wbNow = function () {
  var t = Date.now() + (S.clockShift || 0), s = Math.floor(t / SLOT), off = t - s * SLOT, i = ((s % 4) + 4) % 4;
  return { slot: s, live: off < LIVE, soon: off > SLOT - 2 * 60000, left: LIVE - off, next: SLOT - off, def: WB[i], nextDef: WB[(i + 1) % 4] };
};
function townOf(m, id) { return (m.towns || []).filter(function (q) { return q.id === id; })[0]; }
function land(m, x, y) {
  x = Math.floor(x); y = Math.floor(y); if (x < 4 || y < 4 || x >= m.w - 4 || y >= m.h - 4) return false;
  var i = y * m.w + x, t = m.t[i], T = TR.TILE[t];
  if (m.b[i] === TR.B.TOWN || m.b[i] === TR.B.SEA || !T || T.solid || T.water || m.objs[i]) return false;
  return true;
}
var spots = {};
function spotFor(town, skip) {
  var k = town + ':' + (skip || 0); if (spots[k]) return spots[k];
  var m = TR.getMap('world'), t = townOf(m, town); if (!t) return null;
  var cx = t.x + t.w / 2, cy = t.y + t.h / 2, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]], found = 0;
  for (var di = 0; di < dirs.length; di++) for (var d = 30; d <= 44; d += 2) {
    var x = Math.floor(cx + dirs[di][0] * d), y = Math.floor(cy + dirs[di][1] * d);
    if (land(m, x, y) && land(m, x + 1, y) && land(m, x, y + 1) && land(m, x - 1, y) && land(m, x, y - 1)) { if (found++ === (skip || 0)) { spots[k] = { x: x + 0.5, y: y + 0.5, town: t.name }; return spots[k]; } break; }
  }
  return null;
}
S.wbSpot = function (def) { return spotFor(def.town, 0); };
function wbAlive(m) { for (var i = 0; i < m.mobs.length; i++) { var e = m.mobs[i]; if (e.M && e.M.wb && e.hp > 0) return e; } return null; }
function playersNear(x, y, r) { var n = 0, p = G.p; if (!p.dead && Math.hypot(p.x - x, p.y - y) < r) n++; if (TR.net && TR.net.on) TR.net.remotesOn('world').forEach(function (q) { if (!q.dead && Math.hypot(q.x - x, q.y - y) < r) n++; }); return n; }
function iRun() { return !TR.net || !TR.net.on || TR.net.own; }
var announced = {};
function wbTick() {
  if (!G.p || !G.map) return;
  var w = S.wbNow(), m = G.map;
  if (w.soon && !announced['s' + (w.slot + 1)]) { announced['s' + (w.slot + 1)] = 1; var sp0 = S.wbSpot(w.nextDef); if (sp0) msg('The ground trembles. In about 2 minutes, ' + M[w.nextDef.id].name + ' will rise near ' + sp0.town + '.', 'warn'); }
  if (w.live && !announced['l' + w.slot] && G.wbDead !== w.slot) { announced['l' + w.slot] = 1; var sp1 = S.wbSpot(w.def); if (sp1) { msg('World boss: ' + M[w.def.id].name + ' has risen near ' + sp1.town + '! It\'s marked on your map with ⚡. It is very strong, so bring friends.', 'quest'); TR.ui && TR.ui.toast(M[w.def.id].name + ' has risen near ' + sp1.town + '!'); } }
  if (m.kind !== 'world' || !iRun()) return;
  var e = wbAlive(m);
  if (e && !e.net && (!w.live || e.id !== w.def.id)) {
    G.fx.push({ k: 'puff', x: e.x, y: e.y, c: '#c9b8ff', life: 0.8, max: 0.8, r0: 6 }); m.mobs.splice(m.mobs.indexOf(e), 1); if (G.target === e) G.target = null;
    if (Math.hypot(e.x - G.p.x, e.y - G.p.y) < 30) msg(e.M.name + ' sinks back into the ground. It will return another time.', 'info'); return;
  }
  // more friends arrive: the boss grows tougher to match (never weaker)
  if (e && !e.net && w.live) { var want = Math.round(e.M.hp * (1 + 0.5 * (Math.max(1, playersNear(e.x, e.y, 40)) - 1))); if (want > e.max) { e.hp += want - e.max; e.max = want; } }
  if (!w.live || e || G.wbDead === w.slot) return;
  var sp = S.wbSpot(w.def); if (!sp) return;
  var n = playersNear(sp.x, sp.y, 40); if (!n) return;
  var b = TR.spawnMob(m, w.def.id, sp.x, sp.y), Mo = M[w.def.id];
  b.max = b.hp = Math.round(Mo.hp * (1 + 0.5 * (Math.max(1, playersNear(sp.x, sp.y, 40)) - 1))); b.wbSlot = w.slot;
}
setInterval(wbTick, 1000);
S.mapMarks = function (m, label, leg) {
  if (m.kind !== 'world') return; var w = S.wbNow();
  if (w.live && G.wbDead !== w.slot) { var sp = S.wbSpot(w.def); if (sp) { label(sp.x, sp.y, '⚡ ' + M[w.def.id].name, '#ffb3a8'); leg.push('⚡ World boss: ' + M[w.def.id].name + ', for about ' + Math.max(1, Math.round(w.left / 60000)) + ' more minutes.'); } }
  else { var sp2 = S.wbSpot(w.nextDef); leg.push('⚡ Next world boss: ' + M[w.nextDef.id].name + (sp2 ? ' near ' + sp2.town : '') + ' in about ' + Math.max(1, Math.round(w.next / 60000)) + ' minutes.'); }
  if (S.fest() && gsSpot()) { var g = gsSpot(); label(g.x, g.y, '❄️ Grumblesnow', '#cfefff'); }
};
function openCache(it) {
  var p = G.p; TR.take('wbcache', 1);
  var gold = TR.rint(150, 300), got = [TR.randomGear(5, 2)];
  if (Math.random() < 0.5) got.push({ id: ['gem_ruby', 'gem_sapphire', 'gem_amethyst'][TR.rint(0, 2)], n: TR.rint(1, 2) });
  if (Math.random() < 0.15) { var U = TR.UNIQUES[M[WB[TR.rint(0, 3)].id].unique]; got.push(TR.mkGear(U.base, U.mat, { name: U.name, mods: JSON.parse(JSON.stringify(U.mods)), rar: 3, d: U.d })); }
  p.gold += gold; got.forEach(function (g) { TR.addItem(p.pack, g); });
  msg('You open the Stormcache: ' + gold + ' gold, ' + got.map(function (g) { return TR.itemName(g); }).join(', ') + '.', 'loot'); TR.sfx && TR.sfx('coin'); TR.save(); dirty();
}

/* ================= Frostfair (winter festival) ================= */
S.fest = function () {
  if (S.festForce !== undefined) return S.festForce;
  var d = new Date(), m = d.getMonth(), day = d.getDate(); return (m === 11 && day >= 15) || (m === 0 && day <= 6);
};
(function () { var q = /[?&]fest=([01])/.exec(location.search); if (q && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) S.festForce = q[1] === '1'; })();
function season() { var d = new Date(); return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(); }
item('frost_cone', { name: 'Glimmer Pinecone', t: 'quest', icon: '🌰', w: 0.1, v: 0, stack: 1, d: 'A pinecone dusted with sparkling frost. Frostkeeper Edda wants ten of these.' });
item('fest_gift', { name: 'Frostfair Gift', t: 'quest', icon: '🎁', w: 0.2, v: 0, stack: 1, d: 'A wrapped gift from Frostkeeper Edda for a town healer.' });
item('hot_cocoa', { name: 'Hot Cocoa', t: 'food', icon: '☕', w: 0.2, v: 6, stack: 1, heal: 20, mana: 10, stam: 30, d: 'Warm and sweet. Heals 20 health and some mana over 10 seconds.' });
TR.SHOP.fest = ['hot_cocoa', 'cooked_meat', 'bandage', 'scroll_return'];
mon('grumblesnow', { fest: 1, name: 'Grumblesnow', hp: 520, dmg: [10, 18], arm: 10, sk: 60, spd: 2.3, atk: 2.0, ag: 8, slowHit: 1, loot: [['frost_pelt', 0.8, 1, 3]], gold: [40, 90], shape: 'troll', c1: '#eef6ff', c2: '#7ab8ff', size: 1.5, chest: 0.3 });
if (S.fest()) TR.NPCS.push({ id: 'edda', name: 'Frostkeeper Edda', role: 'fest', col: '#2a6aa8', hat: '#e84a4a', greet: 'Welcome to the Frostfair! Snow in the streets, lights on the trees, and a gift for anyone who lends me a hand.' });
var GIFT_TOWNS = [['thistle', 'Healer Wren in Thistlereach'], ['amber', 'the healer in Ambergate'], ['dunmere', 'the healer in Dunmere'], ['greyfell', 'the healer in Greyfell']];
function fq() { var p = G.p; if (!p.fest || p.fest.yr !== season()) p.fest = { yr: season(), step: 0, gifts: {} }; return p.fest; }
function festDone() { var p = G.p; return (p.festDone || []).indexOf(season()) >= 0; }
var FSTEPS = [
  null,
  { intro: 'The Frostfair trees need decorating, and the best ornaments are Glimmer Pinecones. Monsters out in the wild seem to pick them up. Could you bring me ten?', task: 'Bring Edda 10 Glimmer Pinecones from monsters.' },
  { intro: 'Wonderful! Now, every town healer gets a Frostfair gift. Here are four. Take one to the healer in Thistlereach, Ambergate, Dunmere and Greyfell.', task: 'Give a Frostfair Gift to the healer in each of the four towns.' },
  { intro: 'One last thing. The Grumblesnow has been stomping around outside town and scaring the deer. Could you send it packing? Friends are welcome to help.', task: 'Defeat the Grumblesnow outside Thistlereach (❄️ on your map).' }
];
function festHtml() {
  var p = G.p, q = fq(), h = '';
  if (!S.fest()) return '<p>The Frostfair is over for this year. See you next winter!</p>';
  if (festDone()) return '<p>“You\'re a true Frostfair Hero! Stay warm, and enjoy the lights.”</p><p class="mut small">You finished this year\'s Frostfair quests. Hot cocoa is under Treats.</p>';
  if (!q.step) return '<p>“The Frostfair runs until early January. Would you help me get the towns ready?”</p><p class="small">Three quests. The reward is a Frostfair Scarf, 300 gold and the title Frostfair Hero.</p><button data-act="festgo" data-fk="fg">I\'ll help</button>';
  var st = FSTEPS[q.step], have = 0, ready = false;
  if (q.step === 1) { have = TR.count ? TR.count('frost_cone') : countOf('frost_cone'); ready = have >= 10; }
  if (q.step === 2) { have = GIFT_TOWNS.filter(function (g) { return q.gifts[g[0]]; }).length; ready = have >= 4; }
  if (q.step === 3) ready = !!q.gsDone;
  h += '<p>“' + esc(st.intro) + '”</p><p class="small"><b>Quest ' + q.step + ' of 3:</b> ' + esc(st.task) + (q.step === 1 ? ' (' + Math.min(10, have) + ' / 10)' : q.step === 2 ? ' (' + have + ' / 4)' : '') + '</p>';
  if (q.step === 2) h += '<ul class="small">' + GIFT_TOWNS.map(function (g) { return '<li>' + (q.gifts[g[0]] ? '✅ ' : '⬜ ') + esc(g[1]) + '</li>'; }).join('') + '</ul>' + (countOf('fest_gift') < 4 - have ? '<button class="sm g" data-act="festgifts" data-fk="fgg">I need more gifts</button>' : '');
  h += '<button data-act="festturn" data-fk="ft"' + (ready ? '' : ' disabled') + '>' + (ready ? 'Turn it in' : 'Not done yet') + '</button>';
  return h;
}
function countOf(id) { var n = 0; G.p.pack.forEach(function (x) { if (x.id === id) n += x.n || 1; }); return n; }
function festAct(a) {
  var p = G.p, q = fq();
  if (a === 'festgo' && !q.step) { q.step = 1; msg('Quest: bring Frostkeeper Edda 10 Glimmer Pinecones from monsters.', 'quest'); }
  else if (a === 'festgifts' && q.step === 2) { var need = 4 - GIFT_TOWNS.filter(function (g) { return q.gifts[g[0]]; }).length - countOf('fest_gift'); if (need > 0) TR.addItem(p.pack, { id: 'fest_gift', n: need }); }
  else if (a === 'festturn') {
    if (q.step === 1 && countOf('fest_gift') >= 0 && countOf('frost_cone') >= 10) { TR.take('frost_cone', 10); q.step = 2; TR.addItem(p.pack, { id: 'fest_gift', n: 4 }); msg('Edda gives you 4 Frostfair Gifts. Take one to the healer in each town.', 'quest'); }
    else if (q.step === 2 && GIFT_TOWNS.every(function (g) { return q.gifts[g[0]]; })) { q.step = 3; msg('Quest: defeat the Grumblesnow outside Thistlereach. It\'s marked ❄️ on your map.', 'quest'); }
    else if (q.step === 3 && q.gsDone) {
      p.festDone = (p.festDone || []).concat([season()]); p.gold += 300;
      TR.addItem(p.pack, TR.mkGear('amulet', null, { name: 'Frostfair Scarf', mods: { hp: 15, regen: 2, int: 4 }, rar: 3, d: 'Knitted in blue and white for the Frostfair of ' + season() + '.' }));
      msg('Edda wraps a Frostfair Scarf around your neck and hands you 300 gold. You are a Frostfair Hero!', 'quest'); TR.ui && TR.ui.toast('Frostfair complete!'); TR.stinger && TR.stinger('victory');
    }
  }
  TR.save();
}
var gsNext = 0;
function gsSpot() { return spotFor('thistle', 2) || spotFor('thistle', 1); }
function gsTick() {
  if (!G.p || !G.map || G.map.kind !== 'world' || !S.fest() || !iRun()) return;
  var m = G.map, alive = m.mobs.some(function (e) { return e.id === 'grumblesnow' && e.hp > 0; });
  if (alive || Date.now() < gsNext) return;
  var sp = gsSpot(); if (!sp || !playersNear(sp.x, sp.y, 30)) return;
  TR.spawnMob(m, 'grumblesnow', sp.x, sp.y);
}
setInterval(gsTick, 1500);

/* ================= hooks into kills, loot, items and people ================= */
var baseKill = X.onKill;
X.onKill = function (id, mine) {
  baseKill(id, mine); var p = G.p, Mo = M[id]; if (!p || !Mo) return;
  if (Mo.wb) {
    var s = S.wbNow().slot; G.wbDead = s;
    if (p.wbGot !== s) { p.wbGot = s; p.wbKills = (p.wbKills || 0) + 1; TR.addItem(p.pack, { id: 'wbcache', n: 1 }); msg(Mo.name + ' is defeated! A Stormcache lands in your pack. Use it to open it.', 'quest'); TR.ui && TR.ui.toast('World boss defeated!'); TR.save(); }
  }
  if (id === 'grumblesnow') { gsNext = Date.now() + 120000; if (S.fest()) { var q = fq(); if (q.step === 3 && !q.gsDone) { q.gsDone = 1; msg('The Grumblesnow stomps off into the hills. Go tell Frostkeeper Edda!', 'quest'); TR.save(); } } }
};
var baseLoot = X.extraLoot;
X.extraLoot = function (e) {
  var out = baseLoot(e);
  if (S.fest() && G.p.fest && G.p.fest.step === 1 && e.M.ag !== 0 && !e.M.wb && Math.random() < 0.35) out.push({ id: 'frost_cone', n: 1 });
  return out;
};
var baseUse = TR.useItem;
TR.useItem = function (it) { if (it && it.id === 'wbcache') { openCache(it); return; } return baseUse.apply(this, arguments); };
var baseOpen = TR.ui.openNpc;
TR.ui.openNpc = function (def, tab) {
  if (def && def.role === 'healer' && S.fest() && G.p.fest && G.p.fest.step === 2) {
    var town = def.town || 'thistle', q = fq();
    if (!q.gifts[town] && countOf('fest_gift') > 0) { TR.take('fest_gift', 1); q.gifts[town] = 1; var n = GIFT_TOWNS.filter(function (g) { return q.gifts[g[0]]; }).length; msg(def.name + ' unwraps the Frostfair Gift and beams. (' + n + ' of 4 delivered)', 'quest'); TR.save(); }
  }
  return baseOpen.apply(this, arguments);
};
S.npcTab = function (tab, d) { if (tab === 'fest') return festHtml(); if (tab === 'guildp') return guildHtml(); return ''; };

/* ================= the world: festival trees, Edda and the market stall ================= */
function decorate(m) {
  if (m.socDone) return; m.socDone = true;
  var T = TR.T;
  function freeNear(cx, cy, r) {
    for (var rr = 0; rr <= r; rr++) for (var y = cy - rr; y <= cy + rr; y++) for (var x = cx - rr; x <= cx + rr; x++) {
      var i = y * m.w + x; if (m.t[i] !== T.COBBLE || m.objs[i] || TR.TILE[m.t[i]].solid) continue;
      var ok = true; for (var k in m.npcSpots) { var s = m.npcSpots[k]; if (Math.abs(s.x - 0.5 - x) < 1.5 && Math.abs(s.y - 0.5 - y) < 1.5) ok = false; } if (ok) return { x: x, y: y };
    }
    return null;
  }
  (m.towns || []).forEach(function (t) {
    var cx = Math.floor(t.x + t.w / 2), cy = Math.floor(t.y + t.h / 2);
    if (S.fest()) { var f = freeNear(cx, cy - 2, 5); if (f) m.objs[f.y * m.w + f.x] = { k: 'ftree', solid: 1, name: 'Frostfair tree' }; }
    if (t.id === 'thistle' && S.fest()) { var e = freeNear(cx + 2, cy + 2, 6); m.npcSpots.edda = e ? { x: e.x + 0.5, y: e.y + 0.5 } : { x: cx + 0.5, y: cy + 0.5 }; }
  });
  if (S.fest() && !m.npcSpots.edda) m.npcSpots.edda = { x: TR.TOWN.x + TR.TOWN.w / 2, y: TR.TOWN.y + TR.TOWN.h / 2 };
}
var baseMake = TR.makeWorld;
TR.makeWorld = function () { var m = baseMake(); decorate(m); return m; };
TR.HOME.ups.push({ id: 'stall', name: 'Market Stall', d: 'Sell things to friends from your home, even while you are away.', gold: 250, need: [['log_pine', 12], ['cloth', 4]] });
var baseHome = TR.applyHome;
TR.applyHome = function (m) {
  baseHome(m); var h = G.p && G.p.home; if (!h || !h.built || !h.up.stall || !m || m.kind !== 'world') return;
  var P = TR.PLOT; m.objs[(P.y + 3) * m.w + P.x + 1] = { k: 'stall', solid: 1, name: 'Market stall' }; if (TR.clearChunks) TR.clearChunks();
};
var baseDraw = TR.drawObj;
TR.drawObj = function (g, o, x, y, time) {
  var cx = x + 16;
  if (o.k === 'ftree') {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, y + 29, 13, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#5a3d24'; g.fillRect(cx - 3, y + 22, 6, 8);
    [[22, 14, 12], [12, 11, 12], [3, 8, 11]].forEach(function (c, i) { g.fillStyle = ['#1f5a36', '#256a3e', '#2c7a46'][i]; g.beginPath(); g.moveTo(cx, y + c[0] - c[2] - 4); g.lineTo(cx - c[1], y + c[0] + 2); g.lineTo(cx + c[1], y + c[0] + 2); g.fill(); g.fillStyle = '#f4fbff'; g.fillRect(cx - c[1] + 2, y + c[0], c[1] * 2 - 4, 2); });
    var cols = ['#ff5a5a', '#ffd34d', '#5ac8ff', '#9bff8a', '#ff8af0'];
    for (var i = 0; i < 9; i++) { var on = Math.sin(time * 3 + i * 1.7) > -0.2; g.fillStyle = on ? cols[i % 5] : '#444'; g.beginPath(); g.arc(cx - 9 + ((i * 7) % 18), y + 4 + i * 2.2, 1.6, 0, 7); g.fill(); }
    g.fillStyle = '#ffe680'; g.beginPath(); for (var s = 0; s < 10; s++) { var a = s * Math.PI / 5 - Math.PI / 2, r = s % 2 ? 2 : 5; g.lineTo(cx + Math.cos(a) * r, y - 6 + Math.sin(a) * r); } g.fill();
    return;
  }
  if (o.k === 'stall') {
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx, y + 29, 14, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#7a5530'; g.fillRect(x + 4, y + 6, 3, 23); g.fillRect(x + 25, y + 6, 3, 23); g.fillStyle = '#a0703f'; g.fillRect(x + 2, y + 17, 28, 9);
    for (var j = 0; j < 4; j++) { g.fillStyle = j % 2 ? '#f4ecd6' : '#c0392b'; g.fillRect(x + 1 + j * 7.5, y + 2, 7.5, 7); }
    g.fillStyle = '#e8c34a'; g.beginPath(); g.arc(x + 11, y + 15, 3, 0, 7); g.fill(); g.fillStyle = '#5ac8ff'; g.fillRect(x + 17, y + 12, 6, 5); return;
  }
  return baseDraw.apply(this, arguments);
};
var baseInteract = TR.interactObj;
TR.interactObj = function (o, k) {
  if (o.k === 'ftree') { msg(S.fest() ? 'The Frostfair tree twinkles with lights. Frostkeeper Edda in Thistlereach has quests for the festival.' : 'A tall evergreen.', 'info'); return; }
  if (o.k === 'stall') { TR.ui.open('stall'); return; }
  return baseInteract.apply(this, arguments);
};
// snow falls in the towns during the Frostfair (main.js asks)
S.townSnow = function () { return S.fest(); };

/* ================= guilds ================= */
var ADJ = ['Silver', 'Golden', 'Iron', 'Emerald', 'Crimson', 'Midnight', 'Thistle', 'Amber', 'Frost', 'Storm', 'Wild', 'Brave', 'Hidden', 'Ancient', 'Lucky', 'Swift'];
var NOUN = ['Foxes', 'Owls', 'Wolves', 'Lanterns', 'Oaks', 'Badgers', 'Ravens', 'Stags', 'Anvils', 'Comets', 'Rangers', 'Wanderers', 'Keepers', 'Guardians', 'Thistles', 'Hawks'];
var GUILD_COST = 500, gPick = [0, 0];
function gName(a, n) { return 'The ' + ADJ[a] + ' ' + NOUN[n]; }
function gTag(a, n) { return (ADJ[a].charAt(0) + NOUN[n].slice(0, 2)).toUpperCase(); }
function gValid(g) {
  if (!g || typeof g !== 'object' || typeof g.id !== 'string' || !/^g[a-z0-9]{8,12}$/.test(g.id) || typeof g.name !== 'string') return null;
  var mm = /^The (\w+) (\w+)$/.exec(g.name); if (!mm) return null; var a = ADJ.indexOf(mm[1]), n = NOUN.indexOf(mm[2]); if (a < 0 || n < 0) return null;
  return { id: g.id, name: gName(a, n), tag: gTag(a, n) };
}
S.guild = function () { return G.p && G.p.guild && gValid(G.p.guild) ? G.p.guild : null; };
var gCache = { roster: null, bank: null, at: 0, gid: '', busy: false, err: '' };
function gLoad(force) {
  var gd = S.guild(); if (!gd || !S.online()) return;
  if (gCache.busy || (!force && gCache.gid === gd.id && Date.now() - gCache.at < 15000)) return;
  gCache.busy = true; gCache.gid = gd.id;
  Promise.all([req('GET', 'gm-' + gd.id), req('GET', 'gb-' + gd.id)]).then(function (r) {
    gCache.roster = Object.keys(r[0] || {}).map(function (k) { var e = parse(r[0][k]) || {}; return { k: k, n: clean(r[0][k].f, 16) || 'Friend', ts: +e.ts || 0, me: k === cid() }; }).sort(function (a, b) { return b.ts - a.ts; });
    gCache.bank = Object.keys(r[1] || {}).map(function (k) { var it = readItem(parse(r[1][k])); return it ? { k: k, it: it, by: clean(r[1][k].f, 16) } : null; }).filter(Boolean);
    gCache.at = Date.now(); gCache.err = '';
  }).catch(function (e) { gCache.err = netErr(e); }).then(function () { gCache.busy = false; dirty(); });
}
function gBeat() { var gd = S.guild(); if (!gd || !S.online() || !G.p) return; req('PUT', 'gm-' + gd.id + '/' + cid(), entry(G.p.name, 'm', { ts: Date.now() })).catch(noop); }
setInterval(gBeat, 120000); setTimeout(gBeat, 5000);
function guildHtml() {
  var p = G.p, gd = S.guild(), h = '';
  if (!gd) {
    h += '<p>“A guild is a band of friends with a name, a tag beside every member\'s name and a shared bank chest here in the guild hall. Starting one costs ' + GUILD_COST + ' gold.”</p>';
    h += '<p class="small">Pick your guild\'s name:</p><div class="row"><button class="sm g" data-act="gpick" data-v="0,-1" aria-label="Previous word">◀</button><b style="min-width:7em;text-align:center">' + ADJ[gPick[0]] + '</b><button class="sm g" data-act="gpick" data-v="0,1" aria-label="Next word">▶</button><button class="sm g" data-act="gpick" data-v="1,-1" aria-label="Previous word">◀</button><b style="min-width:7em;text-align:center">' + NOUN[gPick[1]] + '</b><button class="sm g" data-act="gpick" data-v="1,1" aria-label="Next word">▶</button></div>';
    h += '<p>Your guild: <b>' + esc(gName(gPick[0], gPick[1])) + '</b> <span class="mut">[' + gTag(gPick[0], gPick[1]) + ']</span></p><button data-act="gmake" data-fk="gm"' + (p.gold < GUILD_COST ? ' disabled' : '') + '>Start this guild for ' + GUILD_COST + ' gold</button>';
    h += '<p class="small mut">To join a friend\'s guild instead, ask them to invite you from Play with friends.</p>';
    return h;
  }
  gLoad(false);
  h += '<p><b>' + esc(gd.name) + '</b> <span class="mut">[' + esc(gd.tag) + ']</span></p>';
  if (!S.online()) return h + '<p class="mut small">The member list and guild bank need the game\'s online database, which isn\'t set up on this copy of the game.</p>';
  if (gCache.err) h += '<p class="bad small">' + esc(gCache.err) + '</p>';
  if (!gCache.roster) return h + '<p class="mut">Loading your guild...</p>';
  h += '<h3>Members (' + gCache.roster.length + ')</h3><div class="list">' + gCache.roster.map(function (r) { return '<div class="rec"><span class="ic">🛡️</span><div class="grow"><b>' + esc(r.n) + (r.me ? ' (you)' : '') + '</b><br><small class="mut">Last seen ' + ago(r.ts) + '</small></div></div>'; }).join('') + '</div>';
  h += '<p class="small mut">To add members, invite friends from Play with friends while you\'re in a room together.</p>';
  h += '<h3>Guild bank (' + gCache.bank.length + ' / 40)</h3><p class="small mut">Everyone in the guild can put things in and take them out.</p><div class="grid2"><div><h3>Your backpack</h3><div class="list">' + G.p.pack.map(function (it, i) { if (!sellable(it)) return ''; return '<button class="it" data-act="gdep" data-v="' + i + '" data-fk="gd' + i + '"><span class="ic">' + TR.itemIcon(it) + '</span><span class="nm">' + esc(TR.itemName(it)) + (it.n > 1 ? ' ×' + it.n : '') + '</span><span class="mut small">store →</span></button>'; }).join('') + '</div></div>';
  h += '<div><h3>Bank chest</h3><div class="list">' + (gCache.bank.length ? gCache.bank.map(function (b) { return '<button class="it" data-act="gwd" data-v="' + esc(b.k) + '" data-fk="gw' + esc(b.k) + '"><span class="mut small">← take</span><span class="ic">' + TR.itemIcon(b.it) + '</span><span class="nm">' + esc(TR.itemName(b.it)) + (b.it.n > 1 ? ' ×' + b.it.n : '') + '<br><small class="mut">from ' + esc(b.by) + '</small></span></button>'; }).join('') : '<p class="mut">Empty.</p>') + '</div></div></div>';
  h += '<div class="row"><button class="sm g" data-act="grefresh" data-fk="gr">Refresh</button><button class="sm g danger" data-act="gleave" data-fk="gl">' + (gLeaveAsk ? 'Yes, leave the guild' : 'Leave the guild') + '</button></div>';
  return h;
}
var gLeaveAsk = false, gBusy = false;
function gAct(a, v) {
  var p = G.p, gd = S.guild();
  if (a === 'gpick') { var pr = v.split(','), w = +pr[0], d = +pr[1], L = w ? NOUN : ADJ; gPick[w] = (gPick[w] + d + L.length) % L.length; return; }
  if (a === 'gmake' && !gd && p.gold >= GUILD_COST) { p.gold -= GUILD_COST; p.guild = { id: 'g' + rid(10), name: gName(gPick[0], gPick[1]), tag: gTag(gPick[0], gPick[1]), founder: 1 }; msg('You start ' + p.guild.name + ' [' + p.guild.tag + ']! Invite friends from Play with friends.', 'quest'); TR.ui.toast('Guild started!'); TR.save(); gBeat(); gLoad(true); return; }
  if (a === 'gleave' && gd) { if (!gLeaveAsk) { gLeaveAsk = true; return; } gLeaveAsk = false; req('DELETE', 'gm-' + gd.id + '/' + cid()).catch(noop); msg('You leave ' + gd.name + '.', 'info'); p.guild = null; TR.save(); return; }
  if (a === 'grefresh') { gLoad(true); return; }
  if (a === 'gdep' && gd && !gBusy) {
    var it = p.pack[+v]; if (!sellable(it)) return; if (gCache.bank && gCache.bank.length >= 40) { msg('The guild bank is full.', 'warn'); return; }
    p.pack.splice(+v, 1); gBusy = true; TR.save();
    req('PUT', 'gb-' + gd.id + '/' + key(), entry(p.name, 'b', it)).then(function () { msg('You put ' + TR.itemName(it) + ' in the guild bank.', 'info'); gLoad(true); }).catch(function (e) { TR.addItem(p.pack, it); msg(netErr(e), 'warn'); }).then(function () { gBusy = false; TR.save(); dirty(); });
    return;
  }
  if (a === 'gwd' && gd && !gBusy && /^[A-Za-z0-9_-]{4,40}$/.test(v)) {
    gBusy = true;
    claim('gb-' + gd.id + '-' + v).then(function (win) {
      if (!win) throw { lost: 1 };
      return req('GET', 'gb-' + gd.id + '/' + v).then(function (e) { var it = readItem(parse(e)); if (!it) throw { lost: 1 }; return req('DELETE', 'gb-' + gd.id + '/' + v).then(function () { TR.addItem(p.pack, it); msg('You take ' + TR.itemName(it) + ' from the guild bank.', 'loot'); TR.save(); }); });
    }).catch(function (e) { msg(e && e.lost ? 'Someone in your guild just took that.' : netErr(e), 'warn'); }).then(function () { gBusy = false; gLoad(true); });
  }
}
function gInvite(rid0) {
  var gd = S.guild(), r = remote(rid0); if (!gd || !r) return;
  if (r.gid === gd.id) { msg(r.n + ' is already in your guild.', 'info'); return; }
  TR.net.sendMsg({ t: 'xq', to: rid0, a: 'ask', g: { id: gd.id, name: gd.name } }); msg('You invite ' + r.n + ' to join ' + gd.name + '.', 'info');
}

/* ================= friendly duels ================= */
var duel = null, RING = 7;
S.duel = function () { return duel; };
function dsend(d) { d.t = 'xd'; d.to = duel ? duel.with : d.to; TR.net.sendMsg(d); }
function dChallenge(rid0) {
  var r = remote(rid0), p = G.p; if (!r) return;
  if (duel) { msg('You are already in a duel.', 'warn'); return; }
  if (p.dead || r.dead) return;
  if (r.map !== G.map.id || Math.hypot(r.x - p.x, r.y - p.y) > 6) { msg('Walk close to ' + r.n + ' to challenge them.', 'warn'); return; }
  duel = { with: rid0, name: r.n, cx: (p.x + r.x) / 2, cy: (p.y + r.y) / 2, map: G.map.id, state: 'asking', at: Date.now() };
  dsend({ a: 'ask', cx: Math.round(duel.cx * 10) / 10, cy: Math.round(duel.cy * 10) / 10 }); msg('You challenge ' + r.n + ' to a friendly duel.', 'info'); TR.ui && TR.ui.close();
}
function dStart() { duel.state = 'count'; duel.go = Date.now() + 3000; duel.until = duel.go + 120000; msg('Duel with ' + duel.name + '! Stay inside the ring. Nobody loses items, and nobody falls.', 'quest'); }
function dEnd(how) {
  if (!duel) return; var d = duel, p = G.p; duel = null;
  if (d.proxy) { var i = G.map.mobs.indexOf(d.proxy); if (i >= 0) G.map.mobs.splice(i, 1); if (G.target === d.proxy) G.target = null; if (p.engage === d.proxy) p.engage = null; }
  if (how === 'win') { p.duelWins = (p.duelWins || 0) + 1; msg('You win the duel against ' + d.name + '!', 'quest'); TR.ui && TR.ui.toast('You won the duel!'); TR.sfx && TR.sfx('coin'); }
  else if (how === 'lose') { msg(d.name + ' wins the duel. Good match!', 'info'); TR.ui && TR.ui.toast('You lost the duel'); }
  else if (how === 'draw') msg('Time\'s up! The duel with ' + d.name + ' is a draw.', 'info');
  else if (how) msg(how, 'info');
  if (d.state === 'on' && !p.dead) { p.hp = TR.maxHp(); p.poisonT = 0; }
  TR.save(); dirty();
}
function proxyFor(r) {
  var Mx = { id: 'duelfoe', name: r.n, hp: r.mh, dmg: [1, 1], arm: 0, sk: 45, spd: 3, atk: 2, ag: 1, shape: 'none', c1: '#ffffff', size: 0.8, duel: 1 };
  return { id: 'duelfoe', M: Mx, x: r.x, y: r.y, sx: r.x, sy: r.y, tx: r.x, ty: r.y, hp: Math.max(1, r.hp), max: r.mh || 1, cd: 1, st: 'chase', wt: 1, dir: 1, step: 0, slowT: 0, poisonT: 0, hurtT: 0, special: 1e12, summonT: 1e12, net: true, duel: true, nid: 'duel-' + r.id };
}
function dTick() {
  if (!duel || !G.p) return;
  var r = remote(duel.with), p = G.p, now = Date.now();
  if (!r || !TR.net.on) { dEnd(duel.name + ' left, so the duel is over.'); return; }
  if (duel.state === 'asking' && now - duel.at > 32000) { dEnd(duel.name + ' didn\'t answer the challenge.'); return; }
  if (duel.state === 'asking') return;
  if (G.map.id !== duel.map || r.map !== duel.map) { dEnd('The duel ended because someone left the area.'); return; }
  if (p.dead) { dsend({ a: 'lose' }); dEnd('lose'); return; }
  if (duel.state === 'count') { if (now >= duel.go) { duel.state = 'on'; duel.proxy = proxyFor(r); G.map.mobs.push(duel.proxy); G.target = duel.proxy; msg('Fight!', 'warn'); TR.sfx && TR.sfx('boss'); } else return; }
  var e = duel.proxy;
  if (G.map.mobs.indexOf(e) < 0) G.map.mobs.push(e);
  e.tx = r.x; e.ty = r.y; e.hp = Math.max(0.5, r.hp); e.max = r.mh || e.max; e.dir = r.dir; e.M.name = r.n;
  if (Math.hypot(p.x - duel.cx, p.y - duel.cy) > RING + 0.8) { dsend({ a: 'lose', why: 'ring' }); dEnd('You stepped out of the ring, so ' + duel.name + ' wins the duel.'); return; }
  if (now > duel.until) { dsend({ a: 'draw' }); dEnd('draw'); }
}
setInterval(dTick, 100);
// a hit on the duel stand-in goes to the friend's game instead
var baseHit = TR.net.hit;
TR.net.hit = function (e, dmg) { if (e && e.duel) { if (duel && duel.state === 'on') dsend({ a: 'hit', dmg: Math.max(0, Math.min(200, Math.round(dmg))) }); e.poisonT = 0; e.slowT = 0; return; } return baseHit.apply(this, arguments); };
// a duel hit never makes you fall: you lose the duel instead
var duelHit = false;
S.spare = function () {
  if (!duelHit || !duel || duel.state !== 'on') return false;
  G.p.hp = 1; dsend({ a: 'lose' }); dEnd('lose'); return true;
};
S.ents = function (ents, ts, z, cam, ctx) {
  if (!duel || duel.state === 'asking' || G.map.id !== duel.map) return;
  ents.push({ y: -1e9, f: function () {
    var sx = duel.cx * ts - cam.x, sy = duel.cy * ts - cam.y;
    ctx.save(); ctx.strokeStyle = 'rgba(242,182,50,.85)'; ctx.lineWidth = 3 * z; ctx.setLineDash([10 * z, 8 * z]); ctx.lineDashOffset = -G.time * 20;
    ctx.beginPath(); ctx.ellipse(sx, sy, RING * ts, RING * ts * 0.92, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (duel.state === 'count') { var n = Math.ceil((duel.go - Date.now()) / 1000); ctx.font = '700 ' + Math.round(40 * z) + 'px Lexend, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.strokeText(String(Math.max(1, n)), sx, sy); ctx.fillStyle = '#ffe680'; ctx.fillText(String(Math.max(1, n)), sx, sy); }
    var e = duel.proxy; if (e && G.target === e) { ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 2 * z; ctx.beginPath(); ctx.ellipse(e.x * ts - cam.x, e.y * ts - cam.y + 2 * z, 14 * z, 6 * z, 0, 0, 7); ctx.stroke(); }
    ctx.restore();
  } });
};

/* ================= market stalls ================= */
var MAX_LIST = 8, stCache = { mine: null, at: 0, err: '', busy: false }, browse = { sid: '', name: '', list: null, err: '' }, stBusy = false;
function sid() { var p = G.p; if (!p.stallId) p.stallId = 's' + rid(11); return p.stallId; }
function hasStall() { var h = G.p.home; return !!(h && h.built && h.up.stall); }
function readListings(all) { return Object.keys(all || {}).filter(function (k) { return k !== '_i'; }).map(function (k) { var e = parse(all[k]) || {}, it = readItem(e.it), pr = Math.floor(+e.p || 0); return it && pr > 0 && pr <= 100000 ? { k: k, it: it, p: pr } : null; }).filter(Boolean); }
function stLoad(force) {
  if (!S.online() || !hasStall() || stCache.busy || (!force && Date.now() - stCache.at < 15000)) return;
  stCache.busy = true; var s = sid();
  req('PUT', 'st-' + s + '/_i', entry(G.p.name, 'i', { ts: Date.now() })).catch(noop);
  req('GET', 'st-' + s).then(function (all) { stCache.mine = readListings(all); stCache.at = Date.now(); stCache.err = ''; }).catch(function (e) { stCache.err = netErr(e); }).then(function () { stCache.busy = false; dirty(); });
  collect();
}
var collecting = false;
function collect() {
  if (!S.online() || !G.p || !G.p.stallId || collecting) return; collecting = true; var s = G.p.stallId;
  req('GET', 'sd-' + s).then(function (all) {
    var ks = Object.keys(all || {});
    return ks.reduce(function (pr, k) { return pr.then(function () { var e = parse(all[k]) || {}, g = Math.max(0, Math.min(100000, Math.floor(+e.g || 0))); return req('DELETE', 'sd-' + s + '/' + k).then(function () { if (!g) return; G.p.gold += g; G.p.stallSold = (G.p.stallSold || 0) + 1; msg('Your market stall sold ' + clean(e.nm, 40) + ' to ' + (clean(all[k].f, 16) || 'a friend') + ' for ' + g + ' gold.', 'loot'); TR.ui && TR.ui.toast('Stall sale: +' + g + ' gold'); TR.save(); }); }); }, Promise.resolve());
  }).catch(noop).then(function () { collecting = false; dirty(); });
}
setInterval(collect, 90000); setTimeout(collect, 8000);
function stallHtml() {
  var p = G.p, h = '';
  if (!S.online()) return '<p>Market stalls need the game\'s online database, which isn\'t set up on this copy of the game.</p>';
  if (!hasStall()) return '<p>Build a Market Stall at your home (Home upgrades, from Guildmaster Pell\'s Land tab) to sell things to friends.</p>';
  stLoad(false);
  h += '<p class="small">Friends who have been in a room with you can shop at your stall from Play with friends, even when you are away. You get the gold the next time you play.</p>';
  if (stCache.err) h += '<p class="bad small">' + esc(stCache.err) + '</p>';
  if (!stCache.mine) return h + '<p class="mut">Loading your stall...</p>';
  h += '<h3>For sale (' + stCache.mine.length + ' / ' + MAX_LIST + ')</h3><div class="list">' + (stCache.mine.length ? stCache.mine.map(function (l) { return '<div class="rec"><span class="ic">' + TR.itemIcon(l.it) + '</span><div class="grow"><b>' + esc(TR.itemName(l.it)) + '</b>' + (l.it.n > 1 ? ' ×' + l.it.n : '') + '<br><small class="mut">' + l.p + ' gold</small></div><button class="sm g" data-act="stdown" data-v="' + esc(l.k) + '" data-fk="sd' + esc(l.k) + '">Take down</button></div>'; }).join('') : '<p class="mut">Nothing yet.</p>') + '</div>';
  if (stCache.mine.length < MAX_LIST) {
    h += '<h3>Put something up</h3><div class="row"><label class="small" for="stprice">Price in gold:</label><input id="stprice" data-fk="stprice" type="number" min="1" max="100000" inputmode="numeric" placeholder="Price" value="' + esc(stPrice) + '" style="width:7em"></div><p class="small mut">Pick a price, then choose what to sell. A stack sells all at once.</p><div class="list">';
    p.pack.forEach(function (it, i) { if (!sellable(it)) return; h += '<div class="rec"><span class="ic">' + TR.itemIcon(it) + '</span><div class="grow"><b>' + esc(TR.itemName(it)) + '</b>' + (it.n > 1 ? ' ×' + it.n : '') + '</div><button class="sm" data-act="stput" data-v="' + i + '" data-fk="sp' + i + '">Sell</button></div>'; });
    h += '</div>';
  }
  return h;
}
var stPrice = '';
function stAct(a, v) {
  var p = G.p, s = sid();
  if (a === 'stput' && !stBusy) {
    var pi = document.getElementById('stprice'); if (pi) { stPrice = pi.value; pi.blur(); }
    var price = Math.floor(+stPrice || 0), it = p.pack[+v];
    if (!sellable(it)) return; if (price < 1 || price > 100000) { msg('Type a price from 1 to 100000 gold first.', 'warn'); return; }
    if (stCache.mine && stCache.mine.length >= MAX_LIST) { msg('Your stall is full.', 'warn'); return; }
    p.pack.splice(+v, 1); stBusy = true; TR.save();
    req('PUT', 'st-' + s + '/' + key(), entry(p.name, 'l', { it: it, p: price })).then(function () { msg('You put ' + TR.itemName(it) + ' up for ' + price + ' gold.', 'info'); stLoad(true); }).catch(function (e) { TR.addItem(p.pack, it); msg(netErr(e), 'warn'); }).then(function () { stBusy = false; TR.save(); dirty(); });
    return;
  }
  if (a === 'stdown' && !stBusy && /^[A-Za-z0-9_-]{4,40}$/.test(v)) {
    stBusy = true;
    claim('st-' + s + '-' + v).then(function (win) {
      if (!win) throw { lost: 1 };
      return req('GET', 'st-' + s + '/' + v).then(function (e) { var l = parse(e), it = l && readItem(l.it); if (!it) throw { lost: 1 }; return req('DELETE', 'st-' + s + '/' + v).then(function () { TR.addItem(p.pack, it); msg('You take ' + TR.itemName(it) + ' back from your stall.', 'info'); TR.save(); }); });
    }).catch(function (e) { msg(e && e.lost ? 'A friend just bought that.' : netErr(e), 'warn'); collect(); }).then(function () { stBusy = false; stLoad(true); });
  }
}
// stalls you know about: anyone with a stall who has been in a room with you
function knowStall(r, s) {
  if (!/^s[a-z0-9]{8,12}$/.test(s || '') || !G.p) return; var p = G.p; p.knownStalls = p.knownStalls || {};
  var k = p.knownStalls[s]; if (!k || k.n !== r.n || Date.now() - k.at > 3600000) { p.knownStalls[s] = { n: r.n, at: Date.now() }; var ks = Object.keys(p.knownStalls); if (ks.length > 30) { ks.sort(function (a, b) { return p.knownStalls[a].at - p.knownStalls[b].at; }); delete p.knownStalls[ks[0]]; } }
}
function stallsHtml() {
  var p = G.p, ks = Object.keys(p.knownStalls || {}).filter(function (k) { return k !== p.stallId; }), h = '';
  if (!S.online()) return '<p>Market stalls need the game\'s online database, which isn\'t set up on this copy of the game.</p>';
  if (browse.sid) {
    h += '<p><button class="sm g" data-act="stback" data-fk="sb">← All stalls</button> <b>' + esc(browse.name) + '\'s stall</b></p><p class="small">🪙 You have <b>' + p.gold + '</b> gold.</p>';
    if (browse.err) h += '<p class="bad small">' + esc(browse.err) + '</p>';
    if (!browse.list) return h + '<p class="mut">Loading...</p>';
    return h + '<div class="list">' + (browse.list.length ? browse.list.map(function (l) { return '<div class="rec"><span class="ic">' + TR.itemIcon(l.it) + '</span><div class="grow"><b>' + esc(TR.itemName(l.it)) + '</b>' + (l.it.n > 1 ? ' ×' + l.it.n : '') + '<br><small class="mut">' + esc((TR.describe(l.it) || [])[0] || '') + '</small></div><button class="sm" data-act="stbuy" data-v="' + esc(l.k) + '" data-fk="sbu' + esc(l.k) + '"' + (p.gold < l.p ? ' disabled' : '') + '>Buy ' + l.p + 'g</button></div>'; }).join('') : '<p class="mut">Nothing for sale right now.</p>') + '</div>';
  }
  h += '<p class="small">These are the market stalls of friends you have played with. You can shop even when they are away.</p>';
  if (!ks.length) return h + '<p class="mut">No stalls yet. When a friend with a Market Stall is in a room with you, their stall shows up here.</p>';
  ks.sort(function (a, b) { return p.knownStalls[b].at - p.knownStalls[a].at; });
  return h + '<div class="list">' + ks.map(function (k) { var s = p.knownStalls[k]; return '<div class="rec"><span class="ic">🏪</span><div class="grow"><b>' + esc(s.n) + '</b><br><small class="mut">Played together ' + ago(s.at) + '</small></div><div class="col"><button class="sm" data-act="stbrowse" data-v="' + esc(k) + '" data-fk="sbr' + esc(k) + '">Shop</button><button class="sm g" data-act="stforget" data-v="' + esc(k) + '" data-fk="sf' + esc(k) + '">Forget</button></div></div>'; }).join('') + '</div>';
}
function browseLoad() { var s = browse.sid; browse.err = ''; req('GET', 'st-' + s).then(function (all) { if (browse.sid !== s) return; browse.list = readListings(all); }).catch(function (e) { browse.err = netErr(e); browse.list = browse.list || []; }).then(dirty); }
function shopAct(a, v) {
  var p = G.p;
  if (a === 'stbrowse' && p.knownStalls && p.knownStalls[v]) { browse = { sid: v, name: p.knownStalls[v].n, list: null, err: '' }; browseLoad(); return; }
  if (a === 'stback') { browse = { sid: '', name: '', list: null, err: '' }; return; }
  if (a === 'stforget' && p.knownStalls) { delete p.knownStalls[v]; TR.save(); return; }
  if (a === 'stbuy' && browse.sid && !stBusy && /^[A-Za-z0-9_-]{4,40}$/.test(v)) {
    var s = browse.sid, l = (browse.list || []).filter(function (q) { return q.k === v; })[0]; if (!l) return;
    if (p.gold < l.p) { msg('You need ' + l.p + ' gold for that.', 'warn'); return; }
    stBusy = true;
    claim('st-' + s + '-' + v).then(function (win) {
      if (!win) throw { lost: 1 };
      return req('GET', 'st-' + s + '/' + v).then(function (e) {
        var d = parse(e), it = d && readItem(d.it), price = d ? Math.floor(+d.p || 0) : 0; if (!it || price < 1) throw { lost: 1 };
        if (p.gold < price) throw { poor: price };
        return req('DELETE', 'st-' + s + '/' + v).then(function () {
          p.gold -= price; TR.addItem(p.pack, it); TR.save();
          msg('You buy ' + TR.itemName(it) + ' from ' + browse.name + '\'s stall for ' + price + ' gold.', 'loot'); TR.sfx && TR.sfx('coin');
          return req('PUT', 'sd-' + s + '/' + key(), entry(p.name, 's', { g: price, nm: TR.itemName(it) })).catch(noop);
        });
      });
    }).catch(function (e) { msg(e && e.lost ? 'Someone else just bought that, or it was taken down.' : e && e.poor ? 'You need ' + e.poor + ' gold for that.' : netErr(e), 'warn'); }).then(function () { stBusy = false; browseLoad(); });
  }
}

/* ================= messages between players ================= */
S.netMsg = function (d, from) {
  var r = remote(from), p = G.p; if (!r) return true;
  if (d.t === 'xq') {
    if (d.a === 'ask') {
      var g = gValid(d.g); if (!g) return true; var cur = S.guild();
      if (cur && cur.id === g.id) return true;
      ask(r.n + ' invites you to join ' + g.name + ' [' + g.tag + '].' + (cur ? ' You would leave ' + cur.name + '.' : ''), 'Join', function () {
        if (cur) req('DELETE', 'gm-' + cur.id + '/' + cid()).catch(noop);
        p.guild = g; TR.save(); gBeat(); gCache.at = 0; msg('You join ' + g.name + ' [' + g.tag + ']! The guild bank is at Guildmaster Pell in Thistlereach.', 'quest'); TR.ui.toast('Joined ' + g.name);
        TR.net.sendMsg({ t: 'xq', to: from, a: 'yes' }); dirty();
      }, function (busy) { TR.net.sendMsg({ t: 'xq', to: from, a: busy ? 'busy' : 'no' }); });
    } else if (d.a === 'yes') msg(r.n + ' joined your guild!', 'quest');
    else if (d.a === 'no') msg(r.n + ' said no thanks to joining.', 'info');
    else if (d.a === 'busy') msg(r.n + ' is busy right now.', 'info');
    return true;
  }
  if (d.t === 'xd') {
    var a = d.a;
    if (a === 'ask') {
      if (duel || p.dead) { TR.net.sendMsg({ t: 'xd', to: from, a: 'busy' }); return true; }
      var cx = +d.cx, cy = +d.cy; if (!isFinite(cx) || !isFinite(cy) || Math.hypot(cx - p.x, cy - p.y) > 8 || r.map !== G.map.id) { TR.net.sendMsg({ t: 'xd', to: from, a: 'no' }); return true; }
      ask(r.n + ' challenges you to a friendly duel. Nobody loses items, and nobody falls.', 'Accept', function () {
        if (duel || !remote(from)) return; duel = { with: from, name: r.n, cx: cx, cy: cy, map: G.map.id, state: 'asking', at: Date.now() };
        TR.net.sendMsg({ t: 'xd', to: from, a: 'yes' }); dStart();
      }, function (busy) { TR.net.sendMsg({ t: 'xd', to: from, a: busy ? 'busy' : 'no' }); });
      return true;
    }
    if (!duel || duel.with !== from) return true;
    if (a === 'yes' && duel.state === 'asking') dStart();
    else if (a === 'no' || a === 'busy') dEnd(r.n + (a === 'no' ? ' said no to the duel.' : ' is busy right now.'));
    else if (a === 'hit' && duel.state === 'on') { var dmg = Math.max(0, Math.min(200, Math.floor(+d.dmg || 0))); if (dmg) { duelHit = true; try { TR.netHurt({ name: r.n, sk: 45, dmg: [dmg, dmg] }, dmg, true, false); } finally { duelHit = false; } } }
    else if (a === 'lose') dEnd('win');
    else if (a === 'draw') dEnd('draw');
    return true;
  }
  return false;
};

/* ================= what friends see about you ================= */
S.stateOut = function () {
  var p = G.p, gd = S.guild(), o = {};
  if (gd) { o.gi = gd.id; o.gn = gd.name; }
  if (hasStall() && S.online()) o.si = sid();
  return o;
};
S.stateIn = function (r, ex) {
  r.gt = ''; r.gid = '';
  if (!ex || typeof ex !== 'object') return;
  var g = gValid({ id: ex.gi, name: ex.gn }); if (g) { r.gt = g.tag; r.gid = g.id; r.gname = g.name; }
  if (typeof ex.si === 'string') knowStall(r, ex.si);
};
S.mpButtons = function (id, r, i) {
  var h = '', p = G.p, gd = S.guild();
  h += '<button class="sm g" data-act="duel" data-v="' + esc(id) + '" data-fk="du' + i + '"' + (duel ? ' disabled' : '') + '>⚔️ Duel</button>';
  if (gd && r.gid !== gd.id) h += '<button class="sm g" data-act="ginvite" data-v="' + esc(id) + '" data-fk="gi' + i + '">🛡️ Invite</button>';
  return h;
};
S.mpExtra = function () {
  var n = Object.keys((G.p && G.p.knownStalls) || {}).filter(function (k) { return k !== G.p.stallId; }).length;
  return S.online() ? '<div class="row"><button class="g" data-act="stalls" data-fk="stl">🏪 Friends\' stalls (' + n + ')</button>' + (S.guild() ? '<span class="small mut">Your guild: ' + esc(S.guild().name) + ' [' + esc(S.guild().tag) + ']</span>' : '') + '</div>' : '';
};

/* ================= panels and buttons ================= */
S.panel = function (cur) {
  if (cur === 'stall') return ['🏪 Your market stall', stallHtml()];
  if (cur === 'stalls') return ['🏪 Friends\' stalls', stallsHtml()];
  return null;
};
S.act = function (a, v) {
  if (a === 'festgo' || a === 'festgifts' || a === 'festturn') { festAct(a); return 'r'; }
  if (/^g(pick|make|leave|refresh|dep|wd)$/.test(a)) { gAct(a, v); return 'r'; }
  if (a === 'ginvite') { gInvite(v); return 'r'; }
  if (a === 'duel') { dChallenge(v); return 'stop'; }
  if (a === 'stput' || a === 'stdown') { stAct(a, v); return 'r'; }
  if (/^st(browse|back|forget|buy)$/.test(a)) { shopAct(a, v); return 'r'; }
  if (a === 'stalls') { browse = { sid: '', name: '', list: null, err: '' }; TR.ui.open('stalls'); return 'stop'; }
  return null;
};
})();

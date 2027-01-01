/* Crown & Banner: custom nations, rulers' generals, hired armies, holy wars, forming nations, spies,
   trade routes, the spreading Reformation, the unknown world, inventions and achievements.
   All names and text are written for this game. */
(function () {
'use strict';
var CB = window.CB;
var P = CB.P, NS = CB.NS, NIDS = CB.NIDS;
function S() { return CB.S; }
function rnd(n) { return Math.floor(Math.random() * n); }
function pick(a) { return a[rnd(a.length)]; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function humans() { return CB.humansOf(); }
function tell(id, t, k, who, at) { if (CB.isHuman(id)) CB.msg(t, k, who, at, id); }
function alive(id) { var n = S().N[id]; return !!n && !!n.alive; }

// =====================================================================
// custom nations: your own name, flag, colors, faith and ruler, placed anywhere
// =====================================================================
CB.CUS_IDS = ['CU1', 'CU2', 'CU3', 'CU4'];
CB.FLAG_PATS = ['Plain stripe', 'Cross', 'Chevron', 'Halves', 'Quarters', 'Bend', 'Roundel', 'Saltire', 'Border', 'Three stripes'];
CB.FLAG_SYMS = ['', '★', '☀', '☾', '✚', '⚜', '♛', '⚔', '🦁', '🦅', '🐉', '🌲', '⚓', '🐺', '🌹', '🗝'];
CB.customSlot = function () { for (var k = 0; k < CB.CUS_IDS.length; k++) { var id = CB.CUS_IDS[k]; if (!S() || !S().cus || !S().cus[id]) return id; } return null; };
// which provinces a new nation gets: the one picked plus nearby land of the same owner
CB.customLands = function (p, size) {
  var st = S(), out = [p], o = st.pv[p].o;
  var q = [p], seen = {}; seen[p] = 1;
  while (q.length && out.length < size) {
    var u = q.shift();
    P[u].nb.forEach(function (e) {
      if (out.length >= size || seen[e.to] || e.k !== 'l') return; seen[e.to] = 1;
      var v = e.to; if (P[v].x || st.pv[v].o !== o || st.pv[v].cap) return;
      if (CB.isHuman(o)) return;
      out.push(v); q.push(v);
    });
  }
  return out;
};
CB.customCheck = function (p) {
  var st = S(); if (p < 0 || p >= P.length) return 'Pick a land province.';
  if (P[p].x) return 'No one can live there. Pick another province.';
  var o = st.pv[p].o;
  if (o && CB.isHuman(o)) return 'Another player rules that province.';
  if (o && CB.CUS_IDS.indexOf(o) >= 0) return 'Another custom nation is there.';
  return '';
};
CB.placeCustom = function (c) {
  var st = S(); var id = c.id || 'CU1'; if (CB.customCheck(c.p)) return false;
  var o = st.pv[c.p].o;
  var nbT = o ? NS[o].t : null, nbR = o ? st.pv[c.p].r : 'trad';
  if (!nbT) { P[c.p].nb.some(function (e) { var oo = st.pv[e.to].o; if (oo) { nbT = NS[oo].t; return true; } return false; }); }
  st.cus = st.cus || {};
  st.cus[id] = { n: String(c.n || 'New Realm').slice(0, 28), c: c.c || '#b04ad0', c2: c.c2 || '#f2e6c0', pat: c.pat | 0, sym: c.sym || '', r: c.r || nbR || 'cat', t: c.t || nbT || 'w', g: c.g || 'k', k: c.k || 'en' };
  CB.setStart(st.sy);
  var lands = CB.customLands(c.p, clamp(c.size || 3, 1, 5));
  lands.forEach(function (i, k) { var pv = st.pv[i]; pv.o = id; pv.c = id; pv.cap = k === 0 ? 1 : 0; pv.sep = 0; pv.colBy = ''; pv.col = 0; pv.nat = 0; if (pv.d < 4) pv.d = 4; });
  // a realm starting on empty land gets a little more to work with
  if (!o) lands.forEach(function (i) { st.pv[i].d = Math.max(st.pv[i].d, 5); });
  CB.ownDirty = true;
  var n = st.N[id];
  n.alive = 1; n.rel = st.cus[id].r; n.tech = o && st.N[o] ? st.N[o].tech.slice() : n.tech;
  var sk = function (v) { return clamp(v | 0, 0, 6); };
  n.ruler = { n: String(c.rn || 'Our founder').slice(0, 24), a: sk(c.ra === undefined ? 3 : c.ra), d: sk(c.rd === undefined ? 3 : c.rd), m: sk(c.rm === undefined ? 3 : c.rm), age: 30, tr: (c.tr || []).filter(function (t) { return CB.TRAITS[t]; }).slice(0, 2) };
  n.heir = CB.makeHeir(id, false);
  if (o && st.N[o]) { st.N[o].truce[id] = 5 * 365; n.truce[o] = 5 * 365; }
  if (CB.onRecolor) CB.onRecolor(id);
  return true;
};

// =====================================================================
// famous generals and admirals
// =====================================================================
// [name, nation, home province (used if the nation is gone), from year, to year, skill, kind, note]
var FAMOUS = [
  ['William Wallace', 'SCO', 'Edinburgh', 1300, 1305, 4, 'g', 'Leader of the Scottish rising'],
  ['Robert the Bruce', 'SCO', 'Edinburgh', 1306, 1329, 5, 'g', 'King who won at Bannockburn'],
  ['Edward the Black Prince', 'ENG', 'London', 1346, 1376, 5, 'g', 'Victor at Crecy and Poitiers'],
  ['Bertrand du Guesclin', 'FRA', 'Paris', 1356, 1380, 5, 'g', 'The Eagle of Brittany'],
  ['Timur the Lame', 'TIM', 'Samarkand', 1370, 1405, 6, 'g', 'A conqueror from Central Asia'],
  ['Jan Zizka', 'BOH', 'Praha', 1419, 1424, 6, 'g', 'Never lost a battle, with war wagons'],
  ['Joan of Arc', 'FRA', 'Orleans', 1429, 1431, 4, 'g', 'The Maid of Orleans (+morale)'],
  ['John Hunyadi', 'HUN', 'Buda', 1441, 1456, 5, 'g', 'Defender of Belgrade'],
  ['Skanderbeg', 'ALB', 'Kruje', 1443, 1468, 5, 'g', 'Held off armies many times larger'],
  ['Zheng He', 'MNG', 'Nanjing', 1405, 1433, 5, 'a', 'Led the great treasure fleets'],
  ['Gonzalo de Cordoba', 'CAS', 'Toledo', 1495, 1515, 6, 'g', 'The Great Captain'],
  ['Babur', 'TIM', 'Samarkand', 1504, 1530, 5, 'g', 'Founder of an empire in India'],
  ['Barbarossa Hayreddin', 'OTT', 'Konstantinopolis', 1516, 1546, 5, 'a', 'Admiral of the sultan'],
  ['Oda Nobunaga', 'JAP', 'Kyoto', 1560, 1582, 5, 'g', 'Used guns to unite Japan'],
  ['Yi Sun-sin', 'JOS', 'Hanseong', 1592, 1598, 6, 'a', 'Admiral with turtle ships'],
  ['Maurice of Nassau', 'HOL', 'Amsterdam', 1588, 1625, 5, 'g', 'Reformer of drill'],
  ['Gustavus Adolphus', 'SWE', 'Stockholm', 1620, 1632, 6, 'g', 'The Lion of the North'],
  ['Albrecht von Wallenstein', 'AUS', 'Wien', 1625, 1634, 5, 'g', 'Raised huge armies'],
  ['Marshal Turenne', 'FRA', 'Paris', 1643, 1675, 6, 'g', 'Master of maneuver'],
  ['Michiel de Ruyter', 'HOL', 'Amsterdam', 1652, 1676, 6, 'a', 'Greatest admiral of his age'],
  ['Prince Eugene', 'AUS', 'Wien', 1683, 1736, 6, 'g', 'Won at Zenta and Blenheim'],
  ['Duke of Marlborough', 'ENG', 'London', 1702, 1722, 6, 'g', 'Won at Blenheim'],
  ['Charles XII', 'SWE', 'Stockholm', 1700, 1718, 5, 'g', 'The warrior king'],
  ['Nader Shah', 'QAR', 'Tabriz', 1730, 1747, 6, 'g', 'Conqueror of Persia'],
  ['Frederick the Great', 'BRA', 'Berlin', 1740, 1786, 6, 'g', 'Lightning marches'],
  ['Alexander Suvorov', 'MOS', 'Moskva', 1768, 1800, 6, 'g', 'Never lost a battle'],
  ['Horatio Nelson', 'ENG', 'London', 1794, 1805, 6, 'a', 'Victor at Trafalgar'],
  ['Napoleon Bonaparte', 'FRA', 'Paris', 1796, 1815, 6, 'g', 'Emperor and master of war (+morale)'],
  ['Duke of Wellington', 'ENG', 'London', 1808, 1815, 6, 'g', 'Victor at Waterloo'],
  ['Gebhard von Blucher', 'BRA', 'Berlin', 1806, 1815, 5, 'g', 'Marshal Forward'],
  ['Giuseppe Garibaldi', 'SAV', 'Torino', 1848, 1870, 5, 'g', 'Hero of Italian unity'],
  ['Helmuth von Moltke', 'BRA', 'Berlin', 1864, 1888, 6, 'g', 'Planner of railway wars'],
  ['Togo Heihachiro', 'JAP', 'Edo', 1894, 1910, 6, 'a', 'Won the Battle of Tsushima']
];
CB.FAMOUS = FAMOUS;
function homeOf(f) {
  var st = S(); if (alive(f[1]) && !CB.overlordOf(f[1])) return f[1];
  var p = CB.provByName(f[2]); if (p >= 0 && st.pv[p].o && st.N[st.pv[p].o] && st.N[st.pv[p].o].alive) return st.pv[p].o;
  return alive(f[1]) ? f[1] : null;
}
// leaders: S.L = [{ id, n, o, sk, k ('g' general / 'a' admiral), die (day), fam, note, a (army or fleet id) }]
CB.leadersOf = function (id, kind) { return (S().L || []).filter(function (l) { return l.o === id && (!kind || l.k === kind); }); };
var lIdx = null, lIdxL = null, lIdxN = -1;
CB.leaderById = function (lid) { var L = S().L || []; if (lIdxL !== L || lIdxN !== L.length) { lIdx = {}; L.forEach(function (l) { lIdx[l.id] = l; }); lIdxL = L; lIdxN = L.length; } return lIdx[lid] || null; };
function addLeader(o, n, sk, kind, years, fam, note) {
  var st = S(); st.L = st.L || [];
  var l = { id: st.nextId++, n: n, o: o, sk: sk, k: kind, die: st.day + Math.round(years * 365), fam: fam ? 1 : 0, note: note || '', a: 0 };
  st.L.push(l);
  return l;
}
CB.ldrBonus = function (a) { var l = CB.leaderById(a.ldr); if (!l || l.o !== a.o) { a.ldr = 0; return 0; } return l.sk; };
CB.ldrOf = function (a) { var l = a.ldr ? CB.leaderById(a.ldr) : null; return l && l.o === a.o ? l : null; };
CB.assignLeader = function (lid, armyId) {
  var st = S(), l = CB.leaderById(lid); if (!l) return { ok: false, why: 'That leader is gone.' };
  var list = l.k === 'a' ? (st.F || []) : st.A;
  list.forEach(function (x) { if (x.ldr === lid) x.ldr = 0; });
  var t = null; for (var k = 0; k < list.length; k++) if (list[k].id === armyId) t = list[k];
  if (!t || t.o !== l.o) return { ok: false, why: 'Pick one of our own ' + (l.k === 'a' ? 'fleets.' : 'armies.') };
  t.ldr = lid; l.a = armyId; return { ok: true };
};
CB.leaderCost = function (id) { return Math.round(50 + CB.devOf(id) * 0.3); };
CB.hireLeader = function (id, kind) {
  var st = S(), n = st.N[id], c = CB.leaderCost(id);
  if (CB.leadersOf(id).length >= 6) return { ok: false, why: 'We already have six leaders.' };
  if (n.gold < c) return { ok: false, why: 'Costs ' + c + ' gold.' };
  n.gold -= c;
  var list = (CB.NAMES[NS[id].k] || CB.NAMES.en).split(' ');
  var sk = clamp(1 + rnd(3) + (n.ruler.m >= 4 ? 1 : 0) + (CB.hasT(id, 'war') ? 1 : 0), 1, 5);
  var l = addLeader(id, pick(list) + ' ' + pick(['the Bold', 'the Steady', 'of the Marches', 'the Younger', 'the Elder', 'the Stern', 'the Swift']), sk, kind || 'g', 12 + rnd(18));
  return { ok: true, l: l };
};
function leadersMonthly() {
  var st = S(), y = CB.year(); st.L = st.L || []; st.famDone = st.famDone || {};
  FAMOUS.forEach(function (f, k) {
    if (st.famDone[k] || y < f[3]) return;
    if (y > f[4]) { st.famDone[k] = 1; return; }
    var o = homeOf(f); if (!o) return;
    st.famDone[k] = 1;
    var l = addLeader(o, f[0], f[5], f[6], Math.max(1, f[4] - y + 0.5), true, f[7]);
    // the computer puts famous leaders in charge of its biggest army or fleet
    if (!CB.isHuman(o)) autoAssign(o, l);
    tell(o, '⭐ ' + f[0] + ' has joined us as a ' + (f[6] === 'a' ? 'admiral' : 'general') + ' (skill ' + f[5] + '). ' + f[7] + '. Put them in charge of ' + (f[6] === 'a' ? 'a fleet.' : 'an army from the army panel.'), 'good', '', CB.capitalOf(o));
    humans().forEach(function (h) { if (h !== o && (CB.atWar(h, o) || CB.bordering(h, o))) tell(h, '⭐ ' + f[0] + ' now leads the ' + (f[6] === 'a' ? 'fleets' : 'armies') + ' of ' + NS[o].n + '.', 'info', o); });
  });
  st.L = st.L.filter(function (l) {
    var ok = st.day < l.die && alive(l.o);
    if (!ok) { [st.A, st.F || []].forEach(function (list) { list.forEach(function (x) { if (x.ldr === l.id) x.ldr = 0; }); }); if (alive(l.o)) tell(l.o, (l.fam ? '⭐ ' : '') + l.n + ' has died. We lost a ' + (l.k === 'a' ? 'admiral.' : 'general.'), 'info'); }
    return ok;
  });
  // the computer sometimes finds a new general in wartime, and keeps leaders in command
  NIDS.forEach(function (id) {
    var n = st.N[id]; if (!n.alive || CB.isHuman(id)) return;
    if (CB.inWar(id) && Math.random() < 0.015 && CB.leadersOf(id, 'g').length < 2 && n.gold > CB.leaderCost(id) + 40) CB.hireLeader(id, 'g');
    CB.leadersOf(id).forEach(function (l) { var list = l.k === 'a' ? (st.F || []) : st.A; if (!list.some(function (x) { return x.ldr === l.id; })) autoAssign(id, l); });
  });
}
function autoAssign(o, l) {
  var st = S(), list = (l.k === 'a' ? (st.F || []) : st.A).filter(function (x) { return x.o === o && !x.ldr; });
  if (!list.length) return;
  list.sort(function (a, b) { return (b.regs || b.ships).length - (a.regs || a.ships).length; });
  list[0].ldr = l.id; l.a = list[0].id;
}

// =====================================================================
// mercenaries: ready-made armies for hire, costly to keep
// =====================================================================
var MERC_NAMES = ['The Free Company of the Red Lion', 'The Iron Brotherhood', 'Black Banner Riders', 'The Mountain Pikes', 'The Grey Wolves', 'The Golden Spurs', 'The Silver Axes', 'The Company of the Star', 'Sons of the Storm', 'The Green Hoods', 'The Long Spears', 'The Ash Company', 'Riders of the Dawn', 'The Salt Road Guard', 'The Thousand Shields'];
function mercOffer(id, k) {
  var st = S(), n = st.N[id], era = Math.max(1, Math.round(CB.eraLevel(CB.year())));
  var size = 4 + k * 3 + rnd(3);
  var cav = NS[id].g === 'h' || k === 2 ? 0.4 : 0.2;
  var art = n.tech[2] >= 3 ? (k === 1 ? 2 : 1) : 0;
  var seed = (S().day / 365 | 0) * 7 + k * 13 + id.charCodeAt(0);
  return { k: k, n: MERC_NAMES[seed % MERC_NAMES.length], size: size, cav: Math.round(size * cav), art: art, cost: Math.round((size * 18 + art * 20) * (1 + era * 0.06)) };
}
CB.mercOffers = function (id) { return [0, 1, 2].map(function (k) { return mercOffer(id, k); }); };
CB.hireMercs = function (id, k) {
  var st = S(), n = st.N[id], o = mercOffer(id, k);
  if (n.mercT && n.mercT > st.day) return { ok: false, why: 'No more companies are looking for work this year. Try again in ' + Math.ceil((n.mercT - st.day) / 30) + ' months.' };
  if (n.gold < o.cost) return { ok: false, why: 'Costs ' + o.cost + ' gold.' };
  var p = CB.recruitSpot(id); if (p < 0) return { ok: false, why: 'We have no free province to meet them in.' };
  n.gold -= o.cost; n.mercT = st.day + 365;
  var mm = CB.maxMorale(id), regs = [];
  for (var j = 0; j < o.size; j++) regs.push({ t: j < o.cav ? 'c' : 'i', s: 1000, m: mm, mer: 1 });
  for (j = 0; j < o.art; j++) regs.push({ t: 'a', s: 1000, m: mm, mer: 1 });
  var a = CB.spawnArmy(id, p, regs); a.merc = o.n;
  return { ok: true, a: a, txt: o.n + ' (' + (o.size + o.art) + ',000 soldiers) now fights for us in ' + P[p].n + '.' };
};
CB.dismissMercs = function (a) { var st = S(); a.regs = a.regs.filter(function (r) { return !r.mer; }); if (!a.regs.length) st.A.splice(st.A.indexOf(a), 1); };
function mercsMonthly() {
  var st = S();
  NIDS.forEach(function (id) {
    var n = st.N[id]; if (!n.alive || CB.isHuman(id) || !CB.inWar(id)) return;
    if (n.mp < CB.mpMax(id) * 0.15 && Math.random() < 0.08) { var o = mercOffer(id, rnd(2)); if (n.gold > o.cost + 60) CB.hireMercs(id, o.k); }
  });
  // mercenaries walk away from a realm that cannot pay them
  NIDS.forEach(function (id) {
    var n = st.N[id]; if (!n.alive || n.loans < 6) return;
    st.A.forEach(function (a) { if (a.o === id && a.regs.some(function (r) { return r.mer; }) && Math.random() < 0.25) { CB.dismissMercs(a); tell(id, 'Our hired soldiers left because the treasury is empty.', 'bad'); } });
  });
}

// =====================================================================
// holy wars and crusades
// =====================================================================
CB.canHolyWar = function (a, b) {
  var st = S(), na = st.N[a], nb = st.N[b];
  if (!nb || !nb.alive) return { ok: false, why: 'That nation no longer exists.' };
  var c = CB.canDeclare(a, b); if (!c.ok) return { ok: false, why: c.why.join(' ') };
  if (CB.RELGRP[na.rel] === CB.RELGRP[nb.rel]) return { ok: false, why: 'A holy war needs an enemy of a different faith.' };
  if (!CB.bordering(a, b) && !CB.bordering(a, CB.topLord(b))) return { ok: false, why: 'They must border us.' };
  if (na.holyT && na.holyT > st.day) return { ok: false, why: 'Our people are tired of holy wars. Wait ' + Math.ceil((na.holyT - st.day) / 365) + ' more years.' };
  if (na.pres < 10) return { ok: false, why: 'Needs at least 10 prestige.' };
  return { ok: true };
};
CB.crusadeName = function (a) { var g = CB.RELGRP[S().N[a].rel]; return g === 'chr' ? 'Crusade' : g === 'mus' ? 'Jihad' : 'Holy war'; };
CB.holyJoiners = function (a, b) {
  var st = S(), g = CB.RELGRP[st.N[a].rel], dl = CB.topLord(b);
  return NIDS.filter(function (x) {
    if (x === a || x === dl || !alive(x) || CB.overlordOf(x) || CB.isHuman(x)) return false;
    if (CB.RELGRP[st.N[x].rel] !== g || CB.allied(x, dl) || CB.inWar(x)) return false;
    if (!CB.bordering(x, dl) && !CB.allied(x, a)) return false;
    return CB.opinion(x, a) > -10 && CB.strengthOf(x) > 1;
  });
};
CB.declareHolyWar = function (a, b) {
  var c = CB.canHolyWar(a, b); if (!c.ok) return null;
  var st = S(), na = st.N[a];
  var joiners = CB.holyJoiners(a, b);
  var w = CB.declareWar(a, b, 'holy'); if (!w) return null;
  na.holyT = st.day + 15 * 365; na.pres -= 10;
  w.name = CB.crusadeName(a) + ' against ' + NS[w.ld].n; w.holy = 1;
  joiners.forEach(function (x) { if (w.A.indexOf(x) < 0 && w.D.indexOf(x) < 0 && Math.random() < 0.6) w.A.push(x); });
  CB.rebuildWarCache();
  var added = w.A.filter(function (x) { return x !== a; });
  tell(a, 'We called a ' + CB.crusadeName(a).toLowerCase() + ' against ' + NS[w.ld].n + '!' + (added.length ? ' Joining us: ' + added.map(function (x) { return NS[x].n; }).join(', ') + '.' : ' No one else answered the call.'), 'war', w.ld);
  humans().forEach(function (h) { if (h !== a && w.A.indexOf(h) < 0 && w.D.indexOf(h) < 0 && CB.RELGRP[st.N[h].rel] === CB.RELGRP[na.rel] && CB.bordering(h, w.ld)) tell(h, NS[a].n + ' called a ' + CB.crusadeName(a).toLowerCase() + ' against ' + NS[w.ld].n + '. We can join it from the Wars list.', 'info', a); });
  return w;
};
CB.joinHolyWar = function (id, w) {
  if (!w.holy || w.A.indexOf(id) >= 0 || w.D.indexOf(id) >= 0) return { ok: false, why: 'We cannot join that war.' };
  var st = S(); if (CB.RELGRP[st.N[id].rel] !== CB.RELGRP[st.N[w.la].rel]) return { ok: false, why: 'It is not a war of our faith.' };
  if (CB.allied(id, w.ld) || CB.overlordOf(id)) return { ok: false, why: 'We cannot join that war.' };
  w.A.push(id); CB.subjectsOf(id).forEach(function (s) { if (w.A.indexOf(s) < 0 && w.D.indexOf(s) < 0) w.A.push(s); });
  st.N[id].pres = Math.min(100, st.N[id].pres + 5); CB.rebuildWarCache();
  return { ok: true };
};
function holyMonthly() {
  var st = S();
  if (Math.random() > 0.35) return;
  NIDS.forEach(function (id) {
    var n = st.N[id]; if (!n.alive || CB.isHuman(id) || CB.inWar(id) || CB.overlordOf(id) || n.aggr < 0.5 || Math.random() > 0.01) return;
    var tg = CB.neighbors(id).filter(function (b) { return CB.canHolyWar(id, b).ok && !CB.sheltered(b) && !CB.sheltered(CB.topLord(b)) && CB.strengthOf(b) < CB.strengthOf(id) * 0.9; });
    if (tg.length) CB.declareHolyWar(id, pick(tg));
  });
}

// =====================================================================
// forming new nations
// =====================================================================
// culture groups come from who held each province in 1453
function provsOfCulture(ks, extra, skip) {
  var out = [];
  P.forEach(function (p, i) { if (p.x || !p.o0) return; if (skip && skip.indexOf(p.o0) >= 0) return; if (ks.indexOf(NS[p.o0] && CB.NS0k(p.o0)) >= 0 || (extra && extra.indexOf(p.o0) >= 0)) out.push(i); });
  return out;
}
CB.NS0k = function (id) { return NS[id] && NS[id].k; };
var FORM = [
  { k: 'DEU', n: 'Germany', c: '#5a5a5a', ks: ['de'], need: 0.6, g: 'k', cult: ['de'], d: 'Unite the German lands' },
  { k: 'ITA', n: 'Italy', c: '#3c9a4a', ks: ['it'], need: 0.65, skip: ['KNI', 'RAG'], g: 'k', cult: ['it'], d: 'Unite the Italian lands' },
  { k: 'SPA', n: 'Spain', c: '#e0b62c', ks: ['ib'], extra: ['GRA'], skip: ['POR'], need: 0.75, g: 'k', cult: ['ib'], d: 'Unite Castile, Aragon, Navarre and Granada' },
  { k: 'GBR', n: 'Great Britain', c: '#c8313a', ks: ['en'], need: 0.75, g: 'k', cult: ['en'], d: 'Rule England, Scotland and Ireland' },
  { k: 'RUS', n: 'Russia', c: '#3f7a3a', ks: ['ru'], need: 0.75, g: 'k', cult: ['ru'], d: 'Gather the Russian lands' },
  { k: 'SCA', n: 'Scandinavia', c: '#7a9ad0', ks: ['no'], need: 0.8, g: 'k', cult: ['no'], d: 'Unite Denmark, Sweden and Norway' },
  { k: 'IND', n: 'Hindustan', c: '#d07a3a', ks: ['in'], need: 0.6, g: 'k', cult: ['in'], d: 'Rule most of India' },
  { k: 'ARB', n: 'Arabia', c: '#4a8a5a', ks: ['ar'], need: 0.6, g: 'k', cult: ['ar'], d: 'Unite the Arab lands' }
];
CB.FORM = FORM;
var formProvs = {};
function formLands(f) { if (!formProvs[f.k]) formProvs[f.k] = provsOfCulture(f.ks, f.extra, f.skip); return formProvs[f.k]; }
CB.formLands = formLands;
CB.formStatus = function (id, f) {
  var st = S(), list = formLands(f), mine = 0;
  list.forEach(function (i) { if (st.pv[i].o === id && st.pv[i].c === id) mine++; });
  var need = Math.ceil(list.length * f.need);
  var cul = f.cult.indexOf(CB.NS0k(id)) >= 0 || (st.cus && st.cus[id]);
  return { have: mine, need: need, total: list.length, cult: !!cul, done: !!(st.formed && st.formed[f.k]), mine: st.N[id].formed === f.k };
};
CB.canForm = function (id, f) {
  var s = CB.formStatus(id, f), st = S();
  if (s.done) return { ok: false, why: f.n + ' has already been formed.' };
  if (st.N[id].formed) return { ok: false, why: 'We already formed a new nation.' };
  if (CB.overlordOf(id)) return { ok: false, why: 'A vassal cannot form a new nation.' };
  if (!s.cult && s.have < s.total * 0.9) return { ok: false, why: 'Our people are not ' + f.n.replace('Great ', '') + 'n. We would need to hold almost all of it.' };
  if (s.have < s.need) return { ok: false, why: 'We hold ' + s.have + ' of the ' + s.need + ' provinces needed.' };
  if (CB.inWar(id)) return { ok: false, why: 'Make peace first.' };
  return { ok: true };
};
CB.formNation = function (id, fk) {
  var f = FORM.find(function (x) { return x.k === fk; }); if (!f) return { ok: false };
  var c = CB.canForm(id, f); if (!c.ok) return c;
  var st = S(), n = st.N[id], old = NS[id].n;
  st.formed = st.formed || {}; st.formed[f.k] = id; n.formed = f.k;
  CB.rename(id, f.n, f.g, f.c);
  n.pres = Math.min(100, n.pres + 25); n.stab = Math.min(3, n.stab + 1);
  // claims on the rest of the lands
  formLands(f).forEach(function (i) { var o = st.pv[i].o; if (o && o !== id) n.claims[i] = st.day + 40 * 365; });
  humans().forEach(function (h) { if (h === id) tell(h, '👑 ' + old + ' is now ' + f.n + '! +25 prestige, +1 stability, and claims on the rest of the ' + f.n + ' lands.', 'good'); else tell(h, old + ' proclaimed itself ' + f.n + '.', 'info', id); });
  if (CB.onMapChange) CB.onMapChange();
  return { ok: true };
};
function formMonthly() {
  if (CB.dateOf(S().day).m % 6) return;
  NIDS.forEach(function (id) { if (!alive(id) || CB.isHuman(id)) return; FORM.forEach(function (f) { if (CB.canForm(id, f).ok) CB.formNation(id, f.k); }); });
}

// =====================================================================
// spies
// =====================================================================
// S.N[x].spy = { t: target, net: 0..100 } : one spy network at a time, built up over months
CB.SPY_ACTS = {
  tech: { n: 'Steal their research', e: '📜', need: 40, d: 'Copy progress from a nation ahead of us in a field.' },
  unrest: { n: 'Stir up trouble', e: '🔥', need: 30, d: 'Raise unrest in their provinces, and maybe spark a revolt.' },
  claim: { n: 'Forge a claim', e: '🖋️', need: 50, d: 'Fake papers give us a claim on one of their provinces.' },
  gold: { n: 'Rob the treasury', e: '💰', need: 45, d: 'Steal some of their gold.' }
};
CB.spyOf = function (id) { return S().N[id].spy || null; };
CB.startSpy = function (id, t) {
  var st = S(), n = st.N[id];
  if (id === t || !alive(t)) return { ok: false, why: 'Pick another nation.' };
  if (CB.allied(id, t)) return { ok: false, why: 'We do not spy on allies.' };
  n.spy = { t: t, net: 0 }; return { ok: true };
};
CB.stopSpy = function (id) { S().N[id].spy = null; };
CB.spyRate = function (id) { var n = S().N[id]; return 4 + n.ruler.d * 0.8 + n.tech[1] * 0.12 + (CB.hasT(id, 'dip') ? 2 : 0); };
function caughtChance(id, t) { var st = S(); return clamp(0.12 + (st.N[t].tech[1] - st.N[id].tech[1]) * 0.02 + (st.N[t].ruler.d - st.N[id].ruler.d) * 0.03, 0.05, 0.5); }
CB.spyOdds = function (id) { var sp = CB.spyOf(id); return sp ? Math.round(caughtChance(id, sp.t) * 100) : 0; };
CB.spyAct = function (id, k) {
  var st = S(), n = st.N[id], sp = n.spy, A = CB.SPY_ACTS[k];
  if (!sp || !alive(sp.t)) return { ok: false, why: 'We have no spy network.' };
  if (sp.net < A.need) return { ok: false, why: 'The network needs ' + A.need + ' strength (now ' + Math.floor(sp.net) + ').' };
  var t = sp.t, nt = st.N[t];
  sp.net -= A.need;
  if (Math.random() < caughtChance(id, t)) {
    CB.addOm(t, id, -60); n.pres = Math.max(-100, n.pres - 10); sp.net = 0;
    var nt0 = st.N[t]; nt0.caughtT = nt0.caughtT || {}; if (!(nt0.caughtT[id] > st.day)) { nt0.caughtT[id] = st.day + 365; tell(t, '🕵️ We caught spies from ' + NS[id].n + '! They will not be forgiven soon.', 'bad', id); }
    return { ok: true, caught: 1, txt: 'Our spies were caught! ' + NS[t].n + ' is furious (−60 opinion) and we lost 10 prestige.' };
  }
  var txt = '';
  if (k === 'tech') {
    var best = -1, gap = 0; for (var f = 0; f < 3; f++) { var g = nt.tech[f] - n.tech[f]; if (g > gap) { gap = g; best = f; } }
    if (best < 0) { sp.net += A.need; return { ok: false, why: NS[t].n + ' is not ahead of us in any field.' }; }
    var amt = Math.round(CB.techCost(id, best) * (0.35 + Math.min(0.4, gap * 0.1)));
    n.rp[best] += amt; txt = 'Our spies copied secrets from ' + NS[t].n + ': +' + amt + ' ' + CB.FIELDS[best].n + ' progress.';
  } else if (k === 'unrest') {
    var ps = CB.provsOf(t); ps.forEach(function (p) { st.pv[p].sep = Math.max(st.pv[p].sep, 18 + rnd(12)); });
    nt.stab = Math.max(-3, nt.stab - (Math.random() < 0.4 ? 1 : 0));
    if (ps.length && Math.random() < 0.15) { var rp = pick(ps); if (CB.spawnRebels) CB.spawnRebels(rp); txt = 'Trouble spread across ' + NS[t].n + ', and rebels rose near ' + P[rp].n + '.'; }
    else txt = 'Whispers and pamphlets spread across ' + NS[t].n + '. Their provinces are restless for a while.';
  } else if (k === 'claim') {
    var cand = CB.provsOf(t).filter(function (p) { return !(n.claims[p] > st.day) && P[p].nb.some(function (e) { return st.pv[e.to].o === id; }); });
    if (!cand.length) cand = CB.provsOf(t).filter(function (p) { return !(n.claims[p] > st.day); });
    if (!cand.length) { sp.net += A.need; return { ok: false, why: 'We already claim all their land.' }; }
    cand.sort(function (a, b) { return st.pv[b].d - st.pv[a].d; }); var cp = cand[0];
    n.claims[cp] = st.day + 25 * 365; txt = 'Our forgers made a claim on ' + P[cp].n + '. We can now declare war on ' + NS[t].n + ' without losing stability.';
  } else if (k === 'gold') {
    var take = Math.max(10, Math.min(60 + Math.round(CB.devOf(id) * 0.3), Math.round(Math.max(0, nt.gold) * 0.1))); nt.gold -= take; n.gold += take; txt = 'Our spies stole ' + take + ' gold from ' + NS[t].n + '.';
    tell(t, 'Thieves emptied part of our treasury (−' + take + ' gold). No one knows who sent them.', 'bad');
  }
  n.spyWins = (n.spyWins || 0) + 1;
  return { ok: true, txt: txt };
};
function spiesMonthly() {
  var st = S();
  NIDS.forEach(function (id) {
    var n = st.N[id]; if (!n.alive) return;
    if (n.spy) { if (!alive(n.spy.t) || CB.allied(id, n.spy.t)) { n.spy = null; return; } n.spy.net = Math.min(100, n.spy.net + CB.spyRate(id)); }
    if (CB.isHuman(id)) return;
    // the computer: spy on a rival or a war enemy, and use the network now and then
    if (!n.spy && Math.random() < 0.006 && n.aggr > 0.4) { var tg = CB.warsOf(id).length ? (CB.sideOf(CB.warsOf(id)[0], id) === 'A' ? CB.warsOf(id)[0].ld : CB.warsOf(id)[0].la) : pick(CB.neighbors(id).concat([null])); if (tg && alive(tg) && !CB.allied(id, tg)) CB.startSpy(id, tg); }
    if (n.spy && n.spy.net >= 80 && Math.random() < 0.05) { var acts = ['tech', 'tech', 'claim', 'claim', 'unrest', 'gold']; CB.spyAct(id, pick(acts)); }
  });
}

// =====================================================================
// trade routes
// =====================================================================
// great markets: famous trading cities
var MARKETS = ['Venezia', 'Genova', 'Lubeck', 'Brugge', 'Antwerpen', 'Amsterdam', 'London', 'Lisboa', 'Sevilla', 'Konstantinopolis', 'Iskandariya', 'al-Qahira', 'Hormuz', 'Aden', 'Calicut', 'Malacca', 'Guangzhou', 'Hangzhou', 'Nagasaki', 'Timbuktu', 'Kilwa', 'Samarkand', 'Novgorod', 'Baghdad', 'Tabriz', 'Surat', 'Kyoto', 'Tenochtitlan', 'Cuzco', 'Dubrovnik', 'Barcelona', 'Marseille', 'Napoli', 'Hamburg', 'Danzig', 'Kaffa'];
var marketIdx = null;
CB.markets = function () { if (!marketIdx) { marketIdx = []; MARKETS.forEach(function (n) { var p = CB.provByName(n); if (p >= 0 && marketIdx.indexOf(p) < 0) marketIdx.push(p); }); } return marketIdx; };
CB.isMarket = function (p) { return CB.markets().indexOf(p) >= 0; };
CB.merchants = function (id) { var n = S().N[id]; return 1 + Math.floor(n.tech[1] / 4) + (NS[id].g === 'r' ? 1 : 0); };
CB.routesOf = function (id) { return (S().TR || []).filter(function (r) { return r.o === id; }); };
function routeVal(r) {
  var st = S(), a = st.pv[r.a], b = st.pv[r.b]; if (!a || !b) return 0;
  var km = CB.hav(P[r.a].lo, P[r.a].la, P[r.b].lo, P[r.b].la);
  var v = (a.d + b.d) * 0.055 * (1 + Math.min(1.6, km / 2500)) * (CB.isMarket(r.b) ? 1.5 : 1) * (CB.isMarket(r.a) ? 1.25 : 1);
  v *= 1 + st.N[r.o].tech[1] * 0.03;
  return v;
}
CB.routeVal = routeVal;
// a route is cut when either end is occupied by an enemy, at war, or blockaded
function routeOk(r) {
  var st = S(), a = st.pv[r.a], b = st.pv[r.b];
  if (a.o !== r.o || a.c !== r.o) return false;
  if (!b.o || b.c !== b.o) return false;
  if (b.o !== r.o && CB.atWar(r.o, b.o)) return false;
  if (CB.blockaded && (CB.blockaded(r.a) || CB.blockaded(r.b))) return false;
  return true;
}
CB.routeOk = routeOk;
CB.routeFrom = function (id) {
  // home end: our best port or market, else our capital
  var st = S(), best = CB.capitalOf(id), bv = -1;
  CB.provsOf(id).forEach(function (p) { if (st.pv[p].c !== id) return; var v = st.pv[p].d + (P[p].co ? 4 : 0) + (CB.isMarket(p) ? 8 : 0) + ((st.pv[p].b & 8) ? 3 : 0); if (v > bv) { bv = v; best = p; } });
  return best;
};
CB.canRoute = function (id, to) {
  var st = S(), pv = st.pv[to];
  if (!pv || !pv.o) return { ok: false, why: 'Trade needs a city someone rules.' };
  if (CB.routesOf(id).length >= CB.merchants(id)) return { ok: false, why: 'All ' + CB.merchants(id) + ' of our merchants are busy. Seafaring research adds more.' };
  if (CB.routesOf(id).some(function (r) { return r.b === to; })) return { ok: false, why: 'We already trade there.' };
  if (pv.o !== id && CB.atWar(id, pv.o)) return { ok: false, why: 'We are at war with them.' };
  var a = CB.routeFrom(id); if (a < 0) return { ok: false, why: 'We have nowhere to trade from.' };
  var km = CB.hav(P[a].lo, P[a].la, P[to].lo, P[to].la), reach = 1400 + st.N[id].tech[1] * 450;
  if (km > reach) return { ok: false, why: 'Too far for our ships and caravans (reach ' + Math.round(reach) + ' km). Seafaring research takes them further.' };
  if (pv.o !== id && CB.opinion(pv.o, id) < -25) return { ok: false, why: NS[pv.o].n + ' will not trade with us.' };
  return { ok: true, a: a };
};
CB.startRoute = function (id, to) {
  var c = CB.canRoute(id, to); if (!c.ok) return c;
  var st = S(); st.TR = st.TR || [];
  var r = { o: id, a: c.a, b: to }; st.TR.push(r);
  if (st.pv[to].o !== id) CB.addOm(st.pv[to].o, id, 10);
  return { ok: true, v: routeVal(r) };
};
CB.endRoute = function (id, to) { var st = S(); st.TR = (st.TR || []).filter(function (r) { return !(r.o === id && r.b === to); }); };
// route earnings are added up once a day for everyone: the owner earns the route, the other end a share
var rtD = -1, rtOwn = {}, rtShare = {};
function routeSums() {
  var st = S(); if (rtD === st.day && CB.inTick) return; rtD = st.day; rtOwn = {}; rtShare = {};
  (st.TR || []).forEach(function (r) { if (!routeOk(r)) return; var v = routeVal(r); rtOwn[r.o] = (rtOwn[r.o] || 0) + v; var o = st.pv[r.b].o; if (o !== r.o) rtShare[o] = (rtShare[o] || 0) + v * 0.15; });
}
CB.routeIncome = function (id) { routeSums(); return rtOwn[id] || 0; };
CB.routeShare = function (id) { routeSums(); return rtShare[id] || 0; };
CB.bestRoutes = function (id, n) {
  var st = S(), a = CB.routeFrom(id); if (a < 0) return [];
  var reach = 1400 + st.N[id].tech[1] * 450, out = [];
  CB.markets().concat(CB.provsOf(id).filter(function (p) { return st.pv[p].d >= 10; })).forEach(function (p) {
    if (p === a || out.some(function (x) { return x.p === p; })) return;
    var c = CB.canRoute(id, p); if (!c.ok) return;
    out.push({ p: p, v: routeVal({ o: id, a: a, b: p }) });
  });
  P.forEach(function (pp, p) { if (out.length > 60) return; if (st.pv[p].d >= 12 && out.every(function (x) { return x.p !== p; }) && CB.hav(P[a].lo, P[a].la, pp.lo, pp.la) < reach) { var c = CB.canRoute(id, p); if (c.ok) out.push({ p: p, v: routeVal({ o: id, a: a, b: p }) }); } });
  out.sort(function (x, y) { return y.v - x.v; });
  return out.slice(0, n || 8);
};
function tradeMonthly() {
  var st = S(); st.TR = (st.TR || []).filter(function (r) { return alive(r.o) && st.pv[r.b].o; });
  // a home end that was lost moves to the best port we still hold
  st.TR.forEach(function (r) { if (st.pv[r.a].o !== r.o) { var a = CB.routeFrom(r.o); if (a >= 0) r.a = a; } });
  if (CB.dateOf(st.day).m % 3) return;
  NIDS.forEach(function (id) {
    if (!alive(id) || CB.isHuman(id)) return;
    var mine = CB.routesOf(id);
    mine.forEach(function (r) { if (!routeOk(r) && Math.random() < 0.3) CB.endRoute(id, r.b); });
    if (CB.routesOf(id).length < CB.merchants(id) && Math.random() < 0.5) { var b = CB.bestRoutes(id, 3); if (b.length) CB.startRoute(id, pick(b).p); }
  });
}
CB.incomeExtra = function (id) { return { routes: CB.routeIncome(id) + CB.routeShare(id), fleet: CB.fleetUpkeep ? CB.fleetUpkeep(id) : 0 }; };

// =====================================================================
// the Reformation spreads
// =====================================================================
function reformMonthly() {
  var st = S(), y = CB.year(); if (!st.flags || !st.flags.ref || y > 1700) return;
  // Protestant ideas spread from province to province across the Catholic north
  var strength = y < 1560 ? 0.018 : y < 1620 ? 0.01 : 0.004;
  var flips = [];
  st.pv.forEach(function (pv, i) {
    if (pv.r !== 'cat' || !pv.o) return;
    var p = P[i]; if (p.la < 43 || p.lo < -10 || p.lo > 28) return;
    var nbP = 0; p.nb.forEach(function (e) { if (e.k === 'l' && st.pv[e.to].r === 'prot') nbP++; });
    if (!nbP) return;
    var ch = strength * nbP * (st.N[pv.o].rel === 'prot' ? 3 : st.N[pv.o].rel === 'cat' ? 0.6 : 1) * (pv.b & 16 ? 0.5 : 1);
    if (Math.random() < ch) flips.push(i);
  });
  flips.forEach(function (i) { st.pv[i].r = 'prot'; });
  // Catholic rulers whose lands turned mostly Protestant may switch
  if (CB.dateOf(st.day).m === 5) NIDS.forEach(function (id) {
    var n = st.N[id]; if (!n.alive || n.rel !== 'cat' || CB.isHuman(id) || id === 'PAP') return;
    var ps = CB.provsOf(id), pr = ps.filter(function (p) { return st.pv[p].r === 'prot'; }).length;
    if (ps.length && pr / ps.length > 0.5 && Math.random() < 0.3) {
      n.rel = 'prot';
      humans().forEach(function (h) { if (CB.bordering(h, id) || CB.allied(h, id)) tell(h, NS[id].n + ' left the Catholic Church and turned Protestant.', 'info', id); });
    }
  });
  // religious wars in the Empire
  if (y >= 1540 && y <= 1650 && Math.random() < 0.02) {
    var cands = NIDS.filter(function (id) { return alive(id) && !CB.isHuman(id) && !CB.inWar(id) && !CB.overlordOf(id) && ['de', 'fr', 'no', 'en'].indexOf(CB.NS0k(id)) >= 0; });
    var a = pick(cands); if (a) { var t = CB.neighbors(a).filter(function (b) { return st.N[b].rel !== st.N[a].rel && (st.N[b].rel === 'cat' || st.N[b].rel === 'prot') && (st.N[a].rel === 'cat' || st.N[a].rel === 'prot') && CB.canDeclare(a, b).ok && !CB.isHuman(b); }); if (t.length) { var w = CB.declareWar(a, pick(t), 'holy'); if (w) { w.name = 'War of Religion: ' + NS[a].n + ' against ' + NS[w.ld].n; humans().forEach(function (h) { if (CB.bordering(h, a) || CB.bordering(h, w.ld)) tell(h, 'A war of religion broke out: ' + NS[a].n + ' attacked ' + NS[w.ld].n + '.', 'info', a); }); } } }
  }
}
// a player's choice: convert our faith
CB.convertCost = function (id) { return Math.round(60 + CB.devOf(id) * 0.5); };
CB.canConvert = function (id, r) {
  var st = S(), n = st.N[id];
  if (n.rel === r) return { ok: false, why: 'That is already our faith.' };
  if (n.convT && n.convT > st.day) return { ok: false, why: 'We changed faith recently.' };
  var ps = CB.provsOf(id), share = ps.filter(function (p) { return st.pv[p].r === r; }).length / Math.max(1, ps.length);
  if (share < 0.3) return { ok: false, why: 'At least 30% of our provinces must follow it first.' };
  if (n.gold < CB.convertCost(id)) return { ok: false, why: 'Costs ' + CB.convertCost(id) + ' gold.' };
  return { ok: true, share: share };
};
CB.convertFaith = function (id, r) { var c = CB.canConvert(id, r); if (!c.ok) return c; var n = S().N[id]; n.gold -= CB.convertCost(id); n.rel = r; n.stab = Math.max(-3, n.stab - 2); n.convT = S().day + 30 * 365; return { ok: true }; };

// =====================================================================
// the unknown world: what each player's realm has mapped
// =====================================================================
// S.kn[id] = string of '0'/'1' per province (only for players), kept small by packing to base36 chunks
function knGet(id) { var st = S(); if (!st.fog) return null; st.knA = st.knA || {}; if (!st.knA[id]) { var s = st.kn && st.kn[id] || ''; var a = new Uint8Array(P.length); for (var i = 0; i < s.length && i < P.length; i++) a[i] = s.charCodeAt(i) === 49 ? 1 : 0; st.knA[id] = a; } return st.knA[id]; }
CB.known = function (id, p) { var a = knGet(id); return !a || a[p] === 1; };
CB.knownArr = knGet;
function reveal(id, p) { var a = knGet(id); if (!a || a[p]) return false; a[p] = 1; CB.fogDirty = true; return true; }
CB.reveal = reveal;
function revealNear(id, p, km) { var la = P[p].la, lo = P[p].lo, n = 0; for (var i = 0; i < P.length; i++) if (!knGet(id)[i] && Math.abs(P[i].la - la) < km / 100 && CB.hav(lo, la, P[i].lo, P[i].la) < km) { reveal(id, i); n++; } return n; }
function packKnown() { var st = S(); if (!st.fog || !st.knA) return; st.kn = st.kn || {}; Object.keys(st.knA).forEach(function (id) { var a = st.knA[id], s = ''; for (var i = 0; i < a.length; i++) s += a[i] ? '1' : '0'; st.kn[id] = s; }); }
CB.packKnown = packKnown;
function seedKnown(id) {
  var st = S(); var own = CB.provsOf(id), tg = NS[id].t;
  var rad = 650 + st.N[id].tech[1] * 60;
  own.forEach(function (p) { reveal(id, p); revealNear(id, p, rad); });
  // everyone knows the lands of their own kind of realm nearby (their part of the world)
  var cap = CB.capitalOf(id);
  if (cap >= 0) for (var i = 0; i < P.length; i++) { var o = st.pv[i].o; if (o && NS[o].t === tg && CB.hav(P[cap].lo, P[cap].la, P[i].lo, P[i].la) < 2600) reveal(id, i); }
}
CB.fogSeed = function () { var st = S(); if (!st.fog) return; humans().forEach(seedKnown); packKnown(); };
function fogMonthly() {
  var st = S(); if (!st.fog) return; var y = CB.year();
  humans().forEach(function (id) {
    if (!alive(id)) return;
    var a = knGet(id);
    // our lands, armies and fleets, and what our allies know
    CB.provsOf(id).forEach(function (p) { if (!a[p]) revealNear(id, p, 300); reveal(id, p); });
    st.A.forEach(function (x) { if (x.o === id) revealNear(id, x.p, 260); });
    (st.F || []).forEach(function (x) { if (x.o === id) revealNear(id, x.p, 420); });
    st.N[id].allies.forEach(function (b) { CB.provsOf(b).forEach(function (p) { reveal(id, p); }); });
    // maps get cheaper over the centuries: after 1650 the known world slowly fills in
    if (y >= 1650) { var share = clamp((y - 1650) / 120, 0, 1) * 0.08; for (var i = 0; i < P.length; i++) if (!a[i] && Math.random() < share) reveal(id, i); }
  });
  tickExplorers();
  if (CB.dateOf(st.day).m === 0) packKnown();
}
// explorers: sent toward an unknown place, revealing land and coast on the way
CB.exploreCost = function (id) { return Math.round(30 + CB.eraLevel(CB.year()) * 4); };
CB.canExplore = function (id, to) {
  var st = S(), n = st.N[id];
  if (!st.fog) return { ok: false, why: 'The whole world is already known in this game.' };
  if ((st.EX || []).filter(function (e) { return e.o === id; }).length >= 2) return { ok: false, why: 'Two expeditions are already out.' };
  if (n.gold < CB.exploreCost(id)) return { ok: false, why: 'Costs ' + CB.exploreCost(id) + ' gold.' };
  var from = CB.capitalOf(id); if (from < 0) return { ok: false, why: 'We need a capital.' };
  var path = explorePath(id, from, to);
  if (!path) return { ok: false, why: n.tech[1] < 3 ? 'Our sailors cannot reach it yet. Seafaring 3 lets explorers cross seas, and 5 lets them cross oceans.' : n.tech[1] < 5 ? 'It lies across the ocean. Explorers need Seafaring 5.' : 'Our explorers cannot find a way there.' };
  return { ok: true, path: path };
};
function explorePath(id, from, to) {
  var st = S(), sea = st.N[id].tech[1];
  // explorers ignore borders, and cross seas and oceans a little earlier than armies
  var dist = {}, prev = {}, q = [[0, from]]; dist[from] = 0;
  while (q.length) {
    q.sort(function (a, b) { return a[0] - b[0]; }); var top = q.shift(), c = top[0], u = top[1];
    if (u === to) { var path = [], x = to; while (x !== from) { path.push(x); x = prev[x]; } return path.reverse(); }
    if (c > 900) break;
    P[u].nb.forEach(function (e) {
      if (P[e.to].x) return; if (e.k === 'e' && sea < 3) return; if (e.k === 'o' && sea < 5) return;
      var nc = c + e.days; if (dist[e.to] === undefined || nc < dist[e.to]) { dist[e.to] = nc; prev[e.to] = u; q.push([nc, e.to]); }
    });
    if (q.length > 4000) q = q.slice(0, 4000);
  }
  return null;
}
CB.sendExplorer = function (id, to) {
  var c = CB.canExplore(id, to); if (!c.ok) return c;
  var st = S(); st.N[id].gold -= CB.exploreCost(id); st.EX = st.EX || [];
  st.EX.push({ o: id, path: c.path, k: 0, to: to });
  return { ok: true, months: Math.ceil(c.path.length / 3) };
};
function tickExplorers() {
  var st = S(); if (!st.EX) return;
  st.EX = st.EX.filter(function (e) {
    if (!alive(e.o)) return false;
    for (var s = 0; s < 3 && e.k < e.path.length; s++) { var p = e.path[e.k++]; revealNear(e.o, p, 380); }
    if (e.k >= e.path.length) {
      var n = revealNear(e.o, e.to, 700);
      st.N[e.o].pres = Math.min(100, st.N[e.o].pres + 5);
      tell(e.o, '🧭 Our explorers reached ' + P[e.to].n + ' and mapped the lands around it (+5 prestige).', 'good', '', e.to);
      st.N[e.o].explored = (st.N[e.o].explored || 0) + 1;
      return false;
    }
    return true;
  });
}

// =====================================================================
// inventions: names for research levels, shown as a tree
// =====================================================================
CB.INVENTIONS = [
  [[0, 'Written laws'], [2, 'Royal courts'], [4, 'Printing press'], [6, 'Banks'], [8, 'Postal roads'], [10, 'Universities'], [12, 'Royal academies'], [14, 'Newspapers'], [16, 'Tax offices'], [18, 'Steam engine'], [20, 'Factories'], [22, 'Census'], [24, 'Telegraph'], [27, 'Public schools'], [30, 'Electricity']],
  [[0, 'Coastal boats'], [2, 'Compass'], [3, 'Sea crossings'], [4, 'Caravels'], [5, 'Star charts'], [7, 'Ocean voyages'], [9, 'Trade companies'], [11, 'Galleons'], [13, 'Ships of the line'], [15, 'Chronometer'], [18, 'Canals'], [21, 'Steamships'], [24, 'Railways'], [27, 'Ironclads'], [30, 'Dreadnoughts']],
  [[0, 'Spears and shields'], [2, 'Longbows'], [3, 'Cannons'], [5, 'Pikes and guns'], [7, 'Musket drill'], [9, 'Bastion forts'], [11, 'Flintlocks'], [13, 'Bayonets'], [15, 'Field guns'], [17, 'Light infantry'], [19, 'Mass armies'], [22, 'Rifles'], [25, 'Breech loaders'], [28, 'Machine guns'], [31, 'Modern artillery']]
];
CB.inventionAt = function (f, lvl) { var last = null; CB.INVENTIONS[f].forEach(function (x) { if (x[0] <= lvl) last = x[1]; }); return last; };
CB.nextInvention = function (f, lvl) { var nx = null; CB.INVENTIONS[f].some(function (x) { if (x[0] > lvl) { nx = x; return true; } return false; }); return nx; };

// =====================================================================
// achievements: goals to chase across games (the page keeps them)
// =====================================================================
function ownsAll(id, names) { var st = S(); return names.every(function (n) { var p = CB.provByName(n); return p >= 0 && st.pv[p].o === id; }); }
function ownsShare(id, list, share) { var st = S(), k = 0; list.forEach(function (i) { if (st.pv[i].o === id) k++; }); return list.length && k >= list.length * share; }
var japan = null, worldN = null;
function japanProvs() { if (!japan) { japan = []; P.forEach(function (p, i) { if (!p.x && p.o0 && (p.o0 === 'JAP')) japan.push(i); }); } return japan; }
CB.ACH = [
  { id: 'rome', n: 'Restore Rome', e: '🏛️', d: 'Rule both Roma and Konstantinopolis.', t: function (id) { return ownsAll(id, ['Roma', 'Konstantinopolis']); } },
  { id: 'japan', n: 'Unite Japan', e: '🗾', d: 'Rule every province of Japan.', t: function (id) { return ownsShare(id, japanProvs(), 1); } },
  { id: 'form', n: 'A New Nation', e: '👑', d: 'Form a new nation like Germany, Italy or Spain.', t: function (id) { return !!S().N[id].formed; } },
  { id: 'big', n: 'Great Power', e: '🌍', d: 'Rule 100 provinces at once.', t: function (id) { return CB.provsOf(id).length >= 100; } },
  { id: 'rich', n: 'Treasure Vault', e: '💰', d: 'Hold 3,000 gold at once.', t: function (id) { return S().N[id].gold >= 3000; } },
  { id: 'sci', n: 'Age of Reason', e: '🔭', d: 'Reach level 20 in every research field.', t: function (id) { return S().N[id].tech.every(function (v) { return v >= 20; }); } },
  { id: 'wars', n: 'Warlord', e: '⚔️', d: 'Win 10 wars in one game.', t: function (id) { return (S().N[id].warsWon || 0) >= 10; } },
  { id: 'crusade', n: 'For the Faith', e: '⛪', d: 'Win a holy war.', t: function (id) { return !!S().N[id].holyWon; } },
  { id: 'fleet', n: 'Rule the Waves', e: '⚓', d: 'Have 60 ships at once.', t: function (id) { return CB.shipsOf ? CB.shipsOf(id) >= 60 : false; } },
  { id: 'admiral', n: 'Master of the Seas', e: '🌊', d: 'Win 10 sea battles in one game.', t: function (id) { return (S().N[id].seaWon || 0) >= 10; } },
  { id: 'trade', n: 'Merchant Prince', e: '🐪', d: 'Earn 40 gold a month from trade routes.', t: function (id) { return CB.routeIncome(id) >= 40; } },
  { id: 'spy', n: 'Spymaster', e: '🕵️', d: 'Pull off 10 spy missions in one game.', t: function (id) { return (S().N[id].spyWins || 0) >= 10; } },
  { id: 'explore', n: 'Around the World', e: '🧭', d: 'Send 8 expeditions that reach their goal.', t: function (id) { return (S().N[id].explored || 0) >= 8; } },
  { id: 'colony', n: 'New World', e: '🏝️', d: 'Rule 20 provinces across the ocean from your capital.', t: function (id) { var st = S(), cap = CB.capitalOf(id); if (cap < 0) return false; var far = 0; CB.provsOf(id).forEach(function (p) { if (Math.abs(P[p].lo - P[cap].lo) > 55) far++; }); return far >= 20; } },
  { id: 'small', n: 'Little Giant', e: '🐜', d: 'Start with 3 provinces or fewer and later rule 30.', t: function (id) { var st = S(); return (st.startSize && st.startSize[id] <= 3) && CB.provsOf(id).length >= 30; } },
  { id: 'survive', n: 'Still Standing', e: '🛡️', d: 'Reach 1910 with your realm alive.', t: function (id) { return CB.year() >= 1910; } },
  { id: 'centuries', n: 'Six Centuries', e: '⏳', d: 'Play from 1300 all the way to 1900.', t: function (id) { return S().sy === 1300 && CB.year() >= 1900; } },
  { id: 'gen', n: 'Famous Commander', e: '⭐', d: 'Have a famous general or admiral serve you.', t: function (id) { return (S().L || []).some(function (l) { return l.o === id && l.fam; }); } },
  { id: 'heir', n: 'Golden Heir', e: '🎓', d: 'Have a ruler with three good traits.', t: function (id) { var r = S().N[id].ruler; return r.tr && r.tr.filter(function (t) { return CB.TRAITS[t].g; }).length >= 3; } },
  { id: 'union', n: 'Crowns United', e: '💍', d: 'Inherit another nation through a royal marriage.', t: function (id) { return Object.keys(S().sub).some(function (c) { var s = S().sub[c]; return s.o === id && s.pu; }); } },
  { id: 'custom', n: 'My Own Realm', e: '🚩', d: 'Play a custom nation for 50 years.', t: function (id) { var st = S(); return !!(st.cus && st.cus[id]) && CB.year() - st.sy >= 50; } },
  { id: 'friends', n: 'Better Together', e: '🤝', d: 'Play 20 years in a game with friends.', t: function (id) { var st = S(); return !!st.mp && CB.year() - (st.mpY || st.sy) >= 20; } }
];
CB.checkAch = function (id) {
  if (!alive(id)) return [];
  var got = [];
  CB.ACH.forEach(function (a) { try { if (a.t(id)) got.push(a.id); } catch (e) {} });
  return got;
};

// =====================================================================
// alliance blocs (for the alliances map)
// =====================================================================
CB.blocs = function () {
  var st = S(), bloc = {}, k = 0;
  NIDS.forEach(function (id) {
    if (!alive(id) || bloc[id] !== undefined) return;
    var lord = CB.topLord(id); if (lord !== id) return;
    var group = [id], q = [id]; bloc[id] = k;
    while (q.length) { var x = q.shift(); st.N[x].allies.concat(CB.subjectsOf(x)).forEach(function (y) { if (bloc[y] === undefined && alive(y)) { bloc[y] = k; group.push(y); q.push(y); } }); }
    k++;
  });
  NIDS.forEach(function (id) { if (alive(id) && bloc[id] === undefined) bloc[id] = bloc[CB.topLord(id)]; });
  return bloc;
};

// =====================================================================
// hooks
// =====================================================================
CB.monthlyHooks.push(function () { leadersMonthly(); mercsMonthly(); holyMonthly(); formMonthly(); spiesMonthly(); tradeMonthly(); reformMonthly(); fogMonthly(); });
CB.newHooks.push(function (opts) {
  var st = S(); st.L = st.L || []; st.TR = []; st.famDone = {};
  st.startSize = {}; NIDS.forEach(function (id) { if (alive(id)) st.startSize[id] = CB.provsOf(id).length; });
  if (opts.fog) { st.fog = 1; st.kn = {}; st.knA = {}; CB.fogSeed(); }
  if (opts.mp) { st.mp = 1; st.mpY = st.sy; }
  // the computer opens trade routes from the start
  NIDS.forEach(function (id) { if (alive(id) && !CB.isHuman(id) && Math.random() < 0.6) { var b = CB.bestRoutes(id, 2); if (b.length) CB.startRoute(id, b[0].p); } });
});
CB.loadHooks.push(function () { var st = S(); if (!st.L) st.L = []; if (!st.TR) st.TR = []; if (!st.famDone) st.famDone = {}; st.knA = {}; formProvs = {}; });
var baseSave = CB.saveData;
CB.saveData = function () { packKnown(); var st = S(), keep = st.knA; delete st.knA; var s = baseSave(); st.knA = keep; return s; };
})();
// runs after the custom nation is placed
CB.newHooks.push(function () {
  var st = CB.S; if (!st.fair) return;
  CB.humansOf().forEach(function (h) {
    if (CB.underdog(h) <= 0) return;
    CB.msg('🛡️ We are a small realm. Our neighbors have promised to leave us in peace until ' + (st.sy + 10) + ', and while we are small we get extra gold, men, research and a stronger capital. Starting a war of our own ends the promise early.', 'good', null, -1, h);
  });
});

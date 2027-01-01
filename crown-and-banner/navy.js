/* Crown & Banner: navies. Fleets sail between coastal provinces, fight sea battles, blockade enemy ports
   and guard sea crossings. Names and text are written for this game. */
(function () {
'use strict';
var CB = window.CB;
var P = CB.P, NS = CB.NS, NIDS = CB.NIDS;
function S() { return CB.S; }
function rnd(n) { return Math.floor(Math.random() * n); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function alive(id) { var n = S().N[id]; return !!n && !!n.alive; }
function tell(id, t, k, who, at) { if (CB.isHuman(id)) CB.msg(t, k, who, at, id); }

// two kinds of ship; their names change with the age
var SHIP = CB.SHIP = {
  w: { n: 'Warships', cost: 40, up: 0.3, atk: 3, hp: 3, bl: 0.5, sp: 1, days: 90 },
  l: { n: 'Light ships', cost: 18, up: 0.1, atk: 1, hp: 1.2, bl: 1, sp: 1.3, days: 50 }
};
var ERA_NAMES = [[1300, 'Cogs', 'Galleys'], [1450, 'Carracks', 'Caravels'], [1550, 'Galleons', 'Fluyts'], [1650, 'Ships of the line', 'Frigates'], [1820, 'Steam frigates', 'Gunboats'], [1860, 'Ironclads', 'Cruisers']];
CB.shipName = function (t, y) { y = y || CB.year(); var e = ERA_NAMES[0]; ERA_NAMES.forEach(function (x) { if (y >= x[0]) e = x; }); return t === 'w' ? e[1] : e[2]; };

// ---------- the sea map: coastal provinces joined along coasts and across seas ----------
var FNB = null;
function seaGraph() {
  if (FNB) return FNB;
  FNB = P.map(function () { return []; });
  P.forEach(function (p, a) {
    if (!p.co || p.x) return;
    p.nb.forEach(function (e) {
      var b = e.to; if (!P[b].co || P[b].x) return;
      var days = e.k === 'l' ? e.km / 70 + 1 : e.k === 's' ? e.km / 45 + 1 : e.k === 'e' ? e.km / 95 + 3 : e.km / 130 + 6;
      FNB[a].push({ to: b, k: e.k, days: Math.max(1, Math.round(days)) });
    });
  });
  return FNB;
}
CB.seaGraph = seaGraph;
function seaOk(o, k) { var d = S().N[o].tech[1]; if (k === 'o') return d >= 7; if (k === 'e') return d >= 2; return true; }
function hpush(a, c, v) { a.push([c, v]); var i = a.length - 1; while (i > 0) { var p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; var t = a[p]; a[p] = a[i]; a[i] = t; i = p; } }
function hpop(a) { var top = a[0], last = a.pop(); if (a.length) { a[0] = last; var i = 0; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === i) break; var t = a[m]; a[m] = a[i]; a[i] = t; i = m; } } return top; }
function fleetSearch(o, from, goal, maxDays, speed) {
  var G = seaGraph(), dist = {}, prev = {}, q = [[0, from]]; dist[from] = 0;
  while (q.length) {
    var top = hpop(q), c = top[0], u = top[1];
    if (c > dist[u]) continue;
    if (u !== from && goal(u, c)) { var path = [], x = u; while (x !== from) { path.push(x); x = prev[x]; } return { path: path.reverse(), days: c, to: u }; }
    if (c > maxDays) break;
    G[u].forEach(function (e) { if (!seaOk(o, e.k)) return; var nc = c + e.days / speed; if (dist[e.to] === undefined || nc < dist[e.to]) { dist[e.to] = nc; prev[e.to] = u; hpush(q, nc, e.to); } });
  }
  return null;
}
CB.fleetSearch = fleetSearch;

// ---------- fleets ----------
CB.fleetById = function (id) { var F = S().F || []; for (var k = 0; k < F.length; k++) if (F[k].id === id) return F[k]; return null; };
CB.fleetsOf = function (id) { return (S().F || []).filter(function (f) { return f.o === id; }); };
CB.shipsOf = function (id) { var t = 0; CB.fleetsOf(id).forEach(function (f) { t += f.ships.length; }); (S().FQ || []).forEach(function (q) { if (q.o === id) t++; }); return t; };
CB.navalLimit = function (id) { var st = S(), c = 0, h = 0; for (var i = 0; i < st.pv.length; i++) { var pv = st.pv[i]; if (pv.o === id && P[i].co) { c++; if (pv.b & 8) h++; } } return Math.round(c * 0.8 + h * 2 + (c ? 4 : 0)); };
function fspeed(f) { return f.ships.every(function (s) { return s.t === 'l'; }) ? 1.3 : 1; }
CB.fleetSpeed = fspeed;
function techMul(o) { return 1 + S().N[o].tech[1] * 0.05; }
CB.fleetPower = function (f) { var t = 0; f.ships.forEach(function (s) { t += SHIP[s.t].atk * Math.max(0.15, s.h); }); var l = f.ldr ? CB.leaderById(f.ldr) : null; return t * techMul(f.o) * (l && l.o === f.o ? 1 + l.sk * 0.07 : 1); };
CB.blockPower = function (f) { var t = 0; f.ships.forEach(function (s) { t += SHIP[s.t].bl * (s.h > 0.3 ? 1 : 0.4); }); return t; };
CB.fleetLeader = function (f) { var l = f.ldr ? CB.leaderById(f.ldr) : null; return l && l.o === f.o ? l : null; };
function spawnFleet(o, p, ships) { var st = S(); st.F = st.F || []; var f = { id: st.nextId++, o: o, p: p, ships: ships, path: [], prog: 0, ed: 0, ldr: 0, ret: 0 }; st.F.push(f); return f; }
CB.spawnFleet = spawnFleet;
CB.canBuildShip = function (id, p, t) {
  var st = S(), pv = st.pv[p], n = st.N[id];
  if (!P[p].co) return { ok: false, why: 'Ships need a coast.' };
  if (pv.o !== id || pv.c !== id) return { ok: false, why: 'Not our province.' };
  if (t === 'w' && n.tech[1] < 2) return { ok: false, why: 'Warships need Seafaring 2.' };
  var c = SHIP[t].cost; if (n.gold < c) return { ok: false, why: 'Costs ' + c + ' gold.' };
  if (CB.shipsOf(id) >= CB.navalLimit(id) + 6) return { ok: false, why: 'Our ports cannot keep more ships (limit ' + CB.navalLimit(id) + '). Build harbors.' };
  return { ok: true, cost: c };
};
CB.buildShip = function (id, p, t) {
  var c = CB.canBuildShip(id, p, t); if (!c.ok) return c;
  var st = S(); st.N[id].gold -= c.cost; st.FQ = st.FQ || [];
  st.FQ.push({ o: id, p: p, t: t, done: st.day + Math.round(SHIP[t].days * ((st.pv[p].b & 8) ? 0.6 : 1)) });
  return { ok: true };
};
CB.buildShips = function (id, p, t, n) { var k = 0, why = ''; for (; k < n; k++) { var r = CB.buildShip(id, p, t); if (!r.ok) { why = r.why; break; } } return { ok: k > 0, n: k, why: why }; };
CB.moveFleet = function (f, to) {
  if (f.p === to) { f.path = []; f.prog = 0; return true; }
  var r = fleetSearch(f.o, f.p, function (u) { return u === to; }, 600, fspeed(f));
  if (!r) return false;
  f.path = r.path; f.prog = 0; f.ed = edgeDaysF(f, f.p, f.path[0]); f.mis = '';
  return true;
};
CB.fleetPathTo = function (f, to) { return fleetSearch(f.o, f.p, function (u) { return u === to; }, 600, fspeed(f)); };
function edgeDaysF(f, u, v) { var G = seaGraph()[u]; for (var k = 0; k < G.length; k++) if (G[k].to === v) return Math.max(1, Math.round(G[k].days / fspeed(f))); return 6; }
CB.fleetEta = function (f) { if (!f.path.length) return 0; var t = (f.ed || 0) - f.prog, u = f.path[0]; for (var k = 1; k < f.path.length; k++) { t += edgeDaysF(f, u, f.path[k]); u = f.path[k]; } return Math.max(1, Math.round(t)); };
CB.stopFleet = function (f) { if (!f || f.ret) return { ok: false }; f.path = []; f.prog = 0; return { ok: true }; };
CB.mergeFleets = function (f, others) { var st = S(); others.forEach(function (o) { if (o === f || o.o !== f.o) return; f.ships = f.ships.concat(o.ships); if (!f.ldr && o.ldr) f.ldr = o.ldr; st.F.splice(st.F.indexOf(o), 1); }); };
CB.splitFleet = function (f) { if (f.ships.length < 2) return null; var h = Math.floor(f.ships.length / 2); var g = spawnFleet(f.o, f.p, f.ships.splice(h)); return g; };
CB.scrapFleet = function (f) { var st = S(); st.F.splice(st.F.indexOf(f), 1); };
function hostileF(a, b) { return a !== b && CB.atWar(a, b); }
function friendlyPort(o, p) { var pv = S().pv[p]; return pv.o && (pv.o === o || CB.friendly(o, pv.o)) && (pv.c === pv.o || pv.c === o); }
CB.fleetHome = function (f) {
  var r = fleetSearch(f.o, f.p, function (u) { return friendlyPort(f.o, u) && !enemyFleetAt(f.o, u); }, 400, fspeed(f));
  if (r) { f.path = r.path; f.prog = 0; f.ed = edgeDaysF(f, f.p, f.path[0]); return true; }
  return false;
};

// ---------- daily: where fleets are, blockades and sea lanes ----------
var atD = -1, atMap = {}, blkMap = {};
function fleetMaps(force) {
  var st = S(); if (!force && atD >= 0 && (atD === st.day || (CB.inTick && atD === st.day - 1))) return; atD = st.day; atMap = {}; blkMap = {};
  (st.F || []).forEach(function (f) { if (!f.path.length || f.prog === 0) (atMap[f.p] = atMap[f.p] || []).push(f); });
  Object.keys(atMap).forEach(function (k) {
    var p = +k, pv = st.pv[p]; if (!pv.o) return;
    var ctrl = pv.c && pv.c !== 'REB' ? pv.c : pv.o, pow = 0, def = false;
    atMap[k].forEach(function (f) { if (f.ret) return; if (hostileF(f.o, ctrl)) pow += CB.blockPower(f); else if (f.o === ctrl || CB.friendly(f.o, ctrl)) def = true; });
    if (pow >= Math.max(1, pv.d / 10) && !def) blkMap[p] = 1;
  });
}
function enemyFleetAt(o, p) { fleetMaps(); var l = atMap[p]; if (!l) return false; for (var k = 0; k < l.length; k++) if (!l[k].ret && hostileF(o, l[k].o)) return true; return false; }
function friendFleetAt(o, p) { fleetMaps(); var l = atMap[p]; if (!l) return false; for (var k = 0; k < l.length; k++) if (l[k].o === o || CB.friendly(o, l[k].o)) return true; return false; }
CB.blockaded = function (p) { fleetMaps(); return !!blkMap[p]; };
CB.fleetsAt = function (p) { fleetMaps(); return atMap[p] || []; };
// an army may cross the sea unless an enemy fleet holds either shore and none of ours is there
CB.seaLane = function (o, u, v) {
  if (o === 'REB') return true;
  fleetMaps(); if (!atMap[u] && !atMap[v]) return true;
  if (enemyFleetAt(o, u) && !friendFleetAt(o, u)) return false;
  if (enemyFleetAt(o, v) && !friendFleetAt(o, v)) return false;
  return true;
};
CB.fleetUpkeep = function (id) { var t = 0; (S().F || []).forEach(function (f) { if (f.o !== id) return; f.ships.forEach(function (s) { t += SHIP[s.t].up; }); }); return t * (CB.inWar(id) ? 1 : 0.6); };

function tickFleets() {
  var st = S(); if (!st.F) st.F = [];
  // shipyards
  if (st.FQ && st.FQ.length) for (var q = st.FQ.length - 1; q >= 0; q--) {
    var b = st.FQ[q]; if (b.done > st.day) continue; st.FQ.splice(q, 1);
    if (st.pv[b.p].o !== b.o || !alive(b.o)) continue;
    var here = st.F.find(function (f) { return f.o === b.o && f.p === b.p && !f.path.length; });
    var sh = { t: b.t, h: 1 };
    if (here) here.ships.push(sh); else spawnFleet(b.o, b.p, [sh]);
  }
  // sailing
  st.F.forEach(function (f) {
    if (!f.path.length) { if (f.ret) f.ret = 0; return; }
    if (!f.ed) f.ed = edgeDaysF(f, f.p, f.path[0]);
    f.prog++;
    if (f.prog >= f.ed) { f.p = f.path.shift(); f.prog = 0; f.ed = f.path.length ? edgeDaysF(f, f.p, f.path[0]) : 0; if (!f.path.length) f.ret = 0; }
  });
  fleetMaps(true);
  // sea battles where enemy fleets meet
  Object.keys(atMap).forEach(function (k) {
    var l = atMap[k]; if (l.length < 2) return;
    var a = l.find(function (f) { return !f.ret && l.some(function (g) { return !g.ret && hostileF(f.o, g.o); }); });
    if (!a) return;
    var sideA = l.filter(function (f) { return !f.ret && (f.o === a.o || CB.friendly(f.o, a.o)); });
    var sideB = l.filter(function (f) { return !f.ret && l.some(function (g) { return g === a; }) && hostileF(f.o, a.o); });
    if (sideB.length) seaBattle(+k, sideA, sideB);
  });
  // repairs in friendly ports, wear at sea
  if (st.day % 5 === 0) st.F.forEach(function (f) {
    var port = friendlyPort(f.o, f.p) && !f.path.length;
    f.ships.forEach(function (s) { if (port) s.h = Math.min(1, s.h + 0.05); else if (s.h > 0.3 && Math.random() < 0.1) s.h -= 0.01; });
  });
  st.F = st.F.filter(function (f) { return f.ships.length && alive(f.o); });
}
function seaBattle(p, A, B) {
  var st = S(), pa = 0, pb = 0;
  A.forEach(function (f) { pa += CB.fleetPower(f); }); B.forEach(function (f) { pb += CB.fleetPower(f); });
  var la = 0, lb = 0;
  for (var round = 0; round < 4; round++) {
    var ra = pa * (0.75 + Math.random() * 0.5), rb = pb * (0.75 + Math.random() * 0.5);
    lb += hurt(B, ra * 0.16); la += hurt(A, rb * 0.16);
    pa = 0; pb = 0; A.forEach(function (f) { pa += CB.fleetPower(f); }); B.forEach(function (f) { pb += CB.fleetPower(f); });
    if (!pa || !pb) break;
  }
  var aWon = pa >= pb, W = aWon ? A : B, L = aWon ? B : A, wo = W[0].o, lo = L[0].o;
  var lostW = aWon ? la : lb, lostL = aWon ? lb : la;
  L.forEach(function (f) { if (f.ships.length) { f.ret = 1; if (!CB.fleetHome(f)) f.ships = []; } });
  var w = CB.warOf(wo, lo);
  if (w) { var v = clamp(1 + lostL * 0.8, 1, 8); w.bs += CB.sideOf(w, wo) === 'A' ? v : -v; }
  st.N[wo].pres = Math.min(100, st.N[wo].pres + 2); st.N[lo].pres = Math.max(-100, st.N[lo].pres - 2);
  st.N[wo].seaWon = (st.N[wo].seaWon || 0) + 1;
  var all = A.concat(B).map(function (f) { return f.o; });
  CB.humansOf().forEach(function (h) {
    if (all.indexOf(h) < 0) return;
    var won = W.some(function (f) { return f.o === h; });
    CB.msg((won ? '⚓ Victory at sea near ' : '⚓ Defeat at sea near ') + P[p].n + '! We lost ' + (won ? lostW : lostL) + ' ships, the enemy lost ' + (won ? lostL : lostW) + '.' + (won ? '' : ' Our fleet is sailing home.'), won ? 'good' : 'bad', won ? lo : wo, p, h);
    if (CB.onSeaBattle) CB.onSeaBattle(p, won);
  });
  st.F = st.F.filter(function (f) { return f.ships.length; });
}
function hurt(side, dmg) {
  var ships = []; side.forEach(function (f) { f.ships.forEach(function (s) { ships.push({ s: s, f: f }); }); });
  if (!ships.length) return 0;
  var sunk = 0, per = dmg / ships.length;
  ships.forEach(function (x) { x.s.h -= per / SHIP[x.s.t].hp * (0.6 + Math.random() * 0.8); });
  side.forEach(function (f) { var before = f.ships.length; f.ships = f.ships.filter(function (s) { return s.h > 0.02; }); sunk += before - f.ships.length; });
  return sunk;
}

// ---------- the computer's navies ----------
function navyMonthly() {
  var st = S();
  NIDS.forEach(function (id) {
    var n = st.N[id]; if (!n.alive || CB.isHuman(id)) return;
    var lim = CB.navalLimit(id); if (lim < 5) return;
    var have = CB.shipsOf(id), war = CB.inWar(id);
    var want = Math.round(lim * (war ? 0.9 : 0.55) * (NS[id].g === 'r' ? 1.3 : 1) * (n.tech[1] >= 4 ? 1 : 0.6));
    if (have < want && n.gold > (war ? 60 : 110)) {
      var port = bestPort(id); if (port >= 0) { var t = n.tech[1] >= 2 && Math.random() < 0.45 ? 'w' : 'l'; CB.buildShip(id, port, t); }
    }
    // gather fleets in one port when at peace
    var fl = CB.fleetsOf(id);
    if (fl.length > 1 && !war) { var main = fl.sort(function (a, b) { return b.ships.length - a.ships.length; })[0]; fl.forEach(function (f) { if (f !== main && !f.path.length) { if (f.p === main.p) CB.mergeFleets(main, [f]); else CB.moveFleet(f, main.p); } }); }
  });
}
function navyThink() {
  var st = S(); if (st.day % 10) return;
  var pw = {}; (st.F || []).forEach(function (g) { pw[g.id] = CB.fleetPower(g); });
  (st.F || []).forEach(function (f) {
    if (CB.isHuman(f.o) || f.path.length || f.ret) return;
    var wars = CB.warsOf(f.o);
    if (!wars.length) { var home = CB.capitalOf(f.o); var hp = P[home] && P[home].co ? home : bestPort(f.o); if (hp >= 0 && f.p !== hp && Math.random() < 0.2) CB.moveFleet(f, hp); return; }
    var my = pw[f.id];
    // hunt a weaker enemy fleet nearby, else blockade a rich enemy port
    var prey = null, pv = -1;
    (st.F || []).forEach(function (g) { if (!hostileF(f.o, g.o) || g.ret) return; var gp = pw[g.id]; if (gp < my * 0.8) { var v = gp * 2 - Math.abs(P[g.p].lo - P[f.p].lo) - Math.abs(P[g.p].la - P[f.p].la); if (v > pv) { pv = v; prey = g; } } });
    if (prey && Math.abs(P[prey.p].lo - P[f.p].lo) + Math.abs(P[prey.p].la - P[f.p].la) < 25) { CB.moveFleet(f, prey.p); return; }
    var danger = (st.F || []).some(function (g) { return hostileF(f.o, g.o) && pw[g.id] > my * 1.3 && Math.abs(P[g.p].lo - P[f.p].lo) + Math.abs(P[g.p].la - P[f.p].la) < 8; });
    if (danger) { CB.fleetHome(f); return; }
    if (CB.blockaded(f.p) && hostileF(f.o, st.pv[f.p].c || st.pv[f.p].o)) return;
    if (f.ships.length < 3 || Math.random() < 0.5) return;
    var r = fleetSearch(f.o, f.p, function (u) { var q = st.pv[u]; return q.o && q.d >= 4 && hostileF(f.o, q.c && q.c !== 'REB' ? q.c : q.o) && !enemyFleetAt(f.o, u); }, 30, fspeed(f));
    if (r) { f.path = r.path; f.prog = 0; f.ed = edgeDaysF(f, f.p, f.path[0]); }
  });
}
function bestPort(id) { var st = S(), best = -1, bv = -1; CB.provsOf(id).forEach(function (p) { if (!P[p].co || st.pv[p].c !== id) return; var v = st.pv[p].d + ((st.pv[p].b & 8) ? 6 : 0) + (st.pv[p].cap ? 4 : 0); if (v > bv) { bv = v; best = p; } }); return best; }
CB.bestPort = bestPort;

// ---------- starting fleets ----------
function startFleets() {
  var st = S(); st.F = []; st.FQ = []; atD = -1;
  NIDS.forEach(function (id) {
    if (!alive(id)) return; var lim = CB.navalLimit(id); if (lim < 6 || st.N[id].tech[1] < 1) return;
    var port = bestPort(id); if (port < 0) return;
    var k = Math.round(lim * 0.35), ships = [];
    for (var j = 0; j < k; j++) ships.push({ t: st.N[id].tech[1] >= 2 && j % 3 === 0 ? 'w' : 'l', h: 1 });
    if (ships.length) spawnFleet(id, port, ships);
  });
}
CB.newHooks.push(startFleets);
// a save from before navies existed gets the same starting fleets
CB.loadHooks.push(function () { var st = S(); if (!st.F) { startFleets(); st.F = st.F || []; } if (!st.FQ) st.FQ = []; atD = -1; });
CB.dailyHooks.push(function () { tickFleets(); navyThink(); });
CB.monthlyHooks.push(navyMonthly);
})();

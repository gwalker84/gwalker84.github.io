/* Crown & Banner: computer-run nations (economy, diplomacy, wars, peace and armies). */
(function () {
'use strict';
var CB = window.CB;
var P = CB.P, NS = CB.NS, NIDS = CB.NIDS;
function S() { return CB.S; }
function rnd(n) { return Math.floor(Math.random() * n); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

function isAI(id) { return !CB.isHuman(id); }
function hum(id) { return CB.isHuman(id); }
function personalityAggr(id) {
  var g = NS[id].g, base = S().N[id].aggr;
  var k = { h: 1.35, k: 1, o: 1.1, tr: 0.7, r: 0.6, t: 0.5 }[g] || 1;
  var diff = { easy: 0.75, normal: 1, hard: 1.2 }[S().diff] || 1;
  return base * k * diff;
}
function allyPower(id, enemy, attacking) {
  var t = CB.strengthOf(id), best = 0;
  CB.subjectsOf(id).forEach(function (c) { t += CB.strengthOf(c); });
  S().N[id].allies.forEach(function (a) {
    if (a === enemy || CB.allied(a, enemy) || CB.inWar(a)) return;
    var v = CB.strengthOf(a) * (CB.opinion(a, id) > 20 ? 0.7 : 0.3);
    // when a computer nation attacks, only one computer ally answers its call
    if (attacking) { if (!hum(a) && v > best) best = v; } else t += v;
  });
  return t + best;
}
function defPower(target, attacker) {
  var lord = CB.topLord(target);
  var t = CB.strengthOf(lord);
  CB.subjectsOf(lord).forEach(function (c) { t += CB.strengthOf(c); });
  S().N[lord].allies.forEach(function (a) { if (a !== attacker && !CB.allied(a, attacker)) t += CB.strengthOf(a) * (hum(a) ? 1 : 0.8); });
  S().coal.forEach(function (c) { if (c.t === attacker) c.m.forEach(function (m) { t += CB.strengthOf(m) * 0.7; }); });
  return t;
}

// ---------- monthly ----------
CB.aiMonthly = function () {
  var st = S();
  var aiWars = st.wars.filter(function (w) { return !hum(w.la) && !hum(w.ld); }).length;
  var alive = NIDS.filter(function (id) { return st.N[id].alive; });
  coalitions(alive);
  alive.forEach(function (id) {
    if (!isAI(id)) return;
    var n = st.N[id];
    economy(id, n);
    diplomacy(id, n);
    if (!CB.inWar(id) && aiWars < alive.length / 10) { if (maybeWar(id, n)) aiWars++; }
    peaceTalks(id, n);
  });
};

function economy(id, n) {
  var st = S();
  var inc = CB.income(id);
  var atWar = CB.inWar(id);
  if (n.loans && n.gold > 160 && !atWar) CB.repayLoan(id);
  n.focus = atWar ? 2 : (n.aggr > 0.6 ? 2 : (NS[id].g === 'r' || P[CB.capitalOf(id)] && P[CB.capitalOf(id)].co) ? 1 : 0);
  if (n.stab < 1 && n.gold > CB.stabCost(id) + 20) CB.raiseStab(id);
  var provs = CB.provsOf(id);
  // army size
  var fl = CB.forceLimit(id), regs = CB.regsOf(id);
  var want = Math.round(fl * (atWar ? 1.05 : 0.7 + personalityAggr(id) * 0.15));
  if (regs < want && n.mp >= 1000) {
    var where = recruitProv(id, provs);
    if (where >= 0) {
      for (var k = 0; k < 3 && regs < want; k++) {
        var cavShare = NS[id].g === 'h' ? 0.45 : 0.2;
        var t = n.tech[2] >= 3 && Math.random() < 0.15 ? 'a' : (Math.random() < cavShare ? 'c' : 'i');
        if (!CB.canRecruit(id, where, t).ok) t = 'i';
        if (n.gold < (atWar ? 10 : 30) + 10) break;
        if (CB.recruit(id, where, t).ok) regs++; else break;
      }
    }
  } else if (!atWar && regs > fl * 1.2 && inc.net < 0) {
    // disband the weakest regiments
    var arms = st.A.filter(function (a) { return a.o === id; });
    if (arms.length) { var a = arms[arms.length - 1]; a.regs.pop(); if (!a.regs.length) st.A.splice(st.A.indexOf(a), 1); }
  }
  // buildings
  var reserve = atWar ? 80 : 40;
  if (n.gold > reserve + 60) {
    var best = null, bs = 0;
    provs.forEach(function (p) {
      var pv = st.pv[p]; if (pv.c !== id) return;
      CB.BLD.forEach(function (b) {
        var c = CB.canBuild(id, p, b.k); if (!c.ok || c.cost > n.gold - reserve) return;
        var v = 0;
        if (b.k === 'market') v = pv.d * 1.2; else if (b.k === 'harbor') v = pv.d * 0.8; else if (b.k === 'temple') v = Math.max(0, pv.u) * 3 + pv.d * 0.2;
        else if (b.k === 'barracks') v = n.mp < CB.mpMax(id) * 0.3 ? pv.d : pv.d * 0.3;
        else if (b.k === 'fort') v = (pv.cap ? 6 : 0) + (borderProv(id, p) ? pv.d * 0.6 : 0) - 2;
        v /= c.cost / 50;
        if (v > bs) { bs = v; best = [p, b.k]; }
      });
    });
    if (best && bs > 2) CB.build(id, best[0], best[1]);
  }
  if (!atWar && n.gold > 350) { var cap = CB.capitalOf(id); var tgt = provs.sort(function (a, b) { return st.pv[b].d - st.pv[a].d; })[rnd(Math.min(3, provs.length))]; if (tgt !== undefined && st.pv[tgt].c === id) CB.invest(id, tgt); }
  // colonies
  if (n.gold > 70 && n.cols.length < 1 + (n.tech[1] >= 4 ? 1 : 0) + (n.tech[1] >= 8 ? 1 : 0)) {
    var cand = null, cs = -1e9;
    provs.forEach(function (p) {
      P[p].nb.forEach(function (e) {
        var q = e.to; var pq = st.pv[q];
        if (pq.o || pq.colBy || P[q].x) return;
        var v = 10 - pq.nat + (P[q].co ? 2 : 0) + Math.random() * 3;
        if (v > cs && CB.canColonize(id, q).ok) { cs = v; cand = q; }
      });
    });
    if (cand === null && n.tech[1] >= 7 && Math.random() < 0.3 && ['w', 'e'].indexOf(NS[id].t) >= 0 && provs.some(function (p) { return P[p].co; })) {
      for (var tries = 0; tries < 40; tries++) { var q = rnd(P.length); if (!st.pv[q].o && !P[q].x && P[q].co && !st.pv[q].colBy && CB.canColonize(id, q).ok) { cand = q; break; } }
    }
    if (cand !== null) CB.colonize(id, cand);
  }
}
function borderProv(id, p) { return P[p].nb.some(function (e) { var o = S().pv[e.to].o; return o && o !== id && (e.k === 'l' || e.k === 's'); }); }
function recruitProv(id, provs) {
  var st = S(); var cap = CB.capitalOf(id);
  if (cap >= 0 && st.pv[cap].c === id && !st.sieges[cap]) return cap;
  var ok = provs.filter(function (p) { return st.pv[p].c === id && !st.sieges[p]; });
  if (!ok.length) return -1;
  ok.sort(function (a, b) { return st.pv[b].d - st.pv[a].d; });
  return ok[0];
}

function diplomacy(id, n) {
  var st = S();
  if (CB.overlordOf(id)) {
    // vassal: maybe break free
    var lord = CB.overlordOf(id);
    if (!CB.inWar(lord) || Math.random() < 0.2) {
      var op = CB.opinion(id, lord);
      if (op < -40 && CB.strengthOf(id) > CB.strengthOf(lord) * 0.7 && Math.random() < 0.08) {
        CB.release(id); CB.addOm(lord, id, -80);
        var w = CB.declareWar(id, lord);
        if (w && hum(lord)) CB.msg(NS[id].n + ' rose up to break free from your rule!', 'war', id, -1, lord);
      }
    }
    return;
  }
  // free envoys: improve relations with a useful friend, or forge a claim
  var free = CB.envoys(id) - n.env.length;
  if (free > 0) {
    var nbrs = CB.neighbors(id).filter(function (x) { return st.N[x].alive; });
    var aggr = personalityAggr(id);
    if (aggr > 0.55 && nbrs.length && Math.random() < 0.5 && !n.env.some(function (e) { return e.k === 'fab'; })) {
      // pick a weak neighbor and a province of theirs next to us
      var tgt = nbrs.filter(function (x) { return !CB.friendly(id, x) && CB.strengthOf(x) < CB.strengthOf(id) * 1.2; })[0];
      if (tgt) {
        var provs = CB.provsOf(tgt).filter(function (p) { return P[p].nb.some(function (e) { return (e.k === 'l' || e.k === 's') && st.pv[e.to].o === id; }) && !(n.claims[p] > st.day); });
        if (provs.length) { provs.sort(function (a, b) { return st.pv[b].d - st.pv[a].d; }); CB.startEnvoy(id, 'fab', tgt, provs[0]); }
      }
    } else {
      var friends = n.allies.concat(nbrs.filter(function (x) { return CB.opinion(x, id) > -30; })).filter(function (x) { return !n.env.some(function (e) { return e.k === 'imp' && e.t === x; }) && (st.N[x].ir[id] || 0) < 80; });
      if (friends.length) CB.startEnvoy(id, 'imp', friends[rnd(friends.length)]);
    }
  }
  // alliances: look for one if we have few
  if (n.allies.length < 2 && Math.random() < 0.25) {
    var cands = [];
    CB.neighbors(id).forEach(function (x) { cands.push(x); CB.neighbors(x).forEach(function (y) { if (y !== id) cands.push(y); }); });
    cands = cands.filter(function (x, i) { return cands.indexOf(x) === i && st.N[x].alive && !CB.allied(id, x) && !CB.atWar(id, x) && !CB.overlordOf(x); });
    cands.sort(function () { return Math.random() - 0.5; });
    for (var k = 0; k < Math.min(4, cands.length); k++) {
      var c = cands[k];
      if (hum(c)) {
        if (CB.allianceScore(c, id).v > 10 && CB.opinion(id, c) > 30 && !(n.rejected['ask' + c] > st.day) && CB.onAsk) { n.rejected['ask' + c] = st.day + 730; CB.onAsk('alliance', id, c); break; }
        continue;
      }
      if (CB.allianceScore(id, c).v > 0 && CB.allianceScore(c, id).v > 0) { CB.ally(id, c); break; }
    }
  }
  // drop allies we have come to hate
  n.allies.slice().forEach(function (a) { if (CB.opinion(id, a) < -40 && !CB.atWar(id, a) && !CB.warsOf(id).some(function (w) { return CB.sideOf(w, a) === CB.sideOf(w, id); })) CB.breakAlliance(id, a); });
  // royal marriages
  if (NS[id].g === 'k' && n.rm.length < 2 && Math.random() < 0.05) { var al = n.allies.filter(function (a) { return !hum(a) && n.rm.indexOf(a) < 0; })[0]; if (al) CB.royalMarriage(id, al); }
  // vassals: annex after 10 years, or offer vassalage to tiny neighbors
  CB.subjectsOf(id).forEach(function (c) { if (hum(c)) return; if (st.day - st.sub[c].since > 3650 && !n.env.some(function (e) { return e.k === 'annex' && e.t === c; }) && n.gold > CB.devOf(c) * 5 + 50) CB.startEnvoy(id, 'annex', c); });
  if (!CB.inWar(id) && Math.random() < 0.05) {
    var small = CB.neighbors(id).filter(function (x) { return !hum(x) && st.N[x].alive && !CB.overlordOf(x) && CB.devOf(x) < CB.devOf(id) / 6; });
    if (small.length) { var s = small[rnd(small.length)]; if (CB.vassalScore(id, s).v > 0) { CB.makeSubject(s, id); } }
  }
}

function maybeWar(id, n) {
  var st = S();
  if (CB.overlordOf(id)) return false;
  if (n.stab < 0 || n.we > 4 || n.gold < -20) return false;
  if (st.day - n.lastWar < 365 * (1.5 + Math.random() * 2)) return false;
  var aggr = personalityAggr(id);
  if (Math.random() > aggr * 0.25) return false;
  var regs = CB.regsOf(id); if (regs < CB.forceLimit(id) * 0.55) return false;
  var nbrs = CB.neighbors(id);
  var best = null, bv = 0;
  nbrs.forEach(function (t) {
    if (!st.N[t].alive || CB.friendly(id, t) || st.N[id].truce[t] > st.day || CB.atWar(id, t)) return;
    if (CB.sheltered(t) || CB.sheltered(CB.topLord(t))) return;
    var lord = CB.topLord(t); if (lord === id || st.N[id].truce[lord] > st.day) return;
    var mine = allyPower(id, lord, true), theirs = defPower(t, id);
    var ratio = mine / Math.max(0.5, theirs);
    var need = 1.6 - aggr * 0.4;
    if (ratio < need) return;
    var claim = CB.hasClaimOn(id, t);
    var v = ratio + (claim ? 1.5 : 0) + (st.N[id].rel !== st.N[t].rel ? 0.4 : 0) - (hum(t) ? 0.3 : 0) + Math.random();
    if (!claim && n.stab < 1) v -= 1;
    if (v > bv) { bv = v; best = t; }
  });
  if (!best) return false;
  var w = CB.declareWar(id, best);
  return !!w;
}

function coalitions(alive) {
  var st = S();
  st.coal = [];
  alive.forEach(function (t) {
    var mem = alive.filter(function (m) { return m !== t && (st.N[m].ae[t] || 0) > 50 && CB.opinion(m, t) < -20 && !CB.friendly(m, t) && !CB.overlordOf(m); });
    if (mem.length < 2) return;
    st.coal.push({ t: t, m: mem });
    if (hum(t) && !st.N[t].coalWarned) { st.N[t].coalWarned = 1; CB.msg('Your conquests scared your neighbors. ' + mem.length + ' nations formed a coalition against you: ' + mem.map(function (m) { return NS[m].n; }).join(', ') + '.', 'bad', '', -1, t); }
    // coalition war when they feel strong enough
    if (CB.inWar(t)) return;
    var power = 0; mem.forEach(function (m) { power += CB.strengthOf(m); });
    var lead = mem.slice().sort(function (a, b) { return CB.strengthOf(b) - CB.strengthOf(a); })[0];
    if (hum(lead) || st.N[lead].truce[t] > st.day || CB.inWar(lead)) return;
    if (power > allyPower(t, lead) * 1.2 && Math.random() < 0.15) {
      var w = CB.declareWar(lead, t);
      if (w) { mem.forEach(function (m) { if (m !== lead && w.A.indexOf(m) < 0 && w.D.indexOf(m) < 0 && !hum(m) && !CB.overlordOf(m)) w.A.push(m); }); w.name = 'Coalition against ' + NS[t].n; CB.rebuildWarCache(); }
    }
  });
  alive.forEach(function (t) { if (!st.coal.some(function (c) { return c.t === t; })) st.N[t].coalWarned = 0; });
}

function peaceTalks(id, n) {
  var st = S();
  CB.warsOf(id).forEach(function (w) {
    if (w.la !== id && w.ld !== id) return;
    var side = w.la === id ? 'A' : 'D';
    var other = side === 'A' ? w.ld : w.la;
    var ws = side === 'A' ? w.ws : -w.ws;
    var months = (st.day - w.start) / 30;
    if (w.lastTalk && st.day - w.lastTalk < 90) return;
    // winning: demand land
    if (ws >= 25 || (months > 20 && ws >= 10)) {
      var valid = CB.peaceValidProvs(w, side);
      var mineSide = side === 'A' ? w.A : w.D;
      valid.sort(function (a, b) {
        var na = P[a].nb.some(function (e) { return mineSide.indexOf(st.pv[e.to].o) >= 0; }) ? 1 : 0, nb = P[b].nb.some(function (e) { return mineSide.indexOf(st.pv[e.to].o) >= 0; }) ? 1 : 0;
        return (nb - na) * 100 + st.pv[b].d - st.pv[a].d;
      });
      var terms = { provs: [] };
      var limit = Math.min(100, ws + (hum(other) ? 0 : 10));
      for (var k = 0; k < valid.length; k++) {
        terms.provs.push(valid[k]);
        if (CB.peaceCost(w, side, terms) > limit) { terms.provs.pop(); }
      }
      if (!terms.provs.length) { if (ws > 30) terms.gold = Math.round(Math.max(20, st.N[other].gold * 0.5)); else return; }
      w.lastTalk = st.day;
      if (hum(other)) { if (CB.onPeaceOffer) CB.onPeaceOffer(w, side, terms, id, false, other); return; }
      if (CB.aiAcceptPeace(w, side, terms).ok) CB.makePeace(w, side, terms);
      return;
    }
    // losing badly: give up land
    if (ws <= -30 || (months > 30 && ws <= -15)) {
      var oside = side === 'A' ? 'D' : 'A';
      var valid2 = CB.peaceValidProvs(w, oside);
      var terms2 = { provs: [] };
      valid2.sort(function (a, b) { return st.pv[a].d - st.pv[b].d; });
      for (var j = 0; j < valid2.length; j++) { terms2.provs.push(valid2[j]); if (CB.peaceCost(w, oside, terms2) > -ws) { terms2.provs.pop(); break; } }
      if (!terms2.provs.length) terms2 = { white: true };
      w.lastTalk = st.day;
      if (hum(other)) { if (CB.onPeaceOffer) CB.onPeaceOffer(w, oside, terms2, id, true, other); return; }
      CB.makePeace(w, oside, terms2);
      return;
    }
    // long stalemate: white peace
    if (months > 30 && Math.abs(ws) < 15 && (n.we > 5 || months > 60)) {
      w.lastTalk = st.day;
      if (hum(other)) { if (CB.onPeaceOffer) CB.onPeaceOffer(w, side, { white: true }, id, false, other); return; }
      if (CB.aiAcceptPeace(w, side, { white: true }).ok) CB.makePeace(w, side, { white: true });
    }
  });
}

// ---------- armies ----------
CB.aiDaily = function () {
  var st = S();
  var day = st.day;
  for (var k = 0; k < st.A.length; k++) {
    var a = st.A[k];
    if (hum(a.o)) continue;
    if (a.ret || a.path.length) continue;
    if ((a.id + day) % 5 !== 0) continue;
    if (CB.inBattle(a)) continue;
    try { armyThink(a); } catch (e) { if (window.console) console.error(e); }
  }
};
function armyThink(a) {
  var st = S();
  if (a.o === 'REB') return rebelThink(a);
  var id = a.o;
  var myStr = CB.armyStr(a);
  // merge with friends standing here
  var mates = st.A.filter(function (x) { return x !== a && x.o === id && x.p === a.p && !x.path.length && !x.ret && !CB.inBattle(x); });
  if (mates.length) {
    var tot = a.regs.length; mates.forEach(function (m) { tot += m.regs.length; });
    if (tot <= 40) { mates.forEach(function (m) { a.regs = a.regs.concat(m.regs); st.A.splice(st.A.indexOf(m), 1); }); myStr = CB.armyStr(a); }
  }
  var enemies = CB.warsOf(id).length;
  var rebelsVsMe = st.A.filter(function (x) { return x.o === 'REB' && x.reb === id; });
  var rebelHeld = CB.rebelHeld(id);
  if (!enemies && !rebelsVsMe.length && !rebelHeld.length) {
    var pv = st.pv[a.p];
    if (pv.o !== id) { CB.sendHome(a); return; }
    var cap = CB.capitalOf(id);
    if (cap >= 0 && a.p !== cap && Math.random() < 0.3) CB.moveArmy(a, cap);
    return;
  }
  // gather info within reach
  var seen = [];
  CB.search(id, a.p, function (u, c) { seen.push([u, c]); return false; }, enemies || rebelHeld.length ? 50 : 30, CB.armySpeed(a));
  seen.unshift([a.p, 0]);
  var foeAt = {};
  st.A.forEach(function (x) { if (x.ret || !CB.hostile(id, x.o, a, x)) return; (foeAt[x.p] = foeAt[x.p] || []).push(x); });
  var danger = null, target = null, tv = -1e9;
  for (var i = 0; i < seen.length; i++) {
    var u = seen[i][0], c = seen[i][1];
    var fs = foeAt[u];
    if (fs) {
      var fstr = 0; fs.forEach(function (x) { fstr += CB.armyStr(x); });
      if (fstr > myStr * 1.35 && c < 12) { if (!danger || c < danger.c) danger = { u: u, c: c, s: fstr }; }
      else if (fstr < myStr * 0.95) { var v = 60 - c + fstr * 2; if (v > tv) { tv = v; target = u; } }
    }
  }
  if (danger) {
    // fall back to a friendly fort or the capital
    var r = CB.search(id, a.p, function (u) { var pv = st.pv[u]; return pv.o === id && pv.c === id && (CB.fortLevel(u) >= 2 || pv.cap) && !foeAt[u]; }, 40, CB.armySpeed(a));
    if (r) { a.path = r.path; a.prog = 0; a.ed = CB.edgeDays(a, a.p, a.path[0]); return; }
  }
  // currently sieging? keep at it
  if (st.sieges[a.p] && CB.hostileToProvince(a, a.p) && !target) return;
  if (!target) {
    // siege something worth it
    var w0 = CB.warsOf(id)[0];
    var leadCap = w0 ? CB.capitalOf(CB.sideOf(w0, id) === 'A' ? w0.ld : w0.la) : -1;
    for (i = 0; i < seen.length; i++) {
      u = seen[i][0]; c = seen[i][1];
      if (foeAt[u]) continue;
      if (!CB.hostileToProvince(a, u)) continue;
      var pv2 = st.pv[u];
      var fl = pv2.c === 'REB' && !st.A.some(function (x) { return x.o === 'REB' && x.p === u; }) ? 0 : CB.fortLevel(u);
      if (fl > 0 && a.regs.length < fl * 3) continue;
      var v2 = pv2.d * 1.5 - c * 1.2 - fl * 10 + (u === leadCap ? 25 : 0) + (pv2.o === id ? (pv2.c === 'REB' ? 35 : 20) : 0) + (st.sieges[u] && st.sieges[u].o === id ? 15 : 0);
      if (st.A.some(function (x) { return x !== a && x.o === id && (x.p === u || x.path[x.path.length - 1] === u); })) v2 -= 30;
      if (v2 > tv) { tv = v2; target = u; }
    }
  }
  if (target !== null && target !== a.p) CB.moveArmy(a, target);
}
function rebelThink(a) {
  var st = S();
  if (!st.N[a.reb] || !st.N[a.reb].alive) { st.A.splice(st.A.indexOf(a), 1); return; }
  if (st.sieges[a.p] || CB.hostileToProvince(a, a.p)) return;
  var r = CB.search('REB', a.p, function (u) { return st.pv[u].o === a.reb && st.pv[u].c !== 'REB'; }, 40, 1);
  if (r) { a.path = r.path; a.prog = 0; a.ed = CB.edgeDays(a, a.p, a.path[0]); }
  else if (Math.random() < 0.1) st.A.splice(st.A.indexOf(a), 1);
}

// ---------- automation for the player's own armies (optional) ----------
CB.aiArmyThink = armyThink;
})();

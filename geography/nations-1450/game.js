/* Nations of 1450: game engine and screens. No libraries. Save: localStorage nations1450. */
(function () {
  var D = window.N1450, C = window.N1450_CARDS;
  var NAT = D.NATIONS, MIN = D.MINORS, R = D.R, LANES = D.LANES, IT = D.ITEMS, B = D.BUILD, T = D.TECH;
  var TURNS = 16, KEY = 'nations1450';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var rnd = Math.random;
  var S = null; /* the saved game */
  var GS = window.MWGame ? MWGame({ name: 'Nations of 1450', key: 'n1450', area: 'ss', site: 'Social Studies Lab',
    where: function () { return S && S.me ? NAT[S.me].s + ', ' + yearOf(S.t) : 'Choosing a nation'; },
    notes: function () { return S && S.me ? journalText() : ''; } }) : { answer: function () {}, run: function () {}, box: function () {}, student: function () { return null; } };

  /* ---------- helpers ---------- */
  function yearOf(t) { return 1450 + 5 * t; }
  function hemi(id) { return NAT[id] ? NAT[id].h : MIN[id] ? MIN[id][3] : 'old'; }
  function nm(id) { return NAT[id] ? NAT[id].s : MIN[id] ? MIN[id][0] : 'nobody'; }
  function full(id) { return NAT[id] ? NAT[id].n : MIN[id] ? MIN[id][0] : 'nobody'; }
  function icon(id) { return NAT[id] ? NAT[id].i : MIN[id] ? MIN[id][1] : '❔'; }
  function col(id) { return NAT[id] ? NAT[id].col : '#8a8f98'; }
  function isMinor(id) { return !!MIN[id]; }
  function regionsOf(id) { return Object.keys(S.own).filter(function (r) { return S.own[r] === id; }); }
  function routesOf(id) { return S.routes.filter(function (p) { return p[0] === id || p[1] === id; }).map(function (p) { return p[0] === id ? p[1] : p[0]; }); }
  function hasRoute(a, b) { return S.routes.some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); }); }
  function rel(a, b) { var n = S.N[a]; return n && n.rel[b] != null ? n.rel[b] : 0; }
  function addRel(a, b, v) { [[a, b], [b, a]].forEach(function (p) { var n = S.N[p[0]]; if (!n) return; n.rel[p[1]] = Math.max(-100, Math.min(100, (n.rel[p[1]] || 0) + v)); }); }
  function cap(id) { var n = S.N[id]; if (isMinor(id)) return 3; var m = 0; regionsOf(id).forEach(function (r) { if (S.bld[r] && S.bld[r].market) m += S.bld[r].market; }); return 2 + m + (n.tech.gov >= 1 ? 1 : 0); }
  function ordersMax(id) { return S.N[id].tech.gov >= 2 ? 3 : 2; }
  function strength(id) { var n = S.N[id]; var s = n.st; regionsOf(id).forEach(function (r) { if (S.bld[r] && S.bld[r].wall) s += 2 * S.bld[r].wall; }); Object.keys(n.items).forEach(function (k) { s += (IT[k][4].st || 0); }); return Math.max(1, Math.round(s * (n.pop / 100) * 10) / 10); }
  function bname(id, k) { return (B[k].names && B[k].names[id]) || B[k].n; }
  function lanesAt(r) { return LANES.filter(function (l) { return l[0] === r || l[1] === r; }); }
  function other(l, r) { return l[0] === r ? l[1] : l[0]; }
  function hasPort(id) { return regionsOf(id).some(function (r) { return S.bld[r] && S.bld[r].port; }); }
  function nextTo(a, b) { return regionsOf(a).some(function (r) { return lanesAt(r).some(function (l) { return S.own[other(l, r)] === b; }); }); }
  function allies(id) { return Object.keys(S.N[id].allies || {}); }
  function newWorldItems(id) { var h = hemi(id); return Object.keys(S.N[id].items).filter(function (k) { return IT[k][2] !== h; }); }

  /* ---------- new game ---------- */
  function blank(id) {
    var d = NAT[id], m = MIN[id];
    var n = { w: d ? d.w : 4, f: d ? d.f : 6, k: d ? d.k : 2, kE: 0, hm: d ? d.hm : 60, st: d ? d.st : m[2], nav: d ? d.nav : (hemi(id) === 'new' ? 0 : 1),
      tech: { farming: 0, gov: 0 }, items: {}, met: {}, known: {}, reached: {}, rel: {}, allies: {}, pop: 100, epi: -1, epiDue: -1, contactT: -1, banned: d && d.banned ? 1 : 0,
      start: [], maxR: 0, traded: {}, cd: 0, orders: 0 };
    var base = hemi(id) === 'old' && !D.OLD_NO_BASE[id] ? D.START_ITEMS.old : [];
    base.concat(D.START_ITEMS[id] || []).forEach(function (k) { n.items[k] = 1; });
    return n;
  }
  function newGame(me) {
    S = { v: 1, me: me, t: 0, own: {}, bld: {}, routes: [], N: {}, log: [], ex: [], q: { right: 0, total: 0 }, queue: [], news: [], done: false, contact: false, seed: Date.now() };
    Object.keys(NAT).concat(Object.keys(MIN)).forEach(function (id) { S.N[id] = blank(id); });
    Object.keys(R).forEach(function (r) { S.own[r] = R[r][3]; S.bld[r] = {}; if (R[r][3]) S.N[R[r][3]].start.push(r); });
    ['lisbon', 'seville', 'bristol', 'nanjing', 'guangzhou', 'venice', 'cairo', 'calicut', 'malacca', 'kilwa', 'anatolia'].forEach(function (r) { S.bld[r].port = 1; });
    /* what each nation knows at the start: 2 steps along coasts and land; reached: 1 step */
    Object.keys(S.N).forEach(function (id) {
      var n = S.N[id], mine = regionsOf(id), frontier = mine.slice(), seen = {};
      mine.forEach(function (r) { seen[r] = 0; n.reached[r] = 1; n.known[r] = 1; });
      for (var step = 1; step <= 3; step++) {
        var nx = [];
        frontier.forEach(function (r) { lanesAt(r).forEach(function (l) { if (l[2] > 1) return; var o = other(l, r); if (seen[o] != null) return; if (hemi(id) !== (R[o][3] ? hemi(R[o][3]) : (R[o][1] < -30 ? 'new' : 'old'))) return; seen[o] = step; nx.push(o); n.known[o] = 1; if (step === 1) n.reached[o] = 1; }); });
        frontier = nx;
      }
      Object.keys(n.known).forEach(function (r) { var o = S.own[r]; if (o && o !== id && seen[r] <= 2) { n.met[o] = 1; } });
    });
    /* well-known neighbors from long-distance trade and travel */
    var extra = { portugal: ['venice', 'mamluk', 'morocco', 'england', 'france', 'castile', 'granada'], castile: ['venice', 'mamluk', 'portugal', 'france', 'england', 'morocco', 'granada'], england: ['portugal', 'castile', 'france', 'venice'], france: ['england', 'castile', 'portugal', 'venice'],
      ottoman: ['venice', 'mamluk', 'byzantium', 'timurid', 'muscovy'], mali: ['morocco', 'mamluk', 'songhai'], ming: ['joseon', 'japan', 'malacca', 'timurid', 'calicut', 'kilwa'], kongo: [],
      mexica: ['tlaxcala', 'purepecha', 'totonac', 'maya'], inca: ['chimor', 'quitu'], haudenosaunee: ['wendat', 'chesapeake'], cherokee: ['coosa', 'chesapeake'], caddo: ['wichita', 'coosa'], wichita: ['caddo', 'pueblo'], taino: ['calusa', 'maya'] };
    Object.keys(extra).forEach(function (id) { extra[id].forEach(function (o) { S.N[id].met[o] = 1; S.N[o].met[id] = 1; regionsOf(o).forEach(function (r) { S.N[id].known[r] = 1; }); regionsOf(id).forEach(function (r) { S.N[o].known[r] = 1; }); }); });
    if (S.N.ming) ['calicut', 'kilwa', 'malacca'].forEach(function (r) { S.N.ming.known[r] = 1; });
    Object.keys(S.N).forEach(function (a) { Object.keys(S.N[a].met).forEach(function (b) { if (S.N[a].rel[b] == null) S.N[a].rel[b] = 10; }); });
    D.REL.forEach(function (p) { S.N[p[0]].rel[p[1]] = p[2]; S.N[p[1]].rel[p[0]] = p[2]; });
    var n = S.N[me]; n.orders = ordersMax(me);
    S.queue.push({ k: 'intro' });
    queueCards();
    save();
  }

  /* ---------- saving ---------- */
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.v === 1 && s.me && NAT[s.me] ? s : null; } catch (e) { return null; } }

  /* ---------- meeting and contact ---------- */
  function meet(a, b, how) {
    if (!a || !b || a === b || S.N[a].met[b]) return false;
    S.N[a].met[b] = 1; S.N[b].met[a] = 1;
    if (S.N[a].rel[b] == null) { S.N[a].rel[b] = 10; S.N[b].rel[a] = 10; }
    regionsOf(b).forEach(function (r) { S.N[a].known[r] = 1; });
    regionsOf(a).forEach(function (r) { S.N[b].known[r] = 1; });
    if (hemi(a) !== hemi(b)) {
      var nw = hemi(a) === 'new' ? a : b, ow = nw === a ? b : a;
      if (!S.contact) { S.contact = true; S.ex.push({ t: S.t, x: '🤝 First contact between the hemispheres: ' + nm(ow) + ' meets ' + full(nw) + '.' }); news('🤝 First contact between the two halves of the world: ' + nm(ow) + ' meets ' + full(nw) + '.', a === S.me || b === S.me); }
      else exLog('🤝 ' + nm(ow) + ' meets ' + full(nw) + '.', ow, nw);
      if (S.N[nw].contactT < 0) S.N[nw].contactT = S.t;
      if (S.N[nw].epi < 0 && S.N[nw].epiDue < 0) S.N[nw].epiDue = S.t + 1;
    }
    if (a === S.me || b === S.me) news('🤝 You meet ' + full(a === S.me ? b : a) + (how ? ' ' + how : '') + '.', 1);
    return true;
  }
  function reach(id, r, how) {
    var n = S.N[id]; n.reached[r] = 1; n.known[r] = 1;
    lanesAt(r).forEach(function (l) { if (l[2] <= 1) n.known[other(l, r)] = 1; });
    if (S.own[r] && S.own[r] !== id) meet(id, S.own[r], how);
  }

  /* ---------- logs ---------- */
  function news(txt, mine) { S.news.push({ t: S.t, x: txt, m: mine ? 1 : 0 }); S.log.push({ t: S.t, x: txt, m: mine ? 1 : 0 }); if (S.log.length > 300) S.log.shift(); }
  function exLog(txt, a, b) { S.ex.push({ t: S.t, x: txt }); var mine = a === S.me || b === S.me; if (mine || (S.N[S.me].met[a] || S.N[S.me].met[b]) && S.news.filter(function (e) { return e.ex; }).length < 4) { news(txt, mine); S.news[S.news.length - 1].ex = 1; } else S.exMore = (S.exMore || 0) + 1; }
  function knowsOf(id) { return id === S.me || S.N[S.me].met[id]; }

  /* ---------- the turn ---------- */
  function production(id) {
    var n = S.N[id], rs = regionsOf(id);
    if (!rs.length) return;
    var p = n.pop / 100, food = 0, wealth = 0, know = 1;
    rs.forEach(function (r) { var b = S.bld[r] || {}; food += (2 + (b.farm || 0) * 2 + n.tech.farming) * p; wealth += (1 + (b.market || 0) * 2 + (b.port || 0)) * p; know += (b.school || 0) * 2; });
    Object.keys(n.items).forEach(function (k) { var fx = IT[k][4]; food += fx.f || 0; wealth += fx.w || 0; know += fx.k || 0; });
    routesOf(id).forEach(function (o) { var mine = goodsOf(id), theirs = goodsOf(o), add = 0; theirs.forEach(function (g) { if (mine.indexOf(g) < 0) add++; }); wealth += 1 + Math.min(2, add); addRel(id, o, 3); });
    food -= rs.length * 2;
    n.f = Math.round((n.f + food) * 10) / 10; n.w = Math.round((n.w + wealth) * 10) / 10; n.k = Math.round((n.k + know) * 10) / 10; n.kE += know;
    if (n.f > 30) n.f = 30;
    if (n.f < 0) { n.f = 0; n.hm -= 8; if (id === S.me) news('🍂 Your food ran out. People are hungry and unhappy (harmony −8).', 1); }
    else if (n.f >= 8) n.hm += 1;
    if (n.hm > 60) n.hm -= Math.ceil((n.hm - 60) / 8);
    if (rs.length > 4) n.hm -= rs.length - 4;
    n.hm = Math.max(0, Math.min(100, Math.round(n.hm)));
    if (n.pop < 100) n.pop = Math.min(100, n.pop + 2);
    n.maxR = Math.max(n.maxR, routesOf(id).length);
  }
  function goodsOf(id) { var g = []; regionsOf(id).forEach(function (r) { R[r][4].forEach(function (x) { if (g.indexOf(x) < 0) g.push(x); }); }); return g; }
  function spreadItems() {
    S.routes.forEach(function (p) {
      [[p[0], p[1]], [p[1], p[0]]].forEach(function (q) {
        var a = S.N[q[0]], b = S.N[q[1]];
        Object.keys(a.items).forEach(function (k) {
          if (b.items[k] || k === 'caravel' && isMinor(q[1])) return;
          if (rnd() < 0.3) {
            b.items[k] = 1;
            var cross = IT[k][2] !== hemi(q[1]);
            if (cross) exLog(IT[k][0] + ' ' + IT[k][1] + ' reach ' + full(q[1]) + ' through trade with ' + nm(q[0]) + '.', q[0], q[1]);
            else if (q[1] === S.me) news(IT[k][0] + ' ' + IT[k][1] + ' reach your people through trade with ' + nm(q[0]) + '.', 1);
          }
        });
      });
    });
  }
  function spreadDisease() {
    Object.keys(S.N).forEach(function (id) {
      var n = S.N[id]; if (hemi(id) !== 'new' || n.epi < 0 || S.t - n.epi < 1) return;
      var near = {};
      regionsOf(id).forEach(function (r) { lanesAt(r).forEach(function (l) { var o = S.own[other(l, r)]; if (o && o !== id) near[o] = 0.25; }); });
      routesOf(id).forEach(function (o) { near[o] = 0.45; });
      Object.keys(near).forEach(function (o) { var m = S.N[o]; if (hemi(o) === 'new' && m.epi < 0 && m.epiDue < 0 && rnd() < near[o]) { m.epiDue = S.t + 1; } });
    });
  }
  function epidemics() {
    Object.keys(S.N).forEach(function (id) {
      var n = S.N[id]; if (n.epiDue !== S.t || n.epi >= 0) return;
      n.epiDue = -1; n.epi = S.t;
      if (id === S.me) { S.queue.push({ k: 'epi' }); return; }
      n.pop = Math.round(n.pop * 0.6); n.hm = Math.max(0, n.hm - 15);
      if (knowsOf(id) || hemi(S.me) === 'new') news('🦠 A terrible sickness spreads through ' + full(id) + '. Many people die.', 0);
    });
  }
  function transfer(r, to, why) {
    var from = S.own[r]; if (from === to) return;
    S.own[r] = to;
    if (from) { Object.keys(S.N[from].items).forEach(function (k) { if (!S.N[to].items[k] && rnd() < 0.5 && !(k === 'caravel')) { S.N[to].items[k] = 1; if (IT[k][2] !== hemi(to)) exLog(IT[k][0] + ' ' + IT[k][1] + ' reach ' + full(to) + '.', to, from); } }); }
    if (from && !regionsOf(from).length) { S.routes = S.routes.filter(function (p) { return p[0] !== from && p[1] !== from; }); }
    reach(to, r);
    if (why) news(why, from === S.me || to === S.me);
  }

  /* history that happens in the world when nobody plays that nation */
  function scripted(t) {
    var me = S.me, ai = function (id) { return id !== me; }, nr = function (id, r) { return ai(id) && !S.N[id].reached[r]; };
    if (t === 1) { if (S.own.constantinople === 'byzantium') transfer('constantinople', 'ottoman', '🏛️ The Ottomans capture Constantinople (1453).'); if (S.own.bordeaux === 'england') transfer('bordeaux', 'france', '⚜️ France wins back Bordeaux and the Hundred Years\' War ends (1453).'); }
    if (t === 2) { ['venice', 'france'].forEach(function (id) { if (!S.N[id].items.printing) { S.N[id].items.printing = 1; if (knowsOf(id)) news('🖨️ Printing presses reach ' + nm(id) + '.', 0); } }); if (ai('mexica') && S.own.totonac === 'totonac') transfer('totonac', 'mexica', '🌼 The Mexica make the Totonac coast pay tribute.'); if (ai('portugal') && !S.N.portugal.reached.capeverde) { S.own.capeverde = 'portugal'; reach('portugal', 'capeverde'); news('🏝️ Portugal settles the empty Cape Verde Islands.', 0); } }
    if (t === 4) { if (ai('inca') && S.own.chimor === 'chimor') transfer('chimor', 'inca', '☀️ The Inca bring Chimor into their empire (about 1470).'); if (nr('portugal', 'akan')) reach('portugal', 'akan'); }
    if (t === 5) { if (ai('castile')) { S.N.castile.st += 2; S.N.castile.hm += 8; } if (ai('mali') && S.own.djenne === 'mali') transfer('djenne', 'songhai', '🛶 Songhai takes Djenné from Mali (1473).'); S.N.portugal.items.printing = 1; S.N.castile.items.printing = 1; S.N.england.items.printing = 1; }
    if (t === 6) { if (nr('portugal', 'soyo')) { reach('portugal', 'benin'); reach('portugal', 'soyo', 'by sea'); } }
    if (t === 7) { if (nr('portugal', 'cape')) reach('portugal', 'cape'); }
    if (t === 8) { if (ai('castile') && S.own.granada === 'granada') transfer('granada', 'castile', '🏰 Castile takes Granada (1492).'); if (nr('castile', 'lucayan')) { reach('castile', 'canaries'); reach('castile', 'lucayan', 'when its ships cross the Atlantic'); news('⛵ Ships from Castile cross the Atlantic and reach the Lucayan Islands (1492).', 0); } if (ai('inca') && S.own.quitu === 'quitu') transfer('quitu', 'inca', '☀️ The Inca conquer the lands around Quito.'); }
    if (t === 9) { if (nr('castile', 'ayiti')) { reach('castile', 'cuba'); reach('castile', 'ayiti'); } if (ai('castile') && S.own.canaries === 'guanche') transfer('canaries', 'castile', '🏝️ Castile completes its conquest of the Canary Islands (1496).'); if (nr('england', 'mikmaq')) { reach('england', 'mikmaq', 'when John Cabot crosses the Atlantic'); news('⛵ An English ship reaches North America (1497).', 0); } if (nr('portugal', 'calicut')) { reach('portugal', 'kilwa'); reach('portugal', 'calicut', 'when Vasco da Gama sails to India'); news('⛵ Portuguese ships reach Calicut in India (1498).', 0); } }
    if (t === 10) { if (nr('portugal', 'tupi')) { reach('portugal', 'tupi', 'when Cabral lands in Brazil'); news('⛵ Portuguese ships reach Brazil (1500).', 0); } }
    if (t === 11) { if (ai('castile') && ai('taino') && S.own.ayiti === 'taino') transfer('ayiti', 'castile', '⛓️ Castile takes control of Ayiti (Hispaniola) and forces Taíno people to work in mines and fields.'); if (nr('france', 'mikmaq')) reach('france', 'mikmaq', 'when Breton fishermen reach Newfoundland'); }
    if (t === 12) { if (ai('castile') && ai('taino')) { ['boriken', 'cuba'].forEach(function (r) { if (S.own[r] === 'taino') transfer(r, 'castile', '⛓️ Castile takes control of ' + R[r][0] + '. Taíno people resist.'); }); } if (nr('portugal', 'malacca')) { reach('portugal', 'malacca', 'when its ships reach Malacca'); if (ai('portugal') && S.own.malacca === 'malacca') transfer('malacca', 'portugal', '⚓ Portugal captures Malacca (1511).'); } }
    if (t === 13) { if (nr('castile', 'calusa')) reach('castile', 'calusa', 'when Juan Ponce de León reaches Florida'); if (nr('castile', 'maya')) reach('castile', 'maya'); if (nr('portugal', 'guangzhou')) reach('portugal', 'guangzhou', 'when its ships reach China'); }
    if (t === 14) { if (nr('castile', 'tenoch')) { reach('castile', 'totonac'); reach('castile', 'tenoch', 'when Hernán Cortés lands'); } if (ai('castile') && ai('mexica') && S.own.tenoch === 'mexica' && S.N.castile.met.mexica) { transfer('tenoch', 'castile', '🏹 Tenochtitlan falls to the Spanish and their Indigenous allies (1521).'); if (S.own.tribute === 'mexica') transfer('tribute', 'castile'); } }
    if (t === 15) { var inca = S.N.inca; if (S.contact && inca.epi < 0 && inca.epiDue < 0) inca.epiDue = 15; }
  }

  /* the computer's choices for nations nobody is playing */
  function aiTurn(id) {
    var n = S.N[id]; if (!regionsOf(id).length) return;
    var k = ordersMax(id), tries = 0;
    while (k > 0 && tries++ < 8) {
      var opts = [];
      var free = cap(id) - routesOf(id).length;
      if (free > 0) {
        var ps = Object.keys(n.met).filter(function (o) { return regionsOf(o).length && !hasRoute(id, o) && rel(id, o) >= 0 && routesOf(o).length < cap(o); });
        if (ps.length) { ps.sort(function (a, b) { return rel(id, b) - rel(id, a); }); opts.push([6 + rnd() * 3, function () { doTrade(id, ps[0]); }]); }
      }
      var fr = frontier(id).filter(function (f) { var y = f.l[3] || 1450; return yearOf(S.t) >= y - 3; });
      if (fr.length) { var f = fr[Math.floor(rnd() * fr.length)]; opts.push([(['portugal', 'castile', 'england', 'france'].indexOf(id) >= 0 ? 6 : 3) + rnd() * 3, function () { doExplore(id, f, true); }]); }
      var bk = ['farm', 'market', 'school', 'wall', 'port'][Math.floor(rnd() * 5)], br = regionsOf(id).filter(function (r) { return (S.bld[r][bk] || 0) < 2 && (bk !== 'port' || R[r][5]); })[0];
      if (br && n.w >= bcost(br, bk) + 2) opts.push([4 + rnd() * 2, function () { doBuild(id, br, bk); }]);
      var tk = (['portugal', 'castile', 'england', 'france'].indexOf(id) >= 0 && n.nav < 3) ? 'nav' : (n.tech.farming < 2 ? 'farming' : 'gov');
      if (techCost(id, tk) != null && n.k >= techCost(id, tk)) opts.push([5 + rnd() * 2, function () { doLearn(id, tk); }]);
      var low = Object.keys(n.met).filter(function (o) { return rel(id, o) < 30 && regionsOf(o).length; });
      if (low.length) opts.push([2 + rnd() * 2, function () { doEnvoy(id, low[Math.floor(rnd() * low.length)], false); }]);
      if (n.hm < 45 && n.f >= 4) opts.push([5, function () { doFestival(id); }]);
      if (!opts.length) break;
      opts.sort(function (a, b) { return b[0] - a[0]; });
      opts[0][1](); k--;
    }
  }

  function techCost(id, tk) { var n = S.N[id], lv = tk === 'nav' ? n.nav : n.tech[tk]; if (lv >= T[tk].max) return null; var c = T[tk].cost[lv + 1]; if (tk === 'nav' && lv + 1 >= 2) { if (n.items.astrolabe) c -= 2; if (n.items.caravel) c -= 3; } return Math.max(1, c); }
  function frontier(id) {
    var n = S.N[id], out = [];
    Object.keys(n.reached).forEach(function (r) {
      lanesAt(r).forEach(function (l) {
        var o = other(l, r); if (n.reached[o]) return;
        if (l[2] > n.nav) return;
        if (l[2] >= 2 && (!hasPort(id) || n.banned)) return;
        if (!out.some(function (x) { return x.to === o; })) out.push({ l: l, from: r, to: o });
      });
    });
    return out;
  }

  /* ---------- orders (shared by player and computer) ---------- */
  function doTrade(id, o) {
    if (hasRoute(id, o)) return false;
    S.routes.push([id, o]); S.N[id].traded[o] = 1; S.N[o].traded[id] = 1; addRel(id, o, 10);
    S.N[id].maxR = Math.max(S.N[id].maxR, routesOf(id).length); S.N[o].maxR = Math.max(S.N[o].maxR, routesOf(o).length);
    if (hemi(id) !== hemi(o)) exLog('🚢 A trade route now crosses the ocean: ' + nm(id) + ' and ' + nm(o) + '.', id, o);
    if (o === S.me && id !== S.me) news('🤝 ' + full(id) + ' opens a trade route with you.', 1);
    return true;
  }
  function doExplore(id, f, auto) {
    var n = S.N[id]; n.w -= 2; n.f = Math.max(0, n.f - 1);
    var ok = f.l[2] < 2 || rnd() < (n.nav >= 3 ? 0.95 : 0.75);
    if (!ok) { if (id === S.me) news('🌊 Storms turn your expedition back before it reaches ' + R[f.to][0] + '. You can try again.', 1); return false; }
    var wasNew = !n.known[f.to];
    reach(id, f.to, 'on your expedition');
    if (id === S.me) news('🧭 Your explorers reach ' + R[f.to][0] + (wasNew ? ', a place your people had never heard of' : '') + '.', 1);
    else if (knowsOf(id) && S.N[S.me].known[f.to]) news('🧭 Explorers from ' + nm(id) + ' reach ' + R[f.to][0] + '.', 0);
    if (!S.own[f.to] && R[f.to][4]) { /* empty islands */ S.own[f.to] = id; if (id === S.me) news('🏝️ Nobody lives on ' + R[f.to][0] + '. Your people settle there.', 1); }
    return true;
  }
  function doEnvoy(id, o, gift) {
    var n = S.N[id]; if (gift) n.w -= 3; addRel(id, o, gift ? 35 : 20);
    return true;
  }
  function doAlly(id, o) { S.N[id].allies[o] = 1; S.N[o].allies[id] = 1; addRel(id, o, 10); if (o === S.me || id === S.me) news('🤝 ' + (id === S.me ? 'You and ' + full(o) : full(id) + ' and you') + ' are now allies.', 1); }
  function bcost(r, k) { return B[k].c * ((S.bld[r][k] || 0) + 1); }
  function doBuild(id, r, k) { S.N[id].w -= bcost(r, k); S.bld[r][k] = (S.bld[r][k] || 0) + 1; return true; }
  function doLearn(id, tk) { var n = S.N[id], c = techCost(id, tk); n.k -= c; if (tk === 'nav') n.nav++; else { n.tech[tk]++; if (tk === 'gov' && n.tech.gov === 1) n.hm = Math.min(100, n.hm + 10); } return true; }
  function festGain(id) { var n = S.N[id]; return n.lastFest != null && S.t - n.lastFest < 3 ? 4 : 10; }
  function doFestival(id) { var n = S.N[id], g = festGain(id); n.f -= 3; n.hm = Math.min(100, n.hm + g); n.lastFest = S.t; return true; }
  function contest(att, def) { return att * (0.7 + rnd() * 0.6) > def * (0.7 + rnd() * 0.6); }

  /* ---------- player actions ---------- */
  function spend() { var n = S.N[S.me]; n.orders--; save(); render(); }
  function act(kind, a, b) {
    var me = S.me, n = S.N[me], msg = '';
    if (n.orders <= 0) return;
    if (kind === 'trade') { doTrade(me, a); msg = '🤝 You open a trade route with ' + full(a) + '. Both sides earn wealth each turn, and crops and ideas can spread along it.'; }
    if (kind === 'explore') { var f = frontier(me).filter(function (x) { return x.to === a; })[0]; if (!f) return; doExplore(me, f); spend(); toast(S.news[S.news.length - 1].x); return; }
    if (kind === 'envoy') { doEnvoy(me, a, b); msg = (b ? '🎁 Your gifts reach ' : '🕊️ Your envoys visit ') + full(a) + '. They feel friendlier toward you.'; }
    if (kind === 'ally') { doAlly(me, a); spend(); toast('🤝 You and ' + full(a) + ' are now allies. Allies help each other when one is threatened.'); return; }
    if (kind === 'join') { var ok = rnd() < 0.65; if (ok) { regionsOf(a).forEach(function (r) { transfer(r, me); }); n.hm = Math.max(0, n.hm - 5); msg = '🤝 ' + full(a) + ' agrees to join your nation. Its people keep their own leaders and customs, but now send you goods and work.'; } else { addRel(me, a, -10); msg = '🙅 ' + full(a) + ' says no. They want to stay independent.'; } }
    if (kind === 'build') { doBuild(me, a, b); msg = B[b].i + ' You build ' + bname(me, b).toLowerCase() + (S.bld[a][b] > 1 ? ' (level 2)' : '') + ' in ' + R[a][0] + '.'; }
    if (kind === 'learn') { doLearn(me, a); msg = T[a].i + ' Your ' + T[a].n.toLowerCase() + ' improves to: ' + T[a].lv[a === 'nav' ? n.nav : n.tech[a]] + '.'; }
    if (kind === 'fest') { doFestival(me); msg = '🎉 You hold ' + festName(me) + '. Harmony rises.'; }
    if (kind === 'dispute') { msg = dispute(me, a); }
    if (msg) news(msg, 1);
    spend(); toast(msg);
  }
  function festName(id) { return { inca: 'Inti Raymi, the festival of the Sun', haudenosaunee: 'a Green Corn Ceremony', cherokee: 'a Green Corn Ceremony', taino: 'an areíto, with songs and dances that tell your history', caddo: 'a Turkey Dance and feast', ming: 'a Lantern Festival' }[id] || 'a great festival';
  }
  function dispute(me, r) {
    var o = S.own[r], n = S.N[me]; n.w -= 2; n.f = Math.max(0, n.f - 2);
    var att = strength(me) + allies(me).reduce(function (s, a) { return s + strength(a) * 0.5; }, 0);
    var def = strength(o) * 1.3 + (S.bld[r].wall ? 2 : 0) + allies(o).reduce(function (s, a) { return s + strength(a) * 0.4; }, 0);
    Object.keys(n.met).forEach(function (x) { if (x !== o) addRel(me, x, -8); });
    if (contest(att, def)) { addRel(me, o, -50); transfer(r, me); n.hm = Math.max(0, n.hm - 8); return '⚖️ You win the dispute. ' + R[r][0] + ' now answers to you. Its people keep living there, but many resent it (harmony −8). Other nations trust you less.'; }
    addRel(me, o, -30); n.hm = Math.max(0, n.hm - 5); return '⚖️ ' + full(o) + ' holds on to ' + R[r][0] + '. Your claim fails, and it cost you (harmony −5). Other nations trust you less.';
  }

  /* ---------- turn flow ---------- */
  function endTurn() {
    var me = S.me;
    Object.keys(NAT).forEach(function (id) { if (id !== me) aiTurn(id); });
    S.N[me].maxR = Math.max(S.N[me].maxR, routesOf(me).length);
    S.t++;
    S.news = []; S.exMore = 0;
    if (S.t >= TURNS) { S.done = true; finish(); return; }
    scripted(S.t);
    Object.keys(S.N).forEach(function (id) { production(id); });
    spreadItems(); spreadDisease(); epidemics(); pressure();
    S.N[me].orders = ordersMax(me);
    S.queue.unshift({ k: 'news' });
    queueCards();
    save(); render(); nextModal();
  }
  function queueCards() {
    var me = S.me, t = S.t, nq = (C.NQ[me] || []).filter(function (c) { return c.t === t; })[0];
    S.queue.push({ k: 'card', id: nq ? 'n:' + me + ':' + t : 'g:' + t });
    C.D.forEach(function (d, i) {
      if (d.t !== t) return;
      if (d.who === me) S.queue.push({ k: 'dec', i: i });
      else applyFx(d.who, d.o[d.h].fx, true);
    });
  }
  /* colonizers press nations of the Americas that the player leads */
  function pressure() {
    var me = S.me, n = S.N[me];
    if (hemi(me) !== 'new' || S.t < 9 || !regionsOf(me).length) return;
    if (n.cd > 0) { n.cd--; return; }
    var col = ['castile', 'portugal', 'england', 'france'].filter(function (c) { return c !== me && S.N[c].met[me] && S.N[c].nav >= 2 && rel(c, me) < 30; });
    if (!col.length || rnd() > 0.35) return;
    S.queue.push({ k: 'demand', by: col[Math.floor(rnd() * col.length)] });
    n.cd = 2;
  }
  function applyFx(id, fx, quiet) {
    var n = S.N[id], out = [];
    if (fx.f) n.f = Math.max(0, n.f + fx.f);
    if (fx.w) n.w = Math.max(0, n.w + fx.w);
    if (fx.k) { n.k += fx.k; n.kE += Math.max(0, fx.k); }
    if (fx.hm) n.hm = Math.max(0, Math.min(100, n.hm + fx.hm));
    if (fx.st) n.st += fx.st;
    if (fx.unban) n.banned = 0;
    if (fx.rel) addRel(id, fx.rel[0], fx.rel[1]);
    if (fx.item) n.items[fx.item] = 1;
    if (fx.join) { var j = fx.join; regionsOf(j).forEach(function (r) { transfer(r, id); }); meet(id, j); }
    if (fx.gamble) { if (rnd() < 0.5) { out.push('The storm turns away from your islands. Lucky this time.'); } else { n.f = Math.max(0, n.f - 4); n.hm = Math.max(0, n.hm - 10); out.push('The storm hits. Gardens and canoes are lost (food −4, harmony −10).'); } }
    if (fx.defend) { var r = fx.defend[0], by = fx.defend[1]; if (S.own[r] === id) { if (contest(strength(id) * 1.3, fx.defend[2])) { n.hm = Math.min(100, n.hm + 5); out.push('Your defenders hold ' + R[r][0] + '.'); } else { transfer(r, by); n.hm = Math.max(0, n.hm - 10); out.push(R[r][0] + ' falls to ' + nm(by) + '.'); } } }
    return out.join(' ');
  }

  /* ---------- end and score ---------- */
  function goalMet(id, g) {
    var n = S.N[id], rs = regionsOf(id);
    switch (g) {
      case 'reachIndian': return !!(n.reached.kilwa || n.reached.calicut);
      case 'routes4': return n.maxR >= 4;
      case 'routes3': return n.maxR >= 3;
      case 'getSpice': return rs.some(function (r) { return R[r][4].some(function (x) { return D.SPICE[x]; }); }) || Object.keys(n.traded).some(function (o) { return goodsOf(o).some(function (x) { return D.SPICE[x]; }); });
      case 'crossAtlantic': return Object.keys(n.met).some(function (o) { return hemi(o) === 'new'; });
      case 'reachNA': return Object.keys(n.reached).some(function (r) { return R[r][1] < -50 && R[r][2] > 15; });
      case 'harmony50': return n.hm >= 50; case 'harmony60': return n.hm >= 60; case 'harmony70': return n.hm >= 70;
      case 'know25': return n.kE >= 25; case 'know30': return n.kE >= 30; case 'know40': return n.kE >= 40;
      case 'ownConst': return S.own.constantinople === id;
      case 'keepAll': return n.start.every(function (r) { return S.own[r] === id; });
      case 'keep3': return n.start.filter(function (r) { return S.own[r] === id; }).length >= 3;
      case 'keepCap': return S.own.tenoch === id;
      case 'newCrop': return newWorldItems(id).some(function (k) { return IT[k][4].f; });
      case 'ally1': return allies(id).length >= 1; case 'ally2': return allies(id).length >= 2;
      case 'regions4': return rs.length >= 4;
      case 'tradePueblo': return !!n.traded.pueblo;
    }
    return false;
  }
  function legacy(id) {
    var n = S.N[id], g = NAT[id].goals.filter(function (x) { return goalMet(id, x[0]); }).length;
    var pts = g * 10 + regionsOf(id).length * 3 + n.maxR * 3 + allies(id).length * 3 + newWorldItems(id).length * 2 + Math.round(n.kE / 2) + Math.round(n.w / 3) + Math.round(n.hm / 5) + Math.round(n.pop / 10);
    return { g: g, pts: pts };
  }
  function finish() {
    var me = S.me, L = legacy(me);
    GS.run(NAT[me].s + ': ' + L.g + ' of 3 goals, ' + (L.pts + S.q.right * 2) + ' legacy points');
    save(); render(); showEnd();
  }

  /* ---------- screens ---------- */
  var view = { x: 0, y: 0, w: 1140, h: 444 }, panel = 'orders', sub = null;
  function show(id) { ['menu', 'game'].forEach(function (s) { $(s).classList.toggle('hide', s !== id); }); document.body.classList.toggle('ingame', id === 'game'); }
  function menu() {
    show('menu');
    var s = load(); $('cont').classList.toggle('hide', !s);
    if (s) $('contTxt').textContent = 'Continue as ' + NAT[s.me].s + (s.done ? ' (finished, see your results)' : ', ' + yearOf(s.t));
    var groups = ['The Americas', 'Europe', 'Africa', 'Asia'], h = '';
    groups.forEach(function (gname) {
      h += '<h3 class="grpH">' + gname + '</h3><div class="pick">';
      Object.keys(NAT).forEach(function (id) { var d = NAT[id]; if (d.grp !== gname) return;
        h += '<button type="button" class="nat" data-n="' + id + '" style="--c:' + d.col + '"><span class="ni" aria-hidden="true">' + d.i + '</span><b>' + esc(d.n) + '</b><small>' + esc(d.wh) + '</small></button>'; });
      h += '</div>';
    });
    $('nations').innerHTML = h;
  }
  function startAs(id) {
    var s = load();
    if (s && !s.done && !confirm('Start a new game as ' + NAT[id].s + '? Your saved game as ' + NAT[s.me].s + ' will be replaced.')) return;
    newGame(id); enterGame();
  }
  function enterGame() { show('game'); fitMine(); render(); if (S.done) showEnd(); else nextModal(); }

  function render() {
    if (!S) return;
    var me = S.me, n = S.N[me], d = NAT[me];
    $('gTitle').innerHTML = '<span aria-hidden="true">' + d.i + '</span> ' + esc(d.s);
    $('gYear').textContent = yearOf(S.t) + ' · Turn ' + (Math.min(S.t, TURNS - 1) + 1) + ' of ' + TURNS;
    $('stats').innerHTML = [['💰', 'Wealth', Math.floor(n.w)], ['🌽', 'Food', Math.floor(n.f)], ['📜', 'Knowledge', Math.floor(n.k)], ['❤️', 'Harmony', n.hm], ['🛡️', 'Strength', strength(me)], ['👪', 'People', n.pop + '%']]
      .map(function (s) { return '<span class="st" title="' + s[1] + '"><span aria-hidden="true">' + s[0] + '</span><b>' + s[2] + '</b><small>' + s[1] + '</small></span>'; }).join('');
    $('ordLeft').textContent = n.orders > 0 ? n.orders + ' order' + (n.orders > 1 ? 's' : '') + ' left this turn' : 'No orders left. End your turn.';
    $('endTurn').classList.toggle('pulse', n.orders <= 0);
    $('endTurn').textContent = S.t >= TURNS - 1 ? 'Finish the game ▶' : 'End turn ▶';
    drawMap(); drawPanel();
  }

  /* ---------- map ---------- */
  function drawMap() {
    var me = S.me, n = S.N[me], el = $('map'), k = view.w / Math.max(200, el.clientWidth || 800), h = '';
    h += '<rect x="-2000" y="-2000" width="6000" height="4000" class="sea"/>';
    h += '<path class="land" d="' + window.N1450_LAND + '"/>';
    var vis = function (r) { return n.known[r]; };
    LANES.forEach(function (l) {
      if (!vis(l[0]) || !vis(l[1])) return;
      var a = D.XY(R[l[0]][1], R[l[0]][2]), b = D.XY(R[l[1]][1], R[l[1]][2]);
      var cls = 'ln' + (l[2] >= 2 ? ' ocean' : l[2] === 1 ? ' coast' : '') + (sub && sub.k === 'explore' && frontier(me).some(function (f) { return f.l === l; }) ? ' can' : '');
      h += '<line class="' + cls + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" style="stroke-width:' + (1.6 * k) + 'px"/>';
    });
    S.routes.forEach(function (p) {
      if (!(p[0] === me || p[1] === me || (n.met[p[0]] && n.met[p[1]]))) return;
      var pr = closest(p[0], p[1]); if (!pr) return;
      var a = D.XY(R[pr[0]][1], R[pr[0]][2]), b = D.XY(R[pr[1]][1], R[pr[1]][2]);
      h += '<line class="rt' + (p[0] === me || p[1] === me ? ' mine' : '') + '" data-x="1" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" style="stroke-width:' + (3.5 * k) + 'px"/>';
    });
    var fs = 12 * k;
    Object.keys(R).forEach(function (r) {
      if (!vis(r)) return;
      var p = D.XY(R[r][1], R[r][2]), o = S.own[r], metO = !o || o === me || n.met[o];
      var mine = o === me, rad = (mine ? 7.5 : 6) * k;
      h += '<g class="rg' + (mine ? ' mine' : '') + (n.reached[r] ? '' : ' far') + '" data-r="' + r + '" transform="translate(' + p[0] + ',' + p[1] + ')">';
      h += '<circle r="' + rad + '" style="fill:' + (metO ? (o ? col(o) : '#c9c9c9') : '#9aa2ad') + ';stroke-width:' + (2 * k) + 'px"/>';
      if (mine || k < 0.75 || (k < 1.1 && S.own[r] && NAT[S.own[r]])) h += '<text y="' + (-rad - 3 * k) + '" style="font-size:' + fs + 'px;stroke-width:' + (3.5 * k) + 'px">' + esc(R[r][0].replace(/ \(.*\)/, '')) + '</text>';
      h += '</g>';
    });
    var svg = $('map');
    svg.setAttribute('viewBox', view.x + ' ' + view.y + ' ' + view.w + ' ' + view.h);
    svg.innerHTML = h;
    if (window.WLMapArt) WLMapArt.apply(svg, { W: 1140, H: 444, lat: function (y) { return 66 - y / 4; }, lon: function (x) { return x / 4 - 130; }, land: 'path.land', res: 1600, shallow: 3, nonScaling: true, pad: 120, organic: true, seaBox: [-2000, -2000, 6000, 4000] });
  }
  if (window.WLGfx) WLGfx.onChange(function () { try { if (S && S.me) drawMap(); } catch (e) {} });
  function closest(a, b) { var best = null, bd = 1e9; regionsOf(a).forEach(function (x) { regionsOf(b).forEach(function (y) { var d = Math.pow(R[x][1] - R[y][1], 2) + Math.pow(R[x][2] - R[y][2], 2); if (d < bd) { bd = d; best = [x, y]; } }); }); return best; }
  function ratio() { var m = $('map'); return m && m.clientWidth ? m.clientHeight / m.clientWidth : 444 / 1140; }
  function clampView() { view.w = Math.max(90, Math.min(1140, view.w)); view.h = view.w * ratio(); view.x = Math.max(-40, Math.min(1180 - view.w, view.x)); if (view.h >= 484) view.y = (444 - view.h) / 2; else view.y = Math.max(-20, Math.min(464 - view.h, view.y)); }
  function zoomAt(f, cx, cy) { var nw = view.w / f; nw = Math.max(90, Math.min(1140, nw)); var k = nw / view.w; view.x = cx - (cx - view.x) * k; view.y = cy - (cy - view.y) * k; view.w = nw; view.h = nw * ratio(); clampView(); drawMap(); }
  function fitMine() {
    var rs = Object.keys(S.N[S.me].known).filter(function (r) { return S.N[S.me].reached[r]; }); if (!rs.length) return;
    var xs = rs.map(function (r) { return D.XY(R[r][1], R[r][2]); }), x0 = Math.min.apply(0, xs.map(function (p) { return p[0]; })), x1 = Math.max.apply(0, xs.map(function (p) { return p[0]; })), y0 = Math.min.apply(0, xs.map(function (p) { return p[1]; })), y1 = Math.max.apply(0, xs.map(function (p) { return p[1]; }));
    var w = Math.min(1140, Math.max(170, (x1 - x0) * 1.5, (y1 - y0) * 1.5 / ratio()));
    view.w = w; view.h = w * ratio(); view.x = (x0 + x1) / 2 - w / 2; view.y = (y0 + y1) / 2 - view.h / 2; clampView();
  }
  function mapEvents() {
    var svg = $('map'), pts = {}, drag = null, moved = false, downR = null;
    function toSvg(e) { var b = svg.getBoundingClientRect(); return [view.x + (e.clientX - b.left) / b.width * view.w, view.y + (e.clientY - b.top) / b.height * view.h]; }
    svg.addEventListener('pointerdown', function (e) { pts[e.pointerId] = [e.clientX, e.clientY]; moved = false; downR = e.target.closest ? e.target.closest('.rg') : null; drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }; try { svg.setPointerCapture(e.pointerId); } catch (er) {} });
    svg.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      var ids = Object.keys(pts);
      if (ids.length === 2) { var o = ids.map(function (i) { return pts[i]; }), d0 = Math.hypot(o[0][0] - o[1][0], o[0][1] - o[1][1]); pts[e.pointerId] = [e.clientX, e.clientY]; var nn = ids.map(function (i) { return pts[i]; }), d1 = Math.hypot(nn[0][0] - nn[1][0], nn[0][1] - nn[1][1]); if (d0 > 0) { var mid = toSvg({ clientX: (nn[0][0] + nn[1][0]) / 2, clientY: (nn[0][1] + nn[1][1]) / 2 }); zoomAt(d1 / d0, mid[0], mid[1]); } moved = true; return; }
      pts[e.pointerId] = [e.clientX, e.clientY];
      if (!drag) return; var b = svg.getBoundingClientRect(), dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (moved) { view.x = drag.vx - dx / b.width * view.w; view.y = drag.vy - dy / b.height * view.h; clampView(); svg.setAttribute('viewBox', view.x + ' ' + view.y + ' ' + view.w + ' ' + view.h); }
    });
    var up = function (e) { delete pts[e.pointerId]; if (!Object.keys(pts).length) { if (!moved && downR) { pickRegion(downR.getAttribute('data-r')); } downR = null; drag = null; drawMap(); } };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', function (e) { delete pts[e.pointerId]; drag = null; });
    svg.addEventListener('wheel', function (e) { e.preventDefault(); var p = toSvg(e); zoomAt(e.deltaY < 0 ? 1.25 : 0.8, p[0], p[1]); }, { passive: false });
    $('zIn').onclick = function () { zoomAt(1.5, view.x + view.w / 2, view.y + view.h / 2); };
    $('zOut').onclick = function () { zoomAt(1 / 1.5, view.x + view.w / 2, view.y + view.h / 2); };
    $('zMine').onclick = function () { fitMine(); drawMap(); };
    $('zWorld').onclick = function () { view = { x: 0, y: 0, w: 1140, h: 444 }; clampView(); drawMap(); };
    addEventListener('resize', function () { if (S) { clampView(); drawMap(); } });
  }
  function pickRegion(r) {
    if (sub && sub.k === 'explore' && frontier(S.me).some(function (f) { return f.to === r; })) { act('explore', r); sub = null; render(); return; }
    panel = 'region'; sub = { k: 'region', r: r }; drawPanel(); $('panel').scrollTop = 0;
    if (matchMedia('(max-width: 899px)').matches) $('panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- side panel ---------- */
  var TABS = [['orders', 'Orders'], ['nations', 'Nations'], ['exchange', 'Exchange'], ['goals', 'Goals'], ['journal', 'Journal']];
  function drawPanel() {
    var t = ''; TABS.forEach(function (x) { t += '<button type="button" role="tab" aria-selected="' + (panel === x[0] || (panel === 'region' && x[0] === 'nations' && false)) + '" class="tab' + (panel === x[0] ? ' on' : '') + '" data-tab="' + x[0] + '">' + x[1] + '</button>'; });
    $('tabs').innerHTML = t;
    var h = '';
    if (panel === 'orders') h = ordersHtml();
    if (panel === 'nations') h = nationsHtml();
    if (panel === 'exchange') h = exchangeHtml();
    if (panel === 'goals') h = goalsHtml();
    if (panel === 'journal') h = journalHtml();
    if (panel === 'region') h = regionHtml(sub.r);
    $('pbody').innerHTML = h;
  }
  var ORD = [
    ['trade', '🤝', 'Trade', 'Open a trade route with a nation you have met. Earns wealth every turn. Crops and ideas spread along trade routes.'],
    ['explore', '🧭', 'Explore', 'Send explorers to a place next to what you know. Costs 💰2 🌽1. Ocean voyages need open-ocean navigation and a harbor.'],
    ['envoy', '🕊️', 'Diplomacy', 'Send envoys or gifts to make friends, form alliances, or invite a small neighbor to join you.'],
    ['build', '🏗️', 'Build', 'Build fields, markets, schools, walls or harbors in your regions.'],
    ['learn', '📜', 'Learn', 'Spend knowledge to get better at navigation, farming or government.'],
    ['fest', '🎉', 'Festival', 'Bring your people together. Costs 🌽3. Harmony +10 (less if you held one recently).'],
    ['dispute', '⚖️', 'Dispute a border', 'Press a claim on a neighbor\'s region. Risky and costly: it lowers harmony and other nations trust you less.']];
  function ordersHtml() {
    var me = S.me, n = S.N[me];
    if (sub && sub.k && sub.k !== 'region') return subHtml();
    var h = '<p class="mut">' + (n.orders > 0 ? 'Pick an order. You have <b>' + n.orders + '</b> left this turn.' : 'You have used all your orders. Press <b>End turn</b> when you are ready.') + '</p><div class="ords">';
    ORD.forEach(function (o) { h += '<button type="button" class="ord" data-ord="' + o[0] + '"' + (n.orders <= 0 ? ' disabled' : '') + '><span class="oi" aria-hidden="true">' + o[1] + '</span><b>' + o[2] + '</b><small>' + o[3] + '</small></button>'; });
    h += '</div>';
    h += '<details class="card mini"><summary>Your nation</summary><p>' + esc(NAT[me].gov) + '</p><p>' + esc(NAT[me].about) + '</p><p><b>Navigation:</b> ' + T.nav.lv[n.nav] + ' · <b>Farming:</b> ' + T.farming.lv[n.tech.farming] + ' · <b>Government:</b> ' + T.gov.lv[n.tech.gov] + '</p><p><b>Trade routes:</b> ' + routesOf(me).length + ' of ' + cap(me) + ' · <b>Regions:</b> ' + regionsOf(me).map(function (r) { return esc(R[r][0]); }).join(', ') + '</p></details>';
    return h;
  }
  function back() { return '<button type="button" class="g sm" data-back="1">◀ Back to orders</button>'; }
  function subHtml() {
    var me = S.me, n = S.N[me], k = sub.k, h = back(), list = '';
    if (k === 'trade') {
      h += '<h3>🤝 Open a trade route</h3><p class="mut">You have ' + routesOf(me).length + ' of ' + cap(me) + ' routes. Partners must feel at least neutral toward you and have room for another route.</p>';
      var full0 = routesOf(me).length >= cap(me);
      var ps = Object.keys(n.met).filter(function (o) { return regionsOf(o).length && !hasRoute(me, o); }).sort(function (a, b) { return rel(me, b) - rel(me, a); });
      if (full0) h += '<p class="warn">All your trade routes are in use. Build a market, or improve your government, to add room. You can also end a route on the Nations tab.</p>';
      ps.forEach(function (o) { var ok = !full0 && rel(me, o) >= 0 && routesOf(o).length < cap(o), g = goodsOf(o).filter(function (x) { return goodsOf(me).indexOf(x) < 0; });
        list += '<button type="button" class="row-btn" data-do="trade" data-a="' + o + '"' + (ok ? '' : ' disabled') + '><span aria-hidden="true">' + icon(o) + '</span><span><b>' + esc(full(o)) + '</b><small>' + (g.length ? 'New goods for you: ' + g.map(function (x) { return (D.GOODS[x] || '') + ' ' + x; }).join(', ') : 'Goods you already have') + ' · ' + feel(rel(me, o)) + (routesOf(o).length >= cap(o) ? ' · no room for more routes' : '') + '</small></span></button>'; });
      h += list || '<p>You have not met anyone you can trade with yet. Explore to meet new nations.</p>';
    }
    if (k === 'explore') {
      var fr = frontier(me);
      h += '<h3>🧭 Send explorers</h3><p class="mut">Pick a place, or tap a glowing route on the map. Costs 💰2 🌽1. Your navigation: <b>' + T.nav.lv[n.nav] + '</b>' + (hasPort(me) ? '' : ', and you have no harbor yet') + (n.banned ? '. The court has stopped ocean voyages' : '') + '.</p>';
      fr.forEach(function (f) { var o = S.own[f.to]; list += '<button type="button" class="row-btn" data-do="explore" data-a="' + f.to + '"' + (n.w >= 2 ? '' : ' disabled') + '><span aria-hidden="true">' + (f.l[2] >= 2 ? '🌊' : f.l[2] === 1 ? '⛵' : '🥾') + '</span><span><b>' + (n.known[f.to] ? esc(R[f.to][0]) : 'Unknown lands beyond ' + esc(R[f.from][0])) + '</b><small>From ' + esc(R[f.from][0]) + ' by ' + (f.l[2] >= 2 ? 'open ocean (about 1 in 4 voyages turn back)' : f.l[2] === 1 ? 'sea along the coast' : 'land or river') + (n.known[f.to] && o ? ' · ' + esc(full(o)) : '') + '</small></span></button>'; });
      var blocked = []; Object.keys(n.reached).forEach(function (r) { lanesAt(r).forEach(function (l) { var o = other(l, r); if (!n.reached[o] && l[2] > n.nav && blocked.indexOf(l[2]) < 0) blocked.push(l[2]); }); });
      h += list || '<p>There is nowhere new you can reach right now.</p>';
      if (blocked.length) h += '<p class="mut">Some routes need better navigation: ' + blocked.sort().map(function (b) { return T.nav.lv[b].toLowerCase(); }).join(', ') + '. Use <b>Learn</b> to improve it.</p>';
      if (n.nav >= 2 && !hasPort(me)) h += '<p class="mut">To sail the open ocean, build a harbor in a coastal region first.</p>';
    }
    if (k === 'envoy') {
      h += '<h3>🕊️ Diplomacy</h3><p class="mut">Envoys raise friendship by 20. Gifts cost 💰3 and raise it by 35. Friendship of 60 lets you form an alliance. A small people next to your lands that likes you a lot (75 or more) may agree to join you if your harmony is 55 or more.</p>';
      Object.keys(n.met).filter(function (o) { return regionsOf(o).length; }).sort(function (a, b) { return rel(me, b) - rel(me, a); }).forEach(function (o) {
        var r0 = rel(me, o), al = n.allies[o];
        list += '<div class="dip"><div><span aria-hidden="true">' + icon(o) + '</span> <b>' + esc(full(o)) + '</b> <small>' + feel(r0) + (al ? ' · ally' : '') + '</small></div><div class="row">' +
          '<button type="button" class="sm g" data-do="envoy" data-a="' + o + '">🕊️ Envoys</button>' +
          '<button type="button" class="sm g" data-do="gift" data-a="' + o + '"' + (n.w >= 3 ? '' : ' disabled') + '>🎁 Gifts (💰3)</button>' +
          (!al && r0 >= 60 ? '<button type="button" class="sm" data-do="ally" data-a="' + o + '">🤝 Alliance</button>' : '') +
          (isMinor(o) && r0 >= 75 && n.hm >= 55 && nextTo(me, o) ? '<button type="button" class="sm" data-do="join" data-a="' + o + '">🏳️ Invite to join</button>' : '') + '</div></div>';
      });
      h += list || '<p>You have not met anyone yet.</p>';
    }
    if (k === 'build') {
      h += '<h3>🏗️ Build</h3><p class="mut">You have 💰' + Math.floor(n.w) + '. Each building can be built twice in a region. Level 2 costs double and gives double.</p>';
      regionsOf(me).forEach(function (r) {
        list += '<div class="dip"><div><b>' + esc(R[r][0]) + '</b> <small>' + R[r][4].map(function (g) { return (D.GOODS[g] || '') + ' ' + g; }).join(', ') + '</small></div><div class="row">';
        Object.keys(B).forEach(function (bk) { if (B[bk].coast && !R[r][5]) return; var lv = S.bld[r][bk] || 0, c = bcost(r, bk); list += '<button type="button" class="sm' + (lv ? ' g' : '') + '" data-do="build" data-a="' + r + '" data-b="' + bk + '"' + (lv >= 2 || n.w < c ? ' disabled' : '') + ' title="' + esc(B[bk].fx) + '">' + B[bk].i + ' ' + esc(bname(me, bk)) + (lv >= 2 ? ' ✓✓' : lv ? ' ✓ → level 2 (💰' + c + ')' : ' (💰' + c + ')') + '</button>'; });
        list += '</div></div>';
      });
      h += list + '<p class="mut small">' + Object.keys(B).map(function (bk) { return B[bk].i + ' ' + esc(bname(me, bk)) + ': ' + B[bk].fx; }).join('<br>') + '</p>';
    }
    if (k === 'learn') {
      h += '<h3>📜 Learn</h3><p class="mut">You have 📜' + Math.floor(n.k) + ' knowledge. Knowledge grows each turn from schools, ideas you get through trade, and right answers on history cards.</p>';
      Object.keys(T).forEach(function (tk) { var lv = tk === 'nav' ? n.nav : n.tech[tk], c = techCost(me, tk);
        list += '<button type="button" class="row-btn" data-do="learn" data-a="' + tk + '"' + (c != null && n.k >= c ? '' : ' disabled') + '><span aria-hidden="true">' + T[tk].i + '</span><span><b>' + T[tk].n + ': ' + T[tk].lv[lv] + (c != null ? ' → ' + T[tk].lv[lv + 1] + ' (📜' + c + ')' : ' (highest level)') + '</b><small>' + T[tk].note + '</small></span></button>'; });
      h += list;
    }
    if (k === 'fest') { h += '<h3>🎉 ' + esc(festName(me)) + '</h3><p>Bring everyone together for songs, dances and food. Costs 🌽3. Harmony +' + festGain(me) + (festGain(me) < 10 ? ' (less, because you held one in the last 15 years)' : '') + '.</p><button type="button" data-do="fest"' + (n.f >= 3 ? '' : ' disabled') + '>Hold it</button>'; }
    if (k === 'dispute') {
      h += '<h3>⚖️ Dispute a border</h3><p class="mut">You can press a claim on a region next to yours whose owner is unfriendly (below 0). It costs 💰2 🌽2, lowers your harmony and makes every nation you know trust you less. Your strength plus half your allies\' strength is compared with theirs. Defenders have an advantage.</p>';
      var tg = {}; regionsOf(me).forEach(function (r) { lanesAt(r).forEach(function (l) { var o = other(l, r), ow = S.own[o]; if (!ow || ow === me || !n.reached[o] || rel(me, ow) >= 0) return; if (l[2] > n.nav || (l[2] >= 2 && !hasPort(me))) return; tg[o] = 1; }); });
      Object.keys(tg).forEach(function (r) { var ow = S.own[r]; list += '<button type="button" class="row-btn" data-do="dispute" data-a="' + r + '"' + (n.w >= 2 && n.f >= 2 ? '' : ' disabled') + '><span aria-hidden="true">⚖️</span><span><b>' + esc(R[r][0]) + '</b><small>' + esc(full(ow)) + ' · their strength ' + strength(ow) + ' vs your ' + strength(me) + ' · ' + feel(rel(me, ow)) + '</small></span></button>'; });
      h += list || '<p>No unfriendly neighbor is next to your lands. That is usually a good thing.</p>';
    }
    return h;
  }
  function feel(v) { return v >= 60 ? '😀 friendly (' + v + ')' : v >= 20 ? '🙂 warm (' + v + ')' : v >= 0 ? '😐 neutral (' + v + ')' : v >= -40 ? '😠 unfriendly (' + v + ')' : '😡 hostile (' + v + ')'; }
  function nationsHtml() {
    var me = S.me, n = S.N[me], h = '<p class="mut">Nations you have met. Tap a place on the map to learn about it.</p>';
    var my = routesOf(me);
    if (my.length) { h += '<h3>Your trade routes (' + my.length + ' of ' + cap(me) + ')</h3>'; my.forEach(function (o) { h += '<div class="dip"><div><span aria-hidden="true">' + icon(o) + '</span> <b>' + esc(full(o)) + '</b> <small>' + goodsOf(o).map(function (g) { return (D.GOODS[g] || '') + ' ' + g; }).join(', ') + '</small></div><button type="button" class="sm g" data-do="endroute" data-a="' + o + '">End route</button></div>'; }); }
    h += '<h3>Everyone you know</h3><div class="nl">';
    Object.keys(n.met).filter(function (o) { return regionsOf(o).length; }).sort(function (a, b) { return full(a) < full(b) ? -1 : 1; }).forEach(function (o) {
      var m = S.N[o];
      h += '<details class="card mini"><summary><span aria-hidden="true">' + icon(o) + '</span> ' + esc(full(o)) + ' <small>' + feel(rel(me, o)) + (n.allies[o] ? ' · ally' : '') + (hasRoute(me, o) ? ' · trading' : '') + '</small></summary>' +
        (NAT[o] ? '<p>' + esc(NAT[o].gov) + '</p>' : '') + '<p><b>Lands:</b> ' + regionsOf(o).map(function (r) { return esc(R[r][0]); }).join(', ') + '</p><p><b>Goods:</b> ' + goodsOf(o).map(function (g) { return (D.GOODS[g] || '') + ' ' + g; }).join(', ') + '</p><p><b>Strength:</b> ' + strength(o) + (m.epi >= 0 ? ' · 🦠 struck by epidemic in ' + yearOf(m.epi) : '') + '</p></details>';
    });
    return h + '</div>';
  }
  function regionHtml(r) {
    var me = S.me, n = S.N[me], o = S.own[r], d = R[r], h = '<button type="button" class="g sm" data-tab="orders">◀ Orders</button>';
    h += '<h3>' + esc(d[0]) + '</h3>';
    if (!n.known[r]) return h + '<p>Your people have not heard of this place.</p>';
    h += '<p><b>' + (o ? (o === me ? 'Yours' : (n.met[o] ? esc(full(o)) : 'People you have not met')) : 'Nobody lives here') + '</b>' + (n.reached[r] ? '' : ' · <i>heard of, not visited</i>') + '</p>';
    h += '<p>' + esc(d[6]) + '</p><p><b>Goods:</b> ' + d[4].map(function (g) { return (D.GOODS[g] || '') + ' ' + g; }).join(', ') + ' · <b>Latitude</b> ' + Math.abs(d[2]).toFixed(0) + '°' + (d[2] >= 0 ? 'N' : 'S') + ', <b>longitude</b> ' + Math.abs(d[1]).toFixed(0) + '°' + (d[1] >= 0 ? 'E' : 'W') + '</p>';
    var bl = Object.keys(S.bld[r] || {}).filter(function (k) { return S.bld[r][k]; });
    if (bl.length && (o === me || n.reached[r])) h += '<p><b>Buildings:</b> ' + bl.map(function (k) { return B[k].i + ' ' + esc(bname(o, k)) + (S.bld[r][k] > 1 ? ' (level 2)' : ''); }).join(', ') + '</p>';
    if (o && o !== me && n.met[o]) h += '<p>' + feel(rel(me, o)) + '</p>';
    return h;
  }
  function exchangeHtml() {
    var me = S.me, n = S.N[me], h = '<p class="mut">Crops, animals and ideas spread along trade routes. When they cross between the Americas and the rest of the world, it is the <b>Columbian Exchange</b>.</p><h3>What your people have</h3><div class="items">';
    Object.keys(n.items).forEach(function (k) { var x = IT[k], fx = x[4], e = []; if (fx.f) e.push('🌽+' + fx.f); if (fx.w) e.push('💰+' + fx.w); if (fx.k) e.push('📜+' + fx.k); if (fx.st) e.push('🛡️+' + fx.st);
      h += '<details class="card mini"><summary><span aria-hidden="true">' + x[0] + '</span> ' + x[1] + (x[2] !== hemi(me) ? ' <span class="pill">from the ' + (x[2] === 'new' ? 'Americas' : 'Old World') + '</span>' : '') + ' <small>' + e.join(' ') + '</small></summary><p>' + esc(x[3]) + '</p></details>'; });
    h += '</div><h3>Across the ocean</h3>';
    h += S.ex.length ? '<ul class="lg">' + S.ex.slice().reverse().map(function (e) { return '<li><b>' + yearOf(e.t) + '</b> ' + esc(e.x) + '</li>'; }).join('') + '</ul>' : '<p>Nothing has crossed the ocean yet. In 1450 the two halves of the world do not know about each other.</p>';
    return h;
  }
  function goalsHtml() {
    var me = S.me, h = '<p class="mut">Each goal met at the end is worth 10 legacy points. You also earn points for regions, trade routes, allies, knowledge, wealth, harmony, people and right answers.</p><ul class="goals">';
    NAT[me].goals.forEach(function (g) { var ok = goalMet(me, g[0]); h += '<li class="' + (ok ? 'ok' : '') + '"><span aria-hidden="true">' + (ok ? '✅' : '⬜') + '</span> ' + esc(g[1]) + ' <small>' + (ok ? '(met right now)' : '(not yet)') + '</small></li>'; });
    return h + '</ul><p><b>History questions:</b> ' + S.q.right + ' right on the first try out of ' + S.q.total + '.</p>';
  }
  function journalHtml() {
    var h = '<ul class="lg">'; S.log.filter(function (e) { return e.m || knowsAny(e); }).slice(-60).reverse().forEach(function (e) { h += '<li' + (e.m ? ' class="mine"' : '') + '><b>' + yearOf(e.t) + '</b> ' + esc(e.x) + '</li>'; });
    return h + '</ul>';
  }
  function knowsAny() { return true; }
  function journalText() { return 'Nation: ' + NAT[S.me].n + '\nYear: ' + yearOf(S.t) + '\n' + S.log.filter(function (e) { return e.m; }).slice(-25).map(function (e) { return yearOf(e.t) + ': ' + e.x; }).join('\n'); }

  /* ---------- modals (cards, news, decisions) ---------- */
  var lastFocus = null;
  function modal(html, onClose) {
    lastFocus = document.activeElement;
    $('mbody').innerHTML = html; $('modal').classList.remove('hide'); $('modal').scrollTop = 0;
    var f = $('mbody').querySelector('button,[href]'); if (f) setTimeout(function () { f.focus(); }, 30);
    modal.onClose = onClose;
  }
  function closeModal() { $('modal').classList.add('hide'); if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {} var c = modal.onClose; modal.onClose = null; if (c) c(); }
  function nextModal() {
    if (!S || !S.queue.length) { render(); return; }
    var q = S.queue[0], me = S.me, n = S.N[me];
    var done = function () { S.queue.shift(); save(); render(); closeModal(); };
    if (q.k === 'intro') {
      var d = NAT[me];
      modal('<div class="mhd" style="--c:' + d.col + '"><span class="big" aria-hidden="true">' + d.i + '</span><div><p class="kick">1450 · You lead</p><h2>' + esc(d.n) + '</h2></div></div><p>' + esc(d.about) + '</p><p><b>Government:</b> ' + esc(d.gov) + '</p><h3>Your goals by 1530</h3><ul>' + d.goals.map(function (g) { return '<li>' + esc(g[1]) + '</li>'; }).join('') + '</ul><p class="mut">Each turn is 5 years. Give 2 orders, then press End turn. A history card with a question comes every turn. Right answers earn knowledge.</p><button type="button" data-ok="1">Begin</button>', null);
      $('mbody').querySelector('[data-ok]').onclick = function () { done(); nextModal(); }; return;
    }
    if (q.k === 'news') {
      var mine = S.news.filter(function (e) { return e.m; }), world = S.news.filter(function (e) { return !e.m; });
      if (!S.news.length && !S.exMore) { S.queue.shift(); nextModal(); return; }
      modal('<p class="kick">' + yearOf(S.t) + '</p><h2>News from the last 5 years</h2>' + (mine.length ? '<h3>Your nation</h3><ul class="lg">' + mine.map(function (e) { return '<li>' + esc(e.x) + '</li>'; }).join('') + '</ul>' : '') + (world.length || S.exMore ? '<h3>Around the world</h3><ul class="lg">' + world.map(function (e) { return '<li>' + esc(e.x) + '</li>'; }).join('') + (S.exMore ? '<li>🌎 ' + S.exMore + ' more crops, animals or ideas crossed the ocean between other nations. See the Exchange tab.</li>' : '') + '</ul>' : '') + '<button type="button" data-ok="1">Continue</button>', null);
      $('mbody').querySelector('[data-ok]').onclick = function () { S.queue.shift(); save(); closeModal(); nextModal(); }; return;
    }
    if (q.k === 'card') { cardModal(q); return; }
    if (q.k === 'dec') {
      var dd = C.D[q.i];
      modal('<p class="kick">' + yearOf(S.t) + ' · A decision</p><h2><span aria-hidden="true">' + dd.i + '</span> ' + esc(dd.title) + '</h2><p>' + esc(dd.text) + '</p><div class="choices">' + dd.o.map(function (o, i) { return '<button type="button" class="choice" data-c="' + i + '">' + esc(o.l) + '<small>' + fxText(o.fx) + '</small></button>'; }).join('') + '</div><div id="decOut"></div>', null);
      Array.prototype.forEach.call($('mbody').querySelectorAll('[data-c]'), function (b) { b.onclick = function () {
        var o = dd.o[+b.getAttribute('data-c')], extra = applyFx(me, o.fx);
        news(dd.i + ' ' + dd.title + ': ' + o.l + '.', 1);
        $('mbody').querySelector('.choices').innerHTML = '<p class="picked">You chose: <b>' + esc(o.l) + '</b></p>';
        $('decOut').innerHTML = '<p>' + esc(o.m) + ' ' + esc(extra) + '</p><button type="button" data-ok="1">Continue</button>';
        $('decOut').querySelector('button').focus();
        $('decOut').querySelector('button').onclick = function () { S.queue.shift(); save(); closeModal(); nextModal(); };
        save(); render();
      }; }); return;
    }
    if (q.k === 'epi') {
      modal('<p class="kick">' + yearOf(S.t) + '</p><h2><span aria-hidden="true">🦠</span> A new sickness</h2><p>A sickness no one has seen before is spreading through your towns. It came from far away, from the newcomers across the ocean or from neighbors who met them. Historians now know these were diseases like smallpox and measles. Your people had never been exposed to them, so their bodies had no defenses.</p><p>No one at the time understood germs, and no choice could stop it. Across the Americas, the population fell by as much as 90 percent within a century, mostly from disease. Still, communities made choices about how to care for each other.</p><div class="choices"><button type="button" class="choice" data-c="0">Care for the sick together and share food<small>👪 People fall to 65% · 🌽−3 · ❤️−5</small></button><button type="button" class="choice" data-c="1">Move families to smaller, spread-out camps<small>👪 People fall to 70% · 💰−3 · ❤️−12</small></button></div>', null);
      Array.prototype.forEach.call($('mbody').querySelectorAll('[data-c]'), function (b) { b.onclick = function () {
        var c = +b.getAttribute('data-c');
        if (c === 0) { n.pop = Math.round(n.pop * 0.65); n.f = Math.max(0, n.f - 3); n.hm = Math.max(0, n.hm - 5); } else { n.pop = Math.round(n.pop * 0.7); n.w = Math.max(0, n.w - 3); n.hm = Math.max(0, n.hm - 12); }
        news('🦠 Epidemic: ' + (c === 0 ? 'your people cared for the sick together.' : 'families moved to smaller camps.') + ' People: ' + n.pop + '%.', 1);
        S.queue.shift(); save(); closeModal(); nextModal();
      }; }); return;
    }
    if (q.k === 'demand') {
      var by = q.by, def = strength(me) * 1.5 + allies(me).reduce(function (s, a) { return s + strength(a) * 0.5; }, 0), att = 3 + strength(by) * 0.4 + Math.max(0, S.t - Math.max(0, n.contactT)) * 0.6;
      modal('<p class="kick">' + yearOf(S.t) + '</p><h2><span aria-hidden="true">' + icon(by) + '</span> Demands from ' + esc(nm(by)) + '</h2><p>Soldiers and officials from ' + esc(full(by)) + ' demand gold, food and workers, and say your lands now belong to their ruler. Many nations of the Americas faced demands like this, and they answered in different ways.</p><p class="mut">Your strength with allies: <b>' + Math.round(def * 10) / 10 + '</b>. Their strength here: about <b>' + Math.round(att * 10) / 10 + '</b>.</p><div class="choices"><button type="button" class="choice" data-c="0">Pay tribute to avoid a fight<small>💰−4 · 🌽−2 · ❤️−10 · they become friendlier</small></button><button type="button" class="choice" data-c="1">Refuse and defend your lands<small>If you hold out: ❤️+5. If not: you lose a region and ❤️−12.</small></button></div>', null);
      Array.prototype.forEach.call($('mbody').querySelectorAll('[data-c]'), function (b) { b.onclick = function () {
        var c = +b.getAttribute('data-c'), msg;
        if (c === 0) { n.w = Math.max(0, n.w - 4); n.f = Math.max(0, n.f - 2); n.hm = Math.max(0, n.hm - 10); addRel(me, by, 15); msg = 'You pay tribute to ' + nm(by) + '. Your people resent it, but there is no fighting this time.'; }
        else if (contest(def, att)) { n.hm = Math.min(100, n.hm + 5); addRel(me, by, -20); n.cd = 3; msg = 'Your people hold out. ' + nm(by) + '\'s soldiers pull back, for now.'; }
        else { var rs = regionsOf(me), cp = rs.filter(function (r) { return n.start.indexOf(r) !== 0; }), r = (cp.length ? cp : rs)[cp.length ? cp.length - 1 : 0]; transfer(r, by); n.hm = Math.max(0, n.hm - 12); msg = nm(by) + ' now claims ' + R[r][0] + ' and demands tribute from it. Its people still live there and keep resisting.'; }
        news((c === 0 ? '💰 ' : '🛡️ ') + msg, 1);
        $('mbody').querySelector('.choices').outerHTML = '<p>' + esc(msg) + '</p><button type="button" id="dmOk">Continue</button>';
        $('dmOk').focus(); $('dmOk').onclick = function () { S.queue.shift(); save(); closeModal(); nextModal(); };
        save(); render();
      }; }); return;
    }
    S.queue.shift(); nextModal();
  }
  function fxText(fx) { var e = []; if (fx.f) e.push('🌽' + (fx.f > 0 ? '+' : '') + fx.f); if (fx.w) e.push('💰' + (fx.w > 0 ? '+' : '') + fx.w); if (fx.k) e.push('📜+' + fx.k); if (fx.hm) e.push('❤️' + (fx.hm > 0 ? '+' : '') + fx.hm); if (fx.st) e.push('🛡️+' + fx.st); if (fx.rel) e.push(nm(fx.rel[0]) + (fx.rel[1] > 0 ? ' friendlier' : ' less friendly')); if (fx.join) e.push(MIN[fx.join][0] + ' joins you'); if (fx.unban) e.push('ocean voyages allowed again'); if (fx.item) e.push(IT[fx.item][0] + ' ' + IT[fx.item][1]); if (fx.gamble) e.push('a gamble'); if (fx.defend) e.push('a test of strength'); return e.join(' · '); }
  function cardById(id) { var p = id.split(':'); if (p[0] === 'g') return C.G[+p[1]]; return (C.NQ[p[1]] || []).filter(function (c) { return c.t === +p[2]; })[0]; }
  function cardModal(q) {
    var c = cardById(q.id), me = S.me, tries = q.tries || 0;
    if (!c) { S.queue.shift(); nextModal(); return; }
    var order = c.a.map(function (_, i) { return i; }); if (!q.ord) { for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), tt = order[i]; order[i] = order[j]; order[j] = tt; } q.ord = order; save(); }
    modal('<p class="kick">' + esc(c.yr || yearOf(S.t)) + ' · History card</p><h2><span aria-hidden="true">' + c.i + '</span> ' + esc(c.title) + '</h2><p>' + esc(c.text) + '</p><h3 id="qq">' + esc(c.q) + '</h3><div class="choices" role="group" aria-labelledby="qq">' + q.ord.map(function (i) { return '<button type="button" class="choice ans" data-i="' + i + '">' + esc(c.a[i]) + '</button>'; }).join('') + '</div><div id="qOut" aria-live="polite"></div>', null);
    Array.prototype.forEach.call($('mbody').querySelectorAll('.ans'), function (b) { b.onclick = function () {
      var i = +b.getAttribute('data-i'), out = $('qOut');
      if (i === c.c) {
        var first = !q.tries;
        if (first) { S.q.right++; S.N[me].k += 2; S.N[me].kE += 2; }
        if (!q.counted) { S.q.total++; q.counted = 1; GS.answer(c.s, first); }
        b.classList.add('right'); Array.prototype.forEach.call($('mbody').querySelectorAll('.ans'), function (x) { x.disabled = true; });
        out.innerHTML = '<p class="ok"><b>' + (first ? 'Right! 📜+2 knowledge.' : 'Right.') + '</b> ' + esc(c.why) + '</p><button type="button" id="qOk">Continue</button>';
        $('qOk').focus(); $('qOk').onclick = function () { S.queue.shift(); save(); closeModal(); render(); nextModal(); };
        save(); render();
      } else {
        if (!q.counted) { S.q.total++; q.counted = 1; GS.answer(c.s, false); }
        q.tries = (q.tries || 0) + 1; b.disabled = true; b.classList.add('wrong'); b.setAttribute('aria-label', c.a[i] + ' (not this one)');
        out.innerHTML = '<p class="bad">Not quite. Think about it again and pick another answer.</p>'; save();
      }
    }; });
  }

  function showEnd() {
    var me = S.me, d = NAT[me], L = legacy(me), tot = L.pts + S.q.right * 2, stars = L.g >= 3 ? 3 : L.g >= 2 ? 2 : 1;
    var rows = Object.keys(NAT).map(function (id) { var l = legacy(id); return [id, l.pts, l.g]; }).sort(function (a, b) { return b[1] - a[1]; });
    var crossed = S.ex.length;
    var html = '<div class="mhd" style="--c:' + d.col + '"><span class="big" aria-hidden="true">' + d.i + '</span><div><p class="kick">1530 · The end of your reign</p><h2>' + esc(d.n) + '</h2></div></div>' +
      '<p class="stars" aria-label="' + stars + ' of 3 stars">' + '★★★'.slice(0, stars) + '<span class="dim">' + '★★★'.slice(stars) + '</span></p>' +
      '<p class="big2"><b>' + tot + '</b> legacy points <small>(' + L.pts + ' for your nation + ' + S.q.right * 2 + ' for ' + S.q.right + ' first-try answers)</small></p>' +
      '<h3>Your goals</h3><ul class="goals">' + d.goals.map(function (g) { var ok = goalMet(me, g[0]); return '<li class="' + (ok ? 'ok' : '') + '">' + (ok ? '✅ ' : '❌ ') + esc(g[1]) + '</li>'; }).join('') + '</ul>' +
      '<p><b>Your nation in 1530:</b> ' + regionsOf(me).length + ' regions · ' + S.N[me].maxR + ' trade routes at most · ' + allies(me).length + ' allies · harmony ' + S.N[me].hm + ' · people ' + S.N[me].pop + '% · ' + newWorldItems(me).length + ' crops, animals or ideas from across the ocean.</p>' +
      '<h3>What really happened</h3><p>' + esc(d.real) + '</p><h3>Today</h3><p>' + esc(d.today) + '</p>' +
      '<h3>The Columbian Exchange in your game</h3><p>' + (crossed ? crossed + ' things crossed between the hemispheres. Open the Exchange tab to see each one.' : 'Nothing crossed the ocean in your game.') + '</p>' +
      '<h3>The world in 1530</h3><table class="tbl"><thead><tr><th scope="col">Nation</th><th scope="col">Regions</th><th scope="col">Goals</th><th scope="col">Legacy</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr' + (r[0] === me ? ' class="me"' : '') + '><td>' + NAT[r[0]].i + ' ' + esc(NAT[r[0]].s) + '</td><td>' + regionsOf(r[0]).length + '</td><td>' + r[2] + ' of 3</td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p class="mut">This is a game. Your choices changed history, and that is the point: think about why the real story went the way it did.</p>' +
      '<div class="row"><button type="button" id="endMap" class="g">Look at the map</button><button type="button" id="endNew">Play another nation</button></div>';
    modal(html, null);
    $('endMap').onclick = function () { closeModal(); panel = 'exchange'; render(); };
    $('endNew').onclick = function () { closeModal(); try { localStorage.removeItem(KEY); } catch (e) {} S = null; menu(); };
  }

  var toastT = null;
  function toast(m) { var t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 5200); }

  /* ---------- wiring ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) { startAs(b.dataset.n); return; }
    if (b.dataset.tab) { panel = b.dataset.tab; sub = null; drawPanel(); return; }
    if (b.dataset.ord) { sub = { k: b.dataset.ord }; panel = 'orders'; drawPanel(); if (sub.k === 'explore') drawMap(); return; }
    if (b.dataset.back) { sub = null; drawPanel(); drawMap(); return; }
    var dd = b.dataset.do; if (!dd) return;
    if (dd === 'endroute') { var o = b.dataset.a; S.routes = S.routes.filter(function (p) { return !((p[0] === S.me && p[1] === o) || (p[1] === S.me && p[0] === o)); }); addRel(S.me, o, -10); news('You end your trade route with ' + full(o) + '.', 1); save(); render(); return; }
    if (S.N[S.me].orders <= 0) return;
    if (dd === 'gift') act('envoy', b.dataset.a, true); else if (dd === 'envoy') act('envoy', b.dataset.a, false); else act(dd, b.dataset.a, b.dataset.b);
    sub = null; render();
  });
  $('endTurn').onclick = function () {
    if (S.done) { showEnd(); return; }
    if (S.queue.length) { nextModal(); return; }
    var n = S.N[S.me];
    if (n.orders > 0 && !confirm('You still have ' + n.orders + ' order' + (n.orders > 1 ? 's' : '') + ' left. End the turn anyway?')) return;
    sub = null; endTurn();
  };
  $('cont').onclick = function () { S = load(); if (S) enterGame(); };
  $('howBtn').onclick = function () { $('how').open = true; $('how').scrollIntoView({ behavior: 'smooth' }); };
  $('toMenu').onclick = function () { save(); S = null; menu(); };
  $('modal').addEventListener('keydown', function (e) { if (e.key === 'Tab') { var f = $('mbody').querySelectorAll('button:not([disabled]),[href]'); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
  mapEvents();
  GS.box($('save'));
  window.N1450G = { get S() { return S; }, endTurn: endTurn, act: act, frontier: frontier, legacy: legacy, goalMet: goalMet, newGame: function (id) { newGame(id); enterGame(); }, nextModal: nextModal };
  menu();
})();
